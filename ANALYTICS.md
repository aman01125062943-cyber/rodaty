# عدّاد الزيارات (Analytics)

عدّاد زيارات عام، من غير تسجيل حساب في أي خدمة ومن غير كوكيز ومن غير أي بيانات شخصية.
بيستخدم عدّاد Abacus العام: https://abacus.jasoncameron.dev

## الملفات
- `analytics.js` — ملف صغير بيتحمّل من `index.html` بالسطر:
  `<script src="analytics.js?v=1" defer></script>`
- بيتبعت طلب واحد بس لكل شاشة بتتفتح: `GET https://abacus.jasoncameron.dev/hit/<ns>/<key>`
  بـ`fetch` مع `keepalive` و`credentials: omit` و`referrerPolicy: no-referrer`.
- التطبيق ده صفحة واحدة براوتر hash، فالعدّاد بيبعت أول شاشة تتفتح، وبعد كده مرة واحدة لكل تغيير شاشة (نفس الشاشة مرتين ورا بعض مبتتحسبش مرتين).
- مفيش كوكيز، مفيش localStorage، مفيش IP أو user id بيتخزن عندنا، والرقم مش بيتعرض في الواجهة.
- أي خطأ (الخدمة وقعت أو الشبكة قطعت) بيتلقط في صمت ومش بيوقف التطبيق ولا بيأخر التحميل.

## الـnamespace
`alamhamza`

## المفاتيح (keys)
| key | الشاشة |
| --- | --- |
| `home` | `#/home` — الرئيسية (وأي فتح من غير hash) |
| `games` | `#/games` و`#/game/...` — الألعاب |
| `videos` | `#/videos` — الفيديوهات |
| `cert` | `#/cert` — الشهادة |
| `parents` | `#/parents` و`#/privacy` و`#/terms` — لوحة الأبوين |
| `lesson` | الدروس: `#/lesson/...` و`#/unit/...` و`#/level/...` و`#/subject/...` و`#/book/...` و`#/sura/...` و`#/dars/...` و`#/ar` و`#/num` و`#/en` و`#/letter/...` و`#/number/...` و`#/trace/...` |

## قراءة العدّاد
```
GET https://abacus.jasoncameron.dev/get/alamhamza/home
GET https://abacus.jasoncameron.dev/get/alamhamza/games
GET https://abacus.jasoncameron.dev/get/alamhamza/videos
GET https://abacus.jasoncameron.dev/get/alamhamza/cert
GET https://abacus.jasoncameron.dev/get/alamhamza/parents
GET https://abacus.jasoncameron.dev/get/alamhamza/lesson
```
كل واحد بيرجع JSON بالشكل: `{"value": <عدد الزيارات>}`
