/* حمزة وتسنيم وسجدة على الرئيسية: دوسة على أي واحد = كليبه هو بس.
   مفيش تنقّل ولا نافذة. صوت واحد في نفس الوقت. الفقاعة تظهر مع الصوت وتختفي بعده. */
(function () {
  var CLIPS = {
    hamza: { key: 'line-name_hamza', side: 0 },
    sagda: { key: 'line-name_sagda', side: 1 },
    tasneem: { key: 'line-name_tasneem', side: 2 }
  };
  var active = null;      /* مين بيتكلم دلوقتي */
  var token = 0;

  function bals() { return [].slice.call(document.querySelectorAll('.hs-balloon')); }
  function log(o) { if (window.__heroLog) window.__heroLog.push(o); }

  function hideAll() { bals().forEach(function (b) { b.classList.remove('on'); }); }
  function show(i) { bals().forEach(function (b, k) { b.classList.toggle('on', k === i); }); }

  function stopAll() {
    token++;
    active = null;
    try { if (window.Voice && Voice.stop) Voice.stop(); } catch (e) {}
    try { if (window.Sound && Sound.stop) Sound.stop(); } catch (e) {}
    var as = document.querySelectorAll('audio');
    for (var i = 0; i < as.length; i++) { try { as[i].pause(); as[i].currentTime = 0; } catch (e) {} }
    hideAll();
  }

  /* دوسة على شخصية: كليبها هي بس */
  function speak(name) {
    var c = CLIPS[name];
    if (!c) return;
    stopAll();                      /* لو فيه صوت شغال: يتوقف ويبدأ من الأول */
    var my = token;
    active = name;
    var b = bals()[c.side] || bals()[0];
    if (window.__heroLog) log({ ev: 'tap', who: name, key: c.key, t: Math.round(performance.now() * 10) / 10 });
    if (b) b.classList.add('on');
    if (window.Voice && Voice.play) {
      var pr = Voice.play(c.key, {
        onEnd: function () {
          if (my !== token) return;
          active = null;
          if (b) b.classList.remove('on');
        }
      });
      if (pr && pr.then) pr.then(function (ok) { if (ok !== true && my === token) { if (b) b.classList.remove('on'); active = null; } });
    } else if (b) {
      setTimeout(function () { if (my === token && b) b.classList.remove('on'); }, 1800);
    }
  }

  /* الترحيب أول ما تفتح الرئيسية: حمزة بس، وبنفس قاعدة الفقاعة */
  function start() {
    stopAll();
    var tries = 0;
    (function waitBals() {
      if (!bals().length) {
        if (++tries > 130) return;
        setTimeout(waitBals, 60);
        return;
      }
      /* مفيش ترحيب تلقائي: قبل أي لمس مفيش صوت ومفيش فقاعة (الفقاعة كانت بتظهر لوحدها في بعض المقاسات) */
      hideAll();
      if (window.Voice && Voice.warm) { try { Voice.warm(CLIPS.hamza.key); Voice.warm(CLIPS.tasneem.key); Voice.warm(CLIPS.sagda.key); } catch (e) {} }
    })();
  }

  document.addEventListener('puppettap', function (e) {
    var n = e && e.detail && e.detail.name;
    if (n) speak(n);
  });

  window.HeroVoice = { start: start, stop: stopAll, speak: speak };
})();
