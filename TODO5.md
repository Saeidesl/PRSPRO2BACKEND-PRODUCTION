## 🎯 Current Objective
افزودن دسترسی SYS_ADMIN برای ثبت رویداد روی تمام پروژه‌های غیرحذف‌شده و غیرباطل، مستقل از مرحله گردش‌کار و وضعیت پیش‌نویس/فعال/تکمیل‌شده؛ بدون تغییر محدودیت کاربران عادی.

## 🗺️ Technical Spec & Architecture Map (DO NOT DELETE)
- Backend: Google Apps Script V8؛ Router.js مسیر POST /events را با EVENT_CREATE محافظت و به EventService.create(body, params) متصل می‌کند.
- ثبت اصلی: EventService.js → create → _createUnlocked_. اعتبارسنجی نوع رویداد، tenant، پروژه، اجراکننده، واحد، فرم پویا، idempotency و ثبت در EventRepository حفظ می‌شود.
- قواعد مرحله: EventService._validateWorkflowEvent_ و GET /projects/:id/workflow-progress؛ فقط SYS_ADMIN از محدودیت مرحله/ترتیب/تکرار و AllowOnDraft معاف می‌شود.
- دسترسی پروژه: ProjectService._isProjectAvailableToUser_؛ کنترل tenant و availability پابرجاست. وضعیت DELETED/VOID در Backend رد می‌شود.
- انتخاب پروژه: ProjectService.list با view=event-picker؛ projection سبک شامل ID، کد/عنوان، RecordState، WorkflowID، CurrentStepID و وضعیت مرحله. پروژه‌های حذف/باطل از picker حذف می‌شوند.
- Frontend: pages/events.html و js/modules/events.js؛ مسیر ثبت موجود، انتخاب پروژه، refreshEventTypeOptions، workflowRestriction و submit فعلی حفظ می‌شوند.
- هیچ Sheet/schema/API جدیدی لازم نیست؛ POST /events و GET /projects?view=event-picker موجود مصرف می‌شوند.
- آزمون Backend: tests/workflow-event-enforcement.test.js؛ آزمون Frontend: tests/draft-event-type-visibility.test.js.

## 📋 Macro-Task Queue & Implementation Log
- [x] Task 1 — Discovery & Planning: مخازن عملیاتی و شاخه main، TODO5.md و ARCHITECTURE.md بررسی شد؛ مسیرهای ثبت رویداد، کنترل workflow، picker پروژه و تست‌های موجود شناسایی شدند.
- [ ] Task 2 — Backend administrative event authorization (IN PROGRESS): معافیت محدود SYS_ADMIN از قواعد مرحله و AllowOnDraft؛ حفظ tenant/project access، اعتبارسنجی و idempotency؛ جلوگیری از ثبت روی پروژه DELETED/VOID.
- [ ] Task 3 — Frontend project/event selection: نمایش همه پروژه‌های مجاز SYS_ADMIN شامل پیش‌نویس، فعال و تکمیل‌شده؛ فعال نگه‌داشتن انواع رویداد مستقل از workflow برای مدیر.
- [ ] Task 4 — Integration, regression & delivery: تست‌های خودکار، بررسی سازگاری و CI؛ آماده‌سازی PRها و گزارش وضعیت انتشار بدون ادعای deploy تأییدنشده.
