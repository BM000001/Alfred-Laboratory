import { openAlfredDatabase, STORE_NAMES } from '../../storage/database';
import { studyQuestionRepository, studyFlashcardRepository } from '../../storage/repositories';
import type { StoredFile } from '../files/types';
import { requestAIStudyPack, validateAIStudyPack } from './studyRemotePack';
import { isSameOriginAIAvailable, selectAIStudyChunks } from './studyRemoteQuestions';
import { studySourceBatches, spreadBatchOrder } from './studySourceBatches';
import { readStudyInventory, nextStudyGeneration, validStudyPlan, type StudyPlan } from './studyGenerationPlan';

type State = NonNullable<StoredFile['processing']>;
type PendingPack = NonNullable<State['pendingStudyPack']>;
type Batch = NonNullable<PendingPack['batch']>;
type Source = { fileId: string; disciplineId: string; topicId: string; sourceText: string };
function batchPosition(batch:Batch) {
  if (batch.focused) return batch.index;
  const position=(batch.start+batch.index)%batch.total;
  return batch.order ?spreadBatchOrder(batch.total)[position]:position;
}
type Mutation = { write?: PendingPack; remove?: string; advance?: Batch; plan?: StudyPlan };

async function checkpoint(source: Source, mutation?: Mutation) {
  const db = await openAlfredDatabase();
  try {
    return await new Promise<State>((resolve, reject) => {
      const tx = db.transaction(STORE_NAMES.files, mutation ? 'readwrite' : 'readonly');
      const store = tx.objectStore(STORE_NAMES.files);
      const get = store.get(source.fileId);
      let snapshot: State;
      tx.onabort = () => reject(tx.error ?? new Error('O material, a unidade ou a geração mudou. Reabra o material.'));
      tx.oncomplete = () => resolve(snapshot);
      get.onsuccess = () => {
        const file: StoredFile | undefined = get.result;
        const state = file?.processing;
        if (!file || !state || file.disciplineId !== source.disciplineId || state.topicId !== source.topicId ||
            state.raw?.text !== source.sourceText) { tx.abort(); return; }
        snapshot = state;
        if (!mutation) return;
        const pending = state.pendingStudyPack;
        if (mutation.remove && pending?.id !== mutation.remove) { tx.abort(); return; }
        if (mutation.write && pending) { tx.abort(); return; }
        if (mutation.advance) {
          const {start, index, total, order} = mutation.advance;
          const cursor = state.aiCoverage;
          if ((!mutation.remove && pending) || (cursor && (cursor.next !== index || cursor.start !== start || cursor.total !== total || cursor.order !== order)) ||
              (!cursor && index !== 0)) { tx.abort(); return; }
          state.aiCoverage = {version:1, start, next:index + 1, total, ...(order ? {order} : {})};
        }
        if (mutation.plan) state.aiPlan = mutation.plan;
        if (mutation.remove) delete state.pendingStudyPack;
        if (mutation.write) state.pendingStudyPack = mutation.write;
        store.put(file);
      };
    });
  } finally { db.close(); }
}

export async function prepareMaterialPack(source: Source, request: Parameters<typeof requestAIStudyPack>[0], plan?:StudyPlan) {
  request.signal.throwIfAborted();
  if (!request.consent || !isSameOriginAIAvailable(request.configuredOrigin, request.currentOrigin) ||
      source.sourceText !== request.sourceText) throw new Error('Origem, consentimento ou material inválido.');
  if (plan && !validStudyPlan(plan)) throw new Error('Defina metas válidas de estudo.');
  let state = await checkpoint(source);
  const pending = state.pendingStudyPack;
  const order = state.aiCoverage ? state.aiCoverage.order
    : pending?.batch ? pending.batch.order : (plan ?? state.aiPlan) ? 'sections' as const : undefined;
  const batches = studySourceBatches(source.sourceText, order === 'sections');
  function chunksForBatch(batch: Batch) {
    if (!batch.lessonId) return batches[batchPosition(batch)] ?? [];
    const excerpt = state.aiLessons?.find(lesson => lesson.id === batch.lessonId)?.sourceExcerpt;
    return excerpt && excerpt.length >= 40 && excerpt.length <= 1200 && source.sourceText.includes(excerpt)
      ? [{chunkId: 'trecho-1', text: excerpt}] : [];
  }
  if (!batches.length) throw new Error('Material insuficiente para gerar conteúdos com IA.');
  if (pending?.version === 1) {
    try {
      const batch = pending.batch;
      const chunks = batch && batch.total === batches.length && batch.index >= 0
        ? chunksForBatch(batch) : batch ? [] : selectAIStudyChunks(source.sourceText);
      const pack = validateAIStudyPack(pending.payload, chunks, pending.generation);
      if (chunks.length) return {pack, finish: () => checkpoint(source, {remove:pending.id, advance:batch?.focused ? undefined : batch})};
    } catch { /* Invalid saved response can be replaced by a fresh request. */ }
    state = await checkpoint(source, {remove:pending.id});
  }
  if (plan && !plan.alternativeLessonId && !plan.targetPractice) state = await checkpoint(source, {plan});
  const activePlan = plan ?? state.aiPlan;
  const generation = activePlan ? nextStudyGeneration(activePlan, await readStudyInventory(source.fileId,source.disciplineId,source.topicId)) : undefined;
  if (activePlan && !generation) throw new Error('Metas iniciais atingidas. Aumente as metas para ampliar o conteúdo.');
  const saved = state.aiCoverage;
  if (saved && (saved.total !== batches.length || saved.start < 0 || saved.start >= batches.length || saved.next < 0)) {
    throw new Error('O texto ou o plano de geração mudou. Preserve o material e revise a preparação.');
  }
  let start = saved?.start ?? 0;
  const index = saved?.next ?? 0;
  if (!saved && batches.length > 1) {
    // Existing installations used only the first excerpts. Prefer fresh regions
    // first, then return to the first batch at the end; nothing is marked covered.
    const [questions, cards] = await Promise.all([studyQuestionRepository.getAll(), studyFlashcardRepository.getAll()]);
    const legacy = (state.aiLessons?.length ?? 0) > 0 || [...questions, ...cards].some(item =>
      item.sourceFileId === source.fileId && item.topicId === source.topicId && item.id.startsWith('ai:'));
    if (legacy) start = 1;
  }
  if (index >= batches.length && !activePlan) throw new Error('Todos os lotes de texto foram consultados. Os conteúdos anteriores permanecem salvos.');
  const batch:Batch = {start,index,total:batches.length,...(order?{order}:{})};
  if (activePlan?.scope === 'batch') {
    const selected = (activePlan.batch ?? 0) - 1;
    if (!batches[selected]) throw new Error('Escolha um lote existente do material.');
    batch.index = selected;
    batch.focused = true;
  }
  if (activePlan?.alternativeLessonId) {
    batch.focused = true;
    batch.lessonId = activePlan.alternativeLessonId;
  }
  const chunks = chunksForBatch(batch);
  if (!chunks.length) throw new Error('O trecho de origem da aula selecionada não está disponível.');
  let id: string | undefined;
  const pack = await requestAIStudyPack({...request, chunks, ...(generation?{generation}:{}), onValidatedPayload: async payload => {
    if (JSON.stringify(payload).length > 64000) throw new Error('Resposta excedeu o limite do pacote.');
    id = crypto.randomUUID();
    await checkpoint(source, {write:{version:1, id, payload, batch, ...(generation?{generation}:{})}});
  }});
  return {pack, finish: () => checkpoint(source, {remove:id,advance:batch?.focused ? undefined : batch})};
}
