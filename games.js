/* الألعاب — قمران: لودو + إكس-أو بشاشة كاملة، مكالمة صوتية، ملصقات، وتخصيص (خرائط/نردات/أحجار) */
window.games = (function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ENV = '<svg class="gz-env" viewBox="0 0 48 40" aria-hidden="true"><defs><linearGradient id="gzE1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ffe3a3"/></linearGradient></defs><rect x="3" y="8" width="42" height="28" rx="6" fill="url(#gzE1)" stroke="#b36a00" stroke-width="2.4"/><path d="M5 12l19 14L43 12" fill="none" stroke="#b36a00" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 17c-3-4-8 0-4.5 3.4L24 24l4.5-3.6C32 17 27 13 24 17z" fill="#ff4d79" transform="translate(0,-2) scale(1)"/><circle cx="40" cy="8" r="6" fill="#ff4d4d" stroke="#fff" stroke-width="2"/><path d="M37.5 8l2 2 3-3.6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const say = m => { try { toast(m); } catch (e) { } };
  const tk = () => { try { return getToken(); } catch (e) { return ''; } };
  async function api(p, body) { try { const r = await fetch(p, body ? { method: 'POST', headers: { authorization: 'Bearer ' + tk(), 'content-type': 'application/json' }, body: JSON.stringify(body) } : { headers: { authorization: 'Bearer ' + tk() } }); let j = null; try { j = await r.json(); } catch (e) { } return { ok: r.ok, s: r.status, j }; } catch (e) { return { ok: false, s: 0, j: null }; } }
  const G = () => window.GXA;
  const GS = (() => { const o = { all: 1, dice: 1, move: 1, fx: 1, msg: 1, vib: 1 }; try { Object.assign(o, JSON.parse(localStorage.getItem('gz_set') || '{}')); } catch (e) { } return o; })();
  const gsSave = () => { try { localStorage.setItem('gz_set', JSON.stringify(GS)); } catch (e) { } };
  const GRP = { roll: 'dice', six: 'dice', step: 'move', land: 'move', turn: 'move', cap: 'fx', fin: 'fx', win: 'fx', go: 'fx', tick: 'fx', msg: 'msg' };
  const SND = new Proxy({}, { get: (_, k) => { const real = G().snd; if (k in GRP) return (...a) => { if (GS.all && GS[GRP[k]]) return real[k](...a); }; return real[k]; } });
  const snd = () => SND;
  const COL = [{ n: 'أحمر', a: '#ff5a64', b: '#b8202e' }, { n: 'أخضر', a: '#3ddc84', b: '#12894a' }, { n: 'أصفر', a: '#ffd23f', b: '#c99a00' }, { n: 'أزرق', a: '#4aa8ff', b: '#1558b8' }];
  let S = null, timers = [], poll = 0, xpoll = 0, hubPoll = 0, soundOn = true;
  const V = { on: 0, muted: 0, deaf: 0, peer: 0, pmute: 0, pc: null, stream: null, q: [], bl: [], tm: [], talk: {}, chain: Promise.resolve() };
  let pollGen = 0;
  const clearT = () => { timers.forEach(clearTimeout); timers = []; [poll, xpoll, hubPoll].forEach(i => i && clearInterval(i)); poll = xpoll = hubPoll = 0; pollGen++; };
  const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; };
  const buzz = n => { if (!GS.all || !GS.vib) return; try { navigator.vibrate && navigator.vibrate(n); } catch (e) { } };
  const ic = d => `<svg class="gz-i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const MIC = '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>';
  const I = { cfg: ic('<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>'), mic: ic(MIC), off: ic(MIC + '<path d="M4 4l16 16"/>'), chat: ic('<path d="M4 5.5h16v11H10l-5 4v-4H4z"/>'), smile: ic('<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.2 4.2 0 0 0 7 0M9 9.5v.5M15 9.5v.5"/>'), snd: ic('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'), sndoff: ic('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>'), x: ic('<path d="M6 6l12 12M18 6L6 18"/>'), hang: ic('<path d="M3 13.5c5-5 13-5 18 0l-2.4 2.6-3.4-1.8v-2.6a9 9 0 0 0-6.4 0v2.6l-3.4 1.8z"/>') };
  const stkCats = () => (window.STKART2 || []).concat(window.STKART || []);
  const artSvg = id => { for (const c of stkCats()) for (const x of c[2]) if (x[0] === id) return x[1]; return ''; };
  const meU = () => { try { return people.me() || {}; } catch (e) { return {}; } };
  const av = (id, name, col) => { try { if (id && window.people && people.avatar) { const h = people.avatar(id, 'gz-av'); if (h) return h; } } catch (e) { } col = col || ['#7a3fe0', '#3a1a8a']; return `<span class="gz-ini" style="background:linear-gradient(135deg,${col[0]},${col[1]})">${esc((name || '?').trim().charAt(0))}</span>`; };
  const PIPS = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const pipI = n => Array.from({ length: 9 }, (_, i) => `<i class="${PIPS[n].includes(i) ? 'o' : ''}"></i>`).join('');
  const faceHtml = n => `<div class="fc f${n}">${Array.from({ length: 9 }, (_, i) => `<i class="${PIPS[n].includes(i) ? 'on' : ''}"></i>`).join('')}</div>`;
  const cubeHtml = (v, ds, cls) => `<div class="gz-cube dst${ds} ${cls || ''}" data-v="${v}">${[1, 2, 3, 4, 5, 6].map(faceHtml).join('')}</div>`;
  const miniDie = (n, cls) => `<div class="gz-bd ${cls || ''}${n === 6 ? ' six' : ''}">${pipI(n)}</div>`;
  const root = () => $('gzFs') || $('gmRoot');

  /* ===== الغلاف ===== */
  function fsOff() { const f = $('gzFs'); if (f) f.remove(); document.body.classList.remove('gz-open'); }
  function fs(cls, title, body, opt) {
    opt = opt || {}; let f = $('gzFs'); if (!f) { f = document.createElement('div'); f.id = 'gzFs'; document.body.appendChild(f); document.body.classList.add('gz-open'); }
    f.className = cls || ''; const online = S && S.mode === 'online';
    f.innerHTML = `<div class="gz-tb"><button type="button" class="gz-ib" data-bk aria-label="رجوع">${I.x}</button><b>${title}</b><button type="button" class="gz-ib" id="gzSnd" aria-label="الإعدادات">${I.cfg}</button></div><div class="gz-stage${opt.scroll ? ' gz-scroll' : ''}" id="gzStage">${body}</div>${opt.dock ? `<div class="gz-dk">${online ? `<button type="button" class="gz-pl pl-g" id="gzMic">${I.mic}<span>المايك</span></button><button type="button" class="gz-pl pl-b" id="gzSpk">${I.snd}<span>السماعة</span></button>` : ''}<button type="button" class="gz-pl pl-y" id="gzStk">${I.smile}<span>ملصق</span></button><button type="button" class="gz-pl pl-p" id="gzChat">${I.chat}<span>دردشة</span><i class="gz-bdg" id="gzBadge" hidden></i></button></div>` : ''}<div class="gz-float" id="gzFl"></div>`;
    f.onclick = e => {
      if (e.target.closest('[data-bk]')) return exit();
      if (e.target.closest('#gzSnd')) return setSheet();
      if (e.target.closest('#gzStk')) return sheet('stk'); if (e.target.closest('#gzChat')) return sheet('chat');
      if (e.target.closest('#gzMic')) return micTap(); if (e.target.closest('#gzSpk')) return spkTap();
      const sid = e.target.closest('[data-sid]'); if (sid) { sendMsg('s', sid.dataset.sid); return closeSheet(); }
      const ct = e.target.closest('[data-ct]'); if (ct) { S.cat = +ct.dataset.ct; return paintSheet(); }
      const tb = e.target.closest('[data-st]'); if (tb) { $('gzSh').dataset.tab = tb.dataset.st; return paintSheet(); }
      if (e.target.closest('[data-shx]') || e.target.id === 'gzSh') { if ($('gzSh') && $('gzSh').dataset.keep) return; return closeSheet(); }
      if (e.target.closest('#gzSend')) return sendTxt();
      if (opt.click) opt.click(e);
    };
    micUI(); return f;
  }
  function ask(title, msg, yes, no, cb) {
    const f = $('gzFs') || document.body; const o = document.createElement('div'); o.className = 'gz-ask';
    o.innerHTML = `<div class="gz-akb"><div class="gz-aki">${I.x}</div><b>${title}</b><p>${msg}</p><div class="gz-akr"><button type="button" class="gz-btn" data-a="1">${yes}</button><button type="button" class="gz-btn ghost" data-a="0">${no}</button></div></div>`;
    o.onclick = e => { const b = e.target.closest('[data-a]'); if (!b && e.target !== o) return; o.remove(); if (b && b.dataset.a === '1') cb(); };
    f.appendChild(o);
  }
  function exit() {
    const playing = S && S.st && !(S.st.over) && (S.mode === 'ai' || (S.room && S.room.status === 'live'));
    const out = () => { leave(); render(); };
    if (playing) return ask('الخروج من المباراة؟', S.mode === 'online' ? 'الخروج ينهي المباراة ويُحسب انسحابك.' : 'سيضيع التقدم الحالي في هذه المباراة.', 'نعم، اخرج', 'أكمل اللعب', out);
    out();
  }
  function leave() { voiceOff(); if (S && S.mode === 'online' && S.room && (S.room.status === 'live' || S.room.status === 'invite')) api('/api/gm/act', { id: S.room.id, a: 'leave' }); }

  /* ===== الصفحة الرئيسية للألعاب + التخصيص ===== */
  function render() {
    voiceOff(); fsOff(); clearT(); S = null; const r = $('gmRoot'); if (!r) return;
    r.innerHTML = `<div id="gzInv"></div><div class="gz-hub">
      <button type="button" class="gz-hc l" data-g="ludo"><h3>لودو</h3><p>نرد واحد · الـ6 رمية إضافية<br>مكالمة صوتية مباشرة</p><div class="gz-go">العب ▶</div><div class="gz-art"><div class="gz-dc r" style="left:60px;top:44px;width:56px;height:56px;transform:rotate(16deg)">${pipI(5)}</div><div class="gz-dc" style="left:6px;top:66px;width:50px;height:50px;transform:rotate(-14deg)">${pipI(6)}</div></div></button>
      <button type="button" class="gz-hc x" data-g="xo"><h3>إكس – أو</h3><p>3×3 · ضد الجهاز أو صديق</p><div class="gz-go">العب ▶</div><div class="gz-art" style="font-size:60px;font-weight:900;text-shadow:0 8px 0 rgba(0,0,0,.2)">✕<span style="color:#ffe06b">◯</span></div></button>
      </div>`;
    r.onclick = e => {
      const a = e.target.closest('[data-inv]'); if (a) return invAct(a.dataset.inv, a.dataset.id);
      const b = e.target.closest('[data-g]'); if (!b) return; const g = b.dataset.g; lobby(g);
    };
    r.querySelectorAll('[data-g]').forEach(bt => { bt.onclick = ev => { ev.stopPropagation(); lobby(bt.dataset.g); }; });
    loadInv(); hubPoll = setInterval(() => { const r2 = $('gmRoot'); if (!r2 || S || !r2.querySelector('#gzInv')) { clearInterval(hubPoll); hubPoll = 0; return; } if (r2.offsetParent !== null) loadInv(); }, 5000);
  }
  async function loadInv() {
    const { ok, j } = await api('/api/gm/inbox'); const box = $('gzInv'); if (!box || !ok || !j) return;
    box.innerHTML = (j.rooms || []).map(m => {
      const opp = m.names[1 - m.pi], g = m.game === 'ludo' ? '🎲 لودو' : '❌⭕ إكس – أو', gh = 'style="background:rgba(255,255,255,.18);color:#fff!important;box-shadow:none"';
      if (m.status === 'invite' && m.pi === 1) return `<div class="gz-inv"><span>📨</span><div><b>${esc(opp)} يدعوك للعب</b><small>${g}</small></div><button class="gz-pill" data-inv="yes" data-id="${m.id}">قبول</button><button class="gz-pill" ${gh} data-inv="no" data-id="${m.id}">رفض</button></div>`;
      if (m.status === 'invite') return `<div class="gz-inv"><span>⏳</span><div><b>بانتظار ${esc(opp)}</b><small>${g}</small></div><button class="gz-pill" data-inv="open" data-id="${m.id}">فتح</button><button class="gz-pill" ${gh} data-inv="x" data-id="${m.id}">إلغاء</button></div>`;
      return `<div class="gz-inv live"><span>🟢</span><div><b>مباراة جارية مع ${esc(opp)}</b><small>${g}</small></div><button class="gz-pill" data-inv="open" data-id="${m.id}">متابعة</button></div>`;
    }).join('');
  }
  let invBusy = 0;
  async function invAct(a, id) {
    if (a === 'yes' || a === 'no') { if (invBusy) return; invBusy = 1; try { var { ok, j } = await api('/api/gm/join', { id, accept: a === 'yes' }); if (!ok) { const g2 = await api('/api/gm/get?id=' + id + '&v=0'); if (a === 'yes' && g2.ok && g2.j && g2.j.room && g2.j.room.status === 'live') return openRoom(g2.j.room, 1); loadInv(); return say('انتهت هذه الدعوة'); } } finally { invBusy = 0; } if (a === 'yes') return openRoom(j.room, 1); return loadInv(); }
    if (a === 'x') { await api('/api/gm/act', { id, a: 'leave' }); return loadInv(); }
    const o2 = await api('/api/gm/get?id=' + id + '&v=0'); if (o2.ok && o2.j && o2.j.room) openRoom(o2.j.room, 0); else say('تعذّر الفتح');
  }

  /* ===== شاشة الدخول (لوبي) ===== */
  function lobby(g) {
    clearT(); S = null; const isL = g === 'ludo';
    fs('green', isL ? 'لودو' : 'إكس – أو', `<div class="gz-logo"><b>${isL ? 'LUDO' : 'X · O'}</b><small>${isL ? 'لودو — قمران' : 'إكس أو — قمران'}</small></div>
      <button type="button" class="gz-big gz-b1" data-m="ai"><h3>ضد الجهاز</h3><p>${isL ? 'العب فوراً · 2 أو 3 أو 4 لاعبين' : 'العب فوراً ضد الجهاز'}</p><div class="gz-go">ابدأ ▶</div><div class="gz-art"><div class="gz-dc r" style="left:60px;top:44px;width:56px;height:56px;transform:rotate(16deg)">${pipI(4)}</div><div style="position:absolute;left:44px;top:-6px;font-size:54px">🤖</div></div></button>
      <button type="button" class="gz-big gz-b2" data-m="online"><h3>مع صديق أونلاين</h3><p>دعوة · مكالمة صوتية مباشرة</p><div class="gz-go gz-inv-go">${ENV}<span>دعوة</span></div><div class="gz-art"><div style="position:absolute;left:8px;top:30px;width:48px;height:48px;border-radius:50%;background:#ff6f9f;border:3px solid #fff;display:grid;place-items:center;font-weight:900">م</div><div style="position:absolute;left:62px;top:60px;width:48px;height:48px;border-radius:50%;background:#4aa8ff;border:3px solid #fff;display:grid;place-items:center;font-weight:900">س</div><div style="position:absolute;left:84px;top:14px;font-size:30px">🎙</div></div></button>${isL ? `<button type="button" class="gz-big gz-b3" data-m="cust" style="height:120px"><h3>تخصيص اللعبة</h3><p>الخريطة · النرد · الأحجار</p><div class="gz-go" style="color:#0b3a8a">اختر ▶</div><div class="gz-art" style="top:18px">${G().pawnSvg(G().cos().p, 0, G().TH[G().cos().b].k)}${G().pawnSvg(G().cos().p, 3, G().TH[G().cos().b].k)}</div></button>` : ''}`, {
      scroll: 1, click: e => { const m = e.target.closest('[data-m]'); if (!m) return; if (m.dataset.m === 'cust') return custSheet(); if (m.dataset.m === 'online') return friendList(g); isL ? aiSheet() : startXo('ai'); }
    });
  }
  function sheetHtml(inner, dark) { const f = $('gzFs'); let sh = $('gzSh'); if (!sh) { sh = document.createElement('div'); sh.id = 'gzSh'; f.appendChild(sh); } sh.className = 'gz-sh' + (dark ? ' dark' : ''); sh.innerHTML = `<div class="gz-shb"><div class="gz-gr" data-shx></div>${inner}</div>`; requestAnimationFrame(() => sh.classList.add('open')); return sh; }
  function custSheet() {
    const A = G(), paint = () => {
      const o = A.cos(), row = (k, title, list, pv) => `<div class="gz-lbl">${title}</div><div class="gz-cur">${list.map((n, i) => `<button type="button" class="gz-cc${o[k] === i ? ' on' : ''}" data-cu="${k}:${i}"><div class="gz-pv">${pv(i)}</div>${n}</button>`).join('')}</div>`;
      const sh = sheetHtml(`<div class="gz-ct">🎨 تخصيص اللعبة</div>` + row('b', 'الخريطة', A.TH.map(t => t.n), i => A.boardSvg(i, 0, { tk: 'gzPv' + i }).svg) + row('d', 'النرد (اضغط لسماع صوته)', A.DN, i => cubeHtml(5, i)) + row('p', 'الأحجار', A.PN, i => `<div style="display:flex">${[0, 2].map(k => A.pawnSvg(i, k, A.TH[o.b].k)).join('')}</div>`) + '<button type="button" class="gz-cta" data-shx>تم</button>');
      const sc = sh.querySelector('.gz-shb'); sh.classList.add('open'); sh.onclick = e => { const cc = e.target.closest('[data-cu]'); if (cc) { const [k, i] = cc.dataset.cu.split(':'), st = sc.scrollTop, rs = [...sh.querySelectorAll('.gz-cur')].map(x => x.scrollLeft); A.setCos({ [k]: +i }); if (k === 'd') snd().roll(+i); paint(); const n = $('gzSh'); n.querySelector('.gz-shb').scrollTop = st; n.querySelectorAll('.gz-cur').forEach((x, j) => x.scrollLeft = rs[j] || 0); n.querySelector('.gz-shb').style.transition = 'none'; return; } if (e.target.closest('[data-shx]') || e.target === sh) closeSheet(); };
      sh.querySelector('.gz-shb').style.transition = 'none';
    };
    paint();
  }
  function aiSheet() {
    const o = { pl: 2, lvl: 'mid' };
    const sh = sheetHtml(`<div class="gz-lbl">عدد اللاعبين</div><div class="gz-seg" data-k="pl">${[2, 3, 4].map(n => `<button data-v="${n}" class="${n === 2 ? 'on' : ''}">${n} لاعبين</button>`).join('')}</div><div class="gz-lbl">مستوى الجهاز</div><div class="gz-seg" data-k="lvl"><button data-v="easy">😊 سهل</button><button data-v="mid" class="on">🙂 متوسط</button><button data-v="hard">😈 صعب</button></div><button type="button" class="gz-cta" id="gzGo">ابدأ اللعب ▶</button>`);
    sh.addEventListener('click', e => { const b = e.target.closest('.gz-seg button'); if (b) { const k = b.parentElement.dataset.k; o[k] = k === 'pl' ? +b.dataset.v : b.dataset.v; b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); } if (e.target.closest('#gzGo')) { closeSheet(); startLudo(o.pl, o.lvl); } });
  }
  async function friendList(g) {
    const sh = sheetHtml('<div class="gz-lbl">اختر صديقاً لدعوته</div><p id="gzFrs" style="text-align:center;opacity:.8">جارٍ تحميل أصدقائك…</p>'); const box = sh.querySelector('#gzFrs');
    const { ok, j } = await api('/api/friends'); if (!ok || !j) { box.textContent = 'تعذّر تحميل الأصدقاء'; return; }
    const now = j.now || Date.now(), fr = (j.friends || []).slice().sort((a, b) => (b.pres || 0) - (a.pres || 0));
    if (!fr.length) { box.textContent = 'ما عندك أصدقاء بعد — أضف صديقاً من تبويب الأصدقاء'; return; }
    box.outerHTML = fr.map(f => { const on = now - (f.pres || 0) < 120000; return `<button type="button" class="gz-fr" data-f="${f.id}"><span class="gz-ava" style="--c:#fff;width:42px;height:42px;flex:none">${av(f.id, f.name)}</span><b>${esc(f.name)}<small class="${on ? 'on' : ''}">${on ? '● متصل الآن' : 'غير متصل'}</small></b><span class="gz-pill gz-inv-pill">${ENV}<span>دعوة</span></span></button>`; }).join('');
    sh.addEventListener('click', async e => { const b = e.target.closest('[data-f]'); if (!b) return; b.disabled = true; const r = await api('/api/gm/new', { game: g, to: b.dataset.f, n: 3 }); if (!r.ok || !r.j) { b.disabled = false; return say(r.j && r.j.error === 'not_friends' ? 'لستما صديقين' : 'تعذّر إرسال الدعوة'); } say('تم إرسال الدعوة ✉'); closeSheet(); openRoom(r.j.room, 1); });
  }

  /* ===== غرفة أونلاين ===== */
  function openRoom(room, fresh) {
    clearT(); S = { mode: 'online', room, pi: room.pi || 0, game: room.game, names: room.names, log: [], xc: 0, xs: 0, unread: 0, cat: 0, fresh: fresh };
    if (room.status === 'invite') waitScreen(); else enterGame();
    const gen = ++pollGen, rid = room.id;
    (async () => {
      while (pollGen === gen && S && S.mode === 'online' && S.room.id === rid) {
        const t0 = Date.now(), r = await api('/api/gm/get?id=' + rid + '&v=' + S.room.v + '&w=1');
        if (pollGen !== gen || !S) return;
        if (!r.ok || !r.j) { if (r.s === 404) { clearT(); say('انتهت المباراة'); render(); return; } await new Promise(k => setTimeout(k, 1200)); continue; }
        if (r.j.same || !r.j.room) { if (Date.now() - t0 < 300) await new Promise(k => setTimeout(k, 350)); continue; }
        const was = S.room.status; S.room = r.j.room;
        if (was === 'invite' && S.room.status === 'live') { S.fresh = 1; enterGame(); continue; }
        if (S.room.status === 'declined') { clearT(); say('رفض الدعوة'); return render(); }
        if (S.room.status === 'ended') return endNote();
        apBar(); if (S.sync) S.sync(S.room.st);
      }
    })();
    let xn = 0; xpoll = setInterval(() => { if (document.hidden) return; xn++; if (V.on || xn % 2 === 0 || ($('gzSh') && $('gzSh').dataset.tab === 'chat')) xTick(); }, 450);
  }
  function apBar() {
    const f = $('gzFs'); if (!f || !S || S.mode !== 'online' || !S.room) return; let b = $('gzAp');
    const on = S.room.status === 'live' && S.room.ap && S.room.ap[S.pi];
    if (!on) { if (b) b.remove(); return; }
    if (b) return; b = document.createElement('div'); b.id = 'gzAp'; b.className = 'gz-apb';
    b.innerHTML = '<i>🤖</i><span><b>اللعب الآلي يلعب بدلاً عنك</b><small>لأنك كنت غائباً أو خاملاً</small></span><button type="button" class="gz-btn" id="gzApx">إلغاء</button>';
    f.appendChild(b);
    $('gzApx').onclick = async () => { const bt = $('gzApx'); if (bt) bt.disabled = true; const r = await api('/api/gm/act', { id: S.room.id, a: 'noap' }); if (r.j && r.j.room && S) { S.room = r.j.room; } apBar(); if (S && S.ref) S.ref(); };
  }
  async function xTick() {
    if (!S || S.mode !== 'online' || !S.room || S.room.status !== 'live') return;
    const r = await api('/api/gm/x?id=' + S.room.id + '&c=' + S.xc + '&s=' + S.xs); if (!r.ok || !r.j || !S) return;
    (r.j.chat || []).forEach(m => { S.xc = Math.max(S.xc, m.n); onMsg(1 - S.pi, m.k, m.v); });
    (r.j.sigs || []).forEach(m => { S.xs = Math.max(S.xs, m.n); let o = null; try { o = JSON.parse(m.m); } catch (e) { } if (o) sigIn(o); });
  }
  const vsHtml = st => { const me = S.pi, ot = 1 - S.pi, id = i => S.room.p[i]; return `<div class="gz-vs"><div><span class="gz-ava" style="--c:${st ? '#22c55e' : '#ffd36a'}">${av(id(me), S.names[me], ['#ff6f9f', '#b8202e'])}</span><small>أنت ${st ? '✓' : ''}</small></div><b style="opacity:.8">VS</b><div><span class="gz-ava" style="--c:${st === 2 ? '#22c55e' : '#8a8aa8'}">${av(id(ot), S.names[ot], ['#5fd0ff', '#1558b8'])}</span><small>${esc(S.names[ot])} ${st === 2 ? '✓' : ''}</small></div></div>`; };
  function waitScreen() {
    const gl = S.game === 'ludo', t0 = Date.now(), nm = esc(S.names[1 - S.pi]);
    fs('green', gl ? 'لودو' : 'إكس – أو', `<div class="gz-wt">
      <div class="gz-wg">${gl ? '🎲 لودو' : '❌⭕ إكس – أو'}</div>
      <div class="gz-wv"><div class="gz-wp"><span class="gz-ava" style="--c:#7CFC8A">${av(S.room.p[S.pi], S.names[S.pi], ['#ff6f9f', '#b8202e'])}</span><small>أنت</small></div>
        <div class="gz-wdots"><i></i><i></i><i></i><i></i><i></i></div>
        <div class="gz-wp o"><i class="gz-rd"></i><i class="gz-rd d2"></i><span class="gz-ava" style="--c:#8a8aa8">${av(S.room.p[1 - S.pi], S.names[1 - S.pi], ['#5fd0ff', '#1558b8'])}</span><small>${nm}</small></div></div>
      <div class="gz-wsteps"><div class="done"><u>✓</u><span>أُرسلت الدعوة</span></div><div class="now"><u></u><span>بانتظار ${nm}…</span><em id="gzWt">0:00</em></div><div><u></u><span>تبدأ المباراة تلقائياً</span></div></div>
      <p class="gz-wn">وصله إشعار ونافذة قبول. يمكنك الانتظار هنا أو الرجوع — الدعوة تبقى صالحة.</p>
      <button type="button" class="gz-btn ghost" id="gzCx">إلغاء الدعوة</button></div>`);
    const tk = setInterval(() => { const e = $('gzWt'); if (!e) return clearInterval(tk); const s = Math.floor((Date.now() - t0) / 1000); e.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, 1000);
    $('gzCx').onclick = async () => { clearInterval(tk); await api('/api/gm/act', { id: S.room.id, a: 'leave' }); render(); };
  }
  function endNote() { clearT(); voiceOff(); const q = S && S.room.quit, you = S && S.pi === q; const n = document.createElement('div'); n.className = 'gz-over'; n.innerHTML = `<div><span>${you ? '🏳️' : '👋'}</span><b>${you ? 'أنهيت المباراة' : esc(S.names[q] || 'اللاعب الآخر') + ' غادر المباراة'}</b><button class="gz-btn" id="gzBk">رجوع</button></div>`; root().appendChild(n); $('gzBk').onclick = () => render(); }
  function countdown(cb) {
    const f = $('gzFs'); if (!f) return cb(); const d = document.createElement('div'); d.className = 'gz-cd'; f.appendChild(d); let n = 3;
    const step = () => { if (!$('gzFs')) return; if (n === 0) { d.remove(); snd().go(); return cb && cb(); } d.innerHTML = `<div>${S && S.mode === 'online' ? vsHtml(2) : ''}<div style="margin:10px 0;font-size:14px;opacity:.9">تم القبول — جاهزون!</div><b>${n}</b></div>`; snd().tick(); n--; later(step, 900); };
    step();
  }
  function enterGame() { const f = S.fresh; S.fresh = 0; if (f) S.lock = 1; S.game === 'ludo' ? ludoUI() : xoUI(); if (f) countdown(() => { if (S) { S.lock = 0; S.ref && S.ref(); S.next && S.next(); } }); }
  function startXo(mode) { clearT(); S = { mode, game: 'xo', st: GM.xo.init(3), pi: 0, log: [], cat: 0, names: ['أنت', 'الجهاز'] }; xoUI(); }
  function startLudo(pl, lvl) { clearT(); const seats = pl === 2 ? [0, 2] : pl === 3 ? [0, 1, 2] : [0, 1, 2, 3]; S = { mode: 'ai', game: 'ludo', lvl, st: GM.ludo.init(seats, 1), pi: 0, log: [], cat: 0, names: ['أنت', 'الجهاز 1', 'الجهاز 2', 'الجهاز 3'] }; ludoUI(); }

  /* ===== دردشة وملصقات ===== */
  const myU = () => S && S.mode === 'online' ? S.pi : 0;
  const whoName = u => S ? (S.names[u] || '') : '';
  function sendTxt() { const i = $('gzTxt'); if (!i) return; const v = (i.value || '').trim().slice(0, 80); if (!v) return; i.value = ''; sendMsg('t', v); }
  function sendMsg(k, v) {
    if (!S) return; onMsg(myU(), k, v, 1);
    if (S.mode === 'online' && S.room) api('/api/gm/x', { id: S.room.id, chat: { k, v } });
    else if (S.mode === 'ai' && Math.random() < .7) later(() => { if (!S) return; const c = stkCats()[0]; const pick = c ? c[2][Math.floor(Math.random() * Math.min(10, c[2].length))][0] : null; if (pick) onMsg(1, 's', pick); }, 900 + Math.random() * 900);
  }
  function onMsg(u, k, v, mine) {
    if (!S) return; S.log.push({ u, k, v, t: Date.now() }); if (S.log.length > 60) S.log.shift();
    const fl = $('gzFl'), f = $('gzFs'); if (fl && f) {
      const pn = f.querySelector('.gz-pn[data-pi="' + u + '"]'), fr = f.getBoundingClientRect(), a = pn && pn.querySelector('.gz-ava');
      let x = fr.width / 2, y = fr.height * .3; if (a) { const r = a.getBoundingClientRect(); const right = pn.classList.contains('r'); x = r.left + r.width / 2 - fr.left + (right ? -62 : 62); y = r.top + r.height / 2 - fr.top; }
      x = Math.min(fr.width - 44, Math.max(44, x));
      const d = document.createElement('div'); d.className = 'gz-fm ' + (k === 's' ? 'st' : 'tx'); d.style.left = x + 'px'; d.style.top = y + 'px';
      d.innerHTML = k === 's' ? (artSvg(v) || '🎟') : `<span>${esc(v)}</span>`; fl.appendChild(d); if (a) { a.classList.add('react'); setTimeout(() => a.classList.remove('react'), 1800); } setTimeout(() => d.remove(), 3500);
    }
    if (!mine) { snd().msg(); const sh = $('gzSh'); if (!sh || !sh.classList.contains('open') || sh.dataset.tab !== 'chat') { S.unread = (S.unread || 0) + 1; badge(); } else paintSheet(); } else if ($('gzSh') && $('gzSh').dataset.tab) paintSheet();
  }
  function badge() { const b = $('gzBadge'); if (!b) return; b.hidden = !S.unread; b.textContent = S.unread > 9 ? '9+' : S.unread; }
  function sheet(tab) { const f = $('gzFs'); if (!f) return; let sh = $('gzSh'); if (!sh) { sh = document.createElement('div'); sh.id = 'gzSh'; f.appendChild(sh); } sh.className = 'gz-sh dark'; sh.dataset.tab = tab; paintSheet(); requestAnimationFrame(() => sh.classList.add('open')); if (tab === 'chat') { S.unread = 0; badge(); } }
  function closeSheet() { const sh = $('gzSh'); if (!sh) return; sh.classList.remove('open'); setTimeout(() => { if (sh.parentNode && !sh.classList.contains('open')) sh.remove(); }, 260); }
  function paintSheet() {
    const sh = $('gzSh'); if (!sh || !S || !sh.dataset.tab || sh.dataset.tab === 'set') return; const tab = sh.dataset.tab, cats = stkCats(); let body = '';
    const key = tab + '|' + (S.cat || 0), msgsHtml = () => S.log.length ? S.log.map(m => `<div class="gz-m${m.u === myU() ? ' me' : ''}"><small>${esc(whoName(m.u))}</small>${m.k === 's' ? `<div class="gz-ms">${artSvg(m.v) || '🎟'}</div>` : `<span>${esc(m.v)}</span>`}</div>`).join('') : '<p style="text-align:center;opacity:.7">لا رسائل بعد — اكتب شيئاً أو أرسل ملصقاً 😄</p>';
    if (sh.dataset.k === key) { if (tab === 'chat') { const m = $('gzMsgs'); if (m && sh.dataset.n !== String(S.log.length)) { m.innerHTML = msgsHtml(); m.scrollTop = m.scrollHeight; sh.dataset.n = S.log.length; } } return; }
    sh.dataset.k = key; sh.dataset.n = S.log.length;
    const keep = $('gzTxt') ? $('gzTxt').value : '';
    if (tab === 'chat') body = `<div class="gz-msgs" id="gzMsgs">${S.log.length ? S.log.map(m => `<div class="gz-m${m.u === myU() ? ' me' : ''}"><small>${esc(whoName(m.u))}</small>${m.k === 's' ? `<div class="gz-ms">${artSvg(m.v) || '🎟'}</div>` : `<span>${esc(m.v)}</span>`}</div>`).join('') : '<p style="text-align:center;opacity:.7">لا رسائل بعد — اكتب شيئاً أو أرسل ملصقاً 😄</p>'}</div><div class="gz-in"><input id="gzTxt" maxlength="80" placeholder="اكتب رسالة…" autocomplete="off"><button type="button" id="gzSend" aria-label="إرسال">➤</button></div>`;
    else { const c = cats[S.cat || 0]; body = cats.length ? `<div class="gz-cats">${cats.map((x, i) => `<button type="button" data-ct="${i}" class="${i === (S.cat || 0) ? 'on' : ''}">${x[0]}</button>`).join('')}</div><div class="gz-sgrid">${c[2].map(x => `<button type="button" data-sid="${x[0]}" class="gz-sg">${x[1]}</button>`).join('')}</div>` : '<p style="text-align:center">لا توجد ملصقات</p>'; }
    sh.innerHTML = `<div class="gz-shb"><div class="gz-gr" data-shx></div><div class="gz-tabs"><button type="button" data-st="stk" class="${tab === 'stk' ? 'on' : ''}">🎭 ملصقات متحركة</button><button type="button" data-st="chat" class="${tab === 'chat' ? 'on' : ''}">💬 الدردشة</button></div>${body}</div>`;
    const m = $('gzMsgs'); if (m) m.scrollTop = m.scrollHeight; const ti = $('gzTxt'); if (ti) { ti.value = keep; ti.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); sendTxt(); } }; }
  }

  function setSheet() {
    const f = $('gzFs'); if (!f) return; let sh = $('gzSh'); if (sh) { sh.remove(); }
    sh = document.createElement('div'); sh.id = 'gzSh'; sh.className = 'gz-sh dark'; sh.dataset.tab = 'set'; sh.dataset.keep = ''; f.appendChild(sh);
    const rows = [['all', '🔊', 'الصوت العام', 'كتم كل أصوات اللعبة دفعة واحدة'], ['dice', '🎲', 'صوت النرد', 'التدحرج ورقم 6'], ['move', '♟️', 'صوت الحركة', 'خطوات الأحجار وتنبيه دورك'], ['fx', '✨', 'مؤثرات الفوز والأكل', 'الأكل والوصول والفوز'], ['msg', '💬', 'صوت الرسائل', 'عند وصول رسالة من صديقك'], ['vib', '📳', 'الاهتزاز', 'اهتزاز خفيف عند الأحداث']];
    const online = S && S.mode === 'online', vc = online && V.on;
    const paint = () => { sh.innerHTML = `<div class="gz-shb gz-set"><div class="gz-gr" data-shx></div><h3>إعدادات اللعبة</h3>${rows.map(([k, e, t, s]) => `<button type="button" class="gz-row${GS[k] && (k === 'all' || GS.all) ? ' on' : ''}${k !== 'all' && !GS.all ? ' dis' : ''}" data-k="${k}"><i>${e}</i><span><b>${t}</b><small>${s}</small></span><u class="gz-sw"><em></em></u></button>`).join('')}${vc ? `<button type="button" class="gz-row${V.deaf ? '' : ' on'}" data-k="deaf"><i>🎧</i><span><b>صوت صديقك</b><small>سماع المكالمة الصوتية</small></span><u class="gz-sw"><em></em></u></button>` : ''}<button type="button" class="gz-btn" id="gzSt">🔔 تجربة الصوت</button></div>`; };
    paint(); requestAnimationFrame(() => sh.classList.add('open'));
    sh.onclick = e => {
      if (e.target === sh || e.target.closest('[data-shx]')) { e.stopPropagation(); return closeSheet(); }
      if (e.target.closest('#gzSt')) { e.stopPropagation(); try { G().snd.roll(G().cos().d); setTimeout(() => G().snd.turn(), 700); } catch (x) { } return; }
      const r = e.target.closest('[data-k]'); if (!r) return; e.stopPropagation(); const k = r.dataset.k;
      if (k === 'deaf') { spkTap(); } else { GS[k] = GS[k] ? 0 : 1; gsSave(); if (k === 'all' && !GS.all) setTalkOnly(); }
      paint(); if (S && S.ref) S.ref();
    };
  }
  const setTalkOnly = () => { };

  /* ===== المكالمة الصوتية ===== */
  /* الإشارات تُرسل بالتتابع (واحدة بعد الأخرى): الإرسال المتوازي كان يجعل الخادم يقرأ/يكتب نفس السجل معاً فتضيع رسائل الـICE والـanswer */
  let xq = Promise.resolve();
  const xsig = o => { if (!S || !S.room) return; const id = S.room.id, body = JSON.stringify(o); xq = xq.then(async () => { for (let i = 0; i < 3; i++) { const r = await api('/api/gm/x', { id, sig: body }); if (r && r.ok) return; await new Promise(z => setTimeout(z, 600)); } }).catch(() => { }); };
  const mb = pi => { if (!S || S.mode !== 'online') return ''; const me = pi === S.pi, on = me ? V.on : V.peer; const st = !on ? 'off' : (me ? V.muted : V.pmute) ? 'mut' : 'on'; return `<i class="gz-mb ${st}">${st === 'mut' ? I.off : I.mic}</i>`; };
  function micUI() { const m = $('gzMic'), h = null, sp = $('gzSpk'); if (m) { m.classList.toggle('live', !!V.on && !V.muted); m.classList.toggle('pl-r', !!V.on && !!V.muted); m.classList.toggle('pl-g', !(V.on && V.muted)); m.innerHTML = (V.on && V.muted ? I.off : I.mic) + `<span>${!V.on ? 'المايك' : V.muted ? 'مكتوم' : 'مفتوح'}</span>`; } if (h) h.hidden = !V.on; if (sp) sp.innerHTML = (V.deaf ? I.sndoff : I.snd) + `<span>${V.deaf ? 'مكتومة' : 'السماعة'}</span>`; try { S && S.ref && S.ref(); } catch (e) { } }
  async function micTap() { if (!V.on) return voiceOn(); V.muted = V.muted ? 0 : 1; try { V.stream.getAudioTracks().forEach(t => t.enabled = !V.muted); } catch (e) { } xsig({ t: 'mute', v: V.muted }); micUI(); say(V.muted ? '🔇 المايك مغلق — لا يسمعك صديقك' : '🎙 المايك مفتوح'); if (V.muted) setTalk(myU(), 0); }
  function spkTap() { V.deaf = V.deaf ? 0 : 1; const a = $('gzAud'); if (a) a.muted = !!V.deaf; micUI(); say(V.deaf ? '🔇 أغلقتَ صوت صديقك' : '🔊 صوت صديقك مفتوح'); }
  async function voiceOn() {
    if (V.on || !S || S.mode !== 'online') return; try { const C = window.AudioContext || window.webkitAudioContext; V.ac = V.ac || new C(); V.ac.resume && V.ac.resume(); } catch (e) { } if (!navigator.mediaDevices || !window.RTCPeerConnection) return say('جوالك لا يدعم المكالمات الصوتية');
    try { V.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { return say('تعذّر المايك (' + ((e && e.name) || 'خطأ') + ') — اسمح للتطبيق بالمايكروفون من إعدادات الجوال'); }
    V.on = 1; V.muted = 0; micUI(); watch(myU(), V.stream, 1); say('🎙 المكالمة تعمل — بانتظار صديقك'); xsig({ t: 'join' }); V.tm.push(setInterval(() => { if (!V.on || V.peer) return; if (myU() === 1) xsig({ t: 'join' }); else if (V.sawJoin) sigNow({ t: 'join' }); }, 7000));
    let ix = -1; V.bl.forEach((m, i) => { if (m.t === 'join') ix = i; }); const todo = ix >= 0 ? V.bl.slice(ix) : []; V.bl = []; todo.forEach(m => sigNow(m));
  }
  function sigIn(m) { if (m.t === 'join') V.sawJoin = 1; if (m.t === 'mute') { V.pmute = m.v ? 1 : 0; if (m.v) setTalk(1 - myU(), 0); micUI(); return; } if (!V.on) { V.bl.push(m); if (V.bl.length > 30) V.bl.shift(); return; } sigNow(m); }
  function sigNow(m) { V.chain = V.chain.then(() => sigDo(m)).catch(() => { }); }
  async function mkPc() {
    if (V.pc) { try { V.pc.close(); } catch (e) { } } V.q = [];
    const ice = ((await api('/api/call/ice')).j || {}).iceServers || [{ urls: 'stun:stun.l.google.com:19302' }];
    const pc = new RTCPeerConnection({ iceServers: ice }); V.pc = pc; V.pcAt = Date.now(); V.stream.getTracks().forEach(t => pc.addTrack(t, V.stream));
    pc.onicecandidate = e => { if (e.candidate) xsig({ t: 'ice', c: e.candidate }); };
    pc.ontrack = e => { let a = $('gzAud'); if (!a) { a = document.createElement('audio'); a.id = 'gzAud'; a.autoplay = true; a.playsInline = true; document.body.appendChild(a); } a.muted = !!V.deaf; a.volume = 1; a.srcObject = e.streams[0]; const unl = () => { try { V.ac && V.ac.resume && V.ac.resume(); } catch (x) { } a.play().then(() => { document.removeEventListener('pointerdown', unl, true); }).catch(() => { }); }; a.play().catch(() => { say('👆 المس الشاشة لتسمع صديقك'); document.addEventListener('pointerdown', unl, true); }); V.peer = 1; watch(1 - myU(), e.streams[0], 0); micUI(); say('🎧 تم الاتصال الصوتي'); };
    pc.oniceconnectionstatechange = () => { const s = pc.iceConnectionState; if (s === 'failed') say('⚠️ تعذّر الاتصال الصوتي المباشر (الشبكة تمنعه)'); else if (s === 'checking') say('جارٍ ربط الصوت…'); else if (s === 'disconnected') say('⚠️ ضعُف الاتصال الصوتي — نعيد المحاولة…'); };
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') { V.peer = 0; micUI(); if (myU() === 0 && V.on) setTimeout(() => { if (V.on && !V.peer && V.sawJoin) sigNow({ t: 'join' }); }, 1500); } };
    return pc;
  }
  async function sigDo(m) {
    if (!V.on) return;
    if (m.t === 'join') { if (myU() === 0) { const cs = V.pc && V.pc.connectionState; if (V.pc && (cs === 'connected' || ((cs === 'new' || cs === 'connecting') && Date.now() - (V.pcAt || 0) < 25000))) return; const pc = await mkPc(); const o = await pc.createOffer(); await pc.setLocalDescription(o); xsig({ t: 'offer', d: pc.localDescription }); } return; }
    if (m.t === 'offer') { const pc = await mkPc(); await pc.setRemoteDescription(m.d); for (const c of V.q) await pc.addIceCandidate(c).catch(() => { }); V.q = []; const a = await pc.createAnswer(); await pc.setLocalDescription(a); xsig({ t: 'answer', d: pc.localDescription }); return; }
    if (m.t === 'answer') { if (V.pc && V.pc.signalingState === 'have-local-offer') { await V.pc.setRemoteDescription(m.d); for (const c of V.q) await V.pc.addIceCandidate(c).catch(() => { }); V.q = []; } return; }
    if (m.t === 'ice') { if (V.pc && V.pc.remoteDescription) await V.pc.addIceCandidate(m.c).catch(() => { }); else V.q.push(m.c); return; }
    if (m.t === 'bye') { if (V.pc) { try { V.pc.close(); } catch (e) { } V.pc = null; } setTalk(1 - myU(), 0); V.peer = 0; V.pmute = 0; micUI(); say('أغلق صديقك الصوت'); }
  }
  function watch(pi, stream, self) { try { const C = window.AudioContext || window.webkitAudioContext; V.ac = V.ac || new C(); const src = V.ac.createMediaStreamSource(stream), an = V.ac.createAnalyser(); an.fftSize = 256; src.connect(an); const buf = new Uint8Array(an.frequencyBinCount); V.tm.push(setInterval(() => { an.getByteFrequencyData(buf); let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i]; setTalk(pi, s / buf.length > 12 && !(self && V.muted)); }, 160)); } catch (e) { } }
  function setTalk(pi, on) { on = on ? 1 : 0; if (V.talk[pi] === on) return; V.talk[pi] = on; document.querySelectorAll('.gz-pn[data-pi="' + pi + '"]').forEach(e => e.classList.toggle('talk', !!on)); }
  function voiceOff() {
    if (!V.on) { V.bl = []; return; } try { xsig({ t: 'bye' }); } catch (e) { }
    V.on = 0; V.sawJoin = 0; V.muted = 0; V.deaf = 0; V.peer = 0; V.pmute = 0; V.tm.forEach(clearInterval); V.tm = []; V.talk = {}; try { V.stream.getTracks().forEach(t => t.stop()); } catch (e) { } try { V.pc && V.pc.close(); } catch (e) { } V.pc = null; V.stream = null;
    const a = $('gzAud'); if (a) a.remove(); micUI();
  }

  const frameT = () => G().TH[G().cos().b];
  function overlayHtml(T) { const sp = (T.k === 'candy' || T.k === 'ice') ? Array.from({ length: 9 }, (_, i) => `<span style="left:${8 + i * 10}%;width:${5 + (i % 3) * 3}px;height:${5 + (i % 3) * 3}px;animation-delay:${(i * .8).toFixed(1)}s;animation-duration:${6 + (i % 4)}s"></span>`).join('') : ''; return `<div class="gz-ov ${T.k}">${sp}</div>`; }

  /* ================= لودو ================= */
  function ludoUI() {
    const st0 = S.mode === 'online' ? S.room.st : S.st; S.st = st0; const online = S.mode === 'online', seats = st0.seats, CS = G().cos(), T = G().TH[CS.b];
    S.disp = {}; seats.forEach(s => S.disp[s] = st0.tok[s].slice()); S.busy = 0; S.q = []; S.mv = null; S.tum = -1;
    const mySeat = online ? seats[S.pi] : 0, rot = (3 - mySeat + 4) % 4, dCorner = s => (s + rot) % 4;
    const pOf = s => seats.indexOf(s), nm = s => S.names[pOf(s)] || COL[s].n;
    const bd = G().boardSvg(CS.b, rot, { id: 'gzLb' });
    const slot = d => { const s = seats.find(x => dCorner(x) === d); return `<div class="gz-slot${d === 1 || d === 2 ? ' r' : ''}">${s === undefined ? '' : '<span data-s="' + s + '"></span>'}</div>`; };
    fs('', 'لودو', `<div class="gz-zone" id="gzZt">${slot(0)}${slot(1)}</div><div class="gz-bwrap"><div class="gz-frame" style="background:${T.frame}">${bd.svg}${overlayHtml(T)}</div></div><div class="gz-zone" id="gzZb">${slot(3)}${slot(2)}</div><div class="gz-dm" id="gzMsg"></div>${online ? '<div style="text-align:center"><button type="button" class="gz-btn ghost" id="gzRs" style="height:34px;font-size:12px">استسلام</button></div>' : ''}`, { dock: 1 });
    const myTurn = () => { const st = S.st; if (st.win !== null || S.lock) return false; if (online && S.room.ap && S.room.ap[S.pi]) return false; const s = GM.ludo.seat(st); if (online) return s === seats[S.pi]; return s === 0; };
    const panel = s => {
      const st = S.st, pi = pOf(s), act = st.win === null && GM.ludo.seat(st) === s, fin = st.tok[s].filter(p => p === 56).length, you = online ? pi === S.pi : pi === 0, right = dCorner(s) === 1 || dCorner(s) === 2;
      const can = act && myTurn() && (st.phase === 'roll' || (st.phase === 'move' && st.owe)) && !S.busy, shown = st.dseat === s && st.die ? st.die : 1, pick = act && myTurn() && st.phase === 'move' && !S.busy;
      const dbox = `<button type="button" class="gz-dbox${can ? ' rdy' : ''}" ${can ? 'data-roll="1"' : ''} aria-label="النرد">${cubeHtml(shown, CS.d, S.tum === s ? 'tumble' : '')}<i class="gz-arr"></i><div class="gz-fx fx${CS.d}" data-fx="${s}"></div></button>`;
      const showBank = st.dseat === s && st.dv && st.dv.length && st.win === null;
      const bank = showBank ? st.dv.map((v, i) => `<span data-bi="${i}">${miniDie(v, (st.used[i] ? 'used ' : '') + (act && st.phase === 'move' && st.si === i && !st.used[i] ? 'sel ' : '') + (pick && !st.used[i] ? 'pick' : ''))}</span>`).join('') : '';
      const tag = act ? (you ? (st.phase === 'roll' ? (st.dv && st.dv.length ? 'ارمِ مجدداً' : 'ارمِ النرد') : st.owe ? 'جاءت 6! العبها أو ارمِ' : 'اضغط حجراً') : 'دوره') : '';
      return `<div class="gz-pn${right ? ' r' : ''}${act ? ' act' : ''}${V.talk[pi] ? ' talk' : ''}" data-pi="${pi}" data-s="${s}" style="--c:${COL[s].a}"><div class="gz-avw"><span class="gz-ava"><span style="display:block;width:100%;height:100%;border-radius:50%;overflow:hidden">${av(online ? S.room.p[pi] : (you ? meU().id : ''), nm(s), [COL[s].a, COL[s].b])}</span>${mb(pi)}<i class="gz-ring"></i></span><div class="gz-nm">${esc(nm(s))}</div><div class="gz-fin">${[0, 1, 2, 3].map(k => `<u class="${k < fin ? 'on' : ''}"></u>`).join('')}</div></div><div class="gz-dw">${dbox}<div class="gz-tn">${tag}</div><div class="gz-bank">${bank}</div></div></div>`;
    };
    const panels = () => { document.querySelectorAll('#gzFs .gz-slot').forEach(sl => { const s = sl.firstElementChild ? +sl.firstElementChild.dataset.s : -1; if (s >= 0) sl.innerHTML = panel(s); }); };
    const tokens = () => {
      const st = S.st, g = $('gzTk'); if (!g) return; const cells = {}, items = [];
      seats.forEach(s => S.disp[s].forEach((p, ti) => { const [r, c] = GM.ludo.cellOf(s, ti, p), k = r + ',' + c; (cells[k] = cells[k] || []).push(items.length); items.push({ s, ti, p, r, c, k }); }));
      const mv = myTurn() && st.phase === 'move' ? GM.ludo.anyMoves(st) : [], ms = GM.ludo.seat(st), order = items.map((t, i) => i).sort((a, b) => items[a].r - items[b].r);
      g.innerHTML = order.map(i => { const t = items[i], grp = cells[t.k], idx = grp.indexOf(i), off = grp.length > 1 ? (idx - (grp.length - 1) / 2) * 3 : 0, x = t.c * 10 + 5 + off, y = t.r * 10 + 5 - Math.abs(off) * .3, can = mv.includes(t.ti) && t.s === ms, hop = S.mv && S.mv.s === t.s && S.mv.t === t.ti;
        return `<g class="gz-tk${can ? ' can' : ''}${hop ? ' hop' : ''}" data-t="${t.ti}" style="transform:translate(${x}px,${y}px)"><g transform="rotate(${-rot * 90}) scale(.7)"><circle class="rg" r="8"/>${G().pawnG(CS.p, t.s, bd.uid)}</g><circle class="hit" r="9"/></g>`; }).join('');
    };
    const msg = () => { const st = S.st, m = $('gzMsg'); if (!m) return; if (st.win !== null) { m.textContent = '🏆 فاز ' + nm(st.win); return; } if (S.busy || S.lock) return; const s = GM.ludo.seat(st); m.innerHTML = `<b style="color:${COL[s].a}">●</b> ` + (myTurn() ? (st.phase === 'roll' ? 'دورك — اضغط النرد 🎲' : st.owe ? 'العب الـ6 بحجر، أو اضغط النرد مجدداً 🎲' : 'اضغط حجراً لتختار رقمه') : 'دور ' + esc(nm(s)) + '…'); };
    const all = () => { panels(); tokens(); msg(); };
    const fxBurst = s => { const el = document.querySelector('.gz-fx[data-fx="' + s + '"]'); if (!el) return; const d = CS.d; el.innerHTML = d === 0 ? '<i></i>' : d === 1 ? '<i></i><i></i>' : d === 3 ? '<i></i>' : Array.from({ length: d === 2 ? 6 : 7 }, () => { const a = Math.random() * 6.28, r = 28 + Math.random() * 18; return `<i style="--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r}px">${d === 2 ? '✦' : ''}</i>`; }).join(''); };
    const stepTo = (s, ti, to, done) => { let cur = S.disp[s][ti]; S.mv = { s, t: ti }; const go = () => { if (!S) return; if (cur === to) { S.mv = null; return done(); } cur = cur === -1 ? 0 : cur + 1; S.disp[s][ti] = cur; tokens(); snd().step(CS.p); later(go, 120); }; go(); };
    const settle = ns => {
      const old = S.st, rolled = (ns.rc || 0) > (old.rc || 0), lm = ns.last, byMe = S.rolledByMe; S.rolledByMe = 0; S.st = ns; S.busy = 1;
      const fin = () => { seats.forEach(s => S.disp[s] = ns.tok[s].slice()); S.busy = 0; S.mv = null; S.tum = -1; all(); if (lm && lm.cap) { snd().cap(); buzz(80); } else if (lm && lm.fin) snd().fin(); if (lm && lm.pass) say(lm.why === 'six3' ? '🎲 ثلاث ستات متتالية — ضاع الدور' : 'لا توجد حركة متاحة'); if (ns.win !== null) win(); if (S) next(); };
      const play = () => { S.tum = -1; if (rolled) { panels(); fxBurst(ns.dseat); if (ns.die === 6) snd().six(); } if (lm && lm.to != null && lm.ti != null && lm.from != null) stepTo(lm.seat, lm.ti, lm.to, fin); else later(fin, rolled ? 450 : 0); };
      if (rolled && !byMe) { S.tum = ns.dseat; S.st = old; panels(); S.st = ns; snd().roll(CS.d); later(play, 450); } else play();
    };
    const win = () => { snd().win(); buzz([80, 40, 80]); const w = document.createElement('div'); w.className = 'gz-over'; const s = S.st.win, you = online ? s === seats[S.pi] : s === 0; w.innerHTML = `<div><span>${you ? '🏆' : '😅'}</span><b>${you ? 'مبروك! فزت' : 'فاز ' + esc(nm(s))}</b><button class="gz-btn" id="gzAg">${online ? 'رجوع' : 'العب مجدداً'}</button><button class="gz-btn ghost" id="gzBk2">الألعاب</button></div>`; root().appendChild(w); $('gzBk2').onclick = () => render(); $('gzAg').onclick = () => { if (online) return render(); startLudo(seats.length, S.lvl); }; };
    const mv2 = (ns, c) => { const p = String(c).split(':'); return GM.ludo.move(ns, +p[0], p.length > 1 ? +p[1] : undefined); };
    const apply = async (a, c, rp) => {
      if (S.busy && !rp) return; const st = S.st;
      if (online && !rp && (a === 'move' || a === 'sel')) {
        const ns = JSON.parse(JSON.stringify(st)); const err = a === 'sel' ? GM.ludo.sel(ns, c) : mv2(ns, c);
        if (!err) { const q = api('/api/gm/act', { id: S.room.id, a, c }); if (a === 'sel') { S.st = ns; all(); } else settle(ns); q.then(r => { if (r.j && r.j.room && S) { S.room = r.j.room; if (r.j.room.st.v !== S.st.v) S.sync(r.j.room.st); } }); return; }
      }
      if (online) { const r = await (rp || api('/api/gm/act', { id: S.room.id, a, c })); if (rp) S.busy = 0; if (r.j && r.j.room) { S.room = r.j.room; if (r.j.room.st.v !== S.st.v) { settle(JSON.parse(JSON.stringify(r.j.room.st))); return; } } all(); return; }
      const ns = JSON.parse(JSON.stringify(st)); const err = a === 'roll' ? GM.ludo.roll(ns, Math.random()) : a === 'sel' ? GM.ludo.sel(ns, c) : mv2(ns, c); if (err) return; if (a === 'sel') { S.st = ns; all(); return; } settle(ns);
    };
    const rollNow = () => { S.tum = GM.ludo.seat(S.st); S.rolledByMe = 1; S.busy = 1; panels(); snd().roll(CS.d); if (online) { const rp = api('/api/gm/act', { id: S.room.id, a: 'roll' }); later(() => apply('roll', null, rp), 450); } else later(() => { S.busy = 0; apply('roll'); }, 750); };
    S.sync = ns => { if (S.busy) { S.q.push(ns); return; } if (ns.v === S.st.v) return; settle(JSON.parse(JSON.stringify(ns))); };
    S.ref = () => { if (S && S.st) all(); };
    const next = () => {
      while (S.q && S.q.length && S.q[0].v <= S.st.v) S.q.shift(); if (S.q && S.q.length && !S.busy) { const ns = S.q.shift(); return settle(JSON.parse(JSON.stringify(ns))); }
      const st = S.st; if (st.win !== null || S.lock) return;
      if (S.mode === 'ai' && GM.ludo.seat(st) !== 0) {
        if (st.phase === 'roll') later(() => { if (!S || S.busy || S.st.phase !== 'roll') return; rollNow(); }, 650);
        if (st.phase === 'move') later(() => { if (!S || S.busy) return; apply('move', GM.ludo.ai(S.st)); }, 750);
      }
      msg(); panels();
    };
    S.next = next; apBar();
    $('gzFs').addEventListener('click', e => {
      const d = e.target.closest('[data-roll]'); if (d) { if (!S.busy && myTurn() && (S.st.phase === 'roll' || (S.st.phase === 'move' && S.st.owe))) { popClose(); rollNow(); } return; }
      if (!e.target.closest('.gz-pop')) popClose();
      const b = e.target.closest('[data-bi]'); if (b && !S.busy && myTurn() && S.st.phase === 'move') { const i = +b.dataset.bi; if (!S.st.used[i] && S.st.si !== i) apply('sel', i); }
    });
    const popClose = () => { const p = document.querySelector('.gz-pop'); if (p) p.remove(); };
    $('gzTk').onclick = e => {
      const g = e.target.closest('.gz-tk'); if (!g || !g.classList.contains('can') || S.busy) return; e.stopPropagation(); popClose();
      const ti = +g.dataset.t, opts = GM.ludo.diceFor(S.st, ti);
      if (opts.length <= 1) return apply('move', opts.length ? ti + ':' + opts[0] : ti);
      const f = $('gzFs'), fr = f.getBoundingClientRect(), r = g.getBoundingClientRect(), p = document.createElement('div'); p.className = 'gz-pop';
      p.innerHTML = '<small>العب بـ</small>' + opts.map(k => `<button type="button" data-k="${k}">${miniDie(S.st.dv[k], 'pick')}</button>`).join('');
      f.appendChild(p); const w = p.offsetWidth; p.style.left = Math.max(8, Math.min(fr.width - w - 8, r.left - fr.left + r.width / 2 - w / 2)) + 'px'; p.style.top = Math.max(60, r.top - fr.top - p.offsetHeight - 8) + 'px';
      p.onclick = ev => { const b = ev.target.closest('[data-k]'); if (!b) return; ev.stopPropagation(); popClose(); apply('move', ti + ':' + b.dataset.k); };
    };
    const rs = $('gzRs'); if (rs) rs.onclick = async () => { if (confirm('تستسلم وتنهي المباراة؟')) { await api('/api/gm/act', { id: S.room.id, a: 'resign' }); render(); } };
    all(); if (!S.lock) next();
  }

  /* ================= إكس أو ================= */
  function xoUI() {
    const st0 = S.mode === 'online' ? S.room.st : S.st; S.st = st0; const online = S.mode === 'online', T = frameT();
    fs('', 'إكس – أو', `<div class="gz-xwrap"><div class="gz-xo" id="gzBd" style="background:${T.frame};--xc:${T.cell}"></div><svg class="gz-wl" id="gzWl" viewBox="0 0 100 100" preserveAspectRatio="none"></svg></div><div class="gz-sc" id="gzSc"></div><div class="gz-dm" id="gzMsg"></div><div style="text-align:center"><button type="button" class="gz-btn" id="gzNx" hidden>جولة جديدة</button> ${online ? '<button type="button" class="gz-btn ghost" id="gzRs" style="height:34px;font-size:12px">استسلام</button>' : ''}</div><div style="display:flex;justify-content:space-between;direction:ltr;padding:0 8px" id="gzXb"></div>`, { dock: 1 });
    const nm = i => S.names[i], mark = i => i === 0 ? '❌' : '⭕', cl = ['#ff4d6d', '#2d9bff'];
    const pn = (i, st) => { const act = !st.over && st.turn === i, you = online ? i === S.pi : i === 0; return `<div class="gz-pn${i ? ' r' : ''}${act ? ' act' : ''}${V.talk[i] ? ' talk' : ''}" data-pi="${i}" style="--c:${cl[i]}"><div class="gz-avw"><span class="gz-ava"><span style="display:block;width:100%;height:100%;border-radius:50%;overflow:hidden">${av(online ? S.room.p[i] : (you ? meU().id : ''), nm(i), i ? ['#5fd0ff', '#1558b8'] : ['#ff6f9f', '#b8202e'])}</span>${mb(i)}<i class="gz-ring"></i></span><div class="gz-nm">${esc(nm(i))}</div></div><div class="gz-dw" style="justify-content:center;min-height:60px"><div style="font-size:30px">${mark(i)}</div><div class="gz-tn">${act ? (you ? 'دورك' : 'دوره') : ''}</div></div></div>`; };
    const paint = anim => {
      const st = S.st; $('gzBd').innerHTML = st.b.map((v, i) => `<button type="button" data-c="${i}" class="${v ? v : ''}${st.last === i && anim ? ' pop' : ''}${st.win && st.win.includes(i) ? ' win' : ''}" ${v || st.over || S.lock ? 'disabled' : ''}>${v === 'X' ? '<svg viewBox="0 0 40 40"><path d="M9 9L31 31M31 9L9 31"/></svg>' : v === 'O' ? '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="11"/></svg>' : ''}</button>`).join('');
      $('gzXb').innerHTML = pn(0, st) + pn(1, st); $('gzSc').innerHTML = `<span>${esc(nm(0))} <b>${st.w[0]}</b></span><span>تعادل <b>${st.d}</b></span><span>${esc(nm(1))} <b>${st.w[1]}</b></span>`;
      const wl = $('gzWl'); wl.innerHTML = ''; if (st.win) { const wr = wl.getBoundingClientRect(), bt = $('gzBd').querySelectorAll('[data-c]'), mid = i => { const r = bt[i].getBoundingClientRect(); return [r.left + r.width / 2 - wr.left, r.top + r.height / 2 - wr.top]; }, [x1, y1] = mid(st.win[0]), [x2, y2] = mid(st.win[st.win.length - 1]); wl.setAttribute('viewBox', '0 0 ' + wr.width + ' ' + wr.height); wl.setAttribute('preserveAspectRatio', 'none'); wl.innerHTML = `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" pathLength="1" style="stroke-width:${Math.max(6, wr.width / 40)}"/>`; }
      let m; if (st.over) m = st.win ? (S.mode === 'ai' ? (st.turn === 0 ? '🎉 فزت!' : '😅 فاز الجهاز') : '🎉 فاز ' + nm(st.turn)) : '🤝 تعادل'; else m = online ? (st.turn === S.pi ? 'دورك — ' + mark(S.pi) : 'دور ' + nm(st.turn) + '…') : (st.turn === 0 ? 'دورك ❌' : 'الجهاز يفكّر…');
      $('gzMsg').textContent = m; $('gzNx').hidden = !st.over;
    };
    const sfx = () => { snd().step(S.st.last >= 0 && S.st.b[S.st.last] === 'X' ? 0 : 4); if (S.st.over && S.st.win) { snd().win(); buzz(60); } };
    S.sync = ns => { const ov = S.st.v; S.st = ns; paint(ns.v !== ov); if (ns.v !== ov) sfx(); };
    S.ref = () => { if (S && S.st) paint(false); };
    const doMove = async c => {
      const st = S.st; if (st.over || S.lock) return;
      if (online) { if (st.turn !== S.pi || (S.room.ap && S.room.ap[S.pi])) return; const bak = JSON.parse(JSON.stringify(st)); if (GM.xo.move(st, S.pi, c)) return; sfx(); paint(true); const r = await api('/api/gm/act', { id: S.room.id, a: 'move', c }); if (r.j && r.j.room && S) { S.room = r.j.room; if (r.j.room.st.v !== S.st.v || JSON.stringify(r.j.room.st.b) !== JSON.stringify(S.st.b)) S.sync(S.room.st); } else if (!r.ok && S) { S.st = bak; paint(false); } return; }
      if (st.turn !== 0) return; if (GM.xo.move(st, 0, c)) return; sfx(); paint(true); aiTurn();
    };
    const aiTurn = () => { if (S.mode !== 'ai' || S.st.over || S.st.turn !== 1) return; later(() => { if (!S || S.mode !== 'ai') return; GM.xo.move(S.st, 1, GM.xo.ai(S.st, 'mid')); sfx(); paint(true); }, 600); };
    S.next = aiTurn;
    $('gzBd').onclick = e => { const b = e.target.closest('[data-c]'); if (b) doMove(+b.dataset.c); };
    $('gzNx').onclick = async () => { if (online) { const r = await api('/api/gm/act', { id: S.room.id, a: 'next' }); if (r.j && r.j.room) { S.room = r.j.room; S.sync(S.room.st); } return; } GM.xo.next(S.st); paint(false); aiTurn(); };
    const rs = $('gzRs'); if (rs) rs.onclick = async () => { if (confirm('تستسلم وتنهي المباراة؟')) { await api('/api/gm/act', { id: S.room.id, a: 'resign' }); render(); } };
    paint(false); apBar(); if (!S.lock) aiTurn();
  }

  /* حماية: أي خطأ داخل اللعبة يظهر على الشاشة بدل أن يبدو أن الزر لا يعمل */
  function oops(n, e) {
    try { console.error(n, e); } catch (x) { }
    let m = (e && e.message) || String(e); if (!window.GXA) m += ' — ملف gx-art.js غير محمّل أو قديم';
    let b = $('gzOops'); if (!b) { b = document.createElement('div'); b.id = 'gzOops'; b.style.cssText = 'position:fixed;left:10px;right:10px;bottom:96px;z-index:2147483000;background:#7a1020;color:#fff;padding:12px 14px;border-radius:14px;font:13px/1.6 system-ui,sans-serif;direction:rtl;text-align:right;box-shadow:0 10px 30px #000a'; b.onclick = () => b.remove(); document.body.appendChild(b); }
    b.textContent = '⚠ خطأ في اللعبة [' + n + ']: ' + m + ' (اضغط للإخفاء — صوّر هذه الرسالة وأرسلها لي)';
  }
  const guardFn = (n, f) => function () { try { const r = f.apply(this, arguments); if (r && typeof r.catch === 'function') r.catch(e => oops(n, e)); return r; } catch (e) { oops(n, e); } };
  lobby = guardFn('lobby', lobby); custSheet = guardFn('custSheet', custSheet); aiSheet = guardFn('aiSheet', aiSheet); friendList = guardFn('friendList', friendList);
  openRoom = guardFn('openRoom', openRoom); enterGame = guardFn('enterGame', enterGame); startXo = guardFn('startXo', startXo); startLudo = guardFn('startLudo', startLudo);
  ludoUI = guardFn('ludoUI', ludoUI); xoUI = guardFn('xoUI', xoUI); waitScreen = guardFn('waitScreen', waitScreen); countdown = guardFn('countdown', countdown); render = guardFn('render', render);
  return { render };
})();
