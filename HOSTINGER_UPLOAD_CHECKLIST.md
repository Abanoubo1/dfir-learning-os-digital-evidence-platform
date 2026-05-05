# Hostinger Business Upload Checklist

## ارفع هذه المحتويات داخل public_html
- index.html
- 404.html
- .htaccess
- manifest.webmanifest
- service-worker.js
- assets/

## بعد الرفع
1. فعل SSL من Hostinger وتأكد أن الموقع يعمل بـ HTTPS.
2. افتح الموقع مرة واحدة ثم اضغط Admin > Cache Offline Files.
3. جرّب الموقع من الموبايل.
4. جرّب Backup Now قبل أي Reset أو Import.
5. لو تريد حماية أقوى من كلمة المرور الداخلية، استخدم Password Protect Directory من Hostinger على public_html.

## اختبار سريع
- افتح Admin Center ثم Hostinger Readiness Check.
- يجب أن ترى OK في JSON Data وCore Scripts وLocalStorage.
- لو ظهر خطأ Offline cache، حدث الصفحة مرتين بعد الرفع.


## Smart Usage files added
- assets/css/smart-usage.css
- assets/js/smart-usage.js
- assets/data/report_templates.json

After upload, open the Smart Tools tab and test: Generate My Plan, Start/Stop timer, Export Portfolio, and Apply Template.
