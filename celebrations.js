/* ===================== كونفتي وبالونات ===================== */
const confetti = (() => {
  const c = $('cf'), x = c.getContext('2d'); let P = [], raf = 0, W = 0, H = 0;
  const cols = ['#f6d68b', '#ff91b8', '#9ad7ff', '#c9a7ff', '#ffffff', '#ff7fae'];
  function size() { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); }
  function loop() {
    x.clearRect(0, 0, W, H);
    P = P.filter(p => p.l > 0 && p.y < H + 30);
    for (const p of P) {
      p.x += p.vx; p.y += p.vy; p.vy += .26; p.vx *= .985; p.r += p.vr; p.l -= .006;
      x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.globalAlpha = Math.max(p.l, 0); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore();
    }
    if (P.length) raf = requestAnimationFrame(loop); else { raf = 0; x.clearRect(0, 0, W, H); }
  }
  function burst(px, py, n = 90) {
    if (reduced.matches) return;
    size();
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - .5) * 2.6, s = 5 + Math.random() * 9;
      P.push({ x: px, y: py, vx: Math.cos(a) * s, vy: Math.sin(a) * s, w: 5 + Math.random() * 6, h: 3 + Math.random() * 5, r: Math.random() * 6.28, vr: (Math.random() - .5) * .4, c: cols[i % cols.length], l: 1 });
    }
    if (!raf) raf = requestAnimationFrame(loop);
  }
  return { burst };
})();
function balloons(n) {
  const b = $('balloons'); if (!b || reduced.matches) return;
  const cols = ['#ff7fae', '#f6d68b', '#9ad7ff', '#c9a7ff', '#ff9e7a', '#7be3c0'];
  for (let i = 0; i < n; i++) {
    const e = document.createElement('i'); e.className = 'balloon';
    e.style.cssText = `left:${3 + Math.random() * 90}%;--w:${34 + Math.random() * 28 | 0}px;--c:${cols[i % cols.length]};--d:${9 + Math.random() * 7}s;animation-delay:${(Math.random() * 3).toFixed(2)}s,0s`;
    b.appendChild(e); setTimeout(() => e.remove(), 21000);
  }
}

/* ===================== عيد الميلاد ===================== */
const ZOD = [[1,20,'الدلو','♒'],[2,19,'الحوت','♓'],[3,21,'الحمل','♈'],[4,20,'الثور','♉'],[5,21,'الجوزاء','♊'],[6,21,'السرطان','♋'],
  [7,23,'الأسد','♌'],[8,23,'العذراء','♍'],[9,23,'الميزان','♎'],[10,23,'العقرب','♏'],[11,22,'القوس','♐'],[12,22,'الجدي','♑']];
function zodiac(m, d) { let z = ZOD[11]; for (const r of ZOD) if (m > r[0] || (m === r[0] && d >= r[1])) z = r; return z; }
const wishes = () => store.get('bdWish', {});
function trialsUsed(k) { return (store.get('bdTry', {}))[k] || 0; }
function nextBdDate(p) { const t = today0(); let nx = new Date(t.getFullYear(), p.m - 1, p.d); if (nx < t) nx = new Date(t.getFullYear() + 1, p.m - 1, p.d); return nx; }
function tickBd() {
  const now = new Date();
  peopleList().forEach(([k, p]) => {
    if (!$('bdD-' + k)) return;
    let ms = Math.max(0, nextBdDate(p) - now);
    $('bdD-' + k).textContent = Math.floor(ms / DAY);
    $('bdH-' + k).textContent = Math.floor(ms % DAY / 36e5);
    $('bdM-' + k).textContent = Math.floor(ms % 36e5 / 6e4);
    $('bdS-' + k).textContent = Math.floor(ms % 6e4 / 1e3);
  });
}
function renderBd() {
  const W = wishes(), n = nextOcc();
  const nextCard = `<div class="glass bd-next"><span class="ico">${ic('cal')}</span><div><b>${n.i.isDay ? 'اليوم عيد ميلاد ' + n.p.name + ' 🎉' : 'الأقرب: عيد ميلاد ' + n.p.name}</b><small>${nextBdDate(n.p).toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' })}${n.i.isDay ? '' : ' · بعد ' + n.i.left + ' يوم'}</small></div></div>`;
  $('bdCards').innerHTML = nextCard + peopleList().map(([k, p]) => {
    const i = bdInfo(p), left = 5 - trialsUsed(k), pct = i.isDay ? 1 : (365 - i.left) / 365;
    const z = zodiac(p.m, p.d), ageDays = Math.floor((today0() - new Date(p.y, p.m - 1, p.d)) / DAY);
    const wd = nextBdDate(p).toLocaleDateString(LOC, { weekday: 'long' }), mine = (W[k] || '');
    const cell = (id, label) => `<div><b id="${id}-${k}">0</b><small>${label}</small></div>`;
    return `<article class="glass bd-card live ${k === 'm' || (PEOPLE[k].gender === 'm') ? 'm' : ''} ${i.isDay ? 'today' : ''}">
      <i class="confetti-bg"></i>
      <div class="bd-top">
        <button type="button" class="bd-av" data-pop="1" aria-label="احتفال">${i.isDay ? '<span class="crown">👑</span>' : ''}${p.icon}</button>
        <h2 class="bd-name gold">عيد ميلاد ${p.name}</h2>
        <div class="bd-date">${p.d} ${MO[p.m - 1]} ${p.y}</div>
        <span class="age-badge">${i.isDay ? 'يتم اليوم' : 'يتم'} <b>${i.age}</b> سنة</span>
      </div>
      <div class="bd-main">
        ${i.isDay
          ? `<div class="bd-big-emoji">🎂</div><p class="bd-today-msg">اليوم عيده! كل عام وإنت بخير</p>`
          : `<div class="bd-ring"><i class="ticks"></i><svg viewBox="0 0 240 240" aria-hidden="true"><circle class="rtrack" cx="120" cy="120" r="104"/><circle class="rprog" id="bdRing-${k}" cx="120" cy="120" r="104"/></svg>
               <div class="rin"><b class="big gold tnum">${i.left}</b><span class="unit">يوم باقي</span></div></div>
             <div class="bd-clock">${cell('bdD', 'يوم')}${cell('bdH', 'ساعة')}${cell('bdM', 'دقيقة')}${cell('bdS', 'ثانية')}</div>
             <span class="lock-line">${ic('lock')}ينفتح يوم ${p.d} ${MO[p.m - 1]} فقط</span>`}
      </div>
      <div class="bd-facts"><span>${z[3]} <em>برج ${z[2]}</em></span><span>🗓 <em>${wd}</em></span><span>⏳ <em>${ageDays.toLocaleString(LOC)}</em> يوم من العمر</span></div>
      <div class="bd-act">
        ${i.isDay
          ? `<button type="button" class="btn gift-btn" data-open="${k}">${ic('spark')}افتح مفاجأة اليوم</button>`
          : `<button type="button" class="btn ${left ? '' : 'ghost'}" data-trial="${k}" ${left ? '' : 'disabled'}>${left ? `🎬 جرّب المفاجأة · باقي ${left} من 5` : 'انتهت التجارب'}</button>`}
      </div>
      <details class="bd-wish" ${mine ? 'open' : ''}><summary><span>✍️ كلمة من عندك تظهر بالمفاجأة</span>${ic('chevr')}</summary>
        <div class="wbody"><small>تنكتب بآخر المفاجأة تحت الرسالة الجاهزة، وتنحفظ على جهازك.</small>
        <textarea data-wish="${k}" maxlength="240" rows="3" placeholder="اكتب شي من گلبك…" aria-label="كلمة شخصية">${esc(mine)}</textarea></div></details>
    </article>`;
  }).join('');
  peopleList().forEach(([k]) => {
    const i = bdInfo(PEOPLE[k]); if (!i.isDay) setRing('bdRing-' + k, (365 - i.left) / 365);
  });
  tickBd();
  if (n.i.isDay) setTimeout(() => confetti.burst(innerWidth / 2, innerHeight * .7, 110), 500);
}
$('bdCards').addEventListener('click', e => {
  const pop = e.target.closest('[data-pop]');
  if (pop) { const r = pop.getBoundingClientRect(); tap(); return confetti.burst(r.left + r.width / 2, r.top + r.height / 2, 70); }
  const o = e.target.closest('[data-open]'); if (o) return openCelebration(o.dataset.open);
  const t = e.target.closest('[data-trial]'); if (!t) return;
  const k = t.dataset.trial, T = store.get('bdTry', {});
  if (trialsUsed(k) >= 5) return;
  T[k] = trialsUsed(k) + 1; store.set('bdTry', T);
  openCelebration(k);
  renderBd();
});
$('bdCards').addEventListener('input', e => {
  const t = e.target.closest('[data-wish]'); if (!t) return;
  const W = wishes(); W[t.dataset.wish] = t.value; store.set('bdWish', W);
});

/* ----- مسرح المفاجأة ----- */
const AU = {};
const au = k => AU[k] || (AU[k] = new Audio(SRC[k]));
const CIRC = 565.5;
let cel = { id: 0, timers: [] };
function celLater(f, ms) { const t = setTimeout(f, ms); cel.timers.push(t); return t; }
function stage(html) { $('stageBody').innerHTML = html; }
function stopCelebration() {
  const bl = $('balloons'); if (bl) bl.innerHTML = '';
  cel.id++; cel.timers.forEach(clearTimeout); cel.timers = [];
  Object.values(AU).forEach(a => { try { a.pause(); a.currentTime = 0; } catch (e) {} });
  fwStop();
  $('stage').classList.remove('on'); petals.sync();
}
$('stageClose').onclick = stopCelebration;
function openCelebration(k) {
  const my = cel.id;
  pausePlayer();
  $('stage').classList.add('on'); petals.sync();
  stage(`<div class="ring"><svg viewBox="0 0 200 200"><circle class="rb" cx="100" cy="100" r="90"/><circle id="cdArc" class="rf" cx="100" cy="100" r="90"/></svg><div class="cd-n" id="cdN">10</div></div>
         <p class="muted">مفاجأة ${esc(PEOPLE[k].name)} تبدأ بعد…</p>`);
  const a = au('cd'); a.currentTime = 0; a.play().catch(() => {});
  let n = 10;
  const tick = () => {
    if (my !== cel.id) return;
    $('cdN').textContent = n; $('cdArc').style.strokeDashoffset = CIRC * (1 - (10 - n) / 10);
    if (n <= 0) { a.pause(); return holdStep(k, my); }
    n--; celLater(tick, 1000);
  };
  tick();
}
function holdStep(k, my) {
  const a = au('bd');
  stage(`<div class="ring hold" id="hold"><svg viewBox="0 0 200 200"><circle class="rb" cx="100" cy="100" r="90"/><circle id="holdArc" class="rf" cx="100" cy="100" r="90"/></svg>
         <div class="ht">🎁<small>اضغط مطوّلاً 10 ثواني<br>حتى تنوّر الشمعة</small></div></div>`);
  const el = $('hold'); let t0 = 0, raf = 0, on = false;
  const frame = t => {
    if (my !== cel.id || !on) return;
    const pr = Math.min((t - t0) / 10000, 1);
    $('holdArc').style.strokeDashoffset = CIRC * (1 - pr);
    if (pr >= 1) { on = false; a.pause(); return cake(k, my); }
    raf = requestAnimationFrame(frame);
  };
  const release = () => {
    if (!on) return; on = false; cancelAnimationFrame(raf); a.pause(); a.currentTime = 0;
    $('holdArc').style.strokeDashoffset = CIRC;
  };
  el.addEventListener('pointerdown', e => {
    e.preventDefault(); if (on) return;
    on = true; t0 = performance.now(); a.currentTime = 0; a.play().catch(() => {});
    raf = requestAnimationFrame(frame);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => el.addEventListener(ev, release));
}
function cakeSvg(name, age) {
  const drips = (y, x0, w, clip, seed) => {
    const n = Math.floor(w / 16), h = w / n / 2; let d = `M${x0} ${y} `;
    for (let i = 0; i < n; i++) { const x = x0 + h * (2 * i + 1), len = 7 + ((i * 53 + seed) % 15); d += `Q${x - h * .9} ${y + len} ${x} ${y + len} Q${x + h * .9} ${y + len} ${x + h} ${y} `; }
    return `<g clip-path="url(#${clip})"><path d="${d}L${x0 + w} ${y - 16} L${x0} ${y - 16}Z" fill="#fff6ea"/></g>`;
  };
  const cap = (cy, rx, ry) => `<ellipse cx="140" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#cCap)"/><path d="M${140 - rx} ${cy} A${rx} ${ry} 0 0 0 ${140 + rx} ${cy}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.4"/>`;
  const pearls = Array.from({ length: 13 }, (_, i) => `<circle cx="${44 + i * 15.2}" cy="254" r="4.2" fill="#fff4e6" stroke="#e6cfb4" stroke-width=".8"/>`).join('');
  const sprinkles = Array.from({ length: 16 }, (_, i) => { const x = 46 + i * 12.6, y = 206 + ((i * 17) % 22); return `<rect x="${x}" y="${y}" width="7" height="3" rx="1.5" fill="${['#ffd166','#9ad7ff','#ff8fb8','#fff','#c9a7ff'][i % 5]}" transform="rotate(${(i * 47) % 90} ${x} ${y})"/>`; }).join('');
  const beads = Array.from({ length: 7 }, (_, i) => { const dx = (i - 3) * 15, y = 98 + 9 * Math.sqrt(1 - (dx / 56) ** 2); return `<circle cx="${140 + dx}" cy="${y}" r="4.3" fill="${i % 2 ? '#fff4e6' : '#ff5c8a'}" stroke="#fff" stroke-width=".9"/><circle cx="${138.8 + dx}" cy="${y - 1.3}" r="1.1" fill="#fff" opacity=".85"/>`; }).join('');
  const XS = [108, 124, 140, 156, 172], COL = ['#ffc2d9', '#bfe9ff', '#fff0b3', '#bfe9ff', '#ffc2d9'];
  const halos = XS.map(x => `<circle class="halo" cx="${x}" cy="52" r="17" fill="url(#cFlame)"/>`).join('');
  const candles = XS.map((x, i) => `<g class="candle"><rect x="${x - 3.5}" y="70" width="7" height="30" rx="3.5" fill="${COL[i]}"/><rect x="${x - 3.5}" y="70" width="7" height="30" rx="3.5" fill="url(#cStripe)" opacity=".55"/><rect x="${x - 1.8}" y="73" width="1.6" height="22" rx=".8" fill="#fff" opacity=".6"/><path d="M${x} 70 V65" stroke="#5a3a2a" stroke-width="1.3" stroke-linecap="round"/><g class="flame" style="animation-delay:${(i % 3) * .12}s"><path d="M${x} 40 C${x + 7} 50 ${x + 6} 60 ${x} 66 C${x - 6} 60 ${x - 7} 50 ${x} 40Z" fill="#ffb347"/><path d="M${x} 51 C${x + 3} 56 ${x + 2.6} 61 ${x} 64 C${x - 2.6} 61 ${x - 3} 56 ${x} 51Z" fill="#fff6c9"/></g></g>`).join('');
  const star = (x, y, s, d) => `<path class="twinkle" style="animation-delay:${d}s" d="M${x} ${y - s} L${x + s * .3} ${y - s * .3} L${x + s} ${y} L${x + s * .3} ${y + s * .3} L${x} ${y + s} L${x - s * .3} ${y + s * .3} L${x - s} ${y} L${x - s * .3} ${y - s * .3}Z" fill="#fff4c8"/>`;
  const band = (y, x0, w) => `<rect x="${x0}" y="${y}" width="${w}" height="7" fill="url(#cGold)"/><rect x="${x0}" y="${y + 7}" width="${w}" height="1.2" fill="#fff" opacity=".5"/>`;
  return `<svg viewBox="0 6 280 286" role="img" aria-label="كيكة ${esc(name)}">
    <defs>
      <linearGradient id="cBot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a5a42"/><stop offset="1" stop-color="#4f2518"/></linearGradient>
      <linearGradient id="cMid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff86ae"/><stop offset="1" stop-color="#c13a6a"/></linearGradient>
      <linearGradient id="cTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffeab8"/><stop offset="1" stop-color="#e8a84e"/></linearGradient>
      <linearGradient id="cGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#e9b84e"/><stop offset="1" stop-color="#b8862c"/></linearGradient>
      <linearGradient id="cCap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf1"/><stop offset="1" stop-color="#f4d9bd"/></linearGradient>
      <linearGradient id="cHl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <radialGradient id="cGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff9ec0" stop-opacity=".5"/><stop offset="1" stop-color="#ff9ec0" stop-opacity="0"/></radialGradient>
      <radialGradient id="cFlame" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd78a" stop-opacity=".8"/><stop offset="1" stop-color="#ffd78a" stop-opacity="0"/></radialGradient>
      <radialGradient id="cPlate" cx=".5" cy=".3" r=".6"><stop offset="0" stop-color="#fffaf1"/><stop offset="1" stop-color="#cdb694"/></radialGradient>
      <pattern id="cStripe" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="7" fill="#fff"/></pattern>
      <clipPath id="k1"><rect x="30" y="198" width="220" height="64" rx="16"/></clipPath>
      <clipPath id="k2"><rect x="58" y="142" width="164" height="60" rx="14"/></clipPath>
      <clipPath id="k3"><rect x="84" y="98" width="112" height="48" rx="12"/></clipPath>
    </defs>
    <circle cx="140" cy="170" r="150" fill="url(#cGlow)"/>
    ${halos}
    <ellipse cx="140" cy="278" rx="136" ry="12" fill="#000" opacity=".35"/>
    <ellipse cx="140" cy="268" rx="136" ry="15" fill="url(#cPlate)"/>
    <rect x="30" y="198" width="220" height="64" rx="16" fill="url(#cBot)"/>
    ${drips(206, 30, 220, 'k1', 7)}
    <g clip-path="url(#k1)">${band(226, 30, 220)}<rect x="40" y="238" width="200" height="5" rx="2.5" fill="url(#cHl)"/></g>
    ${cap(198, 110, 11)}${pearls}${sprinkles}
    <rect x="58" y="142" width="164" height="60" rx="14" fill="url(#cMid)"/>
    ${drips(149, 58, 164, 'k2', 3)}
    <g clip-path="url(#k2)"><rect x="66" y="188" width="148" height="4" rx="2" fill="url(#cHl)"/>${band(193, 58, 164)}</g>
    ${cap(142, 82, 10)}
    <text x="140" y="177" text-anchor="middle" font-family="Amiri,serif" font-size="${name.length > 7 ? 20 : 25}" font-weight="700" fill="#fff" stroke="#6b1a3c" stroke-width="2.4" style="paint-order:stroke">${esc(name)} · ${age}</text>
    <rect x="84" y="98" width="112" height="48" rx="12" fill="url(#cTop)"/>
    ${drips(105, 84, 112, 'k3', 11)}
    <g clip-path="url(#k3)">${band(128, 84, 112)}</g>
    ${cap(98, 56, 9)}${beads}
    ${candles}
    ${star(34, 76, 9, 0)}${star(246, 60, 7, .5)}${star(22, 156, 6, 1)}${star(258, 136, 9, .8)}${star(74, 24, 6, .3)}${star(208, 20, 8, 1.1)}
    <g class="smoke">${[0, 1, 2].map(i => `<circle cx="${128 + i * 12}" cy="${36 - i * 4}" r="${6 + i * 2}" fill="#e8e0e6"/>`).join('')}</g>
  </svg>`;
}

function cake(k, my) {
  const p = PEOPLE[k], age = bdInfo(p).age;
  stage(`<h2 class="gold stage-hi">كل عام وإنت بخير</h2>
    <div class="cake" id="cake">${cakeSvg(p.name, age)}</div>
    <p class="muted" id="cakeMsg">اضغط على الشموع وتمنّى أمنية 🌠</p>`);
  $('cake').onclick = () => blow(k, my);
}
function blow(k, my) {
  const c = $('cake'); if (c.dataset.done) return; c.dataset.done = 1;
  c.classList.add('out');
  $('cakeMsg').textContent = 'نفخة وحدة وتنطفي الشموع… 💨';
  let s = 5;
  const cd = () => {
    if (my !== cel.id) return;
    $('cakeMsg').textContent = 'تمنّى أمنية… ' + s + ' 🤍';
    if (s-- <= 0) {
      c.classList.add('fade');
      fwStart(false); balloons(12); confetti.burst(innerWidth / 2, innerHeight * .55, 140);
      au('kz').currentTime = 0; au('kz').play().catch(() => {});
      celLater(() => finale(k, my), 24000);
      return;
    }
    celLater(cd, 1000);
  };
  cd();
}
function finale(k, my) {
  const w = (wishes()[k] || '').trim(), lines = ((!PEOPLE[k].uid && TXT[k]) || bdGen.txt(PEOPLE[k])).concat(w ? [w] : []);
  balloons(10); confetti.burst(innerWidth / 2, innerHeight * .6, 120);
  stage(`<div class="typed" id="typed"></div>
    <div class="end" id="endLine"></div>
    <button type="button" class="btn ghost" id="celDone" style="opacity:0;transition:opacity 1s">إغلاق</button>`);
  let i = 0;
  const next = () => {
    if (my !== cel.id) return;
    if (i >= lines.length) {
      $('endLine').textContent = (!PEOPLE[k].uid && END[k]) || bdGen.end(PEOPLE[k]); $('endLine').classList.add('show');
      $('celDone').style.opacity = 1; fwStart(true); confetti.burst(innerWidth * .25, innerHeight * .7, 80); confetti.burst(innerWidth * .75, innerHeight * .7, 80); return;
    }
    const p = document.createElement('p'); $('typed').appendChild(p);
    if (w && i === lines.length - 1) p.className = 'mine';
    const T = lines[i++]; let j = 0;
    const type = () => {
      if (my !== cel.id) return;
      p.textContent = T.slice(0, ++j);
      if (j < T.length) celLater(type, 45); else celLater(next, 700);
    };
    type();
  };
  celLater(next, 500);
  $('celDone').onclick = stopCelebration;
}

/* ----- الألعاب النارية ----- */
let fwRAF = 0, fwOn = false, fwP = [], fwGentle = false;
function fwStart(gentle) {
  fwGentle = !!gentle;
  if (fwOn) return;                       // لا تبدأ حلقة ثانية فوق الأولى
  const c = $('fw'), d = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
  c.width = W * d; c.height = H * d;
  const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0);
  const cols = ['#f6d68b', '#ff91b8', '#9ad7ff', '#c9a7ff', '#fff'];
  let last = 0; fwOn = true;
  const boom = (px, py) => {
    const col = cols[Math.random() * cols.length | 0];
    for (let i = 0; i < 60; i++) { const t = i / 60 * 6.283, s = 1 + Math.random() * 3.8; fwP.push({ x: px, y: py, vx: Math.cos(t) * s, vy: Math.sin(t) * s, l: 1, c: col }); }
  };
  const loop = t => {
    if (!fwOn) return;
    x.clearRect(0, 0, W, H);
    if (t - last > (fwGentle ? 900 : 520)) { last = t; boom(W * (.15 + Math.random() * .7), H * (.12 + Math.random() * .4)); }
    fwP = fwP.filter(p => p.l > 0);
    for (const p of fwP) {
      p.x += p.vx; p.y += p.vy; p.vy += .045; p.vx *= .985; p.l -= .014;
      x.globalAlpha = Math.max(p.l, 0); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, 2.4, 0, 6.283); x.fill();
    }
    x.globalAlpha = 1;
    fwRAF = requestAnimationFrame(loop);
  };
  fwRAF = requestAnimationFrame(loop);
}
function fwStop() {
  fwOn = false; cancelAnimationFrame(fwRAF); fwP = [];
  const c = $('fw'); c.getContext('2d').clearRect(0, 0, c.width, c.height);
}

/* ===================== مسار الأيام ===================== */
function renderMiles() {
  const e = elapsed(), d = e.days, nm = nextMile(d), pm = prevMile(d);
  setRing('msRing', nm ? (d - pm) / (nm - pm) : 1);
  $('msNext').textContent = nm ?? '🏆';
  $('msUnit').textContent = nm ? 'يوم' : 'كملتوا كل الأهداف';
  $('msLeft').textContent = nm ? `باقي ${nm - d} يوم على هدفكم الجاي` : 'حبكم وصل لكل الأهداف 💗';
  $('msSplit').innerHTML = `<div><b>${Math.floor(e.months / 12)}</b><small>سنة</small></div><div><b>${e.months % 12}</b><small>شهر</small></div><div><b>${e.extra}</b><small>يوم</small></div>`;
  const done = MILES.filter(x => d >= x).length;
  $('msCount').textContent = `${done} من ${MILES.length}`;
  $('msList').innerHTML = MILES.map(x => {
    const ok = d >= x, nxt = x === nm, when = fmtDate(new Date(START.getFullYear(), START.getMonth(), START.getDate() + x));
    return `<div class="tl-i ${ok ? 'ok' : nxt ? 'next' : ''}"><span class="dot">${ok ? ic('check') : nxt ? '♡' : ''}</span>
      <div class="c"><b>${x} يوم</b><small>${ok ? '✓ ' + when : nxt ? `باقي ${x - d} يوم · ${when}` : when}</small></div></div>`;
  }).join('');
}
