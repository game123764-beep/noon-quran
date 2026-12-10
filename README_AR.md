# ن — رفيقك مع القرآن

## الرفع على GitHub Pages
1. فك الضغط.
2. في المستودع: Add file ثم Upload files، واسحب كل الملفات (بلا مجلدات) ثم Commit.
3. Settings ثم Pages: Deploy from a branch ثم main و /(root).
4. بعد دقيقة افتح الموقع، وحدّثه بـ Ctrl+F5. على الهاتف أغلق التطبيق وافتحه مرتين.

## الملفات
- index.html و style.css و app.min.js (كل كود التطبيق) و lib.js (بيانات صغيرة ومكتبات) و sw.js و manifest.webmanifest
- quran.js: نص المصحف، hadith_*.json و hs_*.json: البخاري ومسلم وفهرس البحث، q.woff2 و u*.woff2: الخطوط، icon-*.png: الشعار

## المصادر
- النص القرآني: quran-json (رسم عثماني)، وقورنت حروف الآيات الـ6236 مع fawazahmed0/quran-api فتطابقت. الحركات لم تُقارن.
- الأحاديث: fawazahmed0/hadith-api مع أسماء الكتب من AhmedBaset/hadith-json.
- المواقيت والقبلة: مكتبة adhan، والانحراف المغناطيسي: نموذج WMM-2025 (geomagnetism).
- التفسير: الميسر (alquran.cloud) والسعدي وابن كثير والبغوي والطبري (spa5k/tafsir_api).
- التلاوة: everyayah.com، والأذان: cdn.aladhan.com. راجع شروط استخدام هذه المصادر قبل النشر.

البيانات الشخصية محفوظة في متصفحك فقط.
