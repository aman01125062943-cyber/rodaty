/* لوحة الحضانة — تغيير الرمز بنفسه (مديرة أو معلمة).
   الرمز القديم + الجديد مرتين. مفيش مودالز: شاشة كاملة زي باقي اللوحة. */
(function () {
  'use strict';
  var M = window.Mgr;
  if (!M) return;
  M.screens = M.screens || {};
  var h = M.h, btn = M.btn;

  M.screens.pin = function (main) {
    var wrap = h('div', 'm-screen m-pin');
    var bar = h('div', 'm-bar');
    bar.appendChild(h('h1', 'm-h1', '🔑 تغيير الرمز'));
    bar.appendChild(h('div', 'm-bar-sp'));
    bar.appendChild(btn('رجوع', 'ghost sm', function () { M.go(M.state.tab === 'pin' ? 'rooms' : (M.state.tab || 'rooms')); }));
    wrap.appendChild(bar);
    wrap.appendChild(h('p', 'm-sub', 'الرمز ٦ أرقام. بعد ما تغيّريه، الدخول في المرة الجاية بالرمز الجديد.'));
    if (M.mode !== 'api') {
      wrap.appendChild(h('div', 'm-empty', 'تغيير الرمز محتاج اتصال بالسيرفر — اللوحة دلوقتي في الوضع المحلي.'));
      return wrap;
    }

    var card = h('div', 'm-card m-pin-card');
    function input(ph) {
      var i = h('input', 'm-input m-ltr');
      i.type = 'password';
      i.inputMode = 'numeric';
      i.maxLength = 6;
      i.autocomplete = 'new-password';
      i.placeholder = ph;
      return i;
    }
    var oldIn = input('الرمز الحالي');
    var newIn = input('الرمز الجديد');
    var againIn = input('الرمز الجديد تاني');

    function field(label, el) {
      var f = h('label', 'm-field');
      f.appendChild(h('span', 'm-field-t', label));
      f.appendChild(el);
      return f;
    }
    card.appendChild(field('الرمز الحالي', oldIn));
    card.appendChild(field('الرمز الجديد', newIn));
    card.appendChild(field('الرمز الجديد تاني', againIn));

    var msg = h('div', 'm-auth-msg');
    card.appendChild(msg);
    var save = btn('احفظ الرمز', 'teal wide', function () {
      msg.textContent = '';
      var a = String(newIn.value || '').trim();
      var b = String(againIn.value || '').trim();
      if (!/^\d{6}$/.test(a)) { msg.textContent = 'الرمز الجديد لازم ٦ أرقام'; return; }
      if (a !== b) { msg.textContent = 'الرمزين الجداد مش زي بعض'; return; }
      save.disabled = true;
      Promise.resolve(M.db.changePin(oldIn.value, a)).then(function () {
        oldIn.value = newIn.value = againIn.value = '';
        M.toast('اتغيّر الرمز');
        msg.textContent = 'تم — الرمز الجديد شغال من دلوقتي.';
        save.disabled = false;
      }).catch(function (e) {
        var c = e && e.code;
        msg.textContent = c === 'bad_old_pin' ? 'الرمز الحالي غلط'
          : (c === 'bad_pin' || c === 'pin_format') ? 'الرمز الجديد لازم ٦ أرقام'
          : (e && e.message) || 'مش قادر أغيّر الرمز';
        save.disabled = false;
      });
    });
    save.classList.add('m-pin-save');
    card.appendChild(save);
    wrap.appendChild(card);

    /* المديرة: reset لرمز أي معلمة من هنا كمان */
    if (M.session && M.session.role === 'manager') {
      var box = h('div', 'm-card');
      box.appendChild(h('div', 'm-box-t', 'نسيتي رمز معلمة؟'));
      box.appendChild(h('p', 'm-sub', 'من تاب القاعات → افتحي القاعة → «رمز جديد» جنب اسم المعلمة.'));
      wrap.appendChild(box);
    }
    return wrap;
  };
})();
