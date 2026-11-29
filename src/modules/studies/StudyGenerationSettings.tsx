import { useState } from 'react';
import { DEFAULT_STUDY_PLAN, PLAN_LIMITS, validStudyPlan, type StudyPlan, type StudyInventory } from './studyGenerationPlan';

export function StudyGenerationSettings({initial,inventory,busy,consent,pending,onGenerate}:{
  initial?:StudyPlan; inventory?:StudyInventory; busy:boolean; consent:boolean; pending:boolean;
  onGenerate:(plan:StudyPlan)=>void;
}){
  const [plan,setPlan]=useState<StudyPlan>(initial??DEFAULT_STUDY_PLAN);
  const reached=!!inventory&&(['lessons','questions','flashcards'] as const).every(key=>inventory[key]>=plan[key]);
  return <fieldset disabled={busy} className="study-generation-settings">
    <legend>Preparação personalizada · material completo</legend>
    <p>Metas iniciais editáveis por material. Cada chamada consulta outros trechos e salva até dois itens de cada tipo. Continue em etapas, respeitando a cota gratuita.</p>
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
    {inventory&&<p>Questões atuais: {inventory.levels.easy} básicas · {inventory.levels.medium} intermediárias · {inventory.levels.hard} avançadas.</p>}
    {reached&&!pending&&<p role="status">Metas atingidas. Aumente as metas para criar mais conteúdo; seus itens existentes serão preservados.</p>}
    <button className="primary-action" type="button" disabled={!consent||!validStudyPlan(plan)||(!pending&&reached)}
      onClick={()=>onGenerate(plan)}>{pending?'Retomar geração salva':'Preparar próximo lote com IA'}</button>
  </fieldset>;
}
