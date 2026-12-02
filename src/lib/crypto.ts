import type { EncryptedEnvelope } from '../types';

const ITERATIONS = 150_000;

function toB64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function fromB64(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

async function deriveAesKey(passphrase: string, salt: Uint8Array, iterations: number): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await globalThis.crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return globalThis.crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function encryptVaultPayload(plaintext: string, passphrase: string): Promise<string> {
  if (!passphrase || passphrase.length < 4) {
    throw new Error('WEAK_PASSPHRASE');
  }
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(passphrase, salt, ITERATIONS);
  const encoded = new TextEncoder().encode(plaintext);
  const cipherBuf = await globalThis.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    encoded,
  );
  const envelope: EncryptedEnvelope = {
    app: 'madarekban-encrypted',
    version: 1,
    kdf: 'PBKDF2-SHA256',
    iterations: ITERATIONS,
    saltB64: toB64(salt),
    ivB64: toB64(iv),
    ciphertextB64: toB64(new Uint8Array(cipherBuf)),
  };
  return JSON.stringify(envelope, null, 2);
}

export async function decryptVaultPayload(envelopeJson: string, passphrase: string): Promise<string> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(envelopeJson);
  } catch {
    throw new Error('INVALID_ENVELOPE');
  }
  const env = parsed as Partial<EncryptedEnvelope>;
  const iterations = env?.iterations ?? ITERATIONS;
  if (!env || env.app !== 'madarekban-encrypted' || !env.saltB64 || !env.ivB64 || !env.ciphertextB64
    || !Number.isSafeInteger(iterations) || iterations < 1 || iterations > 1_000_000) {
    throw new Error('INVALID_ENVELOPE');
  }
  const salt = fromB64(env.saltB64);
  const iv = fromB64(env.ivB64);
  const cipher = fromB64(env.ciphertextB64);
  const key = await deriveAesKey(passphrase, salt, iterations);
  try {
    const plainBuf = await globalThis.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv as BufferSource },
      key,
      cipher as BufferSource,
    );
    return new TextDecoder().decode(plainBuf);
  } catch {
    throw new Error('WRONG_PASSPHRASE');
  }
}
