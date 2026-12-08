import { beforeEach, describe, expect, it } from 'vitest';
import { decryptVaultPayload, encryptVaultPayload } from '../src/lib/crypto';
import { generateIcsCalendar } from '../src/lib/ics';
import { daysUntil, formatJalaliDate, getUrgency } from '../src/lib/jalali';
import { useVaultStore } from '../src/store/useVaultStore';

describe('madarekban jalali & urgency', () => {
  it('computes days until expiry and urgency tiers accurately', () => {
    expect(daysUntil('2026-12-10', '2026-12-01')).toBe(9);
    expect(getUrgency(-1, 30)).toBe('expired');
    expect(getUrgency(5, 30)).toBe('critical');
    expect(getUrgency(20, 30)).toBe('warning');
    expect(getUrgency(60, 30)).toBe('safe');
    expect(formatJalaliDate('2026-03-21', 'fa')).toBe('۱۴۰۵/۰۱/۰۱');
  });
});

describe('madarekban AES-GCM encryption and .ics export', () => {
  it('encrypts and decrypts vault JSON and rejects wrong passphrase', async () => {
    const sample = JSON.stringify({ secret: 'بیمه شخص ثالث', count: 2 });
    const env = await encryptVaultPayload(sample, 'my-strong-pass');
    expect(env).toContain('madarekban-encrypted');

    const dec = await decryptVaultPayload(env, 'my-strong-pass');
    expect(dec).toBe(sample);

    await expect(decryptVaultPayload(env, 'wrong-pass')).rejects.toThrow('WRONG_PASSPHRASE');
    const unsupported = JSON.stringify({ ...JSON.parse(env), iterations: Number.MAX_SAFE_INTEGER });
    await expect(decryptVaultPayload(unsupported, 'my-strong-pass')).rejects.toThrow('INVALID_ENVELOPE');
  });

  it('generates valid RFC 5545 .ics calendar events with VALARM', () => {
    const ics = generateIcsCalendar(
      [
        {
          id: '1', title: 'Third-party Insurance', category: 'insurance',
          docNumber: 'INS-1', issuer: 'Iran', issueDateISO: '2026-01-01',
          expiryDateISO: '2026-12-15', reminderDays: 14, costRial: 0,
          notes: 'Renew online', attachmentName: '', createdAt: '', updatedAt: '',
        },
      ],
      'en',
      new Date('2026-12-01T04:05:06.789Z'),
    );
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('DTSTART;VALUE=DATE:20261215');
    expect(ics).toContain('TRIGGER:-P14D');
    expect(ics).toContain('DTSTAMP:20261201T040506Z');
    expect(ics).not.toContain('DTEND');
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
  });

  it('folds long Persian lines by UTF-8 byte length and preserves multiline text', () => {
    const title = 'گواهی تمدید مدرک '.repeat(12) + '📆\r\nخط دوم\rخط سوم';
    const ics = generateIcsCalendar([{
      id: 'testing', title, category: 'identity', docNumber: '', issuer: '',
      issueDateISO: '', expiryDateISO: '2026-12-15', reminderDays: 2, costRial: 0,
      notes: 'خط اول\r\nخط دوم\rخط سوم', attachmentName: '', createdAt: '', updatedAt: '',
    }], 'fa', new Date('2026-12-01T04:05:06Z'), true);
    const encoder = new TextEncoder();
    expect(ics.split('\r\n').every(line => encoder.encode(line).length <= 75)).toBe(true);
    const unfolded = ics.replace(/\r\n /g, '');
    expect(unfolded).toContain('SUMMARY:سررسید مدرک: ' + title.replace(/\r\n|\r/g, '\\n'));
    expect(unfolded).not.toContain('خط اول');
    expect(unfolded).not.toContain('�');
  });
});

describe('useVaultStore CRUD and backup restore', () => {
  beforeEach(() => {
    if (typeof localStorage !== 'undefined' && typeof localStorage.clear === 'function') {
      localStorage.clear();
    }
    useVaultStore.getState().clearAllData();
  });

  it('adds, updates, deletes, exports, and restores documents', () => {
    useVaultStore.getState().addDocument({
      title: 'Passport',
      category: 'identity',
      docNumber: 'P123',
      issuer: 'Gov',
      issueDateISO: '2024-01-01',
      expiryDateISO: '2029-01-01',
      reminderDays: 90,
      costRial: 0,
      notes: '',
      attachmentName: '',
    });
    const doc = useVaultStore.getState().documents[0];
    expect(doc.title).toBe('Passport');

    useVaultStore.getState().updateDocument(doc.id, { docNumber: 'P999' });
    expect(useVaultStore.getState().documents[0].docNumber).toBe('P999');

    const backup = useVaultStore.getState().exportBackupJson();
    const corrupt = JSON.stringify({ ...JSON.parse(backup), documents: [null] });
    expect(() => useVaultStore.getState().importBackupJson(corrupt)).toThrow('INVALID_SCHEMA');
    expect(useVaultStore.getState().documents[0].id).toBe(doc.id);
    useVaultStore.getState().clearAllData();
    expect(useVaultStore.getState().documents).toHaveLength(0);

    useVaultStore.getState().importBackupJson(backup);
    expect(useVaultStore.getState().documents).toHaveLength(1);
  });
});
