p='child-hw.js'; s=open(p,encoding='utf-8').read()

# 1) حالة «آخر تحديث فشل» + سببها (R13/R14/R15)
old = "  function fetched() { try { return !!localStorage.getItem(key('rodaty.srv.fetched')); } catch (e) { return false; } }"
new = """  function fetched() { try { return !!localStorage.getItem(key('rodaty.srv.fetched')); } catch (e) { return false; } }
  /* R13/R15: آخر محاولة تحديث فشلت ليه؟ (bad_code = الكود مش موجود · net = الشبكة/السيرفر) */
  var STALE = 'rodaty.srv.stale';
  function markStale(reason) { try { localStorage.setItem(key(STALE), JSON.stringify({ reason: reason, at: Date.now() })); } catch (e) {} }
  function clearStale() { try { localStorage.removeItem(key(STALE)); } catch (e) {} }
  function stale() { try { return JSON.parse(localStorage.getItem(key(STALE)) || 'null'); } catch (e) { return null; } }"""
assert old in s, 's1'; s = s.replace(old, new, 1)

# 2) refresh: تفرقة bad_code عن فشل الشبكة + وسم/تنضيف الحالة
old2 = """      return api('/api/parent/login', { method: 'POST', body: { code: c.kid } }).then(function (r) {
        if (r.status !== 200 || !r.json.token) throw new Error('bad_code');
        saveToken(r.json.token);
        return api('/api/kid/home', { tok: r.json.token });
      }).then(function (r) {
        if (r.status !== 200) throw new Error('home_' + r.status);
        saveVac(r.json.vacation || {});
        saveHw(r.json.homework || null);
        try { localStorage.setItem(key('rodaty.srv.fetched'), String(Date.now())); } catch (e) {}"""
new2 = """      return api('/api/parent/login', { method: 'POST', body: { code: c.kid } }).then(function (r) {
        if (r.status === 401 || r.status === 404 || (r.status !== 200 && !r.json.token)) {
          /* R15: الكود نفسه مش موجود — ده مش «مفيش واجب»، ده تحذير أحمر */
          markStale('bad_code');
          throw new Error('bad_code');
        }
        if (r.status !== 200 || !r.json.token) throw new Error('login_' + r.status);
        saveToken(r.json.token);
        return api('/api/kid/home', { tok: r.json.token });
      }).then(function (r) {
        if (r.status !== 200) throw new Error('home_' + r.status);
        saveVac(r.json.vacation || {});
        saveHw(r.json.homework || null);
        clearStale();
        try { localStorage.setItem(key('rodaty.srv.fetched'), String(Date.now())); } catch (e) {}"""
assert old2 in s, 's2'; s = s.replace(old2, new2, 1)

# 3) التقاط الفشل داخل refresh نفسه: وسم net + حدث للرئيسية
old3 = """    return api('/api/content?code=' + encodeURIComponent(c.nursery) + '&level=' + encodeURIComponent(c.level))"""
assert old3 in s, 's3'

old4 = """  function markDone(id, score, total) {"""
new4 = """  /* أي فشل في التحديث بيوسم الحالة عشان الرئيسية تقول الحقيقة (R13) */
  function refreshSafe() {
    return refresh().catch(function (e) {
      if (String(e && e.message) !== 'bad_code') markStale('net');
      try { document.dispatchEvent(new CustomEvent('kidhfault', { detail: { reason: String(e && e.message || 'net') } })); } catch (x) {}
      throw e;
    });
  }

  function markDone(id, score, total) {"""
assert old4 in s, 's4'; s = s.replace(old4, new4, 1)

# 4) التصدير
old5 = "  window.KidHW = { cfg: cfg, save: saveCfg, refresh: refresh,"
new5 = "  window.KidHW = { cfg: cfg, save: saveCfg, refresh: refreshSafe, stale: stale, markStale: markStale, clearStale: clearStale,"
assert old5 in s, 's5'; s = s.replace(old5, new5, 1)

# 5) refreshWithWarning: الرسالة تفرّق بين كود غلط وشبكة
old6 = """  function refreshWithWarning(retry) {
    return refresh().catch(function () {
      if (window.ApiError) ApiError.show('مش قادر أجيب واجب النهاردة — اتأكد من النت وجرّب تاني',
        retry === false ? null : function () { refreshWithWarning(false).then(function () { render(); }); });
      throw new Error('refresh_failed');
    });
  }"""
new6 = """  function refreshWithWarning(retry) {
    return refreshSafe().catch(function (e) {
      var bad = String(e && e.message) === 'bad_code';
      var text = bad ? 'الكود ده مش موجود — اتأكد من الكود أو كلّم المعلمة'
                     : 'مش قادر أجيب آخر تحديث — جرّب تاني';
      if (window.ApiError) ApiError.show(text,
        retry === false ? null : function () { refreshWithWarning(false).then(function () { render(); }); });
      throw new Error('refresh_failed');
    });
  }"""
assert old6 in s, 's6'; s = s.replace(old6, new6, 1)

old7 = "  try { refreshWithWarning().catch(function () {}); } catch (e) {}\n  if (document.readyState === 'complete' || document.readyState === 'interactive') setTimeout(function () { try { refresh().catch(function () {}); } catch (e) {} }, 800);"
new7 = "  try { refreshWithWarning().catch(function () {}); } catch (e) {}\n  if (document.readyState === 'complete' || document.readyState === 'interactive') setTimeout(function () { try { refreshSafe().catch(function () {}); } catch (e) {} }, 800);"
assert old7 in s, 's7'; s = s.replace(old7, new7, 1)
open(p,'w',encoding='utf-8').write(s)
print('child-hw patched')
