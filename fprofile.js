/* ملف الصديق + قائمة الخيارات (⋮) */
(function () {
  'use strict';
  const $$ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const H = () => ({ authorization: 'Bearer ' + getToken(), 'content-type': 'application/json' });
  async function api(p, body) { try { const r = await fetch(p, body ? { method: 'POST', headers: H(), body: JSON.stringify(body) } : { headers: H() }); let j = null; try { j = await r.json(); } catch (e) { } return { ok: r.ok, s: r.status, j }; } catch (e) { return { ok: false, s: 0, j: null }; } }
  const ago = t => { const m = Math.max(1, Math.round((Date.now() - t) / 60000)); if (m < 60) return 'منذ ' + m + ' د'; const h = Math.round(m / 60); if (h < 24) return 'منذ ' + h + ' س'; const d = Math.round(h / 24); return d < 30 ? 'منذ ' + d + ' يوم' : 'منذ ' + Math.round(d / 30) + ' شهر'; };
  const me = () => { try { return people.me() || {}; } catch (e) { return {}; } };
  const nolegacy = () => document.body.classList.contains('nolegacy');
  const CG = () => (window.people && people.CG) || ['linear-gradient(135deg,#ff7a9a,#a06eff 55%,#5fd0ff)'];

  /* ---------- قائمة ⋮ ---------- */
  function menu(id) {
    const F = window.friends; if (!F) return; const f = F.list().find(x => x.id === id); const nm = f ? f.name : 'الصديق';
    const pt = F.partner && F.partner(), isPt = pt && pt.id === id;
    const items = [['prof', '👤', 'عرض الملف الشخصي'], ['chat', '💬', 'مراسلة'], ['callperm', '📞', 'من يستطيع الاتصال بي'], ['posts', '📝', 'منشوراته']];
    if (f) { items.push(['space', '🗂', 'مشاركة مساحتي معه']); if (!nolegacy()) { if (isPt) items.push(['unlink', '💔', 'إنهاء الارتباط']); else if (!pt) items.push(['pr', '💞', 'دعوة للارتباط كشريك']); } items.push(['rm', '➖', 'إلغاء الصداقة', 'danger'], ['bl', '🚫', 'حظر', 'danger']); }
    const sh = F.sheet(`<h3>${esc(nm)}</h3><div class="fp-menu">${items.map(i => `<button type="button" class="${i[3] || ''}" data-do="${i[0]}"><span>${i[1]}</span>${i[2]}</button>`).join('')}</div><button type="button" class="btn ghost" data-do="x">إغلاق</button>`);
    sh.onclick = async e => {
      const b = e.target.closest('[data-do]'); if (!b) return; const a = b.dataset.do; F.closeSheet(); if (a === 'x') return;
      if (a === 'prof') return open(id);
      if (a === 'callperm') return window.callUI && callUI.permSheet();
      if (a === 'posts') return open(id, true);
      if (a === 'chat') { close(); return F.openChat(id); }
      if (a === 'space') return window.spaces && spaces.shareSheet(id);
      if (a === 'pr') return F.partnerAct('invite', id);
      if (a === 'unlink') return F.partnerAct('unlink', id);
      if (a === 'rm' && confirm('إلغاء الصداقة مع ' + nm + '؟')) { await F.act('remove', id); close(); }
      if (a === 'bl' && confirm('حظر ' + nm + '؟ لن يستطيع مراسلتك أو العثور عليك.')) { await F.act('block', id); close(); }
    };
  }

  /* ---------- صفحة الملف ---------- */
  function close() { const d = $$('fpView'); if (d) { d.remove(); document.body.classList.remove('fp-open'); } }
  async function open(id, toPosts) {
    close(); const d = document.createElement('div'); d.id = 'fpView';
    d.innerHTML = '<div class="fp-load"><span class="fd-dots"><i></i><i></i><i></i></span></div>'; document.body.appendChild(d); document.body.classList.add('fp-open');
    const r = await api('/api/profile/view?id=' + encodeURIComponent(id));
    if (!r.ok || !r.j || !r.j.p) { d.innerHTML = '<div class="fp-load"><p>تعذّر فتح الملف</p><button type="button" class="btn" id="fpX0">رجوع</button></div>'; $$('fpX0').onclick = close; return; }
    const P = r.j.p, rel = r.j.rel, st = r.j.stats, full = rel === 'self' || rel === 'ok', isMe = rel === 'self';
    const pt = window.friends && friends.partner && friends.partner(), isPt = pt && pt.id === id && !nolegacy();
    const bg = r.j.cover ? `center/cover url(${r.j.cover})` : CG()[P.cg || 0] || CG()[0];
    const chips = [P.gender ? (P.gender === 'f' ? '👩 أنثى' : '👨 ذكر') : '', P.age ? '🎂 ' + P.age + ' سنة' : '', P.city ? '📍 ' + P.city : '', P.created ? '📅 عضو منذ ' + new Date(P.created).toLocaleDateString('ar-IQ-u-nu-latn', { month: 'long', year: 'numeric' }) : ''].filter(Boolean);
    const acts = isMe ? '<button type="button" class="btn" data-fp="edit">✎ تعديل ملفي</button>' : rel === 'ok' ? '<button type="button" class="btn" data-fp="chat">💬 مراسلة</button><button type="button" class="btn ghost" data-fp="posts">📝 المنشورات</button>' : rel === 'in' ? '<button type="button" class="btn" data-fp="accept">قبول الصداقة</button>' : rel === 'out' ? '<button type="button" class="btn ghost" data-fp="cancel">تم الإرسال · إلغاء</button>' : '<button type="button" class="btn" data-fp="add">➕ إضافة صديق</button>';
    d.innerHTML = `<div class="fp-cover" style="background:${bg}"><div class="fp-bar"><button type="button" class="fp-b" data-fp="x" aria-label="رجوع">✕</button>${rel === 'ok' ? '<button type="button" class="fp-b" data-fp="menu" aria-label="خيارات">⋮</button>' : '<span></span>'}</div></div>
      <div class="fp-body"><div class="fp-av ${st && st.story ? 'has' : ''}" data-fp="story">${people.avatar(P.id, 'fp-pav')}</div>
      <h2>${esc(P.name)}</h2><small class="fp-un" dir="ltr">@${esc(P.login || '')}</small>
      ${isPt ? '<span class="fp-pt">💞 شريكك</span>' : ''}${P.status ? `<span class="pf-status">${esc(P.status)}</span>` : ''}
      ${P.bio ? `<p class="fp-bio">${esc(P.bio)}</p>` : ''}
      <div class="fp-chips">${chips.map(c => `<span>${esc(c)}</span>`).join('')}</div>
      ${st ? `<div class="fp-stats"><div><b>${st.posts}</b><small>منشور</small></div><div><b>${st.friends}</b><small>صديق</small></div></div>` : '<p class="fp-lock">🔒 أضفه كصديق لترى منشوراته ومعلوماته.</p>'}
      <div class="fp-acts">${acts}</div>
      ${full ? '<div class="fp-sec" id="fpPostsH">المنشورات</div><div id="fpPosts"><div class="fd-more"><span class="fd-dots"><i></i><i></i><i></i></span></div></div>' : ''}</div>`;
    try { window.q2 && q2.decorate(d, Object.assign({}, P, { fx: r.j.p.fx, founder: r.j.p.founder }), isMe); } catch (e) { }
    d.onclick = async e => {
      const b = e.target.closest('[data-fp]'); if (!b) { const lk = e.target.closest('[data-fl]'); if (lk) likePost(lk); return; } const a = b.dataset.fp;
      if (a === 'x') return close();
      if (a === 'menu') return menu(id);
      if (a === 'chat') { close(); return friends.openChat(id); }
      if (a === 'edit') { close(); return go('profile'); }
      if (a === 'posts') { const h = $$('fpPostsH'); if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      if (a === 'story') { if (st && st.story && window.friends) friends.openStory(id); else if (isMe && friends.hasStory(id)) friends.openStory(id); return; }
      if (a === 'add' || a === 'accept' || a === 'cancel') { await friends.act(a, id); return open(id); }
    };
    if (full) loadPosts(id, toPosts);
  }
  async function loadPosts(id, scroll) {
    const box = $$('fpPosts'); if (!box) return; const r = await api('/api/posts?uid=' + encodeURIComponent(id));
    if (!$$('fpPosts')) return;
    const it = (r.ok && r.j.items) || [];
    box.innerHTML = it.length ? it.map(p => `<article class="fd-c fd-p"><div class="fd-top"><span class="fd-nm"><small>${ago(p.t)}${p.fl ? ' · ' + esc(p.fl) : ''}</small></span></div>${p.x ? `<p class="fd-tx${p.bg && !p.img ? ' pbg b' + p.bg : ''}">${esc(p.x)}</p>` : ''}${p.img ? `<img class="fd-pimg" loading="lazy" src="${esc(p.img)}" alt="">` : ''}<div class="fd-ft"><button type="button" class="fd-lk${p.me ? ' on' : ''}" data-fl="${p.id}">${p.me ? '❤️' : '🤍'} <b>${p.lk || ''}</b></button><span class="fp-cm">💬 ${p.cm || 0}</span></div></article>`).join('') : '<div class="fd-empty">لا منشورات بعد</div>';
    if (scroll) { const h = $$('fpPostsH'); if (h) h.scrollIntoView({ block: 'start' }); }
  }
  async function likePost(b) { const r = await api('/api/posts', { act: 'like', id: b.dataset.fl }); if (r.ok) { b.classList.toggle('on', r.j.me); b.innerHTML = (r.j.me ? '❤️' : '🤍') + ' <b>' + (r.j.lk || '') + '</b>'; } }
  window.fprof = { open, menu, close };
})();
