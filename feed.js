/* ===================== الخلاصة: كوميديا · فيديوهات · منشورات الأصدقاء (لا نهائية + بحث + محفوظات) ===================== */
(function () {
  'use strict';
  const $$ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  const TABS = [['mix', '✨ الكل'], ['friends', '👥 الأصدقاء'], ['videos', '🎥 فيديوهات'], ['news', '📰 أخبار'], ['series', '📺 مسلسلات'], ['comedy', '😂 كوميديا'], ['saved', '🔖 المحفوظات']];
  const TIDEAS = { videos: ['أغاني عراقية', 'طبخ', 'مباريات', 'أنمي', 'مقالب', 'سيارات'], news: ['أخبار العراق', 'أخبار رياضة', 'أخبار تقنية', 'أخبار العالم', 'الطقس'], series: ['مسلسلات كورية', 'مسلسلات تركية', 'مسلسلات عراقية', 'مسلسلات رمضان', 'أنمي مدبلج'], comedy: ['مقالب', 'ستاند اب', 'كوميديا عراقية'], friends: [], mix: [] };
    const S = { tab: (t => ['mix', 'friends', 'videos', 'news', 'series', 'comedy', 'saved'].includes(t) ? t : 'mix')(ls.get('fd_tab', 'mix')), q: '', auto: ls.get('fd_auto', '1') === '1', dub: ls.get('fd_dub', '1') === '1', saved: new Set(), likes: {}, seen: new Set(), src: {}, busy: false, gen: 0, vids: {} };
  try { S.likes = JSON.parse(ls.get('fd_likes', '{}')) || {}; } catch (e) { }
  const token = () => { try { return getToken(); } catch (e) { return ''; } };
  async function api(path, body) {
    try {
      const r = await fetch(path, { method: body ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + token(), ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
      const j = await r.json().catch(() => ({})); return { ok: r.ok, s: r.status, j };
    } catch (e) { return { ok: false, s: 0, j: {} }; }
  }
  const toast_ = m => { try { toast(m); } catch (e) { } };
  const ago = t => { if (!t) return ''; const m = Math.max(1, Math.round((Date.now() - t) / 60000)); if (m < 60) return 'منذ ' + m + ' د'; const h = Math.round(m / 60); if (h < 24) return 'منذ ' + h + ' س'; const d = Math.round(h / 24); return d < 30 ? 'منذ ' + d + ' يوم' : 'منذ ' + Math.round(d / 30) + ' شهر'; };
  const dur = s => { s = s | 0; const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(r).padStart(2, '0'); };

  /* ---------- منع أي رابط خارجي داخل التطبيق ---------- */
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href]'); if (a && /^(https?:|\/\/|intent:|market:)/i.test(a.getAttribute('href') || '')) { e.preventDefault(); e.stopPropagation(); } }, true);
  try { window.open = () => null; } catch (e) { }

  /* ---------- التكبير العرضي + الدوران التلقائي (مشترك مع السينما) ---------- */
  const mqL = matchMedia('(orientation: landscape)'), landscapeNow = () => innerWidth > innerHeight;
  function enterLs(box, forced) {
    box.classList.add('ls-on');
    if (!box.querySelector('.ls-x')) { const x = document.createElement('button'); x.type = 'button'; x.className = 'ls-x'; x.textContent = '✕ رجوع'; x.onclick = ev => { ev.stopPropagation(); box.dataset.noauto = '1'; exitLs(box); }; box.appendChild(x); }
    box.classList.toggle('ls-rot', !landscapeNow());
    if (forced) { try { if (box.requestFullscreen && !document.fullscreenElement) box.requestFullscreen().catch(() => { }); } catch (e) { } try { screen.orientation.lock('landscape').then(() => { setTimeout(() => { if (box.classList.contains('ls-on')) box.classList.toggle('ls-rot', !landscapeNow()); }, 600); }).catch(() => { }); } catch (e) { } }
  }
  function exitLs(box) {
    box.classList.remove('ls-on', 'ls-rot'); const lx = box.querySelector('.ls-x'); if (lx) lx.remove();
    try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { }
    try { screen.orientation.unlock(); } catch (e) { }
  }
  function landscape(box) { if (!box) return; if (box.classList.contains('ls-on')) { box.dataset.noauto = '1'; exitLs(box); } else { box.dataset.noauto = ''; enterLs(box, true); } }
  /* دوران الجهاز: أفقي → يكبّر تلقائياً، عمودي → يرجع */
  function autoRotate(box) {
    if (!box || box._ar) return; box._ar = true;
    const on = () => {
      if (!box.isConnected) { window.removeEventListener('resize', on); window.removeEventListener('orientationchange', on); return; }
      setTimeout(() => {
        if (landscapeNow()) { box.dataset.noauto = box.dataset.noauto === '1' && box._wasL ? '1' : ''; if (box.dataset.noauto !== '1') enterLs(box, false); else box.classList.remove('ls-rot'); box._wasL = true; }
        else { box._wasL = false; box.dataset.noauto = ''; if (box.classList.contains('ls-on') && !box.classList.contains('ls-rot') && !document.fullscreenElement) exitLs(box); else if (box.classList.contains('ls-on') && box.classList.contains('ls-rot')) { /* تكبير يدوي على جهاز عمودي: يبقى */ } else if (box.classList.contains('ls-on')) exitLs(box); }
      }, 120);
    };
    window.addEventListener('resize', on); window.addEventListener('orientationchange', on); try { screen.orientation.addEventListener('change', on); mqL.addEventListener('change', on); } catch (e) { }
    if (landscapeNow()) on();
  }
  window.fdLandscape = landscape; window.fdRotate = autoRotate;

  /* ---------- المصادر ---------- */
  const mkSrc = (name, url) => ({ name, url, buf: [], next: '', done: false, busy: false, err: '' });
  function sources() {
    const P = mkSrc('posts', n => '/api/posts?before=' + (n || ''));
    if (S.q) { const ql = S.q.toLowerCase(); P.filter = x => ((x.x || '') + ' ' + (x.name || '')).toLowerCase().includes(ql); return [P, mkSrc('search', n => `/api/feed?q=${encodeURIComponent(S.q)}&dub=${S.dub ? 1 : 0}&page=${encodeURIComponent(n)}`)]; }
    const C = mkSrc('comedy', n => '/api/feed?mode=comedy&page=' + encodeURIComponent(n)), V = mkSrc('videos', n => '/api/feed?mode=videos&page=' + encodeURIComponent(n));
    const N = mkSrc('news', n => `/api/feed?q=${encodeURIComponent('أخبار العراق اليوم عاجل')}&dub=0&page=${encodeURIComponent(n)}`), T = mkSrc('series', n => `/api/feed?q=${encodeURIComponent('مسلسلات عربية ومدبلجة جديدة حلقة كاملة')}&dub=1&page=${encodeURIComponent(n)}`);
    if (S.tab === 'mix') {
      const pick = a => a[Math.floor(Math.random() * a.length)];
      const NQ = ['أخبار العراق اليوم عاجل', 'أخبار العالم الآن', 'أخبار رياضة اليوم', 'أخبار تقنية جديدة', 'نشرة الأخبار'], TQ = ['مسلسلات عربية حلقة كاملة', 'مسلسلات تركية مدبلجة', 'مسلسلات كورية مترجمة', 'مسلسلات عراقية', 'أنمي مدبلج حلقة'];
      const N2 = mkSrc('news', n => `/api/feed?q=${encodeURIComponent(pick(NQ))}&dub=0&page=${encodeURIComponent(n)}`), T2 = mkSrc('series', n => `/api/feed?q=${encodeURIComponent(pick(TQ))}&dub=1&page=${encodeURIComponent(n)}`);
      return [P, N2, T2, V];
    }
    return { friends: [P], videos: [V], news: [N], series: [T], comedy: [C] }[S.tab] || [];
  }
  function pull(src) {
    if (src.done) return Promise.resolve(); if (src.p) return src.p;
    src.p = (async () => {
      const r = await api(src.url(src.next));
      if (!r.ok) { src.err = r.s === 429 ? 'quota' : 'net'; src.done = true; return; }
      if (r.j.notes && r.j.notes.video === 'no_key') { src.err = 'nokey'; src.done = true; return; }
      const its = (r.j.items || []).filter(x => !S.seen.has(x.id) && (!src.filter || src.filter(x)));
      src.buf.push(...its); src.next = r.j.next || ''; if (!src.next) src.done = true; else if (!its.length && src.filter) { src.skip = (src.skip || 0) + 1; if (src.skip > 6) src.done = true; }
    })().finally(() => { src.p = null; });
    return src.p;
  }
  let rr = 0;
  async function fill(n) {
    if (S.busy) return; S.busy = true; const gen = S.gen; const box = $$('fdList'); if (!box) { S.busy = false; return; }
    let added = 0, guard = 0;
    while (added < n && guard++ < 40) {
      const ss = S.src.list || []; const live = ss.filter(s => s.buf.length || !s.done); if (!live.length) break;
      const s = live[rr++ % live.length];
      if (!s.buf.length) { await pull(s); if (gen !== S.gen) { S.busy = false; return; } if (!s.buf.length) continue; }
      const it = s.buf.shift(); if (S.seen.has(it.id)) continue; S.seen.add(it.id); S.vids[it.id] = it;
      box.insertAdjacentHTML('beforeend', card(it)); added++;
      for (const o of ss) if (o !== s && !o.buf.length && !o.done) pull(o);
    }
    S.busy = false; if (gen !== S.gen) return;
    const old = $$('fdMore'); if (old) old.remove();
    const ss = S.src.list || [], more = ss.some(s => s.buf.length || !s.done);
    if (more) { box.insertAdjacentHTML('beforeend', '<div id="fdMore" class="fd-more"><span class="fd-dots"><i></i><i></i><i></i></span></div>'); mio.observe($$('fdMore')); }
    else if (!box.children.length) box.innerHTML = `<div class="fd-empty">${msgEmpty(ss)}</div>`;
    else box.insertAdjacentHTML('beforeend', `<div class="fd-end">وصلت للنهاية 🎬<button type="button" data-fd="ref">تحديث</button></div>`);
    box.querySelectorAll('.fd-v:not([data-w])').forEach(c => { c.dataset.w = 1; vio.observe(c); });
  }
  function msgEmpty(ss) {
    const e = (ss.find(s => s.err) || {}).err;
    if (e === 'nokey') return 'الفيديوهات تحتاج مفتاح YT_KEY في إعدادات الـ Worker.';
    if (e === 'quota') return 'انتهت حصة يوتيوب اليومية. جرّب غداً أو شاهد المنشورات.';
    if (e === 'net') return 'تعذّر الاتصال. تأكد من الإنترنت ثم حدّث.';
    return S.q ? 'لا توجد نتائج لهذا البحث. جرّب كلمات أخرى.' : S.tab === 'friends' ? 'لا منشورات بعد. انشر شيئاً أو أضف أصدقاء 👥' : 'لا توجد مواد حالياً. حدّث بعد قليل.';
  }
  const mio = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) fill(6); }, { rootMargin: '900px' });

  /* ---------- الرسم ---------- */
  function paintHead() {
    const h = $$('fdHead'); if (!h) return;
    const ideas = S.q ? '' : (TIDEAS[S.tab] || []).length ? '<div class="fd-idea">' + TIDEAS[S.tab].map(i => `<button type="button" data-idea="${esc(i)}">${esc(i)}</button>`).join('') + '</div>' : '';
    const sub = S.q ? `<div class="fd-sub q4-qf"><span>نتائج «${esc(S.q)}»</span>${[['all', 'الكل'], ['people', '👥 أشخاص'], ['posts', '📝 منشورات'], ['vids', '🎬 فيديوهات']].map(c => `<button type="button" data-qf="${c[0]}" class="${(S.qf || 'all') === c[0] ? 'on' : ''}">${c[1]}</button>`).join('')}<button type="button" data-fd="dub" class="${S.dub ? 'on' : ''}">🗣 معرّب</button><button type="button" data-fd="clr">✕ مسح</button></div>` : `<div class="fd-chips">${TABS.map(c => `<button type="button" data-fc="${c[0]}" class="${!S.q && S.tab === c[0] ? 'on' : ''}">${c[1]}</button>`).join('')}</div>`;
    const home = !S.q && (S.tab === 'friends' || S.tab === 'mix');
    h.innerHTML = `<div class="fd-stick"><form class="fd-sr q4-sr" id="fdForm"><span class="q4-si">🔍</span><input id="fdQ" type="search" enterkeyhint="search" placeholder="ابحث عن صديق، منشور، مسلسل، فيديو…" value="${esc(S.q)}" autocomplete="off"><button type="submit" aria-label="بحث">بحث</button></form>${sub}</div>
    ${home ? '<div class="st-bar hm q4-st" id="hmStories"></div>' : ''}${home ? '<button type="button" class="fd-comp q2-comp q4-comp" data-fd="new"><span class="fd-cav" id="fdCav"></span><span>بماذا تفكر؟ شارك أصدقاءك…</span><i>✍️ 📷</i></button>' : ''}${ideas}`;
    { const fb = $$('feedBox'); if (fb) fb.dataset.qf = S.q ? (S.qf || 'all') : 'all'; }
    const cv = $$('fdCav'); try { if (cv && window.people && people.me) cv.innerHTML = people.avatar(people.me().id, 'pav'); } catch (e) { }
    try { window.friends && friends.paintStories && friends.paintStories(); } catch (e) { }
  }
  function foot(it) {
    const sv = S.saved.has(it.id);
    if (it.k === 'p') return `<div class="fd-ft"><button type="button" class="fd-lk${it.me ? ' on' : ''}" data-plk="${it.id}">${it.me ? '❤️' : '🤍'} <b>${it.lk || ''}</b></button><button type="button" data-cm="${it.id}">💬 <b>${it.cm || ''}</b></button><button type="button" class="fd-sv${sv ? ' on' : ''}" data-sv="${it.id}">${sv ? '🔖' : '📑'}</button>${it.mine ? `<button type="button" data-pdel="${it.id}">🗑</button>` : `<button type="button" data-q2rep="post:${it.id}" aria-label="إبلاغ">🚩</button>`}</div>`;
    const lk = S.likes[it.id];
    return `<div class="fd-ft"><button type="button" class="fd-lk${lk ? ' on' : ''}" data-lk="${it.id}">${lk ? '❤️' : '🤍'} إعجاب</button><button type="button" data-open="${it.id}">⤢ فتح</button><button type="button" class="fd-sv${sv ? ' on' : ''}" data-sv="${it.id}">${sv ? '🔖 محفوظ' : '📑 حفظ'}</button></div>`;
  }
  function card(it) {
    if (it.k === 'v') return `<article class="fd-c fd-v" data-id="${it.id}"><div class="fd-top"><span class="fd-cav">${esc((it.ch || '▶').trim().charAt(0))}</span><span class="fd-nm"><b>${esc(it.ch)}</b><small>${ago(it.t)}</small></span></div><h4>${esc(it.title)}</h4><div class="fd-media" data-open="${it.id}"><img loading="lazy" src="${esc(it.thumb)}" alt=""><i class="fd-pl">▶</i><em class="fd-dur">${dur(it.d)}</em><em class="fd-mute">🔇</em></div>${foot(it)}</article>`;
    let av = ''; try { av = window.people && people.avatar ? people.avatar(it.uid, 'pav') : ''; } catch (e) { }
    return `<article class="fd-c fd-p" data-id="${it.id}"><div class="fd-top"><span class="fd-cav">${av || esc((it.name || '؟').charAt(0))}</span><span class="fd-nm"><b>${esc(it.name)}</b><small>${ago(it.t)}${it.fl ? ' · ' + esc(it.fl) : ' · ✍️ منشور'}</small></span></div>${it.x ? `<p class="fd-tx${it.bg && !it.img ? ' pbg b' + it.bg : ''}">${esc(it.x)}</p>` : ''}${it.img ? `<img class="fd-pimg" loading="lazy" src="${esc(it.img)}" alt="" data-zoom="1">` : ''}${foot(it)}</article>`;
  }

  /* ---------- تشغيل تلقائي صامت عند المرور ---------- */
  let playing = null, pt = 0;
  const embed = (vid, o) => `https://www.youtube.com/embed/${encodeURIComponent(vid)}?autoplay=1&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&hl=ar&cc_lang_pref=ar&cc_load_policy=1&fs=1${o.mute ? '&mute=1&controls=0&disablekb=1&loop=1&playlist=' + encodeURIComponent(vid) : '&controls=1'}`;
  const frame = (vid, o) => `<iframe src="${embed(vid, o)}" sandbox="allow-scripts allow-same-origin allow-presentation" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen referrerpolicy="origin" title="video"></iframe>`;
  function stopAuto() { if (playing) { const m = playing.querySelector('.fd-media'); const f = m && m.querySelector('iframe'); if (f) f.remove(); m && m.classList.remove('live'); playing = null; } clearTimeout(pt); }
  const vio = new IntersectionObserver(es => {
    for (const e of es) {
      if (e.isIntersecting && e.intersectionRatio >= .7) {
        if (!S.auto || $$('fdViewer') || !document.querySelector('#v-home.on')) continue;
        clearTimeout(pt); const c = e.target;
        pt = setTimeout(() => { if (playing === c) return; stopAuto(); const it = S.vids[c.dataset.id]; if (!it) return; const m = c.querySelector('.fd-media'); m.insertAdjacentHTML('beforeend', frame(it.vid, { mute: true })); m.classList.add('live'); playing = c; }, 600);
      } else if (playing === e.target) stopAuto();
    }
  }, { threshold: [0, .7] });

  /* ---------- نوافذ ---------- */
  function sheet(html, onmount) {
    const old = $$('fdSheet'); if (old) old.remove();
    const d = document.createElement('div'); d.id = 'fdSheet'; d.innerHTML = `<div class="fs-bg"></div><div class="fs-box glass">${html}</div>`; document.body.appendChild(d);
    requestAnimationFrame(() => d.classList.add('on')); d.querySelector('.fs-bg').onclick = () => d.remove();
    if (onmount) onmount(d); return d;
  }
  function viewer(it) {
    stopAuto(); const d = document.createElement('div'); d.id = 'fdViewer';
    d.innerHTML = `<div class="fv-bar"><button type="button" data-x aria-label="إغلاق">✕</button><b>${esc(it.ch)}</b><button type="button" data-ls aria-label="تكبير عرضي">⛶ عرضي</button></div><div class="fv-box" id="fvBox">${frame(it.vid, { mute: false })}</div><div class="fv-in"><h3>${esc(it.title)}</h3><small>${esc(it.ch)} · ${ago(it.t)}</small></div>`;
    document.body.appendChild(d); document.body.classList.add('fd-open'); requestAnimationFrame(() => d.classList.add('on')); autoRotate($$('fvBox'));
    d.addEventListener('click', e => { if (e.target.closest('[data-x]')) return closeViewer(); if (e.target.closest('[data-ls]')) return landscape($$('fvBox')); });
  }
  function closeViewer() { const d = $$('fdViewer'); if (!d) return; const b = $$('fvBox'); if (b) exitLs(b); d.remove(); document.body.classList.remove('fd-open'); }
  window.addEventListener('popstate', closeViewer);

  /* ---------- كتابة منشور ---------- */
  function compress(file) {
    return new Promise(res => {
      const im = new Image(), u = URL.createObjectURL(file);
      im.onload = () => { for (const mx of [900, 720, 560]) { const k = Math.min(1, mx / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); const o = c.toDataURL('image/jpeg', .72); if (o.length < 400000) { URL.revokeObjectURL(u); return res(o); } } URL.revokeObjectURL(u); res(''); };
      im.onerror = () => res(''); im.src = u;
    });
  }
  const PBG = ['', 'linear-gradient(135deg,#ff8fb8,#8a5cff)', 'linear-gradient(135deg,#ffb066,#ff5f8f)', 'linear-gradient(135deg,#4fd1c5,#4a6cf7)', 'linear-gradient(135deg,#1f1147,#6d3cff)', 'linear-gradient(135deg,#f6d365,#fda085)', 'linear-gradient(135deg,#0f2027,#2c5364)', 'linear-gradient(135deg,#7be08f,#2fb4a5)'];
  const FEEL = ['😊 سعيد', '😍 مغرم', '😎 رايق', '🤩 متحمس', '🥳 أحتفل', '😴 تعبان', '🤔 أفكر', '😢 حزين'];
  function newPost() {
    let img = '', bg = 0, fl = ''; const me = (window.people && people.me && people.me()) || {};
    sheet(`<div class="np-h"><span class="np-av">${(() => { try { return people.avatar(me.id, 'pav'); } catch (e) { return ''; } })()}</span><span><b>${esc(me.name || '')}</b><small>👥 يراه أصدقاؤك فقط</small></span><button type="button" class="np-x" data-npx aria-label="إغلاق">✕</button></div>
      <div class="np-box" id="npBox"><textarea id="npTx" maxlength="1000" rows="4" placeholder="بماذا تفكر؟"></textarea></div><img id="npImg" class="fd-pimg" style="display:none" alt="">
      <div class="np-meta"><span id="npCnt">0/1000</span><span id="npFl"></span></div>
      <div class="np-bgs" id="npBgs">${PBG.map((g, i) => `<button type="button" data-bg="${i}" class="${i ? '' : 'on'}" style="${g ? 'background:' + g : ''}">${i ? '' : 'Aa'}</button>`).join('')}</div>
      <div class="pf-chs" id="npFeel">${FEEL.map(f => `<button type="button" data-fl="${esc(f)}">${f}</button>`).join('')}</div>
      <div class="fd-np"><button type="button" class="btn ghost sm" id="npPick">🖼 صورة</button><button type="button" class="btn ghost sm" id="npRm" style="display:none">✕ إزالة الصورة</button><input type="file" id="npFile" accept="image/*" hidden><button type="button" class="btn" id="npGo">نشر</button></div>`, d => {
      const box = $$('npBox'), tx = $$('npTx'); const paintBg = () => { box.style.background = bg && !img ? PBG[bg] : ''; box.classList.toggle('pbg', !!bg && !img); };
      tx.oninput = () => { $$('npCnt').textContent = tx.value.length + '/1000'; tx.style.height = 'auto'; tx.style.height = Math.min(220, tx.scrollHeight) + 'px'; };
      d.querySelector('[data-npx]').onclick = () => d.remove();
      $$('npBgs').onclick = e => { const b = e.target.closest('[data-bg]'); if (!b) return; bg = +b.dataset.bg; $$('npBgs').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); paintBg(); };
      $$('npFeel').onclick = e => { const b = e.target.closest('[data-fl]'); if (!b) return; fl = fl === b.dataset.fl ? '' : b.dataset.fl; $$('npFeel').querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.fl === fl)); $$('npFl').textContent = fl ? 'يشعر ' + fl : ''; };
      $$('npPick').onclick = () => $$('npFile').click();
      $$('npRm').onclick = () => { img = ''; $$('npImg').style.display = 'none'; $$('npRm').style.display = 'none'; paintBg(); };
      $$('npFile').onchange = async () => { const f = $$('npFile').files[0]; if (!f) return; const o = await compress(f); if (!o) return toast_('تعذّر استخدام الصورة'); img = o; const el = $$('npImg'); el.src = o; el.style.display = 'block'; $$('npRm').style.display = ''; paintBg(); };
      $$('npGo').onclick = async () => {
        const x = tx.value.trim(); if (!x && !img) return toast_('اكتب شيئاً أو أضف صورة'); $$('npGo').disabled = true;
        const r = await api('/api/posts', { act: 'create', x, img, bg: img ? 0 : bg, fl: fl ? 'يشعر ' + fl : '' }); if (!r.ok) { $$('npGo').disabled = false; return toast_('تعذّر النشر'); }
        d.remove(); toast_('تم النشر ✅'); S.seen.add(r.j.item.id); S.vids[r.j.item.id] = r.j.item;
        if (!S.q && S.tab === 'friends') { const list = $$('fdList'); if (list) { const e0 = list.querySelector('.fd-empty'); if (e0) e0.remove(); list.insertAdjacentHTML('afterbegin', card(r.j.item)); } }
      };
      setTimeout(() => tx.focus(), 250);
    });
  }
  async function comments(id) {
    const r = await api('/api/posts', { act: 'comments', id });
    const list = (r.j.items || []).map(c => `<div class="fd-cmr"><b>${esc(c.name)}</b><span>${esc(c.x)}</span><small>${ago(c.t)}</small></div>`).join('') || '<div class="fd-empty s">لا تعليقات بعد.</div>';
    sheet(`<h3>💬 التعليقات</h3><div class="fd-cml" id="cmL">${list}</div><form class="fd-sr" id="cmF"><input id="cmIn" maxlength="300" placeholder="اكتب تعليقاً…" autocomplete="off"><button type="submit">➤</button></form>`, d => {
      $$('cmF').onsubmit = async e => { e.preventDefault(); const x = $$('cmIn').value.trim(); if (!x) return; $$('cmIn').value = ''; const rr = await api('/api/posts', { act: 'comment', id, x }); if (!rr.ok) return toast_('تعذّر التعليق'); d.remove(); const it = S.vids[id]; if (it) it.cm = rr.j.cm; const b = document.querySelector(`[data-cm="${id}"] b`); if (b) b.textContent = rr.j.cm; comments(id); };
    });
  }

  /* ---------- حفظ / إعجاب ---------- */
  async function toggleSave(id) {
    const it = S.vids[id]; if (!it) return; const on = !S.saved.has(id);
    if (on) S.saved.add(id); else S.saved.delete(id);
    document.querySelectorAll(`.fd-sv[data-sv="${id}"]`).forEach(b => { b.classList.toggle('on', on); b.textContent = it.k === 'p' ? (on ? '🔖' : '📑') : (on ? '🔖 محفوظ' : '📑 حفظ'); });
    const r = await api('/api/saved', on ? { act: 'add', item: it.k === 'p' ? { k: 'p', id } : { k: 'v', vid: it.vid, title: it.title, ch: it.ch, thumb: it.thumb, d: it.d, t: it.t } } : { act: 'rm', id });
    if (!r.ok) { if (on) S.saved.delete(id); else S.saved.add(id); toast_('تعذّر الحفظ'); return; }
    toast_(on ? 'تم الحفظ 🔖' : 'أُزيل من المحفوظات');
    if (!on && S.tab === 'saved' && !S.q) { const c = document.querySelector(`.fd-c[data-id="${id}"]`); if (c) c.remove(); if (!$$('fdList').children.length) $$('fdList').innerHTML = '<div class="fd-empty">لا محفوظات بعد. اضغط 📑 تحت أي فيديو أو منشور.</div>'; }
  }
  function likeVid(id) { if (S.likes[id]) delete S.likes[id]; else S.likes[id] = 1; ls.set('fd_likes', JSON.stringify(S.likes)); document.querySelectorAll(`.fd-lk[data-lk="${id}"]`).forEach(b => { b.classList.toggle('on', !!S.likes[id]); b.textContent = (S.likes[id] ? '❤️' : '🤍') + ' إعجاب'; }); }
  async function likePost(id) {
    const r = await api('/api/posts', { act: 'like', id }); if (!r.ok) return toast_('تعذّر الإعجاب');
    document.querySelectorAll(`[data-plk="${id}"]`).forEach(b => { b.classList.toggle('on', r.j.me); b.innerHTML = (r.j.me ? '❤️' : '🤍') + ' <b>' + (r.j.lk || '') + '</b>'; });
  }

  /* ---------- البحث عن أشخاص ---------- */
  let spGen = 0;
  async function searchPeople() {
    const box = $$('fdPeople'); if (!box) return; const g = ++spGen; const q = S.q.replace(/^@/, '').trim();
    if (!q) { box.innerHTML = ''; return; }
    const fl = ((window.friends && friends.list()) || []).filter(f => (f.name || '').toLowerCase().includes(q.toLowerCase()) || (f.login || '').toLowerCase().includes(q.toLowerCase()));
    const row = (u, tag) => `<button type="button" class="fd-ppl" data-fprof="${u.id}"><span class="fd-cav">${(() => { try { return people.avatar(u.id, 'pav', u); } catch (e) { return ''; } })()}</span><span class="fd-nm"><b>${esc(u.name)}</b><small>@${esc(u.login || '')}</small></span><em>${tag}</em></button>`;
    const fx = window.q2 ? await q2.founderRow() : ''; if (g !== spGen) return;
    const draw = rest => { if (g !== spGen) return; const seen = new Set(fl.map(f => f.id)); const more = (rest || []).filter(u => !seen.has(u.id)); const fid = window.q2 ? q2.founderId() : ''; const all = fl.filter(f => f.id !== fid).map(f => row(f, '✓ صديق')).concat(more.filter(u => u.id !== fid).map(u => row(u, u.rel === 'out' ? 'تم الإرسال' : u.rel === 'in' ? 'طلب وارد' : '➕ إضافة'))); box.innerHTML = fx + (all.length ? `<div class="fd-pplh">👤 الأشخاص</div>${all.join('')}` : ''); };
    draw([]);
    if (q.length >= 2) { const r = await api('/api/users/search?q=' + encodeURIComponent(q)); if (r.ok && r.j && r.j.users) draw(r.j.users); }
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-fprof]'); if (b && window.fprof) fprof.open(b.dataset.fprof); });

  /* ---------- التحميل ---------- */
  async function reload() {
    stopAuto(); S.gen++; S.busy = false; S.seen = new Set(); S.vids = {}; rr = 0; paintHead();
    const list = $$('fdList'); if (!list) return;
    if (!S.q && S.tab === 'saved') {
      list.innerHTML = '<div class="fd-sk"></div>'; const r = await api('/api/saved'); list.innerHTML = '';
      const its = r.j.items || []; if (!its.length) { list.innerHTML = '<div class="fd-empty">لا محفوظات بعد. اضغط 📑 تحت أي فيديو أو منشور لحفظه.</div>'; return; }
      its.forEach(it => { S.seen.add(it.id); S.vids[it.id] = it; S.saved.add(it.id); list.insertAdjacentHTML('beforeend', card(it)); });
      list.querySelectorAll('.fd-v').forEach(c => { c.dataset.w = 1; vio.observe(c); }); return;
    }
    searchPeople(); list.innerHTML = '<div class="fd-sk"></div><div class="fd-sk"></div>'; S.src = { list: sources() };
    list.innerHTML = ''; await fill(6);
  }

  /* ---------- الأحداث ---------- */
  document.addEventListener('submit', e => { if (e.target.id === 'fdForm') { e.preventDefault(); const q = ($$('fdQ').value || '').trim(); S.q = q.slice(0, 80); S.qf = 'all'; reload(); } });
  document.addEventListener('click', e => {
    const sc = e.target.closest('#hmStories [data-story]'); if (sc && window.friends) { sc.dataset.story === 'add' ? friends.addStory() : friends.openStory(sc.dataset.story); return; }
    const qf = e.target.closest('.q4-qf [data-qf]'); if (qf) { S.qf = qf.dataset.qf; paintHead(); return; }
    const fc = e.target.closest('[data-fc]'); if (fc) { S.tab = fc.dataset.fc; ls.set('fd_tab', S.tab); S.q = ''; reload(); return; }
    const id_ = e.target.closest('[data-idea]'); if (id_) { S.q = id_.dataset.idea; reload(); return; }
    const fd = e.target.closest('[data-fd]');
    if (fd) { const a = fd.dataset.fd; if (a === 'ref') reload(); else if (a === 'auto') { S.auto = !S.auto; ls.set('fd_auto', S.auto ? '1' : '0'); if (!S.auto) stopAuto(); paintHead(); } else if (a === 'dub') { S.dub = !S.dub; ls.set('fd_dub', S.dub ? '1' : '0'); reload(); } else if (a === 'clr') { S.q = ''; reload(); } else if (a === 'new') newPost(); return; }
    if (!e.target.closest('#feedBox')) return;
    let b;
    if ((b = e.target.closest('[data-lk]'))) return likeVid(b.dataset.lk);
    if ((b = e.target.closest('[data-plk]'))) return likePost(b.dataset.plk);
    if ((b = e.target.closest('[data-sv]'))) return toggleSave(b.dataset.sv);
    if ((b = e.target.closest('[data-cm]'))) return comments(b.dataset.cm);
    if ((b = e.target.closest('[data-pdel]'))) { if (confirm('حذف المنشور؟')) api('/api/posts', { act: 'del', id: b.dataset.pdel }).then(r => { if (r.ok) { const c = document.querySelector(`.fd-c[data-id="${b.dataset.pdel}"]`); if (c) c.remove(); } else toast_('تعذّر الحذف'); }); return; }
    if ((b = e.target.closest('[data-zoom]'))) { sheet(`<img class="fd-zoom" src="${esc(b.src)}" alt="">`); return; }
    if ((b = e.target.closest('[data-open]'))) { const it = S.vids[b.dataset.open]; if (it && it.k === 'v') viewer(it); }
  });

  /* ---------- تهيئة ---------- */
  const box = $$('feedBox'); if (!box) return;
  box.innerHTML = '<div id="fdHead"></div><div id="fdPeople"></div><div id="fdList"></div>'; paintHead();
  let first = true, last = 0, lastSt = 0; const home = $$('v-home');
  async function init() { const r = await api('/api/saved'); (r.j.items || []).forEach(x => S.saved.add(x.id)); reload(); last = Date.now(); }
  function tick() { if (!home.classList.contains('on')) { stopAuto(); return; } if (!document.body.classList.contains('in')) return; if (first) { first = false; init(); } if (Date.now() - lastSt > 45000) { lastSt = Date.now(); try { window.friends && friends.loadStories(); } catch (e) { } } }
  setInterval(tick, 1200);
  window.feed = { reload, stop: stopAuto, home() { if (S.tab === 'saved' || S.q || true) { S.q = ''; if (S.tab !== 'mix') { S.tab = 'mix'; ls.set('fd_tab', 'mix'); } } reload(); last = Date.now(); } };
})();
