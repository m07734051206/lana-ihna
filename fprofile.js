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
    const items = [['prof', '👤', 'عرض الملف الشخصي'], ['chat', '💬', 'مراسلة'], ['callperm', '📞', 'من يستطيع الاتصال بي'], ['posts', '📝', 'منشوراته'], ['rep', '🚩', 'إبلاغ عن المحادثة']];
    if (f) { items.push(['space', '🗂', 'مشاركة مساحتي معه']); if (!nolegacy()) { if (isPt) items.push(['unlink', '💔', 'إنهاء الارتباط']); else if (!pt) items.push(['pr', '💞', 'دعوة للارتباط كشريك']); } items.push(['rm', '➖', 'إلغاء الصداقة', 'danger'], ['bl', '🚫', 'حظر', 'danger']); }
    const sh = F.sheet(`<h3>${esc(nm)}</h3><div class="fp-menu">${items.map(i => `<button type="button" class="${i[3] || ''}" data-do="${i[0]}"><span>${i[1]}</span>${i[2]}</button>`).join('')}</div><button type="button" class="btn ghost" data-do="x">إغلاق</button>`);
    sh.onclick = async e => {
      const b = e.target.closest('[data-do]'); if (!b) return; const a = b.dataset.do; F.closeSheet(); if (a === 'x') return;
      if (a === 'prof') return open(id);
      if (a === 'callperm') return window.callUI && callUI.permSheet();
      if (a === 'posts') return open(id, true);
      if (a === 'rep') return window.q2 && q2.report('chat', id);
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
  const TABS = [['photos', '🖼', 'الصور'], ['videos', '🎬', 'الفيديوهات'], ['posts', '📝', 'المنشورات'], ['friends', '👥', 'الأصدقاء'], ['about', '✨', 'حول']];
  const fmtD = t => t ? new Date(t).toLocaleDateString('ar-IQ-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }) : '—';
  async function open(id, toPosts) {
    close(); const d = document.createElement('div'); d.id = 'fpView'; document.body.appendChild(d); document.body.classList.add('fp-open');
    await build(d, id, { overlay: true, tab: toPosts ? 'posts' : 'photos' });
  }
  async function build(d, id, o) {
    o = o || {}; d.classList.add('fp2');
    d.innerHTML = '<div class="fp-load"><span class="fd-dots"><i></i><i></i><i></i></span></div>';
    const r = await api('/api/profile/view?id=' + encodeURIComponent(id));
    if (!r.ok || !r.j || !r.j.p) { d.innerHTML = '<div class="fp-load"><p>تعذّر فتح الملف</p>' + (o.overlay ? '<button type="button" class="btn" id="fpX0">رجوع</button>' : '') + '</div>'; if ($$('fpX0')) $$('fpX0').onclick = close; return; }
    const P = r.j.p; try { people.remember(P); } catch (e) { } const rel = r.j.rel, st = r.j.stats, full = rel === 'self' || rel === 'ok', isMe = rel === 'self';
    const pt = window.friends && friends.partner && friends.partner(), isPt = pt && pt.id === id && !nolegacy();
    const bg = r.j.cover ? `center/cover url(${r.j.cover})` : CG()[P.cg || 0] || CG()[0];
    const isAdm = !!P.founder || P.role === 'admin';
    const chips = [P.gender ? (P.gender === 'f' ? '👩 أنثى' : '👨 ذكر') : '', P.age ? '🎂 ' + P.age + ' سنة' : '', P.city ? '📍 ' + P.city : ''].filter(Boolean);
    const acts = isMe ? '<button type="button" class="btn" data-fp="edit">✎ تعديل الملف</button>' : rel === 'ok' ? '<button type="button" class="btn" data-fp="chat">💬 مراسلة</button><button type="button" class="btn ghost" data-fp="call">📞 اتصال</button>' : rel === 'in' ? '<button type="button" class="btn" data-fp="accept">قبول الصداقة</button>' : rel === 'out' ? '<button type="button" class="btn ghost" data-fp="cancel">تم الإرسال · إلغاء</button>' : '<button type="button" class="btn" data-fp="add">➕ إضافة صديق</button>';
    const bar = o.overlay ? `<div class="fp-bar"><button type="button" class="fp-b" data-fp="x" aria-label="رجوع">✕</button>${rel === 'ok' ? '<button type="button" class="fp-b" data-fp="menu" aria-label="خيارات">⋮</button>' : '<span></span>'}</div>` : '';
    const sig = (() => { try { return window.q2 && q2.sigHtml ? q2.sigHtml(P) : ''; } catch (e) { return ''; } })();
    d.innerHTML = `<div class="fp-cover" style="background:${bg}">${bar}</div>
      <div class="fp-body"><div class="fp-av ${st && st.story ? 'has' : ''}" data-fp="story">${people.avatar(P.id, 'fp-pav')}</div>
      <h2>${esc(P.name)}</h2><small class="fp-un" dir="ltr">@${esc(P.login || '')}</small>
      ${isAdm ? '<span class="fp-role">👑 ' + (P.founder ? 'مؤسس قمران' : 'مسؤول') + '</span>' : ''}${isPt ? '<span class="fp-pt">💞 شريكك</span>' : ''}${P.status ? `<span class="pf-status">${esc(P.status)}</span>` : ''}
      ${P.bio ? `<p class="fp-bio">${esc(P.bio)}</p>` : ''}${sig}
      <div class="fp-chips">${chips.map(c => `<span>${esc(c)}</span>`).join('')}</div>
      ${st ? `<div class="fp-stats"><div><b>${st.posts}</b><small>منشور</small></div><div><b>${st.friends < 0 ? '🔒' : st.friends}</b><small>صديق</small></div><div><b>${P.created ? Math.max(1, Math.round((Date.now() - P.created) / 864e5)) : '—'}</b><small>يوم معنا</small></div></div>` : '<p class="fp-lock">🔒 أضفه كصديق لترى منشوراته ومعلوماته.</p>'}
      <div class="fp-acts">${acts}</div>
      ${(full || P.fok) ? `<div class="fp-tabs" id="fpTabs">${TABS.filter(t => full || t[0] === 'friends').map(t => `<button type="button" data-tb="${t[0]}"><i>${t[1]}</i><span>${t[2]}</span></button>`).join('')}</div><div id="fpTabBody" class="fp-tb"></div>` : ''}</div>`;
    try { window.q2 && q2.decorate(d, Object.assign({}, P, { fx: P.fx, founder: P.founder }), isMe); } catch (e) { }
    let posts = null;
    const getPosts = async () => { if (posts) return posts; const it = []; let before = 0; for (let k = 0; k < 3; k++) { const rr = await api('/api/posts?uid=' + encodeURIComponent(id) + (before ? '&before=' + before : '')); const j = rr.ok && rr.j; if (!j || !j.items) break; it.push(...j.items); if (!j.next) break; before = j.next; } posts = it; return it; };
    const isVid = p => /(youtu\.?be|\.mp4|vimeo|tiktok)/i.test(p.x || '');
    const show = async tab => {
      const box = $$('fpTabBody'); if (!box) return; d.querySelectorAll('#fpTabs [data-tb]').forEach(b => b.classList.toggle('on', b.dataset.tb === tab)); box.innerHTML = '<div class="fd-more"><span class="fd-dots"><i></i><i></i><i></i></span></div>';
      if (tab === 'about') {
        const rows = [['📅', 'تاريخ الإنشاء', fmtD(P.created)], ['🎂', 'العمر', P.age ? P.age + ' سنة' + (P.birthY ? ' (مواليد ' + P.birthY + ')' : '') : '—'], ['⚧', 'الجنس', P.gender === 'f' ? 'أنثى' : P.gender === 'm' ? 'ذكر' : '—'], ['🆔', 'اسم المستخدم', '@' + (P.login || '')]];
        if (P.city) rows.push(['📍', 'المدينة', P.city]); if (P.bio) rows.push(['💬', 'نبذة', P.bio]);
        box.innerHTML = '<div class="fp-about">' + rows.map(x => `<div><i>${x[0]}</i><span>${x[1]}</span><b>${esc(x[2])}</b></div>`).join('') + '</div>'; return;
      }
      if (tab === 'friends') {
        const rr = await api('/api/user/friends?id=' + encodeURIComponent(id)); if (!$$('fpTabBody')) return; const it = (rr.ok && rr.j.items) || []; it.forEach(f => { try { people.remember(f); } catch (e) { } });
        box.innerHTML = rr.j && rr.j.hidden ? '<div class="fd-empty">🔒 قائمة الأصدقاء مخفية</div>' : it.length ? '<div class="fp-fr">' + it.map(f => `<button type="button" data-fo="${f.id}">${people.avatar(f.id, 'fp-fav', { name: f.name, gender: '' })}<b>${esc(f.name)}</b><small dir="ltr">@${esc(f.login || '')}</small></button>`).join('') + '</div>' : '<div class="fd-empty">لا أصدقاء للعرض</div>'; return;
      }
      const all = await getPosts(); if (!$$('fpTabBody')) return;
      if (tab === 'photos') { const l = all.filter(p => p.img); box.innerHTML = l.length ? '<div class="fp-grid">' + l.map(p => `<a data-ph="${esc(p.img)}"><img loading="lazy" src="${esc(p.img)}" alt=""></a>`).join('') + '</div>' : '<div class="fd-empty">🖼 لا صور بعد</div>'; return; }
      const l = tab === 'videos' ? all.filter(isVid) : all;
      box.innerHTML = l.length ? l.map(p => `<article class="fd-c fd-p"><div class="fd-top"><span class="fd-nm"><small>${ago(p.t)}${p.fl ? ' · ' + esc(p.fl) : ''}</small></span></div>${p.x ? `<p class="fd-tx${p.bg && !p.img ? ' pbg b' + p.bg : ''}">${esc(p.x)}</p>` : ''}${p.img ? `<img class="fd-pimg" loading="lazy" src="${esc(p.img)}" alt="">` : ''}<div class="fd-ft"><button type="button" class="fd-lk${p.me ? ' on' : ''}" data-fl="${p.id}">${p.me ? '❤️' : '🤍'} <b>${p.lk || ''}</b></button><span class="fp-cm">💬 ${p.cm || 0}</span></div></article>`).join('') : `<div class="fd-empty">${tab === 'videos' ? '🎬 لا فيديوهات بعد' : '📝 لا منشورات بعد'}</div>`;
    };
    d.onclick = async e => {
      const tb = e.target.closest('[data-tb]'); if (tb) return show(tb.dataset.tb);
      const fo = e.target.closest('[data-fo]'); if (fo) return open(fo.dataset.fo);
      const ph = e.target.closest('[data-ph]'); if (ph) { const z = document.createElement('div'); z.className = 'fp-zoom'; z.innerHTML = `<img src="${ph.dataset.ph}" alt="">`; z.onclick = () => z.remove(); d.appendChild(z); return; }
      const b = e.target.closest('[data-fp]'); if (!b) { const lk = e.target.closest('[data-fl]'); if (lk) likePost(lk); return; } const a = b.dataset.fp;
      if (a === 'x') return close();
      if (a === 'menu') return menu(id);
      if (a === 'chat') { close(); return friends.openChat(id); }
      if (a === 'call') { try { callUI.start(id, false); } catch (x) { } return; }
      if (a === 'edit') { close(); return window.people && people.edit ? people.edit() : go('profile'); }
      if (a === 'story') { if (st && st.story && window.friends) friends.openStory(id); else if (isMe && friends.hasStory(id)) friends.openStory(id); return; }
      if (a === 'add' || a === 'accept' || a === 'cancel') { await friends.act(a, id); return o.overlay ? open(id) : build(d, id, o); }
    };
    if (full) show(o.tab || 'photos'); else if (P.fok) show('friends');
  }
  async function likePost(b) { const r = await api('/api/posts', { act: 'like', id: b.dataset.fl }); if (r.ok) { b.classList.toggle('on', r.j.me); b.innerHTML = (r.j.me ? '❤️' : '🤍') + ' <b>' + (r.j.lk || '') + '</b>'; } }
  window.fprof = { open, menu, close, build };
})();
