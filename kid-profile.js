/* عالم حمزة — بروفايل الطفل: شخصية واحدة + تسمية اختيارية
   الاختيار محفوظ في localStorage وبيغذّي PlayerVoice (صوت التشجيع ولد/بنت).
   شاشة أول مرة: #/welcome — والتعديل من الخلية الوحيدة في شاشة اللعب: #/welcome/edit */
(function () {
  var K = 'rodaty_kid';
  var CHARS = [
    { id: 'hamza', name: 'حمزة', img: 'img/hamza.png', color: '#FFD34E' },
    { id: 'sagda', name: 'سجدة', img: 'img/sagda.png', color: '#8ED3F5' },
    { id: 'tasneem', name: 'تسنيم', img: 'img/tasneem.png', color: '#C9B6F0' }
  ];

  function read() {
    try {
      var raw = localStorage.getItem(K);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || !o.who) return null;
      return o;
    } catch (e) { return null; }
  }

  function get() {
    var o = read();
    if (!o) return null;
    var ch = CHARS.filter(function (c) { return c.id === o.who; })[0] || CHARS[0];
    return { who: ch.id, charName: ch.name, img: ch.img, color: ch.color, name: String(o.name || '').trim() };
  }

  function has() { return !!read(); }

  function set(who, name) {
    var ch = CHARS.filter(function (c) { return c.id === who; })[0] || CHARS[0];
    var o = { who: ch.id, name: String(name || '').trim().slice(0, 12) };
    try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {}
    if (window.PlayerVoice && PlayerVoice.set) { try { PlayerVoice.set(ch.id); } catch (e) {} }
    document.dispatchEvent(new CustomEvent('kidchange', { detail: o }));
    return get();
  }

  /* ---------------- شاشة الاختيار ---------------- */
  function screen(edit) {
    var el = function (tag, cls, html) {
      var e = document.createElement(tag);
      if (cls) e.className = cls;
      if (html != null) e.innerHTML = html;
      return e;
    };
    var cur = get() || { who: 'hamza', name: '' };
    var pick = cur.who;

    var s = el('section', 'screen');
    var wrap = el('div', 'kid-wrap');
    wrap.style.cssText = 'max-width:560px;margin:0 auto;padding:14px 12px 26px;text-align:center;direction:rtl';

    var h = el('h1', null, edit ? 'تغيّر شخصيتك' : 'مين بيلعب؟');
    h.style.cssText = 'font-size:26px;font-weight:900;color:#3E3226;margin:6px 0 2px';
    wrap.appendChild(h);
    var sub = el('p', 'sub', edit ? 'اختار شخصيتك تاني' : 'اختار شخصيتك — وده اللي هيسمعك صوتك');
    sub.style.cssText = 'font-size:15px;color:#8A7358;margin:0 0 14px';
    wrap.appendChild(sub);

    var row = el('div', 'kid-row');
    row.style.cssText = 'display:flex;gap:12px;justify-content:center;align-items:flex-start;flex-wrap:wrap';
    var cells = [];
    CHARS.forEach(function (c) {
      var b = el('button', 'kid-cell');
      b.type = 'button';
      b.setAttribute('aria-label', 'اختيار ' + c.name);
      b.style.cssText = 'width:104px;min-height:132px;border-radius:20px;border:4px solid ' + (c.id === pick ? c.color : '#E9D3AE') + ';background:#FFFDF8;padding:10px 6px;display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;box-shadow:0 4px 10px rgba(0,0,0,.07)';
      var im = el('img');
      im.src = c.img + '?v=' + (window.ASSET_V || '1');
      im.alt = '';
      im.width = 72; im.height = 72;
      im.style.cssText = 'width:72px;height:72px;border-radius:50%;object-fit:cover;background:#F6F1E7';
      var nm = el('span', null, c.name);
      nm.style.cssText = 'font-size:16px;font-weight:900;color:#3E3226';
      var tick = el('span', 'kid-tick', c.id === pick ? '✅' : '');
      tick.style.cssText = 'font-size:16px;line-height:1;height:18px';
      b.appendChild(im); b.appendChild(nm); b.appendChild(tick);
      b.onclick = function () {
        pick = c.id;
        cells.forEach(function (o) { o.b.style.borderColor = '#E9D3AE'; o.t.textContent = ''; });
        b.style.borderColor = c.color; tick.textContent = '✅';
        if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap();
      };
      cells.push({ b: b, t: tick });
      row.appendChild(b);
    });
    wrap.appendChild(row);

    /* تسمية اختيارية */
    var nameBox = el('div');
    nameBox.style.cssText = 'margin:16px auto 0;max-width:320px;text-align:right';
    var lbl = el('label', null, 'اسمك إيه؟ (مش لازم)');
    lbl.style.cssText = 'display:block;font-size:15px;font-weight:900;color:#4A3427;margin-bottom:6px';
    var inp = el('input', 'kid-name');
    inp.type = 'text';
    inp.maxLength = 12;
    inp.value = cur.name || '';
    inp.placeholder = 'اكتب اسمك';
    inp.style.cssText = 'width:100%;min-height:52px;border-radius:16px;border:3px solid #E9D3AE;background:#FFFDF8;font-size:19px;font-family:inherit;padding:8px 14px;text-align:right;direction:rtl;color:#3E3226';
    nameBox.appendChild(lbl); nameBox.appendChild(inp);
    wrap.appendChild(nameBox);

    var goBtn = el('button', 'btn teal', edit ? 'احفظ' : 'يلا نلعب!');
    goBtn.type = 'button';
    goBtn.style.cssText = 'margin:18px auto 0;min-height:58px;padding:12px 34px;font-size:22px;font-weight:900;border-radius:18px;border:none;background:#12A08A;color:#fff;box-shadow:0 5px 0 #0B7565;cursor:pointer;display:block';
    goBtn.onclick = function () {
      if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap();
      set(pick, inp.value);
      if (window.App && App.go) App.go('#/home'); else location.hash = '#/home';
    };
    wrap.appendChild(goBtn);

    if (edit) {
      var cancel = el('button', 'btn ghost', 'رجوع');
      cancel.type = 'button';
      cancel.style.cssText = 'margin:10px auto 0;min-height:48px;padding:8px 22px;font-size:17px;font-weight:900;border-radius:14px;border:3px solid #E9D3AE;background:#FFFDF8;cursor:pointer;display:block';
      cancel.onclick = function () {
        var back = (window.App && App.state && App.state.lastBook) ? '#/book/' + App.state.lastBook : '#/home';
        if (window.App && App.go) App.go(back); else location.hash = back;
      };
      wrap.appendChild(cancel);
    }

    s.appendChild(wrap);
    return s;
  }

  window.KidProfile = { get: get, has: has, set: set, screen: screen, CHARS: CHARS, KEY: K };
})();
