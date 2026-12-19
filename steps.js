/* عالم حمزة — مكوّن خطوات الدرس (١ اسمع → ٢ اكتب → ٣ العب/كرّر)
   مكوّن واحد لكل الدروس: بيخفي كل خطوة لحد ما الطفل يخلص اللي قبلها. */
(function () {
  /* R12b: مفتاح الخطوات لكل طفل — عزل بالمفتاح، مش مسح عند التبديل */
  window.stepsKey = function (id) {
    var code = '';
    try { code = String(JSON.parse(localStorage.getItem('rodaty.srv.cfg') || '{}').kid || '').toUpperCase(); } catch (e) { code = ''; }
    return code ? ('rodaty_steps_' + code + '__' + id) : ('rodaty_steps_' + id);
  };
  window.stepsGet = function (id) {
    var k = window.stepsKey(id), v = null;
    try { v = localStorage.getItem(k); } catch (e) { v = null; }
    if (v === null) {                     /* ترقية: نقل خطوات الطفل الحالي من المفتاح القديم */
      try {
        var old = localStorage.getItem('rodaty_steps_' + id);
        if (old !== null && k !== ('rodaty_steps_' + id)) { localStorage.setItem(k, old); v = old; }
      } catch (e) {}
    }
    return v;
  };

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  window.LessonSteps = function (opts) {
    opts = opts || {};
    var steps = (opts.steps || []).filter(function (st) { return st && st.node; });
    var wrap = el('div', 'steps');
    var bar = el('div', 'steps-dots');
    var body = el('div', 'steps-body');
    var next = el('button', 'btn sun wide steps-next', 'التالي ←');
    next.type = 'button';
    var storeKey = opts.storeKey || null;
    var done = steps.map(function (st, i) { return !!(st.done || (opts.doneUpTo && opts.doneUpTo > i)); });
    var lock = el('div', 'steps-lock', '');
    lock.setAttribute('role', 'status');
    lock.setAttribute('aria-live', 'polite');

    var dots = [];
    /* خانات نقط محجوزة للخطوات اللي بتتضاف بعدين — المؤشر يبان كامل من أول فريم */
    var ghosts = Math.max(0, (+opts.extraDots || 0));
    for (var g0 = 0; g0 < ghosts; g0++) { bar.appendChild(el('span', 'step-dot is-ghost')); }
    steps.forEach(function (st, i) {
      var d = el('span', 'step-dot' + (i === 0 ? ' is-on' : ''));
      d.setAttribute('data-step', String(i + 1));
      dots.push(d);
      bar.appendChild(d);
      st.node.classList.add('step-node');
      body.appendChild(st.node);
    });

    var cur = 0;
    /* «التالي» مقفول فعليًا (disabled) لحد ما شرط الخطوة يتحقق */
    function refresh() {
      var ok = !!done[cur];
      next.disabled = !ok;
      next.classList.toggle('is-locked', !ok);
      next.setAttribute('aria-disabled', ok ? 'false' : 'true');
      var todo = (steps[cur] && steps[cur].todo) || 'خلّص اللي في إيدك الأول';
      lock.textContent = ok ? '' : ('فاضل: ' + todo);
      lock.style.display = (ok || window.__lessonDone) ? 'none' : '';
      /* الزرار ميقولش «خلّص الدرس» وهو مقفول — يقول اللي المفروض يتعمل */
      var last = (cur === steps.length - 1);
      next.textContent = last ? (ok ? 'خلّص الدرس' : 'العب الأول') : 'التالي ←';
    }
    function complete(i, auto) {
      if (i < 0 || i >= steps.length) return;
      done[i] = true;
      if (storeKey) { try { var n = Math.max(+(localStorage.getItem(storeKey) || 0), i + 1); localStorage.setItem(storeKey, String(n)); } catch (e) {} }
      refresh();
    }
    wrap.__complete = function (i, auto) { return complete(i, auto); };
    /* إتمام الخطوة الأخيرة من غير ما نغيّر الخطوة المعروضة:
       بيستخدمها مسار نجاح المايك ومسار «كمّل من غير المايك» */
    wrap.__finish = function () { done[steps.length - 1] = true; refresh(); };
    function show(i) {
      cur = i;
      steps.forEach(function (st, k) { st.node.style.display = (k === i) ? '' : 'none'; });
      dots.forEach(function (d, k) {
        d.classList.toggle('is-on', k === i);
        d.classList.toggle('is-done', k < i);
      });
      next.style.display = window.__lessonDone ? 'none' : '';   /* الدرس خلص؟ مفيش زرار تاني — الشريط هو الفعل */
      refresh();
      /* خطوة مفيهاش مهمة (نص بس) مينفعش تقفل «التالي» — الطفل مش هيعرف يعمل إيه */
      setTimeout(function () {
        if (cur !== i) return;
        var node = steps[i] && steps[i].node;
        if (!node) return;
        var btns = [].slice.call(node.querySelectorAll('button')).filter(function (b) {
          /* say-btn: سماع · kid-full: النص للكبير · kid-next: تنقّل جوّه الكارت
             steps-next: الزرار نفسه. كل دي مش «مهمة» على الخطوة.
             وكمان أي زرار مخفي (زي «خلّصت الدرس» اللي بيظهر بعد النطق) مش مهمة. */
          if (/(say-btn|say-again|kid-full|kid-next|steps-next)/.test(b.className || '')) return false;
          if (b.offsetParent === null) return false;
          return true;
        });
        var task = btns.length || node.querySelector('input, canvas, textarea, .mic-wrap, .trace-pad');
        if (!task) complete(i, true);   /* إتمام تلقائي: مش فعل طفل، ومينفعش ياخد نجمة عليه */
      }, 450);
      if (opts.onStep) opts.onStep(i);
      /* اللوحة بتترسم وهي مخفية بعرض صفر — نعيد الرسم بعد ما تظهر */
      setTimeout(function () {
        try { window.dispatchEvent(new Event('resize')); } catch (e) {}
      }, 60);
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
    }

    next.onclick = function (e) {
      e.preventDefault();
      if (!done[cur]) { refresh(); return; }        /* مفيش تخطي: لازم شرط الخطوة */
      if (cur < steps.length - 1) { show(cur + 1); return; }
      if (opts.onLast) opts.onLast();               /* آخر خطوة: الطفل هو اللي بيخلّص بنفسه */
    };

    if (steps.length > 1) {
      wrap.appendChild(bar);
    }
    wrap.appendChild(body);
    wrap.appendChild(next);
    wrap.appendChild(lock);
    /* نرجع من أول خطوة لسه ما خلصتش — التقدّم المحفوظ ما يضيعش */
    var startAt = 0;
    for (var k = 0; k < done.length; k++) { if (!done[k]) { startAt = k; break; } startAt = k; }
    show(startAt);
    wrap.__show = show;
    wrap.__done = function (i) { return !!done[i]; };
    wrap.__count = function () { return steps.length; };
    /* إضافة خطوة جديدة بعد البناء (بتستخدمها خطوات التمهيدي: كلمة+صورة وصفحة الكتاب)
       بتتسجّل جوه قايمة الخطوات نفسها، فبتتخفي/تظهر مع «التالي» زي أي خطوة، وبتاخد نقطة. */
    wrap.__addStep = function (node, at) {
      if (!node) return;
      var prevNode = steps[cur] ? steps[cur].node : null;
      var i = (at == null) ? steps.length : Math.max(0, Math.min(at, steps.length));
      node.classList.add('step-node');
      steps.splice(i, 0, { node: node });
      done.splice(i, 0, false);
      /* بناخد مكان نقطة محجوزة لو فيه، وإلا نضيف واحدة جديدة */
      var ghost = bar.querySelector('.step-dot.is-ghost');
      var d = ghost || el('span', 'step-dot');
      if (ghost) ghost.classList.remove('is-ghost');
      dots.splice(i, 0, d);
      if (!ghost) {
        if (dots[i + 1] && dots[i + 1].parentNode) dots[i + 1].parentNode.insertBefore(d, dots[i + 1]);
        else bar.appendChild(d);
      }
      if (steps[i + 1]) body.insertBefore(node, steps[i + 1].node);
      else body.appendChild(node);
      bar.style.display = '';
      dots.forEach(function (x, k) { x.setAttribute('data-step', String(k + 1)); });
      var ARN = ['\u0661', '\u0662', '\u0663', '\u0664', '\u0665', '\u0666', '\u0667', '\u0668'];
      steps.forEach(function (st, k) {
        var h = st.node.querySelector('.step-h');
        if (h) h.textContent = h.textContent.replace(/^[\u0661-\u0669]\s*\)?\s*/, ARN[k] + ') ');
      });
      /* R4: منمسكش الرقم — نمسك نفس عقدة الخطوة الحالية وندوّر عليها بعد الإضافة.
         قبل كده كانت الإضافة قبل الخطوة الحالية بتزقّ الرقم وتنطّ الطفل خطوات لقدام. */
      var keep = prevNode;
      if (keep) {
        var at2 = -1;
        for (var q = 0; q < steps.length; q++) if (steps[q].node === keep) { at2 = q; break; }
        if (at2 >= 0) cur = at2;
      }
      show(cur);
    };
    /* لو خطوة اتشالت (مفيش مقطع صوت للدرس) نعيد ترقيم الباقي */
    wrap.__drop = function (i) {
      if (steps.length <= 1 || !steps[i]) return;
      if (steps[i].node.parentNode) steps[i].node.parentNode.removeChild(steps[i].node);
      if (dots[i] && dots[i].parentNode) dots[i].parentNode.removeChild(dots[i]);
      steps.splice(i, 1);
      dots.splice(i, 1);
      if (steps.length < 2) bar.style.display = 'none';
      /* نعيد ترقيم عناوين الخطوات (١) ٢) ٣)) بعد الحذف */
      var ARN = ['\u0661', '\u0662', '\u0663', '\u0664', '\u0665'];
      steps.forEach(function (st, k) {
        var h = st.node.querySelector('.step-h');
        if (h) h.textContent = h.textContent.replace(/^[\u0661-\u0669]\)\s*/, ARN[k] + ') ');
      });
      show(0);
    };
    return wrap;
  };
})();
