/* لوحة الحضانة — الامتحانات: نتيجة كل طفل في كل مادة، مين خلّص ومين ناقص،
   ومين ضعيف في إيه. الأعمدة بتترتب بالضغط عليها. */
(function () {
  'use strict';
  var M = window.Mgr;
  if (!M) return;
  M.screens = M.screens || {};
  var h = M.h, btn = M.btn, ar = M.ar;
  var SUBS = M.EXAM_SUBJECTS;

  M.screens.exams = function (main) {
    var db = M.db;
    var wrap = h('div', 'm-screen');
    var classId = M.state.examClass || null;
    var sort = M.state.sort || { col: 'name', dir: 1 };
    var classes = [], kids = [], results = [];

    var bar = h('div', 'm-bar');
    bar.appendChild(h('h1', 'm-h1', '📊 الامتحانات'));
    var clsSel = M.select([], '', { 'aria-label': 'القاعة' });
    clsSel.className = 'm-input m-input-sm m-cls-sel';
    bar.appendChild(clsSel);
    bar.appendChild(h('div', 'm-bar-sp'));
    wrap.appendChild(bar);

    var chips = h('div', 'm-chips');
    wrap.appendChild(chips);

    var card = h('section', 'm-card m-card-table');
    var table = h('table', 'm-table m-table-exams');
    card.appendChild(table);
    wrap.appendChild(card);

    /* حالة «مفيش نتائج لسه» — بدل جدول كله شرطات */
    var emptyBox = h('section', 'm-card m-empty-block');
    emptyBox.style.display = 'none';
    wrap.appendChild(emptyBox);

    var legend = h('div', 'm-legend');
    legend.innerHTML = '<span class="lg ok">خلّص كل المواد</span><span class="lg bad">ضعيف: أقل من ٦٠٪</span><span class="lg miss">مفيش نتيجة</span>';
    wrap.appendChild(legend);

    clsSel.onchange = function () { classId = clsSel.value; M.state.examClass = classId; load(); };

    function bestFor(childId, subId) {
      var rows = results.filter(function (r) { return r.child_id === childId && r.subject === subId && r.total > 0; });
      if (!rows.length) return null;
      return rows.reduce(function (a, b) {
        return (b.score / b.total) > (a.score / a.total) ? b : a;
      });
    }

    function load() {
      db.classes().then(function (cs) {
        classes = cs;
        if (!classes.length) {
          table.innerHTML = '<tbody><tr><td class="m-empty">مفيش قاعات لسه.</td></tr></tbody>';
          return;
        }
        if (!classId || !classes.some(function (c) { return c.id === classId; })) classId = classes[0].id;
        clsSel.innerHTML = '';
        classes.forEach(function (c) {
          var o = h('option', null, (/^قاعة(\s|$)/.test(String(c.name||'').trim()) ? c.name : 'قاعة ' + c.name) + ' — ' + M.levelName(c.level));
          o.value = c.id;
          if (c.id === classId) o.selected = true;
          clsSel.appendChild(o);
        });
        return Promise.all([db.children(classId), db.results(classId)]).then(function (a) {
          kids = a[0]; results = a[1];
          paint();
        });
      }).catch(M.errBox);
    }

    function rows() {
      return kids.map(function (k) {
        var cells = {}, done = 0, total = 0, cnt = 0, weak = [];
        SUBS.forEach(function (s) {
          var r = bestFor(k.id, s.id);
          if (r) {
            done++;
            var p = M.pct(r.score, r.total);
            total += p; cnt++;
            cells[s.id] = { pct: p, score: r.score, of: r.total };
            if (p < 60) weak.push(s.name);
          } else cells[s.id] = null;
        });
        return { kid: k, cells: cells, done: done, avg: cnt ? Math.round(total / cnt) : null, weak: weak };
      });
    }

    function sortRows(list) {
      var c = sort.col, d = sort.dir;
      return list.slice().sort(function (a, b) {
        if (c === 'name') return a.kid.name.localeCompare(b.kid.name, 'ar') * d;
        if (c === 'avg') return ((a.avg == null ? -1 : a.avg) - (b.avg == null ? -1 : b.avg)) * d;
        if (c === 'done') return (a.done - b.done) * d;
        if (c === 'weak') return (a.weak.length - b.weak.length) * d;
        var x = a.cells[c], y = b.cells[c];
        return (((x ? x.pct : -1)) - ((y ? y.pct : -1))) * d;
      });
    }

    function th(label, col, cls) {
      var t = h('th', (cls || '') + (sort.col === col ? ' sorted' : ''));
      t.textContent = label;
      if (sort.col === col) t.innerHTML = label + (sort.dir > 0 ? ' ▲' : ' ▼');
      t.onclick = function () {
        if (sort.col === col) sort.dir = -sort.dir;
        else { sort.col = col; sort.dir = col === 'name' ? 1 : -1; }
        M.state.sort = sort;
        paint();
      };
      return t;
    }

    function paint() {
      var list = sortRows(rows());
      var complete = list.filter(function (r) { return r.done === SUBS.length; }).length;
      var withAny = list.filter(function (r) { return r.done > 0; }).length;
      var partial = list.filter(function (r) { return r.done > 0 && r.done < SUBS.length; }).length;
      var none = list.filter(function (r) { return r.done === 0; }).length;
      var avgAll = list.filter(function (r) { return r.avg != null; });
      var mean = avgAll.length ? Math.round(avgAll.reduce(function (s, r) { return s + r.avg; }, 0) / avgAll.length) : null;

      var cur = classes.filter(function (c) { return c.id === classId; })[0];
      var clsName = cur ? cur.name : '';
      var anyData = withAny > 0;
      card.style.display = (anyData || !list.length) ? '' : 'none';
      if (!anyData && list.length) {
        emptyBox.style.display = '';
        emptyBox.innerHTML = '<div class="ico">📊</div>' +
          '<b>مفيش نتائج مسجّلة لقاعة ' + clsName + ' لسه</b>' +
          '<span>الدرجات بتتسجل لما الأطفال يخلصوا الاختبارات في التطبيق. أول ما تيجي أول نتيجة، الجدول بيظهر هنا لوحده.</span>';
      } else {
        emptyBox.style.display = 'none';
      }

      chips.innerHTML = '';
      function chip(num, label, cls) {
        var c = h('span', 'm-chip ' + (cls || ''), '<b>' + num + '</b> ' + label);
        chips.appendChild(c);
      }
      chip(ar(kids.length), 'طفل');
      chip(ar(complete), 'خلّصوا كل المواد', 'ok');
      chip(ar(partial), 'لسه ناقص', 'warn');
      if (none) chip(ar(none), 'من غير نتيجة', 'miss');
      chip(mean == null ? '—' : ar(mean) + '٪', 'متوسط الحضانة', 'teal');

      table.innerHTML = '';
      var thead = h('thead');
      var tr = h('tr');
      tr.appendChild(th('الطفل', 'name'));
      SUBS.forEach(function (s) { tr.appendChild(th(s.name, s.id, 'num')); });
      tr.appendChild(th('المجموع', 'avg', 'num'));
      tr.appendChild(th('الحالة', 'done'));
      tr.appendChild(th('نقاط الضعف', 'weak'));
      thead.appendChild(tr);
      table.appendChild(thead);

      var tbody = h('tbody');
      if (!list.length) {
        var e = h('tr'); var td = h('td', 'm-empty', 'مفيش أطفال في القاعة دي'); td.colSpan = 4 + SUBS.length; e.appendChild(td); tbody.appendChild(e);
      }
      list.forEach(function (r) {
        var row = h('tr', r.done === SUBS.length ? 'done' : (r.done ? 'part' : 'none'));
        var tdN = h('td', 'm-name'); tdN.dataset.l = 'الطفل';
        tdN.innerHTML = '<b>' + r.kid.name + '</b><span>' + M.levelName(r.kid.level) + '</span>';
        row.appendChild(tdN);
        SUBS.forEach(function (s) {
          var c = r.cells[s.id];
          var td = h('td', 'num' + (c ? (c.pct < 60 ? ' low' : (c.pct >= 80 ? ' high' : '')) : ' miss'));
          td.dataset.l = s.name;
          td.innerHTML = c
            ? '<span class="sc"><span class="sc-f" dir="ltr"><b>' + ar(c.score) + '</b><i>/' + ar(c.of) + '</i></span>' +
              '<em>' + ar(c.pct) + '٪</em></span>'
            : '—';
          row.appendChild(td);
        });
        var tdA = h('td', 'num'); tdA.dataset.l = 'المجموع';
        tdA.innerHTML = r.avg == null ? '—' : '<span class="sc"><b>' + ar(r.avg) + '٪</b></span>';
        row.appendChild(tdA);
        var tdS = h('td'); tdS.dataset.l = 'الحالة';
        tdS.innerHTML = r.done === SUBS.length
          ? '<span class="m-tag ok">خلّص</span>'
          : (r.done ? '<span class="m-tag warn">ناقص ' + ar(SUBS.length - r.done) + '</span>' : '<span class="m-tag miss">مفيش</span>');
        row.appendChild(tdS);
        var tdW = h('td', 'm-weak'); tdW.dataset.l = 'نقاط الضعف';
        tdW.innerHTML = r.done === 0
          ? '—'
          : (r.weak.length ? r.weak.map(function (w) { return '<span class="m-tag bad">' + w + '</span>'; }).join(' ') : '<span class="m-tag ok">تمام</span>');
        row.appendChild(tdW);
        tbody.appendChild(row);
      });
      table.appendChild(tbody);
    }

    load();

    /* ---- امتحان مجدول: تاريخ + مادة + مستوى ---- */
    var exCard = h('section', 'm-card');
    exCard.appendChild(h('h2', 'm-h2', '📅 امتحان جديد'));
    var eDay = M.input({});
    eDay.type = 'date';
    eDay.lang = 'ar-EG'; eDay.dir = 'rtl';
    eDay.value = new Date().toISOString().slice(0, 10);
    var eSub = M.select((M.EXAM_SUBJECTS || []).map(function (x) { return { id: x.id, name: x.name }; }), 'ar');
    var eLvl = M.select(M.levels(), 'kg1');
    var eNote = M.input({ placeholder: 'ملاحظة (اختياري)' });
    var eRow = h('div', 'm-row');
    eRow.appendChild(M.field('اليوم', eDay));
    eRow.appendChild(M.field('المادة', eSub));
    eRow.appendChild(M.field('المستوى', eLvl));
    exCard.appendChild(eRow);
    exCard.appendChild(M.field('ملاحظة', eNote));
    var eMsg = h('div', 'm-auth-msg');
    var eList = h('div', 'm-rows');
    exCard.appendChild(btn('ضيفي الامتحان', 'teal', function () {
      eMsg.textContent = '';
      Promise.resolve(db.addExam({ day: eDay.value, subject: eSub.value, level: eLvl.value, note: eNote.value || null }))
        .then(function () { M.toast('اتضاف الامتحان'); eNote.value = ''; paintExams(); })
        .catch(function (e) { eMsg.textContent = (e && e.message) || 'مش قادر أضيف'; });
    }));
    exCard.appendChild(eMsg);
    exCard.appendChild(eList);
    wrap.appendChild(exCard);
    function paintExams() {
      Promise.resolve(db.exams()).then(function (list) {
        eList.innerHTML = '';
        if (!list.length) { eList.appendChild(h('div', 'm-empty sm', 'مفيش امتحانات مجدولة')); return; }
        list.slice().sort(function (a, b) { return String(b.day).localeCompare(String(a.day)); }).forEach(function (x) {
          var sub = (M.EXAM_SUBJECTS || []).filter(function (s2) { return s2.id === x.subject; })[0];
          eList.appendChild(h('div', 'm-row', '<b>' + String(x.day).slice(0, 10) + '</b> · ' +
            (sub ? sub.name : x.subject) + ' · ' + M.levelName(x.level) + (x.note ? ' · ' + x.note : '')));
        });
      }).catch(function () {});
    }
    paintExams();

    return wrap;
  };
})();
