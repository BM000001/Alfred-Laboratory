// Local near-duplicate check. Keep the answer in the comparison so prompts
// with similar wording can still test genuinely different facts.
export function studyTextKey(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

export function similarStudyContent(left: string, right: string): boolean {
  const a = studyTextKey(left);
  const b = studyTextKey(right);
  if (a === b) return true;
  const words = (key: string) => new Set(key.split(' ').filter(word => word.length > 2));
  const first = words(a);
  const second = words(b);
  if (Math.min(first.size, second.size) < 4) return false;
  const shared = [...first].filter(word => second.has(word)).length;
  return shared / (first.size + second.size - shared) >= 0.78;
}
