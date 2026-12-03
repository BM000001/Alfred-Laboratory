import 'fake-indexeddb/auto';
import { expect, it, vi } from 'vitest';
import { fileRepository, studyQuestionRepository, studyQuizAttemptRepository } from '../../storage/repositories';
import { prepareMaterialPack } from './materialPackCheckpoint';
import { DEFAULT_STUDY_PLAN } from './studyGenerationPlan';

it('retoma o pacote validado após reabrir sem consumir uma nova chamada e limpa o checkpoint ao concluir', async () => {
  const text = 'Uma ponte conecta duas margens e permite atravessar um curso de água.';
  const source = {fileId:'ponte',disciplineId:'geo',topicId:'rios',sourceText:text};
  await fileRepository.save({id:'ponte',disciplineId:'geo',name:'ponte.txt',blob:new Blob([text]),size:text.length,type:'text/plain',
    createdAt:'',processing:{version:1,profile:'printed',status:'awaiting-ai',topicId:'rios',stage:'IA',
      raw:{format:'txt',text,wordCount:13,characterCount:text.length,extractedAt:''}}});
  const fetcher = vi.fn(async () => new Response(JSON.stringify({questions:[], lessons:[],
    flashcards:[{front:'O que a ponte conecta?',back:'duas margens',chunkId:'trecho-1'}]})));
  const request = {configuredOrigin:'https://preview.example',currentOrigin:'https://preview.example',
    consent:true,signal:new AbortController().signal,sourceText:text,fetcher};
  const first = await prepareMaterialPack(source, request);
  expect(first.pack.flashcards).toHaveLength(1);
  const resumed = await prepareMaterialPack(source, request);
  expect(resumed.pack).toEqual(first.pack);
  expect(fetcher).toHaveBeenCalledTimes(1);
  await resumed.finish();
  expect((await fileRepository.getById('ponte'))?.processing?.pendingStudyPack).toBeUndefined();
});

it('avança para trechos diferentes e preserva o cursor após concluir o lote', async () => {
  const text = Array.from({length: 18}, (_, i) => ('Capítulo ' + i + ': ' + ('conceito distinto número ' + i + ' fundamentado na fonte. ').repeat(12))).join('\n');
  const source = {fileId:'livro-lotes',disciplineId:'geo',topicId:'livro',sourceText:text};
  await fileRepository.save({id:source.fileId,disciplineId:'geo',name:'livro.txt',blob:new Blob([text]),size:text.length,type:'text/plain',
    createdAt:'',processing:{version:1,profile:'printed',status:'awaiting-ai',topicId:'livro',stage:'IA',
      raw:{format:'txt',text,wordCount:100,characterCount:text.length,extractedAt:''}}});
  const inputs: string[][] = [];
  const fetcher = vi.fn(async (_url: RequestInfo | URL, init?: RequestInit) => {
    const chunks = JSON.parse(String(init?.body)).chunks as {chunkId:string;text:string}[];
    inputs.push(chunks.map(chunk => chunk.text));
    return new Response(JSON.stringify({questions:[],lessons:[],flashcards:[{front:'Qual trecho?',back:chunks[0].text.slice(0,24),chunkId:chunks[0].chunkId}]}));
  });
  const request = {configuredOrigin:'https://preview.example',currentOrigin:'https://preview.example',
    consent:true,signal:new AbortController().signal,sourceText:text,fetcher};
  const first = await prepareMaterialPack(source,request);
  expect(first.pack.flashcards).toHaveLength(1);
  await first.finish();
  expect((await fileRepository.getById(source.fileId))?.processing?.aiCoverage?.next).toBe(1);
  const second = await prepareMaterialPack(source,request);
  expect(inputs[1]).not.toEqual(inputs[0]);
  expect(inputs.flat().every(excerpt => text.includes(excerpt) && excerpt.length <= 1200)).toBe(true);
  const resumed = await prepareMaterialPack(source,request);
  expect(resumed.pack).toEqual(second.pack);
  expect(fetcher).toHaveBeenCalledTimes(2);
  await resumed.finish();
  expect((await fileRepository.getById(source.fileId))?.processing?.aiCoverage?.next).toBe(2);
});

it('preserves the personalized request and difficulty while resuming a saved response',async()=>{
  const text='A rotação da Terra explica a alternância entre o dia e a noite. A fonte descreve esse fenômeno.';
  const source={fileId:'personalizado',disciplineId:'geo',topicId:'terra',sourceText:text};
  await fileRepository.save({id:source.fileId,disciplineId:'geo',name:'terra.txt',blob:new Blob([text]),size:text.length,type:'text/plain',
    createdAt:'',processing:{version:1,profile:'printed',status:'awaiting-ai',topicId:'terra',stage:'IA',raw:{format:'txt',text,wordCount:17,characterCount:text.length,extractedAt:''}}});
  const fetcher=vi.fn(async(_url:RequestInfo|URL,init?:RequestInit)=>{
    const body=JSON.parse(String(init?.body));
    expect(body.generation.targets).toEqual({lessons:0,questions:1,flashcards:0});
    expect(body.generation.difficulty).toBe('hard');
    return new Response(JSON.stringify({questions:[{question:'Qual fenômeno explica a alternância?',answer:'A rotação da Terra',distractors:['O vento','A maré'],explanation:'Conforme a fonte.',chunkId:'trecho-1'}],lessons:[],flashcards:[]}));
  });
  const request={configuredOrigin:'https://preview.example',currentOrigin:'https://preview.example',consent:true,signal:new AbortController().signal,sourceText:text,fetcher};
  const plan={...DEFAULT_STUDY_PLAN,lessons:0,questions:1,flashcards:0,difficulty:'hard' as const};
  const first=await prepareMaterialPack(source,request,plan);
  const resumed=await prepareMaterialPack(source,request,plan);
  expect(first.pack.questions[0].difficulty).toBe('hard');
  expect(resumed.pack).toEqual(first.pack);
  expect(fetcher).toHaveBeenCalledTimes(1);
  await resumed.finish();
  const stored=await fileRepository.getById(source.fileId);
  expect(stored?.processing?.aiPlan).toEqual(plan);
  expect(stored?.processing?.aiCoverage?.next).toBe(1);
  expect(stored?.processing?.pendingStudyPack).toBeUndefined();
});

it('fills the initial targets across the source, resumes locally and keeps saved activities when expanding', async () => {
  const { saveValidatedAIStudyPack } = await import('./studyAIStudyPackStore');
  const { readStudyInventory } = await import('./studyGenerationPlan');
  const text = Array.from({length: 95}, (_, index) =>
    `Capítulo ${index}. O fato verificável ${index} é descrito nesta seção. `.repeat(7)).join('\n\n');
  const source = {fileId: 'livro-inicial', disciplineId: 'hist', topicId: 'capitulos', sourceText: text};
  await fileRepository.save({id:source.fileId,disciplineId:'hist',name:'livro.txt',blob:new Blob([text]),size:text.length,type:'text/plain',
    createdAt:'',processing:{version:1,profile:'printed',status:'awaiting-ai',topicId:'capitulos',stage:'IA',
      raw:{format:'txt',text,wordCount:1000,characterCount:text.length,extractedAt:''}}});
  const consulted: string[] = [];
  const fetcher = vi.fn(async (_url: RequestInfo | URL, init?: RequestInit) => {
    const {chunks, generation: {targets}} = JSON.parse(String(init?.body));
    consulted.push(chunks[0].text);
    const at = (index: number) => {
      const chunk = chunks[index % chunks.length] as {text: string; chunkId: string};
      return { chunkId: chunk.chunkId, answer: chunk.text.slice(0, 32).trim(), number: consulted.length * 10 + index };
    };
    return Response.json({
      questions: Array.from({length: targets.questions}, (_, i) => {
        const {number, ...evidence} = at(i);
        return {...evidence, question:`Questão ${number}?`, distractors:['Outra opção','Terceira opção'], explanation:'Conforme a fonte.'};
      }),
      lessons: Array.from({length: targets.lessons}, (_, i) => {
        const {number, ...evidence} = at(i);
        return {...evidence, title:`Aula ${number}`, explanation:`Conceito ${number} explicado.`, example:'Exemplo ilustrativo.', check:`Qual o fato ${number}?`};
      }),
      flashcards: Array.from({length: targets.flashcards}, (_, i) => {
        const {number, answer, chunkId} = at(i);
        return {chunkId, front:`Cartão ${number}?`, back:answer};
      }),
    });
  });
  const request = {configuredOrigin:'https://preview.example',currentOrigin:'https://preview.example',sourceText:text,
    consent:true,signal:new AbortController().signal,fetcher};
  const inventory = () => readStudyInventory(source.fileId,source.disciplineId,source.topicId,true);
  const initial = DEFAULT_STUDY_PLAN;
  async function saveNext(plan = initial) {
    const {pack, finish} = await prepareMaterialPack(source, request, plan);
    await saveValidatedAIStudyPack({...source, fileName:'livro.txt', pack, signal:request.signal});
    await finish();
  }
  await prepareMaterialPack(source, request, initial);
  await saveNext();
  expect(fetcher).toHaveBeenCalledTimes(1);
  expect((await fileRepository.getById(source.fileId))?.processing?.status).toBe('awaiting-ai');
  for (let i = 1; i < 6 && (await inventory()).questions < 10; i++) await saveNext();
  expect(await inventory()).toMatchObject({lessons:6,questions:10,flashcards:10,levels:{easy:4,medium:3,hard:3}});
  expect(text.indexOf(consulted[1])).toBeGreaterThan(text.length / 2);
  expect((await inventory()).coverage?.gaps.length).toBeGreaterThan(0);
  const existing = (await fileRepository.getById(source.fileId))?.processing?.aiLessons;
  await saveNext({...initial, lessons:7, objective:'deepen', depth:'detailed'});
  const expanded = (await fileRepository.getById(source.fileId))?.processing?.aiLessons;
  expect(expanded).toHaveLength(7);
  expect(expanded?.slice(0, 6)).toEqual(existing);
  const cursor = (await fileRepository.getById(source.fileId))?.processing?.aiCoverage;
  await saveNext({...initial, lessons:8, scope:'batch', batch:2});
  expect((await fileRepository.getById(source.fileId))?.processing?.aiCoverage).toEqual(cursor);
  expect((await inventory()).lessons).toBe(8);
  const alternativeLesson = expanded![0];
  const alternative = {...initial, lessons:9, alternativeLessonId:alternativeLesson.id};
  const beforeAlternative = fetcher.mock.calls.length;
  await prepareMaterialPack(source, request, alternative);
  const body = JSON.parse(String(fetcher.mock.calls.at(-1)?.[1]?.body));
  expect(body.chunks).toEqual([{chunkId:'trecho-1',text:alternativeLesson.sourceExcerpt}]);
  expect(body.generation.variant).toBe('alternative');
  expect(JSON.stringify(body)).not.toContain(alternativeLesson.id);
  await saveNext();
  expect(fetcher).toHaveBeenCalledTimes(beforeAlternative + 1);
  expect((await inventory()).lessons).toBe(9);
  expect((await fileRepository.getById(source.fileId))?.processing?.aiCoverage).toEqual(cursor);
  const [originalQuestion] = (await studyQuestionRepository.getAll()).filter(question => question.sourceFileId === source.fileId);
  const attempt = {id:'erro-preservado', disciplineId:source.disciplineId, startedAt:'2026-11-30T09:00:00Z',
    completedAt:'2026-11-30T09:01:00Z', totalQuestions:1, correctAnswers:0,
    answers:[{questionId:originalQuestion.id,selectedOptionIndex:1,isCorrect:false}]};
  await studyQuizAttemptRepository.save(attempt);
  expect((await inventory()).coverage?.reviewBatch).toBeGreaterThan(0);
  expect(await studyQuizAttemptRepository.getById(attempt.id)).toEqual(attempt);
});

it('mantém o plano personalizado quando o aluno complementa um nível e retoma o lote após interrupção', async () => {
  const text = 'A busca binária requer uma sequência ordenada para descartar metade dos valores.';
  const source = {fileId: 'busca', disciplineId: 'computacao', topicId: 'algoritmos', sourceText: text};
  const initial = {...DEFAULT_STUDY_PLAN, lessons: 8};
  await fileRepository.save({id: source.fileId, disciplineId: source.disciplineId, name: 'busca.txt',
    type: 'text/plain', size: text.length, blob: new Blob([text]), createdAt: '',
    processing: {version: 1, profile: 'printed', status: 'awaiting-ai', topicId: source.topicId,
      stage: 'IA', aiPlan: initial, raw: {format: 'txt', text, wordCount: 13, characterCount: text.length, extractedAt: ''}}});
  const fetcher = vi.fn(async () => Response.json({questions: [{question: 'Qual a condição para a busca binária?',
    answer: 'sequência ordenada', distractors: ['vetor vazio', 'ordem aleatória'], explanation: 'O descarte depende da ordem.',
    chunkId: 'trecho-1'}], lessons: [], flashcards: []}));
  const request = {configuredOrigin: 'https://preview.example', currentOrigin: 'https://preview.example',
    consent: true, signal: new AbortController().signal, sourceText: text, fetcher};
  const plan = {scope: 'all', targetPractice: true, difficulty: 'easy', questions: 10, lessons: 0, flashcards: 0} as const;
  const started = await prepareMaterialPack(source, request, plan);
  const resumed = await prepareMaterialPack(source, request, initial);
  expect(resumed.pack).toEqual(started.pack);
  expect(resumed.pack.questions[0].difficulty).toBe('easy');
  expect(fetcher).toHaveBeenCalledTimes(1);
  await resumed.finish();
  expect((await fileRepository.getById(source.fileId))?.processing?.aiPlan).toEqual(initial);
});
