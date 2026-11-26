/* الألعاب — مركز ألعاب قمران: إكس-أو + لودو بشاشة كاملة، دردشة، ملصقات متحركة، ومكالمة صوتية */
window.games = (function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const say = m => { try { toast(m); } catch (e) { } };
  const tk = () => { try { return getToken(); } catch (e) { return ''; } };
  async function api(p, body) { try { const r = await fetch(p, body ? { method: 'POST', headers: { authorization: 'Bearer ' + tk(), 'content-type': 'application/json' }, body: JSON.stringify(body) } : { headers: { authorization: 'Bearer ' + tk() } }); let j = null; try { j = await r.json(); } catch (e) { } return { ok: r.ok, s: r.status, j }; } catch (e) { return { ok: false, s: 0, j: null }; } }
  const CARDS = [['xo', '❌⭕', 'إكس – أو', 'جهاز · صديق · أونلاين', '255,120,170', 1], ['ludo', '🎲', 'لودو', 'حتى 4 لاعبين', '255,190,80', 1], ['mem', '🧠', 'لعبة الذاكرة', 'اقلب الأوراق وطابقها', '95,208,255', 1], ['snake', '🐍', 'الثعبان', 'قريباً', '120,230,160', 0], ['quiz', '❓', 'تحدّي الأسئلة', 'قريباً', '255,210,100', 0], ['puz', '🧩', 'الأحجية', 'قريباً', '255,160,100', 0]];
  let S = null, timers = [], poll = 0, xpoll = 0, hubPoll = 0, soundOn = true, AC = null;
  const V = { on: 0, muted: 0, pc: null, stream: null, q: [], bl: [], tm: [], talk: {}, pmute: 0, chain: Promise.resolve() };
  const clearT = () => { timers.forEach(clearTimeout); timers = []; [poll, xpoll, hubPoll].forEach(i => i && clearInterval(i)); poll = xpoll = hubPoll = 0; };
  const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; };
  function beep(f, d, type) { if (!soundOn) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.value = .06; g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d); o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + d); } catch (e) { } }
  const buzz = n => { try { navigator.vibrate && navigator.vibrate(n); } catch (e) { } };
  const root = () => $('gxFs') || $('gmRoot');
  const ini = (n, c) => `<span class="gx-av ini" style="${c ? `background:linear-gradient(135deg,${c[0]},${c[1]})` : ''}">${esc((n || '?').trim().charAt(0))}</span>`;
  const av = (id, n, c) => { try { if (id && window.people && people.avatar) return people.avatar(id, 'gx-av'); } catch (e) { } return ini(n, c); };
  const ic = d => `<svg class="gx-i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const MIC = '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>';
  const I = { mic: ic(MIC), off: ic(MIC + '<path d="M4 4l16 16"/>'), send: ic('<path d="M4 12L20 4l-5 16-3.5-6.5z"/>'), chat: ic('<path d="M4 5.5h16v11H10l-5 4v-4H4z"/>'), smile: ic('<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.2 4.2 0 0 0 7 0M9 9.5v.5M15 9.5v.5"/>'), snd: ic('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'), sndoff: ic('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>'), x: ic('<path d="M6 6l12 12M18 6L6 18"/>'), hang: ic('<path d="M3 13.5c5-5 13-5 18 0l-2.4 2.6-3.4-1.8v-2.6a9 9 0 0 0-6.4 0v2.6l-3.4 1.8z"/>'), flag: ic('<path d="M6 21V4M6 5h11l-2.5 4L17 13H6"/>') };
  const stkCats = () => (window.STKART2 || []).concat(window.STKART || []);
  const artSvg = id => { for (const c of stkCats()) for (const x of c[2]) if (x[0] === id) return x[1]; return ''; };

  /* ================= المركز ================= */
  function fsOff() { const f = $('gxFs'); if (f) f.remove(); document.body.classList.remove('gx-open'); }
  function render() {
    voiceOff(); fsOff(); clearT(); S = null;
    const r = $('gmRoot'); if (!r) return;
    r.innerHTML = `<div class="gm-hero"><div class="gm-orb">🎮</div><div><b>ركن الألعاب</b><small>العب مع الجهاز أو مع صديق أونلاين</small></div></div><div id="gxInv"></div>
    <div class="gm-grid">${CARDS.map(c => `<button type="button" class="gm-c${c[5] ? '' : ' soon'}" data-g="${c[0]}" style="--t:${c[4]}"><span class="gm-ic">${c[1]}</span><b>${c[2]}</b><small>${c[3]}</small>${c[5] ? '<i>العب ▶</i>' : '<i class="s">🔒 قريباً</i>'}</button>`).join('')}</div>`;
    r.onclick = e => {
      const a = e.target.closest('[data-inv]'); if (a) return invAct(a.dataset.inv, a.dataset.id);
      const b = e.target.closest('[data-g]'); if (!b) return; if (b.classList.contains('soon')) return say('هذه اللعبة قادمة قريباً ✨');
      const g = b.dataset.g; g === 'mem' ? mem() : picker(g);
    };
    loadInv(); hubPoll = setInterval(() => { const r2 = $('gmRoot'); if (!r2 || S || !r2.querySelector('#gxInv')) { clearInterval(hubPoll); hubPoll = 0; return; } if (r2.offsetParent !== null) loadInv(); }, 5000);
  }
  async function loadInv() {
    const { ok, j } = await api('/api/gm/inbox'); const box = $('gxInv'); if (!box || !ok || !j) return;
    box.innerHTML = (j.rooms || []).map(m => {
      const opp = m.names[1 - m.pi], g = m.game === 'ludo' ? '🎲 لودو' : '❌⭕ إكس – أو';
      if (m.status === 'invite' && m.pi === 1) return `<div class="gx-inv"><span class="gx-ib">📨</span><div><b>${esc(opp)} يدعوك للعب</b><small>${g}</small></div><button class="btn" data-inv="yes" data-id="${m.id}">قبول</button><button class="btn ghost" data-inv="no" data-id="${m.id}">رفض</button></div>`;
      if (m.status === 'invite') return `<div class="gx-inv wait"><span class="gx-ib">⏳</span><div><b>بانتظار ${esc(opp)}</b><small>${g}</small></div><button class="btn ghost" data-inv="open" data-id="${m.id}">فتح</button><button class="btn ghost" data-inv="x" data-id="${m.id}">إلغاء</button></div>`;
      return `<div class="gx-inv live"><span class="gx-ib">🟢</span><div><b>مباراة جارية مع ${esc(opp)}</b><small>${g}</small></div><button class="btn" data-inv="open" data-id="${m.id}">متابعة</button></div>`;
    }).join('');
  }
  async function invAct(a, id) {
    if (a === 'yes' || a === 'no') { const { ok, j } = await api('/api/gm/join', { id, accept: a === 'yes' }); if (!ok) return say('تعذّر — ربما انتهت الدعوة'); if (a === 'yes') return openRoom(j.room); return loadInv(); }
    if (a === 'x') { await api('/api/gm/act', { id, a: 'leave' }); return loadInv(); }
    const { ok, j } = await api('/api/gm/get?id=' + id + '&v=0'); if (ok && j && j.room) openRoom(j.room); else say('تعذّر الفتح');
  }

  /* ============ اختيار الوضع ============ */
  const back = '<button type="button" class="btn ghost gm-bk" data-bk>‹ الألعاب</button>';
  function shell(title, body, full) {
    if (!full) { fsOff(); const r = $('gmRoot'); r.innerHTML = `<div class="gm-top">${back}<b>${title}</b></div>${body}`; r.onclick = e => { if (e.target.closest('[data-bk]')) { leave(); render(); } }; return; }
    let fs = $('gxFs'); if (!fs) { fs = document.createElement('div'); fs.id = 'gxFs'; document.body.appendChild(fs); document.body.classList.add('gx-open'); }
    const online = S && S.mode === 'online';
    fs.innerHTML = `<div class="gx-tb"><button type="button" class="gx-x" data-bk aria-label="خروج">${I.x}</button><b>${title}</b><button type="button" class="gx-snd" id="gxSnd">${soundOn ? I.snd : I.sndoff}</button></div>
      <div class="gx-stage" id="gxStage">${body}</div>
      <div class="gx-dock"><button type="button" class="gx-b" id="gxStk" aria-label="ملصقات">${I.smile}</button><div class="gx-in"><input id="gxTxt" maxlength="80" placeholder="اكتب رسالة…" autocomplete="off"><button type="button" id="gxSend" aria-label="إرسال">${I.send}</button></div>${online ? `<button type="button" class="gx-b gx-mic" id="gxMic" aria-label="الصوت"><span>${I.mic}</span></button><button type="button" class="gx-b gx-hang" id="gxHang" hidden aria-label="إنهاء الصوت">${I.hang}</button>` : ''}<button type="button" class="gx-b" id="gxChat" aria-label="الدردشة">${I.chat}<i id="gxBadge" hidden></i></button></div><div class="gx-float" id="gxFl"></div>`;
    fs.onclick = e => {
      if (e.target.closest('[data-bk]')) { if (S && S.mode === 'online' && S.room && S.room.status === 'live' && !confirm('الخروج ينهي المباراة. تخرج؟')) return; leave(); render(); return; }
      const s = e.target.closest('#gxSnd'); if (s) { soundOn = !soundOn; s.innerHTML = soundOn ? I.snd : I.sndoff; return; }
      if (e.target.closest('#gxStk')) return sheet('stk'); if (e.target.closest('#gxChat')) return sheet('chat');
      if (e.target.closest('#gxSend')) return sendTxt(); if (e.target.closest('#gxMic')) return micTap(); if (e.target.closest('#gxHang')) return voiceOff();
      const sid = e.target.closest('[data-sid]'); if (sid) { sendMsg('s', sid.dataset.sid); return closeSheet(); }
      const ct = e.target.closest('[data-ct]'); if (ct) { S.cat = +ct.dataset.ct; return paintSheet(); }
      const tb = e.target.closest('[data-st]'); if (tb) { $('gxSh').dataset.tab = tb.dataset.st; return paintSheet(); }
      if (e.target.closest('[data-shx]') || e.target.id === 'gxSh') return closeSheet();
    };
    const ti = $('gxTxt'); ti.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); sendTxt(); } };
    micUI();
  }
  function leave() { voiceOff(); if (S && S.mode === 'online' && S.room && (S.room.status === 'live' || S.room.status === 'invite')) api('/api/gm/act', { id: S.room.id, a: 'leave' }); }
  function picker(g) {
    clearT(); const isX = g === 'xo', o = { mode: 'ai', lvl: 'mid', n: 3, pl: 2 };
    shell(isX ? '❌⭕ إكس – أو' : '🎲 لودو', `<div class="gx-pk"><h4>كيف تريد اللعب؟</h4>
      <div class="gx-seg" data-k="mode"><button data-v="ai" class="on">🤖 ضد الجهاز</button><button data-v="local">👥 لاعبان على جهاز</button><button data-v="online">🌐 مع صديق أونلاين</button></div>
      <div id="gxOpt"></div><button type="button" class="btn gx-go" id="gxGo">ابدأ ▶</button><div id="gxFr"></div></div>`);
    const opts = () => {
      let h = '';
      if (isX) { h += `<h4>حجم اللوحة</h4><div class="gx-seg" data-k="n"><button data-v="3" class="${o.n === 3 ? 'on' : ''}">3×3 كلاسيكي</button><button data-v="5" class="${o.n === 5 ? 'on' : ''}">5×5 (4 متتالية)</button></div>`; if (o.mode === 'ai') h += `<h4>مستوى الذكاء</h4><div class="gx-seg" data-k="lvl"><button data-v="easy" class="${o.lvl === 'easy' ? 'on' : ''}">😊 سهل</button><button data-v="mid" class="${o.lvl === 'mid' ? 'on' : ''}">🙂 متوسط</button><button data-v="hard" class="${o.lvl === 'hard' ? 'on' : ''}">😈 لا يُهزم</button></div>`; }
      else if (o.mode !== 'online') h += `<h4>عدد اللاعبين</h4><div class="gx-seg" data-k="pl">${[2, 3, 4].map(n => `<button data-v="${n}" class="${o.pl === n ? 'on' : ''}">${n}</button>`).join('')}</div>`;
      else h += '<small class="gx-hint">لودو أونلاين للاعبين اثنين: أنت وصديقك. نرد واحد، و6 تعطي رمية إضافية.</small>';
      $('gxOpt').innerHTML = h; $('gxGo').textContent = o.mode === 'online' ? 'اختيار صديق ▶' : 'ابدأ ▶';
    }; opts();
    $('gmRoot').addEventListener('click', e => { const b = e.target.closest('.gx-seg button'); if (!b) return; const k = b.parentElement.dataset.k; o[k] = k === 'mode' || k === 'lvl' ? b.dataset.v : +b.dataset.v; b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); if (k === 'mode') { $('gxFr').innerHTML = ''; opts(); } });
    $('gxGo').onclick = () => { if (o.mode === 'online') return friendList(g, o.n); if (isX) startXo(o.mode, o.n, o.lvl); else startLudo(o.mode, o.pl); };
  }
  async function friendList(g, n) {
    const box = $('gxFr'); box.innerHTML = '<p class="gx-ld">جارٍ تحميل أصدقائك…</p>'; const { ok, j } = await api('/api/friends');
    if (!ok || !j) { box.innerHTML = '<p class="gx-ld">تعذّر تحميل الأصدقاء</p>'; return; }
    const now = j.now || Date.now(), fr = (j.friends || []).slice().sort((a, b) => (b.pres || 0) - (a.pres || 0));
    if (!fr.length) { box.innerHTML = '<p class="gx-ld">ما عندك أصدقاء بعد — أضف صديقاً من تبويب الأصدقاء</p>'; return; }
    box.innerHTML = '<h4>اختر صديقاً لدعوته</h4>' + fr.map(f => { const on = now - (f.pres || 0) < 120000; return `<button type="button" class="gx-fr" data-f="${f.id}">${av(f.id, f.name)}<b>${esc(f.name)}</b><small class="${on ? 'on' : ''}">${on ? '● متصل الآن' : 'غير متصل'}</small><i>دعوة ✉</i></button>`; }).join('');
    box.onclick = async e => { const b = e.target.closest('[data-f]'); if (!b) return; b.disabled = true; const r = await api('/api/gm/new', { game: g, to: b.dataset.f, n }); if (!r.ok || !r.j) { b.disabled = false; return say(r.j && r.j.error === 'not_friends' ? 'لستما صديقين' : 'تعذّر إرسال الدعوة'); } say('تم إرسال الدعوة ✉'); openRoom(r.j.room); };
  }

  /* ============ غرفة أونلاين ============ */
  function openRoom(room) {
    clearT(); S = { mode: 'online', room, pi: room.pi || 0, game: room.game, names: room.names, log: [], xc: 0, xs: 0, unread: 0, cat: 0 };
    if (room.status === 'invite') waitScreen(); else enterGame();
    poll = setInterval(async () => {
      if (!S || S.mode !== 'online') return; const r = await api('/api/gm/get?id=' + S.room.id + '&v=' + S.room.v); if (!r.ok || !r.j || r.j.same || !r.j.room) { if (r.s === 404) { clearT(); say('انتهت المباراة'); render(); } return; }
      const was = S.room.status; S.room = r.j.room;
      if (was === 'invite' && S.room.status === 'live') { say('قبل الدعوة — ابدأ! 🎮'); return enterGame(); }
      if (S.room.status === 'declined') { clearT(); say('رفض الدعوة'); return render(); }
      if (S.room.status === 'ended') { endNote(); return; }
      if (S.sync) S.sync(S.room.st);
    }, 1200);
    xpoll = setInterval(xTick, 800);
  }
  async function xTick() {
    if (!S || S.mode !== 'online' || !S.room || S.room.status !== 'live') return;
    const r = await api('/api/gm/x?id=' + S.room.id + '&c=' + S.xc + '&s=' + S.xs); if (!r.ok || !r.j || !S) return;
    (r.j.chat || []).forEach(m => { S.xc = Math.max(S.xc, m.n); onMsg(1 - S.pi, m.k, m.v); });
    (r.j.sigs || []).forEach(m => { S.xs = Math.max(S.xs, m.n); let o = null; try { o = JSON.parse(m.m); } catch (e) { } if (o) sigIn(o); });
  }
  function waitScreen() { shell(S.game === 'ludo' ? '🎲 لودو' : '❌⭕ إكس – أو', `<div class="gx-wait"><div class="gx-pulse">⏳</div><b>بانتظار ${esc(S.names[1])}…</b><small>وصلته الدعوة، وستبدأ المباراة تلقائياً عند القبول</small><button class="btn ghost" id="gxCx">إلغاء الدعوة</button></div>`); $('gxCx').onclick = async () => { await api('/api/gm/act', { id: S.room.id, a: 'leave' }); render(); }; }
  function endNote() { clearT(); voiceOff(); const q = S && S.room.quit, you = S && S.pi === q; const r = root(); const n = document.createElement('div'); n.className = 'gx-over'; n.innerHTML = `<div><span>${you ? '🏳️' : '👋'}</span><b>${you ? 'أنهيت المباراة' : esc(S.names[q] || 'اللاعب الآخر') + ' غادر المباراة'}</b><button class="btn" id="gxBk">رجوع</button></div>`; r.appendChild(n); $('gxBk').onclick = () => render(); }
  function enterGame() { S.game === 'ludo' ? ludoUI() : xoUI(); }
  function startXo(mode, n, lvl) { clearT(); S = { mode, game: 'xo', st: GM.xo.init(n), lvl, pi: 0, log: [], cat: 0, names: mode === 'ai' ? ['أنت', 'الجهاز'] : ['اللاعب 1', 'اللاعب 2'] }; xoUI(); }
  function startLudo(mode, pl) { clearT(); const seats = pl === 2 ? [0, 2] : pl === 3 ? [0, 1, 2] : [0, 1, 2, 3]; S = { mode, game: 'ludo', st: GM.ludo.init(seats, 1), pi: 0, log: [], cat: 0, names: mode === 'ai' ? ['أنت', 'الجهاز 1', 'الجهاز 2', 'الجهاز 3'] : ['اللاعب 1', 'اللاعب 2', 'اللاعب 3', 'اللاعب 4'] }; ludoUI(); }

  /* ============ الدردشة والملصقات ============ */
  const myU = () => S && S.mode === 'online' ? S.pi : 0;
  const whoName = u => S ? (S.mode === 'online' ? S.names[u] : (S.names[u] || '')) : '';
  function sendTxt() { const i = $('gxTxt'); const v = (i.value || '').trim().slice(0, 80); if (!v) return; i.value = ''; sendMsg('t', v); }
  function sendMsg(k, v) {
    if (!S) return; onMsg(myU(), k, v, 1);
    if (S.mode === 'online' && S.room) api('/api/gm/x', { id: S.room.id, chat: { k, v } });
    else if (S.mode === 'ai' && Math.random() < .7) later(() => { if (!S) return; const c = stkCats()[0]; const pick = c ? c[2][Math.floor(Math.random() * Math.min(10, c[2].length))][0] : null; if (pick) onMsg(1, 's', pick); }, 900 + Math.random() * 900);
  }
  function onMsg(u, k, v, mine) {
    if (!S) return; S.log.push({ u, k, v, t: Date.now() }); if (S.log.length > 60) S.log.shift();
    const fl = $('gxFl'), fs = $('gxFs'); if (fl && fs) {
      const pn = fs.querySelector('[data-pi="' + u + '"]'), fr = fs.getBoundingClientRect(), a = pn && (pn.querySelector('.gx-ava') || pn);
      let x = fr.width / 2, y = fr.height * .3, low = 0; if (a) { const r = a.getBoundingClientRect(); x = r.left + r.width / 2 - fr.left; y = r.top + r.height / 2 - fr.top; low = y > fr.height * .5; }
      x = Math.min(fr.width - 70, Math.max(70, x));
      const d = document.createElement('div'); d.className = 'gx-fm ' + (k === 's' ? 'st' : 'tx') + (low ? ' low' : '') + (mine ? ' me' : ''); d.style.left = x + 'px'; d.style.top = y + 'px';
      d.innerHTML = k === 's' ? `<div class="gx-fsv">${artSvg(v) || '🎟'}</div>` : `<span>${esc(v)}</span>`; fl.appendChild(d); if (a) { a.classList.add('react'); setTimeout(() => a.classList.remove('react'), 1800); } setTimeout(() => d.remove(), k === 's' ? 3600 : 4200);
    }
    if (!mine) { beep(k === 's' ? 700 : 560, .08, 'triangle'); const sh = $('gxSh'); if (!sh || !sh.classList.contains('open') || sh.dataset.tab !== 'chat') { S.unread = (S.unread || 0) + 1; badge(); } else paintSheet(); } else if ($('gxSh')) paintSheet();
  }
  function badge() { const b = $('gxBadge'); if (!b) return; b.hidden = !S.unread; b.textContent = S.unread > 9 ? '9+' : S.unread; }
  function sheet(tab) {
    const fs = $('gxFs'); if (!fs) return; let sh = $('gxSh'); if (!sh) { sh = document.createElement('div'); sh.id = 'gxSh'; sh.className = 'gx-sh'; fs.appendChild(sh); }
    sh.dataset.tab = tab; paintSheet(); requestAnimationFrame(() => sh.classList.add('open')); if (tab === 'chat') { S.unread = 0; badge(); }
  }
  function closeSheet() { const sh = $('gxSh'); if (!sh) return; sh.classList.remove('open'); setTimeout(() => sh.remove(), 260); }
  function paintSheet() {
    const sh = $('gxSh'); if (!sh || !S) return; const tab = sh.dataset.tab, cats = stkCats(); let body = '';
    if (tab === 'chat') { body = `<div class="gx-msgs" id="gxMsgs">${S.log.length ? S.log.map(m => `<div class="gx-m${m.u === myU() ? ' me' : ''}"><small>${esc(whoName(m.u))}</small>${m.k === 's' ? `<div class="gx-ms">${artSvg(m.v) || '🎟'}</div>` : `<span>${esc(m.v)}</span>`}</div>`).join('') : '<p class="gx-ld">لا رسائل بعد — اكتب شيئاً أو أرسل ملصقاً 😄</p>'}</div>`; }
    else { const c = cats[S.cat || 0]; body = cats.length ? `<div class="gx-cats">${cats.map((x, i) => `<button type="button" data-ct="${i}" class="${i === (S.cat || 0) ? 'on' : ''}">${x[0]}</button>`).join('')}</div><div class="gx-sgrid">${c[2].map(x => `<button type="button" data-sid="${x[0]}">${x[1]}</button>`).join('')}</div>` : '<p class="gx-ld">لا توجد ملصقات</p>'; }
    sh.innerHTML = `<div class="gx-shb"><div class="gx-gr" data-shx></div><div class="gx-tabs"><button type="button" data-st="stk" class="${tab === 'stk' ? 'on' : ''}">🎭 ملصقات متحركة</button><button type="button" data-st="chat" class="${tab === 'chat' ? 'on' : ''}">💬 الدردشة</button></div>${body}</div>`;
    const m = $('gxMsgs'); if (m) m.scrollTop = m.scrollHeight;
  }

  /* ============ المكالمة الصوتية (WebRTC) ============ */
  const xsig = o => { if (S && S.room) api('/api/gm/x', { id: S.room.id, sig: JSON.stringify(o) }); };
  const mb = pi => { if (!S || S.mode !== 'online') return ''; const me = pi === S.pi, on = me ? V.on : V.peer; const st = !on ? 'off' : (me ? V.muted : V.pmute) ? 'mut' : 'on'; return `<i class="gx-mb ${st}">${st === 'mut' ? I.off : I.mic}</i>`; };
  function micUI() { const m = $('gxMic'), h = $('gxHang'); if (!m) return; m.classList.toggle('live', !!V.on && !V.muted); m.classList.toggle('mut', !!V.on && !!V.muted); m.firstChild.innerHTML = V.muted && V.on ? I.off : I.mic; try { S && S.ref && S.ref(); } catch (e) { } if (h) h.hidden = !V.on; }
  async function micTap() {
    if (!V.on) return voiceOn();
    V.muted = V.muted ? 0 : 1; try { V.stream.getAudioTracks().forEach(t => t.enabled = !V.muted); } catch (e) { } xsig({ t: 'mute', v: V.muted }); micUI(); say(V.muted ? '🔇 المايك مغلق' : '🎙 المايك مفتوح'); if (V.muted) setTalk(myU(), 0);
  }
  async function voiceOn() {
    if (V.on || !S || S.mode !== 'online') return;
    if (!navigator.mediaDevices || !window.RTCPeerConnection) return say('جوالك لا يدعم المكالمات الصوتية');
    try { V.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { return say('اسمح باستخدام المايكروفون ثم أعد المحاولة'); }
    V.on = 1; V.muted = 0; V.sid = Math.random().toString(36).slice(2, 8); micUI(); watch(myU(), V.stream, 1); say('🎙 المكالمة الصوتية تعمل — بانتظار صديقك');
    xsig({ t: 'join', sid: V.sid });
    let ix = -1; V.bl.forEach((m, i) => { if (m.t === 'join') ix = i; }); const todo = ix >= 0 ? V.bl.slice(ix) : []; V.bl = []; todo.forEach(m => sigNow(m));
  }
  function sigIn(m) { if (m.t === 'mute') { V.pmute = m.v ? 1 : 0; if (m.v) setTalk(1 - myU(), 0); try { S.ref && S.ref(); } catch (e) { } return; } if (!V.on) { V.bl.push(m); if (V.bl.length > 30) V.bl.shift(); return; } sigNow(m); }
  function sigNow(m) { V.chain = V.chain.then(() => sigDo(m)).catch(() => { }); }
  async function mkPc() {
    if (V.pc) { try { V.pc.close(); } catch (e) { } } V.q = [];
    const ice = ((await api('/api/call/ice')).j || {}).iceServers || [{ urls: 'stun:stun.l.google.com:19302' }];
    const pc = new RTCPeerConnection({ iceServers: ice }); V.pc = pc; V.stream.getTracks().forEach(t => pc.addTrack(t, V.stream));
    pc.onicecandidate = e => { if (e.candidate) xsig({ t: 'ice', c: e.candidate }); };
    pc.ontrack = e => { let a = $('gxAud'); if (!a) { a = document.createElement('audio'); a.id = 'gxAud'; a.autoplay = true; a.playsInline = true; document.body.appendChild(a); } V.peer = 1; try { S.ref && S.ref(); } catch (e) { } a.srcObject = e.streams[0]; a.play().catch(() => { }); watch(1 - myU(), e.streams[0], 0); say('🎧 تم الاتصال الصوتي'); };
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') say('تعذّر الاتصال الصوتي'); };
    return pc;
  }
  async function sigDo(m) {
    if (!V.on) return;
    if (m.t === 'join') { if (myU() === 0) { const pc = await mkPc(); const o = await pc.createOffer(); await pc.setLocalDescription(o); xsig({ t: 'offer', d: pc.localDescription }); } return; }
    if (m.t === 'offer') { const pc = await mkPc(); await pc.setRemoteDescription(m.d); for (const c of V.q) await pc.addIceCandidate(c).catch(() => { }); V.q = []; const a = await pc.createAnswer(); await pc.setLocalDescription(a); xsig({ t: 'answer', d: pc.localDescription }); return; }
    if (m.t === 'answer') { if (V.pc && V.pc.signalingState === 'have-local-offer') { await V.pc.setRemoteDescription(m.d); for (const c of V.q) await V.pc.addIceCandidate(c).catch(() => { }); V.q = []; } return; }
    if (m.t === 'ice') { if (V.pc && V.pc.remoteDescription) await V.pc.addIceCandidate(m.c).catch(() => { }); else V.q.push(m.c); return; }
    if (m.t === 'bye') { if (V.pc) { try { V.pc.close(); } catch (e) { } V.pc = null; } setTalk(1 - myU(), 0); V.peer = 0; V.pmute = 0; try { S.ref && S.ref(); } catch (e) { } say('أغلق صديقك الصوت'); }
  }
  function watch(pi, stream, self) {
    try { const C = window.AudioContext || window.webkitAudioContext; V.ac = V.ac || new C(); const src = V.ac.createMediaStreamSource(stream), an = V.ac.createAnalyser(); an.fftSize = 256; src.connect(an); const buf = new Uint8Array(an.frequencyBinCount); V.tm.push(setInterval(() => { an.getByteFrequencyData(buf); let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i]; setTalk(pi, s / buf.length > 12 && !(self && V.muted)); }, 160)); } catch (e) { }
  }
  function setTalk(pi, on) { on = on ? 1 : 0; if (V.talk[pi] === on) return; V.talk[pi] = on; document.querySelectorAll('[data-pi="' + pi + '"]').forEach(e => e.classList.toggle('talk', !!on)); }
  function voiceOff() {
    if (!V.on) { V.bl = []; return; } try { xsig({ t: 'bye' }); } catch (e) { }
    V.on = 0; V.muted = 0; V.tm.forEach(clearInterval); V.tm = []; V.talk = {}; V.pmute = 0; V.peer = 0; try { V.stream.getTracks().forEach(t => t.stop()); } catch (e) { } try { V.pc && V.pc.close(); } catch (e) { } V.pc = null; V.stream = null;
    const a = $('gxAud'); if (a) a.remove(); document.querySelectorAll('.talk').forEach(e => e.classList.remove('talk')); micUI();
  }

  /* ================= إكس أو ================= */
  function xoUI() {
    const st0 = S.mode === 'online' ? S.room.st : S.st; S.st = st0; const n = st0.n;
    shell('❌⭕ إكس – أو', `<div class="gx-pl" id="gxPl"></div><div class="gx-xwrap"><div class="gx-xo n${n}" id="gxBd"></div><svg class="gx-wl" id="gxWl" viewBox="0 0 100 100" preserveAspectRatio="none"></svg></div><p class="gx-msg" id="gxMsg"></p><div class="gx-bt"><button type="button" class="btn" id="gxNx" hidden>جولة جديدة</button>${S.mode === 'online' ? '<button type="button" class="btn ghost" id="gxRs">استسلام</button>' : ''}</div>`, 1);
    const nm = i => S.names[i], mark = i => i === 0 ? '❌' : '⭕';
    const paint = (anim) => {
      const st = S.st; $('gxBd').innerHTML = st.b.map((v, i) => `<button type="button" data-c="${i}" class="${v ? 'f ' + v : ''}${st.last === i && anim ? ' pop' : ''}${st.win && st.win.includes(i) ? ' win' : ''}" ${v || st.over ? 'disabled' : ''}>${v === 'X' ? '<svg viewBox="0 0 40 40"><path d="M9 9L31 31M31 9L9 31"/></svg>' : v === 'O' ? '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="11"/></svg>' : ''}</button>`).join('');
      const ap = i => S.mode === 'online' ? S.room.p[i] : '';
      $('gxPl').innerHTML = [0, 1].map(i => { const act = !st.over && st.turn === i, you = S.mode === 'online' ? i === S.pi : S.mode === 'ai' ? i === 0 : false; return `<div class="gx-p p${i}${act ? ' act' : ''}${V.talk[i] ? ' talk' : ''}" data-pi="${i}"><span class="gx-ava">${av(ap(i), nm(i), i ? ['#5fd0ff', '#1558b8'] : ['#ff6f9f', '#b8202e'])}${mb(i)}</span><div class="gx-inf"><b>${esc(nm(i))}${you ? ' (أنت)' : ''}</b><small>${mark(i)} ${act ? (you ? 'دورك الآن' : 'دوره الآن') : ''}</small></div><em>${st.w[i]}</em></div>`; }).join(`<div class="gx-vs"><small>جولة ${st.round}</small><span>تعادل ${st.d}</span></div>`);
      const wl = $('gxWl'); wl.innerHTML = ''; if (st.win) { const a = st.win[0], z = st.win[st.win.length - 1], c = i => [(i % st.n + .5) * 100 / st.n, (Math.floor(i / st.n) + .5) * 100 / st.n]; const [x1, y1] = c(a), [x2, y2] = c(z); wl.innerHTML = `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" pathLength="1"/>`; }
      let m; if (st.over) m = st.win ? (S.mode === 'ai' ? (st.turn === 0 ? '🎉 فزت!' : '😅 فاز الجهاز') : '🎉 فاز ' + nm(st.turn)) : '🤝 تعادل'; else m = S.mode === 'online' ? (st.turn === S.pi ? 'دورك — ' + mark(S.pi) : 'دور ' + nm(st.turn) + '…') : S.mode === 'ai' ? (st.turn === 0 ? 'دورك ❌' : 'الجهاز يفكّر…') : 'دور ' + nm(st.turn) + ' ' + mark(st.turn);
      $('gxMsg').textContent = m; $('gxNx').hidden = !st.over;
    };
    const snd = () => { beep(S.st.last >= 0 && S.st.b[S.st.last] === 'X' ? 520 : 400, .12); if (S.st.over && S.st.win) { beep(780, .35, 'triangle'); buzz(60); } };
    S.sync = ns => { const ov = S.st.v; S.st = ns; paint(ns.v !== ov); if (ns.v !== ov) snd(); };
    const doMove = async c => {
      const st = S.st; if (st.over) return;
      if (S.mode === 'online') { if (st.turn !== S.pi) return; const r = await api('/api/gm/act', { id: S.room.id, a: 'move', c }); if (r.j && r.j.room) { S.room = r.j.room; S.sync(S.room.st); } return; }
      if (S.mode === 'ai' && st.turn !== 0) return;
      if (GM.xo.move(st, st.turn, c)) return; snd(); paint(true); aiTurn();
    };
    const aiTurn = () => { if (S.mode !== 'ai' || S.st.over || S.st.turn !== 1) return; later(() => { if (!S || S.mode !== 'ai') return; GM.xo.move(S.st, 1, GM.xo.ai(S.st, S.lvl)); snd(); paint(true); }, 550); };
    $('gxBd').onclick = e => { const b = e.target.closest('[data-c]'); if (b) doMove(+b.dataset.c); };
    $('gxNx').onclick = async () => { if (S.mode === 'online') { const r = await api('/api/gm/act', { id: S.room.id, a: 'next' }); if (r.j && r.j.room) { S.room = r.j.room; S.sync(S.room.st); } return; } GM.xo.next(S.st); paint(false); aiTurn(); };
    const rs = $('gxRs'); if (rs) rs.onclick = async () => { if (confirm('تستسلم وتنهي المباراة؟')) { await api('/api/gm/act', { id: S.room.id, a: 'resign' }); render(); } };
    S.ref = () => paint(false); paint(false); if (S.mode === 'ai' && S.st.turn === 1) aiTurn();
  }

  /* ================= لودو ================= */
  const COL = [{ n: 'أحمر', a: '#ff5a64', b: '#b8202e', l: '#ffb3b8' }, { n: 'أخضر', a: '#3ddc84', b: '#12894a', l: '#a9f0c8' }, { n: 'أصفر', a: '#ffd23f', b: '#c99a00', l: '#fff0a8' }, { n: 'أزرق', a: '#4aa8ff', b: '#1558b8', l: '#b2d8ff' }];
  function boardSvg() {
    const c = 10, P = GM.ludo.PATH; let s = `<svg viewBox="0 0 150 150" class="gx-lb" id="gxLb"><defs>${COL.map((k, i) => `<linearGradient id="lg${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${k.a}"/><stop offset="1" stop-color="${k.b}"/></linearGradient><radialGradient id="tg${i}" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="${k.l}"/><stop offset=".5" stop-color="${k.a}"/><stop offset="1" stop-color="${k.b}"/></radialGradient>`).join('')}<radialGradient id="cs" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#efe3cc"/></radialGradient><filter id="sh" x="-40%" y="-40%" width="180%" height="190%"><feDropShadow dx="0" dy="1.1" stdDeviation=".9" flood-opacity=".55"/></filter></defs><rect width="150" height="150" rx="6" class="gx-bg"/>`;
    const YO = [[0, 0], [0, 9], [9, 9], [9, 0]];
    YO.forEach((o, i) => { s += `<g class="gx-yg" data-s="${i}"><rect class="gx-yq" x="${o[1] * c}" y="${o[0] * c}" width="60" height="60" fill="url(#lg${i})"/><rect x="${o[1] * c + 8}" y="${o[0] * c + 8}" width="44" height="44" rx="10" class="gx-yd"/>`; [[1.5, 1.5], [1.5, 3.5], [3.5, 1.5], [3.5, 3.5]].forEach(y => { s += `<circle cx="${(o[1] + y[1]) * c + 5}" cy="${(o[0] + y[0]) * c + 5}" r="4.7" fill="url(#lg${i})" opacity=".28"/><circle cx="${(o[1] + y[1]) * c + 5}" cy="${(o[0] + y[0]) * c + 5}" r="4.7" fill="none" stroke="${COL[i].b}" stroke-opacity=".35" stroke-width=".5"/>`; }); s += '</g>'; });
    P.forEach((p, i) => { const st = i % 13 === 0, sf = i % 13 === 8, sd = st ? i / 13 : -1; s += `<rect x="${p[1] * c + .4}" y="${p[0] * c + .4}" width="9.2" height="9.2" rx="1.8" class="gx-cl" ${st ? `style="fill:url(#lg${sd})"` : ''}/>${sf ? `<text x="${p[1] * c + 5}" y="${p[0] * c + 7.3}" class="gx-st">★</text>` : ''}${st ? `<text x="${p[1] * c + 5}" y="${p[0] * c + 6.9}" class="gx-st w">▶</text>` : ''}`; });
    GM.ludo.HOME.forEach((h, i) => h.forEach(p => { s += `<rect x="${p[1] * c + .4}" y="${p[0] * c + .4}" width="9.2" height="9.2" rx="1.8" fill="url(#lg${i})"/><rect x="${p[1] * c + 1.6}" y="${p[0] * c + 1.2}" width="6.8" height="2.4" rx="1.2" fill="#fff" opacity=".18"/>`; }));
    s += `<polygon points="60,60 90,60 75,75" fill="url(#lg1)"/><polygon points="90,60 90,90 75,75" fill="url(#lg2)"/><polygon points="90,90 60,90 75,75" fill="url(#lg3)"/><polygon points="60,90 60,60 75,75" fill="url(#lg0)"/><circle cx="75" cy="75" r="3.2" fill="url(#cs)" stroke="#c9a14a" stroke-width=".6"/>`;
    return s + '<g id="gxTk"></g></svg>';
  }
  const xy = (r, c) => [c * 10 + 5, r * 10 + 5];
  const PIP = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const faceHtml = n => `<div class="fc f${n}">${Array.from({ length: 9 }, (_, i) => `<i class="${PIP[n].includes(i) ? 'on' : ''}"></i>`).join('')}</div>`;
  const cubeHtml = (v, cls) => `<div class="gx-cube ${cls || ''}" data-v="${v}">${[1, 2, 3, 4, 5, 6].map(faceHtml).join('')}</div>`;
  function ludoUI() {
    const st0 = S.mode === 'online' ? S.room.st : S.st; S.st = st0; const online = S.mode === 'online', seats = st0.seats;
    S.disp = {}; seats.forEach(s => S.disp[s] = st0.tok[s].slice()); S.busy = 0; S.q = []; S.mv = null; S.tum = -1;
    const topS = seats.filter(s => s === 0 || s === 1), botS = seats.filter(s => s === 2 || s === 3).reverse();
    shell('🎲 لودو', `<div class="gx-lz" id="gxZt"></div><div class="gx-bwrap"><div class="gx-frame">${boardSvg()}</div></div><div class="gx-lz" id="gxZb"></div><div class="gx-dm" id="gxMsg"></div>${online ? '<div class="gx-bt"><button type="button" class="btn ghost" id="gxRs">استسلام</button></div>' : ''}`, 1);
    const pOf = s => seats.indexOf(s), nm = s => S.names[pOf(s)] || COL[s].n;
    const myTurn = () => { const st = S.st; if (st.win !== null) return false; const s = GM.ludo.seat(st); if (online) return s === seats[S.pi]; if (S.mode === 'ai') return s === 0; return true; };
    const panel = s => {
      const st = S.st, pi = pOf(s), act = st.win === null && GM.ludo.seat(st) === s, fin = st.tok[s].filter(p => p === 56).length, you = online ? pi === S.pi : S.mode === 'ai' ? pi === 0 : false;
      const can = act && myTurn() && st.phase === 'roll' && !S.busy; let die = '';
      if (act) { const v = st.dseat === s && st.die ? st.die : 1, tum = S.tum === s; die = `<button type="button" class="gx-dsl${can ? ' rdy' : ''}${st.dseat === s && st.phase === 'move' ? ' live' : ''}" data-roll="1" aria-label="النرد">${cubeHtml(v, (tum ? 'tumble ' : '') + (S.settle === s ? 'settle' : ''))}</button>`; }
      else if (st.dseat === s && st.die && st.win === null && !S.busy) die = `<span class="gx-dsl dim">${cubeHtml(st.die, '')}</span>`;
      const tag = act ? `<span class="gx-tn">${you ? (can ? 'ارمِ النرد' : st.phase === 'move' ? 'حرّك حجراً' : 'دورك') : 'دوره'}</span>` : '';
      return `<div class="gx-lpp${act ? ' act' : ''}${V.talk[pi] ? ' talk' : ''}${you ? ' me' : ''}" data-pi="${pi}" data-s="${s}" style="--c:${COL[s].a};--d:${COL[s].b}"><div class="gx-ava">${av(online ? S.room.p[pi] : '', nm(s), [COL[s].a, COL[s].b])}${mb(pi)}</div><div class="gx-inf"><b>${esc(nm(s))}${you && nm(s) !== 'أنت' ? ' (أنت)' : ''}</b><small class="gx-fl">${I.flag}${[0,1,2,3].map(k => `<u class="${k < fin ? 'on' : ''}"></u>`).join('')}</small>${tag}</div>${die}</div>`;
    };
    const panels = () => {
      const st = S.st; $('gxZt').innerHTML = topS.map(panel).join(''); $('gxZb').innerHTML = botS.map(panel).join(''); $('gxZb').style.display = botS.length ? '' : 'none';
      document.querySelectorAll('.gx-yg').forEach(g => g.classList.toggle('act', st.win === null && GM.ludo.seat(st) === +g.dataset.s));
    };
    const tokens = () => {
      const st = S.st, g = $('gxTk'); if (!g) return; const cells = {}, items = [];
      seats.forEach(s => S.disp[s].forEach((p, ti) => { const [r, c] = GM.ludo.cellOf(s, ti, p), k = r + ',' + c; (cells[k] = cells[k] || []).push(items.length); items.push({ s, ti, p, r, c, k }); }));
      const mv = myTurn() && st.phase === 'move' ? GM.ludo.moves(st) : [], ms = GM.ludo.seat(st);
      const order = items.map((t, i) => i).sort((a, b) => items[a].r - items[b].r);
      g.innerHTML = order.map(i => { const t = items[i], grp = cells[t.k], idx = grp.indexOf(i), off = grp.length > 1 ? ((idx - (grp.length - 1) / 2) * 2.8) : 0; const [x, y] = xy(t.r, t.c), can = mv.includes(t.ti) && t.s === ms, hop = S.mv && S.mv.s === t.s && S.mv.t === t.ti;
        return `<g class="gx-tk${can ? ' can' : ''}${hop ? ' hop' : ''}" data-s="${t.s}" data-t="${t.ti}" style="transform:translate(${x + off}px,${y - Math.abs(off) * .3}px)"><ellipse class="gx-sd" cx="0" cy="3.6" rx="4.4" ry="1.5"/><circle class="gx-ring" r="6.6"/><g class="gx-pw" filter="url(#sh)"><path d="M-3.7 3.4Q-3.3 -.3 -1.5 -1.7L1.5 -1.7Q3.3 -.3 3.7 3.4Z" fill="url(#tg${t.s})" stroke="#fff" stroke-width=".7"/><circle cy="-3.6" r="2.7" fill="url(#tg${t.s})" stroke="#fff" stroke-width=".7"/><ellipse cx="-1" cy="-4.6" rx="1" ry=".7" fill="#fff" opacity=".7"/></g><circle r="9" fill="transparent" class="hit"/></g>`; }).join('');
    };
    const msg = () => { const st = S.st, m = $('gxMsg'); if (!m) return; if (st.win !== null) { m.textContent = '🏆 فاز ' + nm(st.win); return; } if (S.busy) return; const s = GM.ludo.seat(st), who = nm(s); m.innerHTML = myTurn() ? `<b style="color:${COL[s].a}">●</b> ${S.mode === 'local' ? 'دور ' + esc(who) : 'دورك'} — ${st.phase === 'roll' ? 'اضغط النرد 🎲' : 'اختر حجراً لتحريكه 👆'}` : `<b style="color:${COL[s].a}">●</b> دور ${esc(who)}…`; };
    const all = () => { panels(); tokens(); msg(); };
    const stepTo = (s, ti, to, done) => { let cur = S.disp[s][ti]; S.mv = { s, t: ti }; const go = () => { if (!S) return; if (cur === to) { S.mv = null; return done(); } cur = cur === -1 ? 0 : cur + 1; S.disp[s][ti] = cur; tokens(); beep(300 + cur * 4, .06, 'square'); later(go, 160); }; go(); };
    const settle = (ns, cb) => {
      const old = S.st, rolled = old.phase === 'roll' && ns.v > old.v && ns.dv && ns.dv.length, lm = ns.last; S.st = ns; S.busy = 1;
      const fin = () => { seats.forEach(s => S.disp[s] = ns.tok[s].slice()); S.busy = 0; S.mv = null; S.tum = -1; all(); if (lm && lm.cap) { beep(180, .25, 'sawtooth'); buzz(80); } if (ns.win !== null) win(); cb && cb(); if (S) next(); };
      const play = () => { S.settle = ns.dseat; panels(); if (lm && lm.to != null && lm.ti != null && lm.from != null) stepTo(lm.seat, lm.ti, lm.to, fin); else fin(); };
      const mine = old.phase === 'roll' && S.rolledByMe; S.rolledByMe = 0;
      if (rolled && !mine && ns.dseat !== undefined) { S.tum = ns.dseat; S.st = old; panels(); S.st = ns; later(() => { S.tum = -1; play(); }, 650); } else play();
    };
    const win = () => { beep(660, .2, 'triangle'); later(() => beep(880, .3, 'triangle'), 180); buzz([80, 40, 80]); const r = root(), w = document.createElement('div'); w.className = 'gx-over'; const s = S.st.win, you = online ? s === seats[S.pi] : (S.mode === 'ai' ? s === 0 : true); w.innerHTML = `<div class="gx-conf"></div><div><span>${you ? '🏆' : '😅'}</span><b>${you && S.mode !== 'local' ? 'مبروك! فزت' : 'فاز ' + esc(nm(s))}</b><button class="btn" id="gxAg">${online ? 'رجوع' : 'العب مجدداً'}</button><button class="btn ghost" id="gxBk2">الألعاب</button></div>`; r.appendChild(w); $('gxBk2').onclick = () => render(); $('gxAg').onclick = () => { if (online) return render(); startLudo(S.mode, seats.length); }; };
    const apply = async (a, c) => {
      if (S.busy) return; const st = S.st;
      if (online) { const r = await api('/api/gm/act', { id: S.room.id, a, c }); if (r.j && r.j.room) { S.room = r.j.room; if (r.j.room.st.v !== S.st.v) { settle(JSON.parse(JSON.stringify(r.j.room.st))); return; } } all(); return; }
      const ns = JSON.parse(JSON.stringify(st)); const err = a === 'roll' ? GM.ludo.roll(ns, Math.random()) : GM.ludo.move(ns, c); if (err) return; settle(ns);
    };
    const rollAnim = after => { S.tum = GM.ludo.seat(S.st); S.rolledByMe = 1; panels(); beep(240, .2, 'square'); later(() => { after(); }, 750); };
    S.sync = ns => { if (S.busy) { S.q.push(ns); return; } if (ns.v === S.st.v) return; settle(JSON.parse(JSON.stringify(ns))); };
    const next = () => {
      while (S.q && S.q.length && S.q[0].v <= S.st.v) S.q.shift(); if (S.q && S.q.length && !S.busy) { const ns = S.q.shift(); return settle(JSON.parse(JSON.stringify(ns))); }
      const st = S.st; if (st.win !== null) return;
      if (S.mode === 'ai' && GM.ludo.seat(st) !== 0) { if (st.phase === 'roll') later(() => { if (!S || S.busy || S.st.phase !== 'roll') return; rollAnim(() => apply('roll')); }, 600); if (st.phase === 'move') later(() => { if (!S || S.busy) return; apply('move', GM.ludo.ai(S.st)); }, 700); }
      msg(); panels();
    };
    const fs = $('gxFs'); fs.addEventListener('click', e => { const d = e.target.closest('[data-roll]'); if (d && d.classList.contains('rdy')) { if (S.busy || !myTurn() || S.st.phase !== 'roll') return; rollAnim(() => apply('roll')); } });
    $('gxTk').onclick = e => { const g = e.target.closest('.gx-tk'); if (!g || !g.classList.contains('can') || S.busy) return; apply('move', +g.dataset.t); };
    const rs = $('gxRs'); if (rs) rs.onclick = async () => { if (confirm('تستسلم وتنهي المباراة؟')) { await api('/api/gm/act', { id: S.room.id, a: 'resign' }); render(); } };
    S.ref = all; all(); next();
  }

  /* ================= الذاكرة ================= */
  function mem() {
    const ic = ['🌙', '⭐', '💖', '🌸', '🦋', '🍓', '🎈', '🔥'], deck = ic.concat(ic).sort(() => Math.random() - .5);
    S = { mode: 'mem', d: deck, open: [], done: new Set(), mv: 0, lock: false, log: [], cat: 0 };
    shell('🧠 لعبة الذاكرة', `<div class="gm-score"><span id="gmMv">الحركات: 0</span></div><div class="gm-mem" id="gmMem"></div><p class="gm-msg" id="gmMsg"></p><button type="button" class="btn" id="gmAg">لعبة جديدة</button>`);
    const paint = () => { $('gmMem').innerHTML = S.d.map((v, i) => { const on = S.open.includes(i) || S.done.has(i); return `<button type="button" data-c="${i}" class="${on ? 'f' : ''}${S.done.has(i) ? ' ok' : ''}"><span>${on ? v : '🌙'}</span></button>`; }).join(''); $('gmMv').textContent = 'الحركات: ' + S.mv; };
    $('gmMem').onclick = e => {
      const b = e.target.closest('[data-c]'); if (!b || S.lock) return; const i = +b.dataset.c; if (S.open.includes(i) || S.done.has(i)) return;
      S.open.push(i); beep(500, .06); paint();
      if (S.open.length === 2) { S.mv++; const [a, c] = S.open; if (S.d[a] === S.d[c]) { S.done.add(a); S.done.add(c); S.open = []; beep(760, .15, 'triangle'); paint(); if (S.done.size === S.d.length) $('gmMsg').textContent = '🎉 أحسنت! أنهيتها في ' + S.mv + ' حركة'; } else { S.lock = true; later(() => { if (!S) return; S.open = []; S.lock = false; paint(); }, 800); } }
    };
    $('gmAg').onclick = mem; paint();
  }
  return { render };
})();
