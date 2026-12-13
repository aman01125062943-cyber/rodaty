# عالم حمزة — تطبيق الأطفال

تطبيق ويب تعليمي مجاني للأطفال (٣–٦ سنين) بالعربي: حروف وأرقام وإنجليزي وألعاب وقصص وسور قصار، من غير إعلانات ومن غير تسجيل. الواجهة كلها عربي واتجاه RTL، والأرقام عربية-هندية (٠١٢٣).

**English summary:** A free Arabic web app for preschool kids (ages 3–6): letters, numbers, English, games, stories and short Qur'an surahs. No ads, no sign-up. Static site (HTML/CSS/JS, no build step) deployed on GitHub Pages.

## إيه اللي جوه
- `index.html` — الشل الوحيد، كل الشاشات بتتبني بالجافاسكريبت.
- `app.js` + `app2.js` — الحالة، الراوتر (hash router)، الشاشات الأساسية.
- `curriculum.js` — بيانات المنهج (مستويات: تمهيدي / KG1 / KG2، مواد، كتب، دروس).
- `data.js`, `pre.js`, `english.js`, `quran.js`, `letterwords.js`, `adab.js` — محتوى ودروس.
- `style.css` + `theme.css` + `anim.css` + `game.css` — التصميم.
- `runner.js` + `game2d2.html` — محرّك اللعبة 2D، و`games.js`/`games2.js` ألعاب تانية.
- `videos.js` + `videos.json` — شاشة فيديوهات القناة (بتتحدث بـ`scripts/update-videos.py`).
- `analytics.js` — عدّاد زيارات مجهول (شوف تحت).
- `sw.js` — service worker للعمل أوفلاين.
- `legal.js` + `privacy.html` — الخصوصية والشروط.

## تشغيله محليًا
محتاج سيرفر بسيط (مش هيفتح بالدبل كليك من `file://`):
```bash
cd rodaty
python3 -m http.server 8080
# افتح http://localhost:8080
```

## النشر
- GitHub Pages من فرع `main` في الريبو `aminkhaled054-byte/rodaty`.
- الرابط: https://aminkhaled054-byte.github.io/rodaty/
- أي push على `main` بيتبني تلقائيًا في دقيقة–دقيقتين.

## إصدار جديد (version bump) — مهم
كل مرة تنشر فيها تغيير، لازم الأرقام دي تتغير مع بعض، وإلا المتصفح هيفضل يشغّل النسخة القديمة من الكاش:
1. `index.html`: `window.ASSET_V = 'NNN';` + **كل** `?v=NNN` في وسوم `<script>` و`<link>`.
2. `sw.js`: `const CACHE = 'rodaty-vNNN';`
3. ملفات مشتركة بتتحمل من صفحات تانية (زي `game2d2.html`) بتستخدم `?v=` خاص بيها.
اتأكد إن العدد واحد في كل حتة: `grep -c "?v=NNN" index.html`.

## البيانات
- كل حاجة عن الطفل (الاسم، النجوم، الدروس اللي خلصها، الإعدادات) بتتخزن **في المتصفح بس** في `localStorage` تحت المفتاح `rodaty_v2` (وفي إصدارات قديمة `rodaty_v1`).
- مفيش سيرفر ومفيش قاعدة بيانات. لو المستخدم مسح بيانات الموقع، التقدم بيروح معاها.
- العدّاد (`analytics.js`): بيبعت طلبات GET لـ`abacus.jasoncameron.dev` بمفتاح `alamhamza/<screen>`، وكمان عدّادات أجهزة مجهولة (`newdevice`, `activeday`, `activehour`, `returning`) برقم عشوائي في `localStorage` تحت `hamza.dev.v1`. مفيش كوكيز ولا بصمة جهاز ولا أي بيانات شخصية. لو التخزين مقفول، العدّاد مايشتغلش والتطبيق بيكمّل عادي.

## الباك إند
مفيش حاليًا. الخطة: Supabase واحد يخدم التطبيقين (حساب للأب + بروفايلات أطفال + مزامنة تقدم + ترتيب). السكيما المقترحة في `docs/backend-schema.sql`.

## لو نقلته لاستضافة تانية
الموقع ستاتيك بالكامل: انسخ الملفات على أي هوست (Netlify، Cloudflare Pages، سيرفر بـnginx). غير مسارات `?v=` مش مطلوبة، بس سيب `sw.js` في الجذر و`index.html` هو نقطة الدخول. الروابط الداخلية كلها hash (`#/...`) فمحتاجش rewrites.
