p='home-homework.js'; s=open(p,encoding='utf-8').read()

old = """          s.insertBefore(box, s.firstChild);
          return s;
        }
      }"""
new = """          s.insertBefore(box, s.firstChild);
          /* R13: الواجب المحفوظ بيفضل ظاهر، وجنبه تحذير إن آخر تحديث فشل */
          var st0 = (KidHW.stale && KidHW.stale()) || null;
          if (st0) s.insertBefore(note(st0.reason === 'bad_code'
            ? 'الكود ده مش موجود — اتأكد من الكود أو كلّم المعلمة'
            : 'مش قادر أجيب آخر تحديث — جرّب تاني', st0.reason === 'bad_code'), s.firstChild);
          return s;
        }
      }"""
assert old in s, 'h1'; s = s.replace(old, new, 1)

old2 = """        if (!hasServer) {
          if (KidHW.fetched && KidHW.fetched()) {
            var none2 = el('div', 'hw-none', 'مفيش واجب النهاردة');
            none2.style.cssText = 'font-family:inherit;font-size:13px;font-weight:700;color:#8A7F6B;background:#FFFDF8;border:1.5px dashed #E4D8C3;border-radius:14px;padding:9px 12px;margin:0 0 10px;text-align:right';
            s.insertBefore(none2, s.firstChild);
          }
          try {
            var now2 = Date.now();
            if (!window.__hwFetchAt || now2 - window.__hwFetchAt > 60000) {
              window.__hwFetchAt = now2;
              KidHW.refresh().catch(function () {});
            }
          } catch (e) {}
        }
        return s;"""
new2 = """        if (!hasServer) {
          var st = (KidHW.stale && KidHW.stale()) || null;
          /* R15: الكود مش موجود → تحذير أحمر على الرئيسية كمان · R13: فشل تحديث → تحذير + المحفوظ يفضل
             R14: نصين مختلفين — «مفيش واجب النهاردة» (تأكيد) مقابل «الواجب لسه ما نزلش النهاردة» (لسه بنجيب) */
          if (st && st.reason === 'bad_code') s.insertBefore(note('الكود ده مش موجود — اتأكد من الكود أو كلّم المعلمة', true), s.firstChild);
          else if (st) s.insertBefore(note('مش قادر أجيب آخر تحديث — جرّب تاني', false), s.firstChild);
          else if (KidHW.fetched && KidHW.fetched()) s.insertBefore(note('مفيش واجب النهاردة', false), s.firstChild);
          else s.insertBefore(note('الواجب لسه ما نزلش النهاردة', false), s.firstChild);
          try {
            var now2 = Date.now();
            if (!window.__hwFetchAt || now2 - window.__hwFetchAt > 60000) {
              window.__hwFetchAt = now2;
              KidHW.refresh().catch(function () {});
            }
          } catch (e) {}
        }
        return s;"""
assert old2 in s, 'h2'; s = s.replace(old2, new2, 1)

# دالة السطر: عادي رمادي، أو أحمر لما الكود غلط (مع زر «جرّب تاني»)
old3 = """  var orig = App.Screens.home;"""
new3 = """  function note(text, isBad) {
    var el2 = App.el;
    var d = el2('div', isBad ? 'hw-bad' : 'hw-none', text);
    d.style.cssText = 'font-family:inherit;font-size:13px;font-weight:800;text-align:right;border-radius:14px;padding:9px 12px;margin:0 0 10px' +
      (isBad ? ';color:#B3261E;background:#FEF3F2;border:1.5px solid #E8B4AE' : ';color:#8A7F6B;background:#FFFDF8;border:1.5px dashed #E4D8C3');
    var b = el2('button', 'hw-retry', 'جرّب تاني');
    b.type = 'button';
    b.style.cssText = 'display:block;width:100%;margin-top:7px;font-family:inherit;font-size:13px;font-weight:800;background:#FFFDF8;color:#0F766E;border:1.5px solid #14B8A6;border-radius:12px;padding:7px 10px';
    b.onclick = function () {
      try { if (window.KidHW && KidHW.markStale) { } KidHW.refresh().then(function () { App.render(); }).catch(function () { App.render(); }); } catch (e) {}
    };
    if (!isBad) d.appendChild(b);
    return d;
  }

  var orig = App.Screens.home;"""
assert old3 in s, 'h3'; s = s.replace(old3, new3, 1)

# استمع لفشل التحديث كذلك
old4 = """  document.addEventListener('kidhw', function () {"""
new4 = """  document.addEventListener('kidhfault', function () {
    try {
      var h2 = location.hash || '';
      if (h2 === '#/home' || h2 === '') { if (window.App && App.render) App.render(); }
    } catch (e) {}
  });
  document.addEventListener('kidhw', function () {"""
assert old4 in s, 'h4'; s = s.replace(old4, new4, 1)
open(p,'w',encoding='utf-8').write(s)
print('home-homework patched')
