/* الألعاب — مركز ألعاب قمران (إكس-أو + ذاكرة، والمزيد قريباً) */
window.games = (function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CARDS = [['xo', '❌⭕', 'إكس – أو', 'ضد الكمبيوتر', '255,120,170', 1], ['mem', '🧠', 'لعبة الذاكرة', 'اقلب الأوراق وطابقها', '95,208,255', 1], ['snake', '🐍', 'الثعبان', 'قريباً', '120,230,160', 0], ['quiz', '❓', 'تحدّي الأسئلة', 'قريباً', '255,210,100', 0], ['duel', '⚔️', 'تحدٍّ مع صديق', 'قريباً', '190,140,255', 0], ['puz', '🧩', 'الأحجية', 'قريباً', '255,160,100', 0]];
  let st = null;
  function render() {
    const r = $('gmRoot'); if (!r) return; st = null;
    r.innerHTML = `<div class="gm-hero"><div class="gm-orb">🎮</div><div><b>ركن الألعاب</b><small>ألعاب خفيفة ونظيفة… والمزيد في الطريق</small></div></div>
    <div class="gm-grid">${CARDS.map(c => `<button type="button" class="gm-c${c[5] ? '' : ' soon'}" data-g="${c[0]}" style="--t:${c[4]}"><span class="gm-ic">${c[1]}</span><b>${c[2]}</b><small>${c[3]}</small>${c[5] ? '<i>العب ▶</i>' : '<i class="s">🔒 قريباً</i>'}</button>`).join('')}</div>`;
    r.onclick = e => { const b = e.target.closest('[data-g]'); if (!b || b.classList.contains('soon')) { if (b) try { toast('هذه اللعبة قادمة قريباً ✨'); } catch (x) { } return; } b.dataset.g === 'xo' ? xo() : mem(); };
  }
  const back = '<button type="button" class="btn ghost gm-bk" data-bk>‹ الألعاب</button>';
  function shell(title, body) { const r = $('gmRoot'); r.innerHTML = `<div class="gm-top">${back}<b>${title}</b></div>${body}`; const o = r.onclick; r.onclick = e => { if (e.target.closest('[data-bk]')) return render(); }; }
  /* ---- إكس أو ---- */
  const WL = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const win = b => { for (const l of WL) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return l; return null; };
  function best(b) {
    const e = b.map((v, i) => v ? -1 : i).filter(i => i >= 0);
    for (const p of ['O', 'X']) for (const i of e) { const t = b.slice(); t[i] = p; if (win(t)) return i; }
    if (!b[4]) return 4; const c = [0, 2, 6, 8].filter(i => !b[i]); if (c.length && Math.random() < .8) return c[Math.floor(Math.random() * c.length)];
    return e[Math.floor(Math.random() * e.length)];
  }
  function xo() {
    st = { b: Array(9).fill(''), w: 0, l: 0, d: 0, over: false };
    shell('❌⭕ إكس – أو', `<div class="gm-score" id="gmSc"></div><div class="gm-xo" id="gmXo"></div><p class="gm-msg" id="gmMsg">دورك — أنت ❌</p><button type="button" class="btn" id="gmAg">جولة جديدة</button>`);
    const paint = () => {
      const w = win(st.b); $('gmXo').innerHTML = st.b.map((v, i) => `<button type="button" data-c="${i}" class="${v ? 'f ' + v : ''}${w && w.includes(i) ? ' win' : ''}">${v === 'X' ? '❌' : v === 'O' ? '⭕' : ''}</button>`).join('');
      $('gmSc').innerHTML = `<span>🏆 ${st.w}</span><span>🤝 ${st.d}</span><span>💔 ${st.l}</span>`;
    };
    const end = () => { const w = win(st.b); if (w) { st.over = true; if (st.b[w[0]] === 'X') { st.w++; $('gmMsg').textContent = '🎉 فزت!'; } else { st.l++; $('gmMsg').textContent = '😅 فاز الكمبيوتر'; } return true; } if (st.b.every(Boolean)) { st.over = true; st.d++; $('gmMsg').textContent = '🤝 تعادل'; return true; } return false; };
    $('gmXo').onclick = e => { const b = e.target.closest('[data-c]'); if (!b || st.over) return; const i = +b.dataset.c; if (st.b[i]) return; st.b[i] = 'X'; if (!end()) { const j = best(st.b); st.b[j] = 'O'; if (!end()) $('gmMsg').textContent = 'دورك — أنت ❌'; } paint(); };
    $('gmAg').onclick = () => { st.b = Array(9).fill(''); st.over = false; $('gmMsg').textContent = 'دورك — أنت ❌'; paint(); };
    paint();
  }
  /* ---- ذاكرة ---- */
  function mem() {
    const ic = ['🌙', '⭐', '💖', '🌸', '🦋', '🍓', '🎈', '🔥'], deck = ic.concat(ic).sort(() => Math.random() - .5);
    st = { d: deck, open: [], done: new Set(), mv: 0, lock: false };
    shell('🧠 لعبة الذاكرة', `<div class="gm-score"><span id="gmMv">الحركات: 0</span></div><div class="gm-mem" id="gmMem"></div><p class="gm-msg" id="gmMsg"></p><button type="button" class="btn" id="gmAg">لعبة جديدة</button>`);
    const paint = () => { $('gmMem').innerHTML = st.d.map((v, i) => { const on = st.open.includes(i) || st.done.has(i); return `<button type="button" data-c="${i}" class="${on ? 'f' : ''}${st.done.has(i) ? ' ok' : ''}"><span>${on ? v : '🌙'}</span></button>`; }).join(''); $('gmMv').textContent = 'الحركات: ' + st.mv; };
    $('gmMem').onclick = e => {
      const b = e.target.closest('[data-c]'); if (!b || st.lock) return; const i = +b.dataset.c; if (st.open.includes(i) || st.done.has(i)) return;
      st.open.push(i); paint();
      if (st.open.length === 2) { st.mv++; const [a, c] = st.open; if (st.d[a] === st.d[c]) { st.done.add(a); st.done.add(c); st.open = []; paint(); if (st.done.size === st.d.length) $('gmMsg').textContent = '🎉 أحسنت! أنهيتها في ' + st.mv + ' حركة'; } else { st.lock = true; setTimeout(() => { st.open = []; st.lock = false; paint(); }, 800); } }
    };
    $('gmAg').onclick = mem; paint();
  }
  return { render };
})();
