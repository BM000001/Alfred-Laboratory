export type StudentSession = { namespace: string; legacyOwner: boolean };
let current: StudentSession | undefined;
let ended = false;

export function endStudentSession() {
  ended = true;
}

export function assertActiveStudentSession() {
  if (ended) throw new Error('Sessão encerrada. Entre novamente.');
}

export function bindStudent(session: StudentSession) {
  assertActiveStudentSession();
  if (!/^[a-f0-9]{64}$/.test(session.namespace) || typeof session.legacyOwner !== 'boolean') {
    throw new Error('Identidade indisponível.');
  }
  if (current && (current.namespace !== session.namespace || current.legacyOwner !== session.legacyOwner)) {
    throw new Error('A conta mudou. Abra novamente o Alfred.');
  }
  current = Object.freeze({ ...session });
}

export function studentStoragePrefix() {
  return current && !current.legacyOwner ? 'student-' + current.namespace + ':' : '';
}

export function studentRequestHeaders(): Record<string, string> {
  assertActiveStudentSession();
  return current ? { 'X-Alfred-Student': current.namespace } : {};
}
