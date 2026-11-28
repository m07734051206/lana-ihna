/* قمران — q8.js: شارات غير المقروء الحيّة + استئناف التطبيق من الخلفية + دعوات الألعاب في الخاص + نقر الإشعار
   يعتمد على: window.friends (counts/markKind/refresh) من friends.js، وحدث 'qnotif' الذي يُطلقه عند كل تغيّر في الإشعارات،
   وحدث 'chatinvite:join' من q6.js. لا يعدّل games.js بل يستعمل واجهته (DOM) العامة: صندوق الدعوات #gzInv. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const say = m => { try { window.toast && toast(m); } catch (e) { } };
  const curView = () => { const v = document.querySelector('.view.on'); return v ? v.id.replace(/^v-/, '') : ''; };
  const loggedIn = () => document.body.classList.contains('in');

  /* ================= 1) شارات العدد الحمراء ================= */
  let C = { all: 0, msg: 0, game: 0, cine: 0, other: 0 };
  /* [المحدّد، المفتاح في العدّاد] — الجرس والرسائل/الأصدقاء في التنقل ترسمها friends.js/people.js بأرقام حيّة */
  const TARGETS = [
    ['#nav [data-nav="games"]', 'game'],
    ['#nav [data-nav="more"]', 'cine'],
    ['[data-go="cinema"]', 'cine'],
    ['[data-go="movies"]', 'cine'],
    ['[data-q2="cinema"]', 'cine'],
    ['[data-go="games"]:not(#nav *)', 'game'],
    ['[data-q2="notifs"]', 'all'],
    ['[data-go="notifs"]:not(#bellBtn)', 'all']
  ];
  function put(el, n) {
    let b = null;
    for (const c of el.children) if (c.classList && c.classList.contains('q8-b')) { b = c; break; }
    if (!n) { if (b) b.remove(); return; }
    const t = n > 99 ? '99+' : String(n);
    if (!b) {
      b = document.createElement('i'); b.className = 'q8-b'; b.setAttribute('aria-label', t + ' غير مقروء');
      try { if (getComputedStyle(el).position === 'static') el.classList.add('q8-rel'); } catch (e) { }
      el.appendChild(b);
    }
    if (b.textContent !== t) { b.textContent = t; b.setAttribute('aria-label', t + ' غير مقروء'); }
  }
  let paintQ = 0;
  function paint() {
    paintQ = 0;
    for (const [sel, key] of TARGETS) { let list = []; try { list = document.querySelectorAll(sel); } catch (e) { } list.forEach(el => put(el, C[key] || 0)); }
  }
  const schedule = () => { if (!paintQ) paintQ = requestAnimationFrame(paint); };
  function setCounts(c) {
    if (!c) return; C = Object.assign({ all: 0, msg: 0, game: 0, cine: 0, other: 0 }, c);
    schedule(); autoRead();
  }
  window.addEventListener('qnotif', e => setCounts(e.detail));
  /* العناصر التي تُرسم لاحقاً (قائمة المزيد، القوائم المنبثقة…) تأخذ شارتها تلقائياً */
  try { new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true }); } catch (e) { }

  /* دخول صفحة الألعاب/السينما يقرأ إشعاراتها (فتختفي الشارة) */
  let rdT = 0;
  function autoRead() {
    const v = curView(), k = v === 'games' ? 'game' : v === 'movies' ? 'cine' : '';
    if (!k || !C[k] || !window.friends || !friends.markKind || document.hidden) return;
    clearTimeout(rdT); rdT = setTimeout(() => { try { friends.markKind(k); } catch (e) { } }, 400);
  }
  ['v-games', 'v-movies'].forEach(id => { const el = $(id); if (el) try { new MutationObserver(autoRead).observe(el, { attributes: true, attributeFilter: ['class'] }); } catch (e) { } });

  /* ================= 2) الاستئناف من الخلفية ================= */
  let last = 0, running = false;
  async function qResume(why, force) {
    if (document.hidden || !loggedIn()) return;
    const now = Date.now(); if (running || (!force && now - last < 2500)) return;
    running = true; last = now;
    try {
      /* فحص تحديث التطبيق (عامل الخدمة) */
      try { if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => { }); } catch (e) { }
      /* بقية الوحدات تستأنف عبر منطقها الخاص (الرسائل، المزامنة، المكالمات…) — نُطلق الحدث إن لم يكن هو المصدر */
      if (why !== 'visibilitychange') { try { const ev = new Event('visibilitychange'); ev.__q8 = 1; document.dispatchEvent(ev); } catch (e) { } }
      const jobs = [];
      /* الإشعارات + الأصدقاء + المحادثات */
      try { if (window.friends && friends.refresh) jobs.push(friends.refresh()); } catch (e) { }
      try { if (window.people && people.reload) jobs.push(people.reload()); } catch (e) { }
      await Promise.all(jobs.map(p => Promise.resolve(p).catch(() => { })));
      /* الصفحة الحالية */
      const v = curView();
      try {
        if (v === 'home') { if (typeof renderHome === 'function') renderHome(); if (window.people && people.onGo) people.onGo('home'); }
        else if (v === 'friends' || v === 'notifs' || v === 'inbox') { if (window.friends && friends.onGo) friends.onGo(v); }
        else if (v === 'games') { const r = $('gmRoot'); if (r && r.querySelector('#gzInv') && !$('gzFs') && window.games && games.render) games.render(); }
        else if (v === 'movies') { if (window.cinema && cinema.onGo) cinema.onGo('movies'); }
        else if (v === 'more') { if (typeof renderMore === 'function') renderMore(); }
      } catch (e) { }
      schedule();
    } finally { running = false; }
  }
  window.qResume = qResume;
  document.addEventListener('visibilitychange', e => { if (!e.__q8 && !document.hidden) qResume('visibilitychange'); });
  window.addEventListener('pageshow', () => qResume('pageshow'));
  window.addEventListener('focus', () => qResume('focus'));
  window.addEventListener('online', () => qResume('online', true));
  document.addEventListener('resume', () => qResume('resume', true));   // غلاف التطبيق الأصلي

  /* ================= 3) دعوة لعبة من الخاص ================= */
  function openGameInvite(id) {
    let tries = 0; const q = (window.CSS && CSS.escape) ? CSS.escape(String(id)) : String(id).replace(/[^\w-]/g, '');
    const tm = setInterval(() => {
      tries++;
      const root = $('gmRoot'), a = root && (root.querySelector('[data-inv="yes"][data-id="' + q + '"]') || root.querySelector('[data-inv="open"][data-id="' + q + '"]'));
      if (a) { clearInterval(tm); a.click(); return; }
      if (tries > 30) { clearInterval(tm); say('انتهت هذه الدعوة أو لم تعد متاحة'); }
    }, 250);
  }
  window.addEventListener('chatinvite:join', e => {
    const d = e.detail || {}; if (d.k !== 'game') return;
    e.preventDefault();
    try { window.go && go('games'); } catch (x) { }
    openGameInvite(d.id);
  });

  /* ================= 4) نقر إشعار النظام: افتح محادثة المُرسِل ================= */
  function openFrom(go, from) {
    if (go !== 'pchat' || !from) return;
    try { window.people && people.openWith && people.openWith(from); window.go && window.go('pchat'); } catch (e) { }
  }
  try {
    if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => {
      const d = e.data || {};
      if (d.push) { try { window.friends && friends.refresh(false); } catch (x) { } return; }   // وصل دفع والتطبيق مفتوح: اعرضه فوراً
      openFrom(d.go, d.from);
    });
  } catch (e) { }
  const h0 = location.hash; { const m = /go=pchat&from=([a-z0-9]+)/.exec(h0); if (m) setTimeout(() => openFrom('pchat', m[1]), 900); }

  /* أول رسم */
  const boot = () => { try { if (window.friends && friends.counts) setCounts(friends.counts()); } catch (e) { } schedule(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.q8 = { counts: () => C, resume: qResume };
})();
