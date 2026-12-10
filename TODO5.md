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
- [x] Task 2 — Backend administrative event authorization
  - *Log:* EventService.js در _createUnlocked_ برای SYS_ADMIN محدودیت _validateWorkflowEvent_ و AllowOnDraft را در هر دو اعتبارسنجی اولیه و revalidation داخل قفل کنار می‌گذارد؛ کنترل TenantID، دسترسی پروژه، نوع رویداد فعال، اجراکننده، واحد، فرم، idempotency و ذخیره‌سازی حفظ شده‌اند. پروژه‌های دارای Status برابر DELETED/VOID یا IsDeleted=true رد می‌شوند. در ProjectService.js:list و projection view=event-picker پروژه‌های حذف/باطل از فهرست انتخاب حذف می‌شوند.
- [x] Task 3 — Frontend project/event selection
  - *Log:* js/modules/events.js در refreshEventTypeOptions و handler تغییر نوع رویداد، برای SYS_ADMIN محدودیت workflow و AllowOnDraft را در رابط کاربری اعمال نمی‌کند. انتخاب پروژه و فرم پویا و APIهای فعلی بدون مسیر موازی حفظ شده‌اند.
- [ ] Task 4 — Integration, regression & delivery (IN PROGRESS): اجرای/بررسی CI، بازبینی تغییرات دو مخزن، آماده‌سازی PRها و تأیید هم‌خوانی نسخه‌ها؛ هیچ deployment عملیاتی تا تأیید جداگانه انجام نمی‌شود.
