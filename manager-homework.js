/* لوحة الحضانة — الواجبات: كل اللي اتعيّن على القاعات، ومين خلّص ومين لأ. */
(function () {
  'use strict';
  var M = window.Mgr;
  if (!M) return;
  M.screens = M.screens || {};
  var h = M.h, btn = M.btn, ar = M.ar;

  var ACT = { read: 'قراءة وترديد', quiz: 'قراءة واختبار', game: 'مع لعبة' };

  M.screens.hw = function (main) {
    var db = M.db;
    var isMgr = M.session && M.session.role === 'manager';
    var wrap = h('div', 'm-screen');
    var bar = h('div', 'm-bar');
    bar.appendChild(h('h1', 'm-h1', '📋 الواجبات'));
    var count = h('span', 'm-count', '');
    bar.appendChild(count);
    wrap.appendChild(bar);
    wrap.appendChild(h('p', 'm-sub', 'الواجب بيتعيّن من تاب الدروس: «تعيين كواجب» على أي درس. من هنا بتشوفي اللي اتعيّن ومين خلّص.'));
    if (M.mode !== 'api') {
      wrap.appendChild(h('div', 'm-empty', 'الواجبات محتاجة اتصال بالسيرفر — اللوحة دلوقتي في الوضع المحلي.'));
      return wrap;
    }

    var filters = h('div', 'm-pills');
    var clsSel = M.select([{ id: '', name: 'كل القاعات' }], '');
    filters.appendChild(clsSel);
    wrap.appendChild(filters);
    var list = h('div', 'm-list');
    wrap.appendChild(list);
    var msg = h('div', 'm-auth-msg');
    wrap.appendChild(msg);

    var classes = [];
    function load() {
      list.innerHTML = '<div class="m-empty">بتحمّل…</div>';
      Promise.resolve(db.classes()).then(function (cs) {
        classes = cs || [];
        clsSel.innerHTML = '';
        var all = h('option', null, 'كل القاعات'); all.value = ''; clsSel.appendChild(all);
        classes.forEach(function (c) { var o = h('option', null, c.name); o.value = c.id; clsSel.appendChild(o); });
        return db.assignments({ class_id: clsSel.value || null });
      }).then(function (asg) {
        list.innerHTML = '';
        count.textContent = ar((asg || []).length) + ' واجب';
        if (!asg || !asg.length) { list.appendChild(h('div', 'm-empty', 'مفيش واجب متعيّن لسه')); return; }
        var byClass = {};
        asg.forEach(function (a) { (byClass[a.class_id] = byClass[a.class_id] || []).push(a); });
        Object.keys(byClass).forEach(function (cid) {
          var c = classes.filter(function (x) { return x.id === cid; })[0];
          var card = h('div', 'm-card');
          card.appendChild(h('div', 'm-box-t', (c ? c.name : 'قاعة') + ' · ' + ar(byClass[cid].length) + ' واجب'));
          byClass[cid].forEach(function (a) {
            var row = h('div', 'm-row');
            row.appendChild(h('div', 'm-row-main',
              '<b>درس ' + ar((a.lesson_id ? 1 : 1)) + '</b><span>تسليم ' + a.due_date + ' · ' + (ACT[a.activity] || 'قراءة') + '</span>'));
            row.appendChild(btn('مين خلّص', 'ghost sm', function () {
              Promise.resolve(db.assignmentDone(a.id)).then(function (r) {
                var box = h('div', 'm-card m-done-box');
                box.appendChild(h('div', 'm-box-t', 'مين خلّص — تسليم ' + a.due_date));
                (r.children || []).forEach(function (k) {
                  var kr = h('div', 'm-row');
                  var mark = k.done ? '✅ خلّص' : '⏳ لسه';
                  var score = (k.done && k.score != null && k.total) ? (' · ' + ar(k.score) + '/' + ar(k.total)) : '';
                  kr.appendChild(h('div', 'm-row-main', '<b>' + k.name + '</b><span>' + mark + score + '</span>'));
                  box.appendChild(kr);
                });
                var close = btn('إغلاق', 'ghost sm', function () { box.parentNode && box.parentNode.removeChild(box); });
                box.appendChild(close);
                card.appendChild(box);
              }).catch(function (e) { msg.textContent = (e && e.message) || 'مش قادر أجيب'; });
            }));
            row.appendChild(btn('شيل الواجب', 'ghost sm', function () {
              Promise.resolve(db.deleteAssignment(a.id)).then(function () { M.toast('اتشال'); load(); })
                .catch(function (e) { msg.textContent = (e && e.message) || 'مش قادر أشيل'; });
            }));
            card.appendChild(row);
          });
          list.appendChild(card);
        });
      }).catch(function (e) {
        list.innerHTML = '';
        msg.textContent = (e && e.message) || 'مش قادر أجيب الواجبات';
      });
    }
    clsSel.onchange = load;
    load();
    return wrap;
  };
})();
