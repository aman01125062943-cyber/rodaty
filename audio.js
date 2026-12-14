/* عالم حمزة: مؤثرات الواجهة. الصوت المنطوق من ملفات Voice فقط. */
const Sound = (function () {
  var enabled = true;
  var ctx = null;
  var unlocked = false;

  function ensureCtx() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) { try { ctx = new AC(); } catch (e) { ctx = null; } }
    }
    if (ctx && ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }

  function tone(freq, dur, delay, type, vol) {
    if (!enabled) return;
    var c = ensureCtx(); if (!c) return;
    var t0 = c.currentTime + (delay || 0);
    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol == null ? 0.16 : vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    osc.connect(g); g.connect(c.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }

  var sfx = {
    tap: function () { tone(520, 0.06, 0, 'triangle', 0.1); },
    tick: function () { tone(880, 0.05, 0, 'square', 0.06); },
    star: function () { tone(1046, 0.07, 0, 'sine', 0.12); tone(1318, 0.09, 0.06, 'sine', 0.1); },
    correct: function () { tone(659, 0.09, 0, 'sine', 0.14); tone(880, 0.09, 0.08); tone(1174, 0.16, 0.16); },
    softWrong: function () { tone(392, 0.12, 0, 'sine', 0.09); tone(330, 0.16, 0.1, 'sine', 0.08); },
    pop: function () { tone(660, 0.09, 0, 'triangle', 0.12); },
    good: function () { tone(659, 0.1, 0); tone(784, 0.1, 0.09); tone(988, 0.18, 0.18); },
    bad: function () { tone(300, 0.16, 0, 'sawtooth', 0.1); tone(220, 0.2, 0.12, 'sawtooth', 0.09); },
    win: function () { tone(523, 0.12, 0); tone(659, 0.12, 0.1); tone(784, 0.12, 0.2); tone(1046, 0.3, 0.3); }
  };

  /* ---- أصوات الواجهة (ملفات ogg مسجّلة، مفيش حقوق) ---- */
  var UI = {};
  var UI_VOL = 0.4;
  var uiCur = null;
  var UI_FILES = { click: 'ui-click', nav: 'ui-nav', star: 'ui-star', levelup: 'ui-levelup' };
  function uiLoad() {
    Object.keys(UI_FILES).forEach(function (k) {
      if (UI[k]) return;
      try {
        var el2 = new Audio('assets/sfx/' + UI_FILES[k] + '.ogg?v=' + (window.ASSET_V || '1'));
        el2.preload = 'auto';
        el2.volume = UI_VOL;
        UI[k] = el2;
      } catch (e) {}
    });
  }
  /* صوت واحد بس في نفس اللحظة: لو دوس مرتين بسرعة، الأول يتقطع */
  function uiPlay(k) {
    if (!enabled) return;
    uiLoad();
    var s2 = UI[k];
    if (!s2) return;
    try {
      if (uiCur && uiCur !== s2 && !uiCur.paused) { uiCur.pause(); uiCur.currentTime = 0; }
      if (uiCur === s2 && !s2.paused) { s2.pause(); }
      s2.currentTime = 0;
    } catch (e) {}
    uiCur = s2;
    try { var p = s2.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }

  /* Legacy call sites still advance, without asking the OS to speak. */
  function silent(_text, opts) { if (opts && opts.onEnd) opts.onEnd(); }
  function stop() {}
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    ensureCtx();
  }

  return {
    say: silent,
    speak: silent,
    stop: stop,
    sfx: sfx,
    unlock: unlock,
    setEnabled: function (v) { enabled = !!v; if (!v) { if (window.Voice) Voice.stop(); if (uiCur) { try { uiCur.pause(); uiCur.currentTime = 0; } catch (e) {} } } },
    ui: uiPlay,
    uiLoad: uiLoad,
    isEnabled: function () { return enabled; },
    /* وقف كل صوت شغال — قبل أي صوت جديد */
    stopAll: function () {
      try { if (window.Voice && Voice.stop) Voice.stop(); } catch (e) {}
      try { if (uiCur) { uiCur.pause(); uiCur.currentTime = 0; uiCur = null; } } catch (e) {}
      try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
    }
  };
})();
/* الملف بيعرّف const Sound — من غير السطر ده كل الحمايات window.Sound كانت ميتة */
window.Sound = Sound;
