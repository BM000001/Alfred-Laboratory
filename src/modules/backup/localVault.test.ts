import 'fake-indexeddb/auto';
import { expect, it } from 'vitest';
import { readVault, writeVault } from './localVault';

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
