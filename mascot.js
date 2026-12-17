/* عالم حمزة — شخصية المستوى اللي بتشجّع
   تمهيدي → تسنيم · KG1 → سجدة · KG2 → حمزة
   بتظهر وقت المدح بس: فيد إن → بتتكلم → ٣ ثواني → فيد أوت.
   مكانها في الحافة، ومش بتلمس الكارت ولا المايك ولا الزرار ولا التاب بار. */
(function () {
  var SPR = {
    pre: 'assets/puppet/school/tasneem-512.webp',
    kg1: 'assets/puppet/school/sajda-512.webp',
    kg2: 'assets/puppet/school/hamza-512.webp'
  };
  /* مفتاح الصوت منفصل عن مفتاح الشخصية — التبديل بعد التسجيلات = سطر واحد */
  var VOICE = { pre: 'tasneem', kg1: 'sagda', kg2: 'hamza' };
  var USE_CHARACTER_VOICE = false;   /* لما التسجيلات توصل: true */
  var box = null, hideT = null;

  function level() {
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
      /* شاشة ضيقة: جنب المايك من الشمال */
      box.style.width = '64px'; box.style.height = '86px';
      var top = mr ? Math.max(70, mr.top + mr.height / 2 - 43) : vh - 220;
      box.style.left = '6px'; box.style.top = Math.round(top) + 'px'; box.style.bottom = 'auto';
    } else {
      /* شاشة عادية: الركن الشمال تحت الزرار */
      box.style.width = '84px'; box.style.height = '112px';
      box.style.left = '8px'; box.style.bottom = '108px'; box.style.top = 'auto';
    }
  }
  function ensure() {
    if (box) return box;
    box = document.createElement('img');
    box.className = 'mascot-fig';
    box.alt = ''; box.setAttribute('aria-hidden', 'true');
    document.body.appendChild(box);
    return box;
  }
  function show(opts) {
    var lv = level();
    var el = ensure();
    el.src = SPR[lv];
    place();
    /* الصوت ملك praise.js. هنا بنعرض الشخصية بس، ونسيب مفاتيح الصوت جاهزة */
    var idx = (opts && opts.n) || 1;
    if (USE_CHARACTER_VOICE) {
      try { if (window.Voice) Voice.play('praise-' + idx + '-' + VOICE[lv]); } catch (e) {}
    }
    el.classList.add('is-on');
    clearTimeout(hideT);
    hideT = setTimeout(function () { el.classList.remove('is-on'); }, 3000);
  }
  function hide() { if (box) box.classList.remove('is-on'); clearTimeout(hideT); }
  window.addEventListener('resize', function () { if (box && box.classList.contains('is-on')) place(); });
  window.Mascot = { show: show, hide: hide, level: level, voice: VOICE, characterKey: level, useCharacterVoice: function (v) { USE_CHARACTER_VOICE = !!v; } };
})();
