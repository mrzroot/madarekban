import type { DocCategory, MadarekbanBackup, VaultDocument } from '../types';

const DB_NAME = 'madarekban-db';
const STORE_NAME = 'kv';
const KEY = 'vault-v1';

function hasIDB(): boolean {
  return typeof indexedDB !== 'undefined';
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE_NAME)) {
        req.result.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadVaultState<T>(): Promise<T | null> {
  if (hasIDB()) {
    try {
      const db = await openDB();
      return await new Promise<T | null>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(KEY);
        req.onsuccess = () => resolve((req.result as T) ?? null);
        req.onerror = () => reject(req.error);
      });
    } catch {
      // fallback
    }
  }
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null;
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function saveVaultState<T>(value: T): Promise<void> {
  if (hasIDB()) {
    try {
      const db = await openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const req = tx.objectStore(STORE_NAME).put(value, KEY);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
      return;
    } catch {
      // fallback
    }
  }
  try {
    if (typeof localStorage !== 'undefined' && typeof localStorage.setItem === 'function') {
      localStorage.setItem(KEY, JSON.stringify(value));
    }
  } catch {
    // ignore
  }
}

const categories = new Set<DocCategory>(['vehicle', 'insurance', 'identity', 'warranty', 'contract', 'subscription']);
const documentTextFields = [
  'id', 'title', 'docNumber', 'issuer', 'issueDateISO', 'expiryDateISO',
  'notes', 'attachmentName', 'createdAt', 'updatedAt',
] as const;

function isVaultDocument(value: unknown): value is VaultDocument {
  if (!value || typeof value !== 'object') return false;
  const document = value as VaultDocument;
  return documentTextFields.every(field => typeof document[field] === 'string')
    && categories.has(document.category)
    && Number.isFinite(document.reminderDays)
    && Number.isFinite(document.costRial);
}

export function parseBackupJson(raw: string): MadarekbanBackup {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('INVALID_JSON');
  }
  const obj = parsed as Partial<MadarekbanBackup> | null;
  if (!obj || obj.app !== 'madarekban' || obj.version !== 1 || !Array.isArray(obj.documents)
    || !obj.documents.every(isVaultDocument)
    || new Set(obj.documents.map(document => document.id)).size !== obj.documents.length) {
    throw new Error('INVALID_SCHEMA');
  }
  return obj as MadarekbanBackup;
}
