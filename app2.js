/* عالم حمزة — شاشات إضافية: التتبع، لوحة الأبوين، الشهادة */
(function () {
  var el = App.el;

  /* ---------------- تتبع الحرف ---------------- */
  App.Screens.trace = function (kind, val) {
    var s = el('section', 'screen');
    var glyph = '', label = '', learnKey = '';
    if (kind === 'ar') {
      var L = AR_LETTERS[+val];
      glyph = L ? L.ch : 'ا'; label = L ? 'حَرْف ' + L.name : ''; learnKey = 'ar_' + glyph;
    } else if (kind === 'num') {
      var N = NUMBERS[+val];
      glyph = N ? App.arNum(N.n) : '٠'; label = N ? N.ar : ''; learnKey = 'num_' + glyph;
    } else {
      glyph = val || 'ا'; label = 'حَرْف ' + glyph; learnKey = 'ch_' + glyph;
    }

    s.appendChild(el('h1', 'page-title', '✍️ اكتب ' + (label || glyph)));
    s.appendChild(el('p', 'sub', 'اتبع الشكل الرمادي بإصبعك.'));

    var wrap = el('div', 'trace-wrap');
    var cv = document.createElement('canvas');
    cv.id = 'traceCanvas';
    wrap.appendChild(cv);
    s.appendChild(wrap);
    s.appendChild(el('div', 'trace-hint', 'مش لازم تكون مثالي — جرّب براحتك 😊'));

    var actions = el('div', 'actions');
    var clear = el('button', 'btn ghost', '🧽 امسح');
    clear.type = 'button';
    var done = el('button', 'btn teal', '✅ خلصت');
    done.type = 'button';
    var listen = el('button', 'btn sun', '🔊 اسمع');
    listen.type = 'button';
    if (window.Voice && window.Voice.letterKey && Voice.letterKey(glyph)) { Voice.bind(listen, Voice.letterKey(glyph)); }
    else if (kind === 'num' && window.Voice && Voice.has && typeof N !== 'undefined' && N && N.n) {
      var nk = ['num-' + N.n, 'pre-num-' + N.n].filter(function (x) { return Voice.has(x); })[0];
      if (nk) { Voice.bind(listen, nk); } else { listen.style.display = 'none'; }
    } else { listen.style.display = 'none'; }
    actions.appendChild(clear); actions.appendChild(done); actions.appendChild(listen);
    s.appendChild(actions);

    var strokes = [], activeStroke = null, activePointer = null;
    var submitted = false, dpr = 1, W = 0, H = 0;
    var hint = s.querySelector('.trace-hint');
    hint.setAttribute('role', 'status');

    function setup() {
      if (!cv.isConnected) return;
      var rect = cv.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      dpr = window.devicePixelRatio || 1;
      W = rect.width; H = rect.height;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      drawGuide();
      strokes.forEach(function (stroke) {
        paint(stroke[0], stroke[0]);
        for (var i = 1; i < stroke.length; i++) paint(stroke[i - 1], stroke[i]);
      });
    }

    function drawGuide() {
      var ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      // خطوط مساعدة
      ctx.strokeStyle = '#F3E6D2';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 10]);
      ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
      ctx.setLineDash([]);
      // الحرف
      ctx.fillStyle = '#EADCC6';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      var size = Math.min(W, H) * (kind === 'num' ? 0.72 : 0.78);
      ctx.font = '900 ' + size + 'px "Tajawal","Cairo","Noto Naskh Arabic","Segoe UI",sans-serif';
      ctx.fillText(glyph, W / 2, H / 2 + H * 0.03);
    }

    function point(e) {
      var r = cv.getBoundingClientRect();
      return { x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
               y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) };
    }

    function paint(a, b) {
      var ctx = cv.getContext('2d');
      ctx.strokeStyle = '#F2704F';
      ctx.lineWidth = 16;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(a.x * W, a.y * H);
      ctx.lineTo(b.x * W + (a === b ? 0.1 : 0), b.y * H);
      ctx.stroke();
    }

    function start(e) {
      if (submitted || activePointer !== null || e.button !== 0) return;
      e.preventDefault();
      if (!W || !H) setup();
      activePointer = e.pointerId;
      var p = point(e);
      activeStroke = [p];
      strokes.push(activeStroke);
      paint(p, p);
      try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    }

    function move(e) {
      if (e.pointerId !== activePointer || !activeStroke) return;
      var p = point(e), prev = activeStroke[activeStroke.length - 1];
      if (p.x === prev.x && p.y === prev.y) return;
      activeStroke.push(p);
      paint(prev, p);
    }
    function end(e) {
      if (e.pointerId !== activePointer) return;
      if (e.type === 'pointerup') move(e);
      activeStroke = null;
      activePointer = null;
    }

    cv.addEventListener('pointerdown', start);
    cv.addEventListener('pointermove', move);
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
    cv.addEventListener('lostpointercapture', end);

    function strokeStats(stroke) {
      var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, length = 0;
      stroke.forEach(function (p, i) {
        var x = p.x * W, y = p.y * H;
        minX = Math.min(minX, x); maxX = Math.max(maxX, x);
        minY = Math.min(minY, y); maxY = Math.max(maxY, y);
        if (i) length += Math.hypot(x - stroke[i - 1].x * W, y - stroke[i - 1].y * H);
      });
      return { x: maxX - minX, y: maxY - minY, length: length,
               endToEndY: Math.abs(stroke[0].y - stroke[stroke.length - 1].y) * H };
    }

    function feedback(text) {
      hint.textContent = text;
      App.toast(text);
    }

    clear.onclick = function () {
      strokes = [];
      activeStroke = null;
      activePointer = null;
      drawGuide();
      hint.textContent = 'اتبع الشكل الرمادي بإصبعك.';
      Sound.sfx.tap();
    };

    done.onclick = function () {
      if (submitted) return;
      if (!strokes.length) {
        feedback(kind === 'num' ? 'اكتب الرقم الأول ✍️' : 'اكتب الحرف الأول ✍️');
        return;
      }
      var stats = strokes.map(strokeStats);
      var longEnough = stats.some(function (st) { return Math.max(st.x, st.y) >= Math.min(W, H) * 0.16; });
      if (!longEnough) {
        feedback('جرّب ترسم خط أطول ✍️');
        return;
      }
      /* الألف: خط شبه رأسي، في أي اتجاه، والهمزة اختيارية في التمرين. */
      if (/^[اأإآٱ]$/.test(glyph) && !stats.some(function (st) {
        return st.y >= H * 0.18 && st.x <= st.y * 0.50 &&
               st.endToEndY >= st.y * 0.75 && st.length <= st.y * 1.6;
      })) {
        feedback('جرّب ترسم الألف زي الخط الرمادي ✍️');
        return;
      }
      submitted = true;
      done.disabled = true;
      clear.disabled = true;
      App.markLearned(learnKey);
      App.addStars(3);
      Sound.sfx.win();
      App.confetti(26);
      feedback('شاطر! +٣ نجوم ⭐');
      setTimeout(function () { if (s.isConnected) App.go('#/ar'); }, 1600);
    };

    requestAnimationFrame(setup);
    if (window.ResizeObserver) {
      var resize = new ResizeObserver(function () {
        if (!cv.isConnected) { resize.disconnect(); return; }
        setup();
      });
      resize.observe(cv);
    }
    return s;
  };

  /* ---------------- لوحة الأبوين ---------------- */
  App.Screens.parents = function () {
    var s = el('section', 'screen');
    var st = App.state;
    s.appendChild(el('h1', 'page-title', '⚙️ لوحة الأبوين'));
    s.appendChild(el('p', 'sub', 'إعدادات بسيطة — من غير حساب ومن غير إعلانات.'));

    var card = el('div', 'list-card');

    // الصوت
    var r1 = el('div', 'row', '<div class="r-emoji">🔊</div><div class="r-main"><div class="r-title">صوت التطبيق</div><div class="r-sub">أصوات مسجّلة جوّه التطبيق</div></div>');
    var sw = el('button', 'switch' + (st.sound !== false ? ' on' : ''));
    sw.type = 'button';
    sw.onclick = function () {
      st.sound = !(st.sound !== false);
      Sound.setEnabled(st.sound);
      sw.classList.toggle('on', st.sound);
      App.save();
      if (st.sound) Sound.sfx.pop();
    };
    r1.appendChild(sw);
    card.appendChild(r1);

    // اختبار الصوت
    var r2 = el('div', 'row', '<div class="r-emoji">🎙️</div><div class="r-main"><div class="r-title">اختبار الصوت</div><div class="r-sub" id="voice-note">بيشغّل كليب صوت مسجّل من ملفات التطبيق</div></div>');
    var testBtn = el('button', 'btn sm teal', 'اسمّعني');
    testBtn.type = 'button';
    testBtn.onclick = function () {
      var note = document.getElementById('voice-note');
      if (!window.Voice) { if (note) note.textContent = 'مفيش ملفات صوت في النسخة دي'; return; }
      Voice.loadIndex().then(function (ix) {
        var k = 'letter-alef';
        if (!ix[k]) { k = Object.keys(ix).filter(function (x) { return /^letter-/.test(x); })[0]; }
        if (!k) { if (note) note.textContent = 'مفيش كليبات صوت'; return; }
        Voice.play(k);
        if (note) note.textContent = 'شغّال كليب مسجّل: ' + k;
      }).catch(function () { if (note) note.textContent = 'مش قادر يفتح ملفات الصوت'; });
    };
    r2.appendChild(testBtn);
    card.appendChild(r2);

    // مستوى
    var r3 = el('div', 'row');
    r3.appendChild(el('div', 'r-emoji', '🎚️'));
    var m3 = el('div', 'r-main');
    m3.appendChild(el('div', 'r-title', 'مستوى الصعوبة'));
    var pills = el('div', 'pill-row');
    [{ v: 1, t: 'سهل' }, { v: 2, t: 'متوسط' }, { v: 3, t: 'صعب' }].forEach(function (o) {
      var p = el('button', 'pill' + (st.level === o.v ? ' on' : ''), o.t);
      p.type = 'button';
      p.onclick = function () {
        st.level = o.v; App.save();
        Array.prototype.forEach.call(pills.children, function (c) { c.classList.remove('on'); });
        p.classList.add('on');
        Sound.sfx.tap();
      };
      pills.appendChild(p);
    });
    m3.appendChild(pills);
    r3.appendChild(m3);
    card.appendChild(r3);

    // الاسم
    var r4 = el('div', 'row');
    r4.appendChild(el('div', 'r-emoji', '🧒'));
    var m4 = el('div', 'r-main');
    m4.appendChild(el('div', 'r-title', 'اسم الطفل'));
    var inp = document.createElement('input');
    inp.type = 'text';
    inp.value = st.name || '';
    inp.placeholder = 'اكتب اسم طفلك';
    inp.maxLength = 20;
    inp.style.cssText = 'width:100%;margin-top:8px;padding:12px 14px;border-radius:14px;border:2px solid #EEDCC3;font-family:inherit;font-size:16px;background:#FFFDF8;color:#4A3427';
    inp.addEventListener('change', function () { st.name = inp.value.trim(); App.save(); App.toast('تم الحفظ ✅'); });
    m4.appendChild(inp);
    r4.appendChild(m4);
    card.appendChild(r4);

    // الصف الدراسي — الطفل بيشوف صفه وكل اللي قبله
    var r6 = el('div', 'row');
    r6.appendChild(el('div', 'r-emoji', '🎓'));
    var m6 = el('div', 'r-main');
    m6.appendChild(el('div', 'r-title', 'صف الطفل'));
    m6.appendChild(el('div', 'r-sub', st.grade ? ('بيفتح ' + ((typeof CURRICULUM !== 'undefined') ? (CURRICULUM.filter(function (x) { return x.id === st.grade; })[0] || {}).name || '' : '') + ' وكل اللي قبله') : 'مفيش صف محدد — كل المستويات مفتوحة'));
    var gPills = el('div', 'pill-row');
    var gOpts = [{ v: '', t: 'الكل' }];
    if (typeof CURRICULUM !== 'undefined') {
      CURRICULUM.forEach(function (lv) { gOpts.push({ v: lv.id, t: lv.short }); });
    }
    gOpts.forEach(function (o) {
      var b = el('button', 'pill' + ((st.grade || '') === o.v ? ' on' : ''), o.t);
      b.type = 'button';
      b.onclick = function () {
        st.grade = o.v || null;
        App.save();
        Array.prototype.forEach.call(gPills.children, function (c) { c.classList.remove('on'); });
        b.classList.add('on');
        Sound.sfx.tap();
        App.toast(o.v ? ('الصف اتحدد: ' + o.t + ' 🎓') : 'كل المستويات مفتوحة');
        App.render();
      };
      gPills.appendChild(b);
    });
    m6.appendChild(gPills);
    r6.appendChild(m6);
    card.appendChild(r6);

    // متابعة تقدّم الأطفال — كل الأطفال بالترتيب
    var r7 = el('div', 'row');
    r7.appendChild(el('div', 'r-emoji', '\uD83D\uDC65'));
    var m7 = el('div', 'r-main');
    m7.appendChild(el('div', 'r-title', 'متابعة تقدّم الأطفال'));
    m7.appendChild(el('div', 'r-sub', 'كل الأطفال المسجّلين بالترتيب — صف كل واحد ونجومه ودروسه'));
    r7.appendChild(m7);
    var rosterBtn = el('button', 'btn sm teal', 'افتح');
    rosterBtn.type = 'button';
    rosterBtn.onclick = function () { App.go('#/roster'); };
    r7.appendChild(rosterBtn);
    card.appendChild(r7);

    // استخدام الأطفال (أدمن) — على الجهاز ده بس
    var r8 = el('div', 'row');
    r8.appendChild(el('div', 'r-emoji', '\uD83D\uDCCA'));
    var m8 = el('div', 'r-main');
    m8.appendChild(el('div', 'r-title', 'استخدام الأطفال'));
    m8.appendChild(el('div', 'r-sub', 'جلسات ووقت وآخر فتح وأكتر درس ولعبة — الجهاز ده بس'));
    r8.appendChild(m8);
    var admBtn = el('button', 'btn sm teal', 'افتح');
    admBtn.type = 'button';
    admBtn.onclick = function () { App.go('#/admin'); };
    r8.appendChild(admBtn);
    card.appendChild(r8);

    // فتح كل الدروس والألعاب (للأهل بس — الشاشة دي ورا بوابة)
    var r5 = el('div', 'row');
    r5.appendChild(el('div', 'r-emoji', '🔓'));
    var m5 = el('div', 'r-main');
    m5.appendChild(el('div', 'r-title', 'افتح كل الدروس والألعاب'));
    m5.appendChild(el('div', 'r-sub', 'لو عايز تدي التابلت لطفل عايز درس أو لعبة معيّنة من غير ترتيب'));
    var sw5 = el('button', 'switch' + (window.Unlock && Unlock.allOpen() ? ' on' : ''));
    sw5.type = 'button';
    sw5.onclick = function () {
      if (!window.Unlock) return;
      var v = !Unlock.allOpen();
      Unlock.setAllOpen(v);
      sw5.classList.toggle('on', v);
      Sound.sfx.tap();
      App.toast(v ? 'كل الدروس والألعاب مفتوحة 🔓' : 'رجعنا للترتيب 🔒');
    };
    r5.appendChild(m5);
    r5.appendChild(sw5);
    card.appendChild(r5);

    s.appendChild(card);

    // التقدم
    s.appendChild(el('h2', 'section-title', '📈 تقدّم الطفل'));
    var known = Object.keys(st.learned).length;
    var c2 = el('div', 'list-card');
    c2.appendChild(el('div', 'row', '<div class="r-emoji">⭐</div><div class="r-main"><div class="r-title">النجوم</div><div class="r-sub">' + App.arNum(st.stars) + ' نجمة</div></div>'));
    c2.appendChild(el('div', 'row', '<div class="r-emoji">🔤</div><div class="r-main"><div class="r-title">حروف عربي اتكتبت</div><div class="r-sub">' + App.arNum(known) + ' من ' + App.arNum(AR_LETTERS.length) + '</div></div>'));
    c2.appendChild(el('div', 'row', '<div class="r-emoji">🎮</div><div class="r-main"><div class="r-title">ألعاب اتلعبت</div><div class="r-sub">' + App.arNum(st.plays || 0) + ' لعبة</div></div>'));
    s.appendChild(c2);

    /* تحميل صوت السور للأوفلاين */
    var dlCard = el('div', 'list-card');
    var dlRow = el('div', 'row');
    dlRow.appendChild(el('div', 'r-emoji', '📥'));
    var dlMain = el('div', 'r-main');
    dlMain.appendChild(el('div', 'r-title', 'نزّل السور للأوفلاين'));
    var dlNote = el('div', 'r-sub', 'السور بتشتغل من النت أول مرة وبتتخزن لوحدها. لو عايز تنزّلهم كلهم مرة واحدة:');
    dlMain.appendChild(dlNote);
    var dlBtn = el('button', 'btn sun sm', 'نزّل');
    dlBtn.type = 'button';
    dlBtn.style.marginTop = '8px';
    if (!window.SuraAudio) { dlNote.style.display = 'none'; dlBtn.style.display = 'none'; }
    dlBtn.onclick = function () {
      if (!window.SuraAudio) return;
      var nums = [];
      var all = window.SURAHS || {};
      Object.keys(all).forEach(function (k) { if (all[k] && all[k].n) nums.push(all[k].n); });
      nums.sort(function (a, b) { return a - b; });
      dlBtn.disabled = true;
      dlNote.textContent = 'بنزّل… ٠ من ' + App.arNum(nums.length);
      SuraAudio.download(nums, function (done, total, failed) {
        dlNote.textContent = 'بنزّل… ' + App.arNum(done) + ' من ' + App.arNum(total) + (failed ? ' (' + App.arNum(failed) + ' فشلوا)' : '');
      }).then(function (r) {
        dlBtn.disabled = false;
        dlNote.textContent = 'خلص: ' + App.arNum(r.done - r.failed) + ' سورة متخزنة' + (r.failed ? '، و' + App.arNum(r.failed) + ' محتاجة نت' : '');
        dlBtn.textContent = 'تحديث';
        App.toast('تم تحميل السور ✅');
      }).catch(function () {
        dlBtn.disabled = false;
        dlNote.textContent = 'محتاج نت عشان تنزّل السور';
      });
    };
    dlMain.appendChild(dlBtn);
    dlRow.appendChild(dlMain);
    dlCard.appendChild(dlRow);
    s.appendChild(dlCard);

    /* تحميل أصوات الدروس للأوفلاين */
    var vCard = el('div', 'list-card');
    var vRow = el('div', 'row');
    vRow.appendChild(el('div', 'r-emoji', '🎧'));
    var vMain = el('div', 'r-main');
    vMain.appendChild(el('div', 'r-title', 'نزّل أصوات الدروس'));
    var vNote = el('div', 'r-sub', 'الأصوات بتتحمّل وقت ما الطفل يفتح الدرس. لو عايز تنزّلهم كلهم مرة واحدة (حوالي ١٦ ميجا):');
    vMain.appendChild(vNote);
    var vBtn = el('button', 'btn sun sm', 'نزّل');
    vBtn.type = 'button';
    vBtn.style.marginTop = '8px';
    vMain.appendChild(vBtn);
    vRow.appendChild(vMain);
    vCard.appendChild(vRow);
    s.appendChild(vCard);
    (function () {
      var KEY = 'rodaty_audio_dl';
      function saved() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
      function setSaved(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
      function keys() {
        return (window.Voice ? Voice.loadIndex() : Promise.resolve({})).then(function (ix) {
          return Object.keys(ix || {});
        });
      }
      if (saved() === 'done') { vNote.textContent = 'الأصوات كلها متخزنة — بتشتغل من غير نت.'; vBtn.textContent = 'تحديث'; }
      vBtn.onclick = function () {
        vBtn.disabled = true;
        keys().then(function (list) {
          if (!list.length) { vBtn.disabled = false; vNote.textContent = 'محتاج نت عشان تنزّل الأصوات'; return; }
          var i = 0, done = 0, failed = 0, total = list.length;
          vNote.textContent = 'بنزّل… ٠ من ' + App.arNum(total);
          function one() {
            if (i >= total) {
              vBtn.disabled = false;
              if (!failed) {
                setSaved('done');
                vNote.textContent = 'خلص: ' + App.arNum(done) + ' صوت متخزن — التطبيق بيشتغل من غير نت.';
                vBtn.textContent = 'تحديث';
                App.toast('تم تحميل الأصوات ✅');
              } else {
                vNote.textContent = 'نزّل ' + App.arNum(done - failed) + ' من ' + App.arNum(total) + ' — الباقي محتاج نت، دوس تاني.';
              }
              return;
            }
            var k = list[i++];
            fetch('assets/sounds/' + k + '.mp3', { cache: 'default' }).then(function (r) {
              if (r && r.ok) done++; else failed++;
            }).catch(function () { failed++; }).then(function () {
              if (done + failed === total || (i % 12 === 0)) {
                vNote.textContent = 'بنزّل… ' + App.arNum(done) + ' من ' + App.arNum(total);
              }
              one();
            });
          }
          one();
        });
      };
    })();

    var reset = el('button', 'btn ghost wide', '🧹 مسح التقدم والبدء من جديد');
    reset.type = 'button';
    reset.style.marginBottom = '14px';
    reset.onclick = function () {
      if (!window.confirm('متأكد تمسح كل التقدم؟')) return;
      App.state.stars = 0; App.state.learned = {}; App.state.plays = 0;
      App.save(); App.refreshStars(); App.render();
      App.toast('تم المسح');
    };
    s.appendChild(reset);

    // عن التطبيق
    s.appendChild(el('h2', 'section-title', 'ℹ️ عن التطبيق'));
    var about = el('div', 'list-card');
    about.appendChild(el('div', 'row', '<div class="r-emoji">🌍</div><div class="r-main"><div class="r-title">عالم حمزة</div><div class="r-sub">تعلّم والعب — نسخة ١.٠ · منهج KG1</div></div>'));
    about.appendChild(el('div', 'row', '<div class="r-emoji">🆓</div><div class="r-main"><div class="r-title">مجاني بالكامل</div><div class="r-sub">من غير إعلانات، من غير تسجيل، من غير جمع بيانات.</div></div>'));
    about.appendChild(el('div', 'row', '<div class="r-emoji">📴</div><div class="r-main"><div class="r-title">يشتغل أوفلاين</div><div class="r-sub">ثبّته على الموبايل من زرار التثبيت.</div></div>'));
    about.appendChild(el('div', 'row', '<div class="r-emoji">📚</div><div class="r-main"><div class="r-title">المصادر</div><div class="r-sub">منهج KG1 من كتب وزارة التربية والتعليم المصرية (2025/2026):<br>' +
      '• اللغة العربية مستوى أول ترم ١<br>• اكتشف KG1 ترم ١ (كراس الرياضيات)<br>• English KG1 term 1<br>' +
      '<a href="https://ellibrary.moe.gov.eg/books" target="_blank" rel="noopener" style="color:#2FB3A6">مكتبة الوزارة</a></div></div>'));
    about.appendChild(el('div', 'row', '<div class="r-emoji">🎨</div><div class="r-main"><div class="r-title">الرسومات</div><div class="r-sub">رموز إيموجي + رسومات خاصة بينا. مفيش أي محتوى محمي الحقوق.</div></div>'));
    s.appendChild(about);

    var install = el('button', 'btn wide', '📲 ثبّت التطبيق على الموبايل');
    install.type = 'button';
    install.onclick = function () {
      if (window.__deferredPrompt) {
        window.__deferredPrompt.prompt();
        window.__deferredPrompt = null;
      } else {
        App.toast('من قائمة المتصفح: إضافة إلى الشاشة الرئيسية');
      }
    };
    s.appendChild(install);

    setTimeout(function () {
      var note = document.getElementById('voice-note');
      if (!note || !window.Voice) return;
      Voice.loadIndex().then(function (ix) {
        var n = Object.keys(ix).filter(function (k) { return /^letter-/.test(k); }).length;
        note.textContent = n ? ('فيه ' + App.arNum(n) + ' كليب حروف مسجّل جوّه التطبيق') : 'مفيش كليبات صوت في النسخة دي';
      }).catch(function () { note.textContent = 'مش قادر يفتح ملفات الصوت'; });
    }, 700);
    return s;
  };

  /* ---------------- الشهادة ---------------- */
  App.Screens.cert = function () {
    var s = el('section', 'screen');
    var st = App.state;
    var name = st.name || 'بَطَل عَالَم حَمْزَة';
    var known = Object.keys(st.learned).length;
    var today = new Date();
    var dateStr = today.getDate() + ' / ' + (today.getMonth() + 1) + ' / ' + today.getFullYear();

    s.appendChild(el('h1', 'page-title', '🏅 شهادة الطفل'));

    var lvList = (typeof CURRICULUM !== 'undefined') ? CURRICULUM : (window.CURRICULUM || []);
    var lvId = st.curLevel || 'kg1';
    var lvObj = lvList.filter(function (x) { return x.id === lvId; })[0];
    var lvLabel = lvObj ? (lvObj.name || lvObj.short || lvObj.en) : 'KG1';

    var cert = el('div', 'cert');
    cert.appendChild(el('div', null, '🌟 شهادة تقدير 🌟'));
    cert.appendChild(el('h2', null, 'عالم حمزة — ' + lvLabel));
    cert.appendChild(el('div', 'name', name));
    /* شهادة بحساب جديد ما تقولش «ولا نجمة» — بتقول لسه */
    var line = (known > 0 || st.stars > 0)
      ? (known > 0 ? 'خلّص ' + App.lettersAr(known) + ' وجمع ' + App.starsAr(st.stars)
                   : 'جمع ' + App.starsAr(st.stars) + ' في اللعب والتعلم')
      : 'لسه في أول الطريق — أول درس يبدأ الحكاية';
    cert.appendChild(el('div', null, line));
    cert.appendChild(el('div', 'stars', st.stars > 0 ? '★ ' + App.arNum(st.stars) : '—'));
    cert.appendChild(el('div', 'meta', 'التاريخ: ' + dateStr));
    s.appendChild(cert);

    var actions = el('div', 'actions');
    var dl = el('button', 'btn sun', '⬇️ حمّل الشهادة');
    dl.type = 'button';
    dl.onclick = function () { downloadCert(name, known, st.stars, dateStr, lvLabel); };
    var share = el('button', 'btn teal', '📣 شارك');
    share.type = 'button';
    share.onclick = function () { shareCert(name, known, st.stars, dateStr, lvLabel); };
    actions.appendChild(dl); actions.appendChild(share);
    s.appendChild(actions);

    /* ألبومي + خريطة رحلتي */
    var albumRow = el('div', 'actions');
    var alb = el('button', 'btn coral', '🗂️ ألبومي');
    alb.type = 'button';
    alb.onclick = function () { App.go('#/album'); };
    var jou = el('button', 'btn teal', '🗺️ خريطة رحلتي');
    jou.type = 'button';
    jou.onclick = function () { App.go('#/journey'); };
    var bd = el('button', 'btn sun', '🏅 لوحة الشطار');
    bd.type = 'button';
    bd.onclick = function () { App.go('#/board'); };
    albumRow.appendChild(alb); albumRow.appendChild(jou); albumRow.appendChild(bd);
    s.appendChild(albumRow);

    var back = el('button', 'btn ghost wide', '🏠 رجوع للبيت');
    back.type = 'button';
    back.onclick = function () { App.go('#/home'); };
    s.appendChild(back);
    Sound.say([{ t: 'شَهَادَة تَقْدِير يَا ' + name, lang: 'ar' }]);
    return s;
  };

  function drawCert(name, known, stars, dateStr, lvLabel) {
    var W = 1000, H = 1400;
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var x = c.getContext('2d');
    // خلفية
    var g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#FFF9EE'); g.addColorStop(1, '#FFEFD6');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // إطار
    x.strokeStyle = '#FFC53D'; x.lineWidth = 18;
    x.strokeRect(34, 34, W - 68, H - 68);
    x.strokeStyle = '#F2704F'; x.lineWidth = 4;
    x.strokeRect(60, 60, W - 120, H - 120);
    x.textAlign = 'center';
    x.direction = 'rtl';
    // عنوان
    x.fillStyle = '#D2502F';
    x.font = '900 64px "Tajawal","Cairo",sans-serif';
    x.fillText('شهادة تقدير', W / 2, 200);
    x.fillStyle = '#8A7461';
    x.font = '700 34px "Tajawal","Cairo",sans-serif';
    x.fillText('عالم حمزة — منهج ' + (lvLabel || ''), W / 2, 262);
    // الاسم
    x.fillStyle = '#1E8C81';
    x.font = '900 76px "Tajawal","Cairo",sans-serif';
    x.fillText(name, W / 2, 430);
    // نص
    x.fillStyle = '#4A3427';
    x.font = '700 34px "Tajawal","Cairo",sans-serif';
    x.fillText(known > 0 ? ('خلّص ' + App.lettersAr(known)) : 'تعلّم ولعب', W / 2, 540);
    x.fillText('وجمع ' + App.starsAr(stars), W / 2, 600);
    // نجوم
    x.font = '90px sans-serif';
    x.fillText('⭐⭐⭐', W / 2, 760);
    // شمس
    x.beginPath(); x.arc(W / 2, 940, 90, 0, Math.PI * 2);
    x.fillStyle = '#FFC53D'; x.fill();
    x.fillStyle = '#4A3427';
    x.beginPath(); x.arc(W / 2 - 32, 925, 10, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.arc(W / 2 + 32, 925, 10, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#4A3427'; x.lineWidth = 8; x.beginPath();
    x.arc(W / 2, 950, 38, 0.25 * Math.PI, 0.75 * Math.PI); x.stroke();
    // تاريخ
    x.fillStyle = '#8A7461';
    x.font = '700 28px "Tajawal","Cairo",sans-serif';
    x.fillText(dateStr, W / 2, 1140);
    x.font = '700 24px "Tajawal","Cairo",sans-serif';
    x.fillText('تطبيق عالم حمزة — مجاني بدون إعلانات', W / 2, 1240);
    return c;
  }

  function downloadCert(name, known, stars, dateStr, lvLabel) {
    var c = drawCert(name, known, stars, dateStr, lvLabel);
    try {
      c.toBlob(function (blob) {
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = 'rodaty-certificate.png';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
        App.toast('اتحملت الشهادة 🎉');
      });
    } catch (e) { App.toast('مش قادر يحمل — جرّب من كمبيوتر'); }
  }

  function shareCert(name, known, stars, dateStr, lvLabel) {
    var c = drawCert(name, known, stars, dateStr, lvLabel);
    try {
      c.toBlob(function (blob) {
        var file = new File([blob], 'rodaty-certificate.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: 'شهادة عالم حمزة', text: 'شهادة ' + name + ' من تطبيق عالم حمزة' });
        } else {
          downloadCert(name, known, stars, dateStr, lvLabel);
        }
      });
    } catch (e) { downloadCert(name, known, stars, dateStr, lvLabel); }
  }
})();

/* ---------------- متابعة تقدّم الأطفال (للأهل) ---------------- */
(function () {
  if (!window.App || !App.Screens) return;
  var el = App.el, arNum = App.arNum;

  function gradeLabel(g) {
    if (!g || typeof CURRICULUM === 'undefined') return 'كل المستويات';
    var lv = CURRICULUM.filter(function (x) { return x.id === g; })[0];
    return lv ? lv.name : 'كل المستويات';
  }
  function lessonsDone(pf) {
    var n = 0, L = (pf && pf.learned) || {};
    Object.keys(L).forEach(function (k) { if (k.indexOf('dars_') === 0) n++; });
    return n;
  }
  function lessonTitle(pf) {
    var last = pf && pf.lastLesson;
    if (!last || !last.book || typeof CURRICULUM === 'undefined') return 'لسه مابدأش';
    var title = null;
    CURRICULUM.forEach(function (lv) {
      (lv.subjects || []).forEach(function (su) {
        (su.books || []).forEach(function (bk) {
          if (bk.id === last.book && bk.lessons && bk.lessons[+last.idx]) title = bk.lessons[+last.idx].title;
        });
      });
    });
    return title || 'لسه مابدأش';
  }

  App.Screens.roster = function () {
    var s = el('section', 'screen');
    var list = (App.fullProfiles ? App.fullProfiles() : App.profiles());
    s.appendChild(el('h1', 'page-title', '👥 الأطفال المسجّلين'));
    s.appendChild(el('p', 'sub', 'كل طفل بالترتيب — صفه ونجومه ودروسه. الشاشة دي للأهل بس.'));
    if (window.ParentGate && !ParentGate.isUnlocked()) {
      s.appendChild(el('p', 'sub small', 'جاوب السؤال ده عشان تشوف تقدّم الأطفال.'));
      s.appendChild(ParentGate.ask(function () { App.render(); }));
      return s;
    }
    if (!list.length) {
      s.appendChild(el('p', 'sub', 'لسه مفيش أطفال مسجّلين.'));
      var b0 = el('button', 'btn teal wide', 'رجوع للأهل');
      b0.type = 'button';
      b0.onclick = function () { App.go('#/parents'); };
      s.appendChild(b0);
      return s;
    }
    var wrap = el('div', 'roster-list');
    list.forEach(function (pf, i) {
      var row = el('button', 'roster-row');
      row.type = 'button';
      row.innerHTML =
        '<span class="rr-n">' + arNum(i + 1) + '</span>' +
        '<span class="rr-av">' + (pf.avatar || '\uD83E\uDD81') + '</span>' +
        '<span class="rr-main">' +
          '<span class="rr-name">' + (pf.name || 'بَطَل') + '</span>' +
          '<span class="rr-grade">🎓 ' + gradeLabel(pf.grade) + '</span>' +
          '<span class="rr-now">📖 ' + lessonTitle(pf) + '</span>' +
        '</span>' +
        '<span class="rr-nums">' +
          '<span class="rr-stars">⭐ ' + arNum(pf.stars || 0) + '</span>' +
          '<span class="rr-lessons">✅ ' + arNum(lessonsDone(pf)) + ' درس</span>' +
        '</span>';
      row.onclick = function () {
        App.switchProfile(pf.id);
        if (window.Sound) Sound.sfx.tap();
        App.toast('دلوقتي بيلعب: ' + (pf.name || ''));
        App.go('#/home');
      };
      wrap.appendChild(row);
    });
    s.appendChild(wrap);
    var back = el('button', 'btn ghost wide', 'رجوع للأهل');
    back.type = 'button';
    back.onclick = function () { App.go('#/parents'); };
    s.appendChild(back);
    return s;
  };
})();
