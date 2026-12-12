/* روضتي — صوت السور: بثّ من مصدره الموثّق + كاش أوفلاين
   القارئ: محمود خليل الحصري (مرتل) — من كتالوج Quran.com / Quran Foundation
   (chapter reciter id = 6)، والملفات مستضافة على download.quranicaudio.com.
   إحنا مش بنعيد توزيع أي ملف: بنشغّله من مصدره، وأول تشغيل بيتخزن في كاش المتصفح. */

(function () {
  var BASE = 'https://download.quranicaudio.com/qdc/khalil_al_husary/murattal/';
  var RECITER = 'محمود خليل الحصري (مرتل)';
  var audio = null;
  var current = null;

  function url(n) { return BASE + n + '.mp3'; }

  function stop() {
    if (audio) { try { audio.pause(); audio.currentTime = 0; } catch (e) {} }
  }

  function toast(text) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = text;
    t.classList.add('show');
    clearTimeout(t._t);
    t._t = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  function play(n, btn) {
    if (!audio) {
      audio = new Audio();
      audio.preload = 'none';
    }
    if (current === n && !audio.paused) { stop(); if (btn) btn.classList.remove('playing'); return; }
    stop();
    current = n;
    audio.src = url(n);
    if (btn) btn.classList.add('playing');
    var p = audio.play();
    if (p && p.catch) {
      p.catch(function () {
        if (btn) btn.classList.remove('playing');
        toast('محتاج نت عشان تسمع السورة أول مرة');
      });
    }
    audio.onended = function () { if (btn) btn.classList.remove('playing'); };
    audio.onerror = function () {
      if (btn) btn.classList.remove('playing');
      toast('محتاج نت عشان تسمع السورة أول مرة');
    };
  }

  /* يربط زرار «اسمع السورة»: الكليب المسجّل لو موجود، وإلا البثّ من المصدر */
  function bind(btn, n) {
    if (!btn) return btn;
    if (window.Voice) {
      Voice.loadIndex().then(function (ix) {
        if (ix['sura-' + n]) {
          Voice.bind(btn, 'sura-' + n);
        } else {
          btn.style.display = '';
          btn.onclick = function (e) { e.preventDefault(); play(n, btn); };
        }
      });
    } else {
      btn.onclick = function (e) { e.preventDefault(); play(n, btn); };
    }
    return btn;
  }

  /* تحميل سور محددة للكاش (للأوفلاين) */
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
            }).then(function () {
              done++;
            }).catch(function () {
              failed++;
            }).then(function () { if (onProgress) onProgress(done, list.length, failed); });
          });
        });
      }, Promise.resolve()).then(function () { return { done: done, failed: failed, total: list.length }; });
    });
  }

  window.SuraAudio = { url: url, bind: bind, play: play, stop: stop, download: download, reciter: RECITER };
})();
