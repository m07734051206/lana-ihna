/* فن الألعاب: 5 خرائط + 5 أحجار + 5 نردات + أصوات — قمران */
window.GXA = (function () {
  const PAL = {
    classic: [['#ff6b73', '#c4162b', '#ffb3b8'], ['#47e08e', '#0f8a4a', '#b8f5d2'], ['#ffd84d', '#c99300', '#fff2a8'], ['#5db4ff', '#1456c4', '#c0e0ff']],
    neon: [['#ff3d8b', '#a0005a', '#ffb0d4'], ['#39ff88', '#008a40', '#c0ffd9'], ['#ffe53d', '#a88a00', '#fff7a8'], ['#38b6ff', '#0040c0', '#b8e4ff']],
    marble: [['#d0364a', '#7a0f22', '#f4aab6'], ['#1f9d6a', '#0a5a3b', '#a6e3c8'], ['#e0b13a', '#8a6410', '#f7e2a0'], ['#2e62c8', '#14336f', '#a9c2f2']],
    candy: [['#ff8fb0', '#e0517f', '#ffd6e3'], ['#8de8b5', '#3cb877', '#d4f8e5'], ['#ffe27a', '#f0b92c', '#fff3c2'], ['#8ec9ff', '#4a8fe0', '#d8ecff']],
    obsidian: [['#ff4d6d', '#8f1030', '#ffc2cf'], ['#2ee6a6', '#067a58', '#b8f7e3'], ['#ffcf40', '#9c7000', '#fff0b0'], ['#4da3ff', '#0b3f9c', '#bcdcff']],
    aurora: [['#ff7ad9', '#8a2be2', '#ffd1f3'], ['#5ef2d6', '#0c8f86', '#c9fbf3'], ['#ffd86b', '#e08a2c', '#fff2c2'], ['#7aa8ff', '#4b3fe0', '#d3e1ff']],
    ice: [['#ff8d9c', '#d63a55', '#ffd0d7'], ['#6ff2d0', '#14a58a', '#c9fbef'], ['#fff08a', '#d9b72a', '#fffbd0'], ['#7fd0ff', '#2a7fd8', '#d6efff']]
  };
  const TH = [
    { k: 'classic', n: 'كلاسيكي خشبي', frame: 'linear-gradient(145deg,#b87a3a,#6b3d17 55%,#97602b)', base: '#fbf4e4', cell: '#fff', st: '#d6c9ae', safe: '#e9e1d0', yard: '#fffaf0', fx: 'لمعة على الإطار' },
    { k: 'neon', n: 'ليل نيون', frame: 'linear-gradient(145deg,#2a2a55,#0f0f2a)', base: '#0b0b22', cell: '#14143a', st: '#3a3a7a', safe: '#232360', yard: '#0e0e2c', glow: 1, fx: 'توهج وإضاءة تمر على الإطار' },
    { k: 'marble', n: 'رخام ملكي', frame: 'linear-gradient(145deg,#f2cf72,#a77a1c 55%,#d9ae45)', base: '#f3f0ea', cell: '#fbfaf7', st: '#cfc8b8', safe: '#e3ddd0', yard: '#faf8f3', fx: 'بريق ذهبي يمر على الإطار' },
    { k: 'candy', n: 'حلوى مرِحة', frame: 'linear-gradient(145deg,#ff9fc0,#e0517f)', base: '#fff3f8', cell: '#fff', st: '#f3c6d8', safe: '#ffe3ee', yard: '#fffafc', fx: 'فقاعات تتطاير' },
    { k: 'ice', n: 'جليد كريستال', frame: 'linear-gradient(145deg,#cfeaff,#6aa9e6 55%,#a9d3fa)', base: '#eef8ff', cell: '#fbfdff', st: '#b9d6ee', safe: '#d9ecfa', yard: '#f6fbff', fx: 'ثلج يتساقط' }
    , { k: 'obsidian', n: 'أوبسيديان ذهبي', frame: 'linear-gradient(145deg,#3a3a46,#0a0a10 55%,#2a2a34)', base: '#101018', cell: '#1b1b27', st: '#3a3a4c', safe: '#2a2a3a', yard: '#14141e', glow: 1, fx: 'لمعة معدنية' },
    { k: 'aurora', n: 'شفق متدرج', frame: 'linear-gradient(145deg,#5ef2d6,#8a2be2 55%,#ff7ad9)', base: '#150a2e', cell: '#241048', st: '#4a2a8a', safe: '#341a66', yard: '#1c0e3a', glow: 1, fx: 'ألوان شفق' }
  ];
  const PN = ['كلاسيكي', 'عملة بتاج', 'جوهرة', 'كرة زجاجية', 'قلعة', 'حجر مجسّم', 'كبسولة لامعة'];
  const DN = ['عاجي كلاسيكي', 'زجاج بلّوري', 'ذهبي فاخر', 'نيون متوهج', 'خشب محفور', 'أسود مطفي ذهبي', 'ياقوت أحمر'];
  const KEY = 'gx_cos';
  const cos = () => { try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return { b: +o.b || 0, d: +o.d || 0, p: +o.p || 0 }; } catch (e) { return { b: 0, d: 0, p: 0 }; } };
  const setCos = o => { try { localStorage.setItem(KEY, JSON.stringify(Object.assign(cos(), o))); } catch (e) { } };
  let uidN = 0;
  /* ===== حجر ===== */
  function pawnInner(st, g, F) {
    const D = g[1];
    if (st === 0) return `<path d="M-4.3 3.3C-4.3 1.6 -2.8 1.3 -2 .2C-1.4 -.7 -1.7 -1.4 -1.7 -1.9L1.7 -1.9C1.7 -1.4 1.4 -.7 2 .2C2.8 1.3 4.3 1.6 4.3 3.3Z" fill="${F}" stroke="${D}" stroke-width=".35"/><ellipse cy="-1.9" rx="2.5" ry=".9" fill="${D}" opacity=".55"/><circle cy="-4.1" r="2.7" fill="${F}" stroke="${D}" stroke-width=".35"/><ellipse cx="-.9" cy="-5.1" rx="1" ry=".65" fill="#fff" opacity=".75"/>`;
    if (st === 1) return `<ellipse cy="1.2" rx="4.6" ry="2.2" fill="${D}"/><ellipse cy=".2" rx="4.6" ry="2.2" fill="${F}" stroke="#fff" stroke-width=".5"/><path d="M-2.4 .6L-2.8 -2.2L-1.2 -.9L0 -3.2L1.2 -.9L2.8 -2.2L2.4 .6Z" fill="#fff" opacity=".95"/><ellipse cx="-1.6" cy="-.8" rx="1.2" ry=".5" fill="#fff" opacity=".5"/>`;
    if (st === 2) return `<path d="M0 -6.4L3.6 -2.2L0 3.8L-3.6 -2.2Z" fill="${F}" stroke="#fff" stroke-width=".5"/><path d="M-3.6 -2.2L3.6 -2.2M0 -6.4L-1.4 -2.2L0 3.8L1.4 -2.2Z" stroke="#fff" stroke-opacity=".7" stroke-width=".35" fill="none"/><path d="M-3.6 -2.2L0 -6.4L1.4 -2.2Z" fill="#fff" opacity=".35"/>`;
    if (st === 3) return `<circle cy="-.8" r="4.6" fill="${F}" stroke="#fff" stroke-width=".5"/><circle cy="-.8" r="2.4" fill="${D}" opacity=".35"/><ellipse cx="-1.7" cy="-2.6" rx="1.5" ry=".8" fill="#fff" opacity=".8"/>`;
    if (st === 5) return `<ellipse cy="2.9" rx="3.6" ry="1.3" fill="${D}"/><path d="M-3.2 2.8C-3 .4 -1.6 -.3 -1.2 -1.4L1.2 -1.4C1.6 -.3 3 .4 3.2 2.8Z" fill="${F}" stroke="${D}" stroke-width=".3"/><circle cy="-3" r="2.5" fill="${F}" stroke="${D}" stroke-width=".3"/><ellipse cx="-.9" cy="-3.9" rx=".9" ry=".6" fill="#fff" opacity=".7"/><path d="M-3.2 2.8C-2.6 2.2 2.6 2.2 3.2 2.8" stroke="#fff" stroke-opacity=".35" fill="none" stroke-width=".3"/>`;
    if (st === 6) return `<ellipse cy="3.5" rx="3.6" ry="1" fill="${D}"/><rect x="-2.6" y="-5.6" width="5.2" height="9" rx="2.6" fill="${F}" stroke="#fff" stroke-width=".45"/><rect x="-1.5" y="-4.6" width="1.1" height="6" rx=".55" fill="#fff" opacity=".55"/>`;
    return `<path d="M-3.8 3.4L-3.4 -.4L-4 -.4L-4 -3.2L-2.6 -3.2L-2.6 -2L-1 -2L-1 -3.2L1 -3.2L1 -2L2.6 -2L2.6 -3.2L4 -3.2L4 -.4L3.4 -.4L3.8 3.4Z" fill="${F}" stroke="${D}" stroke-width=".35"/><rect x="-3.9" y="-.6" width="7.8" height="1.1" fill="${D}" opacity=".4"/><ellipse cx="-1.4" cy="1.6" rx=".7" ry="1.4" fill="#fff" opacity=".4"/>`;
  }
  const pawnG = (st, seat, uid) => `<ellipse class="gz-shd" cy="3.4" rx="4.6" ry="1.6"/><g class="gz-pb">${pawnInner(st, PAL.classic[seat], 'url(#' + uid + 'p' + seat + ')')}</g>`;
  function pawnSvg(st, seat, pal) { const u = 'pv' + (++uidN) + '_', g = (PAL[pal] || PAL.classic)[seat]; return `<svg viewBox="-7 -9 14 16" width="40" height="46"><defs><radialGradient id="${u}p${seat}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="${g[2]}"/><stop offset=".45" stop-color="${g[0]}"/><stop offset="1" stop-color="${g[1]}"/></radialGradient></defs><ellipse cy="3.4" rx="4.6" ry="1.6" fill="#000" opacity=".35"/>${pawnInner(st, g, 'url(#' + u + 'p' + seat + ')')}</svg>`; }
  /* ===== لوحة ===== */
  function boardSvg(ti, rot, o) {
    o = o || {}; const T = TH[ti], C = PAL[T.k], u = 'bd' + (++uidN) + '_', c = 10; let s = `<svg viewBox="0 0 150 150" class="gz-lb${o.cls ? ' ' + o.cls : ''}" ${o.id ? 'id="' + o.id + '"' : ''}><defs>`;
    C.forEach((k, i) => s += `<linearGradient id="${u}g${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${k[0]}"/><stop offset="1" stop-color="${k[1]}"/></linearGradient><radialGradient id="${u}p${i}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="${k[2]}"/><stop offset=".45" stop-color="${k[0]}"/><stop offset="1" stop-color="${k[1]}"/></radialGradient>`);
    s += `<filter id="${u}gl"><feGaussianBlur stdDeviation="1.3"/></filter><filter id="${u}sh" x="-40%" y="-40%" width="180%" height="190%"><feDropShadow dx="0" dy="1" stdDeviation=".8" flood-opacity=".5"/></filter></defs>`;
    s += `<rect width="150" height="150" fill="${T.base}"/><g transform="rotate(${(rot || 0) * 90} 75 75)">`;
    if (T.k === 'marble') s += `<g stroke="#b9b2a3" stroke-opacity=".35" fill="none" stroke-width=".4"><path d="M0 40Q40 50 70 20T150 30"/><path d="M0 110Q50 90 90 120T150 100"/><path d="M30 0Q50 40 20 80"/></g>`;
    [[0, 0], [0, 9], [9, 9], [9, 0]].forEach((o2, i) => { const x = o2[1] * c, y = o2[0] * c; s += `<rect x="${x}" y="${y}" width="60" height="60" fill="url(#${u}g${i})"/>${T.glow ? `<rect x="${x + .6}" y="${y + .6}" width="58.8" height="58.8" fill="none" stroke="${C[i][0]}" stroke-width="1.2" filter="url(#${u}gl)"/>` : ''}<circle cx="${x + 30}" cy="${y + 30}" r="23" fill="${T.yard}" stroke="${C[i][1]}" stroke-width="1.4"/>`; [[-10, -10], [10, -10], [-10, 10], [10, 10]].forEach(d => s += `<circle cx="${x + 30 + d[0]}" cy="${y + 30 + d[1]}" r="6.6" fill="${C[i][1]}" opacity=".22"/><circle cx="${x + 30 + d[0]}" cy="${y + 30 + d[1]}" r="6.6" fill="none" stroke="${C[i][1]}" stroke-width=".8" opacity=".55"/>`); s += `<g class="gz-yg" data-s="${i}"><rect x="${x}" y="${y}" width="60" height="60" fill="none"/></g>`; });
    GM.ludo.PATH.forEach((p, i) => { const sd = i % 13 === 0 ? i / 13 : -1, sf = i % 13 === 8; s += `<rect x="${p[1] * c + .5}" y="${p[0] * c + .5}" width="9" height="9" rx="2" fill="${sd >= 0 ? 'url(#' + u + 'g' + sd + ')' : sf ? T.safe : T.cell}" stroke="${T.st}" stroke-width=".5"/>${sf ? `<text x="${p[1] * c + 5}" y="${p[0] * c + 7.6}" font-size="7" text-anchor="middle" fill="${T.st}">★</text>` : ''}${sd >= 0 ? `<text x="${p[1] * c + 5}" y="${p[0] * c + 7}" font-size="6" text-anchor="middle" fill="#fff">▶</text>` : ''}`; });
    GM.ludo.HOME.forEach((h, i) => h.forEach(p => s += `<rect x="${p[1] * c + .5}" y="${p[0] * c + .5}" width="9" height="9" rx="2" fill="url(#${u}g${i})"/><rect x="${p[1] * c + 1.8}" y="${p[0] * c + 1.3}" width="6.4" height="2.2" rx="1.1" fill="#fff" opacity=".28"/>`));
    s += `<polygon points="60,60 90,60 75,75" fill="url(#${u}g1)"/><polygon points="90,60 90,90 75,75" fill="url(#${u}g2)"/><polygon points="90,90 60,90 75,75" fill="url(#${u}g3)"/><polygon points="60,90 60,60 75,75" fill="url(#${u}g0)"/><circle cx="75" cy="75" r="3.4" fill="#fff" stroke="#d5a84a" stroke-width=".7"/>`;
    s += `<g id="${o.tk || 'gzTk'}"></g></g></svg>`; return { svg: s, uid: u };
  }
  /* ===== أصوات (مولَّدة بالكود — ليست تسجيلات) ===== */
  let AC = null, NB = null, on = true;
  const ac = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); if (!NB) { NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return AC; } catch (e) { return null; } };
  function nz(t, dur, type, f, q, g) { const a = ac(); if (!a) return; const s = a.createBufferSource(); s.buffer = NB; s.loop = true; const b = a.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const v = a.createGain(), t0 = a.currentTime + t; v.gain.setValueAtTime(0, t0); v.gain.linearRampToValueAtTime(g, t0 + .003); v.gain.exponentialRampToValueAtTime(.0001, t0 + dur); s.connect(b); b.connect(v); v.connect(a.destination); s.start(t0, Math.random()); s.stop(t0 + dur + .02); }
  function tn(t, dur, type, f, g, f2) { const a = ac(); if (!a) return; const o = a.createOscillator(), v = a.createGain(), t0 = a.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur); v.gain.setValueAtTime(0, t0); v.gain.linearRampToValueAtTime(g, t0 + .004); v.gain.exponentialRampToValueAtTime(.0001, t0 + dur); o.connect(v); v.connect(a.destination); o.start(t0); o.stop(t0 + dur + .02); }
  function hit(st, t, g) {
    if (st === 0) { nz(t, .05, 'bandpass', 1800 + Math.random() * 900, 2.2, g); tn(t, .05, 'sine', 320, g * .5, 180); }
    else if (st === 1) { nz(t, .04, 'highpass', 4200, .8, g * .8); [2400, 3600].forEach(f => tn(t, .16, 'sine', f * (1 + Math.random() * .04), g * .22)); }
    else if (st === 2) { [1180, 1770, 2650, 3320].forEach((f, i) => tn(t, .22 - i * .03, 'triangle', f, g * .2)); nz(t, .03, 'bandpass', 5000, 1.5, g * .5); }
    else if (st === 3) { tn(t, .07, 'sawtooth', 500 + Math.random() * 500, g * .3, 160); nz(t, .03, 'bandpass', 3000, 3, g * .4); }
    else { nz(t, .07, 'lowpass', 650 + Math.random() * 250, 1.4, g * 1.1); tn(t, .08, 'sine', 240, g * .6, 130); }
  }
  const snd = {
    set(v) { on = !!v; }, ok() { return on; },
    roll(st) { if (!on) return; let t = 0, gap = .045; for (let i = 0; i < 11; i++) { hit(st, t, .12 + Math.random() * .1); t += gap; gap *= 1.12 + Math.random() * .08; } hit(st, t + .02, .26); tn(t + .02, .22, 'sine', 140, .25, 55); },
    land() { }, step(st) { if (!on) return; if (st === 2) tn(0, .1, 'triangle', 1500, .06); else if (st === 1) tn(0, .06, 'sine', 2600, .05); else if (st === 4) { nz(0, .05, 'lowpass', 500, 1, .12); } else nz(0, .035, 'bandpass', 1500, 2, .1); tn(0, .05, 'sine', 220, .08, 120); },
    cap() { if (!on) return; nz(0, .35, 'bandpass', 900, .7, .22); tn(0, .35, 'sawtooth', 420, .1, 70); },
    six() { if (!on) return;[0, .08, .16].forEach((t, i) => tn(t, .2, 'triangle', 660 + i * 220, .1)); },
    fin() { if (!on) return;[0, .1, .2, .3].forEach((t, i) => tn(t, .3, 'triangle', 520 * Math.pow(1.26, i), .11)); },
    win() { if (!on) return;[0, .12, .24, .36, .5].forEach((t, i) => tn(t, .45, 'triangle', 440 * Math.pow(1.19, i * 1.6), .12)); nz(.5, .8, 'highpass', 6000, .5, .05); },
    msg() { if (!on) return; tn(0, .09, 'sine', 880, .07); tn(.09, .1, 'sine', 1180, .06); },
    turn() { if (!on) return; tn(0, .12, 'sine', 700, .06); tn(.1, .14, 'sine', 940, .06); },
    tick() { if (!on) return; tn(0, .07, 'square', 900, .04); },
    go() { if (!on) return; tn(0, .35, 'triangle', 880, .1); tn(.02, .35, 'triangle', 1320, .06); }
  };
  return { PAL, TH, PN, DN, cos, setCos, pawnG, pawnSvg, boardSvg, snd };
})();
