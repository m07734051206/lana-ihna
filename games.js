/* الألعاب — مركز ألعاب قمران: إكس-أو + لودو (جهاز / صديق أونلاين / لاعبان) + ذاكرة */
window.games = (function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const say = m => { try { toast(m); } catch (e) { } };
  const tk = () => { try { return getToken(); } catch (e) { return ''; } };
  async function api(p, body) { try { const r = await fetch(p, body ? { method: 'POST', headers: { authorization: 'Bearer ' + tk(), 'content-type': 'application/json' }, body: JSON.stringify(body) } : { headers: { authorization: 'Bearer ' + tk() } }); let j = null; try { j = await r.json(); } catch (e) { } return { ok: r.ok, s: r.status, j }; } catch (e) { return { ok: false, s: 0, j: null }; } }
  const CARDS = [['xo', '❌⭕', 'إكس – أو', 'جهاز · صديق · أونلاين', '255,120,170', 1], ['ludo', '🎲', 'لودو', 'حتى 4 لاعبين', '255,190,80', 1], ['mem', '🧠', 'لعبة الذاكرة', 'اقلب الأوراق وطابقها', '95,208,255', 1], ['snake', '🐍', 'الثعبان', 'قريباً', '120,230,160', 0], ['quiz', '❓', 'تحدّي الأسئلة', 'قريباً', '255,210,100', 0], ['puz', '🧩', 'الأحجية', 'قريباً', '255,160,100', 0]];
  let S = null, timers = [], poll = 0, hubPoll = 0, soundOn = true, AC = null;
  const clearT = () => { timers.forEach(clearTimeout); timers = []; if (poll) { clearInterval(poll); poll = 0; } if (hubPoll) { clearInterval(hubPoll); hubPoll = 0; } };
  const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; };
  function beep(f, d, type) { if (!soundOn) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.value = .06; g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d); o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + d); } catch (e) { } }
  const buzz = n => { try { navigator.vibrate && navigator.vibrate(n); } catch (e) { } };
  const root = () => $('gmRoot');
  const av = (id, n) => { try { if (window.people && people.avatar) return people.avatar(id, 'gx-av'); } catch (e) { } return `<span class="gx-av ini">${esc((n || '?').trim().charAt(0))}</span>`; };

  /* ================= المركز ================= */
  function render() {
    const r = root(); if (!r) return; clearT(); S = null;
    r.innerHTML = `<div class="gm-hero"><div class="gm-orb">🎮</div><div><b>ركن الألعاب</b><small>العب مع الجهاز أو مع صديق أونلاين</small></div></div><div id="gxInv"></div>
    <div class="gm-grid">${CARDS.map(c => `<button type="button" class="gm-c${c[5] ? '' : ' soon'}" data-g="${c[0]}" style="--t:${c[4]}"><span class="gm-ic">${c[1]}</span><b>${c[2]}</b><small>${c[3]}</small>${c[5] ? '<i>العب ▶</i>' : '<i class="s">🔒 قريباً</i>'}</button>`).join('')}</div>`;
    r.onclick = e => {
      const a = e.target.closest('[data-inv]'); if (a) return invAct(a.dataset.inv, a.dataset.id);
      const b = e.target.closest('[data-g]'); if (!b) return; if (b.classList.contains('soon')) return say('هذه اللعبة قادمة قريباً ✨');
      const g = b.dataset.g; g === 'mem' ? mem() : picker(g);
    };
    loadInv(); hubPoll = setInterval(() => { const r2 = root(); if (!r2 || S || !r2.querySelector('#gxInv') || r2.offsetParent === null) { if (!r2 || S || !r2.querySelector('#gxInv')) { clearInterval(hubPoll); hubPoll = 0; } return; } loadInv(); }, 5000);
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
  function shell(title, body) { const r = root(); r.innerHTML = `<div class="gm-top">${back}<b>${title}</b><button type="button" class="gx-snd" id="gxSnd">${soundOn ? '🔊' : '🔇'}</button></div>${body}`; r.onclick = e => { if (e.target.closest('[data-bk]')) { leave(); return render(); } const s = e.target.closest('#gxSnd'); if (s) { soundOn = !soundOn; s.textContent = soundOn ? '🔊' : '🔇'; } }; }
  function leave() { if (S && S.mode === 'online' && S.room && S.room.status === 'live') api('/api/gm/act', { id: S.room.id, a: 'leave' }); }
  function picker(g) {
    clearT(); const isX = g === 'xo', o = { mode: 'ai', lvl: 'mid', n: 3, pl: 2, nd: 1 };
    shell(isX ? '❌⭕ إكس – أو' : '🎲 لودو', `<div class="gx-pk"><h4>كيف تريد اللعب؟</h4>
      <div class="gx-seg" data-k="mode"><button data-v="ai" class="on">🤖 ضد الجهاز</button><button data-v="local">👥 لاعبان على جهاز</button><button data-v="online">🌐 مع صديق أونلاين</button></div>
      <div id="gxOpt"></div><button type="button" class="btn gx-go" id="gxGo">ابدأ ▶</button><div id="gxFr"></div></div>`);
    const opts = () => {
      let h = '';
      if (isX) { h += `<h4>حجم اللوحة</h4><div class="gx-seg" data-k="n"><button data-v="3" class="${o.n === 3 ? 'on' : ''}">3×3 كلاسيكي</button><button data-v="5" class="${o.n === 5 ? 'on' : ''}">5×5 (4 متتالية)</button></div>`; if (o.mode === 'ai') h += `<h4>مستوى الذكاء</h4><div class="gx-seg" data-k="lvl"><button data-v="easy" class="${o.lvl === 'easy' ? 'on' : ''}">😊 سهل</button><button data-v="mid" class="${o.lvl === 'mid' ? 'on' : ''}">🙂 متوسط</button><button data-v="hard" class="${o.lvl === 'hard' ? 'on' : ''}">😈 لا يُهزم</button></div>`; }
      else { if (o.mode !== 'online') h += `<h4>عدد اللاعبين</h4><div class="gx-seg" data-k="pl">${[2, 3, 4].map(n => `<button data-v="${n}" class="${o.pl === n ? 'on' : ''}">${n}</button>`).join('')}</div>`; h += `<h4>النرد</h4><div class="gx-seg" data-k="nd"><button data-v="1" class="${o.nd === 1 ? 'on' : ''}">🎲 نرد واحد (كلاسيكي)</button><button data-v="2" class="${o.nd === 2 ? 'on' : ''}">🎲🎲 نردان</button></div><small class="gx-hint">${o.nd === 2 ? 'ترمي نردين وتستعمل كل رقم لتحريك حجر، ولك اختيار الرقم الذي تبدأ به. أي 6 أو أكل أو وصول يعطيك رمية إضافية.' : 'رمية واحدة في كل دور، و6 تخرج الحجر وتعطيك رمية إضافية.'}</small>`; }
      $('gxOpt').innerHTML = h; $('gxGo').textContent = o.mode === 'online' ? 'اختيار صديق ▶' : 'ابدأ ▶';
    }; opts();
    root().addEventListener('click', e => { const b = e.target.closest('.gx-seg button'); if (!b) return; const k = b.parentElement.dataset.k; o[k] = k === 'mode' || k === 'lvl' ? b.dataset.v : +b.dataset.v; b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); if (k === 'mode') { $('gxFr').innerHTML = ''; opts(); } });
    $('gxGo').onclick = async () => {
      if (o.mode === 'online') return friendList(g, o.n, o.nd);
      if (isX) startXo(o.mode, o.n, o.lvl); else startLudo(o.mode, o.pl, o.nd);
    };
  }
  async function friendList(g, n, nd) {
    const box = $('gxFr'); box.innerHTML = '<p class="gx-ld">جارٍ تحميل أصدقائك…</p>'; const { ok, j } = await api('/api/friends');
    if (!ok || !j) { box.innerHTML = '<p class="gx-ld">تعذّر تحميل الأصدقاء</p>'; return; }
    const now = j.now || Date.now(), fr = (j.friends || []).slice().sort((a, b) => (b.pres || 0) - (a.pres || 0));
    if (!fr.length) { box.innerHTML = '<p class="gx-ld">ما عندك أصدقاء بعد — أضف صديقاً من تبويب الأصدقاء</p>'; return; }
    box.innerHTML = '<h4>اختر صديقاً لدعوته</h4>' + fr.map(f => { const on = now - (f.pres || 0) < 120000; return `<button type="button" class="gx-fr" data-f="${f.id}">${av(f.id, f.name)}<b>${esc(f.name)}</b><small class="${on ? 'on' : ''}">${on ? '● متصل الآن' : 'غير متصل'}</small><i>دعوة ✉</i></button>`; }).join('');
    box.onclick = async e => { const b = e.target.closest('[data-f]'); if (!b) return; b.disabled = true; const r = await api('/api/gm/new', { game: g, to: b.dataset.f, n, nd }); if (!r.ok || !r.j) { b.disabled = false; return say(r.j && r.j.error === 'not_friends' ? 'لستما صديقين' : 'تعذّر إرسال الدعوة'); } say('تم إرسال الدعوة ✉'); openRoom(r.j.room); };
  }

  /* ============ غرفة أونلاين ============ */
  function openRoom(room) {
    clearT(); S = { mode: 'online', room, pi: room.pi || 0, game: room.game, names: room.names };
    if (room.status === 'invite') waitScreen(); else enterGame();
    poll = setInterval(async () => {
      if (!S || S.mode !== 'online') return; const r = await api('/api/gm/get?id=' + S.room.id + '&v=' + S.room.v); if (!r.ok || !r.j || r.j.same || !r.j.room) { if (r.s === 404) { clearT(); say('انتهت المباراة'); render(); } return; }
      const was = S.room.status; S.room = r.j.room;
      if (was === 'invite' && S.room.status === 'live') { say('قبل الدعوة — ابدأ! 🎮'); return enterGame(); }
      if (S.room.status === 'declined') { clearT(); say('رفض الدعوة'); return render(); }
      if (S.room.status === 'ended') { endNote(); return; }
      if (S.sync) S.sync(S.room.st);
    }, 1200);
  }
  function waitScreen() { shell(S.game === 'ludo' ? '🎲 لودو' : '❌⭕ إكس – أو', `<div class="gx-wait"><div class="gx-pulse">⏳</div><b>بانتظار ${esc(S.names[1])}…</b><small>وصلته الدعوة، وستبدأ المباراة تلقائياً عند القبول</small><button class="btn ghost" id="gxCx">إلغاء الدعوة</button></div>`); $('gxCx').onclick = async () => { await api('/api/gm/act', { id: S.room.id, a: 'leave' }); render(); }; }
  function endNote() { clearT(); const q = S && S.room.quit, you = S && S.pi === q; const r = root(); const n = document.createElement('div'); n.className = 'gx-over'; n.innerHTML = `<div><span>${you ? '🏳️' : '👋'}</span><b>${you ? 'أنهيت المباراة' : esc(S.names[q] || 'اللاعب الآخر') + ' غادر المباراة'}</b><button class="btn" id="gxBk">رجوع</button></div>`; r.appendChild(n); $('gxBk').onclick = () => render(); }
  function enterGame() { S.game === 'ludo' ? ludoUI() : xoUI(); }
  function startXo(mode, n, lvl) { clearT(); S = { mode, game: 'xo', st: GM.xo.init(n), lvl, pi: 0, names: mode === 'ai' ? ['أنت', 'الجهاز'] : ['اللاعب 1', 'اللاعب 2'] }; xoUI(); }
  function startLudo(mode, pl, nd) { clearT(); const seats = pl === 2 ? [0, 2] : pl === 3 ? [0, 1, 2] : [0, 1, 2, 3]; S = { mode, game: 'ludo', st: GM.ludo.init(seats, nd), pi: 0, names: mode === 'ai' ? ['أنت', 'الجهاز 1', 'الجهاز 2', 'الجهاز 3'] : ['اللاعب 1', 'اللاعب 2', 'اللاعب 3', 'اللاعب 4'] }; ludoUI(); }

  /* ================= إكس أو ================= */
  function xoUI() {
    const st0 = S.game === 'xo' && S.mode === 'online' ? S.room.st : S.st; S.st = st0; const n = st0.n;
    shell('❌⭕ إكس – أو', `<div class="gx-pl" id="gxPl"></div><div class="gx-xwrap"><div class="gx-xo n${n}" id="gxBd"></div><svg class="gx-wl" id="gxWl" viewBox="0 0 100 100" preserveAspectRatio="none"></svg></div><p class="gx-msg" id="gxMsg"></p><div class="gx-bt"><button type="button" class="btn" id="gxNx" hidden>جولة جديدة</button>${S.mode === 'online' ? '<button type="button" class="btn ghost" id="gxRs">استسلام</button>' : ''}</div>`);
    const seatMine = i => S.mode === 'online' ? i === S.pi : S.mode === 'ai' ? i === 0 : true;
    const nm = i => S.mode === 'online' ? S.names[i] : S.names[i];
    const mark = i => i === 0 ? '❌' : '⭕';
    const paint = (anim) => {
      const st = S.st; $('gxBd').innerHTML = st.b.map((v, i) => `<button type="button" data-c="${i}" class="${v ? 'f ' + v : ''}${st.last === i && anim ? ' pop' : ''}${st.win && st.win.includes(i) ? ' win' : ''}" ${v || st.over ? 'disabled' : ''}>${v === 'X' ? '<svg viewBox="0 0 40 40"><path d="M9 9L31 31M31 9L9 31"/></svg>' : v === 'O' ? '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="11"/></svg>' : ''}</button>`).join('');
      $('gxPl').innerHTML = [0, 1].map(i => `<div class="gx-p p${i}${!st.over && st.turn === i ? ' act' : ''}"><span class="gx-mk">${mark(i)}</span><b>${esc(nm(i))}${S.mode === 'online' && i === S.pi ? ' (أنت)' : ''}</b><em>${st.w[i]}</em></div>`).join(`<div class="gx-vs"><small>جولة ${st.round}</small><span>تعادل ${st.d}</span></div>`);
      const wl = $('gxWl'); wl.innerHTML = ''; if (st.win) { const a = st.win[0], z = st.win[st.win.length - 1], c = i => [(i % st.n + .5) * 100 / st.n, (Math.floor(i / st.n) + .5) * 100 / st.n]; const [x1, y1] = c(a), [x2, y2] = c(z); wl.innerHTML = `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" pathLength="1"/>`; }
      let m; if (st.over) m = st.win ? (S.mode === 'ai' ? (st.turn === 0 ? '🎉 فزت!' : '😅 فاز الجهاز') : '🎉 فاز ' + nm(st.turn)) : '🤝 تعادل'; else m = S.mode === 'online' ? (st.turn === S.pi ? 'دورك — ' + mark(S.pi) : 'دور ' + nm(st.turn) + '…') : S.mode === 'ai' ? (st.turn === 0 ? 'دورك ❌' : 'الجهاز يفكّر…') : 'دور ' + nm(st.turn) + ' ' + mark(st.turn);
      $('gxMsg').textContent = m; const nx = $('gxNx'); nx.hidden = !st.over;
    };
    S.sync = (ns) => { const old = S.st.last, ov = S.st.v; S.st = ns; paint(ns.v !== ov); if (ns.last >= 0 && ns.v !== ov) { beep(ns.last >= 0 && ns.b[ns.last] === 'X' ? 520 : 400, .12); if (ns.over && ns.win) { beep(780, .35, 'triangle'); buzz(60); } } };
    const doMove = async c => {
      const st = S.st; if (st.over) return;
      if (S.mode === 'online') { if (st.turn !== S.pi) return; const r = await api('/api/gm/act', { id: S.room.id, a: 'move', c }); if (r.j && r.j.room) { S.room = r.j.room; S.sync(S.room.st); } return; }
      if (S.mode === 'ai' && st.turn !== 0) return;
      if (GM.xo.move(st, st.turn, c)) return; paintSnd(); paint(true); aiTurn();
    };
    const paintSnd = () => { beep(S.st.last >= 0 && S.st.b[S.st.last] === 'X' ? 520 : 400, .12); if (S.st.over && S.st.win) { beep(780, .35, 'triangle'); buzz(60); } };
    const aiTurn = () => { if (S.mode !== 'ai' || S.st.over || S.st.turn !== 1) return; later(() => { if (!S || S.mode !== 'ai') return; GM.xo.move(S.st, 1, GM.xo.ai(S.st, S.lvl)); paintSnd(); paint(true); }, 550); };
    $('gxBd').onclick = e => { const b = e.target.closest('[data-c]'); if (b) doMove(+b.dataset.c); };
    $('gxNx').onclick = async () => { if (S.mode === 'online') { const r = await api('/api/gm/act', { id: S.room.id, a: 'next' }); if (r.j && r.j.room) { S.room = r.j.room; S.sync(S.room.st); } return; } GM.xo.next(S.st); paint(false); aiTurn(); };
    const rs = $('gxRs'); if (rs) rs.onclick = async () => { if (confirm('تستسلم وتنهي المباراة؟')) { await api('/api/gm/act', { id: S.room.id, a: 'resign' }); render(); } };
    paint(false); if (S.mode === 'ai' && S.st.turn === 1) aiTurn();
  }

  /* ================= لودو ================= */
  const COL = [{ n: 'أحمر', a: '#ff5a64', b: '#b8202e', l: '#ffb3b8' }, { n: 'أخضر', a: '#3ddc84', b: '#12894a', l: '#a9f0c8' }, { n: 'أصفر', a: '#ffd23f', b: '#c99a00', l: '#fff0a8' }, { n: 'أزرق', a: '#4aa8ff', b: '#1558b8', l: '#b2d8ff' }];
  function boardSvg() {
    const c = 10, P = GM.ludo.PATH; let s = `<svg viewBox="0 0 150 150" class="gx-lb" id="gxLb"><defs>${COL.map((k, i) => `<linearGradient id="lg${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${k.a}"/><stop offset="1" stop-color="${k.b}"/></linearGradient><radialGradient id="tg${i}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${k.l}"/><stop offset=".45" stop-color="${k.a}"/><stop offset="1" stop-color="${k.b}"/></radialGradient>`).join('')}<filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="1" stdDeviation=".8" flood-opacity=".5"/></filter></defs><rect x="0" y="0" width="150" height="150" rx="8" class="gx-bg"/>`;
    const YO = [[0, 0], [0, 9], [9, 9], [9, 0]];
    YO.forEach((o, i) => { s += `<rect x="${o[1] * c}" y="${o[0] * c}" width="60" height="60" fill="url(#lg${i})" ${i === 0 ? 'rx="8" ry="8"' : ''} opacity=".95"/><rect x="${o[1] * c + 8}" y="${o[0] * c + 8}" width="44" height="44" rx="9" class="gx-yd"/>`; [[1.5, 1.5], [1.5, 3.5], [3.5, 1.5], [3.5, 3.5]].forEach(y => { s += `<circle cx="${(o[1] + y[1]) * c + 5}" cy="${(o[0] + y[0]) * c + 5}" r="4.6" fill="url(#lg${i})" opacity=".35"/>`; }); });
    P.forEach((p, i) => { const st = i % 13 === 0, sf = i % 13 === 8, sd = i % 13 === 0 ? i / 13 : -1; s += `<rect x="${p[1] * c + .4}" y="${p[0] * c + .4}" width="9.2" height="9.2" rx="1.6" class="gx-cl" ${st ? `style="fill:url(#lg${sd})"` : ''}/>${sf ? `<text x="${p[1] * c + 5}" y="${p[0] * c + 7.2}" class="gx-st">★</text>` : ''}`; });
    GM.ludo.HOME.forEach((h, i) => h.forEach(p => { s += `<rect x="${p[1] * c + .4}" y="${p[0] * c + .4}" width="9.2" height="9.2" rx="1.6" fill="url(#lg${i})"/>`; }));
    s += `<polygon points="60,60 90,60 75,75" fill="url(#lg1)"/><polygon points="90,60 90,90 75,75" fill="url(#lg2)"/><polygon points="90,90 60,90 75,75" fill="url(#lg3)"/><polygon points="60,90 60,60 75,75" fill="url(#lg0)"/><circle cx="75" cy="75" r="3" fill="#fff" opacity=".9"/>`;
    return s + '<g id="gxTk"></g><g id="gxHl"></g></svg>';
  }
  const xy = (r, c) => [c * 10 + 5, r * 10 + 5];
  function ludoUI() {
    const st0 = S.mode === 'online' ? S.room.st : S.st; S.st = st0; const online = S.mode === 'online';
    S.disp = {}; st0.seats.forEach(s => S.disp[s] = st0.tok[s].slice()); S.busy = 0; S.q = [];
    shell('🎲 لودو', `<div class="gx-lp" id="gxLp"></div>${boardSvg()}<div class="gx-dz"><div class="gx-dice" id="gxDice"></div><div class="gx-dm" id="gxMsg"></div></div><div class="gx-bt">${online ? '<button type="button" class="btn ghost" id="gxRs">استسلام</button>' : ''}</div>`);
    const nm = s => { const i = S.st.seats.indexOf(s); return S.names[online ? i : i] || COL[s].n; };
    const myTurn = () => { const st = S.st; if (st.win !== null) return false; const s = GM.ludo.seat(st); if (online) return s === st.seats[S.pi]; if (S.mode === 'ai') return s === 0; return true; };
    const pips = v => { const M = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[v] || []; return Array.from({ length: 9 }, (_, i) => `<i class="${M.includes(i) ? 'on' : ''}"></i>`).join(''); };
    const panels = () => { const st = S.st; $('gxLp').innerHTML = st.seats.map(s => { const fin = st.tok[s].filter(p => p === 56).length; return `<div class="gx-lpp${st.win === null && GM.ludo.seat(st) === s ? ' act' : ''}" style="--c:${COL[s].a}"><span class="gx-dot" style="background:linear-gradient(135deg,${COL[s].a},${COL[s].b})"></span><b>${esc(nm(s))}${online && s === st.seats[S.pi] ? ' (أنت)' : ''}</b><em>🏁 ${fin}/4</em></div>`; }).join(''); };
    const tokens = () => {
      const st = S.st, g = $('gxTk'); const cells = {}; const items = [];
      st.seats.forEach(s => S.disp[s].forEach((p, ti) => { const [r, c] = GM.ludo.cellOf(s, ti, p), k = r + ',' + c; (cells[k] = cells[k] || []).push(items.length); items.push({ s, ti, p, r, c, k }); }));
      const mv = myTurn() && st.phase === 'move' ? GM.ludo.moves(st) : [], ms = GM.ludo.seat(st);
      g.innerHTML = items.map((t, i) => { const grp = cells[t.k], idx = grp.indexOf(i), off = grp.length > 1 ? ((idx - (grp.length - 1) / 2) * 2.6) : 0; const [x, y] = xy(t.r, t.c), can = mv.includes(t.ti) && t.s === ms; return `<g class="gx-tk${can ? ' can' : ''}" data-s="${t.s}" data-t="${t.ti}" style="transform:translate(${x + off}px,${y - Math.abs(off) * .3}px)"><circle class="gx-ring" r="6.2"/><circle r="4.4" fill="url(#tg${t.s})" stroke="#fff" stroke-width=".9" filter="url(#sh)"/><circle cx="-1.4" cy="-1.6" r="1.2" fill="#fff" opacity=".55"/><circle r="9" fill="transparent" class="hit"/></g>`; }).join('');
    };
    const msg = () => { const st = S.st; const m = $('gxMsg'); if (st.win !== null) { m.textContent = '🏆 فاز ' + nm(st.win); return; } const s = GM.ludo.seat(st), who = nm(s); if (S.busy) return; if (myTurn()) m.textContent = st.phase === 'roll' ? (S.mode === 'online' || S.mode === 'ai' ? 'دورك — ارمِ النرد 🎲' : 'دور ' + who + ' — ارمِ النرد 🎲') : 'اختر حجراً لتحريكه 👆' + (st.dv.length > 1 ? ' — الرقم ' + st.die : ''); else m.textContent = 'دور ' + who + '…'; };
    const dieShow = (seat) => { const st = S.st, box = $('gxDice'); const dv = st.dv && st.dv.length ? st.dv : Array(st.nd === 2 ? 2 : 1).fill(0); const rdy = myTurn() && st.phase === 'roll' && !S.busy, pick = myTurn() && st.phase === 'move' && dv.length > 1 && !S.busy;
      box.innerHTML = dv.map((v, i) => `<button type="button" class="gx-die${rdy ? ' rdy' : ''}${st.phase === 'move' && st.si === i && !(st.used || [])[i] ? ' sel' : ''}${(st.used || [])[i] ? ' used' : ''}${pick && !(st.used || [])[i] ? ' pk' : ''}" data-i="${i}" style="--c:${seat >= 0 ? COL[seat].a : '#fff'}" aria-label="نرد"><span class="gx-pips">${pips(v)}</span></button>`).join(''); };
    const all = () => { panels(); tokens(); msg(); dieShow(S.st.dseat); };
    const stepTo = (s, ti, to, done) => { let cur = S.disp[s][ti]; const go = () => { if (!S) return; if (cur === to) return done(); cur = cur === -1 ? 0 : cur + 1; S.disp[s][ti] = cur; tokens(); beep(300 + cur * 4, .06, 'square'); later(go, 150); }; go(); };
    const settle = (ns, cb) => {
      const old = S.st; S.st = ns; S.busy = 1; const lm = ns.last; const fin = () => { st0.seats.forEach(s => S.disp[s] = ns.tok[s].slice()); S.busy = 0; all(); if (lm && lm.cap) { beep(180, .25, 'sawtooth'); buzz(80); } if (ns.win !== null) { win(); } cb && cb(); if (S) next(); };
      if (lm && lm.to != null && lm.ti != null && lm.from != null) { const s = lm.seat; const tmp = ns.tok[s][lm.ti]; stepTo(s, lm.ti, lm.to, fin); } else fin();
    };
    const win = () => { beep(660, .2, 'triangle'); later(() => beep(880, .3, 'triangle'), 180); buzz([80, 40, 80]); const r = root(), w = document.createElement('div'); w.className = 'gx-over'; const s = S.st.win, you = online ? s === S.st.seats[S.pi] : (S.mode === 'ai' ? s === 0 : true); w.innerHTML = `<div class="gx-conf"></div><div><span>${you ? '🏆' : '😅'}</span><b>${you && S.mode !== 'local' ? 'مبروك! فزت' : 'فاز ' + esc(nm(s))}</b><button class="btn" id="gxAg">${online ? 'رجوع' : 'العب مجدداً'}</button><button class="btn ghost" id="gxBk2">الألعاب</button></div>`; r.appendChild(w); $('gxBk2').onclick = () => render(); $('gxAg').onclick = () => { if (online) return render(); startLudo(S.mode, S.st.seats.length, S.st.nd); }; };
    const apply = async (a, c) => {
      if (S.busy) return; const st = S.st;
      if (online) { const r = await api('/api/gm/act', { id: S.room.id, a, c }); if (r.j && r.j.room) { S.room = r.j.room; if (r.j.room.st.v !== S.st.v) { settle(JSON.parse(JSON.stringify(r.j.room.st))); return; } } all(); return; }
      const ns = JSON.parse(JSON.stringify(st)); const err = a === 'roll' ? GM.ludo.roll(ns, Math.random(), Math.random()) : a === 'sel' ? GM.ludo.sel(ns, c) : GM.ludo.move(ns, c); if (err) return; settle(ns);
    };
    const rollAnim = (after) => { const ds = document.querySelectorAll('#gxDice .gx-die'); ds.forEach(d => d.classList.add('roll')); beep(240, .2, 'square'); let k = 0; const f = () => { if (!S) return; ds.forEach(d => { const p = d.querySelector('.gx-pips'); if (p) p.innerHTML = pips(1 + Math.floor(Math.random() * 6)); }); if (++k < 7) later(f, 70); else { ds.forEach(d => d.classList.remove('roll')); after(); } }; f(); };
    S.sync = ns => { if (S.busy) { S.q.push(ns); return; } if (ns.v === S.st.v) return; const old = S.st; if (ns.dseat !== old.dseat || ns.die !== old.die || ns.v !== old.v) { if (ns.last && ns.last.pass !== 1 && ns.last.to == null) {} } settle(JSON.parse(JSON.stringify(ns))); };
    const next = () => {
      while (S.q && S.q.length && S.q[0].v <= S.st.v) S.q.shift(); if (S.q && S.q.length && !S.busy) { const ns = S.q.shift(); return settle(JSON.parse(JSON.stringify(ns))); }
      const st = S.st; if (st.win !== null) return;
      if (S.mode === 'ai' && GM.ludo.seat(st) !== 0) { const s = GM.ludo.seat(st); later(() => { if (!S || S.busy) return; if (S.st.phase === 'roll') rollAnim(() => { apply('roll'); }); }, 650); if (st.phase === 'move') later(() => { if (!S || S.busy) return; apply('move', GM.ludo.ai(S.st)); }, 750); }
      msg(); dieShow(S.st.dseat);
    };
    $('gxDice').onclick = e => { const d = e.target.closest('.gx-die'); if (!d || S.busy || !myTurn()) return; if (S.st.phase === 'roll') return rollAnim(() => apply('roll')); if (S.st.phase === 'move' && d.classList.contains('pk')) apply('sel', +d.dataset.i); };
    $('gxTk').onclick = e => { const g = e.target.closest('.gx-tk'); if (!g || !g.classList.contains('can')) return; if (S.busy) return; apply('move', +g.dataset.t); };
    const rs = $('gxRs'); if (rs) rs.onclick = async () => { if (confirm('تستسلم وتنهي المباراة؟')) { await api('/api/gm/act', { id: S.room.id, a: 'resign' }); render(); } };
    all(); next();
  }

  /* ================= الذاكرة ================= */
  function mem() {
    const ic = ['🌙', '⭐', '💖', '🌸', '🦋', '🍓', '🎈', '🔥'], deck = ic.concat(ic).sort(() => Math.random() - .5);
    S = { mode: 'mem', d: deck, open: [], done: new Set(), mv: 0, lock: false };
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
