/* عالم حمزة — رد الفعل على لمس الطفل
   صوت خفيف لكل لمسة + تلميح متدرّج عند الغلط (مفيش كلمة «غلط» على الشاشة). */
(function () {
  var lastTap = 0;
  document.addEventListener('pointerdown', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('button, [role="button"], .opt, .tab') : null;
    if (!t || t.disabled || t.classList.contains('is-locked')) return;
    var now = (window.performance && performance.now) ? performance.now() : Date.now();
    if (now - lastTap < 70) return;      /* ضغط مزدوج بسرعة = صوت واحد */
    lastTap = now;
    try { if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap(); } catch (err) {}
  }, true);

  var prev = null;
  /* ١ = لمعة خفيفة · ٢ = لمعة أقوى مستمرة · ٣ = الإجابة الصح (لون مختلف) */
  function glow(el, level) {
    var node = (el && el._body) || el;
    if (!node || !node.classList) return;
    clear();
    node.classList.add('fb-glow' + (level || 1));
    prev = node;
  }
  function clear() {
    if (prev) { prev.classList.remove('fb-glow1', 'fb-glow2', 'fb-glow3'); prev = null; }
  }
  window.Feedback = { glow: glow, clear: clear };
})();
