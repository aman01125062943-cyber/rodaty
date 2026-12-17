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
  /* الفقاعة بتتحط جنب الشخصية — مش توست عائم في الشاشة */
  function placeBubble() {
    if (!box || !bub) return;
    var r = box.getBoundingClientRect();
    var vw = window.innerWidth;
    if (vw < 380) {
      bub.classList.add('on-side');
      var h = bub.offsetHeight || 40;
      bub.style.left = Math.round(r.right + 8) + 'px';
      bub.style.top = Math.round(r.top + r.height / 2 - h / 2) + 'px';
      bub.style.bottom = 'auto';
    } else {
      bub.classList.remove('on-side');
      var hh = bub.offsetHeight || 44;
      bub.style.left = Math.round(r.left) + 'px';
      bub.style.top = Math.round(r.top - hh - 10) + 'px';
      bub.style.bottom = 'auto';
    }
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
