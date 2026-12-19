/* لوحة الحضانة — الواجبات: كل اللي اتعيّن على القاعات، ومين خلّص ومين لأ. */
(function () {
  'use strict';
  var M = window.Mgr;
  if (!M) return;
  M.screens = M.screens || {};
  var h = M.h, btn = M.btn, ar = M.ar;

  /* تاريخ مصري مفهوم بدل ISO الخام */
  function fmtDay(v) {
    if (!v) return '';
    try {
      var d = new Date(v);
      if (isNaN(d.getTime())) return String(v);
      var days = ['الأحد', 'الاتنين', 'التلاتا', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
      var mon = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
      return days[d.getDay()] + ' ' + d.getDate() + ' ' + mon[d.getMonth()];
    } catch (e) { return String(v); }
  }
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
              '<b>درس ' + ar((a.lesson_id ? 1 : 1)) + '</b><span>تسليم ' + fmtDay(a.due_date) + ' · ' + (ACT[a.activity] || 'قراءة') + '</span>'));
            row.appendChild(btn('مين خلّص', 'ghost sm', function () {
              Promise.resolve(db.assignmentDone(a.id)).then(function (r) {
                var box = h('div', 'm-card m-done-box');
                box.appendChild(h('div', 'm-box-t', 'مين خلّص — تسليم ' + fmtDay(a.due_date)));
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

    /* ---- واجب يومي بالمادة (جدول homework) + رسالة الأهل ---- */
    var daily = h('section', 'm-card');
    daily.appendChild(h('h2', 'm-h2', '📅 واجب اليوم بالمواد'));
    daily.appendChild(h('p', 'm-sub', 'الواجب اليومي اللي بيتكتب هنا هو اللي بيتبعت للأهل في رسالة واتساب.'));
    var dRow = h('div', 'm-row');
    var dDay = M.input({});
    dDay.type = 'date';
    dDay.lang = 'ar-EG'; dDay.dir = 'rtl';
    dDay.value = new Date().toISOString().slice(0, 10);
    var dCls = M.select([], '', { 'aria-label': 'القاعة' });
    dRow.appendChild(M.field('اليوم', dDay));
    dRow.appendChild(M.field('القاعة', dCls));
    daily.appendChild(dRow);
    var SUBS = [['ar', 'عربي'], ['ma', 'حساب'], ['en', 'إنجليزي'], ['re', 'دين']];
    var inputs = {};
    SUBS.forEach(function (p2) {
      var ta = h('textarea', 'm-input');
      ta.rows = 2;
      ta.placeholder = 'واجب ' + p2[1];
      inputs[p2[0]] = ta;
      daily.appendChild(M.field(p2[1], ta));
    });
    var dMsg = h('div', 'm-auth-msg');
    var dAct = h('div', 'm-row');
    dAct.appendChild(btn('احفظ واجب اليوم', 'teal', function () {
      var cls = dCls.value;
      dMsg.style.color = '';
      if (!cls) { dMsg.textContent = 'اختاري القاعة'; return; }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dDay.value)) { dMsg.textContent = 'اختاري اليوم'; return; }
      dMsg.textContent = 'بيتحفظ…';
      Promise.all(SUBS.map(function (p3) {
        return Promise.resolve(db.setHomework({ day: dDay.value, class_id: cls, subject: p3[0], body: inputs[p3[0]].value || '' }));
      })).then(function () { M.toast('اتحفظ واجب اليوم'); dMsg.style.color = '#0F766E'; dMsg.textContent = 'اتحفظ ✓'; })
        .catch(function (e) { dMsg.style.color = ''; dMsg.textContent = (e && e.message) || 'مش قادر أحفظ'; });
    }));
    dAct.appendChild(btn('رسالة الأهل', 'ghost', function () {
      Promise.resolve(db.homeworkMessage(dDay.value, dCls.value || null)).then(function (txt) {
        msgBox.textContent = txt;
        try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt); M.toast('الرسالة اتنسخت'); } catch (e) {}
      }).catch(function (e) { dMsg.textContent = (e && e.message) || 'مش قادر أجيب الرسالة'; });
    }));
    daily.appendChild(dAct);
    var msgBox = h('pre', 'm-hwmsg', '');
    msgBox.style.cssText = 'white-space:pre-wrap;background:#FFFDF8;border:1.5px dashed #E4D8C3;border-radius:12px;padding:10px;font-family:inherit;font-size:13px;margin:8px 0 0';
    daily.appendChild(msgBox);
    daily.appendChild(dMsg);
    wrap.appendChild(daily);

    function fillDaily() {
      if (!dCls.value) return;
      Promise.resolve(db.homework(dDay.value, dCls.value)).then(function (items) {
        SUBS.forEach(function (p4) {
          var hit = (items || []).filter(function (x) { return x.subject === p4[0]; })[0];
          inputs[p4[0]].value = hit ? String(hit.body || '') : '';
        });
      }).catch(function () {});
    }
    Promise.resolve(db.classes()).then(function (list) {
      dCls.innerHTML = '';
      (list || []).forEach(function (c) { var o = h('option', null, c.name); o.value = c.id; dCls.appendChild(o); });
      if (list && list.length) { dCls.value = list[0].id; fillDaily(); }
    });
    dCls.onchange = fillDaily;
    dDay.onchange = fillDaily;

    return wrap;
  };
})();
