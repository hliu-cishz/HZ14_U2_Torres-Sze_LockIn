/* Interactive 3D explorer: rotate, zoom, explode, X-ray, hinge, guided tour, assembly challenge. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var canvas = $('exCanvas'), view = $('exView');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var THREE, renderer, scene, camera, controls, api, clock, ray, ptr;
  var active = false, ready = null, selected = null, xray = false, variant = 'opaque';
  var camTw = null, tour = -1, chal = null, hingeTimer = null;
  var HOME = { pos: [1.55, 1.75, 2.35], tgt: [0, .04, 0] };

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function init() {
    THREE = window.THREE;
    if (!THREE || !THREE.OrbitControls || !window.LOCKIN3D) { $('exLoad').innerHTML = '<span>3D could not load. Check your connection and reload the page.</span>'; return false; }
    try { renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, preserveDrawingBuffer: false }); }
    catch (e) { $('exLoad').innerHTML = '<span>Your browser does not support WebGL, so the 3D explorer cannot run.</span>'; return false; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(32, 1, .05, 60);
    window.LOCKIN3D.studio(THREE, renderer, scene, { exposure: 1.05, key: 1.8, rim: 1.1, hemi: .3, shadow: .5 });
    api = window.LOCKIN3D.build(THREE);
    scene.add(api.root);
    controls = new THREE.OrbitControls(camera, canvas);
    controls.enableDamping = true; controls.dampingFactor = .08;
    controls.minDistance = .9; controls.maxDistance = 6.5;
    controls.maxPolarAngle = Math.PI * .495;
    controls.enablePan = true; controls.screenSpacePanning = true;
    controls.rotateSpeed = .8;
    controls.addEventListener('start', function () { camTw = null; });
    controls.enableZoom = false;
    canvas.addEventListener('pointerdown', function () { controls.enableZoom = true; canvas.setAttribute('data-lenis-prevent', ''); });
    canvas.addEventListener('pointerleave', function () { controls.enableZoom = false; canvas.removeAttribute('data-lenis-prevent'); });
    canvas.addEventListener('touchstart', function (e) { if (e.touches.length > 1) controls.enableZoom = true; }, { passive: true });
    setCam(HOME, true);
    clock = new THREE.Clock();
    ray = new THREE.Raycaster(); ptr = new THREE.Vector2();
    size();
    new ResizeObserver(size).observe(view);
    bindPointer(); bindUI();
    setTimeout(function () { $('exLoad').style.opacity = 0; setTimeout(function () { $('exLoad').remove(); }, 650); }, 300);
    return true;
  }

  function size() {
    if (!renderer) return;
    var w = view.clientWidth, h = view.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = camera.aspect < .9 ? 44 : 32;
    camera.updateProjectionMatrix();
  }

  /* camera tweening */
  function setCam(c, now) {
    var to = { p: new THREE.Vector3().fromArray(c.pos), t: new THREE.Vector3().fromArray(c.tgt) };
    if (camera.aspect && camera.aspect < .9) to.p.sub(to.t).multiplyScalar(1.25).add(to.t);
    if (now || reduce) { camera.position.copy(to.p); controls.target.copy(to.t); controls.update(); camTw = null; return; }
    camTw = { fp: camera.position.clone(), ft: controls.target.clone(), tp: to.p, tt: to.t, k: 0, d: 1.4 };
  }
  function stepCam(dt) {
    if (!camTw) return;
    camTw.k = Math.min(1, camTw.k + dt / camTw.d);
    var e = camTw.k < .5 ? 4 * camTw.k ** 3 : 1 - (-2 * camTw.k + 2) ** 3 / 2;
    camera.position.lerpVectors(camTw.fp, camTw.tp, e);
    controls.target.lerpVectors(camTw.ft, camTw.tt, e);
    if (camTw.k >= 1) camTw = null;
  }

  function loop() {
    var dt = Math.min(clock.getDelta(), .05);
    api.update(dt);
    stepCam(dt);
    controls.update();
    var c = Math.round(api.getCover());
    if (c !== +$('exHinge').value && !dragging.hinge) { $('exHinge').value = c; $('exHingeOut').textContent = c + '°'; }
    renderer.render(scene, camera);
  }
  var dragging = { hinge: false };

  /* picking */
  function pick(e) {
    var r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    var hits = ray.intersectObjects(api.meshes.filter(function (m) { return m.visible; }), false);
    return hits.length ? hits[0].object : null;
  }
  function bindPointer() {
    var down = null, last = 0;
    canvas.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY }; });
    canvas.addEventListener('pointerup', function (e) {
      if (!down) return;
      var moved = Math.hypot(e.clientX - down.x, e.clientY - down.y); down = null;
      if (moved > 6) return;
      var m = pick(e);
      if (chal) { if (m) chalPick(m.userData.owner); return; }
      if (m) select(m.userData.part); else select(null);
    });
    canvas.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || down) return;
      var now = performance.now(); if (now - last < 60) return; last = now;
      canvas.style.cursor = pick(e) ? 'pointer' : '';
    });
    canvas.addEventListener('keydown', function (e) {
      var k = e.key, off = camera.position.clone().sub(controls.target), rot = 0;
      if (k === 'ArrowLeft') rot = -.15; else if (k === 'ArrowRight') rot = .15;
      else if (k === '+' || k === '=') off.multiplyScalar(.9); else if (k === '-') off.multiplyScalar(1.1);
      else if (k === 'ArrowUp' || k === 'ArrowDown') { var sph = new THREE.Spherical().setFromVector3(off); sph.phi = Math.min(Math.PI * .49, Math.max(.15, sph.phi + (k === 'ArrowUp' ? -.1 : .1))); off.setFromSpherical(sph); }
      else return;
      e.preventDefault(); camTw = null;
      if (rot) off.applyAxisAngle(new THREE.Vector3(0, 1, 0), rot);
      camera.position.copy(controls.target).add(off);
    });
  }

  /* selection + info */
  var P = window.LOCKIN3D ? window.LOCKIN3D.PARTS : {};
  function select(part, quiet) {
    selected = part;
    api.highlight(part);
    document.querySelectorAll('#exParts button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.p === part)); });
    var info = $('exInfo');
    if (!part) { info.innerHTML = '<h3>Select a component</h3><p>Choose a part from the list or click it in the model to see what it does and how far it has been developed.</p>'; return; }
    if (part === 'window' && variant !== 'window') setVariant('window');
    var d = P[part];
    info.innerHTML = '<h3>' + esc(d.name) + '</h3><p>' + esc(d.fn) + '</p><dl><dt>Status</dt><dd>' + esc(d.status) + '</dd><dt>Repair</dt><dd>' + esc(d.repl) + '</dd></dl>';
    if (!quiet && !reduce) {
      var c = api.partCenter(part), off = camera.position.clone().sub(controls.target);
      camTw = { fp: camera.position.clone(), ft: controls.target.clone(), tp: c.clone().add(off.setLength(Math.min(off.length(), 2.6))), tt: c, k: 0, d: 1 };
    }
  }

  function setVariant(v) {
    variant = v; api.setVariant(v);
    document.querySelectorAll('#exVar button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === v)); });
  }
  function setXray(on) {
    xray = on; api.setXray(on);
    document.querySelectorAll('#exMode button').forEach(function (b) { b.setAttribute('aria-pressed', String((b.dataset.m === 'xray') === on)); });
  }
  function setExplode(t) { api.setExplode(t); $('exExplode').value = Math.round(t * 100); $('exExplodeOut').textContent = Math.round(t * 100) + '%'; }
  function setHinge(a) { api.setCover(a); $('exHinge').value = a; $('exHingeOut').textContent = Math.round(a) + '°'; }

  /* guided tour */
  var TOUR = [
    { t: 'The LOCKIN Focus Case', d: 'A thin housing for your phone with a hinged front cover. This is a concept model; dimensions and materials are not final.', cam: HOME, ex: 0, a: 0, v: 'opaque', hl: null },
    { t: 'The front cover', d: 'A rigid plate swings over the screen. In CAD it opens to about 120°.', cam: { pos: [-1.7, 1.5, 1.6], tgt: [-.1, .25, 0] }, ex: 0, a: 120, v: 'opaque', hl: 'cover' },
    { t: 'Replaceable hinge pin', d: 'One pin runs through every knuckle. Slide it out and the cover comes off for repair or replacement.', cam: { pos: [-2.5, 1.55, .9], tgt: [-.3, .25, -.35] }, ex: { pin: .75 }, a: 25, v: 'opaque', hl: 'pin' },
    { t: 'Latch and release tab', d: 'A catch on the right wall holds the cover shut. The red tab slides to free it: friction, not a lock.', cam: { pos: [1.35, .45, .55], tgt: [.38, .05, .02] }, ex: 0, a: 0, v: 'opaque', hl: 'tab' },
    { t: 'Call-access window', d: 'An alternative cover with a clear window at the top, to investigate whether incoming calls can stay visible. Not yet tested.', cam: { pos: [.3, 2.2, 1.3], tgt: [0, 0, -.2] }, ex: 0, a: 0, v: 'window', hl: 'window' },
    { t: 'Your phone, unchanged', d: 'The phone sits in the housing. This concept has no electronics and does not connect to the app.', cam: { pos: [1.25, 1.7, 1.75], tgt: [0, .15, 0] }, ex: 0, a: 120, v: 'opaque', hl: 'phone', xr: false },
    { t: 'Exploded assembly', d: 'Six parts, each replaceable on its own. That is the basis of the circular model.', cam: { pos: [2.1, 2.1, 2.7], tgt: [0, .25, 0] }, ex: 1, a: 0, v: 'opaque', hl: null }
  ];
  function showTour(i) {
    tour = i;
    var s = TOUR[i];
    setVariant(s.v); setHinge(s.a); setXray(!!s.xr);
    if (typeof s.ex === 'number') setExplode(s.ex);
    else { setExplode(0); Object.keys(s.ex).forEach(function (k) { api.setPartExplode(k, s.ex[k]); }); }
    select(s.hl, true);
    setCam(s.cam);
    var cap = $('exCap');
    cap.innerHTML = '<span class="small mute">Step ' + (i + 1) + ' of ' + TOUR.length + '</span><b>' + esc(s.t) + '</b>' + esc(s.d) +
      '<div class="actions"><button class="btn" type="button" data-t="prev" style="color:#eef0f2"' + (i === 0 ? ' disabled' : '') + '><span>Back</span></button>' +
      '<button class="btn red" type="button" data-t="next"><span>' + (i === TOUR.length - 1 ? 'Finish' : 'Next') + '</span></button>' +
      '<button class="link" type="button" data-t="exit" style="background:none;border:0;border-bottom:1px solid;color:#eef0f2;cursor:pointer;padding:0 0 2px">Exit tour</button></div>';
    cap.classList.add('on');
    $('exHint').style.display = 'none';
  }
  function endTour() { tour = -1; $('exCap').classList.remove('on'); $('exHint').style.display = ''; setExplode(0); setHinge(0); select(null, true); setCam(HOME); }

  /* assembly challenge */
  var ORDER = window.LOCKIN3D ? window.LOCKIN3D.ORDER : [];
  function startChal() {
    if (tour >= 0) endTour();
    clearInterval(hingeTimer);
    setXray(false); setVariant('opaque'); setHinge(0); select(null, true);
    ORDER.forEach(function (k) { api.setPartExplode(k, 1.45); });
    $('exExplode').value = 100; $('exExplodeOut').textContent = '—';
    chal = { i: 0, miss: 0, t0: performance.now(), msg: 'Click the part that goes first.' };
    setCam({ pos: [2.3, 2.5, 3.1], tgt: [0, .3, 0] });
    renderChal();
  }
  function renderChal() {
    var el = $('chal');
    if (!chal) { el.classList.remove('on'); el.innerHTML = ''; return; }
    var list = ORDER.map(function (k, i) {
      var cls = i < chal.i ? 'ok' : i === chal.i ? 'now' : '';
      return '<li class="' + cls + '">' + (i < chal.i ? esc(P[k].name) : i === chal.i ? 'Next part?' : '?') + '</li>';
    }).join('');
    var done = chal.i >= ORDER.length;
    var secs = ((chal.end || performance.now()) - chal.t0) / 1000;
    el.innerHTML = '<b>' + (done ? 'Assembled' : 'Assembly challenge') + '</b><p class="small" style="margin:6px 0 0">' + esc(chal.msg) + '</p><ol>' + list + '</ol>' +
      '<p class="small mute" style="margin:10px 0 0">' + (done ? 'Time ' + secs.toFixed(1) + ' s, ' + chal.miss + (chal.miss === 1 ? ' wrong pick.' : ' wrong picks.') : 'Wrong picks: ' + chal.miss) + '</p>' +
      '<div class="actions" style="margin-top:12px"><button class="btn" type="button" id="chalAgain" style="color:#eef0f2;min-height:40px;font-size:14px"><span>' + (done ? 'Play again' : 'Restart') + '</span></button><button class="link" type="button" id="chalExit" style="background:none;border:0;border-bottom:1px solid;color:#eef0f2;cursor:pointer;padding:0 0 2px;font-size:14px">Exit</button></div>';
    el.classList.add('on');
    $('chalAgain').onclick = startChal;
    $('chalExit').onclick = endChal;
  }
  function chalPick(owner) {
    if (!chal || chal.i >= ORDER.length) return;
    var want = ORDER[chal.i];
    if (owner === 'hinge') owner = null;
    if (owner === want) {
      api.setPartExplode(want, 0);
      chal.i++;
      if (chal.i >= ORDER.length) { chal.end = performance.now(); chal.msg = 'Every part is back in place.'; setCam(HOME); }
      else chal.msg = 'Correct: ' + P[want].name + '. What goes on next?';
    } else if (owner && ORDER.indexOf(owner) < chal.i) {
      chal.msg = P[owner].name + ' is already in place.';
    } else {
      chal.miss++;
      chal.msg = owner ? 'Not yet. The ' + P[owner].name.toLowerCase() + ' needs another part fitted first.' : 'Click one of the floating parts.';
    }
    renderChal();
  }
  function endChal() { chal = null; renderChal(); setExplode(0); setCam(HOME); }

  function bindUI() {
    $('exParts').innerHTML = Object.keys(P).map(function (k) {
      return '<li><button type="button" data-p="' + k + '" aria-pressed="false"><i style="background:' + P[k].color + ';box-shadow:inset 0 0 0 1px rgba(255,255,255,.25)"></i>' + esc(P[k].name) + '<span>' + esc(P[k].short) + '</span></button></li>';
    }).join('');
    $('exParts').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (chal) { chalPick(b.dataset.p); return; }
      select(selected === b.dataset.p ? null : b.dataset.p);
    });
    $('exMode').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setXray(b.dataset.m === 'xray'); });
    $('exVar').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setVariant(b.dataset.v); });
    $('exExplode').addEventListener('input', function (e) { if (chal) endChal(); setExplode(e.target.value / 100); });
    var h = $('exHinge');
    h.addEventListener('pointerdown', function () { dragging.hinge = true; });
    window.addEventListener('pointerup', function () { dragging.hinge = false; });
    h.addEventListener('input', function (e) { clearInterval(hingeTimer); dragging.hinge = true; setHinge(+e.target.value); });
    h.addEventListener('change', function () { dragging.hinge = false; });
    $('exAnim').addEventListener('click', function () {
      clearInterval(hingeTimer);
      var open = api.getCover() < 60;
      setHinge(open ? 120 : 0);
      hingeTimer = setTimeout(function () { setHinge(open ? 0 : 120); }, reduce ? 50 : 2200);
    });
    $('exReset').addEventListener('click', function () { setCam(HOME); });
    $('exTour').addEventListener('click', function () { if (chal) endChal(); showTour(0); });
    $('exChal').addEventListener('click', startChal);
    $('exCap').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.t === 'next') { if (tour < TOUR.length - 1) showTour(tour + 1); else endTour(); }
      else if (b.dataset.t === 'prev' && tour > 0) showTour(tour - 1);
      else if (b.dataset.t === 'exit') endTour();
    });
  }

  function run() { renderer.setAnimationLoop(active && !document.hidden ? loop : null); }
  document.addEventListener('visibilitychange', function () { if (ready) run(); });

  window.LK_EXPLORER = {
    show: function () {
      active = true;
      if (ready === null) ready = init();
      if (!ready) return;
      clock.getDelta(); size(); run();
    },
    hide: function () { active = false; if (ready) run(); }
  };
})();
