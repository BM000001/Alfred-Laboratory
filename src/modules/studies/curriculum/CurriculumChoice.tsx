import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import type { CurriculumQuestion } from './contract';

export function CurriculumChoice({ question, result, onAnswer, busy, canRetry = false, showHint = false }: {
  question: CurriculumQuestion;
  result?: number;
  onAnswer: (selected: number) => Promise<boolean>;
  busy: boolean;
  canRetry?: boolean;
  showHint?: boolean;
}) {
  const groupName = useId();
  const feedback = useRef<HTMLParagraphElement>(null);
  const firstOption = useRef<HTMLInputElement>(null);
  const interacted = useRef(false);
  const [selected, setSelected] = useState<number>();
  const [retry, setRetry] = useState(false);
  const answered = result !== undefined && !retry;
  const chosen = answered ? result : selected;
  useEffect(() => { if (interacted.current && answered) feedback.current?.focus(); }, [answered]);
  useEffect(() => { if (retry) firstOption.current?.focus(); }, [retry]);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (selected === undefined) return;
    interacted.current = true;
    if (await onAnswer(selected)) setRetry(false);
  }
  return <form onSubmit={submit} className="curriculum-choice">
    <fieldset disabled={busy || answered}>
      <legend>{question.prompt}</legend>
      {question.options.map((option, index) => <label key={index}>
        <input type="radio" ref={index === 0 ? firstOption : undefined} name={groupName} checked={chosen === index} onChange={() => setSelected(index)} />
        <span>{option.label}</span>
      </label>)}
    </fieldset>
    {showHint && !answered && <details className="interface-disclosure"><summary>Ver dica</summary><p>{question.hint}</p></details>}
    {answered && <div role="status">
      <p ref={feedback} tabIndex={-1}><strong>{result === question.correct ? 'Resposta correta.' : 'Revise este raciocínio.'}</strong> {question.options[result].feedback}</p>
      {canRetry && result !== question.correct && <button className="text-action" type="button" onClick={() => { setSelected(undefined); setRetry(true); }}>Tentar novamente</button>}
    </div>}
    {!answered && <button type="submit" className="primary-action" disabled={busy || selected === undefined}>Confirmar resposta</button>}
  </form>;
}
