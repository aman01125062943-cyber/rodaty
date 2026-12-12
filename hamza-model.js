/* روضتي — موديل حمزة low-poly (مرجع: فريمات الحلقة الأولى EP1_S01/S03/S05)
   ألوان مسحوبة من الفريمات: بشرة #B87349 · شعر #201812 · بلوفر خردلي #D89A3C · بنطلون كحلي #2A2D3F · حافي
   النسب: الرأس ~٣٠% من الطول، رجلين أطول، جسم طفل طبيعي (مش منتفخ)، شعر خصلات، عين بقزحية كبيرة وجفن. */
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
  function quiltTex(THREE) {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var x = c.getContext('2d');
    x.fillStyle = '#808080'; x.fillRect(0, 0, 128, 128);
    x.strokeStyle = '#9a9a9a'; x.lineWidth = 2; x.lineCap = 'round';
    for (var i = -128; i < 256; i += 32) {
      x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 128, 128); x.stroke();
      x.beginPath(); x.moveTo(i, 128); x.lineTo(i + 128, 0); x.stroke();
    }
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7.0, 7.0);
    return t;
  }
  window.buildHamza = function (THREE, opt) {
    opt = opt || {};
    var M = function (hex, rough) {
      return new THREE.MeshStandardMaterial({ color: hex, roughness: rough == null ? 0.9 : rough, metalness: 0.0 });
    };
    var SKIN = M(0xB87349), SKIN_D = M(0xA46742), HAIR = M(0x1D1610, 0.8),
        SWEAT = M(0xD89A3C), SWEAT_D = M(0xBE8228), PANTS = M(0x2A2D3F),
        WHITE = M(0xFBF6EE, 0.3), IRIS = M(0x4A2E17, 0.35), PUPIL = M(0x140D08, 0.3), MOUTH = M(0x7A3B2E);
    var qt = quiltTex(THREE);
    SWEAT.bumpMap = qt; SWEAT.bumpScale = 0.0009;

    var g = new THREE.Group(), parts = {};

    /* ===== جسم: بلوفر ببروفايل طفل (واسع من فوق، واقع تحت، مش بالونة) ===== */
    var prof = [[0.330, 1.02], [0.375, 1.16], [0.395, 1.38], [0.390, 1.60], [0.370, 1.78], [0.320, 1.92], [0.230, 2.00], [0.150, 2.04]];
    var pts = prof.map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    var torso = new THREE.Mesh(new THREE.LatheGeometry(pts, 26), SWEAT);
    torso.castShadow = true; torso.receiveShadow = true; g.add(torso); parts.torso = torso;

    var waist = new THREE.Mesh(new THREE.CylinderGeometry(0.345, 0.335, 0.14, 20), PANTS);
    waist.position.y = 1.00; g.add(waist);
    var hem = new THREE.Mesh(new THREE.TorusGeometry(0.332, 0.030, 8, 26), SWEAT_D);
    hem.position.y = 1.045; hem.rotation.x = Math.PI / 2; g.add(hem);
    var collar = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.045, 8, 18), SWEAT_D);
    collar.position.y = 2.055; collar.rotation.x = Math.PI / 2; g.add(collar);

    var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.15, 0.16, 14), SKIN_D);
    neck.position.y = 2.09; g.add(neck);

    /* ===== الراس ===== */
    var head = new THREE.Group(); head.position.y = 2.50; g.add(head); parts.head = head;
    var skull = new THREE.Mesh(new THREE.SphereGeometry(0.45, 30, 24), SKIN);
    skull.scale.set(1.0, 1.04, 0.97); skull.castShadow = true; head.add(skull);
    /* فك/خدود ناعمة */

    /* ===== شعر: خصلات متداخلة بأحجام مختلفة + حافة مش مستقيمة ===== */
    var cap = new THREE.Mesh(new THREE.SphereGeometry(0.465, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.40), HAIR);
    cap.position.y = 0.055; cap.scale.set(1.0, 1.05, 1.0); head.add(cap);
    var clumps = [
      [-0.30, 0.30, 0.30, 0.145], [0.30, 0.30, 0.30, 0.145], [0, 0.40, 0.26, 0.155],
      [-0.16, 0.40, -0.22, 0.13], [0.16, 0.40, -0.22, 0.13], [0, 0.30, -0.36, 0.14],
      [-0.40, 0.14, 0.20, 0.125], [0.40, 0.14, 0.20, 0.125], [-0.24, 0.34, 0.02, 0.135],
      [0.24, 0.34, 0.02, 0.135], [0, 0.44, 0.02, 0.13],
      [-0.34, 0.16, -0.10, 0.12], [0.34, 0.16, -0.10, 0.12],
      /* حافة مش مستقيمة على الجبهة */
      [-0.20, 0.20, 0.36, 0.095], [0.08, 0.235, 0.365, 0.085], [0.24, 0.18, 0.335, 0.09],
      [-0.36, 0.10, 0.26, 0.10], [0.36, 0.10, 0.26, 0.10]
    ];
    clumps.forEach(function (c) {
      var k = new THREE.Mesh(new THREE.SphereGeometry(c[3], 10, 8), HAIR);
      k.position.set(c[0], c[1], c[2]);
      k.scale.set(1, 0.85, 1); k.rotation.set(c[0] * 1.3, c[1] * 1.1, c[2] * 0.7);
      head.add(k);
    });
    /* ودان */
    [-1, 1].forEach(function (s) {
      var ear = new THREE.Mesh(new THREE.SphereGeometry(0.10, 12, 10), SKIN_D);
      ear.position.set(0.445 * s, -0.03, 0.0); ear.scale.set(0.5, 1, 0.78); head.add(ear);
    });

    /* ===== عيون: أقراص على سطح الوجه (مش كورة بارزة) — مستحيل تخرج عن الصورة الظلية ===== */
    var R = 0.45;
    [-1, 1].forEach(function (s2) {
      var dir = new THREE.Vector3(0.40 * s2, 0.06, 0.915).normalize();
      var eye = new THREE.Group();
      eye.position.copy(dir.clone().multiplyScalar(R + 0.004));
      eye.lookAt(eye.position.clone().multiplyScalar(2));
      head.add(eye);
      var sc = new THREE.Mesh(new THREE.SphereGeometry(0.105, 20, 14, 0, Math.PI*2, 0, 0.62), WHITE); sc.rotation.x = Math.PI/2; sc.position.z = -0.012; eye.add(sc);
      var ir = new THREE.Mesh(new THREE.SphereGeometry(0.072, 18, 12, 0, Math.PI*2, 0, 0.62), IRIS); ir.rotation.x = Math.PI/2; ir.position.z = -0.006; eye.add(ir);
      var pu = new THREE.Mesh(new THREE.CircleGeometry(0.036, 16), PUPIL); pu.position.z = 0.003; eye.add(pu);
      var hl = new THREE.Mesh(new THREE.CircleGeometry(0.020, 12), WHITE);
      hl.position.set(-0.026 * s2, 0.028, 0.010); eye.add(hl);
      var lash = new THREE.Mesh(new THREE.TorusGeometry(0.104, 0.014, 6, 18, Math.PI), HAIR);
      lash.position.set(0, 0.006, 0.006); eye.add(lash);
      var shade = new THREE.Mesh(new THREE.CircleGeometry(0.085, 14), SKIN_D);
      shade.position.set(0, 0.155, 0.004); shade.scale.set(1.1, 0.42, 1); eye.add(shade);
      var brow = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.034, 0.035), HAIR);
      brow.position.set(0, 0.185, 0.012); brow.rotation.z = -0.10 * s2; eye.add(brow);
    });

    /* مناخير + بق */
    var nose = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), SKIN);
    nose.position.set(0, -0.088, 0.408); nose.scale.set(1, 0.85, 0.8); head.add(nose);
    var mouth = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.020, 8, 16, Math.PI), MOUTH);
    mouth.position.set(0, -0.195, 0.375); mouth.rotation.x = Math.PI; head.add(mouth);

    /* ===== دراعات: مجسم واحد ناعم من الكتف للرسغ ===== */
    parts.arms = []; parts.elbows = [];
    [-1, 1].forEach(function (s2) {
      var arm = new THREE.Group();
      arm.position.set(0.375 * s2, 1.82, 0);
      var sh = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), SWEAT);
      sh.position.y = 0.02; sh.scale.set(1, 1, 0.95); arm.add(sh);
      var upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.128, 0.20, 6, 14), SWEAT);
      upper.position.y = -0.17; upper.castShadow = true; arm.add(upper);
      var elbow = new THREE.Group(); elbow.position.y = -0.31; arm.add(elbow);
      var fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.112, 0.20, 6, 14), SWEAT);
      fore.position.y = -0.14; fore.castShadow = true; elbow.add(fore);
      var cuff = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.026, 8, 14), SWEAT_D);
      cuff.position.y = -0.26; cuff.rotation.x = Math.PI / 2; elbow.add(cuff);
      var hand = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), SKIN);
      hand.position.y = -0.34; hand.scale.set(0.95, 1.0, 0.85); hand.castShadow = true; elbow.add(hand);
      arm.rotation.z = 0.13 * s2;
      g.add(arm); parts.arms.push(arm); parts.elbows.push(elbow);
    });

    /* ===== رجلين أطول + حافي ===== */
    parts.legs = [];
    [-1, 1].forEach(function (s) {
      var leg = new THREE.Group();
      leg.position.set(0.185 * s, 1.02, 0);
      var thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.165, 0.30, 6, 14), PANTS);
      thigh.position.y = -0.24; thigh.castShadow = true; leg.add(thigh);
      var shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.28, 6, 14), PANTS);
      shin.position.y = -0.60; leg.add(shin);
      var ankle = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.10, 0.10, 12), SKIN_D);
      ankle.position.y = -0.80; leg.add(ankle);
      var foot = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), SKIN);
      foot.position.set(0, -0.86, 0.045); foot.scale.set(1, 0.55, 1.42); foot.castShadow = true; leg.add(foot);
      g.add(leg); parts.legs.push(leg);
    });

    g.parts = parts;
    g.height = 2.96;
    return g;
  };
})();
