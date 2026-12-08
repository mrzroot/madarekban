<p align="center"><a href="https://mrzroot.github.io/madarekban/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/mrz-banner-dark.svg"><img src=".github/assets/mrz-banner-light.svg" alt="مدارک‌بان (MadarekBan) — گاوصندوق آفلاین اسناد و سررسیدها" width="100%"></picture></a></p>

<p align="center">
  <a href="LICENSE"><img alt="مجوز MIT" src="https://img.shields.io/github/license/mrzroot/madarekban?style=flat-square"></a>
  <img alt="TypeScript و React" src="https://img.shields.io/badge/TypeScript-React%20%2B%20IndexedDB-086d54?style=flat-square">
  <img alt="بکاپ رمزنگاری‌شده AES-GCM" src="https://img.shields.io/badge/crypto-AES--GCM--256%20%2B%20.ics-9d4808?style=flat-square">
  <a href="https://github.com/mrzroot/madarekban/commits"><img alt="آخرین کمیت" src="https://img.shields.io/github/last-commit/mrzroot/madarekban?style=flat-square"></a>
</p>

<p align="center"><a href="https://mrzroot.github.io/madarekban/?lang=fa">سایت و گاوصندوق اسناد</a> · <a href="README.md">English README</a> · <a href="LICENSE">مجوز MIT</a></p>

# مدارک‌بان (`MadarekBan`)

**گاوصندوق آفلاین مدیریت بیمه‌نامه‌ها، مدارک خودرو، گارانتی، گذرنامه و سررسید قراردادها.**

## امکانات کلیدی
- **صفحهٔ تعاملی سررسید:** دسته‌بندی خودکار مدارک منقضی‌شده، بحرانی (زیر ۷ روز)، نزدیک سررسید و معتبر.
- **تقویم شمسی (جلالی) و دوزبانه فارسی/انگلیسی** با فونت وزیرمتن.
- **خروجی استاندارد تقویم (`.ics`):** خروجی سررسیدهای بازهٔ انتخابی. عنوان مدارک اختیاری است و شماره، صادرکننده و یادداشت‌ها صادر نمی‌شوند.
- **بکاپ رمزنگاری‌شده با Web Crypto (`PBKDF2-SHA256 + AES-GCM-256`)** علاوه بر ذخیره محلی در `IndexedDB`.

## نصب و اجرای محلی
```bash
npm install
npm run typecheck
npm test
npm run build
npm run dev
```

## امنیت و محدودیت‌ها
- داده‌های داخل `IndexedDB` روی مرورگر خودتان ذخیره می‌شوند؛ برای انتقال فایل پشتیبان حتماً از خروجی رمزنگاری‌شده با گذرواژه قوی استفاده کنید.
- فایل `.ics` را می‌توان در تقویم سازگار وارد کرد؛ تقویم مقصد ممکن است هشدارهای فایل را نادیده بگیرد.

## مجوز
MIT © محمدرضا زارع (`mrzroot`)
