/* مدخل الطفل: لو الجهاز مش متسجّل بكود طفل، بنسأل مرة واحدة:
   «عندك كود من الحضانة؟» — ولو لأ، الطفل بيكمّل عادي (الدروس والألعاب من غير حساب). */
(function () {
  if (!window.KidHW) return;
  var GUEST = 'rodaty.srv.guest';
  function guest() { try { return localStorage.getItem(GUEST) === '1'; } catch (e) { return false; } }
  function beGuest() { try { localStorage.setItem(GUEST, '1'); } catch (e) {} }
  function api(path, body) {
    return fetch(KidHW.base + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().then(function (j) { return { status: r.status, json: j }; }); });
  }
  function panel() {
    var wrap = document.createElement('div');
    wrap.id = 'kid-entry';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:9998;background:rgba(59,50,38,.35);display:flex;align-items:flex-end';
    var card = document.createElement('div');
    card.style.cssText = 'width:100%;background:#FFFDF8;border-radius:22px 22px 0 0;padding:18px 16px 22px;font-family:inherit;box-shadow:0 -8px 24px rgba(0,0,0,.12)';
    var h = document.createElement('div');
    h.textContent = 'عندك كود من الحضانة؟';
    h.style.cssText = 'font-size:19px;font-weight:900;color:#3B3226;margin-bottom:4px;text-align:right';
    var sub = document.createElement('div');
    sub.textContent = 'اكتب كود الطفل اللي الحضانة بعتته، وهتشوف واجب النهاردة ونتايجك.';
    sub.style.cssText = 'font-size:13px;color:#8A7F6B;font-weight:700;margin-bottom:12px;text-align:right;line-height:1.4';
    var inp = document.createElement('input');
    inp.placeholder = 'CH-XXXXXX';
    inp.autocapitalize = 'characters';
    inp.style.cssText = 'width:100%;box-sizing:border-box;font-family:inherit;font-size:17px;font-weight:800;letter-spacing:1px;' +
      'text-align:center;background:#FFF;border:1.5px solid #E4D8C3;border-radius:14px;padding:12px;margin-bottom:8px;direction:ltr';
    var msg = document.createElement('div');
    msg.style.cssText = 'font-size:13px;font-weight:800;color:#B3261E;min-height:18px;margin-bottom:6px;text-align:right';
    var go = document.createElement('button');
    go.type = 'button';
    go.textContent = 'دخول';
    go.style.cssText = 'width:100%;font-family:inherit;font-size:16px;font-weight:900;background:#0F766E;color:#fff;border:0;' +
      'border-radius:14px;padding:13px;margin-bottom:8px';
    var busy = false;      /* R9: طلب واحد بس — مفيش POST مكرر */
    function showError(text) {
      msg.textContent = text;
      try { if (window.Warn) { Warn.show({ text: text }); Warn.shake(inp); } } catch (e) {}
      if (window.Haptic) Haptic.err();
      if (window.ApiError) { try { ApiError.show(text, function () { go.onclick(); }); } catch (e) {} }
      go.textContent = 'جرّب تاني';
    }
    go.onclick = function () {
      if (busy) return;
      var code = String(inp.value || '').trim().toUpperCase();
      msg.textContent = '';
      if (!code) { msg.textContent = 'اكتب الكود الأول'; if (window.Haptic) Haptic.err(); return; }
      busy = true;
      go.disabled = true;
      api('/api/child/login', { code: code }).then(function (r) {
        busy = false;
        go.disabled = false;
        if (r.status >= 500) { showError('السيرفر مش متاح دلوقتي — جرّب تاني بعد شوية'); return; }
        if (r.status === 429) { showError('محاولات كتير — استنى دقيقة وجرّب تاني'); return; }
        if (r.status !== 200 || !r.json.token) {
          /* R9: رسالة واضحة + نفضل على شاشة الإدخال (مفيش رجوع للترحيب) */
          showError('الكود ده مش موجود — اتأكد من الكود أو كلّم المعلمة');
          try { inp.focus(); inp.select(); } catch (e) {}
          return;
        }
        KidHW.save({ kid: code });
        if (window.Haptic) Haptic.ok();
        wrap.remove();
        /* بعد ما الواجب يتخزن لازم الشاشة تترسم تاني — من غير كده الكارت مش بيظهر
           غير لما الطفل يغيّر تاب ويرجع */
        try {
          KidHW.refresh().then(function () {
            App.go('#/home');
            if (App.render) App.render();
          });
        } catch (e) {}
      }).catch(function () {
        go.disabled = false;
        msg.textContent = 'مش قادر أوصل للسيرفر — جرّب تاني';
        if (window.ApiError) ApiError.show('مش قادر أوصل للسيرفر — جرّب تاني', function () { go.onclick(); });
      });
    };
    var skip = document.createElement('button');
    skip.type = 'button';
    skip.textContent = 'مش عندي كود — جرّب من غير تسجيل';
    skip.style.cssText = 'width:100%;min-height:44px;font-family:inherit;font-size:14px;font-weight:800;background:none;border:0;color:#8A7F6B;padding:10px 6px';
    skip.onclick = function () { beGuest(); wrap.remove(); };
    card.appendChild(h); card.appendChild(sub); card.appendChild(inp); card.appendChild(msg);
    card.appendChild(go); card.appendChild(skip);
    wrap.appendChild(card);
    return wrap;
  }
  function maybe() {
    try {
      if (KidHW.cfg() && KidHW.cfg().kid) return;      /* متسجّل بكود طفل */
      if (KidHW.cfg() && KidHW.cfg().nursery) return;  /* داخل بكود الحضانة */
      if (guest()) return;                              /* اختار «من غير تسجيل» قبل كده */
      if (document.getElementById('kid-entry')) return;
      /* شاشة الترحيب (#/welcome) والرئيسية بس — ما يغطّيش درس أو شاشة كتابة.
         التطبيق بيفتح على #/welcome، فقبل كده البانل مكانش بيظهر خالص. */
      var h = location.hash || '#/home';
      if (h !== '#/home' && h !== '' && h !== '#/welcome') return;
      document.body.appendChild(panel());
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(maybe, 1200); });
  else setTimeout(maybe, 1200);
  window.addEventListener('hashchange', function () {
    try {
      var e = document.getElementById('kid-entry');
      var h = location.hash || '#/home';
      if (e && h !== '#/home' && h !== '' && h !== '#/welcome') e.remove();
    } catch (err) {}
  });
})();
