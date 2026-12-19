/* عالم حمزة — التحذير الموحّد
   ------------------------------------------------------------------
   مكوّن واحد لكل خطأ وكل إجراء مهم، في اللوحة وشاشة الطفل وبوابة الأهل:
     • رسالة حمراء كبيرة بالعربي المفهوم — فوق الشاشة، أو تحت الحقل الغلط بالظبط.
     • صوت قصير + هزة على الموبايل مع كل خطأ (ومع النجاح كمان).
     • منع الضغط المزدوج: الزرار بيتقفل في نفس اللحظة، والنداء التاني بيترفض.
     • كله فوري: التحقق من الحقول بيحصل قبل أي نت، والرسالة بتظهر في نفس الإطار.

   الاستخدام:
     Warn.bad('مفيش نت — جرّب تاني', { retry: fn })
     Warn.field(input, 'اكتب كود الحضانة')
     Warn.inline(msgNode, 'مش قادر أحفظ')
     var rel = Warn.lock(btn); if (!rel) return; … rel()
     Warn.api(err, { code: codeInput, pin: pinInput })
     Warn.ok('اتحفظ')
*/
(function () {
  'use strict';

  var LOCK_MS = 900;     /* أقل مدة بين ضغطتين على نفس الزرار */
  var BUSY_MS = 8000;    /* أقصى مدة الزرار يفضل مقفول لو النداء ما رجعش */
  var AUTO_MS = 7000;    /* التحذير العادي بيقعد ٧ ثواني، والقفل بيفضل لحد ما يتقفل */
  var uid = 0;

  /* ---------- أدوات ---------- */
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s == null ? '' : s); }

  function reduced() {
    try { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  /* ---------- الصوت والهزة ---------- */
  function buzz(kind) {
    try {
      if (window.Haptic && (kind !== 'ok' ? Haptic.err : Haptic.ok)) {
        (kind === 'ok' ? Haptic.ok : Haptic.err)();
        return;
      }
      if (navigator.vibrate) navigator.vibrate(kind === 'ok' ? [12, 28, 12] : [35, 45, 35]);
    } catch (e) {}
  }

  function shake(node) {
    if (!node || reduced()) return;
    try {
      node.classList.remove('warn-shake');
      void node.offsetWidth;
      node.classList.add('warn-shake');
      setTimeout(function () { try { node.classList.remove('warn-shake'); } catch (e) {} }, 320);
    } catch (e) {}
  }

  /* ---------- الشريط الأحمر فوق الشاشة ---------- */
  var topBox = null, topT = null, curText = '', curRetry = null, curShown = false;
  function host() {
    if (topBox && document.body.contains(topBox)) return topBox;
    topBox = el('div');
    topBox.id = 'warn-top';
    topBox.setAttribute('role', 'alert');
    topBox.setAttribute('aria-live', 'assertive');
    document.body.appendChild(topBox);
    return topBox;
  }

  function hide() {
    try { clearTimeout(topT); } catch (e) {}
    curShown = false; curRetry = null; curText = '';
    if (topBox) topBox.innerHTML = '';
  }

  /* show({ title, text, sub, retry, sticky, kind }) */
  function show(o) {
    o = o || {};
    if (typeof o === 'string') o = { text: o };
    var kind = o.kind || 'bad';
    /* لو التحذير اللي على الشاشة هو نفسه ولسه فيه «جرّب تاني»، ما نضيّعش الزرار
       (أخطاء السيرفر بتمر من مكانين: النداء نفسه، وبعدين الشاشة اللي نادت عليه) */
    if (o.retry == null && curShown && curRetry && o.text === curText) o.retry = curRetry;
    var h = host();
    h.innerHTML = '';

    var card = el('div', 'warn-card ' + kind);
    card.appendChild(el('span', 'warn-ic', kind === 'ok' ? '✓' : '⚠️'));

    var tx = el('div', 'warn-tx');
    if (o.title) tx.appendChild(el('b', 'warn-title', esc(o.title)));
    tx.appendChild(el('span', 'warn-text', esc(o.text || (kind === 'ok' ? 'تم' : 'حصلت مشكلة — جرّب تاني'))));
    if (o.sub) tx.appendChild(el('span', 'warn-sub', esc(o.sub)));
    card.appendChild(tx);

    if (o.retry) {
      var rb = el('button', 'warn-btn', 'جرّب تاني');
      rb.type = 'button';
      rb.onclick = function () {
        var rel = lock(rb);
        if (!rel) return;
        hide();
        try { o.retry(); } catch (e) { rel(); }
        setTimeout(rel, LOCK_MS);
      };
      card.appendChild(rb);
    }

    var x = el('button', 'warn-x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', 'إغلاق التحذير');
    x.onclick = hide;
    card.appendChild(x);

    h.appendChild(card);
    curText = o.text; curRetry = o.retry || null; curShown = true;
    shake(card);
    if (kind !== 'ok') buzz('bad'); else buzz('ok');

    try { clearTimeout(topT); } catch (e) {}
    if (!o.sticky) topT = setTimeout(hide, o.ms || AUTO_MS);
    return card;
  }

  /* ---------- خطأ تحت الحقل نفسه ---------- */
  function clearField(input) {
    if (!input) return;
    try {
      input.classList.remove('warn-bad');
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
      var nx = input.nextSibling;
      if (nx && nx.classList && nx.classList.contains('warn-f-msg')) nx.parentNode.removeChild(nx);
      var old = input.parentNode && input.parentNode.querySelector('.warn-f-msg[data-for="' + (input.id || '') + '"]');
      if (old && old.parentNode) old.parentNode.removeChild(old);
    } catch (e) {}
  }

  function field(input, msg, opts) {
    if (!input) return null;
    opts = opts || {};
    clearField(input);
    input.classList.add('warn-bad');
    input.setAttribute('aria-invalid', 'true');
    if (!input.id) input.id = 'wf-in-' + (++uid);
    var m = el('div', 'warn-f-msg');
    m.id = 'wf-' + (++uid);
    m.setAttribute('data-for', input.id);
    m.appendChild(el('span', 'warn-ic', '⚠️'));
    m.appendChild(el('span', 'warn-f-tx', esc(msg || 'الحقل ده مطلوب')));
    input.setAttribute('aria-describedby', m.id);
    try { input.parentNode.insertBefore(m, input.nextSibling); } catch (e) {}
    shake(input);
    if (!opts.silent) buzz('bad');
    try { input.focus({ preventScroll: true }); } catch (e) {}
    try { input.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' }); } catch (e) {}
    /* أول ما المستخدم يكتب، الرسالة تتشال — التحذير القديم ما يفضلش لازق */
    if (!input._warnClear) {
      input._warnClear = true;
      input.addEventListener('input', function () { clearField(input); });
      input.addEventListener('change', function () { clearField(input); });
    }
    return m;
  }

  /* رسالة حمراء جوه كارت (مش تحت حقل) — زي صناديق الحفظ في اللوحة */
  function inline(node, msg, opts) {
    opts = opts || {};
    if (!node) return;
    node.className = 'warn-inline' + (opts.cls ? ' ' + opts.cls : '');
    node.innerHTML = '';
    node.appendChild(el('span', 'warn-ic', opts.ok ? '✓' : '⚠️'));
    node.appendChild(el('span', 'warn-f-tx', esc(msg)));
    if (opts.ok) { node.classList.add('ok'); buzz('ok'); }
    else { shake(node); buzz('bad'); }
  }

  /* ---------- منع الضغط المزدوج ---------- */
  function unlock(btn) {
    if (!btn) return;
    try {
      delete btn.dataset.warnBusy;
      btn.classList.remove('warn-busy');
      btn.removeAttribute('aria-busy');
      if (!btn.dataset.warnWasDisabled) btn.disabled = false;
    } catch (e) {}
  }

  /* بترجّع دالة تحرير، أو null لو الزرار مضغوط بالفعل (يعني الضغطة دي تتطنّش) */
  function lock(btn, opts) {
    if (!btn) return function () {};
    opts = opts || {};
    if (btn.dataset && btn.dataset.warnBusy === '1') return null;
    try {
      btn.dataset.warnBusy = '1';
      btn.dataset.warnWasDisabled = btn.disabled ? '1' : '';
      btn.disabled = true;
      btn.setAttribute('aria-busy', 'true');
      btn.classList.add('warn-busy');
    } catch (e) {}
    var done = false;
    var t = setTimeout(function () { if (!done) { done = true; unlock(btn); } }, opts.maxMs || BUSY_MS);
    return function release() {
      if (done) return;
      done = true;
      clearTimeout(t);
      unlock(btn);
    };
  }

  /* حارس الضغط المزدوج: بيرجّع false لو دي ضغطة تانية على نفس الزرار في أقل من LOCK_MS.
     مش بيلمس disabled — عشان ما يتعارضش مع الأزرار اللي بتتقفل لوحدها بعد الحفظ. */
  function guard(btn, ms) {
    if (!btn) return true;
    var now = Date.now();
    var last = +(btn.dataset && btn.dataset.warnAt || 0);
    if (now - last < (ms || LOCK_MS)) return false;
    try { btn.dataset.warnAt = now; } catch (e) {}
    return true;
  }

  /* ---------- خريطة الأخطاء: كود → نص عربي واضح + الحقل الغلط ---------- */
  var MAP = {
    offline: { text: 'مفيش نت — مش قادر أوصل للسيرفر. اتأكد من الاتصال وجرّب تاني.' },
    timeout: { text: 'السيرفر اتأخر في الرد — جرّب تاني.' },
    server: { text: 'السيرفر مش متاح دلوقتي — جرّب بعد شوية.' },
    http_500: { text: 'السيرفر وقع — جرّب تاني بعد شوية.' },
    http_502: { text: 'السيرفر مش متاح دلوقتي — جرّب تاني.' },
    http_503: { text: 'السيرفر مش متاح دلوقتي — جرّب تاني.' },
    bad_code: { text: 'كود الحضانة غلط — اتأكد من الكود اللي خدته من الحضانة.', field: 'code' },
    no_nursery: { text: 'كود الحضانة غلط — اتأكد من الكود اللي خدته من الحضانة.', field: 'code' },
    bad_pin: { text: 'الرمز غلط — جرّب تاني.', field: 'pin' },
    bad_credentials: { text: 'الكود أو الرمز غلط — اتأكد منهم وجرّب تاني.', field: 'pin' },
    no_staff: { text: 'الاسم ده مش متسجّل في الحضانة — كلّم المديرة.', field: 'who' },
    bad_name: { text: 'اكتب الاسم الأول.', field: 'name' },
    bad_class: { text: 'اختار القاعة الأول.', field: 'class' },
    bad_day: { text: 'اختار التاريخ.', field: 'day' },
    too_many_attempts: {
      text: 'محاولات كتير غلط — الحساب مقفول ١٥ دقيقة.',
      sub: 'استنى الربع ساعة وجرّب تاني، أو كلّم المديرة تفتحلك.',
      sticky: true, field: 'pin'
    },
    unauthorized: { text: 'الجلسة انتهت — سجّل الدخول تاني.' },
    no_session: { text: 'مفيش جلسة — سجّل الدخول تاني.' },
    forbidden: { text: 'مش مسموح لك بالإجراء ده — كلّم المديرة.' },
    other_class: { text: 'ده مش قاعتك — تقدر تشتغل في قاعتك بس.' },
    other_child: { text: 'الطفل ده مش في قاعتك.' },
    other_nursery: { text: 'ده مش بتاع حضانتك.' },
    not_found: { text: 'الحاجة دي مش موجودة — يمكن اتمسحت. حدّث الصفحة وجرّب تاني.' },
    no_class: { text: 'القاعة مش موجودة — يمكن اتمسحت.' },
    duplicate_name: { text: 'فيه حاجة بالاسم ده بالفعل — غيّر الاسم.' },
    duplicate_code: { text: 'الكود ده مستخدم قبل كده — جرّب كود تاني.' },
    bad_item: { text: 'بيانات الدرس ناقصة — اختار الدرس تاني.' },
    bad_subject: { text: 'اختار المادة الأول.' },
    bad_level: { text: 'اختار المستوى الأول.' },
    bad_file: { text: 'الملف ده مش نسخة من اللوحة.' },
    no_import: { text: 'الاستيراد من ملف مش متاح على السيرفر.' },
    no_reset: { text: 'إعادة التصفير مش متاحة على السيرفر.' },
    hw_not_found: { text: 'الواجب ده مش موجود — اللينك قديم أو اتشال. كلّم المعلمة.' },
    kid_not_found: { text: 'كود الطفل مش موجود — اتأكد من الكود أو كلّم المعلمة.' }
  };

  function code(e) {
    var c = String((e && (e.code || e.why || e.error)) || '');
    if (!c && e && e.status) c = 'http_' + e.status;
    var hit = MAP[c];
    if (!hit && e && e.status) hit = MAP['http_' + e.status];
    if (!hit) {
      if (/^http_5/.test(c) || (e && e.status >= 500)) hit = MAP.server;
      else if (/^http_4/.test(c)) hit = MAP.not_found;
    }
    return {
      code: c,
      text: (hit && hit.text) || (e && e.message) || 'حصلت مشكلة — جرّب تاني.',
      sub: (hit && hit.sub) || '',
      field: (hit && hit.field) || null,
      sticky: !!(hit && hit.sticky)
    };
  }

  /* خطأ جاي من السيرفر: بيحط الرسالة تحت الحقل الغلط لو معروف، وإلا فوق الشاشة */
  function api(e, ctx) {
    ctx = ctx || {};
    var c = code(e);
    var target = ctx[c.field] || null;
    if (target) {
      field(target, c.text);
      if (c.sub) show({ text: c.text, sub: c.sub, sticky: c.sticky, retry: ctx.retry });
      return c;
    }
    show({ text: c.text, sub: c.sub, sticky: c.sticky, retry: ctx.retry });
    return c;
  }

  /* تحقق فوري من الحقول قبل أي نت — بيرجّع true لو فيه حقل فاضي */
  function required(pairs) {
    var bad = false, first = null;
    (pairs || []).forEach(function (p) {
      var v = p && p[0] ? String(p[0].value || '').trim() : '';
      if (!v) {
        field(p[0], p[1] || 'الحقل ده مطلوب', { silent: bad });
        bad = true;
        if (!first) first = p[0];
      } else {
        clearField(p[0]);
      }
    });
    if (bad && first) { try { first.focus({ preventScroll: true }); } catch (e) {} }
    return bad;
  }

  window.Warn = {
    show: show, bad: show, ok: function (text, o) { return show(Object.assign({ kind: 'ok', ms: 2200 }, o || {}, { text: text })); },
    hide: hide, field: field, clearField: clearField, inline: inline,
    lock: lock, unlock: unlock, guard: guard, code: code, api: api, required: required,
    buzz: buzz, shake: shake
  };
  /* توافق مع الكود القديم اللي بينادي ApiError */
  if (!window.ApiError) window.ApiError = { show: function (t, retry) { return show({ text: t, retry: retry }); }, hide: hide };
})();
