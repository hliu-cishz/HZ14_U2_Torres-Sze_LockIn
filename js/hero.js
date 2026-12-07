/* Home hero: cinematic render of the Focus Case. The cover closes as the visitor scrolls. */
(function () {
  'use strict';
  var canvas = document.getElementById('heroCanvas');
  var hero = document.getElementById('hero');
  var angleEl = document.getElementById('heroAngle');
  var bar = document.getElementById('heroBar');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var running = false, inView = true, active = false;
  var api = null, renderer, scene, camera, clock, mouse = { x: 0, y: 0 }, sm = { x: 0, y: 0 }, prog = 0, lastLabel = '', introT = -1, INTRO = 2.2;

  function fallback() {
    var stage = canvas.parentNode, d = document.createElement('div');
    d.className = 'hero-fallback';
    d.innerHTML = '<svg class="drawing" viewBox="0 0 520 470" style="width:min(70vw,420px);color:#cfd5da" aria-hidden="true">' + window.LK_DRAW.front({ dark: true }) + '</svg>';
    canvas.replaceWith(d);
    stage.classList.add('nogl');
  }

  function floorGlow(THREE) {
    var c = document.createElement('canvas'); c.width = c.height = 256;
    var x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(58,63,68,.55)'); g.addColorStop(.4, 'rgba(34,37,40,.25)'); g.addColorStop(1, 'rgba(11,12,13,0)');
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    var m = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = -0.03;
    return m;
  }

  function init() {
    if (!window.THREE || !window.LOCKIN3D) { fallback(); return false; }
    var THREE = window.THREE;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch (e) { fallback(); return false; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x0b0c0d, 1);
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0b0c0d, 4, 9);
    camera = new THREE.PerspectiveCamera(30, 1, .1, 50);
    window.LOCKIN3D.studio(THREE, renderer, scene, { exposure: .95, key: 2.1, rim: 1.5, hemi: .12, red: .3, shadow: .6 });
    scene.add(floorGlow(THREE));
    api = window.LOCKIN3D.build(THREE);
    api.setCover(120, true);
    scene.add(api.root);
    clock = new THREE.Clock();
    size();
    new ResizeObserver(size).observe(canvas.parentNode);
    window.addEventListener('pointermove', function (e) {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
    new IntersectionObserver(function (en) { inView = en[0].isIntersecting; tick(); }).observe(hero);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return true;
  }

  function size() {
    if (!renderer) return;
    var w = canvas.parentNode.clientWidth, h = canvas.parentNode.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    var wide = camera.aspect > 1.15;
    var k = wide ? Math.max(1, 1.55 / camera.aspect) : 1;
    camera.fov = wide ? 26 : 36;
    if (!wide) k = Math.max(1, .62 / camera.aspect) * 1.0;
    camera.position.set(wide ? 0 : -.35, (wide ? 2.6 : 3.3) * k, (wide ? 3.0 : 3.0) * k);
    camera.lookAt(wide ? -.55 : -.35, 0, wide ? .3 : .85);
    camera.updateProjectionMatrix();
  }

  function onScroll() {
    var r = hero.getBoundingClientRect(), span = hero.offsetHeight - window.innerHeight;
    prog = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
    var e = Math.min(1, prog / .75); e = e * e * (3 - 2 * e);
    var a = 120 * (1 - e);
    if (api && introT < 0) api.setCover(a, reduce);
    var label = a < 1 ? 'Cover closed. Locked in.' : 'Cover open ' + Math.round(a / 5) * 5 + '°';
    if (label !== lastLabel) { angleEl.textContent = label; lastLabel = label; }
    bar.style.width = (a / 120 * 100) + '%';
    hero.style.setProperty('--hp', prog.toFixed(3));
  }

  function frame() {
    if (!running) return;
    var dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
    var ie = 1;
    if (introT >= 0) {
      introT += dt; var k = Math.min(1, introT / INTRO); ie = 1 - Math.pow(1 - k, 3);
      var open = Math.min(1, Math.max(0, (introT - .7) / 1.2)); open = open * open * (3 - 2 * open);
      api.setCover(120 * open, true);
      if (k >= 1) { introT = -1; onScroll(); }
    }
    api.update(dt);
    sm.x += (mouse.x - sm.x) * .04; sm.y += (mouse.y - sm.y) * .04;
    var drift = reduce ? 0 : Math.sin(t * .25) * .06;
    api.root.rotation.y = -.55 + prog * .5 + sm.x * .12 + drift + (1 - ie) * 2.4;
    api.root.scale.setScalar(.7 + .3 * ie);
    api.root.rotation.x = sm.y * .04;
    api.root.position.y = (reduce ? 0 : Math.sin(t * .6) * .006) + (1 - ie) * .35;
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  function tick() {
    var want = active && inView && !document.hidden;
    if (want && !running) { running = true; clock.getDelta(); requestAnimationFrame(frame); }
    else if (!want) running = false;
  }
  document.addEventListener('visibilitychange', tick);

  var ready = null;
  window.LK_HERO = {
    prepare: function () { if (ready === null) ready = init(); if (ready) { api.setCover(0, true); renderer.render(scene, camera); } },
    show: function (animated) {
      if (ready === null) ready = init(); if (!ready) return;
      active = true; size();
      if (animated && !reduce && window.scrollY < 10) { introT = 0; api.setCover(0, true); } else onScroll();
      tick();
    },
    hide: function () { active = false; tick(); }
  };
})();
