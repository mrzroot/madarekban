import { useState } from 'react';
import { Download, Lock, RotateCcw, Trash2, Unlock, Upload } from 'lucide-react';
import { decryptVaultPayload, encryptVaultPayload } from '../lib/crypto';
import { tr } from '../lib/i18n';
import { useVaultStore } from '../store/useVaultStore';
import type { Lang, ThemeMode } from '../types';

export function SecurityBackupPage() {
  const { lang, theme, setLang, setTheme, exportBackupJson, importBackupJson, loadDemoData, clearAllData } = useVaultStore();
  const [passphrase, setPassphrase] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const downloadFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleEncryptedExport = async () => {
    try {
      const enc = await encryptVaultPayload(exportBackupJson(), passphrase);
      downloadFile(enc, `madarekban-encrypted-${new Date().toISOString().slice(0, 10)}.json`);
      setMsg(lang === 'fa' ? 'فایل پشتیبان با AES-GCM-256 رمزنگاری و دانلود شد.' : 'Encrypted backup exported with AES-GCM-256.');
      setErr(null);
    } catch {
      setErr(lang === 'fa' ? 'گذرواژه باید حداقل ۴ کاراکتر باشد.' : 'Passphrase must be at least 4 characters.');
      setMsg(null);
    }
  };

  const handleEncryptedImport = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const f = ev.target.files?.[0];
    if (!f) return;
    try {
      const raw = await f.text();
      const plain = await decryptVaultPayload(raw, passphrase);
      importBackupJson(plain);
      setMsg(lang === 'fa' ? 'فایل رمزنگاری‌شده با موفقیت بازگشایی و بازیابی شد.' : 'Encrypted backup decrypted & restored.');
      setErr(null);
    } catch {
      setErr(lang === 'fa' ? 'گذرواژه اشتباه است یا ساختار فایل معتبر نیست.' : 'Wrong passphrase or invalid encrypted envelope.');
      setMsg(null);
    }
  };

  const handlePlainImport = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const f = ev.target.files?.[0];
    if (!f) return;
    try {
      importBackupJson(await f.text());
      setMsg(lang === 'fa' ? 'پشتیبان JSON بازیابی شد.' : 'JSON backup restored.');
      setErr(null);
    } catch {
      setErr(lang === 'fa' ? 'فایل JSON نامعتبر است.' : 'Invalid JSON backup.');
      setMsg(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {msg && <div className="badge safe" style={{ padding: '10px 14px', borderRadius: 8 }}>{msg}</div>}
      {err && <div className="error-box">{err}</div>}

      <div className="card grid-2">
        <div className="field">
          <label>{lang === 'fa' ? 'زبان برنامه' : 'Language'}</label>
          <select className="select" value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
            <option value="fa">فارسی (RTL)</option>
            <option value="en">English (LTR)</option>
          </select>
        </div>
        <div className="field">
          <label>{lang === 'fa' ? 'تم ظاهری' : 'Theme'}</label>
          <select className="select" value={theme} onChange={(e) => setTheme(e.target.value as ThemeMode)}>
            <option value="auto">Auto</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <strong>{lang === 'fa' ? 'پشتیبان رمزنگاری‌شده (PBKDF2 + AES-GCM-256)' : 'Encrypted Vault Backup (PBKDF2 + AES-GCM-256)'}</strong>
        <div className="field" style={{ maxWidth: 360 }}>
          <label>{lang === 'fa' ? 'گذرواژه رمزنگاری / رمزگشایی' : 'Encryption / Decryption Passphrase'}</label>
          <input className="input" type="password" value={passphrase} onChange={(e) => setPassphrase(e.target.value)} placeholder="••••••" />
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button className="btn primary" onClick={handleEncryptedExport}><Lock size={15} /> {lang === 'fa' ? 'دانلود بکاپ رمزنگاری‌شده' : 'Export Encrypted Backup'}</button>
          <label className="btn" style={{ cursor: 'pointer' }}>
            <Unlock size={15} /> {lang === 'fa' ? 'بازیابی بکاپ رمزنگاری‌شده' : 'Decrypt & Restore'}
            <input type="file" accept="application/json" style={{ display: 'none' }} onChange={handleEncryptedImport} />
          </label>
        </div>
      </div>

      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <button className="btn" onClick={() => downloadFile(exportBackupJson(), `madarekban-${new Date().toISOString().slice(0, 10)}.json`)}><Download size={15} /> JSON</button>
        <label className="btn" style={{ cursor: 'pointer' }}>
          <Upload size={15} /> {lang === 'fa' ? 'بازیابی JSON ساده' : 'Restore Plain JSON'}
          <input type="file" accept="application/json" style={{ display: 'none' }} onChange={handlePlainImport} />
        </label>
        <button className="btn amber" onClick={loadDemoData}><RotateCcw size={15} /> {tr(lang, 'loadDemo')}</button>
        <button className="btn danger" onClick={() => { clearAllData(); setMsg(lang === 'fa' ? 'پاک‌سازی شد.' : 'Cleared.'); }}><Trash2 size={15} /> {lang === 'fa' ? 'حذف کامل گاوصندوق' : 'Clear Vault'}</button>
      </div>
    </div>
  );
}
