// @vitest-environment node
import { expect, it } from 'vitest';
import { createBackup, inspectBackup, restoreBackup } from '../../backup/backupService';
import { decryptBackup, encryptBackup } from '../../backup/encryptedBackup';
import { runStoreRequest, openAlfredDatabase, STORE_NAMES } from '../../../storage/database';
import { curriculumAudio, parseCurriculum } from './contract';
import { english } from './english';
import { history } from './history';
import { mathematics } from './mathematics';
import { programming } from './programming';
import { openCurriculum, readActivities, recommendActivity, saveActivity, unitStatus } from './session';

const password = 'senha-de-teste-alfred';

it.each([programming, mathematics, history, english])('valida integralmente $title', (program) => {
  expect(parseCurriculum(JSON.stringify(program))).toEqual(program);
  expect(program.units).toHaveLength(4);
  expect(program.units.every(unit => unit.recheck)).toBe(true);
  for (const unit of program.units) {
    expect(unit.practice).toHaveLength(2);
    expect(unit.transfer.options[unit.transfer.correct].feedback).toBeTruthy();
  }
});

it('rejeita referências que não são HTTPS, ciclos, opções ambíguas, transcrição alterada e campos executáveis', () => {
  const invalid = structuredClone(english);
  invalid.references[0].url = 'javascript:void(0)';
  expect(() => parseCurriculum(JSON.stringify(invalid))).toThrow('Pacote incompatível');
  invalid.references[0] = english.references[0];
  invalid.units[0].prerequisites = [english.units[1].id];
  expect(() => parseCurriculum(JSON.stringify(invalid))).toThrow('pré-requisitos');
  invalid.units[0].prerequisites = [];
  invalid.units[0].diagnostic.options[1].label = invalid.units[0].diagnostic.options[0].label.toUpperCase();
  expect(() => parseCurriculum(JSON.stringify(invalid))).toThrow('Pacote incompatível');
  expect(() => parseCurriculum(JSON.stringify({ ...english, script: '<script>alert(1)</script>' }))).toThrow('Pacote incompatível');
  const falseAudio = structuredClone(english);
  falseAudio.units[0].audio = { clip: 'welcome', transcript: 'Different text.' };
  expect(() => parseCurriculum(JSON.stringify(falseAudio))).toThrow('Pacote incompatível');
  expect(english.units.map(unit => unit.audio?.transcript)).toEqual(Object.values(curriculumAudio));
  expect(() => parseCurriculum(' '.repeat(256 * 1024 + 1))).toThrow('256 KiB');
});

it('vincula o progresso ao conteúdo e à revisão, independentemente da ordem das propriedades', async () => {
  const first = await openCurriculum(mathematics);
  const reordered = Object.fromEntries(Object.entries(mathematics).reverse()) as unknown as typeof mathematics;
  expect((await openCurriculum(reordered)).disciplineId).toBe(first.disciplineId);
  expect((await openCurriculum({ ...mathematics, description: mathematics.description + ' alterada' })).disciplineId)
    .not.toBe(first.disciplineId);
  expect((await openCurriculum({ ...mathematics, revision: 2 })).disciplineId).not.toBe(first.disciplineId);
  const graph = mathematics.units.find(unit => unit.id === 'funcoes')?.graph;
  expect(graph?.values[0]).toBe(0);
  expect(graph?.values[20]).toBe(16);
  expect(graph?.values[21]).toBe(16.3);
});

it('persiste atividades concorrentes e preserva o percurso em uma cópia cifrada real', async () => {
  const session = await openCurriculum(programming);
  const unit = programming.units[0];
  const initial = await readActivities(session);
  expect(recommendActivity(programming, initial).stage).toBe('diagnostic');
  const diagnostic = await saveActivity(session, unit, { kind: 'diagnostic', selected: (unit.diagnostic.correct + 1) % 3 });
  expect(recommendActivity(programming, await readActivities(session)).stage).toBe('lesson');
  await Promise.all([
    saveActivity(session, unit, { kind: 'lesson' }),
    saveActivity(session, unit, { kind: 'practice', question: 0, selected: unit.practice[0].correct }),
    saveActivity(session, unit, { kind: 'practice', question: 1, selected: unit.practice[1].correct }),
  ]);
  expect(recommendActivity(programming, await readActivities(session)).stage).toBe('review');
  const review = await saveActivity(session, unit, { kind: 'review', recalled: true });
  await saveActivity(session, unit, { kind: 'project', response: unit.example.steps[0], checked: [0] });
  const transfer = await saveActivity(session, unit, { kind: 'transfer', selected: unit.transfer.correct });
  const original = await readActivities(session);
  expect(original).toHaveLength(7);

  const status = unitStatus(unit, original);
  expect(status.practiceCorrect).toBe(2);
  expect(status.diagnostic?.id).toBe(diagnostic.id);
  expect(status.transfer?.id).toBe(transfer.id);
  expect(status.reviewDueAt?.getTime()).toBeGreaterThan(Date.parse(review.at));
  expect(recommendActivity(programming, original).unit.id).toBe(programming.units[1].id);

  const ciphertext = await encryptBackup(await createBackup(), password);
  expect(ciphertext).not.toContain(session.disciplineId);
  await expect(decryptBackup(ciphertext, 'outra-senha-de-teste')).rejects.toThrow();
  const backup = inspectBackup(await decryptBackup(ciphertext, password)).payload;
  expect(backup.data.studyLearningProgress?.map(item => item.id)).toContain(transfer.id);
  const db = await openAlfredDatabase();
  try {
    await runStoreRequest(db, STORE_NAMES.studyLearningProgress, 'readwrite', store => store.clear());
  } finally { db.close(); }
  expect(await readActivities(session)).toEqual([]);
  await restoreBackup(backup);
  expect(await readActivities(session)).toEqual(original);
  await restoreBackup(backup);
  expect(await readActivities(session)).toEqual(original);
});

it('mantém a primeira resposta de diagnóstico quando duas abas salvam simultaneamente', async () => {
  const session = await openCurriculum(history);
  const unit = history.units[0];
  const [first, second] = await Promise.all([
    saveActivity(session, unit, { kind: 'diagnostic', selected: 0 }),
    saveActivity(session, unit, { kind: 'diagnostic', selected: 1 }),
  ]);
  expect(first).toEqual(second);
  expect(await readActivities(session)).toEqual([first]);
});

it('mantém o resultado inicial, recomenda correção e aceita uma situação inédita após a prática', async () => {
  const session = await openCurriculum(english);
  const unit = english.units[0];
  const first = await saveActivity(session, unit, { kind: 'transfer', selected: (unit.transfer.correct + 1) % 3 });
  await saveActivity(session, unit, { kind: 'diagnostic', selected: unit.diagnostic.correct });
  await saveActivity(session, unit, { kind: 'lesson' });
  await saveActivity(session, unit, { kind: 'review', recalled: true });
  await saveActivity(session, unit, { kind: 'project', checked: [], response: unit.example.steps[0] });
  await saveActivity(session, unit, { kind: 'practice', question: 0, selected: (unit.practice[0].correct + 1) % 3 });
  await saveActivity(session, unit, { kind: 'practice', question: 1, selected: unit.practice[1].correct });
  expect(recommendActivity(english, await readActivities(session)).stage).toBe('practice');
  await new Promise(resolve => setTimeout(resolve, 2));
  await saveActivity(session, unit, { kind: 'practice', question: 0, selected: unit.practice[0].correct });
  expect(recommendActivity(english, await readActivities(session)).stage).toBe('transfer');
  await saveActivity(session, unit, { kind: 'recheck', selected: unit.recheck!.correct });
  const events = await readActivities(session);
  expect(unitStatus(unit, events).transfer?.id).toBe(first.id);
  expect(unitStatus(unit, events).applicationObserved).toBe(true);
  expect(recommendActivity(english, events).unit.id).toBe(english.units[1].id);
});

it('preserva novos eventos ao restaurar um v2 histórico e recusa conflito no mesmo ID', async () => {
  const olderBackup = JSON.parse(await createBackup());
  const session = await openCurriculum(mathematics);
  const unit = mathematics.units[0];
  const saved = await saveActivity(session, unit, { kind: 'practice', question: 0, selected: 0 });
  await restoreBackup(inspectBackup(JSON.stringify(olderBackup)).payload);
  expect(await readActivities(session)).toEqual([saved]);
  const altered = JSON.parse(await createBackup());
  const row = altered.data.studyLearningProgress.find((item: { id: string }) => item.id === saved.id);
  row.curriculum.selected = 1;
  await expect(restoreBackup(inspectBackup(JSON.stringify(altered)).payload)).rejects.toThrow('conflito');
  expect(await readActivities(session)).toEqual([saved]);
  delete row.curriculum;
  row.disciplineId = 'existing-discipline';
  expect(() => inspectBackup(JSON.stringify(altered))).toThrow('studyLearningProgress');
});

it('rejeita um evento inválido sem inserir um registro de progresso', async () => {
  const session = await openCurriculum({ ...mathematics, revision: 2 });
  await expect(saveActivity(session, mathematics.units[0], { kind: 'practice', question: 8, selected: 0 })).rejects.toThrow('Atividade inválida');
  expect(await readActivities(session)).toEqual([]);
});
