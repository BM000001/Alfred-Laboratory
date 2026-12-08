import { useEffect, useRef, useState } from 'react';
import { AudioExercise } from './AudioExercise';
import { CurriculumChoice } from './CurriculumChoice';
import { CurriculumProject } from './CurriculumProject';
import { CurriculumVisual, FunctionGraph } from './CurriculumVisual';
import type { CurriculumUnit } from './contract';
import type { CurriculumActivity } from './progressEvent';
import { readActivities, recommendActivity, saveActivity, unitStatus, type CurriculumSession, type RecordedActivity, type Stage } from './session';

const stages = [
  ['diagnostic', 'Diagnóstico'], ['lesson', 'Biblioteca'], ['practice', 'Campo de Alvos'],
  ['review', 'Baú'], ['project', 'Laboratório'], ['transfer', 'Castelo'],
] as const;

const localDate = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

export function CurriculumRunner({ session }: { session: CurriculumSession }) {
  const [activities, setActivities] = useState<RecordedActivity[]>();
  const [selection, setSelection] = useState<{ unit: CurriculumUnit; stage: Stage }>();
  const [loadingError, setLoadingError] = useState('');
  const [generation, setGeneration] = useState(0);

  useEffect(() => {
    let current = true;
    readActivities(session).then(events => {
      if (!current) return;
      setActivities(events);
      setSelection(recommendActivity(session.program, events));
      setLoadingError('');
    }, () => { if (current) setLoadingError('Não foi possível abrir o progresso local da trilha.'); });
    return () => { current = false; };
  }, [session, generation]);

  if (loadingError) return <div>
    <p role="alert">{loadingError}</p>
    <button type="button" className="text-action" onClick={() => { setLoadingError(''); setGeneration(count => count + 1); }}>Tentar novamente</button>
  </div>;
  if (!activities || !selection) return <p role="status">Carregando seu progresso…</p>;

  return <CurriculumActivityView session={session} activities={activities} selection={selection}
    navigate={setSelection} onSaved={event => setActivities(current => current?.some(item => item.id === event.id) ? current : [...(current ?? []), event])} />;
}

function CurriculumActivityView({ session, activities, selection, navigate, onSaved }: {
  session: CurriculumSession;
  activities: RecordedActivity[];
  selection: { unit: CurriculumUnit; stage: Stage };
  navigate: (selection: { unit: CurriculumUnit; stage: Stage }) => void;
  onSaved: (event: RecordedActivity) => void;
}) {
  const { unit, stage } = selection;
  const heading = useRef<HTMLHeadingElement>(null);
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { program } = session;
  const status = unitStatus(unit, activities);
  const missingPrerequisites = program.units.filter(candidate =>
    unit.prerequisites.includes(candidate.id) && !unitStatus(candidate, activities).applicationObserved);
  const recommendation = recommendActivity(program, activities);
  const stageName = stages.find(([key]) => key === stage)?.[1];

  useEffect(() => { heading.current?.focus(); }, [unit.id, stage]);

  function go(target: CurriculumUnit, next: Stage) {
    setError('');
    navigate({ unit: target, stage: next });
  }

  async function save(activity: CurriculumActivity) {
    if (pending.current) return false;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      const event = await saveActivity(session, unit, activity);
      onSaved(event);
      return true;
    } catch {
      setError('Não foi possível salvar a atividade. Sua resposta continua nesta tela.');
      return false;
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return <div className="curriculum-runner">
    <p>{program.description}</p>
    <div className="curriculum-navigation">
      <label className="field-label">Unidade
        <select disabled={busy} value={unit.id} onChange={event => {
          const next = program.units.find(item => item.id === event.target.value);
          if (next) go(next, recommendActivity({ ...program, units: [next] }, activities).stage);
        }}>
          {program.units.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
        </select>
      </label>
      {(recommendation.unit.id !== unit.id || recommendation.stage !== stage) && <button type="button"
        className="text-action" disabled={busy} onClick={() => go(recommendation.unit, recommendation.stage)}>
        Continuar pela recomendação · {recommendation.unit.title}
      </button>}
    </div>
    {missingPrerequisites.length > 0 && <div className="curriculum-prerequisites">
      <p>Pré-requisitos a verificar</p>
      <ul>{missingPrerequisites.map(item => <li key={item.id}>
        <button type="button" className="text-action" disabled={busy} onClick={() => go(item, 'lesson')}>{item.title}</button>
      </li>)}</ul>
    </div>}
    <nav className="view-switcher curriculum-stages" aria-label="Etapas da trilha">
      {stages.map(([key, label]) => <button key={key} type="button" disabled={busy}
        aria-current={key === stage ? 'step' : undefined} onClick={() => go(unit, key)}>{label}</button>)}
    </nav>

    <section className="curriculum-stage" aria-labelledby="curriculum-stage-title">
      <h3 id="curriculum-stage-title" ref={heading} tabIndex={-1}>{stageName} · {unit.title}</h3>
      <p>{unit.outcome}</p>
      {error && <p role="alert" className="module-error">{error}</p>}
      <div key={unit.id + ':' + stage}>
        {stage === 'diagnostic' && <>
          {unit.audio && <AudioExercise audio={unit.audio} />}
          <CurriculumChoice question={unit.diagnostic} result={status.diagnostic?.selected} busy={busy}
            onAnswer={selected => save({ kind: 'diagnostic', selected })} />
          {status.diagnostic && <button type="button" className="text-action" onClick={() => go(unit, 'lesson')}>
            {status.diagnostic.selected === unit.diagnostic.correct ? 'Conferir o exemplo resolvido' : 'Revisar a base na Biblioteca'}
          </button>}
        </>}
        {stage === 'lesson' && <>
          {status.diagnostic && status.diagnostic.selected !== unit.diagnostic.correct
            && <p className="curriculum-feedback"><strong>Seu ponto de partida.</strong> {unit.diagnostic.options[status.diagnostic.selected].feedback}</p>}
          {unit.explanation.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          <section className="curriculum-visual">
            <h4>Exemplo resolvido</h4>
            <p>{unit.example.prompt}</p>
            <ol>{unit.example.steps.map((step, index) => <li key={index}>{step}</li>)}</ol>
          </section>
          <CurriculumVisual visual={unit.visual} />
          {unit.graph && <FunctionGraph graph={unit.graph} />}
          {unit.audio && <AudioExercise audio={unit.audio} />}
          <details className="interface-disclosure">
            <summary>Fontes e licença</summary>
            <ul>{program.references.filter(reference => unit.references.includes(reference.id)).map(reference =>
              <li key={reference.id}><a href={reference.url} target="_blank" rel="noopener noreferrer">{reference.title}</a>
                {reference.license && ` · ${reference.license}`}</li>
            )}</ul>
            <p>Material da trilha · {program.license}</p>
          </details>
          {status.lessonComplete
            ? <button type="button" className="text-action" onClick={() => go(unit, 'practice')}>Ir ao Campo de Alvos</button>
            : <button type="button" className="primary-action" disabled={busy} onClick={async () => {
              if (await save({ kind: 'lesson' })) go(unit, 'practice');
            }}>Concluir aula e praticar</button>}
        </>}
        {stage === 'practice' && <>
          <Practice unit={unit} status={status} busy={busy}
            save={(question, selected) => save({ kind: 'practice', question, selected })} />
          {status.latestPractice.every(Boolean) && <p role="status">{status.practiceCorrect} de {unit.practice.length} respostas corretas na tentativa mais recente de cada questão.</p>}
        </>}
        {stage === 'review' && <Review unit={unit} status={status} busy={busy}
          save={recalled => save({ kind: 'review', recalled })} />}
        {stage === 'project' && <CurriculumProject project={unit.project} submission={status.project} busy={busy} onSave={save} />}
        {stage === 'transfer' && <>
          <p>Aplique a ideia em um cenário novo. A primeira resposta compõe o resultado da trilha.</p>
          <CurriculumChoice question={unit.transfer} result={status.transfer?.selected} busy={busy}
            onAnswer={selected => save({ kind: 'transfer', selected })} />
          {status.transfer && status.transfer.selected !== unit.transfer.correct && <>
            {!status.applicationObserved && <button type="button" className="text-action"
              onClick={() => go(unit, 'lesson')}>Revisar este conceito na Biblioteca</button>}
            {unit.recheck && (status.recheck || status.practiceCorrect === unit.practice.length
              ? <section className="curriculum-visual">
                <h4>Nova situação de aplicação</h4>
                <CurriculumChoice question={unit.recheck} result={status.recheck?.selected} busy={busy}
                  onAnswer={selected => save({ kind: 'recheck', selected })} />
              </section>
              : <button type="button" className="text-action" onClick={() => go(unit, 'practice')}>
                Corrigir a prática para abrir outra questão de aplicação
              </button>)}
          </>}
          <Assessment program={program} activities={activities} />
        </>}
      </div>
    </section>
  </div>;
}

type Status = ReturnType<typeof unitStatus>;

function Practice({ unit, status, busy, save }: {
  unit: CurriculumUnit; status: Status; busy: boolean; save: (index: number, selected: number) => Promise<boolean>;
}) {
  const questionSelector = useRef<HTMLSelectElement>(null);
  const [index, setIndex] = useState(() => Math.max(0, status.latestPractice.findIndex(
    (result, index) => result?.selected !== unit.practice[index].correct,
  )));
  return <>
    <label className="field-label">Questão de prática
      <select ref={questionSelector} value={index} disabled={busy} onChange={event => setIndex(Number(event.target.value))}>
        {unit.practice.map((_, index) => <option key={index} value={index}>Questão {index + 1} de {unit.practice.length}</option>)}
      </select>
    </label>
    <CurriculumChoice key={index} question={unit.practice[index]} result={status.latestPractice[index]?.selected} busy={busy}
      showHint canRetry onAnswer={selected => save(index, selected)} />
    {status.latestPractice[index] && index + 1 < unit.practice.length && <button type="button"
      className="text-action" disabled={busy} onClick={() => { setIndex(index + 1); questionSelector.current?.focus(); }}>Próxima questão</button>}
  </>;
}

function Review({ unit, status, busy, save }: {
  unit: CurriculumUnit; status: Status; busy: boolean; save: (recalled: boolean) => Promise<boolean>;
}) {
  const [revealed, setRevealed] = useState(false);
  const revealButton = useRef<HTMLButtonElement>(null);
  const answerText = useRef<HTMLParagraphElement>(null);
  const interacted = useRef(false);
  useEffect(() => {
    if (interacted.current) {
      if (revealed) answerText.current?.focus();
      else revealButton.current?.focus();
    }
  }, [revealed]);
  return <>
    {status.reviewDueAt && <p role="status">
      {status.reviewDueAt <= new Date() ? 'Revisão disponível desde' : 'Próxima revisão'} {localDate.format(status.reviewDueAt)}.
    </p>}
    <p>Responda de memória antes de conferir.</p>
    <p><strong>{unit.card.prompt}</strong></p>
    {revealed ? <>
      <p tabIndex={-1} ref={answerText}>{unit.card.answer}</p>
      <div className="curriculum-review-actions">
        <button type="button" className="text-action" disabled={busy} onClick={async () => { if (await save(false)) setRevealed(false); }}>
          Não consegui recuperar
        </button>
        <button type="button" className="primary-action" disabled={busy} onClick={async () => { if (await save(true)) setRevealed(false); }}>
          Lembrei sem consultar
        </button>
      </div>
    </> : <button ref={revealButton} type="button" className="text-action" onClick={() => { interacted.current = true; setRevealed(true); }}>Revelar resposta</button>}
  </>;
}

function Assessment({ program, activities }: { program: CurriculumSession['program']; activities: RecordedActivity[] }) {
  const units = program.units.map(unit => ({ unit, status: unitStatus(unit, activities) }));
  const answered = units.filter(item => item.status.transfer).length;
  const correct = units.filter(({ unit, status }) => status.transfer?.selected === unit.transfer.correct).length;
  const reviewed = units.filter(item => item.status.reviews).length;
  return <section className="curriculum-visual">
    <h4>Resultado da trilha</h4>
    <p>{answered} de {units.length} verificações respondidas. {correct} corretas na primeira tentativa. {reviewed} unidades com recuperação autoavaliada.</p>
    <ul>{units.map(({ unit, status }) => <li key={unit.id}>{unit.title} · {
      status.transfer === undefined ? 'a verificar'
        : status.transfer.selected === unit.transfer.correct ? 'aplicação observada'
        : status.applicationObserved ? 'aplicação observada após revisão' : 'revisar e praticar'
    }</li>)}</ul>
  </section>;
}
