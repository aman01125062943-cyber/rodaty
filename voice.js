/* عالم حمزة — صوت التطبيق: ملفات مسجّلة بصوت واحد ثابت (مفيش TTS بتاع المتصفح خالص)
   كل كليب بيتحمّل وقت الحاجة بس، وبيتكاش أوفلاين بعد أول تشغيل.
   لو الكليب مش موجود، الزرار 🔊 بيختفي بدل ما يشغّل صوت تاني. */
const Voice = (function () {
  var BASE = 'assets/sounds/';
  /* مفتاح الكاش بيعتمد على ASSET_V: كل نسخة أصوات ليها فهرسها، وإلا الفهرس القديم يفضل محبوس في المتصفح */
  function LS() { return 'rodaty_voice_idx_v3_' + (window.ASSET_V || '1'); }
  var index = null;
  var loading = null;
  var current = null;
  var KEY = {
    'ا': 'alef', 'ب': 'ba', 'ت': 'ta', 'ث': 'tha', 'ج': 'jeem', 'ح': 'hha', 'خ': 'kha',
    'د': 'dal', 'ذ': 'thal', 'ر': 'ra', 'ز': 'zay', 'س': 'seen', 'ش': 'sheen', 'ص': 'sad',
    'ض': 'dad', 'ط': 'taa', 'ظ': 'zaa', 'ع': 'ain', 'غ': 'ghain', 'ف': 'fa', 'ق': 'qaf',
    'ك': 'kaf', 'ل': 'lam', 'م': 'meem', 'ن': 'noon', 'ه': 'ha', 'و': 'waw', 'ي': 'ya'
  };

  function readLS() {
    try { var s = localStorage.getItem(LS()); if (s) index = JSON.parse(s); } catch (e) {}
  }

  function loadIndex() {
    if (index) return Promise.resolve(index);
    if (loading) return loading;
    loading = fetch(BASE + 'index.json?v=' + (window.ASSET_V || '1'), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (list) {
        index = {};
        (list || []).forEach(function (k) { index[k] = 1; });
        try { localStorage.setItem(LS(), JSON.stringify(index)); } catch (e) {}
        return index;
      })
      .catch(function () { if (!index) index = {}; return index; });
    return loading;
  }

  function has(key) {
    if (!index) readLS();
    return !!(index && index[key]);
  }

  function play(key, opts) {
    opts = opts || {};
    if (window.Sound && !Sound.isEnabled()) { if (opts.onEnd) opts.onEnd(); return Promise.resolve(false); }
    return loadIndex().then(function (ix) {
      if (!ix[key]) { if (opts.onEnd) opts.onEnd(); return false; }
      return new Promise(function (res) {
        var done = false;
        function finish(ok) {
          if (done) return;
          done = true;
          if (opts.onEnd) opts.onEnd();
          res(ok);
        }
        try {
          stop();
          var a = new Audio(BASE + key + '.mp3');
          a.preload = 'auto';
          current = a;
          a.onended = function () { finish(true); };
          a.onerror = function () { finish(false); };
          var pr = a.play();
          /* لو التشغيل اتقطع (AbortError من stop() بتاع كليب تاني) السلسلة تكمّل مش تقف */
          if (pr && pr.catch) pr.catch(function () { finish(false); });
        } catch (e) { finish(false); }
      });
    });
  }

  function stop() {
    if (current) { try { current.pause(); current.currentTime = 0; } catch (e) {} current = null; }
  }

  /* زرار 🔊: يختفي لو الكليب مش موجود */
  function bind(btn, key, after) {
    if (!btn) return btn;
    var keys = Object.prototype.toString.call(key) === '[object Array]' ? key.filter(Boolean) : [key];
    btn.style.display = 'none';
    loadIndex().then(function (ix) {
      var hit = null;
      for (var i = 0; i < keys.length; i++) { if (keys[i] && ix[keys[i]]) { hit = keys[i]; break; } }
      if (!hit) return;
      btn.style.display = '';
      btn.onclick = function (e) {
        e.preventDefault();
        if (window.Sound) Sound.unlock();
        play(hit, { onEnd: after });
      };
    });
    return btn;
  }

  /* تشغيل كليب ورا كليب (جملة = كليبين/تلاتة مسجّلين) */
  function seq(keys, opts) {
    var list = (keys || []).filter(Boolean);
    if (!list.length) { if (opts && opts.onEnd) opts.onEnd(); return; }
    loadIndex().then(function (ix) {
      var playable = list.filter(function (k) { return ix[k]; });
      if (!playable.length) { if (opts && opts.onEnd) opts.onEnd(); return; }
      var i = 0;
      function next() {
        if (i >= playable.length) { if (opts && opts.onEnd) opts.onEnd(); return; }
        play(playable[i++], { onEnd: next });
      }
      next();
    });
  }

  function bareChar(ch) {
    return String(ch || '').replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627');
  }
  function letterKey(ch) {
    var k = KEY[ch] || KEY[bareChar(ch)];
    return k ? 'letter-' + k : null;
  }

  /* مفتاح كلمة: من غير تشكيل */
  function wordKey(w) { return 'word-' + String(w || '').replace(/[\u064B-\u0652\u0670]/g, ''); }

  return { loadIndex: loadIndex, play: play, seq: seq, stop: stop, bind: bind, has: has, letterKey: letterKey, wordKey: wordKey, KEY: KEY };
})();

/* const at top level is not a window property — expose it for the app code */
window.Voice = Voice;

/* مساعدات الصوت المسجّل: مفتاح الرقم + نطق جملة من كليبات */
window.numKey = function (n) {
  n = Number(n);
  if (n === 0) return 'num-0';
  if (n >= 1 && n <= 10) return 'pre-num-' + n;
  if (n >= 11 && n <= 20) return 'num-' + n;
  return null;
};
window.Say = function (keys) {
  if (!window.Voice) return;
  var list = (Array.isArray(keys) ? keys : [keys]).map(function (k) {
    if (typeof k === 'number') return window.numKey(k);
    return k;
  }).filter(Boolean);
  Voice.seq(list);
};
