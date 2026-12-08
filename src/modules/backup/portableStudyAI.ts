import type { StoredFile } from '../files/types';
import { validStudyPlan } from '../studies/studyGenerationPlan';
import { studySourceBatches } from '../studies/studySourceBatches';

type Processing = NonNullable<StoredFile['processing']>;
type Lesson = NonNullable<Processing['aiLessons']>[number];

function invalidCheckpoint(): never {
  throw new Error('O backup contém checkpoints de IA inválidos ou incompatíveis.');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function boundedText(value: unknown, max: number): value is string {
  return typeof value === 'string' && value.length <= max && value.trim().length > 0;
}

function normalizedEvidence(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/gu, '').trim().toLocaleLowerCase('pt-BR').replace(/\s+/gu, ' ');
}

// Match the stable lesson ID assigned by saveValidatedAIStudyPack.
function lessonId(fileId: string, title: string, excerpt: string): string {
  let hash = 2166136261;
  for (const character of `${title}:${excerpt}`) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return `ai:${fileId}:lesson:${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

function portableLessons(value: unknown, fileId: string, source: string): Lesson[] {
  if (!Array.isArray(value)) invalidCheckpoint();
  const ids = new Set<string>();
  return Array.from(value, (entry: unknown) => {
    if (!isRecord(entry)) invalidCheckpoint();
    const { id, title, explanation, example, check, answer, sourceExcerpt, createdAt } = entry;
    if (!boundedText(title, 120) || !boundedText(explanation, 1800)
      || !boundedText(example, 1000 + 'Exemplo complementar da IA: '.length)
      || !boundedText(check, 300) || !boundedText(answer, 300)
      || !boundedText(sourceExcerpt, 1200) || sourceExcerpt.length < 40 || !source.includes(sourceExcerpt)
      || id !== lessonId(fileId, title, sourceExcerpt) || ids.has(id)
      || typeof createdAt !== 'string' || Number.isNaN(Date.parse(createdAt))) {
      invalidCheckpoint();
    }
    const evidence = normalizedEvidence(answer);
    if (!evidence || !normalizedEvidence(sourceExcerpt).includes(evidence)) invalidCheckpoint();
    ids.add(id);
    return { id, title, explanation, example, check, answer, sourceExcerpt, createdAt };
  });
}

function portablePlan(value: unknown): NonNullable<Processing['aiPlan']> {
  if (!isRecord(value) || value.alternativeLessonId !== undefined || value.targetPractice !== undefined) invalidCheckpoint();
  const { scope, difficulty, lessons, questions, flashcards, batch, objective, depth } = value;
  if ((objective !== undefined && typeof objective !== 'string') || (depth !== undefined && typeof depth !== 'string')
    || (batch !== undefined && !Number.isSafeInteger(batch))) invalidCheckpoint();
  const plan = { scope, difficulty, lessons, questions, flashcards,
    ...(batch !== undefined ? { batch } : {}), ...(objective !== undefined ? { objective } : {}),
    ...(depth !== undefined ? { depth } : {}),
  } as NonNullable<Processing['aiPlan']>;
  if (!validStudyPlan(plan)) invalidCheckpoint();
  return plan;
}

export function portableStudyAI(
  state: Record<string, unknown>, file: Pick<StoredFile, 'id' | 'disciplineId'>, source: string | undefined,
): Pick<Processing, 'aiLessons' | 'aiPlan' | 'aiCoverage'> {
  const { aiLessons, aiPlan, aiCoverage } = state;
  if (aiLessons === undefined && aiPlan === undefined && aiCoverage === undefined && state.status !== 'awaiting-ai') return {};
  if (!source?.trim() || typeof file.disciplineId !== 'string' || !file.disciplineId.trim()
    || typeof state.topicId !== 'string' || !state.topicId.trim()) invalidCheckpoint();
  const lessons = aiLessons === undefined ? undefined : portableLessons(aiLessons, file.id, source);
  const plan = aiPlan === undefined ? undefined : portablePlan(aiPlan);
  let coverage: Processing['aiCoverage'];
  if (aiCoverage !== undefined || plan?.scope === 'batch') {
    if (aiCoverage !== undefined && !isRecord(aiCoverage)) invalidCheckpoint();
    const order = aiCoverage ? aiCoverage.order : 'sections';
    if (order !== undefined && order !== 'spread' && order !== 'sections') invalidCheckpoint();
    const total = studySourceBatches(source, order === 'sections').length;
    if (plan?.scope === 'batch' && (plan.batch ?? 0) > total) invalidCheckpoint();
    if (aiCoverage) {
      const { version, start, next } = aiCoverage;
      // Personalized generation can revisit batches after the first pass.
      if (version !== 1 || typeof start !== 'number' || !Number.isSafeInteger(start) || start < 0 || start >= total
        || aiCoverage.total !== total || typeof next !== 'number' || !Number.isSafeInteger(next)
        || next < 0 || !Number.isSafeInteger(start + next)) invalidCheckpoint();
      coverage = { version, start, next, total, ...(order ? { order } : {}) };
    }
  }
  return {
    ...(lessons === undefined ? {} : { aiLessons: lessons }),
    ...(plan === undefined ? {} : { aiPlan: plan }),
    ...(coverage === undefined ? {} : { aiCoverage: coverage }),
  };
}
