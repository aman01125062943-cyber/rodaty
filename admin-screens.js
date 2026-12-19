/* لوحة السوبر أدمن — الشاشات (بتسجّل نفسها في Admin.screens) */
(function () {
  'use strict';
  var A = window.Admin;
  if (!A || !A.screens) return;
  var U = A.ui;
  var h = U.h, btn = U.btn, inp = U.inp, sel = U.sel, field = U.field, toast = U.toast,
    confirm = U.confirm, errBox = U.errBox, money = U.money, dateShort = U.dateShort,
    tag = U.tag, statusTag = U.statusTag, daysText = U.daysText, tbl = U.tbl, td = U.td;
  var R = A.rules;

  function kpi(label, value, hint, cls) {
    var c = h('div', 'adm-kpi' + (cls ? ' ' + cls : ''));
    c.appendChild(h('span', 'adm-kpi-l', label));
    c.appendChild(h('b', 'adm-kpi-v', value));
    if (hint) c.appendChild(h('span', 'adm-kpi-h', hint));
    return c;
  }
  var PLAN_NAME = { launch: 'إطلاق', standard: 'عادي', large: 'من 51 لـ 100', custom: 'عرض خاص' };
  function planName(p) { return PLAN_NAME[p] || '—'; }
  function nurseryOptions(rows) {
    return rows.map(function (r) { return { id: r.id, name: r.name + ' — ' + r.code }; });
  }

  /* ================= نظرة عامة ================= */
  A.screens.home = function (main) {
    var wrap = h('div', 'm-screen');
    var bar = h('div', 'm-bar');
    bar.appendChild(h('h1', 'm-h1', '📊 نظرة عامة'));
    bar.appendChild(h('div', 'm-bar-sp'));
    bar.appendChild(btn('+ حضانة جديدة', 'teal', function () { A.go('nurseries'); }));
    wrap.appendChild(bar);
    wrap.appendChild(h('p', 'm-sub', 'كل رقم هنا محسوب من التواريخ والمدفوعات — مفيش رقم مكتوب بإيد.'));
    var kpis = h('div', 'adm-kpis');
    var alerts = h('div', 'adm-grid');
    wrap.appendChild(kpis);
    wrap.appendChild(alerts);

    A.db.stats().then(function (s) {
      kpis.innerHTML = '';
      kpis.appendChild(kpi('مشتركة', s.by.active || 0, 'مدفوع وشغال'));
      kpis.appendChild(kpi('في تجربة', s.by.trial || 0, 'منهم ' + s.trials_soon + ' بيخلصوا في ٣ أيام', 'teal'));
      kpis.appendChild(kpi('متأخرة', s.by.overdue || 0, 'في فترة السماح'));
      kpis.appendChild(kpi('قراءة فقط', s.by.readonly || 0, 'التجربة أو الدفع خلص', 'warn'));
      kpis.appendChild(kpi('معلّقة', s.by.suspended || 0, 'موقوفة من هنا', 'bad'));
      kpis.appendChild(kpi('مستنية تفعيل', s.by.pending || 0, 'لسه ما اتفعّلتش'));
      kpis.appendChild(kpi('إيراد شهري متكرر', money(s.mrr), 'حضانات مشتركة', 'ok'));
      kpis.appendChild(kpi('اشتراكات أسر', money(s.fam_mrr), s.families + ' أسرة', 'ok'));
      kpis.appendChild(kpi('تجديد خلال ٧ أيام', s.due_soon, 'محتاج متابعة'));

      /* محتاج تصرف */
      var need = s.rows.filter(function (r) {
        return r.status_now === 'pending' || r.status_now === 'overdue' ||
          (r.status_now === 'trial' && r.days_left != null && r.days_left <= 3) ||
          (r.status_now === 'active' && r.days_left != null && r.days_left <= 7);
      }).sort(function (a, b) { return (a.days_left == null ? 99 : a.days_left) - (b.days_left == null ? 99 : b.days_left); });

      var c1 = h('section', 'm-card');
      var c1h = h('div', 'm-card-head');
      c1h.appendChild(h('h2', 'm-h2', '🔔 محتاج تصرف'));
      c1h.appendChild(h('span', 'm-count', need.length + ' حضانة'));
      c1.appendChild(c1h);
      if (!need.length) c1.appendChild(h('div', 'm-empty', 'مفيش حاجة مستعجلة النهاردة.'));
      need.forEach(function (r) {
        var row = h('div', 'm-row');
        var m = h('div', 'm-row-main');
        m.appendChild(h('b', null, r.name));
        m.appendChild(h('span', null, (r.status_now === 'pending' ? 'مستنية تفعيل المديرة' :
          r.status_now === 'trial' ? 'تجربة · ' + daysText(r.days_left) :
          r.status_now === 'overdue' ? 'متأخر · ' + daysText(r.days_left) : 'تجديد · ' + daysText(r.days_left)) +
          (r.price ? ' · ' + money(r.price) : '')));
        row.appendChild(m);
        row.appendChild(statusTag(r));
        row.appendChild(btn('فتح', 'ghost sm', function () { A.go('nursery', r.id); }));
        c1.appendChild(row);
      });
      alerts.appendChild(c1);

      var c2 = h('section', 'm-card');
      c2.appendChild(h('h2', 'm-h2', '📋 آخر الحركة'));
      A.db.log().then(function (log) {
        (log || []).slice(0, 8).forEach(function (x) {
          var row = h('div', 'm-row');
          var m = h('div', 'm-row-main');
          m.appendChild(h('b', null, x.action + ' · ' + (x.target || '')));
          m.appendChild(h('span', null, (x.detail || '') + ' · ' + String(x.at).slice(0, 16).replace('T', ' ')));
          row.appendChild(m);
          c2.appendChild(row);
        });
        if (!log || !log.length) c2.appendChild(h('div', 'm-empty', 'مفيش حركة لسه'));
      }).catch(errBox);
      alerts.appendChild(c2);
    }).catch(errBox);
    return wrap;
  };

  /* ================= الحضانات ================= */
  A.screens.nurseries = function (main) {
    var wrap = h('div', 'm-screen');
    var bar = h('div', 'm-bar');
    bar.appendChild(h('h1', 'm-h1', '🏫 الحضانات'));
    var count = h('span', 'm-count', '');
    bar.appendChild(count);
    bar.appendChild(h('div', 'm-bar-sp'));
    var q = inp({ placeholder: 'دوّر باسم أو كود أو مدينة', class: 'm-input m-input-sm' });
    q.value = A.state.q || '';
    q.oninput = function () { A.state.q = q.value; fill(); };
    bar.appendChild(q);
    bar.appendChild(btn('+ حضانة جديدة', 'teal', function () { form.style.display = form.style.display === 'none' ? '' : 'none'; }));
    wrap.appendChild(bar);

    var dev = A.deviceNursery();
    if (dev) {
      var devBar = h('div', 'adm-note');
      devBar.appendChild(h('span', null, 'الحضانة اللي على المتصفح ده: <b>' + dev.name + '</b> · كود <bdi class="m-ltr">' + dev.code + '</bdi> · ' + dev.children_count + ' طفل'));
      devBar.appendChild(btn('ضيفها للسوبر أدمن', 'ghost sm', function () {
        A.db.createNursery({ name: dev.name, code: dev.code, children_count: dev.children_count })
          .then(function () { toast('اتضافت ✓'); fill(); }).catch(errBox);
      }));
      wrap.appendChild(devBar);
    }

    /* فورم الإضافة */
    var form = h('section', 'm-card adm-form');
    form.style.display = 'none';
    form.appendChild(h('h2', 'm-h2', 'حضانة جديدة'));
    var fName = inp({ placeholder: 'اسم الحضانة' });
    var fCode = inp({ placeholder: 'كود الحضانة (فاضي = يتولد)' });
    var fCity = inp({ placeholder: 'المدينة' });
    var fPhone = inp({ placeholder: 'تليفون المديرة' });
    var fMgr = inp({ placeholder: 'اسم المديرة' });
    var fKids = inp({ placeholder: 'عدد الأطفال', inputmode: 'numeric' });
    var fRef = inp({ placeholder: 'كود إحالة (اختياري)' });
    var grid = h('div', 'adm-fgrid');
    grid.appendChild(field('اسم الحضانة', fName));
    grid.appendChild(field('الكود', fCode));
    grid.appendChild(field('المدينة', fCity));
    grid.appendChild(field('تليفون المديرة', fPhone));
    grid.appendChild(field('اسم المديرة', fMgr));
    grid.appendChild(field('عدد الأطفال', fKids));
    grid.appendChild(field('كود إحالة', fRef));
    form.appendChild(grid);
    var frow = h('div', 'm-form');
    frow.appendChild(btn('أضف الحضانة', 'teal', function () {
      A.db.createNursery({ name: fName.value, code: fCode.value, city: fCity.value, phone: fPhone.value,
        manager_name: fMgr.value, children_count: fKids.value, referral_code: fRef.value })
        .then(function () { toast('اتضافت ✓ — مستنية تفعيل المديرة'); form.style.display = 'none'; fill(); })
        .catch(errBox);
    }));
    frow.appendChild(btn('إلغاء', 'ghost', function () { form.style.display = 'none'; }));
    form.appendChild(frow);
    wrap.appendChild(form);

    var pills = h('div', 'm-pills');
    var statuses = [{ id: 'all', name: 'الكل' }].concat(Object.keys(A.STATUS).map(function (k) {
      return { id: k, name: A.STATUS[k].name };
    }));
    statuses.forEach(function (s) {
      var b = btn(s.name, 'm-pill sm' + (A.state.status === s.id ? ' on' : ''), function () {
        A.state.status = s.id;
        Array.prototype.forEach.call(pills.children, function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        fill();
      });
      pills.appendChild(b);
    });
    wrap.appendChild(pills);

    var holder = h('div', 'adm-table-wrap');
    wrap.appendChild(holder);

    function fill() {
      A.db.list().then(function (rows) {
        var qq = (A.state.q || '').trim().toLowerCase();
        var list = rows.filter(function (r) {
          if (A.state.status !== 'all' && r.status_now !== A.state.status) return false;
          if (!qq) return true;
          return (r.name + ' ' + r.code + ' ' + (r.city || '')).toLowerCase().indexOf(qq) >= 0;
        });
        count.textContent = list.length + ' من ' + rows.length;
        holder.innerHTML = '';
        holder.appendChild(tbl(['الحضانة', 'المدينة', 'الأطفال', 'الخطة', 'السعر', 'الحالة', 'آخر يوم', ''], list, function (r) {
          var tr = h('tr');
          var name = h('td', 'm-name');
          name.setAttribute('data-l', 'الحضانة');
          name.innerHTML = '<b>' + r.name + '</b><span><bdi class="m-ltr">' + r.code + '</bdi> · مديرة: ' + (r.manager_name || '—') + '</span>';
          tr.appendChild(name);
          tr.appendChild(td('المدينة', r.city || '—'));
          tr.appendChild(td('الأطفال', String(r.children_count || 0)));
          tr.appendChild(td('الخطة', planName(r.plan)));
          tr.appendChild(td('السعر', r.price ? money(r.price) : '—'));
          var st = td('الحالة', '');
          st.appendChild(statusTag(r));
          tr.appendChild(st);
          tr.appendChild(td('آخر يوم', r.status_now === 'trial' ? dateShort(r.trial_ends_at) : dateShort(r.paid_until)));
          var acts = h('td', 'm-acts');
          acts.setAttribute('data-l', '');
          acts.appendChild(btn('فتح', 'ghost sm', function () { A.go('nursery', r.id); }));
          tr.appendChild(acts);
          return tr;
        }, 'مفيش حضانات بالفلتر ده'));
      }).catch(errBox);
    }
    fill();
    return wrap;
  };

  /* ================= تفاصيل حضانة ================= */
  A.screens.nursery = function (main, id) {
    var wrap = h('div', 'm-screen');
    var head = h('div', 'm-detail-head');
    head.appendChild(btn('→ رجوع', 'ghost sm', function () { A.go('nurseries'); }));
    var title = h('h1', 'm-h1', '…');
    head.appendChild(title);
    var stSlot = h('span', null, '');
    head.appendChild(stSlot);
    head.appendChild(h('div', 'm-bar-sp'));
    var acts = h('div', 'm-form');
    head.appendChild(acts);
    wrap.appendChild(head);
    var body = h('div', 'adm-grid');
    wrap.appendChild(body);

    function reload() {
      A.db.get(id).then(function (n) { paint(n); }).catch(function (e) { errBox(e); A.go('nurseries'); });
    }

    function paint(n) {
      title.textContent = n.name;
      stSlot.innerHTML = '';
      stSlot.appendChild(statusTag(n));
      acts.innerHTML = '';
      if (n.status_now === 'pending') {
        acts.appendChild(btn('فعّل المديرة (تجربة ١٤ يوم)', 'teal', function () {
          confirm('تفعيل ' + n.name + '؟ التجربة هتبدأ النهاردة ومدتها ' + R.trial_days + ' يوم.', function () {
            A.db.activate(n.id, { children_count: n.children_count }).then(function (x) {
              toast('اتفعّلت ✓ · ' + planName(x.plan) + ' · ' + money(x.price)); reload();
            }).catch(errBox);
          }, 'أيوه، فعّلها');
        }));
      } else {
        acts.appendChild(btn('تسجيل دفعة', 'teal', function () { payForm(n); }));
      }
      if (n.status_now === 'suspended') {
        acts.appendChild(btn('إلغاء التعليق', 'ghost', function () {
          A.db.resume(n.id).then(function () { toast('رجعنا التفعيل'); reload(); }).catch(errBox);
        }));
      } else {
        acts.appendChild(btn('تعليق', 'danger', function () { suspendForm(n); }));
      }
      acts.appendChild(btn('نزّل بياناتها', 'ghost', function () { download(n); }));

      body.innerHTML = '';
      /* ---- بيانات ---- */
      var c1 = h('section', 'm-card');
      c1.appendChild(h('h2', 'm-h2', '🏠 بيانات الحضانة'));
      var g = h('div', 'adm-fgrid');
      var fName = inp({ value: n.name });
      var fCity = inp({ value: n.city || '' });
      var fPhone = inp({ value: n.phone || '' });
      var fMgr = inp({ value: n.manager_name || '' });
      var fKids = inp({ value: String(n.children_count || 0), inputmode: 'numeric' });
      var fNote = inp({ value: n.note || '', placeholder: 'ملاحظة داخلية' });
      g.appendChild(field('الاسم', fName));
      g.appendChild(field('المدينة', fCity));
      g.appendChild(field('تليفون المديرة', fPhone));
      g.appendChild(field('اسم المديرة', fMgr));
      g.appendChild(field('عدد الأطفال', fKids));
      g.appendChild(field('ملاحظة', fNote));
      c1.appendChild(g);
      var kv = h('div', 'm-kv');
      kv.innerHTML =
        '<div><span>الكود</span><b><bdi class="m-ltr">' + n.code + '</bdi></b></div>' +
        '<div><span>كود الإحالة</span><b><bdi class="m-ltr">' + (n.referral_code || '—') + '</bdi></b></div>' +
        '<div><span>بدأت</span><b>' + dateShort(n.created_at) + '</b></div>' +
        (n.suspended_reason ? '<div><span>سبب التعليق</span><b>' + n.suspended_reason + '</b></div>' : '');
      c1.appendChild(kv);
      var row1 = h('div', 'm-form');
      row1.appendChild(btn('حفظ', 'teal', function () {
        A.db.updateNursery(n.id, { name: fName.value, city: fCity.value, phone: fPhone.value,
          manager_name: fMgr.value, children_count: fKids.value, note: fNote.value })
          .then(function () { toast('اتحفظ ✓'); reload(); }).catch(errBox);
      }));
      c1.appendChild(row1);
      body.appendChild(c1);

      /* ---- الاشتراك ---- */
      var c2 = h('section', 'm-card');
      c2.appendChild(h('h2', 'm-h2', '📄 الاشتراك'));
      var PR = A.prices();
      var planOpts = [
        { id: 'launch', name: 'إطلاق — ' + PR.launch + ' (أول 10)' },
        { id: 'standard', name: 'عادي — ' + PR.standard },
        { id: 'large', name: 'من 51 لـ 100 طفل — ' + PR.large },
        { id: 'custom', name: 'عرض خاص' }
      ];
      var fPlan = sel(planOpts, n.plan || 'standard');
      var fPrice = inp({ value: n.price != null ? String(n.price) : '', inputmode: 'numeric' });
      var fLimit = inp({ value: n.child_limit != null ? String(n.child_limit) : '', inputmode: 'numeric' });
      var fLock = inp({ value: n.price_locked_until || '', placeholder: 'YYYY-MM-DD' });
      var g2 = h('div', 'adm-fgrid');
      g2.appendChild(field('الخطة', fPlan));
      g2.appendChild(field('السعر الشهري', fPrice));
      g2.appendChild(field('حد الأطفال', fLimit));
      g2.appendChild(field('السعر مثبّت لحد', fLock));
      c2.appendChild(g2);
      var kv2 = h('div', 'm-kv');
      kv2.innerHTML =
        '<div><span>الحالة</span><b>' + n.status_name + '</b></div>' +
        '<div><span>المقترح</span><b>' + (n.suggest.price ? money(n.suggest.price) + ' · ' + planName(n.suggest.plan) : 'عرض خاص') + '</b></div>' +
        '<div><span>آخر يوم</span><b>' + (n.status_now === 'trial' ? dateShort(n.trial_ends_at) : dateShort(n.paid_until)) + ' · ' + daysText(n.days_left) + '</b></div>' +
        '<div><span>مدفوع إجمالي</span><b>' + money(n.paid_total) + '</b></div>';
      c2.appendChild(kv2);
      var row2 = h('div', 'm-form');
      row2.appendChild(btn('حفظ الخطة', 'teal', function () {
        A.db.setPlan(n.id, { plan: fPlan.value, price: fPrice.value, child_limit: fLimit.value,
          price_locked_until: fLock.value || null })
          .then(function () { toast('اتحفظ ✓'); reload(); }).catch(errBox);
      }));
      row2.appendChild(btn('استخدم المقترح', 'ghost', function () {
        fPlan.value = n.suggest.plan;
        fPrice.value = n.suggest.price == null ? '' : String(n.suggest.price);
        fLimit.value = n.suggest.child_limit == null ? '' : String(n.suggest.child_limit);
      }));
      c2.appendChild(row2);
      body.appendChild(c2);

      /* ---- الخصومات ---- */
      var c3 = h('section', 'm-card');
      c3.appendChild(h('h2', 'm-h2', '🎁 الخصومات والاعتمادات'));
      var disc = h('div', 'm-kv');
      disc.innerHTML = '<div><span>خصومات سارية</span><b>' +
        (n.grants.length ? n.grants.map(function (x) { return x.pct + '% × ' + x.months_left + ' شهر'; }).join(' · ') : 'مفيش') +
        '</b></div><div><span>اعتماد مفتوح</span><b>' + (n.credit ? money(n.credit) + ' (شهر مجاني)' : 'مفيش') + '</b></div>' +
        '<div><span>إجمالي الخصومات</span><b>' + money(n.discount_total) + '</b></div>';
      c3.appendChild(disc);
      c3.appendChild(h('div', 'm-note', 'الخصم بيتحسب لوحده وقت الدفعة: نسبة الشهور السارية الأول، وبعدها الشهر المجاني.'));
      body.appendChild(c3);

      /* ---- المدفوعات ---- */
      var c4 = h('section', 'm-card adm-wide');
      c4.appendChild(h('h2', 'm-h2', '💳 المدفوعات'));
      A.db.exportAll().then(function (all) {
        var ps = (all.payments || []).filter(function (p) { return p.nursery_id === n.id; })
          .sort(function (a, b) { return String(b.paid_at).localeCompare(String(a.paid_at)); });
        c4.appendChild(tbl(['التاريخ', 'الشهور', 'الإجمالي', 'خصم + اعتماد', 'الصافي', 'المرجع'], ps, function (p) {
          var tr = h('tr');
          tr.appendChild(td('التاريخ', dateShort(p.paid_at)));
          tr.appendChild(td('الشهور', String(p.months)));
          tr.appendChild(td('الإجمالي', money(p.gross)));
          tr.appendChild(td('خصم + اعتماد', money((+p.discount || 0) + (+p.credit || 0)) + (p.pct ? ' (' + p.pct + '%)' : '')));
          tr.appendChild(td('الصافي', money(p.net)));
          tr.appendChild(td('المرجع', '<bdi class="m-ltr">' + (p.ref || '—') + '</bdi>'));
          return tr;
        }, 'مفيش مدفوعات لسه'));
      }).catch(errBox);
      body.appendChild(c4);

      /* ---- الإحالات ---- */
      var c5 = h('section', 'm-card');
      c5.appendChild(h('h2', 'm-h2', '🤝 الإحالات'));
      var refsBox = h('div', 'm-rows');
      c5.appendChild(refsBox);
      A.db.referrals().then(function (refs) {
        var mine = refs.filter(function (r) { return r.owner_nursery_id === n.id || r.used_by_nursery_id === n.id; });
        if (!mine.length) { refsBox.appendChild(h('div', 'm-empty', 'مفيش إحالات')); return; }
        A.db.list().then(function (all) {
          var byId = {};
          all.forEach(function (x) { byId[x.id] = x; });
          mine.forEach(function (r) {
            var row = h('div', 'm-row');
            var m = h('div', 'm-row-main');
            var other = r.owner_nursery_id === n.id ? (byId[r.used_by_nursery_id] || {}) : (byId[r.owner_nursery_id] || {});
            m.appendChild(h('b', null, '<bdi class="m-ltr">' + r.code + '</bdi> · ' +
              (r.owner_nursery_id === n.id ? 'جابت ' + (other.name || '—') : 'جاية من ' + (other.name || '—'))));
            m.appendChild(h('span', null, r.status === 'used' ? ('اتستعمل ' + dateShort(r.used_at)) : 'لسه ما اتستعملش'));
            row.appendChild(m);
            row.appendChild(tag({ cls: r.status === 'used' ? 'ok' : 'miss', name: r.status === 'used' ? 'مستعمل' : 'متاح' }));
            refsBox.appendChild(row);
          });
        });
      }).catch(errBox);
      body.appendChild(c5);
    }

    function payForm(n) {
      var ov = h('div', 'm-ov');
      var box = h('div', 'm-box adm-box');
      box.appendChild(h('div', 'm-box-t', 'تسجيل دفعة - ' + n.name));
      var fMonths = sel([{ id: '1', name: 'شهر' }, { id: '3', name: '3 شهور' }, { id: '6', name: '6 شهور' }, { id: '12', name: 'سنة' }], '1');
      var fRef = inp({ placeholder: 'رقم عملية إنستاباي' });
      var fDate = inp({ value: R.today(), placeholder: 'YYYY-MM-DD' });
      box.appendChild(field('المدة', fMonths));
      box.appendChild(field('مرجع إنستاباي', fRef));
      box.appendChild(field('تاريخ الدفع', fDate));
      var prev = h('div', 'adm-preview');
      box.appendChild(prev);
      function calc() {
        var months = +fMonths.value, price = +n.price || 0, gross = price * months;
        var pct = n.grants.length ? n.grants[0].pct : 0;
        var discount = Math.round(gross * pct) / 100;
        var credit = Math.min(n.credit || 0, gross - discount);
        var net = Math.max(0, Math.round((gross - discount - credit) * 100) / 100);
        prev.innerHTML = '<div><span>الإجمالي</span><b>' + money(gross) + '</b></div>' +
          '<div><span>خصم ' + (pct ? pct + '%' : '0') + '</span><b>' + money(discount) + '</b></div>' +
          '<div><span>شهر مجاني</span><b>' + money(credit) + '</b></div>' +
          '<div class="adm-net"><span>المطلوب</span><b>' + money(net) + '</b></div>';
      }
      fMonths.onchange = calc;
      calc();
      var row = h('div', 'm-form');
      row.appendChild(btn('سجّل الدفعة', 'teal', function () {
        A.db.pay(n.id, { months: +fMonths.value, ref: fRef.value, paid_at: fDate.value }).then(function (res) {
          ov.remove(); toast('اتسجلت'); reload();
        }).catch(errBox);
      }));
      row.appendChild(btn('إلغاء', 'ghost', function () { ov.remove(); }));
      box.appendChild(row);
      ov.appendChild(box);
      ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
      document.body.appendChild(ov);
    }

    function suspendForm(n) {
      var ov = h('div', 'm-ov');
      var box = h('div', 'm-box adm-box');
      box.appendChild(h('div', 'm-box-t', 'تعليق ' + n.name));
      var reason = inp({ placeholder: 'السبب (مكتوب)' });
      box.appendChild(field('سبب التعليق', reason));
      box.appendChild(h('div', 'm-note', 'المعلقة بتقف عن الاستخدام فورا، وبياناتها بتفضل زي ما هي.'));
      var row = h('div', 'm-form');
      row.appendChild(btn('علّقها', 'danger', function () {
        A.db.suspend(n.id, reason.value).then(function () { ov.remove(); toast('اتعلقت'); reload(); }).catch(errBox);
      }));
      row.appendChild(btn('إلغاء', 'ghost', function () { ov.remove(); }));
      box.appendChild(row);
      ov.appendChild(box);
      ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
      document.body.appendChild(ov);
    }

    function download(n) {
      A.db.exportAll().then(function (all) {
        var data = { nursery: n,
          payments: (all.payments || []).filter(function (p) { return p.nursery_id === n.id; }),
          referrals: (all.referrals || []).filter(function (r) { return r.owner_nursery_id === n.id || r.used_by_nursery_id === n.id; }) };
        var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'nursery-' + n.code + '.json';
        a.click();
        toast('اتنزل');
      }).catch(errBox);
    }

    reload();
    return wrap;
  };

  /* ================= الاشتراكات ================= */
  A.screens.subs = function (main) {
    var wrap = h('div', 'm-screen');
    var bar = h('div', 'm-bar');
    bar.appendChild(h('h1', 'm-h1', '📄 الاشتراكات'));
    var cnt = h('span', 'm-count', '');
    bar.appendChild(cnt);
    wrap.appendChild(bar);
    var PP = A.prices();
    wrap.appendChild(h('p', 'm-sub', 'السعر حسب عدد الأطفال: لحد 50 = إطلاق ' + PP.launch + ' لأول 10 حضانات وبعدهم ' + PP.standard +
      ' · من 51 لـ 100 = ' + PP.large + ' · فوق 100 عرض خاص · الأسرة ' + PP.family +
      '. السعر المثبت مش بيتغير لحد ما يخلص.'));

    var cards = h('div', 'adm-kpis');
    wrap.appendChild(cards);

    /* 4.4 — السعر في إعداد واحد، وتغييره مش محتاج كود */
    var P = A.prices();
    var setCard = h('section', 'm-card adm-wide');
    setCard.appendChild(h('h2', 'm-h2', 'الأسعار - من هنا وبس'));
    setCard.appendChild(h('div', 'm-note', 'أي رقم هنا بيتغير في كل اللوحة على طول من غير كود. السعر المتفق عليه مع حضانة قديمة مش بيتغير - التغيير على الجديد.'));
    var pg = h('div', 'adm-fgrid');
    var fL = inp({ value: String(P.launch), inputmode: 'numeric' });
    var fS = inp({ value: String(P.standard), inputmode: 'numeric' });
    var fG = inp({ value: String(P.large), inputmode: 'numeric' });
    var fF = inp({ value: String(P.family), inputmode: 'numeric' });
    pg.appendChild(field('إطلاق (لحد 50 طفل)', fL));
    pg.appendChild(field('بعد أول 10 حضانات', fS));
    pg.appendChild(field('من 51 لـ 100 طفل', fG));
    pg.appendChild(field('اشتراك الأسرة', fF));
    setCard.appendChild(pg);
    var setRow = h('div', 'm-form');
    setRow.appendChild(btn('احفظ الأسعار', 'teal', function () {
      A.db.saveSettings({ price_launch: +fL.value, price_standard: +fS.value,
        price_large: +fG.value, family_price: +fF.value })
        .then(function () { toast('الأسعار اتغيرت'); A.render(); }).catch(errBox);
    }));
    setRow.appendChild(h('span', 'm-foot-msg', 'التجربة ' + R.trial_days + ' يوم · السماح ' + R.grace_days + ' أيام'));
    setCard.appendChild(setRow);
    wrap.appendChild(setCard);

    var holder = h('div', 'adm-table-wrap');
    wrap.appendChild(holder);

    A.db.list().then(function (rows) {
      var used = A.launchUsed({ nurseries: rows });
      var priced = rows.filter(function (r) { return r.price; });
      cards.appendChild(kpi('أماكن الإطلاق المستعملة', used + ' من ' + R.launch_slots, 'السعر المثبت 12 شهر'));
      cards.appendChild(kpi('متوسط السعر', priced.length ? money(priced.reduce(function (s, r) { return s + r.price; }, 0) / priced.length) : '—', 'بين المشتركين'));
      cnt.textContent = rows.length + ' حضانة';
      holder.appendChild(tbl(['الحضانة', 'الخطة', 'السعر', 'الأطفال', 'الحد', 'مدفوع لحد', 'الحالة', ''], rows, function (r) {
        var tr = h('tr');
        var name = h('td', 'm-name');
        name.setAttribute('data-l', 'الحضانة');
        name.innerHTML = '<b>' + r.name + '</b><span><bdi class="m-ltr">' + r.code + '</bdi>' +
          (r.price_locked_until ? ' · مثبت لحد ' + dateShort(r.price_locked_until) : '') + '</span>';
        tr.appendChild(name);
        tr.appendChild(td('الخطة', planName(r.plan)));
        tr.appendChild(td('السعر', r.price ? money(r.price) : '—'));
        tr.appendChild(td('الأطفال', String(r.children_count || 0)));
        tr.appendChild(td('الحد', r.child_limit != null ? String(r.child_limit) : '—'));
        tr.appendChild(td('مدفوع لحد', dateShort(r.paid_until)));
        var st = td('الحالة', ''); st.appendChild(statusTag(r)); tr.appendChild(st);
        var acts = h('td', 'm-acts'); acts.setAttribute('data-l', '');
        acts.appendChild(btn('فتح', 'ghost sm', function () { A.go('nursery', r.id); }));
        tr.appendChild(acts);
        return tr;
      }, 'مفيش حضانات'));
    }).catch(errBox);
    return wrap;
  };

  /* ================= حالة الدفع ================= */
  A.screens.pay = function (main) {
    var wrap = h('div', 'm-screen');
    var bar = h('div', 'm-bar');
    bar.appendChild(h('h1', 'm-h1', '💳 حالة الدفع'));
    var cnt = h('span', 'm-count', '');
    bar.appendChild(cnt);
    bar.appendChild(h('div', 'm-bar-sp'));
    bar.appendChild(btn('+ تسجيل دفعة', 'teal', function () { form.style.display = form.style.display === 'none' ? '' : 'none'; }));
    wrap.appendChild(bar);

    var form = h('section', 'm-card adm-form');
    form.style.display = 'none';
    form.appendChild(h('h2', 'm-h2', 'دفعة إنستاباي'));
    var fNur = sel([], '');
    var fMonths = sel([{ id: '1', name: 'شهر' }, { id: '3', name: '3 شهور' }, { id: '6', name: '6 شهور' }, { id: '12', name: 'سنة' }], '1');
    var fRef = inp({ placeholder: 'رقم عملية إنستاباي' });
    var fDate = inp({ value: R.today() });
    var g = h('div', 'adm-fgrid');
    g.appendChild(field('الحضانة', fNur));
    g.appendChild(field('المدة', fMonths));
    g.appendChild(field('المرجع', fRef));
    g.appendChild(field('التاريخ', fDate));
    form.appendChild(g);
    var prev = h('div', 'adm-preview');
    form.appendChild(prev);
    var rowsCache = [];
    function calc() {
      var n = rowsCache.filter(function (x) { return x.id === fNur.value; })[0];
      if (!n) { prev.innerHTML = ''; return; }
      var months = +fMonths.value, price = +n.price || 0, gross = price * months;
      var pct = n.grants.length ? n.grants[0].pct : 0;
      var discount = Math.round(gross * pct) / 100;
      var credit = Math.min(n.credit || 0, gross - discount);
      prev.innerHTML = '<div><span>الإجمالي</span><b>' + money(gross) + '</b></div>' +
        '<div><span>خصم</span><b>' + money(discount) + '</b></div>' +
        '<div><span>شهر مجاني</span><b>' + money(credit) + '</b></div>' +
        '<div class="adm-net"><span>المطلوب</span><b>' + money(Math.max(0, gross - discount - credit)) + '</b></div>';
    }
    fNur.onchange = calc; fMonths.onchange = calc;
    var row = h('div', 'm-form');
    row.appendChild(btn('سجّل', 'teal', function () {
      if (!fNur.value) { toast('اختار حضانة', 'bad'); return; }
      A.db.pay(fNur.value, { months: +fMonths.value, ref: fRef.value, paid_at: fDate.value })
        .then(function () { toast('اتسجلت'); form.style.display = 'none'; fill(); }).catch(errBox);
    }));
    row.appendChild(btn('إلغاء', 'ghost', function () { form.style.display = 'none'; }));
    form.appendChild(row);
    wrap.appendChild(form);

    var holder = h('div', 'adm-table-wrap');
    wrap.appendChild(holder);

    function fill() {
      A.db.list().then(function (rows) {
        rowsCache = rows;
        fNur.innerHTML = '';
        nurseryOptions(rows.filter(function (r) { return r.status_now !== 'cancelled'; })).forEach(function (o) {
          var op = h('option', null, o.name); op.value = o.id; fNur.appendChild(op);
        });
        calc();
        var rank = { overdue: 0, readonly: 1, trial: 2, pending: 3, active: 4, suspended: 5, cancelled: 6 };
        var sorted = rows.slice().sort(function (a, b) {
          return (rank[a.status_now] - rank[b.status_now]) ||
            ((a.days_left == null ? 99 : a.days_left) - (b.days_left == null ? 99 : b.days_left));
        });
        cnt.textContent = sorted.filter(function (r) { return r.status_now === 'overdue' || r.status_now === 'readonly'; }).length + ' محتاج دفع';
        holder.innerHTML = '';
        holder.appendChild(tbl(['الحضانة', 'الحالة', 'آخر يوم', 'المتبقي', 'المطلوب', 'مدفوع إجمالي', ''], sorted, function (r) {
          var tr = h('tr');
          var name = h('td', 'm-name');
          name.setAttribute('data-l', 'الحضانة');
          name.innerHTML = '<b>' + r.name + '</b><span><bdi class="m-ltr">' + r.code + '</bdi></span>';
          tr.appendChild(name);
          var st = td('الحالة', ''); st.appendChild(statusTag(r)); tr.appendChild(st);
          tr.appendChild(td('آخر يوم', r.status_now === 'trial' ? dateShort(r.trial_ends_at) : dateShort(r.paid_until)));
          tr.appendChild(td('المتبقي', daysText(r.days_left)));
          tr.appendChild(td('المطلوب', r.price ? money(r.price) : '—'));
          tr.appendChild(td('مدفوع إجمالي', money(r.paid_total)));
          var acts = h('td', 'm-acts'); acts.setAttribute('data-l', '');
          acts.appendChild(btn('دفعة', 'ghost sm', function () {
            fNur.value = r.id; form.style.display = ''; calc();
            window.scrollTo(0, 0);
          }));
          tr.appendChild(acts);
          return tr;
        }, 'مفيش حضانات'));
      }).catch(errBox);
    }
    fill();
    return wrap;
  };

  /* ================= التجديد ================= */
  A.screens.renew = function (main) {
    var wrap = h('div', 'm-screen');
    var bar = h('div', 'm-bar');
    bar.appendChild(h('h1', 'm-h1', '🔁 التجديد'));
    var cnt = h('span', 'm-count', '');
    bar.appendChild(cnt);
    wrap.appendChild(bar);
    wrap.appendChild(h('p', 'm-sub', 'اللي فاضله 14 يوم أو أقل، واللي فات معاده. التجديد بيمدّ من آخر يوم مدفوع، مش من النهاردة.'));

    var holder = h('div', 'adm-table-wrap');
    wrap.appendChild(holder);

    function fill() {
      A.db.list().then(function (rows) {
        var due = rows.filter(function (r) {
          return (r.status_now === 'active' || r.status_now === 'overdue') && r.days_left != null && r.days_left <= 14;
        }).sort(function (a, b) { return a.days_left - b.days_left; });
        var trials = rows.filter(function (r) { return r.status_now === 'trial' && r.days_left != null && r.days_left <= 7; });
        cnt.textContent = due.length + ' للتجديد · ' + trials.length + ' تجربة بتخلص';
        holder.innerHTML = '';
        holder.appendChild(tbl(['الحضانة', 'الحالة', 'آخر يوم', 'المتبقي', 'السعر', 'جدّد'], due, function (r) {
          var tr = h('tr');
          var name = h('td', 'm-name');
          name.setAttribute('data-l', 'الحضانة');
          name.innerHTML = '<b>' + r.name + '</b><span>' + (r.manager_name || '') + ' · <bdi class="m-ltr">' + r.code + '</bdi></span>';
          tr.appendChild(name);
          var st = td('الحالة', ''); st.appendChild(statusTag(r)); tr.appendChild(st);
          tr.appendChild(td('آخر يوم', dateShort(r.paid_until)));
          tr.appendChild(td('المتبقي', daysText(r.days_left)));
          tr.appendChild(td('السعر', money(r.price)));
          var acts = h('td', 'm-acts'); acts.setAttribute('data-l', '');
          [1, 3, 12].forEach(function (m) {
            acts.appendChild(btn(m + ' شهر', 'ghost sm', function () {
              A.db.pay(r.id, { months: m, method: 'manual', ref: 'تجديد سريع' }).then(function (res) {
                toast('اتجدد · ' + money(res.payment.net)); fill();
              }).catch(errBox);
            }));
          });
          tr.appendChild(acts);
          return tr;
        }, 'مفيش تجديدات مستحقة'));

        if (trials.length) {
          var c = h('section', 'm-card');
          c.appendChild(h('h2', 'm-h2', '⏳ تجارب بتخلص قريب'));
          trials.forEach(function (r) {
            var row = h('div', 'm-row');
            var m = h('div', 'm-row-main');
            m.appendChild(h('b', null, r.name));
            m.appendChild(h('span', null, daysText(r.days_left) + ' · بعدها بتتحول قراءة فقط والبيانات بتفضل للتصدير'));
            row.appendChild(m);
            row.appendChild(btn('فتح', 'ghost sm', function () { A.go('nursery', r.id); }));
            c.appendChild(row);
          });
          holder.appendChild(c);
        }
      }).catch(errBox);
    }
    fill();
    return wrap;
  };

  /* ================= التعليق ================= */
  A.screens.hold = function (main) {
    var wrap = h('div', 'm-screen');
    var bar = h('div', 'm-bar');
    bar.appendChild(h('h1', 'm-h1', '⏸ التعليق'));
    bar.appendChild(h('div', 'm-bar-sp'));
    bar.appendChild(btn('+ علّق حضانة', 'danger', function () { form.style.display = form.style.display === 'none' ? '' : 'none'; }));
    wrap.appendChild(bar);

    var form = h('section', 'm-card adm-form');
    form.style.display = 'none';
    form.appendChild(h('h2', 'm-h2', 'تعليق حضانة'));
    var fNur = sel([], '');
    var fReason = inp({ placeholder: 'السبب (بيتسجل ومبيتمسحش)' });
    var g = h('div', 'adm-fgrid');
    g.appendChild(field('الحضانة', fNur));
    g.appendChild(field('السبب', fReason));
    form.appendChild(g);
    var row = h('div', 'm-form');
    row.appendChild(btn('علّق', 'danger', function () {
      if (!fNur.value) { toast('اختار حضانة', 'bad'); return; }
      if (!fReason.value.trim()) { toast('اكتب السبب', 'bad'); return; }
      A.db.suspend(fNur.value, fReason.value).then(function () {
        toast('اتعلقت'); form.style.display = 'none'; fill();
      }).catch(errBox);
    }));
    row.appendChild(btn('إلغاء', 'ghost', function () { form.style.display = 'none'; }));
    form.appendChild(row);
    wrap.appendChild(form);

    var holder = h('div', 'adm-table-wrap');
    wrap.appendChild(holder);

    function fill() {
      A.db.list().then(function (rows) {
        fNur.innerHTML = '';
        nurseryOptions(rows.filter(function (r) { return r.status_now !== 'suspended' && r.status_now !== 'cancelled'; }))
          .forEach(function (o) { var op = h('option', null, o.name); op.value = o.id; fNur.appendChild(op); });
        var held = rows.filter(function (r) { return r.status_now === 'suspended'; });
        var ro = rows.filter(function (r) { return r.status_now === 'readonly'; });
        holder.innerHTML = '';
        holder.appendChild(h('h2', 'm-h2', 'المعلقة (' + held.length + ')'));
        holder.appendChild(tbl(['الحضانة', 'السبب', 'من تاريخ', 'السعر', 'ارجّعها'], held, function (r) {
          var tr = h('tr');
          var name = h('td', 'm-name');
          name.setAttribute('data-l', 'الحضانة');
          name.innerHTML = '<b>' + r.name + '</b><span><bdi class="m-ltr">' + r.code + '</bdi></span>';
          tr.appendChild(name);
          tr.appendChild(td('السبب', r.suspended_reason || '—'));
          tr.appendChild(td('من تاريخ', dateShort(r.suspended_at)));
          tr.appendChild(td('السعر', r.price ? money(r.price) : '—'));
          var acts = h('td', 'm-acts'); acts.setAttribute('data-l', '');
          acts.appendChild(btn('إلغاء التعليق', 'ghost sm', function () {
            A.db.resume(r.id).then(function () { toast('رجعنا التفعيل'); fill(); }).catch(errBox);
          }));
          tr.appendChild(acts);
          return tr;
        }, 'مفيش حضانات معلقة'));
        var c = h('section', 'm-card');
        c.appendChild(h('h2', 'm-h2', 'قراءة فقط (' + ro.length + ')'));
        c.appendChild(h('div', 'm-note', 'دي التجربة خلصت أو الدفع اتأخر أكتر من فترة السماح. البيانات بتفضل للقراءة والتصدير — مفيش مسح.'));
        ro.forEach(function (r) {
          var row2 = h('div', 'm-row');
          var m = h('div', 'm-row-main');
          m.appendChild(h('b', null, r.name));
          m.appendChild(h('span', null, (r.status_now === 'readonly' ? 'آخر يوم ' + dateShort(r.paid_until || r.trial_ends_at) : '') + ' · ' + daysText(r.days_left)));
          row2.appendChild(m);
          row2.appendChild(btn('فتح', 'ghost sm', function () { A.go('nursery', r.id); }));
          c.appendChild(row2);
        });
        holder.appendChild(c);
      }).catch(errBox);
    }
    fill();
    return wrap;
  };

  /* ================= أكواد الإحالة ================= */
  A.screens.refs = function (main) {
    var wrap = h('div', 'm-screen');
    var bar = h('div', 'm-bar');
    bar.appendChild(h('h1', 'm-h1', '🎁 أكواد الإحالة'));
    wrap.appendChild(bar);
    wrap.appendChild(h('p', 'm-sub', 'حضانة تجيب حضانة: المُحيلة تاخد شهر مجاني والمُحال 20% لمدة 3 شهور · طفل يجيب طفل: الجديد 50% أول شهر واللي جابه شهر مجاني. كله بيتحسب لوحده وقت الدفع.'));

    var body = h('div', 'adm-grid');
    wrap.appendChild(body);
    var all = { nurseries: [], refs: [] };

    function paint() {
      body.innerHTML = '';
      var byId = {};
      all.nurseries.forEach(function (n) { byId[n.id] = n; });
      var nurCodes = all.refs.filter(function (r) { return r.kind === 'nursery'; });
      var kidCodes = all.refs.filter(function (r) { return r.kind === 'child'; });

      /* --- أكواد الحضانات --- */
      var c1 = h('section', 'm-card adm-wide');
      c1.appendChild(h('h2', 'm-h2', 'أكواد الحضانات'));
      c1.appendChild(tbl(['الكود', 'صاحب الكود', 'الحالة', 'استعمله', 'التاريخ'], nurCodes, function (r) {
        var tr = h('tr');
        tr.appendChild(td('الكود', '<bdi class="m-ltr">' + r.code + '</bdi>'));
        tr.appendChild(td('صاحب الكود', (byId[r.owner_nursery_id] || {}).name || '—'));
        var st = td('الحالة', '');
        st.appendChild(tag({ cls: r.status === 'used' ? 'ok' : 'miss', name: r.status === 'used' ? 'مستعمل' : 'متاح' }));
        tr.appendChild(st);
        tr.appendChild(td('استعمله', (byId[r.used_by_nursery_id] || {}).name || '—'));
        tr.appendChild(td('التاريخ', dateShort(r.used_at)));
        return tr;
      }, 'مفيش أكواد'));

      var fOpen = sel(nurCodes.filter(function (r) { return r.status === 'open'; }).map(function (r) {
        return { id: r.code, name: r.code + ' — ' + ((byId[r.owner_nursery_id] || {}).name || '') };
      }), '', {});
      var fTarget = sel(nurseryOptions(all.nurseries), '', {});
      var useRow = h('div', 'adm-fgrid');
      useRow.appendChild(field('كود متاح', fOpen));
      useRow.appendChild(field('الحضانة اللي استعملته', fTarget));
      c1.appendChild(useRow);
      var useBtns = h('div', 'm-form');
      useBtns.appendChild(btn('سجّل الإحالة', 'teal', function () {
        if (!fOpen.value || !fTarget.value) { toast('اختار الكود والحضانة', 'bad'); return; }
        A.db.useCode(fOpen.value, { nursery_id: fTarget.value }).then(function () {
          toast('اتسجلت · شهر مجاني للمُحيلة و20% 3 شهور للجديدة'); load();
        }).catch(errBox);
      }));
      c1.appendChild(useBtns);
      body.appendChild(c1);

      /* --- أكواد الأطفال --- */
      var c2 = h('section', 'm-card adm-wide');
      c2.appendChild(h('h2', 'm-h2', 'أكواد الأطفال'));
      var fNur = sel(nurseryOptions(all.nurseries), '', {});
      var fChild = inp({ placeholder: 'كود الطفل أو رقمه في الحضانة' });
      var g2 = h('div', 'adm-fgrid');
      g2.appendChild(field('الحضانة', fNur));
      g2.appendChild(field('الطفل', fChild));
      c2.appendChild(g2);
      var b2 = h('div', 'm-form');
      b2.appendChild(btn('اعمل كود طفل', 'teal', function () {
        if (!fNur.value || !fChild.value.trim()) { toast('اختار حضانة واكتب كود الطفل', 'bad'); return; }
        A.db.childCode(fNur.value, fChild.value.trim(), null).then(function (r) {
          toast('الكود: ' + r.code); load();
        }).catch(errBox);
      }));
      c2.appendChild(b2);
      c2.appendChild(tbl(['الكود', 'الحضانة', 'الطفل', 'الحالة', 'استعمله'], kidCodes, function (r) {
        var tr = h('tr');
        tr.appendChild(td('الكود', '<bdi class="m-ltr">' + r.code + '</bdi>'));
        tr.appendChild(td('الحضانة', (byId[r.owner_nursery_id] || {}).name || '—'));
        tr.appendChild(td('الطفل', r.owner_family_id ? '<bdi class="m-ltr">' + String(r.owner_family_id).slice(0, 10) + '</bdi>' : '—'));
        var st = td('الحالة', '');
        st.appendChild(tag({ cls: r.status === 'used' ? 'ok' : 'miss', name: r.status === 'used' ? 'مستعمل' : 'متاح' }));
        tr.appendChild(st);
        tr.appendChild(td('استعمله', r.used_by_family_id ? '<bdi class="m-ltr">' + String(r.used_by_family_id).slice(0, 10) + '</bdi>' : '—'));
        return tr;
      }, 'مفيش أكواد أطفال'));
      c2.appendChild(h('div', 'm-note', 'كود الطفل بيتبعت لولي الأمر. إحنا بنحتفظ بكود الطفل ورقمه الداخلي بس — مفيش اسم ولا رقم قومي ولا عنوان ولا صورة.'));
      body.appendChild(c2);

      /* --- مين جاب مين --- */
      var c3 = h('section', 'm-card adm-wide');
      c3.appendChild(h('h2', 'm-h2', 'مين جاب مين'));
      c3.appendChild(tbl(['الحضانة', 'جابت', 'جاية من', 'إجمالي الخصومات', 'اعتماد مفتوح'], all.nurseries, function (n) {
        var tr = h('tr');
        var name = h('td', 'm-name');
        name.setAttribute('data-l', 'الحضانة');
        name.innerHTML = '<b>' + n.name + '</b><span><bdi class="m-ltr">' + (n.referral_code || '') + '</bdi></span>';
        tr.appendChild(name);
        tr.appendChild(td('جابت', String(n.referrals_out || 0)));
        tr.appendChild(td('جاية من', String(n.referrals_in || 0)));
        tr.appendChild(td('إجمالي الخصومات', money(n.discount_total)));
        tr.appendChild(td('اعتماد مفتوح', n.credit ? money(n.credit) : '—'));
        return tr;
      }, 'مفيش بيانات'));
      body.appendChild(c3);
    }

    function load() {
      A.db.list().then(function (rows) {
        all.nurseries = rows;
        return A.db.referrals();
      }).then(function (refs) {
        all.refs = refs || [];
        paint();
      }).catch(errBox);
    }
    load();
    return wrap;
  };

  /* ================= تقرير الخصومات ================= */
  A.screens.report = function (main) {
    var wrap = h('div', 'm-screen');
    var bar = h('div', 'm-bar');
    bar.appendChild(h('h1', 'm-h1', '🧾 تقرير الخصومات'));
    bar.appendChild(h('div', 'm-bar-sp'));
    var fFrom = inp({ value: A.state.from || R.addMonths(R.today(), -1), class: 'm-input m-input-sm' });
    var fTo = inp({ value: A.state.to || R.today(), class: 'm-input m-input-sm' });
    bar.appendChild(field('من', fFrom));
    bar.appendChild(field('لـ', fTo));
    bar.appendChild(btn('اعرض', 'teal sm', function () {
      A.state.from = fFrom.value; A.state.to = fTo.value; fill();
    }));
    bar.appendChild(btn('نزّل CSV', 'ghost sm', function () { csv(); }));
    wrap.appendChild(bar);

    var tot = h('div', 'adm-kpis');
    wrap.appendChild(tot);
    var holder = h('div', 'adm-table-wrap');
    wrap.appendChild(holder);
    var last = null;

    function fill() {
      A.db.report({ from: A.state.from, to: A.state.to }).then(function (rep) {
        last = rep;
        tot.innerHTML = '';
        tot.appendChild(kpi('إجمالي قبل الخصم', money(rep.totals.gross), 'حضانات'));
        tot.appendChild(kpi('خصومات', money(rep.totals.discount), 'نسب + شهور مجانية', 'warn'));
        tot.appendChild(kpi('الصافي', money(rep.totals.net), 'اللي دخل فعلا', 'ok'));
        tot.appendChild(kpi('مدفوعات', rep.totals.payments, 'عدد'));
        tot.appendChild(kpi('شهور مجانية', rep.totals.free_months, 'اتصرفت'));
        tot.appendChild(kpi('إحالات مستعملة', rep.totals.brought, 'في الفترة'));
        tot.appendChild(kpi('اشتراكات أسر', money(rep.totals.family_net), rep.totals.family_payments + ' دفعة'));
        holder.innerHTML = '';
        holder.appendChild(tbl(['الحضانة', 'الحالة', 'مدفوعات', 'قبل الخصم', 'خصومات', 'الصافي', 'شهور مجانية', 'جابت', 'جه من'], rep.rows, function (r) {
          var tr = h('tr');
          var name = h('td', 'm-name');
          name.setAttribute('data-l', 'الحضانة');
          name.innerHTML = '<b>' + r.name + '</b>';
          tr.appendChild(name);
          tr.appendChild(td('الحالة', r.status));
          tr.appendChild(td('مدفوعات', String(r.payments)));
          tr.appendChild(td('قبل الخصم', money(r.gross)));
          tr.appendChild(td('خصومات', money(r.discount)));
          tr.appendChild(td('الصافي', money(r.net)));
          tr.appendChild(td('شهور مجانية', String(r.free_months)));
          tr.appendChild(td('جابت', String(r.brought)));
          tr.appendChild(td('جه من', String(r.came_from)));
          return tr;
        }, 'مفيش حركة في الفترة دي'));
        var sum = h('div', 'adm-sum');
        sum.innerHTML = '<b>الإجمالي:</b> قبل الخصم ' + money(rep.totals.gross) + ' · خصومات ' + money(rep.totals.discount) +
          ' · الصافي ' + money(rep.totals.net) + ' · شهور مجانية ' + rep.totals.free_months +
          ' · أسر ' + money(rep.totals.family_net);
        holder.appendChild(sum);
      }).catch(errBox);
    }

    function csv() {
      if (!last) return;
      var lines = [['الحضانة', 'الحالة', 'مدفوعات', 'قبل الخصم', 'خصومات', 'الصافي', 'شهور مجانية', 'جابت', 'جه من'].join(',')];
      last.rows.forEach(function (r) {
        lines.push([r.name, r.status, r.payments, r.gross, r.discount, r.net, r.free_months, r.brought, r.came_from].join(','));
      });
      lines.push(['الإجمالي', '', last.totals.payments, last.totals.gross, last.totals.discount, last.totals.net, last.totals.free_months, last.totals.brought, ''].join(','));
      var blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'discounts-' + last.from + '_' + last.to + '.csv';
      a.click();
      toast('اتنزل');
    }

    fill();
    return wrap;
  };

  /* ================= الخصوصية والقواعد ================= */
  A.screens.policy = function (main) {
    var wrap = h('div', 'm-screen m-narrow');
    var bar = h('div', 'm-bar');
    bar.appendChild(h('h1', 'm-h1', '🔒 الخصوصية وقواعد التشغيل'));
    wrap.appendChild(bar);

    var c1 = h('section', 'm-card');
    c1.appendChild(h('h2', 'm-h2', 'بنخزن ايه'));
    var kv = h('div', 'm-kv');
    kv.innerHTML =
      '<div><span>الحضانة</span><b>الاسم · الكود · المدينة · تليفون المديرة · اسم المديرة · عدد الأطفال</b></div>' +
      '<div><span>الطفل</span><b>كود داخلي بس - مفيش اسم في لوحة السوبر أدمن</b></div>' +
      '<div><span>الفلوس</span><b>المدفوعات والمراجع والخصومات، وكلها قابلة للتصدير</b></div>' +
      '<div><span>التخزين</span><b>' + A.modeLabel() + '</b></div>';
    c1.appendChild(kv);
    wrap.appendChild(c1);

    var c2 = h('section', 'm-card');
    c2.appendChild(h('h2', 'm-h2', 'ممنوع تماما'));
    var ul = h('ul', 'adm-list');
    ['الرقم القومي أو أي رقم هوية', 'عنوان البيت', 'الموقع الجغرافي أو التتبع',
      'صور وش الأطفال', 'تسجيل صوت الطفل', 'أي بيانات صحة أو تشخيص'
    ].forEach(function (t) { ul.appendChild(h('li', null, t)); });
    c2.appendChild(ul);
    c2.appendChild(h('div', 'm-note', 'اللوحة دي مش بتسأل عن أي بند من دول، ومفيش حقل ليهم أصلا - مش بس مخفيين.'));
    wrap.appendChild(c2);

    var c3 = h('section', 'm-card');
    c3.appendChild(h('h2', 'm-h2', 'نموذج الموافقة المكتوبة'));
    var consent = 'أنا ولي أمر الطفل .................... ، موافق على اشتراك ابني/ابنتي في تطبيق «عالم حمزة» التعليمي داخل الحضانة، ' +
      'وعلى حفظ تقدمه ودرجاته داخل حساب الحضانة. موافق إن التطبيق يستخدم الاسم الأول وكود الطفل لعرض النتيجة، ' +
      'وإن مفيش صور أو تسجيل صوت أو موقع أو رقم قومي بيتخزن. الموافقة دي ممكن ألغيها في أي وقت وأطلب مسح البيانات.';
    c3.appendChild(h('div', 'adm-consent', consent));
    var sign = h('div', 'm-kv');
    sign.innerHTML = '<div><span>التوقيع</span><b>..............................</b></div>' +
      '<div><span>التاريخ</span><b>....../....../........</b></div>';
    c3.appendChild(sign);
    wrap.appendChild(c3);

    var c4 = h('section', 'm-card');
    c4.appendChild(h('h2', 'm-h2', 'قواعد التشغيل'));
    var kv2 = h('div', 'm-kv');
    kv2.innerHTML =
      '<div><span>الدفع</span><b>إنستاباي فقط · التفعيل يدوي من هنا · مفيش تفعيل تلقائي</b></div>' +
      '<div><span>التجربة</span><b>' + R.trial_days + ' يوم من تفعيل المديرة · بعدها قراءة فقط + تصدير</b></div>' +
      '<div><span>السماح</span><b>' + R.grace_days + ' أيام بعد آخر يوم مدفوع</b></div>' +
      '<div><span>السعر</span><b>التغيير على الجديد بس · السعر المثبت مش بيتغير</b></div>' +
      '<div><span>النشر</span><b>اللوحة دي على فرع لوحدها - مش على اللايف</b></div>';
    c4.appendChild(kv2);
    wrap.appendChild(c4);

    /* 6.1 - سجل الموافقات */
    var c6 = h('section', 'm-card');
    c6.appendChild(h('h2', 'm-h2', 'سجل الموافقات المكتوبة'));
    c6.appendChild(h('div', 'm-note', 'الموافقة بتتحفظ بتاريخها ومين سجلها. مفيش طفل بيتسجل من غير سطر هنا.'));
    var cons = h('div', 'm-rows');
    var fNurC = sel([], '');
    var fKidC = inp({ placeholder: 'كود الطفل' });
    var fAtC = inp({ value: R.today() });
    var cg = h('div', 'adm-fgrid');
    cg.appendChild(field('الحضانة', fNurC));
    cg.appendChild(field('كود الطفل', fKidC));
    cg.appendChild(field('تاريخ الموافقة', fAtC));
    c6.appendChild(cg);
    var crow = h('div', 'm-form');
    crow.appendChild(btn('سجل موافقة', 'teal', function () {
      A.db.addConsent({ nursery_id: fNurC.value, child_ref: fKidC.value, at: fAtC.value })
        .then(function () { toast('الموافقة اتسجلت'); fKidC.value = ''; fillCons(); })
        .catch(errBox);
    }));
    c6.appendChild(crow);
    c6.appendChild(cons);
    wrap.appendChild(c6);

    /* 4.2 - سجل التفعيلات */
    var c7 = h('section', 'm-card');
    c7.appendChild(h('h2', 'm-h2', 'سجل التفعيلات والحركة'));
    var logs = h('div', 'm-rows');
    c7.appendChild(logs);
    wrap.appendChild(c7);

    function fillCons() {
      A.db.consents().then(function (rows) {
        cons.innerHTML = '';
        if (!rows.length) { cons.appendChild(h('div', 'm-empty', 'مفيش موافقات مسجلة')); return; }
        cons.appendChild(tbl(['الحضانة', 'الطفل', 'التاريخ', 'سجلها'], rows.slice(0, 8), function (r) {
          var tr = h('tr');
          tr.appendChild(td('الحضانة', r.nursery_name || ''));
          tr.appendChild(td('الطفل', '<bdi class="m-ltr">' + r.child_ref + '</bdi>'));
          tr.appendChild(td('التاريخ', dateShort(r.at)));
          tr.appendChild(td('سجلها', r.by || ''));
          return tr;
        }, ''));
        cons.appendChild(h('div', 'm-note', rows.length + ' موافقة محفوظة'));
      }).catch(errBox);
    }
    A.db.list().then(function (rows) {
      nurseryOptions(rows).forEach(function (o) {
        var op = h('option', null, o.name); op.value = o.id; fNurC.appendChild(op);
      });
    }).catch(errBox);
    fillCons();

    A.db.log().then(function (rows) {
      logs.innerHTML = '';
      var acts = (rows || []).filter(function (x) { return x.action !== 'seed'; }).slice(0, 12);
      if (!acts.length) { logs.appendChild(h('div', 'm-empty', 'مفيش حركة لسه')); return; }
      acts.forEach(function (x) {
        var row = h('div', 'm-row');
        var m = h('div', 'm-row-main');
        m.appendChild(h('b', null, x.action + ' · ' + (x.target || '')));
        m.appendChild(h('span', null, (x.detail || '') + ' · ' + String(x.at).slice(0, 16).replace('T', ' ')));
        row.appendChild(m);
        logs.appendChild(row);
      });
    }).catch(errBox);

    var c5 = h('section', 'm-card');
    c5.appendChild(h('h2', 'm-h2', 'نسخة احتياطية'));
    var row = h('div', 'm-form');
    row.appendChild(btn('نزّل كل البيانات', 'teal', function () {
      A.db.exportAll().then(function (d) {
        var blob = new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'superadmin-' + R.today() + '.json';
        a.click();
        toast('اتنزل');
      }).catch(errBox);
    }));
    c5.appendChild(row);
    wrap.appendChild(c5);
    return wrap;
  };
})();
