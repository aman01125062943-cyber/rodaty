/* لوحة الحضانة — الدروس (المرحلة أ): المنهج بقى بيانات في السيرفر.
   كارت لكل درس + بحث + تشيك بوكس (ظاهر/مخفي) + تعديل جوّه نفس الكارت.
   مفيش مودالز: الإضافة والتعديل بيحصلوا في نفس الشاشة. */
(function () {
  'use strict';
  var M = window.Mgr;
  if (!M) return;
  M.screens = M.screens || {};
  var h = M.h, btn = M.btn, ar = M.ar;

  var LEVELS = [
    { id: '', name: 'كل المستويات' },
    { id: 'pre', name: 'تمهيدي' },
    { id: 'kg1', name: 'KG1' },
    { id: 'kg2', name: 'KG2' }
  ];

  /* بتاخد مصفوفة أو نص مفصول بفاصلة (عربي أو إنجليزي) وترجّع مصفوفة نضيفة */
  function csv(v) {
    if (v == null) return [];
    var arr = Array.isArray(v) ? v : String(v).split(/[,،]/);
    return arr.map(function (x) { return String(x).trim(); }).filter(Boolean);
  }

  /* سؤال من صفّ الإدخال → الشكل اللي التطبيق بيقراه */
  function buildQuestion(row) {
    var q = { type: row.type, prompt: String(row.prompt || '').trim() };
    if (row.type === 'match') {
      q.pairs = csv(row.pairs).map(function (p) {
        var i = p.indexOf('=');
        if (i < 0) return { left: p, right: '' };
        return { left: p.slice(0, i).trim(), right: p.slice(i + 1).trim() };
      });
    } else if (row.type === 'order') {
      q.answer = csv(row.answer);
      q.options = csv(row.shuffle).length ? csv(row.shuffle) : q.answer.slice().reverse();
    } else {
      q.options = csv(row.options);
      q.answer = String(row.answer || '').trim();
      var ai = q.options.indexOf(q.answer);
      if (ai >= 0) q.answer_index = ai;
    }
    if (row.wrong_feedback) q.wrong_feedback = String(row.wrong_feedback).trim();
    return q;
  }

  /* سؤال من السيرفر → صفّ إدخال */
  function toRow(q) {
    q = q || {};
    var t = q.type || 'choice';
    return {
      type: t,
      prompt: q.prompt || '',
      options: (q.options || []).join(', '),
      answer: t === 'order' ? (q.answer || []).join(', ') : (q.answer == null ? '' : String(q.answer)),
      shuffle: t === 'order' ? (q.options || []).join(', ') : '',
      pairs: (q.pairs || []).map(function (p) { return p.left + '=' + p.right; }).join(', '),
      wrong_feedback: q.wrong_feedback || ''
    };
  }

  M.screens.lessons = function (main) {
    var db = M.db;
    var isManager = M.session && M.session.role === 'manager';
    var perms = (M.session && M.session.perms) || {};
    var canAdd = isManager || perms.add_lessons === true;
    var canAssign = isManager || perms.assign === true;
    var state = { level: M.state.lessonLevel || '', q: '', list: [], busy: false, editId: null, addOpen: false, draft: null };

    var wrap = h('div', 'm-screen');
    var bar = h('div', 'm-bar');
    bar.appendChild(h('h1', 'm-h1', '📖 الدروس'));
    var count = h('span', 'm-count', '');
    bar.appendChild(count);
    bar.appendChild(h('div', 'm-bar-sp'));
    var addBtn = null;
    if (canAdd) {
      addBtn = btn('+ درس جديد', 'teal', function () { state.addOpen = !state.addOpen; state.editId = null; state.draft = blank(); paint(); });
      bar.appendChild(addBtn);
    }
    wrap.appendChild(bar);
    wrap.appendChild(h('p', 'm-sub', 'المنهج نفسه بقى في السيرفر. اللي بتضيفيه هنا بيظهر في التطبيق على طول، وأي درس أساسي بتعملي نسخة منه بتغلب نسخته الأصلية.'));

    var filters = h('div', 'm-pills');
    var searchIn = h('input', 'm-input m-input-sm');
    searchIn.type = 'search';
    searchIn.placeholder = 'دوّري باسم الدرس…';
    searchIn.oninput = function () { state.q = searchIn.value; paint(); };
    filters.appendChild(searchIn);
    var levelSel = M.select(LEVELS, state.level);
    levelSel.onchange = function () { state.level = levelSel.value; M.state.lessonLevel = levelSel.value; load(); };
    filters.appendChild(levelSel);
    wrap.appendChild(filters);

    var listBox = h('div', 'm-list m-lessons');
    wrap.appendChild(listBox);
    var msg = h('div', 'm-auth-msg');
    wrap.appendChild(msg);

    function blank() {
      return {
        level: state.level || 'kg1', subject: '', book: '', idx: 0, title: '',
        activity: 'read', toIdx: 0, questions: []
      };
    }

    function load() {
      state.busy = true;
      msg.textContent = '';
      listBox.innerHTML = '<div class="m-empty">بتحمّل…</div>';
      var f = { level: state.level || null };
      Promise.resolve(db.lessons(f)).then(function (list) {
        state.list = list || [];
        state.busy = false;
        paint();
      }).catch(function (e) {
        state.busy = false;
        listBox.innerHTML = '';
        msg.textContent = (e && e.message) || 'مش قادر أجيب الدروس';
      });
    }

    function filtered() {
      var q = String(state.q || '').trim().toLowerCase();
      if (!q) return state.list;
      return state.list.filter(function (l) {
        return String(l.title || '').toLowerCase().indexOf(q) >= 0 ||
          String(l.subject || '').toLowerCase().indexOf(q) >= 0;
      });
    }

    function field(label, input) {
      var f = h('label', 'm-field');
      f.appendChild(h('span', 'm-field-t', label));
      f.appendChild(input);
      return f;
    }
    function textInput(value, placeholder, cls) {
      var i = h('input', 'm-input' + (cls ? ' ' + cls : ''));
      i.value = value == null ? '' : value;
      if (placeholder) i.placeholder = placeholder;
      return i;
    }

    /* محرّر الدرس — بيتفتح جوّه الكارت نفسه */
    function editor(card, draft, isNew, onDone) {
      var box = h('div', 'm-lesson-edit');
      var titleIn = textInput(draft.title, 'اسم الدرس');
      titleIn.oninput = function () { draft.title = titleIn.value; };
      box.appendChild(field('اسم الدرس', titleIn));
      var row1 = h('div', 'm-row');
      var subIn = textInput(draft.subject, 'المادة (ar / en / quran…)');
      subIn.oninput = function () { draft.subject = subIn.value; };
      var bookIn = textInput(draft.book, 'الكتاب (ar-b1…)');
      bookIn.oninput = function () { draft.book = bookIn.value; };
      var idxIn = textInput(draft.idx, 'الترتيب', 'm-input-num');
      idxIn.oninput = function () { draft.idx = +idxIn.value || 0; };
      row1.appendChild(field('المادة', subIn));
      row1.appendChild(field('الكتاب', bookIn));
      row1.appendChild(field('الترتيب', idxIn));
      box.appendChild(row1);
      var lvlSel = M.select(LEVELS.slice(1), draft.level);
      lvlSel.disabled = !isNew;
      box.appendChild(field('المستوى', lvlSel));
      /* المدى ونوع النشاط — للدرس الجديد بس */
      var actSel = null, fromIn = null, toIn = null;
      if (isNew) {
        var rangeRow = h('div', 'm-row');
        fromIn = textInput(draft.idx, 'من درس', 'm-input-num');
        fromIn.oninput = function () { draft.idx = +fromIn.value || 0; };
        toIn = textInput(draft.toIdx == null ? draft.idx : draft.toIdx, 'إلى درس', 'm-input-num');
        toIn.oninput = function () { draft.toIdx = +toIn.value || 0; };
        rangeRow.appendChild(field('من درس', fromIn));
        rangeRow.appendChild(field('إلى درس', toIn));
        box.appendChild(rangeRow);
        box.appendChild(h('p', 'm-sub', 'لو «إلى» أكبر من «من»، بيتعمل درس لكل واحد في المدى بنفس الإعدادات.'));
        actSel = M.select([
          { id: 'read', name: 'قراءة مع ترديد' },
          { id: 'quiz', name: 'قراءة مع اختبار' },
          { id: 'game', name: 'مع لعبة' }
        ], draft.activity || 'read');
        actSel.onchange = function () { draft.activity = actSel.value; };
        box.appendChild(field('نوع النشاط', actSel));
      }

      var qsBox = h('div', 'm-lesson-qs');
      box.appendChild(h('div', 'm-lesson-qs-t', 'الأسئلة'));
      box.appendChild(qsBox);

      function paintQs() {
        qsBox.innerHTML = '';
        if (!draft.questions.length) qsBox.appendChild(h('div', 'm-empty', 'مفيش أسئلة لسه'));
        draft.questions.forEach(function (row, qi) {
          var qBox = h('div', 'm-lesson-q');
          var head = h('div', 'm-lesson-q-h');
          head.appendChild(h('b', null, 'سؤال ' + ar(qi + 1)));
          var del = btn('شيل', 'ghost sm', function () { draft.questions.splice(qi, 1); paintQs(); });
          head.appendChild(del);
          qBox.appendChild(head);
          var pr = textInput(row.prompt, 'نص السؤال');
          pr.oninput = function () { row.prompt = pr.value; };
          qBox.appendChild(field('السؤال', pr));
          var tSel = M.select([{ id: 'choice', name: 'اختيار من متعدد' }, { id: 'order', name: 'ترتيب' }, { id: 'match', name: 'توصيل' }], row.type);
          tSel.onchange = function () { row.type = tSel.value; paintQs(); };
          qBox.appendChild(field('النوع', tSel));
          if (row.type === 'match') {
            var pa = textInput(row.pairs, 'A=apple, L=lion');
            pa.oninput = function () { row.pairs = pa.value; };
            qBox.appendChild(field('الأزواج (يسار=يمين)', pa));
          } else if (row.type === 'order') {
            var an = textInput(row.answer, 'بالترتيب الصح: أ, ب, ج');
            an.oninput = function () { row.answer = an.value; };
            qBox.appendChild(field('الترتيب الصح', an));
            var sh = textInput(row.shuffle, 'اختياري: الترتيب المبعتر');
            sh.oninput = function () { row.shuffle = sh.value; };
            qBox.appendChild(field('الترتيب المبعتر', sh));
          } else {
            var op = textInput(row.options, 'الخيارات مفصولة بفاصلة');
            op.oninput = function () { row.options = op.value; };
            qBox.appendChild(field('الخيارات', op));
            var ans = textInput(row.answer, 'الإجابة (لازم تكون واحدة من الخيارات)');
            ans.oninput = function () { row.answer = ans.value; };
            qBox.appendChild(field('الإجابة', ans));
          }
          var wf = textInput(row.wrong_feedback, 'اختياري: كلام لو غلط');
          wf.oninput = function () { row.wrong_feedback = wf.value; };
          qBox.appendChild(field('لو غلط', wf));
          qsBox.appendChild(qBox);
        });
      }
      paintQs();

      box.appendChild(btn('+ سؤال', 'ghost', function () {
        draft.questions.push({ type: 'choice', prompt: '', options: '', answer: '', shuffle: '', pairs: '', wrong_feedback: '' });
        paintQs();
      }));

      var actions = h('div', 'm-row m-lesson-actions');
      var save = btn('حفظ الدرس', 'teal', function () {
        save.disabled = true;
        draft.title = titleIn.value;
        draft.subject = subIn.value;
        draft.book = bookIn.value;
        /* «من درس» هو اللي بيحدد البداية في الدرس الجديد — «الترتيب» بيفضل للعرض بس */
        draft.idx = +((isNew && fromIn) ? fromIn.value : idxIn.value) || 0;
        draft.level = lvlSel.value;
        var payload = {
          level: draft.level, subject: String(draft.subject || '').trim(), book: String(draft.book || '').trim(),
          idx: draft.idx, title: String(draft.title || '').trim(),
          body: { questions: draft.questions.map(buildQuestion) }
        };
        if (!payload.subject || !payload.book) {
          msg.textContent = 'المادة والكتاب مطلوبين';
          save.disabled = false;
          return;
        }
        var from = +payload.idx || 0;
        var to = (draft.toIdx == null) ? from : +draft.toIdx;
        if (to < from) to = from;
        var p;
        if (isNew && to > from) {
          p = db.bulkLessons({
            level: payload.level, subject: payload.subject, book: payload.book,
            from_idx: from, to_idx: to, activity: draft.activity || 'read', title: payload.title
          });
        } else if (isNew) {
          p = db.addLesson(Object.assign({}, payload, { activity: draft.activity || 'read' }));
        } else {
          p = db.updateLesson(draft.id, { title: payload.title, body: payload.body, idx: payload.idx, subject: payload.subject, book: payload.book });
        }
        Promise.resolve(p).then(function () {
          M.toast(isNew ? 'اتضاف الدرس' : 'اتحفظ الدرس');
          state.editId = null; state.addOpen = false;
          load();
          if (onDone) onDone();
        }).catch(function (e) {
          msg.textContent = (e && e.message) || 'مش قادر أحفظ';
          save.disabled = false;
        });
      });
      actions.appendChild(save);
      actions.appendChild(btn('إلغاء', 'ghost', function () {
        state.editId = null; state.addOpen = false; paint();
      }));
      box.appendChild(actions);
      card.appendChild(box);
    }

    function card(l) {
      var c = h('div', 'm-card m-lesson' + (l.mine ? ' mine' : ''));
      var head = h('div', 'm-lesson-head');
      var cb = h('input', 'm-check');
      cb.type = 'checkbox';
      cb.checked = !l.hidden;
      cb.disabled = !l.mine;
      cb.title = l.mine ? 'ظاهر في التطبيق' : 'درس أساسي — اععملي نسخة عشان تتحكمي فيه';
      cb.onchange = function () {
        cb.disabled = true;
        Promise.resolve(db.updateLesson(l.id, { hidden: !cb.checked })).then(function () {
          l.hidden = !cb.checked;
          cb.disabled = false;
          M.toast(cb.checked ? 'الدرس ظاهر' : 'الدرس مخفي');
        }).catch(function (e) {
          cb.checked = !cb.checked;
          cb.disabled = false;
          msg.textContent = (e && e.message) || 'مش قادر أغيّر';
        });
      };
      head.appendChild(cb);
      var title = h('div', 'm-lesson-t', l.title || '(من غير اسم)');
      head.appendChild(title);
      c.appendChild(head);
      var meta = h('div', 'm-lesson-m',
        M.levelName(l.level) + ' · ' + (l.subject || '—') + ' · ' + (l.book || '—') +
        ' · درس ' + ar((l.idx || 0) + 1) + ' · ' + ar(l.questions || 0) + ' سؤال' + (l.mine ? ' · بتاعنا' : ' · أساسي'));
      c.appendChild(meta);
      if (canAssign) {
        var arow = h('div', 'm-row');
        arow.appendChild(btn('تعيين كواجب', 'teal sm', function () {
          var box = h('div', 'm-form m-assign-box');
          var clsSel = M.select([{ id: '', name: 'اختاري القاعة' }], '');
          Promise.resolve(db.classes()).then(function (list) {
            clsSel.innerHTML = '';
            var ph = h('option', null, 'اختاري القاعة'); ph.value = ''; clsSel.appendChild(ph);
            (list || []).forEach(function (c) {
              var o = h('option', null, c.name); o.value = c.id; clsSel.appendChild(o);
            });
            if (list && list.length === 1) clsSel.value = list[0].id;
          });
          var due = h('input', 'm-input');
          due.type = 'date';
          due.lang = 'ar-EG'; due.dir = 'rtl';
          var today = new Date();
          due.value = today.toISOString().slice(0, 10);
          var act = M.select([
            { id: 'read', name: 'قراءة وترديد' },
            { id: 'quiz', name: 'قراءة واختبار' },
            { id: 'game', name: 'مع لعبة' }
          ], l.activity || 'read');
          var msg2 = h('div', 'm-auth-msg');
          box.appendChild(field('القاعة', clsSel));
          box.appendChild(field('تاريخ التسليم', due));
          /* حقل التاريخ بيبان بصيغة المتصفح (12/19/2026) — بنكتب التاريخ بالعربي تحته */
          var dueNote = h('div', 'm-empty sm');
          dueNote.style.cssText = 'font-size:12px;font-weight:700;color:#8A7F6B;margin:-4px 0 8px';
          function dueText() {
            try {
              var d = new Date(due.value + 'T00:00:00');
              if (isNaN(d.getTime())) { dueNote.textContent = ''; return; }
              var days = ['الأحد', 'الاتنين', 'التلاتا', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
              var mon = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
              dueNote.textContent = 'التسليم: ' + days[d.getDay()] + ' ' + d.getDate() + ' ' + mon[d.getMonth()];
            } catch (e) { dueNote.textContent = ''; }
          }
          due.addEventListener('change', dueText); dueText();
          box.appendChild(dueNote);
          box.appendChild(field('النوع', act));
          box.appendChild(btn('عيّني الواجب', 'teal sm', function () {
            if (!clsSel.value) { msg2.textContent = 'اختاري القاعة'; return; }
            if (!/^\d{4}-\d{2}-\d{2}$/.test(due.value)) { msg2.textContent = 'اختاري تاريخ التسليم'; return; }
            db.assign({ lesson_id: l.id, class_id: clsSel.value, due_date: due.value, activity: act.value })
              .then(function () {
                M.toast('اتعيّن الواجب');
                if (box.parentNode) box.parentNode.removeChild(box);
              }).catch(function (e) { msg2.textContent = (e && e.message) || 'مش قادر أعيّن'; });
          }));
          box.appendChild(msg2);
          c.appendChild(box);
        }));
        c.appendChild(arow);
      }
      if (canAdd && l.mine) {
        var row = h('div', 'm-row');
        row.appendChild(btn('تعديل', 'ghost sm', function () {
          state.addOpen = false;
          Promise.resolve(db.lesson(l.id)).then(function (full) {
            var body = (full && full.body) || {};
            state.draft = {
              id: l.id, level: l.level, subject: l.subject, book: l.book, idx: l.idx, title: l.title,
              questions: (body.questions || []).map(toRow)
            };
            state.editId = l.id;
            paint();
          }).catch(function (e) { msg.textContent = (e && e.message) || 'مش قادر أفتح الدرس'; });
        }));
        row.appendChild(btn('حذف', 'ghost sm danger', function () {
          Promise.resolve(db.deleteLesson(l.id)).then(function () {
            M.toast('اتمسح الدرس');
            load();
          }).catch(function (e) { msg.textContent = (e && e.message) || 'مش قادر أمسح'; });
        }));
        c.appendChild(row);
      }
      return c;
    }

    function paint() {
      listBox.innerHTML = '';
      var list = filtered();
      count.textContent = ar(list.length) + ' درس';
      if (state.addOpen && state.draft) {
        var addCard = h('div', 'm-card m-lesson');
        addCard.appendChild(h('div', 'm-lesson-t', 'درس جديد'));
        editor(addCard, state.draft, true);
        listBox.appendChild(addCard);
      }
      if (!list.length && !state.addOpen) listBox.appendChild(h('div', 'm-empty', 'مفيش دروس هنا لسه'));
      list.forEach(function (l) {
        if (state.editId === l.id) {
          var c = h('div', 'm-card m-lesson mine');
          editor(c, state.draft, false);
          listBox.appendChild(c);
          return;
        }
        listBox.appendChild(card(l));
      });
    }

    load();
    return wrap;
  };
})();
