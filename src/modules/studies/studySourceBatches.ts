import type { StudySourceChunk } from './studyRemoteQuestions';

/** Literal, bounded windows of the original extracted text; never a generated summary. */
export function studySourceBatches(source: string): StudySourceChunk[][] {
  const pieces: string[] = [];
  for (let offset = 0; offset < source.length;) {
    let end = Math.min(offset + 1200, source.length);
    if (end < source.length) {
      const candidate = source.slice(offset, end);
      const boundary = Math.max(candidate.lastIndexOf('\n'), candidate.lastIndexOf(' '), candidate.lastIndexOf('\t'));
      if (boundary >= 600) end = offset + boundary + 1;
      // Do not cut a Unicode surrogate pair.
      if (/[\uD800-\uDBFF]/u.test(source[end - 1] ?? '')) end--;
    }
    const excerpt = source.slice(offset, end).trim();
    if (excerpt.length >= 40) pieces.push(excerpt);
    offset = end;
  }
  const batches: StudySourceChunk[][] = [];
  for (let i = 0; i < pieces.length; i += 3) {
    batches.push(pieces.slice(i, i + 3).map((text, n) => ({ chunkId: 'trecho-' + (n + 1), text })));
  }
  return batches;
}

/** Visit the beginning, end and successively finer midpoints before adjacent windows. */
export function spreadBatchOrder(total:number):number[] {
  if (!Number.isInteger(total)||total<1) return [];
  if(total===1) return [0];
  const order=[0,total-1], queue:[[number,number]]|[number,number][]=[[0,total-1]];
  for(let i=0;i<queue.length;i++){
    const [left,right]=queue[i];
    if(right-left<2) continue;
    const mid=Math.floor((left+right)/2);
    order.push(mid);queue.push([left,mid],[mid,right]);
  }
  return order;
}
