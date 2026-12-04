"""Chromium real, perfil descartável e backup de estudo sintético."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
from playwright.sync_api import expect, sync_playwright

server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=Path('dist')))
Thread(target=server.serve_forever, daemon=True).start()
origin = f'http://127.0.0.1:{server.server_port}'
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=which('chromium'))
    context = browser.new_context()
    page = context.new_page()
    page.goto(origin + '/?leitura=offline')
    page.evaluate('async () => { await navigator.serviceWorker.ready; }')
    page.wait_for_function('!!navigator.serviceWorker.controller')
    encoded = page.evaluate("""async () => {
      const en = new TextEncoder(), pass = en.encode('senha-local-de-teste');
      const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
      const material = await crypto.subtle.importKey('raw',pass,'PBKDF2',false,['deriveKey']);
      const key = await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:310000,salt},material,{name:'AES-GCM',length:256},false,['encrypt']);
      const data = {format:'alfred-local-backup',version:2,data:{files:[{name:'Meu texto',noteText:'material de teste'}]}};
      const cipher = await crypto.subtle.encrypt({name:'AES-GCM',iv},key,en.encode(JSON.stringify(data)));
      const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes)));
      return JSON.stringify({format:'alfred-encrypted-backup',version:1,kdf:'PBKDF2-SHA-256',iterations:310000,algorithm:'AES-GCM',salt:b64(salt),iv:b64(iv),ciphertext:b64(cipher)});
    }""")
    context.set_offline(True)
    page.reload()
    page.get_by_label('Arquivo criptografado').set_input_files({'name':'fixture.json','mimeType':'application/json','buffer':encoded.encode()})
    page.get_by_label('Senha individual').fill('senha-errada')
    page.get_by_text('Desbloquear para leitura').click()
    expect(page.get_by_role('status')).to_contain_text('Senha incorreta')
    page.get_by_label('Senha individual').fill('senha-local-de-teste')
    page.get_by_text('Desbloquear para leitura').click()
    page.get_by_text('Meu texto').click()
    expect(page.get_by_text('material de teste')).to_be_visible()
    page.get_by_text('Bloquear biblioteca').click()
    expect(page.get_by_text('material de teste')).to_have_count(0)
    assert page.evaluate('async () => (await indexedDB.databases()).length') == 0
    browser.close()
server.shutdown()
print('PASS: leitura offline após recarga, senha incorreta, desbloqueio e bloqueio sem banco em claro.')
