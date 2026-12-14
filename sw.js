/* عالم حمزة — Service Worker: أوفلاين كامل */
const CACHE = 'rodaty-v212';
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
  'suraaudio.js',
  'english.js',
  'pre.js',
  'mic.js',
  'img/hamza.png',
  'img/sagda.png',
  'img/tasneem.png',
  'assets/sfx/ui-click.ogg',
  'assets/sfx/ui-nav.ogg',
  'assets/sfx/ui-star.ogg',
  'assets/sfx/ui-levelup.ogg',
  'speak.js',
  'praise.js',
  'games.js',
  'games2.js',
  'arqami.js',
  'arqami2.js',
  'mascot.js',
  'game-addend.js',
  'game-tens.js',
  'platformer.js',
  'app.js',
  'app2.js',
  'adab.js',
  'curriculum.js',
  'unlock.js',
  'quiz.js',
  'board.js',
  'usage.js',
  'game-ball.js',
  'game-sling.js',
  'game-train.js',
  'game-catch.js',
  'game-pairs.js',
  'characters.js',
  'turn.js',
  'duel.js',
  'runner.js',
  'parentgate.js',
  'breakcycle.js',
  'parentstats.js',
  'legal.js',
  'videos.js',
  'videos.json',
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

  var url = new URL(e.request.url);
  /* صوت السور من مصدره: كاش أول مرة وبعدها أوفلاين */
  if (url.host.indexOf('quranicaudio.com') > -1) {
    e.respondWith(
      caches.open('rodaty-sura-audio').then(function (c) {
        return c.match(e.request).then(function (hit) {
          if (hit) return hit;
          return fetch(e.request).then(function (res) {
            if (res && (res.status === 200 || res.type === 'opaque')) c.put(e.request, res.clone());
            return res;
          }).catch(function () {
            return new Response('', { status: 504, statusText: 'offline' });
          });
        });
      })
    );
    return;
  }
  var sameOrigin = url.origin === self.location.origin;
  /* كود التطبيق (html/css/js/json): الشبكة الأول دايمًا عشان أي تحديث يوصل من أول فتحة */
  var isCode = /\.(html|css|js|json|webmanifest)$/.test(url.pathname);

  if (e.request.mode === 'navigate' || (sameOrigin && isCode)) {
    e.respondWith(
      fetch(e.request).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
          if (hit) return hit;
          return caches.match('index.html');
        });
      })
    );
    return;
  }

  /* الأصوات والصور: الكاش الأول (كبيرة ومابتتغيرش) */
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
