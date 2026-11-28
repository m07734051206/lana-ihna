/* قمران — q6.js: أيقونات SVG مرسومة للسينما + بطاقة الدعوة في المحادثة الخاصة (window.chatInviteCard) */
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- مكتبة الأيقونات (stroke بحجم 24) ---------- */
  const P = {
    back: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    play: '<path d="M8 5.6v12.8a.6.6 0 0 0 .9.5l10.6-6.4a.6.6 0 0 0 0-1L8.9 5.1a.6.6 0 0 0-.9.5z" class="f"/>',
    pause: '<rect x="6.5" y="5" width="3.8" height="14" rx="1.3" class="f"/><rect x="13.7" y="5" width="3.8" height="14" rx="1.3" class="f"/>',
    film: '<rect x="3.5" y="4" width="17" height="16" rx="3.2"/><path d="M8 4v16M16 4v16M3.5 9h4.5M3.5 15h4.5M16 9h4.5M16 15h4.5"/>',
    users: '<circle cx="9" cy="8.5" r="3.3"/><path d="M3 19.5c.4-3.3 3-5 6-5s5.6 1.7 6 5"/><path d="M16 5.6a3.2 3.2 0 0 1 0 6M18.5 14.8c1.4.7 2.3 2 2.5 4.2"/>',
    userplus: '<circle cx="9.5" cy="8.5" r="3.4"/><path d="M3 19.5c.4-3.3 3.1-5 6.5-5s6.1 1.7 6.5 5M19 7v6M16 10h6"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>',
    micoff: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6M3.5 3.5l17 17"/>',
    cam: '<rect x="3" y="6.5" width="12.5" height="11" rx="3"/><path d="M15.5 10.6l5-3v8.8l-5-3z"/>',
    camoff: '<path d="M7 6.5h5.5a3 3 0 0 1 3 3v5M15.5 17.5H6a3 3 0 0 1-3-3v-5a3 3 0 0 1 .8-2"/><path d="M15.5 10.6l5-3v8.8l-5-3zM3.5 3.5l17 17"/>',
    chat: '<path d="M4 6.2A3.2 3.2 0 0 1 7.2 3h9.6A3.2 3.2 0 0 1 20 6.2v7.6a3.2 3.2 0 0 1-3.2 3.2H11l-4.5 3.6V17h-.3A3.2 3.2 0 0 1 4 13.8z"/><path d="M8.5 8.5h7M8.5 11.7h4.5"/>',
    mix: '<path d="M5 4v16M12 4v16M19 4v16"/><circle cx="5" cy="14" r="2.3" class="k"/><circle cx="12" cy="8" r="2.3" class="k"/><circle cx="19" cy="16" r="2.3" class="k"/>',
    expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    shrink: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
    land: '<rect x="2.5" y="7" width="19" height="10.5" rx="2.6"/><path d="M17.5 5l2.2 2M6.5 19l-2.2-2"/>',
    exit: '<path d="M10 4.5H6.5A2.5 2.5 0 0 0 4 7v10a2.5 2.5 0 0 0 2.5 2.5H10M14.5 8l4.5 4-4.5 4M19 12H9.5"/>',
    hang: '<path d="M3.5 14.6c0-2.1 4-3.6 8.5-3.6s8.5 1.5 8.5 3.6v1.5c0 .8-.7 1.3-1.4 1.2l-2.9-.5c-.6-.1-1.1-.6-1.1-1.2v-1.2c-1.3-.4-2.7-.5-3.1-.5s-1.8.1-3.1.5v1.2c0 .6-.5 1.1-1.1 1.2l-2.9.5c-.7.1-1.4-.4-1.4-1.2z" class="f"/>',
    send: '<path d="M20.5 3.5L9.8 14.2M20.5 3.5l-6.7 17-4-6.8-6.8-4z" style="transform:scaleX(-1);transform-origin:12px 12px"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    link: '<path d="M10 14a4.2 4.2 0 0 0 6 0l3-3a4.2 4.2 0 0 0-6-6l-1 1M14 10a4.2 4.2 0 0 0-6 0l-3 3a4.2 4.2 0 0 0 6 6l1-1"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>',
    star: '<path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8L3.6 9.7l5.8-.8z" class="f"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.3-4.3L4 8.5M4 4v4.5h4.5M4 13a8 8 0 0 0 14.3 4.3L20 15.5M20 20v-4.5h-4.5"/>',
    flip: '<path d="M4 8.5A8 8 0 0 1 18 6l2 2M20 4v4h-4M20 15.5A8 8 0 0 1 6 18l-2-2M4 20v-4h4"/>',
    pin: '<path d="M9 4h6l-1 5 3 3.5v1.5H7v-1.5L10 9zM12 14v6"/>',
    fold: '<path d="M9 5l7 7-7 7M20 5v14"/>',
    vol: '<path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.3 6a8.6 8.6 0 0 1 0 12"/>',
    vol1: '<path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6"/>',
    volx: '<path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4zM16 9.5l5 5M21 9.5l-5 5"/>',
    minus: '<path d="M6 12h12"/>',
    plus: '<path d="M12 6v12M6 12h12"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    queue: '<path d="M4 6.5h12M4 11.5h12M4 16.5h7M18 13.5v6M15 16.5h6"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" class="f"/>',
    door: '<path d="M6 20V5.5A1.5 1.5 0 0 1 7.5 4h9A1.5 1.5 0 0 1 18 5.5V20M4 20h16"/><circle cx="14.5" cy="12.5" r=".9" class="f"/>',
    trash: '<path d="M5 7h14M10 7V4.8h4V7M7 7l.8 12.2h8.4L17 7M10.3 10.5v5.5M13.7 10.5v5.5"/>',
    sizeS: '<rect x="8" y="8.5" width="8" height="7" rx="1.6"/>',
    sizeM: '<rect x="6" y="7" width="12" height="10" rx="2"/>',
    sizeL: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.4"/>',
    sizeF: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/><rect x="8" y="8.5" width="8" height="7" rx="1.5"/>',
    ticket: '<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h13A1.5 1.5 0 0 1 20 8.5V10a2 2 0 0 0 0 4v1.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 15.5V14a2 2 0 0 0 0-4z"/><path d="M14 7v10" stroke-dasharray="1.6 2"/>',
    game: '<rect x="3" y="7.5" width="18" height="10" rx="4.5"/><path d="M8 10.5v4M6 12.5h4"/><circle cx="15.5" cy="11.5" r=".9" class="f"/><circle cx="17.7" cy="13.5" r=".9" class="f"/>'
  };
  function sprite() {
    if (document.getElementById('q6Ic')) return; const d = document.createElement('div'); d.id = 'q6Ic'; d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    d.innerHTML = '<svg width="0" height="0" aria-hidden="true"><defs>' + Object.keys(P).map(k => `<symbol id="q6-${k}" viewBox="0 0 24 24">${P[k]}</symbol>`).join('') + '</defs></svg>';
    (document.body || document.documentElement).appendChild(d);
  }
  const q6i = (n, s, cls) => `<svg class="q6i${cls ? ' ' + cls : ''}" width="${s || 22}" height="${s || 22}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#q6-${n}"/></svg>`;
  window.q6i = q6i; sprite();

  /* ---------- بطاقة الدعوة في المحادثة الخاصة ----------
     شكل الرسالة (يُخزَّن في kv ويُرسل عبر POST /api/msg):
       { text:'🎬 دعوة لمشاهدة: العنوان',  inv:{ k:'cine'|'game', id:'<معرّف الغرفة>', ti:'<عنوان>' } }
     الواجهة: chatInviteCard.html(m, mine, time) · chatInviteCard.send(kind,id,title,toId?) · chatInviteCard.join(kind,id)
     للألعاب: يُطلق حدث 'chatinvite:join' (detail:{k,id}) على window؛ إن لم يُلغَ (preventDefault) يُفتح قسم الألعاب. */
  const token = () => { try { return getToken(); } catch (e) { return ''; } };
  const KIND = { cine: { l: 'دعوة سينما', ic: 'film', cls: 'cine', go: 'انضم' }, game: { l: 'دعوة لعبة', ic: 'game', cls: 'game', go: 'انضم' } };
  function html(m, mine, time) {
    const iv = m.inv || {}, K = KIND[iv.k] || KIND.cine, ti = iv.ti || (m.text || '').replace(/^[^:]*:\s*/, '') || '';
    return `<div class="pb-row q6-invrow ${mine ? 'me' : 'th'}" data-id="${esc(m.id)}"><div class="q6-ic ${K.cls}">
      <div class="q6-ic-h"><span class="q6-ic-i">${q6i(K.ic, 22)}</span><div><b>${esc(K.l)}</b><small>${mine ? 'أرسلتَ الدعوة' : 'تدعوك لتنضم إليها'}</small></div></div>
      <div class="q6-ic-t">${esc(ti)}</div>
      <button type="button" class="q6-ic-b" data-q6join="${esc(iv.k)}" data-id="${esc(iv.id)}">${q6i('play', 18)}<span>${mine ? 'ادخل الغرفة' : K.go}</span></button>
      <time>${esc(time || '')}</time></div></div>`;
  }
  async function send(kind, id, title, to) {
    try {
      const w = to || (window.people && people.otherId && people.otherId()) || ''; if (!id) return false;
      const r = await fetch('/api/msg', { method: 'POST', headers: { authorization: 'Bearer ' + token(), 'content-type': 'application/json' }, body: JSON.stringify({ room: 'main', to: w, text: (kind === 'game' ? '🎮 دعوة للعب: ' : '🎬 دعوة لمشاهدة: ') + String(title || '').slice(0, 80), inv: { k: kind, id: String(id), ti: String(title || '').slice(0, 80) } }) });
      return r.ok;
    } catch (e) { return false; }
  }
  function join(kind, id) {
    if (kind === 'cine') { try { window.go && go('movies'); } catch (e) { } if (window.cinema && cinema.joinRoom) return cinema.joinRoom(id); return; }
    const ev = new CustomEvent('chatinvite:join', { detail: { k: kind, id }, cancelable: true });
    if (window.dispatchEvent(ev)) { try { window.go && go('games'); } catch (e) { } }
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-q6join]'); if (!b) return; e.preventDefault(); e.stopPropagation(); join(b.dataset.q6join, b.dataset.id); }, true);
  window.chatInviteCard = { html, send, join, kinds: KIND };
})();
