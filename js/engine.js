/* =====================================================================
   engine.js — beats, navigation, keys, overlays, presenter link.

   WORDS
   - beat  : a point where the show stops and waits for a click.
   - scene : one page. A scene can hold several beats.
   - The whole show is ONE paused GSAP timeline (Deck.tl).
     Next tweens the timeline's time to the next beat (linear ease).
     Back tweens it to the previous beat, 1.8x faster.

   RULES THAT KEEP BACK AND JUMPING CORRECT (scene authors, read this)
   - Set every starting state up front with gsap.set (NOT on the timeline).
   - On the timeline use only .to() and .set(). Never .from() / .fromTo().
   - Anything drawn by code is driven by a watcher: tween a plain object,
     and Deck.watch(obj, draw) redraws when its values change.
   ===================================================================== */
(function () {
  'use strict';
  var params = new URLSearchParams(location.search);
  var MODE = params.get('mode');               // null | 'mirror' | 'preview' | 'thumb'
  var EMBED = MODE === 'mirror' || MODE === 'preview' || MODE === 'thumb';
  var LITE = params.has('lite');
  var SET = window.SETTINGS || { members: [], parts: [] };

  var tl, beats = [], scenes = [], cur = 0, nav = null, navTarget = -1;
  var watchers = [], blank = null, presenterWin = null, digitBuf = '', digitTimer = null;
  var stage, viewport, built = false, startedAt = null;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ------------------------------------------------------------------
     Watchers: redraw code-drawn things when a state object changes.
     ------------------------------------------------------------------ */
  function watch(obj, draw) {
    var w = { obj: obj, draw: draw, last: null };
    watchers.push(w); check(w, true);
    return obj;
  }
  function check(w, force) {
    var keys = Object.keys(w.obj), s = '';
    for (var i = 0; i < keys.length; i++) { var v = w.obj[keys[i]]; if (typeof v !== 'object') s += keys[i] + ':' + v + ';'; }
    if (force || s !== w.last) { w.last = s; try { w.draw(w.obj); } catch (e) { console.error(e); } }
  }

  /* ------------------------------------------------------------------
     Text helpers
     ------------------------------------------------------------------ */
  // Wrap words and characters in spans for staggered text. Returns {words, chars}.
  function split(node) {
    node = typeof node === 'string' ? $(node) : node;
    var words = [], chars = [];
    // walk text nodes so inline tags such as <em> keep their style
    var texts = [], walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), n;
    while ((n = walker.nextNode())) texts.push(n);
    texts.forEach(function (tn) {
      var frag = document.createDocumentFragment();
      tn.nodeValue.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
        var w = el('span', 'w'); w.style.display = 'inline-block'; w.style.whiteSpace = 'nowrap';
        part.split('').forEach(function (ch) { var c = el('span', 'c'); c.style.display = 'inline-block'; c.textContent = ch; w.appendChild(c); chars.push(c); });
        frag.appendChild(w); words.push(w);
      });
      tn.parentNode.replaceChild(frag, tn);
    });
    return { words: words, chars: chars };
  }
  // Typewriter that never shifts the layout: hidden rest of the text keeps its space.
  function typer(node) {
    node = typeof node === 'string' ? $(node) : node;
    var full = node.textContent, shown = el('span'), rest = el('span'); rest.style.visibility = 'hidden';
    node.textContent = ''; node.appendChild(shown); node.appendChild(rest);
    var caret = el('span', 'caret', '');
    return watch({ p: 0 }, function (o) {
      var n = Math.round(full.length * Math.max(0, Math.min(1, o.p)));
      shown.textContent = full.slice(0, n); rest.textContent = full.slice(n);
    });
  }
  // Random glyphs resolve into the text. p: 0 = hidden, 1 = final text.
  function decode(node) {
    node = typeof node === 'string' ? $(node) : node;
    var full = node.textContent, G = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%+=<>/';
    node.style.whiteSpace = 'pre';
    return watch({ p: 0 }, function (o) {
      if (o.p <= 0) { node.style.visibility = 'hidden'; node.textContent = full; return; }
      node.style.visibility = 'visible';
      if (o.p >= 1) { node.textContent = full; return; }
      var n = Math.floor(full.length * o.p), s = full.slice(0, n);
      for (var i = n; i < full.length; i++) s += full[i] === ' ' ? ' ' : G[(Math.random() * G.length) | 0];
      node.textContent = s;
    });
  }
  // Animated number. format(v) -> string. Tween the returned object's v.
  function counter(node, format) {
    node = typeof node === 'string' ? $(node) : node;
    format = format || function (v) { return Math.round(v).toString(); };
    return watch({ v: 0 }, function (o) { node.textContent = format(o.v); });
  }
  // Table rows revealed one beat at a time; the newest row is highlighted.
  // const T = Deck.table('#labs'); then on the timeline: T.show(0); B.beat(...); T.show(1); ... T.done();
  function table(node) {
    node = typeof node === 'string' ? $(node) : node;
    var rows = $$('tbody tr', node); if (!rows.length) rows = $$('tr', node).slice(1);
    gsap.set(rows, { autoAlpha: 0, y: 16 });
    var active = -1;
    return {
      rows: rows,
      show: function (i, at) {
        var t = at == null ? tl.duration() : at;
        tl.to(rows[i], { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, t);
        if (active >= 0) tl.set(rows[active], { attr: { 'data-active': '0' } }, t);
        tl.set(rows[i], { attr: { 'data-active': '1' } }, t);
        active = i;
      },
      done: function (at) { if (active >= 0) tl.set(rows[active], { attr: { 'data-active': '0' } }, at == null ? tl.duration() : at); active = -1; }
    };
  }

  /* ------------------------------------------------------------------
     Builder (B) handed to deck.js
     ------------------------------------------------------------------ */
  var curShape = 0, lastScene = null, partCount = 0, currentPresenter = null;
  function makeBuilder() {
    var B = {};
    B.t = function () { return tl.duration(); };
    B.tl = tl;
    // Start a new page. presenter = member's name on the first page of their part.
    B.scene = function (title, presenter, node) {
      var root = node ? (typeof node === 'string' ? $(node) : node) : $('section.scene[data-scene="' + title + '"]');
      if (!root) { console.error('No markup for scene "' + title + '". Add <section class="scene" data-scene="' + title + '"> to index.html.'); root = el('section', 'scene'); $('#scenes').appendChild(root); }
      var t = tl.duration();
      if (presenter) { partCount++; currentPresenter = presenter; }
      // every page shows who is presenting it (the first page of a part starts a new presenter)
      var shown = presenter || currentPresenter;
      if (shown && !$('.presenter-tag', root)) { var tag = el('div', 'kicker presenter-tag', 'Presenter: ' + esc(shown)); root.insertBefore(tag, root.firstChild); }
      gsap.set(root, { autoAlpha: 0 });
      if (lastScene && lastScene.root) tl.to(lastScene.root, { autoAlpha: 0, duration: 0.6, ease: 'power1.in' }, t);
      tl.set(root, { autoAlpha: 1 }, t + 0.35);
      tl.to({}, { duration: 0.35 }, t); // ensure the old page has left before the new one's tweens start
      var sc = { title: title, presenter: presenter || null, part: partCount, root: root, page: scenes.length, firstBeat: beats.length, lastBeat: -1, start: t };
      scenes.push(sc); lastScene = sc;
      return { el: root, $: function (s) { return $(s, root); }, $$: function (s) { return $$(s, root); } };
    };
    // Mark a click stop. notes = speaker notes for that moment.
    B.beat = function (name, notes) {
      if (!scenes.length) throw new Error('B.beat before B.scene');
      var base = name || ('beat' + beats.length), n = base, k = 2;
      while (beats.some(function (b) { return b.name === n; })) n = base + '-' + (k++);
      if (n !== base) console.warn('Beat name "' + base + '" is used twice; renamed to "' + n + '". Give beats unique names.');
      var sc = scenes[scenes.length - 1];
      beats.push({ name: n, notes: notes || '', time: tl.duration(), scene: sc.page });
      sc.lastBeat = beats.length - 1;
      return n;
    };
    // Morph the cloud to a shape and animate any dials with it.
    // opts: { dur, at, ease, x, y, z, scale, tilt, spin, lock, lockAngle, sway, opacity, size, noise, wave, burst, swirl, flow, c1:[r,g,b], c2:[r,g,b] }
    B.cloud = function (name, opts) {
      opts = opts || {};
      var idx = Cloud.shape(name), t = opts.at == null ? tl.duration() : opts.at, dur = opts.dur || 2.4;
      var dials = {};
      Object.keys(opts).forEach(function (k) { if (['dur', 'at', 'ease', 'c1', 'c2'].indexOf(k) < 0) dials[k] = opts[k]; });
      if (opts.c1) { dials.c1r = opts.c1[0]; dials.c1g = opts.c1[1]; dials.c1b = opts.c1[2]; }
      if (opts.c2) { dials.c2r = opts.c2[0]; dials.c2g = opts.c2[1]; dials.c2b = opts.c2[2]; }
      if (idx !== curShape) {
        tl.set(Cloud.S, { from: curShape, to: idx, morph: 0 }, t);
        tl.to(Cloud.S, { morph: 1, duration: dur, ease: 'none' }, t);
        curShape = idx;
      }
      if (Object.keys(dials).length) { dials.duration = dur; dials.ease = opts.ease || 'power2.inOut'; tl.to(Cloud.S, dials, t); }
    };
    // Animate only the cloud's dials (no morph).
    B.dials = function (opts, dur, at) { var o = {}; for (var k in opts) o[k] = opts[k]; o.duration = dur || 1.5; o.ease = 'power2.inOut'; tl.to(Cloud.S, o, at == null ? tl.duration() : at); };
    // Shift the background gradient colours.
    B.bg = function (c1, c2, dur, at) { tl.to('#bg', { '--bg1': c1, '--bg2': c2, duration: dur || 2, ease: 'power1.inOut' }, at == null ? tl.duration() : at); };
    B.slot = function (name) { (Deck.slots[name] || []).forEach(function (f) { f(B); }); };
    B.part = function (name) { if (Deck.extras[name]) Deck.extras[name](B); };
    return B;
  }

  /* ------------------------------------------------------------------
     Navigation
     ------------------------------------------------------------------ */
  function finishNav() {
    if (nav) { var target = navTarget; nav.kill(); nav = null; tl.time(beats[target].time, false); cur = target; }
  }
  function go(i, opts) {
    opts = opts || {};
    i = Math.max(0, Math.min(beats.length - 1, i));
    finishNav();
    if (i === cur && !opts.force) { changed(false); return; }
    var dist = Math.abs(i - cur);
    if (opts.instant || dist > 1) {
      if (!opts.instant && !EMBED) flash();
      tl.time(beats[i].time, false);
      cur = i; changed(false);
      return;
    }
    var back = i < cur, from = tl.time(), to = beats[i].time, d = Math.abs(to - from) / (back ? 1.8 : 1);
    cur = i; navTarget = i; changed(true);
    if (d < 0.001) { tl.time(to, false); return; }
    nav = gsap.to(tl, { time: to, duration: d, ease: 'none', onComplete: function () { nav = null; } });
  }
  function next() { if (unblank()) return; finishNav(); go(cur + 1); }
  function back() { if (unblank()) return; finishNav(); go(cur - 1); }
  function flash() {
    var f = $('#flash'); if (!f) return;
    gsap.killTweensOf(f); gsap.set(f, { opacity: 1 }); gsap.to(f, { opacity: 0, duration: 0.35, delay: 0.08, ease: 'power1.out' });
  }
  function pageFirstBeat(page) { var s = scenes[page]; return s ? s.firstBeat : -1; }
  function pageLastBeat(page) { var s = scenes[page]; return s ? s.lastBeat : -1; }

  /* ------------------------------------------------------------------
     After every beat change: chrome, hash, presenter link
     ------------------------------------------------------------------ */
  function partOf(beatIndex) { var s = scenes[beats[beatIndex].scene]; return s ? s.part : 0; }
  function presenterOf(beatIndex) {
    var p = partOf(beatIndex); if (!p) return '';
    for (var i = 0; i < scenes.length; i++) if (scenes[i].part === p && scenes[i].presenter) return scenes[i].presenter;
    return '';
  }
  function handoverAhead(i) {
    var p = partOf(i);
    for (var j = i + 1; j < beats.length && j <= i + 3; j++) if (partOf(j) !== p && presenterOf(j)) return { name: presenterOf(j), clicks: j - i };
    return null;
  }
  function changed(animate) {
    var b = beats[cur], sc = scenes[b.scene];
    if (startedAt === null && cur > 0) startedAt = Date.now();
    var pn = $('#pageno'); if (pn) pn.textContent = sc.page > 0 ? String(sc.page) : '';
    document.body.classList.toggle('on-start', sc.page === 0);
    var bar = $('#progress i'); if (bar) bar.style.width = (beats.length > 1 ? cur / (beats.length - 1) * 100 : 0) + '%';
    if (!EMBED) { try { history.replaceState(null, '', '#' + encodeURIComponent(b.name)); } catch (e) { try { location.hash = encodeURIComponent(b.name); } catch (e2) { } } }
    if (overviewOpen) markOverview();
    send(animate);
  }
  function stateMsg(animate) {
    var b = beats[cur], sc = scenes[b.scene], nb = beats[cur + 1];
    var parts = (SET.parts || []).map(function (p, k) { return { name: p.presenter, minutes: p.minutes, start: pageFirstBeat(firstPageOfPart(k + 1)) }; });
    return {
      type: 'state', i: cur, total: beats.length, page: sc.page, pages: scenes.length - 1, title: sc.title,
      beat: b.name, notes: b.notes, presenter: presenterOf(cur), part: partOf(cur),
      next: nb ? nb.name : null, nextTitle: nb ? scenes[nb.scene].title : null,
      handover: handoverAhead(cur), blank: blank, animate: !!animate, parts: parts, startedAt: startedAt
    };
  }
  function firstPageOfPart(p) { for (var i = 0; i < scenes.length; i++) if (scenes[i].part === p) return i; return -1; }
  function send(animate) {
    if (!presenterWin || presenterWin.closed) return;
    try { presenterWin.postMessage(stateMsg(animate), '*'); } catch (e) { }
  }

  /* ------------------------------------------------------------------
     Black / white screens
     ------------------------------------------------------------------ */
  function setBlank(kind) {
    var o = $('#blank'); blank = kind;
    o.className = kind || '';
    gsap.to(o, { autoAlpha: kind ? 1 : 0, duration: 0.45, ease: 'power1.inOut' });
    send(false);
  }
  function unblank() { if (blank) { setBlank(null); return true; } return false; }

  /* ------------------------------------------------------------------
     Overlays: help, key tester, progress line, overview
     ------------------------------------------------------------------ */
  var CONTROLS = [
    ['→  ↓  PageDown  Space  N  Enter  left-click', 'Next click'],
    ['←  ↑  PageUp  Backspace  right-click', 'Back one click'],
    ['F  or  F5', 'Full screen on / off'],
    ['B  or  .', 'Black screen (any Next/Back/click brings the picture back)'],
    ['W  or  ,', 'White screen'],
    ['P', 'Open the presenter view (second window)'],
    ['G  or  O', 'Overview of every click'],
    ['type a number, then Enter', 'Jump to that page (shows the whole page)'],
    ['Home  /  End', 'First / last click'],
    ['H  or  ?', 'This help'],
    ['D', 'Key tester on / off (shows what your clicker sends)'],
    ['L', 'Progress line on / off'],
    ['Esc', 'Close any overlay']
  ];
  function buildHelp() {
    var h = $('#help'); if (!h) return;
    h.innerHTML = '<div class="panel"><div class="kicker">NURS 312 · Help</div><h2>Controls</h2><table>' +
      CONTROLS.map(function (r) { return '<tr><td class="k">' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join('') +
      '</table><p class="hint">Press Esc or H to close. A clicker works like a keyboard: press D to see what each button sends.</p></div>';
  }
  function toggle(id, force) { var e = $('#' + id); if (!e) return false; var on = force == null ? !e.classList.contains('on') : force; e.classList.toggle('on', on); return on; }
  function anyOverlay() { return $('#help.on') || overviewOpen; }
  function closeOverlays() { toggle('help', false); closeOverview(); digitBuf = ''; showDigits(); }

  function keyLog(name, action) {
    var box = $('#keytest'); if (!box || !box.classList.contains('on')) return;
    var line = el('div', action === 'not mapped' ? 'miss' : '', '<b>' + esc(name) + '</b> → ' + esc(action));
    box.appendChild(line); while (box.children.length > 7) box.removeChild(box.firstChild);
  }
  function buildProgress() {
    var p = $('#progress'); if (!p) return;
    p.innerHTML = '<i></i>';
    scenes.forEach(function (s) { if (s.presenter && s.firstBeat > 0) { var t = el('b'); t.style.left = (s.firstBeat / Math.max(1, beats.length - 1) * 100) + '%'; t.title = s.presenter; p.appendChild(t); } });
  }

  var overviewOpen = false, ovSel = 0;
  function openOverview() {
    var o = $('#overview'); if (!o) return;
    var thumbs = window.THUMBS || {}, html = '<div class="ov-head"><span class="kicker">Overview · ' + beats.length + ' clicks · ' + (scenes.length - 1) + ' pages</span><span class="hint">Arrows / clicker move · Enter jumps · Esc closes</span></div>';
    scenes.forEach(function (s) {
      var n = s.lastBeat - s.firstBeat + 1;
      html += '<div class="ov-group"><div class="ov-title"><b>' + (s.page > 0 ? 'Page ' + s.page : 'Start') + '</b> ' + esc(s.title) + (s.presenter ? ' <span class="ov-pres">· ' + esc(s.presenter) + '</span>' : '') + ' <span class="ov-n">· ' + n + ' click' + (n === 1 ? '' : 's') + '</span></div><div class="ov-grid">';
      for (var i = s.firstBeat; i <= s.lastBeat; i++) {
        var f = thumbs[beats[i].name];
        html += '<div class="ov-item" data-i="' + i + '">' + (f ? '<img src="assets/thumbs/' + esc(f) + '" alt="">' : '<div class="ov-missing">' + esc(beats[i].name) + '<small>No snapshot yet. Run tools/make-thumbnails to refresh.</small></div>') + '<span>' + (i) + ' · ' + esc(beats[i].name) + '</span></div>';
      }
      html += '</div></div>';
    });
    o.innerHTML = html; o.classList.add('on'); overviewOpen = true; ovSel = cur; markOverview();
    $$('.ov-item', o).forEach(function (it) { it.addEventListener('click', function (e) { e.stopPropagation(); var i = +it.getAttribute('data-i'); closeOverview(); go(i); }); });
  }
  function closeOverview() { var o = $('#overview'); if (o) o.classList.remove('on'); overviewOpen = false; }
  function markOverview() {
    $$('#overview .ov-item').forEach(function (it) { var i = +it.getAttribute('data-i'); it.classList.toggle('cur', i === cur); it.classList.toggle('sel', i === ovSel); });
    var s = $('#overview .ov-item.sel'); if (s) s.scrollIntoView({ block: 'nearest' });
  }
  function ovMove(dir) {
    if (dir === 'left') ovSel = Math.max(0, ovSel - 1);
    else if (dir === 'right') ovSel = Math.min(beats.length - 1, ovSel + 1);
    else {
      var items = $$('#overview .ov-item'), me = items[ovSel].getBoundingClientRect(), best = null, bd = 1e9;
      items.forEach(function (it, k) {
        var r = it.getBoundingClientRect(), dy = r.top - me.top;
        if ((dir === 'down' && dy > 5) || (dir === 'up' && dy < -5)) { var d = Math.abs(dy) * 4 + Math.abs(r.left - me.left); if (d < bd) { bd = d; best = k; } }
      });
      if (best != null) ovSel = best;
    }
    markOverview();
  }

  function showDigits() { var d = $('#digits'); if (!d) return; d.textContent = digitBuf ? 'Go to page ' + digitBuf + ' …  Enter' : ''; d.classList.toggle('on', !!digitBuf); }

  /* ------------------------------------------------------------------
     Keyboard and mouse
     ------------------------------------------------------------------ */
  function fullscreen() {
    if (!document.fullscreenElement) { (document.documentElement.requestFullscreen || function () { }).call(document.documentElement); }
    else if (document.exitFullscreen) document.exitFullscreen();
  }
  function command(cmd) {
    switch (cmd) {
      case 'next': next(); break;
      case 'back': back(); break;
      case 'black': setBlank(blank === 'black' ? null : 'black'); break;
      case 'white': setBlank(blank === 'white' ? null : 'white'); break;
      case 'first': unblank(); go(0); break;
      case 'last': unblank(); go(beats.length - 1); break;
    }
  }
  function onKey(e) {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    var k = e.key, action = 'not mapped';
    if (/^[0-9]$/.test(k) && !overviewOpen) {
      digitBuf += k; clearTimeout(digitTimer); digitTimer = setTimeout(function () { digitBuf = ''; showDigits(); }, 4000); showDigits();
      keyLog(k, 'page number ' + digitBuf); e.preventDefault(); return;
    }
    if (overviewOpen) {
      var m = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', PageUp: 'left', PageDown: 'right', Backspace: 'left' }[k];
      if (m) { ovMove(m); action = 'overview: move'; }
      else if (k === 'Enter' || k === ' ' || k === 'n' || k === 'N') { var i = ovSel; closeOverview(); go(i); action = 'overview: jump'; }
      else if (k === 'Escape' || k === 'g' || k === 'G' || k === 'o' || k === 'O') { closeOverview(); action = 'close overview'; }
      e.preventDefault(); keyLog(k === ' ' ? 'Space' : k, action); return;
    }
    switch (k) {
      case 'Enter':
        if (digitBuf) { var pg = parseInt(digitBuf, 10); digitBuf = ''; showDigits(); var lb = pageLastBeat(pg); if (lb >= 0) { unblank(); go(lb); action = 'jump to page ' + pg; } else action = 'no page ' + pg; }
        else { next(); action = 'next'; }
        break;
      case 'ArrowRight': case 'ArrowDown': case 'PageDown': case ' ': case 'n': case 'N': next(); action = 'next'; break;
      case 'ArrowLeft': case 'ArrowUp': case 'PageUp': case 'Backspace': back(); action = 'back'; break;
      case 'f': case 'F': case 'F5': fullscreen(); action = 'full screen'; break;
      case 'b': case 'B': case '.': command('black'); action = 'black screen'; break;
      case 'w': case 'W': case ',': command('white'); action = 'white screen'; break;
      case 'p': case 'P': openPresenter(); action = 'presenter view'; break;
      case 'g': case 'G': case 'o': case 'O': openOverview(); action = 'overview'; break;
      case 'Home': command('first'); action = 'first click'; break;
      case 'End': command('last'); action = 'last click'; break;
      case 'h': case 'H': case '?': toggle('help'); action = 'help'; break;
      case 'd': case 'D': toggle('keytest'); action = 'key tester'; break;
      case 'l': case 'L': toggle('progress'); action = 'progress line'; break;
      case 'Escape': if (anyOverlay() || digitBuf) { closeOverlays(); action = 'close'; } else action = 'nothing open'; break;
      default: keyLog(k === ' ' ? 'Space' : k + (e.code && e.code !== k ? ' (' + e.code + ')' : ''), action); return;
    }
    e.preventDefault();
    keyLog(k === ' ' ? 'Space' : k, action);
  }
  var cursorTimer = null;
  function wakeCursor() { document.body.classList.remove('nocursor'); clearTimeout(cursorTimer); cursorTimer = setTimeout(function () { document.body.classList.add('nocursor'); }, 2000); }

  /* ------------------------------------------------------------------
     Presenter link (window.postMessage works on file://)
     ------------------------------------------------------------------ */
  function openPresenter() {
    try { presenterWin = window.open('presenter.html', 'nurs312-presenter', 'width=1400,height=860'); } catch (e) { }
    setTimeout(function () { send(false); }, 600);
  }
  window.addEventListener('message', function (e) {
    var d = e.data || {};
    if (!built) return;
    if (EMBED) { // mirror / preview copies are driven by the presenter window
      if (d.type === 'goto') {
        if (d.blank !== undefined && MODE === 'mirror') { blank = d.blank; var o = $('#blank'); o.className = blank || ''; gsap.to(o, { autoAlpha: blank ? 1 : 0, duration: 0.3 }); }
        if (d.animate && Math.abs(d.i - cur) === 1) go(d.i); else go(d.i, { instant: true });
      }
      return;
    }
    if (d.type === 'hello') { presenterWin = e.source; send(false); }
    else if (d.type === 'cmd') { presenterWin = e.source; if (d.cmd === 'goto') go(d.i); else command(d.cmd); }
  });

  /* ------------------------------------------------------------------
     Stage scaling, grain, loop
     ------------------------------------------------------------------ */
  function fit() {
    var s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.transform = 'translate(-50%, -50%) scale(' + s + ')';
    Cloud.resize(s);
  }
  function makeGrain() {
    var fx = $('#grain'); if (!fx || LITE || EMBED) return;
    var c = document.createElement('canvas'); c.width = c.height = 256; var x = c.getContext('2d'), d = x.createImageData(256, 256);
    for (var i = 0; i < d.data.length; i += 4) { var v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0); fx.style.backgroundImage = 'url(' + c.toDataURL() + ')';
  }
  function loop(now) {
    for (var i = 0; i < watchers.length; i++) check(watchers[i]);
    Cloud.frame(now);
    requestAnimationFrame(loop);
  }

  /* ------------------------------------------------------------------
     Start-up: wait for fonts (≤5 s) and images (≤8 s), then build.
     ------------------------------------------------------------------ */
  function waitAssets() {
    var fonts = new Promise(function (res) { if (!document.fonts) return res(); document.fonts.ready.then(res); setTimeout(res, 5000); });
    var imgs = Promise.all($$('img').map(function (im) { return new Promise(function (res) { if (im.complete) return res(); im.onload = im.onerror = res; setTimeout(res, 8000); }); }));
    // load every bundled face now so later pages never swap fonts mid-show
    try { ['600 20px "Inter Tight"', '400 20px "Inter Tight"', 'italic 400 20px "Instrument Serif"', '400 20px "JetBrains Mono"'].forEach(function (f) { document.fonts.load(f); }); } catch (e) { }
    return Promise.all([fonts, imgs]);
  }

  function start(build) {
    var go2 = function () {
      stage = $('#stage'); viewport = $('#viewport');
      document.body.classList.add('mode-' + (MODE || 'show')); if (LITE) document.body.classList.add('lite');
      Cloud.init($('#cloud'));
      fit(); window.addEventListener('resize', fit);
      makeGrain(); buildHelp();
      var fn = $('#footleft'); if (fn) fn.textContent = 'NURS 312';
      waitAssets().then(function () {
        tl = gsap.timeline({ paused: true });
        Deck.tl = tl;
        // page 0: the quiet Start screen
        scenes.push({ title: 'Start', presenter: null, part: 0, root: null, page: 0, firstBeat: 0, lastBeat: 0, start: 0 });
        beats.push({ name: 'start', notes: 'Start screen. Nothing on screen but the drifting background. Click to begin.', time: 0, scene: 0 });
        lastScene = scenes[0];
        gsap.set('#bg', { '--bg1': '#0a1020', '--bg2': '#05070d' });
        Cloud.S.from = Cloud.S.to = curShape = Cloud.shape('drift'); Cloud.S.morph = 1;
        var B = makeBuilder();
        try { build(B); } catch (e) { console.error('Error while building the show:', e); }
        tl.to({}, { duration: 0.01 }); // a hair of padding
        built = true;
        buildProgress();
        // reopen on the beat in the URL hash
        var h = decodeURIComponent((location.hash || '').slice(1)), idx = 0;
        if (h) { idx = beats.findIndex(function (b) { return b.name === h; }); if (idx < 0 && /^\d+$/.test(h)) idx = +h; if (idx < 0) idx = 0; }
        cur = -1; tl.time(beats[Math.min(idx, beats.length - 1)].time, false); cur = Math.min(idx, beats.length - 1); changed(false);
        if (!EMBED) {
          document.addEventListener('keydown', onKey);
          stage.addEventListener('click', function () { if (!anyOverlay()) next(); });
          $('#blank').addEventListener('click', function () { unblank(); });
          document.addEventListener('contextmenu', function (e) { e.preventDefault(); if (!anyOverlay()) back(); });
          document.addEventListener('mousemove', wakeCursor); wakeCursor();
          $('#help').addEventListener('click', function () { toggle('help', false); });
        } else {
          document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
          document.body.classList.add('nocursor');
          try { if (window.parent !== window) window.parent.postMessage({ type: 'ready', mode: MODE }, '*'); } catch (e) { }
        }
        var ld = $('#loader'); if (ld) gsap.to(ld, { autoAlpha: 0, duration: 0.5, onComplete: function () { ld.remove(); } });
        document.body.classList.add('ready');
        requestAnimationFrame(loop);
      });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go2); else go2();
  }

  /* ------------------------------------------------------------------
     Test hooks (used by tools/ through the DevTools protocol)
     ------------------------------------------------------------------ */
  function info() {
    return {
      beats: beats.map(function (b, i) { return { i: i, name: b.name, page: b.scene, time: b.time, notes: b.notes }; }),
      scenes: scenes.map(function (s) { return { page: s.page, title: s.title, presenter: s.presenter, part: s.part, firstBeat: s.firstBeat, lastBeat: s.lastBeat }; }),
      settings: SET
    };
  }
  // A text fingerprint of everything the timeline controls (for Back/jump checks).
  function fingerprint() {
    var out = [];
    $$('#stage [style]').forEach(function (e, k) { if (e.id === 'cloud' || e.closest('#overview')) return; out.push(k + ':' + e.getAttribute('style') + '|' + (e.getAttribute('data-active') || '')); });
    var S = Cloud.S, keys = Object.keys(S).sort();
    out.push('cloud:' + keys.map(function (k) { return k + '=' + (+S[k]).toFixed(4); }).join(','));
    out.push('bg:' + getComputedStyle($('#bg')).getPropertyValue('--bg1') + getComputedStyle($('#bg')).getPropertyValue('--bg2'));
    watchers.forEach(function (w, k) { var o = w.obj, s = ''; Object.keys(o).forEach(function (key) { if (typeof o[key] !== 'object') s += key + '=' + (typeof o[key] === 'number' ? o[key].toFixed(4) : o[key]) + ','; }); out.push('w' + k + ':' + s); });
    return out.join('\n');
  }

  window.Deck = {
    start: start, watch: watch, split: split, typer: typer, decode: decode, counter: counter, table: table,
    extras: {}, slots: {},
    addSlot: function (name, fn) { (this.slots[name] = this.slots[name] || []).push(fn); },
    goto: function (i, instant) { go(i, { instant: instant !== false }); return cur; },
    next: next, back: back, current: function () { return cur; }, busy: function () { return !!nav; },
    info: info, fingerprint: fingerprint, mode: MODE, lite: LITE, settings: SET, tl: null
  };
})();
