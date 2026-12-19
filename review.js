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
  var LABEL = { todo: 'لم يُراجع', clean: 'سليم', fixed: 'اتصلح', decision: 'محتاج قرار أمين' };
  var ALIAS = { 'kg1-man-truth': 'kg1-sidq' };

  var lessons = [], verdicts = {}, texts = {}, filter = { book: 'all', verdict: 'all', q: '' };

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
      if (!q) return true;
      var tx = ((texts[L.id] || {}).steps || []).map(function (s) { return (s.lines || []).join(' '); }).join(' ');
      var hay = L.title + ' ' + L.bookName + ' ' + tx + ' ' + L.qs.map(function (x) { return (x.prompt || '') + ' ' + (x.options || []).join(' '); }).join(' ');
      return hay.indexOf(q) >= 0;
    });
    if (!rows.length) { list.innerHTML = '<div class="rv-empty">مفيش دروس بالفلتر ده</div>'; return; }
    list.innerHTML = rows.map(function (L) {
      var v = verdictOf(L.id);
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
        '<span class="rv-badge ' + v.verdict + '">' + LABEL[v.verdict] + '</span></div>' +
        '<div class="rv-book">' + esc(L.level) + ' · ' + esc(L.subject) + ' · ' + esc(L.bookName) + ' · ' + esc(L.id) + '</div>' +
        (v.note ? '<div class="rv-note">' + esc(v.note) + '</div>' : '') +
        stepHtml(L.id) +
        (qs || '<div class="rv-note">مفيش أسئلة في البنك لهذا الدرس</div>') + '</article>';
    }).join('');
  }

  function stats_() {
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
    lessons.forEach(function (L) { books[L.book] = L.bookName; });
    var opts = ['<option value="all">كل الكتب (' + Object.keys(books).length + ')</option>'];
    Object.keys(books).forEach(function (k) {
      opts.push('<option value="' + esc(k) + '">' + esc(books[k]) + '</option>');
    });
    bookSel.innerHTML = opts.join('');
    chips.innerHTML = VERDICTS.map(function (v) {
      return '<button class="rv-chip' + (filter.verdict === v.k ? ' on' : '') + '" data-v="' + v.k + '">' + v.label + '</button>';
    }).join('');
  }

  chips.addEventListener('click', function (e) {
    var b = e.target.closest('.rv-chip'); if (!b) return;
    filter.verdict = b.getAttribute('data-v');
    buildFilters(); render();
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
    fetch('review-verdicts.json?t=' + Date.now()).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d && typeof d === 'object') { verdicts = d; stats_(); render(); } })
      .catch(function () {});
  }

  if (frame.contentWindow && frame.contentWindow.eval) {
    if (frame.contentWindow.TEST_BANKS) boot(); else frame.addEventListener('load', function () { setTimeout(boot, 300); });
  } else { frame.addEventListener('load', function () { setTimeout(boot, 300); }); }
})();
