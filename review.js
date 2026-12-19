/* صفحة المراجعة — بتقرا المنهج والبنوك من التطبيق نفسه (iframe نفس الأصل)
   عشان اللي بيتراجع هو اللي الطفل بيشوفه بالظبط، مش نسخة تانية من البيانات.
   أحكام المراجع بتوصل من review-verdicts.json:
   { "<lesson_id>": { "verdict": "clean|fixed|decision", "note": "..." } } */
(function () {
  'use strict';
  var frame = document.getElementById('rv-frame');
  var list = document.getElementById('rv-list');
  var stats = document.getElementById('rv-stats');
  var bookSel = document.getElementById('rv-book');
  var chips = document.getElementById('rv-chips');
  var search = document.getElementById('rv-q');
  var foot = document.getElementById('rv-foot');

  var VERDICTS = [
    { k: 'all', label: 'الكل' },
    { k: 'todo', label: 'لم يُراجع' },
    { k: 'clean', label: 'سليم' },
    { k: 'fixed', label: 'اتصلح' },
    { k: 'decision', label: 'محتاج قرار أمين' }
  ];
  var LABEL = { todo: 'لم يُراجع', clean: 'سليم', fixed: 'اتصلح', decision: 'محتاج قرار أمين', loading: 'بيتحمّل…' };
  var ALIAS = { 'kg1-man-truth': 'kg1-sidq' };

  var lessons = [], verdicts = {}, texts = {}, axis2 = {}, filter = { book: 'all', verdict: 'all', axis: 'all', q: '' };
  var verdictsState = 'loading';   /* loading | ready | failed */
  var AXES = [
    { k: 'all', label: 'كل الأحكام' },
    { k: 'match', label: 'مطابق مؤقت' },
    { k: 'ministry', label: 'إضافة على الدار' },
    { k: 'add', label: 'إضافة' },
    { k: 'none', label: 'مفيش حكم' }
  ];
  function axisKind(m) {
    if (!m) return 'none';
    if (m.indexOf('مطابق') === 0) return 'match';
    if (m.indexOf('إضافة على الدار') >= 0) return 'ministry';
    if (m.indexOf('إضافة') >= 0) return 'add';
    return 'none';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }

  function collect(win) {
    var CURR = win.eval('CURRICULUM');
    var banks = win.TEST_BANKS || {};
    var byLesson = {};
    Object.keys(banks).forEach(function (k) {
      ((banks[k] || {}).lessons || []).forEach(function (L) {
        byLesson[L.lesson_id] = { qs: L.questions || [], bank: k, book: L.book_id };
      });
    });
    var out = [];
    (CURR || []).forEach(function (lv) {
      (lv.subjects || []).forEach(function (su) {
        (su.books || []).forEach(function (bk) {
          (bk.lessons || []).forEach(function (ls, i) {
            var hit = byLesson[ls.id] || byLesson[ALIAS[ls.id]] || null;
            out.push({
              id: ls.id, title: ls.title, book: bk.id, bookName: bk.name,
              level: lv.name, subject: su.name, idx: i + 1,
              letter: ls.letter || '', number: ls.number || null,
              qs: hit ? hit.qs : []
            });
          });
        });
      });
    });
    return out;
  }

  function verdictOf(id) {
    if (verdictsState !== 'ready') return { verdict: 'loading', note: '' };
    var v = verdicts[id];
    return (v && v.verdict) ? v : { verdict: 'todo', note: '' };
  }

  function stepHtml(id) {
    var t = texts[id];
    if (!t || !(t.steps || []).length) return '<div class="rv-note">مفيش نص محفوظ للدرس ده</div>';
    return '<div class="rv-steps">' + t.steps.map(function (s) {
      return '<div class="rv-step"><div class="rv-step-h">' + esc(s.h) + '</div>' +
        (s.lines || []).map(function (l) { return '<div class="rv-line">' + esc(l) + '</div>'; }).join('') + '</div>';
    }).join('') + '</div>';
  }

  function render() {
    var q = filter.q.trim();
    var rows = lessons.filter(function (L) {
      if (filter.book !== 'all' && L.book !== filter.book) return false;
      var v = verdictOf(L.id).verdict;
      if (filter.verdict !== 'all' && v !== filter.verdict) return false;
      var ax = axis2[L.id] || null;
      if (filter.axis !== 'all' && axisKind(ax && ax.match) !== filter.axis) return false;
      if (!q) return true;
      var tx = ((texts[L.id] || {}).steps || []).map(function (s) { return (s.lines || []).join(' '); }).join(' ');
      var hay = L.title + ' ' + L.bookName + ' ' + tx + ' ' + L.qs.map(function (x) { return (x.prompt || '') + ' ' + (x.options || []).join(' '); }).join(' ');
      return hay.indexOf(q) >= 0;
    });
    if (!rows.length) { list.innerHTML = '<div class="rv-empty">مفيش دروس بالفلتر ده</div>'; return; }
    list.innerHTML = rows.map(function (L) {
      var v = verdictOf(L.id);
      var ax = axis2[L.id] || null;
      var qs = L.qs.map(function (qq) {
        var opts = (qq.options || []).map(function (o) {
          var ok = String(o) === String(qq.answer);
          return '<span class="rv-opt' + (ok ? ' ok' : '') + '">' + esc(o) + '</span>';
        }).join('');
        var extra = (qq.type && qq.type !== 'choice') ? ' <span class="rv-book">[' + esc(qq.type) + ']</span>' : '';
        return '<div class="rv-q-row"><div class="rv-prompt">' + esc(qq.prompt) + extra + '</div>' +
          (opts ? '<div class="rv-opts">' + opts + '</div>' : '') + '</div>';
      }).join('');
      return '<article class="rv-card" id="ls-' + esc(L.id) + '">' +
        '<div class="rv-top"><span class="rv-title">' + esc(L.idx) + '. ' + esc(L.title) + '</span>' +
        '<span class="rv-badge ' + v.verdict + '">' + LABEL[v.verdict] + '</span>' +
        (ax ? '<span class="rv-axis ' + axisKind(ax.match) + '">' + esc(ax.match) + '</span>' : '') + '</div>' +
        '<div class="rv-book">' + esc(L.level) + ' · ' + esc(L.subject) + ' · ' + esc(L.bookName) + ' · ' + esc(L.id) + '</div>' +
        (v.note ? '<div class="rv-note">' + esc(v.note) + '</div>' : '') +
        (v.by ? '<div class="rv-by">حكم: ' + esc(v.by) + (v.date ? ' · ' + esc(v.date) : '') + (v.round ? ' · ' + esc(v.round) : '') + '</div>' : '') +
        stepHtml(L.id) +
        (qs || '<div class="rv-note">مفيش أسئلة في البنك لهذا الدرس</div>') + '</article>';
    }).join('');
  }

  function stats_() {
    /* ممنوع يظهر «٠» قبل ما ملف الأحكام يوصل: الصفر شكله بيانات حقيقية */
    if (verdictsState === 'loading') {
      stats.innerHTML = '<span>الدروس <b>' + lessons.length + '</b></span><span>بيتحمّل الأحكام…</span>';
      return;
    }
    if (verdictsState === 'failed') {
      stats.innerHTML = '<span>الدروس <b>' + lessons.length + '</b></span><span>ملف الأحكام مش راضي يوصل — حدّث الصفحة</span>';
      return;
    }
    var c = { all: lessons.length, todo: 0, clean: 0, fixed: 0, decision: 0 };
    lessons.forEach(function (L) { c[verdictOf(L.id).verdict]++; });
    stats.innerHTML = '<span>الدروس <b>' + c.all + '</b></span>' +
      '<span>سليم <b>' + c.clean + '</b></span>' +
      '<span>اتصلح <b>' + c.fixed + '</b></span>' +
      '<span>محتاج قرار <b>' + c.decision + '</b></span>' +
      '<span>لم يُراجع <b>' + c.todo + '</b></span>';
  }

  function buildFilters() {
    var books = {};
    lessons.forEach(function (L) { books[L.book] = L.bookName + ' · ' + (L.level || ''); });
    var opts = ['<option value="all">كل الكتب (' + Object.keys(books).length + ')</option>'];
    Object.keys(books).forEach(function (k) {
      opts.push('<option value="' + esc(k) + '">' + esc(books[k]) + '</option>');
    });
    bookSel.innerHTML = opts.join('');
    var axisBox = document.getElementById('rv-axis');
    if (axisBox) axisBox.innerHTML = AXES.map(function (v) {
      return '<button class="rv-chip' + (filter.axis === v.k ? ' on' : '') + '" data-a="' + v.k + '">' + v.label + '</button>';
    }).join('');
    chips.innerHTML = VERDICTS.map(function (v) {
      return '<button class="rv-chip' + (filter.verdict === v.k ? ' on' : '') + '" data-v="' + v.k + '">' + v.label + '</button>';
    }).join('');
  }

  chips.addEventListener('click', function (e) {
    var b = e.target.closest('.rv-chip'); if (!b) return;
    filter.verdict = b.getAttribute('data-v');
    buildFilters(); render();
  });
  document.getElementById('rv-axis').addEventListener('click', function (e) {
    var b = e.target.closest('.rv-chip'); if (!b) return;
    filter.axis = b.getAttribute('data-a');
    buildFilters(); render();
  });
  /* التابات */
  document.querySelectorAll('.rv-tab').forEach(function (t) {
    t.addEventListener('click', function () {
      document.querySelectorAll('.rv-tab').forEach(function (x) { x.classList.toggle('on', x === t); });
      var rep = t.getAttribute('data-tab') === 'report';
      document.getElementById('rv-report').hidden = !rep;
      document.getElementById('rv-list').hidden = rep;
      document.getElementById('rv-filters').hidden = rep;
      if (rep) renderReport();
    });
  });
  bookSel.addEventListener('change', function () { filter.book = bookSel.value; render(); });
  search.addEventListener('input', function () { filter.q = search.value; render(); });

  function boot() {
    var win = frame.contentWindow;
    lessons = collect(win);
    buildFilters();
    stats_();
    render();
    foot.textContent = 'الأحكام بتوصل من review-verdicts.json. الصفحة بتقرا المحتوى من التطبيق نفسه — أي إصلاح بيتنشر بيظهر هنا على طول.';
    fetch('lesson-text.json?t=' + Date.now()).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d && typeof d === 'object') { texts = d; render(); } }).catch(function () {});
    fetch('axis2-bookmatch.json?t=' + Date.now()).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d && typeof d === 'object') { axis2 = d; buildFilters(); render(); } }).catch(function () {});
    fetch('review-verdicts.json?t=' + Date.now()).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (d && typeof d === 'object') { verdicts = d; verdictsState = 'ready'; }
        else verdictsState = 'failed';
        stats_(); render();
      })
      .catch(function () { verdictsState = 'failed'; stats_(); render(); });
  }

  /* ---------- تاب التقرير: نفس الملف، معروض على الموبايل ---------- */
  var reportDone = false;
  function mdToHtml(md) {
    var lines = md.split('\n'), out = [], i = 0, inList = false, tableBuf = [];
    function flushList() { if (inList) { out.push('</ul>'); inList = false; } }
    function flushTable() {
      if (!tableBuf.length) return;
      var rows = tableBuf.map(function (r) { return r.split('|').slice(1, -1).map(function (c) { return c.trim(); }); });
      var head = rows.shift();
      if (rows.length && rows[0].every(function (c) { return /^-{2,}$/.test(c.replace(/\s/g, '')); })) rows.shift();
      out.push('<table><thead><tr>' + head.map(function (c) { return '<th>' + inline(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + inline(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>');
      tableBuf = [];
    }
    function inline(s) {
      return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code>$1</code>');
    }
    while (i < lines.length) {
      var L = lines[i];
      if (/^\s*\|/.test(L)) { flushList(); tableBuf.push(L); i++; continue; }
      flushTable();
      if (/^###\s/.test(L)) { flushList(); out.push('<h3>' + inline(L.replace(/^###\s/, '')) + '</h3>'); }
      else if (/^##\s/.test(L)) { flushList(); out.push('<h2>' + inline(L.replace(/^##\s/, '')) + '</h2>'); }
      else if (/^#\s/.test(L)) { flushList(); out.push('<h1>' + inline(L.replace(/^#\s/, '')) + '</h1>'); }
      else if (/^\s*[-*]\s/.test(L)) { if (!inList) { out.push('<ul>'); inList = true; } out.push('<li>' + inline(L.replace(/^\s*[-*]\s/, '')) + '</li>'); }
      else if (!L.trim()) { flushList(); }
      else { flushList(); out.push('<p>' + inline(L) + '</p>'); }
      i++;
    }
    flushList(); flushTable();
    return out.join('');
  }
  function renderReport() {
    if (reportDone) return;
    reportDone = true;
    var box = document.getElementById('rv-report');
    box.innerHTML = '<p>بنحمّل التقرير…</p>';
    fetch('review-final.md?t=' + Date.now()).then(function (r) { return r.text(); })
      .then(function (md) { box.innerHTML = mdToHtml(md); })
      .catch(function () { box.innerHTML = '<p>التقرير مش متاح دلوقتي.</p>'; });
  }

  var booted = false, tries = 0;
  function bootOnce() {
    if (booted) return;
    try {
      if (frame.contentWindow && frame.contentWindow.TEST_BANKS) { booted = true; boot(); return; }
    } catch (e) { /* الـiframe لسه مش جاهز */ }
    tries++;
    if (tries < 20) setTimeout(bootOnce, 300);
    else if (stats) stats.textContent = 'التطبيق مش راضي يفتح — جرّب تحديث الصفحة.';
  }
  if (stats && !stats.textContent.trim()) stats.textContent = 'بيتحمّل…';
  frame.addEventListener('load', function () { setTimeout(bootOnce, 300); });
  bootOnce();
  try {
    new MutationObserver(bootOnce).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
})();
