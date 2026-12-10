# TODO5 — بهینه‌سازی خواندن داده برای رهگیری پروژه

## هدف کلان
پشتیبانی سریع از دو نیاز اصلی PMS: نمایش مرحله فعلی هر پروژه و نمایش تاریخچه «چه کسی، چه زمانی، چه کاری انجام داده است». این فاز باید بر معماری موجود Google Apps Script و Google Sheets تکیه کند و از بازنویسی، تغییر schema یا ایجاد مسیر موازی خودداری کند.

## شواهد خط مبنا
- گزارش Frontend در 2026-11-30، زمان مشاهده‌شده `GET /api/projects` را در 6 نمونه با میانگین حدود 4711ms ثبت کرده است.
- مسیر `ProjectService.list` در نسخه فعلی، بعد از فیلتر tenant و resolve مرحله/وضعیت، برای projection کارت به `InformationTypeRepository.findByTenant`، خواندن ستون‌ها و `ProjectInformationRepository.getAll` متکی است.
- این داده‌های پویای کارت برای پاسخ اصلی داشبورد رهگیری ضروری نیستند.
- زمان‌های مرورگر شامل redirect و رفت‌وبرگشت Web App هستند و به‌تنهایی زمان خالص اجرای repository را نشان نمی‌دهند.

## نقشه فنی
- `Router.js`: مسیر موجود `GET /projects`، بدون افزودن endpoint موازی.
- `ProjectService.js`: متد `list(params)`، فیلتر دسترسی/tenant، نام مرحله و وضعیت، projection سبک اختیاری.
- `GoogleSheetsRepository.js`: cacheهای request-scoped؛ هیچ cache بین درخواست‌ها بدون طراحی invalidation و بررسی تازگی داده اضافه نشود.
- تست‌ها: `tests/project-tracking-projection.test.js` و مجموعه تست‌های موجود.

## تسک‌های کلان
- [x] تسک ۱ — ممیزی مسیر فهرست پروژه و شواهد خواندن اطلاعات کارت.
- [ ] تسک ۲ — افزودن projection سبک و tenant-scoped برای رهگیری پروژه (IN PROGRESS).
- [ ] تسک ۳ — ممیزی و کاهش خواندن‌های تکراری در تاریخچه پروژه و enrichment رویدادها.
- [ ] تسک ۴ — ثبت diagnostics امن و اندازه‌گیری endpointهای واقعی بدون ثبت اطلاعات حساس.
- [ ] تسک ۵ — تست‌های رگرسیون، CI و بررسی اثر انتشار.

## قرارداد نمای رهگیری
- ورودی: همان `GET /projects` با query اختیاری `view=tracking`.
- خروجی: فقط شناسه/کد/عنوان پروژه، مرحله فعلی و نام آن، وضعیت و نام آن، مقدارهای خلاصه موجود، تاریخ ایجاد/به‌روزرسانی و فیلدهای واحد/دپارتمان در صورت وجود.
- حفظ فیلتر tenant، دسترسی پروژه و رفتار پیش‌نویس.
- این نما نباید `CardInformation` بسازد یا `InformationTypeRepository` و `ProjectInformationRepository` را برای اطلاعات کارت بخواند.
- درخواست بدون `view=tracking` باید دقیقاً رفتار قبلی فهرست کامل را حفظ کند.

## قواعد ایمنی
- هیچ Sheet، header، schema، migration یا داده عملیاتی تغییر نمی‌کند.
- تست‌ها فقط با repositoryهای mock اجرا می‌شوند؛ دسترسی زنده به Google Sheets تولیدی انجام نمی‌شود.
- ادغام PR بک‌اند می‌تواند Deploy Apps Script را فعال کند؛ ادغام و انتشار در این تسک انجام نمی‌شود.
- شاخه کاری: `perf/pms-tracking-core-20261210`.

## Implementation Log
- 2026-12-10: نمای `view=tracking` و تست قرارداد آن در حال پیاده‌سازی است.
