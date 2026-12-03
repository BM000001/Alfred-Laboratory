"""Teste de integração do build local. A resposta de sessão é uma fixture de teste."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import expect, sync_playwright

private = "https://alfred-studies-iphone-preview.alfred-bm-laboratory.workers.dev"
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=Path("dist")))
Thread(target=server.serve_forever, daemon=True).start()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    context = browser.new_context(service_workers="block")
    active = "a"
    def serve(route):
        path = route.request.url.removeprefix(private)
        if path == "/api/studies/session":
            if active:
                route.fulfill(json={"namespace": active * 64, "legacyOwner": active == "a"})
            else:
                route.fulfill(status=401, body="Unauthorized")
        elif path.startswith("/api/"):
            route.fulfill(status=503, body="Test fixture")
        elif path.startswith("/cdn-cgi/access/logout"):
            route.fulfill(body="Sessão encerrada")
        else:
            route.fulfill(response=route.fetch(url=f"http://127.0.0.1:{server.server_port}{path}"))
    context.route(private + "/**", serve)
    page = context.new_page()
    page.goto(private)
    expect(page.locator("h1").first).to_be_visible()
    page.evaluate("localStorage.setItem('account-name','Estudante Alfa')")
    page.reload()
    expect(page.locator("h1").first).to_contain_text("Estudante Alfa")
    page.get_by_role("button", name="Aprender", exact=True).click()
    page.get_by_role("button", name="Criar", exact=True).click()
    page.get_by_role("button", name="Nova disciplina").click()
    page.get_by_label("Nome", exact=True).fill("História de Alfa")
    page.get_by_role("button", name="Salvar disciplina").click()
    expect(page.get_by_role("heading", name="História de Alfa")).to_be_visible()
    # Simulate an existing installation with records in each store, including originals and history.
    inspect_records = """async ([name, seed]) => {
      const db = await new Promise((resolve, reject) => {
        const open = indexedDB.open(name);
        open.onsuccess = () => resolve(open.result);
        open.onerror = () => reject(open.error);
      });
      const stores = ["files", "studyQuizAttempts", "studyLearningProgress"];
      const tx = db.transaction(stores, seed ? 'readwrite' : 'readonly');
      const found = [];
      for (const store of stores) {
        const table = tx.objectStore(store);
        if (seed) table.put({id: 'fixture-private', ...(store === 'files' ? {blob: new Blob(['original Alfa'])} : {})});
        const read = table.get('fixture-private');
        read.onsuccess = () => { if (read.result) found.push(store); };
      }
      await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onabort = () => reject(tx.error); });
      db.close();
      return found.sort();
    }"""
    legacy_stores = page.evaluate(inspect_records, ["alfred", True])
    assert {"files", "studyQuizAttempts", "studyLearningProgress"}.issubset(legacy_stores)
    active = "b"
    page.evaluate("window.dispatchEvent(new Event('focus'))")
    expect(page.locator("h1").first).not_to_contain_text("Estudante Alfa")
    page.wait_for_function("async () => (await indexedDB.databases()).some(db => db.name === 'student-' + 'b'.repeat(64) + ':alfred')")
    assert page.evaluate(inspect_records, ["student-" + "b" * 64 + ":alfred", False]) == []
    page.evaluate("localStorage.setItem('student-' + 'b'.repeat(64) + ':account-name','Estudante Beta')")
    page.reload()
    expect(page.locator("h1").first).to_contain_text("Estudante Beta")
    other = context.new_page()
    other.goto(private)
    expect(other.locator("h1").first).to_contain_text("Estudante Beta")
    page.get_by_role("button", name="Aprender", exact=True).first.click()
    expect(page.get_by_role("heading", name="Disciplinas")).to_be_visible()
    expect(page.get_by_text("História de Alfa", exact=True)).to_have_count(0)
    active = None
    page.get_by_text("Renovar sessão", exact=True).click()
    expect(other.get_by_text("Sessão encerrada em outra aba.", exact=False)).to_be_visible()
    other.reload()
    expect(other.get_by_text("Conecte-se para verificar", exact=False)).to_be_visible()
    active = "a"
    other.reload()
    expect(other.locator("h1").first).to_contain_text("Estudante Alfa")
    other.goto(private + "/recover.html")
    other.get_by_role("button", name="Atualizar sem apagar materiais").click()
    expect(other.locator("h1").first).to_contain_text("Estudante Alfa")
    other.get_by_role("button", name="Aprender", exact=True).click()
    expect(other.get_by_role("button", name="História de Alfa", exact=False).first).to_be_visible()
    assert other.evaluate(inspect_records, ["alfred", False]) == legacy_stores
    browser.close()
server.shutdown()
print("PASS Chromium: titular legado, convidado, atualização, logout entre abas e retorno.")
