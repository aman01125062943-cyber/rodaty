/* عالم حمزة — لوحة الترتيب اللي الطفل يشوفها: بالنجوم والدروس، بلطف.
   التلاتة الأوائل بأرقام، والباقي «معانا في الرحلة» من غير رقم، وكل واحد بيشوف إيه اللي يطلّعه فوق.
   الأهل بيختاروا مين يظهر على اللوحة من شاشة الأطفال. */
(function () {
  if (!window.App || !App.Screens) return;
  var el = App.el, ar = App.arNum;

  function rows() {
    var list = (App.fullProfiles ? App.fullProfiles() : App.profiles()) || [];
    var out = list.slice();          /* كل الأطفال المسجلين — الترتيب بتاع التطبيق */
    out.sort(function (a, b) {
      var sa = a.stars || 0, sb = b.stars || 0;
      if (sb !== sa) return sb - sa;
      return lessonsDone(b) - lessonsDone(a);
    });
    return out;
  }
  function lessonsDone(p) {
    var n = 0, L = (p && p.learned) || {};
    Object.keys(L).forEach(function (k) { if (k.indexOf('dars_') === 0) n++; });
    return n;
  }

  /* التنظيف: قيمة المفتاح اللي اتشال متبقاش مخزّنة لحد */
  try {
    if (!localStorage.getItem('rodaty_board_toggle_removed')) {
      if (App.clearBoardFlags) App.clearBoardFlags();
      localStorage.setItem('rodaty_board_toggle_removed', '1');
    }
  } catch (e) {}

  /* صورة الطفل: كرتونته لو دي شخصيته على الجهاز ده، وإلا الأفاتار العادي */
  function avatarHTML(p, cls) {
    var kid = null;
    try { kid = (window.KidProfile && KidProfile.get()) ? KidProfile.get() : null; } catch (e) {}
    var curId = (App.currentProfileId ? App.currentProfileId() : null);
    if (kid && kid.who === 'custom' && kid.img && p && p.id === curId) {
      return '<img class="' + cls + '-img" src="' + kid.img + '" alt="" style="width:52px;height:52px;border-radius:50%;object-fit:cover;border:3px solid #FFD34E;display:inline-block;vertical-align:middle">';
    }
    return '<span class="' + cls + '">' + ((p && p.avatar) || '🙂') + '</span>';
  }
  function nameOf(p) {
    var kid = null;
    try { kid = (window.KidProfile && KidProfile.get()) ? KidProfile.get() : null; } catch (e) {}
    var curId = (App.currentProfileId ? App.currentProfileId() : null);
    if (kid && kid.name && p && p.id === curId) return kid.name;
    return (p && p.name) || 'بَطَل';
  }

  App.Screens.board = function () {
    var s = el('section', 'screen board');
    var list = rows();
    s.appendChild(el('h1', 'page-title', '🏅 لوحة الشطار'));
    s.appendChild(el('p', 'sub', 'كل واحد بيكسب نجومه — واللي ورا بيشوف إيه اللي يطلّعه فوق.'));

    if (list.length < 1) {
      s.appendChild(el('p', 'sub', 'لسه مفيش أطفال على اللوحة. الأهل بيضيفوهم من شاشة الأطفال.'));
      var b = el('button', 'btn teal wide', 'رجوع');
      b.type = 'button'; b.onclick = function () { App.go('#/home'); };
      s.appendChild(b);
      return s;
    }

    var top = list.slice(0, 3);
    var rest = list.slice(3);
    var podium = el('div', 'board-podium');
    var medals = ['🥇', '🥈', '🥉'];
    top.forEach(function (p, i) {
      var card = el('div', 'bp-card ' + (p.color || 'coral') + (i === 0 ? ' first' : ''));
      card.innerHTML =
        '<span class="bp-medal">' + medals[i] + '</span>' +
        avatarHTML(p, 'bp-av') +
        '<span class="bp-name">' + nameOf(p) + '</span>' +
        '<span class="bp-nums">⭐ ' + ar(p.stars || 0) + ' نجمة · ' + ar(lessonsDone(p)) + ' درس</span>';
      podium.appendChild(card);
    });
    s.appendChild(podium);

    if (rest.length) {
      s.appendChild(el('h2', 'section-title', '🌟 معانا في الرحلة'));
      var wrap = el('div', 'board-rest');
      rest.forEach(function (p) {
        var r = el('div', 'br-row');
        r.innerHTML = avatarHTML(p, 'br-av') +
          '<span class="br-name">' + nameOf(p) + '</span>' +
          '<span class="br-nums">⭐ ' + ar(p.stars || 0) + ' نجمة · ' + ar(lessonsDone(p)) + ' درس</span>';
        wrap.appendChild(r);
      });
      s.appendChild(wrap);
    }

    /* إيه اللي يطلّعك فوق — لكل واحد مش في المركز الأول */
    var me = null;
    var curId = (App.currentProfileId ? App.currentProfileId() : null);
    for (var i = 0; i < list.length; i++) if (list[i].id === curId) me = list[i];
    if (me && list.length > 1) {
      var idx = list.indexOf(me);
      var box = el('div', 'board-tip');
      if (idx === 0) {
        box.innerHTML = '<b>أنت الأول يا ' + (me.name || '') + '! 🎉</b><span>خلّيها كده — كل درس جديد بيزوّد نجمة.</span>';
      } else {
        var above = list[idx - 1];
        var need = Math.max(1, (above.stars || 0) - (me.stars || 0) + 1);
        box.innerHTML = '<b>فاضلك ' + ar(need) + ' نجمة توصل لـ' + (above.name || '') + ' 💪</b>' +
          '<span>كل درس بتخلصه بياخد نجمة، وكل لعبة بتفتح بعد درسها، وبتاخد نجوم على إجاباتك الصح.</span>';
      }
      s.appendChild(box);
    }

    var back = el('button', 'btn ghost wide', 'رجوع');
    back.type = 'button'; back.onclick = function () { App.go('#/home'); };
    s.appendChild(back);
    return s;
  };
})();
