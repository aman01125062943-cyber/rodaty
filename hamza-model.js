/* روضتي — موديل حمزة low-poly (من صور المرجع الرسمية للحلقة الأولى)
   ألوان مأخوذة من الفريمات: بشرة #B87349 · شعر #1E1712 · بلوفر خردلي #D89A3C · بنطلون كحلي #2A2D3F
   النِسب: رأس كبير (ستايل كرتوني ٣D) ~ ٣٨% من الطول، حافي. */
/* r128 ما فيهاش CapsuleGeometry — بنعملها shim بـLatheGeometry */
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
    var flat = !!opt.flat;
    var M = function (hex, rough) {
      var m = new THREE.MeshStandardMaterial({ color: hex, roughness: rough == null ? 0.85 : rough, metalness: 0.02 });
      if (flat) m.flatShading = true;
      return m;
    };
    var SKIN = M(0xB87349), SKIN_D = M(0xA4653F), HAIR = M(0x1E1712, 0.7),
        SWEAT = M(0xD89A3C), SWEAT_D = M(0xC2862F), PANTS = M(0x2A2D3F),
        WHITE = M(0xF7F2EA, 0.5), IRIS = M(0x3B2A1E, 0.4), LIP = M(0x8E4B3A);

    var g = new THREE.Group();
    var parts = {};

    /* الجسم */
    var torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.52, 0.5, 6, 14), SWEAT);
    torso.position.y = 1.28; torso.castShadow = true; g.add(torso);
    parts.torso = torso;

    /* رقبة */
    var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.18, 10), SKIN_D);
    neck.position.y = 1.72; g.add(neck);

    /* الراس (كبير شوية زي المرجع) */
    var head = new THREE.Group();
    head.position.y = 2.28; g.add(head); parts.head = head;
    var skull = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 18), SKIN);
    skull.scale.set(1.0, 1.05, 0.96); skull.castShadow = true; head.add(skull);

    /* شعر مجعّد: غطا + كور صغيرة */
    var cap = new THREE.Mesh(new THREE.SphereGeometry(0.645, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), HAIR);
    cap.position.y = 0.03; cap.scale.set(1.0, 1.0, 0.98); head.add(cap);
    var curls = [[-0.42, 0.34, 0.30], [0.42, 0.34, 0.30], [0, 0.50, 0.34], [-0.30, 0.44, -0.34],
                 [0.30, 0.44, -0.34], [0, 0.40, -0.44], [-0.52, 0.18, 0.05], [0.52, 0.18, 0.05]];
    curls.forEach(function (c) {
      var k = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), HAIR);
      k.position.set(c[0], c[1], c[2]); head.add(k);
    });

    /* ودان */
    [-1, 1].forEach(function (s) {
      var ear = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), SKIN_D);
      ear.position.set(0.60 * s, -0.02, 0); ear.scale.set(0.6, 1, 0.8); head.add(ear);
    });

    /* عيون كبيرة (زي المرجع) */
    [-1, 1].forEach(function (s) {
      var eye = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), WHITE);
      eye.position.set(0.235 * s, 0.02, 0.50); eye.scale.set(1, 1.12, 0.55); head.add(eye);
      var iris = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 10), IRIS);
      iris.position.set(0.235 * s, 0.01, 0.565); iris.scale.set(1, 1, 0.5); head.add(iris);
      var hi = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), WHITE);
      hi.position.set(0.255 * s, 0.06, 0.60); head.add(hi);
      /* حواجب */
      var brow = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.06), HAIR);
      brow.position.set(0.235 * s, 0.235, 0.55); brow.rotation.z = -0.12 * s; head.add(brow);
    });

    /* مناخير + بق */
    var nose = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), SKIN_D);
    nose.position.set(0, -0.10, 0.60); nose.scale.set(1, 0.85, 0.9); head.add(nose);
    var mouth = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.022, 8, 14, Math.PI), LIP);
    mouth.position.set(0, -0.245, 0.55); mouth.rotation.x = Math.PI; head.add(mouth);

    /* دراعات (بلوفر + إيد) */
    parts.arms = [];
    [-1, 1].forEach(function (s) {
      var arm = new THREE.Group();
      arm.position.set(0.56 * s, 1.52, 0);
      var up = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.30, 4, 10), SWEAT);
      up.position.y = -0.20; up.castShadow = true; arm.add(up);
      var fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.26, 4, 10), SWEAT_D);
      fore.position.y = -0.56; arm.add(fore);
      var hand = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), SKIN);
      hand.position.y = -0.76; arm.add(hand);
      arm.rotation.z = 0.16 * s;
      g.add(arm); parts.arms.push(arm);
    });

    /* رجلين + رجلين حافية */
    parts.legs = [];
    [-1, 1].forEach(function (s) {
      var leg = new THREE.Group();
      leg.position.set(0.24 * s, 0.86, 0);
      var thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.34, 4, 10), PANTS);
      thigh.position.y = -0.26; thigh.castShadow = true; leg.add(thigh);
      var shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.165, 0.30, 4, 10), PANTS);
      shin.position.y = -0.66; leg.add(shin);
      var foot = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), SKIN);
      foot.position.set(0, -0.88, 0.06); foot.scale.set(1, 0.62, 1.45); leg.add(foot);
      g.add(leg); parts.legs.push(leg);
    });

    g.parts = parts;
    g.height = 2.9;
    return g;
  };
})();
