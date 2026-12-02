import { useState } from 'react';
import { Calendar } from 'lucide-react';
import { generateIcsCalendar } from '../lib/ics';
import { daysUntil, formatJalaliDate, formatNum } from '../lib/jalali';
import { tr } from '../lib/i18n';
import { useVaultStore } from '../store/useVaultStore';

export function RemindersPage() {
  const { lang, documents } = useVaultStore();
  const [horizon, setHorizon] = useState(90);

  const upcoming = documents
    .map((d) => ({ doc: d, left: daysUntil(d.expiryDateISO) }))
    .filter((x) => x.left <= horizon)
    .sort((a, b) => a.left - b.left);

  const downloadIcs = () => {
    const ics = generateIcsCalendar(documents, lang);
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
        <div style={{ display: 'flex', gap: 8 }}>
          {[7, 30, 90, 365].map((h) => (
            <button key={h} className={`btn sm ${horizon === h ? 'amber' : ''}`} onClick={() => setHorizon(h)}>
              ≤ {formatNum(h, lang)} {lang === 'fa' ? 'روز' : 'days'}
            </button>
          ))}
        </div>
        <button className="btn primary" onClick={downloadIcs}><Calendar size={15} /> {tr(lang, 'exportIcs')}</button>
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
