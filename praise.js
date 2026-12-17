/* عالم حمزة — تشجيع باسم الطفل
   النص دايمًا فيه اسم الطفل من البروفايل. الصوت: كليب باسم الطفل لو موجود،
   وإلا الكليب العام، وإلا مفيش صوت (والنص بيفضل ظاهر بالاسم). */
/* كل مستوى ليه طريقته في التشجيع — نفس الفكرة بكلام مناسب لسنه */
const PRAISE_BY_LEVEL = {
  pre: ['شاطر يا {name}!', 'برافو يا {name}!', 'تسلم إيدك!', 'إيه الشطارة دي!'],
  kg1: ['عاش يا {name}!', 'جامد يا {name}!', 'كمّل كده!', 'أنت بطل يا {name}!'],
  kg2: ['برافو يا {name}!', 'شغل نضيف!', 'كمّل يا {name}!', 'أنت قدها يا {name}!']
};
function praiseSet() {
  try {
    var st = (window.App && App.state) || {};
    var lv = String(st.curLevel || st.level || '').toLowerCase();
    if (/kg2/.test(lv)) return PRAISE_BY_LEVEL.kg2;
    if (/kg1/.test(lv)) return PRAISE_BY_LEVEL.kg1;
    if (/pre|تمهيد/.test(lv)) return PRAISE_BY_LEVEL.pre;
  } catch (e) {}
  return PRAISE_BY_LEVEL.pre;
}
const PRAISE_PHRASES = [
  'شاطر يا {name}!',
  'برافو يا {name}!',
  'جامد يا {name}!',
  'إيه الحلاوة دي يا {name}!',
  'تسلم إيدك يا {name}!',
  'عاش يا {name}!',
  'أنت بطل يا {name}!',
  'كده يا {name}، كمّل!'
];

const Praise = (function () {
  var NAMES = { 'يوسف': 'youssef', 'حمزة': 'hamza', 'تسنيم': 'tasneem', 'سجدة': 'sagda' };
  var last = -1;
  var host = null;

  function childName() {
    try {
      var st = (window.App && App.state) || {};
      return (st.name || '').trim();
    } catch (e) { return ''; }
  }

  function pick() {
    var set = praiseSet();
    var i = Math.floor(Math.random() * set.length);
    if (i === last) { i = (i + 1) % set.length; }
    last = i;
    return i;
  }

  function clipKey(i, name) {
    var slug = NAMES[name];
    return slug ? ('praise-' + (i + 1) + '-' + slug) : null;
  }

  function toast(text) {
    /* التشجيع جوه الخطوة نفسها (مش فوق الكروت) — مفيش أي تراكب */
    var step = document.querySelector('.steps-body .step-node:not([style*="display: none"])');
    if (!step) {
      var nodes = document.querySelectorAll('.steps-body .step-node');
      for (var k = 0; k < nodes.length; k++) { if (nodes[k].offsetHeight > 0) { step = nodes[k]; break; } }
    }
    if (step) {
      var inl = document.createElement('div');
      inl.className = 'praise-inline';
      inl.textContent = text;
      document.body.classList.add('praising');
      step.appendChild(inl);
      setTimeout(function () {
        inl.classList.add('is-out');
        document.body.classList.remove('praising');
        setTimeout(function () { inl.remove(); }, 240);
      }, 2000);
      return;
    }
    if (!host) {
      host = document.createElement('div');
      host.className = 'praise-toast';
      document.body.appendChild(host);
    }
    host.textContent = text;
    host.classList.remove('is-on');
    void host.offsetWidth;
    host.classList.add('is-on');
    clearTimeout(host._t);
    host._t = setTimeout(function () { host.classList.remove('is-on'); }, 1800);
  }

  /* بنشغّل الكليب بنفسنا ونستنى «ended» بتاع <audio> — مش تقدير بمؤقت.
     بيرجع مدة التشغيل الحقيقية بالمللي ثانية، أو -1 لو الملف مش راضي يشتغل. */
  function playClip(key) {
    return new Promise(function (res) {
      if (!key) return res(-1);
      var a = new Audio('assets/sounds/' + key + '.mp3');
      var settled = false;
      function fin(ms) { if (!settled) { settled = true; res(ms); } }
      var t0 = 0;
      a.addEventListener('ended', function () { fin(t0 ? Math.round(performance.now() - t0) : 0); });
      a.addEventListener('error', function () { fin(-1); });
      t0 = performance.now();
      var pr = a.play();
      if (pr && pr.catch) pr.catch(function () { fin(-1); });
      setTimeout(function () { fin(-1); }, 6000);   /* أمان: ملف معلّق */
    });
  }
  /* الفرصة اللي الطفل بياخدها: الصوت لحد آخره (بحد أدنى ١٥٠٠ms) + ٣٠٠ms، ولمسة تعدّي */
  function waitForPraise(key, text, i) {
    return playClip(key).then(function (ms) {
      if (ms < 0) {
        /* الملف مش راضي يشتغل: نجرّب صوت الجهاز، وأقل مدة ١٥٠٠ */
        try { if (window.Speak) Speak.arabic(text); } catch (e) {}
        if (window.Voice) { try { Voice.play('praise-generic-' + (i + 1)); } catch (e) {} }
        ms = 0;
      }
      var wait = Math.max(ms || 0, 1500) + 300;
      return new Promise(function (res) {
        var t = setTimeout(res, wait);
        var skip = function () { clearTimeout(t); document.removeEventListener('pointerdown', skip, true); res(); };
        document.addEventListener('pointerdown', skip, true);
        setTimeout(function () { document.removeEventListener('pointerdown', skip, true); }, wait + 50);
      });
    });
  }

  function show() {
    var name = childName();
    var i = pick();
    var text = praiseSet()[i].replace('{name}', name || 'بَطَل');
    toast(text);
    /* الصوت: كليب بالاسم لو موجود، وإلا صوت الجهاز العربي، وإلا الكليب العام */
    var key = clipKey(i, name);
    /* شخصية المستوى بتظهر مع المدح (الفرعين: التوست والإنلاين) */
    try { if (window.LevelKid) LevelKid.show({ n: i + 1 }); } catch (e) {}
    /* الكليب بيتشغّل من هنا، والانتقال بيستنى نهايته الحقيقية */
    return waitForPraise(key, text, i);
  }

  return { show: show, phrases: PRAISE_PHRASES, NAMES: NAMES };
})();
window.Praise = Praise;
