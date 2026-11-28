/* =====================================================================
   kit.js — builds a page from its markup.
   Put data-step="n" on any element in a page's <section>: it arrives on
   click n of that page (step 1 = when the page arrives).
     - plain elements fade up
     - <path class="draw"> lines draw themselves
     - table rows are highlighted while they are the newest
     - data-count="7.8" data-dec="1" counts up to the number
     - data-type types the text out (layout never shifts)
   K.page(B, cfg) then makes one click per step, with cfg.notes[n-1] as
   the speaker notes for step n.
   ===================================================================== */
(function () {
  'use strict';
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28); }

  // every page states the whole cloud pose, so pages never inherit an odd position from the page before
  var CLOUD_DEFAULT = { x: 0, y: 0, z: 0, scale: 1, tilt: 0, spin: 0.05, lock: 0, lockAngle: 0, sway: 0, opacity: 0.5, size: 1, noise: 1, wave: 0, burst: 0, swirl: 1.2, flow: 0.25 };
  var CLOUD_PRESET = {
    grid: { x: 0, y: -0.3, z: -1, scale: 0.9, tilt: 0.1, spin: 0, lock: 1, lockAngle: 0 },
    stream: { spin: 0, lock: 1, lockAngle: 0.2 },
    occlusion: { spin: 0, lock: 1, lockAngle: 0, flow: 0 },
    growth: { spin: 0, lock: 1 }, family: { spin: 0, lock: 1 }, network: { spin: 0.05 }
  };
  function page(B, cfg) {
    var s = B.scene(cfg.title, cfg.presenter || null), root = s.el, tl = B.tl;
    var key = cfg.key || slug(cfg.title);
    var els = $$('[data-step]', root), steps = {}, max = 0;
    els.forEach(function (e) {
      var n = +e.getAttribute('data-step'); max = Math.max(max, n);
      (steps[n] = steps[n] || []).push(e);
      if (e.classList.contains('draw') && e.getTotalLength) {
        var len = Math.ceil(e.getTotalLength()) + 2;
        gsap.set(e, { strokeDasharray: len, strokeDashoffset: len });
      } else gsap.set(e, { autoAlpha: 0, y: e.hasAttribute('data-noy') || e.namespaceURI === 'http://www.w3.org/2000/svg' ? 0 : 22 });
      if (e.hasAttribute('data-count')) {
        var dec = +(e.getAttribute('data-dec') || 0), pre = e.getAttribute('data-pre') || '', suf = e.getAttribute('data-suf') || '';
        e._count = Deck.counter(e, function (v) { return pre + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf; });
      }
      if (e.hasAttribute('data-type')) e._type = Deck.typer(e);
    });
    // counters, typed text and late items inside a step element follow that element
    var extras = {};
    $$('[data-count], [data-type], [data-late]', root).forEach(function (e) {
      var host = e.hasAttribute('data-step') ? e : e.closest('[data-step]');
      var n = host ? +host.getAttribute('data-step') : 1;
      if (!e.hasAttribute('data-step')) {
        if (e.hasAttribute('data-count')) { var dec = +(e.getAttribute('data-dec') || 0); e._count = Deck.counter(e, function (v) { return v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); }); }
        if (e.hasAttribute('data-type')) e._type = Deck.typer(e);
        if (e.hasAttribute('data-late')) gsap.set(e, { autoAlpha: 0 });
        (extras[n] = extras[n] || []).push(e);
      }
    });
    // the presenter tag arrives with step 1
    var tag = root.querySelector('.presenter-tag');
    if (tag) { gsap.set(tag, { autoAlpha: 0 }); (steps[1] = steps[1] || []).unshift(tag); max = Math.max(max, 1); }
    var notes = cfg.notes || [];
    max = Math.max(max, notes.length, 1);
    var activeRows = [];
    for (var n = 1; n <= max; n++) {
      var t = B.t();
      if (n === 1) {
        if (cfg.cloud) B.cloud(cfg.cloud[0], Object.assign({ at: t, dur: 2.6 }, CLOUD_DEFAULT, CLOUD_PRESET[cfg.cloud[0]] || {}, cfg.cloud[1] || {}));
        if (cfg.bg) B.bg(cfg.bg[0], cfg.bg[1], 2.2, t);
      }
      if (cfg.cloudAt && cfg.cloudAt[n]) B.cloud(cfg.cloudAt[n][0], Object.assign({ at: t, dur: 2.4 }, cfg.cloudAt[n][1] || {}));
      if (cfg.dialsAt && cfg.dialsAt[n]) B.dials(cfg.dialsAt[n], 1.6, t);
      if (activeRows.length) { tl.set(activeRows, { attr: { 'data-active': '0' } }, t); activeRows = []; }
      var list = steps[n] || [], k = 0, stag = cfg.stagger || 0.09, base = t + (n === 1 ? 0.15 : 0.05);
      list.forEach(function (e) {
        var at = base + (k++) * stag;
        if (e.classList && e.classList.contains('head')) at += 0.55;
        if (e.classList.contains('draw')) tl.to(e, { strokeDashoffset: 0, duration: +(e.getAttribute('data-dur') || 0.8), ease: 'power2.inOut' }, at);
        else tl.to(e, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' }, at);
        if (e.tagName === 'TR') { tl.set(e, { attr: { 'data-active': '1' } }, at); activeRows.push(e); }
        if (e._count) tl.to(e._count, { v: +e.getAttribute('data-count'), duration: 1.3, ease: 'power2.out' }, at + 0.1);
        if (e._type) tl.to(e._type, { p: 1, duration: Math.min(2.2, 0.03 * e.textContent.length + 0.3), ease: 'none' }, at + 0.15);
      });
      (extras[n] || []).forEach(function (e, j) {
        var at2 = base + 0.25 + j * 0.05;
        if (e._count) tl.to(e._count, { v: +e.getAttribute('data-count'), duration: 1.3, ease: 'power2.out' }, at2);
        if (e._type) tl.to(e._type, { p: 1, duration: Math.min(2.4, 0.022 * e.textContent.length + 0.3), ease: 'none' }, at2);
        if (e.hasAttribute('data-late')) tl.to(e, { autoAlpha: 1, duration: 0.4 }, base + +e.getAttribute('data-late'));
      });
      if (cfg.onStep && cfg.onStep[n]) cfg.onStep[n](t, s);
      if (n === max && activeRows.length) { tl.set(activeRows, { attr: { 'data-active': '0' } }, B.t() + 0.9); activeRows = []; }
      tl.to({}, { duration: 0.05 }, B.t());
      B.beat(key + '-' + n, notes[n - 1] || '');
    }
    return s;
  }

  /* ---------- flow diagrams: boxes + arrows drawn one by one ----------
     K.flow(container, { nodes: [{id, x, y, w, h, html, cls, step}], edges: [{from, to, step, dashed, bend}] })
     Coordinates are px inside the container. */
  function flow(container, spec) {
    container = typeof container === 'string' ? document.querySelector(container) : container;
    var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), map = {};
    svg.setAttribute('class', 'flow-svg'); svg.setAttribute('width', container.offsetWidth || 1660); svg.setAttribute('height', container.offsetHeight || 760);
    container.appendChild(svg);
    spec.nodes.forEach(function (n) {
      var d = document.createElement('div');
      d.className = 'node ' + (n.cls || ''); d.innerHTML = n.html;
      d.style.left = n.x + 'px'; d.style.top = n.y + 'px'; d.style.width = n.w + 'px'; if (n.h) d.style.minHeight = n.h + 'px';
      if (n.step) d.setAttribute('data-step', n.step);
      container.appendChild(d); map[n.id] = { n: n, el: d };
    });
    function box(id) { var m = map[id], h = m.el.offsetHeight || m.n.h || 80; return { x: m.n.x, y: m.n.y, w: m.n.w, h: h, cx: m.n.x + m.n.w / 2, cy: m.n.y + h / 2 }; }
    function edgePoint(b, tx, ty) { // where the line from the centre toward (tx,ty) leaves the box
      var dx = tx - b.cx, dy = ty - b.cy, sx = dx ? (b.w / 2) / Math.abs(dx) : 1e9, sy = dy ? (b.h / 2) / Math.abs(dy) : 1e9, s = Math.min(sx, sy);
      return { x: b.cx + dx * s, y: b.cy + dy * s };
    }
    (spec.edges || []).forEach(function (e) {
      var a = box(e.from), b = box(e.to), p = edgePoint(a, b.cx, b.cy), q = edgePoint(b, a.cx, a.cy);
      var gap = 8, L = Math.hypot(q.x - p.x, q.y - p.y) || 1, ux = (q.x - p.x) / L, uy = (q.y - p.y) / L;
      var x1 = p.x + ux * 4, y1 = p.y + uy * 4, x2 = q.x - ux * gap, y2 = q.y - uy * gap;
      var path = document.createElementNS(NS, 'path'), d;
      if (e.bend) { var mx = (x1 + x2) / 2 - uy * e.bend, my = (y1 + y2) / 2 + ux * e.bend; d = 'M' + x1 + ',' + y1 + ' Q' + mx + ',' + my + ' ' + x2 + ',' + y2; ux = x2 - mx; uy = y2 - my; var l2 = Math.hypot(ux, uy); ux /= l2; uy /= l2; }
      else d = 'M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2;
      path.setAttribute('d', d); path.setAttribute('class', 'edge draw' + (e.dashed ? ' dashed' : '') + (e.cls ? ' ' + e.cls : ''));
      if (e.step) path.setAttribute('data-step', e.step);
      svg.appendChild(path);
      var head = document.createElementNS(NS, 'path'), hx = x2 + ux * gap * 0.2, hy = y2 + uy * gap * 0.2, s2 = 13;
      head.setAttribute('d', 'M' + (hx) + ',' + (hy) + ' L' + (hx - ux * s2 - uy * s2 * 0.55) + ',' + (hy - uy * s2 + ux * s2 * 0.55) + ' L' + (hx - ux * s2 + uy * s2 * 0.55) + ',' + (hy - uy * s2 - ux * s2 * 0.55) + ' Z');
      head.setAttribute('class', 'head' + (e.cls ? ' ' + e.cls : '')); if (e.step) head.setAttribute('data-step', e.step);
      svg.appendChild(head);
    });
    return map;
  }

  window.K = { page: page, flow: flow, slug: slug };
})();
