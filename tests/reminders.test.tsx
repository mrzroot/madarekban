import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { RemindersPage } from '../src/pages/RemindersPage';
import { useVaultStore } from '../src/store/useVaultStore';
import type { VaultDocument } from '../src/types';

function record(id: string, expiryDateISO: string): VaultDocument {
  return {
    id, expiryDateISO, title: `Fictional title ${id}`, category: 'insurance',
    docNumber: 'PRIVATE-NUMBER', issuer: 'PRIVATE-ISSUER', notes: 'PRIVATE-NOTES',
    costRial: 0, issueDateISO: '', reminderDays: 2, attachmentName: '', createdAt: '', updatedAt: '',
  };
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  useVaultStore.setState({ lang: 'fa', documents: [] });
});

it('downloads only the displayed horizon and keeps sensitive fields out by default', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-12-10T12:00:00Z'));
  useVaultStore.setState({
    lang: 'en',
    documents: [record('near', '2026-12-15'), record('far', '2027-06-08'), record('overdue', '2026-12-08')],
  });
  const blobs: Blob[] = [];
  Object.defineProperties(URL, {
    createObjectURL: { configurable: true, value: (blob: Blob) => { blobs.push(blob); return 'blob:test'; } },
    revokeObjectURL: { configurable: true, value: () => {} },
  });
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  const readExport = () => new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).replace(/\r\n /g, ''));
    reader.onerror = reject;
    reader.readAsText(blobs.at(-1)!);
  });
  render(<RemindersPage />);
  fireEvent.click(screen.getByRole('button', { name: /7 days/ }));
  const download = () => fireEvent.click(screen.getByRole('button', { name: /Download Calendar/i }));
  download();
  const contents = await readExport();
  expect(contents).not.toContain('madarekban-far@local');
  expect(contents).not.toContain('madarekban-overdue@local');
  expect(contents).toContain('madarekban-near@local');
  expect(contents).not.toMatch(/PRIVATE-|Fictional title/);
  fireEvent.click(screen.getByRole('checkbox', { name: /include document titles/i }));
  download();
  expect(await readExport()).toContain('Fictional title near');
  expect(await readExport()).not.toMatch(/PRIVATE-/);
  fireEvent.click(screen.getByRole('button', { name: /365 days/ }));
  fireEvent.click(screen.getByRole('checkbox', { name: /include overdue/i }));
  expect(screen.getByRole('button', { name: /Download Calendar.*3/ })).toBeTruthy();
  download();
  expect(await readExport()).toContain('madarekban-far@local');
  expect(await readExport()).toContain('madarekban-overdue@local');
});
