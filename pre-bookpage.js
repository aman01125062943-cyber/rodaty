/* عالم حمزة — خطوة «صفحة الكتاب» في دروس التمهيدي.
   الصفحة مصممة جوّه التطبيق (مفيش سكان كتب — الكتب ليها حقوق نشر):
   كلمة كبيرة + صورة الدرس + سطر تتبّع + رقم صفحة.
   لو فيه assets/img/book/<lesson-id>.webp بنستخدمه، وإلا بنستخدم صورة الدرس
   بنفس التخطيط — الخطوة مابتبانش ناقصة ولا مكسورة. */
(function () {
  'use strict';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }

  function lessonAt(bookId, idx) {
    if (typeof CURRICULUM === 'undefined') return null;
    var pre = CURRICULUM.filter(function (l) { return l.id === 'pre'; })[0];
    if (!pre) return null;
    var found = null;
    (pre.subjects || []).forEach(function (su) {
      (su.books || []).forEach(function (bk) {
        if (bk.id !== bookId) return;
        found = (bk.lessons || [])[+idx] || null;
      });
    });
    return found;
  }

  /* بديل لما مفيش صورة خالص (دروس السور): رسم مصحف بسيط، مفيش أي نص جوّاه */
  var MUSHAF = '<svg viewBox="0 0 120 90" width="180" height="135" aria-hidden="true" style="display:block;margin:0 auto">' +
    '<rect x="12" y="18" width="96" height="60" rx="8" fill="#FFFDF8" stroke="#C9B99A" stroke-width="3"/>' +
    '<path d="M60 18v60" stroke="#C9B99A" stroke-width="2"/>' +
    '<path d="M26 34h24M26 44h24M26 54h18" stroke="#E4D8C3" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M70 34h24M70 44h24M70 54h18" stroke="#E4D8C3" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M60 8l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#E8C15A"/></svg>';
  function tryImg(el, list, i) {
    if (i >= list.length) {
      var box = document.createElement('div');
      box.innerHTML = MUSHAF;
      el.parentNode.replaceChild(box, el);
      return;
    }
    el.onerror = function () { tryImg(el, list, i + 1); };
    el.src = list[i];
  }

  function card(ls, num) {
    var c = document.createElement('div');
    c.className = 'step-card step-node book-page';
    c.setAttribute('data-book-page', ls.id);
    var h = document.createElement('div');
    h.className = 'step-h';
    h.textContent = ar(num) + ') صفحة الكتاب';
    c.appendChild(h);

    var word = document.createElement('div');
    word.textContent = String(ls.title || '').replace(/^(حرف|رقم|لون|شكل)\s*/, '');
    word.style.cssText = 'font-size:34px;font-weight:900;text-align:center;margin:6px 0 4px;color:#3B3226';
    c.appendChild(word);

    var pic = document.createElement('img');
    pic.alt = '';
    pic.style.cssText = 'display:block;width:100%;max-width:230px;margin:0 auto 6px;border-radius:14px;background:#FFFDF8';
    tryImg(pic, ['assets/img/book/' + ls.id + '.webp', 'assets/img/kg1/' + ls.id + '.webp'], 0);
    c.appendChild(pic);

    /* سطر تتبّع واضح: الحرف/الكلمة بشكل باهت فوق، وتحته سطر متقطع سميك نمشي عليه */
    var guide = document.createElement('div');
    guide.style.cssText = 'margin:4px 0 6px;background:#FFFDF8;border-radius:12px;padding:6px 4px';
    var glyph = String(ls.title || '').replace(/^(حرف|رقم|لون|شكل)\s*/, '').trim();
    var safe = glyph.replace(/[<>&]/g, '');
    var svg = '<svg viewBox="0 0 260 96" width="100%" height="96" aria-hidden="true" style="display:block">' +
      '<text x="130" y="56" text-anchor="middle" font-size="46" font-weight="900" fill="#EFE6D6">' + safe + '</text>' +
      '<path d="M18 80 H242" stroke="#C9B99A" stroke-width="6" stroke-linecap="round" stroke-dasharray="10 10"/>' +
      '<circle cx="18" cy="80" r="7" fill="#0F766E"/>' +
      '</svg>';
    guide.innerHTML = svg;
    c.appendChild(guide);

    var hint = document.createElement('div');
    hint.textContent = 'امشي بإصبعك على السطر وانت بتقول الكلمة';
    hint.style.cssText = 'font-size:13px;font-weight:700;color:#8A7F6B;text-align:center';
    c.appendChild(hint);

    var page = document.createElement('div');
    page.textContent = 'صفحة ' + ar(num);
    page.style.cssText = 'font-size:12px;font-weight:800;color:#B9AA8E;text-align:center;margin-top:6px';
    c.appendChild(page);
    return c;
  }

  /* خطوة ٢: يشوف الكلمة بالصورة ويقولها */
  function wordCard(ls) {
    var c = document.createElement('div');
    c.className = 'step-card step-node word-pic';
    c.setAttribute('data-word-pic', ls.id);
    var h = document.createElement('div');
    h.className = 'step-h';
    h.textContent = '٢) شوف الكلمة وقولها';
    c.appendChild(h);

    var pic = document.createElement('img');
    pic.alt = '';
    pic.style.cssText = 'display:block;width:100%;max-width:220px;margin:4px auto 8px;border-radius:16px;background:#FFFDF8';
    tryImg(pic, ['assets/img/kg1/' + ls.id + '.webp', 'assets/img/book/' + ls.id + '.webp'], 0);
    c.appendChild(pic);

    var word = document.createElement('div');
    word.textContent = String(ls.title || '').replace(/^(حرف|رقم|لون|شكل)\s*/, '');
    word.style.cssText = 'font-size:40px;font-weight:900;text-align:center;color:#3B3226;line-height:1.2';
    c.appendChild(word);

    var hint = document.createElement('div');
    hint.textContent = 'قولها بصوت عالي — وانتَ بتشاور على الصورة';
    hint.style.cssText = 'font-size:13px;font-weight:700;color:#8A7F6B;text-align:center;margin-top:4px';
    c.appendChild(hint);
    return c;
  }


  /* نجوم لكل خطوة + خطوة أخيرة فيها النجوم وزر الدرس الجاي */
  function hookStars(wrap, bookId, idx, count) {
    if (!wrap || wrap.__starHooked) return;
    wrap.__starHooked = true;
    var earned = {};
    var orig = wrap.__complete;
    wrap.__complete = function (i, auto) {
      var first = !earned[i];
      if (typeof orig === 'function') orig(i, auto);
      /* النجمة لفعل من الطفل بس — الإتمام التلقائي (خطوة مفيهاش مهمة) مابيديش نجمة */
      if (first && !auto && i >= 0 && i < count) {
        earned[i] = true;
        try { if (window.App && App.addStars) App.addStars(1); } catch (e) {}
        var dots = [].slice.call(wrap.querySelectorAll('.step-dot'));
        if (dots[i]) { dots[i].classList.add('is-star'); dots[i].setAttribute('title', 'نجمة'); }
      }
      if (i >= count - 1) finish(wrap, bookId, idx, Object.keys(earned).length);
    };
  }

  function finish(wrap, bookId, idx, n) {
    if (wrap.querySelector('[data-finish]')) return;
    var box = document.createElement('div');
    box.setAttribute('data-finish', '1');
    box.style.cssText = 'margin:10px 0 4px;padding:12px;border-radius:16px;background:#FFFDF8;border:1.5px solid #E8C15A;text-align:center';
    var t = document.createElement('div');
    t.textContent = 'نجومك في الدرس: ' + ar(n);
    t.style.cssText = 'font-size:15px;font-weight:900;color:#3B3226;margin-bottom:6px';
    box.appendChild(t);
    var st = document.createElement('div');
    st.textContent = new Array(Math.max(n, 0) + 1).join('★');
    st.style.cssText = 'font-size:26px;color:#E8C15A;letter-spacing:2px;margin-bottom:8px;min-height:26px';
    box.appendChild(st);
    var nx = document.createElement('button');
    nx.type = 'button';
    nx.className = 'btn teal wide';
    nx.textContent = 'الدرس الجاي ←';
    nx.onclick = function () { location.hash = '#/dars/' + bookId + '/' + (idx + 1); };
    box.appendChild(nx);
    wrap.appendChild(box);
  }

  function renumber(body) {
    var cards = [].slice.call(body.querySelectorAll('.step-card'));
    cards.forEach(function (c, i) {
      var h = c.querySelector('.step-h');
      if (!h) return;
      var t = String(h.textContent || '');
      h.textContent = ar(i + 1) + t.replace(/^[٠-٩0-9]+\s*\)?/, '');
    });
  }

  function run() {
    var m = /^#\/dars\/(pre-[a-z]+)\/(\d+)$/.exec(location.hash || '');
    if (!m) return;
    var ls = lessonAt(m[1], m[2]);
    if (!ls) return;
    var body = document.querySelector('.steps-body');
    if (!body) return;
    if (body.querySelector('[data-book-page="' + ls.id + '"]')) return;
    /* R8: هدف الدرس مكتوب قبل ما يبدأ */
    try {
      if (ls.goal && !document.querySelector('[data-goal]')) {
        var g = document.createElement('div');
        g.setAttribute('data-goal', ls.id);
        g.style.cssText = 'margin:8px 0 6px;padding:8px 12px;border-radius:14px;background:#FFFDF8;border:1.5px dashed #E4D8C3;font-size:13px;font-weight:800;color:#3B3226;text-align:right;line-height:1.5';
        g.innerHTML = '<span style="color:#0F766E">هيتعلم إيه: </span>' + ls.goal;
        var host = document.querySelector('.steps');
        if (host && host.parentNode) host.parentNode.insertBefore(g, host);
      }
    } catch (e) {}
    var wrap = document.querySelector('.steps');
    if (!wrap || !wrap.__addStep) return;
    if (!body.querySelector('[data-word-pic="' + ls.id + '"]')) {
      wrap.__addStep(wordCard(ls), 1);
    }
    if (!body.querySelector('[data-book-page="' + ls.id + '"]')) {
      /* مكانها ٤: بعد يسمع → كلمة+صورة → يرسم/يكتب */
      var bpCard = card(ls, 1);
      /* الدوس على صفحة الكتاب = فعل الطفل اللي بياخد النجمة (مش إتمام تلقائي) */
      bpCard.style.cursor = 'pointer';
      bpCard.addEventListener('click', function () {
        try {
          var ix = -1;
          var all = [].slice.call(document.querySelectorAll('.step-card'));
          all.forEach(function (c2, k2) { if (c2 === bpCard) ix = k2; });
          if (ix >= 0 && wrap.__complete) wrap.__complete(ix);
        } catch (e) {}
      });
      wrap.__addStep(bpCard, 3);
    }
    if (wrap) hookStars(wrap, m[1], +m[2], wrap.__count ? wrap.__count() : body.querySelectorAll('.step-card').length);
    try { window.__preBookPage = ls.id; } catch (e) {}
  }

  function schedule() { setTimeout(run, 700); setTimeout(run, 1500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule);
  else schedule();
  window.addEventListener('hashchange', schedule);
})();
