/* LOCKIN technical drawings, generated as SVG from the same concept dimensions as the 3D model. */
(function () {
  'use strict';
  var D = { W: 79, L: 157, R: 12, pW: 71.5, pL: 147.5, pR: 9.5, axisX: -41.6, axisZ: 9.5, kR: 2.6 };
  var RED = '#e8251a';
  function f(n) { return Math.round(n * 10) / 10; }

  /* Front elevation (looking at the screen side) */
  function front(o) {
    o = o || {};
    var s = 2.4, cx = 290, cy = 236;
    var X = function (mx) { return cx + mx * s; }, Y = function (my) { return cy - my * s; };
    var fill = o.dark ? 'rgba(255,255,255,.05)' : '#eef1f3';
    var out = [];
    out.push('<rect x="' + f(X(-D.W / 2)) + '" y="' + f(Y(D.L / 2)) + '" width="' + f(D.W * s) + '" height="' + f(D.L * s) + '" rx="' + f(D.R * s) + '" fill="' + fill + '" class="ln" style="fill:' + fill + '"/>');
    out.push('<rect x="' + f(X(-D.W / 2 + 2.2)) + '" y="' + f(Y(D.L / 2 - 2.2)) + '" width="' + f((D.W - 4.4) * s) + '" height="' + f((D.L - 4.4) * s) + '" rx="' + f((D.R - 2.2) * s) + '" class="thin"/>');
    out.push('<rect x="' + f(X(-D.pW / 2)) + '" y="' + f(Y(D.pL / 2)) + '" width="' + f(D.pW * s) + '" height="' + f(D.pL * s) + '" rx="' + f(D.pR * s) + '" class="dash"/>');
    var kx = X(D.axisX) - D.kR * s;
    [[-48, 1], [0, 1], [48, 1], [-24, 0], [24, 0]].forEach(function (k) {
      out.push('<rect x="' + f(kx) + '" y="' + f(Y(k[0] + 10)) + '" width="' + f(D.kR * 2 * s) + '" height="' + f(20 * s) + '" rx="' + f(D.kR * s) + '" ' + (k[1] ? 'fill="#6b7076"' : 'class="ln" style="fill:' + fill + '"') + '/>');
    });
    out.push('<line x1="' + f(X(D.axisX)) + '" y1="' + f(Y(58.5)) + '" x2="' + f(X(D.axisX)) + '" y2="' + f(Y(-58.5)) + '" stroke="#c9cdd1" stroke-width="2.2"/>');
    out.push('<rect x="' + f(X(D.axisX) - 5) + '" y="' + f(Y(60.6)) + '" width="10" height="4" rx="1.5" fill="#c9cdd1"/>');
    out.push('<rect x="' + f(X(D.W / 2)) + '" y="' + f(Y(24)) + '" width="5" height="' + f(16 * s) + '" rx="1.5" fill="#7d8287"/>');
    out.push('<rect x="' + f(X(D.W / 2)) + '" y="' + f(Y(3.5)) + '" width="7" height="' + f(11 * s) + '" rx="2" fill="' + RED + '"/>');
    var win = '<rect x="' + f(X(-25)) + '" y="' + f(Y(67)) + '" width="' + f(50 * s) + '" height="' + f(30 * s) + '" rx="' + f(7 * s) + '"';
    if (o.window) out.push(win + ' fill="rgba(140,170,190,.28)" stroke="currentColor" stroke-width="1.3"/>');
    else if (o.ghostWindow) out.push(win + ' fill="none" stroke="' + RED + '" stroke-width="1.2" stroke-dasharray="5 4"/>');
    if (o.window) {
      out.push('<text x="' + f(X(0)) + '" y="' + f(Y(52) - 4) + '" text-anchor="middle" style="font-size:12px">Incoming call</text>');
      out.push('<text x="' + f(X(0)) + '" y="' + f(Y(52) + 14) + '" text-anchor="middle" style="font-size:12px;opacity:.7">visible</text>');
    }
    if (o.callouts) {
      var c = [
        ['A', X(14), Y(-20), 470, 330, 'Front cover'],
        ['B', X(D.axisX), Y(-36), 70, 360, 'Hinge pin'],
        ['C', X(D.W / 2) + 6, Y(5), 470, 236, 'Latch, tab'],
        ['D', X(18), Y(60), 470, 110, 'Window']
      ];
      c.forEach(function (k) {
        var tx = k[3], ty = k[4], left = tx < 200;
        out.push('<path d="M' + f(k[1]) + ' ' + f(k[2]) + ' L' + f(left ? tx + 16 : tx - 16) + ' ' + ty + '" class="acc" stroke-width="1"/>');
        out.push('<circle cx="' + f(k[1]) + '" cy="' + f(k[2]) + '" r="3.5" class="accf"/>');
        out.push('<circle cx="' + tx + '" cy="' + ty + '" r="13" fill="' + RED + '"/>');
        out.push('<text x="' + tx + '" y="' + (ty + 5) + '" text-anchor="middle" style="fill:#fff;font-weight:600">' + k[0] + '</text>');
        out.push('<text x="' + tx + '" y="' + (ty + 34) + '" text-anchor="middle" class="lab">' + k[5] + '</text>');
      });
    } else {
      out.push('<text x="' + f(X(0)) + '" y="' + f(Y(-D.L / 2) + 32) + '" text-anchor="middle">79 × 157 mm concept outline</text>');
    }
    return out.join('');
  }

  /* End elevation: looking along the hinge axis; the cover rotates about it */
  function end(o) {
    var s = o.s, ax = o.ax, ay = o.ay, a = o.angle || 0, dark = o.dark;
    var X = function (mx) { return ax + (mx - D.axisX) * s; }, Y = function (mz) { return ay - (mz - D.axisZ) * s; };
    var body = dark ? '#2b2f33' : '#d9dee2', cov = dark ? '#3a3f44' : '#b9c0c6', ph = '#0d0f10';
    var out = [];
    var gy = Y(-2) + 2;
    out.push('<line x1="' + f(X(-60)) + '" y1="' + f(gy) + '" x2="' + f(X(60)) + '" y2="' + f(gy) + '" class="thin"/>');
    var xl = X(-39.5), xr = X(39.5), yt = Y(8.6), yb = Y(-2), r = 3 * s, xli = X(-37.3), xri = X(37.3), yf = Y(.4);
    out.push('<path d="M' + f(xl) + ' ' + f(yt) + ' L' + f(xl) + ' ' + f(yb - r) + ' Q' + f(xl) + ' ' + f(yb) + ' ' + f(xl + r) + ' ' + f(yb) + ' L' + f(xr - r) + ' ' + f(yb) + ' Q' + f(xr) + ' ' + f(yb) + ' ' + f(xr) + ' ' + f(yb - r) + ' L' + f(xr) + ' ' + f(yt) + ' L' + f(xri) + ' ' + f(yt) + ' L' + f(xri) + ' ' + f(yf) + ' L' + f(xli) + ' ' + f(yf) + ' L' + f(xli) + ' ' + f(yt) + ' Z" fill="' + body + '" stroke="currentColor" stroke-width="1.2"/>');
    var lift = o.phoneLift || 0;
    out.push('<rect x="' + f(X(-35.75)) + '" y="' + f(Y(8 + lift)) + '" width="' + f(71.5 * s) + '" height="' + f(7.8 * s) + '" rx="' + f(2.6 * s) + '" fill="' + ph + '" stroke="currentColor" stroke-width=".8"/>');
    out.push('<line x1="' + f(X(-33)) + '" y1="' + f(Y(8 + lift) + 1) + '" x2="' + f(X(33)) + '" y2="' + f(Y(8 + lift) + 1) + '" stroke="#7f8a93" stroke-width="1.4"/>');
    out.push('<rect x="' + f(X(39.5)) + '" y="' + f(Y(7.6)) + '" width="' + f(1.6 * s) + '" height="' + f(1.2 * s) + '" fill="#7d8287"/>');
    out.push('<rect x="' + f(X(39.5)) + '" y="' + f(Y(6.2)) + '" width="' + f(2.6 * s) + '" height="' + f(4 * s) + '" rx="' + f(.8 * s) + '" fill="' + (o.hl === 'tab' ? RED : RED) + '"/>');
    // housing knuckle + leaf
    out.push('<rect x="' + f(X(-41.6)) + '" y="' + f(Y(9.5)) + '" width="' + f(2.4 * s) + '" height="' + f(5 * s) + '" fill="' + body + '" stroke="currentColor" stroke-width="1"/>');
    // cover
    var c = [];
    c.push('<rect x="' + f(ax + 2.1 * s) + '" y="' + f(ay - .9 * s) + '" width="' + f(79 * s) + '" height="' + f(1.8 * s) + '" rx="' + f(.7 * s) + '" fill="' + cov + '" stroke="currentColor" stroke-width="1.2"/>');
    c.push('<rect x="' + f(ax + 81.1 * s) + '" y="' + f(ay - .9 * s) + '" width="' + f(1.3 * s) + '" height="' + f(4.4 * s) + '" fill="' + cov + '" stroke="currentColor" stroke-width="1"/>');
    out.push('<g transform="rotate(' + f(-a) + ' ' + f(ax) + ' ' + f(ay) + ')">' + c.join('') + '</g>');
    out.push('<circle cx="' + f(ax) + '" cy="' + f(ay) + '" r="' + f(D.kR * s) + '" fill="#6b7076" stroke="currentColor" stroke-width="1"/>');
    out.push('<circle cx="' + f(ax) + '" cy="' + f(ay) + '" r="' + f(1.05 * s) + '" fill="#c9cdd1"/>');
    if (o.arc && a > 2) {
      var R = o.arcR || 92, rad = a * Math.PI / 180;
      var ex = ax + R * Math.cos(rad), ey = ay - R * Math.sin(rad);
      out.push('<path d="M' + f(ax + R) + ' ' + f(ay) + ' A' + R + ' ' + R + ' 0 0 0 ' + f(ex) + ' ' + f(ey) + '" class="acc" stroke-dasharray="3 3"/>');
      var mid = rad / 2, tr = R + 22;
      out.push('<text x="' + f(ax + tr * Math.cos(mid)) + '" y="' + f(ay - tr * Math.sin(mid) + 5) + '" text-anchor="middle" class="lab" style="fill:' + RED + '">' + Math.round(a) + '°</text>');
    }
    if (o.labels) {
      var rad2 = a * Math.PI / 180, mx = ax + (2.1 + 60) * s * Math.cos(rad2), my = ay - (2.1 + 60) * s * Math.sin(rad2);
      var nx = -Math.sin(rad2), ny = -Math.cos(rad2);
      if (a > 45) {
        var tx = ax + 81 * s * Math.cos(rad2), tyy = ay - 81 * s * Math.sin(rad2);
        out.push('<text x="' + f(tx + 14) + '" y="' + f(tyy + 8) + '" text-anchor="start" class="lab">Front cover</text>');
      } else out.push('<text x="' + f(mx + nx * 22) + '" y="' + f(my + ny * 22 + 4) + '" text-anchor="middle" class="lab">Front cover</text>');
      out.push('<text x="' + f(ax) + '" y="' + f(gy + 26) + '" text-anchor="middle">Hinge axis</text>');
      out.push('<text x="' + f(X(41) + 6) + '" y="' + f(gy + 26) + '" text-anchor="end">Release tab</text>');
      out.push('<text x="' + f(X(0)) + '" y="' + f(gy + 26) + '" text-anchor="middle">Phone in housing</text>');
    }
    if (o.extra) out.push(o.extra);
    return out.join('');
  }

  function stepsSVG() {
    var base = { s: 1.2, ax: 60, ay: 95 };
    function m(over) { var o = Object.assign({}, base, over); return '<svg viewBox="0 0 200 120" aria-hidden="true">' + end(o) + '</svg>'; }
    var arrow = function (d) { return '<path d="' + d + '" fill="none" stroke="' + RED + '" stroke-width="1.6"/>'; };
    return [
      { t: 'Fit your phone', p: 'Your phone slots into the housing. No pairing, charging or setup in this concept.', svg: m({ angle: 120, phoneLift: 14, extra: arrow('M110 48 V68 M104 62 L110 68 L116 62') }) },
      { t: 'Close the cover', p: 'The cover swings over the screen on its hinge, up to about 120° open.', svg: m({ angle: 32, extra: arrow('M152 38 Q168 58 164 80 M158 74 L164 81 L170 73') }) },
      { t: 'Latch it', p: 'Press the cover shut and the latch holds it closed.', svg: m({ angle: 0, extra: '<text x="166" y="92" text-anchor="start" style="font-size:12px;fill:' + RED + ';font-weight:600">click</text>' }) },
      { t: 'Focus', p: 'Start a session in the app, or simply work. The screen is out of sight.', svg: m({ angle: 0, extra: '<circle cx="108" cy="46" r="18" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M108 46 V35 M108 46 L115 51" stroke="' + RED + '" stroke-width="1.8" fill="none"/>' }) },
      { t: 'Release', p: 'Slide the red tab when you decide to. Never a lock you cannot open.', svg: m({ angle: 18, extra: arrow('M174 110 V92 M168 98 L174 92 L180 98') }) }
    ];
  }

  window.LK_DRAW = { front: front, end: end, steps: stepsSVG };
})();
