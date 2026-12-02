import { Database } from 'lucide-react';
import { daysUntil, formatJalaliDate, formatNum, getUrgency } from '../lib/jalali';
import { CATEGORY_LABELS, tr, URGENCY_LABELS } from '../lib/i18n';
import { useVaultStore } from '../store/useVaultStore';

interface Props {
  onNavigate: (tab: string) => void;
}

export function VaultDashboardPage({ onNavigate }: Props) {
  const { lang, documents, loadDemoData } = useVaultStore();

  if (!documents.length) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '44px 20px' }}>
        <Database size={34} color="var(--teal)" style={{ marginBottom: 10 }} />
        <h2 style={{ margin: '0 0 8px' }}>{lang === 'fa' ? 'هنوز مدرکی ثبت نشده است' : 'Your vault is empty'}</h2>
        <p style={{ color: 'var(--muted)', maxWidth: '48ch', margin: '0 auto 20px' }}>
          {lang === 'fa' ? 'اولین بیمه‌نامه یا مدرک خود را ثبت کنید یا مجموعه مدارک نمونه را بارگذاری کنید.' : 'Add your first policy or ID document, or load the labeled demo vault.'}
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn amber" onClick={loadDemoData}>{tr(lang, 'loadDemo')}</button>
          <button className="btn primary" onClick={() => onNavigate('documents')}>{tr(lang, 'addDoc')}</button>
        </div>
      </div>
    );
  }

  const enriched = documents
    .map((doc) => {
      const left = daysUntil(doc.expiryDateISO);
      return { doc, left, urgency: getUrgency(left, doc.reminderDays) };
    })
    .sort((a, b) => a.left - b.left);

  const counts = {
    expired: enriched.filter((x) => x.urgency === 'expired').length,
    critical: enriched.filter((x) => x.urgency === 'critical').length,
    warning: enriched.filter((x) => x.urgency === 'warning').length,
    safe: enriched.filter((x) => x.urgency === 'safe').length,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="grid-4">
        <div className="card"><div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{URGENCY_LABELS.expired[lang]}</div><div style={{ fontSize: 24, fontWeight: 900, color: 'var(--crimson)' }}>{formatNum(counts.expired, lang)}</div></div>
        <div className="card"><div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{URGENCY_LABELS.critical[lang]}</div><div style={{ fontSize: 24, fontWeight: 900, color: 'var(--crimson)' }}>{formatNum(counts.critical, lang)}</div></div>
        <div className="card"><div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{URGENCY_LABELS.warning[lang]}</div><div style={{ fontSize: 24, fontWeight: 900, color: 'var(--amber)' }}>{formatNum(counts.warning, lang)}</div></div>
        <div className="card"><div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{URGENCY_LABELS.safe[lang]}</div><div style={{ fontSize: 24, fontWeight: 900, color: 'var(--teal)' }}>{formatNum(counts.safe, lang)}</div></div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <strong>{lang === 'fa' ? 'جدول زمانی سررسیدها (به ترتیب اولویت)' : 'Upcoming Expirations Timeline'}</strong>
          <button className="btn sm primary" onClick={() => onNavigate('documents')}>{tr(lang, 'addDoc')}</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{lang === 'fa' ? 'عنوان مدرک' : 'Document'}</th>
                <th>{lang === 'fa' ? 'دسته' : 'Category'}</th>
                <th>{lang === 'fa' ? 'سررسید شمسی' : 'Jalali Expiry'}</th>
                <th>{lang === 'fa' ? 'مانده' : 'Days Left'}</th>
                <th>{lang === 'fa' ? 'وضعیت' : 'Status'}</th>
              </tr>
            </thead>
            <tbody>
              {enriched.map(({ doc, left, urgency }) => (
                <tr key={doc.id}>
                  <td dir="auto" style={{ fontWeight: 700 }}>{doc.title}</td>
                  <td>{CATEGORY_LABELS[doc.category][lang]}</td>
                  <td>{formatJalaliDate(doc.expiryDateISO, lang)}</td>
                  <td style={{ fontFamily: 'var(--mono)' }}>{formatNum(left, lang)}</td>
                  <td><span className={`badge ${urgency}`}>{URGENCY_LABELS[urgency][lang]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
