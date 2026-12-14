/* عالم حمزة — «نجّوم» الماسكوت: شخصية كرتونية بتتفاعل مع الطفل
   كل الرسومات SVG بتاعتنا. */

var Mascot = (function () {
  var EXPRESSIONS = {
    idle:      { mouth: 'M46 74 Q60 86 74 74', eyes: 'open',  brow: 0 },
    happy:     { mouth: 'M44 72 Q60 94 76 72', eyes: 'happy', brow: 0 },
    cheer:     { mouth: 'M40 70 Q60 100 80 70', eyes: 'happy', brow: 0 },
    think:     { mouth: 'M52 78 Q60 82 68 78', eyes: 'open',  brow: 0 },
    encourage: { mouth: 'M48 78 Q60 84 72 78', eyes: 'open',  brow: 0 }
  };

  function svg(size, cls) {
    size = size || 96;
    return '' +
    '<svg class="mascot ' + (cls || '') + '" viewBox="0 0 120 120" width="' + size + '" height="' + size + '" aria-hidden="true">' +
      '<g class="mascot-body">' +
        '<path class="mascot-star" d="M60 6 L74 42 L112 46 L84 70 L92 108 L60 88 L28 108 L36 70 L8 46 L46 42 Z" ' +
          'fill="url(#mg)" stroke="#E0A200" stroke-width="3" stroke-linejoin="round"/>' +
        '<circle class="mascot-cheek" cx="38" cy="66" r="6.5" fill="#FF9FB2" opacity=".75"/>' +
        '<circle class="mascot-cheek" cx="82" cy="66" r="6.5" fill="#FF9FB2" opacity=".75"/>' +
        '<g class="mascot-eyes">' +
          '<ellipse class="eye" cx="46" cy="54" rx="5.6" ry="6.4" fill="#4A3427"/>' +
          '<ellipse class="eye" cx="74" cy="54" rx="5.6" ry="6.4" fill="#4A3427"/>' +
          '<circle cx="47.6" cy="52" r="1.9" fill="#fff"/>' +
          '<circle cx="75.6" cy="52" r="1.9" fill="#fff"/>' +
        '</g>' +
        '<path class="mascot-mouth" d="M46 74 Q60 86 74 74" stroke="#4A3427" stroke-width="4.5" fill="none" stroke-linecap="round"/>' +
        '<g class="mascot-arms" stroke="#E0A200" stroke-width="5" stroke-linecap="round">' +
          '<line class="arm-l" x1="24" y1="52" x2="10" y2="42"/>' +
          '<line class="arm-r" x1="96" y1="52" x2="110" y2="42"/>' +
        '</g>' +
      '</g>' +
      '<defs><radialGradient id="mg" cx="35%" cy="28%" r="80%">' +
        '<stop offset="0%" stop-color="#FFE07A"/><stop offset="100%" stop-color="#FFC53D"/>' +
      '</radialGradient></defs>' +
    '</svg>';
  }

  /* ماسكوت ثابت في الهيدر — بيتفاعل مع كل إجابة */
  var headerEl = null;

  function mountHeader() {
    if (headerEl) return headerEl;
    headerEl = document.createElement('div');
    headerEl.id = 'mascot-host';
    headerEl.innerHTML = svg(64);
    document.body.appendChild(headerEl);
    return headerEl;
  }

  function activeHost() {
    var band = document.querySelector('.mascot-band');
    if (band) {
      if (!band.querySelector('.mascot')) {
        var holder = document.createElement('div');
        holder.className = 'band-mascot';
        holder.innerHTML = svg(58);
        band.insertBefore(holder, band.firstChild);
      }
      return band;
    }
    return mountHeader();
  }

  function react(kind, text) {
    var host = activeHost();
    var m = host.querySelector('.mascot');
    if (!m) return;
    m.classList.remove('is-happy', 'is-cheer', 'is-encourage', 'is-think');
    void m.offsetWidth;
    var cls = kind === 'correct' ? 'is-happy' : kind === 'win' ? 'is-cheer' : kind === 'wrong' ? 'is-encourage' : 'is-think';
    m.classList.add(cls);
    if (kind === 'correct' || kind === 'win') {
      setTimeout(function () { m.classList.remove('is-happy', 'is-cheer'); }, 900);
    } else if (kind === 'wrong') {
      setTimeout(function () { m.classList.remove('is-encourage'); }, 1100);
    }
    if (text) sayBubble(text);
  }

  var bubbleTimer = null;
  function sayBubble(text) {
    var host = activeHost();
    var b = host.querySelector('.mascot-bubble');
    if (!b) {
      b = document.createElement('div');
      b.className = 'mascot-bubble';
      host.appendChild(b);
    }
    b.textContent = text;
    b.classList.add('show');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(function () { b.classList.remove('show'); }, 2200);
  }

  /* ماسكوت كبير للشاشات (احتفال / توجيه) */
  function big(size, cls) {
    var d = document.createElement('div');
    d.className = 'mascot-big';
    d.innerHTML = svg(size || 140, cls || '');
    return d;
  }

  return { svg: svg, mountHeader: mountHeader, activeHost: activeHost, react: react, say: sayBubble, big: big };
})();
