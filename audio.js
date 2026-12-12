/* روضتي — الصوت: كلام عربي وإنجليزي + مؤثرات
   بيستخدم أصوات الجهاز نفسها (TTS) عشان يشتغل أوفلاين من غير إنترنت ومن غير ملفات صوت محمية. */
const Sound = (function () {
  var enabled = true;
  var ctx = null;
  var voices = [];
  var arVoice = null, enVoice = null;
  var unlocked = false;
  var queue = [];
  var speaking = false;

  function pickVoices() {
    try { voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : []; } catch (e) { voices = []; }
    if (!voices || !voices.length) return;
    var ar = voices.filter(function (v) { return /^ar/i.test(v.lang); });
    var eg = ar.filter(function (v) { return /ar[-_]EG/i.test(v.lang); });
    var sa = ar.filter(function (v) { return /ar[-_]SA/i.test(v.lang); });
    arVoice = eg[0] || sa[0] || ar[0] || null;
    var en = voices.filter(function (v) { return /^en[-_]US/i.test(v.lang); });
    if (!en.length) en = voices.filter(function (v) { return /^en/i.test(v.lang); });
    enVoice = en[0] || null;
  }

  if (window.speechSynthesis) {
    pickVoices();
    try { window.speechSynthesis.onvoiceschanged = pickVoices; } catch (e) {}
    setTimeout(pickVoices, 400);
    setTimeout(pickVoices, 1500);
  }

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

  function voiceFor(lang) {
    return /^en/i.test(lang || '') ? enVoice : arVoice;
  }

  function utter(text, lang, rate, pitch) {
    var u = new SpeechSynthesisUtterance(text);
    u.lang = lang || 'ar-EG';
    var v = voiceFor(u.lang);
    if (v) u.voice = v;
    u.rate = rate || 0.82;
    u.pitch = pitch || 1.05;
    u.volume = 1;
    return u;
  }

  /* صوت التطبيق بقى ملفات مسجّلة بس — مفيش TTS بتاع المتصفح */
  var TTS_ON = false;

  function speakNow(text, opts) {
    opts = opts || {};
    var lang = opts.lang || 'ar';
    if (!TTS_ON || !enabled || !window.speechSynthesis || !text) { if (opts.onEnd) opts.onEnd(); return; }
    try { window.speechSynthesis.cancel(); } catch (e) {}
    var u = utter(text, lang === 'en' ? 'en-US' : 'ar-EG', opts.rate, opts.pitch);
    var done = false;
    u.onend = function () { if (done) return; done = true; if (opts.onEnd) opts.onEnd(); };
    u.onerror = function () { if (done) return; done = true; if (opts.onEnd) opts.onEnd(); };
    try { window.speechSynthesis.speak(u); } catch (e) { if (opts.onEnd) opts.onEnd(); }
    // أمان: لو onend مش اتنادى (بعض المتصفحات)
    setTimeout(function () { if (!done) { done = true; if (opts.onEnd) opts.onEnd(); } }, Math.max(1800, (text.length * 240) / (opts.rate || 0.82)));
  }

  /* كلام متسلسل: say([{t:'أ',lang:'ar'},{t:'أَسَد',lang:'ar'}]) */
  function say(items, opts) {
    opts = opts || {};
    if (!items || !items.length) return;
    if (!TTS_ON || !enabled || !window.speechSynthesis) { if (opts.onEnd) opts.onEnd(); return; }
    queue = items.slice();
    speaking = true;
    function next() {
      if (!queue.length) { speaking = false; if (opts.onEnd) opts.onEnd(); return; }
      var it = queue.shift();
      var item = typeof it === 'string' ? { t: it, lang: opts.lang } : it;
      speakNow(item.t, { lang: item.lang || opts.lang || 'ar', rate: item.rate || opts.rate, pitch: item.pitch, onEnd: next });
    }
    next();
  }

  function stop() {
    queue = []; speaking = false;
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {}
  }

  function unlock() {
    if (unlocked) return;
    unlocked = true;
    ensureCtx();
    if (window.speechSynthesis) {
      try {
        var u = new SpeechSynthesisUtterance(' ');
        u.volume = 0; u.lang = 'ar-EG';
        window.speechSynthesis.speak(u);
      } catch (e) {}
    }
    pickVoices();
  }

  return {
    say: say,
    speak: function (text, opts) { speakNow(text, opts || {}); },
    stop: stop,
    sfx: sfx,
    unlock: unlock,
    setEnabled: function (v) { enabled = !!v; if (!v) { stop(); if (uiCur) { try { uiCur.pause(); uiCur.currentTime = 0; } catch (e) {} } } },
    ui: uiPlay,
    uiLoad: uiLoad,
    isEnabled: function () { return enabled; },
    hasArabic: function () { return !!arVoice; },
    debug: function () {
      return {
        voices: voices.map(function (v) { return v.lang + ' ' + v.name; }),
        ar: arVoice ? arVoice.name + ' (' + arVoice.lang + ')' : null,
        en: enVoice ? enVoice.name + ' (' + enVoice.lang + ')' : null
      };
    }
  };
})();
/* الملف بيعرّف const Sound — من غير السطر ده كل الحمايات window.Sound كانت ميتة */
window.Sound = Sound;
