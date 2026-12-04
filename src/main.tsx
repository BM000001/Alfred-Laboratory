import { openOfflineReader } from './modules/backup/offlineReader';
import './styles/design.css';
import './styles/interface.css';
import { bindStudent, endStudentSession, type StudentSession } from './storage/studentSession';

const privatePreview = location.hostname === 'alfred-studies-iphone-preview.alfred-bm-laboratory.workers.dev'
  || location.origin === import.meta.env.VITE_STUDIES_AI_ORIGIN;
const root = document.getElementById('root')!;

async function openPrivateApp() {
  let mounted = false;
  let revision = 0;
  let stopped = false;
  function lock() {
    revision++;
    root.hidden = true;
  }
  function closeSession() {
    stopped = true;
    endStudentSession();
    lock();
    location.reload();
  }
  async function verify() {
    if (document.hidden || stopped) return;
    lock();
    const check = revision;
    try {
      const response = await fetch('/api/studies/session', {
        method: 'POST', credentials: 'same-origin', redirect: 'error', cache: 'no-store',
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) throw new Error();
      const session: StudentSession = await response.json();
      if (check !== revision) return;
      bindStudent(session);
      if (!mounted) {
        mounted = true;
        await import('./renderApp');
      }
      if (check === revision) root.hidden = false;
    } catch {
      if (check !== revision) return;
      if (mounted) { closeSession(); return; }
      root.hidden = false;
      root.textContent = 'Conecte-se para verificar a conta e abrir seus materiais. ';
      const retry = document.createElement('a');
      retry.href = location.href;
      retry.textContent = 'Entrar novamente';
      const offline = document.createElement('a');
      offline.href = '?leitura=offline';
      offline.textContent = 'Abrir biblioteca offline';
      root.append(retry, ' · ', offline);
    }
  }
  window.addEventListener('storage', event => {
    if (event.key !== 'alfred-private-logout') return;
    stopped = true;
    endStudentSession();
    lock();
    const message = document.createElement('p');
    message.textContent = 'Sessão encerrada em outra aba. ';
    const login = document.createElement('a');
    login.href = '/';
    login.textContent = 'Entrar novamente';
    message.append(login);
    root.replaceWith(message);
  });
  document.addEventListener('click', event => {
    if ((event.target as Element)?.closest?.('a[href="/cdn-cgi/access/logout"]')) {
      stopped = true;
      endStudentSession();
      lock();
      localStorage.setItem('alfred-private-logout', crypto.randomUUID());
    }
  }, true);
  document.addEventListener('visibilitychange', () => document.hidden ? lock() : void verify());
  window.addEventListener('pagehide', lock);
  window.addEventListener('pageshow', event => { if (event.persisted) void verify(); });
  window.addEventListener('focus', verify);
  await verify();
}
if (new URLSearchParams(location.search).get('leitura') === 'offline') openOfflineReader(root);
else if (privatePreview) void openPrivateApp();
else void import('./renderApp');
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js', {
      scope: import.meta.env.BASE_URL,
      updateViaCache: 'none',
    }).catch(() => {
      // A aplicação continua funcional; apenas o reaproveitamento offline dos assets OCR fica indisponível.
    });
  });
}
