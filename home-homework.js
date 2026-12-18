/* «الرئيسية» عند الطفل: لو فيه واجب محفوظ لليهود النهاردة، يبان كارت فوق.
   الواجب بييجي من لينك الحضانة وبيتخزن أوفلاين، فالكارت بيظهر حتى من غير نت. */
(function () {
  if (!window.App || !App.Screens || !App.Screens.home) return;
  var orig = App.Screens.home;
  App.Screens.home = function () {
    var s = orig.apply(App.Screens, arguments);
    try {
      if (!window.HW || !HW.lastHw) return s;
      var hw = HW.lastHw();
      if (!hw) return s;
      var el = App.el;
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
      tx.appendChild(el('div', 'hw-sub', 'واجب النهاردة · القاعة ' + hw.c));
      tx.appendChild(el('div', 'hw-ttl', ls ? ls.title : 'افتح الواجب'));
      if (count > 1) tx.appendChild(el('div', 'hw-note', (App.arNum ? App.arNum(count) : count) + ' مواد'));
      card.appendChild(tx);
      card.appendChild(el('div', 'hw-go', 'افتح ←'));
      card.onclick = function () { App.go('#/hw/' + HW.encode(hw)); };
      s.insertBefore(card, s.firstChild);
    } catch (e) {}
    return s;
  };
})();
