/* قمران — q5: نسخ اسم المستخدم بلمسة + محرّك رسوم إضافات المؤسس (SVG/CSS حقيقي) + معاينات متحركة للمنتقي */
(function () {
  'use strict';

  /* ================= 1) نسخ اسم المستخدم + إشعار «تم النسخ» ================= */
  async function copyText(t) {
    try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(t); return true; } } catch (e) { }
    try {
      const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:-1000px;left:0;opacity:0;font-size:16px';
      document.body.appendChild(a); a.focus({ preventScroll: true }); a.select(); try { a.setSelectionRange(0, t.length); } catch (e) { }
      const ok = document.execCommand('copy'); a.remove(); return !!ok;
    } catch (e) { return false; }
  }
  let tT = 0;
  function pill(msg) {
    let el = document.getElementById('q5Toast');
    if (!el) { el = document.createElement('div'); el.id = 'q5Toast'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); }
    el.innerHTML = '<i>✓</i><span></span>'; el.lastChild.textContent = msg;
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    clearTimeout(tT); tT = setTimeout(() => el.classList.remove('on'), 1700);
  }
  const HANDLE = /^@[A-Za-z0-9._]{2,30}$/;
  document.addEventListener('click', async e => {
    try {
      let el = e.target; if (!el || !el.closest) return;
      if (el.closest('input,textarea,select,[contenteditable]')) return;
      let txt = '';
      const nm = el.closest('.fp-body h2 .q4-nt');
      if (nm) txt = (nm.dataset.t || nm.textContent || '').trim();
      else {
        for (let i = 0; i < 3 && el && el !== document.body; i++, el = el.parentElement) {
          const t = (el.textContent || '').trim();
          if (el.children.length <= 1 && HANDLE.test(t) && !el.closest('a[href]')) { txt = t; break; }
        }
      }
      if (!txt) return;
      const ok = await copyText(txt);
      pill(ok ? 'تم النسخ' : 'تعذّر النسخ');
    } catch (err) { }
  }, false);

  /* ================= 2) محرّك الرسوم ================= */
  let UID = 0;
  const R = (i, s) => { const x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 1.3) * 43758.5453; return x - Math.floor(x); };
  const S4 = '<svg viewBox="0 0 10 10"><path d="M5 0 6.1 3.9 10 5 6.1 6.1 5 10 3.9 6.1 0 5 3.9 3.9z" fill="currentColor"/></svg>';
  const HEART = '<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.8-8 11-8 11z" fill="currentColor"/><path d="M7.5 9.2a2.4 2.4 0 0 1 2-1.6" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.4" stroke-linecap="round"/></svg>';
  const PETAL = '<svg viewBox="0 0 20 20"><path d="M10 1C15.5 4 18 9.5 10 19 2 9.5 4.5 4 10 1z" fill="currentColor"/><path d="M10 3.5v12" stroke="#fff" stroke-opacity=".45" fill="none" stroke-width=".9"/></svg>';
  const FLAKE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 2 3-2M9 20l3-2 3 2"/></svg>';
  const DOT = '<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="5" fill="currentColor"/></svg>';
  const BUB = '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="rgba(160,220,255,.12)" stroke="currentColor" stroke-opacity=".7" stroke-width="1"/><path d="M5.5 8a5 5 0 0 1 4-3.5" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="1.4" stroke-linecap="round"/></svg>';
  const EMBER = '<svg viewBox="0 0 10 10"><defs><radialGradient id="q5eg"><stop offset="0" stop-color="#fff6c0"/><stop offset=".45" stop-color="#ff9a2a"/><stop offset="1" stop-color="#ff4a00" stop-opacity="0"/></radialGradient></defs><circle cx="5" cy="5" r="5" fill="url(#q5eg)"/></svg>';
  const SPARK = '<svg viewBox="0 0 10 24"><path d="M5 0c1 7 3 12 0 24C2 12 4 7 5 0z" fill="currentColor"/></svg>';
  const CONF = '<svg viewBox="0 0 10 16"><rect width="10" height="16" rx="2" fill="currentColor"/></svg>';
  const FF = '<svg viewBox="0 0 10 10"><defs><radialGradient id="q5fg"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#e9ff7a"/><stop offset="1" stop-color="#b6ff3a" stop-opacity="0"/></radialGradient></defs><circle cx="5" cy="5" r="5" fill="url(#q5fg)"/></svg>';
  const KINDS = {
    petals: { svg: PETAL, cols: ['#ffb3d1', '#ff8fb8', '#ffd6e6', '#ffc2da'], anim: 'fall', s: [10, 20], t: [6, 10], sway: 1 },
    sakura: { svg: PETAL, cols: ['#ffb3d1', '#ff8fb8', '#ffd6e6'], anim: 'fall', s: [10, 18], t: [7, 11], sway: 1 },
    hearts: { svg: HEART, cols: ['#ff5c8a', '#ff8fb0', '#ff3d6e', '#ffb3c7'], anim: 'rise', s: [10, 24], t: [6, 11], sway: 1 },
    stars: { svg: S4, cols: ['#fff', '#ffe9a8', '#bfe3ff'], anim: 'rise', s: [6, 14], t: [5, 9], sway: 0 },
    snow: { svg: FLAKE, cols: ['#ffffff', '#dff3ff', '#c7e8ff'], anim: 'fall', s: [8, 18], t: [6, 12], sway: 1, mix: DOT },
    bubbles: { svg: BUB, cols: ['#bfe9ff', '#d9f2ff', '#a8dcff'], anim: 'rise', s: [10, 26], t: [6, 11], sway: 1 },
    embers: { svg: EMBER, cols: ['#ff8a2a'], anim: 'rise', s: [6, 16], t: [3.5, 7], sway: 1 },
    sparks: { svg: SPARK, cols: ['#ffd36a', '#fff1a8', '#ffb347'], anim: 'rise', s: [4, 8], t: [1.6, 3.2], sway: 0, tall: 1 },
    confetti: { svg: CONF, cols: ['hsl(340 90% 65%)', 'hsl(48 95% 60%)', 'hsl(160 80% 55%)', 'hsl(200 90% 62%)', 'hsl(275 85% 70%)'], anim: 'fall', s: [6, 11], t: [4, 8], sway: 1, spin: 1 },
    fireflies: { svg: FF, cols: ['#e9ff7a'], anim: 'fly', s: [10, 20], t: [5, 9] },
    sprinkles: { svg: CONF, cols: ['#ff6fae', '#ffd23f', '#5fd0ff', '#7be08f', '#b48cff'], anim: 'fall', s: [4, 7], t: [7, 12], sway: 1, spin: 1 },
    dust: { svg: DOT, cols: ['#ffe6a8', '#fff2c8'], anim: 'rise', s: [2, 5], t: [8, 14], sway: 1 },
    gold: { svg: S4, cols: ['#ffd36a', '#fff1b8', '#ffc24a'], anim: 'tw', s: [6, 13], t: [2, 4.5] },
    twinkle: { svg: S4, cols: ['#fff', '#ffe9a8', '#cfe6ff', '#ffd6f2'], anim: 'tw', s: [5, 12], t: [2, 5] }
  };
  function parts(kind, n, seed) {
    const k = KINDS[kind]; if (!k) return '';
    let h = '';
    for (let i = 0; i < n; i++) {
      const r = j => R(i + (seed || 0) * 17, j), c = k.cols[Math.floor(r(1) * k.cols.length)];
      const sz = k.s[0] + r(2) * (k.s[1] - k.s[0]), t = k.t[0] + r(3) * (k.t[1] - k.t[0]), d = -(r(4) * t).toFixed(2);
      const dx = k.sway ? Math.round((r(5) - .5) * 90) : Math.round((r(5) - .5) * 24);
      const inner = k.mix && r(6) > .6 ? k.mix : k.svg;
      h += `<i class="q5p q5a-${k.anim}" style="--x:${(r(7) * 98).toFixed(1)}%;--y:${(6 + r(8) * 86).toFixed(1)}%;--s:${sz.toFixed(1)}px;--t:${t.toFixed(2)}s;--d:${d}s;--dx:${dx}px;--r:${k.spin ? 540 : Math.round(r(9) * 360 - 120)}deg;--c:${c};${k.tall ? 'height:calc(var(--s)*2.4);' : ''}">${inner}</i>`;
    }
    return h;
  }

  /* ---------- خلفيات الملف ---------- */
  function bgArt(v) {
    switch (v) {
      case 'stars':
        return '<div class="q5-neb"></div>' + parts('twinkle', 30, 1) + '<b class="q5-shoot" style="--t:7s;--d:-1s;--y:8%"></b><b class="q5-shoot" style="--t:11s;--d:-6s;--y:30%"></b><b class="q5-shoot" style="--t:9s;--d:-3.5s;--y:52%"></b>';
      case 'aurora':
        return '<u class="q5-rb" style="--c1:#3cffb4;--c2:#5a8bff;--t:13s;--d:0s;top:8%"></u><u class="q5-rb" style="--c1:#8a5cff;--c2:#ff5fd0;--t:17s;--d:-5s;top:24%"></u><u class="q5-rb" style="--c1:#3cffe0;--c2:#9dff6a;--t:21s;--d:-9s;top:40%"></u>' + parts('twinkle', 14, 2);
      case 'hearts': return parts('hearts', 16, 3);
      case 'snow': return parts('snow', 34, 4);
      case 'rain': return Array.from({ length: 30 }, (_, i) => `<i class="q5-rd" style="--x:${(R(i, 1) * 104 - 2).toFixed(1)}%;--t:${(0.65 + R(i, 2) * .7).toFixed(2)}s;--d:${(-R(i, 3) * 2).toFixed(2)}s;--l:${Math.round(26 + R(i, 4) * 34)}px;opacity:${(0.35 + R(i, 5) * .5).toFixed(2)}"></i>`).join('') + '<b class="q5-fl"></b>';
      case 'matrix': {
        const G = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄ0123456789ﾅﾆﾇﾈﾉ';
        return Array.from({ length: 16 }, (_, i) => { let s = ''; const n = 12 + Math.floor(R(i, 1) * 10); for (let j = 0; j < n; j++) s += G[Math.floor(R(i * 31 + j, 2) * G.length)] + '\n'; return `<b class="q5-mx" style="--x:${(i * 6.3 + R(i, 3) * 3).toFixed(1)}%;--t:${(5 + R(i, 4) * 6).toFixed(1)}s;--d:${(-R(i, 5) * 8).toFixed(1)}s">${s}</b>`; }).join('');
      }
      case 'bokeh':
        return Array.from({ length: 12 }, (_, i) => `<i class="q5-bk" style="--x:${(R(i, 1) * 92).toFixed(1)}%;--y:${(R(i, 2) * 92).toFixed(1)}%;--s:${Math.round(40 + R(i, 3) * 100)}px;--t:${(9 + R(i, 4) * 10).toFixed(1)}s;--d:${(-R(i, 5) * 10).toFixed(1)}s;--h:${Math.round(R(i, 6) * 360)}"></i>`).join('');
    }
    return '';
  }

  /* ---------- ثيمات الملف: مشاهد مرسومة ---------- */
  const SC = (p, vb) => `<svg class="q5-sc" viewBox="${vb || '0 0 400 200'}" preserveAspectRatio="none" aria-hidden="true">${p}</svg>`;
  function themeArt(v) {
    const id = 'q5t' + (++UID);
    switch (v) {
      case 'galaxy':
        return '<div class="q5-neb g"></div>' + parts('twinkle', 26, 5) + `<svg class="q5-planet" viewBox="0 0 120 120"><defs><radialGradient id="${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffd9a8"/><stop offset=".55" stop-color="#b86bff"/><stop offset="1" stop-color="#2a1160"/></radialGradient></defs><ellipse cx="60" cy="60" rx="56" ry="14" transform="rotate(-22 60 60)" fill="none" stroke="#ffd9a8" stroke-opacity=".55" stroke-width="3"/><circle cx="60" cy="60" r="28" fill="url(#${id})"/><path d="M12 77A56 14 -22 0 0 108 43" fill="none" stroke="#ffd9a8" stroke-opacity=".9" stroke-width="3" transform="rotate(0)"/></svg>`;
      case 'sakura':
        return parts('sakura', 14, 6) + `<svg class="q5-branch" viewBox="0 0 220 150"><path d="M222 6C170 20 130 38 96 70S40 120 4 140" fill="none" stroke="#5b3a2e" stroke-width="5" stroke-linecap="round"/><path d="M150 30C140 50 128 60 112 66M96 70C90 92 72 102 54 108" fill="none" stroke="#5b3a2e" stroke-width="3" stroke-linecap="round"/>${[[190, 14], [160, 28], [132, 46], [112, 64], [84, 84], [62, 106], [34, 124], [150, 48], [96, 100]].map(([x, y], i) => `<g class="q5-bl" style="--d:${-i * .7}s" transform="translate(${x} ${y})"><circle r="9" fill="#ffb3d1"/><circle cx="-5" cy="-4" r="6" fill="#ff8fb8"/><circle cx="5" cy="-3" r="6" fill="#ffc9df"/><circle cx="0" cy="5" r="6" fill="#ffd6e6"/><circle r="2.4" fill="#ffe27a"/></g>`).join('')}</svg>`;
      case 'ocean':
        return parts('bubbles', 9, 7) + SC(`<path class="q5-wv a" d="M0 120Q50 90 100 120T200 120T300 120T400 120T500 120T600 120V200H0z" fill="rgba(70,170,255,.38)"/><path class="q5-wv b" d="M0 140Q50 112 100 140T200 140T300 140T400 140T500 140T600 140V200H0z" fill="rgba(40,120,230,.5)"/><path class="q5-wv c" d="M0 164Q50 140 100 164T200 164T300 164T400 164T500 164T600 164V200H0z" fill="rgba(20,70,190,.65)"/>`, '0 0 400 200');
      case 'midnight':
        return parts('twinkle', 22, 8) + `<svg class="q5-moon" viewBox="0 0 100 100"><defs><radialGradient id="${id}"><stop offset="0" stop-color="#fffbe0" stop-opacity=".55"/><stop offset="1" stop-color="#fffbe0" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="48" fill="url(#${id})"/><path d="M62 20a32 32 0 1 0 18 56A27 27 0 0 1 62 20z" fill="#fff6c8"/><circle cx="46" cy="46" r="3.2" fill="#e6d79a" opacity=".5"/><circle cx="54" cy="62" r="2.2" fill="#e6d79a" opacity=".5"/></svg>`;
      case 'lava':
        return '<div class="q5-glow" style="--c:#ff4a00"></div>' + parts('embers', 18, 9) + SC('<path class="q5-wv a" d="M0 170Q40 150 80 172T160 170T240 172T320 170T400 172T480 170T560 172V200H0z" fill="#ff3d00" opacity=".85"/><path class="q5-wv b" d="M0 184Q40 168 80 186T160 184T240 186T320 184T400 186T480 184V200H0z" fill="#ffae00" opacity=".9"/>');
      case 'ice':
        return parts('snow', 16, 10) + SC('<polygon class="q5-cr" points="20,200 44,120 66,200" fill="rgba(170,225,255,.35)" stroke="rgba(255,255,255,.6)" stroke-width="1.2"/><polygon class="q5-cr" style="--d:-1.2s" points="58,200 90,96 118,200" fill="rgba(140,205,255,.32)" stroke="rgba(255,255,255,.55)" stroke-width="1.2"/><polygon class="q5-cr" style="--d:-2.4s" points="300,200 330,110 356,200" fill="rgba(160,215,255,.32)" stroke="rgba(255,255,255,.55)" stroke-width="1.2"/><polygon class="q5-cr" style="--d:-.6s" points="340,200 366,140 392,200" fill="rgba(190,235,255,.35)" stroke="rgba(255,255,255,.6)" stroke-width="1.2"/>');
      case 'cyber': case 'vapor': {
        const vap = v === 'vapor';
        return `<div class="q5-grid ${vap ? 'v' : ''}"></div>` + (vap ? `<svg class="q5-sun" viewBox="0 0 100 100"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe066"/><stop offset="1" stop-color="#ff4fa8"/></linearGradient><mask id="${id}m"><rect width="100" height="100" fill="#fff"/><rect y="58" width="100" height="3" fill="#000"/><rect y="68" width="100" height="4" fill="#000"/><rect y="79" width="100" height="5" fill="#000"/><rect y="90" width="100" height="6" fill="#000"/></mask></defs><circle cx="50" cy="50" r="46" fill="url(#${id})" mask="url(#${id}m)"/></svg>` : '<b class="q5-scan"></b>') + parts('twinkle', 8, 11);
      }
      case 'desert':
        return '<div class="q5-glow" style="--c:#ffb347;top:auto;bottom:-30%"></div>' + parts('dust', 14, 12) + SC('<path class="q5-dn a" d="M0 150Q80 110 160 140T320 130T480 140T640 130V200H0z" fill="rgba(214,150,70,.55)"/><path class="q5-dn b" d="M0 172Q100 140 200 168T400 160T600 168V200H0z" fill="rgba(170,100,40,.7)"/>');
      case 'forest':
        return parts('fireflies', 12, 13) + SC(Array.from({ length: 11 }, (_, i) => { const x = i * 40 + R(i, 1) * 16, h = 60 + R(i, 2) * 70; return `<path class="q5-tr" style="--d:${-i * .6}s" d="M${x} 200 L${x + 16} ${200 - h} L${x + 32} 200z M${x + 4} ${200 - h * .45} L${x + 16} ${200 - h * 1.1} L${x + 28} ${200 - h * .45}z" fill="rgba(10,60,30,.78)"/>`; }).join(''));
      case 'candy': return parts('sprinkles', 22, 14);
      case 'aurora': return bgArt('aurora');
      case 'royal': return '<div class="q5-rays"></div>' + parts('gold', 20, 15);
      case 'emerald': return parts('gold', 14, 16).replace(/#ffd36a|#fff1b8|#ffc24a/g, '#7dffc0') + SC('<polygon class="q5-cr" points="150,200 200,90 250,200" fill="rgba(60,230,160,.2)" stroke="rgba(160,255,215,.6)" stroke-width="1.2"/><polygon class="q5-cr" style="--d:-1.5s" points="210,200 262,120 316,200" fill="rgba(40,200,140,.2)" stroke="rgba(160,255,215,.5)" stroke-width="1.2"/>');
      case 'sunset':
        return `<svg class="q5-sun low" viewBox="0 0 100 100"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe29a"/><stop offset="1" stop-color="#ff5f7a"/></linearGradient></defs><circle cx="50" cy="50" r="46" fill="url(#${id})"/></svg>` + SC('<rect class="q5-cl" x="20" y="60" width="150" height="8" rx="4" fill="rgba(255,190,200,.45)"/><rect class="q5-cl" style="--d:-4s" x="220" y="90" width="170" height="9" rx="4" fill="rgba(255,150,170,.4)"/><rect class="q5-cl" style="--d:-9s" x="80" y="120" width="120" height="7" rx="3.5" fill="rgba(255,210,170,.4)"/>');
      case 'mono': return '<b class="q5-beam" style="--d:0s"></b><b class="q5-beam" style="--d:-5s;left:55%"></b>' + parts('dust', 12, 17).replace(/#ffe6a8|#fff2c8/g, '#e8e8f2');
      case 'rosegold': return parts('petals', 10, 18).replace(/#ffb3d1|#ff8fb8|#ffd6e6|#ffc2da/g, '#f0b9a8') + parts('gold', 12, 19).replace(/#ffd36a|#fff1b8|#ffc24a/g, '#ffd9c8');
      case 'crimson': return '<div class="q5-glow" style="--c:#b0102a"></div>' + Array.from({ length: 6 }, (_, i) => `<i class="q5-smoke" style="--x:${i * 17}%;--t:${12 + i * 2}s;--d:${-i * 3}s"></i>`).join('') + parts('embers', 8, 20);
      case 'royal2': return '';
    }
    return '';
  }

  /* ---------- إطارات الصورة ---------- */
  const star = (x, y, sz, d, c) => `<g transform="translate(${x} ${y})"><g class="q5-st" style="--d:${d}s;color:${c || '#fff'}"><svg x="${-sz / 2}" y="${-sz / 2}" width="${sz}" height="${sz}" viewBox="0 0 10 10"><path d="M5 0 6.1 3.9 10 5 6.1 6.1 5 10 3.9 6.1 0 5 3.9 3.9z" fill="currentColor"/></svg></g></g>`;
  const onC = (r, a) => [50 + r * Math.sin(a * Math.PI / 180), 50 - r * Math.cos(a * Math.PI / 180)];
  function frameArt(v) {
    const u = 'q5f' + (++UID); let b = '';
    switch (v) {
      case 'gold':
        b = `<defs><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset=".5" stop-color="#ffc857"/><stop offset="1" stop-color="#b8801a"/></linearGradient></defs><circle cx="50" cy="50" r="52.5" fill="none" stroke="url(#${u}a)" stroke-width="3.4"/><circle cx="50" cy="50" r="49" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".8"/><g class="q5-rot" style="--t:5s"><circle cx="50" cy="50" r="52.5" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="26 304"/></g>` + [20, 80, 140, 200, 260, 320].map((a, i) => { const [x, y] = onC(58, a); return star(x, y, 6 + (i % 3) * 2.4, -i * .55, '#ffe9a8'); }).join('');
        break;
      case 'neon':
        b = `<circle cx="50" cy="50" r="52" fill="none" stroke="#00f0ff" stroke-width="2.6"/><g class="q5-rot rev" style="--t:7s"><circle cx="50" cy="50" r="57.5" fill="none" stroke="#ff2bd6" stroke-width="1.4" stroke-dasharray="7 9" stroke-linecap="round"/></g><g class="q5-rot" style="--t:3.4s"><circle cx="50" cy="-2" r="3" fill="#fff"/><circle cx="50" cy="-2" r="6" fill="#00f0ff" opacity=".35"/></g><circle cx="50" cy="50" r="48.4" fill="none" stroke="#00f0ff" stroke-opacity=".5" stroke-width=".8"/>`;
        break;
      case 'rainbow': {
        const C = ['#ff4d4d', '#ffb02e', '#ffe14d', '#4ddc7a', '#3cb8ff', '#a66bff'], L = 2 * Math.PI * 53, seg = L / 6;
        b = `<g class="q5-rot" style="--t:5s">${C.map((c, i) => `<circle cx="50" cy="50" r="53" fill="none" stroke="${c}" stroke-width="4.2" stroke-dasharray="${(seg - 3).toFixed(1)} ${(L - seg + 3).toFixed(1)}" stroke-dashoffset="${(-i * seg).toFixed(1)}" stroke-linecap="round"/>`).join('')}</g><g class="q5-rot rev" style="--t:2.8s"><circle cx="50" cy="-3.5" r="2.6" fill="#fff"/></g>`;
        break;
      }
      case 'crown':
        b = `<defs><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset=".55" stop-color="#ffc857"/><stop offset="1" stop-color="#b8801a"/></linearGradient></defs><circle cx="50" cy="50" r="52.5" fill="none" stroke="url(#${u}a)" stroke-width="3.4"/><g class="q5-bob"><path d="M31 3 33.5-17 42-6 50-22 58-6 66.5-17 69 3z" fill="url(#${u}a)" stroke="#8a5a0a" stroke-width=".8" stroke-linejoin="round"/><rect x="31" y="3" width="38" height="4.2" rx="2" fill="url(#${u}a)" stroke="#8a5a0a" stroke-width=".6"/><circle cx="50" cy="-1" r="2.2" fill="#ff3d6e"/><circle cx="39" cy="0" r="1.5" fill="#3cb8ff"/><circle cx="61" cy="0" r="1.5" fill="#3cb8ff"/><circle cx="33.5" cy="-17" r="1.8" fill="#fff"/><circle cx="50" cy="-22" r="1.8" fill="#fff"/><circle cx="66.5" cy="-17" r="1.8" fill="#fff"/></g>` + star(30, -14, 6, 0, '#fff') + star(70, -14, 6, -.9, '#fff') + star(50, -28, 7, -.4, '#ffe9a8');
        break;
      case 'double':
        b = `<g class="q5-rot" style="--t:9s"><circle cx="50" cy="50" r="52" fill="none" stroke="#ff5fa8" stroke-width="3" stroke-dasharray="30 12" stroke-linecap="round"/></g><g class="q5-rot rev" style="--t:6s"><circle cx="50" cy="50" r="58" fill="none" stroke="#5fd0ff" stroke-width="2.2" stroke-dasharray="8 8" stroke-linecap="round"/></g><g class="q5-rot" style="--t:4s"><circle cx="50" cy="-8" r="2.4" fill="#fff"/></g><g class="q5-rot rev" style="--t:4s"><circle cx="50" cy="-2" r="2" fill="#ffe9a8"/></g>`;
        break;
      case 'flame':
        b = `<defs><linearGradient id="${u}a" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff2d00"/><stop offset=".55" stop-color="#ff8a00"/><stop offset="1" stop-color="#ffd54a"/></linearGradient><linearGradient id="${u}b" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffb300"/><stop offset="1" stop-color="#fff6c0"/></linearGradient></defs><circle cx="50" cy="50" r="51.5" fill="none" stroke="#ff6a00" stroke-opacity=".55" stroke-width="2.4"/>` +
          Array.from({ length: 20 }, (_, i) => { const a = i * 18, h = 16 + (i % 3) * 5; return `<g transform="rotate(${a} 50 50)"><path class="q5-fm" style="--d:${(-i * .13).toFixed(2)}s;--t:${(.7 + (i % 4) * .12).toFixed(2)}s" d="M43.5 2C42 -5 47 -6 46.5 -${h * .6} Q49 -${h * .9} 50 -${h} Q51 -${h * .9} 53.5 -${h * .6} C53 -5 58 -5 56.5 2Z" fill="url(#${u}a)"/><path class="q5-fm in" style="--d:${(-i * .17).toFixed(2)}s;--t:${(.55 + (i % 3) * .1).toFixed(2)}s" d="M46.5 2C46 -2 49 -3 49 -${h * .5} Q50 -${h * .62} 51 -${h * .5} C51 -3 54 -2 53.5 2Z" fill="url(#${u}b)"/></g>`; }).join('');
        break;
      default: return '';
    }
    return `<svg class="q5-fr q5f-${v}" viewBox="-16 -16 132 132" aria-hidden="true">${b}</svg>`;
  }

  /* ---------- فنّ الاسم ---------- */
  const FLAME = '<svg viewBox="0 0 12 18"><path d="M6 0C7 4 11 6 11 11a5 5 0 0 1-10 0c0-2 1-3 2-4 .2 1.5.8 2.2 1.6 2.4C4 6 5 3 6 0z" fill="#ff7a1a"/><path d="M6 18a3 3 0 0 1-3-3c0-1.6 1.3-2.4 2-3.6 1.4 1 4 2 4 3.8A3 3 0 0 1 6 18z" fill="#ffe27a"/></svg>';
  function nameArt(v) {
    const cols = { shine: '#ffe9a8', gold3d: '#fff1b8', neon: '#9ff', holo: '#fff', aurora: '#aaffee', flow: '#ffd6f2', wave: '#cfe6ff', glitch: '#7ff', ice: '#e6f7ff' }[v];
    if (v === 'fire') return '<span class="q5-nart" aria-hidden="true">' + [8, 30, 52, 74, 90].map((x, i) => `<i class="q5-nf" style="--x:${x}%;--d:${-i * .31}s;--t:${(.8 + i * .09).toFixed(2)}s">${FLAME}</i>`).join('') + '</span>';
    if (!cols) return '';
    const ic = v === 'ice' ? FLAKE : S4;
    return '<span class="q5-nart" aria-hidden="true">' + [12, 38, 64, 88].map((x, i) => `<i class="q5-ns" style="--x:${x}%;--y:${[18, 70, 24, 62][i]}%;--d:${-i * .7}s;color:${cols}">${ic}</i>`).join('') + '</span>';
  }

  /* ---------- التطبيق على ملف ---------- */
  function clear(d) { d.querySelectorAll(':scope > .q5-bgl, .q5-fr, .q5-nart, .q5-fly').forEach(n => n.remove()); }
  function paint(d, fx) {
    if (!d || !fx) return; clear(d);
    const mini = d.classList.contains('q5-root');
    let layers = '';
    if (fx.theme) layers += `<div class="q5-th q5t-${fx.theme}">${themeArt(fx.theme)}</div>`;
    if (fx.bg) layers += `<div class="q5-bg q5b-${fx.bg}">${bgArt(fx.bg)}</div>`;
    if (layers) d.insertAdjacentHTML('afterbegin', `<div class="q5-bgl${mini ? ' mini' : ''}" aria-hidden="true">${layers}</div>`);
    if (fx.frame) { const a = d.querySelector('.fp-av'); if (a) a.insertAdjacentHTML('beforeend', frameArt(fx.frame)); }
    if (fx.name) { const h = d.querySelector('.fp-body h2'); const nt = h && h.querySelector('.q4-nt'); if (nt) nt.insertAdjacentHTML('beforeend', nameArt(fx.name)); }
    if (fx.fly) {
      const c = d.querySelector('.fp-cover'); if (c) { const o = c.querySelector('.q4-fly'); if (o) o.remove(); const k = KINDS[fx.fly] ? fx.fly : null; if (k) c.insertAdjacentHTML('beforeend', `<span class="q5-fly q5y-${k}" aria-hidden="true">${parts(k, mini ? 8 : 18, 30)}</span>`); }
    }
  }

  /* ---------- معاينات متحركة صغيرة داخل المنتقي ---------- */
  function mkMini(k, v) {
    const root = document.createElement('div'); root.className = 'fp2 q5-root'; root.setAttribute('aria-hidden', 'true');
    root.innerHTML = '<div class="fp-cover" style="background:linear-gradient(135deg,#6a2c91,#c64d8a)"></div><div class="fp-body"><div class="fp-av"><span class="pav ini gf">ق</span></div><h2><span>قمران</span></h2></div>';
    const fx = {}; fx[k] = v;
    if (k === 'ts') { fx.title = 'لقب'; } else if (k === 'bs') { fx.badge = 'star'; } else if (k === 'font' || k === 'bio' || k === 'card' || k === 'stat' || k === 'btn' || k === 'entry') { /* يلزم عناصر */ }
    try { window.q2.decorate(root, { id: 'x', name: 'قمران', fx, founder: false }, true); } catch (e) { }
    const body = root.querySelector('.fp-body');
    if (['bio', 'card'].includes(k)) body.insertAdjacentHTML('beforeend', '<p class="fp-bio">نبذة قصيرة</p>');
    if (['stat', 'card'].includes(k)) body.insertAdjacentHTML('beforeend', '<div class="fp-stats"><div><b>12</b><small>منشور</small></div><div><b>8</b><small>صديق</small></div><div><b>40</b><small>يوم</small></div></div>');
    if (k === 'btn') body.insertAdjacentHTML('beforeend', '<div class="fp-acts"><button type="button" class="btn">مراسلة</button><button type="button" class="btn ghost">اتصال</button></div>');
    paint(root, fx);
    const w = document.createElement('span'); w.className = 'q5-mini'; const st = document.createElement('span'); st.className = 'q5-stage'; st.appendChild(root); w.appendChild(st);
    return w;
  }
  const THUMB_SKIP = { ac: 1, title: 1, badge: 1 };
  function fillRow(row) {
    if (!row || row.dataset.q5) return; row.dataset.q5 = '1';
    const box = row.querySelector('[data-fk]'); if (!box) return; const k = box.dataset.fk; if (THUMB_SKIP[k]) return;
    box.querySelectorAll('button[data-v]').forEach(b => {
      const v = b.dataset.v; if (!v || b.querySelector('.q5-mini')) return;
      try { b.insertBefore(mkMini(k, v), b.firstChild); b.classList.add('q5-hasth'); } catch (e) { }
    });
  }
  function picker(d) {
    if (!d) return;
    d.addEventListener('click', e => { const h = e.target.closest('.q4-ach'); if (h) setTimeout(() => { const r = h.parentElement; if (r.classList.contains('open')) fillRow(r); }, 30); });
  }

  window.q5fx = { paint, picker, mini: mkMini, copy: copyText, pill };
})();
