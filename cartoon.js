/* عالم حمزة — تحويل صورة الطفل لكرتونة على الجهاز نفسه
   مفيش أي رفع لأي سيرفر: الملف بيتقرأ بـFileReader، الموديل ONNX بيشتغل في المتصفح (wasm)،
   والناتج dataURL بيتخزن على الجهاز. */
(function () {
  var ORT_URL = 'assets/ort/ort.min.js';
  var MODEL_URL = 'assets/models/face_paint_512_v2.onnx';
  var SIZE = 512;            /* face_paint_512: الجودة الأعلى، ~٧ ثواني على wasm بخيط واحد */
  var MAX_MS = 8000;         /* سقف زمني (قرار أمين): بعده نرجع للصورة في إطار مزخرف */
  var MIN_DIM = 160;         /* أصغر مقاس مقبول للصورة */
  var MIN_SHARP = 120;       /* أدنى حد للحدّة (تباين لابلاس) — مقاس عند ٣٨٤ */

  var sess = null, loading = null;

  function loadOrt() {
    if (window.ort) return Promise.resolve(window.ort);
    if (loading) return loading;
    loading = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = ORT_URL;
      s.onload = function () { res(window.ort); };
      s.onerror = function () { rej(new Error('ort load failed')); };
      document.head.appendChild(s);
    });
    return loading;
  }

  function getSession() {
    if (sess) return Promise.resolve(sess);
    return loadOrt().then(function (ort) {
      ort.env.wasm.numThreads = 1;
      ort.env.wasm.wasmPaths = {
        mjs: new URL('assets/ort/ort-wasm-simd-threaded.mjs', location.href).href,
        wasm: new URL('assets/ort/ort-wasm-simd-threaded.wasm', location.href).href
      };
      return ort.InferenceSession.create(MODEL_URL, { executionProviders: ['wasm'] }).then(function (s) { sess = s; return s; });
    });
  }

  /* قراءة الصورة كـImage */
  function toImage(file) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file);
      var im = new Image();
      im.onload = function () { URL.revokeObjectURL(url); res(im); };
      im.onerror = function () { URL.revokeObjectURL(url); rej(new Error('bad image')); };
      im.src = url;
    });
  }

  /* قياس الجودة: المقاس + الحدّة */
  function measure(im) {
    var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
    var c = document.createElement('canvas');
    c.width = SIZE; c.height = SIZE;
    var cx = c.getContext('2d');
    cx.drawImage(im, 0, 0, SIZE, SIZE);
    var d = cx.getImageData(0, 0, SIZE, SIZE).data;
    var g = new Float32Array(SIZE * SIZE);
    for (var i = 0; i < SIZE * SIZE; i++) g[i] = (d[i*4] * 0.299 + d[i*4+1] * 0.587 + d[i*4+2] * 0.114);
    /* لابلاس ٤-جار */
    var sum = 0, sum2 = 0, n = 0;
    for (var y = 1; y < SIZE - 1; y++) {
      for (var x = 1; x < SIZE - 1; x++) {
        var k = y * SIZE + x;
        var v = -4 * g[k] + g[k-1] + g[k+1] + g[k-SIZE] + g[k+SIZE];
        sum += v; sum2 += v * v; n++;
      }
    }
    var mean = sum / n;
    var varr = sum2 / n - mean * mean;
    return { w: w, h: h, sharp: Math.round(varr) };
  }

  function check(im) {
    var m = measure(im);
    if (Math.min(m.w, m.h) < MIN_DIM) return { ok: false, why: 'small', metrics: m };
    if (m.sharp < MIN_SHARP) return { ok: false, why: 'blur', metrics: m };
    return { ok: true, metrics: m };
  }

  /* تحويل فعلي؛ لو عدّى السقف بنرجع framed:true */
  function convert(im) {
    var t0 = performance.now();
    var work = getSession().then(function (s) {
      var ort = window.ort;
      var c = document.createElement('canvas');
      c.width = SIZE; c.height = SIZE;
      var cx = c.getContext('2d');
      cx.drawImage(im, 0, 0, SIZE, SIZE);
      var d = cx.getImageData(0, 0, SIZE, SIZE).data;
      var px = SIZE * SIZE;
      var arr = new Float32Array(3 * px);
      for (var i = 0; i < px; i++) {
        arr[i] = d[i*4] / 127.5 - 1;
        arr[px + i] = d[i*4+1] / 127.5 - 1;
        arr[2*px + i] = d[i*4+2] / 127.5 - 1;
      }
      var feeds = {};
      feeds[s.inputNames[0]] = new ort.Tensor('float32', arr, [1, 3, SIZE, SIZE]);
      return s.run(feeds).then(function (out) {
        var y = out[s.outputNames[0]].data;
        var im2 = cx.createImageData(SIZE, SIZE);
        for (var j = 0; j < px; j++) {
          im2.data[j*4] = Math.max(0, Math.min(255, y[j] * 127.5 + 127.5));
          im2.data[j*4+1] = Math.max(0, Math.min(255, y[px + j] * 127.5 + 127.5));
          im2.data[j*4+2] = Math.max(0, Math.min(255, y[2*px + j] * 127.5 + 127.5));
          im2.data[j*4+3] = 255;
        }
        cx.putImageData(im2, 0, 0);
        return { dataURL: c.toDataURL('image/jpeg', 0.86), ms: Math.round(performance.now() - t0), framed: false };
      });
    });
    var timeout = new Promise(function (res) {
      setTimeout(function () {
        /* احتياطي: نفس الصورة في إطار مزخرف */
        var c = document.createElement('canvas');
        c.width = SIZE; c.height = SIZE;
        var cx = c.getContext('2d');
        cx.fillStyle = '#FFF8E8'; cx.fillRect(0, 0, SIZE, SIZE);
        cx.drawImage(im, 12, 12, SIZE - 24, SIZE - 24);
        cx.lineWidth = 12; cx.strokeStyle = '#FFD34E';
        cx.strokeRect(6, 6, SIZE - 12, SIZE - 12);
        res({ dataURL: c.toDataURL('image/jpeg', 0.86), ms: Math.round(performance.now() - t0), framed: true });
      }, MAX_MS);
    });
    return Promise.race([work, timeout]);
  }

  function warm() { return getSession().catch(function () { return null; }); }
  window.Cartoon = { toImage: toImage, check: check, convert: convert, warm: warm, SIZE: SIZE, MIN_DIM: MIN_DIM, MIN_SHARP: MIN_SHARP, MAX_MS: MAX_MS };
})();
