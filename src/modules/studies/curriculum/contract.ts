export const curriculumAudio = {
  welcome: 'Hello. My name is Sam. I am from Canada. Nice to meet you.',
  directions: 'The library is next to the bank. It is across from the park.',
  schedule: 'The class starts at nine. The bus leaves at eight thirty.',
  cafe: 'Good morning. Can I have a tea and a sandwich, please?',
} as const;

export type AudioClip = keyof typeof curriculumAudio;

export interface CurriculumQuestion {
  prompt: string;
  options: { label: string; feedback: string; misconception?: string }[];
  correct: number;
  hint: string;
}

export interface CurriculumUnit {
  id: string;
  title: string;
  outcome: string;
  prerequisites: string[];
  references: string[];
  explanation: string[];
  example: { prompt: string; steps: string[] };
  visual: { title: string; steps: { label: string; detail: string }[] };
  graph?: { title: string; xLabel: string; yLabel: string; values: number[] };
  diagnostic: CurriculumQuestion;
  practice: CurriculumQuestion[];
  transfer: CurriculumQuestion;
  recheck?: CurriculumQuestion;
  card: { prompt: string; answer: string };
  project: { prompt: string; criteria: { title: string; evidence: string }[] };
  audio?: { clip: AudioClip; transcript: string };
}

export interface Curriculum {
  format: 'alfred.curriculum';
  version: 1;
  id: string;
  revision: number;
  title: string;
  description: string;
  license: string;
  references: { id: string; title: string; url: string; license?: string }[];
  units: CurriculumUnit[];
}

export const maxCurriculumBytes = 256 * 1024;
const licenses = new Set(['CC-BY-4.0', 'CC-BY-SA-4.0', 'CC0-1.0', 'MIT', 'Apache-2.0']);
type RecordValue = Record<string, unknown>;

function object(value: unknown, required: string[], optional: string[] = []): value is RecordValue {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    && required.every(key => Object.hasOwn(value, key))
    && Object.keys(value).every(key => required.includes(key) || optional.includes(key));
}

export function curriculumId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 64;
}

export function curriculumRevision(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 1 && value <= 999999;
}

function text(value: unknown, max = 1200): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= max;
}

function list<T>(value: unknown, predicate: (entry: unknown) => entry is T, min: number, max: number): value is T[] {
  return Array.isArray(value) && value.length >= min && value.length <= max && value.every(entry => predicate(entry));
}

function unique(values: readonly string[]): boolean {
  return new Set(values).size === values.length;
}

function normalized(value: string): string {
  return value.normalize('NFKC').trim().toLocaleLowerCase('pt-BR').replace(/\s+/g, ' ');
}

function reference(value: unknown): value is Curriculum['references'][number] {
  if (!object(value, ['id', 'title', 'url'], ['license'])
    || !curriculumId(value.id) || !text(value.title, 200) || !text(value.url, 512)
    || (value.license !== undefined && !text(value.license, 100))) return false;
  try {
    const url = new URL(value.url);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch { return false; }
}

function option(value: unknown): value is CurriculumQuestion['options'][number] {
  return object(value, ['label', 'feedback'], ['misconception'])
    && text(value.label, 500) && text(value.feedback, 750)
    && (value.misconception === undefined || curriculumId(value.misconception));
}

function question(value: unknown): value is CurriculumQuestion {
  return object(value, ['prompt', 'options', 'correct', 'hint'])
    && text(value.prompt) && text(value.hint, 600) && list(value.options, option, 2, 5)
    && unique(value.options.map(item => normalized(item.label)))
    && typeof value.correct === 'number' && Number.isInteger(value.correct)
    && value.correct >= 0 && value.correct < value.options.length
    && value.options[value.correct].misconception === undefined;
}

function pair(value: unknown, first: string, second: string): value is Record<string, string> {
  return object(value, [first, second]) && text(value[first]) && text(value[second]);
}

function graph(value: unknown): boolean {
  return object(value, ['title', 'xLabel', 'yLabel', 'values']) && text(value.title, 140)
    && text(value.xLabel, 80) && text(value.yLabel, 80)
    && list(value.values, (entry): entry is number => typeof entry === 'number'
      && Number.isFinite(entry) && Math.abs(entry) <= 10000, 2, 101);
}

function unit(value: unknown): value is CurriculumUnit {
  return object(value, [
    'id', 'title', 'outcome', 'prerequisites', 'references', 'explanation', 'example',
    'visual', 'diagnostic', 'practice', 'transfer', 'card', 'project',
  ], ['audio', 'graph', 'recheck'])
    && curriculumId(value.id) && text(value.title, 120) && text(value.outcome, 400)
    && list(value.prerequisites, curriculumId, 0, 15) && unique(value.prerequisites)
    && list(value.references, curriculumId, 1, 10) && unique(value.references)
    && list(value.explanation, text, 1, 8)
    && object(value.example, ['prompt', 'steps']) && text(value.example.prompt)
    && list(value.example.steps, text, 2, 10)
    && object(value.visual, ['title', 'steps']) && text(value.visual.title, 140)
    && list(value.visual.steps, (entry): entry is CurriculumUnit['visual']['steps'][number] => pair(entry, 'label', 'detail'), 2, 10)
    && question(value.diagnostic) && list(value.practice, question, 2, 8) && question(value.transfer)
    && (value.recheck === undefined || question(value.recheck))
    && unique([value.diagnostic, ...value.practice, value.transfer, ...(value.recheck ? [value.recheck] : [])]
      .map(item => normalized(item.prompt)))
    && pair(value.card, 'prompt', 'answer')
    && object(value.project, ['prompt', 'criteria']) && text(value.project.prompt)
    && list(value.project.criteria, (entry): entry is CurriculumUnit['project']['criteria'][number] => pair(entry, 'title', 'evidence'), 2, 6)
    && (value.graph === undefined || graph(value.graph))
    && (value.audio === undefined || (
      object(value.audio, ['clip', 'transcript']) && typeof value.audio.clip === 'string'
      && Object.hasOwn(curriculumAudio, value.audio.clip)
      && value.audio.transcript === curriculumAudio[value.audio.clip as AudioClip]
    ));
}

export function parseCurriculum(source: string): Curriculum {
  if (new TextEncoder().encode(source).length > maxCurriculumBytes) {
    throw new Error('O pacote excede o limite de 256 KiB.');
  }
  let value: unknown;
  try { value = JSON.parse(source); } catch { throw new Error('O arquivo precisa conter JSON válido.'); }
  if (!object(value, ['format', 'version', 'id', 'revision', 'title', 'description', 'license', 'references', 'units'])
    || value.format !== 'alfred.curriculum' || value.version !== 1
    || !curriculumId(value.id) || !curriculumRevision(value.revision)
    || !text(value.title, 120) || !text(value.description, 600)
    || typeof value.license !== 'string' || !licenses.has(value.license)
    || !list(value.references, reference, 1, 30) || !unique(value.references.map(item => item.id))
    || !list(value.units, unit, 1, 24)) {
    throw new Error('Pacote incompatível. Confira o formato alfred.curriculum v1, a licença e os campos obrigatórios.');
  }
  const known = new Set<string>();
  const sources = new Set(value.references.map(item => item.id));
  for (const entry of value.units) {
    if (known.has(entry.id) || entry.prerequisites.some(id => !known.has(id))) {
      throw new Error('Os IDs de unidade devem ser únicos e os pré-requisitos precisam vir antes da unidade.');
    }
    if (entry.references.some(id => !sources.has(id))) {
      throw new Error('Uma unidade aponta para uma referência ausente no pacote.');
    }
    known.add(entry.id);
  }
  return value as unknown as Curriculum;
}
