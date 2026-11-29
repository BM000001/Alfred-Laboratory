import 'fake-indexeddb/auto';
import { expect, it, vi } from 'vitest';
import { fileRepository } from '../../storage/repositories';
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
