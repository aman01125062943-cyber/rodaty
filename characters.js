/* عالم حمزة — حمزة وتسنيم جوّه شاشة اللعب (نسخة ٢D خفيفة، نفس ألوان الموديل 3D).
   بيقفوا جنب اللعبة، بيفرحوا لما الطفل يجاوب صح وبيهدّوا لما يغلط. */
(function () {
  if (!window.App) return;

  /* عروسة 2D واحدة (شيت أمين) بترد فعل لما الطفل يجاوب:
     صح = تلويح بالإيد، غلط = هزة هادية. الحركة كلها في puppet.js. */
  var host = null, pup = null;
  function mount(root) {
    var old = document.getElementById('kid-host');
    if (old) old.remove();
    host = null; pup = null;
    if (!window.Puppet) return null;
    host = document.createElement('div');
    host.id = 'kid-host';
    host.className = 'kid-host';
    var who = 'hamza';
    try { if (window.KidProfile && KidProfile.get()) who = KidProfile.get().who; } catch (e) {}
    /* صورة الطفل المرفوعة: مفيش عروسة 2D ثابتة، صورته هي اللي بتظهر في الخلية */
    if (who === 'custom') return null;
    pup = window.Puppet.create(who);
    host.appendChild(pup.el);
    document.body.appendChild(host);
    try { pup.size(112); } catch (e) {}
    return host;
  }

  document.addEventListener('kidchange', function () { try { mount(document); } catch (e) {} });

  function react(mood) {
    if (!pup || !document.getElementById('kid-host')) mount(document);
    if (!pup || !window.Puppet) return;
    window.Puppet.react(pup.el, mood === 'sad' ? 'bad' : 'good');
  }

  /* بنلفّ أصوات اللعبة: صح = فرح، غلط = هدوء */
  /* كل صوت جديد بيوقف اللي قبله — صوت واحد بس في أي لحظة */
  function gate() {
    if (!window.Sound || !Sound.sfx || Sound.sfx.__gated) return;
    Sound.sfx.__gated = true;
    Object.keys(Sound.sfx).forEach(function (k) {
      var fn = Sound.sfx[k];
      if (typeof fn !== 'function' || fn.__kidWrapped) return;
      Sound.sfx[k] = function () {
        if (Sound.stopAll) Sound.stopAll();
        return fn.apply(Sound.sfx, arguments);
      };
    });
    if (window.Voice && Voice.play && !Voice.play.__kidWrapped) {
      var vp = Voice.play;
      Voice.play = function () {
        if (Sound.stopAll) Sound.stopAll();
        return vp.apply(Voice, arguments);
      };
      Voice.play.__kidWrapped = true;
    }
    if (window.Speak && Speak.arabic && !Speak.arabic.__kidWrapped) {
      var sa = Speak.arabic;
      Speak.arabic = function () {
        if (Sound.stopAll) Sound.stopAll();
        return sa.apply(Speak, arguments);
      };
      Speak.arabic.__kidWrapped = true;
    }
  }

  function hookSounds() {
    gate();
    try { mount(document); } catch (e) {}
    if (!window.Sound || !Sound.sfx) return;
    var good = Sound.sfx.good, bad = Sound.sfx.bad;
    if (good && !good.__kidWrapped) {
      Sound.sfx.good = function () { if (Sound.stopAll) Sound.stopAll(); react('happy'); return good.apply(Sound.sfx, arguments); };
      Sound.sfx.good.__kidWrapped = true;
    }
    if (bad && !bad.__kidWrapped) {
      Sound.sfx.bad = function () { if (Sound.stopAll) Sound.stopAll(); react('sad'); return bad.apply(Sound.sfx, arguments); };
      Sound.sfx.bad.__kidWrapped = true;
    }
  }

  window.Characters = { mount: mount, react: react, hook: hookSounds };
})();
