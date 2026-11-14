/* ===================== الأصدقاء + مركز الإشعارات + «فكّرت بك» ===================== */
(function () {
  'use strict';
  const $$ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const hdr = () => ({ authorization: 'Bearer ' + getToken(), 'content-type': 'application/json' });
  async function api(path, body) {
    try {
      const r = await fetch(path, body ? { method: 'POST', headers: hdr(), body: JSON.stringify(body) } : { headers: hdr() });
      let j = null; try { j = await r.json(); } catch (e) { }
      return { ok: r.ok, status: r.status, j };
    } catch (e) { return { ok: false, status: 0, j: null }; }
  }
  const isIn = () => document.body.classList.contains('in') && !!getToken();
  const curV = () => { const v = document.querySelector('.view.on'); return v ? v.id.slice(2) : ''; };
  const LOC = 'ar-IQ';

  const F = { friends: [], incoming: [], outgoing: [], blocked: [], chats: {}, items: [], unread: 0, mu: {}, since: 0, tab: lsGet('lana_frtab', 'chats'), filter: 'all', q: '', res: null, ready: false };
  const people = () => window.people || { avatar: () => '', prof: () => ({}) };
  const nameOf = id => { const f = F.friends.find(x => x.id === id) || F.incoming.find(x => x.id === id) || F.outgoing.find(x => x.id === id); return f ? f.name : '—'; };

  /* ---------- تحميل ---------- */
  async function loadFriends() {
    const { ok, j } = await api('/api/friends'); if (!ok || !j) return;
    F.friends = j.friends || []; F.incoming = j.incoming || []; F.outgoing = j.outgoing || []; F.blocked = j.blocked || [];
    try { people().addProfiles(F.friends); } catch (e) { }
    F.ready = true; rebuildBd();
  }
  function rebuildBd() {
    try { rebuildPeople(people().me(), F.friends); if (curV() === 'bd' && typeof renderBd === 'function') renderBd(); } catch (e) { }
    bdRemind(); try { live.paintHome(); } catch (e) { }
  }
  /* تذكير بأعياد ميلاد الأصدقاء: اليوم قبل بيوم */
  function bdRemind() {
    try {
      const done = lsGet('lana_bdn', {}), day = new Date().toDateString(); let ch = false;
      bdSoon().forEach(x => { const key = x.k + (x.i.isDay ? 'd' : 'n'); if (done[key] === day) return; done[key] = day; ch = true; const t = x.i.isDay ? '🎂 اليوم عيد ميلاد ' + x.p.name : '🎁 غداً عيد ميلاد ' + x.p.name; window.notif && notif.fire('ping', { title: t, body: x.i.isDay ? 'لا تنسَ أن تهنئه' : 'جهّز تهنئتك', go: 'bd', banner: true }); });
      if (ch) lsSet('lana_bdn', done);
    } catch (e) { }
  }
  function pulse() { try { return bdSoon().map(x => [x.i.isDay ? '🎂' : '🎁', (x.i.isDay ? 'اليوم عيد ميلاد ' : 'غداً عيد ميلاد ') + x.p.name, 'bd']); } catch (e) { return []; } }
  async function loadChats() { const { ok, j } = await api('/api/chats'); if (ok && j) F.chats = j.chats || {}; }
  async function refresh(all) {
    await Promise.all([all !== false ? loadFriends() : 0, pollNotifs(true)]);
    if (all !== false) await loadChats();
    paint();
  }
  const msgUnread = () => Object.values(F.mu).reduce((a, b) => a + b, 0);

  /* ---------- الإشعارات الواردة ---------- */
  const KIND_FIRE = { msg: 'msg', touch: 'touch', ping: 'ping', friend: 'ping', accept: 'ping' };
  async function pollNotifs(quiet) {
    if (!isIn()) return;
    const { ok, j } = await api('/api/notifs' + (F.since ? '?since=' + F.since : '?full=1')); if (!ok || !j) return;
    const first = !F.since; F.mu = j.msgUnread || {}; F.unread = j.unread || 0;
    if (first) F.items = j.items || []; else if ((j.items || []).length) { const ids = new Set(j.items.map(x => x.id)); F.items = j.items.concat(F.items.filter(x => !ids.has(x.id))).sort((a, b) => b.t - a.t); }
    F.since = j.now;
    if (!first && !quiet) j.items.forEach(n => incoming(n));
    paintBadges(); if (curV() === 'notifs') paintNotifs(); if (curV() === 'friends') paintFriends();
    if ((j.items || []).some(n => n.k === 'friend' || n.k === 'accept')) { await loadFriends(); paintFriends(); }
  }
  function incoming(n) {
    if (n.r) return;
    const here = curV() === 'pchat' && !document.hidden && people().otherId && people().otherId() === n.from;
    if (n.k === 'msg' && here) return;
    const kind = n.k === 'touch' ? 'touch' : KIND_FIRE[n.k] || 'ping';
    try { window.notif && notif.fire(kind, { title: n.title, body: n.body, go: n.k === 'msg' ? 'friends' : n.k === 'touch' || n.k === 'ping' ? 'notifs' : 'friends', uid: n.from, banner: n.k === 'touch' ? true : undefined }); } catch (e) { }
    if (n.k === 'touch' || n.k === 'ping') { try { live.heartBurst(n.tk === 'kiss' ? 9 : 6); } catch (e) { } }
  }

  /* ---------- شارات ---------- */
  function paintBadges() {
    const b = $$('bellBtn'); if (b) { let i = b.querySelector('.nbd'); if (!i) { i = document.createElement('i'); i.className = 'nbd'; b.appendChild(i); } const n = F.unread - msgUnread(); const t = F.unread; i.textContent = t > 9 ? '9+' : t; i.style.display = t ? '' : 'none'; void n; }
    const m = msgUnread(), q = $$('qbChat'); if (q) { const t = m + F.incoming.length; q.textContent = t > 9 ? '9+' : t; q.style.display = t ? '' : 'none'; }
    const nb = document.querySelector('#nav [data-nav="home"]'); void nb;
    try { window.people && people().paintBadgesExt && 0; } catch (e) { }
    paintChip();
  }
  function paintChip() {
    const n = $$('hhPtN'); if (!n) return; const on = F.friends.filter(f => Date.now() - (f.pres || 0) < 55000).length, m = msgUnread() + F.incoming.length;
    n.textContent = 'الأصدقاء'; const s = $$('hhPtS'); s.textContent = m ? m + ' جديد' : F.friends.length ? (on ? on + ' متصل' : F.friends.length + ' صديق') : 'أضف صديقاً'; s.className = on ? 'on' : '';
    $$('hhPtAv').innerHTML = '<span class="pav ini gf hh-pav">👥</span>'; $$('hhPt').classList.toggle('online', !!on);
  }

  /* ---------- الواجهات ---------- */
  function mkView(id, html) {
    if ($$('v-' + id)) return; const s = document.createElement('section'); s.className = 'view'; s.id = 'v-' + id; s.innerHTML = html;
    const base = $$('v-chat'); base.parentNode.insertBefore(s, base.nextSibling);
  }
  mkView('friends', `<div class="page-head"><div><h2 class="gold">الأصدقاء</h2><p id="frSub">دردشاتك وأصدقاؤك</p></div><button type="button" class="btn ghost sm" data-go="home"><svg class="i"><use href="#i-back"/></svg>رجوع</button></div>
    <div class="fr-tabs" id="frTabs"><button type="button" data-t="chats">💬 المحادثات</button><button type="button" data-t="list">👥 أصدقائي</button><button type="button" data-t="reqs">📨 الطلبات<i class="nbd" id="frReqB"></i></button><button type="button" data-t="find">🔎 بحث</button></div>
    <div id="frBody" class="fr-body"></div>`);
  mkView('notifs', `<div class="page-head"><div><h2 class="gold">الإشعارات</h2><p id="ntSub"></p></div><button type="button" class="btn ghost sm" data-go="home"><svg class="i"><use href="#i-back"/></svg>رجوع</button></div>
    <div class="fr-tabs sm" id="ntFilt"><button type="button" data-f="all">الكل</button><button type="button" data-f="msg">رسائل</button><button type="button" data-f="touch">لمسات</button><button type="button" data-f="friend">أصدقاء</button></div>
    <div class="nt-bar"><button type="button" class="btn sm" id="ntAll">✓ تعليم الكل كمقروء</button><button type="button" class="btn ghost sm" id="ntClr">🗑 مسح الكل</button></div>
    <div id="ntBody" class="fr-body"></div>`);

  const ago = t => { const d = Date.now() - t, m = Math.round(d / 60000); if (m < 1) return 'الآن'; if (m < 60) return 'قبل ' + m + ' د'; const h = Math.round(m / 60); if (h < 24) return 'قبل ' + h + ' س'; return new Date(t).toLocaleDateString(LOC, { day: 'numeric', month: 'short' }); };
  const av = (u, c) => people().avatar(u.id || u, c || 'fr-av');
  const online = f => Date.now() - (f.pres || 0) < 55000;

  function paintFriends() {
    const tabs = $$('frTabs'); if (!tabs) return;
    tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.t === F.tab));
    const rb = $$('frReqB'); const rn = F.incoming.length; rb.textContent = rn; rb.style.display = rn ? '' : 'none';
    const box = $$('frBody'); let h = '';
    if (F.tab === 'chats') {
      const rows = F.friends.slice().sort((a, b) => ((F.chats[b.id] || {}).t || 0) - ((F.chats[a.id] || {}).t || 0));
      h = rows.map(f => { const c = F.chats[f.id], u = F.mu[f.id] || 0; const pv = c ? (c.del ? 'رسالة محذوفة' : c.text || (c.aud ? '🎤 رسالة صوتية' : c.img ? '📷 صورة' : '')) : 'ابدأ المحادثة'; return `<button type="button" class="fr-row" data-chat="${f.id}"><span class="fr-avw">${av(f)}${online(f) ? '<i class="on-dot show"></i>' : ''}</span><span class="fr-t"><b>${esc(f.name)}</b><small>${c && c.from !== f.id ? '✓ ' : ''}${esc(pv)}</small></span><span class="fr-m">${c ? ago(c.t) : ''}${u ? `<i class="fr-u">${u > 9 ? '9+' : u}</i>` : ''}</span></button>`; }).join('');
      if (!rows.length) h = emptyBox('💬', 'لا توجد محادثات بعد', 'أضف صديقاً من تبويب «بحث» وبعد قبوله تبدأ الدردشة.');
    } else if (F.tab === 'list') {
      h = F.friends.map(f => `<div class="fr-row static"><span class="fr-avw">${av(f)}${online(f) ? '<i class="on-dot show"></i>' : ''}</span><span class="fr-t"><b>${esc(f.name)}</b><small>@${esc(f.login || '')} · ${online(f) ? 'متصل الآن' : f.pres ? 'آخر ظهور ' + ago(f.pres) : 'غير متصل'}</small></span><span class="fr-act"><button type="button" class="ico" data-chat="${f.id}" aria-label="محادثة">💬</button><button type="button" class="ico" data-think="${f.id}" aria-label="فكّرت بك">💭</button><button type="button" class="ico" data-more="${f.id}" aria-label="المزيد">⋯</button></span></div>`).join('') || emptyBox('👥', 'لا يوجد أصدقاء بعد', 'ابحث عن صديقك باسم المستخدم من تبويب «بحث».');
    } else if (F.tab === 'reqs') {
      h = (F.incoming.length ? '<div class="fr-sec">طلبات واردة</div>' + F.incoming.map(u => `<div class="fr-row static"><span class="fr-avw">${av(u)}</span><span class="fr-t"><b>${esc(u.name)}</b><small>@${esc(u.login || '')}</small></span><span class="fr-act"><button type="button" class="btn sm" data-act="accept" data-id="${u.id}">قبول</button><button type="button" class="btn ghost sm" data-act="decline" data-id="${u.id}">رفض</button></span></div>`).join('') : '')
        + (F.outgoing.length ? '<div class="fr-sec">طلبات أرسلتها</div>' + F.outgoing.map(u => `<div class="fr-row static"><span class="fr-avw">${av(u)}</span><span class="fr-t"><b>${esc(u.name)}</b><small>بانتظار القبول</small></span><span class="fr-act"><button type="button" class="btn ghost sm" data-act="cancel" data-id="${u.id}">إلغاء</button></span></div>`).join('') : '')
        + (F.blocked.length ? '<div class="fr-sec">المحظورون</div>' + F.blocked.map(u => `<div class="fr-row static"><span class="fr-t"><b>${esc(u.name)}</b><small>@${esc(u.login || '')}</small></span><span class="fr-act"><button type="button" class="btn ghost sm" data-act="unblock" data-id="${u.id}">إلغاء الحظر</button></span></div>`).join('') : '');
      if (!h) h = emptyBox('📨', 'لا توجد طلبات', 'الطلبات الواردة والمرسلة والمحظورون تظهر هنا.');
    } else {
      const keep = $$('frQ') ? $$('frQ').value : F.q;
      h = `<div class="fr-search"><input id="frQ" type="search" dir="ltr" placeholder="اسم المستخدم (3 أحرف على الأقل)" value="${esc(keep)}" autocomplete="off" autocapitalize="none" spellcheck="false"></div><div id="frRes">${resHtml()}</div>`;
    }
    if (F.tab === 'find' && $$('frQ')) { $$('frRes').innerHTML = resHtml(); return; }
    box.innerHTML = h;
    const s = $$('frSub'); if (s) s.textContent = F.friends.length ? F.friends.length + ' صديق' + (msgUnread() ? ' · ' + msgUnread() + ' رسالة جديدة' : '') : 'ابدأ بإضافة صديق';
  }
  const emptyBox = (i, t, s) => `<div class="pc-empty"><div>${i}</div><b>${t}</b><small>${s}</small></div>`;
  function resHtml() {
    if (F.res === null) return `<div class="fr-hint">الأشخاص لا يظهرون في أي قائمة. تجد صديقك فقط إذا عرفت اسم المستخدم الخاص به.</div>`;
    if (F.res === 'loading') return '<div class="fr-hint">جارِ البحث…</div>';
    if (!F.res.length) return `<div class="fr-hint">لا يوجد مستخدم بهذا الاسم.</div>`;
    return F.res.map(u => { const b = u.rel === 'ok' ? '<span class="fr-ok">✓ صديق</span>' : u.rel === 'out' ? `<button type="button" class="btn ghost sm" data-act="cancel" data-id="${u.id}">تم الإرسال · إلغاء</button>` : u.rel === 'in' ? `<button type="button" class="btn sm" data-act="accept" data-id="${u.id}">قبول</button>` : `<button type="button" class="btn sm" data-act="add" data-id="${u.id}">➕ إضافة</button>`; return `<div class="fr-row static"><span class="fr-avw"><span class="pav ini gf fr-av">${esc((u.name || '؟').trim().charAt(0))}</span></span><span class="fr-t"><b>${esc(u.name)}</b><small>@${esc(u.login)}</small></span><span class="fr-act">${b}</span></div>`; }).join('');
  }
  let qT = 0;
  async function doSearch() {
    const q = ($$('frQ').value || '').trim().replace(/^@/, ''); F.q = q;
    if (q.length < 3) { F.res = null; $$('frRes').innerHTML = resHtml(); return; }
    F.res = 'loading'; $$('frRes').innerHTML = resHtml();
    const { ok, j } = await api('/api/users/search?q=' + encodeURIComponent(q)); if (($$('frQ') || {}).value !== undefined && $$('frQ').value.trim().replace(/^@/, '') !== q) return;
    F.res = ok && j ? j.users : []; $$('frRes').innerHTML = resHtml();
  }
  async function friendAct(act, id) {
    const { ok, j } = await api('/api/friends', { act, id });
    if (!ok) { toast(j && j.error === 'too_many' ? 'طلبات كثيرة معلقة' : 'تعذّر تنفيذ الطلب'); return; }
    if (act === 'add') toast(j.rel === 'ok' ? 'أصبحتما أصدقاء 🎉' : 'أُرسل طلب الصداقة ✅'); if (act === 'accept') toast('تمت الصداقة 🎉');
    if (Array.isArray(F.res)) { const u = F.res.find(x => x.id === id); if (u) u.rel = j.rel; }
    await refresh(); if (F.tab === 'find') $$('frRes').innerHTML = resHtml();
  }
  function moreMenu(id) {
    const n = nameOf(id); const s = sheet(`<h3>${esc(n)}</h3><button type="button" class="btn ghost" data-do="rm">إلغاء الصداقة</button><button type="button" class="btn ghost danger" data-do="bl">حظر</button><button type="button" class="btn ghost" data-do="x">إغلاق</button>`);
    s.onclick = async e => { const d = e.target.closest('[data-do]'); if (!d) return; const a = d.dataset.do; closeSheet(); if (a === 'rm' && confirm('إلغاء الصداقة مع ' + n + '؟')) friendAct('remove', id); if (a === 'bl' && confirm('حظر ' + n + '؟ لن يستطيع مراسلتك أو العثور عليك.')) friendAct('block', id); };
  }
  document.addEventListener('click', e => {
    const v = $$('v-friends'); if (!v || !v.contains(e.target)) return;
    const t = e.target.closest('#frTabs [data-t]'); if (t) { F.tab = t.dataset.t; lsSet('lana_frtab', F.tab); paintFriends(); if (F.tab === 'find') setTimeout(() => $$('frQ') && $$('frQ').focus(), 50); return; }
    const c = e.target.closest('[data-chat]'); if (c) { openChat(c.dataset.chat); return; }
    const th = e.target.closest('[data-think]'); if (th) { think(th.dataset.think); return; }
    const m = e.target.closest('[data-more]'); if (m) { moreMenu(m.dataset.more); return; }
    const a = e.target.closest('[data-act]'); if (a) friendAct(a.dataset.act, a.dataset.id);
  });
  document.addEventListener('input', e => { if (e.target.id === 'frQ') { clearTimeout(qT); qT = setTimeout(doSearch, 350); } });

  function openChat(id) { try { people().openWith(id); } catch (e) { } window.go('pchat'); }

  /* ---------- مركز الإشعارات ---------- */
  const NIC = { msg: '💬', touch: '💓', ping: '💭', friend: '👥', accept: '🎉' };
  function paintNotifs() {
    const b = $$('ntBody'); if (!b) return;
    document.querySelectorAll('#ntFilt button').forEach(x => x.classList.toggle('on', x.dataset.f === F.filter));
    const L = F.items.filter(n => F.filter === 'all' || (F.filter === 'friend' ? (n.k === 'friend' || n.k === 'accept') : F.filter === 'touch' ? (n.k === 'touch' || n.k === 'ping') : n.k === F.filter));
    $$('ntSub').textContent = F.unread ? F.unread + ' غير مقروء' : 'كل شيء مقروء';
    b.innerHTML = L.length ? L.map(n => `<div class="nt-it${n.r ? '' : ' un'}" data-nid="${n.id}" role="button" tabindex="0"><span class="nt-ic">${n.k === 'touch' ? ({ heart: '💓', kiss: '😘', miss: '🥺', morning: '☀️' }[n.tk] || '💓') : NIC[n.k] || '🔔'}</span><span class="fr-t"><b>${esc(n.title)}${n.n > 1 ? ' <em>(' + n.n + ')</em>' : ''}</b><small>${esc(n.body || '')}</small></span><span class="fr-m">${ago(n.t)}</span><button type="button" class="nt-x" data-ndel="${n.id}" aria-label="حذف">✕</button></div>`).join('') : emptyBox('🔔', 'لا توجد إشعارات', 'اللمسات والرسائل وطلبات الصداقة تظهر هنا.');
  }
  document.addEventListener('click', async e => {
    const v = $$('v-notifs'); if (!v || !v.contains(e.target)) return;
    const f = e.target.closest('#ntFilt [data-f]'); if (f) { F.filter = f.dataset.f; paintNotifs(); return; }
    if (e.target.closest('#ntAll')) { F.items.forEach(n => n.r = 1); F.unread = 0; F.mu = {}; paintNotifs(); paintBadges(); await api('/api/notifs', { readAll: 1 }); return; }
    if (e.target.closest('#ntClr')) { if (!confirm('مسح كل الإشعارات؟')) return; F.items = []; F.unread = 0; F.mu = {}; paintNotifs(); paintBadges(); await api('/api/notifs', { clear: 1 }); return; }
    const d = e.target.closest('[data-ndel]'); if (d) { e.stopPropagation(); const id = d.dataset.ndel; const n = F.items.find(x => x.id === id); F.items = F.items.filter(x => x.id !== id); if (n && !n.r) F.unread = Math.max(0, F.unread - 1); paintNotifs(); paintBadges(); await api('/api/notifs', { del: id }); return; }
    const it = e.target.closest('[data-nid]'); if (!it) return; const n = F.items.find(x => x.id === it.dataset.nid); if (!n) return;
    if (!n.r) { n.r = 1; F.unread = Math.max(0, F.unread - 1); if (n.k === 'msg') delete F.mu[n.from]; api('/api/notifs', n.k === 'msg' ? { readMsg: n.from } : { read: n.id }); paintBadges(); }
    if (n.k === 'msg') openChat(n.from); else if (n.k === 'friend' || n.k === 'accept') { F.tab = n.k === 'friend' ? 'reqs' : 'list'; lsSet('lana_frtab', F.tab); window.go('friends'); } else paintNotifs();
  });

  /* ---------- نافذة سفلية ---------- */
  function sheet(inner) {
    closeSheet(); const d = document.createElement('div'); d.id = 'frSheet'; d.innerHTML = `<div class="fs-bg"></div><div class="fs-box glass">${inner}</div>`;
    document.body.appendChild(d); d.querySelector('.fs-bg').onclick = closeSheet; requestAnimationFrame(() => d.classList.add('on')); return d;
  }
  function closeSheet() { const d = $$('frSheet'); if (d) d.remove(); }

  /* ---------- فكّرت بك ---------- */
  const TK = [['think', '💭', 'فكّرت بك'], ['heart', '💓', 'لمسة قلب'], ['kiss', '😘', 'قبلة'], ['miss', '🥺', 'اشتقت لك'], ['morning', '☀️', 'صباح الخير']];
  function think(pre) {
    if (!F.friends.length) { toast('أضف صديقاً أولاً'); window.go('friends'); F.tab = 'find'; paintFriends(); return; }
    let sel = pre || lsGet('lana_lastfr', '') || ''; if (!F.friends.find(f => f.id === sel)) sel = F.friends[0].id;
    let kind = 'think';
    const s = sheet(`<h3>فكّرت بك 💭</h3><small class="fs-sub">اختر الصديق ونوع اللمسة</small><div class="fs-fr" id="fsFr">${F.friends.map(f => `<button type="button" class="fs-f" data-id="${f.id}">${av(f, 'fs-av')}<b>${esc(f.name)}</b></button>`).join('')}</div><div class="fs-kinds" id="fsK">${TK.map(k => `<button type="button" class="fs-k" data-k="${k[0]}"><i>${k[1]}</i><b>${k[2]}</b></button>`).join('')}</div><button type="button" class="btn lg-go" id="fsGo"><span>إرسال</span></button>`);
    const paint = () => { s.querySelectorAll('.fs-f').forEach(b => b.classList.toggle('on', b.dataset.id === sel)); s.querySelectorAll('.fs-k').forEach(b => b.classList.toggle('on', b.dataset.k === kind)); };
    s.querySelector('#fsFr').onclick = e => { const b = e.target.closest('.fs-f'); if (b) { sel = b.dataset.id; paint(); } };
    s.querySelector('#fsK').onclick = e => { const b = e.target.closest('.fs-k'); if (b) { kind = b.dataset.k; paint(); } };
    s.querySelector('#fsGo').onclick = () => { closeSheet(); sendTouch(sel, kind); };
    paint();
  }
  async function sendTouch(to, kind) {
    try { window.notif && notif.feel(kind === 'think' ? 'ping' : 'touch'); } catch (e) { }
    try { live.heartBurst(5); live.bump(kind === 'think' ? 'ping' : 'touch'); } catch (e) { }
    const { ok, j } = await api('/api/touch', { to, kind }); lsSet('lana_lastfr', to);
    toast(ok ? 'وصلت إلى ' + nameOf(to) + ' ' + (TK.find(k => k[0] === kind) || [0, '💭'])[1] : (j && j.error === 'not_friends' ? 'لستما أصدقاء' : 'تعذّر الإرسال'));
  }
  function touchQuick() {
    if (!F.friends.length) { think(); return; }
    const last = lsGet('lana_lastfr', ''); const id = F.friends.find(f => f.id === last) ? last : F.friends.length === 1 ? F.friends[0].id : '';
    if (id) sendTouch(id, 'heart'); else think();
  }

  /* ---------- دورة الحياة ---------- */
  function paint() { paintBadges(); if (curV() === 'friends') paintFriends(); if (curV() === 'notifs') paintNotifs(); }
  function onGo(name) { if (name === 'friends') { paintFriends(); refresh(); } if (name === 'notifs') { paintNotifs(); pollNotifs(true); } }
  let running = false;
  async function loop() {
    if (running) return; running = true;
    try { if (isIn()) { if (!F.ready) { await loadFriends(); await loadChats(); paint(); } await pollNotifs(); if (curV() === 'friends' && F.tab === 'chats') { await loadChats(); paintFriends(); } } } catch (e) { }
    running = false; setTimeout(loop, !isIn() ? 2000 : document.hidden ? 20000 : curV() === 'friends' ? 3500 : 6000);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) pollNotifs(); });
  loop();
  window.friends = { pulse, rebuildBd, refresh, think, touchQuick, openChat, msgUnread, paintChip, onGo, list: () => F.friends };
})();
