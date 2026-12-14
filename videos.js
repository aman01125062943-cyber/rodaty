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
        var card = el('a', 'video-card');
        card.href = item.url;
        card.target = '_blank';
        card.rel = 'noopener noreferrer';
        card.setAttribute('aria-label', item.title + '، ' + digits(item.duration) + '، يفتح على يوتيوب في تبويب جديد');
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
        /* mqdefault نسبة 16:9 من غير الأشرطة السودة اللي في hqdefault */
        img.src = 'https://i.ytimg.com/vi/' + item.id + '/mqdefault.jpg';
        art.appendChild(img);
        var time = text('span', 'video-time', digits(item.duration));
        time.dir = 'ltr';
        art.appendChild(time);
        card.appendChild(art);
        card.appendChild(text('h2', 'video-title', item.title));
        grid.appendChild(card);
      });
      status.hidden = true;
    }).catch(function () {
      status.textContent = navigator.onLine ? 'الحلقات ما ظهرتش دلوقتي. جرّب تاني كمان شوية.' : 'النت مش متوصل. أول ما يرجع افتح الفيديوهات تاني.';
    });
    return s;
  };
})();
