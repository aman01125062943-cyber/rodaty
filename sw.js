/* عالم حمزة — أوفلاين بسيط: الملفات الأساسية بتتخزن، والصفحة بتشتغل من الكاش لو النت قطع.
   الإستراتيجية: network-first للـHTML، cache-first لبقية الملفات، ومن غير أي تدخل في طلبات /api. */
var CACHE = 'hamza-v5';
var CORE = ['./', './index.html', './manager.html', './style.css', './app.js', './curriculum.js', './data.js', './assets/img/index.js'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE).catch(function () {}); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.indexOf('/api/') >= 0) return;
  if (req.mode === 'navigate') {
    /* صفحة بعينها (manager.html) مايترجعش مكانها index.html أبدًا —
       ده اللي كان بيخلي المديرة تفتح اللوحة فتطلع واجهة الطفل. */
    var isIndex = /\/(index\.html)?$/.test(url.pathname);
    e.respondWith(fetch(req).catch(function () {
      return caches.match(req).then(function (hit) {
        if (hit) return hit;
        return isIndex ? caches.match('./index.html') : new Response('<!doctype html><meta charset="utf-8"><title>أوفلاين</title><p style="font-family:sans-serif;text-align:center;padding:40px">مفيش نت — افتح الصفحة تاني لما الشبكة ترجع.</p>', { headers: { 'content-type': 'text/html; charset=utf-8' } });
      });
    }));
    return;
  }
  var isCode = /\.(js|css|html)$/.test(url.pathname) || req.mode === 'navigate';
  /* network-first للكود والصفحة: الإصلاح يوصل على طول، والكاش بس لما النت يقطع */
  if (isCode) {
    e.respondWith(fetch(req).then(function (res) {
      try { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); } catch (err) {}
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) { return hit || caches.match('./index.html'); });
    }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) {
    if (hit) return hit;
    return fetch(req).then(function (res) {
      try { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); } catch (err) {}
      return res;
    });
  }));
});
