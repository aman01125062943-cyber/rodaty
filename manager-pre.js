/* لوحة المديرة — عدّاد «كام درس كامل من ٣٨» للتمهيدي.
   بيقيس كل درس على شروط قابلة للقياس من الملفات نفسها:
   هدف مكتوب · Skill ID · صورة · صوت · لعبتين. (المراجعة المستقلة برّه التطبيق.) */
(function () {
  'use strict';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  var done = null;

  function preLessons() {
    if (typeof CURRICULUM === 'undefined') return [];
    var pre = CURRICULUM.filter(function (l) { return l.id === 'pre'; })[0];
    if (!pre) return [];
    var out = [];
    (pre.subjects || []).forEach(function (su) {
      (su.books || []).forEach(function (bk) {
        (bk.lessons || []).forEach(function (ls) { if (ls && ls.id) out.push(ls); });
      });
    });
    return out;
  }

  function probe(url) {
    return new Promise(function (res) {
      var im = new Image();
      im.onload = function () { res(true); };
      im.onerror = function () { res(false); };
      im.src = url;
    });
  }

  function measure() {
    if (done) return Promise.resolve(done);
    var list = preLessons();
    return fetch('assets/sounds/index.json').then(function (r) { return r.json(); }).catch(function () { return []; })
      .then(function (ix) {
        var set = {};
        (ix || []).forEach(function (k) { set[k] = 1; });
        return Promise.all(list.map(function (ls) {
          return probe('assets/img/book/' + ls.id + '.webp').then(function (hasBook) {
            var hasImg = hasBook || !!(window.IMG_IDS && IMG_IDS[ls.id]);
            var hasAudio = !!(set[ls.id + '-intro'] || set[ls.id] || set['dars-' + ls.id]);
            var games = (ls.games || []).length;
            return { id: ls.id, title: ls.title, ok: !!(ls.goal && ls.skill_id && hasImg && hasAudio && games >= 2),
              goal: !!ls.goal, skill: !!ls.skill_id, img: hasImg, audio: hasAudio, games: games };
          });
        }));
      }).then(function (rows) {
        done = { rows: rows, full: rows.filter(function (r) { return r.ok; }).length, total: rows.length };
        return done;
      });
  }

  function card() {
    var box = document.createElement('section');
    box.className = 'm-card';
    box.id = 'pre-check';
    box.innerHTML = '<h2 class="m-h2">🍼 التمهيدي — كام درس كامل</h2><div class="m-empty sm" id="pre-check-body">بحسب…</div>';
    measure().then(function (d) {
      var body = box.querySelector('#pre-check-body');
      var miss = d.rows.filter(function (r) { return !r.ok; });
      var html = '<div style="font-size:22px;font-weight:900;color:#0F766E">' + ar(d.full) + ' من ' + ar(d.total) + '</div>';
      /* الرقم بيعرض اللي بيتقاس فعلاً — مفيش شرط مكتوب ومش محسوب */
      html += '<div style="font-size:13px;font-weight:700;color:#8A7F6B;margin:4px 0 8px">دروس جاهزة للتعلّم</div>';
      [['goal', 'هدف'], ['skill', 'Skill'], ['img', 'صورة'], ['audio', 'صوت']].forEach(function (c) {
        var n = d.rows.filter(function (r) { return r[c[0]]; }).length;
        html += '<div style="font-size:14px;font-weight:800;color:#3B3226">' + c[1] + ': ' + ar(n) + ' من ' + ar(d.total) + '</div>';
      });
      var g2 = d.rows.filter(function (r) { return (+r.games || 0) >= 2; }).length;
      html += '<div style="font-size:14px;font-weight:800;color:#3B3226">لعبتين: ' + ar(g2) + ' من ' + ar(d.total) + '</div>';
      if (miss.length) {
        html += '<div style="margin-top:8px;font-size:13px;color:#8A7F6B;font-weight:700">ناقص: ' +
          miss.slice(0, 8).map(function (r) { return r.title; }).join(' · ') + (miss.length > 8 ? ' …' : '') + '</div>';
      }
      body.innerHTML = html;
    }).catch(function () { box.querySelector('#pre-check-body').textContent = 'مش قادر أحسب دلوقتي'; });
    return box;
  }

  function place() {
    if (document.getElementById('pre-check')) return;
    /* J3: مفيش پانل مراجعة على شاشة الدخول */
    if (document.querySelector('.m-auth') || !document.querySelector('.m-main')) return;
    var host = document.querySelector('.m-grid') || document.querySelector('main') || document.body;
    var firstCard = host.querySelector('.m-card');
    var c = card();
    if (firstCard && firstCard.parentNode) firstCard.parentNode.insertBefore(c, firstCard.nextSibling);
    else host.appendChild(c);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(place, 1200); });
  else setTimeout(place, 1200);
})();
