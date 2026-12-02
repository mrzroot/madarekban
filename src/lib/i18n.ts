import type { DocCategory, Lang, UrgencyLevel } from '../types';

export const CATEGORY_LABELS: Record<DocCategory, { fa: string; en: string }> = {
  vehicle: { fa: 'خودرو و معاینه فنی', en: 'Vehicle & Inspection' },
  insurance: { fa: 'بیمه‌نامه‌ها', en: 'Insurance Policies' },
  identity: { fa: 'مدارک هویتی', en: 'Identification' },
  warranty: { fa: 'گارانتی کالا', en: 'Warranties' },
  contract: { fa: 'قراردادها', en: 'Contracts' },
  subscription: { fa: 'اشتراک و دامنه', en: 'Subscriptions & Domains' },
};

export const URGENCY_LABELS: Record<UrgencyLevel, { fa: string; en: string }> = {
  expired: { fa: 'منقضی‌شده', en: 'Expired' },
  critical: { fa: 'اضطراری (تا ۷ روز)', en: 'Critical (≤7d)' },
  warning: { fa: 'نزدیک سررسید', en: 'Due Soon' },
  safe: { fa: 'معتبر', en: 'Valid' },
};

export const dict = {
  fa: {
    brand: 'مدارک‌بان',
    openApp: 'ورود به گاوصندوق',
    backIntro: 'صفحه معرفی',
    navDashboard: 'وضعیت سررسیدها',
    navDocuments: 'اسناد و مدارک',
    navReminders: 'تقویم و خروجی .ics',
    navBackup: 'امنیت و بکاپ رمزنگاری‌شده',
    demoBanner: 'داده نمایشی فعال است — تمام تاریخ‌ها نسبی تولید شده‌اند و قابل پاک‌سازی هستند.',
    addDoc: 'ثبت سند یا سررسید جدید',
    loadDemo: 'بارگذاری مدارک نمونه',
    exportIcs: 'دانلود فایل تقویم (.ics)',
    search: 'جستجو در عنوان، شماره یا صادرکننده...',
    all: 'همه',
    save: 'ذخیره سند',
    cancel: 'انصراف',
    edit: 'ویرایش',
    del: 'حذف',
  },
  en: {
    brand: 'MadarekBan',
    openApp: 'Open Vault',
    backIntro: 'Product Intro',
    navDashboard: 'Expiration Radar',
    navDocuments: 'Documents Vault',
    navReminders: 'Reminders & .ics',
    navBackup: 'AES-GCM Security & Backup',
    demoBanner: 'Demonstration records active — edit or clear anytime in Security & Backup.',
    addDoc: 'Add Document / Policy',
    loadDemo: 'Load Demo Documents',
    exportIcs: 'Download Calendar (.ics)',
    search: 'Search title, doc number, or issuer...',
    all: 'All',
    save: 'Save Document',
    cancel: 'Cancel',
    edit: 'Edit',
    del: 'Delete',
  },
} as const;

export function tr(lang: Lang, key: keyof typeof dict.fa): string {
  return dict[lang][key];
}
