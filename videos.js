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
    close.onclick = function () { overlay.remove(); };
    head.appendChild(close);
    box.appendChild(head);
    var frame = el('div', 'vp-frame');
    var ifr = document.createElement('iframe');
    ifr.src = 'https://www.youtube.com/embed/' + item.id + '?autoplay=1&rel=0&playsinline=1';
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
    overlay.onclick = function (ev) { if (ev.target === overlay) overlay.remove(); };
    document.body.appendChild(overlay);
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
