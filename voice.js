/* عالم حمزة — صوت التطبيق: ملفات مسجّلة بصوت واحد ثابت (مفيش TTS بتاع المتصفح خالص)
   كل كليب بيتحمّل وقت الحاجة بس، وبيتكاش أوفلاين بعد أول تشغيل.
   لو الكليب مش موجود، الزرار 🔊 بيختفي بدل ما يشغّل صوت تاني. */
const Voice = (function () {
  var BASE = 'assets/sounds/';
  /* ?v= على كل كليب: الملفات بتتبدّل بنفس الاسم، فالكاش القديم مايتخدمش */
  function clipURL(key) { return BASE + key + '.mp3?v=' + (window.ASSET_V || '1'); }
  /* مفيش كاش دائم للفهرس: بنقراه من الشبكة كل تحميل (١٠ كيلو) وبنسكنه في الذاكرة للصفحة.
     كده مستحيل يفضل فهرس قديم محبوس في المتصفح مهما اتبنى الفهرس من جديد. */
  function LS() { return null; }
  var index = null;
  var loading = null;
  var current = null;
  var KEY = {
    'ا': 'alef', 'ب': 'ba', 'ت': 'ta', 'ث': 'tha', 'ج': 'jeem', 'ح': 'hha', 'خ': 'kha',
    'د': 'dal', 'ذ': 'thal', 'ر': 'ra', 'ز': 'zay', 'س': 'seen', 'ش': 'sheen', 'ص': 'sad',
    'ض': 'dad', 'ط': 'taa', 'ظ': 'zaa', 'ع': 'ain', 'غ': 'ghain', 'ف': 'fa', 'ق': 'qaf',
    'ك': 'kaf', 'ل': 'lam', 'م': 'meem', 'ن': 'noon', 'ه': 'ha', 'و': 'waw', 'ي': 'ya'
  };

  function readLS() { /* اتشال: مفيش كاش دائم */ }

  function loadIndex() {
    if (index) return Promise.resolve(index);
    if (loading) return loading;
    loading = fetch(BASE + 'index.json?v=' + (window.ASSET_V || '1'), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (list) {
        index = {};
        (list || []).forEach(function (k) { index[k] = 1; });
        /* مفيش كتابة في localStorage */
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
          /* نفس العنصر يتعاد استخدامه لو الكليب متحمّل قبل كده (warm) */
          var a = warmCache[key] || new Audio(clipURL(key));
          a.preload = 'auto';
          try { a.currentTime = 0; } catch (e) {}
          current = a;
          try { window.__voiceAudio = a; } catch (e) {}
          a.addEventListener('playing', function () {
            if (window.__avLog) window.__avLog.push({ ev: 'playing', key: key, t: Math.round(performance.now()*10)/10, ct: Math.round(a.currentTime*1000)/1000 });
            if (opts.onStart) { try { opts.onStart(a); } catch (e) {} }
          }, { once: true });
          a.onended = function () { finish(true); };
          a.onerror = function () { finish(false); };
          var pr = a.play();
          /* لو التشغيل اتقطع (AbortError من stop() بتاع كليب تاني) السلسلة تكمّل مش تقف */
          if (pr && pr.catch) pr.catch(function () { finish(false); });
        } catch (e) { finish(false); }
      });
    });
  }

  /* تحميل كليب قبل ما نعرض الفقاعة: عشان الصوت يبدأ في نفس لحظة الظهور */
  var warmCache = {};
  function warm(key) {
    return loadIndex().then(function (ix) {
      if (!ix[key]) return false;
      var a = warmCache[key];
      if (!a) { try { a = new Audio(clipURL(key)); a.preload = 'auto'; a.load(); } catch (e) { return false; } warmCache[key] = a; }
      if (a.readyState >= 2) return true;
      return new Promise(function (res) {
        var done = false;
        function fin(v) { if (done) return; done = true; res(v); }
        a.addEventListener('canplay', function () { fin(true); }, { once: true });
        a.addEventListener('canplaythrough', function () { fin(true); }, { once: true });
        a.addEventListener('error', function () { fin(false); }, { once: true });
        setTimeout(function () { fin(a.readyState >= 2); }, 2500);
      });
    });
  }

  function stop() {
    if (current) { try { current.pause(); current.currentTime = 0; } catch (e) {} current = null; }
  }

  /* زرار 🔊: يختفي لو الكليب مش موجود */
  function bind(btn, key, after, onStart) {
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
        play(hit, { onEnd: after, onStart: onStart });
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

  /* أول مفتاح موجود فعلاً من قايمة مرتّبة (المسجّل القديم الأول، المولّد بعده) */
  function pick(keys) {
    var list = (keys || []).filter(Boolean);
    return loadIndex().then(function (ix) {
      for (var i = 0; i < list.length; i++) if (ix[list[i]]) return list[i];
      return null;
    });
  }
  /* يشغّل أول مفتاح متاح؛ بيرجّع Promise<key|null> */
  function playFirst(keys) {
    return pick(keys).then(function (k) { if (k) play(k); return k; });
  }
  return { loadIndex: loadIndex, play: play, warm: warm, seq: seq, stop: stop, bind: bind, has: has, letterKey: letterKey, wordKey: wordKey, pick: pick, playFirst: playFirst, KEY: KEY };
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
