/* عالم حمزة — هدف تعليمي مكتوب لكل درس في التمهيدي (٣٨ درس).
   سطر واحد لكل درس: الطفل بعد الدرس يعرف إيه.
   الأهداف مكتوبة من عنوان الدرس ومحتواه الصوتي المسجّل (assets/sounds/pre-manifest.json)
   — مفيش كلمة أو حرف من عندنا مش موجود في الدرس. */
(function () {
  'use strict';
  var GOALS = {
    /* حروفي الأولى — ٨ حروف، والكلمة من كليب الدرس نفسه */
    'pre-let-0': 'يعرف شكل حرف الألف، يسمع صوته، ويلاقيه في أول كلمة «أَسَد».',
    'pre-let-1': 'يعرف شكل حرف الباء، يسمع صوته، ويلاقيه في أول كلمة «بَطَّة».',
    'pre-let-2': 'يعرف شكل حرف الميم، يسمع صوته، ويلاقيه في أول كلمة «مَوْز».',
    'pre-let-3': 'يعرف شكل حرف التاء، يسمع صوته، ويلاقيه في أول كلمة «تُفَّاح».',
    'pre-let-4': 'يعرف شكل حرف السين، يسمع صوته، ويلاقيه في أول كلمة «سَمَكَة».',
    'pre-let-5': 'يعرف شكل حرف النون، يسمع صوته، ويلاقيه في أول كلمة «نَجْم».',
    'pre-let-6': 'يعرف شكل حرف الدال، يسمع صوته، ويلاقيه في أول كلمة «دَجَاجَة».',
    'pre-let-7': 'يعرف شكل حرف الراء، يسمع صوته، ويلاقيه في أول كلمة «رُمَّان».',

    /* أرقامي الأولى — ١ لـ١٠ */
    'pre-num-1': 'يعدّ حاجة واحدة ويطابقها بالرقم ١.',
    'pre-num-2': 'يعدّ حاجتين ويطابقهما بالرقم ٢.',
    'pre-num-3': 'يعدّ ٣ حاجات ويطابقهم بالرقم ٣.',
    'pre-num-4': 'يعدّ ٤ حاجات ويطابقهم بالرقم ٤.',
    'pre-num-5': 'يعدّ ٥ حاجات ويطابقهم بالرقم ٥.',
    'pre-num-6': 'يعدّ ٦ حاجات ويطابقهم بالرقم ٦.',
    'pre-num-7': 'يعدّ ٧ حاجات ويطابقهم بالرقم ٧.',
    'pre-num-8': 'يعدّ ٨ حاجات ويطابقهم بالرقم ٨.',
    'pre-num-9': 'يعدّ ٩ حاجات ويطابقهم بالرقم ٩.',
    'pre-num-10': 'يعدّ ١٠ حاجات ويطابقهم بالرقم ١٠.',

    /* ألوان وأشكال */
    'pre-col-0': 'يسمّي اللون الأحمر ويلاقيه في حاجة حواليه.',
    'pre-col-1': 'يسمّي اللون الأزرق ويلاقيه في حاجة حواليه.',
    'pre-col-2': 'يسمّي اللون الأصفر ويلاقيه في حاجة حواليه.',
    'pre-col-3': 'يسمّي اللون الأخضر ويلاقيه في حاجة حواليه.',
    'pre-col-4': 'يسمّي اللون الأبيض ويلاقيه في حاجة حواليه.',
    'pre-col-5': 'يسمّي اللون الأسود ويلاقيه في حاجة حواليه.',
    'pre-shp-0': 'يعرف شكل الدايرة ويلاقيه في الحاجات حواليه.',
    'pre-shp-1': 'يعرف شكل المربع ويلاقيه في الحاجات حواليه.',
    'pre-shp-2': 'يعرف شكل المثلث ويلاقيه في الحاجات حواليه.',
    'pre-shp-3': 'يعرف شكل النجمة ويلاقيها في الحاجات حواليه.',

    /* مهارات يدي */
    'pre-skl-0': 'يمسك القلم بالطريقة الصح ويخطّط من غير ما يشدّ إيده.',
    'pre-skl-1': 'يرسم خط مستقيم من نقطة لنقطة من غير ما يخرج عن السكة.',
    'pre-skl-2': 'يرسم خط مايل من فوق لتحت بإيد ثابتة.',
    'pre-skl-3': 'يرسم دايرة مقفولة تلفّ حول حاجة.',
    'pre-skl-4': 'يمسك المقص صح ويقص على خط مستقيم.',
    'pre-skl-5': 'يلزق ويقرطاس من غير ما يخرج عن الحدود.',

    /* سور قصار */
    'pre-sur-0': 'يسمع سورة الفاتحة ويقول أول آية مع الكبير.',
    'pre-sur-1': 'يسمع سورة الإخلاص ويقول أول آية مع الكبير.',
    'pre-sur-2': 'يسمع سورة الفلق ويقول أول آية مع الكبير.',
    'pre-sur-3': 'يسمع سورة الناس ويقول أول آية مع الكبير.'
  };

  /* Skill ID لكل درس — مرجع ثابت للمراجعة والتقارير */
  var SKILLS = {
    'pre-let-0': 'pre.ar.letter.alef',
    'pre-let-1': 'pre.ar.letter.ba',
    'pre-let-2': 'pre.ar.letter.meem',
    'pre-let-3': 'pre.ar.letter.ta',
    'pre-let-4': 'pre.ar.letter.seen',
    'pre-let-5': 'pre.ar.letter.noon',
    'pre-let-6': 'pre.ar.letter.dal',
    'pre-let-7': 'pre.ar.letter.ra',
    'pre-num-1': 'pre.ma.num.1',
    'pre-num-2': 'pre.ma.num.2',
    'pre-num-3': 'pre.ma.num.3',
    'pre-num-4': 'pre.ma.num.4',
    'pre-num-5': 'pre.ma.num.5',
    'pre-num-6': 'pre.ma.num.6',
    'pre-num-7': 'pre.ma.num.7',
    'pre-num-8': 'pre.ma.num.8',
    'pre-num-9': 'pre.ma.num.9',
    'pre-num-10': 'pre.ma.num.10',
    'pre-col-0': 'pre.ma.color.red',
    'pre-col-1': 'pre.ma.color.blue',
    'pre-col-2': 'pre.ma.color.yellow',
    'pre-col-3': 'pre.ma.color.green',
    'pre-col-4': 'pre.ma.color.white',
    'pre-col-5': 'pre.ma.color.black',
    'pre-shp-0': 'pre.ma.shape.circle',
    'pre-shp-1': 'pre.ma.shape.square',
    'pre-shp-2': 'pre.ma.shape.triangle',
    'pre-shp-3': 'pre.ma.shape.star',
    'pre-skl-0': 'pre.sk.pencil.grip',
    'pre-skl-1': 'pre.sk.line.straight',
    'pre-skl-2': 'pre.sk.line.slant',
    'pre-skl-3': 'pre.sk.line.circle',
    'pre-skl-4': 'pre.sk.scissors',
    'pre-skl-5': 'pre.sk.glue.coloring',
    'pre-sur-0': 'pre.qr.surah.fatiha',
    'pre-sur-1': 'pre.qr.surah.ikhlas',
    'pre-sur-2': 'pre.qr.surah.falaq',
    'pre-sur-3': 'pre.qr.surah.nas'
  };

  function attach() {
    if (typeof CURRICULUM === 'undefined') return;
    var n = 0;
    CURRICULUM.forEach(function (lv) {
      if (!lv || lv.id !== 'pre') return;
      (lv.subjects || []).forEach(function (su) {
        (su.books || []).forEach(function (bk) {
          (bk.lessons || []).forEach(function (ls) {
            if (!ls || !ls.id || !GOALS[ls.id]) return;
            if (!ls.goal) { ls.goal = GOALS[ls.id]; n++; }
            if (!ls.skill_id && SKILLS[ls.id]) ls.skill_id = SKILLS[ls.id];
          });
        });
      });
    });
    try { window.__preGoalsAttached = n; } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attach);
  else attach();
  window.PRE_GOALS = GOALS;
  window.PRE_SKILLS = SKILLS;
})();
