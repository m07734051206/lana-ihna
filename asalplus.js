/* عسل بلس: ديكور المنزل + ألعاب ذاكرة + مزرعة الحديقة + صيد الفراشات */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ls = { g(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, s(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const toast = m => { try { window.toast ? window.toast(m) : 0; } catch (e) { } };
  const say = t => { try { window.kid && kid.say(t, 3200); } catch (e) { } };
  const S = ls.g('lana_astars', 0), ST = { n: S };
  const addStars = n => { ST.n += n; ls.s('lana_astars', ST.n); document.querySelectorAll('.ap-stars').forEach(e => e.textContent = '⭐ ' + ST.n); };

  /* ---------- المنزل ---------- */
  const ROOMS = { living: { n: '🛋️ المعيشة', bg: 'linear-gradient(#3b2a5a,#241538)', it: ['🛋️', '🖼️', '🪴', '🕯️', '📺'] }, bed: { n: '🛏️ النوم', bg: 'linear-gradient(#2a3a6a,#1a2145)', it: ['🛏️', '🧸', '🌙', '📚', '🪞'] }, play: { n: '🎨 اللعب', bg: 'linear-gradient(#6a3a5a,#3b1f3a)', it: ['🎹', '🚂', '🪁', '🧩', '🎨'] }, kitchen: { n: '🍳 المطبخ', bg: 'linear-gradient(#4a5a3a,#2a3320)', it: ['🍎', '🥛', '🧁', '🍯', '🫖'] } };
  const H = ls.g('lana_house', { room: 'living', on: {} });
  function houseCard() {
    if ($('apHouse')) return;
    const sc = $('kScene'); if (!sc) return;
    const c = document.createElement('div'); c.className = 'glass kpad ap-card'; c.id = 'apHouse';
    c.innerHTML = '<div class="row" style="justify-content:space-between"><div class="eyebrow">ديكور منزل عسل 🏡</div><b class="ap-stars">⭐ ' + ST.n + '</b></div><div class="ap-tabs" id="apRt"></div><div class="ap-items" id="apIt"></div><div class="ap-games"><button type="button" class="btn sm" id="apMem">🧠 لعبة الذاكرة</button><button type="button" class="btn sm ghost" id="apLight">💡 الإضاءة: تلقائي</button></div><div id="apGame"></div>';
    sc.parentNode.insertBefore(c, sc.nextSibling);
    const lay = document.createElement('div'); lay.id = 'apDec'; sc.appendChild(lay);
    c.onclick = e => {
      const r = e.target.closest('[data-r]'); if (r) { H.room = r.dataset.r; ls.s('lana_house', H); paintHouse(); return; }
      const it = e.target.closest('[data-i]'); if (it) { const k = H.room + it.dataset.i; if (H.on[k]) delete H.on[k]; else { H.on[k] = 1; addStars(1); say('شكراً على الديكور 💕'); } ls.s('lana_house', H); paintHouse(); return; }
      if (e.target.closest('#apMem')) memory();
      if (e.target.closest('#apLight')) { const m = (ls.g('lana_light', 0) + 1) % 3; ls.s('lana_light', m); paintHouse(); }
    };
    paintHouse();
  }
  function paintHouse() {
    const R = ROOMS[H.room]; $('apRt').innerHTML = Object.keys(ROOMS).map(k => `<button type="button" data-r="${k}" class="${k === H.room ? 'on' : ''}">${ROOMS[k].n}</button>`).join('');
    $('apIt').innerHTML = R.it.map((e, i) => `<button type="button" data-i="${i}" class="${H.on[H.room + i] ? 'on' : ''}">${e}</button>`).join('');
    const lay = $('apDec'); lay.style.background = R.bg;
    lay.innerHTML = R.it.map((e, i) => H.on[H.room + i] ? `<i style="left:${8 + i * 18}%;bottom:${i % 2 ? 6 : 14}%">${e}</i>` : '').join('');
    const m = ls.g('lana_light', 0), h = new Date().getHours(), night = m === 1 ? true : m === 2 ? false : (h >= 19 || h < 6);
    lay.classList.toggle('night', night); $('apLight').textContent = '💡 الإضاءة: ' + ['تلقائي', 'ليل', 'نهار'][m];
  }
  /* لعبة الذاكرة */
  function memory() {
    const box = $('apGame'), E = ['🍓', '🐱', '🌻', '🦋', '🎈', '🍭'], cards = E.concat(E).sort(() => Math.random() - .5);
    let first = null, lock = false, done = 0, mv = 0;
    box.innerHTML = '<div class="ap-mem">' + cards.map((e, i) => `<button type="button" data-c="${i}">❓</button>`).join('') + '</div><small id="apMv">الحركات: 0</small>';
    box.onclick = ev => {
      const b = ev.target.closest('[data-c]'); if (!b || lock || b.classList.contains('ok') || b === first) return;
      b.textContent = cards[b.dataset.c]; b.classList.add('up');
      if (!first) { first = b; return; }
      mv++; $('apMv').textContent = 'الحركات: ' + mv;
      if (cards[first.dataset.c] === cards[b.dataset.c]) { first.classList.add('ok'); b.classList.add('ok'); first = null; if (++done === 6) { const g = mv <= 9 ? 5 : mv <= 14 ? 3 : 1; addStars(g); say('برافو! ربحنا ' + g + ' نجوم ⭐'); } }
      else { lock = true; const a = first; first = null; setTimeout(() => { a.textContent = '❓'; b.textContent = '❓'; a.classList.remove('up'); b.classList.remove('up'); lock = false; }, 650); }
    };
  }

  /* ---------- الحديقة: المزرعة ---------- */
  const CROPS = { c: ['🥕', 'جزر', 120e3], s: ['🍓', 'فراولة', 240e3], f: ['🌻', 'دوّار الشمس', 360e3], t: ['🍅', 'طماطم', 180e3], k: ['🌽', 'ذرة', 300e3] };
  const F = ls.g('lana_farm', { plots: [null, null, null, null, null, null], inv: {}, fish: 0 });
  const save = () => ls.s('lana_farm', F);
  function farmCard() {
    if ($('apFarm')) return; const sc = $('agScene'); if (!sc) return;
    const c = document.createElement('div'); c.className = 'glass kpad ap-card'; c.id = 'apFarm';
    c.innerHTML = '<div class="row" style="justify-content:space-between"><div class="eyebrow">مزرعة عسل 🌱</div><b class="ap-stars">⭐ ' + ST.n + '</b></div><div class="ap-seeds" id="apSeeds"></div><div class="ap-plots" id="apPlots"></div><div id="apInv" class="ap-inv"></div><div class="ap-games"><button type="button" class="btn sm" id="apFish">🐟 أطعمي السمك</button><button type="button" class="btn sm ghost" id="apBf">🦋 صيد الفراشات</button></div>';
    sc.parentNode.insertBefore(c, sc.nextSibling);
    let seed = 'c';
    c.onclick = e => {
      const s = e.target.closest('[data-s]'); if (s) { seed = s.dataset.s; paintFarm(seed); return; }
      const p = e.target.closest('[data-p]'); if (p) { plot(+p.dataset.p, seed); return; }
      if (e.target.closest('#apFish')) { const n = Date.now(); if (F.fishT && n - F.fishT < 3600e3) { toast('السمك شبعان، ارجعي بعد شوي 🐟'); return; } F.fishT = n; save(); addStars(2); say('السمك فرحان! 🐟'); }
      if (e.target.closest('#apBf')) butterflies();
    };
    paintFarm(seed); setInterval(() => { if ($('apFarm') && $('apFarm').offsetParent) paintFarm(seed); }, 5000);
  }
  function plot(i, seed) {
    const p = F.plots[i], now = Date.now();
    if (!p) { F.plots[i] = { c: seed, t: now, w: 0 }; save(); paintFarm(seed); return; }
    const need = CROPS[p.c][2] * (p.w ? .6 : 1), ready = now - p.t >= need;
    if (ready) { F.inv[p.c] = (F.inv[p.c] || 0) + 1; F.plots[i] = null; save(); addStars(2); say('حصاد حلو ' + CROPS[p.c][0]); }
    else if (!p.w) { p.w = 1; p.t = p.t - 0; save(); toast('سقيتها 💧 تنمو أسرع'); }
    else toast('لسا تكبر… شوي صبر 🌱');
    paintFarm(seed);
  }
  function paintFarm(seed) {
    const now = Date.now();
    $('apSeeds').innerHTML = Object.keys(CROPS).map(k => `<button type="button" data-s="${k}" class="${k === seed ? 'on' : ''}">${CROPS[k][0]}<small>${CROPS[k][1]}</small></button>`).join('');
    $('apPlots').innerHTML = F.plots.map((p, i) => { if (!p) return `<button type="button" data-p="${i}" class="empty">＋</button>`; const need = CROPS[p.c][2] * (p.w ? .6 : 1), r = Math.min(1, (now - p.t) / need); return `<button type="button" data-p="${i}" class="${r >= 1 ? 'rdy' : ''}"><b>${r >= 1 ? CROPS[p.c][0] : r > .5 ? '🌿' : '🌱'}</b><i style="width:${Math.round(r * 100)}%"></i></button>`; }).join('');
    const inv = Object.keys(F.inv).filter(k => F.inv[k]); $('apInv').innerHTML = inv.length ? 'المحصول: ' + inv.map(k => CROPS[k][0] + '×' + F.inv[k]).join(' ') : '<small>المحصول يظهر هنا بعد الحصاد</small>';
  }
  /* صيد الفراشات */
  function butterflies() {
    const sc = $('agScene'); if (!sc || sc.querySelector('.ap-bfx')) return; let n = 0; const tot = 5;
    toast('اضغطي الفراشات! 🦋'); const arr = [];
    for (let i = 0; i < tot; i++) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ap-bfx'; b.textContent = '🦋'; b.style.left = (10 + Math.random() * 75) + '%'; b.style.top = (10 + Math.random() * 55) + '%'; b.style.animationDelay = (Math.random() * -4) + 's';
      b.onclick = () => { b.remove(); if (++n === tot) { addStars(4); say('مسكنا كل الفراشات! 🦋'); } };
      sc.appendChild(b); arr.push(b);
    }
    setTimeout(() => arr.forEach(b => b.remove()), 20000);
  }

  /* ---------- ربط بالصفحات ---------- */
  let last = '';
  setInterval(() => {
    const v = document.querySelector('.view.on'); const id = v ? v.id : ''; if (id === last) return; last = id;
    if (id === 'v-kidroom') houseCard(); if (id === 'v-asalgarden') setTimeout(farmCard, 50);
  }, 600);
  window.asalPlus = { addStars };
})();
