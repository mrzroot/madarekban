import { Calendar, FolderLock, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { tr } from '../lib/i18n';
import { useVaultStore } from '../store/useVaultStore';
import { DocumentsPage } from './DocumentsPage';
import { RemindersPage } from './RemindersPage';
import { SecurityBackupPage } from './SecurityBackupPage';
import { VaultDashboardPage } from './VaultDashboardPage';

interface Props {
  tab: string;
  onNavigate: (tab: string) => void;
}

export function AppShell({ tab, onNavigate }: Props) {
  const { lang, isDemoData, clearAllData } = useVaultStore();

  const items = [
    { id: 'dashboard', label: tr(lang, 'navDashboard'), icon: LayoutDashboard },
    { id: 'documents', label: tr(lang, 'navDocuments'), icon: FolderLock },
    { id: 'reminders', label: tr(lang, 'navReminders'), icon: Calendar },
    { id: 'backup', label: tr(lang, 'navBackup'), icon: ShieldCheck },
  ];

  return (
    <div className="app-layout">
      <nav className="sidebar" aria-label={lang === 'fa' ? 'بخش‌های برنامه' : 'App sections'}>
        {items.map((it) => {
          const Icon = it.icon;
          return (
            <button key={it.id} className={`nav-item ${tab === it.id ? 'active' : ''}`} aria-current={tab === it.id ? 'page' : undefined} onClick={() => onNavigate(it.id)}>
              <Icon size={17} />
              <span>{it.label}</span>
            </button>
          );
        })}
      </nav>
      <main className="app-main">
        {isDemoData && (
          <div className="demo-bar">
            <span>{tr(lang, 'demoBanner')}</span>
            <button className="btn sm" onClick={clearAllData}>{lang === 'fa' ? 'پاک کردن' : 'Clear'}</button>
          </div>
        )}
        {tab === 'dashboard' && <VaultDashboardPage onNavigate={onNavigate} />}
        {tab === 'documents' && <DocumentsPage />}
        {tab === 'reminders' && <RemindersPage />}
        {tab === 'backup' && <SecurityBackupPage />}
      </main>
    </div>
  );
}
