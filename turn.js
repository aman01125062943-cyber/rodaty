/* عالم حمزة — تسليم الدور: «خلصت يا محمد، دور يوسف».
   بتشتغل لما يكون فيه أكتر من طفل مسجّل، وبتنطق الاسمين. */
(function () {
  if (!window.App || !App.el) return;

  function arNum(n) { return (window.App && App.arNum) ? App.arNum(n) : String(n); }
  function profiles() { return (App.profiles ? App.profiles() : []); }
  function nextOf(id) {
    var list = profiles();
    if (list.length < 2) return null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[(i + 1) % list.length];
    }
    return list[0];
  }
  function currentName() {
    var id = App.currentProfileId ? App.currentProfileId() : null;
    var list = profiles();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].name || '';
    return (App.state && App.state.name) || '';
  }

  /* كارت تسليم الدور. onGo بتتنادى لو الطفل دوّر بنفسه */
  function show(next, onGo) {
    if (!next) { if (onGo) onGo(); return; }
    var from = currentName();
    var back = document.createElement('div');
    back.className = 'turn-back';
    var card = document.createElement('div');
    card.className = 'turn-card';
    card.appendChild(App.el('div', 'turn-top', 'خلصت يا ' + (from || 'بطل') + ' 🎉'));
    card.appendChild(App.el('div', 'turn-mid', 'دور ' + next.name));
    card.appendChild(App.el('div', 'turn-av', next.avatar || '🙂'));
    var go = App.el('button', 'btn coral wide', 'يلا يا ' + next.name + ' 🎈');
    go.type = 'button';
    go.onclick = function () {
      if (window.Sound && Sound.sfx) Sound.sfx.pop();
      back.remove();
      App.switchProfile(next.id);
      App.render();
      if (onGo) onGo();
    };
    card.appendChild(go);
    var note = App.el('p', 'sub small', 'الجهاز يروح للطفل اللي بعده — كل طفل ونجومه وتقدّمه لوحده.');
    card.appendChild(note);
    back.appendChild(card);
    document.body.appendChild(back);

    var line = 'خلصت يا ' + (from || '') + '، دور ' + next.name;
    if (!(window.Speak && Speak.arabic(line))) {
      /* مفيش صوت عربي على الجهاز: بنقول الاسم مكتوب، ومنشغّلش صوت غلط */
      if (window.Sound && Sound.sfx && Sound.sfx.win) Sound.sfx.win();
    }
    return back;
  }

  window.Turn = { show: show, nextOf: nextOf, currentName: currentName };
})();
