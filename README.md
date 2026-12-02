# MadarekBan (مدارک‌بان)

[Open the document archive](https://mrzroot.github.io/madarekban/?lang=en)

**Offline-first Iranian Personal Document, Vehicle, Insurance, Warranty & Expiration Vault.**  
[نسخه فارسی README.fa.md](./README.fa.md)

## Features
- **Interactive expiry dial** with Jalali conversions, real urgency rules and adjustable reminder windows.
- **Categories & Urgency Radar**: Vehicle inspections, insurance policies, IDs, warranties, contracts, and subscriptions sorted into Expired / Critical (≤7d) / Due Soon / Valid tiers.
- **Native Persian (RTL) & English (LTR)** with Jalali (Shamsi) calendar dates and Vazirmatn font.
- **RFC 5545 `.ics` Calendar Export** with per-document `VALARM` reminder triggers.
- **Client-Side AES-GCM-256 + PBKDF2-SHA256 Encrypted Backups** alongside plain JSON backup/restore and `IndexedDB` local persistence.

## Local Setup & Verification
```bash
npm install
npm run typecheck
npm test
npm run build
npm run dev
```

## Security & Limitations
- Data inside `IndexedDB` is unencrypted browser origin storage while open; use **Encrypted Vault Backup (AES-GCM-256)** with a strong passphrase when exporting files or backing up on shared devices.
- Browser apps cannot send push notifications while completely closed; use the built-in `.ics` export to sync reminders into your OS calendar.

## License
MIT © Mohammadreza Zare (`mrzroot`)
