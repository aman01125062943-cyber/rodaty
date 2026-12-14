/* عالم حمزة — بطاقة التلوين: شكل أبيض + بلاطات ألوان، الطفل يصبغ بإيده.
   مفيش صور: الشكل SVG وبنغيّر fill بس. */
(function () {
  var COLORS = [
    ['أَحْمَر', '#E23B2E'], ['أَزْرَق', '#2F6FE4'], ['أَصْفَر', '#F2C230'], ['أَخْضَر', '#3FA34D'],
    ['بُرْتُقَالِي', '#F07C2B'], ['بَنَفْسَجِي', '#7A4FD1'], ['أَبْيَض', '#FFFFFF'], ['أَسْوَد', '#221E1A']
  ];
  var SHAPES = {
    apple: '<path d="M60 34c-12-9-30-7-35 8-6 18 6 44 18 55 5 5 11 5 17 0 6 5 12 5 17 0 12-11 24-37 18-55-5-15-23-17-35-8z"/>' +
           '<path d="M60 34c0-10 4-16 12-20" fill="none" stroke="#7A5B3A" stroke-width="5" stroke-linecap="round"/>',
    drop: '<path d="M60 12c16 22 30 38 30 54a30 30 0 0 1-60 0c0-16 14-32 30-54z"/>',
    star: '<polygon points="60,10 75,45 113,45 83,68 94,105 60,84 26,105 37,68 7,45 45,45"/>',
    leaf: '<path d="M60 14c30 12 42 46 24 78-26 8-54-4-66-30C6 32 34 12 60 14z"/><path d="M60 16c-2 30-8 52-22 74" fill="none" stroke="#00000022" stroke-width="4"/>',
    heart: '<path d="M60 104S14 78 14 48a24 24 0 0 1 46-10 24 24 0 0 1 46 10c0 30-46 56-46 56z"/>',
    fish: '<path d="M14 60c14-20 34-30 54-26 9 2 16 8 21 15l17-15v52l-17-15c-5 7-12 13-21 15-20 4-40-6-54-26z"/><circle cx="42" cy="54" r="4" fill="#221E1A"/>',
    circle: '<circle cx="60" cy="60" r="46"/>',
    square: '<rect x="16" y="16" width="88" height="88" rx="10"/>',
    triangle: '<polygon points="60,12 112,104 8,104"/>'
  };

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  window.ColorPad = function (opts) {
    opts = opts || {};
    var target = opts.target || null;          /* اسم اللون الصح، أو null = أي لون مقبول */
    var shape = SHAPES[opts.shape] ? opts.shape : 'apple';
    var wrap = el('div', 'colorpad');
    var stage = el('div', 'cp-stage');
    stage.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">' +
      '<g class="cp-shape" fill="#FFFFFF" stroke="#D9CDBE" stroke-width="3" stroke-linejoin="round">' +
      SHAPES[shape] + '</g></svg>';
    wrap.appendChild(stage);
    var tiles = el('div', 'cp-tiles');
    var msg = el('div', 'cp-msg', 'دوس على اللون ولوّن الشكل');
    var awarded = false;

    COLORS.forEach(function (c) {
      var b = el('button', 'cp-tile');
      b.type = 'button';
      b.setAttribute('aria-label', c[0]);
      b.style.background = c[1];
      if (c[1] === '#FFFFFF') b.classList.add('is-white');
      b.dataset.name = c[0];
      b.onclick = function (e) {
        e.preventDefault();
        var g = stage.querySelector('.cp-shape');
        g.setAttribute('fill', c[1]);
        if (window.Sound) Sound.sfx.tap();
        var ok = !target || c[0] === target;
        if (ok) {
          stage.classList.remove('is-wrong');
          msg.textContent = 'برافو! ' + c[0] + ' صح';
          msg.classList.add('is-ok');
          if (window.Sound) Sound.sfx.good();
          if (!awarded) {
            awarded = true;
            try { App.addStars(1); } catch (err) {}
            if (window.Praise) Praise.show();
          }
          return;
        }
        msg.textContent = 'مش ده — جرّب لون تاني';
        msg.classList.remove('is-ok');
        if (window.Sound) Sound.sfx.softWrong();
        stage.classList.add('is-wrong');
        setTimeout(function () {
          stage.classList.remove('is-wrong');
          g.setAttribute('fill', '#FFFFFF');
        }, 620);
      };
      tiles.appendChild(b);
    });
    wrap.appendChild(tiles);

    var row = el('div', 'cp-row');
    var clear = el('button', 'btn ghost cp-clear', '🧽 امسح');
    clear.type = 'button';
    clear.onclick = function (e) {
      e.preventDefault();
      stage.querySelector('.cp-shape').setAttribute('fill', '#FFFFFF');
      msg.textContent = 'دوس على اللون ولوّن الشكل';
      msg.classList.remove('is-ok');
      if (window.Sound) Sound.sfx.tap();
    };
    row.appendChild(clear);
    wrap.appendChild(row);
    wrap.appendChild(msg);
    return wrap;
  };
})();
