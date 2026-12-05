import 'fake-indexeddb/auto';
import { expect, it, vi } from 'vitest';
import { readVault, recoverPreviousVault, writeVault } from './localVault';

it('isola os estudantes, preserva a versão anterior e rejeita gravações concorrentes', async () => {
  const owner = 'a'.repeat(64);
  const other = 'b'.repeat(64);
  const envelope = (iv: string) => JSON.stringify({format:'alfred-encrypted-backup', iv});
  const first = await writeVault(owner, envelope('A'));
  const results = await Promise.allSettled([writeVault(owner, envelope('B'), first), writeVault(owner, envelope('C'), first)]);
  expect(results.filter(result => result.status === 'fulfilled')).toHaveLength(1);
  expect((await readVault(owner, true))?.encrypted).toBe(envelope('A'));
  expect(await readVault(other)).toBeUndefined();
});

it('reverte a transação se a releitura da cópia gravada divergir', async () => {
  const owner = 'c'.repeat(64);
  const original = JSON.stringify({ format: 'alfred-encrypted-backup', iv: 'original' });
  const revision = await writeVault(owner, original);
  const put = IDBObjectStore.prototype.put;
  const fault = vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (
    this: IDBObjectStore, value, key
  ) {
    return put.call(this, { ...value, current: { ...value.current, encrypted: 'corrompido' } }, key);
  });
  try {
    await expect(writeVault(owner, original, revision)).rejects.toThrow();
  } finally {
    fault.mockRestore();
  }
  expect(await readVault(owner)).toEqual({ encrypted: original, revision });
});

it('recupera a versão escolhida e conserva a substituída para desfazer', async () => {
  const owner = 'd'.repeat(64);
  const data = (iv: string) => JSON.stringify({ format: 'alfred-encrypted-backup', iv });
  const first = await writeVault(owner, data('A'));
  const second = await writeVault(owner, data('B'), first);
  await expect(recoverPreviousVault(owner, second)).rejects.toThrow();
  const restored = await recoverPreviousVault(owner, first);
  expect(await readVault(owner)).toEqual({revision: restored, encrypted: data('A')});
  expect(await readVault(owner, true)).toEqual({revision: second, encrypted: data('B')});
  await expect(recoverPreviousVault(owner, first)).rejects.toThrow();
});
