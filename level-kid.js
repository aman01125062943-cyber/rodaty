/* عالم حمزة — شخصية المستوى اللي بتشجّع (منفصلة عن ماسكوت «نجّوم»)
   تمهيدي → تسنيم · KG1 → سجدة · KG2 → حمزة
   بتظهر وقت المدح بس: فيد إن → بتتكلم → ٣ ثواني → فيد أوت. الحافة، مش في النص. */
(function () {
  var SPR = {
    pre: 'assets/puppet/school/tasneem-512.webp',
    kg1: 'assets/puppet/school/sajda-512.webp',
    kg2: 'assets/puppet/school/hamza-512.webp'
  };
  var VOICE = { pre: 'tasneem', kg1: 'sagda', kg2: 'hamza' };
  var USE_CHARACTER_VOICE = false;   /* لما تسجيلات الأصوات توصل: true */
  var box = null, bub = null, hideT = null;

  function level() {
    /* ١) الدرس المفتوح نفسه هو الأدق (المسار فيه مستوى الدرس) */
    try {
      var h = String(location.hash || '');
      if (/\/dars\/kg2[-/]/.test(h) || /kg2/i.test(h)) return 'kg2';
      if (/\/dars\/kg1[-/]/.test(h) || /kg1/i.test(h)) return 'kg1';
      if (/\/dars\/pre[-/]/.test(h) || /\/dars\/pre/i.test(h)) return 'pre';
    } catch (e) {}
    /* ٢) بعد كده المستوى الحالي في حالة التطبيق */
    try {
      var st = (window.App && App.state) || {};
      var lv = String(st.curLevel || st.level || '').toLowerCase();
      if (/kg2/.test(lv)) return 'kg2';
      if (/kg1/.test(lv)) return 'kg1';
      if (/pre|تمهيد/.test(lv)) return 'pre';
    } catch (e) {}
    return 'pre';
  }
  function place() {
    if (!box) return;
    var vw = window.innerWidth, vh = window.innerHeight;
    var mic = document.querySelector('.mic-round');
    var mr = mic ? mic.getBoundingClientRect() : null;
    if (vw < 380) {
      box.style.width = '64px'; box.style.height = '86px';
      var top = mr ? Math.max(70, mr.top + mr.height / 2 - 43) : vh - 220;
      box.style.left = '6px'; box.style.top = Math.round(top) + 'px'; box.style.bottom = 'auto';
    } else {
      box.style.width = '84px'; box.style.height = '112px';
      box.style.left = '8px'; box.style.bottom = '108px'; box.style.top = 'auto';
    }
  }
  function ensure() {
    if (!bub) {
      bub = document.createElement('div');
      bub.className = 'lk-bubble';
      bub.setAttribute('role', 'status');
      document.body.appendChild(bub);
    }
    if (box) return box;
    box = document.createElement('img');
    box.className = 'level-kid';
    box.alt = ''; box.setAttribute('aria-hidden', 'true');
    document.body.appendChild(box);
    return box;
  }
  /* الفقاعة بتتحط جنب الشخصية في أول مكان فاضي فعلًا — مش توست عائم */
  function blockers() {
    var sel = ['.steps-next', '.mic-round', '.mic-skip', '#tabs', 'header', '.mic-card', '.blk-kid', '.sa-ch', '.pre-ill'];
    var out = [];
    sel.forEach(function (q) {
      Array.prototype.forEach.call(document.querySelectorAll(q), function (e) {
        if (!e.offsetParent && q !== 'header') return;
        var r = e.getBoundingClientRect();
        if (r.width > 4 && r.height > 4) out.push(r);
      });
    });
    return out;
  }
  function hits(r, list) {
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      var ox = Math.min(r.right, b.right) - Math.max(r.left, b.left);
      var oy = Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top);
      if (ox > 2 && oy > 2) return true;
    }
    return false;
  }
  function placeBubble() {
    if (!box || !bub) return;
    var r = box.getBoundingClientRect();
    var vw = window.innerWidth, vh = window.innerHeight;
    bub.classList.remove('on-side', 'on-top', 'on-bottom');
    bub.style.left = '0px'; bub.style.top = '0px'; bub.style.bottom = 'auto';
    var bw = bub.offsetWidth, bh = bub.offsetHeight || 34;
    var list = blockers();
    var cands = [
      { cls: 'on-top',    left: r.left,            top: r.top - bh - 10 },
      { cls: 'on-side',   left: r.right + 10,      top: r.top + r.height / 2 - bh / 2 },
      { cls: 'on-bottom', left: r.left,            top: r.bottom + 10 },
      { cls: 'on-side',   left: r.right + 10,      top: r.bottom - bh - 6 }
    ];
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i];
      var box4 = { left: c.left, top: c.top, right: c.left + bw, bottom: c.top + bh, width: bw, height: bh };
      var inView = box4.left >= 4 && box4.right <= vw - 4 && box4.top >= 4 && box4.bottom <= vh - 4;
      if (inView && !hits(box4, list)) {
        bub.classList.add(c.cls);
        bub.style.left = Math.round(c.left) + 'px';
        bub.style.top = Math.round(c.top) + 'px';
        return;
      }
    }
    /* مفيش مكان فاضي: نجرب فوق برضه (أحسن من مفيش) */
    bub.classList.add('on-top');
    bub.style.left = Math.round(Math.max(4, Math.min(r.left, vw - bw - 4))) + 'px';
    bub.style.top = Math.round(Math.max(4, r.top - bh - 10)) + 'px';
  }
  function show(opts) {
    var lv = level(), el = ensure();
    el.src = SPR[lv];
    place();
    if (USE_CHARACTER_VOICE) {
      var idx = (opts && opts.n) || 1;
      try { if (window.Voice) Voice.play('praise-' + idx + '-' + VOICE[lv]); } catch (e) {}
    }
    if (bub) { bub.textContent = (opts && opts.text) || ''; bub.classList.add('is-on'); }
    el.classList.add('is-on');
    setTimeout(placeBubble, 20);
    clearTimeout(hideT);
    hideT = setTimeout(function () {
      el.classList.remove('is-on');
      if (bub) bub.classList.remove('is-on');
    }, 3000);
  }
  function hide() { if (box) box.classList.remove('is-on'); if (bub) bub.classList.remove('is-on'); clearTimeout(hideT); }

  /* في الألعاب: حضور صغير ثابت في الحافة، وما بيلمسش أي زرار (pointer-events:none) */
  function park() {
    var el = ensure();
    el.src = SPR[level()];
    el.classList.add('is-parked');
  }
  function unpark() { if (box) box.classList.remove('is-parked'); }
  function syncMode() {
    try {
      if (document.body.classList.contains('game-mode')) park(); else unpark();
    } catch (e) {}
  }
  window.addEventListener('hashchange', function () { setTimeout(syncMode, 300); });
  document.addEventListener('DOMContentLoaded', function () { setTimeout(syncMode, 600); });
  window.addEventListener('resize', function () { if (box && box.classList.contains('is-on')) place(); });
  window.LevelKid = { show: show, hide: hide, park: park, unpark: unpark, syncMode: syncMode, level: level, voice: VOICE, characterKey: level,
    useCharacterVoice: function (v) { USE_CHARACTER_VOICE = !!v; } };
})();
