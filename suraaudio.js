/* عالم حمزة — صوت السور: بثّ من مصدره الموثّق + كاش أوفلاين
   القارئ: محمود خليل الحصري (مرتل).
   - آية آية: everyayah.com/data/Husary_128kbps/<SSS><AAA>.mp3  (للتكرار ورا كل آية)
   - السورة كاملة: download.quranicaudio.com/qdc/khalil_al_husary/murattal/<n>.mp3
   إحنا مش بنعيد توزيع أي ملف: بنشغّله من مصدره، وأول تشغيل بيتخزن في كاش المتصفح. */

(function () {
  var AYAH_BASE = 'https://everyayah.com/data/Husary_128kbps/';
  var SURA_BASE = 'https://download.quranicaudio.com/qdc/khalil_al_husary/murattal/';
  var RECITER = 'محمود خليل الحصري (مرتل)';

  function pad(n) { return ('00' + n).slice(-3); }
  function ayahUrl(sura, ayah) { return AYAH_BASE + pad(sura) + pad(ayah) + '.mp3'; }
  function url(n) { return SURA_BASE + n + '.mp3'; }

  var audio = null;
  var curSrc = null;

  function get() {
    if (!audio) {
      audio = new Audio();
      audio.preload = 'none';
      audio.setAttribute('playsinline', '');
    }
    return audio;
  }

  function stop() {
    if (!audio) return;
    try { audio.pause(); audio.currentTime = 0; } catch (e) {}
  }

  function toast(text) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = text;
    t.classList.add('show');
    clearTimeout(t._t);
    t._t = setTimeout(function () { t.classList.remove('show'); }, 3000);
  }

  /* يشغّل رابط ويستدعي onEnd لما يخلص. بيرجّع Promise<boolean> */
  function playSrc(src, opts) {
    opts = opts || {};
    var a = get();
    if (curSrc === src && !a.paused) { stop(); if (opts.btn) opts.btn.classList.remove('is-playing'); return Promise.resolve(false); }
    stop();
    curSrc = src;
    a.src = src;
    if (opts.btn) opts.btn.classList.add('is-playing');
    a.onended = function () {
      if (opts.btn) opts.btn.classList.remove('is-playing');
      if (opts.onEnd) opts.onEnd();
    };
    a.onerror = function () {
      if (opts.btn) opts.btn.classList.remove('is-playing');
      toast('محتاج نت عشان تسمع السورة أول مرة');
      if (opts.onEnd) opts.onEnd(true);
    };
    var p = a.play();
    if (p && p.catch) {
      p.catch(function (err) {
        if (opts.btn) opts.btn.classList.remove('is-playing');
        if (err && err.name === 'NotAllowedError') { toast('دوس على الزرار تاني عشان يشتغل الصوت'); return; }
        toast('محتاج نت عشان تسمع السورة أول مرة');
        if (opts.onEnd) opts.onEnd(true);
      });
    }
    return Promise.resolve(true);
  }

  function playAyah(sura, ayah, btn, onEnd) {
    return playSrc(ayahUrl(sura, ayah), { btn: btn, onEnd: onEnd });
  }

  function playSurah(n, btn, onEnd) {
    return playSrc(url(n), { btn: btn, onEnd: onEnd });
  }

  /* زرار «اسمع السورة» — مربوط فورًا (مفيش انتظار لأي تحميل) */
  function bind(btn, n) {
    if (!btn) return btn;
    btn.onclick = function (e) { e.preventDefault(); playSurah(n, btn); };
    return btn;
  }

  /* زرار آية واحدة */
  function bindAyah(btn, sura, ayah) {
    if (!btn) return btn;
    btn.onclick = function (e) { e.preventDefault(); playAyah(sura, ayah, btn); };
    return btn;
  }

  /* تحميل سور محددة للكاش (للأوفلاين) — السورة كاملة */
  function download(numbers, onProgress) {
    var list = (numbers || []).slice();
    var done = 0, failed = 0;
    return caches.open('rodaty-sura-audio').then(function (c) {
      return list.reduce(function (chain, n) {
        return chain.then(function () {
          return c.match(url(n)).then(function (hit) {
            if (hit) { done++; if (onProgress) onProgress(done, list.length, failed); return; }
            return fetch(url(n), { mode: 'no-cors' }).then(function (res) {
              if (res) return c.put(url(n), res);
            }).then(function () { done++; })
              .catch(function () { failed++; })
              .then(function () { if (onProgress) onProgress(done, list.length, failed); });
          });
        });
      }, Promise.resolve()).then(function () { return { done: done, failed: failed, total: list.length }; });
    });
  }

  window.SuraAudio = {
    ayahUrl: ayahUrl, url: url, bind: bind, bindAyah: bindAyah,
    playAyah: playAyah, playSurah: playSurah, stop: stop, download: download,
    reciter: RECITER, getEl: function () { return get(); }
  };
})();
