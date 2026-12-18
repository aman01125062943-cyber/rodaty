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
  function rectOf(el) { try { return el.getBoundingClientRect(); } catch (e) { return null; } }
  /* الشخصية بتقعد في ركن فاضي فعلًا: فوق التاب بار يمين أو شمال، وإلا ركن فوق */
  function place() {
    if (!box) return;
    var vw = window.innerWidth, vh = window.innerHeight;
    var wide = vw >= 380;
    var w = wide ? 84 : 64, h = wide ? 112 : 80;
    var tabs = rectOf(document.querySelector('#tabs'));
    var head = rectOf(document.querySelector('header'));
    var headBottom = head ? head.bottom : 56;
    /* التاب بار مخفي في وضع اللعبة: نستخدم آخر الشاشة كمرجع */
    var tabTop = (tabs && tabs.width > 4) ? tabs.top : vh - 8;
    /* في وضع اللعبة لوحة اللعبة بتملا الشاشة: نشوف الشريط الفاضي تحت اللوحة */
    var eng = rectOf(document.querySelector('.eng'));
    if (eng && eng.height > 40) {
      var strip = tabTop - eng.bottom;
      if (strip < h + 6) {
        h = Math.max(44, Math.floor(strip - 10));
        w = Math.round(h * 0.75);
      }
      box.style.width = w + 'px'; box.style.height = h + 'px';
      /* الشخصية تحت خالص عشان الفقاعة فوق راسها تلاقي مكان بين اللوحة والراس */
      var top = Math.max(eng.bottom + 4, tabTop - h - 6);
      box.style.left = '10px'; box.style.top = Math.round(Math.max(headBottom + 4, top)) + 'px'; box.style.bottom = 'auto';
      return;
    }
    box.style.width = w + 'px'; box.style.height = h + 'px';
    var cands = [
      { left: 10,           top: tabTop - h - 8 },
      { left: vw - w - 6,   top: tabTop - h - 8 },
      { left: 6,            top: headBottom + 6 },
      { left: vw - w - 6,   top: headBottom + 6 }
    ];
    var list = blockers();
    box.style.left = '0px'; box.style.top = '0px'; box.style.bottom = 'auto';
    var pick = null;
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i];
      var r4 = { left: c.left, top: c.top, right: c.left + w, bottom: c.top + h };
      if (r4.top < 8 || r4.bottom > vh - 8) continue;
      if (!hits(r4, list)) { pick = c; break; }
    }
    if (!pick) pick = cands[0];
    box.style.left = Math.round(pick.left) + 'px';
    box.style.top = Math.round(pick.top) + 'px';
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
    var sel = ['.steps-next', '.mic-round', '.mic-skip', '#tabs', 'header', '.mic-card', '.blk-kid', '.sa-ch', '.tp-card', '.listen-big', '.lhero'];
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
    var mid = r.top + r.height / 2 - bh / 2;
    var cands = [
      { cls: 'on-top',    left: r.left,       top: r.top - bh - 8 },
      { cls: 'on-side',   left: r.right + 10, top: mid },
      { cls: 'on-side',   left: r.left - bw - 10, top: mid },
      { cls: 'on-bottom', left: r.left,       top: r.bottom + 10 },
      { cls: 'on-top',    left: r.right - bw, top: r.top - bh - 10 },
      { cls: 'on-bottom', left: r.right - bw, top: r.bottom + 10 }
    ];
    function area(b) {
      var a = 0;
      for (var i = 0; i < list.length; i++) {
        var o = list[i];
        var ox = Math.min(b.right, o.right) - Math.max(b.left, o.left);
        var oy = Math.min(b.bottom, o.bottom) - Math.max(b.top, o.top);
        if (ox > 0 && oy > 0) a += ox * oy;
      }
      return a;
    }
    var best = null, bestA = 1e9;
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i];
      var b4 = { left: c.left, top: c.top, right: c.left + bw, bottom: c.top + bh };
      var inView = b4.left >= 8 && b4.right <= vw - 8 && b4.top >= 8 && b4.bottom <= vh - 8;
      if (!inView) continue;
      var a = area(b4);
      if (a === 0) {
        bub.classList.add(c.cls);
        bub.style.left = Math.round(c.left) + 'px';
        bub.style.top = Math.round(c.top) + 'px';
        return;
      }
      if (a < bestA) { bestA = a; best = c; }
    }
    /* مفيش مكان نضيف: أقل تغطية ممكنة، ولو مفيش ولا مكان في الشاشة نحطها فوق الشخصية */
    var pick = best || { cls: 'on-top', left: Math.max(4, Math.min(r.left, vw - bw - 4)), top: Math.max(4, r.top - bh - 10) };
    bub.classList.add(pick.cls);
    bub.style.left = Math.round(pick.left) + 'px';
    bub.style.top = Math.round(pick.top) + 'px';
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
    setTimeout(function () { place(); placeBubble(); }, 20);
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
