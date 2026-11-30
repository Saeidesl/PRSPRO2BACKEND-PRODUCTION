## 🎯 Current Objective
حذف کامل قابلیت مدیریت تأمین از PMS عملیاتی (کد، UI، API، وابستگی‌ها و تست‌های اختصاصی) بدون حذف داده‌های تاریخی شیت‌ها.

## 🗺️ Technical Spec & Architecture Map (DO NOT DELETE)
- Frontend: صفحه و ماژول Procurement، Material Planning، CSS، مسیر Router، منو، اتصال EventType، Cache/API diagnostic paths و اتصال منوی پروژه.
- Backend: Router، EventService timeline/integration hooks، DatabaseSetup schemas و permissions، report integration، service/repositoryهای اختصاصی.
- داده‌های تاریخی Google Sheets عمداً حذف نمی‌شوند؛ این تسک صرفاً حذف قابلیت از کد و runtime است.
- تغییرات روی شاخه remove-procurement-operational هر دو مخزن عملیاتی انجام می‌شود؛ deployment و merge انجام نشده است.

## 📋 Macro-Task Queue & Implementation Log
- [x] Task 1 — Discovery & Planning: بررسی ساختار و شناسایی مسیرهای اصلی، شاخه کاری و محدوده حذف.
- [x] Task 2 — حذف ماژول‌های مستقل: حذف صفحات، ماژول‌ها، service/repositoryها، تست‌ها و workflowهای اختصاصی.
- [ ] Task 3 — حذف وابستگی‌ها (IN PROGRESS): پاک‌سازی مسیرها، منو، API/cache، EventType و Event lifecycle، گزارش‌ها، Schemaها و permissions.
- [ ] Task 4 — Validation & Handoff: بررسی باقیمانده‌ها، CI، سازگاری و آماده‌سازی برای تست عملی کاربر.

- *Log:* Task 1/2 و بخشی از Task 3 در شاخه عملیاتی حذف-تأمین انجام شده؛ هنوز CI و اعتبارسنجی کامل/تست کاربر/ادغام/استقرار انجام نشده است.
