import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Calendar, Lock, ShieldCheck } from 'lucide-react';
import { VaultRadarCanvas } from '../components/VaultRadarCanvas';
import { URGENCY_LABELS } from '../lib/i18n';
import { daysUntil, formatJalaliDate, formatNum, getUrgency } from '../lib/jalali';
import { useVaultStore } from '../store/useVaultStore';
import './landing.css';

const timeline = [
  { days: -2, fa: 'بیمه‌نامه نمونه', en: 'Sample insurance policy' },
  { days: 5, fa: 'معاینه فنی نمونه', en: 'Sample vehicle inspection' },
  { days: 18, fa: 'گارانتی نمونه', en: 'Sample warranty' },
  { days: 65, fa: 'قرارداد نمونه', en: 'Sample contract' },
] as const;

function dateInDays(days: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

interface Props {
  onOpenApp: (tab?: string) => void;
}

export function LandingPage({ onOpenApp }: Props) {
  const { lang, documents, loadDemoData } = useVaultStore();
  const [sampleDate, setSampleDate] = useState(() => dateInDays(18));
  const [reminderDays, setReminderDays] = useState(30);
  const heroHostRef = useRef<HTMLElement | null>(null);
  const dialRef = useRef<HTMLElement | null>(null);
  const fa = lang === 'fa';
  const Arrow = fa ? ArrowLeft : ArrowRight;
  const remaining = sampleDate ? daysUntil(sampleDate) : null;
  const urgency = remaining === null ? null : getUrgency(remaining, reminderDays);
  const degrees = remaining === null ? 0 : Math.max(0, Math.min(remaining / reminderDays, 1)) * 360;

  return (
    <main className="mb-archive mb-wrap">
      <section className="mb-archive-stage" ref={heroHostRef} aria-labelledby="archive-title">
        <VaultRadarCanvas hostRef={heroHostRef} targetRef={dialRef} />
        <div className="mb-archive-top">
          <div className="mb-archive-copy">
            <p className="mb-archive-kicker">{fa ? 'بایگانی شخصی اسناد' : 'The personal document archive'}</p>
            <h1 id="archive-title">{fa ? 'سررسیدها، قبل از آنکه غافلگیرتان کنند.' : 'See the deadline before it becomes urgent.'}</h1>
            <p>{fa
              ? 'تاریخ انقضای بیمه‌نامه، گذرنامه، گارانتی و قرارداد را یک‌جا ببینید. یادآورها را به تقویم خود ببرید و از بایگانی نسخه پشتیبان بگیرید.'
              : 'Keep insurance, IDs, warranties and contracts together. Review approaching expiries, export reminders to your calendar and back up your archive.'}</p>
            <div className="mb-archive-links">
              <button className="btn primary" type="button" onClick={() => onOpenApp('dashboard')}>
                {fa ? 'باز کردن بایگانی' : 'Open the archive'} <Arrow aria-hidden="true" size={18} />
              </button>
              <a href="#deadline-preview">{fa ? 'دیدن نمونهٔ سررسید' : 'Explore the expiry dial'}</a>
            </div>
            <p style={{ marginTop: 12, fontSize: '0.84rem', color: 'var(--muted)' }}>
              {fa ? 'برای ارسال موج رادار سررسید و قفل‌کردن نشانگرها روی پس‌زمینه کلیک کنید.' : 'Click anywhere in the backdrop to send a Jalali expiry radar ping.'}
            </p>
          </div>
          <section className="mb-expiry" ref={dialRef} id="deadline-preview" aria-labelledby="expiry-title">
          <div className="mb-expiry-heading">
            <h2 id="expiry-title">{fa ? 'صفحهٔ سررسید' : 'Expiry dial'}</h2>
            <p>{fa ? 'نمونه با همان تقویم و موتور اولویت‌بندی بایگانی' : 'A sample using the archive’s calendar and urgency rules'}</p>
          </div>
          <div className="mb-expiry-instrument" data-urgency={urgency ?? 'unset'}>
            <svg viewBox="0 0 260 260" aria-hidden="true">
              <circle className="mb-dial-ticks" cx="130" cy="130" r="113" pathLength="120" />
              <circle className="mb-dial-track" cx="130" cy="130" r="94" />
              <circle className="mb-dial-progress" cx="130" cy="130" r="94" pathLength="360"
                strokeDasharray={degrees + ' 360'} transform="rotate(-90 130 130)" />
              <circle className="mb-dial-inner" cx="130" cy="130" r="74" />
            </svg>
            <output className="mb-expiry-reading" id="expiry-reading" aria-live="polite">
              {urgency === null || remaining === null
                ? <span>{fa ? 'تاریخ را وارد کنید' : 'Choose a date'}</span>
                : <>
                  <strong>{formatNum(Math.abs(remaining), lang)}</strong>
                  <span>{remaining < 0 ? (fa ? 'روز از انقضا' : 'days overdue') : (fa ? 'روز تا سررسید' : 'days remaining')}</span>
                  <b>{URGENCY_LABELS[urgency][lang]}</b>
                </>}
            </output>
          </div>
          <div className="mb-expiry-controls">
            <label>{fa ? 'تاریخ میلادی سررسید' : 'Gregorian expiry date'}
              <input className="input" type="date" dir="ltr" value={sampleDate} onChange={event => setSampleDate(event.target.value)} />
            </label>
            <label>{fa ? 'بازهٔ یادآوری' : 'Reminder window'}
              <select className="select" value={reminderDays} onChange={event => setReminderDays(Number(event.target.value))}>
                {[7, 30, 90].map(days => <option key={days} value={days}>{formatNum(days, lang)} {fa ? 'روز' : 'days'}</option>)}
              </select>
            </label>
          </div>
          <p className="mb-expiry-date">
            <span>{fa ? 'تاریخ شمسی' : 'Jalali date'}</span>
            <strong>{sampleDate ? formatJalaliDate(sampleDate, lang, true) : '—'}</strong>
          </p>
        </section>
        </div>
      </section>

      <section className="mb-archive-scenarios" aria-labelledby="archive-scenarios-title">
        <div>
          <h2 id="archive-scenarios-title">{fa ? 'چه چیزی زودتر سررسید می‌شود؟' : 'Which document needs attention first?'}</h2>
          <p>{fa ? 'یک سند فرضی را انتخاب کنید و تأثیر تاریخ و مهلت یادآوری را روی اولویت آن ببینید.' : 'Choose a sample document and see how expiry and reminder window determine its priority.'}</p>
        </div>
        <ul>
          {timeline.map(item => {
            const date = dateInDays(item.days);
            const itemUrgency = getUrgency(item.days, reminderDays);
            return <li key={item.days}>
              <button type="button" className="mb-file" aria-controls="expiry-reading" aria-pressed={sampleDate === date} onClick={() => setSampleDate(date)}>
                <span>{item[lang]} <time dateTime={date}>{formatJalaliDate(date, lang, true)}</time></span>
                <span className={'badge ' + itemUrgency}>{URGENCY_LABELS[itemUrgency][lang]}</span>
              </button>
            </li>;
          })}
        </ul>
      </section>

      <section className="mb-archive-method" aria-labelledby="archive-method-title">
        <h2 id="archive-method-title">{fa ? 'از ثبت سند تا یادآوری' : 'From document to reminder'}</h2>
        <article><ShieldCheck size={25} aria-hidden="true" /><div><h3>{fa ? 'ثبت محلی' : 'Local records'}</h3><p>{fa ? 'شماره و سررسید سند در مرورگر ذخیره می‌شود. فضای ذخیره‌سازی مرورگر رمزنگاری‌شده نیست.' : 'Document details and expiry dates stay in your browser. The browser’s local database is unencrypted.'}</p></div></article>
        <article><Calendar size={25} aria-hidden="true" /><div><h3>{fa ? 'یادآوری در تقویم' : 'Calendar reminders'}</h3><p>{fa ? 'فایل ‎.ics را در تقویم دلخواه وارد کنید. نمایش هشدار به برنامهٔ تقویم بستگی دارد.' : 'Import your .ics file into a compatible calendar. Imported alarms depend on the calendar app.'}</p></div></article>
        <article><Lock size={25} aria-hidden="true" /><div><h3>{fa ? 'پشتیبان رمزنگاری‌شده' : 'Encrypted backups'}</h3><p>{fa ? 'فایل پشتیبان را می‌توانید با گذرواژه و رمزنگاری AES-GCM در مرورگر بسازید.' : 'Generate a passphrase-protected AES-GCM backup directly in your browser.'}</p></div></article>
        <div className="mb-archive-links">
          <button className="btn primary" type="button" onClick={() => { if (!documents.length) loadDemoData(); onOpenApp('dashboard'); }}>
            {fa ? 'باز کردن گاوصندوق نمونه' : 'Open the sample archive'}
          </button>
          <a href="https://github.com/mrzroot/madarekban">{fa ? 'کد و مستندات در گیت‌هاب' : 'Source and documentation on GitHub'}</a>
        </div>
      </section>
    </main>
  );
}
