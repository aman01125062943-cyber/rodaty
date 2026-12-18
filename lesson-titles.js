/* عناوين دروس الحروف: «حرف ا» عنوان مقطوع — بيبقى «حرف الألف».
   بيغيّر العنوان الظاهر بس، والداتا نفسها زي ما هي. */
(function () {
  var NAMES = {
    'ا': 'الألف', 'أ': 'الألف', 'إ': 'الألف', 'آ': 'الألف',
    'ب': 'الباء', 'ت': 'التاء', 'ث': 'الثاء', 'ج': 'الجيم', 'ح': 'الحاء',
    'خ': 'الخاء', 'د': 'الدال', 'ذ': 'الذال', 'ر': 'الراء', 'ز': 'الزاي',
    'س': 'السين', 'ش': 'الشين', 'ص': 'الصاد', 'ض': 'الضاد', 'ط': 'الطاء',
    'ظ': 'الظاء', 'ع': 'العين', 'غ': 'الغين', 'ف': 'الفاء', 'ق': 'القاف',
    'ك': 'الكاف', 'ل': 'اللام', 'م': 'الميم', 'ن': 'النون', 'ه': 'الهاء',
    'و': 'الواو', 'ي': 'الياء', 'ى': 'الياء', 'ة': 'التاء المربوطة', 'ء': 'الهمزة'
  };
  function fix() {
    var C = (typeof CURRICULUM !== 'undefined') ? CURRICULUM : (window.CURRICULUM || []);
    var n = 0;
    C.forEach(function (lv) {
      (lv.subjects || []).forEach(function (su) {
        (su.books || []).forEach(function (bk) {
          (bk.lessons || []).forEach(function (ls) {
            var m = /^حرف\s+(\S)$/.exec(ls.title || '');
            if (m && NAMES[m[1]]) { ls.title = 'حرف ' + NAMES[m[1]]; n++; }
          });
        });
      });
    });
    try { window.__titlesFixed = n; } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fix);
  else fix();
})();
