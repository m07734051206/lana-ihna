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
  const I = (n, s, c) => window.q6i ? q6i(n, s, c) : '';
  const curV = () => { const v = document.querySelector('.view.on'); return v ? v.id.slice(2) : ''; };

  const base = $$('v-cinema') || $$('v-draw') || $$('v-more');
  if (!$$('v-movies')) {
    const s = document.createElement('section'); s.className = 'view'; s.id = 'v-movies';
    s.innerHTML = `<div class="cm-top"><button type="button" class="cm-bk" data-go="more" aria-label="رجوع">${I('back', 20)}</button><div class="cm-tt"><h2>السينما</h2><small>شاهدا معاً… بنفس اللحظة</small></div><span class="cm-logo">${I('film', 24)}</span></div>
      <form class="cm-search" id="cmForm"><span class="cm-si">${I('search', 20)}</span><input id="cmQ" type="search" placeholder="ابحث في يوتيوب أو عن فيلم…" autocomplete="off" enterkeyhint="search"><button type="submit" aria-label="بحث">${I('search', 20)}</button></form>
      <div id="cmNote" class="cm-note" hidden></div>
      <div id="cmLast"></div>
      <div id="cmRes" hidden></div>
      <div id="cmHome"></div>`;
    base.parentNode.insertBefore(s, base.nextSibling);
  }
  const root = () => $$('v-movies');

  /* ---------- الصفحة الرئيسية ---------- */
  const poster = m => m.poster ? `<img loading="lazy" src="${esc(m.poster)}" alt="${esc(m.title)}">` : `<span class="cm-np">${I('film', 30)}</span>`;
  const cardH = m => `<button type="button" class="cm-card" data-mid="${m.id}"><span class="cm-pw">${poster(m)}${m.rating ? `<i class="cm-rt">${I('star', 11)}${m.rating}</i>` : ''}</span><b>${esc(m.title)}</b><small>${esc(m.year)}</small></button>`;
  function note(t) { const n = $$('cmNote'); n.hidden = !t; n.textContent = t || ''; }
  async function build() {
    const h = $$('cmHome'); h.innerHTML = '<div class="cm-load">جارِ تحميل الأفلام…</div>';
    const g = await api('/api/cinema/genres'); if (!g.ok) { h.innerHTML = ''; note(errTxt(g.j)); return; }
    M.genres = g.j.genres; if (!g.j.tmdb) { h.innerHTML = ''; note(ERR.no_key); return; }
    note(''); h.innerHTML = '<div id="cmHero"></div>' + M.genres.map(x => `<section class="cm-row" data-g="${x.k}"><div class="cm-rh"><h3>${esc(x.n)}</h3><button type="button" class="cm-ref" data-ref="${x.k}" aria-label="تحديث القائمة">${I('refresh', 16)}</button></div><div class="cm-strip" id="cmS-${x.k}"><div class="cm-load">…</div></div></section>`).join('');
    M.built = true; const first = M.genres.slice(0, 3); for (const x of first) await loadRow(x.k, true); loadRest();
  }
  async function loadRest() { for (const x of M.genres.slice(3)) { if (curV() !== 'movies') return; await loadRow(x.k, true); } }
  async function loadRow(k) {
    const st = $$('cmS-' + k); if (!st) return; const r = await api('/api/cinema/list?g=' + k);
    if (!r.ok) { st.innerHTML = `<div class="cm-load">${esc(errTxt(r.j))}</div>`; return; }
    M.rows[k] = r.j.items; st.innerHTML = r.j.items.map(cardH).join('') || '<div class="cm-load">لا نتائج</div>'; st.scrollLeft = 0;
    if (!M.hero && r.j.items[0] && r.j.items[0].back) { M.hero = r.j.items[0]; const hr = $$('cmHero'); if (hr) hr.innerHTML = `<button type="button" class="cm-hero" data-mid="${M.hero.id}" style="background-image:linear-gradient(0deg,#0b0614 4%,rgba(11,6,20,.1) 70%),url('${esc(M.hero.back)}')"><small>مقترح لك الليلة</small><b>${esc(M.hero.title)}</b><span>${I('play', 15)}التفاصيل</span></button>`; }
  }
  $$('cmForm').addEventListener('submit', async e => {
    e.preventDefault(); const q = $$('cmQ').value.trim(), R = $$('cmRes'); M.q = q;
    if (q.length < 2) { R.hidden = true; $$('cmHome').hidden = false; return; }
    $$('cmHome').hidden = true; R.hidden = false; R.innerHTML = '<div class="cm-load">جارِ البحث…</div>';
    const [a, y] = await Promise.all([api('/api/cinema/search?q=' + encodeURIComponent(q)), api('/api/cinema/yt?q=' + encodeURIComponent(q))]);
    let h = `<div class="cm-rh"><h3>نتائج «${esc(q)}»</h3><button type="button" class="cm-ref" id="cmClear" aria-label="مسح البحث">${I('close', 16)}</button></div>`;
    h += `<div class="cm-sh">${I('play', 14)}على يوتيوب · تُشغَّل هنا مباشرة</div>` + (y.ok ? ytList(y.j.items) : `<div class="cm-load">${esc(errTxt(y.j))}</div>`);
    h += `<div class="cm-sh">${I('film', 14)}أفلام</div>` + (a.ok ? (a.j.items.length ? `<div class="cm-grid">${a.j.items.map(cardH).join('')}</div>` : '<div class="cm-load">لا توجد أفلام بهذا الاسم</div>') : `<div class="cm-load">${esc(errTxt(a.j))}</div>`);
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
    d.querySelector('.cmm-box').innerHTML = `<div class="cmd-bk" style="background-image:linear-gradient(0deg,#150a24 5%,rgba(21,10,36,.2)),url('${esc(m.back || m.poster)}')"><button type="button" class="cmd-x" data-x aria-label="إغلاق">${I('close', 18)}</button></div>
      <div class="cmd-in"><div class="cmd-hd">${m.poster ? `<img src="${esc(m.poster)}" alt="">` : ''}<div><h2>${esc(m.title)}</h2><small>${esc(m.year)}${m.mins ? ' · ' + m.mins + ' د' : ''}${m.rating ? ' · ' + m.rating + ' / 10' : ''}</small><div class="cmd-g">${(m.genres || []).map(g => `<i>${esc(g)}</i>`).join('')}</div></div></div>
      <p class="cmd-ab">${esc(m.about || 'لا يوجد وصف.')}</p>
      <div class="cmd-act">${(m.trailers || []).length ? `<button type="button" class="btn" data-vid="${esc(m.trailers[0].vid)}" data-vt="${esc(m.title + ' — إعلان')}">${I('play', 16)}الإعلان</button>` : ''}<button type="button" class="btn ghost" data-find="${esc(m.title)}|${esc(m.year)}">${I('search', 16)}ابحث عن الفيلم كاملاً</button><a class="btn ghost" href="https://www.themoviedb.org/movie/${esc(m.id)}?language=ar" target="_blank" rel="noopener noreferrer">${I('ext', 16)}صفحة الفيلم</a></div><div id="cmFind"></div></div>`;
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
    const hasP = window.people && people.partnerId && people.partnerId() && !document.body.classList.contains('nolegacy');
    const d = modal(`<div class="cmc-grab"></div><div class="cmc-t"><span>${I('film', 20)}</span><h3 class="cmc-h">${esc(title)}</h3></div><p class="cmc-p">كيف تحب أن تشاهد؟</p>
      <button type="button" class="cmc-o" data-m="solo"><i>${I('play', 22)}</i><span><b>شاهد وحدك</b><small>تشغيل مباشر داخل التطبيق</small></span></button>
      ${hasP ? `<button type="button" class="cmc-o" data-m="partner"><i>${I('users', 22)}</i><span><b>شاهد مع شريكي</b><small>غرفة خاصة بكما فقط</small></span></button>` : ''}
      <button type="button" class="cmc-o" data-m="friends"><i>${I('userplus', 22)}</i><span><b>شاهد مع صديق</b><small>غرفة خاصة تصله دعوتها في المحادثة</small></span></button>
      <button type="button" class="btn ghost" data-x>إلغاء</button>`, 'cm-small');
    d.onclick = async e => {
      if (e.target.closest('[data-x]')) return closeModal();
      const b = e.target.closest('[data-m]'); if (!b) return;
      if (b.dataset.m === 'solo') { closeModal(); return play(vid, title, null); }
      if (b.dataset.m === 'partner') { const pid = people.partnerId(); const r = await api('/api/cinema/room', { act: 'create', vid, title, invite: [pid] }); closeModal(); if (r.ok) play(vid, title, r.j.id); else toast('تعذّر إنشاء الغرفة'); return; }
      const fr = (window.friends && friends.list()) || [];
      if (!fr.length) { toast('أضف صديقاً أولاً من صفحة الأصدقاء'); return; }
      const sel = new Set();
      d.querySelector('.cmm-box').innerHTML = `<div class="cmc-grab"></div><div class="cmc-t"><span>${I('lock', 20)}</span><h3 class="cmc-h">اختر صديقاً</h3></div><p class="cmc-p">الغرفة خاصة بكما أنتما الاثنين فقط</p><div class="cmc-fr">${fr.map(f => `<button type="button" class="cmc-f" data-f="${f.id}">${people.avatar(f.id, 'fs-av')}<b>${esc(f.name)}</b><em>${I('check', 12)}</em></button>`).join('')}</div><button type="button" class="btn cmc-go" id="cmcGo" disabled>${I('film', 18)}ابدأ الغرفة</button><button type="button" class="btn ghost" data-x>إلغاء</button>`;
      d.onclick = async e2 => {
        if (e2.target.closest('[data-x]')) return closeModal();
        const f = e2.target.closest('[data-f]'); if (f) { const id = f.dataset.f; const had = sel.has(id); sel.clear(); d.querySelectorAll('.cmc-f').forEach(x => x.classList.remove('on')); if (!had) { sel.add(id); f.classList.add('on'); } $$('cmcGo').disabled = !sel.size; return; }
        if (e2.target.closest('#cmcGo') && sel.size) { const r = await api('/api/cinema/room', { act: 'create', vid, title, invite: [...sel] }); closeModal(); if (r.ok) play(vid, title, r.j.id); else toast('تعذّر إنشاء الغرفة'); }
      };
    };
  }

  /* ---------- أيقونات مرسومة ---------- */
  function defs() {
    if ($$('rmDefs')) return; const d = document.createElement('div'); d.id = 'rmDefs'; d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    d.innerHTML = `<svg width="0" height="0"><defs>
<symbol id="rm-mic" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6"/></symbol>
<symbol id="rm-cam" viewBox="0 0 24 24"><rect x="3" y="6.5" width="13" height="11" rx="3"/><path d="M16 10.5l5-3v9l-5-3z"/></symbol>
<symbol id="rm-play" viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" style="fill:currentColor"/></symbol>
<symbol id="rm-pause" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" style="stroke-width:3"/></symbol>
<symbol id="rm-chat" viewBox="0 0 24 24"><path d="M4 6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-6l-5 4v-4H7a3 3 0 0 1-3-3z"/></symbol>
<symbol id="rm-mix" viewBox="0 0 24 24"><path d="M5 4v16M12 4v16M19 4v16"/><circle cx="5" cy="14" r="2.3" style="fill:#1d0e38"/><circle cx="12" cy="8" r="2.3" style="fill:#1d0e38"/><circle cx="19" cy="16" r="2.3" style="fill:#1d0e38"/></symbol>
<symbol id="rm-full" viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></symbol>
<symbol id="rm-shrink" viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></symbol>
<symbol id="rm-end" viewBox="0 0 24 24"><path d="M3.5 14.5c0-2 4-3.5 8.5-3.5s8.5 1.5 8.5 3.5v1.6c0 .7-.6 1.2-1.3 1.1l-3-.5c-.6-.1-1-.6-1-1.2v-1.1c-1.4-.4-2.8-.5-3.2-.5s-1.8.1-3.2.5v1.1c0 .6-.4 1.1-1 1.2l-3 .5c-.7.1-1.3-.4-1.3-1.1z" style="fill:currentColor;stroke:none"/></symbol>
<symbol id="rm-film" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 4v16M16 4v16M4 9h4M4 15h4M16 9h4M16 15h4"/></symbol>
<symbol id="rm-moff" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6M3 3l18 18"/></symbol>
</defs></svg>`; document.body.appendChild(d);
  }
  const ic = (n, s) => `<svg class="rmi" width="${s || 24}" height="${s || 24}" viewBox="0 0 24 24"><use href="#rm-${n}"/></svg>`;

  /* ---------- المشغّل + الغرفة ---------- */
  const PL = { p: null, ready: false, id: '', vid: '', sup: 0, last: 0, lastTs: 0, tm: 0, names: {}, chatN: 0, pend: null, duckF: 1, rate: 1, offS: [], off: 0, nmOK: false, diff: 0, avTry: {} };
  const RT = { on: false, stream: null, vtrack: null, m: true, c: false, peers: {}, since: 0, vv: 85, duck: true, ice: null, hb: 0, dk: 0, ac: null, sq: Promise.resolve(), sigK: '', pres: {}, lvl: {} };
  try { const sv = JSON.parse(localStorage.getItem('lana_cmix') || 'null'); if (sv) { RT.vv = sv.vv == null ? 85 : sv.vv; RT.duck = sv.duck !== false; } } catch (e) { }
  const meId = () => (window.people && people.me() || {}).id || '';
  function loadYT() { return new Promise((res, rej) => { if (window.YT && YT.Player) return res(); const w = () => { if (window.YT && YT.Player) { clearInterval(i); res(); } }; const i = setInterval(w, 200); if (!document.getElementById('ytapi')) { const s = document.createElement('script'); s.id = 'ytapi'; s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => rej(); document.head.appendChild(s); } setTimeout(() => { clearInterval(i); if (!(window.YT && YT.Player)) rej(); }, 15000); }); }

  async function play(vid, title, room, pref) {
    closeModal(); const old = $$('cmPlayer'); if (old) old.remove(); stop(); defs();
    PL.id = room || ''; PL.vid = vid; PL.chatN = 0; PL.nmOK = false; PL.offS = []; PL.rate = 1; PL.duckF = 1;
    const d = document.createElement('div'); d.id = 'cmPlayer'; if (room) d.classList.add('rm');
    const dockBtns = (ls) => `<button type="button" class="rmb on" data-rm="mic" aria-label="ميكروفون">${I('mic', 24)}</button><button type="button" class="rmb" data-rm="cam" aria-label="كاميرا">${I('cam', 24)}</button><button type="button" class="rmb grad" data-rm="play" aria-label="تشغيل/إيقاف">${I('pause', 26)}</button><button type="button" class="rmb" data-rm="mix" aria-label="مزج الصوت">${I('mix', 24)}</button>${ls ? `<button type="button" class="rmb" data-rm="ls" aria-label="تصغير">${I('shrink', 22)}</button>` : `<button type="button" class="rmb" data-rm="chat" aria-label="رسائل">${I('chat', 24)}</button><button type="button" class="rmb" data-rm="ls" aria-label="تكبير">${I('expand', 22)}</button><button type="button" class="rmb red" data-rm="exit" aria-label="خروج">${I('hang', 28)}</button>`}`;
    d.innerHTML = `<div class="cp-bar"><button type="button" class="cpb" id="cpBack" aria-label="خروج">${I('exit', 20)}</button><div class="cp-tt"><b id="cpT">${esc(title)}</b>${room ? '<span class="rm-sync" id="cpSync"><i></i><em>متزامن</em></span>' : '<span class="rm-sync solo"><i></i><em>مشاهدة فردية</em></span>'}</div><button type="button" class="cpb" id="cpChg" aria-label="غيّر الفيديو">${I('search', 20)}</button><button type="button" class="cpb" id="cpLs" aria-label="عرض أفقي">${I('land', 20)}</button>${room ? `<button type="button" class="cpb acc" id="cpInv" aria-label="دعوة">${I('userplus', 20)}</button>` : ''}</div><div class="cp-box"><div id="cpFrame"></div><div class="cv2" id="cv2"><button type="button" class="cv-i" id="cpMute2" aria-label="الصوت">${I('vol', 20)}</button><div class="cv-pn"><button type="button" class="vs" data-vd="-10" aria-label="خفض">${I('minus', 16)}</button><input type="range" id="cpVol2" min="0" max="100" value="100" aria-label="مستوى الصوت"><button type="button" class="vs" data-vd="10" aria-label="رفع">${I('plus', 16)}</button><b id="cpPct2">100</b></div></div><button type="button" class="cp-go" id="cpGo" style="display:none">${I('play', 20)}<span>اضغط للتشغيل</span></button>${room ? `<div class="rm-fl" id="rmFloat"></div><div class="rm-lsd" id="rmLsD">${dockBtns(true)}</div>` : ''}</div><div class="cp-vol"><button type="button" id="cpMute" aria-label="كتم">${I('vol', 20)}</button><button type="button" class="vs" data-vd="-10" aria-label="خفض">${I('minus', 16)}</button><input type="range" id="cpVol" min="0" max="100" value="100" aria-label="مستوى الصوت"><button type="button" class="vs" data-vd="10" aria-label="رفع">${I('plus', 16)}</button><b id="cpPct">100</b></div>
      ${room ? `<div class="rm-tiles" id="rmTiles"></div><div class="cp-who" id="cpWho"></div><div class="cp-chat" id="rmChat"><div class="cp-log" id="cpLog"></div><form id="cpForm"><input id="cpIn" placeholder="اكتب للمشاهدين…" autocomplete="off" maxlength="300"><button type="submit" aria-label="إرسال">${I('send', 20)}</button></form></div><div class="rm-dock" id="rmDock">${dockBtns(false)}</div>` : '<small class="cp-hint">الترجمة العربية تظهر تلقائياً إن كانت متوفرة، ويمكنك تغييرها من إعدادات المشغّل.</small>'}`;
    document.body.appendChild(d); document.body.classList.add('cm-playing');
    $$('cpBack').onclick = leave; $$('cpChg').onclick = chgPanel; $$('cpLs').onclick = () => window.fdLandscape && fdLandscape(document.querySelector('#cmPlayer .cp-box')); window.fdRotate && fdRotate(document.querySelector('#cmPlayer .cp-box'));
    const fill = (el, v) => { try { el.style.setProperty('--p', v + '%'); } catch (e) { } };
    const vs = src => { try { const a = $$('cpVol'), b = $$('cpVol2'); if (src) { a.value = b.value = src.value; } const v = +a.value; fill(a, v); fill(b, v); const ic2 = I(v === 0 ? 'volx' : v < 50 ? 'vol1' : 'vol', 20); $$('cpMute').innerHTML = ic2; $$('cpMute2').innerHTML = ic2; $$('cpPct').textContent = v; $$('cpPct2').textContent = v; try { localStorage.setItem('lana_cvol', String(v)); } catch (e) { } if (!PL.p || !PL.p.setVolume) return; PL.p.setVolume(Math.round(v * (PL.duckF || 1))); v === 0 ? PL.p.mute() : PL.p.unMute(); const mv = $$('rmMv'); if (mv && src !== mv) { mv.value = v; fill(mv, v); const o = $$('rmMvP'); if (o) o.textContent = v + '%'; } } catch (e) { } };
    PL.vs = vs;
    let cvT = 0; const cvOpen = () => { const c = $$('cv2'); if (!c) return; c.classList.add('open'); clearTimeout(cvT); cvT = setTimeout(() => c.classList.remove('open'), 3500); };
    $$('cpVol').oninput = () => vs($$('cpVol')); $$('cpVol2').oninput = () => { vs($$('cpVol2')); cvOpen(); };
    const tgl = () => { const r = $$('cpVol'); r.value = +r.value === 0 ? 70 : 0; vs(r); }; $$('cpMute').onclick = tgl; $$('cpMute2').onclick = () => { const c = $$('cv2'); if (c.classList.contains('open')) { tgl(); cvOpen(); } else cvOpen(); };
    d.querySelectorAll('.vs').forEach(bt => bt.onclick = () => { const r = $$('cpVol'); r.value = Math.max(0, Math.min(100, +r.value + +bt.dataset.vd)); vs(r); if (bt.closest('.cv2')) cvOpen(); });
    try { const sv = localStorage.getItem('lana_cvol'); if (sv !== null && +sv >= 0) { $$('cpVol').value = $$('cpVol2').value = +sv; } } catch (e) { } vs();
    $$('cpGo').onclick = () => { try { PL.sup = Date.now() + 2500; PL.p.playVideo(); } catch (e) { } $$('cpGo').style.display = 'none'; poll(true); };
    if (room) {
      $$('cpInv').onclick = invite;
      $$('cpForm').onsubmit = async e => { e.preventDefault(); const x = $$('cpIn').value.trim(); if (!x) return; $$('cpIn').value = ''; await api('/api/cinema/room', { act: 'say', id: PL.id, x }); poll(); };
      d.addEventListener('click', dockClick);
      d.addEventListener('pointerdown', () => { RT.touch = Date.now(); }, true); window.addEventListener('resize', onRes);
      RT.m = !pref || pref.m !== false; RT.c = false; rtStart(pref && pref.c);
      poll(); PL.tm = setInterval(() => { if (!$$('cmPlayer')) return stop(); poll(); localSeek(); }, 600);
    }
    try { await loadYT(); } catch (e) { $$('cpFrame').innerHTML = '<div class="cm-load">تعذّر تحميل المشغّل. تأكد من الإنترنت.</div>'; return; }
    if (room) PL.sup = Date.now() + 4000; PL.want = false;
    mkPlayer(vid, room, 0);
  }
  /* إنشاء/إعادة إنشاء مشغّل يوتيوب (يُعاد عند العودة من الخلفية إن مات المشغّل) */
  function mkPlayer(vid, room, startAt) {
    if (!$$('cpFrame')) { const bx = document.querySelector('#cmPlayer .cp-box'); if (!bx) return; const f = document.createElement('div'); f.id = 'cpFrame'; bx.insertBefore(f, bx.firstChild); }
    PL.ready = false;
    PL.p = new YT.Player('cpFrame', { width: '100%', height: '100%', videoId: vid, playerVars: { playsinline: 1, autoplay: 1, rel: 0, cc_lang_pref: 'ar', cc_load_policy: 1, hl: 'ar', fs: 1, modestbranding: 1, start: Math.floor(startAt || 0) }, events: { onReady: () => { PL.ready = true; PL.vs && PL.vs(); if (room) { poll(true); setTimeout(chkPlay, 2500); } }, onStateChange: ev => { setPlayIc(ev.data === 1); if (ev.data === 0 && PL.id && PL.Q && PL.Q.length) { const cv = PL.vid; api('/api/cinema/room', { act: 'queue', id: PL.id, op: 'next', cur: cv }).then(() => poll()); } if (!PL.id || PL.sup > Date.now() || document.hidden) return; if (ev.data === 1 || ev.data === 2) push(); }, onError: () => { toast('هذا الفيديو لا يسمح بالتشغيل داخل التطبيق'); } } });
  }
  function cur() { try { return PL.p.getCurrentTime() || 0; } catch (e) { return 0; } }
  function playing() { try { return PL.p.getPlayerState() === 1; } catch (e) { return false; } }
  function setPlayIc(on) { document.querySelectorAll('#cmPlayer [data-rm="play"]').forEach(b => { b.innerHTML = I(on ? 'pause' : 'play', 26); }); }
  async function push() { if (!PL.id || !PL.ready) return; PL.last = cur(); PL.lastTs = Date.now(); await api('/api/cinema/room', { act: 'state', id: PL.id, st: { p: playing() ? 1 : 0, t: cur() } }); }
  function chkPlay() { try { const b = $$('cpGo'); if (!b || !PL.p) return; const want = PL.want; if (want && !playing()) b.style.display = ''; } catch (e) { } }
  function localSeek() {
    if (!PL.ready) return; const now = Date.now(), c = cur(), pp = playing() ? 1 : 0, sup = PL.sup > now;
    if (!sup && !document.hidden) {
      if (PL.isHost && pp !== PL.lastP) { PL.lastP = pp; push(); }
      else if (pp && PL.lastTs) { const dt = (now - PL.lastTs) / 1000 * (PL.rate || 1); if (Math.abs(c - PL.last - dt) > 1.2) push(); }
    }
    PL.last = c; PL.lastTs = now;
  }
  function setRate(r) { try { if (PL.p && PL.rate !== r) { PL.p.setPlaybackRate(r); PL.rate = r; } } catch (e) { } }
  function pill(diff, txt) {
    const s = $$('cpSync'); if (!s) return; const ok = Math.abs(diff) < 0.3;
    s.className = 'rm-sync' + (ok ? '' : ' fix'); s.querySelector('em').textContent = txt || (ok ? 'متزامن · فرق ' + Math.abs(diff).toFixed(2) + ' ث' : '⟳ مزامنة تلقائية…');
  }
  let busy = false;
  async function poll() {
    if (!PL.id || busy) return; busy = true;
    try {
      const t0 = Date.now();
      const r = await api('/api/cinema/room?id=' + PL.id + '&since=' + RT.since + (PL.nmOK ? '&nm=0' : '')); const t1 = Date.now();
      if (!r.ok) { if (r.status === 404 || r.status === 403) { toast('انتهت الغرفة'); leave(true); loadLast(); } return; }
      const R = r.j.room; PL.Q = R.q || []; PL.cnt = R.members.length + R.inv.length; PL.other = [...R.members, ...R.inv].find(u => u !== meId()) || '';
      PL.offS.push({ rtt: t1 - t0, off: r.j.now - (t0 + t1) / 2 }); if (PL.offS.length > 8) PL.offS.shift(); const bst = PL.offS.reduce((a, b) => b.rtt < a.rtt ? b : a); PL.off = bst.off; const off = PL.off;
      if (r.j.names && Object.keys(r.j.names).length) Object.assign(PL.names, r.j.names);
      for (const u of [...R.members, ...R.inv]) { const nm = PL.names[u]; if (nm && nm.photo && u !== meId() && !PL.avTry[u] && window.people) { let has = false; try { has = !!people.avatar(u, '').startsWith('<img'); } catch (e) { } if (!has) { PL.avTry[u] = 1; api('/api/cinema/av?id=' + PL.id + '&u=' + u).then(q => { if (q.ok && q.j && q.j.photo) { try { people.addProfiles([q.j]); } catch (e) { } RT.sigK = ''; renderTiles(true); } }).catch(() => { }); } } }
      PL.nmOK = [...R.members, ...R.inv].every(u => PL.names[u]); PL.isHost = R.host === meId();
      const who = $$('cpWho'); if (who) who.innerHTML = '👥 ' + R.members.map(u => esc((PL.names[u] || {}).name || '؟')).join('، ') + (R.inv.length ? ' <em>· بانتظار: ' + R.inv.map(u => esc((PL.names[u] || {}).name || '؟')).join('، ') + '</em>' : '');
      const lg = $$('cpLog'); if (lg && R.chat.length !== PL.chatN) { PL.chatN = R.chat.length; lg.innerHTML = R.chat.map(m => m.sys ? `<div class="cp-sys">${esc((PL.names[m.u] || {}).name || '')} ${esc(m.x)}</div>` : `<div class="cp-m"><b>${esc((PL.names[m.u] || {}).name || '؟')}</b> ${esc(m.x)}</div>`).join(''); lg.scrollTop = lg.scrollHeight; }
      if (RT.on) { rtPeers(r.j.rtc || {}, r.j.now, R); if (r.j.sig && r.j.sig.length) { for (const s of r.j.sig) await rtSig(s); } if (r.j.sn !== undefined) RT.since = Math.max(RT.since, r.j.sn || 0); }
      if (!PL.ready) return;
      if (R.vid && R.vid !== PL.vid) { PL.vid = R.vid; $$('cpT').textContent = R.title; PL.sup = Date.now() + 2500; PL.p.loadVideoById(R.vid, R.st.t || 0); }
      const st = R.st; if (st.by === meId() && !PL.force) { pill(0); return; } PL.force = 0;
      const exp = (st.t || 0) + (st.p ? (Date.now() + off - st.at) / 1000 : 0), c = cur(), isP = playing(), diff = c - exp;
      if (st.at !== PL._seenAt) {   // أمر جديد من صديقك: تشغيل/إيقاف/تقديم
        PL._seenAt = st.at; PL.sup = Date.now() + 2200;
        if (Math.abs(diff) > 0.8) PL.p.seekTo(exp, true);
        PL.want = !!st.p; if (st.p && !isP) { PL.p.playVideo(); setTimeout(chkPlay, 1800); } if (!st.p && isP) PL.p.pauseVideo();
        setRate(1); pill(diff); return;
      }
      if (PL.want && !isP && $$('cpGo')) chkPlay();
      if (st.p === 1 && isP) {   // تصحيح مستمر: تسريع/إبطاء خفيف بدل القفز
        const g = $$('cpGo'); if (g) g.style.display = 'none';
        if (Math.abs(diff) > 3) { PL.sup = Date.now() + 2200; PL.p.seekTo(exp, true); setRate(1); }
        else if (Math.abs(diff) > 0.3) setRate(diff > 0 ? 0.75 : 1.25);
        else if (Math.abs(diff) < 0.12) setRate(1);
        pill(diff);
      } else pill(diff, st.p ? '' : 'متزامن · متوقف');
    } finally { busy = false; }
  }

  /* ---------- الصوت والكاميرا (WebRTC بين المشاهدين) ---------- */
  const rtSend = (to, k, d) => { RT.sq = RT.sq.then(() => api('/api/cinema/room', { act: 'sig', id: PL.id, to, k, d: JSON.stringify(d) })).catch(() => { }); };
  const presence = () => { const fr = RT.fresh; RT.fresh = 0; return api('/api/cinema/room', { act: 'rtc', id: PL.id, m: RT.m ? 1 : 0, c: RT.c ? 1 : 0, e: RT.eid, fresh: fr ? 1 : 0 }); };
  async function rtStart(wantCam) {
    if (RT.on) return; RT.on = true; RT.since = 0; RT.sigK = ''; RT.eid = Math.random().toString(36).slice(2, 8); RT.fresh = 1; RT.vel = RT.vel || {}; defs();
    try { RT.ice = ((await api('/api/call/ice')).j || {}).iceServers || null; } catch (e) { } if (!RT.ice) RT.ice = [{ urls: 'stun:stun.l.google.com:19302' }];
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try { RT.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
      catch (e) { RT.stream = null; RT.m = false; toast('الميكروفون غير متاح — ستسمع فقط'); }
    } else { RT.m = false; }
    if (RT.stream) RT.stream.getAudioTracks().forEach(t => { t.enabled = RT.m; });
    if (!RT.on) { try { RT.stream && RT.stream.getTracks().forEach(t => t.stop()); } catch (e) { } return; }
    syncBtns(); presence(); RT.hb = setInterval(presence, 20000); RT.dk = setInterval(duckTick, 150);
    if (wantCam) rtCam(true); else renderTiles();
  }
  async function rtCam(on) {
    if (!RT.on) return;
    if (on) {
      try { const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24 } } }); RT.vtrack = s.getVideoTracks()[0]; RT.c = true; }
      catch (e) { toast('الكاميرا غير متاحة'); RT.c = false; syncBtns(); return; }
    } else { try { RT.vtrack && RT.vtrack.stop(); } catch (e) { } RT.vtrack = null; RT.c = false; }
    for (const u in RT.peers) attachVideo(RT.peers[u]);
    syncBtns(); presence(); renderTiles(true);
  }
  function rtMic(on) { RT.m = on; if (RT.stream) RT.stream.getAudioTracks().forEach(t => { t.enabled = on; }); else if (on) { toast('الميكروفون غير متاح'); RT.m = false; } syncBtns(); presence(); renderTiles(true); }
  function syncBtns() {
    document.querySelectorAll('#cmPlayer [data-rm="mic"]').forEach(b => { b.classList.toggle('on', !!RT.m); b.innerHTML = I(RT.m ? 'mic' : 'micoff', 24); });
    document.querySelectorAll('#cmPlayer [data-rm="cam"]').forEach(b => { b.classList.toggle('on', !!RT.c); b.innerHTML = I(RT.c ? 'cam' : 'camoff', 24); });
  }
  function rtPeers(pres, now, R) {
    RT.pres = {}; const me = meId();
    for (const u in pres) { if (u === me || !R.members.includes(u) || now - pres[u].t > 60000) continue; RT.pres[u] = pres[u]; if (RT.peers[u] && pres[u].e && RT.peers[u].e && RT.peers[u].e !== pres[u].e) closePeer(u); if (!RT.peers[u]) mkPeer(u).e = pres[u].e || ''; }
    for (const u in RT.peers) if (!RT.pres[u]) closePeer(u);
    renderTiles();
  }
  function mkPeer(u) {
    const pc = new RTCPeerConnection({ iceServers: RT.ice || [{ urls: 'stun:stun.l.google.com:19302' }] }), P = { pc, u, s: '', q: [], stream: null, au: null, init: meId() < u, vs: null, fail: 0, e: '', dt: 0 };
    RT.peers[u] = P;
    if (RT.stream) RT.stream.getAudioTracks().forEach(t => pc.addTrack(t, RT.stream));
    else pc.addTransceiver('audio', { direction: 'recvonly' });
    const vt = pc.addTransceiver('video', { direction: 'sendrecv' }); P.vs = vt.sender; if (RT.vtrack) { try { vt.sender.replaceTrack(RT.vtrack); } catch (e) { } }
    pc.onicecandidate = ev => { if (ev.candidate && P.s) rtSend(u, 'c', { s: P.s, c: ev.candidate }); };
    pc.ontrack = ev => {
      P.stream = ev.streams[0] || P.stream || new MediaStream(); if (!ev.streams[0]) P.stream.addTrack(ev.track);
      if (!P.au) { const a = document.createElement('audio'); a.autoplay = true; a.setAttribute('playsinline', ''); a.style.display = 'none'; document.body.appendChild(a); P.au = a; }
      P.au.srcObject = P.stream; P.au.volume = RT.vv / 100; try { P.au.play(); } catch (e) { }
      watch(u, P.stream); renderTiles(true);
    };
    pc.onconnectionstatechange = () => {
      const s = pc.connectionState;
      clearTimeout(P.dt);
      if (s === 'connected') { attachVideo(P); attachAudio(P); }
      else if (s === 'failed') { if (P.init && P.fail < 4) { P.fail++; offer(P, true); } }
      else if (s === 'disconnected') { P.dt = setTimeout(() => { if (RT.peers[u] === P && P.pc.connectionState !== 'connected' && P.init) offer(P, true); }, 5000); }
      renderTiles(true);
    };
    if (P.init) offer(P);
    return P;
  }
  /* الجهة المستلمة قد تربط المرسِل بقناة غير التي أنشأتها، لذلك نبحث عن القناة المتفق عليها فعلاً */
  function sndr(P, kind) { try { const ts = P.pc.getTransceivers(), ok = x => x.receiver && x.receiver.track && x.receiver.track.kind === kind; return (ts.find(x => ok(x) && x.mid != null) || ts.find(ok) || {}).sender || null; } catch (e) { return null; } }
  function attachVideo(P) { const s = sndr(P, 'video'); if (!s) return; P.vs = s; try { if (s.track !== (RT.vtrack || null)) s.replaceTrack(RT.vtrack || null); const t = P.pc.getTransceivers().find(x => x.sender === s); if (t && t.direction !== 'sendrecv' && t.direction !== 'stopped') t.direction = 'sendrecv'; } catch (e) { } }
  function attachAudio(P) { const s = sndr(P, 'audio'); if (!s || !RT.stream) return; const at = RT.stream.getAudioTracks()[0]; try { if (at && s.track !== at) s.replaceTrack(at); } catch (e) { } }
  async function offer(P, restart) {
    try { P.s = Math.random().toString(36).slice(2, 8); const o = await P.pc.createOffer(restart ? { iceRestart: true } : undefined); await P.pc.setLocalDescription(o); rtSend(P.u, 'o', { s: P.s, sdp: o.sdp }); } catch (e) { }
  }
  function closePeer(u) { const P = RT.peers[u]; if (!P) return; try { P.pc.close(); } catch (e) { } if (P.au) { try { P.au.srcObject = null; P.au.remove(); } catch (e) { } } delete RT.peers[u]; delete RT.lvl[u]; }
  async function rtSig(s) {
    let d; try { d = JSON.parse(s.d); } catch (e) { return; } const u = s.f; let P = RT.peers[u];
    try {
      if (s.k === 'o') {
        if (meId() < u) return;   // المبادر هو صاحب المعرّف الأصغر
        if (P && P.s && P.s !== d.s && !P.pc.remoteDescription) { /* جلسة جديدة قبل اكتمال القديمة */ }
        if (!P) P = mkPeer(u);
        if (P.s && P.s !== d.s) { closePeer(u); P = mkPeer(u); }
        P.s = d.s; await P.pc.setRemoteDescription({ type: 'offer', sdp: d.sdp }); attachVideo(P); attachAudio(P); for (const c of P.q.splice(0)) { try { await P.pc.addIceCandidate(c); } catch (e) { } }
        const a = await P.pc.createAnswer(); await P.pc.setLocalDescription(a); rtSend(u, 'a', { s: d.s, sdp: a.sdp });
      } else if (s.k === 'a') {
        if (!P || P.s !== d.s || P.pc.signalingState !== 'have-local-offer') return;
        await P.pc.setRemoteDescription({ type: 'answer', sdp: d.sdp }); attachVideo(P); attachAudio(P); for (const c of P.q.splice(0)) { try { await P.pc.addIceCandidate(c); } catch (e) { } }
      } else if (s.k === 'c') {
        if (!P || (P.s && d.s !== P.s)) return;
        if (P.pc.remoteDescription) { try { await P.pc.addIceCandidate(d.c); } catch (e) { } } else P.q.push(d.c);
      }
    } catch (e) { }
  }
  /* مستوى الصوت: إبراز المتكلم + خفض صوت الفيلم عند الكلام */
  function watch(u, stream) {
    try { if (!RT.ac) RT.ac = new (window.AudioContext || window.webkitAudioContext)(); const src = RT.ac.createMediaStreamSource(stream), an = RT.ac.createAnalyser(); an.fftSize = 512; src.connect(an); RT.lvl[u] = { an, buf: new Uint8Array(an.fftSize), v: 0 }; } catch (e) { }
  }
  function duckTick() {
    if (RT.stream && !RT.lvl.me) watch('me', RT.stream);
    let any = false; const sp = {};
    for (const u in RT.lvl) {
      const L = RT.lvl[u]; try { L.an.getByteTimeDomainData(L.buf); let m = 0; for (let i = 0; i < L.buf.length; i++) { const x = Math.abs(L.buf[i] - 128); if (x > m) m = x; } L.v = m / 128; } catch (e) { L.v = 0; }
      const on = L.v > 0.06 && (u !== 'me' || RT.m); sp[u] = on; if (on) any = true;
    }
    const idle = Date.now() - RT.touch > 4500;
    document.querySelectorAll('#cmPlayer .rm-t').forEach(t => { const on = !!sp[t.dataset.u === meId() ? 'me' : t.dataset.u]; t.classList.toggle('sp', on); });
    if (camMode() !== CAM.mode) renderTiles(true);
    if (!(RT.wd = (RT.wd || 0) + 1) % 7) for (const u in RT.vel) { const v = RT.vel[u].v; if (v.paused && v.srcObject) { try { const pr = v.play(); pr && pr.catch && pr.catch(() => { }); } catch (e) { } } }
    const tgt = RT.duck && any ? 0.35 : 1; const nf = PL.duckF + (tgt - PL.duckF) * 0.35;
    if (Math.abs(nf - PL.duckF) > 0.01 || (tgt === 1 && PL.duckF !== 1 && Math.abs(nf - 1) <= 0.01)) { PL.duckF = Math.abs(nf - tgt) <= 0.01 ? tgt : nf; PL.vs && PL.vs(); }
  }
  /* ---------- بلاطات الكاميرا: عائمة، تُسحب وتلتصق وتُكبَّر وتُطوى ---------- */
  const CAMK = 'lana_cmcam_v2';
  const CAM = { st: (() => { try { return JSON.parse(localStorage.getItem(CAMK) || 'null') || { p: {}, l: {} }; } catch (e) { return { p: {}, l: {} }; } })(), tb: null, tbT: 0, big: {}, mode: '', W: 0, H: 0 };
  const camSave = () => { try { localStorage.setItem(CAMK, JSON.stringify(CAM.st)); } catch (e) { } };
  const boxEl = () => document.querySelector('#cmPlayer .cp-box');
  const camMode = () => { const b = boxEl(); return b && b.classList.contains('ls-on') ? 'l' : 'p'; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  RT.mu = {}; RT.face = 'user'; RT.touch = Date.now(); RT.vel = {};
  function camGeo() { const b = boxEl(); return { W: b ? b.clientWidth : 360, H: b ? b.clientHeight : 200, R: camMode() === 'l' ? 84 : 8, TI: camMode() === 'l' ? 34 : 8 }; }
  function camDims(m, c, G) {
    if (c.s === 'full') return { w: G.W - 16 - (m === 'l' ? 76 : 0), h: G.H - G.TI - 8 };
    const base = m === 'l' ? [132, 88] : [96, 128], s = +c.s || 1; let w = base[0] * s, h = base[1] * s;
    const k = Math.min(1, (G.W * 0.62) / w, (G.H * 0.8) / h); return { w: w * k, h: h * k };
  }
  function camSt(m, u, i) { const S = CAM.st[m]; if (!S[u]) S[u] = { f: m === 'l' ? 1 : 0, ax: null, ay: null, s: 1, fold: '', pin: 0 }; if (m === 'l') S[u].f = 1; return S[u]; }
  function camPlace(t, c, m, anim) {
    const G = camGeo(), idx = +t.dataset.i || 0;
    if (c.fold) {
      const y = clamp(c.fy == null ? 0.2 + idx * 0.14 : c.fy, 0.04, 0.9) * G.H; t.className = t.className.replace(/\s?fold|\s?full/g, '') + ' fold';
      t.style.cssText += `;width:46px;height:46px;top:${y}px;left:${c.fold === 'l' ? -12 : G.W - 34 - (m === 'l' ? 0 : 0)}px;transition:${anim ? 'all .25s cubic-bezier(.2,.9,.3,1.2)' : 'none'}`; return;
    }
    t.classList.remove('fold'); t.classList.toggle('full', c.s === 'full');
    const d = camDims(m, c, G), availW = G.W - 8 - G.R, availH = G.H - G.TI - 8;
    let ax = c.ax, ay = c.ay; if (ax == null) ax = 0; if (ay == null) ay = clamp((idx * (d.h + 8)) / Math.max(1, availH - d.h), 0, 1);
    const L = 8 + ax * Math.max(0, availW - d.w), T = G.TI + ay * Math.max(0, availH - d.h);
    t.style.width = d.w + 'px'; t.style.height = d.h + 'px'; t.style.left = L + 'px'; t.style.top = T + 'px'; t.style.transition = anim ? 'all .28s cubic-bezier(.2,.9,.3,1.25)' : 'none';
  }
  /* عناصر الفيديو دائمة (لا تُعاد صناعتها) فلا تومض ولا يظهر زر التشغيل الافتراضي */
  const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  function vidFor(u, track) {
    let o = RT.vel[u];
    if (!track) { if (o) { try { o.v.srcObject = null; } catch (e) { } delete RT.vel[u]; } return null; }
    if (!o) { const v = document.createElement('video'); v.autoplay = true; v.muted = true; v.defaultMuted = true; v.playsInline = true; v.controls = false; v.poster = BLANK; v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.setAttribute('disablepictureinpicture', ''); v.setAttribute('disableremoteplayback', ''); v.addEventListener('playing', () => v.classList.add('ok')); v.addEventListener('emptied', () => v.classList.remove('ok')); o = RT.vel[u] = { v, tid: '' }; }
    if (o.tid !== track.id) { o.tid = track.id; o.v.classList.remove('ok'); o.v.srcObject = new MediaStream([track]); try { const pr = o.v.play(); pr && pr.catch && pr.catch(() => { }); } catch (e) { } }
    return o.v;
  }
  function renderTiles(force) {
    const me = meId(), m = camMode(), G = camGeo();
    const list = [{ u: me, c: RT.c, m: RT.m, st: RT.vtrack || null, you: 1 }];
    for (const u in RT.pres) { const P = RT.peers[u], vtr = P && P.stream ? P.stream.getVideoTracks()[0] : null; list.push({ u, c: !!RT.pres[u].c, m: !!RT.pres[u].m, st: RT.pres[u].c && vtr ? vtr : null, ok: P && P.pc.connectionState === 'connected' }); }
    const key = m + G.W + 'x' + G.H + '|' + list.map(x => x.u + ':' + (x.c ? 1 : 0) + (x.m ? 1 : 0) + (x.st ? 1 : 0) + (x.ok ? 1 : 0) + (x.st ? x.st.id : '') + (RT.mu[x.u] ? 'm' : '') + JSON.stringify(CAM.st[m][x.u] || 0)).join('|') + '|' + Object.keys(PL.names).length;
    if (key === RT.sigK && !force) return; RT.sigK = key; CAM.mode = m;
    const row = $$('rmTiles'), fl = $$('rmFloat'); if (!fl) return; if (row) row.innerHTML = ''; fl.innerHTML = '';
    list.forEach((x, i) => {
      const c = camSt(m, x.u, i), t = document.createElement('div'); t.dataset.u = x.u; t.dataset.i = i;
      t.className = 'rm-t' + (x.you ? ' me' : '') + (x.ok === false ? ' wait' : '') + (c.pin ? ' pin' : '') + (x.you && RT.face === 'environment' ? ' back' : '');
      t.innerHTML = `<div class="rm-av">${(window.people && people.avatar) ? people.avatar(x.u, 'fs-av', { id: x.u, name: (PL.names[x.u] || {}).name || '؟' }) : ''}</div><span class="n"><span class="wv"><i></i><i></i><i></i></span>${x.you ? 'أنت' : esc((PL.names[x.u] || {}).name || '؟')}</span>` + (x.m ? '' : `<i class="mo">${I('micoff', 12)}</i>`) + (RT.mu[x.u] ? `<i class="mu">${I('volx', 12)}</i>` : '') + (x.ok === false ? `<em class="cn">جارِ الاتصال…</em>` : '');
      const floating = m === 'l'; (floating ? fl : row || fl).appendChild(t); if (!floating) t.classList.toggle('big', !!CAM.big[x.u]);
      if (floating) camPlace(t, c, m, false);
      const v = vidFor(x.u, x.st); if (v) { t.insertBefore(v, t.firstChild); try { const pr = v.play(); pr && pr.catch && pr.catch(() => { }); } catch (e) { } }
      if (floating) camBind(t, x.u, m); else t.onclick = () => { CAM.big[x.u] = !CAM.big[x.u]; camBuzz(); RT.sigK = ''; renderTiles(true); };
    });
    if (row) row.dataset.n = list.length;
  }
  /* تحويل إزاحة الإصبع إلى إحداثيات الصندوق (في حال كان مُدوَّراً) */
  function toLocal(dx, dy) {
    const b = boxEl(); if (!b) return [dx, dy]; try {
      const tr = getComputedStyle(b).transform; if (!tr || tr === 'none') return [dx, dy];
      const q = tr.match(/matrix\(([^)]+)\)/); if (!q) return [dx, dy]; const [a, bb, c, d] = q[1].split(',').map(Number), det = a * d - bb * c || 1;
      return [(d * dx - c * dy) / det, (-bb * dx + a * dy) / det];
    } catch (e) { return [dx, dy]; }
  }
  const camBuzz = () => { try { navigator.vibrate && navigator.vibrate(10); } catch (e) { } };
  function camBind(t, u, m) {
    t.style.touchAction = 'none';
    const g = { ps: {}, moved: 0, pinch: 0, long: 0 };
    const st = () => camSt(CAM.mode || m, u, +t.dataset.i || 0);
    t.addEventListener('pointerdown', e => {
      RT.touch = Date.now(); t.classList.remove('idle'); try { t.setPointerCapture(e.pointerId); } catch (x) { }
      g.ps[e.pointerId] = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }; const ks = Object.keys(g.ps);
      if (ks.length === 2) { const [a, b] = ks.map(k => g.ps[k]); g.d0 = Math.hypot(a.x - b.x, a.y - b.y) || 1; g.s0 = +st().s || 1; g.pinch = 1; clearTimeout(g.lp); }
      else { g.moved = 0; g.pinch = 0; g.long = 0; g.t0 = Date.now(); g.L0 = t.offsetLeft; g.T0 = t.offsetTop; g.lp = setTimeout(() => { if (!g.moved && !g.pinch) { g.long = 1; camMenu(t, u); camBuzz(); } }, 480); }
    });
    t.addEventListener('pointermove', e => {
      const p = g.ps[e.pointerId]; if (!p) return; p.x = e.clientX; p.y = e.clientY; const c = st();
      if (g.pinch) { const ks = Object.keys(g.ps); if (ks.length === 2 && !c.pin && !c.fold) { const [a, b] = ks.map(k => g.ps[k]); const s = clamp(g.s0 * Math.hypot(a.x - b.x, a.y - b.y) / g.d0, 0.6, 2.6); c.s = s; t.classList.add('drag'); camPlace(t, c, camMode(), false); } return; }
      const dx = p.x - p.x0, dy = p.y - p.y0;
      if (!g.moved && Math.hypot(dx, dy) > 8) {
        if (c.pin) return; g.moved = 1; clearTimeout(g.lp); closeTb();
        const fl = $$('rmFloat'), G = camGeo();
        if (t.parentNode !== fl) {   // سحب من الصف إلى فوق الفيلم
          const bx = boxEl().getBoundingClientRect(), d = camDims(camMode(), { s: 1 }, G), [lx, ly] = toLocal(p.x - bx.left, p.y - bx.top);
          c.f = 1; fl.appendChild(t); g.L0 = clamp(lx - d.w / 2, 0, G.W - d.w); g.T0 = clamp(ly - d.h / 2, 0, G.H - d.h); camPlace(t, c, camMode(), false); t.style.left = g.L0 + 'px'; t.style.top = g.T0 + 'px';
          g.p0 = { x: p.x, y: p.y }; t.classList.add('drag'); return;
        }
        if (c.fold) { c.fold = ''; camPlace(t, c, camMode(), false); g.L0 = t.offsetLeft; g.T0 = t.offsetTop; }
        t.classList.add('drag');
      }
      if (g.moved) {
        const o = g.p0 || { x: p.x0, y: p.y0 }, [lx, ly] = toLocal(p.x - o.x, p.y - o.y), G = camGeo(), w = t.offsetWidth, h = t.offsetHeight;
        t.style.transition = 'none'; t.style.left = clamp(g.L0 + lx, -w * 0.75, G.W - w * 0.25) + 'px'; t.style.top = clamp(g.T0 + ly, -h * 0.2, G.H - h * 0.8) + 'px';
      }
    });
    const up = e => {
      const p = g.ps[e.pointerId]; if (!p) return; delete g.ps[e.pointerId]; clearTimeout(g.lp); const c = st(), mm = camMode();
      if (g.pinch) { if (!Object.keys(g.ps).length) { g.pinch = 0; t.classList.remove('drag'); camSave(); camPlace(t, c, mm, true); } return; }
      t.classList.remove('drag');
      if (g.moved) {
        g.moved = 0; g.p0 = null; const G = camGeo(), w = t.offsetWidth, h = t.offsetHeight, L = t.offsetLeft, T = t.offsetTop;
        if (L < -w * 0.35 || L + w > G.W + w * 0.35) { c.fold = L < G.W / 2 ? 'l' : 'r'; c.fy = clamp((T + h / 2) / G.H, 0.06, 0.92); camBuzz(); }
        else {   // الالتصاق بأقرب نقطة من ثماني نقاط
          c.fold = ''; const availW = G.W - 8 - G.R, availH = G.H - G.TI - 8, fx = (L - 8) / Math.max(1, availW - w), fy = (T - G.TI) / Math.max(1, availH - h);
          const sn = v => v < 0.25 ? 0 : v > 0.75 ? 1 : 0.5; let ax = sn(fx), ay = sn(fy); if (ax === 0.5 && ay === 0.5) { ax = fx < 0.5 ? 0 : 1; }
          c.ax = ax; c.ay = ay; c.f = 1; camBuzz();
        }
        camSave(); camPlace(t, c, mm, true); RT.sigK = ''; return;
      }
      if (g.long) { g.long = 0; return; }
      if (Date.now() - g.t0 > 450) return;
      if (c.fold) { c.fold = ''; camSave(); camPlace(t, c, mm, true); RT.sigK = ''; return; }
      const now = Date.now();
      if (g.last && now - g.last < 300) { g.last = 0; clearTimeout(g.tt); closeTb(); c.s = (+c.s || 1) > 1.4 ? 1 : 1.9; c.f = 1; camSave(); camPlace(t, c, mm, true); RT.sigK = ''; camBuzz(); }
      else { g.last = now; g.tt = setTimeout(() => { g.last = 0; camMenu(t, u); }, 300); }
    };
    t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up);
  }
  /* قائمة أدوات الكاميرا */
  function closeTb() { clearTimeout(CAM.tbT); if (CAM.tb) { CAM.tb.remove(); CAM.tb = null; } }
  function camMenu(t, u) {
    closeTb(); const m = camMode(), c = camSt(m, u, +t.dataset.i || 0), me = u === meId(), par = t.parentNode; if (!par) return;
    const tb = document.createElement('div'); tb.id = 'rmTb';
    const sz = (k, nm) => `<button type="button" data-z="${k}" aria-label="حجم" class="${(c.s === 'full' ? 'full' : (+c.s < 1.05 ? 1 : +c.s < 1.5 ? 1.25 : 1.9)) == k ? 'a' : ''}">${I(nm, 20)}</button>`;
    tb.innerHTML = (me ? `<button type="button" data-a="flip" aria-label="قلب الكاميرا">${I('flip', 20)}</button>` : `<button type="button" data-a="mute" aria-label="كتم" class="${RT.mu[u] ? 'a' : ''}">${I(RT.mu[u] ? 'volx' : 'vol', 20)}</button>`) + sz(1, 'sizeS') + sz(1.25, 'sizeM') + sz(1.9, 'sizeL') + sz('full', 'sizeF') + `<button type="button" data-a="pin" aria-label="تثبيت" class="${c.pin ? 'a' : ''}">${I('pin', 20)}</button><button type="button" data-a="fold" aria-label="طيّ">${I('fold', 20)}</button>`;
    par.appendChild(tb); CAM.tb = tb;
    const top = t.offsetTop + t.offsetHeight + 8, G = camGeo(); tb.style.top = (top + 44 > (par.id === 'rmFloat' ? G.H : 9999) ? Math.max(4, t.offsetTop - 46) : top) + 'px';
    tb.style.left = clamp(t.offsetLeft + t.offsetWidth / 2 - 130, 4, Math.max(4, (par.clientWidth || G.W) - 264)) + 'px';
    const arm = () => { clearTimeout(CAM.tbT); CAM.tbT = setTimeout(closeTb, 4000); }; arm();
    tb.onclick = e => {
      arm(); const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.z) { c.s = b.dataset.z === 'full' ? 'full' : +b.dataset.z; c.f = 1; if (c.s === 'full') { c.ax = 0; c.ay = 0; } }
      else if (b.dataset.a === 'flip') { rtFlip(); closeTb(); return; }
      else if (b.dataset.a === 'mute') { RT.mu[u] = !RT.mu[u]; const P = RT.peers[u]; if (P && P.au) P.au.muted = !!RT.mu[u]; }
      else if (b.dataset.a === 'pin') c.pin = c.pin ? 0 : 1;
      else if (b.dataset.a === 'fold') { c.f = 1; c.fold = t.offsetLeft < camGeo().W / 2 ? 'l' : 'r'; c.fy = clamp((t.offsetTop + t.offsetHeight / 2) / camGeo().H, 0.06, 0.92); }
      camSave(); closeTb(); RT.sigK = ''; renderTiles(true);
    };
  }
  async function rtFlip() {
    if (!RT.c) return; RT.face = RT.face === 'user' ? 'environment' : 'user';
    try { RT.vtrack && RT.vtrack.stop(); const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: RT.face, width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24 } } }); RT.vtrack = s.getVideoTracks()[0]; for (const u in RT.peers) attachVideo(RT.peers[u]); }
    catch (e) { toast('تعذّر قلب الكاميرا'); RT.face = 'user'; }
    renderTiles(true);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || !RT.on || !$$('cmPlayer')) return;
    setTimeout(async () => {
      try {
        if (RT.c && (!RT.vtrack || RT.vtrack.readyState === 'ended')) await rtCam(true);
        const at = RT.stream && RT.stream.getAudioTracks()[0];
        if (RT.stream && at && at.readyState === 'ended') { const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); RT.stream.getTracks().forEach(t => t.stop()); RT.stream = s; s.getAudioTracks().forEach(t => { t.enabled = RT.m; }); for (const u in RT.peers) attachAudio(RT.peers[u]); RT.lvl.me = null; }
        for (const u in RT.vel) { const v = RT.vel[u].v; if (v.paused) { try { v.play(); } catch (e) { } } }
        for (const u in RT.peers) { const P = RT.peers[u]; if (P.au && P.au.paused) { try { P.au.play(); } catch (e) { } } }
      } catch (e) { }
    }, 400);
  });
  const onRes = () => { if (!$$('cmPlayer')) { window.removeEventListener('resize', onRes); return; } setTimeout(() => renderTiles(true), 200); };
  /* ---------- أزرار الشريط + مزج الصوت ---------- */
  function dockClick(e) {
    const b = e.target.closest('[data-rm]'); if (!b) return; const a = b.dataset.rm;
    if (a === 'mic') rtMic(!RT.m);
    else if (a === 'cam') rtCam(!RT.c);
    else if (a === 'play') { try { playing() ? PL.p.pauseVideo() : PL.p.playVideo(); } catch (x) { } }
    else if (a === 'mix') mixer();
    else if (a === 'chat') { const c = $$('rmChat'); if (c) { c.classList.toggle('hid'); if (!c.classList.contains('hid')) setTimeout(() => { const i = $$('cpIn'); i && i.focus(); }, 50); } }
    else if (a === 'ls') { window.fdLandscape && fdLandscape(document.querySelector('#cmPlayer .cp-box')); setTimeout(() => renderTiles(true), 250); setTimeout(() => renderTiles(true), 800); }
    else if (a === 'exit') leave();
  }
  function mixer() {
    const old = $$('rmMix'); if (old) { old.remove(); return; }
    const box = document.querySelector('#cmPlayer .cp-box'), host = box && box.classList.contains('ls-on') ? box : $$('cmPlayer'); if (!host) return;
    const mv = +$$('cpVol').value, s = document.createElement('div'); s.id = 'rmMix';
    s.innerHTML = `<div class="rmx-bg" data-x></div><div class="rmx-sh"><div class="rmx-gr" data-x></div><h3>مزج الصوت</h3><small>اجعل صوت الفيلم أو صوت صديقك أعلى</small>
      <div class="rmx-r"><div class="rmx-h">${I('film', 22)}صوت الفيلم</div><div class="rmx-t"><input type="range" id="rmMv" min="0" max="100" value="${mv}"><b id="rmMvP">${mv}%</b></div></div>
      <div class="rmx-r"><div class="rmx-h">${I('mic', 22)}أصوات الأصدقاء (المكالمة)</div><div class="rmx-t"><input type="range" id="rmVv" min="0" max="100" value="${RT.vv}"><b id="rmVvP">${RT.vv}%</b></div></div>
      <div class="rmx-pre"><button type="button" data-pre="40,100">الكلام أعلى</button><button type="button" data-pre="80,80">متوازن</button><button type="button" data-pre="100,45">الفيلم أعلى</button></div>
      <label class="rmx-sw"><span>خفض صوت الفيلم تلقائياً عند الكلام</span><input type="checkbox" id="rmDk" ${RT.duck ? 'checked' : ''}><i></i></label></div>`;
    host.appendChild(s); requestAnimationFrame(() => s.classList.add('on'));
    const fillR = el => el.style.setProperty('--p', el.value + '%'), mvE = $$('rmMv'), vvE = $$('rmVv'); fillR(mvE); fillR(vvE);
    const setV = v => { RT.vv = v; vvE.value = v; fillR(vvE); $$('rmVvP').textContent = v + '%'; for (const u in RT.peers) { const a = RT.peers[u].au; if (a) a.volume = v / 100; } try { localStorage.setItem('lana_cmix', JSON.stringify({ vv: RT.vv, duck: RT.duck })); } catch (e) { } };
    const setM = v => { const c = $$('cpVol'); c.value = v; PL.vs && PL.vs(c); fillR(mvE); $$('rmMvP').textContent = v + '%'; };
    mvE.oninput = () => setM(+mvE.value); vvE.oninput = () => setV(+vvE.value);
    $$('rmDk').onchange = () => { RT.duck = $$('rmDk').checked; if (!RT.duck) { PL.duckF = 1; PL.vs && PL.vs(); } try { localStorage.setItem('lana_cmix', JSON.stringify({ vv: RT.vv, duck: RT.duck })); } catch (e) { } };
    s.onclick = e => { if (e.target.closest('[data-x]')) return s.remove(); const p = e.target.closest('[data-pre]'); if (p) { const [m, v] = p.dataset.pre.split(',').map(Number); mvE.value = m; setM(m); setV(v); s.querySelectorAll('[data-pre]').forEach(x => x.classList.toggle('a', x === p)); } };
  }
  function stop() {
    clearInterval(PL.tm); PL.tm = 0; try { PL.p && PL.p.destroy(); } catch (e) { } PL.p = null; PL.ready = false; PL._seenAt = 0; PL.vs = null;
    RT.on = false; clearInterval(RT.hb); clearInterval(RT.dk); RT.hb = RT.dk = 0;
    for (const u in RT.peers) closePeer(u); RT.peers = {}; RT.pres = {}; RT.lvl = {}; RT.sigK = '';
    try { RT.stream && RT.stream.getTracks().forEach(t => t.stop()); } catch (e) { } try { RT.vtrack && RT.vtrack.stop(); } catch (e) { } RT.stream = null; RT.vtrack = null; RT.c = false; for (const u in RT.vel) { try { RT.vel[u].v.srcObject = null; } catch (e) { } } RT.vel = {};
    try { RT.ac && RT.ac.close(); } catch (e) { } RT.ac = null; const mx = $$('rmMix'); if (mx) mx.remove(); closeTb();
  }
  async function leave(silent) {
    const id = PL.id, lastT = PL.ready ? cur() : undefined; const wasRtc = RT.on; stop(); const d = $$('cmPlayer'); if (d) d.remove(); document.body.classList.remove('cm-playing');
    try { if (document.fullscreenElement) document.exitFullscreen(); screen.orientation.unlock(); } catch (e) { }
    if (id && silent !== true) { if (wasRtc) await api('/api/cinema/room', { act: 'rtc', id, off: 1 }); await api('/api/cinema/room', { act: 'leave', id, t: lastT }); } PL.id = ''; loadLast();
  }
  async function invite() {
    const fr = (window.friends && friends.list()) || [], sel = new Set(), me = meId();
    if (!PL.id) return;
    let body;
    if (PL.cnt >= 2 && PL.other) {   // الغرفة خاصة بشخصين: لا مكان لثالث، لكن يمكن إعادة إرسال البطاقة
      const nm = (PL.names[PL.other] || {}).name || 'صديقك';
      body = `<div class="cmc-grab"></div><div class="cmc-t"><span>${I('lock', 20)}</span><h3 class="cmc-h">غرفة خاصة بشخصين</h3></div><p class="cmc-p">هذه الغرفة لك ولـ ${esc(nm)} فقط. يمكنك إعادة إرسال بطاقة الدعوة له في المحادثة الخاصة.</p><button type="button" class="btn cmc-go" id="cmcGo">${I('send', 18)}إعادة إرسال الدعوة</button><button type="button" class="btn ghost" data-x>إغلاق</button>`;
    } else if (!fr.length) {
      body = `<div class="cmc-grab"></div><div class="cmc-t"><span>${I('users', 20)}</span><h3 class="cmc-h">لا يوجد أصدقاء بعد</h3></div><p class="cmc-p">أضف صديقاً من صفحة الأصدقاء ثم ادعُه إلى الغرفة.</p><button type="button" class="btn ghost" data-x>إغلاق</button>`;
    } else {
      body = `<div class="cmc-grab"></div><div class="cmc-t"><span>${I('userplus', 20)}</span><h3 class="cmc-h">ادعُ صديقاً</h3></div><p class="cmc-p">تصله بطاقة الدعوة في المحادثة الخاصة وإشعار. الغرفة لكما فقط.</p><div class="cmc-fr">${fr.map(f => `<button type="button" class="cmc-f" data-f="${esc(f.id)}">${people.avatar(f.id, 'fs-av')}<b>${esc(f.name)}</b><em>${I('check', 12)}</em></button>`).join('')}</div><button type="button" class="btn cmc-go" id="cmcGo" disabled>${I('send', 18)}إرسال الدعوة</button><button type="button" class="btn ghost" data-x>إلغاء</button>`;
    }
    const d = modal(body, 'cm-small');
    d.onclick = async e => {
      if (e.target.closest('[data-x]')) return closeModal();
      const f = e.target.closest('[data-f]'); if (f) { const id = f.dataset.f, had = sel.has(id); sel.clear(); d.querySelectorAll('.cmc-f').forEach(x => x.classList.remove('on')); if (!had) { sel.add(id); f.classList.add('on'); } $$('cmcGo').disabled = !sel.size; return; }
      const go = e.target.closest('#cmcGo'); if (!go || go.disabled) return; go.disabled = true;
      if (PL.cnt >= 2 && PL.other) { const ok = window.chatInviteCard ? await chatInviteCard.send('cine', PL.id, $$('cpT') ? $$('cpT').textContent : '', PL.other) : false; closeModal(); toast(ok ? 'أُعيد إرسال الدعوة' : 'تعذّر الإرسال'); return; }
      const r = await api('/api/cinema/room', { act: 'invite', id: PL.id, ids: [...sel] }); closeModal();
      toast(r.ok ? 'أُرسلت الدعوة إلى المحادثة الخاصة' : 'تعذّر إرسال الدعوة'); poll();
    };
  }
  /* شاشة الانضمام (بنفس شكل شاشة الاتصال) */
  async function openRoom(id) {
    const r = await api('/api/cinema/room?id=' + id); if (!r.ok) { toast('انتهت هذه الغرفة'); return; }
    defs(); const R = r.j.room, host = (r.j.names[R.host] || {}).name || 'صديقك', pref = { m: true, c: false };
    const old = $$('rmJoin'); if (old) old.remove(); const d = document.createElement('div'); d.id = 'rmJoin';
    d.innerHTML = `<button type="button" class="rmj-x" data-x aria-label="إغلاق">${I('close', 22)}</button><div class="rmj-pill">${I('film', 16)}<span>غرفة السينما · ${esc(R.title || 'فيلم')}</span></div><div class="rmj-ring">${people.avatar(R.host, 'fs-av')}</div><h2>${esc(host)} ينتظرك في الغرفة</h2><p>غرفة خاصة بكما، ادخل لتشاهدا بنفس اللحظة</p><div class="rmj-chips"><span class="g">${R.members.length} داخل الغرفة</span></div>
      <div class="rmj-pn"><div><button type="button" class="rmb on" data-t="m" aria-label="ميكروفون">${I('mic', 24)}</button><small>ميكروفون</small></div><div><button type="button" class="rmb" data-t="c" aria-label="كاميرا">${I('camoff', 24)}</button><small>كاميرا</small></div></div><button type="button" class="rmj-go" data-j>${I('play', 22)}<span>انضمام للغرفة</span></button>`;
    document.body.appendChild(d);
    d.onclick = async e => {
      if (e.target.closest('[data-x]')) return d.remove();
      const t = e.target.closest('[data-t]'); if (t) { const k = t.dataset.t; pref[k] = !pref[k]; t.classList.toggle('on', pref[k]); t.innerHTML = I(k === 'm' ? (pref.m ? 'mic' : 'micoff') : (pref.c ? 'cam' : 'camoff'), 24); return; }
      if (e.target.closest('[data-j]')) { const j = await api('/api/cinema/room', { act: 'join', id }); d.remove(); if (j.ok) { const rr = await api('/api/cinema/room?id=' + id); play(rr.ok ? rr.j.room.vid : R.vid, R.title, id, pref); } else toast('تعذّر الانضمام'); }
    };
  }

  /* ---------- تغيير الفيديو + دور التشغيل داخل الغرفة ---------- */
  function chgPanel() {
    const old = $$('cmChg'); if (old) { old.remove(); return; }
    const d = document.createElement('div'); d.id = 'cmChg';
    d.innerHTML = `<div class="cg-bg" data-close></div><div class="cg-box"><div class="cg-grab"></div><div class="cg-tabs"><button type="button" class="on" data-t="s">${I('search', 16)}بحث</button>${PL.id ? `<button type="button" data-t="q">${I('queue', 16)}الدور <i id="cgN"></i></button>` : ''}</div>
      <form class="cg-f" id="cgF"><input id="cgQ" type="search" enterkeyhint="search" placeholder="ابحث عن فيلم أو مسلسل أو أي فيديو…" autocomplete="off"><button type="submit" aria-label="بحث">${I('search', 20)}</button></form><div class="cg-l" id="cgL"><div class="cm-load">اكتب ما تريد مشاهدته واضغط بحث</div></div></div>`;
    document.body.appendChild(d); requestAnimationFrame(() => d.classList.add('on')); let tab = 's';
    const shut = () => { d.classList.remove('on'); setTimeout(() => d.remove(), 200); };
    d.querySelector('.cg-bg').onclick = shut;
    const L = d.querySelector('#cgL');
    const cnt = () => { const n = d.querySelector('#cgN'); if (n) n.textContent = (PL.Q || []).length || ''; };
    const paintQ = () => { cnt(); const q = PL.Q || []; L.innerHTML = q.length ? q.map((x, i) => `<div class="cg-r"><img src="${esc(x.thumb || '')}" alt=""><span><b>${esc(x.title)}</b><small>${i === 0 ? 'التالي' : '#' + (i + 1)}</small></span><button type="button" data-now="${i}" aria-label="شغّل الآن">${I('play', 16)}</button><button type="button" data-rm="${i}" aria-label="حذف">${I('close', 16)}</button></div>`).join('') : '<div class="cm-load">الدور فارغ. أضف فيديوهات من البحث</div>'; };
    const results = items => { L.innerHTML = items && items.length ? items.map((v, i) => `<div class="cg-r" data-i="${i}"><img loading="lazy" src="${esc(v.thumb)}" alt=""><span><b>${esc(v.title)}</b><small>${esc(v.ch)}</small></span><button type="button" data-p="${i}" aria-label="شغّل الآن">${I('play', 16)}</button>${PL.id ? `<button type="button" data-a="${i}" aria-label="أضف للدور">${I('plus', 16)}</button>` : ''}</div>`).join('') : '<div class="cm-load">لا نتائج</div>'; L._it = items || []; };
    d.querySelector('.cg-tabs').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; tab = b.dataset.t; d.querySelectorAll('.cg-tabs button').forEach(x => x.classList.toggle('on', x === b)); d.querySelector('#cgF').hidden = tab === 'q'; if (tab === 'q') paintQ(); else results(L._it); };
    d.querySelector('#cgF').onsubmit = async e => { e.preventDefault(); const q = d.querySelector('#cgQ').value.trim(); if (q.length < 2) return; L.innerHTML = '<div class="cm-load">جارِ البحث…</div>'; const r = await api('/api/cinema/yt?q=' + encodeURIComponent(q)); if (!r.ok) { L.innerHTML = `<div class="cm-load">${esc(errTxt(r.j))}</div>`; return; } results(r.j.items); };
    L.onclick = async e => {
      const p = e.target.closest('[data-p]'), a = e.target.closest('[data-a]'), n = e.target.closest('[data-now]'), x = e.target.closest('[data-rm]');
      const go = async (vid, title) => {
        if (PL.id) { const r = await api('/api/cinema/room', { act: 'play', id: PL.id, vid, title }); if (!r.ok) { toast('تعذّر تغيير الفيديو'); return; } }
        PL.vid = vid; PL.sup = Date.now() + 2500; PL.want = true; $$('cpT').textContent = title; try { PL.p.loadVideoById(vid, 0); } catch (er) { } shut(); if (PL.id) poll();
      };
      if (p) { const v = L._it[+p.dataset.p]; if (v) go(v.vid, v.title); return; }
      if (a) { const v = L._it[+a.dataset.a]; if (!v) return; const r = await api('/api/cinema/room', { act: 'queue', id: PL.id, op: 'add', vid: v.vid, title: v.title, thumb: v.thumb }); if (r.ok) { toast('أُضيف للدور'); poll(); setTimeout(cnt, 700); } return; }
      if (n) { const q = (PL.Q || [])[+n.dataset.now]; if (q) { await api('/api/cinema/room', { act: 'queue', id: PL.id, op: 'rm', i: +n.dataset.now }); go(q.vid, q.title); } return; }
      if (x) { await api('/api/cinema/room', { act: 'queue', id: PL.id, op: 'rm', i: +x.dataset.rm }); PL.Q.splice(+x.dataset.rm, 1); paintQ(); return; }
    };
    cnt(); setTimeout(() => { try { d.querySelector('#cgQ').focus(); } catch (e) { } }, 300);
  }

  /* دخول مباشر لغرفة أنا طرف فيها (من بطاقة «الغرفة الأخيرة» أو بطاقة الدعوة في المحادثة) */
  async function joinRoom(id, pref) {
    if ($$('cmPlayer') && PL.id === id) return;
    const r = await api('/api/cinema/room?id=' + encodeURIComponent(id));
    if (!r.ok) { toast(r.status === 404 ? 'انتهت هذه الغرفة' : r.status === 403 ? 'هذه الغرفة خاصة ولست من أطرافها' : 'تعذّر الاتصال'); loadLast(); return; }
    const R = r.j.room, me = meId();
    if (R.members.includes(me) || R.host === me) { await api('/api/cinema/room', { act: 'join', id }); play(R.vid, R.title, id, pref || { m: true, c: false }); return; }
    openRoom(id);
  }

  /* ---------- الغرفة الأخيرة (شاشة الدخول) ---------- */
  const LAST = { r: null, names: {}, tm: 0, off: 0 };
  const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  async function loadLast() {
    const box = $$('cmLast'); if (!box) return; const r = await api('/api/cinema/last');
    clearInterval(LAST.tm); LAST.tm = 0;
    if (!r.ok || !r.j || !r.j.room) { LAST.r = null; box.innerHTML = ''; return; }
    LAST.r = r.j.room; LAST.names = r.j.names || {}; LAST.off = r.j.now - Date.now(); paintLast();
    if (LAST.r.exp) LAST.tm = setInterval(() => { if (!$$('cmLast')) return clearInterval(LAST.tm); paintLast(true); }, 1000);
  }
  function paintLast(tick) {
    const box = $$('cmLast'), R = LAST.r; if (!box || !R) return; const me = meId();
    const left = R.exp ? R.exp - (Date.now() + LAST.off) : 0;
    if (R.exp && left <= 0) { LAST.r = null; box.innerHTML = ''; clearInterval(LAST.tm); return; }
    if (tick) { const c = box.querySelector('.cml-cd b'); if (c) c.textContent = mmss(left); return; }
    const other = [...R.members, ...R.inv].find(u => u !== me) || '', on = (LAST.names[other] || {}).name || 'صديقك', live = R.members.some(u => u !== me), inside = R.inside;
    const status = live ? `<span class="cml-s live"><i></i>${esc(on)} داخل الغرفة الآن</span>` : R.exp ? `<span class="cml-s cd">${I('clock', 14)}تُحذف بعد <b>${mmss(left)}</b> إن لم يدخلها أحد</span>` : `<span class="cml-s">${I('lock', 14)}غرفة خاصة بكما</span>`;
    box.innerHTML = `<div class="cm-rh"><h3>غرفتك الأخيرة</h3></div><div class="cml"><div class="cml-bg"></div><div class="cml-in"><div class="cml-av">${window.people && other ? people.avatar(other, 'fs-av') : ''}</div><div class="cml-tx"><b>${esc(R.title || 'فيلم')}</b><small>مع ${esc(on)}${R.st && R.st.t ? ' · توقف عند ' + mmss(R.st.t * 1000) : ''}</small>${status}</div></div><div class="cml-act"><button type="button" class="cml-go" data-last="go">${I('play', 18)}<span>${inside ? 'العودة إلى الغرفة' : 'ادخل الغرفة'}</span></button></div></div>`;
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('[data-last]'); if (!b || !LAST.r) return;
    if (b.dataset.last === 'go') return joinRoom(LAST.r.id);
  });

  /* ---------- العودة من الخلفية: إعادة مزامنة كاملة دون إغلاق الغرفة ---------- */
  let resuming = false;
  async function resume() {
    if (!$$('cmPlayer')) { if (curV() === 'movies') loadLast(); return; }
    if (!PL.id) return; if (resuming) return; resuming = true;
    try {
      PL.sup = Date.now() + 4000; PL._seenAt = 0; PL.force = 1; busy = false;
      let dead = !PL.p || typeof PL.p.getPlayerState !== 'function' || !PL.ready;
      if (!dead) { try { PL.p.getPlayerState(); const f = document.querySelector('#cpFrame'); if (!f) dead = true; } catch (e) { dead = true; } }
      if (dead) {   // المشغّل مات في الخلفية: أعد إنشاءه من نفس نقطة الغرفة
        try { PL.p && PL.p.destroy && PL.p.destroy(); } catch (e) { }
        PL.p = null; PL.ready = false; try { await loadYT(); } catch (e) { return; }
        const r = await api('/api/cinema/room?id=' + PL.id); if (r.ok) { const R = r.j.room, st = R.st, t = (st.t || 0) + (st.p ? (Date.now() + (r.j.now - Date.now()) - st.at) / 1000 : 0); PL.vid = R.vid; mkPlayer(R.vid, true, t); }
      }
      if (RT.on) {   // أعد ربط الصوت/الكاميرا
        for (const u in RT.peers) { const P = RT.peers[u], s = P.pc.connectionState; if (s === 'failed' || s === 'closed' || s === 'disconnected') closePeer(u); }
        RT.sigK = ''; try { presence(); } catch (e) { }
        for (const u in RT.vel) { const v = RT.vel[u].v; if (v.paused) { try { v.play(); } catch (e) { } } }
        try { if (RT.ac && RT.ac.state === 'suspended') RT.ac.resume(); } catch (e) { }
      }
      await poll(true);
      if (!PL.tm) PL.tm = setInterval(() => { if (!$$('cmPlayer')) return stop(); poll(); localSeek(); }, 600);
      setTimeout(() => { try { if (PL.want && !playing() && $$('cpGo')) chkPlay(); } catch (e) { } renderTiles(true); }, 1500);
    } finally { resuming = false; }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(resume, 250); });
  window.addEventListener('pageshow', () => setTimeout(resume, 250));
  window.addEventListener('online', () => setTimeout(resume, 300));
  window.addEventListener('focus', () => { if ($$('cmPlayer') && Date.now() - (PL._lastRes || 0) > 5000) { PL._lastRes = Date.now(); resume(); } });

  function onGo(name) { if (name === 'movies') { if (!M.built) build(); loadLast(); } }
  window.cinema = { onGo, openRoom, joinRoom, leave, play, choose, reloadLast: loadLast };
})();
