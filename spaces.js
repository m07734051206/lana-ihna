/* ===================== مشاركة المساحات بين الأصدقاء (عرض فقط) ===================== */
(function () {
  'use strict';
  const $$ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const H = () => ({ authorization: 'Bearer ' + getToken(), 'content-type': 'application/json' });
  async function api(p, body) { try { const r = await fetch(p, body ? { method: 'POST', headers: H(), body: JSON.stringify(body) } : { headers: H() }); let j = null; try { j = await r.json(); } catch (e) { } return { ok: r.ok, j }; } catch (e) { return { ok: false, j: null }; } }
  const SEC = [['songs', '🎵', 'الأغاني'], ['garden', '🌱', 'الحديقة']];
  const S = { out: {}, inn: [] };
  async function load() { const r = await api('/api/share'); if (r.ok) { S.out = r.j.out || {}; S.inn = (r.j.in || []).map(u => ({ ...u, sections: u.sections.filter(x => SEC.some(z => z[0] === x)) })).filter(u => u.sections.length); } paint(); }
  function paint() {
    const b = $$('frSpaces'); if (!b) return;
    b.innerHTML = S.inn.length ? '<div class="fr-sec">🗂 مساحات شاركها أصدقاؤك معك</div>' + S.inn.map(u => `<button type="button" class="fr-row" data-space="${u.id}"><span class="fr-avw">${people.avatar(u.id, 'fr-av')}</span><span class="fr-t"><b>${esc(u.name)}</b><small>${u.sections.map(x => (SEC.find(s => s[0] === x) || [0, '', x])[2]).join(' · ')}</small></span><span class="fr-m">عرض ›</span></button>`).join('') : '';
  }
  function shareSheet(id) {
    const name = (friends.list().find(f => f.id === id) || {}).name || '', cur = new Set(S.out[id] || []);
    const d = document.createElement('div'); d.id = 'frSheet';
    d.innerHTML = `<div class="fs-bg"></div><div class="fs-box glass"><h3>مساحتي لـ ${esc(name)}</h3><small class="fs-sub">اختر ما يستطيع ${esc(name)} رؤيته (عرض فقط، ولا يستطيع التعديل). تُلغي المشاركة متى شئت.</small><div class="sp-list">${SEC.map(s => `<button type="button" class="sp-it${cur.has(s[0]) ? ' on' : ''}" data-s="${s[0]}"><span>${s[1]}</span><b>${s[2]}</b><i>${cur.has(s[0]) ? '✓' : ''}</i></button>`).join('')}</div><button type="button" class="btn" id="spSave">حفظ</button><button type="button" class="btn ghost" id="spX">إغلاق</button></div>`;
    document.body.appendChild(d); requestAnimationFrame(() => d.classList.add('on')); const close = () => d.remove();
    d.querySelector('.fs-bg').onclick = close; d.querySelector('#spX').onclick = close;
    d.querySelector('.sp-list').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; const k = b.dataset.s; cur.has(k) ? cur.delete(k) : cur.add(k); b.classList.toggle('on', cur.has(k)); b.querySelector('i').textContent = cur.has(k) ? '✓' : ''; };
    d.querySelector('#spSave').onclick = async () => { const r = await api('/api/share', { to: id, sections: [...cur] }); if (r.ok) { S.out[id] = r.j.sections; toast(r.j.sections.length ? 'تمت المشاركة ✅' : 'أُلغيت المشاركة'); close(); } else toast('تعذّرت المشاركة'); };
  }
  /* ---------- عرض مساحة صديق ---------- */
  const urls = [];
  async function photo(u, k) { try { const r = await fetch('/api/space/blob?sec=album&u=' + u + '&k=' + encodeURIComponent(k), { headers: { authorization: 'Bearer ' + getToken() } }); if (!r.ok) return null; const v = await window.lanaBlobs.unpack(await r.blob()); const bl = v && v.blob; if (!bl) return null; const url = URL.createObjectURL(bl); urls.push(url); return { url, at: v.at }; } catch (e) { return null; } }
  function view(uid) {
    const o = S.inn.find(x => x.id === uid); if (!o) return;
    const d = document.createElement('div'); d.id = 'spView'; let tab = o.sections[0];
    d.innerHTML = `<div class="sv2-bar"><button type="button" class="btn ghost sm" id="svBack">✕</button><b>مساحة ${esc(o.name)}</b></div><div class="fr-tabs sm sv2-tabs" id="svTabs" style="grid-template-columns:repeat(${o.sections.length},1fr)">${o.sections.map(x => { const s = SEC.find(z => z[0] === x); return `<button type="button" data-t="${x}">${s[1]} ${s[2]}</button>`; }).join('')}</div><div id="svBody" class="sv2-body"></div>`;
    document.body.appendChild(d); document.body.classList.add('cm-playing');
    const close = () => { d.remove(); document.body.classList.remove('cm-playing'); urls.splice(0).forEach(u => URL.revokeObjectURL(u)); };
    d.querySelector('#svBack').onclick = close;
    const show = async () => {
      d.querySelectorAll('#svTabs button').forEach(b => b.classList.toggle('on', b.dataset.t === tab)); const box = $$('svBody'); box.innerHTML = '<div class="cm-load">جارِ التحميل…</div>';
      const r = await api('/api/space?u=' + uid + '&sec=' + tab); if (!r.ok) { box.innerHTML = '<div class="cm-load">لم تعد هذه المساحة مشتركة معك.</div>'; return; }
      const j = r.j;
      if (tab === 'album') { if (!j.items.length) { box.innerHTML = '<div class="cm-load">الألبوم فارغ</div>'; return; } box.innerHTML = `<div class="sp-grid">${j.items.map((it, i) => `<span class="sp-ph" data-k="${esc(it.k)}"></span>`).join('')}</div>`; const cells = [...box.querySelectorAll('.sp-ph')]; let n = 0; const run = async () => { while (n < cells.length) { const c = cells[n++]; const p = await photo(uid, c.dataset.k); if (!d.isConnected) return; if (p) { c.innerHTML = `<img src="${p.url}" alt="">`; c.dataset.u = p.url; } else c.textContent = '🖼'; } }; run(); run(); run(); box.onclick = e => { const c = e.target.closest('.sp-ph[data-u]'); if (c) { const lb = document.createElement('div'); lb.className = 'sp-lb'; lb.innerHTML = `<img src="${c.dataset.u}" alt="">`; lb.onclick = () => lb.remove(); d.appendChild(lb); } }; }
      else if (tab === 'songs') box.innerHTML = j.items.length ? j.items.map(s => `<div class="fr-row static"><span class="fr-avw">${s.art ? `<img class="fr-av" src="${esc(s.art)}" alt="">` : '<span class="pav ini gf fr-av">🎵</span>'}</span><span class="fr-t"><b>${esc(s.title)}</b><small>${esc(s.artist)}</small></span></div>`).join('') : '<div class="cm-load">لا توجد أغانٍ محفوظة</div>';
      else if (tab === 'occ') box.innerHTML = (j.birth ? `<div class="fr-row static"><span class="nt-ic">🎂</span><span class="fr-t"><b>عيد ميلاده</b><small>${esc(j.birth)}</small></span></div>` : '') + (j.items.length ? j.items.map(c => `<div class="fr-row static"><span class="nt-ic">${esc(c.icon || '🎉')}</span><span class="fr-t"><b>${esc(c.name)}</b><small>${c.d}/${c.m}${c.y ? '/' + c.y : ''}${c.yearly ? ' · سنوية' : ''}</small></span></div>`).join('') : '<div class="cm-load">لا توجد مناسبات مضافة</div>');
      else if (tab === 'garden') box.innerHTML = j.name || j.born ? `<div class="glass sp-garden"><div class="sp-gi">🌱</div><h3>${esc(j.name || 'نبتته')}</h3><div class="sp-gs"><span>🌸 ${j.flowers}<small>زهرة</small></span><span>🍎 ${j.fruits}<small>ثمرة</small></span><span>💧 ${j.waters}<small>سقاية</small></span><span>💗 ${j.hearts}<small>قلب</small></span></div></div>` : '<div class="cm-load">لم يبدأ حديقته بعد</div>';
    };
    d.querySelector('#svTabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; show(); } };
    show();
  }
  document.addEventListener('click', e => { const sh = e.target.closest('[data-share]'); if (sh) { shareSheet(sh.dataset.share); return; } const sp = e.target.closest('[data-space]'); if (sp) view(sp.dataset.space); });
  window.spaces = { load, paint, shareSheet };
})();
