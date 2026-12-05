import { readVault, recoverPreviousVault, writeVault } from './localVault';
import { decryptBackup, encryptBackup } from './encryptedBackup';
import { decodeBase64, encodeBase64 } from './backupBase64';
import type { StoredFile } from '../files/types';

type PortableFile = Omit<StoredFile, 'blob'> & {contentBase64:string};

export function openOfflineReader(root: HTMLElement) {
  let epoch = 0;
  const panel = document.createElement('main');
  panel.className = 'entry-panel';
  root.replaceChildren(panel);
  function locked() {
    epoch++;
    panel.innerHTML = `<h1>Biblioteca offline</h1><form><label>Arquivo criptografado do Alfred
      <input type="file" accept=".json,application/json"></label>
      <label>Ou identificador da biblioteca neste dispositivo <input name="library" autocomplete="off"></label>
      <label><input type="checkbox" name="previous"> Abrir cópia local anterior</label>
      <label>Senha individual <input required type="password" autocomplete="off"></label>
      <button type="submit">Desbloquear para leitura</button></form><p role="status"></p><a href="./">Voltar ao Alfred</a>`;
    const form = panel.querySelector('form')!;
    const status = panel.querySelector('[role=status]')!;
    form.onsubmit = async event => {
      event.preventDefault();
      const attempt = ++epoch;
      const file = form.querySelector<HTMLInputElement>('[type=file]')!.files?.[0];
      const secret = form.querySelector<HTMLInputElement>('[type=password]')!;
      const password = secret.value;
      secret.value = '';
      try {
        if (file && file.size > 100 * 1024 * 1024) throw new Error('Selecione um backup de até 100 MiB.');
        const id = form.querySelector<HTMLInputElement>('[name=library]')!.value.trim();
        const previous = form.querySelector<HTMLInputElement>('[name=previous]')!.checked;
        const copy = file ? undefined : await readVault(id, previous);
        let revision = copy?.revision;
        const raw = file ? await file.text() : copy?.encrypted;
        if (!raw) throw new Error('Cópia local indisponível. Selecione o arquivo exportado.');
        const data = JSON.parse(await decryptBackup(raw, password));
        if (data.format !== 'alfred-local-backup' || ![1,2].includes(data.version) || !Array.isArray(data.data?.files)) {
          throw new Error('Backup incompatível.');
        }
        if (epoch !== attempt) return;
        const content = document.createDocumentFragment();
        const close = document.createElement('button');
        close.textContent = 'Bloquear biblioteca';
        close.onclick = locked;
        content.append(close);
        if (previous && copy) {
          const restore = document.createElement('button');
          const feedback = document.createElement('p');
          feedback.setAttribute('role', 'status');
          restore.textContent = 'Recuperar esta versão da biblioteca';
          restore.onclick = async () => {
            restore.disabled = true;
            try {
              await recoverPreviousVault(id, copy.revision);
              if (attempt !== epoch) return;
              locked();
              panel.querySelector('[role=status]')!.textContent =
                'Versão recuperada. Desbloqueie a biblioteca atual para editar. A versão substituída está disponível como cópia anterior.';
            } catch (error) {
              feedback.textContent = error instanceof Error ? error.message : 'Falha ao recuperar a biblioteca.';
              restore.disabled = false;
            }
          };
          content.append(restore, feedback);
        }
        const editors = new Map<PortableFile, HTMLTextAreaElement>();
        for (const item of data.data.files as PortableFile[]) {
          const details = document.createElement('details');
          const title = document.createElement('summary');
          title.textContent = item.name;
          const text = document.createElement('pre');
          text.textContent = item.noteText ?? item.extraction?.text ?? item.processing?.raw?.text ??
            (/^text\/plain/.test(item.type) ? new TextDecoder().decode(decodeBase64(item.contentBase64)) : 'Sem texto extraído.');
          details.append(title, text);
          if (copy && !previous && item.kind === 'note') {
            const editor = document.createElement('textarea');
            editor.setAttribute('aria-label', 'Editar anotação ' + item.name);
            editor.value = item.noteText ?? '';
            editors.set(item, editor);
            text.replaceWith(editor);
          }
          for (const lesson of item.processing?.aiLessons ?? []) {
            const heading = document.createElement('h2');
            heading.textContent = lesson.title;
            const explanation = document.createElement('p');
            explanation.textContent = lesson.explanation;
            details.append(heading, explanation);
          }
          content.append(details);
        }
        if (!data.data.files.length) content.append('Nenhum material neste backup.');
        if (editors.size) {
          const save = document.createElement('button');
          const feedback = document.createElement('p');
          feedback.setAttribute('role', 'status');
          save.textContent = 'Salvar anotações criptografadas';
          save.onclick = async () => {
            save.disabled = true;
            try {
              for (const [note, editor] of editors) {
                if (editor.value === note.noteText) continue;
                const bytes = new TextEncoder().encode(editor.value);
                note.noteText = editor.value;
                note.contentBase64 = encodeBase64(bytes);
                note.size = bytes.length;
                note.updatedAt = new Date().toISOString();
              }
              const encrypted = await encryptBackup(JSON.stringify(data), password);
              if (attempt !== epoch) return;
              revision = await writeVault(id, encrypted, revision);
              feedback.textContent = 'Anotações salvas na biblioteca protegida deste dispositivo.';
            } catch (error) {
              feedback.textContent = error instanceof Error ? error.message : 'Falha ao salvar as anotações.';
            } finally { save.disabled = false; }
          };
          content.append(save, feedback);
        }
        panel.replaceChildren(content);
      } catch (error) {
        if (epoch === attempt) status.textContent = error instanceof Error ? error.message : 'Falha ao abrir a biblioteca.';
      }
    };
  }
  locked();
  document.addEventListener('visibilitychange', () => { if (document.hidden) locked(); });
  window.addEventListener('pagehide', locked);
}
