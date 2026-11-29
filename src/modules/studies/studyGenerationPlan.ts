import { fileRepository, studyQuestionRepository, studyFlashcardRepository } from '../../storage/repositories';
import type { StudyQuestionDifficulty } from './questionTypes';

export type StudyCounts = { lessons:number; questions:number; flashcards:number };
export type StudyPlan = StudyCounts & { difficulty: StudyQuestionDifficulty | 'mixed'; scope:'all' };
export type StudyGeneration = { count: 1|2|3; difficulty:StudyQuestionDifficulty; goal:'recordar'|'comparar'|'aplicar'; kind:'conceitual'|'pratica'; targets?:StudyCounts };
export const DEFAULT_STUDY_PLAN: StudyPlan = {scope:'all',lessons:6,questions:10,flashcards:10,difficulty:'mixed'};
export const PLAN_LIMITS = {lessons:30,questions:100,flashcards:100} as const;

export function validStudyPlan(plan:StudyPlan): boolean {
  return plan.scope==='all' && ['easy','medium','hard','mixed'].includes(plan.difficulty) &&
    (['lessons','questions','flashcards'] as const).every(k=>Number.isInteger(plan[k]) && plan[k]>=0 && plan[k]<=PLAN_LIMITS[k]) &&
    plan.lessons+plan.questions+plan.flashcards>0;
}

export type StudyInventory = StudyCounts & { levels:Record<StudyQuestionDifficulty,number> };

export async function readStudyInventory(fileId:string,disciplineId:string,topicId:string):Promise<StudyInventory> {
  const [file,questions,cards]=await Promise.all([fileRepository.getById(fileId),studyQuestionRepository.getAll(),studyFlashcardRepository.getAll()]);
  const matches=(item:{sourceFileId?:string;disciplineId:string;topicId?:string})=>
    item.sourceFileId===fileId && item.disciplineId===disciplineId && item.topicId===topicId;
  const ownQuestions=questions.filter(matches);
  return {lessons:file?.processing?.topicId===topicId && file.disciplineId===disciplineId ? file.processing.aiLessons?.length??0 : 0,
    questions:ownQuestions.length,flashcards:cards.filter(matches).length,
    levels:{easy:ownQuestions.filter(q=>q.difficulty==='easy').length,medium:ownQuestions.filter(q=>q.difficulty==='medium').length,hard:ownQuestions.filter(q=>q.difficulty==='hard').length}};
}

/** Targets are totals, not additional copies. Cap each request to the existing free preview contract. */
export function nextStudyGeneration(plan:StudyPlan, inventory:StudyInventory): StudyGeneration | undefined {
  if (!validStudyPlan(plan)) throw new Error('Defina metas válidas de estudo.');
  const targets={lessons:Math.min(2,Math.max(0,plan.lessons-inventory.lessons)),
    questions:Math.min(2,Math.max(0,plan.questions-inventory.questions)),
    flashcards:Math.min(2,Math.max(0,plan.flashcards-inventory.flashcards))};
  if (!targets.lessons&&!targets.questions&&!targets.flashcards) return;
  const levels:StudyQuestionDifficulty[]=['easy','medium','hard'];
  const levelTargets:Record<StudyQuestionDifficulty,number>={easy:Math.ceil(plan.questions/3),medium:Math.floor((plan.questions+1)/3),hard:Math.floor(plan.questions/3)};
  const remaining=(level:StudyQuestionDifficulty)=>Math.max(0,levelTargets[level]-inventory.levels[level]);
  const difficulty=plan.difficulty==='mixed'?levels.reduce((best,level)=>remaining(level)>remaining(best)?level:best,levels[0]):plan.difficulty;
  if(plan.difficulty==='mixed'&&targets.questions>0) targets.questions=Math.min(targets.questions,remaining(difficulty));
  return {count:3,targets,difficulty,goal:difficulty==='easy'?'recordar':difficulty==='medium'?'comparar':'aplicar',kind:difficulty==='hard'?'pratica':'conceitual'};
}
