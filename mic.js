/* عالم حمزة — «قول الحرف»: الطفل بيتكلم والتطبيق بيسمع ويتحقق
   بيستخدم Web Speech API (كروم على أندرويد). لو مش متاح، الزرار بيختفي.
   قاعدة مهمة: إحنا مش بنقول للطفل إنه غلط — بنشجعه ونقبل بعد محاولتين. */
const Mic = (function () {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var rec = null;
  var busy = false;

  function supported() { return !!SR; }

  function norm(s) {
    return String(s || '')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[إأآٱا]/g, 'ا')
      .replace(/[ىي]/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^\u0621-\u064Aa-zA-Z]/g, '')
      .toLowerCase();
  }

  /* كل الطرق اللي الطفل ممكن يقول بيها الحرف */
  var AR = {
    'ا': ['ألف', 'ألف', 'الف', 'alef', 'alif', 'a'],
    'ب': ['باء', 'با', 'ب', 'beh', 'ba', 'b'],
    'ت': ['تاء', 'تا', 'ت', 'teh', 'ta', 't'],
    'ث': ['ثاء', 'ثا', 'ث', 'theh', 'tha', 'th'],
    'ج': ['جيم', 'جي', 'ج', 'jeem', 'jim', 'j'],
    'ح': ['حاء', 'حا', 'ح', 'hah', 'haa', 'h'],
    'خ': ['خاء', 'خا', 'خ', 'khah', 'kha', 'kh'],
    'د': ['دال', 'دا', 'د', 'dal', 'd'],
    'ذ': ['ذال', 'ذا', 'ذ', 'thal', 'dhal', 'dh'],
    'ر': ['راء', 'را', 'ر', 'reh', 'ra', 'r'],
    'ز': ['زاي', 'زا', 'ز', 'zay', 'zain', 'z'],
    'س': ['سين', 'سي', 'س', 'seen', 'sin', 's'],
    'ش': ['شين', 'شي', 'ش', 'sheen', 'shin', 'sh'],
    'ص': ['صاد', 'صا', 'ص', 'sad', 'saad', 's'],
    'ض': ['ضاد', 'ضا', 'ض', 'dad', 'daad', 'd'],
    'ط': ['طاء', 'طا', 'ط', 'tah', 'taa', 't'],
    'ظ': ['ظاء', 'ظا', 'ظ', 'zah', 'zaa', 'z'],
    'ع': ['عين', 'عي', 'ع', 'ain', 'ayn'],
    'غ': ['غين', 'غي', 'غ', 'ghain', 'ghayn', 'gh'],
    'ف': ['فاء', 'فا', 'ف', 'feh', 'fa', 'f'],
    'ق': ['قاف', 'قا', 'ق', 'qaf', 'q'],
    'ك': ['كاف', 'كا', 'ك', 'kaf', 'k'],
    'ل': ['لام', 'لا', 'ل', 'lam', 'l'],
    'م': ['ميم', 'مي', 'م', 'meem', 'mim', 'm'],
    'ن': ['نون', 'نو', 'ن', 'noon', 'nun', 'n'],
    'ه': ['هاء', 'ها', 'ه', 'hah', 'ha', 'h'],
    'و': ['واو', 'وا', 'و', 'waw', 'w'],
    'ي': ['ياء', 'يا', 'ي', 'yeh', 'ya', 'y']
  };

  function variantsFor(ch) {
    if (Object.prototype.toString.call(ch) === '[object Array]') {
      var out = [];
      for (var k = 0; k < ch.length; k++) out = out.concat(variantsFor(ch[k]));
      return out;
    }
    var up = String(ch || '').toUpperCase();
    if (/^[A-Z]$/.test(up)) {
      return [up.toLowerCase(), up, up.toLowerCase() + 'h', up.toLowerCase() + 'ay', up.toLowerCase() + 'y'];
    }
    return AR[ch] || [ch];
  }

  /* هل النص المسموع فيه الحرف؟ */
  function matches(heard, ch) {
    var h = norm(heard);
    if (!h) return false;
    var vs = variantsFor(ch);
    for (var i = 0; i < vs.length; i++) {
      var v = norm(vs[i]);
      if (!v) continue;
      if (h === v) return true;
      if (v.length <= 2) { if (h.indexOf(v) >= 0) return true; }
      else if (h.indexOf(v) >= 0) return true;
    }
    return false;
  }

  function langFor(ch) {
    var c = Object.prototype.toString.call(ch) === '[object Array]' ? ch[0] : ch;
    return /^[A-Za-z]$/.test(String(c || '')) ? 'en-US' : 'ar-EG';
  }

  /* يستمع مرة واحدة ويرجّع {ok, heard, error} */
  function listen(ch, opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      if (!SR) return resolve({ ok: false, error: 'unsupported' });
      if (busy) return resolve({ ok: false, error: 'busy' });
      busy = true;
      var done = false;
      function finish(res) { if (done) return; done = true; busy = false; try { rec && rec.stop(); } catch (e) {} resolve(res); }
      try {
        rec = new SR();
        rec.lang = langFor(ch);
        rec.interimResults = true;
        rec.continuous = false;
        rec.maxAlternatives = 5;
        var heard = '';
        rec.onresult = function (ev) {
          for (var i = ev.resultIndex; i < ev.results.length; i++) {
            for (var j = 0; j < ev.results[i].length; j++) {
              var t = ev.results[i][j].transcript || '';
              heard += ' ' + t;
              if (matches(t, ch)) { finish({ ok: true, heard: t }); return; }
            }
          }
          if (opts.onHeard) opts.onHeard(heard.trim());
        };
        rec.onerror = function (ev) { finish({ ok: false, error: ev.error || 'error' }); };
        rec.onend = function () { finish({ ok: matches(heard, ch), heard: heard.trim(), error: matches(heard, ch) ? null : 'nomatch' }); };
        rec.start();
        setTimeout(function () { finish({ ok: matches(heard, ch), heard: heard.trim(), error: 'timeout' }); }, opts.timeout || 7000);
      } catch (e) { finish({ ok: false, error: 'start-failed' }); }
    });
  }

  return { supported: supported, listen: listen, matches: matches, norm: norm, variantsFor: variantsFor };
})();
window.Mic = Mic;
