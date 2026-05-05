# I18N + Smart Controls Upgrade

هذه النسخة تضيف نظام واجهة ثنائي اللغة بدون Backend، مناسب لـ Hostinger Business.

## الجديد

- زر تبديل اللغة: عربي / English.
- تغيير اتجاه الصفحة تلقائيًا: RTL للعربية و LTR للإنجليزية.
- حفظ اللغة في localStorage.
- ملف ترجمة قابل للتحديث: `assets/data/translations.json`.
- أدوات تعلم ذكية جديدة:
  - Beginner / Advanced mode.
  - Learning Path Selector.
  - Smart Reminder.
  - Quick Lab: Base64 decoder, JSON formatter, Explain Like Beginner.
- تحديث Service Worker لتخزين ملفات الترجمة والأدوات الجديدة Offline.

## ملاحظات مهمة

- أسماء الأدوات والموارد مثل Wireshark و Volatility و React تبقى كما هي للحفاظ على معناها الفني.
- المحتوى التعليمي القديم لم يتم حذفه.
- النظام لا يستخدم Backend أو قواعد بيانات؛ كل الإعدادات تحفظ محليًا في المتصفح.

## بعد الرفع

1. ارفع محتويات `dfir_academic_refactor` إلى `public_html`.
2. افتح الموقع واضغط `Ctrl + F5`.
3. لو ظهرت نسخة قديمة، امسح Service Worker أو افتح نافذة Private.
