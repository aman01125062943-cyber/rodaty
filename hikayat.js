/* عالم حمزة — قسم «حكايات قرآنية»
   حلقة → مشاهد مصوّرة + سطر واحد + صوت راوي.
   الصور من الاستوديو: assets/hikayat/<story>/<n>.webp — ولحد ما توصل بنعرض مكانها.
   أي نص قرآني/حديث بيتحط في quran.text وبيقف عند بوابة المراجعة (review.status='approved'). */
(function () {
  var ART = 'assets/hikayat/';
  var H = [
    { id: 'nuh', title: 'سفينة نوح', emoji: '🚢', color: '#4FA3D1', value: 'الصبر والرحمة', soon: false,
      scenes: [
        { c: 'نُوح بيدعي قومه بالرفق وبيفضل يستنى' },
        { c: 'بنى السفينة… والحيوانات جاية تسكن فيها' },
        { c: 'المية عِلِت والسفينة مشيت بأمان' },
        { c: 'الحمامة رجعت بغصن زيتون' }
      ] },
    { id: 'fil', title: 'أصحاب الفيل', emoji: '🐘', color: '#E8A33D', value: 'الله يحمي بيته', soon: false,
      scenes: [
        { c: 'جيش الفيل جاي يهدّ البيت' },
        { c: 'طير جاي من البحر بحجارة' },
        { c: 'البيت فضل مكانه زي ما هو' }
      ] },
    { id: 'yunus', title: 'يونس والحوت', emoji: '🐋', color: '#2E9E7E', value: 'الدعاء وقت الخوف', soon: false,
      scenes: [
        { c: 'يونس ركب السفينة مع الناس' },
        { c: 'الحوت التقمه' },
        { c: 'في الظلمة دعا ربنا' },
        { c: 'ربنا نجّاه ورجع لأهله' }
      ] },
    { id: 'musa', title: 'موسى واليم', emoji: '🌊', color: '#6A8FD6', value: 'الثقة بالله', soon: false,
      scenes: [
        { c: 'موسى وقومه وقفوا قصاد البحر' },
        { c: 'ربنا أمره يضرب البحر بعصاه' },
        { c: 'الطريق فتح… ومشوا بأمان' }
      ] },
    { id: 'naml', title: 'سليمان والنملة', emoji: '🐜', color: '#B07AD6', value: 'الرفق بالضعيف', soon: false,
      scenes: [
        { c: 'جيش سليمان ماشي في طريقه' },
        { c: 'النملة نادت على صحابها يدخلوا بيوتهم' },
        { c: 'سليمان ابتسم وشكر ربنا' }
      ] },
    { id: 'kahf', title: 'أصحاب الكهف', emoji: '🕯️', color: '#8A7461', value: 'الثبات على الإيمان', soon: true,
      scenes: [
        { c: 'فتية آمنوا بربهم' },
        { c: 'دخلوا الكهف وربنا حفظهم' },
        { c: 'ناموا سنين وصحوا على خير' }
      ] }
  ];
  /* المراجعة الدينية: pending = ممنوع يظهر أي نص قرآني، approved = يظهر */
  H.forEach(function (h) { h.quran = { text: '', ref: '', status: 'pending' }; });

  var CSS = ''
    + '.hk-grid{display:grid;gap:11px}'
    + '.hk-card{display:flex;gap:10px;align-items:center;background:#FFFDF7;border:1px solid #F0E4D0;border-radius:20px;box-shadow:0 4px 0 #EFE3CF;padding:9px;text-decoration:none;color:inherit}'
    + '.hk-art{width:86px;height:86px;border-radius:14px;flex:0 0 auto;display:grid;place-items:center;font-size:34px;position:relative;overflow:hidden}'
    + '.hk-art img{width:100%;height:100%;object-fit:cover;display:block}'
    + '.hk-art .ph{font-size:9px;font-weight:800;color:#fff;position:absolute;bottom:3px;left:0;right:0;text-align:center;opacity:.9}'
    + '.hk-t{font-size:16.5px;font-weight:900;color:#3E3226}'
    + '.hk-m{font-size:12px;font-weight:800;color:#8A7461;margin-top:3px}'
    + '.hk-chip{display:inline-block;font-size:11px;font-weight:900;border-radius:999px;padding:3px 9px;margin-top:5px;background:#D8F3E5;color:#12795C}'
    + '.hk-card.is-soon{opacity:.62;filter:grayscale(.85)}'
    + '.hk-card.is-soon .hk-chip{background:#E8E1D6;color:#6B5B4B}'
    + '.hk-lock{font-size:15px}'
    + '.hk-hero{width:100%;aspect-ratio:4/3;border-radius:20px;overflow:hidden;display:grid;place-items:center;font-size:64px;position:relative;margin:2px 0 12px}'
    + '.hk-hero img{width:100%;height:100%;object-fit:cover}'
    + '.hk-hero .ph{position:absolute;bottom:8px;right:10px;font-size:9.5px;font-weight:800;color:#fff;opacity:.9}'
    + '.hk-meta{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}'
    + '.hk-meta span{background:#FFF3DC;color:#7A5A1E;border-radius:999px;padding:5px 11px;font-size:12px;font-weight:900}'
    + '.hk-row{display:flex;gap:9px;align-items:center;background:#FFFDF7;border:1px solid #F0E4D0;border-radius:16px;padding:7px;margin-bottom:8px;text-decoration:none;color:inherit}'
    + '.hk-n{width:24px;height:24px;border-radius:50%;background:#2E9E7E;color:#fff;font-size:12px;font-weight:900;display:grid;place-items:center;flex:0 0 auto}'
    + '.hk-tx{font-size:13.5px;font-weight:800;color:#4A3A2C;line-height:1.35}'
    + '.hk-scene{position:relative;margin:-4px -4px 0;border-radius:22px;overflow:hidden;background:#EAF6FB;aspect-ratio:3/4;max-height:54vh;display:grid;place-items:center;font-size:110px}'
    + '.hk-scene img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}'
    + '.hk-scene .ph{position:absolute;top:10px;left:10px;background:#00000066;color:#fff;font-size:9.5px;font-weight:800;border-radius:999px;padding:4px 10px}'
    + '.hk-cap{margin:12px 0 8px;background:#FFFDF7;border-radius:18px;padding:13px 14px;box-shadow:0 4px 0 #EFE3CF;font-size:17px;font-weight:900;color:#3E3226;line-height:1.55;text-align:center}'
    + '.hk-dots{display:flex;gap:7px;justify-content:center;margin:6px 0 10px}'
    + '.hk-dots i{width:9px;height:9px;border-radius:50%;background:#00000022;display:block}'
    + '.hk-dots i.on{background:#12A08A;width:22px;border-radius:99px}'
    + '.hk-ctl{display:flex;gap:10px;align-items:center}'
    + '.hk-ctl a,.hk-ctl button{flex:1;min-height:56px;border-radius:16px;border:0;background:#FFFDF7;box-shadow:0 4px 0 #E3D6BF;display:grid;place-items:center;font:900 20px inherit;color:#3E3226;text-decoration:none;cursor:pointer}'
    + '.hk-ctl .play{flex:2;background:#F5B731;color:#6B4300}';
  function injectCSS() {
    if (document.getElementById('hk-css')) return;
    var st = document.createElement('style'); st.id = 'hk-css'; st.textContent = CSS;
    document.head.appendChild(st);
  }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function secs(h) { return h.scenes.length * 15; }
  function dur(h) { var s = secs(h); return s >= 60 ? (Math.floor(s / 60) ? ar(Math.floor(s / 60)) + ' دقيقة' + (s % 60 ? ' و' + ar(s % 60) + ' ثانية' : '') : ar(s) + ' ثانية') : ar(s) + ' ثانية'; }
  function find(id) { return H.filter(function (x) { return x.id === id; })[0] || null; }

  /* مكان الرسم: بنجرّب ملف الاستوديو، ولو مش موجود بنكتب إنه مكان صورة */
  function art(box, story, idx, label) {
    var img = document.createElement('img');
    img.alt = ''; img.loading = 'lazy';
    img.onerror = function () { img.remove(); var p = el('span', 'ph', label || 'مكان صورة الاستوديو'); box.appendChild(p); };
    img.src = ART + story + '/' + idx + '.webp';
    box.appendChild(img);
  }

  App.Screens.hikayat = function () {
    injectCSS();
    var s = el('section', 'screen');
    s.appendChild(el('h1', 'page-title', 'حكايات قرآنية'));
    s.appendChild(el('p', 'sub', 'ست حكايات من القرآن — مشاهد مصوّرة وصوت راوي'));
    var g = el('div', 'hk-grid');
    H.forEach(function (h) {
      var a = el(h.soon ? 'div' : 'a', 'hk-card' + (h.soon ? ' is-soon' : ''));
      if (!h.soon) a.href = '#/hikayat/' + h.id;
      var ar1 = el('div', 'hk-art'); ar1.style.background = 'linear-gradient(160deg,' + h.color + ',' + h.color + 'cc)';
      ar1.appendChild(document.createTextNode(h.emoji));
      art(ar1, h.id, 0, 'مكان صورة الاستوديو');
      var ct = el('div');
      ct.appendChild(el('div', 'hk-t', h.title));
      ct.appendChild(el('div', 'hk-m', ar(h.scenes.length) + ' مشاهد · ' + dur(h)));
      ct.appendChild(el('span', 'hk-chip', h.soon ? '🔒 قريبًا' : 'متاحة'));
      a.appendChild(ar1); a.appendChild(ct);
      g.appendChild(a);
    });
    s.appendChild(g);
    return s;
  };

  App.Screens.hikayatEp = function (id) {
    injectCSS();
    var h = find(id);
    var s = el('section', 'screen');
    if (!h) { s.appendChild(el('h1', 'page-title', 'الحكاية مش موجودة')); return s; }
    var hero = el('div', 'hk-hero'); hero.style.background = 'linear-gradient(160deg,' + h.color + ',' + h.color + 'cc)';
    hero.appendChild(document.createTextNode(h.emoji));
    art(hero, h.id, 0, 'مكان صورة الاستوديو · الغلاف');
    s.appendChild(hero);
    s.appendChild(el('h1', 'page-title', h.title));
    var m = el('div', 'hk-meta');
    m.appendChild(el('span', null, ar(h.scenes.length) + ' مشاهد'));
    m.appendChild(el('span', null, dur(h)));
    m.appendChild(el('span', null, 'صوت راوي'));
    s.appendChild(m);
    h.scenes.forEach(function (sc, i) {
      var r = el('a', 'hk-row'); r.href = '#/hikayat/' + h.id + '/' + (i + 1);
      r.appendChild(el('div', 'hk-n', ar(i + 1)));
      r.appendChild(el('div', 'hk-tx', sc.c));
      s.appendChild(r);
    });
    var go = el('a', 'btn teal wide', '▶ اسمع الحكاية');
    go.href = '#/hikayat/' + h.id + '/1';
    go.style.marginTop = '10px';
    s.appendChild(go);
    return s;
  };

  App.Screens.hikayatScene = function (id, n) {
    injectCSS();
    var h = find(id);
    var s = el('section', 'screen');
    if (!h) { s.appendChild(el('h1', 'page-title', 'الحكاية مش موجودة')); return s; }
    var i = Math.max(1, Math.min(h.scenes.length, +n || 1));
    var sc = h.scenes[i - 1];
    s.appendChild(el('h1', 'page-title', h.title + ' · مشهد ' + ar(i)));
    var box = el('div', 'hk-scene'); box.style.background = 'linear-gradient(160deg,' + h.color + ',' + h.color + 'cc)';
    box.appendChild(document.createTextNode(h.emoji));
    art(box, h.id, i, 'مكان صورة الاستوديو — مشهد ' + ar(i) + ' من ' + ar(h.scenes.length));
    s.appendChild(box);
    s.appendChild(el('div', 'hk-cap', sc.c));
    var dots = el('div', 'hk-dots');
    h.scenes.forEach(function (_, k) { dots.appendChild(el('i', k + 1 === i ? 'on' : '')); });
    s.appendChild(dots);
    var ctl = el('div', 'hk-ctl');
    var prev = el(i > 1 ? 'a' : 'span', null, '›'); if (i > 1) prev.href = '#/hikayat/' + h.id + '/' + (i - 1);
    var play = el('button', 'play', '▶ اسمع');
    play.type = 'button';
    play.onclick = function () { play.textContent = 'الصوت لسه من الاستوديو'; };
    var next = el(i < h.scenes.length ? 'a' : 'span', null, '‹'); if (i < h.scenes.length) next.href = '#/hikayat/' + h.id + '/' + (i + 1);
    ctl.appendChild(prev); ctl.appendChild(play); ctl.appendChild(next);
    s.appendChild(ctl);
    return s;
  };

  /* كارت الدخول: في تاب «فيديوهات» (مفيش تاب سادس) + كارت صغير في الرئيسية */
  function entryCard() {
    var a = el('a', 'hk-card');
    a.href = '#/hikayat';
    a.style.marginTop = '10px';
    var art1 = el('div', 'hk-art');
    art1.style.background = 'linear-gradient(160deg,#4FA3D1,#8FD3F4)';
    art1.appendChild(document.createTextNode('📖'));
    var ct = el('div');
    ct.appendChild(el('div', 'hk-t', 'حكايات قرآنية'));
    ct.appendChild(el('div', 'hk-m', 'ست حكايات · مشاهد وصوت راوي'));
    ct.appendChild(el('span', 'hk-chip', 'جديد'));
    a.appendChild(art1); a.appendChild(ct);
    return a;
  }
  function hook(name) {
    var orig = App.Screens[name];
    if (!orig || orig.__hk) return;
    App.Screens[name] = function () {
      var s = orig.apply(App.Screens, arguments);
      try { injectCSS(); s.insertBefore(entryCard(), s.firstChild && s.firstChild.nextSibling ? s.firstChild.nextSibling : null); } catch (e) {}
      return s;
    };
    App.Screens[name].__hk = true;
  }
  hook('videos');

  window.HIKAYAT = H;
})();
