import 'fake-indexeddb/auto';
import { expect, it, vi } from 'vitest';
import { fileRepository } from '../../storage/repositories';
import { prepareMaterialPack } from './materialPackCheckpoint';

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
