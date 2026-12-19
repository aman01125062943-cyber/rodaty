/* لوحة الحضانة — خطة الحضانة: أي دروس المكتبة الحضانة بتدرّسها، بترتيبها،
   وإخفاء اللي مش بتدرّسه. الخطة دي هي اللي الواجب والاختبارات بيقروا منها
   (manager-plan-hook.js بيركّبها على HW.library). */
(function () {
  'use strict';
  var M = window.Mgr;
  if (!M) return;
  M.screens = M.screens || {};
  var h = M.h, btn = M.btn, ar = M.ar;

  M.screens.plan = function (main) {
    var db = M.db;
    var wrap = h('div', 'm-screen');
    var level = M.state.level || 'kg1';
    var subject = M.state.subject || 'ar-letters';
    var plan = [];         /* [{book, idx, title, hidden}] */
    var lib = [];          /* كل دروس المستوى+المادة */
    var dirty = false;
    var q = '';            /* نص البحث */
    var allMode = false;   /* كل الدروس في قايمة واحدة */
    var planMap = {};      /* كل الخطط: 'level|subject|book#idx' → true */

    var bar = h('div', 'm-bar');
    bar.appendChild(h('h1', 'm-h1', '📚 خطة الحضانة'));
    var summary = h('span', 'm-count', '');
    bar.appendChild(summary);
    bar.appendChild(h('div', 'm-bar-sp'));
    var saveBtn = btn('حفظ الخطة', 'teal', save);
    var undoBtn = btn('تراجع', 'ghost', function () { dirty = false; load(); });
    saveBtn.disabled = true;
    undoBtn.disabled = true;
    bar.appendChild(undoBtn);
    bar.appendChild(saveBtn);
    wrap.appendChild(bar);

    wrap.appendChild(h('p', 'm-sub', 'اختاري المستوى والمادة، بعدين حددي الدروس اللي الحضانة بتدرّسها ورتّبيها. الواجب والاختبارات بيقروا من هنا، مش من المكتبة كلها.'));

    /* ---- بحث في كل الدروس + رجوع ---- */
    var searchRow = h('div', 'm-pills');
    var searchIn = h('input', 'm-input m-input-sm');
    searchIn.type = 'search';
    searchIn.placeholder = 'دوّري على درس بالاسم…';
    searchIn.setAttribute('aria-label', 'بحث في الدروس');
    searchIn.oninput = function () { q = searchIn.value.trim(); if (q) allMode = true; load(); };
    searchRow.appendChild(searchIn);
    var allBtn = btn('كل الدروس', 'm-pill sm', function () {
      allMode = !allMode;
      if (!allMode) { q = ''; searchIn.value = ''; }
      allBtn.className = 'm-pill sm' + (allMode ? ' on' : '');
      load();
    });
    searchRow.appendChild(allBtn);
    var backBtn = btn('↩ رجوع', 'ghost sm', function () {
      if (q || allMode) { q = ''; searchIn.value = ''; allMode = false; allBtn.className = 'm-pill sm'; load(); return; }
      if (M.go) M.go('home'); else location.hash = '#/home';
    });
    searchRow.appendChild(backBtn);
    wrap.appendChild(searchRow);

    /* ---- فلاتر ---- */
    var fLevel = h('div', 'm-pills');
    M.levels().forEach(function (l) {
      var b = btn(l.emoji + ' ' + l.name, 'm-pill' + (l.id === level ? ' on' : ''), function () {
        if (dirty && !window.confirm('فيه تغييرات مش محفوظة — أكمل؟')) return;
        level = l.id; M.state.level = level;
        var subs = M.subjectsOf(level);
        subject = subs.length ? subs[0].id : subject;
        M.state.subject = subject;
        dirty = false; build(); load();
      });
      fLevel.appendChild(b);
    });
    wrap.appendChild(fLevel);

    var fSub = h('div', 'm-pills m-pills-sub');
    fSub.id = 'm-plan-subs';
    wrap.appendChild(fSub);

    var grid = h('div', 'm-plan-grid');
    var libPane = h('section', 'm-card m-pane');
    libPane.id = 'm-plan-lib';
    var planPane = h('section', 'm-card m-pane');
    planPane.id = 'm-plan-list';
    grid.appendChild(libPane);
    grid.appendChild(planPane);
    wrap.appendChild(grid);

    var foot = h('div', 'm-foot');
    var footMsg = h('span', 'm-foot-msg', '');
    foot.appendChild(footMsg);
    wrap.appendChild(foot);

    function key(o) { return o.book + '#' + o.idx; }
    function inPlan(o) { return plan.some(function (p) { return key(p) === key(o); }); }
    function markDirty() {
      dirty = true;
      saveBtn.disabled = false;
      undoBtn.disabled = false;
      footMsg.textContent = 'فيه تغييرات مش محفوظة';
      footMsg.className = 'm-foot-msg warn';
    }

    function build() {
      var subs = M.subjectsOf(level);
      if (!subs.some(function (s) { return s.id === subject; })) subject = subs.length ? subs[0].id : subject;
      fSub.innerHTML = '';
      subs.forEach(function (s) {
        var b = btn(s.emoji + ' ' + s.name, 'm-pill sm' + (s.id === subject ? ' on' : ''), function () {
          if (dirty && !window.confirm('فيه تغييرات مش محفوظة — أكمل؟')) return;
          subject = s.id; M.state.subject = subject;
          dirty = false; build(); load();
        });
        fSub.appendChild(b);
      });
    }

    function load() {
      if (allMode || q) {
        var all = M.library();
        if (q) {
          var nq = q.replace(/[\u064B-\u065F\u0670]/g, '');
          all = all.filter(function (o) {
            return (o.title || '').replace(/[\u064B-\u065F\u0670]/g, '').indexOf(nq) >= 0 ||
              (o.bookName || '').indexOf(nq) >= 0 || (o.subjectName || '').indexOf(nq) >= 0;
          });
        }
        lib = all;
        return loadAllPlans().then(function () { dirty = false; paint(); }).catch(M.errBox);
      }
      lib = M.library(level, subject);
      db.plan(level, subject).then(function (rows) {
        plan = (rows || []).map(function (r) { return { book: r.book, idx: +r.idx, title: r.title, hidden: !!r.hidden }; });
        dirty = false;
        saveBtn.disabled = true; undoBtn.disabled = true;
        footMsg.textContent = plan.length ? (ar(plan.length) + ' درس في الخطة') : 'الخطة فاضية — يعني كل المكتبة متاحة';
        footMsg.className = 'm-foot-msg';
        paint();
      }).catch(M.errBox);
    }

    function loadAllPlans() {
      var combos = {};
      M.library().forEach(function (o) { combos[o.level + '|' + o.subject] = 1; });
      return Promise.all(Object.keys(combos).map(function (k) {
        var p = k.split('|');
        return db.plan(p[0], p[1]).then(function (rows) { return [k, rows || []]; }).catch(function () { return [k, []]; });
      })).then(function (res) {
        planMap = {};
        res.forEach(function (pair) {
          (pair[1] || []).forEach(function (r) { planMap[pair[0] + '|' + r.book + '#' + (+r.idx)] = true; });
        });
      });
    }

    function inAll(o) { return !!planMap[o.level + '|' + o.subject + '|' + o.book + '#' + o.idx]; }

    /* في وضع «كل الدروس» التحديد بيتحفظ فورًا للخطة بتاعة مستواه ومادته */
    function toggleInstant(o, checked) {
      db.plan(o.level, o.subject).then(function (rows) {
        var items = (rows || []).map(function (r) { return { book: r.book, idx: +r.idx, title: r.title, hidden: !!r.hidden }; });
        var k = o.book + '#' + o.idx;
        var has = items.some(function (p) { return p.book + '#' + p.idx === k; });
        if (checked && !has) items.push({ book: o.book, idx: o.idx, title: o.title, hidden: false });
        if (!checked) items = items.filter(function (p) { return p.book + '#' + p.idx !== k; });
        return db.savePlan(o.level, o.subject, items);
      }).then(function () {
        planMap[o.level + '|' + o.subject + '|' + o.book + '#' + o.idx] = !!checked;
        M.toast(checked ? 'اتضاف للخطة ✓' : 'اتشال من الخطة');
        paint();
      }).catch(M.errBox);
    }

    function paint() {
      summary.textContent = ar(plan.filter(function (p) { return !p.hidden; }).length) + ' ظاهر من ' + ar(lib.length) + ' درس';

      /* ---- المكتبة ---- */
      libPane.innerHTML = '';
      var lh = h('div', 'm-pane-head');
      lh.appendChild(h('h2', 'm-h2', 'المكتبة · ' + ar(lib.length)));
      lh.appendChild(btn('حددي الكل', 'ghost sm', function () {
        lib.forEach(function (o) { if (!inPlan(o)) plan.push({ book: o.book, idx: o.idx, title: o.title, hidden: false }); });
        markDirty(); paint();
      }));
      lh.appendChild(btn('شيل الكل', 'ghost sm', function () { plan = []; markDirty(); paint(); }));
      libPane.appendChild(lh);

      if (!lib.length) {
        libPane.appendChild(h('div', 'm-empty', allMode || q ? 'مفيش درس بالاسم ده.' : 'المادة دي ملهاش دروس جاهزة في المكتبة لسه.'));
      }
      /* وضع «كل الدروس»: قايمة واحدة فيها كل المستويات والمواد + بحث */
      if (allMode || q) {
        libPane.appendChild(h('div', 'm-note', 'بتدوّري في كل الدروس (' + ar(lib.length) + '). التحديد بيتحفظ فورًا لكل مادة لوحدها.'));
        lib.forEach(function (o) {
          var row = h('label', 'm-lib-row' + (inAll(o) ? ' on' : ''));
          var cb = h('input');
          cb.type = 'checkbox';
          cb.checked = inAll(o);
          cb.onchange = function () { toggleInstant(o, cb.checked); };
          row.appendChild(cb);
          var t = h('span', 'm-lib-t', o.title);
          t.appendChild(h('span', 'm-count', '  ' + (o.levelName || o.level) + ' · ' + (o.subjectName || o.subject) + ' · ' + (o.bookName || '')));
          row.appendChild(t);
          libPane.appendChild(row);
        });
        planPane.innerHTML = '';
        planPane.appendChild(h('div', 'm-empty', 'في وضع «كل الدروس» التحديد بيتحفظ على طول. ارجعي لوضع المستوى والمادة عشان ترتّبي الخطة.'));
        return;
      }
      var lastBook = null;
      lib.forEach(function (o) {
        if (o.book !== lastBook) {
          libPane.appendChild(h('div', 'm-book', o.emoji + ' ' + o.bookName + ' <span>' + o.levelName + '</span>'));
          lastBook = o.book;
        }
        var row = h('label', 'm-lib-row' + (inPlan(o) ? ' on' : ''));
        var cb = h('input');
        cb.type = 'checkbox';
        cb.checked = inPlan(o);
        cb.onchange = function () {
          if (cb.checked) {
            if (!inPlan(o)) plan.push({ book: o.book, idx: o.idx, title: o.title, hidden: false });
          } else {
            plan = plan.filter(function (p) { return key(p) !== key(o); });
          }
          markDirty(); paint();
        };
        row.appendChild(cb);
        row.appendChild(h('span', 'm-lib-t', o.title));
        libPane.appendChild(row);
      });

      /* ---- الخطة ---- */
      planPane.innerHTML = '';
      var ph = h('div', 'm-pane-head');
      ph.appendChild(h('h2', 'm-h2', 'الخطة · ' + ar(plan.length)));
      planPane.appendChild(ph);
      if (!plan.length) {
        planPane.appendChild(h('div', 'm-empty', 'لسه مفيش دروس مختارة. اختاري من المكتبة على اليمين.'));
        return;
      }
      plan.forEach(function (p, i) {
        var o = lib.filter(function (x) { return key(x) === key(p); })[0] || {};
        var row = h('div', 'm-plan-row' + (p.hidden ? ' hid' : ''));
        row.appendChild(h('span', 'm-plan-n', ar(i + 1)));
        var main2 = h('div', 'm-plan-main');
        main2.appendChild(h('b', null, p.title || o.title || 'درس'));
        main2.appendChild(h('span', null, (o.bookName || '') + (o.levelName ? ' · ' + o.levelName : '')));
        row.appendChild(main2);
        var acts = h('div', 'm-plan-acts');
        acts.appendChild(btn('▲', 'm-icon', function () {
          if (i === 0) return;
          var t = plan[i - 1]; plan[i - 1] = plan[i]; plan[i] = t;
          markDirty(); paint();
        }, { title: 'فوق', 'aria-label': 'فوق' }));
        acts.appendChild(btn('▼', 'm-icon', function () {
          if (i === plan.length - 1) return;
          var t = plan[i + 1]; plan[i + 1] = plan[i]; plan[i] = t;
          markDirty(); paint();
        }, { title: 'تحت', 'aria-label': 'تحت' }));
        acts.appendChild(btn(p.hidden ? '🚫' : '👁', 'm-icon' + (p.hidden ? ' danger' : ''), function () {
          p.hidden = !p.hidden;
          markDirty(); paint();
        }, { title: p.hidden ? 'ظهّري الدرس' : 'خبّي الدرس', 'aria-label': 'إظهار/إخفاء' }));
        acts.appendChild(btn('✕', 'm-icon danger', function () {
          plan = plan.filter(function (x) { return x !== p; });
          markDirty(); paint();
        }, { title: 'شيل من الخطة', 'aria-label': 'شيل من الخطة' }));
        row.appendChild(acts);
        planPane.appendChild(row);
      });
      planPane.appendChild(h('div', 'm-note', 'المخفي بيفضل في الخطة بترتيبه، بس مش بيظهر في الواجب ولا في الاختبارات.'));
    }

    function save() {
      db.savePlan(level, subject, plan).then(function () {
        dirty = false;
        saveBtn.disabled = true; undoBtn.disabled = true;
        footMsg.textContent = 'اتحفظت ✓ ' + ar(plan.length) + ' درس';
        footMsg.className = 'm-foot-msg ok';
        M.toast('الخطة اتحفظت');
      }).catch(M.errBox);
    }

    build();
    load();
    return wrap;
  };
})();
