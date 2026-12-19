/* هزة + صوت قصير مع كل تفاعل — للوحة الحضانة ولتطبيق الطفل.
   صوت قصير ومش مزعج، وبيسكت لو صوت التطبيق مقفول (App.state.sound === false). */
(function () {
  var AC = null;
  function muted() {
    try { if (window.App && App.state && App.state.sound === false) return true; } catch (e) {}
    try { if (localStorage.getItem('rodaty.sound') === '0') return true; } catch (e) {}
    return false;
  }
  function ctx() {
    try {
      if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; AC = new C(); }
      if (AC.state === 'suspended' && AC.resume) AC.resume();
      return AC;
    } catch (e) { return null; }
  }
  function beep(freq, dur, type, gain, delay) {
    if (muted()) return;
    var c = ctx(); if (!c) return;
    try {
      var t = c.currentTime + (delay || 0);
      var o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine';
      o.frequency.value = freq;
      o.connect(g); g.connect(c.destination);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain || 0.05, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.start(t); o.stop(t + dur + 0.02);
    } catch (e) {}
  }
  function vib(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

  window.Haptic = {
    /* أي ضغطة */
    tap: function () { vib(8); beep(620, 0.045, 'sine', 0.035); },
    /* نجاح: نغمة صغيرة صاعدة */
    ok: function () { vib([10, 30, 10]); beep(880, 0.08, 'sine', 0.05); beep(1180, 0.09, 'sine', 0.04, 0.08); },
    /* خطأ: نغمة واطية قصيرة + هزة أطول */
    err: function () { vib([25, 50, 25]); beep(220, 0.14, 'triangle', 0.05); }
  };

  /* أي ضغطة على أي زرار/عنصر تفاعلي = هزة + تكة */
  document.addEventListener('click', function (e) {
    var t = e.target;
    try {
      if (t && t.closest && t.closest('button, a, .opt, .cell, .tile, .m-btn, .gate-opt, .ts-btn')) Haptic.tap();
    } catch (err) {}
  }, true);
})();
