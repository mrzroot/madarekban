import { useState } from 'react';
import { Calendar, Lock, ShieldAlert } from 'lucide-react';
import { HeroVault3D } from '../components/HeroVault3D';
import { daysUntil, formatJalaliDate, formatNum, getUrgency } from '../lib/jalali';
import { URGENCY_LABELS } from '../lib/i18n';
import { useVaultStore } from '../store/useVaultStore';

interface Props {
  onOpenApp: (tab?: string) => void;
}

export function LandingPage({ onOpenApp }: Props) {
  const { lang, documents, loadDemoData } = useVaultStore();
  const [sampleDate, setSampleDate] = useState(() => {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() + 12);
    return d.toISOString().slice(0, 10);
  });

  const left = daysUntil(sampleDate);
  const urgency = getUrgency(left, 30);

  return (
    <main className="mb-wrap" style={{ paddingBottom: 56 }}>
      <section style={{ padding: '42px 0 32px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 30, alignItems: 'center' }}>
        <div>
          <span className="badge safe" style={{ marginBottom: 14 }}>
            {lang === 'fa' ? 'گاوصندوق آفلاین · تقویم شمسی · رمزنگاری AES-GCM' : 'Offline Vault · Jalali Calendar · AES-GCM Encrypted Backups'}
          </span>
          <h1 style={{ fontSize: 'clamp(28px, 4.2vw, 44px)', lineHeight: 1.2, margin: '0 0 14px', fontWeight: 900 }}>
            {lang === 'fa'
              ? 'هیچ بیمه‌نامه، گارانتی، گذرنامه و قراردادی دیگر بی‌خبر منقضی نمی‌شود'
              : 'Never miss an insurance renewal, vehicle inspection, warranty, or contract deadline again'}
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: 16, margin: '0 0 22px', maxWidth: '54ch' }}>
            {lang === 'fa'
              ? 'مدارک‌بان یک صندوقچه کاملاً آفلاین برای نگهداری شماره اسناد، تاریخ شمسی سررسیدها، هشدارهای ۷/۳۰/۹۰ روزه، خروجی تقویم .ics و فایل پشتیبان رمزنگاری‌شده با Web Crypto است.'
              : 'MadarekBan keeps your vehicle policies, IDs, warranties, and contracts locally in IndexedDB with Jalali expiry tracking, RFC 5545 .ics exports, and PBKDF2 + AES-GCM encrypted backups.'}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button className="btn primary" onClick={() => onOpenApp('dashboard')}>
              {lang === 'fa' ? 'ورود به گاوصندوق' : 'Open Vault'}
            </button>
            <button
              className="btn amber"
              onClick={() => {
                if (!documents.length) loadDemoData();
                onOpenApp('dashboard');
              }}
            >
              {lang === 'fa' ? 'مشاهده با مدارک نمونه' : 'Explore Demo Vault'}
            </button>
            <a className="btn" href="https://github.com/mrzroot/madarekban" target="_blank" rel="noreferrer">GitHub ↗</a>
          </div>
        </div>

        <HeroVault3D />
      </section>

      {/* Interactive Expiration Horizon Calculator */}
      <section className="card" style={{ marginBottom: 30 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 12 }}>
          <strong>{lang === 'fa' ? 'شبیه‌ساز زنده افق انقضا و تبدیل شمسی' : 'Interactive Jalali Expiry Horizon'}</strong>
          <span className={`badge ${urgency}`}>{URGENCY_LABELS[urgency][lang]}</span>
        </div>
        <div className="grid-3" style={{ alignItems: 'end' }}>
          <div className="field">
            <label>{lang === 'fa' ? 'تاریخ سررسید آزمایشی' : 'Test Expiry Date'}</label>
            <input className="input" type="date" value={sampleDate} onChange={(e) => setSampleDate(e.target.value)} />
          </div>
          <div className="card" style={{ padding: '10px 14px', background: 'var(--bg)' }}>
            <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{lang === 'fa' ? 'تاریخ شمسی' : 'Jalali Date'}</div>
            <strong>{formatJalaliDate(sampleDate, lang, true)}</strong>
          </div>
          <div className="card" style={{ padding: '10px 14px', background: 'var(--bg)' }}>
            <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{lang === 'fa' ? 'روز باقی‌مانده' : 'Days Remaining'}</div>
            <strong>{formatNum(left, lang)}</strong>
          </div>
        </div>
      </section>

      <section className="grid-3">
        <article className="card">
          <ShieldAlert size={22} color="var(--crimson)" />
          <h3 style={{ margin: '10px 0 6px' }}>{lang === 'fa' ? 'رادار سه حلقه سررسید' : 'Three-Tier Urgency Radar'}</h3>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>
            {lang === 'fa' ? 'تفکیک خودکار مدارک منقضی‌شده، بحرانی (زیر ۷ روز)، نزدیک سررسید و معتبر.' : 'Automatically separates expired, <=7d critical, warning, and valid items.'}
          </p>
        </article>
        <article className="card">
          <Lock size={22} color="var(--teal)" />
          <h3 style={{ margin: '10px 0 6px' }}>{lang === 'fa' ? 'رمزنگاری واقعی AES-GCM-256' : 'Real AES-GCM-256 Backups'}</h3>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>
            {lang === 'fa' ? 'بکاپ خود را با گذرواژه و PBKDF2-SHA256 در مرورگر رمزنگاری و با امنیت کامل نگهداری کنید.' : 'Protect exported backups with client-side PBKDF2 + AES-GCM passphrase encryption.'}
          </p>
        </article>
        <article className="card">
          <Calendar size={22} color="var(--amber)" />
          <h3 style={{ margin: '10px 0 6px' }}>{lang === 'fa' ? 'خروجی مستقیم تقویم (.ics)' : 'RFC 5545 .ics Calendar Export'}</h3>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>
            {lang === 'fa' ? 'همه سررسیدها و آلارم‌ها را با یک کلیک وارد Google Calendar یا Apple Calendar کنید.' : 'Import all expiration reminders and alarms into any desktop or mobile calendar app.'}
          </p>
        </article>
      </section>
    </main>
  );
}
