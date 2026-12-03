import { requiredTrailQuestions } from './trailModel';
import { fileRepository, studyQuestionRepository, studyFlashcardRepository, studyQuizAttemptRepository } from '../../storage/repositories';
import { studySourceBatches } from './studySourceBatches';
import type { StudyQuestionDifficulty } from './questionTypes';

export type StudyCounts = { lessons:number; questions:number; flashcards:number };
export const STUDY_OBJECTIVES = {
  learn: 'Aprender do zero', review: 'Revisar conteúdo', exam: 'Preparar para prova',
  deepen: 'Aprofundar conceitos', practice: 'Praticar exercícios', diagnose: 'Identificar dificuldades',
} as const;
export const STUDY_DEPTHS = { concise: 'Breve', standard: 'Padrão', detailed: 'Detalhada' } as const;
type Pedagogy = { objective?: keyof typeof STUDY_OBJECTIVES; depth?: keyof typeof STUDY_DEPTHS };
export type StudyPlan = StudyCounts & Pedagogy & { difficulty: StudyQuestionDifficulty | 'mixed'; scope:'all' | 'batch'; batch?: number; alternativeLessonId?: string; targetPractice?: true };
export type StudyGeneration = { count: 1|2|3; difficulty:StudyQuestionDifficulty; goal:'recordar'|'comparar'|'aplicar'; kind:'conceitual'|'pratica'; targets?:StudyCounts; variant?: 'alternative' } & Pedagogy;
export const DEFAULT_STUDY_PLAN: StudyPlan = {scope:'all',lessons:6,questions:10,flashcards:10,difficulty:'mixed'};
export const PLAN_LIMITS = {lessons:30,questions:100,flashcards:100} as const;

export function validStudyPlan(plan:StudyPlan): boolean {
  return (plan.scope === 'all' || (plan.scope === 'batch' && Number.isSafeInteger(plan.batch) && (plan.batch ?? 0) > 0)) && ['easy','medium','hard','mixed'].includes(plan.difficulty) &&
    (plan.targetPractice === undefined || (plan.targetPractice === true && plan.scope === 'all' &&
      !plan.alternativeLessonId && plan.difficulty !== 'mixed' && plan.lessons === 0 && plan.flashcards === 0 &&
      plan.questions === requiredTrailQuestions('quiz'))) &&
    (plan.alternativeLessonId === undefined || (plan.scope === 'all' && !!plan.alternativeLessonId)) &&
    (plan.objective === undefined || Object.hasOwn(STUDY_OBJECTIVES, plan.objective)) &&
    (plan.depth === undefined || Object.hasOwn(STUDY_DEPTHS, plan.depth)) &&
    (['lessons','questions','flashcards'] as const).every(k=>Number.isInteger(plan[k]) && plan[k]>=0 && plan[k]<=PLAN_LIMITS[k]) &&
    plan.lessons+plan.questions+plan.flashcards>0;
}

export type StudyInventory = StudyCounts & {
  levels: Record<StudyQuestionDifficulty, number>;
  unitLevels?: Record<StudyQuestionDifficulty, number>;
  lessonsForAlternative?: Array<{ id: string; title: string }>;
  coverage?: { total: number; withContent: number; reviewBatch?: number; gaps: Array<{ batch: number; excerpt: string }> };
};

export async function readStudyInventory(fileId:string,disciplineId:string,topicId:string, includeCoverage = false):Promise<StudyInventory> {
  const [file,questions,cards]=await Promise.all([fileRepository.getById(fileId),studyQuestionRepository.getAll(),studyFlashcardRepository.getAll()]);
  const matches=(item:{sourceFileId?:string;disciplineId:string;topicId?:string})=>
    item.sourceFileId===fileId && item.disciplineId===disciplineId && item.topicId===topicId;
  const ownQuestions = questions.filter(matches);
  const ownCards = cards.filter(matches);
  const state = file?.processing?.topicId === topicId && file.disciplineId === disciplineId ? file.processing : undefined;
  const lessons = state?.aiLessons ?? [];
  const inventory: StudyInventory = {
    lessons: lessons.length, questions: ownQuestions.length, flashcards: ownCards.length,
    unitLevels: { easy: 0, medium: 0, hard: 0 },
    levels: {
      easy: ownQuestions.filter(q => q.difficulty === 'easy').length,
      medium: ownQuestions.filter(q => q.difficulty === 'medium').length,
      hard: ownQuestions.filter(q => q.difficulty === 'hard').length,
    },
  };
  for (const question of questions) {
    if (question.disciplineId === disciplineId && question.topicId === topicId && question.difficulty) {
      inventory.unitLevels![question.difficulty]++;
    }
  }
  if (includeCoverage && state?.raw?.text) {
    inventory.lessonsForAlternative = lessons.filter(lesson => lesson.sourceExcerpt.length >= 40 && lesson.sourceExcerpt.length <= 1200)
      .map(({id,title}) => ({id,title}));
    const preferSections = state.aiCoverage ? state.aiCoverage.order === 'sections'
      : state.pendingStudyPack?.batch ? state.pendingStudyPack.batch.order === 'sections' : true;
    const batches = studySourceBatches(state.raw.text, preferSections);
    const evidence = new Set([...lessons, ...ownQuestions, ...ownCards].map(item => item.sourceExcerpt));
    const gaps: NonNullable<StudyInventory['coverage']>['gaps'] = [];
    let withContent = 0;
    batches.forEach((batch, index) => {
      if (batch.some(chunk => evidence.has(chunk.text))) withContent++;
      else if (gaps.length < 12) gaps.push({batch: index + 1, excerpt: batch[0].text.slice(0, 100)});
    });
    const questionsById = new Map(ownQuestions.map(question => [question.id, question]));
    const attempts = (await studyQuizAttemptRepository.getAll()).filter(attempt => attempt.disciplineId === disciplineId)
      .sort((a, b) => b.completedAt.localeCompare(a.completedAt));
    let reviewBatch: number | undefined;
    for (const attempt of attempts) {
      const missed = new Set(attempt.answers.flatMap(answer => {
        if (answer.isCorrect || answer.selectedOptionIndex === null) return [];
        const question = questionsById.get(answer.questionId) ?? answer.questionSnapshot;
        return question?.sourceFileId === fileId && question.topicId === topicId && question.sourceExcerpt
          ? [question.sourceExcerpt] : [];
      }));
      const index = batches.findIndex(batch => batch.some(chunk => missed.has(chunk.text)));
      if (index >= 0) { reviewBatch = index + 1; break; }
    }
    inventory.coverage = { total: batches.length, withContent, gaps, reviewBatch };
  }
  return inventory;
}

/** Targets are totals, not additional copies. Cap each request to the existing free preview contract. */
export function nextStudyGeneration(plan:StudyPlan, inventory:StudyInventory): StudyGeneration | undefined {
  if (!validStudyPlan(plan)) throw new Error('Defina metas válidas de estudo.');
  if (plan.targetPractice && plan.difficulty !== 'mixed') {
    const remaining = plan.questions - (inventory.unitLevels ?? inventory.levels)[plan.difficulty];
    if (remaining <= 0) return;
    return { count: 3, difficulty: plan.difficulty, objective: 'practice', goal: 'aplicar', kind: 'pratica',
      targets: { lessons: 0, flashcards: 0, questions: Math.min(2, remaining) } };
  }
  const targets={lessons:Math.min(2,Math.max(0,plan.lessons-inventory.lessons)),
    questions:Math.min(2,Math.max(0,plan.questions-inventory.questions)),
    flashcards:Math.min(2,Math.max(0,plan.flashcards-inventory.flashcards))};
  if (!targets.lessons&&!targets.questions&&!targets.flashcards) return;
  const levels:StudyQuestionDifficulty[]=['easy','medium','hard'];
  const levelTargets:Record<StudyQuestionDifficulty,number>={easy:Math.ceil(plan.questions/3),medium:Math.floor((plan.questions+1)/3),hard:Math.floor(plan.questions/3)};
  const remaining=(level:StudyQuestionDifficulty)=>Math.max(0,levelTargets[level]-inventory.levels[level]);
  const difficulty=plan.difficulty==='mixed'?levels.reduce((best,level)=>remaining(level)>remaining(best)?level:best,levels[0]):plan.difficulty;
  if(plan.difficulty==='mixed'&&targets.questions>0) targets.questions=Math.min(targets.questions,remaining(difficulty));
  return {count:3,targets,difficulty,...(plan.alternativeLessonId ? {variant:'alternative' as const} : {}),...(plan.objective ? {objective:plan.objective} : {}),...(plan.depth ? {depth:plan.depth} : {}),goal:difficulty==='easy'?'recordar':difficulty==='medium'?'comparar':'aplicar',kind:difficulty==='hard'?'pratica':'conceitual'};
}
