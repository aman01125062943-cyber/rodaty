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

  function vpStyle2() {
    if (document.getElementById('vid-sub-css')) return;
    var st = document.createElement('style');
    st.id = 'vid-sub-css';
    st.textContent = [
      '.videos-subscribe{display:flex;align-items:center;justify-content:center;gap:8px;background:#c4302b;color:#fff;font-weight:900;font-size:15px;border-radius:14px;padding:12px 14px;margin:10px 0 4px;text-decoration:none}',
      '.videos-subscribe .vs-ic{background:#fff;color:#c4302b;border-radius:6px;width:22px;height:16px;display:inline-flex;align-items:center;justify-content:center;font-size:10px}'
    ].join('');
    document.head.appendChild(st);
  }
  /* الحلقة المتستضافة عندنا بتتفرّج جوّه التطبيق؛ اللي لسه على يوتيوب بتفتح زي الأول */
  function hosted(item) {
    return !!(item && typeof item.file === 'string' && item.file.trim());
  }
  function openVideo(item) {
    /* الحلقة بتتفرّج جوّه التطبيق دايمًا: ملف عندنا لو موجود، وإلا المشغّل المضمّن من قناتنا */
    markWatched(item.id);
    App.go('#/watch/' + encodeURIComponent(item.id));
    return;
  }



  /* ===== مشغّل الحلقة جوّه التطبيق: مفيش يوتيوب، مفيش إعلانات، مفيش مقترحات ===== */
  function watchStyle() {
    if (document.getElementById('watch-css')) return;
    var st = document.createElement('style');
    st.id = 'watch-css';
    st.textContent = [
      'body.watch-mode{background:#08251C}',
      'body.watch-mode::after{display:none}',
      'body.watch-mode #tabs{display:none}',
      'body.watch-mode #mascot-host{display:none}',
      'body.watch-mode{padding-bottom:0}',
      '.watch-screen{padding-bottom:28px}',
      '.watch-head{display:flex;align-items:center;gap:10px;margin:2px 0 10px}',
      '.watch-back{width:42px;height:42px;border-radius:14px;border:0;display:grid;place-items:center;background:rgba(255,255,255,.12);color:#F6F1E4;font-size:19px;cursor:pointer;flex:0 0 auto}',
      '.watch-title{margin:0;font-size:16px;font-weight:800;color:#F6F1E4;line-height:1.45;flex:1;min-width:0}',
      '.watch-stage{position:relative;background:#000;border-radius:18px;overflow:hidden;box-shadow:0 12px 30px rgba(0,0,0,.35)}',
      '.watch-stage video{display:block;width:100%;height:auto;max-height:70vh;background:#000;aspect-ratio:16/9}',
      '.watch-stage.is-frame{aspect-ratio:16/9}',
      '.watch-frame{position:absolute;inset:0;display:block;width:100%;height:100%;border:0;background:#000}',
      '.watch-meta{display:flex;align-items:center;gap:10px;margin:10px 2px 0;color:#CFE3D8;font-size:12.5px}',
      '.watch-meta .w-dur{background:rgba(255,255,255,.10);padding:4px 9px;border-radius:999px;white-space:nowrap}',
      '.watch-note{margin:10px 2px 0;font-size:12.5px;line-height:1.7;color:#A9C6B7}',
      '.watch-nav{display:flex;gap:10px;margin-top:16px;flex-wrap:wrap}',
      '.watch-nav button{flex:1 1 140px;border:0;border-radius:16px;padding:14px 12px;font:inherit;font-weight:800;font-size:14px;cursor:pointer;background:linear-gradient(160deg,#E9C877,#C79E4E);color:#0E3B2E}',
      '.watch-nav button[disabled]{opacity:.4;cursor:default}',
      '.watch-nav .w-ghost{background:rgba(255,255,255,.12);color:#F6F1E4}',
      '.watch-empty{margin-top:16px;padding:18px;border-radius:18px;background:rgba(255,255,255,.08);color:#F6F1E4;font-size:14px;line-height:1.8;text-align:center}'
    ].join('');
    document.head.appendChild(st);
  }

  function loadCatalog() {
    return fetch('videos.json?v=' + encodeURIComponent(window.ASSET_V || '1'), { credentials: 'same-origin' })
      .then(function (r) { if (!r.ok) throw Error('catalog'); return r.json(); })
      .then(function (items) {
        if (!Array.isArray(items)) throw Error('catalog');
        var seen = {};
        return items.filter(function (it) { if (!valid(it) || seen[it.id]) return false; seen[it.id] = 1; return true; });
      });
  }

  App.Screens.watch = function (id) {
    watchStyle();
    var s = el('section', 'screen watch-screen');
    var head = el('div', 'watch-head');
    var back = el('button', 'watch-back', '➜');
    back.type = 'button';
    back.setAttribute('aria-label', 'رجوع للحلقات');
    back.onclick = function () { App.go('#/videos'); };
    head.appendChild(back);
    var h = text('h1', 'watch-title', 'الحلقة');
    head.appendChild(h);
    s.appendChild(head);
    var body = el('div', 'watch-body');
    s.appendChild(body);

    loadCatalog().then(function (items) {
      var idx = -1;
      for (var i = 0; i < items.length; i++) if (items[i].id === id) idx = i;
      var item = idx >= 0 ? items[idx] : null;
      if (!item) {
        var empty = el('div', 'watch-empty', 'الحلقة مش موجودة هنا. ارجع للحلقات واختار واحدة تانية.');
        body.appendChild(empty);
        var b = el('button', 'watch-back', '↩');
        return;
      }
      h.textContent = item.title;
      var stage = el('div', 'watch-stage');
      if (!hosted(item)) {
        /* مشغّل مضمّن: youtube-nocookie (مفيش كوكيز قبل التشغيل) + rel=0 (مفيش مقترحات من قنوات تانية) + playsinline */
        var ifr = document.createElement('iframe');
        ifr.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(item.id) +
          '?rel=0&modestbranding=1&playsinline=1&color=white';
        ifr.setAttribute('title', item.title);
        ifr.setAttribute('allow', 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture');
        ifr.setAttribute('allowfullscreen', '');
        ifr.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        ifr.setAttribute('frameborder', '0');
        ifr.className = 'watch-frame';
        /* مقاس البداية بالبكسل قبل ما الإطار يتحمّل — يوتيوب بيقرا مقاس الإطار وقت التحميل */
        var stageW = Math.max(240, Math.min(window.innerWidth - 24, 560));
        var stageH = Math.round(stageW * 9 / 16);
        ifr.setAttribute('width', String(stageW));
        ifr.setAttribute('height', String(stageH));
        stage.className = 'watch-stage is-frame';
        stage.appendChild(ifr);
        body.appendChild(stage);
        var meta2 = el('div', 'watch-meta');
        var dur2 = text('span', 'w-dur', digits(item.duration));
        dur2.dir = 'ltr';
        meta2.appendChild(dur2);
        meta2.appendChild(text('span', 'w-from', 'حكايات عالم حمزة'));
        body.appendChild(meta2);
        body.appendChild(text('p', 'watch-note', 'الحلقة من قناتنا على يوتيوب، وبتتفرّج جوّه التطبيق — مفيش خروج لموقع تاني.'));
        var nav0 = el('div', 'watch-nav');
        var prev0 = el('button', 'w-ghost', 'الحلقة اللي قبلها');
        prev0.type = 'button';
        prev0.disabled = idx <= 0;
        prev0.onclick = function () { if (idx > 0) App.go('#/watch/' + encodeURIComponent(items[idx - 1].id)); };
        var next0 = el('button', 'w-next', 'الحلقة اللي بعدها');
        next0.type = 'button';
        next0.disabled = idx >= items.length - 1;
        next0.onclick = function () { if (idx < items.length - 1) App.go('#/watch/' + encodeURIComponent(items[idx + 1].id)); };
        var all0 = el('button', 'w-ghost', 'كل الحلقات');
        all0.type = 'button';
        all0.onclick = function () { App.go('#/videos'); };
        nav0.appendChild(prev0); nav0.appendChild(next0); nav0.appendChild(all0);
        body.appendChild(nav0);
        return;
      }
      var v = document.createElement('video');
      v.controls = true;
      v.playsInline = true;
      v.setAttribute('playsinline', '');
      v.setAttribute('webkit-playsinline', '');
      v.preload = 'metadata';
      v.setAttribute('controlsList', 'nodownload noplaybackrate');
      v.setAttribute('disablepictureinpicture', '');
      /* البوستر: صورتنا لو موجودة، وإلا صورة الحلقة من يوتيوب — صورة بس، مفيش مشغّل */
      var localPoster = 'img/thumbs/' + item.id + '.jpg?v=' + (window.ASSET_V || '1');
      v.setAttribute('poster', localPoster);
      (function () {
        var probe = new Image();
        probe.onerror = function () { v.setAttribute('poster', 'https://i.ytimg.com/vi/' + item.id + '/mqdefault.jpg'); };
        probe.src = localPoster;
      })();
      v.src = item.file;
      v.addEventListener('ended', function () { markWatched(item.id); });
      v.addEventListener('error', function () {
        if (v.dataset.failed) return;
        v.dataset.failed = '1';
        v.setAttribute('poster', '');
      });
      stage.appendChild(v);
      body.appendChild(stage);

      var meta = el('div', 'watch-meta');
      var dur = text('span', 'w-dur', digits(item.duration));
      dur.dir = 'ltr';
      meta.appendChild(dur);
      meta.appendChild(text('span', 'w-from', 'حكايات عالم حمزة'));
      body.appendChild(meta);
      body.appendChild(text('p', 'watch-note', 'الحلقة بتشتغل جوّه التطبيق — مفيش إعلانات ومفيش فيديوهات مقترحة. اتفرّج مع حد من أهلك.'));

      var nav = el('div', 'watch-nav');
      var prev = el('button', 'w-ghost', 'الحلقة اللي قبلها');
      prev.type = 'button';
      prev.disabled = idx <= 0;
      prev.onclick = function () { if (idx > 0) App.go('#/watch/' + encodeURIComponent(items[idx - 1].id)); };
      var next = el('button', 'w-next', 'الحلقة اللي بعدها');
      next.type = 'button';
      next.disabled = idx >= items.length - 1;
      next.onclick = function () { if (idx < items.length - 1) App.go('#/watch/' + encodeURIComponent(items[idx + 1].id)); };
      var all = el('button', 'w-ghost', 'كل الحلقات');
      all.type = 'button';
      all.onclick = function () { App.go('#/videos'); };
      nav.appendChild(prev); nav.appendChild(next); nav.appendChild(all);
      body.appendChild(nav);
      try { v.play().catch(function () {}); } catch (e) {}
    }).catch(function () {
      body.appendChild(el('div', 'watch-empty', 'الحلقة ما ظهرتش دلوقتي. جرّب تاني كمان شوية.'));
    });
    return s;
  };

  App.Screens.videos = function () {
    vpStyle2();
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
    var note = text('p', 'videos-note', 'الحلقات بتتفرّج جوّه التطبيق من قناتنا على يوتيوب.');
    s.appendChild(note);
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
      var allHosted = items.every(hosted);
      if (allHosted) note.textContent = 'الحلقات بتشتغل جوّه التطبيق — مفيش إعلانات ومفيش فيديوهات مقترحة.';
      else note.textContent = 'الحلقات بتتفرّج جوّه التطبيق من قناتنا على يوتيوب.';
      items.forEach(function (item) {
        var seen = watched(item.id);
        var card = el('button', 'video-card' + (seen ? ' seen' : ''));
        card.type = 'button';
        card.setAttribute('aria-label', item.title + '، ' + digits(item.duration) +
          (seen ? '، اتفرجت عليها' : '، جديدة') + (hosted(item) ? '، تتفرّج جوّه التطبيق' : '، تفتح على يوتيوب'));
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
