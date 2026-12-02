import { create } from 'zustand';
import { readLanguage, readTheme, saveLanguage, saveTheme } from '../lib/preferences';
import { getDemoDocuments } from '../lib/demoData';
import { todayISO } from '../lib/jalali';
import { loadVaultState, parseBackupJson, saveVaultState } from '../lib/storage';
import type { Lang, MadarekbanBackup, ThemeMode, VaultDocument } from '../types';

interface PersistedVault {
  lang: Lang;
  theme: ThemeMode;
  isDemoData: boolean;
  documents: VaultDocument[];
}

export interface VaultState extends PersistedVault {
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setLang: (lang: Lang) => void;
  setTheme: (theme: ThemeMode) => void;
  addDocument: (input: Omit<VaultDocument, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateDocument: (id: string, patch: Partial<Omit<VaultDocument, 'id'>>) => void;
  deleteDocument: (id: string) => void;
  loadDemoData: () => void;
  clearAllData: () => void;
  exportBackupJson: () => string;
  importBackupJson: (raw: string) => void;
}

function makeId(): string {
  return `doc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function persist(s: VaultState): void {
  void saveVaultState<PersistedVault>({
    lang: s.lang,
    theme: s.theme,
    isDemoData: s.isDemoData,
    documents: s.documents,
  });
}

export const useVaultStore = create<VaultState>((set, get) => ({
  hydrated: false,
  lang: 'fa',
  theme: 'auto',
  isDemoData: false,
  documents: [],

  hydrate: async () => {
    const saved = await loadVaultState<PersistedVault>();
    set({ ...saved, lang: readLanguage(saved?.lang), theme: readTheme(saved?.theme), hydrated: true });
  },

  setLang: (lang) => {
    saveLanguage(lang);
    set({ lang });
    persist(get());
  },

  setTheme: (theme) => {
    saveTheme(theme);
    set({ theme });
    persist(get());
  },

  addDocument: (input) => {
    const now = todayISO();
    const doc: VaultDocument = { ...input, id: makeId(), createdAt: now, updatedAt: now };
    set((s) => ({ documents: [doc, ...s.documents], isDemoData: false }));
    persist(get());
  },

  updateDocument: (id, patch) => {
    const now = todayISO();
    set((s) => ({
      documents: s.documents.map((d) => (d.id === id ? { ...d, ...patch, updatedAt: now } : d)),
      isDemoData: false,
    }));
    persist(get());
  },

  deleteDocument: (id) => {
    set((s) => ({ documents: s.documents.filter((d) => d.id !== id) }));
    persist(get());
  },

  loadDemoData: () => {
    set({ documents: getDemoDocuments(), isDemoData: true });
    persist(get());
  },

  clearAllData: () => {
    set({ documents: [], isDemoData: false });
    persist(get());
  },

  exportBackupJson: () => {
    const backup: MadarekbanBackup = {
      app: 'madarekban',
      version: 1,
      exportedAt: new Date().toISOString(),
      documents: get().documents,
    };
    return JSON.stringify(backup, null, 2);
  },

  importBackupJson: (raw) => {
    const parsed = parseBackupJson(raw);
    set({ documents: parsed.documents, isDemoData: false });
    persist(get());
  },
}));
