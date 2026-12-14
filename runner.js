/* عالم حمزة — المستوى الجاري (المحرك 2D) جوه التطبيق.
   بيمسك مكان startPlatform القديم ويفتح game2d2.html في إطار جوه الشل،
   وبياخد حروف/رقم الدرس الحالي، وبيحوّل الفوز لنجوم + تقدّم. */
(function () {
  var AR_LETTERS = 'أبتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');

  function findLesson(id) {
    if (!id || typeof CURRICULUM === 'undefined') return null;
    var found = null;
    CURRICULUM.forEach(function (lv) {
      (lv.subjects || []).forEach(function (su) {
        (su.books || []).forEach(function (bk) {
          (bk.lessons || []).forEach(function (ls) { if (ls.id === id) found = ls; });
        });
      });
    });
    return found;
  }

  function lessonLetter(ls) {
    if (!ls) return null;
    var keys = ['ch', 'letter', 'harf'];
    for (var i = 0; i < keys.length; i++) {
      var v = ls[keys[i]];
      if (typeof v === 'string' && v.length <= 2) return v;
    }
    var t = String(ls.title || ls.name || '');
    var m = t.match(/^حرف\s+([\u0621-\u064A])/);
    if (m) return m[1];
    m = t.match(/[\u0621-\u064A]/);
    return m ? m[0] : null;
  }

  function lessonNum(ls) {
    if (!ls) return 0;
    var keys = ['n', 'num', 'number'];
    for (var i = 0; i < keys.length; i++) {
      var v = ls[keys[i]];
      if (typeof v === 'number' && v > 0) return v;
    }
    var m = String(ls.title || '').match(/[0-9\u0660-\u0669]+/);
    if (!m) return 0;
    var digits = m[0].replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); });
    return +digits || 0;
  }

  function pick() {
    var st = (window.App && App.state) || {};
    var lid = st.lastLesson;
    if (lid && typeof lid === 'object') lid = lid.id || lid.key || '';
    var ls = findLesson(lid);
    var l1 = lessonLetter(ls);
    var idx = l1 ? AR_LETTERS.indexOf(l1) : -1;
    if (idx < 0) idx = Object.keys(st.learned || {}).length % AR_LETTERS.length;
    var pair = [l1 || AR_LETTERS[idx], AR_LETTERS[(idx + 1) % AR_LETTERS.length]];
    var num = lessonNum(ls) || ((Object.keys(st.learned || {}).length % 20) + 1);
    return { pair: pair, num: num, lesson: lid || '' };
  }

  window.startPlatform = function (host, onDone) {
    host.innerHTML = '';
    var p = pick();
    var frame = document.createElement('iframe');
    frame.className = 'runner-frame';
    frame.setAttribute('allow', 'autoplay');
    frame.src = 'game2d2.html?v=' + Date.now()
      + '&embed=1'
      + '&letters=' + encodeURIComponent(p.pair.join(','))
      + '&num=' + p.num
      + '&lesson=' + encodeURIComponent(p.lesson);
    host.appendChild(frame);
    function fit(){
      var top = host.getBoundingClientRect().top;
      var tabs = document.getElementById('tabs');
      var pad = 10;
      /* في وضع اللعب التابات بتختفي (game.css) — منحسبهاش */
      var gameMode = document.body.classList.contains('game-mode');
      var tabsShown = tabs && !gameMode && tabs.offsetParent !== null && getComputedStyle(tabs).display !== 'none';
      var tabsH = tabsShown ? (tabs.getBoundingClientRect().height + pad) : 8;
      var h = Math.max(320, window.innerHeight - top - tabsH);
      host.style.height = h + 'px';
      frame.style.height = h + 'px';
    }
    fit(); window.addEventListener('resize', fit); setTimeout(fit, 60); setTimeout(fit, 220);

    function onMsg(e) {
      var d = e && e.data;
      if (!d || d.type !== 'rodaty-level') return;
      window.removeEventListener('message', onMsg);
      var st = (window.App && App.state) || {};
      if (st.games) st.games['platform'] = (st.games['platform'] || 0) + 1;
      if (window.App && App.addStars) App.addStars(d.stars || 1);
      if (window.App && App.save) App.save();
      if (window.App && App.toast) App.toast('جمعت ' + (d.collected || 0) + ' حاجة — خدت ' + (d.stars || 1) + ' نجمة');
      if (onDone) setTimeout(onDone, 900);
    }
    window.addEventListener('message', onMsg);
  };
})();
