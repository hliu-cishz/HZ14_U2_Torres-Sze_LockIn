/* "Inside the case": a pinned section where scrolling drives the camera, cover, pin and exploded view.
   It also renders the product shots used in the Moments section from the same model. */
(function () {
  'use strict';
  var sec = document.getElementById('inside'); if (!sec) return;
  var canvas = document.getElementById('storyCanvas');
  var chapters = Array.prototype.slice.call(sec.querySelectorAll('.st-ch'));
  var rail = sec.querySelector('.st-rail b');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var THREE = window.THREE, L = window.LOCKIN3D;
  var renderer, scene, camera, api, active = false, running = false, p = 0, ps = 0, hl = '__', mouse = { x: 0, y: 0 }, sm = { x: 0, y: 0 };

  // camera + state keyframes along the scroll (t = 0..1)
  var K = [
    { t: 0, pos: [1.7, 1.85, 2.55], tgt: [0, .02, 0], cover: 0, ex: 0, pin: 0, hl: null },
    { t: .17, pos: [-1.35, 1.65, 2.15], tgt: [0, .12, 0], cover: 120, ex: 0, pin: 0, hl: 'cover' },
    { t: .36, pos: [-2.3, 1.25, .55], tgt: [-.38, .2, -.3], cover: 40, ex: 0, pin: .85, hl: 'pin' },
    { t: .55, pos: [1.45, .5, .85], tgt: [.38, .06, 0], cover: 0, ex: 0, pin: 0, hl: 'tab' },
    { t: .76, pos: [2.25, 2.35, 2.95], tgt: [0, .32, 0], cover: 0, ex: 1, pin: 1, hl: null },
    { t: 1, pos: [.15, 2.75, 1.25], tgt: [0, 0, -.05], cover: 0, ex: 0, pin: 0, hl: null }
  ];
  var CH = [0, .12, .3, .48, .68, .88]; // chapter start points

  function lerp(a, b, k) { return a + (b - a) * k; }
  function lerp3(a, b, k) { return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; }
  function state(t) {
    var i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++;
    var a = K[i], b = K[i + 1], k = Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t)));
    k = k * k * (3 - 2 * k);
    var tg = lerp3(a.tgt, b.tgt, k), ps0 = lerp3(a.pos, b.pos, k), D = camera && camera.aspect < .9 ? 1.9 : 1.5;
    ps0 = [tg[0] + (ps0[0] - tg[0]) * D, tg[1] + (ps0[1] - tg[1]) * D, tg[2] + (ps0[2] - tg[2]) * D];
    return { pos: ps0, tgt: tg, cover: lerp(a.cover, b.cover, k), ex: lerp(a.ex, b.ex, k), pin: lerp(a.pin, b.pin, k), hl: k < .5 ? a.hl : b.hl };
  }

  function init() {
    if (!THREE || !L) return false;
    try { renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true }); } catch (e) { return false; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(30, 1, .05, 50);
    L.studio(THREE, renderer, scene, { exposure: 1, key: 2, rim: 1.5, hemi: .2, shadow: .55, red: .4 });
    api = L.build(THREE);
    scene.add(api.root);
    shots();
    size();
    new ResizeObserver(size).observe(canvas.parentNode);
    window.addEventListener('pointermove', function (e) { mouse.x = e.clientX / window.innerWidth - .5; mouse.y = e.clientY / window.innerHeight - .5; }, { passive: true });
    return true;
  }

  /* product shots for the Moments panels, rendered once from the live model */
  function shots() {
    var imgs = document.querySelectorAll('img[data-shot]'); if (!imgs.length) return;
    var S = [
      { pos: [1.5, 1.6, 2.2], tgt: [0, .05, 0], cover: 0, ex: 0, v: 'opaque' },
      { pos: [-1.6, 1.4, 1.9], tgt: [0, .2, 0], cover: 110, ex: 0, v: 'opaque' },
      { pos: [.2, 2.6, 1.35], tgt: [0, 0, -.05], cover: 0, ex: 0, v: 'window' },
      { pos: [1.9, 1.1, 1.8], tgt: [0, .05, 0], cover: 18, ex: 0, v: 'opaque' }
    ];
    renderer.setSize(900, 900, false);
    camera.aspect = 1; camera.fov = 30; camera.clearViewOffset(); camera.updateProjectionMatrix();
    imgs.forEach(function (img) {
      var s = S[+img.dataset.shot] || S[0];
      api.setVariant(s.v); api.setCover(s.cover, true); api.setExplode(s.ex, true); api.update(1);
      camera.position.fromArray(s.pos); camera.lookAt(new THREE.Vector3().fromArray(s.tgt));
      renderer.render(scene, camera);
      try { img.src = canvas.toDataURL('image/png'); img.classList.add('ok'); } catch (e) { /* keep the drawing fallback */ }
    });
    api.setVariant('opaque');
  }

  function size() {
    if (!renderer) return;
    var w = canvas.parentNode.clientWidth, h = canvas.parentNode.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = camera.aspect < .9 ? 40 : 28;
    if (w > 900) camera.setViewOffset(w, h, -w * .2, 0, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }

  function progress() {
    var r = sec.getBoundingClientRect(), span = sec.offsetHeight - window.innerHeight;
    return span > 0 ? Math.max(0, Math.min(1, -r.top / span)) : 0;
  }

  function frame() {
    if (!running) return;
    p = progress();
    ps += (p - ps) * (reduce ? 1 : .1);
    var s = state(ps);
    sm.x += (mouse.x - sm.x) * .05; sm.y += (mouse.y - sm.y) * .05;
    camera.position.set(s.pos[0] + sm.x * .25, s.pos[1] - sm.y * .15, s.pos[2]);
    camera.lookAt(s.tgt[0], s.tgt[1], s.tgt[2]);
    api.setCover(s.cover, true);
    api.setExplode(s.ex, true);
    api.setPartExplode('pin', Math.max(s.ex, s.pin), true);
    if (s.hl !== hl) { hl = s.hl; api.highlight(hl); }
    api.update(1);
    renderer.render(scene, camera);
    var c = 0; for (var i = 0; i < CH.length; i++) if (ps >= CH[i] - .001) c = i;
    chapters.forEach(function (el, i) { el.classList.toggle('on', i === c); });
    if (rail) rail.style.transform = 'scaleY(' + ps + ')';
    requestAnimationFrame(frame);
  }

  var ready = null;
  function tick() {
    var want = active && !document.hidden;
    if (want && !running) { running = true; requestAnimationFrame(frame); } else if (!want) running = false;
  }
  document.addEventListener('visibilitychange', tick);
  window.LK_STORY = {
    prepare: function () { if (ready === null) ready = init(); },
    show: function () { if (ready === null) ready = init(); if (!ready) return; active = true; size(); tick(); },
    hide: function () { active = false; tick(); }
  };
  if ('IntersectionObserver' in window) {
    var stObs = new IntersectionObserver(function (en) { if (en[0].isIntersecting) window.LK_STORY.show(); else window.LK_STORY.hide(); }, { rootMargin: '200px 0px' });
    stObs.observe(sec);
  } else window.LK_STORY.show();
})();
