/* عالم حمزة — تسجيل الاستخدام + شاشة الأدمن (للأهل).
   كل حاجة على الجهاز ده بس. اللي مش متسجل قبل النسخة دي بيقول «مش متسجل» مش صفر. */
(function () {
  if (!window.App || !App.Screens) return;
  var el = App.el, ar = App.arNum;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function ensure() {
    var st = App.state;
    if (!st.usage) st.usage = { sessions: 0, seconds: 0, lastAt: null, days: {}, lessons: {}, since: new Date().toISOString() };
    if (!st.usage.days) st.usage.days = {};
    if (!st.usage.lessons) st.usage.lessons = {};
    return st.usage;
  }

  /* ---------- تسجيل ---------- */
  function boot() {
    var u = ensure();
    u.sessions = (u.sessions || 0) + 1;
    u.lastAt = new Date().toISOString();
    var k = dayKey();
    u.days[k] = u.days[k] || { sec: 0 };
    if (App.save) App.save();
  }

  var last = Date.now();
  setInterval(function () {
    var now = Date.now();
    var dt = Math.round((now - last) / 1000);
    last = now;
    if (dt <= 0 || dt > 120) return;
    if (document.hidden) return;
    var u = ensure();
    u.seconds = (u.seconds || 0) + dt;
    var k = dayKey();
    u.days[k] = u.days[k] || { sec: 0 };
    u.days[k].sec += dt;
    u.lastAt = new Date().toISOString();
    if (App.save) App.save();
  }, 20000);

  function lesson(id, title) {
    var u = ensure();
    u.lessons[id] = u.lessons[id] || { n: 0, title: title || id };
    u.lessons[id].n++;
    if (title) u.lessons[id].title = title;
    if (App.save) App.save();
  }

  /* ---------- عرض ---------- */
  function fmtTime(sec) {
    sec = Math.round(sec || 0);
    var m = Math.floor(sec / 60), s = sec % 60;
    if (m < 1) return ar(s) + ' ثانية';
    if (m < 60) return ar(m) + ' دقيقة';
    return ar(Math.floor(m / 60)) + ' س ' + ar(m % 60) + ' د';
  }
  function ago(iso) {
    if (!iso) return null;
    var t = new Date(iso).getTime();
    if (!t) return null;
    var mins = Math.round((Date.now() - t) / 60000);
    if (mins < 1) return 'دلوقتي';
    if (mins < 60) return 'من ' + ar(mins) + ' دقيقة';
    var hrs = Math.round(mins / 60);
    if (hrs < 24) return 'من ' + ar(hrs) + ' ساعة';
    return 'من ' + ar(Math.round(hrs / 24)) + ' يوم';
  }
  function lessonsDone(p) {
    var n = 0, L = (p && p.learned) || {};
    Object.keys(L).forEach(function (k) { if (k.indexOf('dars_') === 0) n++; });
    return n;
  }
  function gamesPlayed(p) {
    var g = (p && p.games) || {}, n = 0;
    Object.keys(g).forEach(function (k) { if (k !== 'platform' || g[k]) n += (g[k] || 0); });
    return n;
  }
  function gradeLabel(g) {
    if (!g || typeof CURRICULUM === 'undefined') return 'كل المستويات';
    var lv = CURRICULUM.filter(function (x) { return x.id === g; })[0];
    return lv ? lv.name : 'كل المستويات';
  }

  function childCard(p, isCurrent) {
    var u = p.usage || null;
    var card = el('div', 'adm-card');
    card.innerHTML =
      '<div class="adm-head"><span class="adm-av">' + (p.avatar || '🙂') + '</span>' +
        '<span class="adm-name">' + (p.name || 'بَطَل') + (isCurrent ? ' <i>(بيلعب دلوقتي)</i>' : '') + '</span>' +
        '<span class="adm-grade">🎓 ' + gradeLabel(p.grade) + '</span></div>' +
      '<div class="adm-sub">اتضاف: ' + (p.created ? p.created : 'مش متسجل') + '</div>';
    var rows = el('div', 'adm-rows');
    function row(k, v, missing) {
      var r = el('div', 'adm-row' + (missing ? ' missing' : ''));
      r.innerHTML = '<span class="ar-k">' + k + '</span><span class="ar-v">' + v + '</span>';
      rows.appendChild(r);
    }
    row('الجلسات', u ? ar(u.sessions || 0) : 'مش متسجل قبل النسخة دي', !u);
    row('إجمالي الوقت', u ? fmtTime(u.seconds) : 'مش متسجل قبل النسخة دي', !u);
    row('آخر فتح', (u && ago(u.lastAt)) || 'مش متسجل قبل النسخة دي', !u || !u.lastAt);
    row('دروس خلّصها', ar(lessonsDone(p)));
    row('نجوم', ar(p.stars || 0));
    row('ألعاب اتلعبت', ar(gamesPlayed(p)));
    card.appendChild(rows);

    /* ١٤ يوم */
    var strip = el('div', 'adm-days');
    var days = (u && u.days) || {};
    var max = 1;
    var keys = [];
    for (var i = 13; i >= 0; i--) {
      var d = new Date();
      d.setDate(d.getDate() - i);
      var k = dayKey(d);
      keys.push(k);
      var sec = (days[k] && days[k].sec) || 0;
      if (sec > max) max = sec;
    }
    var anyData = keys.some(function (k) { return (days[k] && days[k].sec) || 0; });
    if (!anyData) {
      strip.innerHTML = '<span class="adm-nodata">مفيش استخدام متسجل في آخر ١٤ يوم</span>';
    } else {
      keys.forEach(function (k) {
        var sec = (days[k] && days[k].sec) || 0;
        var b = el('i');
        b.style.height = Math.max(3, Math.round((sec / max) * 34)) + 'px';
        b.title = k + ' · ' + fmtTime(sec);
        if (!sec) b.className = 'zero';
        strip.appendChild(b);
      });
    }
    card.appendChild(strip);

    /* الأكتر استخدامًا */
    var topLessons = Object.keys((u && u.lessons) || {}).map(function (id) {
      return { id: id, n: u.lessons[id].n, title: u.lessons[id].title };
    }).sort(function (a, b) { return b.n - a.n; }).slice(0, 3);
    var topGames = Object.keys((p && p.games) || {}).map(function (k) {
      return { k: k, n: p.games[k] };
    }).sort(function (a, b) { return b.n - a.n; }).slice(0, 3);
    if (topLessons.length) {
      card.appendChild(el('div', 'adm-top-t', 'أكتر دروس فتحها'));
      topLessons.forEach(function (x) {
        card.appendChild(el('div', 'adm-top', '📖 ' + x.title + ' · ' + ar(x.n)));
      });
    }
    if (topGames.length) {
      card.appendChild(el('div', 'adm-top-t', 'أكتر ألعاب لعبها'));
      topGames.forEach(function (x) {
        var g = (typeof GAME_LIST !== 'undefined' ? GAME_LIST : []).filter(function (y) { return y.key === x.k; })[0];
        card.appendChild(el('div', 'adm-top', '🎮 ' + ((g && g.name) || x.k) + ' · ' + ar(x.n)));
      });
    }
    return card;
  }

  App.Screens.admin = function () {
    var s = el('section', 'screen admin');
    s.appendChild(el('h1', 'page-title', '📊 استخدام الأطفال'));
    var note = el('div', 'adm-note');
    note.textContent = 'الأرقام دي من الجهاز ده بس — مفيش حساب ولا سحابة، فمش بتجمع استخدام أجهزة تانية. الحاجات اللي مش كانت متسجلة قبل كده مكتوب جنبها «مش متسجل» بدل ما تتحسب صفر.';
    s.appendChild(note);

    if (window.ParentGate && !ParentGate.isUnlocked()) {
      s.appendChild(el('p', 'sub small', 'جاوب السؤال عشان تشوف الاستخدام.'));
      s.appendChild(ParentGate.ask(function () { App.render(); }));
      return s;
    }

    var list = (App.fullProfiles ? App.fullProfiles() : App.profiles()) || [];
    var curId = App.currentProfileId ? App.currentProfileId() : null;
    if (!list.length) {
      s.appendChild(el('p', 'sub', 'لسه مفيش أطفال مسجلين.'));
    }
    list.forEach(function (p) { s.appendChild(childCard(p, p.id === curId)); });

    var back = el('button', 'btn ghost wide', 'رجوع للأهل');
    back.type = 'button';
    back.onclick = function () { App.go('#/parents'); };
    s.appendChild(back);
    return s;
  };

  window.Usage = { boot: boot, lesson: lesson };

  /* أول ما التطبيق يخلص تحميل بياناته: جلسة جديدة.
     (لازم بعد App.init — قبل كده الستور فاضي والكتابة بتمسح البروفايلات) */
  function bootWhenReady() {
    try {
      if (!App.currentProfileId || !App.currentProfileId()) {
        setTimeout(bootWhenReady, 150);
        return;
      }
      boot();
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(bootWhenReady, 0); });
  else setTimeout(bootWhenReady, 0);
})();
