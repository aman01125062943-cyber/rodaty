/* عالم حمزة — «اسمع نفسك»: مؤشر صوت حي + تشغيل صوت الطفل اللي سجّله
   مفيش أي ادعاء إننا فهمنا الكلمة — بنعرض إنه سجّل وبيسمع نفسه. */
(function () {
  var stream = null, ctx = null, analyser = null, data = null, raf = 0;
  var rec = null, chunks = [], lastBlob = null, barsEl = null, playEl = null, hideT = 0;

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function ui() {
    if (barsEl) return barsEl;
    var host = document.querySelector('.mic-wrap') || document.body;
    barsEl = el('div', 'vm-bars');
    for (var i = 0; i < 5; i++) barsEl.appendChild(el('span', 'vm-bar'));
    host.appendChild(barsEl);
    playEl = el('button', 'vm-play');
    playEl.type = 'button';
    playEl.style.display = 'none';
    playEl.onclick = function (e) {
      e.preventDefault();
      if (!lastBlob) return;
      var a = new Audio(URL.createObjectURL(lastBlob));
      a.play();
    };
    host.appendChild(playEl);
    return barsEl;
  }
  function stopAll() {
    cancelAnimationFrame(raf);
    try { rec && rec.state === 'recording' && rec.stop(); } catch (e) {}
    try { stream && stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
    stream = null; ctx = null; analyser = null;
    if (barsEl) barsEl.classList.remove('is-on');
  }
  function draw() {
    if (!analyser) return;
    analyser.getByteFrequencyData(data);
    var bars = barsEl ? barsEl.children : [];
    var sum = 0;
    for (var i = 0; i < bars.length; i++) {
      var v = data[Math.floor(i * data.length / (bars.length * 3))] / 255;
      sum += v;
      bars[i].style.height = Math.round(8 + v * 30) + 'px';
    }
    if (sum / bars.length > 0.04) {
      clearTimeout(hideT);
      hideT = setTimeout(function () { if (barsEl) barsEl.classList.remove('is-on'); }, 700);
    }
    raf = requestAnimationFrame(draw);
  }
  function start() {
    ui();
    if (lastBlob) { playEl.textContent = '🔊 اسمع نفسك'; playEl.style.display = ''; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
      stream = s;
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      var src = ctx.createMediaStreamSource(s);
      analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      data = new Uint8Array(analyser.frequencyBinCount);
      src.connect(analyser);
      barsEl.classList.add('is-on');
      draw();
      try {
        chunks = [];
        rec = new MediaRecorder(s);
        rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
        rec.onstop = function () {
          try {
            lastBlob = new Blob(chunks, { type: chunks[0] ? chunks[0].type : 'audio/webm' });
            if (playEl) { playEl.textContent = '🔊 اسمع نفسك'; playEl.style.display = ''; }
          } catch (e) {}
        };
        rec.start();
        setTimeout(function () { if (rec && rec.state === 'recording') rec.stop(); }, 8000);
      } catch (e) {}
    }).catch(function () { /* المايك مقفول: مفيش مؤشر، ومفيش رسالة زيادة */ });
  }
  function stop() {
    cancelAnimationFrame(raf);
    try { rec && rec.state === 'recording' && rec.stop(); } catch (e) {}
    try { stream && stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
    stream = null; ctx = null; analyser = null;
    setTimeout(function () { if (barsEl) barsEl.classList.remove('is-on'); }, 500);
  }
  document.addEventListener('pointerdown', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('.mic-round') : null;
    if (t) start();
  }, true);
  document.addEventListener('pointerup', function (e) {
    if (document.querySelector('.mic-round')) stop();
  }, true);
  window.VoiceMeter = { start: start, stop: stop };
})();
