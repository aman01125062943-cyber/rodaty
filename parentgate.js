/* روضتي — بوابة حساب على لوحة الأبوان (سؤال ضرب بسيط، مرة واحدة كل جلسة) */
(function () {
  if (!window.App || !App.Screens || !App.Screens.parents) return;
  var unlocked = false;
  var inner = App.Screens.parents;

  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }

  App.Screens.parents = function () {
    if (unlocked) return inner();

    var s = App.el('section', 'screen');
    s.appendChild(App.el('h1', 'page-title', '🔒 للأهل بس'));
    s.appendChild(App.el('p', 'sub', 'جاوب السؤال ده عشان تفتح لوحة الأبوان.'));

    var a = ri(3, 9), b = ri(3, 9), ans = a * b;
    var box = App.el('div', 'gate-box');
    box.appendChild(App.el('div', 'gate-q', App.arNum(a) + ' × ' + App.arNum(b) + ' = ؟'));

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
          if (window.Sound && Sound.sfx) Sound.sfx.tap();
          App.go('#/parents');
          App.render();
        } else {
          if (window.Sound && Sound.sfx) Sound.sfx.wrong && Sound.sfx.wrong();
          btn.classList.add('bad');
          if (window.navigator && navigator.vibrate) navigator.vibrate(60);
          setTimeout(function () { App.go('#/parents'); App.render(); }, 350);
        }
      };
      grid.appendChild(btn);
    });
    box.appendChild(grid);
    s.appendChild(box);
    s.appendChild(App.el('p', 'sub small', 'ده عشان الطفل ما يغيّرش الإعدادات لوحده.'));
    return s;
  };
})();
