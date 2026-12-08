import { useState } from 'react';
import type { CurriculumUnit } from './contract';
import type { CurriculumActivity } from './progressEvent';

type Submission = Extract<CurriculumActivity, { kind: 'project' }>;

export function CurriculumProject({ project, submission, busy, onSave }: {
  project: CurriculumUnit['project'];
  submission?: Submission;
  busy: boolean;
  onSave: (activity: Submission) => Promise<boolean>;
}) {
  const [response, setResponse] = useState(submission?.response ?? '');
  const [checked, setChecked] = useState<number[]>(submission?.checked ?? []);
  const [compare, setCompare] = useState(Boolean(submission));

  return <div className="curriculum-project">
    <p>{project.prompt}</p>
    <form onSubmit={event => {
      event.preventDefault();
      if (response.trim()) void onSave({ kind: 'project', response: response.trim(), checked });
    }}>
      <label className="field-label">Sua solução ou relato da prática
        <textarea rows={5} value={response} maxLength={1800} onChange={event => setResponse(event.target.value)} required />
      </label>
      {!compare && <button type="button" className="text-action" disabled={!response.trim()} onClick={() => setCompare(true)}>
        Conferir minha solução com a rubrica
      </button>}
      {compare && <>
        <fieldset>
          <legend>Quais critérios sua solução atende?</legend>
          {project.criteria.map((criterion, index) => <label key={index}>
            <input type="checkbox" checked={checked.includes(index)} onChange={event => {
              setChecked(event.target.checked ? [...checked, index] : checked.filter(item => item !== index));
            }} />
            <span><strong>{criterion.title}</strong><br />{criterion.evidence}</span>
          </label>)}
        </fieldset>
        <button type="submit" className="primary-action" disabled={busy || !response.trim()}>Salvar autoavaliação</button>
      </>}
    </form>
    {submission && <p role="status">
      Autoavaliação salva. {submission.checked.length} de {project.criteria.length} critérios assinalados.
      {project.criteria.some((_, index) => !submission.checked.includes(index)) &&
        ` Próximo passo: revise “${project.criteria.find((_, index) => !submission.checked.includes(index))?.title}”.`}
    </p>}
  </div>;
}
