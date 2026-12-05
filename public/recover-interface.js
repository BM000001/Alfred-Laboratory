const HOST = 'alfred-studies-iphone-preview.alfred-bm-laboratory.workers.dev';

export async function recoverInterface({location, navigator, caches, fetch, now = Date.now}) {
  if (location.protocol !== 'https:' || location.hostname !== HOST || location.port) {
    throw new Error('A recuperação está restrita à prévia privada do Alfred.');
  }
  if (navigator.onLine === false) throw new Error('Conecte-se à internet antes de atualizar.');
  const origin = location.origin;
  const stamp = String(now());
  const response = await fetch(origin + '/version.json?recovery=' + stamp, {
    cache: 'no-store', credentials: 'same-origin', redirect: 'error'
  });
  if (!response.ok || response.redirected) throw new Error('Não foi possível verificar a versão publicada. Renove a sessão.');
  const version = await response.json();
  if (!/^[a-f0-9]{40}$/.test(version.revision ?? '') || !/^[a-f0-9]{16}$/.test(version.build ?? '')) {
    throw new Error('A versão publicada não pôde ser identificada.');
  }
  // The previous service worker does not handle this non-navigation, non-asset request.
  // Never delete IndexedDB, localStorage, sessionStorage, OCR or other application caches.
  if (!navigator.serviceWorker || !caches) throw new Error('Recuperação não disponível neste navegador.');
  const regs = await navigator.serviceWorker.getRegistrations();
  for (const reg of regs) {
    if (reg.scope === origin + '/' && !(await reg.unregister())) {
      throw new Error('Não foi possível remover o registro anterior. Feche as outras abas e tente novamente.');
    }
  }
  for (const key of await caches.keys()) {
    if (/^alfred-app-shell-/.test(key)) await caches.delete(key);
  }
  return {revision: version.revision.slice(0, 7), url: origin + '/?recovered=' + version.build + '&t=' + stamp};
}

if (typeof document !== 'undefined') {
  document.querySelector('a[href="/cdn-cgi/access/logout"]')?.addEventListener('click', () => {
    localStorage.setItem('alfred-private-logout', crypto.randomUUID());
  });
  const button = document.getElementById('recover');
  const status = document.getElementById('status');
  button?.addEventListener('click', async () => {
    button.disabled = true;
    status.textContent = 'Verificando a versão e recuperando a interface…';
    try {
      const result = await recoverInterface({location: window.location, navigator: window.navigator, caches: window.caches, fetch: window.fetch.bind(window)});
      status.textContent = 'Versão ' + result.revision + ' verificada. Reabrindo o Alfred…';
      window.location.replace(result.url);
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : 'Não foi possível atualizar. Seus materiais não foram apagados.';
      button.disabled = false;
    }
  });
}
