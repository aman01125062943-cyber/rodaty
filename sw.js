/* روضتي — Service Worker: أوفلاين كامل */
const CACHE = 'rodaty-v51';
const ASSETS = [
  './',
  'index.html',
  'style.css',
  'anim.css',
  'game.css',
  'theme.css',
  'data.js',
  'icons.js',
  'audio.js',
  'voice.js',
  'letterwords.js',
  'quran.js',
  'english.js',
  'pre.js',
  'mic.js',
  'praise.js',
  'games.js',
  'games2.js',
  'arqami.js',
  'arqami2.js',
  'mascot.js',
  'game-addend.js',
  'game-tens.js',
  'app.js',
  'app2.js',
  'adab.js',
  'curriculum.js',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(ASSETS.map(function (u) {
        return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  /* التنقّل: الشبكة الأول (عشان أي تحديث يوصل من أول فتحة)، والكاش لو مفيش نت */
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () { return caches.match('index.html'); }));
    return;
  }
  /* فهرس الأصوات لازم ييجي من الشبكة الأول عشان أي كليب جديد يظهر على طول */
  if (e.request.url.indexOf('assets/sounds/index.json') >= 0) {
    e.respondWith(fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
    return;
  }
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(e.request).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match('index.html');
      });
    })
  );
});
