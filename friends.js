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

  const F = { friends: [], incoming: [], outgoing: [], blocked: [], chats: {}, items: [], unread: 0, mu: {}, since: 0, tab: lsGet('lana_frtab', 'chats'), filter: 'all', q: '', res: null, ready: false, pt: { partner: null, incoming: [], outgoing: [] } };
  const people = () => window.people || { avatar: () => '', prof: () => ({}) };
  const nameOf = id => { const f = F.friends.find(x => x.id === id) || F.incoming.find(x => x.id === id) || F.outgoing.find(x => x.id === id); return f ? f.name : '—'; };

  /* ---------- تحميل ---------- */
  /* الارتباط: تفعيل صفحات «أنا وحبيبي» و«مسار أيامنا» لأي مستخدم له شريك، بتاريخ الارتباط الفعلي */
  function syncPt() {
    try {
      const pt = F.pt && F.pt.partner, b = document.body, was = b.classList.contains('haspt'); window.PT = pt ? { id: pt.id, name: pt.name, gender: pt.gender || '', since: F.pt.since || 0 } : null;
      b.classList.toggle('haspt', !!pt);
      if (b.classList.contains('nolegacy')) { const m = people().me && people().me(), d0 = pt && F.pt.since ? new Date(F.pt.since) : m && m.created ? new Date(m.created) : null; window.START_ME = d0 ? new Date(d0.getFullYear(), d0.getMonth(), d0.getDate()) : null; }
      if (was !== !!pt) { ['couple', 'miles'].includes(curV()) && (typeof renderCouple === 'function') && (curV() === 'couple' ? renderCouple() : renderMiles()); try { window.go && !pt && ['couple', 'miles'].includes(curV()) && go('home'); } catch (e) { } }
    } catch (e) { }
  }
  let lastFr = 0;
  async function loadFriends() {
    const { ok, j } = await api('/api/friends'); if (!ok || !j) return;
    F.friends = j.friends || []; F.incoming = j.incoming || []; F.outgoing = j.outgoing || []; F.blocked = j.blocked || []; saveCache();
    try { const r = await api('/api/partner'); if (r.ok && r.j) { F.pt = r.j; people().addProfiles([r.j.partner].filter(Boolean).concat(r.j.incoming || [], r.j.outgoing || [])); syncPt(); } } catch (e) { }
    try { people().addProfiles(F.friends); } catch (e) { }
    lastFr = Date.now();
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
  async function loadChats() { const { ok, j } = await api('/api/chats'); if (ok && j) { F.chats = j.chats || {}; F.chatsLoaded = true; saveCache(); } }
  const meIdF = () => { try { const m = people().me && people().me(); return m ? m.id : ''; } catch (e) { return ''; } };
  function saveCache() { const u = meIdF(); if (!u) return; lsSet('lana_cache_v1', { u, friends: F.friends, incoming: F.incoming, outgoing: F.outgoing, chats: F.chats }); }
  function loadCache() {   // يعرض آخر قائمة محفوظة فوراً بدل الانتظار
    try {
      if (F.ready || F.chatsLoaded || F.friends.length || Object.keys(F.chats).length) return;
      const c = lsGet('lana_cache_v1', null), u = meIdF(); if (!c || !u || c.u !== u) return;
      F.friends = c.friends || []; F.incoming = c.incoming || []; F.outgoing = c.outgoing || []; F.chats = c.chats || {};
    } catch (e) { }
  }
  async function refresh(all) {
    await Promise.all([all !== false ? loadFriends() : 0, pollNotifs(true)]);
    if (all !== false) await loadChats();
    paint();
  }
  const msgUnread = () => Object.values(F.mu).reduce((a, b) => a + b, 0);

  /* ---------- الإشعارات الواردة ---------- */
  const KIND_FIRE = { share: 'ping', ann: 'ping', cine: 'ping', msg: 'msg', touch: 'touch', ping: 'ping', friend: 'ping', accept: 'ping', partner: 'ping' };
  async function pollNotifs(quiet) {
    if (!isIn()) return;
    const { ok, j } = await api('/api/notifs' + (F.since ? '?since=' + F.since : '?full=1')); if (!ok || !j) return;
    const first = !F.since; F.mu = j.msgUnread || {}; F.unread = j.unread || 0;
    if (first) F.items = j.items || []; else if ((j.items || []).length) { const ids = new Set(j.items.map(x => x.id)); F.items = j.items.concat(F.items.filter(x => !ids.has(x.id))).sort((a, b) => b.t - a.t); }
    F.since = j.now;
    if (!first && !quiet) j.items.forEach(n => incoming(n));
    paintBadges(); if (curV() === 'notifs') paintNotifs(); if (curV() === 'friends') paintFriends();
    if ((j.items || []).some(n => n.k === 'friend' || n.k === 'accept' || n.k === 'share' || n.k === 'partner')) { await loadFriends(); try { people().reload(); } catch (e) { } paintFriends(); window.spaces && spaces.load(); }
  }
  function incoming(n) {
    if (n.r) return;
    const here = curV() === 'pchat' && !document.hidden && people().otherId && people().otherId() === n.from;
    if (n.k === 'msg' && here) return;
    const kind = n.k === 'touch' ? 'touch' : KIND_FIRE[n.k] || 'ping';
    if (n.k === 'cine' && n.room && !document.hidden && window.cinema && !document.getElementById('cmPlayer')) { try { cinema.openRoom(n.room); } catch (e) { } }
    try { window.notif && notif.fire(kind, { title: n.title, body: n.body, go: n.k === 'msg' ? 'friends' : n.k === 'cine' ? 'movies' : n.k === 'touch' || n.k === 'ping' ? 'notifs' : 'friends', act: () => openNotif(n), uid: n.from, banner: n.k === 'touch' ? true : undefined }); } catch (e) { }
    if (n.k === 'touch' || n.k === 'ping') { try { live.heartBurst(n.tk === 'kiss' ? 9 : 6); } catch (e) { } }
  }

  /* ---------- شارات ---------- */
  function paintBadges() {
    const b = $$('bellBtn'); if (b) { let i = b.querySelector('.nbd'); if (!i) { i = document.createElement('i'); i.className = 'nbd'; b.appendChild(i); } const n = F.unread - msgUnread(); const t = F.unread; i.classList.remove('dot'); i.textContent = t > 99 ? '99+' : t; i.style.display = t ? '' : 'none'; void n; }
    const m = msgUnread(), q = $$('qbChat'); if (q) { const t = m + F.incoming.length; q.classList.remove('dot'); q.textContent = t > 99 ? '99+' : t; q.style.display = t ? '' : 'none'; }
    const nb = document.querySelector('#nav [data-nav="home"]'); void nb;
    try { window.people && people().paintBadgesExt && 0; } catch (e) { }
    try { [['games', 'game'], ['movies', 'cine']].forEach(([nv, k]) => { const h = document.querySelector('#nav [data-nav="' + nv + '"]'); if (!h) return; let b = h.querySelector('.nbd'); if (!b) { b = document.createElement('i'); b.className = 'nbd'; h.appendChild(b); } const c = (F.items || []).filter(x => x.k === k && !x.r).length; b.classList.remove('dot'); b.textContent = c > 99 ? '99+' : c; b.style.display = c ? '' : 'none'; }); } catch (e) { }
    paintChip();
  }
  function paintChip() {
    const n = $$('hhPtN'); if (!n) return; const on = F.friends.filter(f => Date.now() - (f.pres || 0) < 55000).length, m = msgUnread() + F.incoming.length;
    n.textContent = 'الأصدقاء'; const s = $$('hhPtS'); s.textContent = m ? m + ' جديد' : F.friends.length ? (on ? on + ' متصل' : F.friends.length + ' صديق') : 'أضف صديقاً'; s.className = on ? 'on' : '';
    const top = F.friends.slice().sort((a, b) => online(b) - online(a)).slice(0, 4);
    $$('hhPtAv').innerHTML = top.length ? top.map(f => `<span class="stk-i${online(f) ? ' on' : ''}">${people().avatar(f.id, 'pav hh-pav')}</span>`).join('') : '<span class="pav ini gf hh-pav">👥</span>'; $$('hhPt').classList.toggle('online', !!on);
    const nb = document.querySelector('#nav [data-nav="friends"]'); if (nb) { let b = nb.querySelector('.nbd'); if (!b) { b = document.createElement('i'); b.className = 'nbd'; nb.appendChild(b); } b.classList.remove('dot'); b.textContent = m > 99 ? '99+' : m; b.style.display = m ? '' : 'none'; }
  }

  /* ---------- الواجهات ---------- */
  function mkView(id, html) {
    if ($$('v-' + id)) return; const s = document.createElement('section'); s.className = 'view'; s.id = 'v-' + id; s.innerHTML = html;
    const base = $$('v-chat'); base.parentNode.insertBefore(s, base.nextSibling);
  }
  mkView('friends', `<div class="page-head"><div><h2 class="gold">الأصدقاء</h2><p id="frSub">دردشاتك وأصدقاؤك</p></div><span class="fr-hbtns"><button type="button" class="btn sm" id="frAdd">➕ إضافة صديق</button><button type="button" class="btn ghost sm" data-go="home"><svg class="i"><use href="#i-back"/></svg></button></span></div>
    <div class="st-bar" id="frStories"></div>
    <div class="fr-tabs" id="frTabs"><button type="button" data-t="chats">💬 المحادثات</button><button type="button" data-t="list">👥 أصدقائي</button><button type="button" data-t="reqs">📨 الطلبات<i class="nbd" id="frReqB"></i></button><button type="button" data-t="find">🔎 بحث</button></div>
    <div id="frBody" class="fr-body"></div>`);
  mkView('notifs', `<div class="page-head"><div><h2 class="gold">الإشعارات</h2><p id="ntSub"></p></div><button type="button" class="btn ghost sm" data-go="home"><svg class="i"><use href="#i-back"/></svg>رجوع</button></div>
    <div class="fr-tabs sm" id="ntFilt"><button type="button" data-f="all">الكل</button><button type="button" data-f="msg">رسائل</button><button type="button" data-f="game">ألعاب</button><button type="button" data-f="cine">سينما</button></div>
    <div class="nt-bar"><button type="button" class="btn sm" id="ntAll">✓ تعليم الكل كمقروء</button><button type="button" class="btn ghost sm" id="ntClr">🗑 مسح الكل</button></div>
    <div id="ntBody" class="fr-body"></div>`);

  const ago = t => { const d = Date.now() - t, m = Math.round(d / 60000); if (m < 1) return 'الآن'; if (m < 60) return 'قبل ' + m + ' د'; const h = Math.round(m / 60); if (h < 24) return 'قبل ' + h + ' س'; return new Date(t).toLocaleDateString(LOC, { day: 'numeric', month: 'short' }); };
  const av = (u, c) => people().avatar(u.id || u, c || 'fr-av', typeof u === 'object' ? u : null);
  const online = f => Date.now() - (f.pres || 0) < 55000;

  function paintFriends() {
    const tabs = $$('frTabs'); if (!tabs) return;
    tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.t === F.tab));
    const rb = $$('frReqB'); const rn = F.incoming.length + ((F.pt.incoming || []).length); rb.textContent = rn; rb.style.display = rn ? '' : 'none';
    const box = $$('frBody'); let h = '';
    if (F.tab === 'chats') {
      const rows = F.friends.slice().sort((a, b) => ((F.chats[b.id] || {}).t || 0) - ((F.chats[a.id] || {}).t || 0));
      h = rows.map(f => { const c = F.chats[f.id], u = F.mu[f.id] || 0; const pv = c ? (c.del ? 'رسالة محذوفة' : c.text || (c.aud ? '🎤 رسالة صوتية' : c.vid ? '🎥 فيديو' : c.st ? '🎟 ملصق' : c.img ? '📷 صورة' : '')) : 'ابدأ المحادثة'; return `<button type="button" class="fr-row" data-chat="${f.id}"><span class="fr-avw">${av(f)}${online(f) ? '<i class="on-dot show"></i>' : ''}</span><span class="fr-t"><b>${esc(f.name)}</b><small>${c && c.from !== f.id ? '✓ ' : ''}${esc(pv)}</small></span><span class="fr-m">${c ? ago(c.t) : ''}${u ? '<i class="fr-u txt">رسائل جديدة</i>' : ''}</span></button>`; }).join('');
      if (!rows.length) h = emptyBox('💬', 'لا توجد محادثات بعد', 'أضف صديقاً من تبويب «بحث» وبعد قبوله تبدأ الدردشة.');
    } else if (F.tab === 'list') {
      const stIds = new Set(((() => { try { return ST; } catch (e) { return []; } })() || []).map(u => u.id)), lastSeen = f => { const d = Date.now() - (f.pres || 0); if (!f.pres) return 'غير متصل'; if (d < 55000) return 'متصل الآن'; const m = Math.round(d / 60000); return m < 60 ? 'آخر ظهور منذ ' + m + ' د' : m < 1440 ? 'آخر ظهور منذ ' + Math.round(m / 60) + ' س' : 'آخر ظهور منذ ' + Math.round(m / 1440) + ' يوم'; };
      const onl = F.friends.filter(online), srt = F.friends.slice().sort((a, b) => (online(b) ? 1 : 0) - (online(a) ? 1 : 0) || (b.pres || 0) - (a.pres || 0));
      h = (onl.length ? `<div class="fr-sec">🟢 متصلون الآن · ${onl.length}</div><div class="q3-onl">${onl.map(f => `<button type="button" class="q3-o" data-prof="${f.id}"><span class="q3-ow ${stIds.has(f.id) ? 'has' : ''}">${av(f, 'fr-av')}<i class="on-dot show"></i></span><small>${esc((f.name || '').split(' ')[0])}</small></button>`).join('')}</div>` : '')
        + ptCard() + (F.friends.length ? `<div class="fr-sec">كل الأصدقاء · ${F.friends.length}</div>` : emptyBox('👥', 'لا يوجد أصدقاء بعد', 'ابحث عن صديقك باسم المستخدم من تبويب «بحث».'))
        + srt.map(f => `<div class="q3-fc" data-prof="${f.id}" role="button" tabindex="0"><span class="q3-fw ${stIds.has(f.id) ? 'has' : ''}" ${stIds.has(f.id) ? `data-story="${f.id}"` : ''}>${av(f, 'fr-av')}${online(f) ? '<i class="on-dot show"></i>' : ''}</span><span class="q3-ft"><b>${esc(f.name)}</b>${f.status ? `<em class="q3-st">${esc(f.status)}</em>` : ''}<small class="${online(f) ? 'on' : ''}">${lastSeen(f)}</small></span><span class="q3-fa"><button type="button" class="q3-b" data-chat="${f.id}" aria-label="مراسلة">💬</button><button type="button" class="q3-b" data-call="${f.id}" aria-label="اتصال">📞</button><button type="button" class="q3-b" data-pmenu="${f.id}" aria-label="خيارات">⋮</button></span></div>`).join('') + '<div id="frSpaces"></div>';
    } else if (F.tab === 'reqs') {
      const NL = document.body.classList.contains('nolegacy'), pi = NL ? [] : (F.pt.incoming || []), po = NL ? [] : (F.pt.outgoing || []);
      h = (pi.length ? '<div class="fr-sec">💞 دعوات ارتباط</div>' + pi.map(u => `<div class="fr-row static pr"><span class="fr-avw">${av(u)}</span><span class="fr-t"><b>${esc(u.name)}</b><small>يدعوك للارتباط كشريك</small></span><span class="fr-act"><button type="button" class="btn sm" data-pr="accept" data-id="${u.id}">قبول</button><button type="button" class="btn ghost sm" data-pr="decline" data-id="${u.id}">رفض</button></span></div>`).join('') : '')
        + (po.length ? '<div class="fr-sec">دعوات ارتباط أرسلتها</div>' + po.map(u => `<div class="fr-row static pr"><span class="fr-avw">${av(u)}</span><span class="fr-t"><b>${esc(u.name)}</b><small>بانتظار الرد</small></span><span class="fr-act"><button type="button" class="btn ghost sm" data-pr="cancel" data-id="${u.id}">إلغاء</button></span></div>`).join('') : '')
        + (F.incoming.length ? '<div class="fr-sec">طلبات واردة</div>' + F.incoming.map(u => `<div class="fr-row static"><span class="fr-avw">${av(u)}</span><span class="fr-t"><b>${esc(u.name)}</b><small>@${esc(u.login || '')}</small></span><span class="fr-act"><button type="button" class="btn sm" data-act="accept" data-id="${u.id}">قبول</button><button type="button" class="btn ghost sm" data-act="decline" data-id="${u.id}">رفض</button></span></div>`).join('') : '')
        + (F.outgoing.length ? '<div class="fr-sec">طلبات أرسلتها</div>' + F.outgoing.map(u => `<div class="fr-row static"><span class="fr-avw">${av(u)}</span><span class="fr-t"><b>${esc(u.name)}</b><small>بانتظار القبول</small></span><span class="fr-act"><button type="button" class="btn ghost sm" data-act="cancel" data-id="${u.id}">إلغاء</button></span></div>`).join('') : '')
        + (F.blocked.length ? '<div class="fr-sec">المحظورون</div>' + F.blocked.map(u => `<div class="fr-row static"><span class="fr-t"><b>${esc(u.name)}</b><small>@${esc(u.login || '')}</small></span><span class="fr-act"><button type="button" class="btn ghost sm" data-act="unblock" data-id="${u.id}">إلغاء الحظر</button></span></div>`).join('') : '');
      F.pt.incoming && 0; if (!h) h = emptyBox('📨', 'لا توجد طلبات', 'الطلبات الواردة والمرسلة والمحظورون تظهر هنا.');
    } else {
      const keep = $$('frQ') ? $$('frQ').value : F.q;
      h = `<div class="fr-search"><input id="frQ" type="search" dir="ltr" placeholder="🔎 ابحث باسم المستخدم (@username)" value="${esc(keep)}" autocomplete="off" autocapitalize="none" spellcheck="false"></div><div id="frRes">${resHtml()}</div>`;
    }
    if (F.tab === 'find' && $$('frQ')) { $$('frRes').innerHTML = resHtml(); return; }
    box.innerHTML = h; if (F.tab === 'list' && window.spaces) spaces.paint();
    const s = $$('frSub'); if (s) s.textContent = F.friends.length ? F.friends.length + ' صديق' + (msgUnread() ? ' · ' + msgUnread() + ' رسالة جديدة' : '') : 'ابدأ بإضافة صديق';
  }
  function ptCard() {
    const p = F.pt.partner; if (!p || document.body.classList.contains('nolegacy')) return '';
    return `<div class="pt-card"><span class="fr-avw">${av(p, 'fr-av lg')}</span><span class="fr-t"><b>${esc(p.name)}</b><small>💞 شريكك</small></span><span class="fr-act"><button type="button" class="ico" data-chat="${p.id}" aria-label="محادثة">💬</button><button type="button" class="btn ghost sm" data-pr="unlink">إنهاء الارتباط</button></span></div>`;
  }
  async function partnerAct(act, id) {
    if (act === 'unlink' && !confirm('إنهاء الارتباط؟ ستبقيان صديقين.')) return;
    const { ok, j } = await api('/api/partner', { act, id: id || '' });
    if (!ok) { toast({ have_partner: 'أنت مرتبط بالفعل', target_taken: 'هذا الشخص مرتبط بالفعل', not_friends: 'يجب أن تكونا صديقين أولاً', taken: 'لم يعد ذلك ممكناً', already_invited_you: 'لديك دعوة منه، اقبلها من «الطلبات»' }[j && j.error] || 'تعذّر تنفيذ الطلب'); await refresh(); return; }
    toast(act === 'invite' ? 'أُرسلت دعوة الارتباط 💞' : act === 'accept' ? 'تم الارتباط 🎉' : act === 'unlink' ? 'تم إنهاء الارتباط' : 'تم');
    await refresh(); try { await people().reload(); live.paintHome(); } catch (e) { }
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
    if (q.length < 2) { F.res = null; $$('frRes').innerHTML = resHtml(); return; }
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
    const n = nameOf(id); const s = sheet(`<h3>${esc(n)}</h3>${document.body.classList.contains('nolegacy') || F.pt.partner || !F.friends.find(x => x.id === id) ? '' : '<button type="button" class="btn ghost" data-do="pr">💞 دعوة للارتباط كشريك</button>'}<button type="button" class="btn ghost" data-do="rm">إلغاء الصداقة</button><button type="button" class="btn ghost danger" data-do="bl">حظر</button><button type="button" class="btn ghost" data-do="x">إغلاق</button>`);
    s.onclick = async e => { const d = e.target.closest('[data-do]'); if (!d) return; const a = d.dataset.do; closeSheet(); if (a === 'pr') return partnerAct('invite', id); if (a === 'rm' && confirm('إلغاء الصداقة مع ' + n + '؟')) friendAct('remove', id); if (a === 'bl' && confirm('حظر ' + n + '؟ لن يستطيع مراسلتك أو العثور عليك.')) friendAct('block', id); };
  }
  document.addEventListener('click', e => {
    const v = $$('v-friends'); if (!v || !v.contains(e.target)) return;
    if (e.target.closest('#frAdd')) { F.tab = 'find'; lsSet('lana_frtab', 'find'); paintFriends(); setTimeout(() => $$('frQ') && $$('frQ').focus(), 50); return; }
    const t = e.target.closest('#frTabs [data-t]'); if (t) { F.tab = t.dataset.t; lsSet('lana_frtab', F.tab); paintFriends(); if (F.tab === 'find') setTimeout(() => $$('frQ') && $$('frQ').focus(), 50); return; }
    const cl = e.target.closest('[data-call]'); if (cl) { e.stopPropagation(); try { window.callUI && callUI.start(cl.dataset.call, false); } catch (er) { } return; }
    const c = e.target.closest('[data-chat]'); if (c) { e.stopPropagation(); openChat(c.dataset.chat); return; }
    const gm = e.target.closest('[data-game]'); if (gm) { game(gm.dataset.game); return; }
    const stc = e.target.closest('[data-story]'); if (stc) { stc.dataset.story === 'add' ? addStory() : viewStory(stc.dataset.story); return; }
    const th = e.target.closest('[data-think]'); if (th) { think(th.dataset.think); return; }
    const pm = e.target.closest('[data-pmenu]'); if (pm) { e.stopPropagation(); window.fprof && fprof.menu(pm.dataset.pmenu); return; }
    const pp = e.target.closest('[data-prof]'); if (pp) { window.fprof && fprof.open(pp.dataset.prof); return; }
    const m = e.target.closest('[data-more]'); if (m) { moreMenu(m.dataset.more); return; }
    const pr = e.target.closest('[data-pr]'); if (pr) { partnerAct(pr.dataset.pr, pr.dataset.id); return; }
    const a = e.target.closest('[data-act]'); if (a) friendAct(a.dataset.act, a.dataset.id);
  });
  document.addEventListener('input', e => { if (e.target.id === 'frQ') { clearTimeout(qT); qT = setTimeout(doSearch, 350); } });

  function openChat(id) { try { people().openWith(id); } catch (e) { } window.go('pchat'); }

  /* ---------- مركز الإشعارات ---------- */
  const NIC = { share: '🗂', ann: '📢', cine: '🎬', msg: '💬', touch: '💓', ping: '💭', friend: '👥', accept: '🎉', partner: '💞', help: '🆘', report: '🚩' };
  function paintNotifs() {
    const b = $$('ntBody'); if (!b) return;
    document.querySelectorAll('#ntFilt button').forEach(x => x.classList.toggle('on', x.dataset.f === F.filter));
    const L = F.items.filter(n => F.filter === 'all' || (F.filter === 'friend' ? (n.k === 'friend' || n.k === 'accept' || n.k === 'partner') : F.filter === 'touch' ? (n.k === 'touch' || n.k === 'ping') : n.k === F.filter));
    $$('ntSub').textContent = F.unread ? F.unread + ' غير مقروء' : 'كل شيء مقروء';
    b.innerHTML = L.length ? L.map(n => `<div class="nt-it${n.r ? '' : ' un'}" data-nid="${n.id}" role="button" tabindex="0"><span class="nt-ic">${n.k === 'touch' ? ({ heart: '💓', kiss: '😘', miss: '🥺', morning: '☀️' }[n.tk] || '💓') : NIC[n.k] || '🔔'}</span><span class="fr-t"><b>${esc(n.title)}</b><small>${esc(n.body || '')}</small></span><span class="fr-m">${ago(n.t)}</span><button type="button" class="nt-x" data-ndel="${n.id}" aria-label="حذف">✕</button></div>`).join('') : emptyBox('🔔', 'لا توجد إشعارات', 'اللمسات والرسائل وطلبات الصداقة تظهر هنا.');
  }
  document.addEventListener('click', async e => {
    const v = $$('v-notifs'); if (!v || !v.contains(e.target)) return;
    const f = e.target.closest('#ntFilt [data-f]'); if (f) { F.filter = f.dataset.f; paintNotifs(); return; }
    if (e.target.closest('#ntAll')) { F.items.forEach(n => n.r = 1); F.unread = 0; F.mu = {}; paintNotifs(); paintBadges(); await api('/api/notifs', { readAll: 1 }); return; }
    if (e.target.closest('#ntClr')) { if (!confirm('مسح كل الإشعارات؟')) return; F.items = []; F.unread = 0; F.mu = {}; paintNotifs(); paintBadges(); await api('/api/notifs', { clear: 1 }); return; }
    const d = e.target.closest('[data-ndel]'); if (d) { e.stopPropagation(); const id = d.dataset.ndel; const n = F.items.find(x => x.id === id); F.items = F.items.filter(x => x.id !== id); if (n && !n.r) F.unread = Math.max(0, F.unread - 1); paintNotifs(); paintBadges(); await api('/api/notifs', { del: id }); return; }
    const it = e.target.closest('[data-nid]'); if (!it) return; const n = F.items.find(x => x.id === it.dataset.nid); if (!n) return;
    openNotif(n);
  });
  function openNotif(n) {
    if (!n.r) { n.r = 1; F.unread = Math.max(0, F.unread - 1); if (n.k === 'msg') delete F.mu[n.from]; api('/api/notifs', n.k === 'msg' ? { readMsg: n.from } : { read: n.id }); paintBadges(); }
    if (n.k === 'help' || n.k === 'report') { return window.q2 && q2.adminPanel(n.k === 'help' ? 'help' : 'reports'); }
    if (n.k === 'share') { F.tab = 'list'; lsSet('lana_frtab', 'list'); window.go('friends'); return; }
    if (n.k === 'cine') { window.go('movies'); window.cinema && cinema.openRoom(n.room); return; }
    if (n.k === 'msg') return openChat(n.from);
    if (n.k === 'touch' || n.k === 'ping') return window.go('notifs');
    if (n.k === 'post' || n.k === 'story') { if (n.from && window.fprof) { window.go('friends'); return fprof.open(n.from); } }
    if (n.k === 'friend' || n.k === 'accept' || n.k === 'partner') { F.tab = n.k === 'friend' || n.k === 'partner' ? 'reqs' : 'list'; lsSet('lana_frtab', F.tab); window.go('friends'); } else paintNotifs();
  }

  /* ---------- نافذة سفلية ---------- */
  function sheet(inner) {
    closeSheet(); const d = document.createElement('div'); d.id = 'frSheet'; d.innerHTML = `<div class="fs-bg"></div><div class="fs-box glass">${inner}</div>`;
    document.body.appendChild(d); d.querySelector('.fs-bg').onclick = closeSheet; requestAnimationFrame(() => d.classList.add('on')); return d;
  }
  function closeSheet() { const d = $$('frSheet'); if (d) d.remove(); }

  /* ---------- فكّرت بك ---------- */
  const TK = [['think', '💭', 'فكّرت بك']];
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
    if (id) sendTouch(id, 'think'); else think();
  }

  /* ---------- ألعاب صغيرة بين صديقين ---------- */
  const GAMES = ['🎲 سؤال: شنو أحلى ذكرى عندك من الطفولة؟', '🎲 سؤال: لو تسافر بأي مكان بالعالم هسه، وين تروح؟', '🎲 سؤال: شنو أكلتك المفضلة اللي ما تملّ منها؟', '🎲 سؤال: شنو الشي اللي يضحكك بسرعة؟', '🎲 سؤال: لو عندك يوم إجازة مفتوح، شنو تسوي؟', '🎲 سؤال: شنو أغرب شي سويته بحياتك؟', '🎲 سؤال: مين أكثر شخص تأثّرت بيه؟', '🎲 سؤال: شنو أغنيتك اللي ما تتعب منها؟', '🎲 سؤال: شنو حلمك اللي ما حققته للحين؟', '🎲 تحدّي: أرسل لي صورة لأقرب شي عندك الحين 📸', '🎲 تحدّي: گلي 3 أشياء تحبها بيّ 😄', '🎲 تحدّي: اكتب جملة وما تستخدم حرف الألف ✍️', '🎲 تحدّي: أرسل لي أحلى إيموجي يوصف مزاجك اليوم', '🎲 تحدّي: احچي لي نكتة بدون ما تضحك 😎', '🎲 صدق أو كذب: أنا أخاف من الصراصير؟ خمّن! 🪳', '🎲 لعبة: ثلاث كلمات تصفني بيها؟', '🎲 لعبة: لو كنت حيوان، شنو تكون؟ ولماذا؟ 🦁', '🎲 سؤال: شنو أول شي تسويه إذا ربحت مليون؟'];
  async function game(id) {
    const q = GAMES[Math.floor(Math.random() * GAMES.length)];
    if (!confirm('إرسال هذه اللعبة إلى ' + nameOf(id) + '؟\n\n' + q)) return;
    const { ok } = await api('/api/msg', { text: q, room: 'main', to: id }); toast(ok ? 'أُرسلت اللعبة 🎲' : 'تعذّر الإرسال'); if (ok) { await loadChats(); openChat(id); }
  }

  /* ---------- القصص (24 ساعة) ---------- */
  const SEEN = () => lsGet('lana_stseen', {});
  let ST = [];
  async function loadStories() { const { ok, j } = await api('/api/stories'); if (ok && j) { ST = j.users || []; paintStories(); } }
  function paintStories() {
    const mid = (people().me() || {}).id, sn = SEEN(), mine = ST.find(u => u.id === mid);
    let html = `<button type="button" class="st-c" data-story="${mine ? mid : 'add'}"><span class="st-r ${mine ? 'has' : 'add'}">${mine ? av(mid, 'st-av') : '<i>＋</i>'}</span><small>قصتي</small></button>` + (mine ? '<button type="button" class="st-c" data-story="add"><span class="st-r add"><i>＋</i></span><small>إضافة</small></button>' : '') +
      ST.filter(u => u.id !== mid).map(u => { const last = u.items[u.items.length - 1].t, seen = (sn[u.id] || 0) >= last; return `<button type="button" class="st-c" data-story="${u.id}"><span class="st-r ${seen ? 'seen' : 'has'}">${av(u, 'st-av')}</span><small>${esc(u.name)}</small></button>`; }).join('');
      ['frStories', 'hmStories'].forEach(id => { const b = $$(id); if (b) b.innerHTML = html; });
  }
  async function addStory() {
    const BG = ['linear-gradient(135deg,#ff8fb8,#8a5cff)', 'linear-gradient(135deg,#ffb066,#ff5f8f)', 'linear-gradient(135deg,#4fd1c5,#4a6cf7)', 'linear-gradient(135deg,#1f1147,#6d3cff)', 'linear-gradient(135deg,#f6d365,#fda085)', 'linear-gradient(135deg,#0f2027,#2c5364)'];
    let bg = 0, img = '';
    const sh = sheet(`<h3>قصة جديدة ✨</h3><small class="fs-sub">تختفي بعد 24 ساعة ويراها أصدقاؤك فقط</small><div class="st-pv" id="stPv" style="background:${BG[0]}"><textarea id="stTx" maxlength="240" placeholder="اكتب شيئاً…"></textarea></div><div class="st-bgs" id="stBg">${BG.map((b, i) => `<button type="button" data-b="${i}" style="background:${b}"></button>`).join('')}</div><input type="file" id="stFile" accept="image/*" hidden><div class="st-row"><button type="button" class="btn ghost" id="stPh">📷 صورة</button><button type="button" class="btn" id="stGo">نشر</button></div>`);
    sh.querySelector('#stBg').onclick = e => { const b = e.target.closest('[data-b]'); if (b) { bg = +b.dataset.b; if (!img) $$('stPv').style.background = BG[bg]; } };
    sh.querySelector('#stPh').onclick = () => sh.querySelector('#stFile').click();
    sh.querySelector('#stFile').onchange = e => { const f = e.target.files[0]; if (!f) return; const u = URL.createObjectURL(f), im = new Image(); im.onload = () => { const k = Math.min(1, 720 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); img = c.toDataURL('image/jpeg', .68); URL.revokeObjectURL(u); $$('stPv').style.background = `center/cover url(${img})`; }; im.src = u; };
    sh.querySelector('#stGo').onclick = async () => { const text = $$('stTx').value.trim(); if (!text && !img) { toast('اكتب شيئاً أو اختر صورة'); return; } const { ok, j } = await api('/api/stories', { text, img, bg }); if (ok) { closeSheet(); toast('نُشرت القصة ✅'); loadStories(); } else toast(j && j.error === 'bad_photo' ? 'الصورة كبيرة، جرّب أخرى' : 'تعذّر النشر'); };
  }
  function viewStory(uid) {
    const u = ST.find(x => x.id === uid); if (!u) return; const mine = uid === (people().me() || {}).id; let i = 0, tm = 0, held = false;
    const BG = ['linear-gradient(135deg,#ff8fb8,#8a5cff)', 'linear-gradient(135deg,#ffb066,#ff5f8f)', 'linear-gradient(135deg,#4fd1c5,#4a6cf7)', 'linear-gradient(135deg,#1f1147,#6d3cff)', 'linear-gradient(135deg,#f6d365,#fda085)', 'linear-gradient(135deg,#0f2027,#2c5364)'];
    const RX = ['❤️', '😂', '😮', '😢', '🔥', '👏'];
    const d = document.createElement('div'); d.id = 'stView'; document.body.appendChild(d);
    const close = () => { clearTimeout(tm); d.remove(); const sn = SEEN(); sn[uid] = u.items[u.items.length - 1].t; lsSet('lana_stseen', sn); paintStories(); };
    const show = () => {
      clearTimeout(tm); const s = u.items[i];
      const foot = mine ? `<div class="sv-ft own"><button type="button" data-vw>👁 ${(s.vw || []).length} مشاهدة · ${s.rc || 0} تفاعل</button></div>` : `<div class="sv-ft"><div class="sv-rx">${RX.map(e => `<button type="button" data-rx="${e}" class="${s.me === e ? 'on' : ''}">${e}</button>`).join('')}</div><form class="sv-rp" id="svRp"><input id="svRpIn" maxlength="200" placeholder="رد على ${esc(u.name)}…" autocomplete="off"><button type="submit">➤</button></form></div>`;
      d.innerHTML = `<div class="sv-bars">${u.items.map((_, k) => `<i class="${k < i ? 'done' : k === i ? 'run' : ''}"></i>`).join('')}</div><div class="sv-top"><span>${av(u, 'st-av sm')}</span><b>${esc(u.name)}</b><small>${ago(s.t)}</small>${mine ? '<button type="button" class="sv-x" data-del>🗑</button>' : '<button type="button" class="sv-x" data-srep>🚩</button>'}<button type="button" class="sv-x" data-close>✕</button></div><div class="sv-body" style="background:${s.img ? '#000' : BG[s.bg || 0]}">${s.img ? `<img src="${s.img}" alt="">` : ''}${s.text ? `<p>${esc(s.text)}</p>` : ''}</div>${foot}`;
      if (!held) tm = setTimeout(next, 6000); if (!mine) api('/api/stories', { view: s.id });
      const inp = d.querySelector('#svRpIn'); if (inp) { inp.onfocus = () => { held = true; clearTimeout(tm); }; inp.onblur = () => { held = false; tm = setTimeout(next, 4000); }; }
    };
    const next = () => { if (i < u.items.length - 1) { i++; show(); } else close(); };
    d.addEventListener('submit', async e => { e.preventDefault(); const inp = d.querySelector('#svRpIn'), x = inp.value.trim(); if (!x) return; inp.value = ''; inp.blur(); const r = await api('/api/stories', { reply: u.items[i].id, x }); toast(r.ok ? 'أُرسل ردّك ✅' : 'تعذّر الإرسال'); });
    d.onclick = async e => {
      if (e.target.closest('[data-srep]')) { clearTimeout(tm); held = true; if (window.q2) q2.report('story', u.items[i].id); return; }
      if (e.target.closest('[data-close]')) return close();
      if (e.target.closest('[data-del]')) { if (!confirm('حذف هذه القصة؟')) return; await api('/api/stories', { del: u.items[i].id }); clearTimeout(tm); d.remove(); loadStories(); return; }
      const rx = e.target.closest('[data-rx]'); if (rx) { const s = u.items[i], r = await api('/api/stories', { react: s.id, e: rx.dataset.rx }); if (r.ok) { s.me = r.j.e; d.querySelectorAll('[data-rx]').forEach(b => b.classList.toggle('on', b.dataset.rx === s.me)); if (s.me) { const f = document.createElement('i'); f.className = 'sv-fly'; f.textContent = s.me; d.appendChild(f); setTimeout(() => f.remove(), 1200); } } return; }
      if (e.target.closest('[data-vw]')) { clearTimeout(tm); held = true; const s = u.items[i]; const b = document.createElement('div'); b.className = 'sv-vws'; b.innerHTML = `<b>المشاهدات</b>${(s.vw || []).map(v => `<div><span>${av(v.id, 'st-av sm')}</span><b>${esc(v.name)}</b><i>${v.e || ''}</i></div>`).join('') || '<small>لا مشاهدات بعد</small>'}${(s.rp || []).length ? '<b>الردود</b>' + s.rp.map(r => `<div><b>${esc(r.name)}</b><small>${esc(r.x)}</small></div>`).join('') : ''}<button type="button" class="btn ghost sm" data-vx>إغلاق</button>`; d.appendChild(b); return; }
      if (e.target.closest('[data-vx]')) { const b = d.querySelector('.sv-vws'); if (b) b.remove(); held = false; tm = setTimeout(next, 4000); return; }
      if (e.target.closest('.sv-ft,.sv-vws')) return;
      const r = d.getBoundingClientRect(); if (e.clientX < r.left + r.width / 3 && i > 0) { i--; show(); } else next();
    };
    show();
  }

  /* ---------- دورة الحياة ---------- */
  function paint() { paintBadges(); if (curV() === 'friends') paintFriends(); if (curV() === 'notifs') paintNotifs(); }
  /* ---------- صندوق الرسائل: كل من راسلتهم ---------- */
  (function mkInbox() {
    const base = $$('v-friends'); if (!base || $$('v-inbox')) return;
    const sct = document.createElement('section'); sct.className = 'view'; sct.id = 'v-inbox';
    sct.innerHTML = '<div class="page-head"><div><h2 class="gold">الرسائل 💬</h2><p id="ibSub"></p></div><button type="button" class="btn ghost sm" data-go="friends"><svg class="i"><use href="#i-users"/></svg>رسالة جديدة</button></div><div class="stack"><div class="ib-list" id="ibList"></div></div>';
    base.parentNode.insertBefore(sct, base.nextSibling);
    sct.addEventListener('click', e => { if (e.target.closest('[data-bot]')) { bot.tap(!!e.target.closest('[data-botedit]')); return; } const b = e.target.closest('[data-chat]'); if (b) openChat(b.dataset.chat); });
  })();
  function inboxUser(id) { return F.friends.find(x => x.id === id) || (F.pt.partner && F.pt.partner.id === id ? F.pt.partner : null) || Object.assign({ id }, (people().prof && people().prof(id)) || {}); }
  function paintInbox() {
    const box = $$('ibList'); if (!box) return;
    const ids = Object.keys(F.chats).filter(id => F.chats[id] && F.chats[id].t).sort((a, b) => F.chats[b].t - F.chats[a].t);
    $$('ibSub').textContent = ids.length ? ids.length + ' محادثة' : '';
    const bc = window.bot ? bot.card() : '';
    box.innerHTML = bc + (ids.length ? ids.map(id => { const f = inboxUser(id), c = F.chats[id], u = F.mu[id] || 0; const pv = c.del ? 'رسالة محذوفة' : c.text || (c.aud ? '🎤 رسالة صوتية' : c.vid ? '🎥 فيديو' : c.st ? '🎟 ملصق' : c.img ? '📷 صورة' : ''); return `<button type="button" class="fr-row ib-row${u ? ' unr' : ''}" data-chat="${id}"><span class="fr-avw">${av(f)}${online(f) ? '<i class="on-dot show"></i>' : ''}</span><span class="fr-t"><b>${esc(f.name || '—')}</b><small>${c.from !== id ? '✓ ' : ''}${esc(pv)}</small></span><span class="fr-m">${ago(c.t)}${u ? '<i class="fr-u txt">رسائل جديدة</i>' : ''}</span></button>`; }).join('')
      : (F.chatsLoaded ? emptyBox('💬', 'لا توجد محادثات بعد', 'اضغط «رسالة جديدة» واختر صديقاً لتبدأ الدردشة.') : '<div class="sk-row"></div><div class="sk-row"></div><div class="sk-row"></div><div class="sk-row"></div>'));
  }
  async function onInbox() {
    loadCache(); paintInbox();
    const ps = [loadChats().then(paintInbox), pollNotifs(true)]; if (!F.ready) ps.push(loadFriends().then(paintInbox));
    try { await Promise.all(ps); } catch (e) { }
    paintInbox();
  }
  function onGo(name) { if (name === 'friends') { paintFriends(); refresh(); loadStories(); paintStories(); window.spaces && spaces.load(); } if (name === 'notifs') { paintNotifs(); pollNotifs(true); } if (name === 'inbox') onInbox(); }
  let running = false;
  async function loop() {
    if (running) return; running = true;
    try { if (isIn()) { if (!F.ready) { await loadFriends(); await loadChats(); paint(); } await pollNotifs(); if (!document.hidden && Date.now() - lastFr > 90000) { await loadFriends(); paintFriends(); try { paintChip(); } catch (e) { } } if (curV() === 'friends' && F.tab === 'chats') { await loadChats(); paintFriends(); } if (curV() === 'inbox') { await loadChats(); paintInbox(); } } } catch (e) { }
    running = false; setTimeout(loop, !isIn() ? 2000 : document.hidden ? 20000 : curV() === 'friends' ? 2500 : 3500);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { pollNotifs(); if (isIn() && Date.now() - lastFr > 20000) loadFriends().then(() => { try { paintFriends(); paintChip(); } catch (e) { } }); } });
  loop();
  window.friends = { addStory, paintStories, loadStories, act: friendAct, partnerAct, sheet, closeSheet, partner: () => F.pt.partner, isFriend: id => !!F.friends.find(x => x.id === id), openStory: async id => { await loadStories(); viewStory(id); }, hasStory: id => !!ST.find(u => u.id === id), pulse, rebuildBd, refresh, think, touchQuick, openChat, msgUnread, paintChip, onGo, list: () => F.friends };
})();
