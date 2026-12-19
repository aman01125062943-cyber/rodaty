/* عالم حمزة — بوابة الأهل: سؤال ضرب بسيط، مرة واحدة كل جلسة.
   بتستخدمها لوحة الأبوين وشاشة راحة العين (زرار «للأهل»). */
(function () {
  if (!window.App || !App.Screens || !App.Screens.parents) return;
  var unlocked = false;
  var inner = App.Screens.parents;

  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }

  /* R17: التحذير بيتحط في قايمة وبيتنده أول ما warn.js يجهز.
     قبل كده: الضغط في أول ثانية (قبل ما warn.js يتحمّل) كان بيبلع الشريط والهزة. */
  var pending = [];
  function flushWarn() {
    if (!window.Warn || !pending.length) return;
    var q = pending.splice(0, pending.length);
    q.forEach(function (it) {
      try { Warn.show(it.opts); if (it.btn) Warn.shake(it.btn); } catch (e) {}
    });
  }
  function warnNow(opts, btn) {
    if (window.Warn) {
      try { Warn.show(opts); if (btn) Warn.shake(btn); } catch (e) {}
      return;
    }
    pending.push({ opts: opts, btn: btn });
    var n = 0;
    (function wait() {
      if (window.Warn) { flushWarn(); return; }
      if (n++ < 60) setTimeout(wait, 80);
    })();
  }

  /* الشاشات الكبيرة: كارت البوابة كان في الركن فوق يمين والصفحة فاضية تحته. */
  (function wideFix() {
    try {
      if (document.getElementById('gate-wide-fix')) return;
      var st = document.createElement('style');
      st.id = 'gate-wide-fix';
      st.textContent = '@media (min-width:760px){' +
        '.screen > .gate-box{display:block;max-width:520px;margin:24px auto 0;box-sizing:border-box}' +
        '.screen > .gate-box .gate-grid{gap:12px}' +
        '}';
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  })();

  /* بترجّع صندوق السؤال. onPass بتتنادى لما الإجابة تبقى صح. */
  function challenge(onPass, noteText) {
    var box = App.el('div', 'gate-box');
    var a = ri(3, 9), b = ri(3, 9), ans = a * b;

    box.appendChild(App.el('div', 'gate-q', App.arNum(a) + ' × ' + App.arNum(b) + ' = ؟'));
    if (noteText) box.appendChild(App.el('p', 'sub small', noteText));

    var opts = [ans];
    while (opts.length < 4) {
      var d = ans + ri(-9, 9);
      if (d > 0 && opts.indexOf(d) < 0) opts.push(d);
    }
    opts.sort(function () { return Math.random() - 0.5; });

    var grid = App.el('div', 'gate-grid');
    opts.forEach(function (v) {
      var btn = App.el('button', 'gate-opt', App.arNum(v));
      btn.type = 'button';
      btn.onclick = function () {
        if (v === ans) {
          unlocked = true;
          if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap();
          if (onPass) onPass();
        } else {
          if (window.Sound && Sound.sfx && Sound.sfx.wrong) Sound.sfx.wrong();
          btn.classList.add('bad');
          /* تحذير أحمر واضح + صوت + هزة (warn.js) */
          warnNow({ text: 'الإجابة غلط — جرّب سؤال تاني.', sub: 'دي بوابة الأهل، عشان الطفل ما يغيّرش الإعدادات لوحده.' }, btn);
          if (window.navigator && navigator.vibrate) navigator.vibrate(60);
          /* سؤال جديد بدل ما البوابة تفضل مقفولة */
          var fresh = challenge(onPass, 'مش صح — جرّب سؤال تاني.');
          if (box.parentNode) box.parentNode.replaceChild(fresh, box);
        }
      };
      grid.appendChild(btn);
    });
    box.appendChild(grid);
    return box;
  }

  window.ParentGate = {
    ask: function (onPass) { return challenge(onPass); },
    isUnlocked: function () { return unlocked; },
    lock: function () { unlocked = false; }
  };
  /* البوابة لكل جلسة: أول ما الطفل يسيب شاشة الأهل، القفل يرجع تاني */
  window.addEventListener('hashchange', function () {
    var h = location.hash || '';
    if (h.indexOf('#/parents') < 0) unlocked = false;
  });

  App.Screens.parents = function () {
    if (unlocked) return inner.apply(App.Screens, arguments);

    /* مقفولة: منعرضش أي إعدادات خالص، بوابة بس */
    var s = App.el('section', 'screen');
    s.appendChild(App.el('h1', 'page-title', '🔒 للأهل بس'));
    s.appendChild(App.el('p', 'sub', 'السؤال ده للأهل فقط — عشان الطفل ما يفتحش الإعدادات لوحده.'));
    s.appendChild(App.el('p', 'sub small', 'جاوب السؤال اللي تحت عشان تفتح لوحة الأبوين.'));
    s.appendChild(challenge(function () { App.go('#/parents'); App.render(); }));
    s.appendChild(App.el('p', 'sub small', 'مش عارف الإجابة؟ كلّم الحضانة — هما يساعدوك.'));
    return s;
  };
})();
