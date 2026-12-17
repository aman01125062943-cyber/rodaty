/* حمزة وتسنيم بيتكلموا بالتناوب على الرئيسية: الفقاعة بتظهر لصاحب الجملة بس */
(function () {
  var started = false;
  function start() {
    if (started) return; started = true;
    var bals = [].slice.call(document.querySelectorAll('.hs-balloon'));
    if (!bals.length) return;
    var boy = bals[0], girl = bals[1] || bals[0];
    var seq = [
      { el: boy,  key: 'line-hi_boy' },        /* أهلًا يا بطل */
      { el: girl, key: 'line-letsplayfull_girl' }  /* يلا نلعب ونتعلم */
    ];
    function show(el) { bals.forEach(function (b) { b.style.transition = 'opacity .18s'; b.style.opacity = (b === el ? '1' : '0'); }); }
    var i = 0;
    function next() {
      if (i >= seq.length) { bals.forEach(function (b) { b.style.opacity = '1'; }); return; }
      var s = seq[i++];
      show(s.el);
      if (window.Voice && Voice.play) {
        try {
          var pr = Voice.play(s.key, { onEnd: function () { next(); } });
          if (pr && pr.then) pr.then(function (ok) { if (ok !== true) setTimeout(next, 900); });
        } catch (e) { setTimeout(next, 900); }
      } else setTimeout(next, 900);
    }
    next();
  }
  var tries = 0;
  var t = setInterval(function () {
    tries++;
    if (document.querySelectorAll('.hs-balloon').length >= 1) { clearInterval(t); setTimeout(start, 400); }
    else if (tries > 30) clearInterval(t);
  }, 250);
})();
