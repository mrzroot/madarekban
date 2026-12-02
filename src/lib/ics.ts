import type { Lang, VaultDocument } from '../types';
import { formatJalaliDate } from './jalali';

function escapeIcsText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

function toIcsDate(iso: string): string {
  return iso.slice(0, 10).replace(/-/g, '');
}

export function generateIcsCalendar(documents: VaultDocument[], lang: Lang): string {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MadarekBan//Expiration Vault//FA',
    'CALSCALE:GREGORIAN',
  ];

  for (const doc of documents) {
    if (!/^\d{4}-\d{2}-\d{2}/.test(doc.expiryDateISO)) continue;
    const dt = toIcsDate(doc.expiryDateISO);
    const jalali = formatJalaliDate(doc.expiryDateISO, lang, true);
    const summary =
      lang === 'fa'
        ? `سررسید: ${doc.title} (${jalali})`
        : `Expiry: ${doc.title} (${jalali})`;
    const desc = [
      doc.issuer ? `${lang === 'fa' ? 'صادرکننده' : 'Issuer'}: ${doc.issuer}` : '',
      doc.docNumber ? `${lang === 'fa' ? 'شماره' : 'Number'}: ${doc.docNumber}` : '',
      doc.notes,
    ]
      .filter(Boolean)
      .join(' | ');

    lines.push(
      'BEGIN:VEVENT',
      `UID:madarekban-${doc.id}@local`,
      `DTSTART;VALUE=DATE:${dt}`,
      `DTEND;VALUE=DATE:${dt}`,
      `SUMMARY:${escapeIcsText(summary)}`,
      `DESCRIPTION:${escapeIcsText(desc || doc.title)}`,
      'BEGIN:VALARM',
      `TRIGGER:-P${Math.max(1, doc.reminderDays)}D`,
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcsText(summary)}`,
      'END:VALARM',
      'END:VEVENT',
    );
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
