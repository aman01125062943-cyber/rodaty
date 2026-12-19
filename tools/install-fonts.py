import re

# 1) شيل unicode-range من كل @font-face
for p in ['sections.css', 'theme.css', 'responsive.css']:
    s = open(p, encoding='utf-8').read()
    s = s.replace(',unicode-range:U+0000-05FF,U+2000-206F', '')
    s = s.replace(';unicode-range:U+0000-05FF,U+2000-206F', '')
    s = s.replace('  unicode-range:U+0000-05FF,U+2000-206F;   /* العربي بيروح لخط النظام */\n', '')
    open(p, 'w', encoding='utf-8').write(s)

# 2) AppArabic: 400 / 600 / 700 + مدى 800-900 على ملف الـBold
p = 'sections.css'
s = open(p, encoding='utf-8').read()
s = re.sub(r"@font-face\{font-family:'AppArabic'[^}]*\}\n?", "", s)
head = (
    "@font-face{font-family:'AppArabic';src:url('assets/fonts/IBMPlexSansArabic-400.woff2') format('woff2');font-weight:400;font-display:swap}\n"
    "@font-face{font-family:'AppArabic';src:url('assets/fonts/IBMPlexSansArabic-600.woff2') format('woff2');font-weight:600;font-display:swap}\n"
    "@font-face{font-family:'AppArabic';src:url('assets/fonts/IBMPlexSansArabic-700.woff2') format('woff2');font-weight:700;font-display:swap}\n"
    "@font-face{font-family:'AppArabic';src:url('assets/fonts/IBMPlexSansArabic-700.woff2') format('woff2');font-weight:800 900;font-display:swap}\n"
)
open(p, 'w', encoding='utf-8').write(head + s)

# 3) LetterAmiri: 400 + 700
p = 'theme.css'
t = open(p, encoding='utf-8').read()
t = re.sub(r"@font-face\{font-family:'LetterAmiri'[^}]*\}\n?", "", t)
t = (
    "@font-face{font-family:'LetterAmiri';src:url('assets/fonts/Amiri-400.woff2') format('woff2');font-weight:400;font-display:swap}\n"
    "@font-face{font-family:'LetterAmiri';src:url('assets/fonts/Amiri-700.woff2') format('woff2');font-weight:700;font-display:swap}\n"
) + t
open(p, 'w', encoding='utf-8').write(t)

# 4) رجّع سلسلة صف الطفل زي ما كانت (امسح الـoverride)
p = 'responsive.css'
r = open(p, encoding='utf-8').read()
i = r.find('/* صف الطفل في «الأطفال المسجّلين»')
if i > 0:
    r = r[:i]
open(p, 'w', encoding='utf-8').write(r)

print('fonts installed, unicode-range removed')
