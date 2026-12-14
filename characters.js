/* عالم حمزة — حمزة وتسنيم جوّه شاشة اللعب (نسخة ٢D خفيفة، نفس ألوان الموديل 3D).
   بيقفوا جنب اللعبة، بيفرحوا لما الطفل يجاوب صح وبيهدّوا لما يغلط. */
(function () {
  if (!window.App) return;

  var SKIN = '#B87349', HAIR = '#201812', CREAM = '#F6E7CF';

  function kid(opts) {
    var girl = opts.girl;
    return '' +
      '<svg class="kid-svg" viewBox="0 0 120 150" width="' + opts.size + '" height="' + (opts.size * 1.25) + '" aria-hidden="true">' +
        '<ellipse cx="60" cy="142" rx="30" ry="6" fill="rgba(0,0,0,.12)"/>' +
        /* رجلين */
        '<rect x="46" y="104" width="10" height="34" rx="5" fill="#2A2D3F"/>' +
        '<rect x="64" y="104" width="10" height="34" rx="5" fill="#2A2D3F"/>' +
        /* بلوفر */
        '<rect x="36" y="66" width="48" height="46" rx="16" fill="' + (girl ? '#E36C8C' : '#D89A3C') + '"/>' +
        /* دراعات */
        '<rect class="kid-arm-l" x="26" y="70" width="10" height="34" rx="5" fill="' + SKIN + '"/>' +
        '<rect class="kid-arm-r" x="84" y="70" width="10" height="34" rx="5" fill="' + SKIN + '"/>' +
        /* رقبة + راس */
        '<rect x="55" y="56" width="10" height="12" fill="' + SKIN + '"/>' +
        '<circle cx="60" cy="40" r="22" fill="' + SKIN + '"/>' +
        /* شعر */
        (girl
          ? '<path d="M38 40a22 22 0 0 1 44 0c0 6-4 8-4 8H42s-4-2-4-8z" fill="' + HAIR + '"/>' +
            '<circle cx="38" cy="30" r="7" fill="' + HAIR + '"/><circle cx="82" cy="30" r="7" fill="' + HAIR + '"/>'
          : '<path d="M38 38a22 22 0 0 1 44 0c0-14-10-22-22-22S38 24 38 38z" fill="' + HAIR + '"/>') +
        /* عينين */
        '<circle class="kid-eye-l" cx="52" cy="40" r="3.6" fill="#2A1A12"/>' +
        '<circle class="kid-eye-r" cx="68" cy="40" r="3.6" fill="#2A1A12"/>' +
        /* بوق */
        '<path class="kid-mouth" d="M52 50 Q60 56 68 50" stroke="#7A3B22" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        /* خدود */
        '<circle cx="45" cy="47" r="3.4" fill="#FF9FB2" opacity=".55"/>' +
        '<circle cx="75" cy="47" r="3.4" fill="#FF9FB2" opacity=".55"/>' +
      '</svg>';
  }

  var host = null;
  function mount(root) {
    var scope = root || document;
    var play = scope.querySelector('.screen') || scope.querySelector('.play');
    if (!play) return null;
    var old = document.getElementById('kid-host');
    if (old) old.remove();
    host = document.createElement('div');
    host.id = 'kid-host';
    host.className = 'kid-host';
    var g = (App.state && App.state.grade) || null;
    var easy = (g === 'pre' || g === 'kg1');
    host.innerHTML = kid({ girl: false, size: 46 }) + kid({ girl: true, size: 40 }) +
      (easy ? kid({ girl: true, size: 34 }) : '');
    document.body.appendChild(host);
    return host;
  }

  function react(mood) {
    var h = document.getElementById('kid-host');
    if (!h) { mount(document); h = document.getElementById('kid-host'); }
    if (!h) return;
    h.classList.remove('happy', 'sad');
    void h.offsetWidth;
    h.classList.add(mood === 'sad' ? 'sad' : 'happy');
    setTimeout(function () { h.classList.remove('happy', 'sad'); }, 900);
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

  window.Characters = { mount: mount, react: react, hook: hookSounds, kid: kid };
})();
