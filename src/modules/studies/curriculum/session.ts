import { openAlfredDatabase, runStoreRequest, STORE_NAMES } from '../../../storage/database';
import { scheduleFlashcardReview } from '../flashcardSchedule';
import type { StudyFlashcard } from '../flashcardTypes';
import type { StudyLearningProgress } from '../learningTypes';
import type { Curriculum, CurriculumUnit } from './contract';
import {
  activityPrefix, curriculumDisciplineId, isValidCurriculumProgress, type CurriculumActivity, type CurriculumEvent,
} from './progressEvent';

export type CurriculumSession = { program: Curriculum; fingerprint: string; disciplineId: string };
export type RecordedActivity = { id: string; at: string } & CurriculumEvent;
export type Stage = 'diagnostic' | 'lesson' | 'practice' | 'review' | 'project' | 'transfer';

function canonicalJSON(value: unknown): string {
  if (Array.isArray(value)) return '[' + value.map(canonicalJSON).join(',') + ']';
  if (value && typeof value === 'object') {
    return '{' + Object.entries(value).sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0)
      .map(([key, entry]) => JSON.stringify(key) + ':' + canonicalJSON(entry)).join(',') + '}';
  }
  return JSON.stringify(value);
}

export async function openCurriculum(program: Curriculum): Promise<CurriculumSession> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(canonicalJSON(program)));
  const fingerprint = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  return { program, fingerprint, disciplineId: curriculumDisciplineId({ packId: program.id, revision: program.revision, fingerprint }) };
}

function activityMatches(unit: CurriculumUnit, activity: CurriculumActivity): boolean {
  switch (activity.kind) {
    case 'practice': return Boolean(unit.practice[activity.question]?.options[activity.selected]);
    case 'diagnostic': return Boolean(unit.diagnostic.options[activity.selected]);
    case 'transfer': return Boolean(unit.transfer.options[activity.selected]);
    case 'recheck': return Boolean(unit.recheck?.options[activity.selected]);
    case 'project': return activity.checked.every(index => Boolean(unit.project.criteria[index]));
    default: return true;
  }
}

export async function readActivities(session: CurriculumSession): Promise<RecordedActivity[]> {
  const db = await openAlfredDatabase();
  try {
    const prefix = session.disciplineId + ':';
    const range = IDBKeyRange.bound(prefix, prefix + '\uffff');
    const records = await runStoreRequest<StudyLearningProgress[]>(db, STORE_NAMES.studyLearningProgress, 'readonly', store => store.getAll(range));
    const units = new Map(session.program.units.map(unit => [unit.id, unit]));
    return records.flatMap(row => {
      const activity = row.curriculum;
      if (!activity || row.disciplineId !== session.disciplineId || !isValidCurriculumProgress({ ...row })
        || !Number.isFinite(Date.parse(row.completedAt))) return [];
      const unit = units.get(activity.unitId);
      return unit && activityMatches(unit, activity) ? [{ ...activity, id: row.id, at: row.completedAt }] : [];
    }).sort((left, right) => Date.parse(left.at) - Date.parse(right.at) || left.id.localeCompare(right.id));
  } finally { db.close(); }
}

export async function saveActivity(session: CurriculumSession, unit: CurriculumUnit, activity: CurriculumActivity): Promise<RecordedActivity> {
  const curriculum: CurriculumEvent = {
    ...activity, unitId: unit.id, packId: session.program.id, revision: session.program.revision, fingerprint: session.fingerprint,
  };
  const prefix = activityPrefix(session.disciplineId, unit.id, activity.kind);
  let row: StudyLearningProgress = {
    id: prefix + crypto.randomUUID(), disciplineId: session.disciplineId,
    lessonId: unit.id, completedAt: new Date().toISOString(), context: 'technical', curriculum,
  };
  if (!isValidCurriculumProgress({ ...row }) || !activityMatches(unit, activity)) throw new Error('Atividade inválida.');
  const db = await openAlfredDatabase();
  try {
    if (activity.kind === 'diagnostic' || activity.kind === 'transfer' || activity.kind === 'recheck' || activity.kind === 'lesson') {
      // A write transaction serializes tabs on this device without claiming cross-device mastery.
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAMES.studyLearningProgress, 'readwrite');
        const store = tx.objectStore(STORE_NAMES.studyLearningProgress);
        tx.oncomplete = () => resolve();
        tx.onabort = () => reject(tx.error ?? new Error('Não foi possível gravar o progresso.'));
        const lookup = store.get(IDBKeyRange.bound(prefix, prefix + '\uffff'));
        lookup.onsuccess = () => {
          const existing = lookup.result as StudyLearningProgress | undefined;
          if (existing?.curriculum && isValidCurriculumProgress({ ...existing })
            && activityMatches(unit, existing.curriculum)) row = existing;
          else store.add(row);
        };
      });
    } else {
      await runStoreRequest(db, STORE_NAMES.studyLearningProgress, 'readwrite', store => store.add(row));
    }
    return { ...row.curriculum!, id: row.id, at: row.completedAt };
  } finally { db.close(); }
}

export function unitStatus(unit: CurriculumUnit, events: RecordedActivity[], now = new Date()) {
  const history = events.filter(event => event.unitId === unit.id);
  const diagnostic = history.find(event => event.kind === 'diagnostic');
  const lessonComplete = history.some(event => event.kind === 'lesson');
  const practice = new Map(history.filter(event => event.kind === 'practice').map(event => [event.question, event]));
  const latestPractice = unit.practice.map((_, index) => practice.get(index));
  const practiceCorrect = latestPractice.filter((event, index) => event?.selected === unit.practice[index].correct).length;
  const transfer = history.find(event => event.kind === 'transfer');
  const recheck = history.find(event => event.kind === 'recheck');
  const applicationObserved = transfer?.selected === unit.transfer.correct
    || (recheck !== undefined && recheck.selected === unit.recheck?.correct);
  const project = history.filter(event => event.kind === 'project').at(-1);

  const reviews = history.filter(event => event.kind === 'review');
  const firstReviewAt = reviews[0]?.at ?? now.toISOString();
  const emptyCard: StudyFlashcard = {
    id: unit.id, disciplineId: '', front: unit.card.prompt, back: unit.card.answer,
    createdAt: firstReviewAt, nextReviewAt: firstReviewAt, intervalDays: 0, reviewCount: 0,
  };
  const card = reviews.reduce((last, event) =>
    scheduleFlashcardReview(last, event.recalled ? 'good' : 'again', new Date(event.at)), emptyCard);

  return {
    diagnostic, lessonComplete, latestPractice, practiceCorrect, transfer, recheck, applicationObserved, project, reviews: card.reviewCount,
    reviewDueAt: card.reviewCount ? new Date(card.nextReviewAt) : undefined,
  };
}

export function recommendActivity(program: Curriculum, events: RecordedActivity[], now = new Date()): { unit: CurriculumUnit; stage: Stage } {
  const units = program.units.map(unit => ({ unit, status: unitStatus(unit, events, now) }));
  const due = units.filter(({ status }) => status.reviewDueAt && status.reviewDueAt <= now)
    .sort((left, right) => left.status.reviewDueAt!.getTime() - right.status.reviewDueAt!.getTime())[0];
  if (due) return { unit: due.unit, stage: 'review' };
  for (const { unit, status } of units) {
    if (!status.diagnostic) return { unit, stage: 'diagnostic' };
    if (!status.lessonComplete) return { unit, stage: 'lesson' };
    if (status.latestPractice.some(event => !event)) return { unit, stage: 'practice' };
    if (!status.reviews) return { unit, stage: 'review' };
    if (!status.project) return { unit, stage: 'project' };
    if (!status.transfer) return { unit, stage: 'transfer' };
    if (unit.recheck && !status.applicationObserved && !status.recheck) {
      return { unit, stage: status.practiceCorrect === unit.practice.length ? 'transfer' : 'practice' };
    }
  }
  const gap = units.find(({ status }) => !status.applicationObserved);
  return gap ? { unit: gap.unit, stage: 'practice' } : { unit: program.units.at(-1)!, stage: 'transfer' };
}
