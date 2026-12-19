/* تحذير ظاهر عند أي فشل اتصال بالسيرفر — نص عربي مفهوم + زرار إعادة محاولة.
   مستخدم في لوحة الحضانة وفي تطبيق الطفل. */
(function () {
  var box = null;
  function host() {
    if (box && document.body.contains(box)) return box;
    box = document.createElement('div');
    box.id = 'api-error';
    box.setAttribute('role', 'alert');
    box.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;z-index:9999;display:none;' +
      'background:#B3261E;color:#fff;border-radius:14px;padding:10px 12px;font-family:inherit;' +
      'font-size:14px;font-weight:800;box-shadow:0 6px 18px rgba(0,0,0,.18);align-items:center;gap:10px';
    document.body.appendChild(box);
    return box;
  }
  function show(text, retry) {
    try {
      var b = host();
      b.innerHTML = '';
      var t = document.createElement('div');
      t.style.cssText = 'flex:1;line-height:1.35';
      t.textContent = text || 'مش قادر أوصل للسيرفر — اتأكد من النت وجرّب تاني';
      b.appendChild(t);
      if (retry) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = 'إعادة المحاولة';
        btn.style.cssText = 'font-family:inherit;font-size:13px;font-weight:800;background:#fff;color:#B3261E;' +
          'border:0;border-radius:10px;padding:7px 12px';
        btn.onclick = function () { hide(); try { retry(); } catch (e) {} };
        b.appendChild(btn);
      }
      var x = document.createElement('button');
      x.type = 'button'; x.textContent = '×';
      x.setAttribute('aria-label', 'إغلاق');
      x.style.cssText = 'font-family:inherit;font-size:18px;line-height:1;background:none;border:0;color:#fff;padding:0 2px';
      x.onclick = function () { hide(); };
      b.appendChild(x);
      b.style.display = 'flex';
      if (window.Haptic) Haptic.err();
      try { console.error('api error: ' + text + ' @ ' + new Date().toISOString()); } catch (e) {}
    } catch (e) {}
  }
  function hide() { try { if (box) box.style.display = 'none'; } catch (e) {} }
  window.ApiError = { show: show, hide: hide };
})();
