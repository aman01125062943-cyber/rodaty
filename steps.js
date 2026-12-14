/* عالم حمزة — مكوّن خطوات الدرس (١ اسمع → ٢ اكتب → ٣ العب/كرّر)
   مكوّن واحد لكل الدروس: بيخفي كل خطوة لحد ما الطفل يخلص اللي قبلها. */
(function () {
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
    var next = el('button', 'btn coral wide steps-next', 'التالي ←');
    next.type = 'button';

    var dots = [];
    steps.forEach(function (st, i) {
      var d = el('span', 'step-dot' + (i === 0 ? ' is-on' : ''));
      d.setAttribute('data-step', String(i + 1));
      dots.push(d);
      bar.appendChild(d);
      st.node.classList.add('step-node');
      body.appendChild(st.node);
    });

    var cur = 0;
    function show(i) {
      cur = i;
      steps.forEach(function (st, k) { st.node.style.display = (k === i) ? '' : 'none'; });
      dots.forEach(function (d, k) {
        d.classList.toggle('is-on', k === i);
        d.classList.toggle('is-done', k < i);
      });
      next.style.display = '';   /* «التالي» بيفضل ظاهر: تخطي يدوي في آخر خطوة */
      if (steps.length > 1) next.textContent = 'التالي ←';
      if (opts.onStep) opts.onStep(i);
      /* اللوحة بتترسم وهي مخفية بعرض صفر — نعيد الرسم بعد ما تظهر */
      setTimeout(function () {
        try { window.dispatchEvent(new Event('resize')); } catch (e) {}
      }, 60);
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
    }

    next.onclick = function (e) {
      e.preventDefault();
      if (cur < steps.length - 1) { show(cur + 1); return; }
      if (opts.onLast) opts.onLast();     /* آخر خطوة: الطفل هو اللي بيخلّص بنفسه */
    };

    if (steps.length > 1) {
      wrap.appendChild(bar);
    }
    wrap.appendChild(body);
    wrap.appendChild(next);
    show(0);
    wrap.__show = show;
    wrap.__count = function () { return steps.length; };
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
