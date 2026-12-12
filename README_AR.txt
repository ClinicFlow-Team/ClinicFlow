ClinicFlow — Booking Hide / Archive Fix
=======================================

الغرض
-----
إضافة خيار لإخفاء الحجز من لوحة الإدارة أو لوحة الطبيب بعد إتمامه (Completed) أو إلغائه (Cancelled)، مع الاحتفاظ بسجل الحجز في MongoDB دون حذفه نهائيًا.

سلوك الإخفاء
-------------
1) عندما يخفي الأدمن حجزًا، يختفي من لوحة الإدارة فقط، ويظل ظاهرًا للطبيب.
2) عندما يخفي الطبيب حجزًا، يختفي من لوحة الطبيب الخاصة به فقط، ويظل ظاهرًا للإدارة.
3) لا يظهر زر الإخفاء إلا عندما تكون حالة الحجز Completed أو Cancelled.
4) يمنع الـBackend إخفاء الحجز إذا كانت حالته Pending أو Confirmed.
5) الطبيب لا يستطيع إخفاء حجز لطبيب آخر.
6) لا يتم حذف سجل الحجز أو بيانات المريض من MongoDB.
7) الحجوزات القديمة التي لا تحتوي حقول الإخفاء تظل ظاهرة تلقائيًا. لا توجد حاجة إلى Migration أو Seed.

الملفات التي يتم استبدالها فقط
-----------------------------
frontend/src/context/ClinicContext.jsx
frontend/src/pages/ManageAppointments.jsx
frontend/src/pages/DoctorDashboard.jsx
backend/controllers/portalController.js
backend/models/Booking.js
backend/routes/publicRoutes.js

طريقة التركيب على Windows
------------------------
1) أوقف Frontend وBackend من نافذتي Terminal باستخدام Ctrl+C.
2) خذ نسخة احتياطية من مجلد المشروع أو من الملفات الستة المذكورة أعلاه.
3) فك ضغط ClinicFlow-booking-hide-fix.zip.
4) انسخ مجلدي frontend وbackend الموجودين داخل الحزمة إلى جذر مشروع ClinicFlow-Integrated.
5) وافق على دمج المجلدات واستبدال الملفات الستة المحددة فقط.
6) لا تستبدل ملفات .env أو package.json أو node_modules أو أي ملفات أخرى.
7) لا تشغّل npm run seed، ولا تحذف أي Collection من MongoDB.

التشغيل
-------
Backend في Terminal أول:
  cd "$env:USERPROFILE\\Desktop\\ClinicFlow-Integrated\\backend"
  npm run dev

Frontend في Terminal ثانٍ:
  cd "$env:USERPROFILE\\Desktop\\ClinicFlow-Integrated\\frontend"
  npm run dev

اختبار الميزة
-------------
1) افتح سجل الحجوزات في لوحة الإدارة.
2) اختر حجزًا حالته Completed أو Cancelled. سيظهر زر "إخفاء" بجانب الإجراءات.
3) اضغط إخفاء ثم وافق على رسالة التأكيد. يجب أن يختفي من لوحة الإدارة بعد الاحتفاظ به في قاعدة البيانات.
4) افتح لوحة الطبيب صاحب الحجز. سيظل الحجز ظاهرًا حتى يخفيه الطبيب من لوحته.
5) جرّب حجزًا حالته Pending أو Confirmed. يجب ألا يظهر زر الإخفاء، كما أن الـBackend يرفض إخفاءه حتى لو استُدعيت نقطة الـAPI يدويًا.

ملاحظات التحقق
---------------
- تم فحص Syntax ملفات Backend.
- اختبارات Backend الحالية: 5/5 ناجحة.
- تم اختبار Controller للإخفاء باستخدام نماذج وهمية: صلاحيات الأدمن والطبيب، منع إخفاء الحالات غير النهائية، ورفض جلسة المريض.
- ملفات JSX الثلاثة اجتازت فحص Babel Parser.
- لم يكتمل Vite Build في بيئة الفحص بسبب عدم توفر optional package الخاصة بـRollup لنظام Linux؛ لا يُعد ذلك خطأً مثبتًا في ملفات المشروع على Windows.
