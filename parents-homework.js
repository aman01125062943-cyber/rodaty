/* لوحة الأهل: «واجب النهاردة» و«آخر نتيجة» من السيرفر بكود الطفل.
   بتتضاف فوق لوحة الأهل الموجودة، وبتحترم بوابة الأهل (مفيش حاجة بتظهر قبل القفل يتفتح). */
(function () {
  if (!window.App || !App.Screens || !App.Screens.parents) return;
  var el = App.el;
  function ar(n) { return window.App.arNum ? App.arNum(n) : String(n); }
  var SUBJ = { ar: 'عربي', ma: 'حساب', en: 'إنجليزي', re: 'دين' };
  var inner = App.Screens.parents;
  var lastRefresh = 0;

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
      r2.textContent = 'آخر نتيجة: ' + (SUBJ[last.subject] || last.subject || 'اختبار') + ' — ' + ar(last.score) + ' من ' + ar(last.total);
      card.appendChild(r2);
    }
    return card;
  }

  App.Screens.parents = function () {
    /* البوابة أول حاجة: مقفولة = مفيش أي حاجة من لوحة الأهل على الشاشة
       (كانت الشاشات اللي فوق البوابة بتحط محتواها برضه، فالطفل كان بيغيّر المستوى من غير ما يحل) */
    if (window.ParentGate && ParentGate.isUnlocked && !ParentGate.isUnlocked() && ParentGate.ask) {
      var gate = el('section', 'screen');
      gate.appendChild(ParentGate.ask(function () { try { App.go('#/parents'); } catch (e) {} }));
      return gate;
    }
    var s = inner.apply(App.Screens, arguments);
    try {
      if (window.ParentGate && !ParentGate.isUnlocked()) return s;
      if (!window.KidHW || !KidHW.cfg || !KidHW.cfg()) return s;
      var card = rowsBox(KidHW.cached(), KidHW.cachedResults());
      /* واجب اليوم النصي اللي المديرة كتبته — جنب الدروس المتعيّنة */
      try {
        var hw = (KidHW.hw && KidHW.hw()) || null;
        if (hw && (hw.items || []).length) {
          var box = el('div', 'par-hwtext');
          box.style.cssText = 'margin-top:8px;padding-top:8px;border-top:1.5px solid #EFE6D6';
          var h = el('div', null, 'واجب الحضانة النهاردة');
          h.style.cssText = 'font-weight:800;color:#3B3226;margin-bottom:4px';
          box.appendChild(h);
          hw.items.forEach(function (it) {
            var r = el('div', null, (SUBJ[it.subject] || it.subject) + ': ' + it.body);
            r.style.cssText = 'font-size:14px;font-weight:700;color:#4A3F2F;line-height:1.5;margin:2px 0';
            box.appendChild(r);
          });
          card.appendChild(box);
        }
      } catch (e) {}
      s.insertBefore(card, s.firstChild);
      /* تحديث هادي في الخلفية — مرة كل دقيقة بالكتير.
         (من غير المهلة دي، إعادة الرسم بعد التحديث بتعمل تحديث تاني → حلقة لا نهائية
          والشاشة تفضل شفافة لأن أنيميشن الدخول بيبدأ من الصفر كل مرة.) */
      var now = Date.now();
      if (!lastRefresh || now - lastRefresh > 60000) {
        lastRefresh = now;
        KidHW.refresh().then(function () { return KidHW.results(); }).catch(function () {}).then(function () {
          try { App.go(location.hash || '#/parents'); } catch (e) {}
        });
      }
    } catch (e) {}
    return s;
  };
})();
