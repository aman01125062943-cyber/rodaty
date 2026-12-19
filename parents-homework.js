/* لوحة الأهل: «واجب النهاردة» و«آخر نتيجة» من السيرفر بكود الطفل.
   بتتضاف فوق لوحة الأهل الموجودة، وبتحترم بوابة الأهل (مفيش حاجة بتظهر قبل القفل يتفتح). */
(function () {
  if (!window.App || !App.Screens || !App.Screens.parents) return;
  var el = App.el;
  function ar(n) { return window.App.arNum ? App.arNum(n) : String(n); }
  var inner = App.Screens.parents;

  function rowsBox(list, res) {
    var card = el('div', 'par-hw');
    card.style.cssText = 'background:#FFFDF8;border:1.5px solid #E4D8C3;border-radius:16px;padding:10px 12px;margin:0 0 12px';
    card.appendChild(el('div', 'par-hw-t', 'واجب النهاردة')).style.cssText = 'font-weight:800;color:#3B3226;margin-bottom:6px';
    if (!list.length) {
      var none = el('div', null, 'مفيش واجب النهاردة');
      none.style.cssText = 'font-size:13px;color:#8A7F6B;font-weight:700';
      card.appendChild(none);
    }
    list.forEach(function (a) {
      var row = el('div', 'par-hw-row');
      row.style.cssText = 'display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-top:1px dashed #EFE6D6;font-size:14px';
      row.appendChild(el('span', null, a.title || 'درس'));
      var state = a.done
        ? ('خلّص' + (a.score != null && a.total != null ? ' · ' + ar(a.score) + ' من ' + ar(a.total) : ''))
        : 'لسه';
      var st = el('b', null, state);
      st.style.cssText = 'color:' + (a.done ? '#0F766E' : '#8A7F6B') + ';font-weight:800';
      row.appendChild(st);
      card.appendChild(row);
    });
    var last = (res || []).slice(-1)[0];
    if (last) {
      var r2 = el('div', 'par-res');
      r2.style.cssText = 'margin-top:8px;padding-top:8px;border-top:1.5px solid #EFE6D6;font-size:14px;font-weight:700;color:#3B3226';
      r2.textContent = 'آخر نتيجة: ' + (last.subject || 'اختبار') + ' — ' + ar(last.score) + ' من ' + ar(last.total);
      card.appendChild(r2);
    }
    return card;
  }

  App.Screens.parents = function () {
    var s = inner.apply(App.Screens, arguments);
    try {
      if (window.ParentGate && !ParentGate.isUnlocked()) return s;
      if (!window.KidHW || !KidHW.cfg || !KidHW.cfg()) return s;
      s.insertBefore(rowsBox(KidHW.cached(), KidHW.cachedResults()), s.firstChild);
      /* تحديث هادي في الخلفية — مرة واحدة عند الفتح */
      if (!App.Screens.parents.__busy) {
        App.Screens.parents.__busy = true;
        KidHW.refresh().then(function () { return KidHW.results(); }).catch(function () {}).then(function () {
          App.Screens.parents.__busy = false;
          try { App.go(location.hash || '#/parents'); } catch (e) {}
        });
      }
    } catch (e) {}
    return s;
  };
})();
