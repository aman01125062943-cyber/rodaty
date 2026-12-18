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
    /* صورة الطفل المرفوعة: هي شخصيته، وبترجع بصورتها مش بصورة حمزة */
    if (o.who === 'custom' && o.img) {
      return { who: 'custom', charName: String(o.name || 'صورتي'), img: String(o.img), color: '#FFD34E', name: String(o.name || '').trim() };
    }
    var ch = CHARS.filter(function (c) { return c.id === o.who; })[0] || CHARS[0];
    return { who: ch.id, charName: ch.name, img: ch.img, color: ch.color, name: String(o.name || '').trim() };
  }

  function has() { return !!read(); }

  function set(who, name, imgData) {
    var ch = CHARS.filter(function (c) { return c.id === who; })[0] || null;
    var full = String(name || '').replace(/\s+/g, ' ').trim();
    var o = ch ? { who: ch.id, name: full }
               : { who: 'custom', img: String(imgData || ''), name: full };
    try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {}
    if (window.PlayerVoice && PlayerVoice.set) { try { PlayerVoice.set(o.who === 'custom' ? 'hamza' : o.who); } catch (e) {} }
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

    /* رفع صورة → كرتونة، على الجهاز نفسه */
    var upBox = el('div', 'kid-up');
    upBox.style.cssText = 'margin:0 auto 16px;max-width:420px';
    var upBtn = el('button', 'kid-upbtn');
    upBtn.type = 'button';
    upBtn.style.cssText = 'width:100%;min-height:96px;border-radius:20px;border:4px dashed #E9C97A;background:#FFFDF3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;cursor:pointer;padding:10px';
    upBtn.appendChild(el('span', null, '📷')).style.fontSize = '30px';
    var upT = el('span', null, cur.who === 'custom' ? 'غيّر صورتك' : 'ارفع صورتك وتتحول كرتونة');
    upT.style.cssText = 'font-size:16px;font-weight:900;color:#4A3427';
    upBtn.appendChild(upT);
    var upSub = el('span', null, 'الصورة بتفضل على جهازك — مش بتروح لأي مكان');
    upSub.style.cssText = 'font-size:12.5px;color:#8A7358';
    upBtn.appendChild(upSub);
    var file = el('input');
    file.type = 'file'; file.accept = 'image/*';
    file.style.display = 'none';
    upBox.appendChild(upBtn); upBox.appendChild(file);

    var prog = el('div', 'kid-prog');
    prog.style.cssText = 'display:none;margin-top:10px;text-align:center';
    var progT = el('div', null, 'بنجهّز كرتونتك…');
    progT.style.cssText = 'font-size:15px;font-weight:900;color:#4A3427;margin-bottom:8px';
    var barOuter = el('div');
    barOuter.style.cssText = 'height:14px;border-radius:10px;background:#F1E7D4;overflow:hidden';
    var barIn = el('div');
    barIn.style.cssText = 'height:100%;width:12%;background:#FFD34E;transition:width .3s';
    barOuter.appendChild(barIn);
    prog.appendChild(progT); prog.appendChild(barOuter);
    upBox.appendChild(prog);

    var note = el('div', 'kid-note');
    note.style.cssText = 'display:none;margin-top:10px;font-size:14px;font-weight:900;color:#B4593F;text-align:center';
    upBox.appendChild(note);

    var preview = el('div', 'kid-prev');
    preview.style.cssText = 'display:none;margin-top:12px;text-align:center';
    /* مفيش رفع صورة في البروفايل */

    upBtn.onclick = function () { if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap(); file.click(); };

    var customData = (cur.who === 'custom' ? cur.img : '');
    function showPreview(dataURL, metrics, ms) {
      customData = dataURL;
      pick = 'custom';
      preview.style.display = 'block';
      preview.innerHTML = '';
      var im = el('img');
      im.src = dataURL; im.alt = '';
      im.style.cssText = 'width:132px;height:132px;border-radius:50%;object-fit:cover;border:5px solid #FFD34E;box-shadow:0 6px 16px rgba(0,0,0,.12)';
      preview.appendChild(im);
      var ok = el('div', null, 'دي كرتونتك ✨');
      ok.style.cssText = 'font-size:15px;font-weight:900;color:#3E3226;margin-top:8px';
      preview.appendChild(ok);
      var m = el('div', null, 'مقاس ' + metrics.w + '×' + metrics.h + ' · تحويل ' + ms + 'ms');
      m.style.cssText = 'font-size:12px;color:#8A7358;margin-top:2px';
      preview.appendChild(m);
      var again = el('button', null, 'جرّب صورة تانية');
      again.type = 'button';
      again.style.cssText = 'margin-top:8px;min-height:44px;padding:8px 18px;border-radius:14px;border:3px solid #E9D3AE;background:#FFFDF8;font-size:15px;font-weight:900;cursor:pointer';
      again.onclick = function () { file.value = ''; file.click(); };
      preview.appendChild(again);
      wrap.insertBefore(preview, upBox.nextSibling);
      if (typeof rebuildCells === 'function') rebuildCells();
    }
    if (customData) showPreview(customData, { w: 0, h: 0 }, 0);
    /* تحميل الموديل بدري: أول تحويل يبقى جوه السقف الزمني */
    if (window.Cartoon && Cartoon.warm) { try { Cartoon.warm(); } catch (e) {} }

    file.onchange = function () {
      var f = file.files && file.files[0];
      if (!f) return;
      note.style.display = 'none';
      if (!window.Cartoon) { note.textContent = 'الموديل مش محمّل'; note.style.display = 'block'; return; }
      Cartoon.toImage(f).then(function (im) {
        var q = Cartoon.check(im);
        if (!q.ok) {
          note.textContent = q.why === 'small' ? 'الصورة صغيرة خالص — محتاجين صورة أوضح وأكبر'
                                               : 'الصورة مش واضحة — محتاجين صورة أوضح للوش';
          note.style.display = 'block';
          return;
        }
        prog.style.display = 'block';
        barIn.style.width = '35%';
        progT.textContent = 'بنجهّز كرتونتك… (ممكن تاخد ٤ ثواني)';
        Cartoon.convert(im).then(function (r) {
          prog.style.display = 'none';
          showPreview(r.dataURL, q.metrics, r.ms);
          if (r.framed) {
            note.textContent = 'الجهاز كان بطيء، فحطينا صورتك في إطار — جرّب تاني لو تحب';
            note.style.display = 'block';
          }
        });
      });
    };

    /* الرفع هو الأساس: الزرار الأول في الصفحة، وبعده بدائل الشخصيات */
    var rowTitle = el('div', null, 'أو اختار شخصية جاهزة');
    rowTitle.style.cssText = 'font-size:14px;font-weight:900;color:#8A7358;margin:4px 0 8px';
    wrap.appendChild(upBox);
    wrap.appendChild(rowTitle);

    var row = el('div', 'kid-row');
    row.style.cssText = 'display:flex;gap:12px;justify-content:center;align-items:flex-start;flex-wrap:wrap';
    var cells = [];
    function rebuildCells() {
      if (!row) return;   /* لسه اتبنى قبل الصف */
      row.innerHTML = '';
      cells = [];
      CHARS.forEach(function (c) { addCell(c.id, c.name, c.img, c.color); });
      if (customData) addCell('custom', cur.name || 'صورتي', customData, '#FFD34E');
    }
    function addCell(id, label, src, color) {
      var b = el('button', 'kid-cell');
      b.type = 'button';
      b.setAttribute('aria-label', 'اختيار ' + label);
      b.style.cssText = 'width:104px;min-height:132px;border-radius:20px;border:4px solid ' + (id === pick ? color : '#E9D3AE') + ';background:#FFFDF8;padding:10px 6px;display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;box-shadow:0 4px 10px rgba(0,0,0,.07)';
      var im = el('img');
      im.src = /^data:/.test(src) ? src : (src + '?v=' + (window.ASSET_V || '1'));
      im.alt = '';
      im.width = 72; im.height = 72;
      im.style.cssText = 'width:72px;height:72px;border-radius:50%;object-fit:cover;background:#F6F1E7';
      var nm = el('span', null, label);
      nm.style.cssText = 'font-size:16px;font-weight:900;color:#3E3226';
      var tick = el('span', 'kid-tick', id === pick ? '✅' : '');
      tick.style.cssText = 'font-size:16px;line-height:1;height:18px';
      b.appendChild(im); b.appendChild(nm); b.appendChild(tick);
      b.onclick = function () {
        pick = id;
        cells.forEach(function (o) { o.b.style.borderColor = '#E9D3AE'; o.t.textContent = ''; });
        b.style.borderColor = color; tick.textContent = '✅';
        /* «جرّب صورة تانية» مالهاش معنى لو اختار شخصية جاهزة */
        preview.style.display = (id === 'custom' && customData) ? 'block' : 'none';
        if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap();
        /* لمسة واحدة = يبدأ اللعب فورًا، من غير اسم ولا زرار تاني */
        if (!edit) {
          if (id === 'custom' && customData) set('custom', inp.value, customData);
          else set(id, inp.value);
          if (window.App && App.go) App.go('#/home'); else location.hash = '#/home';
        }
      };
      cells.push({ b: b, t: tick });
      row.appendChild(b);
    }
    wrap.appendChild(row);
    rebuildCells();

    /* تسمية اختيارية */
    var nameBox = el('div');
    nameBox.style.cssText = 'margin:16px auto 0;max-width:320px;text-align:right';
    var lbl = el('label', null, 'اسمك إيه؟ (مش لازم)');
    lbl.style.cssText = 'display:block;font-size:15px;font-weight:900;color:#4A3427;margin-bottom:6px';
    var inp = el('input', 'kid-name');
    inp.type = 'text';
    inp.maxLength = 24;
    inp.value = cur.name || '';
    inp.placeholder = 'اكتب اسمك';
    inp.style.cssText = 'width:100%;min-height:52px;border-radius:16px;border:3px solid #E9D3AE;background:#FFFDF8;font-size:19px;font-family:inherit;padding:8px 14px;text-align:right;direction:rtl;color:#3E3226';
    nameBox.appendChild(lbl); nameBox.appendChild(inp);
    if (edit) wrap.appendChild(nameBox);

    var goBtn = el('button', 'btn teal', edit ? 'احفظ' : 'كمّل كضيف');
    goBtn.type = 'button';
    goBtn.style.cssText = 'margin:16px auto 0;width:100%;max-width:420px;min-height:58px;padding:12px 34px;font-size:21px;font-weight:900;border-radius:18px;border:none;background:#12A08A;color:#fff;box-shadow:0 5px 0 #0B7565;cursor:pointer;display:block';
    goBtn.onclick = function () {
      if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap();
      if (pick === 'custom' && customData) set('custom', inp.value, customData);
      else set(pick, inp.value);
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
