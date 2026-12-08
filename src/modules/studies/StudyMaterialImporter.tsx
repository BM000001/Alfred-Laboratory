import { EditDialog } from '../../components/EditDialog';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { createFileService } from '../files/fileService';
import { fileRepository, disciplineRepository, studyTopicRepository } from '../../storage/repositories';
import type { StoredFile } from '../files/types';
import { createStudyService } from './studyService';
import { attachStudyMaterial } from './attachStudyMaterial';
import type { StudyTopic } from './types';
import { confirmMaterialDefinition, processStoredMaterial } from './materialProcessor';
import { PROCESSING_PROFILES, definitionDifferences, relevantAmbiguities, type ProcessingProfile } from './materialReliability';
import { STUDY_PREPARATION_STAGES, createStudyPreparationState, updateStudyPreparationStage, type StudyPreparationState, type StudyPreparationStageId, type StudyPreparationStatus } from './studyPreparationProgress';
import './studyPreparationProgress.css';
import { isSameOriginAIAvailable } from './studyRemoteQuestions';
import { prepareMaterialPack } from './materialPackCheckpoint';
import { saveValidatedAIStudyPack } from './studyAIStudyPackStore';
import { displayStudyTitle } from './displayStudyTitle';
import { DEFAULT_STUDY_PLAN, readStudyInventory, type StudyPlan, type StudyInventory } from './studyGenerationPlan';
import { StudyGenerationSettings } from './StudyGenerationSettings';

const files = createFileService(fileRepository);
const study = createStudyService(disciplineRepository, studyTopicRepository);

type PendingMaterial = { file: StoredFile; topic?: StudyTopic; inventory?:StudyInventory };

interface ProcessingStatus { name: string; status: 'processing' | 'success' | 'review' | 'insufficient' | 'awaiting-ai' | 'error'; detail: string; contextSources?: string[]; preparation?: StudyPreparationState; }

function readBlob(blob: Blob): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => reader.result instanceof ArrayBuffer ? resolve(reader.result) : reject(new Error('Não foi possível comparar o arquivo salvo.'));
    reader.onerror = () => reject(reader.error ?? new Error('Falha ao comparar o arquivo salvo.'));
    reader.readAsArrayBuffer(blob);
  });
}

async function sameBytes(left: Blob, right: Blob): Promise<boolean> {
  if (left.size !== right.size) return false;
  const blockSize = 256 * 1024;
  for (let offset = 0; offset < left.size; offset += blockSize) {
    const end = offset + blockSize;
    const [leftBytes, rightBytes] = await Promise.all([readBlob(left.slice(offset, end)), readBlob(right.slice(offset, end))]);
    const a = new Uint8Array(leftBytes), b = new Uint8Array(rightBytes);
    if (!a.every((byte, index) => byte === b[index])) return false;
  }
  return true;
}

export function StudyMaterialImporter({ disciplineId, unit, onProcessed, uploadOpen, onCloseUpload }: {
  disciplineId: string; unit?: StudyTopic; onProcessed?: () => Promise<void>;
  uploadOpen?: boolean; onCloseUpload?: () => void;
}) {
  const [pending, setPending] = useState<PendingMaterial[]>([]);
  const [staged, setStaged] = useState<File[]>([]);
  const [statuses, setStatuses] = useState<ProcessingStatus[]>([]);
  const [profile, setProfile] = useState<ProcessingProfile>('printed');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [consentedUploadBatch, setConsentedUploadBatch] = useState<File[] | null>(null);
  const [consentedMaterial, setConsentedMaterial] = useState<PendingMaterial | null>(null);
  const [aiNotice, setAINotice] = useState('');
  const aiOrigin = import.meta.env.VITE_STUDIES_AI_ORIGIN;
  const aiAvailable = isSameOriginAIAvailable(aiOrigin, window.location.origin);
  const fileInput = useRef<HTMLInputElement>(null);
  const cancelRef = useRef(false);
  const processingController = useRef<AbortController | null>(null);

  useEffect(() => {
    let active = true;
    loadPending(disciplineId, unit?.id, aiAvailable).then((items) => { if (active) setPending(items); })
      .catch(() => { if (active) setError('Não foi possível carregar o processamento salvo.'); });
    return () => { active = false; };
  }, [disciplineId, unit?.id, aiAvailable]);

  useEffect(() => () => {
    cancelRef.current = true;
    processingController.current?.abort();
  }, []);

  useEffect(() => {
    if (uploadOpen === false) setConsentedUploadBatch(null);
  }, [uploadOpen]);

  async function resume(file: StoredFile, topic?: StudyTopic, excerpt?: string | null) {
    if (saving) return;
    setSaving(true);
    setError('');
    try {
      if (excerpt !== undefined) await confirmMaterialDefinition(file.id, excerpt);
      const target = topic ?? (await study.listTopics()).find((item) => item.disciplineId === disciplineId && item.sourceFileId === file.id)
        ?? await study.createTopic({ disciplineId, title: file.name.slice(0, 120), sourceFileId: file.id, sourceFileName: file.name });
      const controller = new AbortController();
      processingController.current = controller;
      await processStoredMaterial(file.id, 'printed', controller.signal, () => {}, undefined, target, { requireAI: true });
      await onProcessed?.();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível retomar este material.');
    } finally {
      processingController.current = null;
      try { setPending(await loadPending(disciplineId, unit?.id, aiAvailable)); }
      catch { setError('Não foi possível atualizar o processamento salvo.'); }
      setSaving(false);
    }
  }

  async function retryAIPack(material: PendingMaterial, plan: StudyPlan) {
    if (saving || processingController.current || !aiAvailable || consentedMaterial !== material) return;
    const { file, topic } = material;
    setConsentedMaterial(null);
    setSaving(true);
    setError('');
    setAINotice('Conectando à IA para preparar aulas, questões e flashcards…');
    const controller = new AbortController();
    processingController.current = controller;
    try {
      const target = topic ?? (await study.listTopics()).find(item =>
        item.disciplineId === disciplineId && item.sourceFileId === file.id);
      const source = file.processing?.raw?.text;
      if (!target || !source) throw new Error('Não foi possível recuperar o texto e a unidade de origem.');
      const { pack, finish } = await prepareMaterialPack({ fileId: file.id, disciplineId, topicId: target.id, sourceText: source }, {
        configuredOrigin: aiOrigin, currentOrigin: window.location.origin,
        sourceText: source, consent: true, signal: controller.signal,
      }, plan);
      const saved = await saveValidatedAIStudyPack({
        fileId: file.id, fileName: file.name, disciplineId, topicId: target.id,
        sourceText: source, pack, signal: controller.signal,
        onSaved: (kind, count) => setAINotice('Salvando ' + count + ' novo(s) item(ns) de ' + kind + '…'),
      });
      await finish();
      setAINotice((saved.lessonsAdded + saved.questionsAdded + saved.flashcardsAdded === 0 ? 'Este lote não produziu itens novos validados. Você pode continuar com o próximo lote. ' : '') + 'IA: ' + saved.lessonsAdded + ' aula(s), ' +
        saved.questionsAdded + ' questão(ões) e ' + saved.flashcardsAdded +
        ' flashcard(s) novos salvos com origem identificada.');
      await onProcessed?.();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Falha ao criar questões por IA.');
      setAINotice('');
    } finally {
      try { setPending(await loadPending(disciplineId, unit?.id, aiAvailable)); }
      catch { setError('Não foi possível atualizar a lista de materiais pendentes.'); }
      processingController.current = null;
      setSaving(false);
    }
  }

  function stageFiles(event: ChangeEvent<HTMLInputElement>) {
    const incoming = Array.from(event.target.files ?? []);
    if (unit && incoming.length > 1) {
      setError('Selecione um arquivo por unidade.');
      event.target.value = '';
      return;
    }
    if (incoming.length) {
      setStaged(current => unit ? incoming : [...new Set([...current, ...incoming])]);
      setError('');
    }
    event.target.value = '';
  }

  async function saveAndProcess() {
    if (!staged.length || saving || !disciplineId) return;
    const batchConsent = aiAvailable && consentedUploadBatch === staged;
    setConsentedUploadBatch(null);
    setSaving(true); setError(''); cancelRef.current = false;
    const queue = [...staged];
    const prepared: { index: number; file: File; sourceId: string; topic: StudyTopic }[] = [];
    function updateStatus(index: number, status: ProcessingStatus['status'], detail: string, contextSources?: string[]) {
      setStatuses(current => current.map((item, position) => position === index ? { ...item, status, detail, contextSources } : item));
    }
    function updatePreparation(index: number, stage: StudyPreparationStageId, status: StudyPreparationStatus, error?: string, completedItems?: number, totalItems?: number) {
      setStatuses(current => current.map((item, position) => position === index && item.preparation
        ? { ...item, preparation: updateStudyPreparationStage(item.preparation, stage, { status, ...(error ? { error } : {}), ...(completedItems === undefined ? {} : { completedItems }), ...(totalItems === undefined ? {} : { totalItems }) }) }
        : item));
    }
    let storedChanges = false;
    const storedOriginals = new Set<File>();
    setStatuses(queue.map((file, index) => ({ name: file.name, status: 'processing', detail: 'Aguardando processamento do original.', preparation: createStudyPreparationState(file.name || `material-${index + 1}`) })));
    try {
      onCloseUpload?.();
      const [existingTopics, savedFiles] = await Promise.all([study.listTopics(), fileRepository.getAll()]);
      for (const [index, file] of queue.entries()) {
        updateStatus(index, 'processing', 'Salvando original no dispositivo…');
        let sourceId = '';
        try {
          // Save the original first. A format/extraction failure must not erase the user's file.
          const previous = await findPreviouslyStoredFile(savedFiles, file, disciplineId);
          if (unit?.sourceFileId && unit.sourceFileId !== previous?.id
            && savedFiles.some((candidate) => candidate.id === unit.sourceFileId)) {
            throw new Error('A unidade já tem um material vinculado. Use outra unidade para este arquivo.');
          }
          if (previous) sourceId = previous.id;
          else sourceId = (await files.add(file, disciplineId)).id;
          storedChanges = true;
          if (!previous) {
            const saved = await files.get(sourceId);
            if (saved) savedFiles.push(saved);
          }
          const topic = unit ? await attachStudyMaterial(unit.id, disciplineId, sourceId)
            : existingTopics.find((item) => item.disciplineId === disciplineId && item.sourceFileId === sourceId)
            ?? await study.createTopic({ disciplineId, title: file.name.slice(0, 120), sourceFileId: sourceId, sourceFileName: file.name });
          if (!existingTopics.some((item) => item.id === topic.id)) existingTopics.push(topic);
          const saved = savedFiles.find(item => item.id === sourceId);
          if (saved && !saved.processing) {
            const pending = { ...saved, processing: {
              version: 1 as const, profile, status: 'cancelled' as const, stage: 'Original salvo. Aguardando processamento.', topicId: topic.id,
            } };
            await fileRepository.save(pending);
            savedFiles[savedFiles.indexOf(saved)] = pending;
          }
          prepared.push({ index, sourceId, file, topic });
          storedOriginals.add(file);
        } catch (cause) {
          const message = cause instanceof Error ? cause.message : 'Falha inesperada ao salvar este arquivo.';
          updateStatus(index, 'error', message + (sourceId ? ' O original foi preservado na biblioteca.' : ''));
        }
      }
      for (const { file, index, sourceId, topic } of prepared) {
        if (cancelRef.current) {
          updateStatus(index, 'error', 'Original salvo. Retome o processamento quando desejar.');
          continue;
        }
        const controller = new AbortController();
        processingController.current = controller;
        updatePreparation(index, 'analysis', 'running');
        try {
          const result = await processStoredMaterial(
            sourceId, profile, controller.signal, detail => updateStatus(index, 'processing', detail), file, topic,
            { requireAI: true },
          );
          const { state, cardsAdded, questionsAdded } = result;
          const awaitingAI = 'awaitingAI' in result && result.awaitingAI === true;
          updatePreparation(index, 'analysis', 'completed');
          let aiResult = '';
          let aiPrepared = false;
          if (awaitingAI && batchConsent && state.raw?.text && !controller.signal.aborted) {
            for (const stage of ['lessons', 'questions', 'flashcards'] as const) {
              updatePreparation(index, stage, 'running');
            }
            try {
              const { pack, finish } = await prepareMaterialPack({ fileId: sourceId, disciplineId, topicId: topic.id, sourceText: state.raw.text }, {
                configuredOrigin: aiOrigin, currentOrigin: window.location.origin,
                sourceText: state.raw.text, consent: batchConsent, signal: controller.signal,
              }, state.aiPlan ?? DEFAULT_STUDY_PLAN);
              const saved = await saveValidatedAIStudyPack({
                fileId: sourceId, fileName: file.name, disciplineId, topicId: topic.id,
                sourceText: state.raw.text, pack, signal: controller.signal,
                onSaved: (kind, count) => updatePreparation(index, kind, 'running', undefined, count, pack[kind].length),
              });
              await finish();
              for (const kind of ['lessons', 'questions', 'flashcards'] as const) {
                const count = kind === 'lessons' ? saved.lessonsAdded : kind === 'questions'
                  ? saved.questionsAdded : saved.flashcardsAdded;
                updatePreparation(index, kind, count > 0 ? 'completed' : 'waiting',
                  undefined, count, pack[kind].length);
              }
              aiPrepared = (await fileRepository.getById(sourceId))?.processing?.status === 'completed';
              updatePreparation(index, 'trail', aiPrepared ? 'completed' : 'waiting');
              aiResult = 'IA: ' + saved.lessonsAdded + ' aula(s), ' + saved.questionsAdded +
                ' questão(ões) e ' + saved.flashcardsAdded + ' flashcard(s) novos, todos vinculados à fonte.';
              if (!aiPrepared) aiResult += ' As metas iniciais continuam pendentes. Retome pelo próximo lote.';
            } catch (cause) {
              const message = cause instanceof Error ? cause.message : 'A IA não pôde preparar o conteúdo.';
              for (const kind of ['lessons', 'questions', 'flashcards'] as const) {
                updatePreparation(index, kind, 'failed', message);
              }
              updatePreparation(index, 'trail', 'unavailable');
              aiResult = ' A geração por IA falhou: ' + message;
            }
          } else if (awaitingAI) {
            for (const stage of ['lessons', 'questions', 'flashcards', 'trail'] as const) {
              updatePreparation(index, stage, 'unavailable');
            }
          }
          const resourceMessage = awaitingAI ? 'Texto extraído e original preservado. ' +
            (aiResult || 'Questões aguardam uma prévia autenticada e autorização para envio de trechos.')
            : state.status === 'review' ? 'Há definições com sentidos opostos. Compare as fontes ou prossiga sem criar atividades sobre esse conceito.'
            : cardsAdded || questionsAdded ? `${cardsAdded} flashcard(s) e ${questionsAdded} questão(ões) gerados.`
            : `Texto salvo (${state.raw?.wordCount ?? 0} palavras), mas não encontrei novas definições explícitas ou outros trechos adequados para gerar cartões ou questões com segurança. O enriquecimento semântico depende de IA.`;
          const differences = state.corrected && state.status !== 'review' ? definitionDifferences(state.corrected) : [];
          const contextSources = differences.flat().map(entry => entry.sourceExcerpt).slice(0, 8);
          const contextNote = differences && differences.length ? ' Há definições diferentes para um mesmo termo. Podem ser complementares ou pertencer a contextos diferentes. Confira os trechos na fonte; esse termo ficou fora da geração automática.' : '';
          updateStatus(index, state.status === 'review' ? 'review' : aiPrepared ? 'success' : awaitingAI ? 'awaiting-ai' : state.generated && !state.generated.flashcards.length && !state.generated.questions.length ? 'insufficient' : 'success', `${resourceMessage}${contextNote} Original e texto extraído estão associados à disciplina.`, contextSources);
        } catch (cause) {
          const message = cause instanceof Error ? cause.message : 'Falha inesperada ao processar este arquivo.';
          updatePreparation(index, 'analysis', 'failed', message);
          updateStatus(index, 'error', `${message} O original foi preservado na biblioteca.`);
        } finally { processingController.current = null; }
      }
      if (cancelRef.current) setError('Processamento interrompido. Os arquivos salvos podem ser retomados.');
      setStaged((current) => current.filter((file) => !storedOriginals.has(file)));
      if (storedChanges) {
        try { setPending(await loadPending(disciplineId, unit?.id, aiAvailable)); await onProcessed?.(); }
        catch { setError('Os materiais foram salvos, mas a tela não conseguiu atualizar. Recarregue para ver os recursos.'); }
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível iniciar o processamento.');
    } finally { processingController.current = null; setSaving(false); }
  }

  async function findPreviouslyStoredFile(existing: StoredFile[], file: File, currentDisciplineId: string): Promise<StoredFile | undefined> {
    for (const candidate of existing) {
      if (candidate.kind === 'note' || candidate.projectId || candidate.disciplineId !== currentDisciplineId || candidate.name !== file.name || candidate.size !== file.size) continue;
      if (await sameBytes(candidate.blob, file)) return candidate;
    }
    return undefined;
  }

  const finishedCount = statuses.filter((item) => item.status !== 'processing').length;
  const uploadFields = <div className="dialog-form">
    <div>
      <span className="card-label">MATERIAL DA DISCIPLINA</span>
      <h3>{unit ? `Material de ${displayStudyTitle(unit.title)}` : 'Adicionar arquivos de estudo'}</h3>
      <p>{unit ? 'Selecione um arquivo para vincular a esta unidade.' : 'Selecione um ou vários materiais.'} Ao salvar, Alfred analisa e preserva o material. As novas atividades só serão geradas quando a IA real estiver disponível.</p>
    </div>
    <div className="study-filter">
      <label className="field-label" htmlFor="study-processing-profile">Perfil do material</label>
      <select id="study-processing-profile" value={profile} disabled={saving}
        onChange={(event) => setProfile(event.target.value as ProcessingProfile)}>
        {Object.entries(PROCESSING_PROFILES).map(([value, item]) => <option key={value} value={value}>{item.label}</option>)}
      </select>
    </div>
    <label className="file-upload-button study-material-select">
      Adicionar arquivos
      <input ref={fileInput} type="file" multiple={!unit} accept="image/*,.pdf,.docx,.pptx,.txt,.md,.csv,.json,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation,text/plain,text/markdown,text/csv,application/json" disabled={saving} onChange={stageFiles} />
    </label>
    {staged.length > 0 && <div className="study-material-staging" aria-label="Arquivos aguardando processamento">
      <strong>{staged.length} arquivo(s) na preparação</strong>
      {staged.map((file, index) => <div className="study-material-staged-file" key={index}>
        <span>{file.name} · {(file.size / 1024).toFixed(0)} KB</span>
        <button className="text-action" type="button" disabled={saving} aria-label={`Remover ${file.name}`} onClick={() => setStaged((current) => current.filter((item) => item !== file))}>Remover</button>
      </div>)}
      {aiAvailable && <label className="study-ai-consent">
        <input type="checkbox" checked={consentedUploadBatch === staged} disabled={saving}
          onChange={event => setConsentedUploadBatch(event.target.checked ? staged : null)} />
        Autorizo enviar até 3 trechos curtos de cada arquivo deste lote à IA protegida ao salvar, para preparar o conteúdo inicial (6 aulas, 10 questões e 10 flashcards como metas editáveis).
      </label>}
      <button className="primary-action" type="button" onClick={() => void saveAndProcess()} disabled={saving || !disciplineId}>{saving ? 'Salvando e processando…' : 'Salvar'}</button>
    </div>}
  </div>;
  if (uploadOpen === false && !saving && !error && !statuses.length && !pending.length && !staged.length) return null;

  return <section className="study-material-importer" aria-label="Adicionar material de estudo">
    {uploadOpen === undefined ? uploadFields : uploadOpen && <EditDialog title="Adicionar material" onClose={() => {
      setStaged([]); setConsentedUploadBatch(null); onCloseUpload?.();
    }}>{uploadFields}</EditDialog>}
    {error && <p className="module-error" role="alert">{error}</p>}
    {aiNotice && <p role="status" className="module-feedback">{aiNotice}</p>}
    {saving && <div className="study-material-progress" aria-live="polite">
      <strong>Análise dos materiais · {finishedCount} de {statuses.length} arquivo(s) processado(s)</strong>
      <progress value={finishedCount} max={statuses.length || 1} aria-label="Progresso real do processamento dos materiais" />
      <button className="text-action" type="button" onClick={() => { cancelRef.current = true; processingController.current?.abort(); }}>Interromper processamento</button>
    </div>}
    {statuses.length > 0 && <div className="study-material-results" aria-live="polite">
      {statuses.map((item, index) => <article key={`${item.name}:${index}`} className={`study-material-result ${item.status}`}>
        <strong>{item.name}</strong><span>{item.status === 'processing' ? 'Processando' : item.status === 'success' ? 'Pronto' : item.status === 'review' ? 'Revisão recomendada' : item.status === 'insufficient' ? 'Evidência insuficiente' : item.status === 'awaiting-ai' ? 'Aguardando IA' : 'Falha neste arquivo'}</span><p>{item.detail}</p>
        {item.preparation && <ol className="study-preparation-steps" aria-label={`Etapas de preparação de ${item.name}`}>
          {STUDY_PREPARATION_STAGES.map(({ id, label }) => {
            const stage = item.preparation?.stages.find((entry) => entry.id === id);
            return <li key={id} data-status={stage?.status}><strong>{label}</strong><span>{
              stage?.status === 'completed' ? 'Concluído'
                : stage?.status === 'running' ? 'Em andamento'
                : stage?.status === 'failed' ? 'Falhou'
                : stage?.status === 'unavailable' ? 'Aguardando conexão com IA'
                : 'Aguardando'
            }{stage?.completedItems !== undefined && stage?.totalItems !== undefined ? ` · ${stage.completedItems}/${stage.totalItems} salvo(s)` : ''}</span></li>;
          })}
        </ol>}
        {!!item.contextSources?.length && <details><summary>Comparar trechos da fonte</summary><ul>
          {item.contextSources.map(excerpt => <li key={excerpt}>{excerpt}</li>)}
        </ul></details>}
      </article>)}
    </div>}
    {pending.map(material => {
      const { file, topic, inventory } = material;
      const hasConsent = consentedMaterial === material;
      const choices = file.processing?.status === 'review' && file.processing.corrected
        ? relevantAmbiguities(file.processing.corrected)[0] : undefined;
      return <article className="study-material-result" key={topic?.id ?? file.id}>
        <strong>{file.name}</strong><p>{file.processing?.stage}</p>
        {choices?.length ? <><p>Os trechos usam o mesmo termo com predicados opostos. Confira o contexto antes de escolher.</p>{choices.map(({ sourceExcerpt }) =>
          <button className="text-action" type="button" key={sourceExcerpt} disabled={saving}
            onClick={() => void resume(file, topic, sourceExcerpt)}>Manter: {sourceExcerpt}</button>)}<button className="text-action" type="button" disabled={saving} onClick={() => void resume(file, topic, null)}>Continuar sem usar as definições em disputa</button></>
          : (file.processing?.status === 'awaiting-ai' || file.processing?.status === 'completed') ? <>
            <p role="status">{file.processing?.status === 'completed' ? 'Há atividades disponíveis. Confira as metas e a cobertura abaixo.' : 'Texto extraído. Prepare aulas, questões e flashcards por etapas.'}</p>
            {file.processing?.aiCoverage && <p role="status">Lotes consultados na primeira passagem: {Math.min(file.processing.aiCoverage.next,file.processing.aiCoverage.total)}/{file.processing.aiCoverage.total}. Isso não garante cobertura de todos os conceitos.</p>}
            {inventory?.coverage && <details>
              <summary>Material com atividades vinculadas · {inventory.coverage.withContent}/{inventory.coverage.total} lotes</summary>
              {!!inventory.coverage.gaps.length && <><p>Lotes sem atividades vinculadas (até 12 exibidos)</p>
                <ul>{inventory.coverage.gaps.map(gap => <li key={gap.batch}>Lote {gap.batch} · {gap.excerpt}…</li>)}</ul></>}
            </details>}
            {aiAvailable ? <>
              <label className="study-ai-consent">
                <input type="checkbox" checked={hasConsent} disabled={saving}
                  onChange={event => setConsentedMaterial(event.target.checked ? material : null)} />
                Autorizo enviar trechos curtos de {file.name} à IA protegida para a próxima ação de geração.
              </label>
              <StudyGenerationSettings initial={file.processing.aiPlan} inventory={inventory} busy={saving} consent={hasConsent} pending={!!file.processing.pendingStudyPack}
                onGenerate={plan => void retryAIPack(material, plan)} />
            </>
              : <p role="status">Geração remota indisponível nesta versão. Abra a prévia autenticada quando estiver publicada.</p>}
          </>
          : <button className="text-action" type="button" disabled={saving} onClick={() => void resume(file, topic)}>Retomar processamento</button>}
      </article>;
    })}
    <p className="study-material-privacy">Privacidade: o material é extraído e preservado localmente. A geração remota exige uma sessão autorizada e seu consentimento para enviar os trechos selecionados. PDFs digitalizados continuam exigindo OCR local acionado na área Arquivos antes de serem usados aqui. Arquivos até 10 MB; DOCX/PPTX até 25 MB descompactados.</p>
  </section>;
}


async function loadPending(disciplineId: string, unitId?: string, includeCompleted = false) {
  const [topics, stored] = await Promise.all([study.listTopics(), fileRepository.getAll()]);
  const filesById = new Map(stored.filter((file) => file.disciplineId === disciplineId && file.processing
    && (file.processing.status !== 'completed' || (includeCompleted && !!file.processing.raw?.text && !!file.processing.topicId))).map((file) => [file.id, file]));
  const linked: PendingMaterial[] = topics.flatMap((topic) => {
    if (topic.disciplineId !== disciplineId || (unitId && topic.id !== unitId) || !topic.sourceFileId) return [];
    const file = filesById.get(topic.sourceFileId);
    return file && (!file.processing?.topicId || file.processing.topicId === topic.id) ? [{ file, topic }] : [];
  });
  if (!unitId) {
    const linkedIds = new Set(linked.map(({ file }) => file.id));
    for (const file of filesById.values()) if (!linkedIds.has(file.id)) linked.push({ file });
  }
  return includeCompleted ? Promise.all(linked.map(async item=>({...item,inventory:item.file.processing?.topicId?await readStudyInventory(item.file.id,disciplineId,item.file.processing.topicId,true):undefined}))) : linked;
}
