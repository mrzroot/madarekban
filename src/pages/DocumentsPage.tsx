import { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { daysUntil, formatJalaliDate, formatNum, getUrgency, todayISO } from '../lib/jalali';
import { CATEGORY_LABELS, tr, URGENCY_LABELS } from '../lib/i18n';
import { useVaultStore } from '../store/useVaultStore';
import type { DocCategory, VaultDocument } from '../types';

export function DocumentsPage() {
  const { lang, documents, addDocument, updateDocument, deleteDocument } = useVaultStore();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | DocCategory>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DocCategory>('insurance');
  const [docNumber, setDocNumber] = useState('');
  const [issuer, setIssuer] = useState('');
  const [issueDateISO, setIssueDateISO] = useState(todayISO());
  const [expiryDateISO, setExpiryDateISO] = useState(todayISO());
  const [reminderDays, setReminderDays] = useState('30');
  const [notes, setNotes] = useState('');

  const reset = () => {
    setEditingId(null); setTitle(''); setCategory('insurance'); setDocNumber(''); setIssuer('');
    setIssueDateISO(todayISO()); setExpiryDateISO(todayISO()); setReminderDays('30'); setNotes('');
    setError(null); setShowForm(false);
  };

  const openEdit = (d: VaultDocument) => {
    setEditingId(d.id); setTitle(d.title); setCategory(d.category); setDocNumber(d.docNumber);
    setIssuer(d.issuer); setIssueDateISO(d.issueDateISO); setExpiryDateISO(d.expiryDateISO);
    setReminderDays(String(d.reminderDays)); setNotes(d.notes); setError(null); setShowForm(true);
  };

  const handleSave = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!title.trim()) {
      setError(lang === 'fa' ? 'عنوان سند الزامی است.' : 'Document title is required.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(expiryDateISO)) {
      setError(lang === 'fa' ? 'تاریخ سررسید معتبر وارد کنید.' : 'Enter a valid expiry date.');
      return;
    }
    const payload = {
      title: title.trim(),
      category,
      docNumber: docNumber.trim(),
      issuer: issuer.trim(),
      issueDateISO,
      expiryDateISO,
      reminderDays: Math.max(1, Number(reminderDays || 30)),
      costRial: 0,
      notes: notes.trim(),
      attachmentName: '',
    };
    if (editingId) updateDocument(editingId, payload);
    else addDocument(payload);
    reset();
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return documents.filter((d) => {
      if (catFilter !== 'all' && d.category !== catFilter) return false;
      if (!q) return true;
      return d.title.toLowerCase().includes(q) || d.docNumber.toLowerCase().includes(q) || d.issuer.toLowerCase().includes(q);
    });
  }, [documents, search, catFilter]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', flex: 1 }}>
          <input className="input" style={{ maxWidth: 260 }} placeholder={tr(lang, 'search')} value={search} onChange={(e) => setSearch(e.target.value)} />
          <button className={`btn sm ${catFilter === 'all' ? 'amber' : ''}`} onClick={() => setCatFilter('all')}>{tr(lang, 'all')}</button>
          {(Object.keys(CATEGORY_LABELS) as DocCategory[]).map((cat) => (
            <button key={cat} className={`btn sm ${catFilter === cat ? 'amber' : ''}`} onClick={() => setCatFilter(cat)}>
              {CATEGORY_LABELS[cat][lang]}
            </button>
          ))}
        </div>
        <button className="btn primary" onClick={() => { reset(); setShowForm(true); }}><Plus size={16} /> {tr(lang, 'addDoc')}</button>
      </div>

      {showForm && (
        <form className="card" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <strong>{editingId ? tr(lang, 'edit') : tr(lang, 'addDoc')}</strong>
          {error && <div className="error-box">{error}</div>}
          <div className="grid-4">
            <div className="field"><label>{lang === 'fa' ? 'عنوان سند *' : 'Title *'}</label><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
            <div className="field">
              <label>{lang === 'fa' ? 'دسته‌بندی' : 'Category'}</label>
              <select className="select" value={category} onChange={(e) => setCategory(e.target.value as DocCategory)}>
                {(Object.keys(CATEGORY_LABELS) as DocCategory[]).map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c][lang]}</option>)}
              </select>
            </div>
            <div className="field"><label>{lang === 'fa' ? 'شماره سند' : 'Document No.'}</label><input className="input" value={docNumber} onChange={(e) => setDocNumber(e.target.value)} /></div>
            <div className="field"><label>{lang === 'fa' ? 'مرجع صادرکننده' : 'Issuer'}</label><input className="input" value={issuer} onChange={(e) => setIssuer(e.target.value)} /></div>
            <div className="field"><label>{lang === 'fa' ? 'تاریخ صدور' : 'Issue Date'}</label><input className="input" type="date" value={issueDateISO} onChange={(e) => setIssueDateISO(e.target.value)} /></div>
            <div className="field"><label>{lang === 'fa' ? 'تاریخ انقضا *' : 'Expiry Date *'}</label><input className="input" type="date" value={expiryDateISO} onChange={(e) => setExpiryDateISO(e.target.value)} /></div>
            <div className="field"><label>{lang === 'fa' ? 'یادآوری (روز قبل)' : 'Remind (days before)'}</label><input className="input" type="number" min={1} value={reminderDays} onChange={(e) => setReminderDays(e.target.value)} /></div>
            <div className="field"><label>{lang === 'fa' ? 'یادداشت' : 'Notes'}</label><input className="input" value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="btn primary">{tr(lang, 'save')}</button>
            <button type="button" className="btn" onClick={reset}>{tr(lang, 'cancel')}</button>
          </div>
        </form>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{lang === 'fa' ? 'عنوان' : 'Title'}</th>
              <th>{lang === 'fa' ? 'شماره / صادرکننده' : 'Number / Issuer'}</th>
              <th>{lang === 'fa' ? 'انقضا (شمسی)' : 'Jalali Expiry'}</th>
              <th>{lang === 'fa' ? 'وضعیت' : 'Status'}</th>
              <th>{lang === 'fa' ? 'عملیات' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((d) => {
              const left = daysUntil(d.expiryDateISO);
              const urg = getUrgency(left, d.reminderDays);
              return (
                <tr key={d.id}>
                  <td dir="auto" style={{ fontWeight: 700 }}>{d.title}</td>
                  <td><div style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{d.docNumber || '-'}</div><div style={{ fontSize: 12, color: 'var(--muted)' }}>{d.issuer}</div></td>
                  <td>{formatJalaliDate(d.expiryDateISO, lang)} ({formatNum(left, lang)}d)</td>
                  <td><span className={`badge ${urg}`}>{URGENCY_LABELS[urg][lang]}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn sm" onClick={() => openEdit(d)}><Pencil size={13} /></button>
                      <button className="btn sm danger" onClick={() => deleteDocument(d.id)}><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
