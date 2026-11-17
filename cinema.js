/* ===================== السينما: عرض احترافي + مشاهدة مشتركة مع الأصدقاء ===================== */
(function () {
  'use strict';
  const $$ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  async function api(path, body) {
    try { const r = await fetch(path, body ? { method: 'POST', headers: { authorization: 'Bearer ' + getToken(), 'content-type': 'application/json' }, body: JSON.stringify(body) } : { headers: { authorization: 'Bearer ' + getToken() } }); let j = null; try { j = await r.json(); } catch (e) { } return { ok: r.ok, status: r.status, j }; } catch (e) { return { ok: false, status: 0, j: null }; }
  }
  const ERR = { no_key: 'خدمة الأفلام غير مفعّلة بعد: يجب إضافة المفتاح (TMDB_KEY / YT_KEY) في إعدادات الـ Worker.', bad_key: 'مفتاح TMDB غير صحيح.', quotaExceeded: 'انتهت حصة بحث يوتيوب لهذا اليوم، جرّب غداً.', net: 'تعذّر الاتصال، تحقق من الإنترنت.' };
  const errTxt = j => ERR[j && j.error] || 'تعذّر التحميل حالياً. حاول مرة ثانية.';
  const M = { genres: [], rows: {}, hero: null, built: false, q: '', room: null, rt: 0, off: 0 };
  const curV = () => { const v = document.querySelector('.view.on'); return v ? v.id.slice(2) : ''; };

  const base = $$('v-cinema') || $$('v-draw') || $$('v-more');
  if (!$$('v-movies')) {
    const s = document.createElement('section'); s.className = 'view'; s.id = 'v-movies';
    s.innerHTML = `<div class="cm-top"><button type="button" class="btn ghost sm" data-go="more"><svg class="i"><use href="#i-back"/></svg>رجوع</button><h2 class="gold">السينما 🎬</h2></div>
      <form class="cm-search" id="cmForm"><input id="cmQ" type="search" placeholder="ابحث عن فيلم…" autocomplete="off" enterkeyhint="search"><button type="submit" aria-label="بحث">🔎</button></form>
      <div id="cmNote" class="cm-note" hidden></div>
      <div id="cmRes" hidden></div>
      <div id="cmHome"></div>`;
    base.parentNode.insertBefore(s, base.nextSibling);
  }
  const root = () => $$('v-movies');

  /* ---------- الصفحة الرئيسية ---------- */
  const poster = m => m.poster ? `<img loading="lazy" src="${esc(m.poster)}" alt="${esc(m.title)}">` : `<span class="cm-np">🎬</span>`;
  const cardH = m => `<button type="button" class="cm-card" data-mid="${m.id}"><span class="cm-pw">${poster(m)}${m.rating ? `<i class="cm-rt">⭐ ${m.rating}</i>` : ''}</span><b>${esc(m.title)}</b><small>${esc(m.year)}${m.rating ? ' · ⭐ ' + m.rating : ''}</small></button>`;
  function note(t) { const n = $$('cmNote'); n.hidden = !t; n.textContent = t || ''; }
  async function build() {
    const h = $$('cmHome'); h.innerHTML = '<div class="cm-load">جارِ تحميل الأفلام…</div>';
    const g = await api('/api/cinema/genres'); if (!g.ok) { h.innerHTML = ''; note(errTxt(g.j)); return; }
    M.genres = g.j.genres; if (!g.j.tmdb) { h.innerHTML = ''; note(ERR.no_key); return; }
    note(''); h.innerHTML = '<div id="cmHero"></div>' + M.genres.map(x => `<section class="cm-row" data-g="${x.k}"><div class="cm-rh"><h3>${x.i} ${esc(x.n)}</h3><button type="button" class="cm-ref" data-ref="${x.k}">🔄 تحديث</button></div><div class="cm-strip" id="cmS-${x.k}"><div class="cm-load">…</div></div></section>`).join('');
    M.built = true; const first = M.genres.slice(0, 3); for (const x of first) await loadRow(x.k, true); loadRest();
  }
  async function loadRest() { for (const x of M.genres.slice(3)) { if (curV() !== 'movies') return; await loadRow(x.k, true); } }
  async function loadRow(k) {
    const st = $$('cmS-' + k); if (!st) return; const r = await api('/api/cinema/list?g=' + k);
    if (!r.ok) { st.innerHTML = `<div class="cm-load">${esc(errTxt(r.j))}</div>`; return; }
    M.rows[k] = r.j.items; st.innerHTML = r.j.items.map(cardH).join('') || '<div class="cm-load">لا نتائج</div>'; st.scrollLeft = 0;
    if (!M.hero && r.j.items[0] && r.j.items[0].back) { M.hero = r.j.items[0]; const hr = $$('cmHero'); if (hr) hr.innerHTML = `<button type="button" class="cm-hero" data-mid="${M.hero.id}" style="background-image:linear-gradient(0deg,#0b0614 4%,rgba(11,6,20,.1) 70%),url('${esc(M.hero.back)}')"><small>مقترح لك الليلة</small><b>${esc(M.hero.title)}</b><span>▶ التفاصيل</span></button>`; }
  }
  $$('cmForm').addEventListener('submit', async e => {
    e.preventDefault(); const q = $$('cmQ').value.trim(), R = $$('cmRes'); M.q = q;
    if (q.length < 2) { R.hidden = true; $$('cmHome').hidden = false; return; }
    $$('cmHome').hidden = true; R.hidden = false; R.innerHTML = '<div class="cm-load">جارِ البحث…</div>';
    const [a, y] = await Promise.all([api('/api/cinema/search?q=' + encodeURIComponent(q)), api('/api/cinema/yt?q=' + encodeURIComponent(q))]);
    let h = `<div class="cm-rh"><h3>نتائج «${esc(q)}»</h3><button type="button" class="cm-ref" id="cmClear">✕ مسح</button></div>`;
    h += a.ok ? (a.j.items.length ? `<div class="cm-grid">${a.j.items.map(cardH).join('')}</div>` : '<div class="cm-load">لا توجد أفلام بهذا الاسم</div>') : `<div class="cm-load">${esc(errTxt(a.j))}</div>`;
    h += '<div class="cm-rh"><h3>▶ على يوتيوب (قابلة للتشغيل هنا)</h3></div>' + (y.ok ? ytList(y.j.items) : `<div class="cm-load">${esc(errTxt(y.j))}</div>`);
    R.innerHTML = h; R.scrollIntoView({ block: 'start' });
  });
  const ytList = items => items && items.length ? `<div class="cm-yt">${items.map(v => `<button type="button" class="cm-ytc" data-vid="${esc(v.vid)}" data-vt="${esc(v.title)}"><img loading="lazy" src="${esc(v.thumb)}" alt=""><span><b>${esc(v.title)}</b><small>${esc(v.ch)}</small></span></button>`).join('')}</div>` : '<div class="cm-load">لا نتائج على يوتيوب</div>';

  /* ---------- نافذة التفاصيل ---------- */
  function modal(html, cls) { closeModal(); const d = document.createElement('div'); d.id = 'cmModal'; d.className = cls || ''; d.innerHTML = `<div class="cmm-bg"></div><div class="cmm-box">${html}</div>`; document.body.appendChild(d); d.querySelector('.cmm-bg').onclick = closeModal; requestAnimationFrame(() => d.classList.add('on')); return d; }
  function closeModal() { const d = $$('cmModal'); if (d) d.remove(); }
  async function detail(id) {
    const d = modal('<div class="cm-load" style="padding:50px 10px">…</div>'); const r = await api('/api/cinema/movie?id=' + id);
    if (!r.ok) { d.querySelector('.cmm-box').innerHTML = `<div class="cm-load">${esc(errTxt(r.j))}</div><button type="button" class="btn ghost" data-x>إغلاق</button>`; d.onclick = e => { if (e.target.closest('[data-x]')) closeModal(); }; return; }
    const m = r.j;
    d.querySelector('.cmm-box').innerHTML = `<div class="cmd-bk" style="background-image:linear-gradient(0deg,#150a24 5%,rgba(21,10,36,.2)),url('${esc(m.back || m.poster)}')"><button type="button" class="cmd-x" data-x aria-label="إغلاق">✕</button></div>
      <div class="cmd-in"><div class="cmd-hd">${m.poster ? `<img src="${esc(m.poster)}" alt="">` : ''}<div><h2>${esc(m.title)}</h2><small>${esc(m.year)}${m.mins ? ' · ' + m.mins + ' د' : ''}${m.rating ? ' · ⭐ ' + m.rating : ''}</small><div class="cmd-g">${(m.genres || []).map(g => `<i>${esc(g)}</i>`).join('')}</div></div></div>
      <p class="cmd-ab">${esc(m.about || 'لا يوجد وصف.')}</p>
      <div class="cmd-act">${(m.trailers || []).length ? `<button type="button" class="btn" data-vid="${esc(m.trailers[0].vid)}" data-vt="${esc(m.title + ' — إعلان')}">▶ الإعلان</button>` : ''}<button type="button" class="btn ghost" data-find="${esc(m.title)}|${esc(m.year)}">🔎 ابحث عن الفيلم كاملاً</button></div><div id="cmFind"></div></div>`;
    d.onclick = async e => {
      if (e.target.closest('[data-x]')) return closeModal();
      const f = e.target.closest('[data-find]'); if (f) { const [t, y] = f.dataset.find.split('|'); const box = $$('cmFind'); box.innerHTML = '<div class="cm-load">جارِ البحث في يوتيوب…</div>'; const q = await api('/api/cinema/yt?q=' + encodeURIComponent(t + ' ' + y + ' فيلم كامل مترجم')); box.innerHTML = q.ok ? '<small class="cm-hint">تظهر هنا فقط الفيديوهات المسموح تشغيلها داخل التطبيق من القنوات الأصلية.</small>' + ytList(q.j.items) : `<div class="cm-load">${esc(errTxt(q.j))}</div>`; return; }
      const v = e.target.closest('[data-vid]'); if (v) choose(v.dataset.vid, v.dataset.vt);
    };
  }
  root().addEventListener('click', e => {
    const c = e.target.closest('[data-mid]'); if (c) return detail(c.dataset.mid);
    const r = e.target.closest('[data-ref]'); if (r) { const s = $$('cmS-' + r.dataset.ref); if (s) s.innerHTML = '<div class="cm-load">…</div>'; return loadRow(r.dataset.ref); }
    if (e.target.closest('#cmClear')) { $$('cmQ').value = ''; $$('cmRes').hidden = true; $$('cmHome').hidden = false; return; }
    const v = e.target.closest('[data-vid]'); if (v) choose(v.dataset.vid, v.dataset.vt);
  });

  /* ---------- اختيار طريقة المشاهدة ---------- */
  function choose(vid, title) {
    const d = modal(`<h3 class="cmc-h">${esc(title)}</h3><button type="button" class="btn" data-m="solo">▶ شاهد وحدك</button>${(window.people && people.partnerId && people.partnerId() && !document.body.classList.contains('nolegacy')) ? '<button type="button" class="btn ghost" data-m="partner">💞 شاهد مع شريكي</button>' : ''}<button type="button" class="btn ghost" data-m="friends">👥 شاهد مع أصدقاء</button><button type="button" class="btn ghost" data-x>إلغاء</button>`, 'cm-small');
    d.onclick = async e => {
      if (e.target.closest('[data-x]')) return closeModal();
      const b = e.target.closest('[data-m]'); if (!b) return;
      if (b.dataset.m === 'solo') { closeModal(); return play(vid, title, null); }
      if (b.dataset.m === 'partner') { const pid = people.partnerId(); const r = await api('/api/cinema/room', { act: 'create', vid, title, invite: [pid] }); closeModal(); if (r.ok) play(vid, title, r.j.id); else toast('تعذّر إنشاء الغرفة'); return; }
      const fr = (window.friends && friends.list()) || [];
      if (!fr.length) { toast('أضف صديقاً أولاً من صفحة الأصدقاء'); return; }
      const sel = new Set();
      d.querySelector('.cmm-box').innerHTML = `<h3 class="cmc-h">اختر من تدعوهم</h3><div class="cmc-fr">${fr.map(f => `<button type="button" class="cmc-f" data-f="${f.id}">${people.avatar(f.id, 'fs-av')}<b>${esc(f.name)}</b></button>`).join('')}</div><button type="button" class="btn" id="cmcGo" disabled>🎬 ابدأ الغرفة</button><button type="button" class="btn ghost" data-x>إلغاء</button>`;
      d.onclick = async e2 => {
        if (e2.target.closest('[data-x]')) return closeModal();
        const f = e2.target.closest('[data-f]'); if (f) { const id = f.dataset.f; sel.has(id) ? sel.delete(id) : sel.add(id); f.classList.toggle('on', sel.has(id)); $$('cmcGo').disabled = !sel.size; return; }
        if (e2.target.closest('#cmcGo') && sel.size) { const r = await api('/api/cinema/room', { act: 'create', vid, title, invite: [...sel] }); closeModal(); if (r.ok) play(vid, title, r.j.id); else toast('تعذّر إنشاء الغرفة'); }
      };
    };
  }

  /* ---------- المشغّل + الغرفة ---------- */
  const PL = { p: null, ready: false, id: '', vid: '', sup: 0, last: 0, tm: 0, names: {}, chatN: 0, pend: null };
  function loadYT() { return new Promise((res, rej) => { if (window.YT && YT.Player) return res(); const w = () => { if (window.YT && YT.Player) { clearInterval(i); res(); } }; const i = setInterval(w, 200); if (!document.getElementById('ytapi')) { const s = document.createElement('script'); s.id = 'ytapi'; s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => rej(); document.head.appendChild(s); } setTimeout(() => { clearInterval(i); if (!(window.YT && YT.Player)) rej(); }, 15000); }); }
  async function play(vid, title, room) {
    closeModal(); const old = $$('cmPlayer'); if (old) old.remove(); stop();
    PL.id = room || ''; PL.vid = vid; PL.chatN = 0;
    const d = document.createElement('div'); d.id = 'cmPlayer';
    d.innerHTML = `<div class="cp-bar"><button type="button" class="btn ghost sm" id="cpBack">✕ خروج</button><b id="cpT">${esc(title)}</b><button type="button" class="btn ghost sm" id="cpLs">⛶ عرضي</button>${room ? '<button type="button" class="btn sm" id="cpInv">➕ دعوة</button>' : ''}</div><div class="cp-box"><div id="cpFrame"></div><div class="cv2" id="cv2"><button type="button" class="cv-i" id="cpMute2" aria-label="الصوت">🔊</button><div class="cv-pn"><button type="button" class="vs" data-vd="-10" aria-label="خفض">−</button><input type="range" id="cpVol2" min="0" max="100" value="100" aria-label="مستوى الصوت"><button type="button" class="vs" data-vd="10" aria-label="رفع">＋</button><b id="cpPct2">100</b></div></div><button type="button" class="cp-go" id="cpGo" style="display:none">▶ اضغط للتشغيل</button></div><div class="cp-vol"><button type="button" id="cpMute" aria-label="كتم">🔊</button><button type="button" class="vs" data-vd="-10" aria-label="خفض">−</button><input type="range" id="cpVol" min="0" max="100" value="100" aria-label="مستوى الصوت"><button type="button" class="vs" data-vd="10" aria-label="رفع">＋</button><b id="cpPct">100</b></div>
      ${room ? '<div class="cp-who" id="cpWho"></div><div class="cp-chat"><div class="cp-log" id="cpLog"></div><form id="cpForm"><input id="cpIn" placeholder="اكتب للمشاهدين…" autocomplete="off" maxlength="300"><button type="submit">➤</button></form></div>' : '<small class="cp-hint">الترجمة العربية تظهر تلقائياً إن كانت متوفرة، ويمكنك تغييرها من ⚙️ داخل المشغّل.</small>'}`;
    document.body.appendChild(d); document.body.classList.add('cm-playing');
    $$('cpBack').onclick = leave; $$('cpLs').onclick = () => window.fdLandscape && fdLandscape(document.querySelector('#cmPlayer .cp-box')); window.fdRotate && fdRotate(document.querySelector('#cmPlayer .cp-box'));
    const fill = (el, v) => { try { el.style.setProperty('--p', v + '%'); } catch (e) { } };
    const vs = src => { try { const a = $$('cpVol'), b = $$('cpVol2'); if (src) { a.value = b.value = src.value; } const v = +a.value; fill(a, v); fill(b, v); const ic = v === 0 ? '🔇' : v < 40 ? '🔈' : v < 75 ? '🔉' : '🔊'; $$('cpMute').textContent = ic; $$('cpMute2').textContent = ic; $$('cpPct').textContent = v; $$('cpPct2').textContent = v; try { localStorage.setItem('lana_cvol', String(v)); } catch (e) { } if (!PL.p || !PL.p.setVolume) return; PL.p.setVolume(v); v === 0 ? PL.p.mute() : PL.p.unMute(); } catch (e) { } };
    let cvT = 0; const cvOpen = () => { const c = $$('cv2'); if (!c) return; c.classList.add('open'); clearTimeout(cvT); cvT = setTimeout(() => c.classList.remove('open'), 3500); };
    $$('cpVol').oninput = () => vs($$('cpVol')); $$('cpVol2').oninput = () => { vs($$('cpVol2')); cvOpen(); };
    const tgl = () => { const r = $$('cpVol'); r.value = +r.value === 0 ? 70 : 0; vs(r); }; $$('cpMute').onclick = tgl; $$('cpMute2').onclick = () => { const c = $$('cv2'); if (c.classList.contains('open')) { tgl(); cvOpen(); } else cvOpen(); };
    d.querySelectorAll('.vs').forEach(bt => bt.onclick = () => { const r = $$('cpVol'); r.value = Math.max(0, Math.min(100, +r.value + +bt.dataset.vd)); vs(r); if (bt.closest('.cv2')) cvOpen(); });
    try { const sv = localStorage.getItem('lana_cvol'); if (sv !== null && +sv >= 0) { $$('cpVol').value = $$('cpVol2').value = +sv; } } catch (e) { } vs();
    $$('cpGo').onclick = () => { try { PL.sup = Date.now() + 2500; PL.p.playVideo(); } catch (e) { } $$('cpGo').style.display = 'none'; poll(true); };
    if (room) { $$('cpInv').onclick = invite; $$('cpForm').onsubmit = async e => { e.preventDefault(); const x = $$('cpIn').value.trim(); if (!x) return; $$('cpIn').value = ''; await api('/api/cinema/room', { act: 'say', id: PL.id, x }); poll(); }; }
    if (room) { poll(); PL.tm = setInterval(() => { if (!$$('cmPlayer')) return stop(); poll(); localSeek(); }, 1000); }
    try { await loadYT(); } catch (e) { $$('cpFrame').innerHTML = '<div class="cm-load">تعذّر تحميل المشغّل. تأكد من الإنترنت.</div>'; return; }
    if (room) PL.sup = Date.now() + 4000; PL.want = false;
    PL.p = new YT.Player('cpFrame', { width: '100%', height: '100%', videoId: vid, playerVars: { playsinline: 1, autoplay: 1, rel: 0, cc_lang_pref: 'ar', cc_load_policy: 1, hl: 'ar', fs: 1, modestbranding: 1 }, events: { onReady: () => { PL.ready = true; vs(); if (room) { poll(true); setTimeout(chkPlay, 2500); } }, onStateChange: ev => { if (!PL.id || PL.sup > Date.now()) return; if (ev.data === 1 || ev.data === 2) push(); }, onError: () => { toast('هذا الفيديو لا يسمح بالتشغيل داخل التطبيق'); } } });
  }
  function cur() { try { return PL.p.getCurrentTime() || 0; } catch (e) { return 0; } }
  function playing() { try { return PL.p.getPlayerState() === 1; } catch (e) { return false; } }
  async function push() { if (!PL.id || !PL.ready) return; PL.last = cur(); await api('/api/cinema/room', { act: 'state', id: PL.id, st: { p: playing() ? 1 : 0, t: cur() } }); }
  function chkPlay() { try { const b = $$('cpGo'); if (!b || !PL.p) return; const want = PL.want; if (want && !playing()) b.style.display = ''; } catch (e) { } }
  function localSeek() { if (!PL.ready || PL.sup > Date.now()) return; const c = cur(); const pp = playing() ? 1 : 0; if (PL.isHost && pp !== PL.lastP) { PL.lastP = pp; push(); } if (playing() && Math.abs(c - PL.last - 2) > 3.5) push(); PL.last = c; }
  let busy = false;
  async function poll() {
    if (!PL.id || busy) return; busy = true;
    try {
      const r = await api('/api/cinema/room?id=' + PL.id); if (!r.ok) { if (r.status === 404 || r.status === 403) { toast('انتهت الغرفة'); leave(true); } return; }
      const R = r.j.room, off = r.j.now - Date.now(); PL.names = r.j.names; PL.isHost = R.host === (people.me() || {}).id;
      const who = $$('cpWho'); if (who) who.innerHTML = '👥 ' + R.members.map(u => esc((PL.names[u] || {}).name || '؟')).join('، ') + (R.inv.length ? ' <em>· بانتظار: ' + R.inv.map(u => esc((PL.names[u] || {}).name || '؟')).join('، ') + '</em>' : '');
      const lg = $$('cpLog'); if (lg && R.chat.length !== PL.chatN) { PL.chatN = R.chat.length; lg.innerHTML = R.chat.map(m => m.sys ? `<div class="cp-sys">${esc((PL.names[m.u] || {}).name || '')} ${esc(m.x)}</div>` : `<div class="cp-m"><b>${esc((PL.names[m.u] || {}).name || '؟')}</b> ${esc(m.x)}</div>`).join(''); lg.scrollTop = lg.scrollHeight; }
      if (!PL.ready) return;
      if (R.vid && R.vid !== PL.vid) { PL.vid = R.vid; $$('cpT').textContent = R.title; PL.sup = Date.now() + 2500; PL.p.loadVideoById(R.vid, R.st.t || 0); }
      const st = R.st; if (st.by === (people.me() || {}).id) return;
      const exp = (st.t || 0) + (st.p ? (Date.now() + off - st.at) / 1000 : 0), c = cur(), isP = playing();
      if (st.at === PL._seenAt && !(Math.abs(c - exp) > 4)) { if (PL.want && !isP && $$('cpGo')) chkPlay(); return; } PL._seenAt = st.at;
      PL.sup = Date.now() + 2500;
      if (Math.abs(c - exp) > 2.5) PL.p.seekTo(exp, true);
      PL.want = !!st.p; if (st.p && !isP) { PL.p.playVideo(); setTimeout(chkPlay, 1800); } if (!st.p && isP) PL.p.pauseVideo();
      if (st.p === 1 && playing()) { const g = $$('cpGo'); if (g) g.style.display = 'none'; }
    } finally { busy = false; }
  }
  function stop() { clearInterval(PL.tm); PL.tm = 0; try { PL.p && PL.p.destroy(); } catch (e) { } PL.p = null; PL.ready = false; PL._seenAt = 0; }
  async function leave(silent) { const id = PL.id; stop(); const d = $$('cmPlayer'); if (d) d.remove(); document.body.classList.remove('cm-playing'); if (id && silent !== true) await api('/api/cinema/room', { act: 'leave', id }); PL.id = ''; }
  async function invite() {
    const fr = (window.friends && friends.list()) || [], sel = new Set();
    const d = modal(`<h3 class="cmc-h">ادعُ أصدقاء</h3><div class="cmc-fr">${fr.map(f => `<button type="button" class="cmc-f" data-f="${f.id}">${people.avatar(f.id, 'fs-av')}<b>${esc(f.name)}</b></button>`).join('')}</div><button type="button" class="btn" id="cmcGo" disabled>إرسال الدعوة</button><button type="button" class="btn ghost" data-x>إلغاء</button>`, 'cm-small');
    d.onclick = async e => { if (e.target.closest('[data-x]')) return closeModal(); const f = e.target.closest('[data-f]'); if (f) { const id = f.dataset.f; sel.has(id) ? sel.delete(id) : sel.add(id); f.classList.toggle('on', sel.has(id)); $$('cmcGo').disabled = !sel.size; return; } if (e.target.closest('#cmcGo')) { await api('/api/cinema/room', { act: 'invite', id: PL.id, ids: [...sel] }); closeModal(); toast('أُرسلت الدعوة ✅'); poll(); } };
  }
  async function openRoom(id) {
    const r = await api('/api/cinema/room?id=' + id); if (!r.ok) { toast('انتهت هذه الغرفة'); return; }
    const R = r.j.room, host = (r.j.names[R.host] || {}).name || 'صديقك';
    const d = modal(`<h3 class="cmc-h">🎬 دعوة من ${esc(host)}</h3><p class="cmc-p">${esc(R.title || 'فيلم')}</p><button type="button" class="btn" data-j>انضم الآن</button><button type="button" class="btn ghost" data-x>لاحقاً</button>`, 'cm-small');
    d.onclick = async e => { if (e.target.closest('[data-x]')) return closeModal(); if (e.target.closest('[data-j]')) { const j = await api('/api/cinema/room', { act: 'join', id }); closeModal(); if (j.ok) { const rr = await api('/api/cinema/room?id=' + id); play(rr.ok ? rr.j.room.vid : R.vid, R.title, id); } else toast('تعذّر الانضمام'); } };
  }

  function onGo(name) { if (name === 'movies' && !M.built) build(); }
  window.cinema = { onGo, openRoom, leave };
})();
