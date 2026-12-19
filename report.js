/* عالم حمزة — تقرير تقدّم الطفل للأهل (يتولّد في المتصفح، عربي RTL، ويطبع/يتحفظ PDF).
   كل رقم هنا مقروء من بيانات محفوظة فعلاً على الجهاز — مفيش رقم متقدّر أو مخترع.
   المصادر: state.learned (دروس خلصت + حروف اتكتبت) · state.stars · state.games ·
            Tests.results() (نتيجة أول محاولة في كل درس) · state.usage (الفترة ووقت الاستخدام). */
(function () {
  if (!window.App || !App.Screens) return;
  var el = App.el, arNum = App.arNum;

  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

  function arDate(d) {
    if (!d || isNaN(d.getTime())) return '—';
    return arNum(d.getDate()) + ' ' + MONTHS[d.getMonth()] + ' ' + arNum(d.getFullYear());
  }

  function parseDay(s) {
    if (!s) return null;
    var d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  }

  /* فهرس الدروس: id → العنوان + المادة + الكتاب */
  function lessonsIndex() {
    var idx = {};
    if (typeof CURRICULUM === 'undefined') return idx;
    CURRICULUM.forEach(function (lv) {
      (lv.subjects || []).forEach(function (su) {
        (su.books || []).forEach(function (bk) {
          (bk.lessons || []).forEach(function (ls) {
            if (ls && ls.id) idx[ls.id] = { title: ls.title || ls.id, subject: su.name || '', book: bk.name || '', level: lv.id };
          });
        });
      });
    });
    return idx;
  }

  function levelName(id) {
    if (typeof CURRICULUM !== 'undefined') {
      for (var i = 0; i < CURRICULUM.length; i++) {
        if (CURRICULUM[i].id === id) return CURRICULUM[i].short || CURRICULUM[i].name || id;
      }
    }
    return id || '—';
  }

  function collect() {
    var st = App.state || {};
    var learned = st.learned || {};
    var idx = lessonsIndex();

    var doneIds = Object.keys(learned).filter(function (k) { return k.indexOf('dars_') === 0; }).map(function (k) { return k.slice(5); });
    var letters = Object.keys(learned).filter(function (k) { return k.indexOf('ar_') === 0; }).map(function (k) { return k.slice(3); });

    /* الدروس اللي خلصت مقسّمة على المواد */
    var bySubject = {};
    doneIds.forEach(function (id) {
      var meta = idx[id];
      var su = meta ? meta.subject : 'دروس من غير تصنيف';
      bySubject[su] = (bySubject[su] || 0) + 1;
    });
    /* إجمالي الدروس المتاحة لكل مادة — في مستوى الطفل نفسه (أسماء المواد بتتكرر بين المستويات) */
    var totals = {};
    if (typeof CURRICULUM !== 'undefined') {
      var lvNow = CURRICULUM.filter(function (lv) { return lv.id === st.curLevel; })[0];
      var lvs = lvNow ? [lvNow] : CURRICULUM;
      lvs.forEach(function (lv) {
        (lv.subjects || []).forEach(function (su) {
          var n = 0;
          (su.books || []).forEach(function (bk) { n += (bk.lessons || []).length; });
          totals[su.name || ''] = (totals[su.name || ''] || 0) + n;
        });
      });
    }

    var res = (window.Tests && Tests.results) ? Tests.results() : {};
    var ok = 0, tot = 0, exams = 0;
    Object.keys(res).forEach(function (k) {
      var r = res[k];
      if (r && +r.n > 0) { ok += Math.min(+r.c || 0, +r.n); tot += +r.n; exams++; }
    });

    var games = st.games || {};
    var gameKeys = Object.keys(games).filter(function (k) { return +games[k] > 0; });
    var plays = 0;
    gameKeys.forEach(function (k) { plays += +games[k] || 0; });

    var since = parseDay(st.usage && st.usage.since) || parseDay(st.created) || null;
    var seconds = (st.usage && +st.usage.seconds) || 0;

    return {
      name: st.name || '—',
      level: levelName(st.curLevel),
      since: since,
      today: new Date(),
      doneIds: doneIds, letters: letters, bySubject: bySubject, totals: totals,
      stars: +st.stars || 0,
      plays: plays, gameKinds: gameKeys.length,
      ok: ok, tot: tot, exams: exams,
      seconds: seconds
    };
  }

  function humanTime(sec) {
    if (!sec) return 'مش متسجل';
    var m = Math.round(sec / 60);
    if (m < 60) return arNum(m) + ' دقيقة';
    var h = Math.floor(m / 60), r = m % 60;
    return arNum(h) + ' ساعة' + (r ? ' و' + arNum(r) + ' دقيقة' : '');
  }

  function reportStyle() {
    if (document.getElementById('rep-css')) return;
    var st = document.createElement('style');
    st.id = 'rep-css';
    st.textContent = [
      '@font-face{font-family:"RepArabic";src:url("assets/fonts/IBMPlexSansArabic-400.woff2") format("woff2");font-weight:400;font-display:swap}',
      '@font-face{font-family:"RepArabic";src:url("assets/fonts/IBMPlexSansArabic-700.woff2") format("woff2");font-weight:700;font-display:swap}',
      '.rep{background:#fff;border-radius:20px;padding:18px 16px 22px;box-shadow:0 10px 26px rgba(14,59,46,.14);font-family:"RepArabic",system-ui,sans-serif;color:#12231C}',
      '.rep-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;border-bottom:3px solid #C79E4E;padding-bottom:12px;margin-bottom:14px}',
      '.rep-head h2{margin:0;font-size:20px;color:#0E3B2E}',
      '.rep-head .rep-brand{font-size:12px;color:#5B6B62;margin-top:3px}',
      '.rep-head .rep-star{font-size:26px;line-height:1}',
      '.rep-who{display:grid;grid-template-columns:1fr 1fr;gap:8px 14px;margin-bottom:14px}',
      '.rep-who div{font-size:13px;color:#3D4C45}',
      '.rep-who b{color:#0E3B2E}',
      '.rep-cards{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px}',
      '.rep-card{border:1.5px solid #E6E0CE;border-radius:16px;padding:10px 12px;background:#FFFDF6}',
      '.rep-card .rc-k{font-size:11.5px;color:#6B7C73;margin-bottom:4px}',
      '.rep-card .rc-v{font-size:22px;font-weight:700;color:#0E3B2E;line-height:1.2}',
      '.rep-card .rc-s{font-size:11px;color:#8A9A92;margin-top:2px}',
      '.rep-sec{margin-top:16px}',
      '.rep-sec h3{font-size:14px;color:#0E3B2E;margin:0 0 8px}',
      '.rep-tbl{width:100%;border-collapse:collapse;font-size:12.5px}',
      '.rep-tbl th,.rep-tbl td{padding:7px 8px;border-bottom:1px solid #EEE7D6;text-align:start}',
      '.rep-tbl th{background:#F6EEDC;color:#0E3B2E;font-weight:700;font-size:12px}',
      '.rep-tbl td.num{font-weight:700;color:#0E3B2E;white-space:nowrap}',
      '.rep-letters{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
      '.rep-letters span{min-width:34px;text-align:center;border:1.5px solid #E6E0CE;border-radius:10px;padding:4px 8px;font-size:16px;font-weight:700;color:#0E3B2E;background:#FFFDF6}',
      '.rep-foot{margin-top:18px;padding-top:10px;border-top:1px dashed #D9D2BE;font-size:11px;color:#7B8B83;line-height:1.8}',
      '.rep-actions{display:flex;gap:10px;margin:14px 0 0;flex-wrap:wrap}',
      '.rep-actions button{flex:1 1 150px;border:0;border-radius:16px;padding:14px;font:inherit;font-weight:700;font-size:14px;cursor:pointer;background:linear-gradient(160deg,#E9C877,#C79E4E);color:#0E3B2E}',
      '.rep-actions .rep-ghost{background:rgba(255,255,255,.14);color:#F6F1E4}',
      '@media print{',
      '  @page{size:A4;margin:12mm}',
      '  body{background:#fff !important}',
      '  #topbar,#tabs,#mascot-host,.crumbs,.rep-actions,#toast,body::after,.rep-back{display:none !important}',
      '  .rep{box-shadow:none;border-radius:0;padding:0}',
      '  .screen{padding:0 !important}',
      '  .rep-card{break-inside:avoid}',
      '}'
    ].join('');
    document.head.appendChild(st);
  }

  App.Screens.report = function () {
    reportStyle();
    var d = collect();
    var s = el('section', 'screen rep-screen');

    var back = el('button', 'btn sm ghost rep-back', '↩ رجوع');
    back.type = 'button';
    back.onclick = function () { App.go('#/parents'); };
    s.appendChild(back);

    var rep = el('div', 'rep');

    var head = el('div', 'rep-head');
    var hleft = el('div');
    hleft.appendChild(el('h2', null, 'تقرير تقدّم'));
    hleft.appendChild(el('div', 'rep-brand', 'عالم حمزة — تعلّم والعب'));
    head.appendChild(hleft);
    head.appendChild(el('div', 'rep-star', '⭐'));
    rep.appendChild(head);

    var who = el('div', 'rep-who');
    who.appendChild(el('div', null, 'الطفل: <b>' + d.name + '</b>'));
    who.appendChild(el('div', null, 'المستوى: <b>' + d.level + '</b>'));
    who.appendChild(el('div', null, 'من: <b>' + arDate(d.since) + '</b>'));
    who.appendChild(el('div', null, 'إلى: <b>' + arDate(d.today) + '</b>'));
    rep.appendChild(who);

    var cards = el('div', 'rep-cards');
    function card(k, v, sub) {
      var c = el('div', 'rep-card');
      c.appendChild(el('div', 'rc-k', k));
      c.appendChild(el('div', 'rc-v', v));
      if (sub) c.appendChild(el('div', 'rc-s', sub));
      cards.appendChild(c);
    }
    card('دروس خلصتها', arNum(d.doneIds.length), 'من ' + arNum(Object.keys(d.totals).reduce(function (a, k) { return a + d.totals[k]; }, 0)) + ' درس في مستوى ' + d.level);
    card('النجوم', arNum(d.stars), 'نجمة من الدروس والألعاب');
    card('الحروف اللي كتبتها', arNum(d.letters.length), 'حرف');
    card('دقة الإجابات', d.tot ? arNum(Math.round((d.ok / d.tot) * 100)) + '٪' : '—', d.tot ? 'من ' + arNum(d.exams) + ' اختبار · ' + arNum(d.ok) + ' صح من ' + arNum(d.tot) : 'لسه مفيش اختبارات');
    card('الألعاب', arNum(d.plays), arNum(d.gameKinds) + ' لعبة مختلفة');
    card('وقت الاستخدام', humanTime(d.seconds), 'على الجهاز ده');
    rep.appendChild(cards);

    /* الحروف */
    var secL = el('div', 'rep-sec');
    secL.appendChild(el('h3', null, 'الحروف اللي اتكتبت (' + arNum(d.letters.length) + ')'));
    if (d.letters.length) {
      var box = el('div', 'rep-letters');
      d.letters.forEach(function (ch) { box.appendChild(el('span', null, ch)); });
      secL.appendChild(box);
    } else {
      secL.appendChild(el('p', 'rep-brand', 'لسه ما اتكتبش حرف. أول حرف بيتسجل من درس الحرف أو لوحة الكتابة.'));
    }
    rep.appendChild(secL);

    /* الدروس بالمواد */
    var secS = el('div', 'rep-sec');
    secS.appendChild(el('h3', null, 'الدروس بالمواد'));
    var tbl = el('table', 'rep-tbl');
    tbl.innerHTML = '<thead><tr><th>المادة</th><th>خلص</th><th>من إجمالي</th></tr></thead>';
    var tb = el('tbody');
    var subjects = Object.keys(d.bySubject).sort();
    if (!subjects.length) {
      tb.innerHTML = '<tr><td colspan="3">لسه ما خلصش دروس.</td></tr>';
    } else {
      subjects.forEach(function (su) {
        var tr = el('tr');
        tr.innerHTML = '<td>' + su + '</td><td class="num">' + arNum(d.bySubject[su]) + '</td><td class="num">' + arNum(d.totals[su] || d.bySubject[su]) + '</td>';
        tb.appendChild(tr);
      });
    }
    tbl.appendChild(tb);
    secS.appendChild(tbl);
    rep.appendChild(secS);

    var foot = el('div', 'rep-foot',
      'الأرقام دي محفوظة على الجهاز ده بس — مفيش حساب ومفيش بيانات بتطلع برّه التطبيق.<br>' +
      'دقة الإجابات محسوبة من نتيجة أول محاولة في كل اختبار درس. ' +
      'اتولّد في ' + arDate(new Date()) + '.');
    rep.appendChild(foot);

    s.appendChild(rep);

    var actions = el('div', 'rep-actions');
    var print = el('button', null, '🖨️ اطبع أو احفظ PDF');
    print.type = 'button';
    print.onclick = function () { try { window.print(); } catch (e) {} };
    var again = el('button', 'rep-ghost', 'رجوع للأهل');
    again.type = 'button';
    again.onclick = function () { App.go('#/parents'); };
    actions.appendChild(print); actions.appendChild(again);
    s.appendChild(actions);

    return s;
  };

  /* مدخل من لوحة الأبوين */
  var origParents = App.Screens.parents;
  if (origParents) {
    App.Screens.parents = function () {
      var s = origParents.apply(App.Screens, arguments);
      try {
        var b = el('button', 'btn teal wide', '📄 تقرير تقدّم الطفل (PDF)');
        b.type = 'button';
        b.style.marginTop = '12px';
        b.onclick = function () { App.go('#/report'); };
        s.appendChild(b);
      } catch (e) {}
      return s;
    };
  }
})();
