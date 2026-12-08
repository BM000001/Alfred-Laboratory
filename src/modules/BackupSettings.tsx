import { useState, type ChangeEvent } from 'react';
import { createBackup, inspectBackup, restoreBackup } from './backup/backupService';
import { decryptBackup, encryptBackup, isEncryptedBackup } from './backup/encryptedBackup';

import { readVault, writeVault } from './backup/localVault';
import { uploadSnapshot, downloadSnapshot, readExpectedRevision, rememberRevision } from './backup/cloudSnapshot';
import { studentRequestHeaders } from '../storage/studentSession';

const MAX_BACKUP_BYTES = 100 * 1024 * 1024;

function assertBackupSize(size: number) {
  if (size > MAX_BACKUP_BYTES) throw new Error('O backup excede o limite de 100 MiB.');
}

type BackupPreview = ReturnType<typeof inspectBackup>;

const labels: Record<string, string> = {
  tasks: 'Tarefas', projects: 'Projetos', appointments: 'Compromissos',
  disciplines: 'Disciplinas', studyTopics: 'Conteúdos de estudo',
  studyFlashcards: 'Flashcards', studyQuestions: 'Questões de simulados',
  studyQuizAttempts: 'Tentativas de simulados', studyLearningProgress: 'Progresso de aprendizagem',
  focusSessions: 'Sessões Pomodoro', memories: 'Memórias do Alfred', files: 'Arquivos',
};

function downloadJson(content: string, filename: string) {
  const blob = new Blob([content], { type: 'application/json' });
  assertBackupSize(blob.size);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Do not revoke synchronously: some browsers start the download after click returns.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function BackupSettings() {
  const [preview, setPreview] = useState<BackupPreview | null>(null);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);
  const [exportPassword, setExportPassword] = useState('');
  const [exportPasswordConfirm, setExportPasswordConfirm] = useState('');
  const [encryptedRaw, setEncryptedRaw] = useState<string | null>(null);
  const [encryptedPassword, setEncryptedPassword] = useState('');

  const [remoteRevision, setRemoteRevision] = useState('');
  async function fetchRemote() {
    setBusy(true); setError(''); setPreview(null); setEncryptedRaw(null); setRemoteRevision('');
    try {
      const previous = remoteRevision && encryptedRaw ? {revision: remoteRevision, ciphertext: encryptedRaw} : undefined;
      const remote = await downloadSnapshot(previous);
      if (!isEncryptedBackup(remote.ciphertext)) throw new Error('Cópia remota inválida.');
      setRemoteRevision(remote.revision);
      setEncryptedRaw(remote.ciphertext);
      setFeedback('Informe a senha para conferir a cópia deste estudante.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Falha de sincronização.'); }
    finally { setBusy(false); }
  }
  async function exportData() {
    setBusy(true); setError(''); setFeedback('');
    try {
      const json = await createBackup();
      downloadJson(json, `alfred-backup-${new Date().toISOString().slice(0, 10)}.json`);
      setFeedback('Backup gerado. Guarde o arquivo em um local seguro.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível gerar o backup.'); }
    finally { setBusy(false); }
  }

  async function exportOfflineVault() {
    setBusy(true); setError(''); setFeedback('');
    try {
      const owner = studentRequestHeaders()['X-Alfred-Student'];
      const copy = await readVault(owner);
      if (!copy) throw new Error('Nenhuma biblioteca offline salva neste dispositivo.');
      downloadJson(copy.encrypted, `alfred-biblioteca-offline-${new Date().toISOString().slice(0, 10)}.json`);
      setFeedback('Biblioteca offline criptografada exportada. Use a senha da biblioteca para abrir o arquivo.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível exportar a biblioteca offline.'); }
    finally { setBusy(false); }
  }

  async function exportEncryptedData(destination: 'file' | 'cloud' | 'local' = 'file') {
    setError(''); setFeedback('');
    if (exportPassword !== exportPasswordConfirm) {
      setError('As senhas não correspondem. Confira os dois campos.');
      return;
    }
    setBusy(true);
    try {
      const owner = studentRequestHeaders()['X-Alfred-Student'];
      // Another tab can change the shared revision while the backup is created and encrypted.
      const expectedRevision = destination === 'cloud' ? readExpectedRevision() : null;
      const prior = destination === 'local' ? await readVault(owner) : undefined;
      const json = await createBackup();
      const encrypted = await encryptBackup(json, exportPassword);
      if (destination === 'local') {
        if (await decryptBackup(encrypted, exportPassword) !== json) throw new Error('Falha na verificação da cópia.');
        await writeVault(owner, encrypted, prior?.revision);
      } else if (destination === 'cloud') await uploadSnapshot(encrypted, expectedRevision);
      else downloadJson(encrypted, `alfred-backup-criptografado-${new Date().toISOString().slice(0, 10)}.json`);
      setExportPassword('');
      setExportPasswordConfirm('');
      setFeedback(destination === 'local' ? 'Biblioteca protegida salva neste dispositivo.' : destination === 'cloud' ? 'Cópia criptografada sincronizada.' : 'Backup criptografado gerado. A senha não pode ser recuperada; guarde-a separadamente do arquivo.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível criptografar o backup.'); }
    finally { setBusy(false); }
  }

  async function selectBackup(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setPreview(null); setEncryptedRaw(null); setEncryptedPassword(''); setError(''); setFeedback('');
    setRemoteRevision('');
    if (!file) return;
    try {
      assertBackupSize(file.size);
      const raw = await file.text();
      if (isEncryptedBackup(raw)) {
        setEncryptedRaw(raw);
        setFeedback('Backup criptografado detectado. Informe a senha para descriptografar e conferir o conteúdo antes de restaurar.');
      } else {
        setPreview(inspectBackup(raw));
      }
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível ler o backup.'); }
    event.target.value = '';
  }

  async function decryptSelectedBackup() {
    if (!encryptedRaw || !encryptedPassword || busy) return;
    setBusy(true); setError(''); setFeedback('');
    try {
      const plaintext = await decryptBackup(encryptedRaw, encryptedPassword);
      setPreview(inspectBackup(plaintext));
      setEncryptedRaw(null);
      setEncryptedPassword('');
      setFeedback('Backup descriptografado e validado. Confira os registros antes de restaurar.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível descriptografar o backup.'); }
    finally { setBusy(false); }
  }

  async function confirmRestore() {
    if (!preview) return;
    const warning = preview.legacyStudyData
      ? 'Este backup antigo não inclui flashcards, questões, tentativas de simulados ou progresso de aprendizagem. Se a restauração remover vínculos dos registros de estudo preservados, ela será bloqueada. Exporte primeiro um backup atual.'
      : 'As coleções incluídas no backup serão substituídas, inclusive flashcards, questões, tentativas e progresso das aulas. O histórico das trilhas guiadas é combinado com o histórico local.';
    if (!window.confirm('Atenção: a restauração substituirá os dados cobertos pelo backup neste dispositivo. ' + warning + ' A operação não pode ser desfeita. Deseja continuar?')) return;
    setBusy(true); setError(''); setFeedback('');
    try {
      await restoreBackup(preview.payload);
      if (remoteRevision) rememberRevision(remoteRevision);
      setRemoteRevision('');
      setFeedback('Backup restaurado. Recarregue a página para atualizar todos os módulos.');
      setPreview(null);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível restaurar o backup.'); }
    finally { setBusy(false); }
  }

  return <section className="backup-settings">
    <article className="entry-panel">
      <span className="card-label">PROTEÇÃO DOS SEUS DADOS</span>
      <h2>Backup local</h2>
      <p>Exporte tarefas, projetos, agenda, disciplinas, flashcards, questões, tentativas de simulados, progresso de aprendizagem, histórico Pomodoro, memórias e arquivos em um único documento. O Alfred não envia esses dados para um servidor. O histórico de mensagens não é incluído no backup e permanece neste dispositivo.</p>
      <button className="primary-action" type="button" disabled={busy} onClick={() => void exportData()}>{busy ? 'Processando...' : 'Exportar backup JSON'}</button>
    </article>
    <article className="entry-panel">
      <span className="card-label">PRIVACIDADE ADICIONAL</span>
      <h2>Backup criptografado</h2>
      <p>Proteja o arquivo com AES-GCM de 256 bits e uma senha derivada por PBKDF2-SHA-256. Use uma senha longa e guarde-a em segurança: sem ela, não será possível restaurar o arquivo.</p>
      <label className="field-label" htmlFor="backup-export-password">Senha (mínimo 12 caracteres)</label>
      <input id="backup-export-password" type="password" autoComplete="new-password" minLength={12} value={exportPassword} onChange={(event) => setExportPassword(event.target.value)} disabled={busy} />
      <label className="field-label" htmlFor="backup-export-password-confirm">Confirme a senha</label>
      <input id="backup-export-password-confirm" type="password" autoComplete="new-password" minLength={12} value={exportPasswordConfirm} onChange={(event) => setExportPasswordConfirm(event.target.value)} disabled={busy} />
      <button className="primary-action" type="button" disabled={busy || exportPassword.length < 12 || !exportPasswordConfirm} onClick={() => void exportEncryptedData()}>{busy ? 'Processando...' : 'Exportar backup criptografado'}</button>
      <p><a href="?leitura=offline">Abrir arquivo criptografado para estudar offline</a></p>
      {studentRequestHeaders()['X-Alfred-Student'] && <>
        <p>Guarde o identificador para a leitura offline: <code>{studentRequestHeaders()['X-Alfred-Student']}</code></p>
        <button type="button" disabled={busy || exportPassword.length < 12 || !exportPasswordConfirm}
          onClick={() => void exportEncryptedData('local')}>Salvar biblioteca criptografada neste dispositivo</button>
        <p>O arquivo inclui as anotações já salvas na biblioteca offline.</p>
        <button type="button" disabled={busy} onClick={() => void exportOfflineVault()}>Exportar biblioteca offline criptografada</button>
        <p>A sincronização envia uma cópia criptografada por senha. Limite da prévia: 8 MiB por estudante.</p>
        <button type="button" disabled={busy || exportPassword.length < 12 || !exportPasswordConfirm}
          onClick={() => void exportEncryptedData('cloud')}>Sincronizar cópia criptografada</button>
        <button type="button" disabled={busy} onClick={() => void fetchRemote()}>Conferir cópia da nuvem</button>
      </>}
    </article>
    <article className="entry-panel">
      <span className="card-label">RECUPERAÇÃO</span>
      <h2>Restaurar backup</h2>
      <p>Selecione um backup JSON criado pelo Alfred. Backups criptografados pedem senha antes de mostrar a prévia. A restauração substitui as coleções incluídas no backup; registros locais não exportados continuam no dispositivo.</p>
      <label className="file-upload-button">Selecionar backup<input type="file" accept="application/json,.json" aria-label="Selecionar arquivo de backup" onChange={selectBackup} disabled={busy} /></label>
      {encryptedRaw && <div className="backup-preview" aria-live="polite">
        <strong>Backup criptografado detectado</strong>
        <label className="field-label" htmlFor="backup-import-password">Senha do backup</label>
        <input id="backup-import-password" type="password" autoComplete="current-password" value={encryptedPassword} onChange={(event) => setEncryptedPassword(event.target.value)} disabled={busy} />
        <button className="primary-action" type="button" disabled={busy || !encryptedPassword} onClick={() => void decryptSelectedBackup()}>{busy ? 'Descriptografando...' : 'Descriptografar e conferir'}</button>
      </div>}
      {preview && <div className="backup-preview" aria-live="polite">
        <strong>Backup de {new Date(preview.createdAt).toLocaleString('pt-BR')}</strong>
        <ul>{Object.entries(preview.counts).map(([key, count]) => <li key={key}>{labels[key]}: {count}</li>)}</ul>
        {preview.legacyStudyData && <p role="alert">Atenção: backup antigo sem coleções completas de estudo. Ele não recupera flashcards, questões, tentativas ou progresso omitidos do arquivo. A restauração será bloqueada se remover vínculos dos registros de estudo preservados. Exporte seu backup atual antes de restaurar.</p>}
        <button className="primary-action danger-action" type="button" disabled={busy} onClick={() => void confirmRestore()}>Substituir dados e restaurar</button>
      </div>}
    </article>
    {error && <p className="module-error" role="alert">{error}</p>}
    {feedback && <p className="module-feedback" role="status">{feedback}</p>}
  </section>;
}
