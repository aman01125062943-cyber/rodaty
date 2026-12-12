/* روضتي — موديل حمزة low-poly (من صور المرجع الرسمية للحلقة الأولى EP1_S01/S03/S05)
   ألوان مأخوذة من الفريمات: بشرة #B87349 · شعر #201812 · بلوفر خردلي #D89A3C · بنطلون كحلي #2A2D3F · حافي */
if (window.THREE && !window.THREE.CapsuleGeometry) {
  window.THREE.CapsuleGeometry = function (radius, length, capSeg, radialSeg) {
    radius = radius || 1; length = length == null ? 1 : length;
    var cap = Math.max(3, Math.round(capSeg || 4)), rad = Math.max(6, Math.round(radialSeg || 12)), pts = [], i, a;
    for (i = 0; i <= cap; i++) { a = -Math.PI / 2 + (Math.PI / 2) * (i / cap); pts.push(new window.THREE.Vector2(Math.cos(a) * radius, -length / 2 + Math.sin(a) * radius)); }
    for (i = 0; i <= cap; i++) { a = (Math.PI / 2) * (i / cap); pts.push(new window.THREE.Vector2(Math.cos(a) * radius, length / 2 + Math.sin(a) * radius)); }
    return new window.THREE.LatheGeometry(pts, rad);
  };
}
(function () {
  window.buildHamza = function (THREE, opt) {
    opt = opt || {};
    var M = function (hex, rough) {
      return new THREE.MeshStandardMaterial({ color: hex, roughness: rough == null ? 0.9 : rough, metalness: 0.0 });
    };
    var SKIN = M(0xB87349), SKIN_D = M(0xA0603A), HAIR = M(0x201812, 0.75),
        SWEAT = M(0xD89A3C), SWEAT_D = M(0xC0842C), PANTS = M(0x2A2D3F), PANTS_D = M(0x232636),
        WHITE = M(0xFBF6EE, 0.35), IRIS = M(0x3A2415, 0.4), MOUTH = M(0x7A3B2E);

    var g = new THREE.Group(), parts = {};

    /* جسم: بلوفر خردلي */
    var torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.50, 0.44, 6, 16), SWEAT);
    torso.position.y = 1.60; torso.castShadow = true; g.add(torso); parts.torso = torso;
    /* حزام البنطلون */
    var waist = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.42, 0.16, 14), PANTS);
    waist.position.y = 0.94; g.add(waist);
    /* ياقة */
    var collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 8, 16), SWEAT_D);
    collar.position.y = 1.99; collar.rotation.x = Math.PI / 2; g.add(collar);

    var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.20, 12), SKIN_D);
    neck.position.y = 1.99; g.add(neck);

    /* الراس */
    var head = new THREE.Group(); head.position.y = 2.46; g.add(head); parts.head = head;
    var skull = new THREE.Mesh(new THREE.SphereGeometry(0.56, 26, 20), SKIN);
    skull.scale.set(1.0, 1.06, 0.95); skull.castShadow = true; head.add(skull);
    /* خدود */
    [-1, 1].forEach(function (s) {
      var ch = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), SKIN_D);
      ch.position.set(0.27 * s, -0.18, 0.40); ch.scale.set(1, 0.7, 0.4); head.add(ch);
    });
    /* شعر: غطا منخفض + كور كيرلي */
    var cap = new THREE.Mesh(new THREE.SphereGeometry(0.575, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.46), HAIR);
    cap.position.y = 0.06; cap.scale.set(1.0, 1.02, 0.99); head.add(cap);
    [[-0.30, 0.36, 0.34], [0.30, 0.36, 0.34], [0, 0.50, 0.26], [-0.18, 0.50, -0.24], [0.18, 0.50, -0.24],
     [0, 0.36, -0.44], [-0.46, 0.20, 0.18], [0.46, 0.20, 0.18], [-0.30, 0.42, -0.02], [0.30, 0.42, -0.02],
     [0, 0.55, 0.02]].forEach(function (c) {
      var k = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), HAIR);
      k.position.set(c[0], c[1], c[2]); head.add(k);
    });
    /* ودان */
    [-1, 1].forEach(function (s) {
      var ear = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), SKIN_D);
      ear.position.set(0.545 * s, -0.04, 0.02); ear.scale.set(0.55, 1, 0.8); head.add(ear);
    });
    /* عيون كبيرة بنية */
    parts.eyes = [];
    [-1, 1].forEach(function (s) {
      var eye = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 12), WHITE);
      eye.position.set(0.200 * s, 0.02, 0.480); eye.scale.set(1, 1.12, 0.42); head.add(eye);
      var iris = new THREE.Mesh(new THREE.SphereGeometry(0.092, 14, 12), IRIS);
      iris.position.set(0.200 * s, 0.01, 0.545); iris.scale.set(1, 1, 0.35); head.add(iris);
      var hi = new THREE.Mesh(new THREE.SphereGeometry(0.030, 8, 6), WHITE);
      hi.position.set(0.228 * s, 0.075, 0.585); head.add(hi);
      var brow = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.048, 0.07), HAIR);
      brow.position.set(0.200 * s, 0.225, 0.500); brow.rotation.z = -0.10 * s; head.add(brow);
    });
    /* مناخير وبق */
    var nose = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), SKIN_D);
    nose.position.set(0, -0.125, 0.545); nose.scale.set(1, 0.85, 0.85); head.add(nose);
    var mouth = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.020, 8, 14, Math.PI), MOUTH);
    mouth.position.set(0, -0.235, 0.500); mouth.rotation.x = Math.PI; mouth.rotation.z = Math.PI; head.add(mouth);

    /* دراعات */
    parts.arms = [];
    [-1, 1].forEach(function (s) {
      var arm = new THREE.Group();
      arm.position.set(0.455 * s, 1.82, 0);
      var sh = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), SWEAT);
      sh.position.y = 0.02; arm.add(sh);
      var up = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.28, 4, 12), SWEAT);
      up.position.y = -0.24; up.castShadow = true; arm.add(up);
      var fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.24, 4, 12), SWEAT);
      fore.position.y = -0.60; arm.add(fore);
      var hand = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), SKIN);
      hand.position.y = -0.80; hand.scale.set(1, 0.95, 0.9); hand.castShadow = true; arm.add(hand);
      arm.rotation.z = 0.14 * s;
      g.add(arm); parts.arms.push(arm);
    });

    /* رجلين حافية */
    parts.legs = [];
    [-1, 1].forEach(function (s) {
      var leg = new THREE.Group();
      leg.position.set(0.235 * s, 0.95, 0);
      var thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.20, 0.34, 4, 12), PANTS);
      thigh.position.y = -0.26; thigh.castShadow = true; leg.add(thigh);
      var shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.175, 0.30, 4, 12), PANTS);
      shin.position.y = -0.66; leg.add(shin);
      var foot = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 10), SKIN);
      foot.position.set(0, -0.90, 0.055); foot.scale.set(1, 0.58, 1.38); foot.castShadow = true; leg.add(foot);
      g.add(leg); parts.legs.push(leg);
    });

    g.parts = parts;
    g.height = 3.1;
    return g;
  };
})();
