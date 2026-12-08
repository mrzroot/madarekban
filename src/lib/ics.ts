import type { Lang, VaultDocument } from '../types';
import { daysUntil, todayISO } from './jalali';

function escapeIcsText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r\n|\r|\n/g, '\\n');
}

function calendarDate(value: string): string | undefined {
  if (!/^\d{4}-\d{2}-\d{2}(?:$|T)/.test(value)) return;
  const date = value.slice(0, 10);
  const utc = new Date(date + 'T00:00:00Z');
  if (Number.isFinite(utc.valueOf()) && utc.toISOString().slice(0, 10) === date) return date;
}

export function selectCalendarReminders(
  documents: readonly VaultDocument[], horizon: number, includeOverdue = false, today = todayISO(),
): Array<{ doc: VaultDocument; left: number }> {
  return documents.flatMap(doc => {
    const date = calendarDate(doc.expiryDateISO);
    if (!date) return [];
    const left = daysUntil(date, today);
    return left <= horizon && (left >= 0 || includeOverdue) ? [{ doc, left }] : [];
  }).sort((a, b) => a.left - b.left);
}

// Continuation lines start with one space, which counts toward 75 UTF-8 bytes.
function foldIcsLine(line: string): string {
  const encoder = new TextEncoder();
  let folded = '';
  let width = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (width + bytes > 75) {
      folded += '\r\n ';
      width = 1;
    }
    folded += char;
    width += bytes;
  }
  return folded;
}

export function generateIcsCalendar(
  documents: readonly VaultDocument[], lang: Lang, exportedAt = new Date(), includeTitles = false,
): string {
  const stamp = exportedAt.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MadarekBan//Expiration Vault//FA',
    'CALSCALE:GREGORIAN',
  ];

  for (const doc of documents) {
    const date = calendarDate(doc.expiryDateISO);
    if (!date) continue;
    const dt = date.replace(/-/g, '');
    const label = lang === 'fa' ? 'سررسید مدرک' : 'Document expiry';
    const summary = includeTitles ? label + ': ' + doc.title : label;

    lines.push(
      'BEGIN:VEVENT',
      `UID:madarekban-${escapeIcsText(doc.id)}@local`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${dt}`,
      `SUMMARY:${escapeIcsText(summary)}`,
      'BEGIN:VALARM',
      `TRIGGER:-P${Math.max(1, doc.reminderDays)}D`,
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcsText(summary)}`,
      'END:VALARM',
      'END:VEVENT',
    );
  }

  lines.push('END:VCALENDAR');
  return lines.map(foldIcsLine).join('\r\n') + '\r\n';
}
