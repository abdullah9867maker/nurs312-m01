/* =====================================================================
   particles.js — the living background: one WebGL point cloud.
   Plain WebGL 1, no libraries, no textures loaded from files.

   HOW IT WORKS
   - Every "shape" is a list of N points (x, y, z, w). w = colour mix
     (0 = colour 1, 1 = colour 2). If w >= 2 the point also "flows"
     along x (used for blood-cell streams); its colour is then w - 2.
   - The timeline never touches the GPU directly. It tweens the plain
     object Cloud.S (from, to, morph, position, scale ... colours).
     Every frame the cloud reads Cloud.S and draws. So jumping, going
     back or playing forward always gives the same picture.
   - A morph goes from shape S.from to shape S.to as S.morph goes 0 -> 1.
     Each dot leaves at its own moment (random delay) and swirls in flight.

   CAMERA MATHS (use Cloud.project to pin labels to dots)
   For a model point p:
     1. p is rotated: spin about Y (angle A), tilt about X (S.tilt),
        sway about Z (S.sway * sin(time * 0.4)).
     2. world = p * S.scale + (S.x, S.y, S.z)
     3. camera sits at z = CAMZ (= 6) looking toward -z.
        perspective factor  s = CAMZ / (CAMZ - world.z)
     4. stage pixels:  px = 960 + world.x * s * U
                       py = 540 - world.y * s * U      (U = 270 px / unit)
   So one world unit is 270 px at z = 0, and the stage spans
   x in [-3.56, 3.56], y in [-2, 2] at z = 0.
   Noise, wave, burst and swirl are left out of Cloud.project (they are
   small decorative wobbles).
   ===================================================================== */
(function () {
  'use strict';
  var params = new URLSearchParams(location.search);
  var MODE = params.get('mode');
  var LITE = params.has('lite');
  var N = LITE ? 8000 : (MODE === 'mirror' || MODE === 'preview') ? 6000 : 30000;
  var CAMZ = 6, U = 270;

  /* ---------- seeded random so every shape is identical on every load ---------- */
  var seed = 12345;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function gauss() { var u = rnd() || 1e-9, v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185 * v); }

  /* ---------- sampling helpers ---------- */
  // Area-weighted sampling of a parametric surface f(u, v) -> [x, y, z], u, v in [0, 1].
  function surface(f, count, out, w, G) {
    G = G || 48;
    var areas = [], total = 0, i, j;
    for (i = 0; i < G; i++) for (j = 0; j < G; j++) {
      var a = f(i / G, j / G), b = f((i + 1) / G, j / G), c = f(i / G, (j + 1) / G);
      var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      var vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      var cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
      total += Math.sqrt(cx * cx + cy * cy + cz * cz) + 1e-9;
      areas.push(total);
    }
    for (var k = 0; k < count; k++) {
      var r = rnd() * total, lo = 0, hi = areas.length - 1;
      while (lo < hi) { var m = (lo + hi) >> 1; if (areas[m] < r) lo = m + 1; else hi = m; }
      var gi = Math.floor(lo / G), gj = lo % G;
      var p = f((gi + rnd()) / G, (gj + rnd()) / G);
      out.push(p[0], p[1], p[2], typeof w === 'function' ? w(p) : w);
    }
  }
  // Points along a curve c(t) -> [x, y, z], t in [0, 1], with a little thickness.
  function curve(c, count, out, w, thick) {
    // arc-length weighting
    var S = 200, lens = [0], total = 0, prev = c(0);
    for (var i = 1; i <= S; i++) { var p = c(i / S); total += Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]); lens.push(total); prev = p; }
    for (var k = 0; k < count; k++) {
      var r = rnd() * total, lo = 0, hi = S;
      while (lo < hi) { var m = (lo + hi) >> 1; if (lens[m] < r) lo = m + 1; else hi = m; }
      var q = c(Math.max(0, (lo - 1 + rnd())) / S), t = thick || 0;
      out.push(q[0] + gauss() * t, q[1] + gauss() * t, q[2] + gauss() * t, typeof w === 'function' ? w(q) : w);
    }
  }
  function ellipsoid(cx, cy, cz, rx, ry, rz) {
    return function (u, v) {
      var th = u * 6.283185, ph = v * Math.PI;
      return [cx + rx * Math.sin(ph) * Math.cos(th), cy + ry * Math.cos(ph), cz + rz * Math.sin(ph) * Math.sin(th)];
    };
  }
  // Surface of revolution about the X axis: radius r(t) at x = x0 + t * len.
  function revolveX(x0, len, r, cy, cz) {
    return function (u, v) { var x = x0 + u * len, rr = r(u), a = v * 6.283185; return [x, cy + rr * Math.cos(a), cz + rr * Math.sin(a)]; };
  }
  function torus(R, r) {
    return function (u, v) {
      var a = u * 6.283185, b = v * 6.283185;
      return [(R + r * Math.cos(b)) * Math.cos(a), r * Math.sin(b), (R + r * Math.cos(b)) * Math.sin(a)];
    };
  }
  // Biconcave red-cell profile (Evans & Fung): half-thickness at radius rho (0..1).
  function rbcHalf(rho) { var s = Math.max(0, 1 - rho * rho); return 0.5 * Math.sqrt(s) * (0.207 + 2.003 * rho * rho - 1.123 * rho * rho * rho * rho); }
  function rbcSurface(R) {
    return function (u, v) {
      var top = v < 0.5, rho = Math.min(0.999, top ? v * 2 : (1 - v) * 2), a = u * 6.283185;
      var h = rbcHalf(rho) * R * 0.9;
      return [R * rho * Math.cos(a), top ? h : -h, R * rho * Math.sin(a)];
    };
  }
  function transform(pts, start, m) { // m: {rx, ry, s, tx, ty, tz}
    for (var i = start; i < pts.length; i += 4) {
      var x = pts[i] * (m.s || 1), y = pts[i + 1] * (m.s || 1), z = pts[i + 2] * (m.s || 1), c, s, t;
      if (m.rx) { c = Math.cos(m.rx); s = Math.sin(m.rx); t = y * c - z * s; z = y * s + z * c; y = t; }
      if (m.ry) { c = Math.cos(m.ry); s = Math.sin(m.ry); t = x * c + z * s; z = -x * s + z * c; x = t; }
      if (m.rz) { c = Math.cos(m.rz); s = Math.sin(m.rz); t = x * c - y * s; y = x * s + y * c; x = t; }
      pts[i] = x + (m.tx || 0); pts[i + 1] = y + (m.ty || 0); pts[i + 2] = z + (m.tz || 0);
    }
  }
  function sickleSurface(R) { // crescent: tube along an arc, tapering at the tips, flattened
    return function (u, v) {
      var a = -1.9 + u * 3.8, taper = Math.pow(Math.cos(a / 3.8 * Math.PI), 0.7) * 0.34 * R + 0.02;
      var cx = R * Math.cos(a), cy = R * Math.sin(a), b = v * 6.283185;
      var nx = Math.cos(a), ny = Math.sin(a);
      return [cx + nx * taper * Math.cos(b), cy + ny * taper * Math.cos(b), taper * 0.45 * Math.sin(b)];
    };
  }
  // fill to exactly N points (repeat or trim), shuffle so morph delays are mixed
  function finish(pts) {
    var out = new Float32Array(N * 4), have = pts.length / 4;
    for (var i = 0; i < N; i++) {
      var k = have ? (i < have ? i : Math.floor(rnd() * have)) : 0;
      out[i * 4] = pts[k * 4] || 0; out[i * 4 + 1] = pts[k * 4 + 1] || 0; out[i * 4 + 2] = pts[k * 4 + 2] || 0; out[i * 4 + 3] = pts[k * 4 + 3] || 0;
    }
    for (i = N - 1; i > 0; i--) { // Fisher–Yates on whole points
      var j = Math.floor(rnd() * (i + 1));
      for (var c = 0; c < 4; c++) { var t = out[i * 4 + c]; out[i * 4 + c] = out[j * 4 + c]; out[j * 4 + c] = t; }
    }
    return out;
  }
  function share(f) { return Math.max(1, Math.round(N * f)); }

  /* ---------- the shapes (all schematic, non-graphic) ---------- */
  var SHAPES = {
    // Start screen: a calm, wide drifting dust field.
    drift: function () {
      var p = [];
      for (var i = 0; i < N; i++) { var r = Math.pow(rnd(), 0.6) * 5, a = rnd() * 6.283; p.push(Math.cos(a) * r * 1.2, gauss() * 0.5, Math.sin(a) * r * 0.8 - 1, rnd() < 0.08 ? 1 : 0); }
      return p;
    },
    // A vessel (faint wall) with healthy biconcave cells flowing through it.
    stream: function () {
      var p = [];
      surface(revolveX(-4.5, 9, function () { return 0.95; }, 0, 0), share(0.22), p, 0, 32);
      var cells = 70, per = Math.floor(N * 0.78 / cells);
      for (var c = 0; c < cells; c++) {
        var start = p.length;
        surface(rbcSurface(0.26), per, p, 2, 20);
        var rr = Math.sqrt(rnd()) * 0.6, a = rnd() * 6.283;
        transform(p, start, { rx: rnd() * 6.28, rz: rnd() * 6.28, tx: -4.5 + rnd() * 9, ty: rr * Math.cos(a), tz: rr * Math.sin(a) });
      }
      return p;
    },
    // One large healthy red cell (biconcave disc), tilted to show the dimple.
    rbc: function () { var p = []; surface(rbcSurface(1.5), N, p, 0, 64); transform(p, 0, { rx: 1.1 }); return p; },
    // One large sickled cell (crescent).
    sickle: function () { var p = []; surface(sickleSurface(1.25), N, p, 1, 64); transform(p, 0, { rx: 0.35 }); return p; },
    // Beta-globin DNA double helix; one rung pair highlighted (the point mutation). Illustrative.
    helix: function () {
      var p = [], L = 6, turns = 3.2;
      function strand(ph) { return function (t) { var a = t * turns * 6.283 + ph; return [-L / 2 + t * L, 0.7 * Math.cos(a), 0.7 * Math.sin(a)]; }; }
      curve(strand(0), share(0.32), p, 0, 0.035);
      curve(strand(Math.PI), share(0.32), p, 0, 0.035);
      var rungs = 34, per = Math.floor(N * 0.36 / rungs);
      for (var r = 0; r < rungs; r++) {
        var t = (r + 0.5) / rungs, a = t * turns * 6.283, x = -L / 2 + t * L, mut = (r === 17 || r === 18) ? 1 : 0;
        for (var k = 0; k < per; k++) { var s = rnd() * 2 - 1; p.push(x + gauss() * 0.02, 0.7 * s * Math.cos(a), 0.7 * s * Math.sin(a), mut); }
      }
      return p;
    },
    // A three-generation family network: nodes and links; red-tinted nodes = carriers. Illustrative only.
    family: function () {
      var p = [], nodes = [[-1.2, 1.4], [1.2, 1.4], [-2.4, 0], [-0.8, 0], [0.8, 0], [2.4, 0], [-1.6, -1.4], [0, -1.4], [1.6, -1.4]];
      var carrier = [1, 0, 1, 0, 0, 1, 0, 1, 0];
      var links = [[0, 1], [0, 3], [1, 4], [3, 4], [2, 3], [4, 5], [3, 7], [4, 7], [7, 6], [7, 8]];
      links.forEach(function (l) { var a = nodes[l[0]], b = nodes[l[1]]; curve(function (t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0]; }, share(0.025), p, 0, 0.012); });
      nodes.forEach(function (n, i) { var st = p.length; surface(ellipsoid(0, 0, 0, 0.32, 0.32, 0.32), share(0.07), p, carrier[i] ? function (q) { return q[0] > 0 ? 1 : 0; } : 0, 24); transform(p, st, { tx: n[0], ty: n[1] }); });
      return p;
    },
    // Vaso-occlusion: a vessel that narrows, sickled cells jammed at the narrowing, healthy cells upstream.
    occlusion: function () {
      var p = [];
      surface(revolveX(-4.2, 8.4, function (t) { var x = t * 8.4 - 4.2; return 0.95 - 0.55 * Math.exp(-x * x / 0.9); }, 0, 0), share(0.24), p, 0, 40);
      var jam = 26, per = Math.floor(N * 0.46 / jam);
      for (var c = 0; c < jam; c++) {
        var st = p.length, x = -1.6 + Math.pow(rnd(), 0.7) * 1.9, rad = 0.95 - 0.55 * Math.exp(-x * x / 0.9) - 0.15;
        surface(sickleSurface(0.24), per, p, 1, 18);
        var a = rnd() * 6.283, rr = rnd() * Math.max(0.05, rad);
        transform(p, st, { rx: rnd() * 6.28, ry: rnd() * 6.28, rz: rnd() * 6.28, tx: x, ty: rr * Math.cos(a), tz: rr * Math.sin(a) });
      }
      var up = 16, per2 = Math.floor(N * 0.28 / up);
      for (c = 0; c < up; c++) {
        st = p.length; surface(rbcSurface(0.24), per2, p, 0, 16);
        a = rnd() * 6.283; rr = rnd() * 0.55;
        transform(p, st, { rx: rnd() * 6.28, rz: rnd() * 6.28, tx: -4 + rnd() * 2.2, ty: rr * Math.cos(a), tz: rr * Math.sin(a) });
      }
      return p;
    },
    // Schematic anatomy: a long bone with marrow (left), a kidney (centre) and a small spleen (right).
    anatomy: function () {
      var p = [], st;
      st = p.length;
      surface(revolveX(-1.6, 3.2, function (t) { var e = Math.exp(-Math.pow((t - 0) / 0.09, 2)) + Math.exp(-Math.pow((t - 1) / 0.09, 2)); return 0.16 + 0.26 * e; }, 0, 0), share(0.34), p, 0, 48);
      surface(revolveX(-1.3, 2.6, function () { return 0.08; }, 0, 0), share(0.1), p, 1, 24);
      transform(p, st, { rz: 1.35, tx: -2.3 });
      st = p.length;
      surface(function (u, v) { var q = ellipsoid(0, 0, 0, 0.55, 0.95, 0.35)(u, v); var dent = 0.32 * Math.exp(-(q[1] * q[1]) / 0.15) * Math.max(0, q[0]) / 0.55; return [q[0] - dent, q[1], q[2]]; }, share(0.34), p, 0, 48);
      transform(p, st, { ry: 0.3 });
      st = p.length;
      surface(ellipsoid(0, 0, 0, 0.32, 0.6, 0.22), share(0.22), p, 0.6, 32);
      transform(p, st, { rz: -0.5, tx: 2.3, ty: 0.2 });
      return p;
    },
    // Dotted growth-curve family (schematic; the real WHO chart is drawn in SVG).
    growth: function () {
      var p = [], offs = [-0.9, -0.45, 0, 0.45, 0.9];
      offs.forEach(function (o, i) {
        curve(function (t) { var x = -3 + t * 6; return [x, -1.4 + 2.6 * (1 - Math.exp(-(t + 0.15) * 1.6)) + o * (0.4 + t * 0.6), 0]; }, share(i === 2 ? 0.28 : 0.15), p, i === 2 ? 0.3 : 0, 0.01);
      });
      for (var i = p.length / 4; i < N; i++) p.push(-3.2 + rnd() * 6.4, -1.8 + rnd() * 3.6, -0.6 - rnd(), 0); // faint field
      return p;
    },
    // Calm dim grid plane (for table pages).
    grid: function () {
      var p = [];
      for (var i = 0; i < N; i++) { var gx = Math.round((rnd() * 8 - 4) * 2) / 2, gz = Math.round((rnd() * 6 - 3) * 2) / 2; var along = rnd() < 0.5; p.push(along ? rnd() * 8 - 4 : gx, -1.2, along ? gz : rnd() * 6 - 3, 0); }
      return p;
    },
    // Data clusters (left) linked to diagnoses (right).
    network: function () {
      var p = [], L = [[-2.2, 1.2], [-2.4, 0], [-2.2, -1.2]], R = [[2.0, 0.9], [2.2, -0.2], [2.0, -1.3]];
      var links = [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 0]];
      links.forEach(function (l) { var a = L[l[0]], b = R[l[1]]; curve(function (t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * 0.25, 0]; }, share(0.05), p, 0, 0.015); });
      L.forEach(function (n) { var st = p.length; for (var k = 0; k < share(0.1); k++) p.push(n[0] + gauss() * 0.22, n[1] + gauss() * 0.22, gauss() * 0.22, 0); });
      R.forEach(function (n) { var st = p.length; surface(ellipsoid(n[0], n[1], 0, 0.3, 0.3, 0.3), share(0.0567), p, 1, 20); });
      return p;
    },
    // Home outline (walls as box edges, roof as a prism).
    home: function () {
      var p = [], e = [[-1, -1, -1, 1, -1, -1], [-1, -1, 1, 1, -1, 1], [-1, -1, -1, -1, -1, 1], [1, -1, -1, 1, -1, 1], [-1, -1, -1, -1, 0.6, -1], [1, -1, -1, 1, 0.6, -1], [-1, -1, 1, -1, 0.6, 1], [1, -1, 1, 1, 0.6, 1], [-1, 0.6, -1, 1, 0.6, -1], [-1, 0.6, 1, 1, 0.6, 1], [-1, 0.6, -1, -1, 0.6, 1], [1, 0.6, -1, 1, 0.6, 1], [-1, 0.6, -1, 0, 1.6, -1], [1, 0.6, -1, 0, 1.6, -1], [-1, 0.6, 1, 0, 1.6, 1], [1, 0.6, 1, 0, 1.6, 1], [0, 1.6, -1, 0, 1.6, 1], [-0.25, -1, 1, -0.25, -0.1, 1], [0.25, -1, 1, 0.25, -0.1, 1], [-0.25, -0.1, 1, 0.25, -0.1, 1]];
      e.forEach(function (s) { curve(function (t) { return [s[0] + (s[3] - s[0]) * t, s[1] + (s[4] - s[1]) * t, s[2] + (s[5] - s[2]) * t]; }, share(0.7 / e.length), p, 0, 0.012); });
      for (var i = p.length / 4; i < N; i++) { var r = Math.sqrt(rnd()) * 2.6, a = rnd() * 6.283; p.push(Math.cos(a) * r, -1.02, Math.sin(a) * r, 0.15); }
      return p;
    },
    // Water drops (hydration).
    drops: function () {
      var p = [], D = [[-1.8, 0.4, 0.9], [0, 0.0, 1.2], [1.8, 0.5, 0.8], [-0.9, -1.2, 0.5], [1.0, -1.3, 0.55]];
      D.forEach(function (d) {
        var st = p.length;
        surface(function (u, v) { var a = u * 6.283, t = v; var y = 1 - 2 * t; var r = Math.sin(Math.PI * t) * Math.pow(t, 0.9) * 0.9; return [r * Math.cos(a), y, r * Math.sin(a)]; }, share(0.19), p, 0, 40);
        transform(p, st, { s: d[2], tx: d[0], ty: d[1] });
      });
      return p;
    },
    // Gibbs' reflective cycle: a slowly turning ring with six nodes.
    ring6: function () {
      var p = [];
      surface(torus(1.6, 0.04), share(0.3), p, 0, 48);
      for (var k = 0; k < 6; k++) { var a = k / 6 * 6.283, st = p.length; surface(ellipsoid(0, 0, 0, 0.24, 0.24, 0.24), share(0.11), p, k === 0 ? 1 : 0, 20); transform(p, st, { tx: Math.cos(a) * 1.6, tz: Math.sin(a) * 1.6 }); }
      return p;
    }
  };
  var NAMES = Object.keys(SHAPES);

  /* ---------- state the timeline animates ---------- */
  var S = {
    from: 0, to: 0, morph: 1,
    x: 0, y: 0, z: 0, scale: 1, tilt: 0, spin: 0.05, lock: 0, lockAngle: 0, sway: 0,
    opacity: 1, size: 1, noise: 1, wave: 0, burst: 0, swirl: 1, flow: 0.25,
    c1r: 0.55, c1g: 0.75, c1b: 1.0,     // soft oxygen blue
    c2r: 0.86, c2g: 0.16, c2b: 0.24     // deep blood red
  };

  var gl, canvas, prog, buffers = [], rndBuf, loc = {}, ready = false, t0 = performance.now(), last = t0, freeAngle = 0, angle = 0;

  var VS = [
    'precision highp float;',
    'attribute vec4 aFrom; attribute vec4 aTo; attribute vec4 aRnd;',
    'uniform float uMorph, uTime, uScale, uTilt, uAngle, uSway, uSize, uNoise, uWave, uBurst, uSwirl, uFlow, uDpr, uU, uCamZ;',
    'uniform vec3 uPos;',
    'varying float vMix; varying float vA;',
    'vec3 flowp(vec4 p){ vec3 q = p.xyz; if (p.w >= 1.5) { q.x = mod(q.x + 4.5 + uTime * uFlow * (0.8 + aRnd.y*0.4), 9.0) - 4.5; } return q; }',
    'void main(){',
    '  float d = aRnd.x * 0.6;',
    '  float m = clamp((uMorph - d) / 0.4, 0.0, 1.0); m = m*m*(3.0-2.0*m);',
    '  vec3 p = mix(flowp(aFrom), flowp(aTo), m);',
    '  float wf = aFrom.w >= 1.5 ? aFrom.w - 2.0 : aFrom.w; float wt = aTo.w >= 1.5 ? aTo.w - 2.0 : aTo.w;',
    '  vMix = mix(wf, wt, m);',
    '  float fly = sin(m * 3.14159);',
    '  float sa = fly * uSwirl * (aRnd.w > 0.5 ? 1.0 : -1.0) * (0.8 + aRnd.y * 1.4);',
    '  float cs = cos(sa), sn = sin(sa); p = vec3(p.x*cs + p.z*sn, p.y + fly*uSwirl*0.6*(aRnd.y-0.5), -p.x*sn + p.z*cs);',
    '  p += uNoise * 0.035 * vec3(sin(uTime*0.7 + aRnd.y*40.0), cos(uTime*0.6 + aRnd.z*40.0), sin(uTime*0.5 + aRnd.x*40.0));',
    '  p.y += uWave * 0.18 * sin(p.x * 2.0 + uTime * 1.5);',
    '  p *= 1.0 + uBurst * (0.5 + aRnd.y);',
    '  float c = cos(uAngle), s = sin(uAngle); p = vec3(p.x*c + p.z*s, p.y, -p.x*s + p.z*c);',
    '  c = cos(uTilt); s = sin(uTilt); p = vec3(p.x, p.y*c - p.z*s, p.y*s + p.z*c);',
    '  float sw = uSway * sin(uTime * 0.4); c = cos(sw); s = sin(sw); p = vec3(p.x*c - p.y*s, p.x*s + p.y*c, p.z);',
    '  vec3 w = p * uScale + uPos;',
    '  float persp = uCamZ / max(0.3, uCamZ - w.z);',
    '  gl_Position = vec4(w.x * persp * uU / 960.0, w.y * persp * uU / 540.0, 0.0, 1.0);',
    '  gl_PointSize = uSize * (1.8 + aRnd.z * 2.6) * persp * uDpr;',
    '  vA = clamp(persp * 0.9, 0.2, 1.4) * (0.55 + aRnd.y * 0.45);',
    '}'
  ].join('\n');
  var FS = [
    'precision mediump float;',
    'uniform vec3 uC1, uC2; uniform float uOpacity;',
    'varying float vMix; varying float vA;',
    'void main(){',
    '  vec2 q = gl_PointCoord - 0.5; float r = length(q);',
    '  float a = smoothstep(0.5, 0.0, r); a *= a;',
    '  vec3 col = mix(uC1, uC2, clamp(vMix, 0.0, 1.0));',
    '  gl_FragColor = vec4(col * a * vA * uOpacity, 0.0); // alpha 0 = pure additive glow over the page (never darkens it)',
    '}'
  ].join('\n');

  function compile(type, src) {
    var sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    return sh;
  }

  function init(cv) {
    canvas = cv;
    gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: MODE === 'thumb' });
    if (!gl) { console.warn('WebGL not available: the background cloud is off.'); return; }
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    ['aFrom', 'aTo', 'aRnd'].forEach(function (n) { loc[n] = gl.getAttribLocation(prog, n); });
    ['uMorph', 'uTime', 'uScale', 'uTilt', 'uAngle', 'uSway', 'uSize', 'uNoise', 'uWave', 'uBurst', 'uSwirl', 'uFlow', 'uDpr', 'uU', 'uCamZ', 'uPos', 'uC1', 'uC2', 'uOpacity'].forEach(function (n) { loc[n] = gl.getUniformLocation(prog, n); });
    NAMES.forEach(function (name) {
      var data = finish(SHAPES[name]());
      var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      buffers.push(b);
    });
    var r = new Float32Array(N * 4);
    for (var i = 0; i < N * 4; i++) r[i] = rnd();
    rndBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, rndBuf); gl.bufferData(gl.ARRAY_BUFFER, r, gl.STATIC_DRAW);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    ready = true;
    resize(1);
  }

  var dprScale = 1;
  function resize(stageScale) {
    if (!canvas) return;
    var dpr = LITE ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    dprScale = Math.max(0.5, stageScale * dpr);
    var w = Math.round(1920 * dprScale), h = Math.round(1080 * dprScale);
    if (MODE === 'thumb') { w = 1920; h = 1080; dprScale = 1; }
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  }

  function attr(l, buf) { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 0, 0); }

  function frame(now) {
    var dt = Math.min(0.1, (now - last) / 1000); last = now;
    var time = (now - t0) / 1000;
    freeAngle += dt * S.spin;
    var target = S.lockAngle + Math.round((freeAngle - S.lockAngle) / 6.283185) * 6.283185;
    angle = freeAngle + (target - freeAngle) * Math.max(0, Math.min(1, S.lock));
    if (!ready) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (S.opacity <= 0.001) return;
    var f = Math.max(0, Math.min(NAMES.length - 1, Math.round(S.from))), t = Math.max(0, Math.min(NAMES.length - 1, Math.round(S.to)));
    attr(loc.aFrom, buffers[f]); attr(loc.aTo, buffers[t]); attr(loc.aRnd, rndBuf);
    gl.uniform1f(loc.uMorph, S.morph); gl.uniform1f(loc.uTime, time); gl.uniform1f(loc.uScale, S.scale);
    gl.uniform1f(loc.uTilt, S.tilt); gl.uniform1f(loc.uAngle, angle); gl.uniform1f(loc.uSway, S.sway);
    gl.uniform1f(loc.uSize, S.size * (LITE ? 1.4 : 1)); gl.uniform1f(loc.uNoise, S.noise); gl.uniform1f(loc.uWave, S.wave);
    gl.uniform1f(loc.uBurst, S.burst); gl.uniform1f(loc.uSwirl, S.swirl); gl.uniform1f(loc.uFlow, S.flow);
    gl.uniform1f(loc.uDpr, dprScale); gl.uniform1f(loc.uU, U); gl.uniform1f(loc.uCamZ, CAMZ);
    gl.uniform3f(loc.uPos, S.x, S.y, S.z);
    gl.uniform3f(loc.uC1, S.c1r, S.c1g, S.c1b); gl.uniform3f(loc.uC2, S.c2r, S.c2g, S.c2b);
    // fewer dots look dimmer; compensate a little
    gl.uniform1f(loc.uOpacity, S.opacity * (N < 10000 ? 2.2 : 1.15));
    gl.drawArrays(gl.POINTS, 0, N);
  }

  // Project a model-space point to stage pixels (see CAMERA MATHS above).
  function project(x, y, z) {
    var c = Math.cos(angle), s = Math.sin(angle), px = x * c + z * s, pz = -x * s + z * c; x = px; z = pz;
    c = Math.cos(S.tilt); s = Math.sin(S.tilt); var py = y * c - z * s; z = y * s + z * c; y = py;
    var wx = x * S.scale + S.x, wy = y * S.scale + S.y, wz = z * S.scale + S.z, k = CAMZ / Math.max(0.3, CAMZ - wz);
    return { x: 960 + wx * k * U, y: 540 - wy * k * U };
  }

  function shape(name) { var i = NAMES.indexOf(name); if (i < 0) throw new Error('Unknown cloud shape: ' + name + '. Known: ' + NAMES.join(', ')); return i; }

  window.Cloud = { S: S, init: init, frame: frame, resize: resize, project: project, shape: shape, names: NAMES, count: N };
})();
