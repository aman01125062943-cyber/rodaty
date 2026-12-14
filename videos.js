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
  function openVideo(item) {
    markWatched(item.id);
    var cards = document.querySelectorAll('.video-card');
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].querySelector('.video-title') && cards[i].querySelector('.video-title').textContent === item.title) {
        cards[i].classList.add('seen');
        var st = cards[i].querySelector('.va-state');
        if (st) { st.textContent = '✔ اتفرجت'; st.className = 'va-state is-seen'; }
      }
    }
    var a = document.createElement('a');
    a.href = 'https://www.youtube.com/watch?v=' + encodeURIComponent(item.id);
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  App.Screens.videos = function () {
    vpStyle2();
    var s = el('section', 'screen videos-screen');
    var intro = el('header', 'videos-intro');
    intro.appendChild(text('p', 'videos-kicker', 'حكايات عالم حمزة'));
    intro.appendChild(text('h1', 'page-title', 'فيديوهات'));
    intro.appendChild(text('p', 'videos-sub', 'اختار حلقة واتفرّج عليها مع حد من أهلك.'));
    s.appendChild(intro);
    var sub = el('a', 'videos-subscribe',
      '<span class="vs-ic" aria-hidden="true">▶</span> اشترك في القناة');
    sub.href = 'https://www.youtube.com/channel/UC1ttJf-3zrjQTsKtXjKQWPA?sub_confirmation=1';
    sub.target = '_blank';
    sub.rel = 'noopener noreferrer';
    s.appendChild(sub);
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
          (seen ? '، اتفرجت عليها' : '، جديدة') + '، تفتح على يوتيوب');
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
