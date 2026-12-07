/* LOCKIN site: routing, navigation, reveals and the interactive pieces on each page. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DR = window.LK_DRAW;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var nav = $('nav');
  function navTone() { nav.classList.toggle('solid', window.scrollY > 40); }
  window.addEventListener('scroll', navTone, { passive: true }); navTone();
  $('menuBtn').addEventListener('click', function () {
    var open = document.body.classList.toggle('menu-open');
    this.setAttribute('aria-expanded', String(open));
    this.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    navTone();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) $('menuBtn').click(); });
  $('navlinks').addEventListener('click', function (e) { if (e.target.closest('a') && document.body.classList.contains('menu-open')) $('menuBtn').click(); });

  /* scroll reveals: anything already on screen shows at once */
  var revObs = 'IntersectionObserver' in window && !reduce ? new IntersectionObserver(function (en) {
    en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.remove('pre'); revObs.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px' }) : null;
  function setupReveals(root) {
    if (!revObs) return;
    $$('.rv', root).forEach(function (el) {
      if (el.dataset.rv) return; el.dataset.rv = 1;
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * .92) return;
      el.classList.add('pre'); revObs.observe(el);
    });
  }

  /* ---------- home ---------- */
  $('homeFront').innerHTML = DR.front({ dark: true, callouts: true, ghostWindow: true });

  /* ---------- product ---------- */
  var elev = $('elev'), elevIn = $('elevAngle'), elevOut = $('elevOut');
  function drawElev() {
    var a = +elevIn.value;
    elev.innerHTML = DR.end({ s: 3.3, ax: 230, ay: 330, angle: a, arc: true, arcR: 96, labels: true, dark: true });
    elevOut.textContent = a + '°';
  }
  elevIn.addEventListener('input', drawElev); drawElev();

  if ($('steps')) $('steps').innerHTML = DR.steps().map(function (s) { return '<li>' + s.svg + '<h3 class="t-3">' + esc(s.t) + '</h3><p>' + esc(s.p) + '</p></li>'; }).join('');

  function drawVariant(v) {
    $('variantFig').innerHTML = DR.front({ window: v === 'window' });
    $$('#variantSeg button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === v)); });
  }
  $('variantSeg').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) drawVariant(b.dataset.v); });
  drawVariant('opaque');

  var P = window.LOCKIN3D ? window.LOCKIN3D.PARTS : null;
  if (P && $('partsTable')) {
    $('partsTable').querySelector('tbody').innerHTML = Object.keys(P).map(function (k) {
      var d = P[k];
      return '<tr><td data-l="Component">' + esc(d.name) + '</td><td data-l="What it does">' + esc(d.fn) + '</td><td data-l="Replaceable">' + esc(d.repl) + '</td></tr>';
    }).join('');
  }

  /* ---------- app ---------- */
  var SCREENS = [
    { k: 'focus', n: 'Focus', h: 'Focus sessions', d: 'Pick a length. Close the cover. Start.', icon: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="1.8"/>' },
    { k: 'stats', n: 'Stats', h: 'Weekly progress', d: 'Your week at a glance.', icon: '<path d="M5 19V11M10 19V6M15 19v-5M20 19V9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' },
    { k: 'history', n: 'History', h: 'Session history', d: 'What actually got done.', icon: '<path d="M5 6h14M5 12h14M5 18h9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' },
    { k: 'plan', n: 'Plan', h: 'Scheduled study', d: 'Study blocks and breaks.', icon: '<rect x="4" y="5" width="16" height="15" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 10h16M9 3v4M15 3v4" stroke="currentColor" stroke-width="1.8"/>' },
    { k: 'contacts', n: 'Contacts', h: 'Essential contacts', d: 'Who can still reach you.', icon: '<circle cx="12" cy="9" r="3.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5 20c1.2-3.6 4-5 7-5s5.8 1.4 7 5" fill="none" stroke="currentColor" stroke-width="1.8"/>' }
  ];
  $('tabbar').innerHTML = SCREENS.map(function (s, i) { return '<button type="button" role="tab" aria-selected="' + (i === 0) + '" data-s="' + s.k + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + s.icon + '</svg>' + s.n + '</button>'; }).join('');
  $('feat').innerHTML = SCREENS.map(function (s, i) { return '<li><button type="button" role="tab" aria-selected="' + (i === 0) + '" data-s="' + s.k + '"><b>' + esc(s.h) + '</b><i>On screen</i><span>' + esc(s.d) + '</span></button></li>'; }).join('');
  function showScreen(k) {
    $$('.scr-view').forEach(function (v) { v.classList.toggle('on', v.dataset.s === k); });
    $$('#tabbar button, #feat button').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.s === k)); });
  }
  $('tabbar').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) showScreen(b.dataset.s); });
  $('feat').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) showScreen(b.dataset.s); });

  var WEEK = [95, 120, 60, 135, 80, 50, 185]; // minutes, sample
  var mx = Math.max.apply(null, WEEK);
  $('sBars').innerHTML = WEEK.map(function (m, i) { return '<div class="' + (i === 6 ? 'hi' : '') + '" style="height:' + Math.max(3, m / mx * 100) + '%" title="' + m + ' min"></div>'; }).join('');
  var HIST = [['Chemistry, chapter 6', 'Today 20:00', '45 min'], ['English essay plan', 'Yesterday 19:30', '25 min'], ['Maths past paper', 'Sun 14:00', '90 min'], ['History notes', 'Sun 10:30', '45 min'], ['Physics revision', 'Sat 16:15', '45 min'], ['Mandarin vocabulary', 'Fri 18:40', '25 min']];
  $('hList').innerHTML = HIST.map(function (h) { return '<li><div><b>' + esc(h[0]) + '</b><span>' + esc(h[1]) + '</span></div><span class="v">' + esc(h[2]) + '</span></li>'; }).join('');
  var PLAN = [['f', 'Maths homework', '18:30', 18.5, 19.25], ['b', 'Break', '', 19.25, 19.5], ['f', 'Chemistry, chapter 6', '19:30', 19.5, 20.25], ['b', 'Break', '', 20.25, 20.5], ['f', 'English essay plan', '20:30', 20.5, 21.25]];
  var HH = 60;
  $('plan').innerHTML = [18, 19, 20, 21].map(function (h) { return '<div class="hr" style="top:' + (h - 18) * HH + 'px"><span>' + h + ':00</span></div>'; }).join('') +
    PLAN.map(function (p) { return '<div class="blk ' + p[0] + '" style="top:' + ((p[3] - 18) * HH + 1) + 'px;height:' + ((p[4] - p[3]) * HH - 2) + 'px">' + (p[0] === 'f' ? '<b>' + esc(p[1]) + '</b>' + esc(p[2]) + ' · ' + Math.round((p[4] - p[3]) * 60) + ' min' : esc(p[1])) + '</div>'; }).join('');
  var CONTACTS = [['Mum', 'Calls allowed', true], ['Dad', 'Calls allowed', true], ['Home landline', 'Calls allowed', true], ['Group chat', 'Muted until session ends', false]];
  $('cList').innerHTML = CONTACTS.map(function (c, i) { return '<li><div><b>' + esc(c[0]) + '</b><span id="cs' + i + '">' + esc(c[1]) + '</span></div><button type="button" class="sw" role="switch" aria-checked="' + c[2] + '" aria-label="Allow ' + esc(c[0]) + ' during focus" data-i="' + i + '"></button></li>'; }).join('');
  $('cList').addEventListener('click', function (e) {
    var b = e.target.closest('.sw'); if (!b) return;
    var on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(on));
    $('cs' + b.dataset.i).textContent = on ? 'Calls allowed' : 'Muted until session ends';
  });

  // focus timer (works for real, in-page only)
  var mins = 45, left = 45 * 60, timer = null, C = 276.46;
  function fmt(s) { var m = Math.floor(s / 60), x = s % 60; return (m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x; }
  function paint() { $('fTime').textContent = fmt(left); $('fRing').setAttribute('stroke-dashoffset', String(C * (1 - left / (mins * 60)))); }
  function stopTimer(reset) { clearInterval(timer); timer = null; $('fGo').textContent = left < mins * 60 && left > 0 ? 'Resume' : 'Start'; $('fState').textContent = left === 0 ? 'Session complete' : left < mins * 60 ? 'Paused' : 'Ready'; if (reset) { left = mins * 60; paint(); $('fGo').textContent = 'Start'; $('fState').textContent = 'Ready'; } }
  $('fGo').addEventListener('click', function () {
    if (timer) { stopTimer(false); return; }
    if (left === 0) left = mins * 60;
    timer = setInterval(function () { left = Math.max(0, left - 1); paint(); if (!left) stopTimer(false); }, 1000);
    this.textContent = 'Pause'; $('fState').textContent = 'Focusing';
  });
  $('fReset').addEventListener('click', function () { stopTimer(true); });
  $('fPresets').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    mins = +b.dataset.m; $$('#fPresets .chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c === b)); });
    stopTimer(true);
  });
  $('fCheck').addEventListener('click', function () {
    var on = this.getAttribute('aria-pressed') !== 'true'; this.setAttribute('aria-pressed', String(on));
    var d = new Date(); $('fCheckTxt').textContent = on ? 'Checked in at ' + (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes() : 'Tap when your cover is closed';
  });
  paint();
  (function clk() { var d = new Date(); $('appClock').textContent = (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes(); setTimeout(clk, 20000); })();

  /* ---------- contact ---------- */
  var form = $('form');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('f-name').value.trim(), email = $('f-email').value.trim(), ok = true;
    $('e-name').textContent = name ? '' : 'Please enter your name.';
    $('e-email').textContent = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : 'Please enter a valid email address.';
    if (!name) { ok = false; $('f-name').focus(); } else if ($('e-email').textContent) { ok = false; $('f-email').focus(); }
    if (!ok) return;
    var role = (form.querySelector('input[name=role]:checked') || {}).value || '';
    $('doneTxt').textContent = 'LOCKIN interest registration\nRole: ' + role + '\nName: ' + name + '\nEmail: ' + email;
    var show = function (sent) {
      if (sent) { $('doneH').textContent = 'You\u2019re on the list.'; $('doneP').textContent = 'Thanks, ' + name + '. We\u2019ll be in touch about prototype testing.'; $('doneTxt').hidden = true; $('copyBtn').hidden = true; }
      form.style.display = 'none'; $('done').classList.add('on'); $('done').focus();
    };
    // On Netlify the form posts to Netlify Forms; anywhere else nothing is sent and the details are shown to copy.
    var NETLIFY_HOSTS = [/\.netlify\.app$/];
    if (NETLIFY_HOSTS.some(function (r) { return r.test(location.hostname); })) {
      var body = new URLSearchParams(new FormData(form)).toString();
      fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body })
        .then(function (r) { show(r.ok); }, function () { show(false); });
    } else show(false);
  });
  $('copyBtn').addEventListener('click', function () {
    var b = this, txt = $('doneTxt').textContent;
    var done = function (ok) { b.firstChild.textContent = ok ? 'Copied' : 'Select the text to copy'; setTimeout(function () { b.firstChild.textContent = 'Copy details'; }, 2000); };
    try { navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(false); }); } catch (err) { done(false); }
  });
  $('againBtn').addEventListener('click', function () { form.reset(); form.style.display = ''; $('done').classList.remove('on'); $('f-name').focus(); });

  /* ---------- statement lit word by word as it scrolls past ---------- */
  var stmt = $('stmt');
  (function split(el) {
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (w) {
          if (!w) return;
          if (/^\s+$/.test(w)) f.appendChild(document.createTextNode(w));
          else { var sp = document.createElement('span'); sp.className = 'w'; sp.textContent = w; f.appendChild(sp); }
        });
        el.replaceChild(f, n);
      } else split(n);
    });
  })(stmt);
  var words = $$('.w', stmt);
  function lightWords() {
    var r = stmt.getBoundingClientRect(), vh = window.innerHeight;
    var p = reduce ? 1 : Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35)));
    var n = Math.round(p * words.length);
    words.forEach(function (w, i) { w.classList.toggle('lit', i < n); });
  }
  window.addEventListener('scroll', lightWords, { passive: true }); lightWords();

  /* ---------- active nav link ---------- */
  var links = $$('.nav-links a');
  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        links.forEach(function (a) { if (a.getAttribute('href') === '#' + x.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['overview', 'inside', 'design', 'how', 'moments', 'explore', 'app', 'specs', 'campaign', 'team', 'faq', 'interest'].forEach(function (id) { secObs.observe($(id)); });
  }

  /* ---------- 3D explorer renders only while on screen ---------- */
  if (window.LK_EXPLORER) {
    if ('IntersectionObserver' in window) {
      var exObs = new IntersectionObserver(function (en) { if (en[0].isIntersecting) window.LK_EXPLORER.show(); else window.LK_EXPLORER.hide(); }, { rootMargin: '300px 0px' });
      exObs.observe($('explore'));
    } else window.LK_EXPLORER.show();
  }

  /* ---------- opening sequence ---------- */
  var root = document.documentElement, intro = $('intro'), started = false;
  setupReveals(document);
  if (window.LK_HERO) window.LK_HERO.prepare();
  setTimeout(function () { if (window.LK_STORY) window.LK_STORY.prepare(); }, 3200);
  function hideIntro() { root.classList.remove('intro-on'); if (intro && intro.parentNode) intro.parentNode.removeChild(intro); }
  function begin() {
    if (started) return; started = true;
    var animated = !root.classList.contains('no-intro');
    root.classList.add('ready');
    if (window.LK_HERO) window.LK_HERO.show(animated);
    if (!animated || !intro) { hideIntro(); return; }
    intro.classList.add('out');
    setTimeout(hideIntro, 1050);
  }
  if (root.classList.contains('no-intro') || !intro) begin();
  else if (location.hash && location.hash !== '#overview') { root.classList.add('no-intro'); begin(); }
  else {
    root.classList.add('intro-on');
    var introTimer = setTimeout(begin, 2750);
    var skip = function () { clearTimeout(introTimer); begin(); };
    $('introSkip').addEventListener('click', skip);
    intro.addEventListener('click', skip);
    document.addEventListener('keydown', skip, { once: true });
  }
})();

