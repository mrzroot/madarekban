export type Lang = 'fa' | 'en';
export type ThemeMode = 'auto' | 'light' | 'dark';
export type DocCategory =
  | 'vehicle'
  | 'insurance'
  | 'identity'
  | 'warranty'
  | 'contract'
  | 'subscription';

export type UrgencyLevel = 'expired' | 'critical' | 'warning' | 'safe';

export interface VaultDocument {
  id: string;
  title: string;
  category: DocCategory;
  docNumber: string;
  issuer: string;
  issueDateISO: string;
  expiryDateISO: string;
  reminderDays: number;
  costRial: number;
  notes: string;
  attachmentName: string;
  createdAt: string;
  updatedAt: string;
}

export interface EncryptedEnvelope {
  app: 'madarekban-encrypted';
  version: number;
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  saltB64: string;
  ivB64: string;
  ciphertextB64: string;
}

export interface MadarekbanBackup {
  app: 'madarekban';
  version: number;
  exportedAt: string;
  documents: VaultDocument[];
}
