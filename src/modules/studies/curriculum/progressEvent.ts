import { curriculumId, curriculumRevision } from './contract';

export type CurriculumActivity =
  | { kind: 'diagnostic'; selected: number }
  | { kind: 'transfer'; selected: number }
  | { kind: 'recheck'; selected: number }
  | { kind: 'practice'; question: number; selected: number }
  | { kind: 'review'; recalled: boolean }
  | { kind: 'project'; checked: number[]; response: string }
  | { kind: 'lesson' };

export type CurriculumEvent = CurriculumActivity & {
  unitId: string;
  packId: string;
  revision: number;
  fingerprint: string;
};

export const curriculumProgressPrefix = 'curriculum:';

function nonnegative(value: unknown, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < max;
}

export function isCurriculumEvent(value: unknown): value is CurriculumEvent {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const event = value as Record<string, unknown>;
  if (!curriculumId(event.unitId) || !curriculumId(event.packId) || !curriculumRevision(event.revision)
    || typeof event.fingerprint !== 'string' || !/^[a-f\d]{64}$/.test(event.fingerprint)) return false;
  const keys = ['unitId', 'packId', 'revision', 'fingerprint', 'kind'];
  function fields(...activityKeys: string[]) {
    return Object.keys(event).every(key => keys.includes(key) || activityKeys.includes(key));
  }
  switch (event.kind) {
    case 'lesson': return fields();
    case 'diagnostic':
    case 'transfer':
    case 'recheck': return fields('selected') && nonnegative(event.selected, 5);
    case 'practice': return fields('selected', 'question') && nonnegative(event.selected, 5) && nonnegative(event.question, 8);
    case 'review': return fields('recalled') && typeof event.recalled === 'boolean';
    case 'project':
      return fields('checked', 'response') && typeof event.response === 'string'
        && event.response.length > 0 && event.response.length <= 1800
        && Array.isArray(event.checked) && event.checked.length <= 6
        && event.checked.every(item => nonnegative(item, 6)) && new Set(event.checked).size === event.checked.length;
    default: return false;
  }
}

export function curriculumDisciplineId(event: Pick<CurriculumEvent, 'packId' | 'revision' | 'fingerprint'>): string {
  return `${curriculumProgressPrefix}${event.packId}:${event.revision}:${event.fingerprint}`;
}

export function activityPrefix(disciplineId: string, unitId: string, kind: CurriculumActivity['kind']): string {
  return `${disciplineId}:${unitId}:${kind}:`;
}

export function isValidCurriculumProgress(row: Record<string, unknown>): boolean {
  if (typeof row.disciplineId !== 'string' || typeof row.id !== 'string') return false;
  if (!row.disciplineId.startsWith(curriculumProgressPrefix)) {
    return row.curriculum === undefined && !row.id.startsWith(curriculumProgressPrefix);
  }
  if (!isCurriculumEvent(row.curriculum)) return false;
  const id = curriculumDisciplineId(row.curriculum);
  const prefix = activityPrefix(id, row.curriculum.unitId, row.curriculum.kind);
  return row.disciplineId === id && row.lessonId === row.curriculum.unitId && row.context === 'technical'
    && typeof row.id === 'string' && row.id.startsWith(prefix)
    && /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/.test(row.id.slice(prefix.length));
}

export function equalCurriculumProgress(left: Record<string, unknown>, right: Record<string, unknown>): boolean {
  if (!isCurriculumEvent(left.curriculum) || !isCurriculumEvent(right.curriculum)
    || left.completedAt !== right.completedAt) return false;
  const fields = (event: CurriculumEvent) => Object.entries(event).sort(([a], [b]) => a.localeCompare(b));
  return JSON.stringify(fields(left.curriculum)) === JSON.stringify(fields(right.curriculum));
}
