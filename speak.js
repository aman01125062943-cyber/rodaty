/* عالم حمزة — النطق بالصوت: كليب مسجّل لو موجود، وإلا صوت الجهاز العربي لو موجود.
   لو مفيش صوت عربي على الجهاز: مننطقش عربي بصوت إنجليزي (بيطلع كلام مش مفهوم) — بنسيب النص مكتوب. */
(function () {
  var voices = [];
  function refresh() {
    try { voices = (window.speechSynthesis && speechSynthesis.getVoices()) || []; } catch (e) { voices = []; }
  }
  refresh();
  try { if (window.speechSynthesis) speechSynthesis.onvoiceschanged = refresh; } catch (e) {}

  function arabicVoice() {
    refresh();
    for (var i = 0; i < voices.length; i++) {
      var v = voices[i];
      if (/^ar/i.test(v.lang || '')) return v;
    }
    return null;
  }
  function hasArabic() { return !!arabicVoice(); }

  function speak(text, opts) {
    opts = opts || {};
    if (!text || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return false;
    /* لو الصوت مقفول في الإعدادات، ماننطقش */
    try { if (window.Sound && Sound.isEnabled && !Sound.isEnabled()) return false; } catch (e) {}
    var v = arabicVoice();
    if (!v) return false;                       /* مفيش صوت عربي: مانكذبش على حد */
    try {
      var u = new SpeechSynthesisUtterance(text);
      u.voice = v;
      u.lang = v.lang || 'ar-EG';
      u.rate = opts.rate || 0.92;
      u.pitch = opts.pitch || 1.05;
      if (opts.onend) u.onend = opts.onend;
      try { speechSynthesis.cancel(); } catch (e) {}
      speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  }

  window.Speak = {
    arabic: speak,
    hasArabic: hasArabic,
    voiceName: function () { var v = arabicVoice(); return v ? v.name : ''; },
    list: function () { refresh(); return voices.map(function (v) { return v.name + ' (' + v.lang + ')'; }); }
  };
})();
