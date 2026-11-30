## 🎯 Current Objective
حذف کامل قابلیت مدیریت تأمین از PMS عملیاتی (کد، UI، API، وابستگی‌ها و تست‌های اختصاصی) بدون حذف داده‌های تاریخی شیت‌ها.

## 🗺️ Technical Spec & Architecture Map (DO NOT DELETE)
- Frontend: صفحه و ماژول Procurement و Material Planning، CSS، مسیر Router، منو، اتصال EventType، cache/API diagnostics و اتصال منوی پروژه پاک‌سازی شده‌اند.
- Backend: Router، EventService timeline/integration hooks، DatabaseSetup schemas و permissions، report integration و سرویس/Repositoryهای اختصاصی حذف شده‌اند.
- QA: تست‌ها، workflowها و سناریوهای performance audit مرتبط با Procurement حذف/بازتنظیم شده‌اند.
- داده‌های تاریخی Google Sheets عمداً حذف نمی‌شوند؛ این فاز صرفاً حذف قابلیت از کد و runtime است.
- تغییرات روی شاخه remove-procurement-operational هر دو مخزن عملیاتی انجام شده؛ PR باز است. merge/deployment/live verification انجام نشده.

## 📋 Macro-Task Queue & Implementation Log
- [x] Task 1 — Discovery & Planning: بررسی ساختار و شناسایی مسیرهای اصلی، شاخه کاری و محدوده حذف.
- [x] Task 2 — حذف ماژول‌های مستقل: حذف صفحات، ماژول‌ها، service/repositoryها، تست‌ها و workflowهای اختصاصی.
- [x] Task 3 — حذف وابستگی‌ها: پاک‌سازی مسیرها، منو، API/cache، EventType و Event lifecycle، گزارش‌ها، Schemaها، permissions و QA references.
- [ ] Task 4 — Validation & Handoff (IN PROGRESS): CI/status checks از اتصال GitHub قابل مشاهده نیستند؛ بررسی کامل syntax/runtime و آزمون واقعی PMS هنوز تأیید نشده است.

- *Log:* Frontend: pages/procurement.html، js/modules/procurement.js، js/modules/material-planning.js، css/procurement.css، route/menu/API/cache، EventType settings و project-menu references، E2E script/workflow و tests حذف شدند؛ general UI audit scope و cross-repo QA procurement assertions پاک‌سازی شدند. Backend: ProcurementService/Repository، MaterialPlanningService، ProcurementEventIntegrationService، Router endpoints، EventService timeline/event integration/void hooks، ReportService integration، DatabaseSetup schemas/backfill/permissions، diagnostics workflow و test fixtures پاک‌سازی شدند. داده‌های Sheets حفظ شده‌اند. PRها باز هستند و CI قابل مشاهده/اجرا در ابزار فعلی گزارش نشده است.
