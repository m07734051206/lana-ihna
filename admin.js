/* ===================== لوحة المسؤول ===================== */
(function () {
  'use strict';
  const $$ = id => document.getElementById(id);
  const hdr = () => ({ authorization: 'Bearer ' + getToken(), 'content-type': 'application/json' });
  async function api(path, body) {
    try {
      const r = await fetch(path, body === undefined ? { headers: hdr() } : { method: 'POST', headers: hdr(), body: JSON.stringify(body) });
      let j = null; try { j = await r.json(); } catch (e) { }
      return { ok: r.ok, status: r.status, j };
    } catch (e) { return { ok: false, status: 0, j: null }; }
  }
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };

  const PAGES = [['pchat', '💬 المحادثة'], ['chat', '🤖 الدردشة الذكية'], ['daily', '💌 رسالة اليوم'], ['album', '📸 الألبوم'], ['games', '🎮 الألعاب'], ['couple', '💞 أنا وحبيبي'], ['bd', '🎂 عيد الميلاد'], ['miles', '🏆 مسار أيامنا'], ['occ', '📅 المناسبات'], ['garden', '🌱 الحديقة'], ['news', '📰 النشرة'], ['cinema', '🎬 السينما'], ['draw', '🎨 الرسم'], ['asal', '👧 شخصية عسل'], ['settings', '⚙️ الإعدادات'], ['more', '☰ المزيد']];
  const ST = { active: ['نشط', 'ok'], pending: ['بانتظار الموافقة', 'wait'], disabled: ['معطّل', 'off'], suspended: ['حظر مؤقت', 'tmp'], banned: ['حظر دائم', 'ban'] };
  const ERR = { bad_name: 'الاسم من حرفين إلى 24 حرفًا', bad_user: 'اسم المستخدم: أحرف إنجليزية/أرقام/_ فقط (1–20)', bad_pass: 'كلمة السر من 1 إلى 60 حرفًا (والمستخدم العادي يحتاج 8 خانات)', bad_birth: 'تاريخ الميلاد غير صالح (العمر 10–100)', user_taken: 'اسم المستخدم مستخدم من قبل', self: 'لا يمكنك تنفيذ هذا على حسابك', last_admin: 'لا يمكن إزالة آخر مسؤول', bad_partner: 'الشريك غير صالح', forbidden: 'غير مسموح' };
  const tabs = [['ov', '📊', 'نظرة عامة'], ['us', '👥', 'المستخدمون'], ['pg', '🚧', 'الصفحات'], ['sg', '📝', 'التسجيل'], ['lg', '📜', 'السجل'], ['me', '⚙️', 'إعداداتي']];
  const S = { tab: 'ov', ov: null, users: [], total: 0, q: '', flt: '', cfg: null, busy: false, pend: [] };
  const fdate = ts => ts ? new Date(ts).toLocaleDateString(LOC, { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
  const ftime = ts => ts ? new Date(ts).toLocaleString(LOC, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—';
  const ago = ts => { if (!ts) return 'لم يظهر بعد'; const m = Math.round((Date.now() - ts) / 60000); if (m < 2) return 'متصل الآن'; if (m < 60) return 'قبل ' + m + ' د'; if (m < 1440) return 'قبل ' + Math.round(m / 60) + ' س'; return 'قبل ' + Math.round(m / 1440) + ' يوم'; };
  const left = ts => { const m = Math.max(1, Math.round((ts - Date.now()) / 60000)); return m < 60 ? m + ' دقيقة' : m < 1440 ? Math.round(m / 60) + ' ساعة' : Math.round(m / 1440) + ' يوم'; };
  const nameOf = id => { const u = S.users.find(x => x.id === id); return u ? u.name : id; };
  const ini = u => esc((u.name || '؟').trim().charAt(0));
  const badge = u => { const [t, k] = ST[u.status] || ST.active; return `<span class="ad-b ${k}">${t}</span>`; };
  const flags = u => (u.iso ? '<em title="معزول">🔒</em>' : '') + (u.hid ? '<em title="مخفي">🙈</em>' : '');

  /* ---------- الهيكل ---------- */
  const sec = document.createElement('section'); sec.className = 'view'; sec.id = 'v-admin';
  sec.innerHTML = `<div class="page-head"><div><h2 class="gold">لوحة الإدارة</h2><p id="adSub">تحكم كامل بالمستخدمين والصفحات</p></div><button type="button" class="btn ghost sm" data-go="home" aria-label="رجوع"><svg class="i"><use href="#i-back"/></svg></button></div>
    <nav class="ad-tabs" id="adTabs">${tabs.map(t => `<button type="button" data-t="${t[0]}"><span>${t[1]}</span>${t[2]}</button>`).join('')}</nav>
    <div class="stack" id="adBody"></div>`;
  const base = $$('v-chat'); base.parentNode.insertBefore(sec, base.nextSibling);
  $$('adTabs').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) setTab(b.dataset.t); });

  function setTab(t) {
    S.tab = t; $$('adTabs').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
    paint(); window.scrollTo(0, 0);
  }
  async function loadOv() { const { ok, j } = await api('/api/admin/overview'); if (ok) { S.ov = j; S.cfg = j.cfg; } return ok; }
  async function loadUsers() {
    const qs = new URLSearchParams(); if (S.q) qs.set('q', S.q); if (S.flt && S.flt !== 'iso' && S.flt !== 'hid') qs.set('status', S.flt);
    const { ok, j } = await api('/api/admin/users?' + qs.toString());
    if (ok) { let l = j.users; if (S.flt === 'iso') l = l.filter(x => x.iso); if (S.flt === 'hid') l = l.filter(x => x.hid); S.users = l; S.total = S.flt === 'iso' || S.flt === 'hid' ? l.length : j.total; }
    return ok;
  }
  async function open() {
    $$('adSub').textContent = 'جارٍ التحميل…';
    await Promise.all([loadOv(), loadUsers()]);
    $$('adSub').textContent = S.ov ? 'إجمالي المستخدمين: ' + S.ov.counts.total + ' · المتصلون الآن: ' + S.ov.counts.online : 'تعذّر الاتصال بالسيرفر';
    setTab(S.tab);
  }
  async function refreshAll() { await Promise.all([loadOv(), loadUsers()]); if (S.ov) $$('adSub').textContent = 'إجمالي المستخدمين: ' + S.ov.counts.total + ' · المتصلون الآن: ' + S.ov.counts.online; paint(); }

  /* ---------- الرسم ---------- */
  function paint() {
    $$('adTabs').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.t === S.tab));
    const f = { ov: pOv, us: pUs, pg: pPg, sg: pSg, lg: pLg, me: pMe }[S.tab]; if (f) f();
  }
  function pOv() {
    const o = S.ov, root = $$('adBody'); if (!o) { root.innerHTML = '<div class="glass ad-card"><p class="muted">تعذّر تحميل البيانات.</p></div>'; return; }
    const c = o.counts, card = (ico, n, l, cls, flt) => `<button type="button" class="ad-stat ${cls}" data-flt="${flt || ''}"><i>${ico}</i><b>${n}</b><span>${l}</span></button>`;
    const sg = o.cfg.signup;
    root.innerHTML = `<div class="ad-grid">
      ${card('👥', c.total, 'إجمالي المستخدمين', 'all', '')}${card('🟢', c.online, 'متصلون الآن', 'on', 'online')}
      ${card('✅', c.active, 'نشطون', 'ok', 'active')}${card('⏳', c.pending, 'بانتظار الموافقة', 'wait', 'pending')}
      ${card('⏸', c.disabled, 'معطّلون', 'off', 'disabled')}${card('⏱', c.suspended, 'حظر مؤقت', 'tmp', 'suspended')}
      ${card('⛔', c.banned, 'حظر دائم', 'ban', 'banned')}${card('👑', c.admins, 'مسؤولون', 'adm', '')}${card('🔒', S.users.filter(u => u.iso).length, 'معزولون', 'tmp', 'iso')}${card('🙈', S.users.filter(u => u.hid).length, 'مخفيون', 'off', 'hid')}</div>
      <div class="glass ad-card"><div class="ad-row"><div><b>إنشاء الحسابات</b><small>${sg.open ? 'مفتوح للزوار' + (sg.approve ? ' · بموافقتك' : ' · فوري') : 'معطّل حاليًا'}</small></div><span class="ad-b ${sg.open ? 'ok' : 'off'}">${sg.open ? 'مفعّل' : 'معطّل'}</span></div>
        <div class="ad-acts"><button type="button" class="btn sm" data-go2="sg">إدارة التسجيل</button><button type="button" class="btn sm ghost" id="adNew">＋ حساب جديد</button></div></div>
      <div class="glass ad-card"><b>📈 نمو المستخدمين (14 يوماً)</b><div class="ad-bars">${(() => { const e = Object.entries(o.growth || {}), mx = Math.max(1, ...e.map(x => x[1])); return e.map(([d, n]) => `<span title="${d}: ${n}"><i style="height:${Math.round(n / mx * 56) + 4}px"></i><small>${d.slice(3)}</small></span>`).join(''); })()}</div>
        <b style="display:block;margin-top:10px">🔥 الأكثر نشاطاً (بعدد الرسائل)</b>${(o.top || []).map((t, i) => `<div class="ad-log"><span>${i + 1}. ${esc(t.name)}</span><small>${t.n} رسالة</small></div>`).join('') || '<p class="muted">لا توجد رسائل بعد</p>'}</div>
      <div class="glass ad-card"><b>📢 إعلان لكل المستخدمين</b><textarea id="adAnn" rows="3" maxlength="400" class="ad-ta" placeholder="اكتب الإعلان… يصل كإشعار للجميع"></textarea><div class="ad-acts"><button type="button" class="btn sm" id="adAnnGo">إرسال للجميع</button></div></div>
      <div class="glass ad-card"><b>آخر العمليات</b>${(o.log || []).slice(0, 5).map(l => `<div class="ad-log"><span>${esc(l.x)}</span><small>${esc(l.by)} · ${ftime(l.t)}</small></div>`).join('') || '<p class="muted">لا توجد عمليات بعد</p>'}</div>`;
    root.querySelectorAll('[data-flt]').forEach(b => b.onclick = () => { S.flt = b.dataset.flt === 'online' ? '' : b.dataset.flt; S.q = ''; setTab('us'); loadUsers().then(pUsList); });
    const g = root.querySelector('[data-go2]'); if (g) g.onclick = () => setTab('sg');
    $$('adNew').onclick = createForm;
    $$('adAnnGo').onclick = async () => { const t = $$('adAnn').value.trim(); if (!t) return; if (!confirm('إرسال هذا الإعلان لكل المستخدمين النشطين؟')) return; const r = await api('/api/admin/announce', { text: t }); if (r.ok) { $$('adAnn').value = ''; toast('أُرسل الإعلان إلى ' + r.j.sent + ' مستخدم ✅'); } else toast('تعذّر الإرسال'); };
  }
  async function viewForm(u) {
    const r = await api('/api/admin/userview?u=' + encodeURIComponent(u.id)); if (!r.ok) { toast('تعذّر التحميل'); return; } const d = r.j;
    const li = (l, em) => l.length ? l.map(x => `<div class="ad-vr"><span class="ad-av">${esc((x.name || '؟').trim().charAt(0))}</span><span><b>${esc(x.name)}</b><small dir="ltr">@${esc(x.login)}</small></span></div>`).join('') : `<div class="ad-vr muted">${em}</div>`;
    sheet(`<button type="button" class="btn ghost sm ad-back" id="vwBack">‹ رجوع</button><h3>حساب ${esc(u.name)}</h3><small class="muted">للاطلاع فقط · يُسجَّل في سجل العمليات.</small>
      <div class="ad-vs"><div><b>${d.friends.length}</b><small>صديق</small></div><div><b>${d.incoming.length + d.outgoing.length}</b><small>طلبات</small></div><div><b>${d.blocked.length}</b><small>محظور</small></div><div><b>${d.stories}</b><small>قصص</small></div></div>
      <div class="ad-vh">💞 الشريك</div>${li(d.partner ? [d.partner] : [], 'غير مرتبط')}
      <div class="ad-vh">👥 الأصدقاء</div>${li(d.friends, 'لا أصدقاء')}
      <div class="ad-vh">📨 طلبات واردة</div>${li(d.incoming, '—')}<div class="ad-vh">📤 طلبات صادرة</div>${li(d.outgoing, '—')}
      <div class="ad-vh">⛔ المحظورون</div>${li(d.blocked, '—')}
      <button type="button" class="btn" id="vwChats">💬 عرض محادثاته</button>`, el => { el.querySelector('#vwBack').onclick = () => openUser(u.id); el.querySelector('#vwChats').onclick = () => chatsForm(u); });
  }
  async function chatsForm(u) {
    const r = await api('/api/admin/chats?u=' + encodeURIComponent(u.id)); const L = (r.ok && r.j.chats) || [];
    sheet(`<h3>محادثات ${esc(u.name)}</h3><small class="muted">فتح أي محادثة يُسجَّل في سجل العمليات.</small><div class="ad-list">${L.map(c => `<button type="button" class="glass ad-u" data-w="${c.id}"><span class="ad-ui"><b>${esc(c.name)}</b><small>${c.n} رسالة · ${ago(c.t)}</small></span></button>`).join('') || '<p class="muted">لا توجد محادثات.</p>'}</div><button type="button" class="btn ghost" id="chBack">رجوع</button>`, el => {
      el.querySelector('#chBack').onclick = () => openUser(u.id);
      el.onclick = async e => { const b = e.target.closest('[data-w]'); if (!b) return; const w = b.dataset.w, wn = nameOf(w) || (L.find(c => c.id === w) || {}).name || w; const m = await api('/api/admin/chats?u=' + encodeURIComponent(u.id) + '&w=' + encodeURIComponent(w)); const I = (m.ok && m.j.items) || [];
        sheet(`<h3>${esc(u.name)} ↔ ${esc((L.find(c => c.id === w) || {}).name || w)}</h3><div class="ad-chat">${I.map(x => `<div class="ad-cm ${x.from === u.id ? 'me' : ''}"><span>${esc(x.text) || (x.img ? '📷 صورة' : x.aud ? '🎤 صوت' : '')}</span><small>${ftime(x.t)}</small></div>`).join('') || '<p class="muted">لا رسائل</p>'}</div><button type="button" class="btn ghost" id="chBack2">رجوع</button>`, e2 => { e2.querySelector('#chBack2').onclick = () => chatsForm(u); }); };
    });
  }
  function pUs() {
    const root = $$('adBody');
    root.innerHTML = `<div class="glass ad-card"><div class="ad-search"><svg class="i"><use href="#i-search"/></svg><input id="adQ" type="search" placeholder="ابحث بالاسم أو اسم المستخدم…" value="${esc(S.q)}" autocomplete="off"></div>
      <div class="ad-chips" id="adChips">${[['', 'الكل'], ['active', 'نشط'], ['pending', 'بانتظار'], ['disabled', 'معطّل'], ['suspended', 'حظر مؤقت'], ['banned', 'حظر دائم'], ['iso', '🔒 معزول'], ['hid', '🙈 مخفي']].map(x => `<button type="button" data-f="${x[0]}" class="${S.flt === x[0] ? 'on' : ''}">${x[1]}</button>`).join('')}</div>
      <div class="ad-count"><span id="adCnt"></span><button type="button" class="btn sm" id="adNew">＋ حساب جديد</button></div></div><div id="adList" class="ad-list"></div>`;
    let t = 0;
    $$('adQ').oninput = e => { S.q = e.target.value.trim(); clearTimeout(t); t = setTimeout(() => loadUsers().then(pUsList), 250); };
    $$('adChips').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; S.flt = b.dataset.f; $$('adChips').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); loadUsers().then(pUsList); };
    $$('adNew').onclick = createForm;
    $$('adList').onclick = e => { const c = e.target.closest('[data-u]'); if (c) openUser(c.dataset.u); };
    pUsList();
  }
  function pUsList() {
    const l = $$('adList'); if (!l) return;
    $$('adCnt').textContent = 'عدد النتائج: ' + S.total + (S.ov ? ' من ' + S.ov.counts.total : '');
    l.innerHTML = S.users.map(u => `<button type="button" class="glass ad-u" data-u="${u.id}"><span class="ad-av ${u.gender === 'm' ? 'gm' : u.gender === 'f' ? 'gf' : ''}">${ini(u)}</span>
      <span class="ad-ui"><b>${esc(u.name)} ${u.role === 'admin' ? '<em class="ad-crown">👑</em>' : ''}${flags(u)}</b><small dir="ltr">@${esc(u.login)}</small><small>${ago(u.seen || u.last)}</small></span>${badge(u)}</button>`).join('') || '<div class="glass ad-card"><p class="muted">لا توجد نتائج مطابقة.</p></div>';
  }

  /* ---------- النوافذ ---------- */
  let sheetEl = null;
  function closeSheet() { if (sheetEl) { sheetEl.remove(); sheetEl = null; } }
  function sheet(html, onBind) {
    closeSheet(); const el = sheetEl = document.createElement('div'); el.className = 'ad-sheet';
    el.innerHTML = `<div class="ad-box glass"><button type="button" class="ad-x" aria-label="إغلاق">✕</button>${html}</div>`;
    document.body.appendChild(el);
    el.addEventListener('click', e => { if (e.target === el || e.target.closest('.ad-x')) closeSheet(); });
    if (onBind) onBind(el); return el;
  }
  const msg = (el, m, good) => { const e = el.querySelector('.ad-err'); if (e) { e.textContent = m || ''; e.classList.toggle('good', !!good); } };
  async function act(el, body, okMsg) {
    if (S.busy) return false; S.busy = true;
    const btns = el ? [...el.querySelectorAll('button')] : []; btns.forEach(b => b.disabled = true);
    const { ok, j } = await api('/api/admin/user', body);
    S.busy = false; btns.forEach(b => b.disabled = false);
    if (!ok) { if (el) msg(el, ERR[j && j.error] || 'تعذّر تنفيذ العملية، جرّب مرة ثانية'); return false; }
    toast(okMsg || 'تم ✓'); await refreshAll(); return j;
  }

  function openUser(id) {
    const u = S.users.find(x => x.id === id); if (!u) return;
    const self = u.id === (cachedMe() || {}).id, cgs = (window.people && people.CG) || [];
    const row = (a, b) => `<div><span>${a}</span><b>${b}</b></div>`;
    const sw = (k, ico, t, d, on) => `<label class="ad-sw ${on ? 'on' : ''}" data-sw="${k}"><span class="ad-swi">${ico}</span><span class="ad-swt"><b>${t}</b><small>${d}</small></span><i class="ad-tg"></i></label>`;
    sheet(`<div class="ad-hero" id="adHero" style="background:${cgs[0] || 'linear-gradient(135deg,#6d3cff,#ff5f8f)'}"><div class="ad-hc"></div></div>
      <div class="ad-uh2"><span class="ad-av big ${u.gender === 'm' ? 'gm' : u.gender === 'f' ? 'gf' : ''}" id="adPh">${ini(u)}</span><div><h3>${esc(u.name)}</h3><small dir="ltr">@${esc(u.login)}</small>
        <div class="ad-bs">${badge(u)}<span class="ad-b ${u.role === 'admin' ? 'adm' : 'plain'}">${u.role === 'admin' ? '👑 مسؤول' : 'مستخدم'}</span><span class="ad-b tmp" id="adBIso" style="display:${u.iso ? '' : 'none'}">🔒 معزول</span><span class="ad-b off" id="adBHid" style="display:${u.hid ? '' : 'none'}">🙈 مخفي</span></div></div></div>
      <p class="ad-bio" id="adBio"></p>
      <div class="ad-vs" id="adVs"><div><b>…</b><small>منشور</small></div><div><b>…</b><small>صديق</small></div><div><b>…</b><small>قصص</small></div><div><b>…</b><small>طلبات</small></div></div>
      ${u.status !== 'active' ? `<div class="ad-warn">${u.status === 'suspended' && u.until ? 'ينتهي الحظر بعد ' + left(u.until) + '. ' : ''}${u.note ? 'الملاحظة: ' + esc(u.note) : 'بدون ملاحظة'}</div>` : ''}
      ${self ? '' : `<div class="ad-sec">🛡 الخصوصية والتحكم</div>${sw('iso', '🔒', 'عزل المستخدم', 'لا أحد يرى منشوراته ولا يراسله ولا يرسل له طلب صداقة — أنت فقط', u.iso)}${sw('hid', '🙈', 'إخفاء الحساب', 'مخفي عن الجميع في البحث والقوائم والملفات', u.hid)}`}
      <div class="ad-sec">ℹ️ المعلومات</div>
      <div class="ad-rows">${row('🎂 الميلاد', u.birth ? fdate(Date.parse(u.birth)) + (u.age ? ' (' + u.age + ' سنة)' : '') : '—')}${row('📅 الانضمام', fdate(u.created))}${row('🕘 آخر ظهور', ago(u.seen || u.last))}${row('📍 الموقع عند التفعيل', u.loc ? esc((u.loc.city ? u.loc.city + '، ' : '') + (u.loc.country || '')) : '—')}${row('🔗 الشريك', u.partner ? esc(nameOf(u.partner)) : 'بدون')}${row('🗂 المساحة', u.space === 'shared' ? 'المشتركة' : 'خاصة')}${row('🚧 صفحات محجوبة', (u.pages || []).length + (u.charOff ? ' + عسل' : ''))}</div>
      <div id="adRecent"></div>
      <div class="ad-sec">⚙️ الحساب</div>
      <div class="ad-grid2" id="adAct">
        <button type="button" data-a="edit">✏️ تعديل المعلومات</button><button type="button" data-a="pass">🔑 كلمة السر</button>
        ${u.status === 'active' ? '' : '<button type="button" data-a="enable" class="good">✅ تفعيل / رفع الحظر</button>'}
        ${self ? '' : '<button type="button" data-a="disable">⏸ تعطيل</button><button type="button" data-a="suspend">⏱ حظر مؤقت</button><button type="button" data-a="ban" class="bad">⛔ حظر دائم</button>'}
        <button type="button" data-a="pages">🚧 حجب صفحات</button><button type="button" data-a="partner">🔗 الشريك والمساحة</button>
        <button type="button" data-a="view">👁 العلاقات والطلبات</button><button type="button" data-a="chats">💬 المحادثات</button><button type="button" data-a="kick">🚪 إخراج من الأجهزة</button>${self ? '' : '<button type="button" data-a="delete" class="bad">🗑 حذف الحساب</button>'}
      </div><div class="ad-err"></div>`, el => {
      el.querySelectorAll('[data-sw]').forEach(lb => lb.onclick = async () => {
        const k = lb.dataset.sw, v = !lb.classList.contains('on'); if (S.busy) return;
        if (v && !confirm(k === 'iso' ? 'عزل ' + u.name + '؟ لن يستطيع أحد رؤية منشوراته أو مراسلته أو إرسال طلب صداقة له.' : 'إخفاء حساب ' + u.name + ' عن الجميع؟')) return;
        const r = await act(el, { act: 'flags', id: u.id, [k]: v }, v ? 'تم التفعيل ✓' : 'تم الإلغاء ✓'); if (r) { lb.classList.toggle('on', v); const b = el.querySelector(k === 'iso' ? '#adBIso' : '#adBHid'); if (b) b.style.display = v ? '' : 'none'; }
      });
      api('/api/admin/userview?q=1&u=' + encodeURIComponent(u.id)).then(r => {
        if (!r.ok || !el.isConnected) return; const d = r.j, h = el.querySelector('#adHero'); if (!h) return;
        if (d.cover) h.style.background = `center/cover url(${d.cover})`; else h.style.background = cgs[d.profile.cg] || cgs[0] || h.style.background;
        if (d.profile.photo) { const p = el.querySelector('#adPh'); p.textContent = ''; p.style.background = `center/cover url(${d.profile.photo})`; }
        el.querySelector('#adBio').innerHTML = (d.profile.status ? `<span class="pf-status">${esc(d.profile.status)}</span> ` : '') + esc(d.profile.bio || '');
        el.querySelector('#adVs').innerHTML = `<div><b>${d.posts}</b><small>منشور</small></div><div><b>${d.friends.length}</b><small>صديق</small></div><div><b>${d.stories}</b><small>قصص</small></div><div><b>${d.incoming.length + d.outgoing.length}</b><small>طلبات</small></div>`;
        el.querySelector('#adRecent').innerHTML = d.recent.length ? `<div class="ad-sec">📝 آخر المنشورات</div>` + d.recent.map(p => `<div class="ad-log"><span>${esc(p.x) || (p.img ? '📷 صورة' : '—')}</span><small>${ftime(p.t)} · ❤ ${p.lk} · 💬 ${p.cm}</small></div>`).join('') : '';
      });
      el.querySelector('#adAct').onclick = e => {
        const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
        if (a === 'edit') editForm(u); else if (a === 'pass') passForm(u); else if (a === 'disable') stForm(u, 'disabled'); else if (a === 'suspend') stForm(u, 'suspended'); else if (a === 'ban') stForm(u, 'banned');
        else if (a === 'pages') pagesForm(u); else if (a === 'partner') partnerForm(u); else if (a === 'chats') chatsForm(u); else if (a === 'view') viewForm(u);
        else if (a === 'enable') act(el, { act: 'status', id: u.id, status: 'active' }, 'تم التفعيل ✓').then(r => { if (r) openUser(u.id); });
        else if (a === 'kick') { if (confirm('إخراج ' + u.name + ' من كل أجهزته؟')) act(el, { act: 'kick', id: u.id }, 'تم الإخراج ✓'); }
        else if (a === 'delete') { if (confirm('حذف حساب ' + u.name + ' نهائيًا؟ لا يمكن التراجع.')) act(el, { act: 'delete', id: u.id }, 'تم الحذف').then(r => { if (r) closeSheet(); }); }
      };
    });
  }
  const back = u => `<button type="button" class="btn ghost sm ad-back" data-back>‹ رجوع</button>`;
  function sub(u, title, body, bind) {
    sheet(`${back(u)}<h3 class="ad-t">${title}</h3>${body}<div class="ad-err"></div>`, el => {
      el.querySelector('[data-back]').onclick = () => { const x = S.users.find(z => z.id === u.id); if (x) openUser(x.id); else closeSheet(); };
      bind(el);
    });
  }
  function stForm(u, st) {
    const T = { disabled: ['⏸ تعطيل الحساب', 'يُمنع من الدخول حتى تفعّله أنت.'], suspended: ['⏱ حظر مؤقت', 'يُمنع من الدخول للمدة المحددة ثم يعود تلقائيًا.'], banned: ['⛔ حظر دائم', 'يُمنع نهائيًا حتى ترفع الحظر.'] }[st];
    sub(u, T[0], `<p class="muted">${T[1]}</p>
      ${st === 'suspended' ? `<label class="pf-f"><span>المدة</span><select id="adH"><option value="1">ساعة</option><option value="6">6 ساعات</option><option value="24" selected>يوم</option><option value="72">3 أيام</option><option value="168">أسبوع</option><option value="720">30 يومًا</option></select></label>` : ''}
      <label class="pf-f"><span>ملاحظة تظهر للمستخدم <em>(اختياري)</em></span><textarea id="adN" rows="2" maxlength="160" placeholder="السبب…"></textarea></label>
      <button type="button" class="btn lg-go" id="adGo"><span>تنفيذ</span></button>`, el => {
      el.querySelector('#adGo').onclick = async () => {
        const r = await act(el, { act: 'status', id: u.id, status: st, note: el.querySelector('#adN').value, hours: el.querySelector('#adH') ? +el.querySelector('#adH').value : 0 }, 'تم ✓');
        if (r) openUser(u.id);
      };
    });
  }
  function editForm(u) {
    sub(u, '✏️ تعديل الملف والمعلومات', `
      <label class="pf-f"><span>الاسم</span><input id="eName" maxlength="24" value="${esc(u.name)}"></label>
      <label class="pf-f"><span>اسم المستخدم</span><input id="eLogin" maxlength="20" value="${esc(u.login)}" dir="ltr" autocapitalize="none"></label>
      <label class="pf-f"><span>تاريخ الميلاد</span><input id="eBirth" type="date" value="${esc(u.birth || '')}" dir="ltr"></label>
      <label class="pf-f"><span>الجنس</span><select id="eGender"><option value="">غير محدد</option><option value="f" ${u.gender === 'f' ? 'selected' : ''}>أنثى</option><option value="m" ${u.gender === 'm' ? 'selected' : ''}>ذكر</option></select></label>
      <label class="pf-f"><span>النبذة</span><input id="eBio" maxlength="120" value="${esc(u.bio || '')}"></label>
      <label class="pf-f"><span>نوع الحساب</span><select id="eRole"><option value="user" ${u.role !== 'admin' ? 'selected' : ''}>مستخدم</option><option value="admin" ${u.role === 'admin' ? 'selected' : ''}>مسؤول</option></select></label>
      ${u.hasPhoto ? '<label class="chk ad-chk"><input type="checkbox" id="eClr"> إزالة صورة الملف الشخصي</label>' : ''}
      <button type="button" class="btn lg-go" id="adGo"><span>حفظ التعديلات</span></button>`, el => {
      el.querySelector('#adGo').onclick = async () => {
        const g = i => el.querySelector(i);
        const r = await act(el, { act: 'edit', id: u.id, name: g('#eName').value, login: g('#eLogin').value, birth: g('#eBirth').value, gender: g('#eGender').value, bio: g('#eBio').value, role: g('#eRole').value, clearPhoto: !!(g('#eClr') && g('#eClr').checked) }, 'تم الحفظ ✓');
        if (r) openUser(u.id);
      };
    });
  }
  function passForm(u) {
    sub(u, '🔑 تعيين كلمة سر جديدة', `<p class="muted">سيُخرَج المستخدم من أجهزته ويحتاج الدخول بالكلمة الجديدة.</p>
      <label class="pf-f"><span>كلمة السر الجديدة</span><input id="pNew" type="text" autocomplete="off" dir="ltr" maxlength="60" placeholder="أي طول (حتى حرف واحد)"></label>
      <button type="button" class="btn lg-go" id="adGo"><span>تغيير كلمة السر</span></button>`, el => {
      el.querySelector('#adGo').onclick = async () => { const r = await act(el, { act: 'pass', id: u.id, pass: el.querySelector('#pNew').value }, 'تم تغيير كلمة السر ✓'); if (r) openUser(u.id); };
    });
  }
  function pagesForm(u) {
    const blocked = new Set(u.pages || []); if (u.charOff) blocked.add('asal');
    sub(u, '🚧 حجب الصفحات وتعطيل الشخصية', `<p class="muted">الصفحات المعلّمة تُحجب عن هذا المستخدم فقط. تعطيل «عسل» يخفي الشخصية ويمنع غرفتها وألبومها وحديقتها.</p>
      <div class="ad-checks">${PAGES.map(p => `<label class="ad-ck"><input type="checkbox" data-p="${p[0]}" ${blocked.has(p[0]) ? 'checked' : ''}><span>${p[1]}</span></label>`).join('')}</div>
      <button type="button" class="btn lg-go" id="adGo"><span>حفظ</span></button>`, el => {
      el.querySelector('#adGo').onclick = async () => {
        const ids = [...el.querySelectorAll('[data-p]:checked')].map(x => x.dataset.p);
        const r = await act(el, { act: 'pages', id: u.id, pages: ids.filter(x => x !== 'asal'), charOff: ids.includes('asal') }, 'تم الحفظ ✓'); if (r) openUser(u.id);
      };
    });
  }
  async function partnerForm(u) {
    const { j } = await api('/api/admin/users'); const all = (j && j.users || []).filter(x => x.id !== u.id && x.status === 'active');
    sub(u, '🔗 الشريك والمساحة', `<p class="muted">الشريك هو الطرف الوحيد الذي يتراسل معه المستخدم. الربط متبادل.</p>
      <label class="pf-f"><span>شريك المحادثة</span><select id="paP"><option value="">بدون شريك</option>${all.map(x => `<option value="${x.id}" ${u.partner === x.id ? 'selected' : ''}>${esc(x.name)} (@${esc(x.login)})</option>`).join('')}</select></label>
      <label class="pf-f"><span>المساحة</span><select id="paS"><option value="own" ${u.space !== 'shared' ? 'selected' : ''}>خاصة (بياناته منفصلة وفارغة)</option><option value="shared" ${u.space === 'shared' ? 'selected' : ''}>المشتركة (يرى ألبوم وأغاني وبيانات الزوجين)</option></select></label>
      <button type="button" class="btn lg-go" id="adGo"><span>حفظ</span></button>`, el => {
      el.querySelector('#adGo').onclick = async () => { const r = await act(el, { act: 'edit', id: u.id, partner: el.querySelector('#paP').value, space: el.querySelector('#paS').value }, 'تم الحفظ ✓'); if (r) openUser(u.id); };
    });
  }
  function createForm() {
    sheet(`<h3 class="ad-t">＋ حساب جديد</h3>
      <label class="pf-f"><span>الاسم</span><input id="cName" maxlength="24" placeholder="الاسم الظاهر"></label>
      <label class="pf-f"><span>اسم المستخدم</span><input id="cLogin" maxlength="20" dir="ltr" autocapitalize="none" placeholder="أي اسم (حتى حرف واحد)"></label>
      <label class="pf-f"><span>كلمة السر</span><input id="cPass" type="text" dir="ltr" maxlength="60" autocomplete="off" placeholder="أي طول (حتى حرف واحد)"></label>
      <label class="pf-f"><span>تاريخ الميلاد <em>(اختياري)</em></span><input id="cBirth" type="date" dir="ltr"></label>
      <label class="pf-f"><span>نوع الحساب</span><select id="cRole"><option value="user">مستخدم</option><option value="admin">مسؤول</option></select></label>
      <label class="pf-f"><span>المساحة</span><select id="cSpace"><option value="own">خاصة (فارغة)</option><option value="shared">المشتركة</option></select></label>
      <button type="button" class="btn lg-go" id="adGo"><span>إنشاء الحساب</span></button><div class="ad-err"></div>`, el => {
      el.querySelector('#adGo').onclick = async () => {
        const g = i => el.querySelector(i).value;
        const r = await act(el, { act: 'create', name: g('#cName'), login: g('#cLogin'), pass: g('#cPass'), birth: g('#cBirth'), role: g('#cRole'), space: g('#cSpace') }, 'تم إنشاء الحساب ✓');
        if (r) closeSheet();
      };
    });
  }

  /* ---------- الصفحات ---------- */
  function pPg() {
    const root = $$('adBody'), cfg = S.cfg || { pages: {} }, pg = cfg.pages || {};
    root.innerHTML = `<div class="glass ad-card"><b>التحكم بصفحات الموقع</b><p class="muted">توقيف الصفحة يظهر رسالة للمستخدمين. الإخفاء يزيل مداخلها بالكامل. المسؤول لا يتأثر بأي قيد.</p></div>
      ${PAGES.map(p => { const v = pg[p[0]] || {}, m = v.mode || ''; return `<div class="glass ad-card ad-pg" data-id="${p[0]}"><div class="ad-row"><b>${p[1]}</b></div>
        <div class="pf-seg ad-seg" data-seg><button type="button" data-m="" class="${!m ? 'on' : ''}">متاحة</button><button type="button" data-m="suspended" class="${m === 'suspended' ? 'on' : ''}">موقوفة مؤقتًا</button><button type="button" data-m="hidden" class="${m === 'hidden' ? 'on' : ''}">محجوبة</button></div>
        <input class="ad-note" maxlength="160" placeholder="✍️ اكتب سبب التعطيل — تظهر للمستخدم (اختياري)" value="${esc(v.note || '')}" ${m ? '' : 'hidden'}></div>`; }).join('')}
      <button type="button" class="btn lg-go" id="adPgSave"><span>حفظ التغييرات</span></button><div class="ad-err" id="adPgErr"></div>`;
    root.querySelectorAll('[data-seg]').forEach(seg => seg.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; seg.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); seg.parentNode.querySelector('.ad-note').hidden = !b.dataset.m; });
    $$('adPgSave').onclick = async () => {
      const pages = {}; root.querySelectorAll('.ad-pg').forEach(c => { const m = c.querySelector('[data-m].on').dataset.m; pages[c.dataset.id] = m ? { mode: m, note: c.querySelector('.ad-note').value } : null; });
      const { ok, j } = await api('/api/admin/config', { pages });
      if (ok) { S.cfg = j.cfg; toast('تم حفظ إعدادات الصفحات ✓'); } else $$('adPgErr').textContent = 'تعذّر الحفظ';
    };
  }

  /* ---------- التسجيل ---------- */
  async function pSg() {
    const root = $$('adBody'), sg = (S.cfg && S.cfg.signup) || { open: false, approve: false, note: '' };
    const { j } = await api('/api/admin/users?status=pending'); S.pend = (j && j.users) || [];
    root.innerHTML = `<div class="glass ad-card"><b>إنشاء الحسابات للزوار</b><p class="muted">الحقول المطلوبة من المستخدم: الاسم، اسم المستخدم، تاريخ الميلاد، كلمة السر.</p>
      <div class="ad-row"><div><b>تفعيل التسجيل</b><small>${sg.open ? 'الزوار يستطيعون إنشاء حسابات' : 'الميزة معطّلة'}</small></div><label class="sw"><input type="checkbox" id="sgOpen" ${sg.open ? 'checked' : ''}><i></i></label></div>
      <div class="ad-row"><div><b>يتطلب موافقتي</b><small>الحساب الجديد ينتظر تفعيلك قبل الدخول</small></div><label class="sw"><input type="checkbox" id="sgApp" ${sg.approve ? 'checked' : ''}><i></i></label></div>
      <label class="pf-f"><span>ملاحظة تظهر للزوار <em>(عند التعطيل)</em></span><textarea id="sgNote" rows="2" maxlength="160" placeholder="مثال: التسجيل مغلق مؤقتًا">${esc(sg.note || '')}</textarea></label>
      <button type="button" class="btn lg-go" id="sgSave"><span>حفظ</span></button><div class="ad-err" id="sgErr"></div></div>
      <div class="glass ad-card"><b>طلبات بانتظار الموافقة (${S.pend.length})</b>${S.pend.map(u => `<div class="ad-req" data-id="${u.id}"><div><b>${esc(u.name)}</b><small dir="ltr">@${esc(u.login)} · ${fdate(u.created)}</small></div><div class="ad-acts"><button type="button" class="btn sm" data-ok>قبول</button><button type="button" class="btn sm ghost danger" data-no>رفض</button></div></div>`).join('') || '<p class="muted">لا توجد طلبات.</p>'}</div>`;
    $$('sgSave').onclick = async () => {
      const { ok, j } = await api('/api/admin/config', { signup: { open: $$('sgOpen').checked, approve: $$('sgApp').checked, note: $$('sgNote').value } });
      if (ok) { S.cfg = j.cfg; toast('تم الحفظ ✓'); loadOv().then(() => { }); } else $$('sgErr').textContent = 'تعذّر الحفظ';
    };
    root.querySelectorAll('.ad-req').forEach(r => {
      r.querySelector('[data-ok]').onclick = async () => { const x = await act(null, { act: 'status', id: r.dataset.id, status: 'active' }, 'تم قبول الحساب ✓'); if (x) pSg(); };
      r.querySelector('[data-no]').onclick = async () => { if (!confirm('رفض الطلب وحذف الحساب؟')) return; const x = await act(null, { act: 'delete', id: r.dataset.id }, 'تم الرفض'); if (x) pSg(); };
    });
  }

  /* ---------- السجل وإعداداتي ---------- */
  function pLg() {
    const l = (S.ov && S.ov.log) || [];
    $$('adBody').innerHTML = `<div class="glass ad-card"><b>سجل العمليات</b>${l.map(x => `<div class="ad-log"><span>${esc(x.x)}</span><small>${esc(x.by)} · ${ftime(x.t)}</small></div>`).join('') || '<p class="muted">لا توجد عمليات مسجّلة.</p>'}</div>`;
  }
  function pMe() {
    $$('adBody').innerHTML = `<div class="glass ad-card"><b>الدخول المنتظم للوحة الإدارة</b>
      <div class="ad-row"><div><b>زر الإدارة في الشريط العلوي</b><small>🛡 اختصار دائم للوصول السريع</small></div><label class="sw"><input type="checkbox" id="meBtnOn" ${lsGet('lana_admin_btn') !== '0' ? 'checked' : ''}><i></i></label></div>
      <div class="ad-row"><div><b>فتح اللوحة تلقائيًا عند الدخول</b><small>تظهر لوحة الإدارة أول ما تفتح التطبيق</small></div><label class="sw"><input type="checkbox" id="meAuto" ${lsGet('lana_admin_auto') === '1' ? 'checked' : ''}><i></i></label></div></div>
      <div class="glass ad-card"><b>تغيير كلمة سر حسابك</b>
        <label class="pf-f"><span>الحالية</span><input id="mpOld" type="password" dir="ltr" autocomplete="current-password"></label>
        <label class="pf-f"><span>الجديدة (8 خانات: حروف وأرقام)</span><input id="mpNew" type="password" dir="ltr" autocomplete="new-password"></label>
        <button type="button" class="btn" id="mpGo">تغيير</button><div class="ad-err" id="mpErr"></div></div>`;
    $$('meBtnOn').onchange = e => { lsSet('lana_admin_btn', e.target.checked ? '1' : '0'); acct.paint(); };
    $$('meAuto').onchange = e => lsSet('lana_admin_auto', e.target.checked ? '1' : '0');
    $$('mpGo').onclick = async () => {
      const o = $$('mpOld').value, n = $$('mpNew').value; if (!o || (n.length < 8 || !/[A-Za-z\u0600-\u06FF]/.test(n) || !/[0-9٠-٩]/.test(n))) { $$('mpErr').textContent = 'الجديدة: 8 خانات على الأقل وتجمع حروفًا وأرقامًا'; return; }
      const { ok, j } = await api('/api/password', { old: o, new: n });
      if (ok) { toast('تم تغيير كلمة السر ✓'); $$('mpOld').value = $$('mpNew').value = ''; $$('mpErr').textContent = ''; } else $$('mpErr').textContent = j && j.error === 'wrong_old' ? 'الكلمة الحالية غير صحيحة' : 'تعذّر التغيير';
    };
  }

  window.adminUI = { open };
})();
