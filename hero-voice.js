/* حمزة وتسنيم بيتكلموا بالتناوب على الرئيسية.
   بيتوقفوا مع أي تنقّل، وبيبدأوا من الأول لما ترجع للرئيسية. */
(function () {
  var active = false, timer = null;
  var SEQ = [
    { key: 'line-hi_boy', side: 0, who: 'حمزة' },
    { key: 'line-hi_sagda', side: 1, who: 'سجدة' },
    { key: 'line-letsplayfull_girl', side: 2, who: 'تسنيم' }
  ];
  function bals() { return [].slice.call(document.querySelectorAll('.hs-balloon')); }
  function log(o) { if (window.__heroLog) window.__heroLog.push(o); }
  function stop() {
    active = false;
    if (timer) { clearTimeout(timer); timer = null; }
    try { if (window.Voice && Voice.stop) Voice.stop(); } catch (e) {}
    try { if (window.Sound && Sound.stop) Sound.stop(); } catch (e) {}
    var as = document.querySelectorAll('audio');
    for (var i = 0; i < as.length; i++) { try { as[i].pause(); as[i].currentTime = 0; } catch (e) {} }
  }
  function start() {
    stop();
    active = true;
    log({ ev: 'start', t: Math.round(performance.now()*10)/10 });
    /* الفقاعات بتتركّب بعد الريندر بشوية (HeroStage.autoMount) — نستناها */
    var tries = 0;
    (function waitBals() {
      if (!active) return;
      if (!bals().length) {
        if (++tries > 130) return;
        timer = setTimeout(waitBals, 60);
        return;
      }
      begin();
    })();
  }
  function begin() {
    log({ ev: 'mount', t: Math.round(performance.now()*10)/10 });
    var pre = (window.Voice && Voice.warm)
      ? Promise.all(SEQ.map(function (s) { return Voice.warm(s.key); }))
      : Promise.resolve([]);
    pre.then(function (res) {
      log({ ev: 'warm', ok: res, t: Math.round(performance.now()*10)/10 });
      if (!active) return;
      step(0);
    });
    function step(k) {
      if (!active) return;
      if (k >= SEQ.length) { bals().forEach(function (b) { b.style.opacity = '1'; }); return; }
      var s = SEQ[k];
      var list = bals();
      if (!list.length) return;
      var el = list[s.side] || list[0];
      var shown = false;
      function reveal() {
        if (shown) return; shown = true;
        var now = bals();
        now.forEach(function (b) { b.style.transition = 'opacity .1s'; b.style.opacity = (b === el ? '1' : '0'); });
        log({ ev: 'balloon', who: s.who, key: s.key, t: Math.round(performance.now()*10)/10 });
      }
      var fb = setTimeout(reveal, 450);
      var advanced = false;
      function go() {
        if (advanced) return; advanced = true;
        clearTimeout(fb); reveal();
        if (!active) return;
        step(k + 1);
      }
      if (window.Voice && Voice.play) {
        var pr = Voice.play(s.key, { onStart: function () { clearTimeout(fb); reveal(); }, onEnd: go });
        if (pr && pr.then) pr.then(function (ok) { if (ok !== true && !shown) { timer = setTimeout(go, 900); } });
      } else { timer = setTimeout(go, 900); }
    }
  }
  window.HeroVoice = { start: start, stop: stop };
})();
