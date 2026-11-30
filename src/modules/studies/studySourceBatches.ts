import type { StudySourceChunk } from './studyRemoteQuestions';

/** Literal, bounded windows of the original extracted text; never a generated summary. */
export function studySourceBatches(source: string, preferSections = false): StudySourceChunk[][] {
  const pieces: string[] = [];
  for (let offset = 0; offset < source.length;) {
    let end = Math.min(offset + 1200, source.length);
    if (end < source.length) {
      const candidate = source.slice(offset, end);
      const boundary = Math.max(candidate.lastIndexOf('\n'), candidate.lastIndexOf(' '), candidate.lastIndexOf('\t'));
      const paragraph = preferSections ? candidate.lastIndexOf('\n\n') : -1;
      const sentence = preferSections ? candidate.lastIndexOf('. ') : -1;
      if (paragraph >= 400) end = offset + paragraph + 2;
      else if (sentence >= 600) end = offset + sentence + 2;
      else if (boundary >= 600) end = offset + boundary + 1;
      if (preferSections && source.length - end < 40 && source.length - offset <= 1200) end = source.length;
      // Do not cut a Unicode surrogate pair.
      if (/[\uD800-\uDBFF]/u.test(source[end - 1] ?? '')) end--;
    }
    const excerpt = source.slice(offset, end).trim();
    if (excerpt.length >= 40) pieces.push(excerpt);
    else if (preferSections && excerpt && offset > 0) {
      const tail = source.slice(Math.max(0, end - 1200), end).trim();
      if (tail.length >= 40) pieces.push(tail);
    }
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
  const order=[0,total-1], queue:[number,number][]=[[0,total-1]];
  for(let i=0;i<queue.length;i++){
    const [left,right]=queue[i];
    if(right-left<2) continue;
    const mid=Math.floor((left+right)/2);
    order.push(mid);queue.push([left,mid],[mid,right]);
  }
  return order;
}
