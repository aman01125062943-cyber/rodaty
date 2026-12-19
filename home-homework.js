/* «الرئيسية» عند الطفل: لو فيه واجب محفوظ لليهود النهاردة، يبان كارت فوق.
   الواجب بييجي من لينك الحضانة وبيتخزن أوفلاين، فالكارت بيظهر حتى من غير نت. */
(function () {
  if (!window.App || !App.Screens || !App.Screens.home) return;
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
          s.insertBefore(box, s.firstChild);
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
          if (KidHW.fetched && KidHW.fetched()) {
            var none2 = el('div', 'hw-none', 'مفيش واجب النهاردة');
            none2.style.cssText = 'font-family:inherit;font-size:13px;font-weight:700;color:#8A7F6B;background:#FFFDF8;border:1.5px dashed #E4D8C3;border-radius:14px;padding:9px 12px;margin:0 0 10px;text-align:right';
            s.insertBefore(none2, s.firstChild);
          }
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
  document.addEventListener('kidhw', function () {
    try {
      var h = location.hash || '';
      if (h === '#/home' || h === '') { if (window.App && App.render) App.render(); }
    } catch (e) {}
  });
})();
