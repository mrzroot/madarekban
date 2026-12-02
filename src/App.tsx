import { useEffect, useLayoutEffect, useState } from 'react';
import { tr } from './lib/i18n';
import type { ThemeMode } from './types';
import { AppShell } from './pages/AppShell';
import { LandingPage } from './pages/LandingPage';
import { useVaultStore } from './store/useVaultStore';

const appTabs = ['dashboard', 'documents', 'reminders', 'backup'];

function parseHash(): { mode: 'landing' | 'app'; tab: string } {
  const [, mode, requestedTab] = window.location.hash.slice(1).split('/');
  const tab = appTabs.includes(requestedTab) ? requestedTab : 'dashboard';
  return { mode: mode === 'app' ? 'app' : 'landing', tab };
}

export function App() {
  const { hydrated, hydrate, lang, theme, setLang, setTheme } = useVaultStore();
  const [route, setRoute] = useState(parseHash);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useLayoutEffect(() => {
    if (!hydrated) return;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
    document.documentElement.dataset.theme = theme;
  }, [hydrated, lang, theme]);
  useEffect(() => {
    const fn = () => setRoute(parseHash());
    window.addEventListener('hashchange', fn);
    return () => window.removeEventListener('hashchange', fn);
  }, []);

  const go = (p: string) => { window.location.hash = p; setRoute(parseHash()); };

  if (!hydrated) return null;

  return (
    <>
      <header className="mb-header">
        <div className="mb-header-in">
          <a href="#/" className="mb-brand" onClick={(e) => { e.preventDefault(); go('/'); }}>
            <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
              <rect width="32" height="32" rx="8" fill="var(--ink)" />
              <path d="M16 5l9 4v7c0 5.5-3.8 9.8-9 11-5.2-1.2-9-5.5-9-11V9l9-4z" fill="var(--teal)" />
              <circle cx="16" cy="15" r="3" fill="var(--ink)" />
            </svg>
            <span>{tr(lang, 'brand')}</span>
          </a>
          <div className="mb-actions">
            <button className="btn sm" type="button" lang={lang === 'fa' ? 'en' : 'fa'}
              aria-label={lang === 'fa' ? 'English' : 'فارسی'} onClick={() => setLang(lang === 'fa' ? 'en' : 'fa')}>{lang === 'fa' ? 'English' : 'فارسی'}</button>
            <select className="btn sm" aria-label={lang === 'fa' ? 'پوسته' : 'Theme'} value={theme}
              onChange={event => setTheme(event.target.value as ThemeMode)}>
              <option value="auto">{lang === 'fa' ? 'پوسته سیستم' : 'System theme'}</option>
              <option value="light">{lang === 'fa' ? 'روشن' : 'Light'}</option>
              <option value="dark">{lang === 'fa' ? 'تیره' : 'Dark'}</option>
            </select>
            {route.mode === 'landing' ? (
              <button className="btn sm primary" onClick={() => go('/app/dashboard')}>{tr(lang, 'openApp')}</button>
            ) : (
              <button className="btn sm" onClick={() => go('/')}>{tr(lang, 'backIntro')}</button>
            )}
          </div>
        </div>
      </header>
      {route.mode === 'landing' ? <LandingPage onOpenApp={(t) => go(`/app/${t || 'dashboard'}`)} /> : <AppShell tab={route.tab} onNavigate={(t) => go(`/app/${t}`)} />}
    </>
  );
}
