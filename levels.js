/* عالم حمزة — مستوى مستقل لكل مادة (عربي / إنجليزي / قرآن).
   بيتخزن في بروفايل الطفل (state.levels) وبيتحفظ معاه.
   لو الطفل لسه ما ظبطش حاجة، كل مادة بتمشي على مستواه الحالي — يعني السلوك القديم زي ما هو. */
(function () {
  if (!window.App || !App.Screens) return;
  var el = App.el;

  var GROUPS = [
    { id: 'ar', name: 'عربي', emoji: '🔤' },
    { id: 'en', name: 'إنجليزي', emoji: '🔠' },
    { id: 'quran', name: 'قرآن', emoji: '📖' }
  ];

  function state() {
    var st = App.state;
    st.levels = st.levels || {};
    var base = st.curLevel || 'pre';
    GROUPS.forEach(function (g) { if (!st.levels[g.id]) st.levels[g.id] = base; });
    return st.levels;
  }

  function levelsCard() {
    var L = state();
    var card = el('div', 'list-card');
    var head = el('div', 'row');
    head.appendChild(el('div', 'r-emoji', '🎚️'));
    var hm = el('div', 'r-main');
    hm.appendChild(el('div', 'r-title', 'مستوى كل مادة'));
    hm.appendChild(el('div', 'r-sub', 'كل مادة بمستواها — الطفل ممكن يكون KG1 في عربي وتمهيدي في إنجليزي.'));
    head.appendChild(hm);
    card.appendChild(head);

    GROUPS.forEach(function (g) {
      var row = el('div', 'row');
      row.appendChild(el('div', 'r-emoji', g.emoji));
      var m = el('div', 'r-main');
      m.appendChild(el('div', 'r-title', g.name));
      var pills = el('div', 'pill-row');
      var ALL = (typeof CURRICULUM !== 'undefined') ? CURRICULUM : (window.CURRICULUM || []);
      ALL.forEach(function (lv) {
        var b = el('button', 'pill' + (L[g.id] === lv.id ? ' on' : ''), lv.short || lv.name);
        b.type = 'button';
        b.setAttribute('aria-pressed', L[g.id] === lv.id ? 'true' : 'false');
        b.onclick = function () {
          L[g.id] = lv.id;
          App.save();
          Array.prototype.forEach.call(pills.children, function (c) { c.classList.remove('on'); });
          b.classList.add('on');
          try { if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap(); } catch (e) {}
          if (App.toast) App.toast(g.name + ': ' + (lv.short || lv.name));
        };
        pills.appendChild(b);
      });
      m.appendChild(pills);
      row.appendChild(m);
      card.appendChild(row);
    });
    return card;
  }

  var orig = App.Screens.parents;
  if (orig) {
    App.Screens.parents = function () {
      var s = orig.apply(App.Screens, arguments);
      try { s.appendChild(levelsCard()); } catch (e) {}
      return s;
    };
  }

  window.SubjectLevelsUI = { card: levelsCard, groups: GROUPS };
})();
