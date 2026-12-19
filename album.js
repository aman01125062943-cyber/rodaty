/* عالم حمزة — ألبومي وخريطة رحلتي */
(function () {
  var el = window.App.el, arNum = window.App.arNum;

  function levels() {
    var out = [];
    (typeof CURRICULUM !== 'undefined' ? CURRICULUM : []).forEach(function (lv) {
      var n = 0;
      (lv.subjects || []).forEach(function (su) {
        (su.books || []).forEach(function (bk) { n += (bk.lessons || []).length; });
      });
      if (n) out.push({ id: lv.id, name: lv.name, emoji: lv.emoji || '📚', total: n });
    });
    return out;
  }

  function lessonIds(lv) {
    var ids = [];
    (lv.subjects || []).forEach(function (su) {
      (su.books || []).forEach(function (bk) {
        (bk.lessons || []).forEach(function (ls) { if (ls && ls.id) ids.push(ls.id); });
      });
    });
    return ids;
  }

  function stepsDone(id) {
    try { return +((window.stepsGet ? window.stepsGet(id) : localStorage.getItem('rodaty_steps_' + id)) || 0); } catch (e) { return 0; }
  }

  function levelProgress() {
    var all = [];
    (typeof CURRICULUM !== 'undefined' ? CURRICULUM : []).forEach(function (lv) {
      var ids = lessonIds(lv);
      if (!ids.length) return;
      var done = 0, started = 0;
      ids.forEach(function (id) { var s = stepsDone(id); if (s > 0) started++; if (s >= 2) done++; });
      all.push({ id: lv.id, name: lv.name, emoji: lv.emoji || '📚', total: ids.length, done: done, started: started });
    });
    return all;
  }

  function head(title, sub) {
    var s = el('div', 'page-head');
    s.appendChild(el('h1', 'page-title', title));
    if (sub) s.appendChild(el('p', 'sub', sub));
    return s;
  }

  function card(cls) {
    var c = el('div', 'prog-card ' + (cls || ''));
    c.style.marginBottom = '10px';
    return c;
  }

  /* ---------- ألبومي ---------- */
  window.App.Screens.album = function () {
    var s = el('section', 'screen album-page');
    s.appendChild(head('🗂️ ألبومي', 'كل اللي جمعته من نجوم وشهادات وأوسمة'));
    var stars = (window.App.state && App.state.stars) || 0;

    var c1 = card();
    var t1 = el('div', 'prog-top');
    t1.appendChild(el('div', 'prog-t', '⭐ نجومي'));
    var sn = el('div', 'prog-n', arNum(stars));
    sn.style.cssText = 'min-width:44px;text-align:center;background:#FFF3DC;border:2px solid #E9D3AE;border-radius:12px;padding:2px 10px;font-size:18px;font-weight:900;color:#4A3A2A';
    t1.appendChild(sn);
    c1.appendChild(t1);
    c1.appendChild(el('p', 'sub', stars ? 'كل لعبة خلصتها بتزيد نجومك.' : 'لسه مفيش نجوم — العب أول لعبة وهتلاقي نجمة هنا.'));
    s.appendChild(c1);

    var c2 = card();
    c2.appendChild(el('div', 'prog-t', '🏅 شهادتي'));
    var cert = el('button', 'btn sun wide', 'افتح شهادة الطفل');
    cert.type = 'button';
    cert.style.marginTop = '8px';
    cert.onclick = function () { if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap(); location.hash = '#/cert'; };
    c2.appendChild(cert);
    s.appendChild(c2);

    var c3 = card();
    c3.appendChild(el('div', 'prog-t', '🎖️ أوسمتي'));
    var badges = el('div', 'album-badges');
    badges.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-top:8px';
    levelProgress().forEach(function (lv) {
      var pct = lv.total ? Math.round(lv.done * 100 / lv.total) : 0;
      var b = el('div', 'album-badge' + (pct >= 100 ? ' is-on' : ''));
      b.style.cssText = 'flex:1 1 96px;min-width:96px;text-align:center;border-radius:16px;padding:10px 6px;background:' + (pct >= 100 ? '#EAF6EF' : '#FFFDF8') + ';border:3px solid ' + (pct >= 100 ? '#8FCFA6' : '#E9D3AE');
      b.appendChild(el('div', null, lv.emoji));
      b.appendChild(el('div', null, lv.name));
      var bp = el('div', null, pct >= 100 ? 'وسام كامل 🎉' : (pct > 0 ? 'شغّال' : 'لسه ما بدأتش'));
      bp.style.cssText = 'font-weight:900;font-size:13px;color:#4A3A2A';
      b.appendChild(bp);
      badges.appendChild(b);
    });
    c3.appendChild(badges);
    s.appendChild(c3);
    return s;
  };

  /* ---------- خريطة رحلتي ---------- */
  window.App.Screens.journey = function () {
    var s = el('section', 'screen journey-page');
    s.appendChild(head('🗺️ خريطة رحلتي', 'من التمهيدي لحد KG2 — امشي محطة محطة'));
    var prog = levelProgress();
    var currentFound = false;
    prog.forEach(function (lv, i) {
      var pct = lv.total ? Math.round(lv.done * 100 / lv.total) : 0;
      var isNow = !currentFound && pct < 100;
      if (isNow) currentFound = true;
      var c = card('station' + (pct >= 100 ? ' is-done' : '') + (isNow ? ' is-now' : ''));
      c.style.borderInlineStart = '6px solid ' + (pct >= 100 ? '#8FCFA6' : (isNow ? '#FF6A3D' : '#E9D3AE'));
      var top = el('div', 'prog-top');
      top.appendChild(el('div', 'prog-t', lv.emoji + ' ' + lv.name));
      var pn = el('div', 'prog-n', pct >= 100 ? 'خلصت 🎉' : (pct > 0 ? 'شغّال' : 'لسه ما بدأتش'));
      pn.style.cssText = 'font-size:14px;font-weight:900;background:#FFF3DC;border:2px solid #E9D3AE;border-radius:12px;padding:3px 10px;color:#4A3A2A';
      top.appendChild(pn);
      c.appendChild(top);
      var bar = el('div', 'prog-bar');
      var fill = el('div', 'prog-fill');
      fill.style.width = pct + '%';
      bar.appendChild(fill);
      c.appendChild(bar);
      /* العدّاد بأرقام في بُيوت لوحدها عشان الرقم ما يتلخبطش في العرض */
      var cnt = el('div', null, '');
      cnt.style.cssText = 'display:flex;align-items:center;gap:6px;justify-content:flex-start;flex-wrap:wrap;margin:8px 0 0;font-size:15px;font-weight:900;color:#4A3A2A';
      var pill = function (t) {
        var q = el('span', null, arNum(t));
        q.style.cssText = 'display:inline-block;min-width:34px;text-align:center;background:#FFF3DC;border:2px solid #E9D3AE;border-radius:10px;padding:2px 8px;font-size:17px;font-weight:900;color:#4A3A2A';
        return q;
      };
      cnt.appendChild(el('span', null, 'خلصت'));
      cnt.appendChild(pill(lv.done));
      cnt.appendChild(el('span', null, 'من'));
      cnt.appendChild(pill(lv.total));
      cnt.appendChild(el('span', null, 'درس'));
      if (isNow) cnt.appendChild(el('span', null, '— إنت هنا'));
      else if (pct >= 100) cnt.appendChild(el('span', null, '— المحطة كاملة 🎉'));
      c.appendChild(cnt);
      var go = el('button', 'btn teal wide', isNow ? 'كمّل من هنا' : 'افتح المحطة');
      go.type = 'button';
      go.style.marginTop = '8px';
      go.onclick = function () { if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap(); location.hash = '#/level/' + lv.id; };
      c.appendChild(go);
      s.appendChild(c);
      if (i < prog.length - 1) {
        var link = el('div', null, '⬇️');
        link.style.cssText = 'text-align:center;font-size:20px;margin:-4px 0 6px';
        s.appendChild(link);
      }
    });
    return s;
  };
})();
