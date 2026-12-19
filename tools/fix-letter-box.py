import re

p = 'theme.css'
s = open(p, encoding='utf-8').read()

old = ".sa-ch{ font-family:'LetterAmiri','Amiri',serif; font-size:104px; font-weight:700; color:#4A3427; line-height:1; margin:0; width:132px; height:132px; display:flex; align-items:center; justify-content:center; background:#FFFFFF; border:3px solid #E8D3AE; border-radius:24px; box-shadow:0 5px 0 #E8D3AE }"
new = (".sa-ch{ font-family:'LetterAmiri','Amiri',serif; font-size:clamp(72px, 11vh, 96px); font-weight:700; color:#4A3427; "
       "line-height:1.5; margin:0; width:132px; min-height:132px; height:auto; padding:12px 4px 16px; box-sizing:border-box; "
       "display:flex; align-items:center; justify-content:center; overflow:visible; "
       "background:#FFFFFF; border:3px solid #E8D3AE; border-radius:24px; box-shadow:0 5px 0 #E8D3AE }")
assert old in s, 'sa-ch'
s = s.replace(old, new, 1)

# الحرف الصغير في اللوحة الجانبية كذلك
s = s.replace(".listen-step .sa-ch{ width:96px; height:96px; font-size:76px; border-radius:18px }",
              ".listen-step .sa-ch{ width:96px; min-height:96px; height:auto; font-size:clamp(52px, 8vh, 68px); line-height:1.5; padding:10px 4px 14px; border-radius:18px }", 1)
s = s.replace(".listen-step .sa-ch{ width:clamp(112px, 15vh, 140px); height:clamp(112px, 15vh, 140px); font-size:clamp(70px, 9.5vh, 92px); line-height:1.25; overflow:visible }",
              ".listen-step .sa-ch{ width:clamp(112px, 15vh, 140px); min-height:clamp(112px, 15vh, 140px); height:auto; font-size:clamp(56px, 8vh, 76px); line-height:1.5; padding:10px 4px 14px; overflow:visible }", 1)
s = s.replace("  .listen-step .sa-ch{ width:76px; height:76px; font-size:48px }",
              "  .listen-step .sa-ch{ width:76px; min-height:76px; height:auto; font-size:44px; line-height:1.5; padding:8px 3px 10px }", 1)

open(p, 'w', encoding='utf-8').write(s)
print('sa-ch fixed')
