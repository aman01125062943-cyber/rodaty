/* باب المدير: مكان واضح في لوحة الأهل يودّي على لوحة الحضانة */
(function () {
  if (!window.App || !App.Screens) return;
  var orig = App.Screens.parents;
  if (typeof orig !== 'function') return;
  App.Screens.parents = function () {
    var s = orig.apply(App.Screens, arguments);
    try {
      if (window.ParentGate && !ParentGate.isUnlocked()) return s;
      var el = App.el;
      var wrap = el('div', 'mgr-door');
      var b = el('button', 'btn wide teal', '\uD83C\uDFEB لوحة الحضانة — الواجب والقاعات والامتحانات');
      b.type = 'button';
      b.setAttribute('aria-label', 'افتح لوحة الحضانة');
      b.onclick = function () { App.go('#/homework'); };
      wrap.appendChild(b);
      wrap.appendChild(el('div', 'mgr-door-note', 'للمدير والمدرّسة بس. الأهل بيفتحوا لينك الواجب اللي بيوصلهم.'));
      s.appendChild(wrap);
    } catch (e) {}
    return s;
  };
})();
