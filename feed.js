/* ===================== خلاصة الرئيسية: أخبار حقيقية + فيديوهات (بدون أي رابط خارجي) ===================== */
(function () {
  'use strict';
  const $$ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  const CATS = [['all', 'الكل'], ['local', '🇮🇶 محلية'], ['sports', '⚽ رياضة'], ['tech', '💻 تقنية'], ['art', '🎭 فن'], ['comedy', '😂 ضحك'], ['cooking', '🍳 طبخ'], ['cars', '🚗 سيارات'], ['songs', '🎵 أغاني']];
  const GR = { all: [255, 122, 154], local: [60, 180, 140], sports: [70, 160, 255], tech: [150, 110, 255], art: [255, 160, 90], comedy: [255, 200, 70], cooking: [255, 110, 80], cars: [120, 130, 160], songs: [230, 100, 220] };
  const F = { cat: ls.get('fd_cat', 'all'), items: [], shown: 0, auto: ls.get('fd_auto', '1') === '1', likes: {}, busy: false, loaded: 0 };
  try { F.likes = JSON.parse(ls.get('fd_likes', '{}')) || {}; } catch (e) { }
  const ago = t => { if (!t) return ''; const m = Math.max(1, Math.round((Date.now() - t) / 60000)); if (m < 60) return 'منذ ' + m + ' د'; const h = Math.round(m / 60); if (h < 24) return 'منذ ' + h + ' س'; return 'منذ ' + Math.round(h / 24) + ' يوم'; };
  const dur = s => { s = s | 0; const m = Math.floor(s / 60), r = s % 60; return m + ':' + String(r).padStart(2, '0'); };

  /* ---------- منع أي رابط خارجي داخل التطبيق ---------- */
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href]'); if (a && /^(https?:|\/\/|intent:|market:)/i.test(a.getAttribute('href') || '')) { e.preventDefault(); e.stopPropagation(); } }, true);
  try { window.open = () => null; } catch (e) { }

  /* ---------- التكبير العرضي (مشترك مع السينما) ---------- */
  async function landscape(box) {
    if (!box) return;
    if (box.classList.contains('ls-on')) { exitLs(box); return; }
    box.classList.add('ls-on'); let native = false;
    if (!box.querySelector('.ls-x')) { const x = document.createElement('button'); x.type = 'button'; x.className = 'ls-x'; x.textContent = '✕ رجوع'; x.onclick = ev => { ev.stopPropagation(); exitLs(box); }; box.appendChild(x); }
    try { if (box.requestFullscreen) await box.requestFullscreen(); } catch (e) { }
    try { await screen.orientation.lock('landscape'); native = true; } catch (e) { }
    if (!native && innerHeight > innerWidth) box.classList.add('ls-rot');
    box.dataset.lsn = native ? '1' : '';
    const onc = () => { if (!document.fullscreenElement && box.classList.contains('ls-on')) { exitLs(box); document.removeEventListener('fullscreenchange', onc); } };
    document.addEventListener('fullscreenchange', onc);
  }
  function exitLs(box) {
    box.classList.remove('ls-on', 'ls-rot'); const lx = box.querySelector('.ls-x'); if (lx) lx.remove();
    try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { }
    try { screen.orientation.unlock(); } catch (e) { }
  }
  window.fdLandscape = landscape;

  /* ---------- الجلب ---------- */
  async function load(force) {
    if (F.busy) return; F.busy = true; paintHead();
    const box = $$('fdList'); if (box && !F.items.length) box.innerHTML = skel();
    try {
      const r = await fetch('/api/feed?cat=' + F.cat, { headers: { authorization: 'Bearer ' + getToken() } });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { F.items = []; F.err = j.error || 'net'; } else { F.items = j.items || []; F.notes = j.notes || {}; F.err = ''; }
    } catch (e) { F.items = []; F.err = 'net'; }
    F.busy = false; F.shown = 0; F.loaded = Date.now(); paintList();
  }
  const skel = () => '<div class="fd-sk"></div><div class="fd-sk"></div>';

  /* ---------- الرسم ---------- */
  function paintHead() {
    const h = $$('fdHead'); if (!h) return;
    h.innerHTML = `<div class="fd-hd"><h3>الخلاصة</h3><span><button type="button" class="fd-auto${F.auto ? ' on' : ''}" data-fd="auto">${F.auto ? '▶ تلقائي' : '⏸ يدوي'}</button><button type="button" class="fd-ref${F.busy ? ' spin' : ''}" data-fd="ref" aria-label="تحديث">⟳</button></span></div>
    <div class="fd-chips">${CATS.map(c => `<button type="button" data-fc="${c[0]}" class="${F.cat === c[0] ? 'on' : ''}">${c[1]}</button>`).join('')}</div>`;
  }
  function card(it) {
    const g = GR[it.c] || GR.all, lk = F.likes[it.id];
    const foot = `<div class="fd-ft"><button type="button" class="fd-lk${lk ? ' on' : ''}" data-lk="${it.id}">${lk ? '❤️' : '🤍'} إعجاب</button>${it.k === 'v' ? '<button type="button" data-open="' + it.id + '">⤢ فتح</button>' : '<button type="button" data-open="' + it.id + '">📖 اقرأ</button>'}</div>`;
    if (it.k === 'v') return `<article class="fd-c fd-v" data-id="${it.id}"><div class="fd-top"><span class="fd-src">▶ ${esc(it.ch)}</span><small>${ago(it.t)}</small></div><h4>${esc(it.title)}</h4><div class="fd-media" data-open="${it.id}"><img loading="lazy" src="${esc(it.thumb)}" alt=""><i class="fd-pl">▶</i><em class="fd-dur">${dur(it.d)}</em><em class="fd-mute">🔇</em></div>${foot}</article>`;
    return `<article class="fd-c fd-n" data-id="${it.id}"><div class="fd-top"><span class="fd-src">📰 ${esc(it.src || 'خبر')}</span><small>${ago(it.t)}</small></div>${it.img ? `<div class="fd-media img" data-open="${it.id}"><img loading="lazy" src="${esc(it.img)}" alt="" onerror="this.parentNode.classList.add('noimg');this.remove()"></div>` : ''}<h4 data-open="${it.id}">${esc(it.title)}</h4>${it.txt ? `<p>${esc(it.txt)}</p>` : ''}${foot}</article>`.replace('<article class="fd-c fd-n"', `<article class="fd-c fd-n${it.img ? '' : ' nopic'}" style="--g:${g.join(',')}"`);
  }
  function paintList() {
    const box = $$('fdList'); if (!box) return; paintHead();
    if (!F.items.length) {
      const msg = F.err === 'net' ? 'تعذّر الاتصال. تأكد من الإنترنت ثم حدّث.' : F.notes && F.notes.video === 'no_key' && F.cat === 'comedy' ? 'الفيديوهات تحتاج مفتاح YT_KEY في إعدادات الـ Worker.' : 'لا توجد مواد حالياً. حدّث بعد قليل.';
      box.innerHTML = `<div class="fd-empty">${msg}</div>`; return;
    }
    box.innerHTML = ''; more();
  }
  function more() {
    const box = $$('fdList'); if (!box) return; const old = $$('fdMore'); if (old) old.remove();
    const nx = F.items.slice(F.shown, F.shown + 6); F.shown += nx.length;
    box.insertAdjacentHTML('beforeend', nx.map(card).join(''));
    if (F.shown < F.items.length) { box.insertAdjacentHTML('beforeend', '<div id="fdMore" class="fd-more"></div>'); mio.observe($$('fdMore')); }
    box.querySelectorAll('.fd-v:not([data-w])').forEach(c => { c.dataset.w = 1; vio.observe(c); });
  }
  const mio = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) more(); }, { rootMargin: '600px' });

  /* ---------- تشغيل تلقائي صامت عند المرور ---------- */
  let playing = null, pt = 0;
  const embed = (vid, o) => `https://www.youtube.com/embed/${encodeURIComponent(vid)}?autoplay=1&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&hl=ar&cc_lang_pref=ar&cc_load_policy=1&fs=1${o.mute ? '&mute=1&controls=0&disablekb=1&loop=1&playlist=' + encodeURIComponent(vid) : '&controls=1'}`;
  const frame = (vid, o) => `<iframe src="${embed(vid, o)}" sandbox="allow-scripts allow-same-origin allow-presentation" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen referrerpolicy="origin" title="video"></iframe>`;
  function stopAuto() { if (playing) { const m = playing.querySelector('.fd-media'); const f = m && m.querySelector('iframe'); if (f) f.remove(); m && m.classList.remove('live'); playing = null; } clearTimeout(pt); }
  const vio = new IntersectionObserver(es => {
    for (const e of es) {
      if (e.isIntersecting && e.intersectionRatio >= .7) {
        if (!F.auto || $$('fdViewer') || !document.querySelector('#v-home.on')) continue;
        clearTimeout(pt); const c = e.target;
        pt = setTimeout(() => { if (playing === c) return; stopAuto(); const it = F.items.find(x => x.id === c.dataset.id); if (!it) return; const m = c.querySelector('.fd-media'); m.insertAdjacentHTML('beforeend', frame(it.vid, { mute: true })); m.classList.add('live'); playing = c; }, 600);
      } else if (playing === e.target) stopAuto();
    }
  }, { threshold: [0, .7] });

  /* ---------- العارض ---------- */
  function viewer(it) {
    stopAuto(); const d = document.createElement('div'); d.id = 'fdViewer';
    if (it.k === 'v') {
      d.innerHTML = `<div class="fv-bar"><button type="button" data-x aria-label="إغلاق">✕</button><b>${esc(it.ch)}</b><button type="button" data-ls aria-label="تكبير عرضي">⛶ عرضي</button></div><div class="fv-box" id="fvBox">${frame(it.vid, { mute: false })}</div><div class="fv-in"><h3>${esc(it.title)}</h3><small>${esc(it.ch)} · ${ago(it.t)}</small></div>`;
    } else {
      d.className = 'news';
      d.innerHTML = `<div class="fv-bar"><button type="button" data-x aria-label="إغلاق">✕</button><b>${esc(it.src || 'خبر')}</b><span></span></div><div class="fv-news">${it.img ? `<img src="${esc(it.img)}" alt="" onerror="this.remove()">` : ''}<h2>${esc(it.title)}</h2><small>${esc(it.src)} · ${ago(it.t)}</small>${it.txt ? `<p>${esc(it.txt)}</p>` : '<p class="muted">الملخّص غير متاح لهذا الخبر.</p>'}<button type="button" class="btn" data-lk="${it.id}">${F.likes[it.id] ? '❤️' : '🤍'} إعجاب</button></div>`;
    }
    document.body.appendChild(d); document.body.classList.add('fd-open'); requestAnimationFrame(() => d.classList.add('on'));
    d.addEventListener('click', e => {
      if (e.target.closest('[data-x]')) return closeViewer();
      if (e.target.closest('[data-ls]')) return landscape($$('fvBox'));
      const lk = e.target.closest('[data-lk]'); if (lk) { like(lk.dataset.lk); lk.textContent = (F.likes[lk.dataset.lk] ? '❤️' : '🤍') + ' إعجاب'; }
    });
  }
  function closeViewer() { const d = $$('fdViewer'); if (!d) return; const b = $$('fvBox'); if (b) exitLs(b); d.remove(); document.body.classList.remove('fd-open'); }
  function like(id) { if (F.likes[id]) delete F.likes[id]; else F.likes[id] = 1; ls.set('fd_likes', JSON.stringify(F.likes)); document.querySelectorAll('.fd-lk[data-lk="' + id + '"]').forEach(b => { b.classList.toggle('on', !!F.likes[id]); b.textContent = (F.likes[id] ? '❤️' : '🤍') + ' إعجاب'; }); }

  /* ---------- الأحداث ---------- */
  document.addEventListener('click', e => {
    const fc = e.target.closest('[data-fc]'); if (fc) { F.cat = fc.dataset.fc; ls.set('fd_cat', F.cat); stopAuto(); F.items = []; load(); return; }
    const fd = e.target.closest('[data-fd]'); if (fd) { if (fd.dataset.fd === 'ref') { stopAuto(); load(true); } else { F.auto = !F.auto; ls.set('fd_auto', F.auto ? '1' : '0'); if (!F.auto) stopAuto(); paintHead(); } return; }
    if (!e.target.closest('#feedBox')) return;
    const lk = e.target.closest('[data-lk]'); if (lk) return like(lk.dataset.lk);
    const op = e.target.closest('[data-open]'); if (op) { const it = F.items.find(x => x.id === op.dataset.open); if (it) viewer(it); }
  });
  window.addEventListener('popstate', closeViewer);

  /* ---------- تهيئة ---------- */
  const box = $$('feedBox'); if (!box) return;
  box.innerHTML = '<div id="fdHead"></div><div id="fdList"></div>'; paintHead();
  let first = true;
  const home = $$('v-home');
  function tick() { if (!document.body.classList.contains('in') && !$$('v-home').classList.contains('on')) return; if (!home.classList.contains('on')) { stopAuto(); return; } if (first) { first = false; load(); } else if (Date.now() - F.loaded > 20 * 60000 && !F.busy) load(); }
  setInterval(tick, 1500);
  window.feed = { reload: () => load(true), stop: stopAuto };
})();
