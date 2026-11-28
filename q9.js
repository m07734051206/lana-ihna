/* قمران — q9: محرّك جزيئات حقيقي (Canvas) لإضافات الملف: خلفيات، جزيئات الغلاف، إطار اللهب، حلقات الصورة */
(function () {
  'use strict';
  const DPR = Math.min(2, window.devicePixelRatio || 1), TAU = Math.PI * 2, rnd = Math.random;
  const rr = (a, b) => a + rnd() * (b - a), pick = a => a[Math.floor(rnd() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

  /* ---------- حلقة الرسم المشتركة ---------- */
  const live = new Set(); let raf = 0, last = 0;
  function tick(t) {
    if (!live.size) { raf = 0; return; }
    raf = requestAnimationFrame(tick);
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    if (document.hidden) return;
    live.forEach(c => {
      if (!c.el.isConnected) { live.delete(c); return; }
      if (!c.vis) return;
      c.sk = (c.sk + 1) % c.every; if (c.sk) { c.acc += dt; return; }
      const d = dt + c.acc; c.acc = 0;
      if (++c.n % 20 === 1) fit(c);
      if (!c.w || !c.h) return;
      const x = c.ctx; x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, c.w, c.h); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
      try { c.step(x, c.w, c.h, d, t / 1000, c); } catch (e) { live.delete(c); }
    });
  }
  function fit(c) {
    const w = c.el.clientWidth, h = c.el.clientHeight; if (!w || !h) { c.w = c.h = 0; return; }
    if (w !== c.w || h !== c.h) { c.w = w; c.h = h; c.el.width = Math.round(w * DPR); c.el.height = Math.round(h * DPR); if (c.init) c.init(w, h, c); }
  }
  let io = null;
  function start(el, sys, o) {
    o = o || {}; const mini = !!o.mini, fn = sys(mini);
    const c = { el, ctx: el.getContext('2d'), w: 0, h: 0, vis: true, sk: 0, every: mini ? 2 : 1, acc: 0, n: 0, init: fn.init, step: fn.step, mini };
    if (reduced()) c.every = 3;
    live.add(c); fit(c);
    try { if (!io) io = new IntersectionObserver(es => es.forEach(e => { const k = e.target.__q9; if (k) k.vis = e.isIntersecting; }), { threshold: 0 }); el.__q9 = c; io.observe(el); } catch (e) { }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    return c;
  }

  /* ---------- أدوات رسم ---------- */
  const spr = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
  const glow = (col, size) => spr(size, size, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, col[0]); g.addColorStop(.35, col[1]); g.addColorStop(1, col[2]); x.fillStyle = g; x.fillRect(0, 0, w, w); });
  const SP = {};
  const sprite = (k, f) => SP[k] || (SP[k] = f());
  const cnt = (n, w, h, mini) => Math.max(mini ? 3 : 6, Math.round(n * clamp(w * h / (360 * 640), .25, 1.6) * (mini ? .45 : 1)));

  const flake = () => sprite('flake', () => spr(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(235,246,255,.85)'); g.addColorStop(1, 'rgba(220,240,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }));
  const crystal = () => sprite('crys', () => spr(64, 64, (x) => {
    x.translate(32, 32); x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineCap = 'round'; x.shadowColor = 'rgba(180,225,255,.9)'; x.shadowBlur = 5;
    for (let i = 0; i < 6; i++) { x.save(); x.rotate(i * TAU / 6); x.lineWidth = 2.2; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -26); x.stroke(); x.lineWidth = 1.5; x.beginPath(); x.moveTo(0, -14); x.lineTo(-6, -21); x.moveTo(0, -14); x.lineTo(6, -21); x.stroke(); x.restore(); }
  }));
  const heartPath = (x, s) => { x.beginPath(); x.moveTo(0, s * .35); x.bezierCurveTo(-s * .1, s * .28, -s * .55, s * .02, -s * .55, -s * .22); x.bezierCurveTo(-s * .55, -s * .5, -s * .12, -s * .55, 0, -s * .25); x.bezierCurveTo(s * .12, -s * .55, s * .55, -s * .5, s * .55, -s * .22); x.bezierCurveTo(s * .55, s * .02, s * .1, s * .28, 0, s * .35); x.closePath(); };
  const heart = i => sprite('h' + i, () => { const C = [['#ff9ab8', '#ff2d6a', '#a30b3a'], ['#ffc1d6', '#ff5c93', '#c2185b'], ['#ffb3b3', '#ff3b4a', '#8e0f1e'], ['#ffd0e6', '#ff7ab8', '#b0206b']][i % 4]; return spr(64, 64, (x) => {
    x.translate(32, 34); x.shadowColor = 'rgba(255,40,100,.55)'; x.shadowBlur = 8; const g = x.createRadialGradient(-8, -10, 2, 0, 0, 34); g.addColorStop(0, C[0]); g.addColorStop(.55, C[1]); g.addColorStop(1, C[2]); x.fillStyle = g; heartPath(x, 56); x.fill(); x.shadowBlur = 0;
    x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.ellipse(-12, -13, 7, 4, -.7, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(-4, -17, 1.8, 0, TAU); x.fill();
  }); });
  const petal = i => sprite('p' + i, () => { const C = [['#ffe3ee', '#ffa6c4', '#ff7aa5'], ['#fff0f5', '#ffb8d0', '#ff8fb5']][i % 2]; return spr(48, 64, (x) => {
    x.translate(24, 32); const g = x.createLinearGradient(0, -28, 0, 28); g.addColorStop(0, C[0]); g.addColorStop(.6, C[1]); g.addColorStop(1, C[2]); x.fillStyle = g;
    x.beginPath(); x.moveTo(0, -28); x.bezierCurveTo(22, -20, 20, 14, 0, 28); x.bezierCurveTo(-20, 14, -22, -20, 0, -28); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(0, -22); x.quadraticCurveTo(2, 0, 0, 22); x.stroke();
  }); });
  const ember = i => sprite('e' + i, () => glow([['rgba(255,255,255,1)', 'rgba(255,240,170,.9)', 'rgba(255,200,60,0)'], ['rgba(255,245,200,1)', 'rgba(255,170,40,.85)', 'rgba(255,110,10,0)'], ['rgba(255,210,120,1)', 'rgba(255,100,20,.8)', 'rgba(220,40,0,0)'], ['rgba(255,150,80,.9)', 'rgba(220,50,10,.6)', 'rgba(120,10,0,0)']][i], 64));
  const fly = () => sprite('ff', () => glow(['rgba(255,255,235,1)', 'rgba(215,255,100,.75)', 'rgba(170,255,40,0)'], 64));
  const bubble = () => sprite('bb', () => spr(64, 64, (x) => {
    const g = x.createRadialGradient(32, 32, 14, 32, 32, 30); g.addColorStop(0, 'rgba(180,230,255,.03)'); g.addColorStop(.8, 'rgba(160,215,255,.18)'); g.addColorStop(1, 'rgba(210,240,255,.75)'); x.fillStyle = g; x.beginPath(); x.arc(32, 32, 30, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(230,248,255,.8)'; x.lineWidth = 1.2; x.stroke(); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.ellipse(21, 19, 8, 4.5, -.7, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.arc(42, 44, 3, 0, TAU); x.fill();
  }));

  /* ---------- أنظمة الخلفية ---------- */
  const SYS = {};
  SYS.snow = mini => { let P = []; return {
    init(w, h) { P = Array.from({ length: cnt(70, w, h, mini) }, () => ({ x: rnd() * w, y: rnd() * h, z: Math.pow(rnd(), 1.6), ph: rnd() * TAU, r: rnd() * TAU, c: rnd() < .12 })); },
    step(x, w, h, dt, t) {
      const wind = Math.sin(t * .25) * 14;
      for (const p of P) {
        const s = 2.5 + p.z * 11, sp = 22 + p.z * 58; p.y += sp * dt; p.x += (Math.sin(t * .7 + p.ph) * 16 * (.3 + p.z) + wind * (.3 + p.z)) * dt; p.r += dt * (.4 + p.z);
        if (p.y > h + 12) { p.y = -12; p.x = rnd() * w; } if (p.x > w + 12) p.x = -12; if (p.x < -12) p.x = w + 12;
        x.globalAlpha = .35 + p.z * .65;
        if (p.c && p.z > .55) { x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.drawImage(crystal(), -s * 1.1, -s * 1.1, s * 2.2, s * 2.2); x.restore(); } else x.drawImage(flake(), p.x - s, p.y - s, s * 2, s * 2);
      }
    } }; };
  SYS.rain = mini => { let D = [], R = [], fl = 0, nx = 6; return {
    init(w, h) { D = Array.from({ length: cnt(90, w, h, mini) }, () => ({ x: rnd() * (w + 80), y: rnd() * h, l: rr(14, 38), v: rr(520, 900), a: rr(.25, .7) })); R = []; },
    step(x, w, h, dt, t) {
      x.lineCap = 'round'; const sl = .22;
      for (const d of D) {
        d.y += d.v * dt; d.x -= d.v * sl * dt;
        if (d.y > h) { if (!mini && rnd() < .5 && R.length < 40) R.push({ x: d.x + d.l * sl, y: h - rr(2, 22), r: 1, a: .55 }); d.y = -d.l; d.x = rnd() * (w + 80); }
        const g = x.createLinearGradient(d.x, d.y, d.x + d.l * sl, d.y - d.l); g.addColorStop(0, 'rgba(200,225,255,' + d.a + ')'); g.addColorStop(1, 'rgba(200,225,255,0)'); x.strokeStyle = g; x.lineWidth = 1.1; x.beginPath(); x.moveTo(d.x, d.y); x.lineTo(d.x + d.l * sl, d.y - d.l); x.stroke();
      }
      for (let i = R.length - 1; i >= 0; i--) { const r = R[i]; r.r += dt * 26; r.a -= dt * 1.2; if (r.a <= 0) { R.splice(i, 1); continue; } x.strokeStyle = 'rgba(200,225,255,' + r.a + ')'; x.lineWidth = 1; x.beginPath(); x.ellipse(r.x, r.y, r.r, r.r * .32, 0, 0, TAU); x.stroke(); }
      const g = x.createLinearGradient(0, h * .7, 0, h); g.addColorStop(0, 'rgba(150,180,220,0)'); g.addColorStop(1, 'rgba(150,180,220,.16)'); x.fillStyle = g; x.fillRect(0, h * .7, w, h * .3);
      nx -= dt; if (nx < 0 && !mini) { fl = 1; nx = rr(6, 13); } if (fl > 0) { x.fillStyle = 'rgba(205,222,255,' + (fl * .22 * (Math.sin(fl * 30) > -.3 ? 1 : .35)) + ')'; x.fillRect(0, 0, w, h); fl -= dt * 2.2; }
    } }; };
  SYS.stars = mini => { let S = [], sh = null, nx = 1.5; return {
    init(w, h) { S = Array.from({ length: cnt(70, w, h, mini) }, () => ({ x: rnd() * w, y: rnd() * h, r: rr(.4, 1.7), ph: rnd() * TAU, sp: rr(.8, 2.6), c: pick(['255,255,255', '255,238,190', '190,220,255']) })); },
    step(x, w, h, dt, t) {
      for (const s of S) { const a = .25 + .75 * Math.pow((Math.sin(t * s.sp + s.ph) + 1) / 2, 2); x.fillStyle = 'rgba(' + s.c + ',' + a + ')'; x.beginPath(); x.arc(s.x, s.y, s.r, 0, TAU); x.fill(); if (s.r > 1.3 && a > .7) { x.strokeStyle = 'rgba(' + s.c + ',' + (a * .5) + ')'; x.lineWidth = .6; x.beginPath(); x.moveTo(s.x - 5, s.y); x.lineTo(s.x + 5, s.y); x.moveTo(s.x, s.y - 5); x.lineTo(s.x, s.y + 5); x.stroke(); } }
      nx -= dt; if (nx < 0 && !sh) { sh = { x: rr(w * .35, w), y: rr(0, h * .35), l: 0, a: 1 }; nx = rr(2.5, 6); }
      if (sh) { sh.x -= 520 * dt; sh.y += 300 * dt; sh.l = Math.min(130, sh.l + 600 * dt); sh.a -= dt * .9; if (sh.a <= 0) sh = null; else { const g = x.createLinearGradient(sh.x, sh.y, sh.x + sh.l * .86, sh.y - sh.l * .5); g.addColorStop(0, 'rgba(255,255,255,' + sh.a + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.strokeStyle = g; x.lineWidth = 1.8; x.lineCap = 'round'; x.beginPath(); x.moveTo(sh.x, sh.y); x.lineTo(sh.x + sh.l * .86, sh.y - sh.l * .5); x.stroke(); x.fillStyle = 'rgba(255,255,255,' + sh.a + ')'; x.beginPath(); x.arc(sh.x, sh.y, 1.8, 0, TAU); x.fill(); } }
    } }; };
  SYS.hearts = mini => { let P = []; const mk = (w, h, init) => ({ x: rnd() * w, y: init ? rnd() * h : h + 30, s: rr(14, 34), v: rr(26, 60), ph: rnd() * TAU, sw: rr(8, 26), k: Math.floor(rnd() * 4), rot: rr(-.4, .4) }); return {
    init(w, h) { P = Array.from({ length: cnt(16, w, h, mini) }, () => mk(w, h, 1)); },
    step(x, w, h, dt, t) { for (let i = 0; i < P.length; i++) { const p = P[i]; p.y -= p.v * dt; const sx = p.x + Math.sin(t * .9 + p.ph) * p.sw; if (p.y < -40) P[i] = mk(w, h); const a = clamp(Math.min((h - p.y) / 60, (p.y + 40) / (h * .35)), 0, 1) * .92, sc = 1 + Math.sin(t * 3 + p.ph) * .06; x.globalAlpha = a; x.save(); x.translate(sx, p.y); x.rotate(p.rot + Math.sin(t + p.ph) * .15); x.drawImage(heart(p.k), -p.s * sc / 2, -p.s * sc / 2, p.s * sc, p.s * sc); x.restore(); } } }; };
  SYS.matrix = mini => { let C = []; const G = 'قمرانﺍﺏﺕ0123456789ｱｲｳｴｵｶｷｸｹｺｻｼｽﾀﾁﾂﾃﾅﾆﾇﾈ', fs = 14; return {
    init(w, h) { const n = Math.floor(w / fs / (mini ? 1.6 : 1)); C = Array.from({ length: n }, (_, i) => ({ x: i * fs * (mini ? 1.6 : 1) + 2, y: rr(-h, 0), v: rr(60, 190), n: Math.floor(rr(8, 20)), ch: [] })); },
    step(x, w, h, dt) { x.font = '700 ' + fs + 'px monospace'; x.textBaseline = 'top';
      for (const c of C) { c.y += c.v * dt; const row = Math.floor(c.y / fs); while (c.ch.length < c.n + 2) c.ch.unshift(G[Math.floor(rnd() * G.length)]); if (rnd() < .08) c.ch[Math.floor(rnd() * c.ch.length)] = G[Math.floor(rnd() * G.length)]; if (c.y - c.n * fs > h) { c.y = rr(-h * .5, 0); c.v = rr(60, 190); }
        for (let j = 0; j < c.n; j++) { const yy = (row - j) * fs; if (yy < -fs || yy > h) continue; const a = 1 - j / c.n; x.fillStyle = j === 0 ? 'rgba(220,255,230,' + a + ')' : 'rgba(40,255,110,' + (a * .75) + ')'; x.fillText(c.ch[j] || '0', c.x, yy); } } } }; };
  SYS.bokeh = mini => { let B = []; return {
    init(w, h) { B = Array.from({ length: cnt(14, w, h, mini) }, () => ({ x: rnd() * w, y: rnd() * h, r: rr(14, 46), vx: rr(-8, 8), vy: rr(-12, -3), ph: rnd() * TAU, c: pick(['255,160,220', '160,200,255', '255,220,140', '190,160,255', '140,255,220']), o: rr(.5, 1) })); },
    step(x, w, h, dt, t) { x.globalCompositeOperation = 'lighter'; for (const b of B) { b.x += b.vx * dt; b.y += b.vy * dt; if (b.y < -b.r) { b.y = h + b.r; b.x = rnd() * w; } if (b.x < -b.r) b.x = w + b.r; if (b.x > w + b.r) b.x = -b.r; const a = (.12 + .1 * Math.sin(t * .8 + b.ph)) * b.o, g = x.createRadialGradient(b.x, b.y, b.r * .15, b.x, b.y, b.r); g.addColorStop(0, 'rgba(' + b.c + ',' + a * .6 + ')'); g.addColorStop(.85, 'rgba(' + b.c + ',' + a + ')'); g.addColorStop(1, 'rgba(' + b.c + ',0)'); x.fillStyle = g; x.beginPath(); x.arc(b.x, b.y, b.r, 0, TAU); x.fill(); x.strokeStyle = 'rgba(' + b.c + ',' + a * 1.3 + ')'; x.lineWidth = 1; x.beginPath(); x.arc(b.x, b.y, b.r * .92, 0, TAU); x.stroke(); } } }; };
  SYS.aurora = mini => ({ init() { }, step(x, w, h, dt, t) {
    x.globalCompositeOperation = 'lighter'; const B = [['60,255,180', '90,140,255', .16, .26, 1], ['150,90,255', '255,90,210', .3, .22, 1.4], ['60,255,225', '160,255,110', .44, .2, .8]];
    B.forEach((b, i) => { const base = h * b[2], amp = h * .05, bh = h * b[3], st = mini ? 14 : 7; x.beginPath(); const pts = []; for (let px = 0; px <= w + st; px += st) pts.push([px, base + Math.sin(px / w * 5 + t * .45 * b[4] + i) * amp + Math.sin(px / w * 11 - t * .3 + i * 2) * amp * .5]); x.moveTo(pts[0][0], pts[0][1]); pts.forEach(p => x.lineTo(p[0], p[1])); for (let k = pts.length - 1; k >= 0; k--) x.lineTo(pts[k][0], pts[k][1] + bh * (.75 + .25 * Math.sin(pts[k][0] / w * 8 + t + i))); x.closePath(); const g = x.createLinearGradient(0, base - amp, 0, base + bh); g.addColorStop(0, 'rgba(' + b[0] + ',0)'); g.addColorStop(.3, 'rgba(' + b[0] + ',.42)'); g.addColorStop(.7, 'rgba(' + b[1] + ',.22)'); g.addColorStop(1, 'rgba(' + b[1] + ',0)'); x.fillStyle = g; x.fill(); });
  } });

  /* ---------- أنظمة جزيئات الغلاف ---------- */
  const FLY = {};
  FLY.petals = mini => { let P = []; const mk = (w, h, i) => ({ x: rnd() * w, y: i ? rnd() * h : -20, s: rr(12, 22), v: rr(24, 50), ph: rnd() * TAU, rs: rr(1.5, 4), k: Math.floor(rnd() * 2), rot: rnd() * TAU, vr: rr(-1.5, 1.5) }); return {
    init(w, h) { P = Array.from({ length: cnt(18, w, h, mini) }, () => mk(w, h, 1)); },
    step(x, w, h, dt, t) { for (let i = 0; i < P.length; i++) { const p = P[i]; p.y += p.v * dt; p.x += (Math.sin(t * .8 + p.ph) * 22 + 10) * dt; p.rot += p.vr * dt; if (p.y > h + 24 || p.x > w + 24) P[i] = mk(w, h, 0); const fl = Math.cos(t * p.rs + p.ph); x.globalAlpha = .95; x.save(); x.translate(p.x, p.y); x.rotate(p.rot); x.scale(Math.max(.18, Math.abs(fl)), 1); x.drawImage(petal(p.k), -p.s * .375, -p.s * .5, p.s * .75, p.s); x.restore(); } } }; };
  FLY.snow = SYS.snow; FLY.hearts = SYS.hearts; FLY.stars = SYS.stars;
  const emberSys = (mini, rate, grav) => { let P = []; return {
    init() { P = []; },
    step(x, w, h, dt, t) { x.globalCompositeOperation = 'lighter'; const n = (mini ? 12 : 26) * clamp(w / 360, .4, 1.5) * dt * rate; for (let i = 0; i < n + (rnd() < n % 1 ? 1 : 0); i++) P.push({ x: rnd() * w, y: h + 4, vx: rr(-14, 14), vy: -rr(30, 90) * grav, l: 0, life: rr(1.6, 3.6), s: rr(3, 8), ph: rnd() * 9 });
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.l += dt; if (p.l > p.life) { P.splice(i, 1); continue; } p.vx += Math.sin(t * 3 + p.ph) * 40 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const u = p.l / p.life, k = Math.min(3, Math.floor(u * 4)), s = p.s * (1 - u * .7) * (.85 + .3 * Math.sin(t * 20 + p.ph)); x.globalAlpha = (1 - u) * .8; x.drawImage(ember(k), p.x - s, p.y - s, s * 2, s * 2); } } }; };
  FLY.embers = mini => emberSys(mini, 1, 1);
  FLY.sparks = mini => { let P = [], nx = 0; return {
    init() { P = []; },
    step(x, w, h, dt, t) { x.globalCompositeOperation = 'lighter'; nx -= dt; if (nx < 0) { nx = rr(.25, .7); const bx = rr(w * .15, w * .85), n = mini ? 6 : 16; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + rr(-.9, .9), v = rr(120, 300); P.push({ x: bx, y: h, px: bx, py: h, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0, life: rr(.7, 1.5) }); } }
      x.lineCap = 'round'; for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.l += dt; if (p.l > p.life) { P.splice(i, 1); continue; } p.px = p.x; p.py = p.y; p.vy += 320 * dt; p.vx *= .995; p.x += p.vx * dt; p.y += p.vy * dt; const u = 1 - p.l / p.life; x.strokeStyle = 'rgba(255,' + Math.round(150 + 100 * u) + ',' + Math.round(60 + 120 * u * u) + ',' + u + ')'; x.lineWidth = 1 + 1.8 * u; x.beginPath(); x.moveTo(p.px - p.vx * .02, p.py - p.vy * .02); x.lineTo(p.x, p.y); x.stroke(); x.fillStyle = 'rgba(255,255,230,' + u + ')'; x.beginPath(); x.arc(p.x, p.y, 1.2 * u + .4, 0, TAU); x.fill(); } } }; };
  FLY.bubbles = mini => { let P = [], pops = []; const mk = (w, h, i) => ({ x: rnd() * w, y: i ? rnd() * h : h + 20, s: rr(10, 30), v: rr(18, 46), ph: rnd() * TAU, wb: rr(6, 18), top: rr(.05, .6) }); return {
    init(w, h) { P = Array.from({ length: cnt(14, w, h, mini) }, () => mk(w, h, 1)); pops = []; },
    step(x, w, h, dt, t) { for (let i = 0; i < P.length; i++) { const p = P[i]; p.y -= p.v * dt; const sx = p.x + Math.sin(t * 1.4 + p.ph) * p.wb; if (p.y < h * p.top) { pops.push({ x: sx, y: p.y, r: p.s / 2, a: .8 }); P[i] = mk(w, h, 0); continue; } x.globalAlpha = .9; const sq = 1 + Math.sin(t * 3 + p.ph) * .04; x.drawImage(bubble(), sx - p.s / 2 * sq, p.y - p.s / 2 / sq, p.s * sq, p.s / sq); }
      for (let i = pops.length - 1; i >= 0; i--) { const q = pops[i]; q.r += dt * 40; q.a -= dt * 3; if (q.a <= 0) { pops.splice(i, 1); continue; } x.strokeStyle = 'rgba(220,245,255,' + q.a + ')'; x.lineWidth = 1.2; x.setLineDash([3, 4]); x.beginPath(); x.arc(q.x, q.y, q.r, 0, TAU); x.stroke(); x.setLineDash([]); } } }; };
  FLY.fireflies = mini => { let P = []; return {
    init(w, h) { P = Array.from({ length: cnt(16, w, h, mini) }, () => ({ cx: rnd() * w, cy: rnd() * h, ax: rr(20, 70), ay: rr(10, 40), fx: rr(.15, .5), fy: rr(.2, .6), ph: rnd() * TAU, bl: rr(.6, 1.6), s: rr(10, 22) })); },
    step(x, w, h, dt, t) { x.globalCompositeOperation = 'lighter'; for (const p of P) { const px = p.cx + Math.sin(t * p.fx + p.ph) * p.ax, py = p.cy + Math.cos(t * p.fy + p.ph * 1.7) * p.ay, a = Math.pow(Math.max(0, Math.sin(t * p.bl + p.ph)), 3); x.globalAlpha = .1 + a * .9; x.drawImage(fly(), px - p.s, py - p.s, p.s * 2, p.s * 2); x.globalAlpha = .1 + a * .9; x.fillStyle = '#fffff0'; x.beginPath(); x.arc(px, py, 1.4, 0, TAU); x.fill(); } } }; };
  FLY.confetti = mini => { let P = []; const C = ['#ff5c8a', '#ffd23f', '#4de0a0', '#4db8ff', '#b48cff', '#ff8a3c'], mk = (w, h, i) => ({ x: rnd() * w, y: i ? rnd() * h : -12, w: rr(5, 10), h: rr(8, 15), c: pick(C), v: rr(40, 90), ph: rnd() * TAU, rs: rr(3, 8), rot: rnd() * TAU, vr: rr(-3, 3) }); return {
    init(w, h) { P = Array.from({ length: cnt(30, w, h, mini) }, () => mk(w, h, 1)); },
    step(x, w, h, dt, t) { for (let i = 0; i < P.length; i++) { const p = P[i]; p.y += p.v * dt; p.x += Math.sin(t * 1.3 + p.ph) * 30 * dt; p.rot += p.vr * dt; if (p.y > h + 16) P[i] = mk(w, h, 0); const fl = Math.cos(t * p.rs + p.ph); x.save(); x.translate(p.x, p.y); x.rotate(p.rot); x.scale(1, fl); x.fillStyle = p.c; x.globalAlpha = .92; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.fillStyle = 'rgba(255,255,255,' + (.2 + Math.abs(fl) * .3) + ')'; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * .35); x.restore(); } } }; };

  /* ---------- إطار الصورة: لهب حقيقي ---------- */
  function flameFrame(mini) { let P = []; return {
    init() { P = []; },
    step(x, w, h, dt, t) { const cx = w / 2, cy = h / 2, R = Math.min(w, h) * .2326; x.globalCompositeOperation = 'lighter';
      const g = x.createRadialGradient(cx, cy, R * .9, cx, cy, R * 1.5); g.addColorStop(0, 'rgba(255,120,20,.28)'); g.addColorStop(1, 'rgba(255,60,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R * 1.5, 0, TAU); x.fill();
      const n = (mini ? 22 : 60) * dt; for (let i = 0; i < n + (rnd() < n % 1 ? 1 : 0); i++) { const a = rnd() * TAU, up = Math.sin(a) < 0 ? 1.3 : .8; P.push({ x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R, vx: Math.cos(a) * rr(8, 30) + rr(-10, 10), vy: Math.sin(a) * rr(8, 24) - rr(36, 80) * up, l: 0, life: rr(.5, 1.15), s: rr(R * .1, R * .26), ph: rnd() * 9 }); }
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.l += dt; if (p.l > p.life) { P.splice(i, 1); continue; } p.vx += Math.sin(t * 6 + p.ph) * 50 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const u = p.l / p.life, k = Math.min(3, Math.floor(u * 4)), s = p.s * (1 - u * .8); x.globalAlpha = (1 - u * u) * .7; x.drawImage(ember(k), p.x - s, p.y - s, s * 2, s * 2); }
      x.globalAlpha = 1; const gr = x.createLinearGradient(cx, cy - R, cx, cy + R); gr.addColorStop(0, '#ffe27a'); gr.addColorStop(.5, '#ff8a00'); gr.addColorStop(1, '#ff2d00'); x.strokeStyle = gr; x.lineWidth = Math.max(2, R * .09); x.shadowColor = '#ff6a00'; x.shadowBlur = 10; x.beginPath(); x.arc(cx, cy, R + 1, 0, TAU); x.stroke(); x.shadowBlur = 0; } }; }

  /* ---------- حلقات الصورة ---------- */
  const RING = {};
  const ringBase = f => mini => ({ init() { }, step(x, w, h, dt, t) { f(x, Math.min(w, h) * .2326, w / 2, h / 2, dt, t, mini); } });
  const comet = (x, cx, cy, R, a, len, col, wd) => { const N = 14; x.lineCap = 'round'; for (let i = 0; i < N; i++) { const u = i / N, a0 = a - len * u, a1 = a - len * (u + 1 / N); x.strokeStyle = col.replace('A', (1 - u) * .95); x.lineWidth = wd * (1 - u * .6); x.beginPath(); x.arc(cx, cy, R, a1, a0); x.stroke(); } };
  RING.orbit = ringBase((x, R, cx, cy, dt, t) => { x.globalCompositeOperation = 'lighter'; x.shadowColor = '#ffd36a'; x.shadowBlur = 8; comet(x, cx, cy, R + 4, t * 2.2, 1.6, 'rgba(255,214,110,A)', 3.4); comet(x, cx, cy, R + 4, t * 2.2 + Math.PI, 1.6, 'rgba(255,140,200,A)', 3.4); x.shadowBlur = 0; });
  RING.double = ringBase((x, R, cx, cy, dt, t) => { x.globalCompositeOperation = 'lighter'; x.shadowBlur = 8; x.shadowColor = '#5fd0ff'; comet(x, cx, cy, R + 3, t * 2.4, 1.5, 'rgba(95,208,255,A)', 3); x.shadowColor = '#ff5fa8'; comet(x, cx, cy, R + 10, -t * 1.7, 1.5, 'rgba(255,95,168,A)', 2.4); x.shadowBlur = 0; });
  RING.pulse = ringBase((x, R, cx, cy, dt, t) => { x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const u = ((t * .6 + i / 3) % 1); x.strokeStyle = 'rgba(255,170,210,' + (1 - u) * .8 + ')'; x.lineWidth = 3 * (1 - u) + .5; x.beginPath(); x.arc(cx, cy, R + 2 + u * R * .45, 0, TAU); x.stroke(); } x.strokeStyle = 'rgba(255,200,225,.9)'; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, R + 1, 0, TAU); x.stroke(); });
  RING.rainbow = ringBase((x, R, cx, cy, dt, t) => { x.lineWidth = Math.max(3, R * .1); try { const g = x.createConicGradient(t * 1.4, cx, cy); ['#ff4d4d', '#ffb02e', '#ffe14d', '#4ddc7a', '#3cb8ff', '#a66bff', '#ff4d4d'].forEach((c, i) => g.addColorStop(i / 6, c)); x.strokeStyle = g; } catch (e) { x.strokeStyle = '#ffb02e'; } x.shadowColor = 'rgba(255,255,255,.6)'; x.shadowBlur = 8; x.beginPath(); x.arc(cx, cy, R + 3, 0, TAU); x.stroke(); x.shadowBlur = 0; });
  RING.dash = ringBase((x, R, cx, cy, dt, t) => { x.lineCap = 'round'; x.shadowColor = '#0ff'; x.shadowBlur = 10; x.strokeStyle = '#6ff'; x.lineWidth = 2.6; x.setLineDash([R * .5, R * .22]); x.lineDashOffset = -t * 40; x.beginPath(); x.arc(cx, cy, R + 4, 0, TAU); x.stroke(); x.setLineDash([]); x.shadowBlur = 0; });
  RING.spark = mini => { let P = []; return {
    init() { P = []; },
    step(x, w, h, dt, t) { const cx = w / 2, cy = h / 2, R = Math.min(w, h) * .2326; x.globalCompositeOperation = 'lighter'; const n = 50 * dt; for (let i = 0; i < n + (rnd() < n % 1 ? 1 : 0); i++) { const a = rnd() * TAU; P.push({ x: cx + Math.cos(a) * (R + 3), y: cy + Math.sin(a) * (R + 3), vx: Math.cos(a) * rr(10, 36), vy: Math.sin(a) * rr(10, 36), l: 0, life: rr(.5, 1.1), s: rr(3, 8) }); }
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.l += dt; if (p.l > p.life) { P.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; const u = p.l / p.life, s = p.s * (1 - u * .5); x.globalAlpha = 1 - u; x.drawImage(ember(1), p.x - s, p.y - s, s * 2, s * 2); }
      x.globalAlpha = .9; x.strokeStyle = '#ffd36a'; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, R + 2, 0, TAU); x.stroke(); } }; };

  /* ---------- الربط مع محرّك q5 ---------- */
  const PARTICLE = '.q5p,.q5-rd,.q5-mx,.q5-bk,.q5-shoot,.q5-rb';
  function post(d, fx, mini) {
    if (!d || !fx) return;
    d.querySelectorAll('.q9-cvw').forEach(n => n.remove());
    if (fx.bg && SYS[fx.bg]) {
      let L = d.querySelector(':scope > .q5-bgl'), B = L && L.querySelector('.q5-bg');
      if (!L) { L = document.createElement('div'); L.className = 'q5-bgl' + (mini ? ' mini' : ''); d.insertAdjacentElement('afterbegin', L); }
      if (!B) { B = document.createElement('div'); B.className = 'q5-bg q5b-' + fx.bg; L.appendChild(B); }
      B.querySelectorAll(PARTICLE).forEach(n => n.remove());
      const cv = document.createElement('canvas'); cv.className = 'q9-cv q9-cvw'; B.appendChild(cv); start(cv, SYS[fx.bg], { mini });
    }
    if (fx.fly && FLY[fx.fly]) {
      const c = d.querySelector('.fp-cover');
      if (c) {
        c.querySelectorAll('.q5-fly,.q4-fly').forEach(n => n.remove());
        const w = document.createElement('span'); w.className = 'q9-fly q9-cvw'; const cv = document.createElement('canvas'); cv.className = 'q9-cv'; w.appendChild(cv); c.appendChild(w); start(cv, FLY[fx.fly], { mini });
      }
    }
    const av = d.querySelector('.fp-av');
    const ring = fx.frame === 'flame' ? flameFrame : (fx.ring && RING[fx.ring]);
    if (av && ring) {
      if (fx.frame === 'flame') av.querySelectorAll('.q5-fr').forEach(n => n.remove());
      if (fx.ring && fx.frame !== 'flame') av.querySelectorAll('.q4-rg').forEach(n => n.remove());
      const w = document.createElement('span'); w.className = 'q9-rg q9-cvw'; const cv = document.createElement('canvas'); cv.className = 'q9-cv'; w.appendChild(cv); av.appendChild(w); av.classList.add('q9r'); start(cv, ring, { mini });
    }
  }
  function hook() {
    const q = window.q5fx; if (!q || q.__q9) return; q.__q9 = 1;
    const op = q.paint; q.paint = function (d, fx) { const r = op.apply(this, arguments); try { post(d, fx, d && d.classList && d.classList.contains('q5-root')); } catch (e) { } return r; };
    /* معاينات المنتقي الصغيرة */
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
      if (!(n instanceof Element)) return; const mi = n.matches('.q5-mini') ? [n] : [...n.querySelectorAll('.q5-mini')];
      mi.forEach(el => { if (el.__q9) return; el.__q9 = 1; const b = el.closest('button[data-v]'), box = b && b.parentElement, k = box && box.dataset.fk, v = b && b.dataset.v; if (!k || !v) return; const root = el.querySelector('.q5-root'); if (!root) return; const fx = {}; fx[k] = v; post(root, fx, true); });
    }))).observe(document.body, { childList: true, subtree: true });
  }
  hook();
  window.q9 = { post, SYS, FLY, RING, start };
})();
