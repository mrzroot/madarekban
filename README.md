<p align="center"><a href="https://mrzroot.github.io/madarekban/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/mrz-banner-dark.svg"><img src=".github/assets/mrz-banner-light.svg" alt="MadarekBan — Offline-first Personal Document &amp; Expiry Vault" width="100%"></picture></a></p>

<p align="center">
  <a href="LICENSE"><img alt="License MIT" src="https://img.shields.io/github/license/mrzroot/madarekban?style=flat-square"></a>
  <img alt="TypeScript &amp; React" src="https://img.shields.io/badge/TypeScript-React%20%2B%20IndexedDB-086d54?style=flat-square">
  <img alt="AES-GCM Encrypted Backup" src="https://img.shields.io/badge/crypto-AES--GCM--256%20%2B%20.ics-9d4808?style=flat-square">
  <a href="https://github.com/mrzroot/madarekban/commits"><img alt="Last commit" src="https://img.shields.io/github/last-commit/mrzroot/madarekban?style=flat-square"></a>
</p>

<p align="center"><a href="https://mrzroot.github.io/madarekban/?lang=en">Website &amp; Vault</a> · <a href="https://mrzroot.github.io/madarekban/?lang=fa">سایت فارسی</a> · <a href="README.fa.md">فارسی</a> · <a href="LICENSE">License</a></p>

# MadarekBan (مدارک‌بان)

**Offline-first Iranian Personal Document, Vehicle, Insurance, Warranty & Expiration Vault.**

## Features
- **Interactive expiry dial** with Jalali conversions, real urgency rules and adjustable reminder windows.
- **Categories & Urgency Radar**: Vehicle inspections, insurance policies, IDs, warranties, contracts, and subscriptions sorted into Expired / Critical (≤7d) / Due Soon / Valid tiers.
- **Native Persian (RTL) & English (LTR)** with Jalali (Shamsi) calendar dates and Vazirmatn font.
- **RFC 5545 `.ics` Calendar Export** for the selected reminder window. Titles are opt-in; document numbers, issuers and notes are excluded.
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
- Browser apps cannot send push notifications while completely closed; use the built-in `.ics` export to import reminders into a compatible calendar. Your calendar may ignore imported alarms.

## License
MIT © Mohammadreza Zare (`mrzroot`)
