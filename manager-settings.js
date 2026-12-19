/* لوحة الحضانة — الإعدادات: اسم الحضانة، أسماء القاعات، كود الحضانة،
   ولينك خطة الحضانة. وكمان نسخة احتياطية من بيانات الجهاز. */
(function () {
  'use strict';
  var M = window.Mgr;
  if (!M) return;
  M.screens = M.screens || {};
  var h = M.h, btn = M.btn, ar = M.ar;

  M.screens.settings = function (main) {
    var db = M.db;
    var wrap = h('div', 'm-screen m-narrow');

    var bar = h('div', 'm-bar');
    bar.appendChild(h('h1', 'm-h1', '⚙️ الإعدادات'));
    wrap.appendChild(bar);

    /* ---- اسم الحضانة + الكود ---- */
    var c1 = h('section', 'm-card');
    c1.appendChild(h('h2', 'm-h2', '🏠 الحضانة'));
    var name = M.input({ placeholder: 'اسم الحضانة' });
    var code = M.input({ placeholder: 'كود الحضانة', inputmode: 'text' });
    var fName = M.field('اسم الحضانة', name);
    var fCode = M.field('كود الحضانة — بتديه للمعلمات عشان يدخلوا', code);
    c1.appendChild(fName); c1.appendChild(fCode);
    var row1 = h('div', 'm-form');
    row1.appendChild(btn('حفظ', 'teal', function () {
      db.updateNursery({ name: name.value, code: code.value }).then(function (n) {
        M.toast('اتحفظ ✓');
        M.render();
      }).catch(M.errBox);
    }));
    row1.appendChild(btn('كود جديد', 'ghost', function () {
      code.value = 'HAMZA-' + String(Math.floor(1000 + Math.random() * 9000));
    }));
    c1.appendChild(row1);
    wrap.appendChild(c1);

    /* ---- وضع الإجازة: فترة + شارة + السماح بالمستوى الأعلى ---- */
    var cv = h('section', 'm-card');
    var cvh = h('div', 'm-card-head');
    cvh.appendChild(h('h2', 'm-h2', '🌴 وضع الإجازة'));
    var vBadge = h('span', 'm-badge vac', 'إجازة');
    vBadge.style.cssText = 'display:none;background:#FFF1C9;color:#8A6D1B;border:1px solid #E8CF8A;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:800';
    cvh.appendChild(vBadge);
    cv.appendChild(cvh);
    cv.appendChild(h('p', 'm-sub', 'حددي الفترة لو الحضانة في إجازة. الشارة بتظهر للمعلمات والأهل، والواجب اليومي ما بيتطلبش خلالها.'));
    var vFrom = M.input({ placeholder: 'من تاريخ' }); vFrom.type = 'date'; vFrom.lang = 'ar-EG'; vFrom.dir = 'rtl';
    var vTo = M.input({ placeholder: 'إلى تاريخ' }); vTo.type = 'date'; vTo.lang = 'ar-EG'; vTo.dir = 'rtl';
    cv.appendChild(M.field('من تاريخ', vFrom));
    cv.appendChild(M.field('إلى تاريخ', vTo));
    var vAllow = h('label', 'm-check-row');
    var vCb = h('input', 'm-check'); vCb.type = 'checkbox';
    vAllow.appendChild(vCb);
    vAllow.appendChild(h('span', null, 'اسمح بالمستوى الأعلى في الإجازة'));
    cv.appendChild(vAllow);
    var vMsg = h('div', 'm-auth-msg');
    var vRow = h('div', 'm-form');
    vRow.appendChild(btn('احفظ الإجازة', 'teal', function () {
      vMsg.textContent = '';
      db.updateNursery({ vacation_from: vFrom.value || null, vacation_to: vTo.value || null, allow_higher_level: !!vCb.checked })
        .then(function (n) {
          M.toast('اتحفظت الإجازة');
          vBadge.style.display = (n && n.on_vacation) ? '' : 'none';
        })
        .catch(function (e) { vMsg.textContent = (e && e.message) || 'مش قادر أحفظ'; });
    }));
    vRow.appendChild(btn('شيل الإجازة', 'ghost', function () {
      vFrom.value = ''; vTo.value = ''; vCb.checked = false;
      db.updateNursery({ vacation_from: null, vacation_to: null, allow_higher_level: false })
        .then(function () { M.toast('اتشالت الإجازة'); vBadge.style.display = 'none'; })
        .catch(function (e) { vMsg.textContent = (e && e.message) || 'مش قادر أشيل'; });
    }));
    cv.appendChild(vRow);
    cv.appendChild(vMsg);
    wrap.appendChild(cv);

    /* ---- أسماء القاعات ---- */
    var c2 = h('section', 'm-card');
    var c2h = h('div', 'm-card-head');
    c2h.appendChild(h('h2', 'm-h2', '🏫 أسماء القاعات'));
    c2h.appendChild(btn('إدارة القاعات', 'ghost sm', function () { M.go('rooms'); }));
    c2.appendChild(c2h);
    var clsList = h('div', 'm-rows');
    c2.appendChild(clsList);
    var c2f = h('div', 'm-form');
    var newName = M.input({ placeholder: 'اسم قاعة جديدة' });
    c2f.appendChild(newName);
    c2f.appendChild(btn('+ ضيفي قاعة', 'teal sm', function () {
      db.createClass({ name: newName.value, level: 'pre' }).then(function () {
        newName.value = ''; M.toast('اتضافت'); fill();
      }).catch(M.errBox);
    }));
    c2.appendChild(c2f);
    wrap.appendChild(c2);

    /* ---- الخطة ---- */
    var c3 = h('section', 'm-card');
    c3.appendChild(h('h2', 'm-h2', '📚 خطة الحضانة'));
    c3.appendChild(h('p', 'm-sub', 'الخطة هي اللي الواجب والاختبارات بيقروا منها — أي درس مش في الخطة مش بيتدرّس.'));
    var c3f = h('div', 'm-form');
    c3f.appendChild(btn('افتحي خطة الحضانة', 'teal', function () { M.go('plan'); }));
    c3.appendChild(c3f);
    wrap.appendChild(c3);

    /* ---- البيانات ---- */
    var c4 = h('section', 'm-card');
    c4.appendChild(h('h2', 'm-h2', '💾 البيانات'));
    c4.appendChild(h('div', 'm-kv',
      '<div><span>التخزين</span><b>' + M.modeLabel() + '</b></div>' +
      (M.mode === 'local' ? '<div><span>المكان</span><b>المتصفح ده بس — مسح بيانات الموقع بيمسحها</b></div>' +
        '<div><span>النسخة الاحتياطية</span><b>نزّلي نسخة كل يوم، والملف ده هو اللي بترجعي منه لو الجهاز اتغير</b></div>' : '')));
    var row4 = h('div', 'm-form');
    if (M.mode === 'local') {
      row4.appendChild(btn('نزّلي نسخة', 'ghost', function () {
        db.exportAll().then(function (d) {
          var blob = new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'manager-backup-' + M.today() + '.json';
          a.click();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        });
      }));
      /* الاستيراد: <label> فيه input مخفي — الضغط عليه بيفتح منتقي الملفات
         من المتصفح نفسه، من غير أي كود زيادة. */
      var pick = h('label', 'm-btn ghost');
      pick.setAttribute('role', 'button');
      pick.setAttribute('tabindex', '0');
      var fileIn = document.createElement('input');
      fileIn.type = 'file';
      fileIn.accept = '.json,application/json';
      fileIn.className = 'm-file-hidden';
      fileIn.setAttribute('aria-label', 'استيرادي نسخة من ملف');
      pick.appendChild(fileIn);
      pick.appendChild(h('span', null, 'استيرادي نسخة'));
      row4.appendChild(pick);

      fileIn.onchange = function () {
        var f = fileIn.files && fileIn.files[0];
        if (!f) return;
        var fr = new FileReader();
        fr.onload = function () {
          var data = null;
          try { data = JSON.parse(String(fr.result)); } catch (e) {}
          if (!data || data.v !== 1) { M.toast('الملف ده مش نسخة من اللوحة'); return; }
          var nm = (data.nursery && data.nursery.name) ? data.nursery.name : '';
          var cnt = (data.children || []).length;
          M.confirm('هستبدل بيانات الجهاز ببيانات الملف' + (nm ? ' («' + nm + '»)' : '') +
            (cnt ? ' — ' + ar(cnt) + ' طفل' : '') + '. البيانات الحالية هتتمسح. متأكدة؟', function () {
            db.importAll(data).then(function () {
              M.state.classId = null; M.state.examClass = null;
              M.toast('اتقرأ الملف ✓');
              setTimeout(function () { location.reload(); }, 500);
            }).catch(M.errBox);
          });
        };
        fr.readAsText(f);
      };

      row4.appendChild(btn('ابدأي من جديد', 'danger', function () {
        M.confirm('هيرجع كل حاجة لبيانات البداية (قاعات وأطفال ودرجات). متأكدة؟', function () {
          db.reset().then(function () {
            M.state.classId = null; M.state.examClass = null;
            M.toast('رجعنا للبداية');
            setTimeout(function () { location.reload(); }, 500);
          });
        });
      }));
    }
    c4.appendChild(row4);
    wrap.appendChild(c4);

    function fill() {
      db.nursery().then(function (n) {
        try {
          if (n) {
            vFrom.value = n.vacation_from ? String(n.vacation_from).slice(0, 10) : '';
            vTo.value = n.vacation_to ? String(n.vacation_to).slice(0, 10) : '';
            vCb.checked = !!n.allow_higher_level;
            vBadge.style.display = n.on_vacation ? '' : 'none';
          }
        } catch (e) {}
        name.value = n.name; code.value = n.code;
      }).catch(M.errBox);
      db.classes().then(function (cs) {
        clsList.innerHTML = '';
        if (!cs.length) clsList.appendChild(h('div', 'm-empty sm', 'مفيش قاعات'));
        cs.forEach(function (c) {
          var r = h('div', 'm-row');
          r.appendChild(h('div', 'm-row-main',
            '<b>قاعة ' + c.name + '</b><span>' + M.levelName(c.level) + ' · ' + ar(c.children_count) + ' طفل</span>'));
          r.appendChild(btn('✏️', 'm-icon', function () {
            var n = window.prompt('اسم القاعة', c.name);
            if (n == null) return;
            db.renameClass(c.id, n).then(function () { fill(); }).catch(M.errBox);
          }, { title: 'تعديل', 'aria-label': 'تعديل' }));
          r.appendChild(btn('🗑', 'm-icon danger', function () {
            M.confirm('أحذف قاعة «' + c.name + '» وكل أطفالها؟', function () {
              db.deleteClass(c.id).then(fill).catch(M.errBox);
            });
          }, { title: 'حذف', 'aria-label': 'حذف' }));
          clsList.appendChild(r);
        });
      }).catch(M.errBox);
    }
    fill();
    return wrap;
  };
})();
