/* Personal Branding with Orbits: rendering engine.
   Reads window.SITE (content.js). Optional window.PRESET = { theme, layout, switcher } overrides SITE.style. */
(function () {
  'use strict';
  var SITE = window.SITE, PRESET = window.PRESET || {};
  var PAL = {
    jewel: ['#1F7A5C', '#2B4C9B', '#D08A2E', '#A8324A', '#1E8A92', '#B48A3C', '#6A4C93', '#3F7D3A'],
    midnight: ['#2BA89A', '#5B7CFA', '#E0883A', '#E0567A', '#9B6BF0', '#C9A23F', '#3FA7D6', '#7DBA5A'],
    editorial: ['#1D1D1F', '#E4002B', '#2F5D8A', '#B5651D', '#3D6B4F', '#6A4C93', '#8A7F72', '#0F6E78']
  };
  var ROT = [-4, 3, -2, 5, -3, 2, -5, 4], YS = [0, 12, -6, 16, 4, -8, 10, -2];
  var NS = 'http://www.w3.org/2000/svg';
  var state = {
    theme: PRESET.theme || (SITE.style && SITE.style.theme) || 'jewel',
    layout: PRESET.layout || (SITE.style && SITE.style.layout) || 'wheel'
  };
  var reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
  var ctl = null;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shade(hex, k) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function m(v) { return Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); }
    return '#' + ((1 << 24) | (m(r) << 16) | (m(g) << 8) | m(b)).toString(16).slice(1);
  }
  function wrapText(t, n) { var w = String(t).split(' '), out = [''], i; for (i = 0; i < w.length; i++) { if ((out[out.length - 1] + ' ' + w[i]).trim().length > n && out[out.length - 1]) out.push(w[i]); else out[out.length - 1] = (out[out.length - 1] + ' ' + w[i]).trim(); } return out.slice(0, 3); }
  // Styled placeholder for any photo not supplied yet.
  function ph(hint, color, shape) {
    var d = { po: [800, 1000], ls: [1200, 800], sq: [900, 900], round: [600, 600] }[shape || 'po'], w = d[0], h = d[1];
    var c2 = shade(color, -0.45), r = Math.min(w, h) * 0.2, cy = h * 0.42, fs = Math.round(Math.min(w, h) * 0.05);
    var lines = shape === 'round' ? [hint] : wrapText(hint || 'Photo', 26);
    var txt = lines.map(function (l, i) { return '<text x="' + w / 2 + '" y="' + (h * (shape === 'round' ? 0.6 : 0.78) + i * fs * 1.35) + '" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="' + (shape === 'round' ? fs * 3.2 : fs) + '" fill="#fff" fill-opacity=".92">' + esc(l) + '</text>'; }).join('');
    var rings = shape === 'round' ? '' : '<g fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="' + Math.max(2, w / 300) + '"><circle cx="' + (w / 2 - r * .45) + '" cy="' + cy + '" r="' + r + '"/><circle cx="' + w / 2 + '" cy="' + cy + '" r="' + r + '"/><circle cx="' + (w / 2 + r * .45) + '" cy="' + cy + '" r="' + r + '"/></g>' + '<text x="' + w / 2 + '" y="' + (h * 0.7) + '" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="' + fs * .7 + '" letter-spacing="3" fill="#fff" fill-opacity=".6">ADD PHOTO</text>';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + color + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs><rect width="' + w + '" height="' + h + '" fill="url(#g)"/>' + rings + txt + '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  var MARK = '<g fill="none"><circle cx="38" cy="48" r="34" stroke="var(--echo1)" stroke-width="3"/><circle cx="56" cy="48" r="34" stroke="var(--echo2)" stroke-width="3"/><circle cx="74" cy="48" r="34" stroke="var(--ink)" stroke-width="4"/></g>';
  var ACTIONS = '<div class="sp-a" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z"/></svg><svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg><svg viewBox="0 0 24 24"><path d="M22 3 11 14M22 3l-7 19-4-8-8-4z"/></svg></div>';

  /* ---------------- HTML builders ---------------- */
  function itemHTML(it, k, blk, P) {
    var st = 'style="--r:' + ROT[k % 8] + 'deg;--y:' + YS[k % 8] + 'px"';
    if (it.type === 'note') return '<div class="nt" ' + st + '><div class="k">' + esc(it.kicker) + '</div><h3>' + esc(it.title) + '</h3><p>' + esc(it.text) + '</p>' + (it.foot ? '<div class="k">' + esc(it.foot) + '</div>' : '') + '</div>';
    if (it.type === 'stat') return '<div class="st" ' + st + '><b>' + esc(it.value) + '</b><span>' + esc(it.label) + '</span></div>';
    var shape = it.shape || 'po', fr = blk.frame || 'polaroid', head = '', after = '', cap = esc(it.caption);
    var label = it.badge || blk.frameLabel;
    if (fr === 'social') { head = '<div class="sp-h"><span class="av"></span><span><b>' + esc(SITE.brand.handle) + '</b><i>' + esc(it.place || '') + '</i></span></div>'; after = ACTIONS; cap = '<b>' + esc(SITE.brand.handle) + '</b> ' + cap; }
    else if (fr === 'polaroid') head = '<span class="tape"></span>';
    else if (fr === 'log') head = '<div class="cl-h"><span>' + esc(label || 'SESSION LOG') + '</span><span>#' + String(k + 1).padStart(2, '0') + '</span></div>';
    else if (fr === 'badge') head = '<div class="bd-h"><span class="slot"></span><span>' + esc(label || 'ON SITE') + '</span></div>';
    else if (fr === 'video') { var s = 433 * (k + 1); head = '<div class="vd-h"><span class="rec"></span>REC<span class="tc">00:' + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0') + '</span></div>'; }
    else if (fr === 'product') head = '<div class="pt-h"><span class="hole"></span><span>' + esc(label || 'FEATURED') + '</span></div>';
    var media = it.type === 'video' && it.src
      ? '<video src="' + esc(it.src) + '"' + (it.poster ? ' poster="' + esc(it.poster) + '"' : '') + ' autoplay muted loop playsinline controls preload="metadata" aria-label="' + esc(it.alt || it.caption) + '"></video>'
      : '<img loading="lazy" src="' + (it.src ? esc(it.src) : ph(it.alt || it.caption, P.c, shape)) + '" alt="' + esc(it.alt || it.caption) + '">';
    return '<figure class="ph ' + shape + '" ' + st + ' tabindex="0">' + head + '<div class="fr">' + media + '</div>' + after + (it.caption ? '<figcaption>' + cap + '</figcaption>' : '') + '</figure>';
  }
  function panelHTML(P, i) {
    var blocks = (P.blocks || []).map(function (b) {
      return '<div class="label blk">' + esc(b.label) + '</div><div class="collage t-' + esc(b.frame || 'polaroid') + '">' +
        (b.items || []).map(function (it, k) { return itemHTML(it, k, b, P); }).join('') + '</div>' + (b.note ? '<p class="bnote">' + esc(b.note) + '</p>' : '');
    }).join('');
    return '<section class="panel" id="p-' + esc(P.id) + '" tabindex="-1" aria-label="' + esc(P.full) + '"><div class="veil"></div><nav class="pnav"></nav>' +
      '<div class="pbody wrap"><svg class="arcmark" viewBox="0 0 1000 1000" aria-hidden="true"></svg>' +
      '<div class="label"><span class="rings"><i></i><i></i><i></i></span>' + esc(P.full) + '</div>' +
      '<h2 class="ptitle" tabindex="-1">' + esc(P.title || P.full) + '</h2><p class="pintro">' + esc(P.intro || '') + '</p>' + blocks +
      '<button class="flow" type="button"></button></div></section>';
  }
  function collabHTML(S) {
    var C = SITE.collaborate; if (!C) return '';
    return '<section id="collaborate" class="collab" aria-labelledby="collab-h"><div class="cwrap"><div class="cintro">' +
      '<div class="label"><span class="rings"><i></i><i></i><i></i></span>Collaborate</div><h2 id="collab-h">' + esc(C.heading) + '</h2><p>' + esc(C.text) + '</p>' +
      '<ul class="ctypes">' + (C.types || []).map(function (t, i) { return '<li style="--cc:' + S[i % S.length].c + '">' + esc(t) + '</li>'; }).join('') + '</ul></div>' +
      '<form class="cform" id="cform" action="' + esc(C.formAction) + '" method="POST" novalidate>' +
      '<div class="row2"><label>Name<input name="name" required autocomplete="name"></label><label>Email<input name="email" type="email" required autocomplete="email"></label></div>' +
      '<div class="row2"><label>Organization<input name="organization" autocomplete="organization"></label><label>I represent<select name="type" required><option value="">Choose one</option>' +
      (C.options || []).map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('') + '</select></label></div>' +
      '<div class="row2"><label>Location<input name="location" placeholder="City, country"></label><label>Website or social link<input name="link" type="url" placeholder="https://"></label></div>' +
      '<label>What would you like to do together?<textarea name="message" rows="5" required></textarea></label>' +
      '<input type="text" name="_gotcha" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true"><input type="hidden" name="_subject" value="' + esc(C.subject) + '">' +
      '<p class="cerr" id="cerr" role="alert"></p><button type="submit" class="csend">Send message</button><p class="cok" id="cok" role="status" hidden>' + esc(C.success) + '</p></form></div></section>';
  }

  /* ---------------- Mount ---------------- */
  function mount() {
    var root = document.documentElement; root.setAttribute('data-style', state.theme); root.setAttribute('data-layout', state.layout);
    var pal = PAL[state.theme] || PAL.jewel;
    var S = SITE.personas.map(function (p, i) { var o = Object.assign({}, p); o.c = p.color || pal[i % pal.length]; return o; });
    var N = S.length, W = 360 / N, B = SITE.brand;
    document.title = B.full + ' · ' + (B.tagline || []).join(' ').replace(/\s+/g, ' ');
    var app = document.getElementById('app');
    app.innerHTML =
      (PRESET.switcher ? switcherHTML() : '') + (SITE.sample ? '<div class="sample-flag">Sample content</div>' : '') +
      '<main class="home" id="home"><div class="intro"><svg class="imark" viewBox="0 0 112 96" role="img" aria-label="' + esc(B.full) + '">' + MARK + '</svg>' +
      '<div class="w1">' + esc(B.first) + '</div><div class="w2">' + esc(B.last) + '</div>' +
      '<p class="role">' + (B.tagline || []).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</p>' +
      '<div class="focus" id="focus"><h2 id="focusTitle">' + esc(SITE.hub.title) + '</h2><p id="focusText">' + esc(SITE.hub.text) + '</p></div>' +
      '<p class="pro">' + (SITE.links || []).map(function (l) { return '<a href="' + esc(l.href) + '">' + esc(l.label) + '</a>'; }).join('') + '</p></div>' +
      '<div class="stage"><div id="world"><svg id="wheel" viewBox="0 0 1000 1000" role="group" aria-label="' + esc(SITE.hub.title) + '"></svg></div><p class="hint">' + esc(SITE.hub.hint) + '</p></div></main>' +
      collabHTML(S) + S.map(panelHTML).join('') +
      '<footer class="site"><div class="wrap">' + esc(SITE.footer || B.full) + '</div></footer>' +
      '<div class="lb" id="lb" role="dialog" aria-modal="true" aria-label="Photo viewer"><img alt=""><p></p></div>';

    var svg = document.getElementById('wheel'), defs;
    function el(t, a, p) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; }
    function pt(a, r) { var t = a * Math.PI / 180; return [500 + r * Math.sin(t), 500 - r * Math.cos(t)]; }
    function f(n) { return n.toFixed(2); }
    function sector(a0, a1, r0, r1) { var p1 = pt(a0, r1), p2 = pt(a1, r1), p3 = pt(a1, r0), p4 = pt(a0, r0), lg = (a1 - a0) > 180 ? 1 : 0;
      return 'M' + f(p1[0]) + ' ' + f(p1[1]) + 'A' + r1 + ' ' + r1 + ' 0 ' + lg + ' 1 ' + f(p2[0]) + ' ' + f(p2[1]) + 'L' + f(p3[0]) + ' ' + f(p3[1]) + 'A' + r0 + ' ' + r0 + ' 0 ' + lg + ' 0 ' + f(p4[0]) + ' ' + f(p4[1]) + 'Z'; }
    defs = el('defs', {});
    var IDX = {}; S.forEach(function (s, i) { IDX[s.id] = i; });
    var PAIRS = (SITE.connections && SITE.connections.length ? SITE.connections : S.map(function (s, i) { return [s.id, S[(i + 1) % N].id]; }))
      .filter(function (p) { return p[0] in IDX && p[1] in IDX; }).map(function (p) { return [IDX[p[0]], IDX[p[1]]]; });
    var links = [], hotEls = [], lineEls = [], raf = 0, hover = null, cur = -1, z = 20, reduce = reduceMQ.matches;
    var point; // function(i) -> [x,y] in SVG units, used for zoom origin

    if (state.layout === 'orbit') {
      /* ---- ORBIT: planets circling a core ---- */
      var RO = 352, RS = 84, off = -90 + (360 / N) / 2 * 0, seed = 7;
      for (var s = 0; s < 46; s++) { seed = (seed * 9301 + 49297) % 233280; var a = seed / 233280 * 360; seed = (seed * 9301 + 49297) % 233280; var rr = 60 + seed / 233280 * 430;
        var q = pt(a, rr); el('circle', { cx: f(q[0]), cy: f(q[1]), r: (s % 5 ? 1.6 : 2.6), class: 'star', opacity: (s % 3 ? .35 : .7) }); }
      el('circle', { cx: 500, cy: 500, r: 170, class: 'ring' });
      el('circle', { cx: 500, cy: 500, r: RO, class: 'ring main' });
      el('circle', { cx: 500, cy: 500, r: 470, class: 'ring' });
      PAIRS.forEach(function (pr, k) {
        var g = el('linearGradient', { id: 'tg' + k, gradientUnits: 'userSpaceOnUse' }, defs);
        el('stop', { offset: '0', 'stop-color': S[pr[0]].c }, g); el('stop', { offset: '1', 'stop-color': S[pr[1]].c }, g);
        var t = el('path', { class: 'tether', stroke: 'url(#tg' + k + ')' }); t._g = g; t._a = pr[0]; t._b = pr[1]; lineEls.push(t);
      });
      el('circle', { cx: 500, cy: 500, r: 112, class: 'core', fill: 'var(--surface)', stroke: 'var(--hairline)', 'stroke-width': 1.5 });
      var mk = el('g', { transform: 'translate(433 444) scale(1.2)' }); mk.innerHTML = MARK;
      var planets = S.map(function (P, i) {
        var a = el('a', { href: '#' + P.id, class: 'planet', 'aria-label': P.full, 'data-i': i, style: '--pc:' + P.c });
        var inner = el('g', { class: 'pl-in' }, a);
        el('circle', { r: RS + 16, class: 'halo' }, inner);
        el('circle', { r: RS + 7, fill: P.c }, inner);
        var cp = el('clipPath', { id: 'pc' + i }, defs); el('circle', { r: RS }, cp);
        el('image', { href: P.image || ph(P.full.charAt(0), P.c, 'round'), x: -RS, y: -RS, width: RS * 2, height: RS * 2, preserveAspectRatio: 'xMidYMid slice', 'clip-path': 'url(#pc' + i + ')' }, inner);
        var lines = P.name.split('|'), tx = el('text', { class: 'lbl-o', 'text-anchor': 'middle', y: RS + 44 }, a);
        lines.forEach(function (ln, j) { var ts = el('tspan', { x: 0, dy: j ? 25 : 0 }, tx); ts.textContent = ln.replace(/-$/, '-'); });
        hotEls.push(a); return a;
      });
      var ang = 0, last = 0;
      var pos = function (i) { return pt(i * W + ang, RO); };
      var place = function () {
        planets.forEach(function (p, i) { var q = pos(i); p.setAttribute('transform', 'translate(' + f(q[0]) + ' ' + f(q[1]) + ')'); });
        lineEls.forEach(function (t) { var A = pos(t._a), Bq = pos(t._b), mx = (A[0] + Bq[0]) / 2, my = (A[1] + Bq[1]) / 2, cx = 500 + (mx - 500) * .25, cy = 500 + (my - 500) * .25;
          t.setAttribute('d', 'M' + f(A[0]) + ' ' + f(A[1]) + 'Q' + f(cx) + ' ' + f(cy) + ' ' + f(Bq[0]) + ' ' + f(Bq[1]));
          t._g.setAttribute('x1', f(A[0])); t._g.setAttribute('y1', f(A[1])); t._g.setAttribute('x2', f(Bq[0])); t._g.setAttribute('y2', f(Bq[1])); });
      };
      var tick = function (ts) { if (last && hover == null && cur < 0 && !document.hidden) ang = (ang + (ts - last) * 0.0045) % 360; last = ts; place(); raf = requestAnimationFrame(tick); };
      place(); if (!reduce) raf = requestAnimationFrame(tick);
      point = function (i) { return pos(i); };
    } else {
      /* ---- WHEEL: blended colour ring with satellites ---- */
      var R0 = 192, R1 = 266, RL = 229, RW = 380, RSW = 110, RC = 70, RCH = 180, step = 2;
      el('circle', { cx: 500, cy: 500, r: RW, class: 'orbitline' });
      el('circle', { cx: 500, cy: 500, r: RW, class: 'loopline' });
      for (var a2 = -W / 2; a2 < 360 - W / 2 - 0.01; a2 += step) {
        var c = a2 + step / 2, seg = Math.floor(((c + W / 2) % 360) / W) % N, rel = c - seg * W, nb = ((rel < 0 ? seg - 1 : seg + 1) + N) % N, t = Math.abs(rel) / W;
        var sl = el('path', { d: sector(a2, a2 + step + .35, R0, R1), class: 'slice' });
        sl.style.fill = 'color-mix(in srgb, ' + S[seg].c + ' ' + ((1 - t) * 100).toFixed(1) + '%, ' + S[nb].c + ')';
        sl.style.animationDelay = (((a2 + W / 2) / 360) * 0.9).toFixed(3) + 's';
      }
      for (var i2 = 0; i2 < N; i2++) { var g0 = pt(i2 * W - W / 2, R0 - 2), g1 = pt(i2 * W - W / 2, R1 + 2); el('line', { x1: f(g0[0]), y1: f(g0[1]), x2: f(g1[0]), y2: f(g1[1]), stroke: 'var(--ground)', 'stroke-width': 5 }); }
      PAIRS.forEach(function (pr, k) {
        var i = pr[0], j = pr[1], a1 = i * W, b1 = j * W, d = Math.abs(a1 - b1); if (d > 180) d = 360 - d;
        var mid = Math.atan2(Math.sin(a1 * Math.PI / 180) + Math.sin(b1 * Math.PI / 180), Math.cos(a1 * Math.PI / 180) + Math.cos(b1 * Math.PI / 180)) * 180 / Math.PI;
        var P1 = pt(a1, RCH), P2 = pt(b1, RCH), C = pt(mid, RCH * Math.cos(d * Math.PI / 360) * 0.35);
        var g = el('linearGradient', { id: 'cg' + k, gradientUnits: 'userSpaceOnUse', x1: f(P1[0]), y1: f(P1[1]), x2: f(P2[0]), y2: f(P2[1]) }, defs);
        el('stop', { offset: '0', 'stop-color': S[i].c }, g); el('stop', { offset: '1', 'stop-color': S[j].c }, g);
        var ch = el('path', { d: 'M' + f(P1[0]) + ' ' + f(P1[1]) + ' Q' + f(C[0]) + ' ' + f(C[1]) + ' ' + f(P2[0]) + ' ' + f(P2[1]), class: 'chord', stroke: 'url(#cg' + k + ')' });
        ch.style.animationDelay = (0.6 + k * 0.12) + 's'; ch._a = i; ch._b = j; lineEls.push(ch);
      });
      S.forEach(function (s, i) { var q = pt(i * W, RCH); var d = el('circle', { cx: f(q[0]), cy: f(q[1]), r: 9, fill: s.c, class: 'cdot' }); d.style.animationDelay = '1.2s'; });
      el('circle', { cx: 500, cy: 500, r: RC, class: 'core' });
      var mk2 = el('g', { transform: 'translate(444 449) scale(1.0)' }); mk2.innerHTML = MARK;
      S.forEach(function (s, i) {
        var c = i * W, a0 = c - W / 2, a1 = c + W / 2;
        var link = el('a', { href: '#' + s.id, class: 'seg', 'aria-label': s.full, 'data-i': i });
        el('path', { d: sector(a0 + .8, a1 - .8, R0, R1), class: 'hit' }, link);
        var bottom = (c > 90 && c < 270), lines = s.name.split('|');
        lines.forEach(function (ln, j) {
          var o = lines.length === 1 ? 0 : (j === 0 ? 13 : -13), rr = bottom ? RL + 6 - o : RL - 6 + o, p0, p1, d;
          if (!bottom) { p0 = pt(a0 + 2, rr); p1 = pt(a1 - 2, rr); d = 'M' + f(p0[0]) + ' ' + f(p0[1]) + 'A' + rr + ' ' + rr + ' 0 0 1 ' + f(p1[0]) + ' ' + f(p1[1]); }
          else { p0 = pt(a1 - 2, rr); p1 = pt(a0 + 2, rr); d = 'M' + f(p0[0]) + ' ' + f(p0[1]) + 'A' + rr + ' ' + rr + ' 0 0 0 ' + f(p1[0]) + ' ' + f(p1[1]); }
          el('path', { id: 'lp' + i + '_' + j, d: d, fill: 'none' }, defs);
          var tx = el('text', { class: lines.length > 1 ? 'lbl lbl2' : 'lbl', 'text-anchor': 'middle' }, link);
          var tp = el('textPath', { href: '#lp' + i + '_' + j, startOffset: '50%' }, tx); tp.textContent = ln;
        });
        hotEls.push(link);
        var sp = pt(c, RW), sg = el('a', { href: '#' + s.id, class: 'satg sat', 'aria-label': s.full, 'data-i': i, tabindex: '-1' });
        sg.style.animationDelay = (1.0 + i * .08) + 's';
        el('circle', { cx: f(sp[0]), cy: f(sp[1]), r: RSW + 7, fill: s.c }, sg);
        var clip = el('clipPath', { id: 'sc' + i }, defs); el('circle', { cx: f(sp[0]), cy: f(sp[1]), r: RSW }, clip);
        el('image', { href: s.image || ph(s.full.charAt(0), s.c, 'round'), x: f(sp[0] - RSW), y: f(sp[1] - RSW), width: RSW * 2, height: RSW * 2, preserveAspectRatio: 'xMidYMid slice', 'clip-path': 'url(#sc' + i + ')' }, sg);
        hotEls.push(sg);
      });
      point = function (i) { return pt(i * W, RL); };
    }

    /* ---- hover / focus text ---- */
    var focus = document.getElementById('focus'), fT = document.getElementById('focusTitle'), fX = document.getElementById('focusText');
    function hi(i) {
      hover = i; svg.classList.toggle('hov', i != null);
      hotEls.forEach(function (e) { e.classList.toggle('on', +e.getAttribute('data-i') === i); });
      lineEls.forEach(function (c) { c.classList.toggle('on', i != null && (c._a === i || c._b === i)); });
      if (i == null) { fT.textContent = SITE.hub.title; fX.textContent = SITE.hub.text; focus.style.removeProperty('--fc'); return; }
      var cn = []; lineEls.forEach(function (c) { if (c._a === i) cn.push(S[c._b].full); else if (c._b === i) cn.push(S[c._a].full); });
      fT.textContent = S[i].full; fX.textContent = S[i].line || '';
      if (cn.length) { var sp = document.createElement('span'); sp.className = 'conn'; sp.append('Connects with '); var b = document.createElement('b'); b.textContent = cn.join(', '); sp.append(b); fX.appendChild(sp); }
      focus.style.setProperty('--fc', S[i].c);
    }
    function screenPt(i) { var m = svg.getScreenCTM(), q = point(i); return [m.a * q[0] + m.c * q[1] + m.e, m.b * q[0] + m.d * q[1] + m.f]; }
    hotEls.forEach(function (e) {
      var i = +e.getAttribute('data-i');
      e.addEventListener('mouseenter', function () { hi(i); }); e.addEventListener('mouseleave', function () { hi(null); });
      e.addEventListener('focus', function () { hi(i); }); e.addEventListener('blur', function () { hi(null); });
      e.addEventListener('click', function (ev) { ev.preventDefault(); var p = screenPt(i); open(i, p[0], p[1]); });
    });

    /* ---- panels ---- */
    var cg = 'conic-gradient(' + S.map(function (s) { return s.c; }).concat([S[0].c]).join(',') + ')';
    var panels = S.map(function (s) { return document.getElementById('p-' + s.id); });
    panels.forEach(function (p, i) {
      p.style.setProperty('--c', S[i].c); p.style.setProperty('--nc', S[(i + 1) % N].c); p.style.setProperty('--pc', S[i].c);
      var nav = p.querySelector('.pnav');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'back'; b.setAttribute('aria-label', 'Back to the circle');
      b.innerHTML = '<span class="minicore" aria-hidden="true" style="--cg:' + cg + '"></span><span class="bl">Back to the circle</span>';
      b.addEventListener('click', close); nav.appendChild(b);
      var sp = document.createElement('div'); sp.className = 'spectrum';
      S.forEach(function (s, k) { var x = document.createElement('button'); x.type = 'button'; x.textContent = s.full; x.style.setProperty('--sc', s.c);
        if (k === i) x.setAttribute('aria-current', 'true');
        x.addEventListener('click', function () { if (k !== cur) { var r = x.getBoundingClientRect(); open(k, r.left + r.width / 2, r.bottom); } }); sp.appendChild(x); });
      nav.appendChild(sp);
      if (SITE.collaborate) { var cb = document.createElement('button'); cb.type = 'button'; cb.className = 'collab-btn'; cb.textContent = 'Collaborate';
        cb.addEventListener('click', function () { close(); setTimeout(function () { document.getElementById('collaborate').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }, reduce ? 0 : 760); }); nav.appendChild(cb); }
      var m = p.querySelector('.arcmark');
      S.forEach(function (s, k) { var e = document.createElementNS(NS, 'path'); e.setAttribute('d', sector(k * W - W / 2 + 1, k * W + W / 2 - 1, 300, 470)); e.setAttribute('fill', s.c); e.setAttribute('fill-opacity', k === i ? 1 : .28); m.appendChild(e); });
      var fl = p.querySelector('.flow'), n = (i + 1) % N;
      fl.innerHTML = '<span class="fbar" aria-hidden="true"></span><span class="why"></span><span class="next"></span>';
      fl.querySelector('.why').textContent = S[i].why || ''; fl.querySelector('.next').textContent = 'Next: ' + S[n].full;
      fl.addEventListener('click', function () { var r = fl.querySelector('.fbar').getBoundingClientRect(); open(n, r.right, r.top); });
    });
    var world = document.getElementById('world');
    function maxR(x, y) { return Math.ceil(Math.max(Math.hypot(x, y), Math.hypot(innerWidth - x, y), Math.hypot(x, innerHeight - y), Math.hypot(innerWidth - x, innerHeight - y))) + 4; }
    function zoomWorld(i, on) { var r = world.getBoundingClientRect(), p = screenPt(i);
      if (on) { world.style.transformOrigin = (p[0] - r.left) + 'px ' + (p[1] - r.top) + 'px'; world.style.transform = 'scale(4.2)'; world.classList.add('zoomed'); }
      else { world.style.transform = ''; world.classList.remove('zoomed'); } }
    function open(i, x, y) {
      var p = panels[i], prev = cur >= 0 ? panels[cur] : null;
      if (!prev) zoomWorld(i, true);
      p.style.zIndex = ++z; p.scrollTop = 0;
      p.classList.remove('settled'); p.classList.add('open'); if (!reduce) p.classList.add('revealing');
      p.style.transition = 'none'; p.style.clipPath = 'circle(0px at ' + x + 'px ' + y + 'px)'; p.getBoundingClientRect();
      var dur = reduce ? 0 : (prev ? 650 : 800), delay = (prev || reduce) ? 0 : 180;
      p.style.transition = 'clip-path ' + dur + 'ms cubic-bezier(.7,0,.2,1) ' + delay + 'ms';
      p.style.clipPath = 'circle(' + maxR(x, y) + 'px at ' + x + 'px ' + y + 'px)';
      setTimeout(function () { p.classList.add('settled'); p.classList.remove('revealing'); p.style.clipPath = 'none';
        if (prev && prev !== p) prev.classList.remove('open', 'settled');
        var h = p.querySelector('.ptitle'); if (h) h.focus({ preventScroll: true }); }, dur + delay + 20);
      cur = i; document.body.style.overflow = 'hidden';
      try { history.replaceState(null, '', '#' + S[i].id); } catch (e) {}
      document.title = S[i].full + ' · ' + B.full;
    }
    function close() {
      if (cur < 0) return;
      var p = panels[cur], i = cur, q = screenPt(i), r = world.getBoundingClientRect();
      world.style.transition = 'none'; world.style.transformOrigin = (q[0] - r.left) + 'px ' + (q[1] - r.top) + 'px'; world.getBoundingClientRect(); world.style.transition = '';
      var dur = reduce ? 0 : 700;
      p.style.transition = 'none'; p.style.clipPath = 'circle(' + maxR(q[0], q[1]) + 'px at ' + q[0] + 'px ' + q[1] + 'px)'; p.getBoundingClientRect();
      p.style.transition = 'clip-path ' + dur + 'ms cubic-bezier(.7,0,.2,1)'; p.style.clipPath = 'circle(0px at ' + q[0] + 'px ' + q[1] + 'px)';
      setTimeout(function () { zoomWorld(i, false); }, reduce ? 0 : 150);
      setTimeout(function () { p.classList.remove('open', 'settled'); p.style.clipPath = ''; var h = hotEls.filter(function (e) { return +e.getAttribute('data-i') === i; })[0]; if (h) h.focus({ preventScroll: true }); }, dur + 20);
      cur = -1; document.body.style.overflow = '';
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
      document.title = B.full;
    }

    /* ---- lightbox ---- */
    var lb = document.getElementById('lb'), lim = lb.querySelector('img'), lp = lb.querySelector('p');
    app.querySelectorAll('.collage .ph').forEach(function (fg) {
      function show() { var im = fg.querySelector('img'); if (!im) return; lim.src = im.src; lim.alt = im.alt; var c = fg.querySelector('figcaption'); lp.textContent = c ? c.textContent : ''; lb.classList.add('on'); }
      fg.addEventListener('click', show); fg.addEventListener('keydown', function (e) { if (e.key === 'Enter') show(); });
    });
    lb.addEventListener('click', function () { lb.classList.remove('on'); });

    /* ---- form ---- */
    var fm = document.getElementById('cform');
    if (fm) {
      var err = document.getElementById('cerr'), ok = document.getElementById('cok'), btn = fm.querySelector('.csend');
      fm.addEventListener('input', function (e) { e.target.classList.remove('bad'); err.textContent = ''; });
      fm.addEventListener('submit', function (e) {
        e.preventDefault(); err.textContent = '';
        var bad = [].filter.call(fm.querySelectorAll('[required]'), function (x) { return !x.value.trim(); });
        var em = fm.querySelector('[name=email]'); if (em.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em.value)) bad.push(em);
        bad.forEach(function (x) { x.classList.add('bad'); });
        if (bad.length) { err.textContent = 'Please add your name, a valid email, who you represent and a short message.'; bad[0].focus(); return; }
        if (!fm.action || fm.action.indexOf('YOUR_FORM_ID') > -1) { err.textContent = 'This form is not connected yet. Please email ' + B.email + ' in the meantime.'; return; }
        btn.disabled = true; btn.textContent = 'Sending...';
        fetch(fm.action, { method: 'POST', body: new FormData(fm), headers: { Accept: 'application/json' } }).then(function (r) {
          if (!r.ok) throw 0; fm.querySelectorAll('input,select,textarea').forEach(function (x) { if (x.type !== 'hidden') x.value = ''; }); ok.hidden = false; btn.textContent = 'Sent';
        }).catch(function () { btn.disabled = false; btn.textContent = 'Send message'; err.textContent = 'The message could not be sent from here. Please email ' + B.email + ' instead.'; });
      });
    }

    /* ---- switcher ---- */
    app.querySelectorAll('.switcher button[data-k]').forEach(function (b) {
      b.addEventListener('click', function () { state[b.dataset.k] = b.dataset.v; remount(); });
    });

    return {
      cur: function () { return cur; }, open: open, close: close, N: N, hi: hi, panels: panels,
      openAt: function (i) { var p = screenPt(i); open(i, p[0], p[1]); },
      destroy: function () { cancelAnimationFrame(raf); document.body.style.overflow = ''; },
      openHash: function () { var h = (location.hash || '').slice(1); S.forEach(function (s, i) { if (s.id === h) { var keep = reduce; reduce = true; var p = screenPt(i); open(i, p[0], p[1]); reduce = keep; } }); }
    };
  }
  function switcherHTML() {
    function btn(k, v, l) { return '<button type="button" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + (state[k] === v) + '">' + l + '</button>'; }
    return '<div class="switcher" role="toolbar" aria-label="Preview styles"><span>Style</span>' + btn('theme', 'jewel', 'Jewel') + btn('theme', 'midnight', 'Midnight') + btn('theme', 'editorial', 'Editorial') +
      '<span>Layout</span>' + btn('layout', 'wheel', 'Wheel') + btn('layout', 'orbit', 'Orbit') + '<button type="button" class="demo-btn">Play demo</button></div>';
  }
  /* ---- Auto demo: highlight a persona, zoom in with its colour, hop to the next persona, zoom back out.
     Runs when PRESET.autoplay is set (or "Play demo" is pressed); stops at the first real click, tap, key or scroll. ---- */
  var demo = { on: false, t: 0, k: 0 };
  function demoStop() { demo.on = false; clearTimeout(demo.t); }
  function demoStart(delay) {
    if (reduceMQ.matches) return;
    demoStop(); demo.on = true;
    var steps = [
      function () { if (ctl.cur() >= 0) ctl.close(); return 1400; },
      function () { ctl.hi(demo.k); return 1500; },
      function () { ctl.hi(null); ctl.openAt(demo.k); return 2400; },
      function () { var p = ctl.panels[demo.k]; p.scrollTo({ top: Math.min(360, p.scrollHeight), behavior: 'smooth' }); return 2200; },
      function () { var n = (demo.k + 1) % ctl.N, b = ctl.panels[demo.k].querySelectorAll('.spectrum button')[n]; if (b) b.click(); demo.k = n; return 2600; },
      function () { ctl.close(); demo.k = (demo.k + 2) % ctl.N; return 1800; }
    ], i = 0;
    function run() { if (!demo.on) return; var wait = steps[i](); i = (i + 1) % steps.length; demo.t = setTimeout(run, wait); }
    demo.t = setTimeout(run, delay || 0);
  }
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, function (e) { if (!demo.on) return; if (e.target.closest && e.target.closest('.demo-btn')) return; demoStop(); }, { capture: true, passive: true });
  });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.demo-btn')) { demo.k = ctl.cur() >= 0 ? ctl.cur() : 0; demoStart(0); } });
  window.OrbitsDemo = { start: function () { demoStart(0); }, stop: demoStop };

  function remount() { demoStop(); if (ctl) ctl.destroy(); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} ctl = mount(); }

  document.addEventListener('keydown', function (e) {
    var lb = document.getElementById('lb');
    if (lb && lb.classList.contains('on')) { if (e.key === 'Escape') lb.classList.remove('on'); return; }
    if (!ctl || ctl.cur() < 0) return;
    var c = ctl.cur();
    if (e.key === 'Escape') ctl.close();
    if (e.key === 'ArrowRight') ctl.open((c + 1) % ctl.N, innerWidth / 2, innerHeight / 2);
    if (e.key === 'ArrowLeft') ctl.open((c + ctl.N - 1) % ctl.N, innerWidth / 2, innerHeight / 2);
  });
  ctl = mount();
  ctl.openHash();
  if (PRESET.autoplay) { demo.k = PRESET.startAt || 0; demoStart(PRESET.autoplayDelay || 2200); }
})();
