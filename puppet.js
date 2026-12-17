/* عالم حمزة — عرايس 2D مقصوصة من شيت أمين (حمزة · تسنيم)
   الست قطع: راس، جذع، دراعين، رجلين — كل قطعة div/img بتلف حوالين نقطة المفصل */
(function () {
  var FIG = {
    hamza: { h: 877, w: 311, folder: 'hamza',
      parts: { head: [71,0,179,241], torso: [59,232,193,398], armL: [0,212,63,398], armR: [243,212,64,398], legL: [51,584,105,293], legR: [155,584,102,293] },
      orig:  { head: [89,227], torso: [96,390], armL: [44,59], armR: [10,59], legL: [52,8], legR: [51,8] },
      dots:  {} },
    girl:  { h: 857, w: 331, folder: 'tasneem',
      parts: { head: [5,0,320,300], torso: [49,278,234,435], armL: [0,290,72,343], armR: [259,289,73,344], legL: [49,579,119,278], legR: [164,579,119,278] },
      orig:  { head: [160,282], torso: [117,426], armL: [52,59], armR: [9,59], legL: [59,8], legR: [59,8] },
      dots:  {} }
  };
  var ORDER = ['armL', 'armR', 'legL', 'legR', 'torso', 'head'];

  function create(name) {
    var f = FIG[name] || FIG.hamza;
    var el = document.createElement('div');
    el.className = 'pp pp-' + name;
    var imgs = {};
    ORDER.forEach(function (k) {
      var img = document.createElement('img');
      img.src = 'assets/puppet/' + f.folder + '/' + k + '.png';
      img.className = 'pp-' + k;
      img.alt = '';
      img.draggable = false;
      el.appendChild(img);
      imgs[k] = img;
    });
    Object.keys(f.dots).forEach(function (k) {
      var p = f.parts[k], o = f.orig[k], d = document.createElement('div');
      d.className = 'pp-joint';
      d.dataset.r = f.dots[k][0];
      d.dataset.cx = p[0] + o[0];
      d.dataset.cy = p[1] + o[1];
      d.style.background = f.dots[k][1];
      el.appendChild(d);
    });
    function size(H) {
      H = Math.max(60, Math.round(H));
      var s = H / f.h;
      el.style.width = Math.round(f.w * s) + 'px';
      el.style.height = H + 'px';
      ORDER.forEach(function (k) {
        var p = f.parts[k], o = f.orig[k], img = imgs[k];
        img.style.left = (p[0] * s) + 'px';
        img.style.top = (p[1] * s) + 'px';
        img.style.width = (p[2] * s) + 'px';
        img.style.height = (p[3] * s) + 'px';
        img.style.transformOrigin = (o[0] * s) + 'px ' + (o[1] * s) + 'px';
      });
      var js = el.querySelectorAll('.pp-joint');
      for (var i = 0; i < js.length; i++) {
        var r = Math.max(2, Math.round(parseFloat(js[i].dataset.r) * s));
        js[i].style.width = js[i].style.height = (r * 2) + 'px';
        js[i].style.left = Math.round(parseFloat(js[i].dataset.cx) * s - r) + 'px';
        js[i].style.top = Math.round(parseFloat(js[i].dataset.cy) * s - r) + 'px';
      }
    }
    size(300);
    return { el: el, size: size, name: name };
  }

  var timers = [];
  function react(el, kind) {
    if (!el) return;
    el.classList.remove('pp-good', 'pp-bad');
    void el.offsetWidth;
    el.classList.add(kind === 'bad' ? 'pp-bad' : 'pp-good');
    clearTimeout(el._ppT);
    el._ppT = setTimeout(function () { el.classList.remove('pp-good', 'pp-bad'); }, 950);
  }

  window.Puppet = { create: create, react: react, FIG: FIG };
})();
