import { requiredTrailQuestions, TRAIL_DIFFICULTIES } from './trailModel';
import { useState } from 'react';
import { DEFAULT_STUDY_PLAN, PLAN_LIMITS, STUDY_DEPTHS, STUDY_OBJECTIVES, validStudyPlan, type StudyPlan, type StudyInventory } from './studyGenerationPlan';

export function StudyGenerationSettings({initial,inventory,busy,consent,pending,onGenerate}:{
  initial?:StudyPlan; inventory?:StudyInventory; busy:boolean; consent:boolean; pending:boolean;
  onGenerate:(plan:StudyPlan)=>void;
}){
  const [plan,setPlan]=useState<StudyPlan>(initial?.targetPractice ? DEFAULT_STUDY_PLAN : initial??DEFAULT_STUDY_PLAN);
  const [lessonId, setLessonId] = useState('');
  const reached=!!inventory&&(['lessons','questions','flashcards'] as const).every(key=>inventory[key]>=plan[key]);
  function addToInventory(kind: 'lessons' | 'questions', objective: StudyPlan['objective'], batch?: number) {
    if (!inventory || inventory[kind] >= PLAN_LIMITS[kind]) return;
    const next: StudyPlan = {
      lessons: inventory.lessons, questions: inventory.questions, flashcards: inventory.flashcards,
      difficulty: plan.difficulty, objective, depth: objective === 'deepen' ? 'detailed' : plan.depth,
      scope: batch ? 'batch' : 'all', batch, [kind]: inventory[kind] + 1,
    };
    setPlan(next);
    onGenerate(next);
  }
  return <fieldset disabled={busy} className="study-generation-settings">
    <legend>Preparação personalizada</legend>
    <p>Metas iniciais editáveis por material. Cada chamada consulta um lote e salva até dois itens de cada tipo. Continue em etapas, respeitando a cota gratuita.</p>
    <label className="field-label">Abrangência
      <select value={plan.scope} disabled={pending}
        onChange={event=>setPlan(current=>({...current,scope:event.target.value as StudyPlan['scope']}))}>
        <option value="all">Material completo</option>
        <option value="batch">Trecho prioritário</option>
      </select>
    </label>
    {plan.scope === 'batch' && <label className="field-label">Número do lote prioritário
      <input type="number" min={1} max={inventory?.coverage?.total} step={1} value={plan.batch ?? ''}
        disabled={pending} onChange={event=>setPlan(current=>({...current,batch:Number(event.target.value)}))}/>
    </label>}
    {(['lessons','questions','flashcards'] as const).map(key=><label key={key} className="field-label">
      {key==='lessons'?'Aulas':key==='questions'?'Questões':'Flashcards'} {inventory? `· ${inventory[key]} disponíveis`:''}
      <input aria-label={key==='lessons'?'Meta de aulas':key==='questions'?'Meta de questões':'Meta de flashcards'} type="number" min={0} max={PLAN_LIMITS[key]} step={1} value={plan[key]} disabled={pending}
        onChange={event=>setPlan(current=>({...current,[key]:Number(event.target.value)}))}/>
    </label>)}
    <label className="field-label">Dificuldade solicitada
      <select value={plan.difficulty} disabled={pending} onChange={event=>setPlan(current=>({...current,difficulty:event.target.value as StudyPlan['difficulty']}))}>
        <option value="mixed">Variada (básica, intermediária e avançada)</option><option value="easy">Básica</option><option value="medium">Intermediária</option><option value="hard">Avançada</option>
      </select>
    </label>
    <label className="field-label">Objetivo de estudo
      <select value={plan.objective ?? 'learn'} disabled={pending}
        onChange={event=>setPlan(current=>({...current,objective:event.target.value as StudyPlan['objective']}))}>
        {Object.entries(STUDY_OBJECTIVES).map(([value, label])=><option key={value} value={value}>{label}</option>)}
      </select>
    </label>
    <label className="field-label">Profundidade das explicações
      <select value={plan.depth ?? 'standard'} disabled={pending}
        onChange={event=>setPlan(current=>({...current,depth:event.target.value as StudyPlan['depth']}))}>
        {Object.entries(STUDY_DEPTHS).map(([value, label])=><option key={value} value={value}>{label}</option>)}
      </select>
    </label>
    {inventory&&<p>Questões atuais: {inventory.levels.easy} básicas · {inventory.levels.medium} intermediárias · {inventory.levels.hard} avançadas.</p>}
    {inventory && !pending && TRAIL_DIFFICULTIES.map((difficulty, index) => {
      const required = requiredTrailQuestions('quiz')!;
      const count = (inventory.unitLevels ?? inventory.levels)[difficulty];
      if (count >= required) return null;
      return <button key={difficulty} type="button" disabled={!consent} onClick={() => onGenerate({
        scope: 'all', targetPractice: true, difficulty, lessons: 0, flashcards: 0, questions: required,
      })}>Complementar nível {index + 1} do Campo de Alvos · {count}/{required}</button>;
    })}
    {reached&&!pending&&<p role="status">Metas atingidas. Aumente as metas para criar mais conteúdo; seus itens existentes serão preservados.</p>}
    <button className="primary-action" type="button" disabled={!consent||!validStudyPlan(plan)||(!pending&&(reached || (plan.scope === 'batch' && (plan.batch ?? 0) > (inventory?.coverage?.total ?? Infinity))))}
      onClick={()=>onGenerate(plan)}>{pending?'Retomar geração salva':'Preparar próximo lote com IA'}</button>
    {inventory && reached && !pending && <div>
      <button className="text-action" type="button" disabled={!consent || inventory.lessons >= PLAN_LIMITS.lessons}
        onClick={() => addToInventory('lessons', 'learn')}>Ampliar com mais uma aula</button>
      {plan.scope === 'batch' && !!plan.batch && plan.batch <= (inventory.coverage?.total ?? 0) &&
        <button className="text-action" type="button" disabled={!consent || inventory.lessons >= PLAN_LIMITS.lessons}
          onClick={() => addToInventory('lessons', 'deepen', plan.batch)}>Aprofundar o lote selecionado</button>}
      {!!inventory.coverage?.gaps.length &&
        <button className="text-action" type="button" disabled={!consent || inventory.lessons >= PLAN_LIMITS.lessons}
          onClick={() => addToInventory('lessons', 'learn', inventory.coverage?.gaps[0].batch)}>Complementar o primeiro lote pendente</button>}
      <button className="text-action" type="button" disabled={!consent || inventory.questions >= PLAN_LIMITS.questions}
        onClick={() => addToInventory('questions', 'practice')}>Praticar com uma nova questão</button>
      {!!inventory.lessonsForAlternative?.length && <div>
        <label className="field-label">Aula para regenerar
          <select value={lessonId} onChange={event => setLessonId(event.target.value)}>
            <option value="">Escolher aula</option>
            {inventory.lessonsForAlternative.map(lesson => <option key={lesson.id} value={lesson.id}>{lesson.title}</option>)}
          </select>
        </label>
        <button className="text-action" type="button" disabled={!consent || !lessonId || inventory.lessons >= PLAN_LIMITS.lessons}
          onClick={() => onGenerate({
            scope:'all', alternativeLessonId:lessonId, difficulty:plan.difficulty, depth:plan.depth,
            lessons:inventory.lessons + 1, questions:inventory.questions, flashcards:inventory.flashcards,
          })}>Regenerar como aula alternativa</button>
      </div>}
      {!!inventory.coverage?.reviewBatch &&
        <button className="text-action" type="button" disabled={!consent || inventory.questions >= PLAN_LIMITS.questions}
          onClick={() => addToInventory('questions', 'diagnose', inventory.coverage?.reviewBatch)}>Revisar um erro recente</button>}
    </div>}
  </fieldset>;
}
