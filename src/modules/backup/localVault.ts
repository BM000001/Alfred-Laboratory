import { isEncryptedBackup } from './encryptedBackup';

export type VaultCopy = { revision: string; encrypted: string };
type Copies = { current: VaultCopy; previous?: VaultCopy };

async function access<T>(id: string, mode: IDBTransactionMode,
  operation: (record: Copies | undefined, store: IDBObjectStore) => T): Promise<T> {
  if (!/^[a-f0-9]{64}$/.test(id)) throw new Error('Identificador da biblioteca inválido.');
  const database = await new Promise<IDBDatabase>((resolve, reject) => {
    const open = indexedDB.open('alfred-encrypted-libraries', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('copies');
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error);
  });
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = database.transaction('copies', mode);
      const store = tx.objectStore('copies');
      const read = store.get(id);
      let result: T;
      read.onsuccess = () => {
        try { result = operation(read.result, store); }
        catch (error) { tx.abort(); reject(error); }
      };
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(tx.error ?? new Error('A cópia anterior foi preservada.'));
    });
  } finally { database.close(); }
}

export function readVault(id: string, previous = false) {
  return access(id, 'readonly', copies => previous ? copies?.previous : copies?.current);
}

export async function recoverPreviousVault(id: string, expectedPrevious: string) {
  const copies = await access(id, 'readonly', record => record);
  if (!copies?.previous || copies.previous.revision !== expectedPrevious) {
    throw new Error('A versão anterior mudou. Desbloqueie a biblioteca novamente.');
  }
  return writeVault(id, copies.previous.encrypted, copies.current.revision);
}

export function writeVault(id: string, encrypted: string, expected?: string) {
  if (!isEncryptedBackup(encrypted)) throw new Error('A biblioteca requer um arquivo criptografado.');
  return access(id, 'readwrite', (copies, store) => {
    if (copies?.current.revision !== expected) throw new Error('A biblioteca foi atualizada em outra aba. Tente novamente.');
    const current = { revision: crypto.randomUUID(), encrypted };
    const write = store.put({current, previous: copies?.current}, id);
    write.onsuccess = () => {
      const check = store.get(id);
      check.onsuccess = () => {
        const saved = check.result as Copies | undefined;
        if (saved?.current?.revision !== current.revision || saved.current.encrypted !== encrypted ||
            saved.previous?.revision !== copies?.current.revision ||
            saved.previous?.encrypted !== copies?.current.encrypted) {
          store.transaction.abort();
        }
      };
    };
    return current.revision;
  });
}
