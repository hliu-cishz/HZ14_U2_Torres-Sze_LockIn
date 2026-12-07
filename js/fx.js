/* LOCKIN motion layer: cursor, magnetic buttons, rolling labels, split-word reveals, clip reveals,
   scroll progress, velocity marquees, pinned horizontal scroll, counters, tilt, nav indicator.
   Everything here is decoration: the page works without it, and it switches off for reduced motion. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var root = document.documentElement;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------- smooth scrolling ---------- */
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ lerp: .085, smoothWheel: true });
    window.__lenis = lenis;
    if (root.classList.contains('intro-on')) lenis.stop();
  }
  var easeIO = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    var id = a.getAttribute('href').slice(1), el = id && document.getElementById(id);
    if (!el || id === 'main') return;
    e.preventDefault();
    var y = id === 'overview' ? 0 : el.getBoundingClientRect().top + window.scrollY - (id === 'explore' ? 64 : 0);
    if (lenis) lenis.scrollTo(y, { duration: 1.6, easing: easeIO });
    else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    if (history.replaceState) history.replaceState(null, '', '#' + id);
  });

  /* ---------- rolling button labels ---------- */
  $$('.btn > span:first-child, .nav-cta, .nav-links a').forEach(function (el) {
    if (el.querySelector('.roll')) return;
    var t = el.textContent.trim(); if (!t) return;
    el.innerHTML = '<span class="roll" data-roll="' + t.replace(/"/g, '&quot;') + '"><span>' + t + '</span></span>';
  });

  /* ---------- split headings into words ---------- */
  $$('.words').forEach(function (h) {
    var words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = words.map(function (w, i) { return '<span class="wd" aria-hidden="true"><span style="--i:' + i + '">' + w + '</span></span>'; }).join(' ');
  });

  /* ---------- reveal on enter ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) {
    en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -10% 0px' }) : null;
  $$('.words, .clip, .count, .foot .word').forEach(function (el) { if (io && !reduce) io.observe(el); else el.classList.add('in'); });

  /* ---------- counters ---------- */
  var cObs = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) {
    en.forEach(function (x) {
      if (!x.isIntersecting) return; cObs.unobserve(x.target);
      var el = x.target, txt = el.dataset.to || el.textContent, m = txt.match(/(\D*)(\d+)(.*)/);
      if (!m || reduce) return;
      var to = +m[2], t0 = performance.now(), d = 1400;
      (function step(t) { var k = clamp((t - t0) / d, 0, 1), e = 1 - Math.pow(1 - k, 4); el.textContent = m[1] + Math.round(to * e) + m[3]; if (k < 1) requestAnimationFrame(step); })(t0);
    });
  }, { threshold: .6 }) : null;
  $$('[data-count]').forEach(function (el) { el.dataset.to = el.textContent; if (cObs) cObs.observe(el); });

  /* ---------- scroll progress + velocity ---------- */
  var bar = $('#progress'), lastY = window.scrollY, vel = 0;
  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? window.scrollY / max : 0) + ')';
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- marquees: drift, speed up and skew with scroll velocity ---------- */
  var marquees = $$('.mq-row').map(function (row) {
    var track = row.querySelector('.mq-track');
    track.innerHTML += track.innerHTML; // seamless loop
    return { row: row, track: track, x: 0, dir: +row.dataset.dir || -1, w: 0 };
  });
  function measure() { marquees.forEach(function (m) { m.w = m.track.scrollWidth / 2; }); }
  measure(); window.addEventListener('resize', measure);

  /* ---------- pinned horizontal scroll ---------- */
  var hx = $('#moments'), hxTrack = $('#moTrack'), hxBar = $('#moBar'), hxNum = $('#moNum');
  function hxSize() {
    if (!hx || !hxTrack) return;
    if (window.innerWidth < 760 || reduce) { hx.style.height = ''; hxTrack.style.transform = ''; return; }
    var dist = hxTrack.scrollWidth - window.innerWidth;
    hx.style.height = (dist + window.innerHeight) + 'px';
  }
  function hxUpdate() {
    if (!hx || window.innerWidth < 760 || reduce) return;
    var r = hx.getBoundingClientRect(), dist = hxTrack.scrollWidth - window.innerWidth;
    var p = clamp(-r.top / Math.max(1, hx.offsetHeight - window.innerHeight), 0, 1);
    hxTrack.style.transform = 'translate3d(' + (-dist * p).toFixed(1) + 'px,0,0)';
    if (hxBar) hxBar.style.transform = 'scaleX(' + p + ')';
    var panels = $$('.mo-panel', hxTrack), n = Math.min(panels.length, Math.floor(p * panels.length * .999) + 1);
    if (hxNum) hxNum.textContent = '0' + n;
    panels.forEach(function (pn) {
      var b = pn.getBoundingClientRect(), c = (b.left + b.width / 2 - window.innerWidth / 2) / window.innerWidth;
      pn.style.setProperty('--px', c.toFixed(3));
    });
  }
  window.addEventListener('resize', function () { hxSize(); hxUpdate(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); hxSize(); hxUpdate(); });
  setTimeout(function () { hxSize(); hxUpdate(); }, 400);
  hxSize();

  /* ---------- zoom: framed shot grows to full screen ---------- */
  var zm = $('#zoom'), zmFrame = zm && $('.zm-frame', zm), zmWord = zm && $$('.zm-word span', zm);
  function zmUpdate() {
    if (!zm) return;
    var r = zm.getBoundingClientRect(), p = clamp(-r.top / Math.max(1, zm.offsetHeight - window.innerHeight), 0, 1);
    if (reduce) p = 1;
    var e = 1 - Math.pow(1 - clamp(p / .6, 0, 1), 3);
    zmFrame.style.transform = 'scale(' + (.5 + .5 * e).toFixed(4) + ')';
    zmFrame.style.borderRadius = (48 * (1 - e)).toFixed(1) + 'px';
    zmFrame.style.setProperty('--zi', (1.25 - .25 * e).toFixed(4));
    zmWord.forEach(function (w, i) {
      var k = clamp((p - .45 - i * .1) / .25, 0, 1);
      w.style.transform = 'translateY(' + ((1 - k) * 110).toFixed(1) + '%)';
    });
  }

  var stBg = $('.stmt-bg');

  /* ---------- the one rAF loop ---------- */
  var mx = window.innerWidth / 2, my = window.innerHeight / 2, cx = mx, cy = my;
  var cur = $('#cursor'), ring = cur && cur.querySelector('.c-ring'), dot = cur && cur.querySelector('.c-dot');
  function frame(t) {
    if (lenis) { lenis.raf(t); if (lenis.isStopped && !root.classList.contains('intro-on')) lenis.start(); }
    var y = window.scrollY, dy = y - lastY; lastY = y;
    var maxY = document.documentElement.scrollHeight - window.innerHeight;
    root.style.setProperty('--sp', (maxY > 0 ? clamp(y / maxY, 0, 1) : 0).toFixed(4));
    if (stBg) { var sr = stBg.parentNode.getBoundingClientRect(); stBg.style.setProperty('--sx', ((sr.top + sr.height / 2 - window.innerHeight / 2) * -.35).toFixed(1)); }
    vel += (dy - vel) * .12;
    var sk = clamp(vel * .08, -8, 8);
    marquees.forEach(function (m) {
      if (!m.w) return;
      m.x += (m.dir * (1 + Math.abs(vel) * .35)) * (reduce ? 0 : 1);
      if (m.x <= -m.w) m.x += m.w; if (m.x > 0) m.x -= m.w;
      m.track.style.transform = 'translate3d(' + m.x.toFixed(1) + 'px,0,0) skewX(' + (-sk * m.dir).toFixed(2) + 'deg)';
    });
    hxUpdate(); zmUpdate();
    if (cur) {
      cx += (mx - cx) * .18; cy += (my - cy) * .18;
      ring.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------- custom cursor ---------- */
  if (fine && !reduce && cur) {
    root.classList.add('has-cursor');
    window.addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; cur.classList.add('on'); }, { passive: true });
    document.addEventListener('pointerleave', function () { cur.classList.remove('on'); });
    document.addEventListener('pointerdown', function () { cur.classList.add('down'); });
    document.addEventListener('pointerup', function () { cur.classList.remove('down'); });
    document.addEventListener('pointerover', function (e) {
      var t = e.target;
      var label = t.closest && t.closest('[data-cursor]');
      var link = t.closest && t.closest('a, button, label, input[type=range], summary, .loop-node');
      var text = t.closest && t.closest('input:not([type=range]):not([type=radio]):not([type=checkbox]), textarea');
      cur.classList.toggle('link', !!link && !label);
      cur.classList.toggle('text', !!text);
      cur.classList.toggle('label', !!label);
      cur.querySelector('.c-label').textContent = label ? label.dataset.cursor : '';
    });
  } else if (cur) cur.remove();

  /* ---------- magnetic buttons ---------- */
  if (fine && !reduce) {
    $$('.btn, .nav-cta, .magnetic').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        b.style.transform = 'translate(' + (x * .22).toFixed(1) + 'px,' + (y * .3).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
    /* 3D tilt */
    $$('[data-tilt]').forEach(function (el) {
      var host = el.parentElement;
      host.addEventListener('pointermove', function (e) {
        var r = host.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = 'perspective(1100px) rotateY(' + (x * 12).toFixed(2) + 'deg) rotateX(' + (-y * 10).toFixed(2) + 'deg)';
      });
      host.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
    /* spotlight that follows the pointer on dark bands */
    $$('.spot').forEach(function (el) {
      el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
    });
  }

  /* ---------- sliding nav indicator ---------- */
  var ind = $('#navInd'), links = $('#navlinks');
  function moveInd() {
    if (!ind || !links) return;
    var a = links.querySelector('a[aria-current]');
    if (!a || window.innerWidth <= 1020) { ind.style.opacity = 0; return; }
    var r = a.getBoundingClientRect(), lr = links.getBoundingClientRect();
    ind.style.opacity = 1; ind.style.width = r.width + 'px'; ind.style.transform = 'translateX(' + (r.left - lr.left) + 'px)';
  }
  if (links && 'MutationObserver' in window) { var navMo = new MutationObserver(moveInd); navMo.observe(links, { attributes: true, subtree: true, attributeFilter: ['aria-current'] }); }
  window.addEventListener('resize', moveInd);

  /* ---------- back to top ---------- */
  var back = $('#backTop');
  if (back) {
    window.addEventListener('scroll', function () { back.classList.toggle('on', window.scrollY > window.innerHeight * 1.5); }, { passive: true });
    back.addEventListener('click', function () { if (lenis) lenis.scrollTo(0, { duration: 1.8, easing: easeIO }); else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
  }
})();
