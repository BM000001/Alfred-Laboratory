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
