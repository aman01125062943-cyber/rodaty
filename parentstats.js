/* عالم حمزة — أرقام الأهل: نجوم النهارده، الهدف اليومي، وقت راحة العين، مسح التقدم.
   بيلفّ على شاشة الأهل وشاشة الألعاب اللي في app.js/app2.js من غير ما يلمسهم. */
(function () {
  var DK = 'rodaty_daily';
  var FK = 'rodaty_family';

  function arNum(n) { return (window.App && App.arNum) ? App.arNum(n) : String(n); }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function dread() {
    try {
      var o = JSON.parse(localStorage.getItem(DK) || 'null');
      if (!o || o.day !== today()) o = { day: today(), stars: 0 };
      return o;
    } catch (e) { return { day: today(), stars: 0 }; }
  }
  function dwrite(o) { try { localStorage.setItem(DK, JSON.stringify(o)); } catch (e) {} }
  function fam() {
    try { return JSON.parse(localStorage.getItem(FK) || '{}') || {}; }
    catch (e) { return {}; }
  }
  function famSet(o) { try { localStorage.setItem(FK, JSON.stringify(o)); } catch (e) {} }
  function goal() { var g = +fam().goal; return (g >= 1 && g <= 50) ? g : 5; }

  /* ---- كل نجمة بتتسجل في عدّاد النهارده ---- */
  if (window.App && App.addStars) {
    var origAdd = App.addStars;
    App.addStars = function (n) {
      var r = origAdd.apply(App, arguments);
      var d = dread();
      d.stars += (+n || 0);
      dwrite(d);
      return r;
    };
  }

  function chips(values, current, fmt, onPick) {
    var row = el('div', 'fam-two');
    values.forEach(function (v) {
      var b = el('button', 'pill' + (+current === v ? ' on' : ''), fmt(v));
      b.type = 'button';
      b.onclick = function () {
        Array.prototype.forEach.call(row.children, function (c) { c.classList.remove('on'); });
        b.classList.add('on');
        onPick(v);
      };
      row.appendChild(b);
    });
    return row;
  }

  /* ---------------- لوحة الأهل ---------------- */
  var origParents = App.Screens.parents;
  App.Screens.parents = function () {
    var s = origParents.apply(App.Screens, arguments);
    /* البوابة لسه مقفولة؟ منحطّش الإعدادات في الصفحة خالص */
    if (window.ParentGate && !ParentGate.isUnlocked()) return s;
    var st = App.state;
    var d = dread();
    var g = goal();
    var f = fam();

    s.appendChild(el('h2', 'section-title', '🎯 هدف النهارده'));

    var c = el('div', 'list-card');
    var left = Math.max(0, g - d.stars);
    var rowToday = el('div', 'row');
    rowToday.appendChild(el('div', 'r-emoji', '⭐'));
    var mainToday = el('div', 'r-main');
    mainToday.appendChild(el('div', 'r-title', 'نجوم النهارده'));
    mainToday.appendChild(el('div', 'r-sub',
      arNum(d.stars) + ' من ' + arNum(g) + ' — ' +
      (left ? 'فاضل ' + (left === 1 ? 'نجمة واحدة' : left === 2 ? 'نجمتين' : arNum(left) + ' نجوم') : 'الهدف خلص 🎉')));
    rowToday.appendChild(mainToday);
    c.appendChild(rowToday);

    var rowGoal = el('div', 'row');
    rowGoal.appendChild(el('div', 'r-emoji', '🎯'));
    var mainGoal = el('div', 'r-main');
    mainGoal.appendChild(el('div', 'r-title', 'الهدف اليومي'));
    mainGoal.appendChild(chips([3, 5, 10], g, function (v) { return arNum(v) + ' نجوم'; }, function (v) {
      var o = fam(); o.goal = v; famSet(o);
      if (window.Sound) Sound.sfx.tap();
      App.render();
    }));
    rowGoal.appendChild(mainGoal);
    c.appendChild(rowGoal);

    var rowBreak = el('div', 'row');
    rowBreak.appendChild(el('div', 'r-emoji', '👀'));
    var mainBreak = el('div', 'r-main');
    mainBreak.appendChild(el('div', 'r-title', 'راحة العين'));
    var bm = f.breakMinutes;
    if (!(bm === 0 || bm === 10 || bm === 15 || bm === 30)) bm = 15;
    function bmLabel(v) {
      if (v === 0) return 'مقفول';
      if (v === 10) return '١٠ دقايق';
      if (v === 15) return '١٥ دقيقة';
      return '٣٠ دقيقة';
    }
    mainBreak.appendChild(el('div', 'r-sub', 'بعد ٢٠ دقيقة لعب: بريك ' + bmLabel(bm)));
    mainBreak.appendChild(chips([0, 10, 15, 30], bm, bmLabel, function (v) {
      var o = fam(); o.breakMinutes = v; famSet(o);
      if (window.Sound) Sound.sfx.tap();
      App.render();
    }));
    if (window.BreakCycle) {
      var stt = BreakCycle.status();
      if (stt.until) {
        var openBtn = el('button', 'btn coral sm', 'افتح اللعب دلوقتي');
        openBtn.type = 'button';
        openBtn.style.marginTop = '10px';
        openBtn.onclick = function () { BreakCycle.openNow(); App.render(); };
        mainBreak.appendChild(openBtn);
      }
    }
    rowBreak.appendChild(mainBreak);
    c.appendChild(rowBreak);

    s.appendChild(c);

    /* ---- الخصوصية والشروط ---- */
    s.appendChild(el('h2', 'section-title', '📄 القانوني'));
    var cl = el('div', 'list-card');
    [['privacy', '🔒', 'سياسة الخصوصية', 'مفيش حساب ومفيش جمع بيانات'],
     ['terms', '📄', 'شروط الاستخدام', 'استخدام عائلي مجاني']].forEach(function (it) {
      var a = el('a', 'row');
      a.href = '#/' + it[0];
      a.style.cssText = 'text-decoration:none;color:inherit';
      a.appendChild(el('div', 'r-emoji', it[1]));
      var m = el('div', 'r-main');
      m.appendChild(el('div', 'r-title', it[2]));
      m.appendChild(el('div', 'r-sub', it[3]));
      a.appendChild(m);
      cl.appendChild(a);
    });
    s.appendChild(cl);

    /* ---- مسح التقدم ---- */
    s.appendChild(el('h2', 'section-title', '🧹 تصفير'));
    var c3 = el('div', 'list-card');
    var rowR = el('div', 'row');
    rowR.appendChild(el('div', 'r-emoji', '🧹'));
    var mainR = el('div', 'r-main');
    mainR.appendChild(el('div', 'r-title', 'مسح تقدم الطفل'));
    mainR.appendChild(el('div', 'r-sub', 'النجوم والحروف المتعلمة ومستويات اللعبة — مش الاسم ولا الصورة.'));
    var resetBtn = el('button', 'btn ghost sm', 'امسح');
    resetBtn.type = 'button';
    var armed = false;
    resetBtn.onclick = function () {
      if (!armed) {
        armed = true;
        resetBtn.textContent = 'متأكد؟ دوس تاني';
        resetBtn.classList.remove('ghost');
        resetBtn.classList.add('coral');
        return;
      }
      st.stars = 0; st.learned = {}; st.games = {}; st.plays = 0;
      st.level = 2; st.lastBook = null; st.lastLesson = null;
      App.save();
      dwrite({ day: today(), stars: 0 });
      try { localStorage.removeItem('rodaty_progress'); } catch (e) {}
      if (window.BreakCycle) BreakCycle.reset();
      if (window.Sound) Sound.sfx.win();
      App.toast('اتمسح التقدم ✅');
      App.render();
    };
    mainR.appendChild(resetBtn);
    rowR.appendChild(mainR);
    c3.appendChild(rowR);
    s.appendChild(c3);

    return s;
  };

  /* ---------------- هدف النهارده: في الرئيسية وفي الألعاب ---------------- */
  function goalStrip() {
    var d = dread();
    var g = goal();
    var strip = el('div', 'goal-strip');
    strip.appendChild(el('div', 'gs-t', 'هدف النهارده: ' + arNum(Math.min(d.stars, g)) + ' من ' + arNum(g)));
    var stars = '';
    for (var i = 0; i < g && i < 10; i++) stars += (i < d.stars ? '⭐' : '☆');
    strip.appendChild(el('div', 'gs-s', stars));
    if (d.stars >= g) strip.appendChild(el('div', 'gs-ok', 'أحسنت يا بطل! خلصت هدف النهارده'));
    return strip;
  }
  window.__goalStrip = goalStrip;
  var origGames = App.Screens.games;
  App.Screens.games = function () {
    var s = origGames.apply(App.Screens, arguments);
    s.insertBefore(goalStrip(), s.children[2] || null);
    return s;
  };
  /* الهدف لازم يبان للطفل في أول شاشة، مش جوه تبويب الألعاب بس */
  var origHome = App.Screens.home;
  App.Screens.home = function () {
    var s = origHome.apply(App.Screens, arguments);
    /* الرئيسية بتتبني على مراحل — بنحط الهدف بعد أول رسم، فوق قسم الترحيب */
    setTimeout(function () {
      try {
        if (s.querySelector('.goal-strip')) return;
        var st = goalStrip();
        if (s.children[1]) s.insertBefore(st, s.children[1]); else s.appendChild(st);
      } catch (e) {}
    }, 0);
    return s;
  };
})();
