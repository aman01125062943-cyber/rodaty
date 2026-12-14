/* عالم حمزة — دورة راحة العين: عدّاد لعب، وبعد ٢٠ دقيقة شاشة راحة بعدّاد تنازلي.
   من غير كاميرا ومن غير تصوير خالص — الكاميرا في صفحة eyebreak.html المستقلة بس. */
(function () {
  var K = 'rodaty_break';
  var PLAY_LIMIT = 20 * 60 * 1000;   /* ٢٠ دقيقة لعب */
  var DEF_BREAK = 15;                /* ربع ساعة راحة — ده الافتراضي */

  function arNum(n) { return (window.App && App.arNum) ? App.arNum(n) : String(n); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function read() {
    try { var o = JSON.parse(localStorage.getItem(K) || 'null'); return (o && typeof o === 'object') ? o : null; }
    catch (e) { return null; }
  }
  function write(o) { try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} }
  function fam() {
    try { return JSON.parse(localStorage.getItem('rodaty_family') || '{}') || {}; }
    catch (e) { return {}; }
  }
  function breakMs() {
    var m = fam().breakMinutes;
    if (m === 0 || m === '0') return 0;           /* مقفول من لوحة الأهل */
    m = +m;
    if (!(m >= 5 && m <= 240)) m = DEF_BREAK;
    return m * 60000;
  }

  var st = read();
  if (!st || st.day !== today()) { st = { day: today(), secs: 0, until: 0 }; write(st); }

  /* ---- كلام عربي سليم للوقت ---- */
  function hoursAr(h) { return h === 1 ? 'ساعة' : h === 2 ? 'ساعتين' : arNum(h) + ' ساعات'; }
  function minsAr(m) {
    if (m === 1) return 'دقيقة';
    if (m === 2) return 'دقيقتين';
    if (m >= 3 && m <= 10) return arNum(m) + ' دقايق';
    return arNum(m) + ' دقيقة';
  }
  function leftText(ms) {
    var total = Math.max(1, Math.ceil(ms / 60000));
    var h = Math.floor(total / 60), m = total % 60;
    if (h && m) return hoursAr(h) + ' و' + minsAr(m);
    if (h) return hoursAr(h);
    return minsAr(m);
  }
  /* الاسم من البروفايل المحفوظ مباشرة — مش من الحالة في الذاكرة،
     عشان الشاشة تظهر بالاسم حتى لو فتحت قبل ما التطبيق يحمّل البروفايل */
  function storedName() {
    try {
      var s = JSON.parse(localStorage.getItem('rodaty_v2') || '{}');
      var id = s.currentId;
      var list = s.profiles || [];
      for (var i = 0; i < list.length; i++) if (list[i].id === id && list[i].name) return String(list[i].name).trim();
    } catch (e) {}
    return '';
  }
  function callName() {
    var n = storedName();
    if (!n && window.App && App.state && App.state.name) n = String(App.state.name).trim();
    if (!n) return 'يا بطل';
    return /^يا\s/.test(n) ? n : 'يا ' + n;
  }

  /* ---- الشاشة ---- */
  var box = null, titleEl = null, timeEl = null, btnEl = null, noteEl = null, countEl = null, barEl = null, lastGame = '';

  function build() {
    var css = document.createElement('style');
    css.textContent =
      '.eye-break{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;' +
      'background:linear-gradient(180deg,#FFF3E2,#FDE7F0);padding:24px;text-align:center;direction:rtl;font-family:inherit}' +
      '.eye-break .eb-card{background:#FFFDF8;border:2px solid #F3E0C8;border-radius:28px;padding:28px 22px;width:100%;' +
      'max-width:360px;box-shadow:0 18px 50px rgba(120,80,40,.18)}' +
      '.eye-break .eb-emoji{font-size:64px;line-height:1}' +
      '.eye-break .eb-title{font-size:22px;font-weight:800;color:#4A3427;margin-top:12px;line-height:1.6}' +
      '.eye-break .eb-time{font-size:19px;font-weight:700;color:#8A6A50;margin-top:10px;line-height:1.7}' +
      '.eye-break .eb-count{font-size:44px;font-weight:900;color:#E2582B;margin-top:6px;font-variant-numeric:tabular-nums;letter-spacing:1px}' +
      '.eye-break .eb-bar{height:14px;border-radius:99px;background:#F1DCC2;overflow:hidden;margin:12px 2px 4px}' +
      '.eye-break .eb-bar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#FFB74D,#FF8A65);transition:width .95s linear}' +
      '.eye-break .eb-btn{display:none;margin-top:18px;border:0;border-radius:18px;padding:15px 24px;font-family:inherit;' +
      'font-size:19px;font-weight:800;color:#fff;background:#FF8A65;box-shadow:0 6px 0 #E06A47;cursor:pointer}' +
      '.eye-break .eb-note{margin-top:14px;font-size:14px;color:#B39A85}' +
      '.eye-break .eb-parent{display:block;margin:14px auto 0;border:0;background:none;font-family:inherit;font-size:13px;' +
      'font-weight:700;color:#B39A85;text-decoration:underline;padding:8px;cursor:pointer}' +
      '.goal-strip{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#FFF7E8;border:2px solid #F6E3C4;' +
      'border-radius:20px;padding:12px 14px;margin:0 0 14px}' +
      '.goal-strip .gs-t{font-size:15px;font-weight:800;color:#4A3427}' +
      '.goal-strip .gs-s{font-size:20px;letter-spacing:2px}' +
      '.goal-strip .gs-ok{font-size:14px;font-weight:800;color:#2E9E6B}' +
      '.dars-card.locked{opacity:.55;filter:grayscale(.55)}' +
      '.fam-two{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}';
    document.head.appendChild(css);

    box = document.createElement('div');
    box.className = 'eye-break';
    box.setAttribute('dir', 'rtl');
    box.innerHTML =
      '<div class="eb-card">' +
        '<div class="eb-emoji">👀</div>' +
        '<div class="eb-title"></div>' +
        '<div class="eb-count"></div>' +
        '<div class="eb-bar"><i></i></div>' +
        '<div class="eb-time"></div>' +
        '<button class="eb-btn" type="button">يلا نتفرج على فيديوهات عالم حمزة 🎬</button>' +
        '<div class="eb-note">الشاشة بترتاح شوية — العب بعد كده</div>' +
        '<button class="eb-parent" type="button">للأهل</button>' +
      '</div>';
    document.body.appendChild(box);
    titleEl = box.querySelector('.eb-title');
    timeEl = box.querySelector('.eb-time');
    countEl = box.querySelector('.eb-count');
    barEl = box.querySelector('.eb-bar i');
    btnEl = box.querySelector('.eb-btn');
    noteEl = box.querySelector('.eb-note');
    btnEl.onclick = function () { goVideos(); };
    var pbtn = box.querySelector('.eb-parent');
    if (pbtn) pbtn.onclick = function () { askParent(openNow); };
  }

  function mmss(ms) {
    var t = Math.max(0, Math.ceil(ms / 1000));
    var h = Math.floor(t / 3600);
    var m = Math.floor((t % 3600) / 60);
    var sec = t % 60;
    function pad(v) { return v < 10 ? ('0' + v) : String(v); }
    if (h > 0) return arNum(h) + ':' + arNum(pad(m)) + ':' + arNum(pad(sec));
    if (m === 0) return arNum(sec);            /* آخر دقيقة: الثواني بس */
    return arNum(m) + ':' + arNum(pad(sec));
  }

  function paint() {
    if (!box) build();
    box.style.display = 'flex';
    var left = st.until - Date.now();
    var span = st.span && st.span > 0 ? st.span : breakMs();
    if (left > 0) {
      titleEl.textContent = callName() + '، نريح عينيك شوية 👀';
      countEl.textContent = mmss(left);
      countEl.style.display = '';
      barEl.parentNode.style.display = '';
      barEl.style.width = Math.max(0, Math.min(100, (left / span) * 100)) + '%';
      timeEl.textContent = 'عينيك هترتاح بعد ' + leftText(left);
      btnEl.style.display = 'none';
      timeEl.style.display = '';
      noteEl.style.display = '';
    } else {
      titleEl.textContent = 'عينيك ارتاحت؟';
      countEl.textContent = '';
      countEl.style.display = 'none';
      barEl.parentNode.style.display = 'none';
      timeEl.textContent = '';
      timeEl.style.display = 'none';
      btnEl.style.display = 'inline-block';
      noteEl.style.display = 'none';
    }
  }
  function hide() { if (box) box.style.display = 'none'; }

  /* الأهل بس: يفتحوا اللعب بدل ما يستنوا */
  /* بوابة الأهل: سؤال ضرب. الطفل ما يعرفوش، والأب يفتح في ثانية. */
  function askParent(onPass) {
    if (!window.ParentGate || !ParentGate.ask) { onPass(); return; }
    var modal = document.createElement('div');
    modal.className = 'pg-modal';
    var card = document.createElement('div');
    card.className = 'pg-card';
    var t = document.createElement('div');
    t.className = 'pg-t';
    t.textContent = '🔒 للأهل بس';
    card.appendChild(t);
    var sub = document.createElement('div');
    sub.className = 'sub small';
    sub.textContent = 'جاوب السؤال عشان تفتح اللعب بدل الطفل.';
    card.appendChild(sub);
    card.appendChild(ParentGate.ask(function () {
      if (modal.parentNode) modal.parentNode.removeChild(modal);
      onPass();
    }));
    var x = document.createElement('button');
    x.type = 'button';
    x.className = 'pg-x';
    x.textContent = 'إلغاء';
    x.onclick = function () { if (modal.parentNode) modal.parentNode.removeChild(modal); };
    card.appendChild(x);
    modal.appendChild(card);
    document.body.appendChild(modal);
  }

  /* خلص وقت اللعب: نوديه الفيديوهات، مش اللعب */
  function goVideos() {
    st.until = 0; st.secs = 0; st.span = 0; write(st);
    hide();
    try {
      if (window.App && App.go) App.go('#/videos');
      else location.hash = '#/videos';
    } catch (e) {}
  }

  function openNow() {
    st.until = 0; st.secs = 0; st.span = 0; write(st);
    hide();
    /* يرجع للعبة اللي كان فيها — مش يخرج من التطبيق */
    try {
      var h = location.hash || '';
      if (h.indexOf('#/game/') !== 0) {
        if (lastGame) location.hash = lastGame;
        else if (window.App && App.go) App.go('#/games');
      }
    } catch (e) {}
    if (window.App && App.toast) App.toast('اللعب مفتوح تاني 🎈');
  }

  function tick() {
    try { var hh = location.hash || ''; if (hh.indexOf('#/game/') === 0) lastGame = hh; } catch (e) {}
    if (st.day !== today()) { st = { day: today(), secs: 0, until: 0 }; write(st); hide(); }
    var now = Date.now();
    if (st.until && !breakMs()) {                    /* الأهل قفلوا البريك وهو شغال */
      st.until = 0; st.span = 0; write(st); hide();
    }
    if (st.until) { paint(); return; }               /* في بريك أو مستني «يلا نلعب» */
    if (document.visibilityState === 'visible') {
      st.secs += 1000;
      if (st.secs >= PLAY_LIMIT) {
        st.secs = 0;
        var span = breakMs();
        if (span > 0) {
          st.span = span;
          st.until = now + span;
          write(st);
          paint();
        } else {
          write(st);
        }
        return;
      }
      if (st.secs % 5000 === 0) write(st);
    }
  }

  window.BreakCycle = {
    status: function () {
      return { playingSeconds: Math.round(st.secs / 1000), until: st.until, resting: st.until > Date.now(), limitMinutes: 20 };
    },
    openNow: openNow,
    /* للاختبار بس: يبدأ بريك على طول */
    forceBreak: function (seconds) {
      st.secs = 0;
      st.span = (seconds > 0) ? seconds * 1000 : breakMs();
      st.until = Date.now() + st.span;
      write(st); paint();
    },
    reset: function () { st = { day: today(), secs: 0, until: 0 }; write(st); hide(); }
  };

  if (st.until) paint();
  setInterval(tick, 1000);
})();
