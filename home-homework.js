/* «الرئيسية» عند الطفل: لو فيه واجب محفوظ لليهود النهاردة، يبان كارت فوق.
   الواجب بييجي من لينك الحضانة وبيتخزن أوفلاين، فالكارت بيظهر حتى من غير نت. */
(function () {
  if (!window.App || !App.Screens || !App.Screens.home) return;
  function note(text, isBad) {
    var el2 = App.el;
    var d = el2('div', isBad ? 'hw-bad' : 'hw-none', text);
    d.style.cssText = 'font-family:inherit;font-size:13px;font-weight:800;text-align:right;border-radius:14px;padding:9px 12px;margin:0 0 10px' +
      (isBad ? ';color:#B3261E;background:#FEF3F2;border:1.5px solid #E8B4AE' : ';color:#8A7F6B;background:#FFFDF8;border:1.5px dashed #E4D8C3');
    var b = el2('button', 'hw-retry', 'جرّب تاني');
    b.type = 'button';
    b.style.cssText = 'display:block;width:100%;margin-top:7px;font-family:inherit;font-size:13px;font-weight:800;background:#FFFDF8;color:#0F766E;border:1.5px solid #14B8A6;border-radius:12px;padding:7px 10px';
    b.onclick = function () {
      try { (KidHW.retry ? KidHW.retry() : KidHW.refresh()).then(function () { App.render(); }).catch(function () { App.render(); }); } catch (e) {}
    };
    if (!isBad) d.appendChild(b);
    return d;
  }

  var orig = App.Screens.home;
  App.Screens.home = function () {
    var s = orig.apply(App.Screens, arguments);
    try {
      /* واجب النهاردة اللي الحضانة كتبته (من كود الطفل): بيتخزن أوفلاين وبيبان كارت */
      if (window.KidHW && KidHW.cfg && KidHW.cfg() && KidHW.hw) {
        var shw = KidHW.hw();
        if (shw && (shw.items || []).length) {
          var SUBJ = { ar: 'عربي', ma: 'حساب', en: 'إنجليزي', re: 'دين' };
          var box = App.el('div', 'hw-today');
          box.style.cssText = 'background:#FFFDF8;border:1.5px solid #14B8A6;border-radius:16px;padding:10px 12px;margin:0 0 10px;text-align:right';
          var hd = App.el('div', 'hw-today-h', 'واجب النهاردة');
          hd.style.cssText = 'font-family:inherit;font-size:14px;font-weight:900;color:#0F766E;margin-bottom:6px';
          box.appendChild(hd);
          shw.items.forEach(function (it) {
            var row = App.el('div', 'hw-today-row');
            row.style.cssText = 'font-family:inherit;font-size:13px;font-weight:700;color:#4A3F2F;margin:2px 0;line-height:1.5';
            row.textContent = (SUBJ[it.subject] || it.subject) + ': ' + it.body;
            box.appendChild(row);
          });
          /* R18: الكارت لازم يبقى فيه صف الدرس و«افتح» و«خلّصت» — مش نص بس */
          try {
            var asg = (window.KidHW && KidHW.cached) ? KidHW.cached().filter(function (a) { return !a.done; }) : [];
            if (asg.length) {
              var a0 = asg[0];
              var rowA = App.el('div', 'hw-today-act');
              rowA.style.cssText = 'display:flex;align-items:center;gap:8px;margin-top:8px';
              var ttl = App.el('div', 'hw-today-lesson', a0.title || 'درس النهاردة');
              ttl.style.cssText = 'flex:1;font-family:inherit;font-size:13px;font-weight:800;color:#3B3226;text-align:right';
              rowA.appendChild(ttl);
              var openB = App.el('button', 'hw-open', 'افتح');
              openB.type = 'button';
              openB.style.cssText = 'font-family:inherit;font-size:13px;font-weight:800;background:#14B8A6;color:#fff;border:0;border-radius:12px;padding:7px 14px';
              openB.onclick = function () {
                if (a0.book != null) App.go('#/dars/' + a0.book + '/' + a0.idx);
                else App.go('#/home');
              };
              rowA.appendChild(openB);
              var doneB = App.el('button', 'hw-done', 'خلّصت');
              doneB.type = 'button';
              doneB.style.cssText = 'font-family:inherit;font-size:13px;font-weight:800;background:#FFFDF8;color:#0F766E;border:1.5px solid #14B8A6;border-radius:12px;padding:7px 12px';
              doneB.onclick = function () {
                if (!window.KidHW || !KidHW.markDone) return;
                KidHW.markDone(a0.id).then(function () { if (App.toast) App.toast('تمام، وصل للمعلمة'); App.render(); })
                  .catch(function () { if (window.ApiError) ApiError.show('مش قادر أسجّل إنك خلّصت — جرّب تاني', function () { doneB.onclick(); }); });
              };
              rowA.appendChild(doneB);
              box.appendChild(rowA);
            }
          } catch (e) {}
          s.insertBefore(box, s.firstChild);
          /* R13: الواجب المحفوظ بيفضل ظاهر، وجنبه تحذير إن آخر تحديث فشل */
          var st0 = (KidHW.stale && KidHW.stale()) || null;
          if (st0) s.insertBefore(note(st0.reason === 'bad_code'
            ? 'كود الطفل مش موجود — اتأكد من الكود اللي وصلك، أو كلّم المعلمة.'
            : 'مش قادر أجيب آخر تحديث — جرّب تاني', st0.reason === 'bad_code'), s.firstChild);
          return s;
        }
      }
      /* لو فيه واجب جاي من السيرفر (كود الطفل)، كارت child-hw هو اللي بيتكلم — مفيش رسالتين */
      if (window.KidHW && KidHW.cfg && KidHW.cfg() && KidHW.cached) {
        var live = KidHW.cached().filter(function (a) { return !a.done; });
        if (live.length) return s;
      }
      /* R16: لو الكود مسجّل، بنجيب واجب النهاردة من السيرفر وبنرسم تاني لما يوصل */
      if (window.KidHW && KidHW.cfg && KidHW.cfg()) {
        var serverHw = (KidHW.hw && KidHW.hw()) || null;
        var hasServer = !!(serverHw && (serverHw.items || []).length);
        if (!hasServer) {
          var st = (KidHW.stale && KidHW.stale()) || null;
          /* R15: الكود مش موجود → تحذير أحمر على الرئيسية كمان · R13: فشل تحديث → تحذير + المحفوظ يفضل
             R14: نصين مختلفين — «مفيش واجب النهاردة» (تأكيد) مقابل «الواجب لسه ما نزلش النهاردة» (لسه بنجيب) */
          if (st && st.reason === 'bad_code') s.insertBefore(note('كود الطفل مش موجود — اتأكد من الكود اللي وصلك، أو كلّم المعلمة.', true), s.firstChild);
          else if (st) s.insertBefore(note('مش قادر أجيب آخر تحديث — جرّب تاني', false), s.firstChild);
          else if (KidHW.fetched && KidHW.fetched()) s.insertBefore(note('مفيش واجب النهاردة', false), s.firstChild);
          else s.insertBefore(note('الواجب لسه ما نزلش النهاردة', false), s.firstChild);
          try {
            var now2 = Date.now();
            if (!window.__hwFetchAt || now2 - window.__hwFetchAt > 60000) {
              window.__hwFetchAt = now2;
              KidHW.refresh().catch(function () {});
            }
          } catch (e) {}
        }
        return s;
      }
      if (!window.HW || !HW.lastHw) return s;
      var el = App.el;
      /* اسم الطفل: من ملف الطفل، وبعدها من حالة التطبيق */
      var child = '';
      try { if (window.KidProfile && KidProfile.get) { var k = KidProfile.get(); if (k) child = String(k.charName || k.name || '').trim(); } } catch (e) {}
      if (!child && window.App && App.state && App.state.name) child = String(App.state.name).trim();
      var hw = HW.lastHw();
      if (!hw) {
        /* طفل داخل التطبيق ومفيش واجب النهاردة: نقول مفيش، ما نحيّيهوش بكارت فاضي */
        if (child) {
          var none = el('div', 'hw-none', 'الواجب لسه ما نزلش النهاردة');
          none.style.cssText = 'font-family:inherit;font-size:13px;font-weight:700;color:#8A7F6B;background:#FFFDF8;border:1.5px dashed #E4D8C3;border-radius:14px;padding:9px 12px;margin:0 0 10px;text-align:right';
          s.insertBefore(none, s.firstChild);
        }
        return s;
      }
      var first = null, count = 0;
      (hw.i || []).forEach(function (it) {
        if (!it.b) return;
        count++;
        if (!first) first = it;
      });
      if (!first) return s;
      var ls = HW.findLesson(first.b, first.x);
      var card = el('button', 'hw-home-card');
      card.type = 'button';
      card.style.cssText = 'display:flex;align-items:center;gap:10px;width:100%;text-align:right;font-family:inherit;background:#FFFDF8;border:1.5px solid #14B8A6;border-radius:16px;padding:10px 12px;margin:0 0 10px';
      card.appendChild(el('div', 'hw-ic', window.SVGI ? SVGI('clip', 20) : ''));
      var tx = el('div', 'hw-tx');
      /* الطفل داخل: الكارت باسمه. مفيش طفل: كارت القاعة */
      tx.appendChild(el('div', 'hw-sub', child ? 'واجب ' + child : 'واجب النهاردة · القاعة ' + hw.c));
      tx.appendChild(el('div', 'hw-ttl', ls ? ls.title : 'افتح الواجب'));
      if (count > 1) tx.appendChild(el('div', 'hw-note', (App.arNum ? App.arNum(count) : count) + ' مواد'));
      card.appendChild(tx);
      card.appendChild(el('div', 'hw-go', 'افتح ←'));
      card.onclick = function () { App.go('#/hw/' + HW.encode(hw)); };
      s.insertBefore(card, s.firstChild);
    } catch (e) {}
    return s;
  };

  /* أول ما بيانات الطفل توصل من السيرفر، الرئيسية تترسم تاني — من غير تدخل */
  document.addEventListener('kidhfault', function () {
    try {
      var h2 = location.hash || '';
      if (h2 === '#/home' || h2 === '') { if (window.App && App.render) App.render(); }
    } catch (e) {}
  });
  document.addEventListener('kidhw', function () {
    try {
      var h = location.hash || '';
      if (h === '#/home' || h === '') { if (window.App && App.render) App.render(); }
    } catch (e) {}
  });
})();
