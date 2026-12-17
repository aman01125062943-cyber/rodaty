/* لمس العروسة = كلام. أول لمسة بعد فتح التطبيق: تحية + تعالى نتعلم (متتاليتين).
   بعد كده tap1/2/3 بالتناوب. صوت واحد بس في أي لحظة. */
(function () {
  var first = true, i = 0, busy = false;
  function sfx() { return (window.PlayerVoice && PlayerVoice.girl()) ? '_girl' : '_boy'; }
  function play(key, after) {
    var done = after || function () {};
    if (!window.Voice || !Voice.play) return done();
    try {
      var pr = Voice.play(key, { onEnd: done });
      if (pr && pr.then) pr.then(function (ok) { if (ok !== true) done(); });
    } catch (e) { done(); }
  }
  document.addEventListener('puppettap', function (e) {
    /* جوه مشهد الرئيسية: hero-voice هو اللي بيتولّى الصوت (كليب الشخصية نفسها) */
    var el = e && e.detail && e.detail.el;
    if (el && el.closest && el.closest('.hero-stage')) return;
    if (busy) return;
    busy = true;
    var s = sfx();
    if (first) {
      first = false;
      play('line-hi' + s, function () { setTimeout(function () { play('line-comelearn' + s, function () { busy = false; }); }, 300); });
    } else {
      play('line-tap' + ((i++ % 3) + 1) + s, function () { busy = false; });
    }
  });
})();
