import { useEffect, useState } from 'react';
import { tr } from './lib/i18n';
import { AppShell } from './pages/AppShell';
import { LandingPage } from './pages/LandingPage';
import { useVaultStore } from './store/useVaultStore';

function parseHash(): { mode: 'landing' | 'app'; tab: string } {
  const h = window.location.hash.replace(/^#/, '');
  if (h.startsWith('/app')) {
    return { mode: 'app', tab: h.split('/')[2] || 'dashboard' };
  }
  return { mode: 'landing', tab: 'dashboard' };
}

export function App() {
  const { hydrated, hydrate, lang, theme, setLang, setTheme } = useVaultStore();
  const [route, setRoute] = useState(parseHash);

  useEffect(() => {
    void hydrate().then(() => {
      const q = new URLSearchParams(window.location.search).get('lang');
      if (q === 'fa' || q === 'en') setLang(q);
    });
  }, [hydrate, setLang]);
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr'; }, [lang]);
  useEffect(() => { document.documentElement.setAttribute('data-theme', theme); }, [theme]);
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
            <button className="btn sm" onClick={() => setLang(lang === 'fa' ? 'en' : 'fa')}>{lang === 'fa' ? 'EN' : 'فا'}</button>
            <button className="btn sm" onClick={() => setTheme(theme === 'auto' ? 'light' : theme === 'light' ? 'dark' : 'auto')}>{theme}</button>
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
