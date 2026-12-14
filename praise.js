/* عالم حمزة — تشجيع باسم الطفل
   النص دايمًا فيه اسم الطفل من البروفايل. الصوت: كليب باسم الطفل لو موجود،
   وإلا الكليب العام، وإلا مفيش صوت (والنص بيفضل ظاهر بالاسم). */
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
    var i = Math.floor(Math.random() * PRAISE_PHRASES.length);
    if (i === last) { i = (i + 1) % PRAISE_PHRASES.length; }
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
      step.appendChild(inl);
      setTimeout(function () {
        inl.classList.add('is-out');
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

  function show() {
    var name = childName();
    var i = pick();
    var text = PRAISE_PHRASES[i].replace('{name}', name || 'بَطَل');
    toast(text);
    /* الصوت: كليب بالاسم لو موجود، وإلا صوت الجهاز العربي، وإلا الكليب العام */
    var key = clipKey(i, name);
    if (window.Voice && key) {
      /* الفهرس بيتحمّل لاول مرة بشكل غير متزامن — بنسأل التشغيل نفسه بدل has() */
      Voice.play(key).then(function (ok) {
        if (ok) return;
        if (window.Speak && Speak.arabic(text)) return;
        if (window.Voice) Voice.play('praise-generic-' + (i + 1));
      });
      return;
    }
    if (window.Speak && Speak.arabic(text)) return;
    if (window.Voice) Voice.play('praise-generic-' + (i + 1));
  }

  return { show: show, phrases: PRAISE_PHRASES, NAMES: NAMES };
})();
window.Praise = Praise;
