import { useEffect, useRef, useState } from 'react';
import { programming } from './programming';
import { mathematics } from './mathematics';
import { history } from './history';
import { english } from './english';
import { maxCurriculumBytes, parseCurriculum, type Curriculum } from './contract';
import { CurriculumRunner } from './CurriculumRunner';
import { openCurriculum, type CurriculumSession } from './session';
import './curriculum.css';

const authored = [programming, mathematics, history, english];

function readPackage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Arquivo inválido.'));
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo.'));
    reader.readAsText(file);
  });
}

function downloadPackage(program: Curriculum) {
  const blob = new Blob([JSON.stringify(program)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = program.id + '-v' + program.revision + '.json';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function CurriculumLibrary({ onClose }: { onClose: () => void }) {
  const [session, setSession] = useState<CurriculumSession>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, [session]);

  async function load(read: () => Promise<Curriculum>) {
    setBusy(true);
    setError('');
    try { setSession(await openCurriculum(await read())); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível abrir a trilha.'); }
    finally { setBusy(false); }
  }

  return <section className="curriculum-library" aria-labelledby="curriculum-title">
    <button className="text-action" type="button" disabled={busy} onClick={() => session ? setSession(undefined) : onClose()}>← {session ? 'Todas as trilhas' : 'Voltar às disciplinas'}</button>
    <h2 id="curriculum-title" tabIndex={-1} ref={heading}>{session?.program.title ?? 'Trilhas guiadas'}</h2>
    {error && <p className="module-error" role="alert">{error}</p>}
    {session ? <>
      <button type="button" className="text-action" onClick={() => downloadPackage(session.program)}>Baixar pacote da trilha</button>
      <CurriculumRunner key={session.disciplineId} session={session} />
    </> : <>
      <p>Trilhas autorais em português com atividades locais e progresso salvo neste navegador.</p>
      <ul className="curriculum-catalog">{authored.map(program => <li key={program.id}>
        <button className="discipline-option" type="button" disabled={busy}
          onClick={() => void load(async () => parseCurriculum(JSON.stringify(program)))}>
          <strong>{program.title}</strong><span>{program.description}</span>
        </button>
      </li>)}</ul>
      <details className="interface-disclosure">
        <summary>Abrir pacote de outra biblioteca</summary>
        <p>Escolha um arquivo alfred.curriculum v1. Guarde o arquivo para reabrir a trilha e retomar seu progresso.</p>
        <label className="field-label">Arquivo da trilha
          <input type="file" disabled={busy} accept=".json,application/json" onChange={event => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = '';
            if (!file) return;
            if (file.size > maxCurriculumBytes) { setError('O pacote excede o limite de 256 KiB.'); return; }
            void load(async () => parseCurriculum(await readPackage(file)));
          }} />
        </label>
      </details>
    </>}
  </section>;
}
