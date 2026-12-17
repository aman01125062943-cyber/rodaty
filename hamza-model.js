/* عالم حمزة — محرّك شخصيات 3D إجرائي عالي الجودة (v2)
   مرجع: شيت أمين بأربع زوايا (أمامي/٣٤/جانبي/خلفي).
   المميزات: هيكل عظمي حقيقي (SkinnedMesh للدراعات) · مفصل كتف مغطّى · وش بتعبيرات
   · عينين بترمش · فم بيتحرك · شعر مجعّد بالحلاقة الجانبية · شنطة مدرسية · ظل تحت الرجلين.
   كل حاجة مبنية بكود three.js — مفيش أصول خارجية ولا خدمات. */
(function () {
  var T = window.THREE;

  /* ============================ أدوات هندسية ============================ */

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function smooth(t) { return t * t * (3 - 2 * t); }

  /* بروفايل ناعم (Catmull-Rom) لسطح الدوران */
  function smoothProfile(pts, steps) {
    var v = pts.map(function (p) { return new T.Vector3(p[0], p[1], 0); });
    var c = new T.CatmullRomCurve3(v, false, 'catmullrom', 0.5);
    var out = [], i, p;
    for (i = 0; i <= steps; i++) { p = c.getPoint(i / steps); out.push(new T.Vector2(Math.max(0.0006, p.x), p.y)); }
    return out;
  }

  /* صندوق بحواف مدوّرة (بدل الحواف الحادة) */
  function roundedBox(w, h, d, r, seg) {
    seg = seg || 6;
    var g = new T.BoxGeometry(w, h, d, seg, seg, seg);
    var pos = g.attributes.position, half = new T.Vector3(w / 2, h / 2, d / 2);
    var inner = new T.Vector3(Math.max(0.001, half.x - r), Math.max(0.001, half.y - r), Math.max(0.001, half.z - r));
    var p = new T.Vector3(), q = new T.Vector3(), dir = new T.Vector3();
    for (var i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i);
      q.set(clamp(p.x, -inner.x, inner.x), clamp(p.y, -inner.y, inner.y), clamp(p.z, -inner.z, inner.z));
      dir.subVectors(p, q);
      if (dir.lengthSq() < 1e-10) dir.set(0, p.y >= 0 ? 1 : -1, 0);
      else dir.normalize();
      pos.setXYZ(i, q.x + dir.x * r, q.y + dir.y * r, q.z + dir.z * r);
    }
    g.computeVertexNormals();
    return g;
  }

  /* أنبوب ناعم ببروفايل نصف قطر متغيّر (دراع/رجل/حزام) + أوزان سكيننج */
  function tubeGeo(profile, rings, radial, elbowT) {
    // profile: [{t:0..1, r, z}] من أعلى لأسفل، الطول 1 (يتضاعف بالـlength بعدين)
    var pos = [], nor = [], uv = [], idx = [], skinI = [], skinW = [];
    function radiusAt(t) {
      for (var i = 1; i < profile.length; i++) {
        if (t <= profile[i].t || i === profile.length - 1) {
          var a = profile[i - 1], b = profile[i];
          var k = clamp((t - a.t) / Math.max(1e-6, b.t - a.t), 0, 1);
          return { r: lerp(a.r, b.r, smooth(k)), z: lerp(a.z || 0, b.z || 0, smooth(k)) };
        }
      }
      return { r: profile[0].r, z: 0 };
    }
    var e = elbowT == null ? 0.5 : elbowT;
    for (var i = 0; i <= rings; i++) {
      var t = i / rings, rr = radiusAt(t);
      var wB = smooth(clamp((t - (e - 0.18)) / 0.36, 0, 1));
      for (var j = 0; j <= radial; j++) {
        var a = (j / radial) * Math.PI * 2;
        pos.push(Math.cos(a) * rr.r, -t, Math.sin(a) * rr.r + (rr.z || 0));
        nor.push(Math.cos(a), 0, Math.sin(a));
        uv.push(j / radial, t);
        skinI.push(0, 1, 0, 0);
        skinW.push(1 - wB, wB, 0, 0);
      }
    }
    for (var i2 = 0; i2 < rings; i2++) {
      for (var j2 = 0; j2 < radial; j2++) {
        var a1 = i2 * (radial + 1) + j2, b1 = a1 + radial + 1;
        idx.push(a1, b1, a1 + 1, b1, b1 + 1, a1 + 1);
      }
    }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(skinI, 4));
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(skinW, 4));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  /* نسيج قماش مبطّن (معينات) للبلوفر */
  function quiltTex() {
    var c = document.createElement('canvas'); c.width = c.height = 256;
    var x = c.getContext('2d');
    x.fillStyle = '#808080'; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = '#6e6e6e'; x.lineWidth = 5; x.lineCap = 'round';
    for (var i = -256; i < 512; i += 64) {
      x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 256, 256); x.stroke();
      x.beginPath(); x.moveTo(i, 256); x.lineTo(i + 256, 0); x.stroke();
    }
    x.strokeStyle = '#9a9a9a'; x.lineWidth = 2;
    for (var k = -256; k < 512; k += 64) {
      x.beginPath(); x.moveTo(k, 0); x.lineTo(k + 256, 256); x.stroke();
      x.beginPath(); x.moveTo(k, 256); x.lineTo(k + 256, 0); x.stroke();
    }
    var t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(6, 11);
    return t;
  }

  /* نسيج ورد (توب البنت) */
  function flowerTex(base) {
    var c = document.createElement('canvas'); c.width = c.height = 256;
    var x = c.getContext('2d');
    x.fillStyle = base || '#F2C43C'; x.fillRect(0, 0, 256, 256);
    function flower(cx, cy, s) {
      x.save(); x.translate(cx, cy);
      x.fillStyle = '#FFFDF6';
      for (var i = 0; i < 8; i++) {
        x.rotate(Math.PI / 4);
        x.beginPath(); x.ellipse(0, -s * 0.62, s * 0.26, s * 0.46, 0, 0, Math.PI * 2); x.fill();
      }
      x.fillStyle = '#F0A63A'; x.beginPath(); x.arc(0, 0, s * 0.30, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#E08B2A'; x.beginPath(); x.arc(0, 0, s * 0.16, 0, Math.PI * 2); x.fill();
      x.restore();
    }
    var pts = [[40, 40], [128, 24], [216, 52], [72, 128], [180, 132], [30, 210], [128, 224], [224, 200]];
    pts.forEach(function (p) { flower(p[0], p[1], 26); });
    var t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(2, 2);
    return t;
  }

  /* نسيج جوخ مضلّع (بنطلون البنت) */
  function cordTex(base) {
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var x = c.getContext('2d');
    x.fillStyle = base || '#D9A03A'; x.fillRect(0, 0, 64, 64);
    x.strokeStyle = 'rgba(0,0,0,.16)'; x.lineWidth = 2;
    for (var i = 0; i < 64; i += 8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 64); x.stroke(); }
    x.strokeStyle = 'rgba(255,255,255,.22)';
    for (var j = 4; j < 64; j += 8) { x.beginPath(); x.moveTo(j, 0); x.lineTo(j, 64); x.stroke(); }
    var t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(6, 3);
    return t;
  }

  /* ظل ناعم تحت الرجلين */
  function shadowTex() {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var x = c.getContext('2d');
    var g = x.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0, 'rgba(16,38,30,0.46)');
    g.addColorStop(0.45, 'rgba(16,38,30,0.26)');
    g.addColorStop(1, 'rgba(16,38,30,0)');
    x.fillStyle = g; x.beginPath(); x.arc(64, 64, 62, 0, Math.PI * 2); x.fill();
    return new T.CanvasTexture(c);
  }
  var SHADOW = null;

  /* ============================ مواد ============================ */
  function mats(pal) {
    function S(color, rough, extra) {
      var o = { color: color, roughness: rough == null ? 0.72 : rough, metalness: 0.0 };
      if (extra) for (var k in extra) o[k] = extra[k];
      return new T.MeshStandardMaterial(o);
    }
    var M = {
      skin: S(pal.skin, 0.62),
      skinD: S(pal.skinD, 0.66),
      lip: S(pal.lip || 0xA9605A, 0.45),
      mouth: S(0x59231F, 0.85),
      tooth: S(0xFBF6EE, 0.30),
      eyeWhite: S(0xFBF8F4, 0.16),
      iris: S(pal.iris || 0x3A2416, 0.22),
      pupil: S(0x120B07, 0.18),
      glint: new T.MeshBasicMaterial({ color: 0xFFFFFF }),
      brow: S(pal.hair, 0.85),
      hair: S(pal.hair, 0.88),
      hair2: S(pal.hair2 || pal.hair, 0.9),
      hair3: S(pal.hair3 || pal.hair2 || pal.hair, 0.92),
      top: S(pal.top, 0.85),
      topD: S(pal.topD || pal.top, 0.88),
      pants: S(pal.pants, 0.9),
      bag: S(pal.bag || 0x1F2A44, 0.78),
      bagD: S(pal.bagD || 0x18203A, 0.8),
      gold: S(0xB8893A, 0.35, { metalness: 0.45 }),
      blush: new T.MeshBasicMaterial({ color: 0xE07A6A, transparent: true, opacity: 0.16 })
    };
    if (pal.quilt) { M.top.bumpMap = quiltTex(); M.top.bumpScale = 0.0015; M.topD.bumpMap = M.top.bumpMap; M.topD.bumpScale = 0.0015; }
    if (pal.flowers) { M.top.map = flowerTex(pal.flowerBase); M.top.bumpMap = M.top.map; M.top.bumpScale = 0.0006; }
    if (pal.cord) { M.pants.map = cordTex(pal.cordBase); M.pants.bumpMap = M.pants.map; M.pants.bumpScale = 0.0012; }
    return M;
  }

  /* ============================ الراس ============================ */
  function buildHead(M, pal, R) {
    var head = new T.Group();
    var parts = {};

    /* جمجمة: كورة عالية الدقة مع تشكيل فك وخدود */
    var skullGeo = new T.SphereGeometry(R, 56, 40);
    var pos = skullGeo.attributes.position, p = new T.Vector3();
    for (var i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i);
      var ny = p.y / R;
      if (ny < 0) {                                   /* تضييق ناحية الدقن */
        var k = 1 - 0.34 * Math.pow(-ny, 1.55);
        p.x *= k; p.z *= k;
        p.y *= 0.97;
      }
      var cheek = Math.exp(-Math.pow((ny + 0.30) / 0.34, 2)) * Math.exp(-Math.pow((Math.abs(p.x) / R - 0.52) / 0.34, 2));
      if (p.z > 0) p.z += cheek * R * 0.055;          /* خدود ممتلئة */
      var chin = Math.exp(-Math.pow((ny + 0.82) / 0.16, 2));
      p.z += chin * R * 0.03;
      pos.setXYZ(i, p.x, p.y, p.z);
    }
    skullGeo.computeVertexNormals();
    var skull = new T.Mesh(skullGeo, M.skin);
    skull.scale.set(1.0, 1.03, 0.97);
    skull.castShadow = true; skull.receiveShadow = true;
    head.add(skull); parts.skull = skull;

    /* ودان */
    [-1, 1].forEach(function (s) {
      var ear = new T.Mesh(new T.SphereGeometry(R * 0.20, 20, 14), M.skinD);
      ear.position.set(s * R * 0.945, -R * 0.07, -R * 0.03);
      ear.scale.set(0.26, 0.86, 0.52);
      ear.rotation.y = s * 0.2;
      head.add(ear);
      var lobe = new T.Mesh(new T.SphereGeometry(R * 0.10, 14, 10), M.skinD);
      lobe.position.set(s * R * 0.97, -R * 0.20, -R * 0.01);
      lobe.scale.set(0.22, 0.5, 0.4);
      head.add(lobe);
    });

    /* مناخير */
    var nose = new T.Mesh(new T.SphereGeometry(R * 0.105, 20, 16), M.skin);
    nose.position.set(0, -R * 0.150, R * 0.880);
    nose.scale.set(1.12, 0.86, 0.70);
    head.add(nose);
    [-1, 1].forEach(function (s) {
      var wing = new T.Mesh(new T.SphereGeometry(R * 0.052, 14, 10), M.skinD);
      wing.position.set(s * R * 0.078, -R * 0.195, R * 0.855);
      wing.scale.set(1, 0.75, 0.6);
      head.add(wing);
    });

    /* عينين */
    parts.eyes = [];
    [-1, 1].forEach(function (s) {
      var dir = new T.Vector3(0.335 * s, 0.075, 0.94).normalize();
      var eye = new T.Group();
      eye.position.copy(dir.clone().multiplyScalar(R * 0.80));
      eye.lookAt(eye.position.clone().multiplyScalar(2));
      head.add(eye);

      var ER = R * 0.235;
      var ball = new T.Mesh(new T.SphereGeometry(ER, 30, 22), M.eyeWhite);
      ball.scale.set(1, 1, 0.94); eye.add(ball);
      var iris = new T.Mesh(new T.SphereGeometry(ER * 1.006, 26, 18, 0, Math.PI * 2, 0, 0.72), M.iris);
      iris.rotation.x = Math.PI / 2; eye.add(iris);
      var pupil = new T.Mesh(new T.SphereGeometry(ER * 1.012, 22, 16, 0, Math.PI * 2, 0, 0.38), M.pupil);
      pupil.rotation.x = Math.PI / 2; eye.add(pupil);
      var g1 = new T.Mesh(new T.SphereGeometry(ER * 0.20, 12, 10), M.glint);
      g1.position.set(-ER * 0.32, ER * 0.34, ER * 0.82); eye.add(g1);
      var g2 = new T.Mesh(new T.SphereGeometry(ER * 0.09, 10, 8), M.glint);
      g2.position.set(ER * 0.28, -ER * 0.26, ER * 0.86); eye.add(g2);

      var TH = Math.PI * 0.33;
      var lid = new T.Group(); eye.add(lid);
      var lidM = M.skin.clone(); lidM.side = T.DoubleSide;
      var lidMesh = new T.Mesh(new T.SphereGeometry(ER * 1.07, 26, 18, 0, Math.PI * 2, 0, TH), lidM);
      lid.add(lidMesh);
      var rimR = ER * 1.07 * Math.sin(TH), rimY = ER * 1.07 * Math.cos(TH);
      var lash = new T.Mesh(new T.TorusGeometry(rimR, ER * 0.070, 8, 24, Math.PI), M.brow);
      lash.rotation.x = Math.PI / 2; lash.position.y = rimY;
      lid.add(lash);
      lid.rotation.x = -0.30;
      parts.eyes.push({ grp: eye, lid: lid });

      var browPivot = new T.Group();
      browPivot.position.set(0, ER * 1.78, ER * 0.18);
      eye.add(browPivot);
      var bp = [];
      for (var b = 0; b <= 8; b++) {
        var bt = b / 8;
        bp.push(new T.Vector3(lerp(-ER * 0.86, ER * 0.86, bt) * s, Math.sin(bt * Math.PI) * ER * 0.17, 0));
      }
      var brow = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(bp), 14, ER * 0.085, 7, false), M.brow);
      brow.scale.y = 1.1;
      browPivot.add(brow);
      parts['brow' + (s < 0 ? 'L' : 'R')] = browPivot;

      var bl = new T.Mesh(new T.CircleGeometry(R * 0.115, 16), M.blush);
      var bdir = new T.Vector3(0.60 * s, -0.26, 0.75).normalize();
      bl.position.copy(bdir.multiplyScalar(R * 0.99));
      bl.lookAt(bl.position.clone().multiplyScalar(2));
      head.add(bl);
    });

    /* فم */
    var mouth = new T.Group();
    mouth.position.set(0, -R * 0.40, R * 0.900);
    head.add(mouth);
    parts.mouth = mouth;
    parts.mouthData = { w: R * 0.255, curve: 0.18, open: 0 };

    /* شعر */
    buildHair(head, M, pal, R, parts);

    parts.head = head;
    return parts;
  }

  /* ============================ الشعر ============================ */
  /* غلاف شعر بارامتري: خط شعر مموّج طبيعي (عالي من قدام، نازل على الجوانب والقفا) */
  function hairCapGeo(R, o) {
    var rings = 34, segs = 96;
    var pos = [], nor = [], uv = [], idx = [];
    function noise3(x, y, z) {
      return Math.sin(x * 6.1 + 1.3) * Math.cos(y * 5.7 - 0.7) * Math.sin(z * 5.3 + 2.4)
        + 0.45 * Math.sin(x * 12.1 + 0.4) * Math.cos(z * 10.7 - 1.1);
    }
    function thetaMax(phi) {
      var f = Math.cos(phi - Math.PI * 0.5);          /* 1 = قدّام، -1 = قفا */
      var t = (f + 1) / 2;
      var th = o.back + (o.front - o.back) * Math.pow(t, o.pow || 1.25);
      th += Math.sin(phi * 5.0 + 0.6) * 0.022 + Math.sin(phi * 9.0) * 0.012;
      return th;
    }
    for (var i = 0; i <= rings; i++) {
      var tv = i / rings;
      for (var j = 0; j <= segs; j++) {
        var phi = (j / segs) * Math.PI * 2;
        var th = tv * thetaMax(phi);
        var nx = -Math.cos(phi) * Math.sin(th), ny = Math.cos(th), nz = Math.sin(phi) * Math.sin(th);
        var n = noise3(nx * 2.2, ny * 2.2, nz * 2.2);
        var rr = R * (o.rBase + n * o.amp * (0.35 + 0.65 * tv));
        pos.push(nx * rr, ny * rr, nz * rr);
        nor.push(nx, ny, nz);
        uv.push(j / segs, tv);
      }
    }
    for (var i2 = 0; i2 < rings; i2++) {
      for (var j2 = 0; j2 < segs; j2++) {
        var a = i2 * (segs + 1) + j2, b = a + segs + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    g.userData.thetaMax = thetaMax;
    return g;
  }

  function buildHair(head, M, pal, R, parts) {
    var afro = !!pal.afro;
    var hairGroup = new T.Group();
    head.add(hairGroup);

    /* كتلة الشعر: غلاف واحد بخط شعر مموّج */
    var capGeo = hairCapGeo(R, afro
      ? { rBase: 1.10, amp: 0.15, front: Math.PI * 0.355, back: Math.PI * 0.88, pow: 1.15 }
      : { rBase: 1.024, amp: 0.028, front: Math.PI * 0.345, back: Math.PI * 0.64, pow: 1.5 });
    var capM = M.hair.clone();
    var cap = new T.Mesh(capGeo, capM);
    cap.position.y = R * 0.02;
    cap.castShadow = true;
    hairGroup.add(cap);

    /* خصلات: كرات صغيرة تعمل ملمس مجعّد حقيقي */
    var clumpGeo = new T.SphereGeometry(1, 10, 8);
    var counts = afro ? [150, 100, 70] : [96, 60, 34];
    var matsArr = [M.hair, M.hair2, M.hair3];
    var mtx = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), sc = new T.Vector3(), v = new T.Vector3();
    var seed = 11;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var mi = 0; mi < 3; mi++) {
      var n = counts[mi];
      var inst = new T.InstancedMesh(clumpGeo, matsArr[mi], n);
      var used = 0;
      for (var c = 0; c < n; c++) {
        var th = Math.acos(1 - rnd() * (afro ? 1.45 : 0.72));
        var ph = rnd() * Math.PI * 2;
        var rr = R * (afro ? 1.17 : 1.035);
        v.set(-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th)).multiplyScalar(rr);
        v.y += R * 0.02;
        if (v.y < R * 0.34) continue;                        /* مفيش خصلات تحت خط الشعر */
        if (v.z > R * (afro ? 0.40 : 0.30) && v.y < R * (afro ? 0.54 : 0.56)) continue;  /* وش نضيف */
        var s2 = R * (afro ? 0.075 : 0.048) * (0.7 + rnd() * 0.75);
        sc.set(s2, s2 * (0.75 + rnd() * 0.55), s2);
        e.set(rnd() * 3.14, rnd() * 3.14, rnd() * 3.14);
        q.setFromEuler(e);
        mtx.compose(v, q, sc);
        inst.setMatrixAt(used++, mtx);
      }
      inst.count = used;
      inst.instanceMatrix.needsUpdate = true;
      hairGroup.add(inst);
    }

    /* سوالف صغيرة عند الصدغين */
    if (!afro) {
      [-1, 1].forEach(function (s3) {
        var side = new T.Mesh(new T.SphereGeometry(R * 0.13, 16, 12), M.hair3);
        side.position.set(s3 * R * 0.855, R * 0.10, R * 0.20);
        side.scale.set(0.55, 1.15, 0.85);
        hairGroup.add(side);
      });
    }

    /* خصلات على خط الشعر تكسر الحافة المستقيمة */
    if (!afro) {
      var tm = capGeo.userData.thetaMax;
      var edgeGeo = new T.SphereGeometry(1, 8, 6);
      var edge = new T.InstancedMesh(edgeGeo, M.hair2, 120);
      var eu = 0, em = new T.Matrix4(), eq = new T.Quaternion(), ee = new T.Euler(), es = new T.Vector3(), ev = new T.Vector3();
      for (var k = 0; k < 120; k++) {
        var ph2 = (k / 120) * Math.PI * 2 + 0.03;
        var th2 = tm(ph2) * (0.93 + (k % 5) * 0.014);
        ev.set(-Math.cos(ph2) * Math.sin(th2), Math.cos(th2), Math.sin(ph2) * Math.sin(th2)).multiplyScalar(R * 1.012);
        ev.y += R * 0.02;
        var sz = R * (0.028 + (k % 3) * 0.006);
        es.set(sz, sz, sz);
        ee.set(k, k * 2, k * 3);
        eq.setFromEuler(ee);
        em.compose(ev, eq, es);
        edge.setMatrixAt(eu++, em);
      }
      edge.count = eu;
      edge.instanceMatrix.needsUpdate = true;
      hairGroup.add(edge);
    }

    if (afro) {
      var bowG = new T.Group();
      bowG.position.set(R * 0.58, R * 0.86, R * 0.34);
      bowG.rotation.set(0.2, -0.35, -0.35);
      var bowM = new T.MeshStandardMaterial({ color: 0xF08CA8, roughness: 0.55 });
      [-1, 1].forEach(function (s2) {
        var petal = new T.Mesh(new T.SphereGeometry(R * 0.19, 18, 12), bowM);
        petal.position.set(s2 * R * 0.19, 0, 0);
        petal.scale.set(1.0, 0.70, 0.40);
        petal.rotation.z = s2 * 0.35;
        bowG.add(petal);
      });
      var knot = new T.Mesh(new T.SphereGeometry(R * 0.08, 14, 10), bowM);
      bowG.add(knot);
      hairGroup.add(bowG);
    }
    parts.hairGroup = hairGroup;
  }

  window.__hamzaPart1 = { setT: function (x) { T = x; }, buildHead: buildHead, mats: mats, tubeGeo: tubeGeo, roundedBox: roundedBox, smoothProfile: smoothProfile, shadowTex: shadowTex, lerp: lerp, clamp: clamp, smooth: smooth };
})();

/* ============================ الجسم والأطراف ============================ */
(function () {
  var P = window.__hamzaPart1, T;
  function setT(THREE) { T = THREE; }

  /* الجسم: سطح دوران ناعم ببروفايل طفل */
  function buildTorso(M) {
    var chest = new T.Group();
    var prof = P.smoothProfile([
      [0.305, 1.055], [0.322, 1.10], [0.328, 1.22], [0.340, 1.38],
      [0.360, 1.55], [0.370, 1.70], [0.358, 1.83], [0.320, 1.94], [0.228, 2.02], [0.140, 2.055]
    ], 40);
    var torso = new T.Mesh(new T.LatheGeometry(prof, 44), M.top);
    torso.castShadow = true; torso.receiveShadow = true;
    chest.add(torso);

    /* حزام البنطلون + كمرة البلوفر */
    var hem = new T.Mesh(new T.TorusGeometry(0.316, 0.032, 10, 40), M.topD);
    hem.position.y = 1.085; hem.rotation.x = Math.PI / 2; chest.add(hem);
    var waist = new T.Mesh(new T.CylinderGeometry(0.308, 0.295, 0.10, 32), M.pants);
    waist.position.y = 1.045; chest.add(waist);
    /* رقبة + ياقة */
    var neck = new T.Mesh(new T.CylinderGeometry(0.115, 0.135, 0.13, 24), M.skinD);
    neck.position.y = 2.055; chest.add(neck);
    var collar = new T.Mesh(new T.TorusGeometry(0.145, 0.040, 12, 32), M.topD);
    collar.position.y = 2.055; collar.rotation.x = Math.PI / 2; chest.add(collar);
    return chest;
  }

  /* دراع: SkinnedMesh ببونين (كتف/كوع) + كف وأصابع */
  function buildArm(M, side) {
    var g = new T.Group();
    var L = 0.78;
    var profile = [
      { t: 0.00, r: 0.150 }, { t: 0.10, r: 0.143 }, { t: 0.30, r: 0.130 },
      { t: 0.50, r: 0.106 }, { t: 0.68, r: 0.099 }, { t: 0.88, r: 0.086 }, { t: 1.00, r: 0.076 }
    ];
    var geo = P.tubeGeo(profile, 30, 26, 0.52);
    geo.scale(1.07, L, 1.07);
    geo.computeVertexNormals();
    var boneA = new T.Bone(); boneA.position.set(0, 0, 0);
    var boneB = new T.Bone(); boneB.position.set(0, -L * 0.52, 0);
    boneA.add(boneB);
    var mesh = new T.SkinnedMesh(geo, M.top);
    mesh.add(boneA);
    mesh.updateMatrixWorld(true);
    mesh.bind(new T.Skeleton([boneA, boneB]));
    mesh.castShadow = true;
    g.add(mesh);
    var plug = new T.Mesh(new T.SphereGeometry(0.118, 22, 16), M.top);
    plug.position.y = -0.020;
    plug.scale.set(1, 1.02, 0.96);
    g.add(plug);

    /* كم البلوفر عند الرسغ */
    var cuff = new T.Mesh(new T.TorusGeometry(0.076, 0.024, 10, 24), M.topD);
    cuff.position.y = -L * 0.47; cuff.rotation.x = Math.PI / 2;
    boneB.add(cuff);

    /* كف */
    var hand = new T.Group();
    hand.position.y = -L * 0.48;
    boneB.add(hand);
    var palm = new T.Mesh(P.roundedBox(0.130, 0.140, 0.082, 0.034, 6), M.skin);
    palm.position.y = -0.052; palm.castShadow = true;
    hand.add(palm);
    /* أصابع (٤ + إبهام) */
    var fGeo = new T.CapsuleGeometry ? new T.CapsuleGeometry(0.022, 0.052, 4, 10) : new T.SphereGeometry(0.022, 10, 8);
    for (var f = 0; f < 4; f++) {
      var fin = new T.Mesh(fGeo, M.skin);
      fin.position.set(-0.0455 + f * 0.0303, -0.140, 0.004);
      fin.scale.set(1, 1 - Math.abs(f - 1.4) * 0.10, 1);
      fin.castShadow = true;
      hand.add(fin);
    }
    var thumb = new T.Mesh(fGeo, M.skin);
    thumb.position.set(0.058 * side * -1, -0.075, 0.020);
    thumb.rotation.z = -0.85 * side; thumb.rotation.x = 0.25;
    thumb.scale.setScalar(1.05);
    hand.add(thumb);
    g.parts = { shoulder: boneA, elbow: boneB, hand: hand, mesh: mesh };
    return g;
  }

  /* رجل: فخذ + سمانة + مفصل ركبة مغطّى + قدم حافية */
  function buildLeg(M) {
    var g = new T.Group();
    var thighGeo = P.tubeGeo([{ t: 0, r: 0.192 }, { t: 0.5, r: 0.175 }, { t: 1, r: 0.152 }], 18, 24, 1.2);
    thighGeo.scale(1, 0.44, 1); thighGeo.computeVertexNormals();
    var thigh = new T.Mesh(thighGeo, M.pants);
    thigh.position.y = 0; thigh.castShadow = true; g.add(thigh);
    var knee = new T.Mesh(new T.SphereGeometry(0.152, 22, 16), M.pants);
    knee.position.y = -0.44; knee.scale.set(1, 0.9, 1); g.add(knee);
    var shinGeo = P.tubeGeo([{ t: 0, r: 0.148 }, { t: 0.45, r: 0.127 }, { t: 0.85, r: 0.101 }, { t: 1, r: 0.093 }], 20, 24, 1.2);
    shinGeo.scale(1, 0.44, 1); shinGeo.computeVertexNormals();
    var shin = new T.Mesh(shinGeo, M.pants);
    shin.position.y = -0.435; shin.castShadow = true; g.add(shin);
    /* كاحل + قدم */
    var ankle = new T.Mesh(new T.CylinderGeometry(0.082, 0.078, 0.09, 20), M.skin);
    ankle.position.y = -0.885; g.add(ankle);
    var footG = new T.Group();
    footG.position.set(0, -0.925, 0.028);
    g.add(footG);
    var foot = new T.Mesh(new T.SphereGeometry(0.112, 24, 16), M.skin);
    foot.scale.set(0.98, 0.60, 1.72); foot.position.set(0, -0.012, 0.028);
    foot.castShadow = true; footG.add(foot);
    var heel = new T.Mesh(new T.SphereGeometry(0.085, 18, 12), M.skinD);
    heel.scale.set(1, 0.85, 0.9); heel.position.set(0, 0.0, -0.045); footG.add(heel);
    /* صوابع الرجل */
    for (var t2 = 0; t2 < 5; t2++) {
      var toe = new T.Mesh(new T.SphereGeometry(0.028 - t2 * 0.002, 10, 8), M.skin);
      toe.position.set(-0.055 + t2 * 0.028, -0.035, 0.150);
      toe.scale.set(1, 0.8, 1.2);
      footG.add(toe);
    }
    return g;
  }

  /* شنطة مدرسية: جسم مدوّر + جيوب + شرايط كتف + إبزيم ذهبي */
  function buildBag(M) {
    var bag = new T.Group();
    var body = new T.Mesh(P.roundedBox(0.44, 0.47, 0.22, 0.085, 8), M.bag);
    body.castShadow = true; bag.add(body);
    var flap = new T.Mesh(P.roundedBox(0.425, 0.17, 0.23, 0.060, 6), M.bagD);
    flap.position.set(0, 0.155, 0.002); bag.add(flap);
    var pocket = new T.Mesh(P.roundedBox(0.30, 0.19, 0.055, 0.035, 6), M.bagD);
    pocket.position.set(0, -0.10, 0.105); bag.add(pocket);
    var buckle = new T.Mesh(P.roundedBox(0.075, 0.055, 0.028, 0.012, 4), M.gold);
    buckle.position.set(0, 0.06, 0.104); bag.add(buckle);
    var tab = new T.Mesh(P.roundedBox(0.048, 0.10, 0.020, 0.010, 4), M.gold);
    tab.position.set(0, 0.015, 0.100); bag.add(tab);
    /* يد الشنطة */
    var handle = new T.Mesh(new T.TorusGeometry(0.055, 0.014, 8, 20, Math.PI), M.bagD);
    handle.position.set(0, 0.215, -0.01); handle.rotation.y = Math.PI / 2; bag.add(handle);
    return bag;
  }

  window.__hamzaPart2 = { setT: setT, buildTorso: buildTorso, buildArm: buildArm, buildLeg: buildLeg, buildBag: buildBag };
})();

/* ============================ الفم والتعبيرات والتركيب ============================ */
(function () {
  var P = window.__hamzaPart1, Q = window.__hamzaPart2, T;

  /* فم: خط شفايف علوي/سفلي + تجويف + سنان */
  function makeMouth(M, w, curve, open) {
    var grp = new T.Group();
    var N = 26, upPts = [], loPts = [];
    var c = curve * w * 0.95;
    for (var i = 0; i <= N; i++) {
      var u = -1 + 2 * i / N;
      var x = u * w;
      var yu = c * u * u;
      var gap = open * w * 0.95 * Math.pow(Math.max(0, 1 - u * u), 0.55) + 0.006;
      upPts.push(new T.Vector3(x, yu, 0.002));
      loPts.push(new T.Vector3(x, yu - gap, 0.002));
    }
    /* تجويف */
    var vp = [], vi = [];
    for (var k = 0; k <= N; k++) {
      vp.push(upPts[k].x, upPts[k].y, -0.010);
      vp.push(loPts[k].x, loPts[k].y, -0.010);
    }
    for (var k2 = 0; k2 < N; k2++) {
      var a = k2 * 2;
      vi.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    var cavGeo = new T.BufferGeometry();
    cavGeo.setAttribute('position', new T.Float32BufferAttribute(vp, 3));
    cavGeo.setIndex(vi);
    cavGeo.computeVertexNormals();
    var cav = new T.Mesh(cavGeo, M.mouth);
    cav.material.side = T.DoubleSide;
    grp.add(cav);
    /* سنان */
    if (open > 0.05) {
      var teeth = new T.Mesh(P.roundedBox(w * 1.15, open * w * 0.42 + 0.012, 0.02, 0.006, 4), M.tooth);
      teeth.position.set(0, -open * w * 0.30, -0.004);
      grp.add(teeth);
    }
    /* شفايف */
    var upLip = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(upPts), 22, w * 0.105, 10, false), M.lip);
    var loLip = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(loPts), 22, w * 0.125, 10, false), M.lip);
    upLip.scale.z = 0.75; loLip.scale.z = 0.85;
    grp.add(upLip); grp.add(loLip);
    grp.userData.loLip = loLip;
    grp.userData.cav = cav;
    return grp;
  }

  /* الحالة المستهدفة لكل تعبير */
  var EXPR = {
    neutral:  { lid: 0.10, brow: 0.00, browTilt: 0.00, curve: 0.16, open: 0.00, squint: 0.00 },
    smile:    { lid: 0.16, brow: 0.02, browTilt: 0.05, curve: 0.55, open: 0.10, squint: 0.06 },
    happy:    { lid: 0.42, brow: 0.05, browTilt: 0.10, curve: 0.85, open: 0.55, squint: 0.22 },
    sad:      { lid: 0.22, brow: -0.02, browTilt: -0.28, curve: -0.55, open: 0.04, squint: 0.00 },
    surprised:{ lid: -0.10, brow: 0.10, browTilt: 0.02, curve: 0.05, open: 0.80, squint: 0.00 },
    talk:     { lid: 0.14, brow: 0.02, browTilt: 0.03, curve: 0.30, open: 0.30, squint: 0.04 }
  };

  /* محرّك حركة ذاتي: حلقة واحدة لكل الشخصيات */
  var AUTO = [], AUTO_RAF = null, AUTO_LAST = 0;
  function autoTick() {
    var now = performance.now();
    var dt = Math.min(0.05, (now - AUTO_LAST) / 1000) || 0.016;
    AUTO_LAST = now;
    for (var i = 0; i < AUTO.length; i++) {
      if (AUTO[i] && AUTO[i].__update) AUTO[i].__update(dt, now / 1000);
    }
    AUTO_RAF = requestAnimationFrame(autoTick);
  }
  function startAuto(root) {
    if (root.__auto) return;
    root.__auto = true;
    AUTO.push(root);
    if (!AUTO_RAF) { AUTO_LAST = performance.now(); AUTO_RAF = requestAnimationFrame(autoTick); }
  }
  function stopAuto(root) {
    root.__auto = false;
    var i = AUTO.indexOf(root);
    if (i >= 0) AUTO.splice(i, 1);
  }

  function buildCharacter(THREE, opt) {
    T = THREE; P = window.__hamzaPart1; Q = window.__hamzaPart2; Q.setT(THREE); P.setT(THREE);
    opt = opt || {};
    var who = opt.who || 'hamza';
    var girl = who === 'girl';

    var pal = girl ? {
      skin: 0xC08A5F, skinD: 0xAD7A50, lip: 0xA65A55, iris: 0x2E1B10,
      hair: 0x2A1B12, hair2: 0x35211A, hair3: 0x241710,
      top: 0xF2C43C, topD: 0xE0B133, pants: 0xD9A03A, afro: true,
      flowers: true, flowerBase: '#F2C43C', cord: true, cordBase: '#D9A03A',
      bag: 0x0F4D34, bagD: 0x0B3B28
    } : {
      skin: 0xBE8A63, skinD: 0xA97A56, lip: 0xA85E55, iris: 0x3A2416,
      hair: 0x2E1E14, hair2: 0x3A2618, hair3: 0x241710,
      top: 0xD97B22, topD: 0xB8631A, pants: 0x2A3550, quilt: true,
      bag: 0x22314F, bagD: 0x1A263D
    };

    var M = P.mats(pal);
    var R = 0.50;
    var root = new T.Group();

    /* ===== الهيكل ===== */
    var hips = new T.Group(); hips.position.set(0, 1.00, 0); root.add(hips);
    var chestPivot = new T.Group(); chestPivot.position.set(0, 1.05, 0); root.add(chestPivot);
    var chest = Q.buildTorso(M); chest.position.y = -1.05; chestPivot.add(chest);
    var neck = new T.Group(); neck.position.set(0, 1.01, 0); chestPivot.add(neck);
    var headParts = P.buildHead(M, pal, R);
    var head = headParts.head; head.position.set(0, 0.475, 0); neck.add(head);

    /* ===== دراعات ===== */
    var arms = {}, shoulders = {};
    [-1, 1].forEach(function (s) {
      var side = s < 0 ? 'L' : 'R';
      var sh = new T.Group();
      sh.position.set(s * 0.315, 0.800, 0);      /* نسبة لـ chestPivot (y=1.05) → 1.855 */
      sh.rotation.z = -s * 0.085;
      chestPivot.add(sh);
      var arm = Q.buildArm(M, s);
      sh.add(arm);
      arms[side] = arm; shoulders[side] = sh;
      /* كرة كتف تغطي المفصل — ثابتة مع الجسم، مش مع الدراع */
      var cap = new T.Mesh(new T.SphereGeometry(0.192, 30, 22), M.top);
      cap.position.set(s * 0.312, 0.797, 0);
      cap.scale.set(1.0, 0.96, 1.0);
      cap.castShadow = true;
      chestPivot.add(cap);
    });

    /* ===== رجلين ===== */
    var legs = {};
    [-1, 1].forEach(function (s) {
      var side = s < 0 ? 'L' : 'R';
      var leg = Q.buildLeg(M);
      leg.position.set(s * 0.155, 0, 0);
      hips.add(leg);
      legs[side] = leg;
    });

    /* ===== شنطة مدرسية ===== */
    var bag = Q.buildBag(M);
    bag.position.set(0, 0.345, -0.425);           /* نسبة لـ chestPivot */
    bag.rotation.x = 0.05;
    chestPivot.add(bag);

    /* شرايط الشنطة فوق الكتف وعلى الصدر — ملزوقة على سطح الجسم */
    [-1, 1].forEach(function (s2) {
      var pts = [
        new T.Vector3(s2 * 0.150, 0.50, -0.31),
        new T.Vector3(s2 * 0.168, 0.72, -0.15),
        new T.Vector3(s2 * 0.180, 0.82, 0.04),
        new T.Vector3(s2 * 0.178, 0.76, 0.205),
        new T.Vector3(s2 * 0.170, 0.50, 0.318),
        new T.Vector3(s2 * 0.162, 0.38, 0.338)
      ];
      var strap = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 34, 0.021, 12, false), M.topD);
      strap.castShadow = true;
      chestPivot.add(strap);
      var clip = new T.Mesh(P.roundedBox(0.062, 0.046, 0.026, 0.012, 4), M.gold);
      clip.position.set(s2 * 0.166, 0.435, 0.338);
      chestPivot.add(clip);
    });

    /* ===== ظل تحت الرجلين ===== */
    if (!P.shadowTex._cache) P.shadowTex._cache = P.shadowTex();
    var shadow = new T.Mesh(
      new T.PlaneGeometry(1.30, 1.30),
      new T.MeshBasicMaterial({ map: P.shadowTex._cache, transparent: true, depthWrite: false, opacity: 0.95 })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, 0.004, 0.02);
    shadow.renderOrder = -1;
    root.add(shadow);

    /* ===== حالة الحركة ===== */
    var st = {
      expr: 'neutral', talking: false, mouthOpen: 0, lid: 0.10, brow: 0, tilt: 0,
      curve: 0.16, open: 0, squint: 0, blinkT: 1.2 + Math.random() * 1.4, blink: 0,
      phase: Math.random() * 6.28, waveT: -1
    };
    var mouth = makeMouth(M, headParts.mouthData.w, 0.16, 0.05);
    headParts.mouth.add(mouth);

    function setExpression(name) {
      if (!EXPR[name]) return;
      st.expr = name;
      var e = EXPR[name];
      st.curve = e.curve;
      headParts.mouth.remove(mouth);
      mouth.geometry && mouth.geometry.dispose && mouth.geometry.dispose();
      mouth = makeMouth(M, headParts.mouthData.w, e.curve, Math.max(0.06, e.open));
      headParts.mouth.add(mouth);
    }

    function setTalking(on) { st.talking = !!on; }
    function setBlink(on) { st.holdBlink = !!on; }
    function breathe(on) { st.noBreathe = !on; }
    function idle(on) { st.noIdle = !on; }
    function setColors(c) {
      c = c || {};
      if (c.shirt) { M.top.color.set(c.shirt); if (c.shirtDark) M.topD.color.set(c.shirtDark); else M.topD.color.set(c.shirt).multiplyScalar(0.86); }
      if (c.trousers) M.pants.color.set(c.trousers);
      if (c.bag) { M.bag.color.set(c.bag); M.bagD.color.set(c.bag).multiplyScalar(0.82); }
      if (c.hair) { M.hair.color.set(c.hair); M.hair2.color.set(c.hair); M.hair3.color.set(c.hair).multiplyScalar(0.85); M.brow.color.set(c.hair); }
      if (c.skin) { M.skin.color.set(c.skin); M.skinD.color.set(c.skin).multiplyScalar(0.9); }
      if (c.lip) M.lip.color.set(c.lip);
      if (c.hijab !== undefined) setHijab(c.hijab, c.hijabColor);
    }
    var hijabMesh = null;
    function setHijab(on, color) {
      if (on && !hijabMesh) {
        var HM = new T.MeshStandardMaterial({ color: color || 0x1A6446, roughness: 0.82 });
        hijabMesh = new T.Group();
        var shell = new T.Mesh(new T.SphereGeometry(R * 1.045, 44, 30, Math.PI * 0.5 + 0.72, Math.PI * 2 - 1.44, 0, Math.PI * 0.86), HM);
        shell.material.side = T.DoubleSide;
        hijabMesh.add(shell);
        var drape = new T.Mesh(new T.CylinderGeometry(R * 0.92, R * 1.16, R * 0.9, 40, 1, true), HM);
        drape.position.y = -R * 0.78; drape.material.side = T.DoubleSide;
        hijabMesh.add(drape);
        head.add(hijabMesh);
      }
      if (hijabMesh) {
        hijabMesh.visible = !!on;
        if (color && hijabMesh.children[0]) hijabMesh.children[0].material.color.set(color);
      }
      if (on && headParts.hairGroup) headParts.hairGroup.visible = false;
      else if (headParts.hairGroup) headParts.hairGroup.visible = true;
    }

    function update(dt, t) {
      var e = EXPR[st.expr] || EXPR.neutral;
      var k = Math.min(1, dt * 7);
      /* تنفّس من الكمر — الجسم بيكبر ويصغر من غير ما الرجلين تتحرك */
      var br = st.noBreathe ? 0 : Math.sin(t * 1.55 + st.phase);
      chestPivot.scale.set(1 + br * 0.006, 1 + br * 0.013, 1 + br * 0.008);
      hips.position.y = 1.00;
      if (!st.noIdle) {
      head.rotation.z = Math.sin(t * 0.85 + st.phase) * 0.028;
      head.rotation.x = Math.sin(t * 1.15 + st.phase) * 0.020;
      head.rotation.y = Math.sin(t * 0.62 + st.phase) * 0.045;
      chestPivot.rotation.z = Math.sin(t * 0.9 + st.phase) * 0.012;
      }

      /* رمشة */
      if (st.holdBlink) { st.blink = 1; st.blinkT = 1.2; }
      else {
        st.blinkT -= dt;
        if (st.blinkT <= 0) { st.blink = 1; st.blinkT = 2.2 + Math.random() * 2.4; }
      }
      st.blink = Math.max(0, st.blink - dt * 7.5);
      var lidTarget = e.lid + st.blink * 1.35;
      st.lid += (lidTarget - st.lid) * Math.min(1, k * 1.6);
      (headParts.eyes || []).forEach(function (o) { o.lid.rotation.x = -0.30 + st.lid * 1.60; });

      /* حواجب */
      st.brow += (e.brow - st.brow) * k;
      st.tilt += (e.browTilt - st.tilt) * k;
      if (headParts.browL) {
        var by = R * 0.245 * 1.32 + st.brow * 0.10;
        headParts.browL.position.y = by;
        headParts.browR.position.y = by;
        headParts.browL.rotation.z = st.tilt;
        headParts.browR.rotation.z = -st.tilt;
      }

      /* فم */
      var openT = st.talking
        ? 0.28 + 0.30 * Math.abs(Math.sin(t * 9.5)) * (0.6 + 0.4 * Math.sin(t * 3.1))
        : e.open;
      st.open += (openT - st.open) * Math.min(1, k * 2.2);
      if (mouth) {
        var cav = mouth.userData.cav;
        if (cav) cav.scale.y = 0.15 + st.open * 1.05;
        if (mouth.userData.loLip) mouth.userData.loLip.position.y = -st.open * 0.02;
        mouth.scale.setScalar(1 + st.open * 0.06);
      }

      /* تلويح */
      if (st.waveT >= 0) {
        st.waveT += dt;
        var wt = st.waveT;
        var kk = Math.min(1, wt / 0.22) * Math.min(1, Math.max(0, (1.5 - wt) / 0.22));
        var a = arms.R.parts;
        shoulders.R.rotation.z = 0.085 + kk * 1.35;
        a.elbow.rotation.z = -kk * (0.25 + 0.45 * Math.sin(wt * 15));
        if (wt > 1.5) {
          shoulders.R.rotation.z = 0.085; a.elbow.rotation.z = 0; st.waveT = -1;
        }
      } else {
        var sway = Math.sin(t * 1.4 + st.phase) * 0.02;
        shoulders.L.rotation.z = -0.085 - sway;
        shoulders.R.rotation.z = 0.085 + sway;
        arms.L.parts.elbow.rotation.z = 0.06 + Math.sin(t * 1.1) * 0.03;
        arms.R.parts.elbow.rotation.z = -0.06 - Math.sin(t * 1.1) * 0.03;
      }
    }

    function wave() { st.waveT = 0; }
    function blink() { st.blink = 1; }

    root.parts = {
      head: head, face: headParts, torso: chestPivot,
      arms: [shoulders.L, shoulders.R], elbows: [arms.L.parts.elbow, arms.R.parts.elbow],
      shoulders: shoulders, legs: legs, chest: chestPivot, bag: bag,
      shadow: shadow, hips: hips, eyes: headParts.eyes.map(function (o) { return o.lid; })
    };
    root.__update = update;
    root.rig = {
      hips: hips, spine: chestPivot, neck: neck, head: head,
      shoulderL: shoulders.L, shoulderR: shoulders.R,
      elbowL: arms.L.parts.elbow, elbowR: arms.R.parts.elbow,
      hipL: legs.L, hipR: legs.R
    };
    root.update = update;
    root.setExpression = function (n) { setExpression(n === 'talking' ? 'talk' : n); };
    root.setBlink = setBlink;
    root.breathe = breathe;
    root.idle = idle;
    root.setColors = setColors;
    root.setHijab = setHijab;
    root.M = M;
    root.update(0.016, 0);
    root.setTalking = setTalking;
    root.wave = wave;
    root.blink = blink;
    root.height = 3.05;
    root.who = who;
    root.startAuto = function () { startAuto(root); return root; };
    root.stopAuto = function () { stopAuto(root); return root; };
    if (opt.auto !== false) startAuto(root);
    return root;
  }

  window.buildCharacter = buildCharacter;
  window.buildHamza = function (THREE, opt) { return buildCharacter(THREE, opt || {}); };
  window.buildTasneem = function (THREE, opt) {
    var o = opt || {}; o.who = 'girl';
    return buildCharacter(THREE, o);
  };
})();
