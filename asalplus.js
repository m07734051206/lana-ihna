/* عسل بلس: ديكور المنزل + لعبة الذاكرة */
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
    const lay = $('apDec'); 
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

  /* ---------- ربط بالصفحات ---------- */
  let last = '';
  setInterval(() => {
    const v = document.querySelector('.view.on'); const id = v ? v.id : ''; if (id === last) return; last = id;
    if (id === 'v-kidroom') houseCard();
  }, 600);
  window.asalPlus = { addStars };
})();
