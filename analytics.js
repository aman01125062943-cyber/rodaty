/* عدّاد زيارات عام — من غير كوكيز ومن غير أي بيانات شخصية.
   بيتبعت طلب واحد بس لكل شاشة بتتفتح، والرقم مش بيتعرض في الواجهة.
   لو الخدمة وقعت أو الشبكة قطعت، الحاجة بتفشل في صمت ومفيش أي تأثير على التطبيق. */
(function () {
  'use strict';
  var NS = 'alamhamza';
  var ENDPOINT = 'https://abacus.jasoncameron.dev/hit/' + NS + '/';
  var BY_ROUTE = {
    '': 'home',
    'home': 'home',
    'games': 'games',
    'game': 'games',
    'videos': 'videos',
    'cert': 'cert',
    'parents': 'parents',
    'privacy': 'parents',
    'terms': 'parents'
  };

  function key() {
    var h = (location.hash || '#/home').replace(/^#\/?/, '');
    var name = h.split('?')[0].split('/')[0].toLowerCase();
    if (Object.prototype.hasOwnProperty.call(BY_ROUTE, name)) return BY_ROUTE[name];
    return 'lesson';
  }

  function hit(k) {
    try {
      fetch(ENDPOINT + k, {
        method: 'GET',
        mode: 'cors',
        cache: 'no-store',
        credentials: 'omit',
        keepalive: true,
        referrerPolicy: 'no-referrer'
      }).catch(function () {});
    } catch (e) {}
  }

  var last = null;
  function track() {
    var k = key();
    if (k === last) return;
    last = k;
    hit(k);
  }

  track();
  window.addEventListener('hashchange', track);
})();
