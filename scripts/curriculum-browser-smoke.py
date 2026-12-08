"""Exercise the built-in curricula and their real browser storage with the network off."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PROGRAMS = (
    "Fundamentos de programação",
    "Fundamentos de matemática",
    "História do Brasil: da colonização à chegada da corte",
    "Inglês A1 no dia a dia",
)


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, _format, *args):
        pass


def open_catalog(page):
    page.get_by_role("button", name="Aprender", exact=True).click()
    page.get_by_role("button", name="Trilhas guiadas", exact=True).click()
    expect(page.get_by_role("heading", name="Trilhas guiadas", exact=True)).to_be_visible()


def answer(page, position=0):
    page.get_by_role("radio").nth(position).check()
    page.get_by_role("button", name="Confirmar resposta", exact=True).click()
    expect(page.locator("form.curriculum-choice [role=status]")).to_be_visible()


def exercise(page, title):
    page.get_by_role("button", name=title, exact=False).click()
    expect(page.get_by_role("heading", name=title, exact=True)).to_be_visible()
    expect(page.locator(".curriculum-stage h3")).to_contain_text("Diagnóstico")
    if title == PROGRAMS[3]:
        audio = page.locator("audio").first
        expect(audio).to_be_visible()
        assert audio.evaluate(
            """async audio => {
              audio.volume = 0;
              await audio.play();
              const decoded = audio.duration > 0;
              audio.pause();
              return decoded && audio.currentSrc.startsWith('data:audio/');
            }"""
        ), "The actual local audio could not be decoded and played"
    answer(page)
    feedback = page.locator("form.curriculum-choice [role=status]").inner_text()
    assert len(feedback) > 35
    page.get_by_role("button", name="Biblioteca", exact=True).click()
    expect(page.get_by_role("heading", name="Exemplo resolvido")).to_be_visible()
    step = page.get_by_role("group", name="Etapas").get_by_role("button").last
    step.click()
    expect(step).to_have_attribute("aria-current", "step")
    if title == PROGRAMS[2]:
        expect(page.get_by_text("Paráfrase do trecho final", exact=False)).to_be_visible()
    page.get_by_role("button", name="Concluir aula e praticar").click()
    expect(page.locator(".curriculum-stage h3")).to_contain_text("Campo de Alvos")
    answer(page)
    page.get_by_role("button", name="Próxima questão").press("Enter")
    expect(page.get_by_role("combobox", name="Questão de prática", exact=True)).to_be_focused()
    answer(page)
    page.get_by_role("button", name="Baú", exact=True).click()
    reveal = page.get_by_role("button", name="Revelar resposta")
    reveal.press("Enter")
    expect(page.locator(".curriculum-stage p[tabindex='-1']")).to_be_focused()
    page.get_by_role("button", name="Lembrei sem consultar").press("Enter")
    expect(reveal).to_be_focused()
    expect(page.get_by_text("Próxima revisão", exact=False)).to_be_visible()
    page.get_by_role("button", name="Laboratório", exact=True).click()
    step_text = f"Registro de homologação da interface para {title}."
    page.get_by_text("Sua solução ou relato da prática").fill(step_text)
    page.get_by_role("button", name="Conferir minha solução com a rubrica").click()
    page.get_by_role("checkbox").first.check()
    page.get_by_role("button", name="Salvar autoavaliação").click()
    expect(page.get_by_text("Autoavaliação salva.", exact=False)).to_be_visible()
    page.get_by_role("button", name="Castelo", exact=True).click()
    answer(page, (1, 0, 1, 2)[PROGRAMS.index(title)])
    expect(page.get_by_text("Resposta correta.", exact=False)).to_be_visible()
    unit_count = page.get_by_role("combobox", name="Unidade", exact=True).locator("option").count()
    expect(page.get_by_text(f"1 de {unit_count} verificações respondidas.", exact=False)).to_be_visible()

    if title == PROGRAMS[1]:
        page.get_by_role("combobox", name="Unidade", exact=True).select_option("funcoes")
        page.get_by_role("button", name="Biblioteca", exact=True).click()
        slider = page.get_by_role("slider", name="Quantidade de cópias")
        slider.fill("20")
        expect(page.locator(".curriculum-graph output")).to_contain_text("Custo em reais: 16")
        slider.press("ArrowRight")
        expect(page.locator(".curriculum-graph output")).to_contain_text("Custo em reais: 16,3")

    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), title
    page.get_by_role("button", name="Todas as trilhas", exact=False).click()


def run(browser, server, width, height):
    url = f"http://127.0.0.1:{server.server_port}/"
    context = browser.new_context(viewport={"width": width, "height": height}, has_touch=width < 500)
    page = context.new_page()
    page.set_default_timeout(12_000)
    errors, provider_requests = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    context.on("request", lambda request: provider_requests.append(request.url) if "/api/" in request.url else None)
    try:
        page.goto(url, wait_until="domcontentloaded")
        page.wait_for_function("Boolean(navigator.serviceWorker.controller)")
        # Cut the origin before the first curriculum opens. Playwright's set_offline can
        # abort WebKit navigation before the installed service worker handles it.
        server.shutdown()
        server.server_close()
        page.reload(wait_until="domcontentloaded")
        open_catalog(page)
        for font in ['400 1em "Alfred Noto"', '700 1em "Alfred Noto"', '400 1em "Alfred Noto Serif"']:
            assert page.evaluate("async font => (await document.fonts.load(font)).length > 0", font), font
        for title in PROGRAMS:
            exercise(page, title)
        page.close()
        page = context.new_page()
        page.goto(url, wait_until="domcontentloaded")
        open_catalog(page)
        page.get_by_role("button", name=PROGRAMS[0], exact=False).click()
        expect(page.get_by_role("combobox", name="Unidade", exact=True)).to_be_visible()
        page.get_by_role("combobox", name="Unidade", exact=True).select_option(index=0)
        page.get_by_role("button", name="Castelo", exact=True).click()
        expect(page.get_by_text("1 de 4 verificações respondidas.", exact=False)).to_be_visible()
        page.get_by_role("button", name="Laboratório", exact=True).click()
        expect(page.get_by_text("Sua solução ou relato da prática")).to_have_value(
            f"Registro de homologação da interface para {PROGRAMS[0]}."
        )
        with page.expect_download() as download_info:
            page.get_by_role("button", name="Baixar pacote da trilha").click()
        package = download_info.value.path()
        page.get_by_role("button", name="Todas as trilhas", exact=False).click()
        page.get_by_text("Abrir pacote de outra biblioteca", exact=True).click()
        page.get_by_label("Arquivo da trilha").set_input_files(package)
        expect(page.get_by_role("heading", name=PROGRAMS[0], exact=True)).to_be_visible()
        page.get_by_role("combobox", name="Unidade", exact=True).select_option(index=0)
        page.get_by_role("button", name="Castelo", exact=True).click()
        expect(page.get_by_text("1 de 4 verificações respondidas.", exact=False)).to_be_visible()
        assert not errors, errors
        assert not provider_requests, provider_requests
    finally:
        context.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--browser", choices=["webkit", "chromium"], default="webkit")
    parser.add_argument("--executable")
    parser.add_argument("--sizes", nargs="+", default=["320x568", "390x844", "1280x800"])
    args = parser.parse_args()
    handler = partial(Handler, directory=ROOT / "dist")
    with sync_playwright() as playwright:
        browser_type = getattr(playwright, args.browser)
        executable = args.executable or (which("chromium") if args.browser == "chromium" else None)
        browser = browser_type.launch(executable_path=executable)
        try:
            for size in args.sizes:
                width, height = map(int, size.split("x"))
                with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
                    Thread(target=server.serve_forever, daemon=True).start()
                    try:
                        run(browser, server, width, height)
                    finally:
                        server.shutdown()
                print(f"PASS {args.browser} {browser.version} {size}: 4 trilhas, gráfico, áudio, offline e persistência", flush=True)
        finally:
            browser.close()


if __name__ == "__main__":
    main()
