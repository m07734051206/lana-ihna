/* ===================== ألبوم عسل (صورة يومية + صور عائلية) ===================== */
const kalbum = (() => {
  const KD = kid.KD, pickR = a => a[Math.floor(Math.random() * a.length)];
  const db = () => new Promise((res, rej) => { const r = indexedDB.open('lna-kidalbum', 1); r.onupgradeneeded = () => r.result.createObjectStore('p', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const tx = async (mode, fn) => { const d = await db(); return new Promise((res, rej) => { const t = d.transaction('p', mode), q = fn(t.objectStore('p')); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }); };
  const all = () => tx('readonly', s => s.getAll()), put = o => tx('readwrite', s => s.put(o)), del = id => tx('readwrite', s => s.delete(id));
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // رسم عسل بوضعية معيّنة كصورة
  function herImage(pose, w) {
    const box = document.createElement('div'); box.innerHTML = kid.SVG.replace(/<g class="kz">.*?<\/g>/s, ''); kid.look(box, 'k');
    const q = id => box.querySelector('#k' + id), set = (id, tr) => { const e = q(id); if (e) e.setAttribute('transform', tr); };
    if (pose === 'wave') set('AR', 'translate(75,82) rotate(-150)');
    if (pose === 'cheer') { set('AL', 'translate(45,82) rotate(160)'); set('AR', 'translate(75,82) rotate(-160)'); const m = q('Mo'); if (m) { m.setAttribute('d', 'M52 59 Q60 72 68 59 Z'); m.setAttribute('fill', '#a8325a'); m.setAttribute('stroke-linejoin', 'round'); } }
    if (pose === 'walk') { set('LL', 'translate(53,108) rotate(-22)'); set('LR', 'translate(67,108) rotate(22)'); set('KL', 'translate(0,13) rotate(30)'); set('AL', 'translate(45,82) rotate(34)'); set('AR', 'translate(75,82) rotate(-34)'); }
    const css = n => box.style.getPropertyValue(n) || '';
    let h = box.innerHTML.replace(/var\(--ksh,[^)]*\)/g, css('--ksh') || '#d6456f').replace(/var\(--khr,[^)]*\)/g, css('--khr') || '#ff7fae').replace(/var\(--ksl,url\(#kGn\)\)/g, css('--ksl') || 'url(#kGn)');
    h = h.replace('<svg id="kSvg"', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${Math.round(w * 1.25)}"`);
    return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(h); });
  }

  // خلفية المشهد (فصل + وقت اليوم)
  function paintScene(c, W, H, mode, season, r) {
    const night = mode === 'night', sky = night ? ['#1a1245', '#3b2a78', '#8a4f9e'] : mode === 'sunset' ? ['#ff9a8b', '#ffc387', '#ffe6a8'] : ['#7ec8ff', '#b4e1ff', '#e6f6ff'];
    const g = c.createLinearGradient(0, 0, 0, H * .7); g.addColorStop(0, sky[0]); g.addColorStop(.6, sky[1]); g.addColorStop(1, sky[2]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (night) {
      c.fillStyle = '#fff'; for (let i = 0; i < 80; i++) { c.globalAlpha = .35 + r() * .65; c.beginPath(); c.arc(r() * W, r() * H * .5, .7 + r() * 2.1, 0, 7); c.fill(); } c.globalAlpha = 1;
      c.fillStyle = '#fff6d6'; c.beginPath(); c.arc(W * .78, H * .15, 54, 0, 7); c.fill(); c.fillStyle = '#34266f'; c.beginPath(); c.arc(W * .78 + 24, H * .15 - 10, 48, 0, 7); c.fill();
    } else {
      const sg = c.createRadialGradient(W * .8, H * .14, 10, W * .8, H * .14, 190); sg.addColorStop(0, mode === 'sunset' ? 'rgba(255,190,110,.95)' : 'rgba(255,244,170,.95)'); sg.addColorStop(1, 'rgba(255,244,170,0)'); c.fillStyle = sg; c.fillRect(0, 0, W, H * .6);
      c.fillStyle = mode === 'sunset' ? '#ffb36b' : '#fff3a8'; c.beginPath(); c.arc(W * .8, H * .14, 50, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.88)'; for (let i = 0; i < 4; i++) { const cx = r() * W, cy = H * (.08 + r() * .22), s = 30 + r() * 26; [[0, 0, 1], [s * .9, -s * .25, .8], [-s * .9, -s * .1, .75], [s * 1.7, s * .1, .6]].forEach(([dx, dy, k]) => { c.beginPath(); c.arc(cx + dx, cy + dy, s * k, 0, 7); c.fill(); }); }
    }
    const hill = { winter: ['#eef6ff', '#d4e5f6'], autumn: ['#e5b862', '#c98a3c'], spring: ['#a5dd9a', '#79c876'], summer: ['#8fd18c', '#62b866'] }[season];
    const wave = (y0, amp, f, ph, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 10) c.lineTo(x, y0 + Math.sin(x / W * f + ph) * amp); c.lineTo(W, H); c.closePath(); c.fill(); };
    wave(H * .58, 30, 7, r() * 6, hill[1]); wave(H * .66, 22, 5, r() * 6, hill[0]);
    const fol = { winter: ['#fdfdff', '#e6f0fb'], autumn: ['#e8833a', '#d9512c', '#f0b429'], spring: ['#ffb7d0', '#ffd3e3'], summer: ['#4fb560', '#3f9f52'] }[season];
    [[.14, .6, 1.1], [.88, .58, 1], [.3, .64, .7]].forEach(([fx, fy, k]) => { const x = W * fx, y = H * fy; c.fillStyle = '#8a5a3a'; c.fillRect(x - 9 * k, y - 20 * k, 18 * k, 110 * k); for (let i = 0; i < 6; i++) { c.fillStyle = fol[i % fol.length]; c.beginPath(); c.arc(x + (r() - .5) * 90 * k, y - 50 * k + (r() - .5) * 60 * k, 44 * k, 0, 7); c.fill(); } });
    const gr = c.createLinearGradient(0, H * .74, 0, H); gr.addColorStop(0, hill[0]); gr.addColorStop(1, hill[1]); c.fillStyle = gr; c.fillRect(0, H * .74, W, H * .26);
    c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 2; for (let i = 0; i < 90; i++) { const x = r() * W, y = H * (.76 + r() * .22); c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - .5) * 8, y - 10 - r() * 10); c.stroke(); }
    if (season === 'spring' || season === 'summer') for (let i = 0; i < 16; i++) { const x = r() * W, y = H * (.78 + r() * .2), col = pickC(r); c.strokeStyle = '#3f9f52'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 26); c.stroke(); c.fillStyle = col; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.2566) * 8, y + Math.sin(k * 1.2566) * 8, 7, 0, 7); c.fill(); } c.fillStyle = '#ffd84a'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }
    if (season === 'autumn') for (let i = 0; i < 30; i++) { c.save(); c.translate(r() * W, r() * H * .95); c.rotate(r() * 6); c.fillStyle = ['#e8833a', '#d9512c', '#f0b429', '#b8431f'][i % 4]; c.beginPath(); c.ellipse(0, 0, 15, 8, 0, 0, 7); c.fill(); c.restore(); }
    if (season === 'winter') { c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 90; i++) { c.beginPath(); c.arc(r() * W, r() * H, 1.5 + r() * 3.5, 0, 7); c.fill(); } }
    if (night) { c.fillStyle = 'rgba(20,10,70,.38)'; c.fillRect(0, H * .5, W, H * .5); }
    else if (mode === 'sunset') { c.fillStyle = 'rgba(255,140,90,.12)'; c.fillRect(0, 0, W, H); }
  }
  const pickC = r => ['#ff8fb0', '#ffd84a', '#fff', '#c58bff', '#ff9d6e'][Math.floor(r() * 5)];
  function balloon(c, x, y, col) { c.strokeStyle = 'rgba(80,60,80,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + 44); c.quadraticCurveTo(x - 10, y + 100, x + 6, y + 150); c.stroke(); const g = c.createRadialGradient(x - 12, y - 14, 4, x, y, 46); g.addColorStop(0, '#fff'); g.addColorStop(.25, col); g.addColorStop(1, col); c.fillStyle = col; c.beginPath(); c.ellipse(x, y, 34, 44, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(x - 12, y - 16, 7, 12, -.5, 0, 7); c.fill(); }
  function cover(c, im, x, y, w, h) { const k = Math.max(w / im.width, h / im.height), sw = w / k, sh = h / k; c.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, x, y, w, h); }
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const bmp = b => createImageBitmap(b);

  async function compose(opt) {
    const W = 820, H = 940, FW = 900, FH = 1125, now = new Date(), h = now.getHours(), mo = now.getMonth(), n = KD.name;
    const mode = h >= 19 || h < 5 ? 'night' : h >= 16 ? 'sunset' : 'day', season = mo === 11 || mo < 2 ? 'winter' : mo < 5 ? 'spring' : mo < 9 ? 'summer' : 'autumn';
    const r = rng(now.getFullYear() * 400 + mo * 31 + now.getDate() + (opt.family ? 7 : 0)), fam = opt.family && opt.family.length ? opt.family : null;
    const sc = document.createElement('canvas'); sc.width = W; sc.height = H; const s = sc.getContext('2d');
    paintScene(s, W, H, mode, season, r);
    if (fam) {   // صور العائلة معلّقة على حبل
      s.strokeStyle = 'rgba(120,80,60,.55)'; s.lineWidth = 3; s.beginPath(); s.moveTo(0, H * .1); s.quadraticCurveTo(W / 2, H * .24, W, H * .1); s.stroke();
      const pos = fam.length === 1 ? [[W * .5 - 150, H * .05, -4]] : [[W * .05, H * .04, -6], [W * .57, H * .04, 5]];
      for (let i = 0; i < fam.length; i++) { const im = await bmp(fam[i]), [x, y, a] = pos[i]; s.save(); s.translate(x + 150, y); s.rotate(a * Math.PI / 180); s.scale(.9, .9); s.shadowColor = 'rgba(0,0,0,.35)'; s.shadowBlur = 18; s.fillStyle = '#fff'; rr(s, -150, 0, 300, 350, 10); s.fill(); s.shadowBlur = 0; cover(s, im, -134, 16, 268, 268); s.fillStyle = '#ff7fae'; s.font = '34px sans-serif'; s.textAlign = 'center'; s.fillText('♡', 0, 326); s.fillStyle = '#c9a27a'; s.fillRect(-4, -16, 8, 28); s.restore(); }
    }
    const pose = opt.pose || 'stand', im = await herImage(pose, 470), ih = im.height, feet = H * .91;
    s.fillStyle = 'rgba(0,0,0,.28)'; s.beginPath(); s.ellipse(W / 2, feet + 4, 130, 20, 0, 0, 7); s.fill();
    if (!fam) { balloon(s, W * .2, H * .56, '#ff8fb0'); balloon(s, W * .82, H * .6, '#8fd0ff'); }
    s.drawImage(im, W / 2 - im.width / 2, feet - ih * .924);
    const fcv = document.createElement('canvas'); fcv.width = FW; fcv.height = FH; const c = fcv.getContext('2d');
    c.fillStyle = '#fffaf5'; c.fillRect(0, 0, FW, FH); c.save(); c.shadowColor = 'rgba(0,0,0,.18)'; c.shadowBlur = 20; c.fillStyle = '#fff'; rr(c, 40, 40, W, H, 22); c.fill(); c.restore();
    c.save(); rr(c, 40, 40, W, H, 22); c.clip(); c.drawImage(sc, 40, 40); c.restore();
    const caps = fam ? [n + ' وذكرياتنا الحلوة'] : mode === 'night' ? [n + ' تحت النجوم', 'تصبحون على خير من ' + n] : mode === 'sunset' ? ['غروب الشمس مع ' + n] : season === 'autumn' ? [n + ' وأوراق الخريف', n + ' تلعب بالحديقة'] : season === 'winter' ? [n + ' بيوم شتوي حلو'] : [n + ' تلعب بالحديقة', 'يوم حلو مع ' + n];
    const cap = pickR(caps); c.direction = 'rtl'; c.textAlign = 'center'; c.fillStyle = '#5a3a4a'; c.font = '700 46px "Aref Ruqaa","Noto Naskh Arabic","Segoe UI",system-ui,sans-serif'; c.fillText(cap, FW / 2, 40 + H + 70);
    c.fillStyle = '#a08090'; c.font = '28px system-ui,sans-serif'; c.fillText(now.toLocaleDateString('ar-IQ', { day: 'numeric', month: 'long', year: 'numeric' }), FW / 2, 40 + H + 118);
    const toB = (cv, q) => new Promise(res => cv.toBlob(res, 'image/jpeg', q));
    return { framed: await toB(fcv, .9), scene: await toB(sc, .88), cap };
  }

  // محاولة اختيارية لتحويل الصورة إلى صورة واقعية بالذكاء الاصطناعي (تعود للمحلية إذا فشلت)
  async function ai(blob, family) {
    if (family ? !KD.kaAIF : KD.kaAI === false) return null;
    try {
      const b64 = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(',')[1]); fr.readAsDataURL(blob); });
      const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), 50000);
      const prompt = 'Re-create this picture as a warm, beautiful, realistic photograph. The little girl must look like a real, cute young child with the same hair style, hair color, dress and pose, in the same kind of place and season. Keep the same composition. No text, no frames, no watermark.' + (family ? ' Keep the hanging family photos and the faces inside them unchanged.' : '');
      const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent', { method: 'POST', signal: ctrl.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': window.kidKey() }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }, { inlineData: { mimeType: 'image/jpeg', data: b64 } }] }], generationConfig: { responseModalities: ['TEXT', 'IMAGE'] } }) });
      clearTimeout(t); if (!res.ok) return null; const j = await res.json();
      const part = (((j.candidates || [])[0] || {}).content?.parts || []).find(p => p.inlineData || p.inline_data), d = part && (part.inlineData || part.inline_data); if (!d) return null;
      const bin = atob(d.data), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type: d.mimeType || d.mime_type || 'image/png' });
    } catch (e) { return null; }
  }

  let busy = false;
  async function make(opt = {}) {
    if (busy) return null; busy = true;
    try {
      const r = await compose(opt), fam = !!(opt.family && opt.family.length); let blob = r.framed, kind = 'local';
      const a = await ai(r.scene, fam); if (a) { blob = a; kind = 'ai'; }
      const rec = { id: 'k' + Date.now(), at: Date.now(), blob, cap: r.cap, kind, fam }; await put(rec); return rec;
    } catch (e) { return null; } finally { busy = false; }
  }
  async function daily(force) {
    const today = new Date().toDateString(); if (!force && (KD.kaAuto === false || KD.kaDay === today || !isIn())) return null;
    KD.kaDay = today; kid.saveK();
    let fam = null; if (Math.random() < .3) { try { const ph = (await dbAll()).filter(x => x.blob); if (ph.length) fam = shuf(ph).slice(0, Math.random() < .5 ? 1 : 2).map(x => x.blob); } catch (e) { } }
    const rec = await make({ family: fam, pose: pickR(['stand', 'wave', 'walk', 'cheer']) });
    if (rec) { kid.pushMoment('صورة جديدة بألبومها 📸'); toast('📸 ' + KD.name + ' أرسلت لكم صورة جديدة'); if ($('v-kidalbum').classList.contains('on')) render(); }
    return rec;
  }

  let urls = [], items = [];
  async function render() {
    urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
    try { items = (await all()).sort((a, b) => b.at - a.at); } catch (e) { items = []; }
    $('kaT').textContent = 'ألبوم ' + KD.name;
    $('kaSub').textContent = items.length ? items.length + ' صورة · صورة جديدة كل يوم' : 'أول صورة تظهر هنا قريباً';
    $('kaGrid').innerHTML = items.length ? items.map((it, i) => { const u = URL.createObjectURL(it.blob); urls.push(u); return `<button type="button" class="ph" data-ka="${i}" aria-label="افتح الصورة"><img src="${u}" alt="${esc(it.cap || 'صورة')}" loading="lazy" decoding="async"></button>`; }).join('')
      : `<div class="glass emptybox" style="grid-column:1/-1"><span>ما في صور لسه… اضغطي «صورة جديدة الآن» 📸</span></div>`;
    $('kaSet').innerHTML = `<div class="eyebrow" style="margin-bottom:10px">إعدادات الألبوم</div>
      <div class="kaRow"><div><b>صورة كل يوم تلقائياً</b><small>مجانية، تُصنع داخل التطبيق</small></div><button type="button" class="btn sm ${KD.kaAuto === false ? 'ghost' : ''}" data-kt="kaAuto">${KD.kaAuto === false ? 'متوقفة' : 'مفعّلة ✓'}</button></div>
      <div class="kaRow"><div><b>تحويلها لصورة واقعية (ذكاء اصطناعي)</b><small>إن لم تتوفر الحصة المجانية تبقى الصورة المحلية</small></div><button type="button" class="btn sm ${KD.kaAI === false ? 'ghost' : ''}" data-kt="kaAI">${KD.kaAI === false ? 'متوقف' : 'مفعّل ✓'}</button></div>
      <div class="kaRow"><div><b>استخدام الذكاء الاصطناعي مع صور العائلة</b><small>يرسل صور غدير ومصطفى المختارة إلى Google للمعالجة</small></div><button type="button" class="btn sm ${KD.kaAIF ? '' : 'ghost'}" data-kt="kaAIF">${KD.kaAIF ? 'مفعّل ✓' : 'متوقف'}</button></div>`;
  }
  function viewer(i) {
    const it = items[i]; if (!it) return; const u = URL.createObjectURL(it.blob), el = document.createElement('div'); el.id = 'kaView';
    el.innerHTML = `<img src="${u}" alt=""><b>${esc(it.cap || '')}</b><small>${it.kind === 'ai' ? '✨ مُحسّنة بالذكاء الاصطناعي' : ''}${it.fam ? ' · صورة عائلية' : ''}</small><div class="btns"><a class="btn sm" href="${u}" download="${esc(KD.name)}-${it.id}.${/png/.test(it.blob.type) ? 'png' : 'jpg'}">⬇️ تنزيل</a><button type="button" class="btn sm ghost" data-a="del">🗑 حذف</button><button type="button" class="btn sm ghost" data-a="x">إغلاق</button></div>`;
    document.body.appendChild(el); const close = () => { URL.revokeObjectURL(u); el.remove(); };
    el.addEventListener('click', async e => { const a = e.target.closest('[data-a]'); if (a && a.dataset.a === 'del') { await del(it.id); close(); render(); } else if ((a && a.dataset.a === 'x') || e.target === el) close(); });
  }
  async function picker() {
    let ph = []; try { ph = (await dbAll()).filter(x => x.blob); } catch (e) { }
    if (!ph.length) { $('kaMsg').textContent = 'أضيفوا صوراً لألبومكم الرئيسي أولاً 📷'; return; }
    const us = [], sel = new Set(), el = document.createElement('div'); el.id = 'kaPick';
    el.innerHTML = `<div class="glass kpad"><b>اختاري صورة أو صورتين (غدير / مصطفى)</b><div class="pg">${ph.map((p, i) => { const u = URL.createObjectURL(p.blob); us.push(u); return `<button type="button" data-i="${i}"><img src="${u}" alt=""></button>`; }).join('')}</div><div class="btns"><button type="button" class="btn sm" data-a="go">✨ اصنعي الصورة</button><button type="button" class="btn sm ghost" data-a="x">إلغاء</button></div></div>`;
    document.body.appendChild(el); const close = () => { us.forEach(u => URL.revokeObjectURL(u)); el.remove(); };
    el.addEventListener('click', async e => {
      const b = e.target.closest('[data-i]'), a = e.target.closest('[data-a]');
      if (b) { const i = +b.dataset.i; if (sel.has(i)) sel.delete(i); else if (sel.size < 2) sel.add(i); b.classList.toggle('on', sel.has(i)); }
      else if (a && a.dataset.a === 'x') close();
      else if (a && a.dataset.a === 'go' && sel.size) { const fam = [...sel].map(i => ph[i].blob); close(); $('kaMsg').textContent = 'جاري صنع الصورة…'; const rec = await make({ family: fam, pose: pickR(['stand', 'wave', 'cheer']) }); $('kaMsg').textContent = rec ? 'تمت إضافة الصورة 💗' : 'تعذّر صنع الصورة'; render(); }
    });
  }
  $('kaNew').onclick = async () => { $('kaMsg').textContent = 'جاري صنع الصورة…'; const rec = await make({ pose: pickR(['stand', 'wave', 'walk', 'cheer']) }); $('kaMsg').textContent = rec ? 'تمت إضافة صورة جديدة 💗' : 'تعذّر صنع الصورة'; render(); };
  $('kaFam').onclick = picker;
  $('kaGrid').addEventListener('click', e => { const b = e.target.closest('[data-ka]'); if (b) viewer(+b.dataset.ka); });
  $('kaSet').addEventListener('click', e => { const b = e.target.closest('[data-kt]'); if (!b) return; const k = b.dataset.kt; KD[k] = k === 'kaAIF' ? !KD[k] : (KD[k] === false); kid.saveK(); render(); });
  setTimeout(() => daily(), 9000); setInterval(() => daily(), 30 * 6e4);
  return { render, daily, make };
})();
window.kalbum = kalbum;

/* ===================== حيوان عسل الأليف ===================== */
const kpet = (() => {
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], wait = ms => new Promise(r => setTimeout(r, ms));
  const curView = () => { const v = document.querySelector('.view.on'); return v ? v.id.slice(2) : 'home'; };
  const SVGS = { cat: `<svg viewBox="0 0 100 70"><ellipse cx="50" cy="65" rx="31" ry="4" fill="rgba(0,0,0,.25)"/>
<g class="ptail"><path d="M24 44 C6 42 2 24 11 14 C14 10 19 13 16 18 C12 25 17 34 29 37Z" fill="#e8963c"/><path d="M11 14 C14 10 19 13 16 18 C14 20 11 18 11 14Z" fill="#fff4e0"/><path d="M8 24l5 2M7 31l6 1" stroke="#b86a1c" stroke-width="2" stroke-linecap="round"/></g>
<g class="pleg l3"><rect x="22" y="48" width="9" height="16" rx="4.5" fill="#d98630"/><ellipse cx="27" cy="64" rx="6.4" ry="3" fill="#fff4e0"/></g>
<g class="pleg l2"><rect x="58" y="48" width="9" height="16" rx="4.5" fill="#d98630"/><ellipse cx="63" cy="64" rx="6.4" ry="3" fill="#fff4e0"/></g>
<g class="pbg"><ellipse cx="45" cy="43" rx="27" ry="15" fill="#f2a24a"/><path d="M30 31q3 8 1 15M40 29q3 9 1 17M50 29q3 9 1 17M60 31q2 8 0 14" stroke="#c9741f" stroke-width="3" stroke-linecap="round" fill="none"/><ellipse cx="48" cy="52" rx="18" ry="6" fill="#fff4e0" opacity=".85"/>
<g class="pleg l1"><rect x="30" y="48" width="9" height="16" rx="4.5" fill="#f2a24a"/><ellipse cx="35" cy="64" rx="6.4" ry="3" fill="#fff4e0"/></g>
<g class="pleg l4"><rect x="64" y="48" width="9" height="16" rx="4.5" fill="#f2a24a"/><ellipse cx="69" cy="64" rx="6.4" ry="3" fill="#fff4e0"/></g>
<g class="phead"><path d="M66 28 L67 11 L78 21Z" fill="#f2a24a"/><path d="M86 21 L94 11 L96 29Z" fill="#f2a24a"/><path d="M69 24 L69.6 16 L75 21Z" fill="#ffb3c4"/><path d="M89 22 L93 16 L93.6 26Z" fill="#ffb3c4"/>
<ellipse cx="82" cy="35" rx="15" ry="13" fill="#f2a24a"/><path d="M78 24q1 4 0 6M84 23q0 4-1 6M90 24q-1 4-2 6" stroke="#c9741f" stroke-width="2" stroke-linecap="round" fill="none"/><ellipse cx="86" cy="41" rx="8" ry="6" fill="#fff4e0"/>
<g class="pe"><ellipse cx="76" cy="34" rx="3.3" ry="4" fill="#9be36b"/><ellipse cx="90" cy="34" rx="3.3" ry="4" fill="#9be36b"/><ellipse cx="76" cy="34" rx="1.2" ry="3.6" fill="#142010"/><ellipse cx="90" cy="34" rx="1.2" ry="3.6" fill="#142010"/><circle cx="77" cy="32.6" r="1" fill="#fff"/><circle cx="91" cy="32.6" r="1" fill="#fff"/></g>
<path class="pz" d="M73 35q3 3 6 0M87 35q3 3 6 0" stroke="#5a3a1a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
<path d="M82 39 l-2.6-2.2h5.2z" fill="#ff8fa8"/><path d="M82 39q-2 3-4.6 2.4M82 39q2 3 4.6 2.4" stroke="#8a4a2a" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M68 40l-9-2M68 43l-9 2M96 40l9-2M96 43l9 2" stroke="#fff" stroke-width="1" opacity=".9" stroke-linecap="round"/></g></g></svg>`, dog: `<svg viewBox="0 0 100 70"><ellipse cx="50" cy="65" rx="31" ry="4" fill="rgba(0,0,0,.25)"/>
<g class="ptail"><path d="M22 42 C12 38 10 28 14 22 C17 26 22 31 29 36Z" fill="#d9a05c"/></g>
<g class="pleg l3"><rect x="22" y="48" width="10" height="16" rx="5" fill="#cf9650"/><ellipse cx="27" cy="64" rx="7" ry="3.2" fill="#f4dcb4"/></g>
<g class="pleg l2"><rect x="58" y="48" width="10" height="16" rx="5" fill="#cf9650"/><ellipse cx="63" cy="64" rx="7" ry="3.2" fill="#f4dcb4"/></g>
<g class="pbg"><ellipse cx="45" cy="43" rx="27" ry="15.5" fill="#e6b574"/><ellipse cx="48" cy="52" rx="18" ry="6" fill="#f8e6c8" opacity=".9"/><path d="M34 33q4 3 8 1M52 32q4 3 8 1" stroke="#c8903f" stroke-width="2" stroke-linecap="round" fill="none" opacity=".6"/>
<g class="pleg l1"><rect x="30" y="48" width="10" height="16" rx="5" fill="#e6b574"/><ellipse cx="35" cy="64" rx="7" ry="3.2" fill="#f8e6c8"/></g>
<g class="pleg l4"><rect x="64" y="48" width="10" height="16" rx="5" fill="#e6b574"/><ellipse cx="69" cy="64" rx="7" ry="3.2" fill="#f8e6c8"/></g>
<g class="phead"><path d="M66 22 C58 22 58 40 64 44 C68 40 68 30 70 24Z" fill="#9a6034"/><path d="M92 22 C100 22 100 40 94 44 C90 40 90 30 88 24Z" fill="#9a6034"/>
<ellipse cx="82" cy="35" rx="15.5" ry="14" fill="#e6b574"/><ellipse cx="88" cy="42" rx="10" ry="7.4" fill="#f8e6c8"/><ellipse cx="82" cy="30" rx="5" ry="6" fill="#f8e6c8" opacity=".7"/>
<g class="pe"><circle cx="76" cy="33" r="3" fill="#2a1a10"/><circle cx="90" cy="33" r="3" fill="#2a1a10"/><circle cx="77" cy="31.8" r="1.1" fill="#fff"/><circle cx="91" cy="31.8" r="1.1" fill="#fff"/></g>
<path class="pz" d="M73 34q3 3 6 0M87 34q3 3 6 0" stroke="#3a2412" stroke-width="1.6" fill="none" stroke-linecap="round"/>
<ellipse cx="92" cy="38.4" rx="3.6" ry="2.6" fill="#2a1a10"/><path d="M92 41 q-1 4 -5 3.6 M92 41 q1 4 5 3.4" stroke="#6a3a1a" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M88.6 44 q1 5 4.4 4 q1.4-1.6 0-4z" fill="#ff8fa8" class="ptg"/></g></g></svg>` };
  const root = document.createElement('div'); root.id = 'kPet'; document.body.appendChild(root);
  const ball = document.createElement('div'); ball.id = 'kPetBall'; ball.innerHTML = '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="#ff6b8e"/><path d="M2 8q8 4 16 0" stroke="#fff" stroke-width="2" fill="none"/><ellipse cx="7" cy="6" rx="3" ry="1.6" fill="#fff" opacity=".5"/></svg>'; document.body.appendChild(ball);
  const S = { fx: .5, tfx: null, face: 1, mode: 'idle', vis: false, x: 0, y: 0, view: '', busy: false, bx: null, carry: false, zT: 0 };
  const PD = () => kid.KD.pet;
  const sceneEl = () => { const v = curView(); return v === 'garden' ? document.querySelector('#v-garden #gScene') : v === 'kidroom' ? document.getElementById('kScene') : null; };
  const baseFy = () => curView() === 'garden' ? .87 : .8;
  function build() { const d = PD(); root.className = d ? d.type : ''; root.innerHTML = d ? SVGS[d.type] + '<div class="pname"></div>' : ''; if (d) root.querySelector('.pname').textContent = d.name; }
  const setMode = m => { S.mode = m; root.classList.toggle('walk', m === 'walk'); root.classList.toggle('sit', m === 'sit'); root.classList.toggle('sleep', m === 'sleep'); root.classList.toggle('play', m === 'play'); };
  const sound = () => { const d = PD(); if (!d) return; kid.kSpeak(pick(d.type === 'cat' ? ['مياو', 'مياااو'] : ['هوو هوو', 'وووف وووف']), true); };
  function react(kind) {
    const d = PD(); if (!d || !S.vis) return; if (S.mode === 'sleep') setMode('idle'); root.classList.add('hop'); setTimeout(() => root.classList.remove('hop'), 600);
    kid.fx(kind === 'pet' ? ['💗', '✨'] : ['💗'], 3, { at: { x: S.x, y: S.y - 52 } }); sound();
  }
  async function walkTo(fx, spd = .16) {
    if (!S.vis) return false; S.tfx = clamp01(fx); setMode('walk'); const t0 = Date.now();
    while (S.tfx !== null && S.vis && Date.now() - t0 < 12000) { S.spd = spd; await wait(120); }
    if (S.mode === 'walk') setMode('idle'); return true;
  }
  const clamp01 = v => Math.max(.06, Math.min(.94, v));
  async function brain() {
    for (;;) {
      await wait(rnd(2500, 6500));
      if (!PD() || !S.vis || S.busy) continue;
      const night = (typeof nightAmt === 'function' ? nightAmt(gHour()) : 0) > .85;
      if (S.mode === 'sleep') { if (!night && Math.random() < .3) setMode('idle'); else { kid.fx('💤', 1, { at: { x: S.x, y: S.y - 40 } }); continue; } }
      const r = Math.random();
      if (night && r < .5) setMode('sleep');
      else if (r < .5) await walkTo(S.fx + rnd(-.3, .3));
      else if (r < .68) { setMode('sit'); await wait(rnd(3000, 7000)); if (S.mode === 'sit') setMode('idle'); }
      else if (r < .8 && kid.K.vis) await walkTo((kid.K.x - (sceneEl() || { getBoundingClientRect: () => ({ left: 0, width: 1 }) }).getBoundingClientRect().left) / (sceneEl() || { getBoundingClientRect: () => ({ width: 1 }) }).getBoundingClientRect().width + (Math.random() < .5 ? -.12 : .12));
      else if (r < .9) { setMode('sit'); sound(); await wait(1500); setMode('idle'); }
    }
  }
  let last = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    const sc = sceneEl(), d = PD(), dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    const show = !!(sc && d && !document.hidden);
    if (!show) { if (S.vis) { S.vis = false; root.style.display = 'none'; } return; }
    const r = sc.getBoundingClientRect(); if (r.bottom < 80 || r.top > innerHeight - 60) { root.style.display = 'none'; S.vis = false; return; }
    if (!S.vis || S.view !== curView()) { S.vis = true; S.view = curView(); S.fx = rnd(.25, .75); S.tfx = null; if (S.mode === 'walk') setMode('idle'); build(); root.style.display = 'block'; }
    root.style.display = 'block';
    if (S.tfx !== null) { const dx = S.tfx - S.fx; if (Math.abs(dx) < .008) { S.tfx = null; } else { S.face = dx > 0 ? 1 : -1; S.fx += Math.sign(dx) * Math.min(Math.abs(dx), (S.spd || .16) * dt * (S.mode === 'walk' ? 1 : 0)); } }
    S.x = r.left + r.width * S.fx; S.y = r.top + r.height * baseFy();
    const w = Math.max(78, Math.min(118, r.width * .26)), k = w / 100;
    root.style.width = w + 'px'; root.style.height = (w * .7) + 'px';
    root.style.transform = `translate(${(S.x - w / 2).toFixed(1)}px,${(S.y - w * .66).toFixed(1)}px)`;
    root.firstElementChild && (root.firstElementChild.style.transform = `scaleX(${S.face})`);
    const kk = kid.K; root.style.zIndex = (S.y <= kk.y ? 30 : 32);
    if (S.carry) { ball.style.display = 'none'; } 
  }
  // لعبة الكرة: ترميها عسل والحيوان يركض ويجيبها
  async function fetchBall(x0, y0, dir) {
    if (!S.vis || S.busy) return false; const sc = sceneEl(), r = sc.getBoundingClientRect(); S.busy = true;
    const tx = Math.max(r.left + 30, Math.min(r.right - 30, x0 + dir * rnd(110, 170))), ty = S.y - 8;
    ball.style.display = 'block'; ball.style.left = '0'; ball.style.top = '0';
    const an = ball.animate([{ transform: `translate(${x0}px,${y0}px)` }, { transform: `translate(${(x0 + tx) / 2}px,${y0 - 90}px)` }, { transform: `translate(${tx}px,${ty}px)` }], { duration: 800, easing: 'ease-in', fill: 'forwards' });
    await an.finished.catch(() => { }); const bfx = (tx - r.left) / r.width;
    if (S.mode === 'sleep') setMode('idle'); await walkTo(bfx, .34);
    ball.style.display = 'none'; S.carry = true; setMode('walk');
    const hx = (x0 - r.left) / r.width; await walkTo(hx - dir * .1, .3);
    S.carry = false; ball.style.transform = `translate(${x0 - dir * 36}px,${ty}px)`; ball.style.display = 'block'; sound(); setMode('idle'); S.busy = false;
    setTimeout(() => { ball.style.display = 'none'; }, 3500); return true;
  }
  // اختيار الحيوان وتسميته
  function chooser(force) {
    if (document.getElementById('kPetPick')) return;
    const box = document.createElement('div'); box.id = 'kPetPick';
    box.innerHTML = `<div class="kpp"><h3>🐾 ${esc(kid.KD.name)} تبي حيوان أليف!</h3><p>اختاروا لها قطة أو جرو صغير، تلعب وياه بالحديقة والغرفة</p><div class="kppr"><button type="button" data-p="cat"><span>🐱</span>قطة</button><button type="button" data-p="dog"><span>🐶</span>جرو</button></div><input id="kppN" maxlength="14" placeholder="اسمه"><div class="kppb"><button type="button" class="btn" id="kppOk">تمّ 💗</button><button type="button" class="btn ghost" id="kppNo">${PD() ? 'إلغاء' : 'لاحقاً'}</button></div></div>`;
    document.body.appendChild(box); let type = (PD() || {}).type || 'cat'; const inp = box.querySelector('#kppN'), sel = () => { box.querySelectorAll('[data-p]').forEach(b => b.classList.toggle('on', b.dataset.p === type)); if (!inp.dataset.t) inp.value = type === 'cat' ? 'بسبوسة' : 'لولو'; };
    if (PD()) { inp.value = PD().name; inp.dataset.t = 1; } sel();
    box.onclick = e => {
      const b = e.target.closest('[data-p]'); if (b) { type = b.dataset.p; sel(); return; }
      if (e.target.id === 'kppNo' || e.target === box) { kid.KD.petAsked = Date.now(); kid.saveK(); box.remove(); return; }
      if (e.target.id === 'kppOk') { kid.KD.pet = { type, name: (inp.value.trim() || (type === 'cat' ? 'بسبوسة' : 'لولو')).slice(0, 14) }; kid.KD.petAsked = Date.now(); kid.saveK(); box.remove(); S.vis = false; build(); kid.pushMoment && kid.pushMoment('صار عند ' + kid.KD.name + ' ' + (type === 'cat' ? 'قطة' : 'جرو') + ' اسمه ' + kid.KD.pet.name + ' 🐾'); kid.say('واااو! ' + kid.KD.pet.name + '! 😍', 3000); }
    };
    inp.oninput = () => { inp.dataset.t = 1; };
  }
  let pressT = 0;
  root.addEventListener('pointerdown', () => { pressT = setTimeout(() => { pressT = 0; chooser(true); }, 700); });
  root.addEventListener('pointerup', () => { if (pressT) { clearTimeout(pressT); pressT = 0; react('pet'); const n = root.querySelector('.pname'); if (n) { n.classList.add('on'); setTimeout(() => n.classList.remove('on'), 1800); } kid.petVisit && kid.petVisit(); } });
  root.addEventListener('pointercancel', () => { clearTimeout(pressT); pressT = 0; });
  setInterval(() => { const d = PD(), k = kid.KD; if (!d && !k.petAsked && sceneEl() && curView() === 'garden' && !k.pet) { if (!k._pa) { k._pa = setTimeout(() => { k._pa = 0; if (!PD() && curView() === 'garden') chooser(); }, 4000); } } }, 2000);
  requestAnimationFrame(frame); brain();
  return { on: () => S.vis && !!PD() && S.mode !== 'sleep', pos: () => ({ x: S.x, y: S.y }), react, fetchBall, name: () => (PD() || {}).name || '', type: () => (PD() || {}).type, chooser };
})();
