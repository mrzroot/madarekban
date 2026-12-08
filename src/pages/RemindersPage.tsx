import { useState } from 'react';
import { Calendar } from 'lucide-react';
import { generateIcsCalendar, selectCalendarReminders } from '../lib/ics';
import { formatJalaliDate, formatNum } from '../lib/jalali';
import { tr } from '../lib/i18n';
import { useVaultStore } from '../store/useVaultStore';

export function RemindersPage() {
  const { lang, documents } = useVaultStore();
  const [horizon, setHorizon] = useState(90);

  const [includeOverdue, setIncludeOverdue] = useState(false);
  const [includeTitles, setIncludeTitles] = useState(false);
  const upcoming = selectCalendarReminders(documents, horizon, includeOverdue);
  const fa = lang === 'fa';

  const downloadIcs = () => {
    if (!upcoming.length) return;
    const ics = generateIcsCalendar(upcoming.map(({ doc }) => doc), lang, new Date(), includeTitles);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `madarekban-reminders-${new Date().toISOString().slice(0, 10)}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <div role="group" aria-label={fa ? 'بازهٔ سررسید' : 'Reminder horizon'} style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {[7, 30, 90, 365].map((h) => (
            <button key={h} className={`btn sm ${horizon === h ? 'amber' : ''}`} aria-pressed={horizon === h} onClick={() => setHorizon(h)}>
              ≤ {formatNum(h, lang)} {lang === 'fa' ? 'روز' : 'days'}
            </button>
          ))}
        </div>
        <button className="btn primary" onClick={downloadIcs} disabled={!upcoming.length} aria-describedby="calendar-export-privacy">
          <Calendar size={15} aria-hidden="true" /> {tr(lang, 'exportIcs')} ({formatNum(upcoming.length, lang)})
        </button>
      </div>

      <div className="card" style={{ display: 'grid', gap: 8 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input type="checkbox" checked={includeOverdue} onChange={(e) => setIncludeOverdue(e.target.checked)} />
          {fa ? 'سررسیدهای گذشته را هم اضافه کن' : 'Include overdue records'}
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input type="checkbox" checked={includeTitles} onChange={(e) => setIncludeTitles(e.target.checked)} />
          {fa ? 'عنوان مدارک را در فایل بگذار' : 'Include document titles in the file'}
        </label>
        <p id="calendar-export-privacy" style={{ margin: 0, color: 'var(--muted)' }}>
          {fa
            ? 'فایل فقط سررسیدهای همین فهرست را دارد. شماره، صادرکننده و یادداشت‌ها در فایل تقویم نمی‌آیند. تقویم مقصد ممکن است هشدارها را نادیده بگیرد.'
            : 'Only reminders in this list are exported. Document numbers, issuers, and notes stay out of the calendar file. The calendar you import into may ignore alarms.'}
        </p>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {upcoming.length === 0 ? (
          <p style={{ color: 'var(--muted)', margin: 0 }}>{lang === 'fa' ? 'در این بازه زمانی سررسیدی وجود ندارد.' : 'No renewals within this horizon.'}</p>
        ) : upcoming.map(({ doc, left }) => (
          <div key={doc.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'var(--bg)', borderRadius: 8 }}>
            <div>
              <strong>{doc.title}</strong>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>{formatJalaliDate(doc.expiryDateISO, lang, true)}</div>
            </div>
            <span className={`badge ${left < 0 ? 'expired' : left <= 7 ? 'critical' : 'warning'}`}>
              {left < 0
                ? (lang === 'fa' ? `${formatNum(Math.abs(left), lang)} روز گذشته` : `${Math.abs(left)}d overdue`)
                : (lang === 'fa' ? `${formatNum(left, lang)} روز مانده` : `${left}d left`)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
