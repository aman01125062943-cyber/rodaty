/* عالم حمزة — محرك ألعاب الحروف
   المرحلة ١: كارت بداية، فقاعة صوت + إعادة سماع، ملعب أهداف متحركة (بالونات بتتمايل عمودي حوالين موضعها)،
   شريط تقدم بنقط + صندوق كنز، عدّاد نجوم، كارت نهاية.
   النوع الأول: «اسمع والمس الهدف» — الطفل يسمع المقطع ويدوس على البالونة اللي شايلاه.
   الصوت كله من ملفات Voice المسجّلة. مفيش TTS. */
(function () {
  var el = function (tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };

  function arNum(n) { return (window.App && App.arNum) ? App.arNum(n) : String(n); }

  /* حروف KG1 اللي عندها كلمة — المقطع = الحرف + فتحة */
  function lettersWithWords() {
    var out = [];
    try {
      (window.AR_LESSONS_KG1 || []).forEach(function (L) {
        var w = L && L.game && L.game.build && L.game.build.word;
        if (!w || !L.letter) return;

        out.push({
          id: L.id,
          ch: L.letter,
          seg: L.letter + '\u064E',                 /* فتحة */
          name: String(L.title || '').replace(/^حرف\s*/, ''),
          word: w,
          emoji: (L.game.build && L.game.build.emoji) || L.emoji || '📖',
          clip: (L.game.find && L.game.find.say_key) || ('letter-' + ((window.Voice && Voice.KEY && Voice.KEY[L.letter]) || '')),
          wordClip: (L.game.build && L.game.build.word_key) || null
        });
      });
    } catch (e) {}
    return out;
  }

  /* key ممكن يكون نص أو قايمة مرتّبة: المسجّل القديم الأول، وبعده المولّد */
  function playClip(key) {
    if (!key) return false;
    var keys = Object.prototype.toString.call(key) === '[object Array]' ? key : [key];
    if (window.Voice && Voice.playFirst) { try { Voice.playFirst(keys); return true; } catch (e) { return false; } }
    if (window.Voice && Voice.play) { try { Voice.play(keys[0]); return true; } catch (e) { return false; } }
    return false;
  }

  function shuffle(a) {
    var r = a.slice();
    for (var i = r.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = r[i]; r[i] = r[j]; r[j] = t;
    }
    return r;
  }

  /* ---------------- النوع ١: اسمع + المس هدف متحرك ---------------- */
  function listenTarget(host, onDone) {
    var all = lettersWithWords();
    if (!all.length) { host.innerHTML = ''; host.appendChild(el('p', 'sub', 'مفيش حروف محمّلة.')); return; }

    var LG = window.__lessonGame || {};
    var startId = (LG.data && LG.data.start) || null;
    var ROUNDS = 5;

    /* لو جاي من درس، حرفه يبقى أول سؤال */
    var order = all.slice();
    if (startId) {
      var si = -1;
      for (var i = 0; i < order.length; i++) if (order[i].id === startId) si = i;
      if (si > 0) { var first = order.splice(si, 1)[0]; order.unshift(first); }
    } else {
      order = shuffle(order);
    }
    var rounds = order.slice(0, Math.min(ROUNDS, order.length));

    var st = { i: 0, ok: 0, locked: false, raf: 0 };

    /* ---------- الهيكل ---------- */
    host.innerHTML = '';
    var wrap = el('div', 'eng');
    wrap.style.cssText = 'position:relative;display:flex;flex-direction:column;gap:10px;padding:6px 8px 10px;max-width:620px;margin:0 auto;width:100%';

    /* شريط التقدم + النجوم */
    var bar = el('div', 'eng-bar');
    bar.style.cssText = 'display:flex;align-items:center;gap:10px;justify-content:space-between;direction:rtl';
    var dots = el('div', 'eng-dots');
    dots.style.cssText = 'display:flex;align-items:center;gap:6px;flex:1';
    var stars = el('div', 'eng-stars');
    stars.style.cssText = 'display:flex;align-items:center;gap:4px;font-size:19px;font-weight:900;color:#7A5A1E;background:#FFF3DC;border:2px solid #E9D3AE;border-radius:14px;padding:3px 10px;direction:rtl';
    bar.appendChild(dots);
    bar.appendChild(stars);
    wrap.appendChild(bar);

    /* الفقاعة: صوت + مقطع + تلميح لفظي */
    var bubble = el('div', 'eng-bubble');
    bubble.style.cssText = 'background:#FFFDF8;border:3px solid #E9D3AE;border-radius:22px;padding:10px 14px;box-shadow:0 6px 16px rgba(0,0,0,.08);display:flex;align-items:center;gap:12px;direction:rtl';
    var playBtn = el('button', 'eng-play', '🔊');
    playBtn.type = 'button';
    playBtn.setAttribute('aria-label', 'اسمع تاني');
    playBtn.style.cssText = 'width:64px;height:64px;min-width:64px;border-radius:50%;border:4px solid #E8C66A;background:#FFD34E;font-size:28px;line-height:1;box-shadow:0 4px 0 #D9A81F;cursor:pointer';
    var bubTxt = el('div', 'eng-bub-txt');
    bubTxt.style.cssText = 'display:flex;flex-direction:column;gap:2px;flex:1';
    var segTxt = el('div', 'eng-seg', '');
    segTxt.style.cssText = 'font-size:40px;font-weight:900;line-height:1.25;color:#3E3226';
    var hintTxt = el('div', 'eng-hint', '');
    hintTxt.style.cssText = 'font-size:15px;color:#8A7358';
    bubTxt.appendChild(segTxt);
    bubTxt.appendChild(hintTxt);
    bubble.appendChild(playBtn);
    bubble.appendChild(bubTxt);
    wrap.appendChild(bubble);

    /* الملعب */
    var field = el('div', 'eng-field');
    field.style.cssText = 'position:relative;height:330px;border-radius:24px;background:linear-gradient(180deg,#EAF6FF 0%,#F4FBF3 60%,#FFF8E8 100%);border:3px solid #E4EFE0;overflow:hidden;touch-action:manipulation';
    wrap.appendChild(field);
    host.appendChild(wrap);

    var balloons = [];

    function stopLoop() { if (st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; } }

    function drawBar() {
      dots.innerHTML = '';
      for (var i = 0; i < rounds.length; i++) {
        var d = el('i', 'eng-dot');
        var done = i < st.ok;
        d.style.cssText = 'width:16px;height:16px;border-radius:50%;display:inline-block;border:3px solid ' + (done ? '#8FCFA6' : '#E2D6C2') + ';background:' + (done ? '#8FCFA6' : '#FFFDF8');
        if (i === st.ok) { d.style.boxShadow = '0 0 0 4px rgba(255,211,78,.45)'; }
        dots.appendChild(d);
      }
      var chest = el('span', 'eng-chest', '🧰');
      chest.style.cssText = 'font-size:22px;line-height:1;' + (st.ok >= rounds.length ? '' : 'opacity:.55');
      dots.appendChild(chest);
      stars.innerHTML = '⭐ ' + arNum(st.ok);
    }

    /* بالونة: شكل بسيط + المقطع جواها + خيط. بتتمايل عمودي حوالين موضعها. */
    function makeBalloon(item, xPct, yPct, phase, hueIdx) {
      var b = el('button', 'eng-balloon');
      b.type = 'button';
      b.setAttribute('aria-label', 'بالونة ' + item.seg);
      b.style.cssText = 'position:absolute;left:' + xPct + '%;top:' + yPct + '%;width:96px;height:112px;min-width:96px;border:none;background:transparent;padding:0;cursor:pointer;transform:translate(-50%,-50%);will-change:transform';
      var body = el('div', 'eng-balloon-body');
      var hue = (typeof hueIdx === 'number') ? (hueIdx % 5) : (item.ch.charCodeAt(0) % 5);
      /* مفيش أحمر في الألوان المحايدة: الأحمر بيظهر بس لما الطفل يغلط */
      var cols = [['#8ED3F5', '#3C9BD0'], ['#FFD873', '#E0A81E'], ['#A8E0A0', '#4FA85A'], ['#C9B6F0', '#7C5CD6'], ['#B9C4F0', '#5B6FD6']][hue];
      body.style.cssText = 'width:96px;height:96px;border-radius:50% 50% 46% 46%;background:radial-gradient(circle at 32% 28%, rgba(255,255,255,.75), ' + cols[0] + ' 45%, ' + cols[1] + ' 100%);border:3px solid rgba(0,0,0,.06);box-shadow:inset -6px -8px 14px rgba(0,0,0,.08), 0 8px 16px rgba(0,0,0,.10);display:flex;align-items:center;justify-content:center;font-size:34px;font-weight:900;color:#3E3226;font-family:inherit;direction:rtl';
      body.textContent = item.seg;
      var knot = el('div', 'eng-knot');
      knot.style.cssText = 'width:0;height:0;margin:0 auto;border-left:7px solid transparent;border-right:7px solid transparent;border-top:10px solid ' + cols[1];
      var str = el('div', 'eng-string');
      str.style.cssText = 'width:2px;height:22px;margin:0 auto;background:#B9A98E;border-radius:2px';
      b.appendChild(body); b.appendChild(knot); b.appendChild(str);
      b._body = body;
      b._item = item;
      b._baseY = yPct;
      b._amp = 9 + Math.random() * 7;      /* تمایل عمودي: ٩–١٦ بكسل حوالين الموضع */
      b._w = 0.9 + Math.random() * 0.5;    /* سرعة التمايل */
      b._phase = phase;
      return b;
    }

    /* ترتيب الأولوية: كليب الحرف المسجّل القديم، وبعده الطبقة المولّدة (بنت/ولد) */
    function clipCandidates(t) {
      var who = 'boy';
      try { if (window.PlayerVoice && PlayerVoice.girl && PlayerVoice.girl()) who = 'girl'; } catch (e) {}
      var out = [];
      var other = who === 'girl' ? 'boy' : 'girl';
      if (t.id) {
        var m = String(t.id).match(/^(kg1-ar-let-\d+)$/);
        if (m) {
          var n = String(t.id).replace('kg1-ar-let-', '');
          /* الطبقة المولّدة بصوت الطفل المختار الأول (المسجّل القديم بصوت واحد بس)، وبعده المسجّل */
          out.push('say-let-' + n + '-' + who);
          if (t.clip) out.push(t.clip);
          out.push('say-let-' + n + '-' + other);
        }
      }
      if (!out.length && t.clip) out.push(t.clip);
      return out;
    }

    function buildRound() {
      stopLoop();
      st.locked = false;
      st.miss = 0;
      try { if (window.Feedback) Feedback.clear(); } catch (e) {}
      var target = rounds[st.i];
      field.innerHTML = '';
      balloons = [];

      segTxt.textContent = target.seg;
      hintTxt.textContent = target.name + ' + فتحة';

      /* مكان ثابت لكل بالونة في الملعب */
      var spots = [
        { x: 26, y: 32 }, { x: 72, y: 30 }, { x: 50, y: 70 }, { x: 20, y: 68 }
      ];
      shuffle(spots);
      var others = shuffle(all.filter(function (x) { return x.ch !== target.ch; })).slice(0, 2);
      var items = shuffle([target].concat(others));

      items.forEach(function (item, k) {
        var spot = spots[k];
        var b = makeBalloon(item, spot.x, spot.y, k * 1.7, k);   /* لون مختلف لكل بالونة في نفس الجولة */
        b.onclick = function () { tap(b, item, target); };
        field.appendChild(b);
        balloons.push(b);
      });

      playClip(clipCandidates(target));

      /* حركة التمايل: y بيتغير، x ثابت */
      var t0 = performance.now();
      function loop(now) {
        var t = (now - t0) / 1000;
        balloons.forEach(function (b) {
          if (!b.isConnected) return;
          var dy = Math.sin(t * b._w + b._phase) * b._amp;
          b.style.transform = 'translate(-50%,-50%) translateY(' + dy.toFixed(2) + 'px)';
        });
        st.raf = requestAnimationFrame(loop);
      }
      st.raf = requestAnimationFrame(loop);
    }

    function tap(b, item, target) {
      if (st.locked) return;
      if (item.ch === target.ch) {
        st.locked = true;
        stopLoop();
        b._body.style.transition = 'transform .28s ease-out, opacity .28s';
        b._body.style.transform = 'scale(1.35)';
        b._body.style.opacity = '0';
        if (window.Sound && Sound.sfx && Sound.sfx.good) Sound.sfx.good();
        if (window.confetti) { try { confetti(8); } catch (e) {} }
        st.ok++;
        st.i++;
        drawBar();
        setTimeout(function () {
          if (st.i >= rounds.length) return finish();
          buildRound();
        }, 620);
      } else {
        /* مفيش «غلط»: تلميح أول، تلميح أوضح، وبعدها نعرض الإجابة الصح ونعدّي */
        st.miss = (st.miss || 0) + 1;
        var rightB = null;
        balloons.forEach(function (x) { if (x._item && x._item.ch === target.ch) rightB = x; });
        b._body.style.borderColor = 'rgba(0,0,0,.10)';
        b._body.style.filter = 'grayscale(.35)';
        setTimeout(function () {
          b._body.style.borderColor = 'rgba(0,0,0,.06)';
          b._body.style.filter = '';
        }, 700);
        if (st.miss === 1) {
          if (window.Sound && Sound.sfx && Sound.sfx.softWrong) Sound.sfx.softWrong();
          hintTxt.textContent = 'قربت… بص هنا';
          try { if (window.Feedback) Feedback.glow(rightB, 1); } catch (e) {}
        } else if (st.miss === 2) {
          if (window.Sound && Sound.sfx && Sound.sfx.softWrong) Sound.sfx.softWrong();
          hintTxt.textContent = 'بص هنا… ' + target.name;
          try { if (window.Feedback) Feedback.glow(rightB, 2); } catch (e) {}
          try { if (window.Speak) Speak.arabic('جرّب ' + target.name); } catch (e) {}
        } else {
          hintTxt.textContent = 'دي الإجابة الصح';
          try { if (window.Feedback) Feedback.glow(rightB, 3); } catch (e) {}
          if (window.Sound && Sound.sfx && Sound.sfx.correct) Sound.sfx.correct();
          setTimeout(function () { if (rightB && rightB.isConnected) tap(rightB, rightB._item, target); }, 1600);
        }
      }
    }

    /* ---------- كارت البداية ---------- */
    function startCard() {
      var card = el('div', 'eng-card');
      card.style.cssText = 'position:absolute;inset:0;background:rgba(255,253,248,.97);border-radius:22px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:20px;text-align:center;z-index:5';
      card.appendChild(el('div', null, '🎈')).style.fontSize = '54px';
      var h = el('h2', null, 'اسمع والمس البالونة');
      h.style.cssText = 'font-size:24px;font-weight:900;color:#3E3226;margin:0';
      card.appendChild(h);
      card.appendChild(el('p', 'sub', 'هسمعك مقطع، دوس على البالونة اللي شايلاه')).style.cssText = 'font-size:16px;color:#8A7358;margin:0;max-width:320px';
      var go = el('button', 'btn teal', 'هيا نلعب!');
      go.type = 'button';
      go.style.cssText = 'min-height:56px;padding:12px 28px;font-size:21px;font-weight:900;border-radius:18px;border:none;background:#12A08A;color:#fff;box-shadow:0 5px 0 #0B7565;cursor:pointer';
      go.onclick = function () { if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap(); card.remove(); buildRound(); };
      card.appendChild(go);
      wrap.style.position = 'relative';
      wrap.appendChild(card);
    }

    /* ---------- كارت النهاية ---------- */
    function finish() {
      stopLoop();
      drawBar();
      var card = el('div', 'eng-card');
      card.style.cssText = 'position:absolute;inset:0;background:rgba(255,253,248,.97);border-radius:22px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:20px;text-align:center;z-index:6';
      card.appendChild(el('div', null, st.ok >= 4 ? '🏆' : '🌱')).style.fontSize = '56px';
      var h = el('h2', null, st.ok >= 4 ? 'شاطر! خلصت اللعبة' : 'محاولة حلوة!');
      h.style.cssText = 'font-size:24px;font-weight:900;color:#3E3226;margin:0';
      card.appendChild(h);
      card.appendChild(el('p', 'sub', 'جبت ' + arNum(st.ok) + ' من ' + arNum(rounds.length) + ' صح')).style.cssText = 'font-size:17px;color:#8A7358;margin:0';
      var row = el('div');
      row.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;justify-content:center';
      var again = el('button', 'btn', 'العب تاني');
      again.type = 'button';
      again.style.cssText = 'min-height:52px;padding:10px 22px;font-size:19px;font-weight:900;border-radius:16px;border:3px solid #E9D3AE;background:#FFFDF8;cursor:pointer';
      again.onclick = function () { card.remove(); st.i = 0; st.ok = 0; drawBar(); buildRound(); };
      var ok = el('button', 'btn teal', 'تمام');
      ok.type = 'button';
      ok.style.cssText = 'min-height:52px;padding:10px 22px;font-size:19px;font-weight:900;border-radius:16px;border:none;background:#12A08A;color:#fff;box-shadow:0 5px 0 #0B7565;cursor:pointer';
      ok.onclick = function () { if (onDone) onDone('back'); };
      row.appendChild(again); row.appendChild(ok);
      card.appendChild(row);
      wrap.appendChild(card);
      playClip('g-tamam') || playClip('g-bravo');
    }

    playBtn.onclick = function () {
      if (window.Sound && Sound.sfx && Sound.sfx.tap) Sound.sfx.tap();
      playClip(rounds[st.i] ? rounds[st.i].clip : null);
    };

    drawBar();
    startCard();

    /* تنضيف لو الطفل خرج من الشاشة */
    var obs = new MutationObserver(function () {
      if (!document.body.contains(wrap)) { stopLoop(); obs.disconnect(); }
    });
    try { obs.observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  }


  /* ---------------- النوع ٢: اسمع + المس الصورة ---------------- */
  function imgFor(item) {
    /* صور الدروس محفوظة كلها في assets/img/kg1/ بنفس معرّف الدرس */
    return 'assets/img/kg1/' + item.id + '.webp';
  }
  /* دروس لسه من غير صورة — بنستثنيها من جولة الصور لحد ما صورتها تتحط */
  var NO_IMG = { 'kg1-ar-let-21': 1 };
  function listenPicture(host, onDone) {
    var all = lettersWithWords().filter(function (x) { return x.id && !NO_IMG[x.id] && (!window.IMG_IDS || IMG_IDS[x.id]); });
    if (!all.length) { host.innerHTML = ''; host.appendChild(el('p', 'sub', 'مفيش صور محمّلة.')); return; }
    var LG = window.__lessonGame || {};
    var startId = (LG.data && LG.data.start) || null;
    var ROUNDS = 5;
    var order = all.slice();
    if (startId) {
      var si = -1;
      for (var i = 0; i < order.length; i++) if (order[i].id === startId) si = i;
      if (si > 0) { var f = order.splice(si, 1)[0]; order.unshift(f); }
    } else { order = shuffle(order); }
    var rounds = order.slice(0, Math.min(ROUNDS, order.length));
    var st = { i: 0, ok: 0 };

    host.innerHTML = '';
    var wrap = el('div', 'ge-wrap');
    wrap.style.cssText = 'position:relative;background:#FFFDF8;border-radius:22px;padding:14px;box-shadow:0 6px 18px rgba(120,90,40,.10);display:flex;flex-direction:column;justify-content:center;min-height:300px';
    host.appendChild(wrap);
    var top = el('div');
    top.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px';
    var bar = el('div');
    bar.style.cssText = 'font-size:15px;font-weight:900;color:#8A7358';
    top.appendChild(bar);
    wrap.appendChild(top);
    var ask = el('div');
    ask.style.cssText = 'display:flex;align-items:center;gap:10px;justify-content:center;margin-bottom:12px';
    wrap.appendChild(ask);
    var grid = el('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:10px';
    wrap.appendChild(grid);

    function drawBar() { bar.textContent = '🖼️ اسمع والمس الصورة · ' + arNum(Math.min(st.i + 1, rounds.length)) + '/' + arNum(rounds.length); }

    function round() {
      drawBar();
      if (st.i >= rounds.length) return finish();
      var target = rounds[st.i];
      ask.innerHTML = '';
      var t = el('div', null, target.word);
      t.style.cssText = 'font-size:26px;font-weight:900;color:#3E3226';
      ask.appendChild(t);
      var sp = el('button', 'btn sun sm', '🔊');
      sp.type = 'button';
      sp.style.cssText = 'min-height:48px;min-width:48px;border-radius:14px;border:none;background:#F2C14E;font-size:20px;cursor:pointer';
      sp.onclick = function () { playClip([target.wordClip, target.clip]); };
      ask.appendChild(sp);
      grid.innerHTML = '';
      var others = shuffle(all.filter(function (x) { return x.ch !== target.ch; })).slice(0, 2);
      shuffle([target].concat(others)).forEach(function (item) {
        var b = el('button', 'ge-pic');
        b.type = 'button';
        b.style.cssText = 'padding:0;border:3px solid #E9D3AE;border-radius:18px;background:#fff;overflow:hidden;cursor:pointer;aspect-ratio:1/1;min-height:96px';
        var im = document.createElement('img');
        im.src = imgFor(item);
        im.alt = '';
        im.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block';
        b.appendChild(im);
        b.onclick = function () {
          if (st.i >= rounds.length) return;
          var good = item.ch === target.ch;
          b.style.borderColor = good ? '#12A08A' : '#E2694A';
          if (good) { st.ok++; playClip(['g-tamam']); }
          Array.prototype.forEach.call(grid.children, function (c) { c.disabled = true; });
          st.i++;
          setTimeout(round, good ? 800 : 1200);
        };
        grid.appendChild(b);
      });
      playClip([target.wordClip, target.clip]);
    }

    function finish() {
      var card = el('div');
      card.style.cssText = 'text-align:center;padding:18px 6px';
      card.appendChild(el('div', null, st.ok >= 4 ? '🏆' : '🌱')).style.fontSize = '52px';
      card.appendChild(el('h3', null, 'خلصت الصور')).style.cssText = 'font-size:22px;font-weight:900;color:#3E3226;margin:6px 0';
      card.appendChild(el('p', 'sub', 'جبت ' + arNum(st.ok) + ' من ' + arNum(rounds.length) + ' صح')).style.cssText = 'font-size:16px;color:#8A7358;margin:0 0 12px';
      var b = el('button', 'btn teal', 'تمام');
      b.type = 'button';
      b.style.cssText = 'min-height:52px;padding:10px 24px;font-size:19px;font-weight:900;border-radius:16px;border:none;background:#12A08A;color:#fff;box-shadow:0 5px 0 #0B7565;cursor:pointer';
      b.onclick = function () { if (onDone) onDone('back'); };
      card.appendChild(b);
      wrap.innerHTML = '';
      wrap.appendChild(card);
      playClip('g-bravo');
    }

    round();
  }


  /* ---------------- النوع ٣: عُدّ + المس الرقم (دروس الأرقام) ---------------- */
  function numbersWithItems() {
    var out = [];
    try {
      CURRICULUM.forEach(function (lv) { (lv.subjects || []).forEach(function (su) { (su.books || []).forEach(function (bk) {
        if (bk.id !== 'kg1-ar-numbers') return;
        (bk.lessons || []).forEach(function (ls) {
          if (!ls || !ls.num) return;
          out.push({ id: ls.id, n: ls.num, digit: ls.digit, emoji: ls.emoji || '⭐', name: (ls.title || '').split('·')[1] || '' });
        });
      }); }); });
    } catch (e) {}
    return out;
  }
  function countTap(host, onDone) {
    var all = numbersWithItems();
    if (!all.length) { host.innerHTML = ''; host.appendChild(el('p', 'sub', 'مفيش أرقام محمّلة.')); return; }
    var LG = window.__lessonGame || {};
    var startId = (LG.data && LG.data.start) || null;
    var ROUNDS = 5;
    var order = all.slice();
    if (startId) {
      var si = -1; for (var i = 0; i < order.length; i++) if (order[i].id === startId) si = i;
      if (si > 0) { var f = order.splice(si, 1)[0]; order.unshift(f); }
    } else order = shuffle(order);
    var rounds = order.slice(0, Math.min(ROUNDS, order.length));
    var st = { i: 0, ok: 0 };

    host.innerHTML = '';
    var wrap = el('div', 'ge-wrap');
    wrap.style.cssText = 'position:relative;background:#FFFDF8;border-radius:22px;padding:14px;box-shadow:0 6px 18px rgba(120,90,40,.10);display:flex;flex-direction:column;justify-content:center;min-height:300px';
    host.appendChild(wrap);
    var bar = el('div');
    bar.style.cssText = 'font-size:15px;font-weight:900;color:#8A7358;text-align:center;margin-bottom:8px';
    wrap.appendChild(bar);
    var box = el('div');
    box.style.cssText = 'font-size:30px;line-height:1.6;text-align:center;letter-spacing:6px;direction:rtl;margin-bottom:14px';
    wrap.appendChild(box);
    var grid = el('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:10px';
    wrap.appendChild(grid);

    function round() {
      bar.textContent = '🧮 عُدّ واضغط الرقم · ' + arNum(Math.min(st.i + 1, rounds.length)) + '/' + arNum(rounds.length);
      if (st.i >= rounds.length) return finish();
      var target = rounds[st.i];
      box.textContent = new Array(target.n + 1).join(target.emoji + ' ');
      grid.innerHTML = '';
      var cands = [target.n];
      while (cands.length < 3) { var v = 1 + Math.floor(Math.random() * 10); if (cands.indexOf(v) < 0) cands.push(v); }
      shuffle(cands).forEach(function (v) {
        var b = el('button', 'ge-num', arNum(v));
        b.type = 'button';
        b.style.cssText = 'min-height:76px;font-size:34px;font-weight:900;border:3px solid #E9D3AE;border-radius:18px;background:#fff;color:#3E3226;cursor:pointer';
        b.onclick = function () {
          if (st.i >= rounds.length) return;
          var good = v === target.n;
          b.style.borderColor = good ? '#12A08A' : '#E2694A';
          if (good) { st.ok++; playClip(['g-tamam']); } else { playClip(['g-aldad']); }
          Array.prototype.forEach.call(grid.children, function (c) { c.disabled = true; });
          st.i++;
          setTimeout(round, good ? 800 : 1200);
        };
        grid.appendChild(b);
      });
    }
    function finish() {
      var card = el('div');
      card.style.cssText = 'text-align:center;padding:14px 6px';
      card.appendChild(el('div', null, st.ok >= 4 ? '🏆' : '🌱')).style.fontSize = '52px';
      card.appendChild(el('h3', null, 'خلصت الأرقام')).style.cssText = 'font-size:22px;font-weight:900;color:#3E3226;margin:6px 0';
      card.appendChild(el('p', 'sub', 'جبت ' + arNum(st.ok) + ' من ' + arNum(rounds.length) + ' صح')).style.cssText = 'font-size:16px;color:#8A7358;margin:0 0 12px';
      var b = el('button', 'btn teal', 'تمام');
      b.type = 'button';
      b.style.cssText = 'min-height:52px;padding:10px 24px;font-size:19px;font-weight:900;border-radius:16px;border:none;background:#12A08A;color:#fff;box-shadow:0 5px 0 #0B7565;cursor:pointer';
      b.onclick = function () { if (onDone) onDone('back'); };
      card.appendChild(b);
      wrap.innerHTML = ''; wrap.appendChild(card);
      playClip('g-bravo');
    }
    round();
  }

  window.GameEngine = { listenTarget: listenTarget, listenPicture: listenPicture, countTap: countTap, lettersWithWords: lettersWithWords, numbersWithItems: numbersWithItems };
})();
