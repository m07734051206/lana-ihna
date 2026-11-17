/* ===================== سماؤنا 🌌 ===================== */
const sky = (() => {
  const cv = $('skyCv'), x = cv.getContext('2d'), card = $('skyCard'), info = $('skyInfo');
  let W = 0, H = 0, raf = 0, bgS = [], mem = [], line = [], moon = { x: 0, y: 0 }, shoot = null, nextShoot = 0;
  let tilt = { x: 0, y: 0, tx: 0, ty: 0 }, sel = null, selT = 0, built = 0, urls = [], todayId = null, per = 'night';
  const H32 = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967295; };
  const COL = { gold: '244,215,159', pink: '255,127,174', white: '255,248,251', lav: '201,160,255', blue: '143,166,255', mint: '140,230,205' };
  const PAL = {
    night: ['#0a0518', '#2b1052', '#5c1a49'], morning: ['#2a1650', '#8a3c7a', '#ffa3a8'],
    day: ['#1b2a6b', '#4a4aa0', '#b98ad0'], evening: ['#2a0f46', '#7a2a64', '#ff8a70']
  };
  const perOf = h => h < 5 ? 'night' : h < 12 ? 'morning' : h < 17 ? 'day' : h < 21 ? 'evening' : 'night';

  function size() {
    const d = Math.min(devicePixelRatio || 1, 2), r = card.getBoundingClientRect();
    W = Math.round(r.width); H = Math.round(r.height);
    if (!W || !H) return false;
    cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
    return true;
  }
  function mkBg() {
    bgS = Array.from({ length: Math.round(W * H / 2600) }, (_, i) => ({
      x: H32('bx' + i) * W, y: H32('by' + i) * H, r: .35 + H32('br' + i) * 1.05, z: .2 + H32('bz' + i) * .8,
      p: H32('bp' + i) * 6.28, s: .6 + H32('bs' + i) * 1.8, c: i % 7 === 0 ? COL.pink : i % 5 === 0 ? COL.gold : COL.white
    }));
    moon = { x: W * .16, y: H * .36 };
  }

  async function collect() {
    const now = new Date(), e = elapsed(), out = [];
    // مسار الشهور: نجمة البداية + نجمة لكل شهر
    for (let n = 1; n <= e.months; n++) {
      const dt = addMonths(START, n);
      out.push({ id: 'm' + n, t: 'mon', ico: '🌙', title: n % 12 === 0 ? `سنة كاملة وياج! (${n} شهر)` : `الشهر ${n} من حكايتنا`, sub: dt.toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' }), col: n % 12 === 0 ? COL.pink : COL.gold, r: n % 12 === 0 ? 7.5 : 4.4, tl: 1 });
    }
    // إنجازات الأيام
    MILES.filter(m => m <= e.days).forEach(m => out.push({ id: 'd' + m, t: 'mile', ico: '🏆', title: `${m} يوم وياج`, sub: new Date(START.getTime() + m * DAY).toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' }), col: COL.white, r: 4.8 }));
    // أعياد الميلاد
    peopleList().forEach(([k, p]) => out.push({ id: 'bd' + k, t: 'bd', ico: p.gender === 'f' || k === 'g' ? '🎂' : '🎁', title: 'عيد ميلاد ' + p.name, sub: `${p.d} ${MO[p.m - 1]}`, col: p.gender === 'f' || k === 'g' ? COL.pink : COL.blue, r: 5.6 }));
    // الأغاني المحفوظة
    sgSaved().slice(0, 14).forEach(s => out.push({ id: 's' + s.id, t: 'song', ico: '🎵', title: s.title || 'أغنية', sub: s.artist || 'من أغانينا', col: COL.blue, r: 3.6 }));
    // الرسائل المحفوظة
    favs().slice(0, 14).forEach((m, i) => out.push({ id: 'f' + i + H32(m).toString(36), t: 'msg', ico: '💌', title: 'رسالة حفظتوها', sub: m.length > 150 ? m.slice(0, 150) + '…' : m, col: COL.lav, r: 3.4 }));
    // صور الألبوم
    try {
      const ph = await dbAll(); ph.sort((a, b) => a.at - b.at);
      urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
      ph.slice(-40).forEach(it => { const u = URL.createObjectURL(it.blob); urls.push(u); out.push({ id: 'p' + it.id, t: 'photo', ico: '📸', title: 'ذكرى من الألبوم', sub: new Date(it.at).toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' }), img: u, col: COL.pink, r: 4.2 }); });
    } catch (e2) { }
    // المناسبة الجاية: نجمة خافتة بانتظارها
    try {
      const o = occList().find(z => !z.isDay) || occList()[0];
      if (o) out.push({ id: 'next', t: 'future', ico: o.icon, title: o.name, sub: o.isDay ? 'اليوم! 🎉' : `باقي ${o.left} يوم… نجمتها تنتظر`, col: o.rgb, r: 5.2, dim: 1 });
    } catch (e3) { }
    return out;
  }

  function place(list) {
    const tl = list.filter(s => s.tl), rest = list.filter(s => !s.tl), pts = [];
    const top = H * .25, bot = H * .70, n = tl.length;
    tl.forEach((s, i) => {
      const f = n > 1 ? i / (n - 1) : .5;
      s.x = W * (.92 - .82 * f) + (H32(s.id + 'x') - .5) * 14;
      s.y = H * .5 + Math.sin(f * 7.2 + .6) * H * .13 + (H32(s.id + 'y') - .5) * 16;
      s.y = Math.max(top, Math.min(bot, s.y)); pts.push(s);
    });
    line = tl.slice();
    rest.forEach(s => {
      let best = null, bd = -1;
      for (let k = 0; k < 40; k++) {
        const px = W * (.07 + .86 * H32(s.id + 'a' + k)), py = top + (bot - top) * H32(s.id + 'b' + k);
        if (Math.hypot(px - moon.x, py - moon.y) < 46) continue;
        const d = Math.min(1e9, ...pts.concat(rest.filter(q => q.x != null)).map(q => Math.hypot(px - q.x, py - q.y)));
        if (d > bd) { bd = d; best = [px, py]; if (d > 44) break; }
      }
      best = best || [W * .5, H * .5]; s.x = best[0]; s.y = best[1]; pts.push(s);
    });
    list.forEach(s => { s.ph = H32(s.id + 'ph') * 6.28; s.z = .5 + H32(s.id + 'z') * .5; });
    return list;
  }

  function spark(cx, cy, r, rot) {
    x.save(); x.translate(cx, cy); x.rotate(rot);
    x.beginPath(); x.moveTo(0, -r); x.quadraticCurveTo(0, 0, r, 0); x.quadraticCurveTo(0, 0, 0, r); x.quadraticCurveTo(0, 0, -r, 0); x.quadraticCurveTo(0, 0, 0, -r); x.fill(); x.restore();
  }
  function glow(cx, cy, r, c, a) {
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`);
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 6.2832); x.fill();
  }

  function drawMoon(t) {
    const { x: mx, y: my } = moon, r = Math.min(W, H) * .075;
    const sunny = per === 'day' || per === 'morning';
    if (sunny) {
      glow(mx, my, r * 4.2, '255,214,150', .32); glow(mx, my, r * 2, '255,236,190', .55);
      x.fillStyle = 'rgb(255,242,208)'; x.beginPath(); x.arc(mx, my, r * .8, 0, 6.2832); x.fill();
      x.strokeStyle = 'rgba(255,236,190,.35)'; x.lineWidth = 1;
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832 + t * .0001, r1 = r * 1.15, r2 = r * (1.5 + (i % 2) * .35); x.beginPath(); x.moveTo(mx + Math.cos(a) * r1, my + Math.sin(a) * r1); x.lineTo(mx + Math.cos(a) * r2, my + Math.sin(a) * r2); x.stroke(); }
      return;
    }
    glow(mx, my, r * 4, '244,215,159', .22 + Math.sin(t * .0012) * .04);
    x.save(); x.beginPath(); x.arc(mx, my, r, 0, 6.2832); x.clip();
    x.fillStyle = 'rgb(255,244,218)'; x.beginPath(); x.rect(mx - r * 2, my - r * 2, r * 4, r * 4); x.arc(mx + r * .5, my - r * .12, r * .9, 0, 6.2832); x.fill('evenodd'); x.restore();
  }

  function frame(t) {
    raf = 0;
    if (!W) return;
    const still = reduced.matches;
    tilt.x += (tilt.tx - tilt.x) * .06; tilt.y += (tilt.ty - tilt.y) * .06;
    const pal = PAL[per], g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, pal[0]); g.addColorStop(.55, pal[1]); g.addColorStop(1, pal[2]);
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // سديم
    glow(W * .78, H * .3, W * .5, '255,127,174', .1); glow(W * .2, H * .78, W * .55, '143,166,255', .1);
    // نجوم الخلفية
    for (const s of bgS) {
      const tw = still ? .7 : .45 + .55 * Math.sin(t * .001 * s.s + s.p);
      const px = s.x + tilt.x * 14 * s.z, py = s.y + tilt.y * 10 * s.z;
      x.fillStyle = `rgba(${s.c},${(.25 + .6 * tw) * (per === 'day' ? .7 : 1)})`;
      x.beginPath(); x.arc(px, py, s.r, 0, 6.2832); x.fill();
    }
    drawMoon(t);
    // شهاب
    if (!still) {
      if (!shoot && t > nextShoot) { shoot = { x: W * (.3 + Math.random() * .6), y: H * (.04 + Math.random() * .2), t0: t }; nextShoot = t + 6000 + Math.random() * 7000; }
      if (shoot) {
        const k = (t - shoot.t0) / 900;
        if (k > 1) shoot = null; else {
          const sx = shoot.x - k * W * .32, sy = shoot.y + k * H * .22, tx = sx + W * .11, ty = sy - H * .075;
          const lg = x.createLinearGradient(sx, sy, tx, ty); lg.addColorStop(0, `rgba(255,248,230,${1 - k})`); lg.addColorStop(1, 'rgba(255,248,230,0)');
          x.strokeStyle = lg; x.lineWidth = 1.8; x.lineCap = 'round'; x.beginPath(); x.moveTo(sx, sy); x.lineTo(tx, ty); x.stroke();
        }
      }
    }
    const age = still ? 99999 : t - built;
    // خط الكوكبة
    if (line.length > 1) {
      const prog = Math.min(1, age / 2600) * (line.length - 1), full = Math.floor(prog), part = prog - full;
      x.lineWidth = 1.1; x.setLineDash([3, 5]); x.lineDashOffset = still ? 0 : -t * .01;
      x.strokeStyle = 'rgba(244,215,159,.42)'; x.beginPath();
      line.forEach((s, i) => { const px = s.x + tilt.x * 14 * s.z, py = s.y + tilt.y * 10 * s.z; if (i === 0) x.moveTo(px, py); else if (i <= full) x.lineTo(px, py); else if (i === full + 1) { const a = line[i - 1]; x.lineTo(a.x + (s.x - a.x) * part + tilt.x * 14 * s.z, a.y + (s.y - a.y) * part + tilt.y * 10 * s.z); } });
      x.stroke(); x.setLineDash([]);
    }
    // نجوم الذكريات
    mem.forEach((s, i) => {
      const appear = Math.min(1, Math.max(0, (age - 300 - i * 55) / 600)); if (appear <= 0) return;
      const px = s.x + tilt.x * 14 * s.z, py = s.y + tilt.y * 10 * s.z;
      const pulse = still ? .8 : .72 + .28 * Math.sin(t * .0021 + s.ph), isSel = sel === s, isToday = s.id === todayId;
      const r = s.r * (.85 + .25 * pulse) * (isSel ? 1.5 : 1) * (.4 + .6 * appear);
      const a = (s.dim ? .5 : 1) * appear;
      glow(px, py, r * 4.4, s.col, (.34 + .2 * pulse) * a);
      x.fillStyle = `rgba(255,255,255,${.95 * a})`; spark(px, py, r * 1.35, t * .0002 * (i % 2 ? 1 : -1) * (still ? 0 : 1));
      x.fillStyle = `rgba(${s.col},${a})`; x.beginPath(); x.arc(px, py, r * .62, 0, 6.2832); x.fill();
      if (s.dim) { x.strokeStyle = `rgba(${s.col},.55)`; x.lineWidth = 1; x.setLineDash([2, 3]); x.beginPath(); x.arc(px, py, r * 2.1, 0, 6.2832); x.stroke(); x.setLineDash([]); }
      if (isToday && !still) { const k = (t % 2200) / 2200; x.strokeStyle = `rgba(${COL.gold},${.7 * (1 - k)})`; x.lineWidth = 1.4; x.beginPath(); x.arc(px, py, r * 1.6 + k * 20, 0, 6.2832); x.stroke(); }
      if (isSel) { x.strokeStyle = `rgba(${COL.gold},.9)`; x.lineWidth = 1.3; x.beginPath(); x.arc(px, py, r * 2.5, 0, 6.2832); x.stroke(); }
    });
    // ظل سفلي ناعم
    const sh = x.createLinearGradient(0, H * .72, 0, H); sh.addColorStop(0, 'rgba(8,3,18,0)'); sh.addColorStop(1, 'rgba(8,3,18,.62)');
    x.fillStyle = sh; x.fillRect(0, H * .72, W, H * .28);
    if (!still) loop();
  }
  const visible = () => isIn() && $('v-home').classList.contains('on') && !document.hidden;
  function loop() { if (!raf && visible()) raf = requestAnimationFrame(frame); }
  function stop() { cancelAnimationFrame(raf); raf = 0; }

  function show(s) {
    sel = s; clearTimeout(show._t);
    if (!s) { info.classList.remove('on'); return; }
    tap();
    info.innerHTML = `${s.img ? `<img src="${s.img}" alt="">` : `<span class="si-i">${s.ico}</span>`}<div><b>${esc(s.title)}</b><small>${esc(s.sub)}</small></div><button type="button" class="si-x" aria-label="إغلاق">✕</button>`;
    info.dataset.t = s.t; info.classList.add('on');
    show._t = setTimeout(() => { if (sel === s) { sel = null; info.classList.remove('on'); } }, 9000);
    if (reduced.matches) frame(performance.now());
  }
  function pickAt(cx, cy) {
    const r = cv.getBoundingClientRect(); let best = null, bd = 30;
    mem.forEach(s => { const d = Math.hypot(s.x + tilt.x * 14 * s.z + r.left - cx, s.y + tilt.y * 10 * s.z + r.top - cy); if (d < bd) { bd = d; best = s; } });
    return best;
  }
  cv.addEventListener('click', e => { const s = pickAt(e.clientX, e.clientY); show(s && s !== sel ? s : null); });
  info.addEventListener('click', e => {
    if (e.target.closest('.si-x')) return show(null);
    if (sel && sel.t === 'photo') go('album'); else if (sel && sel.t === 'song') go('songs'); else if (sel && sel.t === 'msg') go('daily'); else if (sel && (sel.t === 'future' || sel.t === 'bd')) go('occ'); else if (sel && (sel.t === 'mile' || sel.t === 'mon' || sel.t === 'start')) go('miles');
  });
  card.addEventListener('pointermove', e => { const r = card.getBoundingClientRect(); tilt.tx = ((e.clientX - r.left) / r.width - .5) * 2; tilt.ty = ((e.clientY - r.top) / r.height - .5) * 2; });
  card.addEventListener('pointerleave', () => { tilt.tx = 0; tilt.ty = 0; });
  $('skyToday').addEventListener('click', () => { const s = mem.find(z => z.id === todayId); if (s) show(s); });
  addEventListener('resize', () => { if (visible() && size()) { mkBg(); place(mem); loop(); } });
  document.addEventListener('visibilitychange', () => { visible() ? loop() : stop(); });

  async function refresh() {
    per = perOf(new Date().getHours());
    if (!visible()) return;
    await new Promise(r => requestAnimationFrame(r));
    if (!size()) return;
    mkBg();
    let list = []; try { list = await collect(); } catch (e) { }
    if (!visible()) return;
    mem = place(list);
    const real = mem.filter(s => !s.dim);
    todayId = real.length ? real[Math.floor(H32(dayKey(new Date()) + 'sky') * real.length)].id : null;
    built = performance.now(); nextShoot = built + 3500; sel = null; info.classList.remove('on');
    $('skyCount').textContent = real.length + ' نجمة';
    $('skyToday').hidden = !todayId;
    stop(); reduced.matches ? frame(performance.now()) : loop();
  }
  const stars = () => { const r = cv.getBoundingClientRect(); return mem.map(s => ({ s, x: r.left + s.x + tilt.x * 14 * s.z, y: r.top + s.y + tilt.y * 10 * s.z })); };
  return { refresh, stop, loop, stars, show };
})();

function renderHome() {
  const now = new Date();
  const _h=now.getHours(), _per=_h<5?'night':_h<12?'morning':_h<17?'day':_h<21?'evening':'night';
  $('greetT').textContent = {morning:'🌅 ',day:'☀️ ',evening:'🌇 ',night:'🌙 '}[_per] + greeting(_h); document.querySelector('.hero').dataset.per = _per;
  $('greetD').textContent = now.toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' });
  const e = elapsed(), d = e.days, nxtAnn = addMonths(window.START_ME || START, e.months + 1), prvAnn = addMonths(window.START_ME || START, e.months);
  const spanDays = Math.max(1, Math.round((nxtAnn - prvAnn) / DAY)), annLeft = Math.max(0, Math.round((nxtAnn - today0()) / DAY));
  setRing('hRing', (spanDays - annLeft) / spanDays);
  { const nl = document.body.classList.contains('nolegacy'); $('hGoal').textContent = annLeft === 0 ? (nl ? 'اليوم شهريتك معنا 🎉' : 'اليوم شهريتكم 🎉') : (nl ? `شهريتك معنا بعد ${annLeft} يوم` : `شهريتكم الجاية بعد ${annLeft} يوم`); }

  renderOccHome(); refreshWeather();

  const p = DAILY[periodOf(now.getHours())];
  const dn = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / DAY);
  $('tEb').textContent = p.eyebrow;
  $('tMsg').textContent = p.list[dn % p.list.length];
  $('tStreak').textContent = streakText(false);
  if (!$('hLine').textContent) { $('hLine').textContent = loveLines[loveIdx++ % loveLines.length]; }
  tickClock();
  renderTease();
  nwRenderHome(); nwAlbumSync();
  sky.refresh();
}

/* ===================== رسالة اليوم ===================== */
let dayOffset = 0, dPeriod = 'morning';
function renderDaily() {
  const now = new Date(), per = periodOf(now.getHours()), p = DAILY[per]; dPeriod = per;
  const dn = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / DAY);
  const msg = p.list[(dn + dayOffset) % p.list.length];
  $('dAuto').innerHTML = `<span>${p.icon}</span><b>${PER_NAME[per]}</b><small>${now.toLocaleTimeString(LOC, { hour: 'numeric', minute: '2-digit' })} · تتحدّث تلقائياً</small>`;
  $('dIcon').textContent = p.icon; $('dEb').textContent = p.eyebrow;
  const box = $('dText'); box.style.opacity = 0;
  clearTimeout(renderDaily._t);
  renderDaily._t = setTimeout(() => { box.textContent = msg; box.dataset.cur = msg; box.style.opacity = 1; syncSave(); }, 200);
  $('dStreak').textContent = streakText(true);
  renderFavs();
}
function streakText(touch) {
  const st = store.get('streak', { last: '', n: 0 }), t = dayKey(new Date());
  if (touch && st.last !== t) {
    const y = dayKey(new Date(Date.now() - DAY));
    st.n = st.last === y ? st.n + 1 : 1; st.last = t; store.set('streak', st);
  }
  return st.n > 1 ? `🔥 ${st.n} أيام متواصلة تفتحون رسالة اليوم` : '✨ بداية سلسلة جديدة، كملوا كل يوم';
}
const favs = () => store.get('favs', []);
function syncSave() {
  const cur = ($('dText').dataset.cur || '').trim(), on = !!cur && favs().includes(cur);
  $('dSave').classList.toggle('saved', on);
  $('dSave').querySelector('span').textContent = on ? 'محفوظة' : 'احفظها';
}
function renderFavs() {
  const list = favs();
  $('favCount').textContent = list.length ? list.length + ' رسالة' : '';
  $('favs').innerHTML = list.length
    ? list.map((t, i) => `<div class="fav"><p>${esc(t)}</p><button type="button" class="ico sm" data-rm="${i}" aria-label="حذف">${ic('close')}</button></div>`).join('')
    : `<div class="glass emptybox">${ic('heart')}<span>ما حفظتوا رسالة لحد هسه.<br>اضغط «احفظها» على أي رسالة 💗</span></div>`;
  syncSave();
}
let lastPer = periodOf(new Date().getHours());
setInterval(() => {
  if (!isIn()) return; const per = periodOf(new Date().getHours());
  if (per !== lastPer) { lastPer = per; dayOffset = 0; if ($('v-daily').classList.contains('on')) renderDaily(); if ($('v-home').classList.contains('on')) renderHome(); }
  else if ($('v-daily').classList.contains('on')) $('dAuto').querySelector('small').textContent = new Date().toLocaleTimeString(LOC, { hour: 'numeric', minute: '2-digit' }) + ' · تتحدّث تلقائياً';
}, 20000);
$('dNext').onclick = () => { dayOffset++; renderDaily(); };
$('dSave').onclick = () => {
  const cur = ($('dText').dataset.cur || '').trim(); if (!cur) return;
  let L = favs(); const had = L.includes(cur); L = had ? L.filter(x => x !== cur) : [cur, ...L];
  store.set('favs', L); renderFavs(); toast(had ? 'انشالت من المحفوظة' : 'انحفظت 💗');
};
const signed = t => t + '\n\n' + (window.SIGN || 'من مصطفى إلى غدير ❤️');
$('dCopy').onclick = () => { const t = ($('dText').dataset.cur || '').trim(); if (t) copyText(signed(t)); };
$('dShare').onclick = () => {
  const t = ($('dText').dataset.cur || '').trim(); if (!t) return;
  if (navigator.share) navigator.share({ text: signed(t) }).catch(() => {}); else copyText(signed(t));
};
$('favs').addEventListener('click', e => {
  const b = e.target.closest('[data-rm]'); if (!b) return;
  const L = favs(); L.splice(+b.dataset.rm, 1); store.set('favs', L); renderFavs();
});

/* ===================== أنا وحبيبي ===================== */
const POST_MSGS = postMsgs;
const fmtDate = d => d.toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' });
function renderCouple() {
  const e = elapsed(), d = e.days;
  $('cDays').textContent = d;
  $('cWeeks').textContent = Math.floor(d / 7);
  $('cMonths').textContent = e.months;
  $('cSince').textContent = d === 0 ? 'أول يوم بحكايتنا' : `${e.months ? e.months + ' شهر و ' : ''}${e.extra} يوم وياج`;
  const pool = d === 0 ? ['أهلًا بأول يوم، وأحلى بداية' + (window.PT && PT.name ? ' يا ' + PT.name : document.body.classList.contains('nolegacy') ? '' : ' يا غدير') + ' ❤️'] : POST_MSGS;
  $('cSay').textContent = pool[d % pool.length];
  $('cLine').textContent = loveLines[(d + 3) % loveLines.length];
  const today = today0(), thisAnn = e.months > 0 ? addMonths(START, e.months) : null;
  const isAnn = thisAnn && +thisAnn === +today;
  const next = addMonths(START, e.months + 1), left = Math.round((next - today) / DAY);
  $('cMonthly').innerHTML = `<span class="ico">${ic('cal')}</span>
    <div class="t"><b>${isAnn ? `اليوم شهريتكم الـ${e.months} 🎉` : `شهريتكم الـ${e.months + 1}`}</b><small>${isAnn ? `والجاية ${fmtDate(next)}` : fmtDate(next)}</small></div>
    <div class="n">${isAnn ? '🎉' : left}${isAnn ? '' : '<small>يوم</small>'}</div>`;
}
