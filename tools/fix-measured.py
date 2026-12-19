import re

# ---------- ١) الحرف الكبير: قاعدة واحدة بس ----------
p = 'sections.css'
s = open(p, encoding='utf-8').read()
s = re.sub(r"\.letter-page \.sa-ch\{[^}]*\}\n?", "", s)
open(p, 'w', encoding='utf-8').write(s)

# ---------- ٢+٤+٥) لوحة المديرة + الشريط + الأزرار ----------
p = 'manager.css'
s = open(p, encoding='utf-8').read()
add = """
/* ===== إصلاحات مقاسة من اللايف ===== */
/* تاب الدروس: عمود واحد لحد ١٠٢٣px (كان ٣١٦ كارت في صف واحد على ٧٦٨) */
@media (max-width: 1023px){
  .m-list.m-lessons{
    display: flex !important;
    flex-direction: column !important;
    overflow-x: visible !important;
    max-width: 100% !important;
  }
  .m-list.m-lessons > *{ width: 100% !important; min-width: 0 !important; flex: 0 0 auto !important; }
}
/* كروت القاعات: تلف بدل ما تخرج من الشمال */
@media (max-width: 1023px){
  .m-list{ flex-wrap: wrap !important; overflow-x: visible !important; padding-inline: 0 !important; }
  .m-cls{ flex: 1 1 100% !important; min-width: 0 !important; }
}
/* الأزرار: ٤٤px في العرض والارتفاع على كل المقاسات */
.m-main button, .m-main .m-btn, .m-main .m-icon, .m-tab, .m-code-btn, .m-chip{
  min-height: 44px !important;
  min-width: 44px !important;
  height: auto !important;
}
/* لابلز الـnav ١٢px */
.m-tab, .m-tab span{ font-size: 12px !important; }
"""
s = s + add
open(p, 'w', encoding='utf-8').write(s)

# ---------- ٣) الشريط السفلي ما يغطيش آخر عنصر ----------
p = 'responsive.css'
r = open(p, encoding='utf-8').read()
r += """
/* الـnav السفلي: مساحة كفاية تحته على كل المقاسات (كان بيغطي ٥٧px على ٣٩٠) */
body:not(.in-lesson) #app{
  padding-bottom: calc(84px + env(safe-area-inset-bottom, 0px)) !important;
}
/* لابلز التابات ١٢px */
#tabs a{ font-size: 12px; }
"""
open(p, 'w', encoding='utf-8').write(r)
print('live-measured fixes applied')
