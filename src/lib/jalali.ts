import type { Lang, UrgencyLevel } from '../types';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

const MONTHS_FA = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
];

const MONTHS_EN = [
  'Farvardin', 'Ordibehesht', 'Khordad', 'Tir', 'Mordad', 'Shahrivar',
  'Mehr', 'Aban', 'Azar', 'Dey', 'Bahman', 'Esfand',
];

export function toPersianDigits(val: string | number): string {
  return String(val).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

export function formatNum(val: number, lang: Lang): string {
  const s = Math.round(val).toLocaleString('en-US');
  return lang === 'fa' ? toPersianDigits(s) : s;
}

export function gregorianToJalali(gy: number, gm: number, gd: number): [number, number, number] {
  const gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days =
    355666 +
    365 * gy +
    Math.floor((gy2 + 3) / 4) -
    Math.floor((gy2 + 99) / 100) +
    Math.floor((gy2 + 399) / 400) +
    gd +
    gdm[gm - 1];
  let jy = -1595 + 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  const jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  return [jy, jm, jd];
}

export function formatJalaliDate(isoDate: string, lang: Lang, withMonth = false): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!m) return isoDate;
  const [jy, jm, jd] = gregorianToJalali(Number(m[1]), Number(m[2]), Number(m[3]));
  if (withMonth) {
    const mName = lang === 'fa' ? MONTHS_FA[jm - 1] : MONTHS_EN[jm - 1];
    const str = `${jd} ${mName} ${jy}`;
    return lang === 'fa' ? toPersianDigits(str) : str;
  }
  const p = (n: number) => String(n).padStart(2, '0');
  const raw = `${jy}/${p(jm)}/${p(jd)}`;
  return lang === 'fa' ? toPersianDigits(raw) : raw;
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function daysUntil(expiryISO: string, nowISO: string = todayISO()): number {
  const a = Date.parse(`${expiryISO.slice(0, 10)}T00:00:00Z`);
  const b = Date.parse(`${nowISO.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(a) || Number.isNaN(b)) return 0;
  return Math.round((a - b) / 86_400_000);
}

export function getUrgency(daysLeft: number, reminderDays: number): UrgencyLevel {
  if (daysLeft < 0) return 'expired';
  if (daysLeft <= 7) return 'critical';
  if (daysLeft <= Math.max(7, reminderDays)) return 'warning';
  return 'safe';
}
