import { getAlfredLocalStorageKey } from '../../storage/namespace';
import { studentRequestHeaders } from '../../storage/studentSession';

const endpoint = '/api/studies/snapshot';
function revisionKey() { return getAlfredLocalStorageKey('cloud-snapshot-revision'); }
export function readExpectedRevision() {
  return localStorage.getItem(revisionKey());
}
export function rememberRevision(revision: string) {
  if (!/^[a-f0-9-]{36}$/.test(revision)) throw new Error('Revisão remota inválida.');
  localStorage.setItem(revisionKey(), revision);
}
async function exchange(revisionHeaders: Record<string, string>, body?: string) {
  const headers = studentRequestHeaders();
  if (!headers['X-Alfred-Student']) throw new Error('Entre na prévia privada para sincronizar.');
  if (body && new Blob([body]).size > 8 * 1024 * 1024) {
    throw new Error('A cópia excede os 8 MiB disponíveis nesta prévia. Exporte o arquivo local.');
  }
  const response = await fetch(endpoint, {method:'POST', headers: { ...headers, ...revisionHeaders }, body, credentials:'same-origin',
    redirect:'error', cache:'no-store', signal:AbortSignal.timeout(15000)});
  if (response.status === 409) throw new Error('Outro dispositivo salvou uma versão. Exporte sua cópia local antes de conferir e restaurar a remota.');
  if (!response.ok) throw new Error('Sincronização indisponível. Seus dados locais estão preservados.');
  return response.json();
}
export async function uploadSnapshot(encrypted: string, expectedRevision: string | null) {
  const result = await exchange({ 'If-Match': expectedRevision ?? 'empty' }, encrypted);
  rememberRevision(result.revision);
}
export async function downloadSnapshot(previous?: {revision:string; ciphertext:string}): Promise<{revision:string; ciphertext:string}> {
  const result = await exchange(previous?.revision ? { 'If-None-Match': `"${previous.revision}"` } : {});
  if (previous && result?.unchanged === true && result.revision === previous.revision) return previous;
  if (!result) throw new Error('Ainda não existe uma cópia na nuvem.');
  if (!/^[a-f0-9-]{36}$/.test(result.revision) || typeof result.ciphertext !== 'string') throw new Error('Cópia remota inválida.');
  return result;
}
