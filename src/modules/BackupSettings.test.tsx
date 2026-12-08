import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { BackupSettings } from './BackupSettings';
import { createBackup } from './backup/backupService';
import { rememberRevision } from './backup/cloudSnapshot';
import { encryptBackup } from './backup/encryptedBackup';
import { readVault, writeVault } from './backup/localVault';
import { getAlfredLocalStorageKey } from '../storage/namespace';
import * as studentSession from '../storage/studentSession';

vi.mock('./backup/backupService', async (importOriginal) => ({
  ...await importOriginal<typeof import('./backup/backupService')>(), createBackup: vi.fn(),
}));
vi.mock('./backup/encryptedBackup', async (importOriginal) => ({
  ...await importOriginal<typeof import('./backup/encryptedBackup')>(), encryptBackup: vi.fn(),
}));

const limit = 100 * 1024 * 1024;
const sizeError = 'O backup excede o limite de 100 MiB.';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  localStorage.removeItem(getAlfredLocalStorageKey('cloud-snapshot-revision'));
});

it.each([
  [limit, true],
  [limit + 1, false],
])('aplica o limite de importação de %i bytes antes de ler', async (size, accepted) => {
  render(<BackupSettings />);
  const text = vi.fn().mockResolvedValue('{');
  fireEvent.change(screen.getByLabelText('Selecionar arquivo de backup'), { target: { files: [{ size, text }] } });
  expect(await screen.findByRole('alert')).toHaveTextContent(accepted ? 'JSON válido' : sizeError);
  expect(text).toHaveBeenCalledTimes(accepted ? 1 : 0);
});

it.each([
  [false, limit, true], [false, limit + 1, false],
  [true, limit, true], [true, limit + 1, false],
])('aplica o limite ao arquivo final (criptografado=%s, bytes=%i)', async (encrypted, size, accepted) => {
  const createObjectURL = vi.fn().mockReturnValue('blob:backup-de-teste');
  const revokeObjectURL = vi.fn();
  vi.stubGlobal('URL', class extends URL {
    static createObjectURL = createObjectURL;
    static revokeObjectURL = revokeObjectURL;
  });
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
  const finalContent = 'á'.repeat(limit / 2) + (accepted ? '' : 'x');
  vi.mocked(createBackup).mockResolvedValueOnce(encrypted ? 'JSON antes da criptografia' : finalContent);
  if (encrypted) vi.mocked(encryptBackup).mockResolvedValueOnce(finalContent);
  render(<BackupSettings />);
  if (encrypted) {
    fireEvent.change(screen.getByLabelText(/Senha \(mínimo/), { target: { value: 'senha-sintetica-123' } });
    fireEvent.change(screen.getByLabelText('Confirme a senha'), { target: { value: 'senha-sintetica-123' } });
  }
  fireEvent.click(screen.getByRole('button', { name: encrypted ? 'Exportar backup criptografado' : 'Exportar backup JSON' }));
  if (accepted) {
    await waitFor(() => expect(click).toHaveBeenCalledOnce());
    expect(createObjectURL.mock.calls[0][0].size).toBe(size);
    await waitFor(() => expect(revokeObjectURL).toHaveBeenCalledOnce(), { timeout: 2000 });
  } else {
    expect(await screen.findByRole('alert')).toHaveTextContent(sizeError);
    expect(createObjectURL).not.toHaveBeenCalled();
    expect(click).not.toHaveBeenCalled();
  }
  expect(encryptBackup).toHaveBeenCalledTimes(encrypted ? 1 : 0);
}, 15_000);

it.each([
  '11111111-1111-4111-8111-111111111111',
  'empty',
])('mantém a revisão esperada %s se outra aba sincronizar durante a criação da cópia', async (expectedRevision) => {
  vi.spyOn(studentSession, 'studentRequestHeaders').mockReturnValue({ 'X-Alfred-Student': 'a'.repeat(64) });
  const newerRevision = '22222222-2222-4222-8222-222222222222';
  if (expectedRevision !== 'empty') rememberRevision(expectedRevision);
  vi.mocked(createBackup).mockImplementationOnce(async () => {
    await Promise.resolve();
    rememberRevision(newerRevision);
    return 'cópia local';
  });
  vi.mocked(encryptBackup).mockResolvedValueOnce('cópia criptografada');
  const fetch = vi.fn<typeof globalThis.fetch>(async (_url, init) => {
    if (new Headers(init?.headers).get('If-Match') !== newerRevision) {
      return new Response(null, { status: 409 });
    }
    return Response.json({ revision: '33333333-3333-4333-8333-333333333333' });
  });
  vi.stubGlobal('fetch', fetch);

  render(<BackupSettings />);
  fireEvent.change(screen.getByLabelText(/Senha \(mínimo/), { target: { value: 'senha-sintetica-123' } });
  fireEvent.change(screen.getByLabelText('Confirme a senha'), { target: { value: 'senha-sintetica-123' } });
  fireEvent.click(screen.getByRole('button', { name: 'Sincronizar cópia criptografada' }));

  await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
  expect(new Headers(fetch.mock.calls[0][1]?.headers).get('If-Match')).toBe(expectedRevision);
  expect(await screen.findByRole('alert')).toHaveTextContent('Outro dispositivo salvou uma versão.');
  expect(localStorage.getItem(getAlfredLocalStorageKey('cloud-snapshot-revision'))).toBe(newerRevision);
});

it('exporta a cópia criptografada atual com anotações salvas somente na biblioteca offline', async () => {
  const owner = 'b'.repeat(64);
  vi.spyOn(studentSession, 'studentRequestHeaders').mockReturnValue({ 'X-Alfred-Student': owner });
  const subtle = {
    importKey: vi.fn(),
    deriveKey: vi.fn(),
    encrypt: vi.fn()
      .mockResolvedValueOnce(new Uint8Array(16).fill(1).buffer)
      .mockResolvedValueOnce(new Uint8Array(16).fill(2).buffer),
  };
  vi.stubGlobal('crypto', {
    getRandomValues: crypto.getRandomValues.bind(crypto),
    randomUUID: crypto.randomUUID.bind(crypto),
    subtle,
  });
  const password = 'senha-da-biblioteca-123';
  const { encryptBackup: encrypt } = await vi.importActual<typeof import('./backup/encryptedBackup')>('./backup/encryptedBackup');
  const backup = (noteText: string) => JSON.stringify({
    format: 'alfred-local-backup', version: 2, data: { files: [{ kind: 'note', noteText }] },
  });
  const previous = await encrypt(backup('Anotação original'), password);
  const current = await encrypt(backup('Anotação editada offline'), password);
  const previousRevision = await writeVault(owner, previous);
  const revision = await writeVault(owner, current, previousRevision);

  const createObjectURL = vi.fn<(blob: Blob) => string>().mockReturnValue('blob:biblioteca-de-teste');
  const revokeObjectURL = vi.fn();
  vi.stubGlobal('URL', class extends URL {
    static createObjectURL = createObjectURL;
    static revokeObjectURL = revokeObjectURL;
  });
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
  const fetch = vi.fn();
  vi.stubGlobal('fetch', fetch);

  render(<BackupSettings />);
  fireEvent.click(screen.getByRole('button', { name: 'Exportar biblioteca offline criptografada' }));

  await waitFor(() => expect(click).toHaveBeenCalledOnce());
  const exported = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(createObjectURL.mock.calls[0][0]);
  });
  expect(exported).toBe(current);
  expect(await readVault(owner)).toEqual({ revision, encrypted: current });
  expect(await readVault(owner, true)).toEqual({ revision: previousRevision, encrypted: previous });
  expect(createBackup).not.toHaveBeenCalled();
  expect(encryptBackup).not.toHaveBeenCalled();
  expect(subtle.encrypt).toHaveBeenCalledTimes(2);
  expect(fetch).not.toHaveBeenCalled();
  await waitFor(() => expect(revokeObjectURL).toHaveBeenCalledOnce(), { timeout: 2000 });
});
