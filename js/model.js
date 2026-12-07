/* LOCKIN Focus Case: procedural concept model shared by the hero and the 3D explorer.
   Units are millimetres in model space; the root is scaled to metres-ish (x0.01).
   Model axes: X = width, Y = length (top of phone = +Y), Z = thickness (screen faces +Z).
   All dimensions are concept values for visualisation only, not engineering specifications. */
(function () {
  'use strict';

  var D = {
    W: 79, L: 157, R: 12,           // housing outline
    wall: 2.2, back: 1.6, top: 8.6, // wall thickness, back plate, wall top height (z)
    pW: 71.5, pL: 147.5, pR: 9.5, pT: 7.8, // phone
    cT: 1.8,                         // cover thickness
    axisX: -41.6, axisZ: 9.5, kR: 2.6, // hinge axis + knuckle radius
    pinR: 1.05
  };

  var PARTS = {
    housing: { name: 'Main housing', short: 'Housing', color: '#3a3e42',
      fn: 'Holds the smartphone and carries the hinge and latch. The back plate and walls form a shallow tray around the phone.',
      status: 'Concept. Material, wall thickness and phone fit not yet confirmed.', repl: 'Base unit, repairable' },
    cover: { name: 'Front cover', short: 'Cover', color: '#1b1d1f',
      fn: 'A rigid plate that closes over the screen, creating a physical barrier between you and the display.',
      status: 'Concept. Opens to about 120 degrees in CAD.', repl: 'Replaceable, two variants' },
    hinge: { name: 'Hinge mechanism', short: 'Hinge', color: '#55595e',
      fn: 'Interleaved knuckles on the housing and cover let the cover swing open and closed along the long edge.',
      status: 'Durability needs physical cycle testing.', repl: 'Knuckles part of housing and cover' },
    pin: { name: 'Replaceable hinge pin', short: 'Pin', color: '#c9cdd1',
      fn: 'A single pin runs through every knuckle. Pushing it out separates the cover from the housing for repair or swapping.',
      status: 'Concept. Pin material and retention method to be tested.', repl: 'Replaceable part' },
    latch: { name: 'Latch', short: 'Latch', color: '#2a2d30',
      fn: 'Proposed catch on the right-hand wall that holds the cover closed when it is pressed shut.',
      status: 'Proposed mechanism. Reliability requires physical testing.', repl: 'Replaceable part' },
    tab: { name: 'Manual release tab', short: 'Release tab', color: '#e8251a',
      fn: 'Slide to free the latch. Deliberately a small extra step: enough friction to interrupt habit, never a lock you cannot open.',
      status: 'Proposed. Safe, convenient release must be tested.', repl: 'Replaceable part' },
    phone: { name: 'Smartphone', short: 'Phone', color: '#0d0f10',
      fn: 'The user’s own phone, fitted inside the housing. LOCKIN contains no electronics in this concept.',
      status: 'Compatibility with phone models and existing cases not yet confirmed.', repl: 'User’s device' },
    window: { name: 'Call-access window', short: 'Window', color: '#9fb3c2',
      fn: 'Alternative cover with a clear window over the top of the screen, investigating whether incoming calls can stay visible.',
      status: 'Design objective. Emergency call access must be tested.', repl: 'Alternative cover variant' }
  };
  var ORDER = ['housing', 'phone', 'cover', 'pin', 'latch', 'tab'];

  function rrect(THREE, w, h, r, cx, cy) {
    cx = cx || 0; cy = cy || 0;
    var s = new THREE.Shape(), x = cx - w / 2, y = cy - h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  function rpath(THREE, w, h, r, cx, cy) {
    var s = rrect(THREE, w, h, r, cx, cy), p = new THREE.Path();
    p.setFromPoints(s.getPoints(12).reverse());
    return p;
  }
  function extrude(THREE, shape, depth, bevel) {
    var g = new THREE.ExtrudeGeometry(shape, {
      depth: depth, curveSegments: 14, bevelEnabled: !!bevel,
      bevelThickness: bevel || 0, bevelSize: bevel || 0, bevelSegments: 4
    });
    g.computeVertexNormals();
    return g;
  }

  function screenTexture(THREE) {
    var c = document.createElement('canvas'); c.width = 600; c.height = 1240;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, c.height);
    g.addColorStop(0, '#2b3238'); g.addColorStop(.55, '#15191c'); g.addColorStop(1, '#0b0c0d');
    x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = '#fff'; x.textAlign = 'center';
    x.font = '500 34px Inter, Arial'; x.fillText('Tuesday 25 November', 300, 200);
    x.font = '600 190px "Inter Tight", Arial'; x.fillText('21:47', 300, 380);
    var notes = [['Group chat', '14 new messages'], ['Video app', 'New videos from accounts you follow'], ['Game', 'Your daily reward is ready'], ['Group chat', 'Are you still awake?']];
    notes.forEach(function (n, i) {
      var y = 560 + i * 150;
      x.fillStyle = 'rgba(255,255,255,.13)';
      x.beginPath(); if (x.roundRect) x.roundRect(40, y, 520, 128, 30); else x.rect(40, y, 520, 128); x.fill();
      x.fillStyle = i % 2 ? '#e8251a' : '#6f7a83'; x.beginPath(); x.arc(100, y + 64, 26, 0, 7); x.fill();
      x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = '600 32px Inter, Arial'; x.fillText(n[0], 148, y + 54);
      x.fillStyle = 'rgba(255,255,255,.72)'; x.font = '400 28px Inter, Arial'; x.fillText(n[1], 148, y + 96);
    });
    x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); if (x.roundRect) x.roundRect(220, 1180, 160, 10, 5); else x.rect(220, 1180, 160, 10); x.fill();
    var t = new THREE.CanvasTexture(c);
    if ('colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace; else t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    return t;
  }

  function build(THREE, opts) {
    opts = opts || {};
    if (THREE.ColorManagement && 'legacyMode' in THREE.ColorManagement) THREE.ColorManagement.legacyMode = false;
    var root = new THREE.Group();          // world-oriented
    var model = new THREE.Group();         // model space (mm)
    model.scale.setScalar(0.01);
    root.add(model);
    var meshes = [];                       // pickable meshes
    var edges = [];
    var groups = {};                       // part -> group that moves on explode
    var base = {};                         // part -> base position

    function mat(part, o) {
      var m = new THREE.MeshPhysicalMaterial(Object.assign({ color: PARTS[part].color, roughness: .5, metalness: .2, clearcoat: .3, clearcoatRoughness: .4, envMapIntensity: opts.env == null ? .7 : opts.env }, o || {}));
      m.userData.base = { opacity: m.opacity, transparent: m.transparent, emissive: m.emissive.clone() };
      return m;
    }
    function add(parent, geo, material, part, owner) {
      var m = new THREE.Mesh(geo, material);
      m.castShadow = true; m.receiveShadow = true;
      m.userData.part = part; m.userData.owner = owner || part;
      parent.add(m); meshes.push(m);
      var e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), new THREE.LineBasicMaterial({ color: 0xd6ecff, transparent: true, opacity: .85, depthWrite: false }));
      e.visible = false; m.add(e); edges.push(e);
      return m;
    }
    function grp(part) {
      var g = new THREE.Group(); g.userData.part = part; model.add(g); groups[part] = g; base[part] = new THREE.Vector3(); return g;
    }

    // Housing: back plate + walls
    var gH = grp('housing');
    var mH = mat('housing', { roughness: .42, metalness: .55, clearcoat: .5 });
    var backG = extrude(THREE, rrect(THREE, D.W - 1.6, D.L - 1.6, D.R - .8), D.back - .8, .8);
    backG.translate(0, 0, -D.back + .4);
    add(gH, backG, mH, 'housing');
    var wallShape = rrect(THREE, D.W - 1.2, D.L - 1.2, D.R - .6);
    wallShape.holes.push(rpath(THREE, D.W - 2 * D.wall, D.L - 2 * D.wall, D.R - D.wall));
    var wallG = extrude(THREE, wallShape, D.top - .6, .6);
    add(gH, wallG, mH, 'housing');
    // housing hinge knuckles + leaves
    var mK = mat('hinge', { roughness: .35, metalness: .7 });
    [-48, 0, 48].forEach(function (y) {
      var k = new THREE.CylinderGeometry(D.kR, D.kR, 20, 28); // along Y
      var km = add(gH, k, mK, 'hinge', 'housing'); km.position.set(D.axisX, y, D.axisZ);
      var leaf = new THREE.BoxGeometry(3.2, 20, 5.4);
      var lm = add(gH, leaf, mK, 'hinge', 'housing'); lm.position.set(D.axisX + 1.6, y, D.axisZ - 2.6);
    });

    // Latch (catch block set into right wall)
    var gL = grp('latch');
    var mL = mat('latch', { roughness: .4, metalness: .6 });
    var latchG = extrude(THREE, rrect(THREE, 2.6, 16, 1), 4.2, .3);
    add(gL, latchG, mL, 'latch').position.set(D.W / 2 - .6, 16, 3.6);
    var lipG = new THREE.BoxGeometry(1.6, 12, 1.2);
    add(gL, lipG, mL, 'latch').position.set(D.W / 2 + .8, 16, 7);

    // Release tab (red slider on right wall, below latch)
    var gT = grp('tab');
    var mT = mat('tab', { roughness: .45, metalness: .1, clearcoat: .8 });
    var tabG = extrude(THREE, rrect(THREE, 2.6, 11, 1.2), 3.2, .4);
    add(gT, tabG, mT, 'tab').position.set(D.W / 2 + .9, -2, 2.6);
    var ribs = new THREE.BoxGeometry(.6, .8, 3.4);
    for (var i = 0; i < 4; i++) add(gT, ribs, mT, 'tab').position.set(D.W / 2 + 2.6, -5.6 + i * 2.4, 4.2);

    // Phone
    var gP = grp('phone');
    var mP = mat('phone', { roughness: .3, metalness: .8, clearcoat: 1 });
    var phoneG = extrude(THREE, rrect(THREE, D.pW - 1.6, D.pL - 1.6, D.pR - .8), D.pT - 1.6, .8);
    phoneG.translate(0, 0, .8 + .2);
    add(gP, phoneG, mP, 'phone');
    var scr = new THREE.Mesh(new THREE.ShapeGeometry(rrect(THREE, D.pW - 4, D.pL - 4, D.pR - 2), 12),
      new THREE.MeshBasicMaterial({ map: screenTexture(THREE), toneMapped: false }));
    // map UVs for the shape geometry to 0..1
    (function (g) { var p = g.attributes.position, uv = g.attributes.uv; for (var j = 0; j < p.count; j++) uv.setXY(j, (p.getX(j) / (D.pW - 4)) + .5, (p.getY(j) / (D.pL - 4)) + .5); uv.needsUpdate = true; })(scr.geometry);
    scr.position.z = D.pT + .25; scr.userData.part = 'phone'; scr.userData.owner = 'phone';
    scr.material.userData.base = { opacity: 1, transparent: false };
    gP.add(scr); meshes.push(scr);
    var camG = extrude(THREE, rrect(THREE, 20, 20, 6), .6, .3);
    var mCam = mat('phone', { color: '#202326', roughness: .25, metalness: .9 });
    add(gP, camG, mCam, 'phone').position.set(-22, 58, -.9 + .2);

    // Cover: pivots around the hinge axis. coverPivot rotates; gC moves on explode.
    var gC = grp('cover');
    var pivot = new THREE.Group(); pivot.position.set(D.axisX, 0, D.axisZ); gC.add(pivot);
    var mC = mat('cover', { roughness: .62, metalness: .1, clearcoat: .35, clearcoatRoughness: .35, envMapIntensity: .45 });
    var coverOpaqueShape = rrect(THREE, D.W - 1.2, D.L - 1.2, D.R - .6, -D.axisX, 0);
    var coverWinShape = rrect(THREE, D.W - 1.2, D.L - 1.2, D.R - .6, -D.axisX, 0);
    coverWinShape.holes.push(rpath(THREE, 50, 30, 7, -D.axisX, 52));
    function coverGeo(s) { var g = extrude(THREE, s, D.cT - .6, .3); g.translate(0, 0, -D.cT / 2 + .3 - .3 + .3); return g; }
    var coverA = add(pivot, coverGeo(coverOpaqueShape), mC, 'cover');
    var coverB = add(pivot, coverGeo(coverWinShape), mC, 'cover'); coverB.visible = false;
    var mW = mat('window', { color: '#b8cad6', roughness: .05, metalness: 0, transparent: true, opacity: .28, clearcoat: 1, clearcoatRoughness: .05 });
    mW.userData.base.opacity = .28; mW.userData.base.transparent = true;
    var paneG = extrude(THREE, rrect(THREE, 50, 30, 7, -D.axisX, 52), .8, 0);
    var pane = add(pivot, paneG, mW, 'window', 'cover'); pane.position.z = -.2; pane.visible = false; pane.castShadow = false;
    // cover knuckles + leaves
    [-24, 24].forEach(function (y) {
      var km = add(pivot, new THREE.CylinderGeometry(D.kR, D.kR, 20, 28), mK, 'hinge', 'cover'); km.position.set(0, y, 0);
      var lm = add(pivot, new THREE.BoxGeometry(4, 20, 1.6), mK, 'hinge', 'cover'); lm.position.set(2.2, y, .2);
    });
    // latch hook under the free edge of the cover
    var hook = add(pivot, new THREE.BoxGeometry(1.2, 12, 4.4), mC, 'cover');
    hook.position.set(D.W / 2 + 2.3 - D.axisX, 16, -1.3);

    // Hinge pin (runs through all knuckles)
    var gN = grp('pin');
    var mN = mat('pin', { roughness: .18, metalness: 1, clearcoat: 0 });
    var pin = add(gN, new THREE.CylinderGeometry(D.pinR, D.pinR, 117, 20), mN, 'pin'); pin.position.set(D.axisX, 0, D.axisZ);
    var head = add(gN, new THREE.CylinderGeometry(D.kR * .85, D.kR * .85, 1.4, 28), mN, 'pin'); head.position.set(D.axisX, 59.2, D.axisZ);

    // explode directions (mm, model space)
    var EX = {
      housing: new THREE.Vector3(0, 0, -26),
      phone: new THREE.Vector3(0, 0, 24),
      cover: new THREE.Vector3(0, 0, 62),
      pin: new THREE.Vector3(-22, 96, 40),
      latch: new THREE.Vector3(36, 10, 6),
      tab: new THREE.Vector3(52, -18, 0)
    };
    var cur = {}, tgt = {};
    Object.keys(EX).forEach(function (k) { cur[k] = 0; tgt[k] = 0; });
    var coverCur = 0, coverTgt = 0, hl = null, xray = false, variant = 'opaque';

    // world orientation: lying on a table, screen up
    model.rotation.x = -Math.PI / 2;

    function applyMaterials() {
      meshes.forEach(function (m) {
        var mt = m.material, b = mt.userData.base || {}, part = m.userData.part, owner = m.userData.owner;
        var on = hl && (hl === part || hl === owner && part !== 'hinge' || (hl === 'hinge' && part === 'hinge'));
        if (mt.emissive) mt.emissive.set(on ? (xray ? 0x7a1209 : 0x2a0603) : 0x000000);
        if (xray && !on) { mt.transparent = true; mt.opacity = part === 'phone' ? .12 : .16; mt.depthWrite = false; }
        else { mt.transparent = !!b.transparent; mt.opacity = b.opacity == null ? 1 : b.opacity; mt.depthWrite = !b.transparent; }
        mt.needsUpdate = true;
      });
      edges.forEach(function (e) { e.visible = xray && e.parent.visible; });
    }
    // materials are shared per part; clone per mesh so highlights are per part
    meshes.forEach(function (m) { if (m.material.userData.base) { var b = m.material.userData.base; m.material = m.material.clone(); m.material.userData.base = b; } });

    var api = {
      root: root, model: model, meshes: meshes, PARTS: PARTS, ORDER: ORDER, D: D,
      pivot: pivot,
      setCover: function (deg, now) { coverTgt = Math.max(0, Math.min(120, deg)); if (now) coverCur = coverTgt; },
      getCover: function () { return coverCur; },
      setExplode: function (t, now) { Object.keys(tgt).forEach(function (k) { tgt[k] = t; if (now) cur[k] = t; }); },
      setPartExplode: function (k, t, now) { if (k in tgt) { tgt[k] = t; if (now) cur[k] = t; } },
      getPartExplode: function (k) { return cur[k]; },
      setVariant: function (v) {
        variant = v; coverA.visible = v !== 'window'; coverB.visible = v === 'window'; pane.visible = v === 'window';
        applyMaterials();
      },
      setXray: function (b) { xray = b; applyMaterials(); },
      highlight: function (part) { hl = part; applyMaterials(); },
      partCenter: function (part) {
        var box = new THREE.Box3();
        meshes.forEach(function (m) { if (m.visible && (m.userData.part === part || (part !== 'hinge' && m.userData.owner === part && m.userData.part !== 'hinge'))) box.expandByObject(m); });
        return box.isEmpty() ? new THREE.Vector3() : box.getCenter(new THREE.Vector3());
      },
      update: function (dt) {
        var k = 1 - Math.pow(0.0009, dt);
        var moving = false;
        Object.keys(EX).forEach(function (p) {
          var d = tgt[p] - cur[p]; if (Math.abs(d) > 1e-4) { cur[p] += d * k; moving = true; } else cur[p] = tgt[p];
          var e = cur[p]; e = e * e * (3 - 2 * e);
          groups[p].position.copy(EX[p]).multiplyScalar(e);
        });
        var dc = coverTgt - coverCur; if (Math.abs(dc) > .01) { coverCur += dc * k; moving = true; } else coverCur = coverTgt;
        // cover rotates about Y axis (model); positive opens upward away from screen
        pivot.rotation.y = -coverCur * Math.PI / 180;
        return moving;
      }
    };
    api.setVariant('opaque');
    return api;
  }

  function studio(THREE, renderer, scene, opts) {
    opts = opts || {};
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace; else renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = opts.exposure || 1;
    if (THREE.RoomEnvironment) {
      var pm = new THREE.PMREMGenerator(renderer);
      scene.environment = pm.fromScene(new THREE.RoomEnvironment(), .04).texture;
      pm.dispose();
    }
    var hemi = new THREE.HemisphereLight(0xffffff, 0x222428, opts.hemi == null ? .35 : opts.hemi); scene.add(hemi);
    var key = new THREE.DirectionalLight(0xffffff, opts.key || 1.6);
    key.position.set(2.2, 4, 2.4); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); key.shadow.camera.near = .5; key.shadow.camera.far = 12;
    ['left', 'bottom'].forEach(function (s) { key.shadow.camera[s] = -2; });
    ['right', 'top'].forEach(function (s) { key.shadow.camera[s] = 2; });
    key.shadow.bias = -0.0004; key.shadow.radius = 6;
    scene.add(key);
    var rim = new THREE.DirectionalLight(0xdfe8ff, opts.rim || .9); rim.position.set(-3, 1.5, -3); scene.add(rim);
    var red = new THREE.PointLight(0xe8251a, opts.red || 0, 4); red.position.set(1.6, .4, -1); scene.add(red);
    var ground = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: opts.shadow || .45 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; scene.add(ground);
    return { key: key, rim: rim, ground: ground, red: red };
  }

  window.LOCKIN3D = { build: build, studio: studio, PARTS: PARTS, ORDER: ORDER };
})();
