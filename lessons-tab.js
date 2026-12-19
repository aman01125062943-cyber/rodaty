/* تاب «الدروس» عند الطفل: كل المنهج (٣١٦ درس) مقسّم بالمرحلة ← المادة ← الكتاب،
   وكل درس بيفتح من مكانه، وبيتعلم عليه ✅ لو الطفل خلّصه. */
(function () {
  if (!window.App || !App.Screens) return;
  var el = App.el;
  function ar(n) { return window.App.arNum ? App.arNum(n) : String(n); }

  App.Screens.lessonsTab = function () {
    var st = App.state;
    var C = (typeof CURRICULUM !== 'undefined') ? CURRICULUM : [];
    var s = el('section', 'screen lessons-tab');

    /* الهيدر */
    var head = el('div', 'lt-head');
    head.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;margin:4px 0 10px';
    var t = el('h2', 'section-title', '📖 الدروس');
    t.style.margin = '0';
    head.appendChild(t);
    var total = 0;
    C.forEach(function (lv) { (lv.subjects || []).forEach(function (su) { (su.books || []).forEach(function (b) { total += (b.lessons || []).length; }); }); });
    var cnt = el('span', 'lt-count', ar(total) + ' درس');
    cnt.style.cssText = 'font-size:13px;font-weight:800;color:#8A7F6B;background:#FFFDF8;border:1.5px solid #EFE6D6;border-radius:999px;padding:3px 10px';
    head.appendChild(cnt);
    s.appendChild(head);

    /* فلتر المرحلة */
    var pills = el('div', 'pill-row');
    pills.style.cssText = 'display:flex;gap:8px;margin:0 0 12px;flex-wrap:wrap';
    var cur = st.ltLevel || 'all';
    var opts = [{ id: 'all', name: 'كل المراحل' }].concat(C.map(function (lv) { return { id: lv.id, name: lv.short || lv.name }; }));
    opts.forEach(function (o) {
      var b = el('button', 'pill', o.name);
      b.type = 'button';
      /* المختار بلون التطبيق الأساسي (تركواز) — الأحمر مش لون إيجابي هنا */
      b.style.cssText = 'font-family:inherit;font-size:13px;font-weight:800;padding:6px 14px;border-radius:999px;' +
        (cur === o.id
          ? 'background:#0F766E;color:#fff;border:1.5px solid #0F766E'
          : 'background:#FFFDF8;color:#3B3226;border:1.5px solid #E4D8C3');
      b.onclick = function () { st.ltLevel = o.id; App.render(); };
      pills.appendChild(b);
    });
    s.appendChild(pills);

    var host = el('div', 'lt-body');
    s.appendChild(host);

    C.forEach(function (lv) {
      if (cur !== 'all' && cur !== lv.id) return;
      var lvCard = el('div', 'lt-level');
      lvCard.style.cssText = 'margin:0 0 16px';
      var lvH = el('div', 'lt-lv-h', (lv.emoji || '') + ' ' + lv.name);
      lvH.style.cssText = 'font-size:17px;font-weight:900;color:#3B3226;margin:0 0 8px';
      lvCard.appendChild(lvH);
      (lv.subjects || []).forEach(function (su) {
        (su.books || []).forEach(function (bk) {
          var ls = bk.lessons || [];
          if (!ls.length) return;
          var card = el('div', 'lt-book');
          card.style.cssText = 'background:#FFFDF8;border:1.5px solid #EFE6D6;border-radius:16px;padding:10px 12px;margin:0 0 10px';
          var bh = el('div', 'lt-bk-h');
          bh.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:6px';
          var nm = el('b', null, (su.name ? su.name + ' · ' : '') + (bk.name || bk.id));
          nm.style.cssText = 'font-size:14px;color:#3B3226';
          bh.appendChild(nm);
          var doneN = ls.filter(function (l) { return l && st.learned['dars_' + l.id]; }).length;
          var badge = el('span', null, ar(doneN) + ' من ' + ar(ls.length));
          badge.style.cssText = 'font-size:12px;font-weight:800;color:' + (doneN === ls.length ? '#0F766E' : '#8A7F6B');
          bh.appendChild(badge);
          card.appendChild(bh);
          var grid = el('div', 'lt-grid');
          grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px';
          ls.forEach(function (l, i) {
            if (!l) return;
            var done = !!st.learned['dars_' + l.id];
            var b = el('button', 'lt-item' + (done ? ' done' : ''), (done ? '✅ ' : '') + (l.title || ('درس ' + ar(i + 1))));
            b.type = 'button';
            b.style.cssText = 'font-family:inherit;font-size:12.5px;font-weight:700;text-align:right;padding:7px 10px;border-radius:12px;' +
              'border:1.5px solid ' + (done ? '#14B8A6' : '#E4D8C3') + ';background:' + (done ? '#E6FBF7' : '#fff') + ';color:#3B3226';
            b.onclick = function () {
              try { if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap(); } catch (e) {}
              App.go('#/dars/' + bk.id + '/' + i);
            };
            grid.appendChild(b);
          });
          card.appendChild(grid);
          lvCard.appendChild(card);
        });
      });
      host.appendChild(lvCard);
    });
    return s;
  };
})();
