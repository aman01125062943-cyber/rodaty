/* عالم حمزة: كتالوج القناة، من غير مشغّل مضمّن أو تشغيل تلقائي. */
(function () {
  'use strict';
  var el = App.el;
  var urlBase = 'https://www.youtube.com/watch?v=';
  function digits(text) { return text.replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function text(tag, cls, content) {
    var node = el(tag, cls);
    node.textContent = content;
    return node;
  }
  function valid(item) {
    return item && typeof item.id === 'string' && /^[A-Za-z0-9_-]{11}$/.test(item.id) &&
      typeof item.title === 'string' && !!item.title.trim() && typeof item.duration === 'string' &&
      /^(?:\d{1,2}:)?\d{1,2}:[0-5]\d$/.test(item.duration) && item.url === urlBase + item.id;
  }
  /* ---------- «جديد» ولا «اتفرجت» — محلي على الجهاز بس ---------- */
  var SEEN_KEY = 'hamza.seen.v1';
  function seenList() {
    try { var raw = localStorage.getItem(SEEN_KEY); var a = raw ? JSON.parse(raw) : []; return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function watched(id) { return seenList().indexOf(id) >= 0; }
  function markWatched(id) {
    try {
      var a = seenList();
      if (a.indexOf(id) < 0) { a.push(id); localStorage.setItem(SEEN_KEY, JSON.stringify(a.slice(-200))); }
    } catch (e) {}
  }

  /* ---------- التشغيل جوّه التطبيق، ولو الإيمبد مش متاح: تطبيق يوتيوب وبعده الويب ---------- */
  function youtubeAppUrl(id) {
    var ua = navigator.userAgent || '';
    if (/Android/i.test(ua)) return 'vnd.youtube:' + id;
    if (/iPhone|iPad|iPod/i.test(ua)) return 'youtube://watch?v=' + id;
    return 'https://www.youtube.com/watch?v=' + id;
  }
  /* ---------- أفقي على طول الشاشة: fullscreen + قفل الاتجاه، ولو مش مدعوم ندوّر بـCSS ---------- */
  function vpStyle() {
    if (document.getElementById('vp-fs-css')) return;
    var st = document.createElement('style');
    st.id = 'vp-fs-css';
    st.textContent = [
      '.vp-overlay.vp-rot{position:fixed;inset:0;z-index:99999;background:#000}',
      '.vp-overlay.vp-rot .vp-box{position:fixed;top:50%;left:50%;width:100vh;height:100vw;max-width:none;max-height:none;padding:0;margin:0;border-radius:0;transform:translate(-50%,-50%) rotate(90deg);overflow:hidden;background:#000}',
      '.vp-overlay.vp-rot .vp-head,.vp-overlay.vp-rot .vp-open{display:none}',
      '.vp-overlay.vp-rot .vp-frame{height:100%;width:100%;margin:0;border-radius:0}',
      '.vp-overlay.vp-rot iframe{height:100%;width:100%}',
      '.vp-slow{position:absolute;inset-inline:0;bottom:0;background:rgba(0,0,0,.72);color:#fff;font-size:13px;padding:10px 12px;text-align:center}',
      '.vp-slow a{color:#ffd75e;font-weight:800;text-decoration:underline}',
      '.vp-exit{position:fixed;top:10px;left:10px;z-index:100000;width:44px;height:44px;border-radius:50%;border:0;background:rgba(0,0,0,.62);color:#fff;font-size:20px;font-weight:700;display:none;align-items:center;justify-content:center}',
      '.vp-overlay.vp-rot .vp-exit,.vp-overlay.vp-fs .vp-exit{display:flex}'
    ].join('');
    document.head.appendChild(st);
  }

  function leaveFullscreen(overlay) {
    try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {}
    try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {}); } catch (e) {}
    if (overlay) { overlay.classList.remove('vp-rot', 'vp-fs'); }
  }

  function goLandscape(overlay, box) {
    /* الدوران بـCSS للحالات اللي مش فيها fullscreen بس (iOS) — مش ندوّر شاشة كاملة */
    var fallback = function () { try { if (!document.fullscreenElement) overlay.classList.add('vp-rot'); } catch (e) {} };
    var lockIt = function () {
      try {
        if (screen.orientation && screen.orientation.lock) {
          var pr = screen.orientation.lock('landscape');
          if (pr && pr.catch) pr.catch(fallback);
        } else { fallback(); }
      } catch (e) { fallback(); }
    };
    try {
      if (box.requestFullscreen) {
        var p = box.requestFullscreen();
        if (p && p.then) p.then(function () { overlay.classList.add('vp-fs'); lockIt(); }, function () { overlay.classList.remove('vp-fs'); fallback(); });
        else { overlay.classList.add('vp-fs'); lockIt(); }
      } else { fallback(); }
    } catch (e) { fallback(); }
  }

  function openVideo(item) {
    markWatched(item.id);
    var overlay = document.getElementById('video-player');
    if (overlay) overlay.remove();
    overlay = el('div', 'vp-overlay');
    overlay.id = 'video-player';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    var box = el('div', 'vp-box');
    var head = el('div', 'vp-head');
    head.appendChild(text('span', 'vp-t', item.title));
    var close = el('button', 'vp-close', '✕');
    close.type = 'button';
    close.setAttribute('aria-label', 'اقفل');
    head.appendChild(close);
    box.appendChild(head);
    var frame = el('div', 'vp-frame');
    var ifr = document.createElement('iframe');
    /* nocookie بيقلّل فحص البوت، و enablejsapi + origin بيخلّوا المشغّل يبعت إشارة «جاهز» */
    ifr.src = 'https://www.youtube-nocookie.com/embed/' + item.id +
      '?autoplay=1&rel=0&playsinline=1&enablejsapi=1&origin=' + encodeURIComponent(location.origin);
    ifr.title = item.title;
    ifr.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen';
    ifr.setAttribute('allowfullscreen', '');
    /* يوتيوب بيرفض التشغيل (Error 153) لو الـiframe مش باعت Referer — لازم strict-origin */
    ifr.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    frame.appendChild(ifr);
    box.appendChild(frame);
    var open = el('a', 'vp-open', 'افتح على يوتيوب');
    open.href = youtubeAppUrl(item.id);
    open.rel = 'noopener noreferrer';
    open.onclick = function () {
      /* لو التطبيق مش متاح، المتصفح بيرجع للويب */
      setTimeout(function () {
        try { window.open('https://www.youtube.com/watch?v=' + item.id, '_blank', 'noopener'); } catch (e) {}
      }, 900);
    };
    box.appendChild(open);
    overlay.appendChild(box);
    var exitBtn = el('button', 'vp-exit', '✕');
    exitBtn.type = 'button';
    exitBtn.setAttribute('aria-label', 'اقفل الفيديو');
    overlay.appendChild(exitBtn);
    var shut = function () {
      leaveFullscreen(overlay);
      if (typeof cleanup === 'function') cleanup();
      overlay.remove();
    };
    exitBtn.onclick = shut;
    close.onclick = shut;
    overlay.onclick = function (ev) { if (ev.target === overlay) shut(); };
    document.body.appendChild(overlay);
    vpStyle();
    /* أول ما الفيديو يفتح: أفقي على طول الشاشة (ولو المتصفح رفض، بيفضل جوه الصفحة عادي) */
    goLandscape(overlay, box);
    /* لو المشغّل مابلّغش إنه جاهز في ٦ ثواني: رسالة ولينك مباشر بدل شاشة سودة */
    var ready = false;
    function onMsg(ev) {
      try {
        if (!/youtube(-nocookie)?\.com$/.test(new URL(ev.origin).hostname.replace(/^www\./, ''))) return;
        var d = typeof ev.data === 'string' ? ev.data : '';
        if (/onReady|"event":"onReady"|infoDelivery|playerState/.test(d)) ready = true;
      } catch (e) {}
    }
    window.addEventListener('message', onMsg);
    var wd = setTimeout(function () {
      if (ready || !document.body.contains(overlay)) return;
      var fb = el('div', 'vp-slow');
      fb.appendChild(text('span', null, 'الفيديو مش فاتح؟ '));
      var a = el('a', null, 'افتحه على يوتيوب');
      a.href = 'https://www.youtube.com/watch?v=' + item.id;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      fb.appendChild(a);
      box.appendChild(fb);
    }, 6000);
    var cleanup = function () { clearTimeout(wd); window.removeEventListener('message', onMsg); };
    document.addEventListener('fullscreenchange', function onFs() {
      if (!document.fullscreenElement) {
        overlay.classList.remove('vp-fs');
        if (!overlay.classList.contains('vp-rot')) {
          try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {}
        }
      }
      if (!document.body.contains(overlay)) document.removeEventListener('fullscreenchange', onFs);
    });
    /* الحالة بتتغيّر على الكارت من غير ما نعيد رسم الشاشة */
    var cards = document.querySelectorAll('.video-card');
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].querySelector('.video-title') && cards[i].querySelector('.video-title').textContent === item.title) {
        cards[i].classList.add('seen');
        var st = cards[i].querySelector('.va-state');
        if (st) { st.textContent = '✔ اتفرجت'; st.className = 'va-state is-seen'; }
      }
    }
  }

  App.Screens.videos = function () {
    var s = el('section', 'screen videos-screen');
    var intro = el('header', 'videos-intro');
    intro.appendChild(text('p', 'videos-kicker', 'حكايات عالم حمزة'));
    intro.appendChild(text('h1', 'page-title', 'فيديوهات'));
    intro.appendChild(text('p', 'videos-sub', 'اختار حلقة واتفرّج عليها مع حد من أهلك.'));
    s.appendChild(intro);
    var status = text('p', 'videos-status', 'بنجهّز الحلقات…');
    status.setAttribute('role', 'status');
    s.appendChild(status);
    var grid = el('div', 'videos-grid');
    grid.setAttribute('aria-label', 'حلقات عالم حمزة');
    s.appendChild(grid);
    s.appendChild(text('p', 'videos-note', 'الحلقات بتفتح في تبويب جديد على يوتيوب وبتحتاج إنترنت. يوتيوب ممكن يعرض إعلانات أو فيديوهات مقترحة.'));
    fetch('videos.json?v=' + encodeURIComponent(window.ASSET_V || '1'), {credentials:'same-origin'}).then(function (res) {
      if (!res.ok) throw Error('catalog unavailable');
      return res.json();
    }).then(function (items) {
      if (!Array.isArray(items)) throw Error('invalid catalog');
      var seen = new Set();
      items = items.filter(function (item) {
        if (!valid(item) || seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      });
      if (!items.length) {
        status.textContent = 'لسه مفيش حلقات هنا. ارجع بصّ علينا بعدين!';
        return;
      }
      items.forEach(function (item) {
        var seen = watched(item.id);
        var card = el('button', 'video-card' + (seen ? ' seen' : ''));
        card.type = 'button';
        card.setAttribute('aria-label', item.title + '، ' + digits(item.duration) +
          (seen ? '، اتفرجت عليها' : '، جديدة') + '، تشتغل جوّه التطبيق');
        var art = el('div', 'video-art');
        var placeholder = text('span', 'video-play', '▶');
        placeholder.setAttribute('aria-hidden', 'true');
        art.appendChild(placeholder);
        var img = el('img', 'video-thumb');
        img.alt = '';
        img.crossOrigin = 'anonymous';
        img.referrerPolicy = 'no-referrer';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.addEventListener('error', function () { img.remove(); }, {once:true});
        /* صورة موحّدة لكل الحلقات: نفس القص ونفس المقاس — ولو مش موجودة نرجع لصورة يوتيوب */
        img.src = 'img/thumbs/' + item.id + '.jpg?v=' + (window.ASSET_V || '1');
        img.addEventListener('error', function () {
          img.src = 'https://i.ytimg.com/vi/' + item.id + '/mqdefault.jpg';
        }, {once: true});
        art.appendChild(img);
        /* شعارنا في ركن واحد لكل الكروت، وشارة الحالة في الركن التاني */
        art.appendChild(text('span', 'va-logo', 'عالم حمزة'));
        var st = text('span', 'va-state ' + (seen ? 'is-seen' : 'is-new'), seen ? '✔ اتفرجت' : 'جديد');
        art.appendChild(st);
        var time = text('span', 'video-time', digits(item.duration));
        time.dir = 'ltr';
        art.appendChild(time);
        card.appendChild(art);
        card.appendChild(text('h2', 'video-title', item.title));
        card.onclick = function () { openVideo(item); };
        grid.appendChild(card);
      });
      status.hidden = true;
    }).catch(function () {
      status.textContent = navigator.onLine ? 'الحلقات ما ظهرتش دلوقتي. جرّب تاني كمان شوية.' : 'النت مش متوصل. أول ما يرجع افتح الفيديوهات تاني.';
    });
    return s;
  };
})();
