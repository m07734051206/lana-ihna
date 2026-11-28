/* ===================== الأشخاص: ملف شخصي + دردشة حقيقية + إشعارات وأصوات ===================== */
(function () {
  'use strict';
  const $$ = id => document.getElementById(id);
  const hdr = () => ({ authorization: 'Bearer ' + getToken(), 'content-type': 'application/json' });
  const curV = () => { const v = document.querySelector('.view.on'); return v ? v.id.slice(2) : ''; };
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };

  async function api(path, opt) {
    try {
      const r = await fetch(path, Object.assign({ headers: hdr() }, opt || {}));
      let j = null; try { j = await r.json(); } catch (e) { }
      if (r.status === 401 && getToken()) { setToken(''); try { localStorage.removeItem('lana_me'); } catch (e) { } location.reload(); }
      return { ok: r.ok, status: r.status, j };
    } catch (e) { return { ok: false, status: 0, j: null }; }
  }
  const post = (path, body) => api(path, { method: 'POST', body: JSON.stringify(body) });

  /* ---------------- الحالة ---------------- */
  const P = { chatWith: '', me: lsGet('lana_me', null), people: lsGet('lana_people', {}), partner: lsGet('lana_partner', '') };
  const meId = () => (P.me && P.me.id) || '';
  const otherId = () => P.chatWith || P.partner || '';
  const prof = uid => P.people[uid] || (uid === meId() && P.me) || { id: uid, name: uid === 'g1' ? 'غدير' : uid === 'm1' ? 'مصطفى' : '—', photo: '', gender: '' };
  const otherName = () => otherId() ? prof(otherId()).name : 'لا يوجد شريك';
  function avatar(uid, cls, fb) {
    /* مصدر واحد للحقيقة: P.people[uid]؛ وإن أتى المستدعي بنسخة أحدث فيها صورة والمخزن بلا صورة نعتمدها ونخزّنها حتى تتطابق كل الأماكن */
    let p = P.people[uid] || (uid === meId() && P.me) || null;
    if (fb && typeof fb === 'object') {
      if (!p) p = Object.assign({ id: uid, photo: '', gender: '' }, fb);
      else if (!p.photo && fb.photo && P.people[uid]) { p = P.people[uid] = Object.assign({}, p, { photo: fb.photo, name: p.name && p.name !== '—' ? p.name : (fb.name || p.name), gender: p.gender || fb.gender || '' }); }
      else if ((!p.name || p.name === '—') && fb.name) p = Object.assign({}, p, { name: fb.name });
    }
    if (!p) p = prof(uid);
    if (p.photo) return `<img class="pav ${cls || ''}" data-u="${esc(uid)}" src="${p.photo}" alt="${esc(p.name)}">`;
    const ini = (p.name || '؟').trim().charAt(0);
    return `<span class="pav ini ${p.gender === 'm' ? 'gm' : 'gf'} ${cls || ''}" data-u="${esc(uid)}" aria-label="${esc(p.name)}">${esc(ini)}</span>`;
  }
  function syncPhotos() {
    try { document.querySelectorAll('.pav[data-u]').forEach(el => { const u = el.dataset.u, p = P.people[u] || (u === meId() && P.me); if (!p) return; const cls = [...el.classList].filter(c => !['pav', 'ini', 'gm', 'gf'].includes(c)).join(' '); const has = el.tagName === 'IMG'; if (p.photo) { if (has) { if (el.getAttribute('src') !== p.photo) el.src = p.photo; } else el.outerHTML = avatar(u, cls); } else if (has) el.outerHTML = avatar(u, cls); }); } catch (e) { }
  }
  function setMe(me) { try { window.applyIdentity && applyIdentity(me); } catch (e) { } try { if (me && window.rebuildPeople) { rebuildPeople(me, window.friends ? friends.list() : []); } } catch (e) { } if (me) { P.me = me; P.people[me.id] = Object.assign({}, P.people[me.id] || {}, me); lsSet('lana_me', me); } paintMe(); try { window.acct && acct.paint(); } catch (e) { } syncPhotos(); }
  function savePeople() { lsSet('lana_people', P.people); }
  async function loadPeople() {
    const { ok, j } = await api('/api/people');
    if (!ok || !j) return;
    if (!j.people || typeof j.people !== 'object') return;
    for (const k of Object.keys(j.people)) P.people[k] = Object.assign({}, P.people[k] || {}, j.people[k]);   /* دمج لا استبدال: كي لا تضيع صور الأصدقاء المخزّنة */
    P.partner = j.partner || ''; lsSet('lana_partner', P.partner); if (j.me && j.people[j.me]) { P.me = j.people[j.me]; lsSet('lana_me', P.me); }
    savePeople(); paintMe(); paintStatus(); syncPhotos();
  }

  /* ---------------- الصور ---------------- */
  function imgToJpeg(file, max, q, square) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file), im = new Image();
      im.onload = () => {
        let sw = im.width, sh = im.height, sx = 0, sy = 0;
        if (square) { const s = Math.min(sw, sh); sx = (sw - s) / 2; sy = (sh - s) / 2; sw = sh = s; }
        const k = Math.min(1, max / Math.max(sw, sh)), w = Math.max(1, Math.round(sw * k)), h = Math.max(1, Math.round(sh * k));
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(im, sx, sy, sw, sh, 0, 0, w, h);
        URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', q));
      };
      im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('img')); };
      im.src = url;
    });
  }
  async function fitImage(file, maxLen, startMax, square) {
    let max = startMax, q = .78, out = '';
    for (let i = 0; i < 6; i++) { out = await imgToJpeg(file, max, q, square); if (out.length <= maxLen) return out; max = Math.round(max * .82); q = Math.max(.45, q - .08); }
    return out.length <= maxLen ? out : '';
  }

  /* =====================================================================
     الإشعارات والأصوات
     ===================================================================== */
  const KINDS = {
    msg: { l: 'الرسائل', ico: '💬', sound: 'pop', vib: 'short' },
    ping: { l: 'أفكر فيك الآن', ico: '💭', sound: 'chime', vib: 'double' },
    touch: { l: 'اللمسة عن بُعد', ico: '💓', sound: 'heart', vib: 'heart' },
    call: { l: 'المكالمات', ico: '📞', sound: 'ring_modern', vib: 'long' },
    sys: { l: 'إشعارات النظام', ico: '🔔', sound: 'neon', vib: 'double' }
  };
  const VIBS = { off: ['بدون', []], short: ['قصيرة', [70]], double: ['مزدوجة', [70, 80, 70]], long: ['طويلة', [420]], heart: ['نبض قلب', [90, 70, 90, 420, 90, 70, 90]], rapid: ['متتابعة', [40, 40, 40, 40, 40, 40, 40, 200, 160]] };
  let AC = null;
  function ac() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (AC.state === 'suspended') AC.resume().catch(() => { });
    return AC;
  }
  function tone(c, out, o) {
    const osc = c.createOscillator(), g = c.createGain(), t0 = c.currentTime + (o.t || 0), d = o.d || .25;
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(o.f, t0);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t0 + d);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(o.v || .5, t0 + (o.a || .006)); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
    osc.connect(g); g.connect(out); osc.start(t0); osc.stop(t0 + d + .06);
  }
  const arp = (c, o, fs, gap, d, type, v) => fs.forEach((f, i) => tone(c, o, { f, t: i * gap, d, type, v }));
  const SOUNDS = {
    pop: ['فقاعة', (c, o) => { tone(c, o, { f: 420, f2: 980, d: .12, v: .6 }); tone(c, o, { f: 1300, t: .09, d: .1, v: .25 }); }],
    chime: ['جرس ناعم', (c, o) => { [880, 1319].forEach((f, i) => { tone(c, o, { f, t: i * .16, d: 1.1, v: .45 }); tone(c, o, { f: f * 2.01, t: i * .16, d: .5, v: .12 }); }); }],
    heart: ['نبض قلب', (c, o) => { [0, .2, .75, .95].forEach((t, i) => { tone(c, o, { f: i % 2 ? 110 : 150, f2: 55, t, d: .22, v: .95, type: 'triangle' }); tone(c, o, { f: i % 2 ? 220 : 300, f2: 110, t, d: .16, v: .3 }); }); }],
    drop: ['قطرة', (c, o) => { tone(c, o, { f: 1500, f2: 420, d: .22, v: .6 }); tone(c, o, { f: 900, f2: 300, t: .14, d: .25, v: .3 }); }],
    crystal: ['كريستال', (c, o) => arp(c, o, [1047, 1319, 1568, 2093], .09, .55, 'triangle', .35)],
    melody: ['لحن حب', (c, o) => arp(c, o, [523, 659, 784, 1047, 784], .17, .38, 'sine', .45)],
    harp: ['قيثارة', (c, o) => arp(c, o, [392, 494, 587, 740, 988], .1, .8, 'triangle', .38)],
    sparkle: ['بريق', (c, o) => arp(c, o, [2093, 2637, 1760, 3136, 2349, 3520], .06, .22, 'sine', .22)],
    soft: ['ناعم', (c, o) => { tone(c, o, { f: 660, d: .95, v: .5 }); tone(c, o, { f: 990, t: .05, d: .7, v: .2 }); }],
    bell: ['جرس', (c, o) => { tone(c, o, { f: 784, d: 1.6, v: .45 }); tone(c, o, { f: 1568, d: 1.1, v: .22 }); tone(c, o, { f: 2093, d: .7, v: .12 }); }],
    alert: ['تنبيه', (c, o) => { [0, .22].forEach(t => tone(c, o, { f: 880, t, d: .16, type: 'square', v: .22 })); }],
    neon: ['نيون', (c, o) => { [0, .11, .22].forEach((t, i) => { tone(c, o, { f: 660 * (1 + i * .5), t, d: .2, type: 'sawtooth', v: .3 }); tone(c, o, { f: 1320 * (1 + i * .5), t, d: .14, type: 'square', v: .09 }); }); }],
    pulse: ['نبضة قوية', (c, o) => { [0, .13].forEach(t => { tone(c, o, { f: 190, f2: 70, t, d: .2, type: 'triangle', v: 1 }); tone(c, o, { f: 760, f2: 1500, t, d: .12, type: 'square', v: .17 }); }); }],
    radar: ['رادار', (c, o) => { [0, .34].forEach(t => { tone(c, o, { f: 1200, f2: 2400, t, d: .3, type: 'sine', v: .5 }); tone(c, o, { f: 600, f2: 1200, t, d: .3, type: 'triangle', v: .25 }); }); }],
    glass: ['زجاج', (c, o) => arp(c, o, [1760, 2349, 2794, 3520], .07, .5, 'sine', .4)],
    royal: ['ملكي', (c, o) => { arp(c, o, [523, 659, 784, 1047], .12, .7, 'triangle', .42); arp(c, o, [262, 330, 392, 523], .12, .7, 'sine', .3); }],
    swift: ['سريع', (c, o) => { tone(c, o, { f: 880, f2: 1760, d: .09, type: 'square', v: .22 }); tone(c, o, { f: 1760, f2: 2640, t: .09, d: .12, type: 'square', v: .2 }); }],
    ring_modern: ['رنين عصري', (c, o) => { [0, .2, .4, .9, 1.1, 1.3].forEach((t, i) => tone(c, o, { f: [880, 1175, 1568][i % 3], t, d: .22, type: 'triangle', v: .55 })); }],
    ring_pulse: ['رنين نبضي', (c, o) => { [0, .3, .6, 1.2, 1.5, 1.8].forEach(t => { tone(c, o, { f: 220, f2: 330, t, d: .25, type: 'sawtooth', v: .4 }); tone(c, o, { f: 1320, t, d: .2, type: 'sine', v: .3 }); }); }],
    ring_royal: ['رنين ملكي', (c, o) => { arp(c, o, [659, 784, 988, 1319, 988, 1319, 1568], .16, .6, 'triangle', .5); }],
    ring_digital: ['رنين رقمي', (c, o) => { [0, .15, .3, .45, 1, 1.15, 1.3, 1.45].forEach((t, i) => tone(c, o, { f: i % 2 ? 1568 : 1175, t, d: .12, type: 'square', v: .3 })); }],
    none: ['صامت', null]
  };
  const defCfg = () => ({ on: true, vol: .85, vib: true, sys: true, kinds: { msg: { on: true, sound: 'pop', vib: 'short' }, ping: { on: true, sound: 'chime', vib: 'double' }, touch: { on: true, sound: 'heart', vib: 'heart' }, call: { on: true, sound: 'ring_modern', vib: 'long' }, sys: { on: true, sound: 'neon', vib: 'double' } } });
  let NC = (() => { const d = defCfg(), s = lsGet('lana_ntf', null); if (!s) return d; d.on = s.on !== false; d.vol = typeof s.vol === 'number' ? s.vol : d.vol; d.vib = s.vib !== false; d.sys = s.sys !== false; for (const k in d.kinds) Object.assign(d.kinds[k], (s.kinds || {})[k] || {}); return d; })();
  const saveNC = () => lsSet('lana_ntf', NC);

  function playSound(name, vol) {
    const def = SOUNDS[name]; if (!def || !def[1]) return;
    const c = ac(); if (!c) return;
    const out = c.createGain(); out.gain.value = Math.max(0, Math.min(1, vol)); out.connect(c.destination);
    try { def[1](c, out); } catch (e) { }
  }
  function vibrate(name) {
    if (!NC.vib) return; const p = (VIBS[name] || VIBS.short)[1];
    try { if (navigator.vibrate && p.length) navigator.vibrate(p); } catch (e) { }
  }
  /* تغذية راجعة محلية عند الإرسال (صوت أخفّ + اهتزاز) */
  function feel(kind) { const k = NC.kinds[kind]; if (!k) return; if (NC.on) playSound(k.sound, NC.vol * .55); vibrate(k.vib); }
  let banTimer = 0;
  let banQ = 0, banT0 = 0;
  function banner(title, body, go, uid, act, kind) {
    let b = $$('nBanner'); if (!b) { b = document.createElement('div'); b.id = 'nBanner'; document.body.appendChild(b); }
    const showing = b.classList.contains('on'); banQ = showing && Date.now() - banT0 < 4000 ? banQ + 1 : 0; banT0 = Date.now();
    const ic = (KINDS[kind] || {}).ico || '🔔';
    b.innerHTML = `<span class="nb-w">${uid ? avatar(uid, 'nb-av') : '<span class="nb-ic">🔔</span>'}<i class="nb-k">${ic}</i></span><div><b>${esc(title)}</b><small>${esc(body || '')}</small></div>${banQ ? '<em class="nb-n">جديد</em>' : ''}<span class="nb-bar"></span>`;
    const hide = () => b.classList.remove('on');
    b.onclick = () => { hide(); if (act) act(); else if (go) window.go(go); };
    let y0 = null; b.ontouchstart = e => { y0 = e.touches[0].clientY; }; b.ontouchmove = e => { if (y0 != null && y0 - e.touches[0].clientY > 24) { y0 = null; hide(); } };
    b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
    clearTimeout(banTimer); banTimer = setTimeout(hide, 3800);
  }
  let unreadTitle = 0; const baseTitle = document.title;
  function sysNote(title, body, kind, go) {
    if (NATIVE || !NC.sys || !('Notification' in window) || Notification.permission !== 'granted') return;
    try {
      const n = new Notification(title, { body: body || '', tag: 'lana-' + kind, icon: 'bot.jpg', silent: true, renotify: true });
      n.onclick = () => { try { window.focus(); } catch (e) { } if (go) window.go(go); n.close(); };
      setTimeout(() => { try { n.close(); } catch (e) { } }, 9000);
    } catch (e) { }
  }
  function fire(kind, o) {
    o = o || {}; const k = NC.kinds[kind]; if (!NC.on || !k || !k.on) return;
    playSound(k.sound, NC.vol); vibrate(k.vib);
    if (document.hidden) { sysNote(o.title || '', o.body || '', kind, o.go); }
    else if (o.banner !== false && !(o.go && curV() === o.go && !o.act)) banner(o.title || KINDS[kind].l, o.body, o.go, o.uid || '', o.act, kind);
  }
  async function askPerm(force) {
    if (NATIVE) { await fcmInit(); return lsGet('lana_pushed', false) ? 'granted' : 'default'; }
    if (!('Notification' in window)) return 'unsupported';
    if (Notification.permission === 'default' && (force || !lsGet('lana_permasked', false))) { lsSet('lana_permasked', true); try { await Notification.requestPermission(); } catch (e) { } }
    if (Notification.permission === 'granted') pushSub();
    return Notification.permission;
  }

  /* ---------------- التطبيق: عامل الخدمة + إشعارات الدفع + التثبيت ---------------- */
  const NATIVE = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
  const MINI = /HkMini/.test(navigator.userAgent || ''); if (MINI) document.documentElement.classList.add('hk-mini');
  const BB = (() => { try { return window.HkCall && HkCall.bubble && HkCall.bubble() ? 1 : 0; } catch (e) { return 0; } })();
  let FCM_L = 0;
  const chId = (k, s) => 'h_' + k + '_' + s;
  const chMap = () => { const o = {}; for (const k in KINDS) o[k] = chId(k, NC.kinds[k].sound); return o; };
  async function ensureChannels(PN) {
    for (const k in KINDS) {
      const s = NC.kinds[k].sound, o = { id: chId(k, s), name: KINDS[k].l + ' — ' + SOUNDS[s][0], description: 'إشعارات قمران', importance: s === 'none' ? 2 : 5, visibility: 1, vibration: true, lights: true };
      if (s !== 'none') o.sound = 'snd_' + s + '.wav';
      try { await PN.createChannel(o); } catch (e) { }
    }
  }
  const CALLNAT = /HekayaCall\/1/.test(navigator.userAgent || '') ? 1 : 0;
  async function fcmSync() {                      // بعد تغيير الصوت: أنشئ القناة وأخبر السيرفر
    try {
      const PN = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.PushNotifications, t = lsGet('lana_fcm', ''); if (!PN || !t) return;
      await ensureChannels(PN); await post('/api/push', { fcm: t, cn: CALLNAT, bb: BB, ch: chMap() });
    } catch (e) { }
  }
  async function fcmInit() {
    try {
      const PN = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.PushNotifications; if (!PN) return false;
      let pr = await PN.checkPermissions(); if (pr.receive !== 'granted') pr = await PN.requestPermissions();
      if (pr.receive !== 'granted') return false;
      try { await PN.createChannel({ id: 'hekaya', name: 'الرسائل واللمسات', description: 'إشعارات قمران', importance: 5, visibility: 1, vibration: true, lights: true }); } catch (e) { }
      await ensureChannels(PN);
      if (!FCM_L) {
        FCM_L = 1;
        PN.addListener('registration', async t => { lsSet('lana_fcm', t.value); const { ok } = await post('/api/push', { fcm: t.value, cn: CALLNAT, bb: BB, ch: chMap() }); lsSet('lana_pushed', !!ok); if (curV() === 'profile') paintProfile(); });
        PN.addListener('registrationError', () => lsSet('lana_pushed', false));
        PN.addListener('pushNotificationActionPerformed', a => { const d = a && a.notification && a.notification.data; if (d && d.go) setTimeout(() => window.go(d.go), 150); });
      }
      await PN.register(); return true;
    } catch (e) { return false; }
  }
  const u8 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - s.length % 4) % 4)), c => c.charCodeAt(0));
  let SWREG = null, deferred = null;
  async function swInit() {
    if (NATIVE || !('serviceWorker' in navigator)) return;
    try {
      const had = !!navigator.serviceWorker.controller; let reloaded = false;
      SWREG = await navigator.serviceWorker.register('sw.js');
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!had || reloaded) return; reloaded = true;
        const ae = document.activeElement; if (ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName) && ae.value) { toast('تم تحديث التطبيق ✨ سيُطبَّق عند إغلاقه وفتحه'); return; }
        toast('تم تحديث التطبيق ✨'); setTimeout(() => location.reload(), 900);
      });
      navigator.serviceWorker.addEventListener('message', e => { const d = e.data || {}; if (d.go) { try { window.go(d.go); } catch (x) { } } });
      setInterval(() => { try { SWREG.update(); } catch (e) { } }, 30 * 60 * 1000);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) { try { SWREG.update(); } catch (e) { } } });
    } catch (e) { }
  }
  async function pushSub() {
    if (NATIVE) return fcmInit();
    try {
      if (!SWREG || !('PushManager' in window) || Notification.permission !== 'granted' || !getToken()) return false;
      const reg = await navigator.serviceWorker.ready; let sub = await reg.pushManager.getSubscription();
      if (!sub) { const { j } = await api('/api/push/key'); if (!j || !j.key) return false; sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8(j.key) }); }
      const { ok } = await post('/api/push', { sub: sub.toJSON() }); lsSet('lana_pushed', !!ok); return !!ok;
    } catch (e) { lsSet('lana_pushed', false); return false; }
  }
  async function pushOff() {
    if (NATIVE) { try { const t = lsGet('lana_fcm', ''); if (t) await post('/api/push', { off: t }); lsSet('lana_pushed', false); } catch (e) { } return; }
    try { const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); if (sub) { await post('/api/push', { off: sub.endpoint }); await sub.unsubscribe(); } lsSet('lana_pushed', false); } catch (e) { }
  }
  const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; if (curV() === 'profile') paintProfile(); });
  window.addEventListener('appinstalled', () => { deferred = null; toast('تم تثبيت التطبيق 🎉'); if (curV() === 'profile') paintProfile(); });
  swInit();
  document.addEventListener('pointerdown', function once() { ac(); if (!NATIVE && isIn() && NC.on && NC.sys) askPerm(false); }, { passive: true });

  /* =====================================================================
     غرف الدردشة
     ===================================================================== */
  function Room(name) {
    const R = { name, map: new Map(), since: 0, seen: {}, typing: {}, pres: {}, off: 0, ok: false, busy: false, ls: [], onNew: null };
    R.list = () => [...R.map.values()].sort((a, b) => a.t - b.t);
    R.srvNow = () => Date.now() + R.off;
    R.emit = () => R.ls.forEach(f => { try { f(); } catch (e) { } });
    R.pull = async function () {
      if (R.busy || !getToken()) return; R.busy = true;
      try {
        const first = !R.since, wk = R.name === 'main' ? otherId() : '';
        if (first && wk && !R.map.size) { try { const c = JSON.parse(localStorage.getItem('qm_mc_' + wk) || '[]'); if (c.length) { c.forEach(m => R.map.set(m.id, m)); R.emit(); } } catch (e) { } }
        const { ok, j } = await api('/api/msgs?room=' + name + (name === 'main' && otherId() ? '&with=' + encodeURIComponent(otherId()) : '') + (first ? '' : '&since=' + R.since));
        if (ok && j && (R.name !== 'main' || wk === otherId())) {
          const fresh = [];
          for (const m of j.items) { const old = R.map.get(m.id); if (!old) { R.map.set(m.id, m); if (!first && !m.del) fresh.push(m); } else if ((m.u || 0) > (old.u || 0)) R.map.set(m.id, m); }
          R.since = Math.max(0, j.now - 2500); R.off = j.now - Date.now();
          R.seen = j.seen || {}; R.typing = j.typing || {}; R.pres = j.pres || {}; R.ok = true;
          if (fresh.length && R.onNew) R.onNew(fresh);
          R.emit();
          if (wk) { try { const arr = R.list().filter(m => !m.tmp && !m.fail).slice(-60).map(m => JSON.stringify(m).length > 30000 ? Object.assign({}, m, { img: undefined, vid: undefined, aud: undefined }) : m); localStorage.setItem('qm_mc_' + wk, JSON.stringify(arr)); } catch (e) { } }
        }
      } finally { R.busy = false; }
    };
    return R;
  }
  const MAIN = Room('main'), CINE = Room('cine');
  const unread = () => { if (window.friends) return friends.msgUnread(); const s = MAIN.seen[meId()] || 0; return MAIN.list().filter(m => m.from !== meId() && !m.del && m.t > s).length; };

  MAIN.onNew = fresh => {
    const mine = fresh.filter(m => m.from !== meId()); if (!mine.length) return;
    const last = mine[mine.length - 1], watching = curV() === 'pchat' && !document.hidden;
    if (watching) { playSound('pop', NC.vol * .4); return; }
    fire('msg', { title: otherName(), body: last.text ? last.text.slice(0, 90) : last.aud ? '🎤 رسالة صوتية' : last.vid ? '🎥 فيديو' : last.st ? '🎟 ملصق' : '📷 صورة', go: 'pchat', uid: last.from });
  };

  /* ---------------- حالة الاتصال ---------------- */
  function statusText() {
    const o = otherId(), now = MAIN.srvNow();
    if (!o) return ['غير مرتبط بشريك', ''];
    if ((MAIN.typing[o] || 0) > now - 4500) return ['يكتب الآن…', 'typ'];
    const p = MAIN.pres[o] || 0; if (!p) return ['غير متصل', ''];
    if (now - p < 55000) return ['متصل الآن', 'on'];
    const mins = Math.round((now - p) / 60000);
    if (mins < 60) return ['آخر ظهور قبل ' + mins + ' د', ''];
    const d = new Date(p), same = new Date().toDateString() === d.toDateString();
    return ['آخر ظهور ' + (same ? 'اليوم ' : '') + d.toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' }), ''];
  }
  const PHT = {};
  function paintStatus() {
    const [t, k] = statusText(), o = otherId();
    if (window.friends) { friends.paintChip(); } else { const n = $$('hhPtN'); if (n) { n.textContent = otherName(); $$('hhPtS').textContent = t; $$('hhPtS').className = k; $$('hhPtAv').innerHTML = avatar(o, 'hh-pav'); $$('hhPt').classList.toggle('online', k === 'on'); } }
    const w = $$('pcWho'); if (w) { w.querySelector('.pc-av').innerHTML = avatar(o, 'pc-pav') + `<i class="on-dot${k === 'on' || k === 'typ' ? ' show' : ''}"></i>`; w.querySelector('b').textContent = otherName(); const s = w.querySelector('small'); s.textContent = t; s.className = k; }
    const cs = $$('cnChMode'); if (cs) { /* لا شيء */ }
    if (o && !prof(o).photo && !PHT[o]) { PHT[o] = 1; api('/api/profile/view?id=' + encodeURIComponent(o)).then(r => { if (r.ok && r.j && r.j.p && r.j.p.photo) { window.people.remember(r.j.p); syncPhotos(); paintStatus(); } }).catch(() => { }); }
  }
  function paintBadges() {
    const n = unread(), nb = document.querySelector('#nav [data-nav="chat"]');
    if (nb) { let b = nb.querySelector('.nbd'); if (!b) { b = document.createElement('i'); b.className = 'nbd'; nb.appendChild(b); } b.textContent = n > 99 ? '99+' : n; b.classList.remove('dot'); b.style.display = n ? '' : 'none'; }
    const q = $$('qbChat'); if (q) { q.textContent = n > 99 ? '99+' : n; q.classList.remove('dot'); q.style.display = n ? '' : 'none'; }
    try { if (navigator.setAppBadge) { n ? navigator.setAppBadge() : navigator.clearAppBadge(); } } catch (e) { }
    if (document.hidden && n) document.title = '• ' + baseTitle; else document.title = baseTitle;
  }
  function paintMe() {
    const h = $$('hhAv'); if (h) h.innerHTML = avatar(meId());
    const b = $$('meBtn'); if (b && P.me) b.innerHTML = P.me.photo ? avatar(meId(), 'me-pav') : '<svg class="i"><use href="#i-user"/></svg>';
  }
  function paintGreeting() {
    const h = new Date().getHours(), t = $$('greetT'); if (!t || !P.me) return;
    const icon = h < 5 ? '🌙' : h < 12 ? '🌅' : h < 17 ? '☀️' : h < 21 ? '🌇' : '🌙';
    const hello = h < 5 ? 'سهران؟' : h < 12 ? 'صباح الخير' : h < 17 ? 'نهارك سعيد' : h < 21 ? 'مساء الخير' : 'مساء النور';
    t.textContent = icon + ' ' + hello + '، ' + P.me.name;
  }

  /* =====================================================================
     واجهة الدردشة الحقيقية
     ===================================================================== */
  function mk(id, html) {
    if ($$('v-' + id)) return;
    const s = document.createElement('section'); s.className = 'view'; s.id = 'v-' + id; s.innerHTML = html;
    const base = $$('v-chat'); base.parentNode.insertBefore(s, base.nextSibling);
  }
  const THEMES = { rose: ['وردي', '#ff8fc4', '#c46bff'], night: ['ليلي', '#5b7cff', '#8a3fe4'], sunset: ['غروب', '#ff9a5a', '#ff4f81'], sea: ['بحري', '#2dd4bf', '#3b82f6'], gold: ['ذهبي', '#f5c95a', '#e08a2c'], mint: ['نعناع', '#7be08f', '#2fb4a5'], plum: ['بنفسجي', '#c084fc', '#7c3aed'], cherry: ['كرز', '#ff6b81', '#d6336c'] };
  const CG = ['linear-gradient(135deg,#ff7a9a,#a06eff 55%,#5fd0ff)', 'linear-gradient(135deg,#ff9a5a,#ff4f81)', 'linear-gradient(135deg,#2dd4bf,#3b82f6)', 'linear-gradient(135deg,#1f1147,#6d3cff)', 'linear-gradient(135deg,#f6d365,#fda085)', 'linear-gradient(135deg,#7be08f,#2fb4a5)', 'linear-gradient(135deg,#0f2027,#2c5364)', 'linear-gradient(135deg,#c084fc,#7c3aed)', 'linear-gradient(135deg,#ff6b81,#d6336c)', 'linear-gradient(135deg,#232526,#414345)'];
  const LOOK = Object.assign({ th: 'rose', shape: 'round', size: 'm', wall: 'hearts' }, lsGet('lana_look', {}));
  function applyLook() {
    const w = $$('v-pchat'); if (!w) return;
    const t = THEMES[LOOK.th] || THEMES.rose;
    w.dataset.shape = LOOK.shape; w.dataset.size = LOOK.size; w.dataset.wall = LOOK.wall;
    w.style.setProperty('--m1', t[1]); w.style.setProperty('--m2', t[2]);
    w.style.setProperty('--mt', LOOK.th === 'gold' || LOOK.th === 'mint' ? '#2b1a06' : '#fff');
  }
  let REPLY = '', seq = 0, sig = '', menuMsg = null, lastTyping = 0;

  mk('pchat', `
    <div class="chat-wrap pc">
      <header class="chat-head pc-head">
        <button type="button" class="ico" data-go="inbox" aria-label="رجوع"><svg class="i"><use href="#i-back"/></svg></button>
        <button type="button" class="pc-who" id="pcWho" aria-label="ملف الطرف الآخر"><span class="av-wrap pc-av"></span><span class="ch-t"><b>…</b><small></small></span></button>
        <div class="ch-acts">
          <button type="button" class="ico" id="pcLook" aria-label="شكل الدردشة" title="شكل الدردشة وثيماتها">🎨</button>
          <button type="button" class="ico" id="pcMore" aria-label="خيارات" title="خيارات">⋮</button>
        </div>
      </header>
      <div class="log pc-log" id="pcLog" aria-live="polite"></div>
      <button type="button" class="pc-down" id="pcDown" hidden>⬇</button>
      <div class="pc-rec" id="pcRec" hidden><button type="button" id="pcRecX" aria-label="إلغاء التسجيل">🗑</button><i class="rec-dot"></i><b id="pcRecT">0:00</b><small class="rec-hint">أفلت للإرسال · اسحب للإلغاء</small><span class="rec-wv" id="pcRecL"></span><button type="button" class="btn send" id="pcRecOk" aria-label="إرسال التسجيل"><svg class="i flip"><use href="#i-send"/></svg></button></div>
      <div class="pc-reply" id="pcReply" hidden><span id="pcReplyT"></span><button type="button" id="pcReplyX" aria-label="إلغاء الرد">✕</button></div>
      <form class="composer pc-comp" id="pcForm" autocomplete="off">
        <button type="button" class="pc-att pc-plus" id="pcPlus" aria-label="مرفقات"><svg class="i"><use href="#i-plus"/></svg></button>
        <textarea id="pcIn" rows="1" placeholder="اكتب رسالة…" aria-label="رسالة"></textarea>
        <button type="button" class="pc-att pc-stk" id="pcStk" aria-label="ملصقات">🙂</button>
        <button type="button" class="pc-att pc-mic" id="pcMic" aria-label="اضغط مطولاً لتسجيل بصمة صوتية"><svg class="i"><use href="#i-mic"/></svg></button>
        <button type="submit" class="btn send" id="pcSend" aria-label="إرسال"><svg class="i flip"><use href="#i-send"/></svg></button>
      </form>
      <input type="file" id="pcFile" accept="image/*,video/*" multiple hidden><input type="file" id="pcCam" accept="image/*,video/*" capture="environment" hidden>
    </div>`);
  const dayLbl = ts => { const d = new Date(ts), t = new Date(), y = new Date(Date.now() - 864e5); return d.toDateString() === t.toDateString() ? 'اليوم' : d.toDateString() === y.toDateString() ? 'أمس' : d.toLocaleDateString(LOC, { day: 'numeric', month: 'long' }); };
  const tm = ts => new Date(ts).toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' });
  const linkify = t => esc(t);

  function renderMain(force) {
    const log = $$('pcLog'); if (!log) return;
    const list = MAIN.list(), me = meId(), oSeen = MAIN.seen[otherId()] || 0;
    const s = PLAY.id + list.map(m => m.id + (m.u || '') + (m.tmp ? 't' : '') + (m.fail ? 'f' : '') + (m.t <= oSeen ? 's' : '')).join(',') + '|' + otherId() + (prof(otherId()).photo ? 1 : 0);
    if (!force && s === sig) return; sig = s;
    const near = log.scrollHeight - log.scrollTop - log.clientHeight < 140;
    let html = '', prev = '', lastFrom = '';
    if (!otherId()) html = `<div class="pc-empty"><div>🔗</div><b>لا يوجد شريك محادثة</b><small>لم يُربط حسابك بشريك بعد. اطلب من المسؤول ربط حسابك ليبدأ التراسل.</small></div>`;
    else if (!list.length) html = `<div class="pc-empty"><div>💬</div><b>ابدأ المحادثة</b><small>رسالة صغيرة تكفي… اكتب أول كلمة لـ ${esc(otherName())} 💗</small></div>`;
    list.forEach(m => {
      const dk = new Date(m.t).toDateString(); if (dk !== prev) { html += `<div class="day">${dayLbl(m.t)}</div>`; prev = dk; lastFrom = ''; }
      const mine = m.from === me, grp = lastFrom === m.from; lastFrom = m.from;
      if (m.del) { html += `<div class="pb-row ${mine ? 'me' : 'th'}"><div class="pb del">🚫 تم حذف هذه الرسالة</div></div>`; return; }
      if (m.inv && window.chatInviteCard) { html += chatInviteCard.html(m, mine, tm(m.t)); return; }
      if (m.call) { const tm = new Date(m.t).toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' }); html += `<div class="pb-call"><button type="button" class="pcl${m.call === 'done' ? '' : ' bad'}" data-callback="${m.cv ? 1 : 0}"><span>${esc(m.text || '')}</span><small>${esc(tm)} · اضغط للاتصال</small></button></div>`; return; }
      let q = ''; if (m.reply) { const r = MAIN.map.get(m.reply); q = `<div class="pb-q"><b>${r ? esc(prof(r.from).name) : ''}</b>${r && !r.del ? esc(prevOf(r).slice(0, 70)) : 'رسالة'}</div>`; }
      const tick = mine ? (m.tmp ? '<i class="tk">🕓</i>' : m.fail ? '<i class="tk fail">⚠</i>' : `<i class="tk${m.t <= oSeen ? ' sn' : ''}">${m.t <= oSeen ? '✓✓' : '✓'}</i>`) : '';
      const rx = m.r && Object.keys(m.r).length ? `<div class="pb-rx">${Object.values(m.r).join(' ')}</div>` : '';
      html += `<div class="pb-row ${mine ? 'me' : 'th'}${grp ? ' grp' : ''}" data-id="${m.id}">${!mine ? `<span class="pb-av">${grp ? '' : avatar(m.from, 'pb-a')}</span>` : ''}<div class="pb${m.st ? ' pb-stk' : ''}">${q}${m.st ? stkHtml(m.st) : ''}${m.vid ? `<button type="button" class="pb-vid" data-vid="${m.vid}">${m.img ? `<img src="${m.img}" alt="">` : '<span class="vid-bg"></span>'}<i class="vid-play">${m.vid === 'up' ? `<span class="vid-pct">${m.up || 0}%</span>` : '▶'}</i>${m.vdur ? `<small class="vid-dur">${fmtT(m.vdur)}</small>` : ''}</button>` : m.img && !m.st ? `<img class="pb-img" src="${m.img}" alt="صورة" loading="lazy">` : ''}${m.aud ? audHtml(m) : ''}${m.text && !m.st ? `<div class="pb-t">${linkify(m.text)}</div>` : ''}<span class="pb-m"><time>${tm(m.t)}</time>${tick}</span>${rx}</div></div>`;
    });
    log.innerHTML = html;
    if (force || near) log.scrollTop = log.scrollHeight;
    else $$('pcDown').hidden = false;
  }
  function markSeen() {
    if (curV() !== 'pchat' || document.hidden) return;
    const last = MAIN.list().filter(m => m.from !== meId() && !m.del).pop(); if (!last) return;
    if ((MAIN.seen[meId()] || 0) >= last.t) return;
    MAIN.seen[meId()] = last.t; post('/api/seen', { t: last.t, with: otherId() }); post('/api/notifs', { readMsg: otherId() }).then(() => { try { window.friends && friends.refresh(); } catch (e) { } }); paintBadges();
  }
  MAIN.ls.push(() => { renderMain(); paintStatus(); paintBadges(); markSeen(); });

  /* ---- مشغّل الرسائل الصوتية ---- */
  const PLAY = { id: '', audio: null, cache: {}, rate: 1 };
  const fakeWave = id => { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return Array.from({ length: 32 }, (_, i) => { h = (h * 1103515245 + 12345) >>> 0; return 6 + ((h >> 8) % 22) * (0.55 + 0.45 * Math.sin(i / 4)); }).map(Math.round); };
  const paintPlay = (r, frac) => { const n = r.querySelectorAll('.pb-wave b'), k = Math.round(frac * n.length); n.forEach((b, i) => b.classList.toggle('on', i < k)); };
  const fmtT = s => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
  function audHtml(m) {
    const on = PLAY.id === m.id;
    const wv = (Array.isArray(m.wv) && m.wv.length ? m.wv : fakeWave(m.id)), bars = wv.map((v, i) => `<b style="height:${Math.max(12, Math.round((v + 2) / 33 * 100))}%"></b>`).join('');
    return `<div class="pb-aud${on ? ' on' : ''}" data-aid="${m.id}"><button type="button" class="pb-play" aria-label="تشغيل">${on && PLAY.audio && !PLAY.audio.paused ? '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'}</button><span class="pb-mid"><span class="pb-wave" data-w="${wv.length}">${bars}</span><span class="pb-ar"><span class="pb-dur">${fmtT(m.dur || 0)}</span><button type="button" class="pb-spd" aria-label="السرعة">${PLAY.rate || 1}×</button></span></span></div>`;
  }
  async function audSrc(m) {
    if (typeof m.aud === 'string') return m.aud;
    if (PLAY.cache[m.id]) return PLAY.cache[m.id];
    const { ok, j } = await api('/api/aud?id=' + encodeURIComponent(m.id)); if (!ok || !j || !j.aud) return '';
    return (PLAY.cache[m.id] = j.aud);
  }
  async function playAud(id, row) {
    const m = MAIN.map.get(id); if (!m) return;
    if (PLAY.id === id && PLAY.audio) { if (PLAY.audio.paused) PLAY.audio.play().catch(() => { }); else PLAY.audio.pause(); return; }
    if (PLAY.audio) { PLAY.audio.pause(); }
    const btn = row.querySelector('.pb-play'); btn.innerHTML = '<i class="pb-sp"></i>';
    const src = await audSrc(m); if (!src) { btn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'; return toast('ما كدرت أحمّل التسجيل'); }
    const a = new Audio(src); a.playbackRate = PLAY.rate; PLAY.audio = a; PLAY.id = id;
    const bar = () => { const r = $$('pcLog').querySelector(`.pb-aud[data-aid="${id}"]`); return r; };
    a.ontimeupdate = () => { const r = bar(); if (r && a.duration) { paintPlay(r, a.currentTime / a.duration); r.querySelector('.pb-dur').textContent = fmtT(a.currentTime); } };
    const flip = () => { const r = bar(); if (r) r.querySelector('.pb-play').innerHTML = a.paused ? '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>'; };
    a.onplay = flip; a.onpause = flip;
    a.onended = () => { PLAY.id = ''; PLAY.audio = null; renderMain(true); };
    document.querySelectorAll('.pb-aud.on').forEach(x => x.classList.remove('on')); row.classList.add('on');
    a.play().catch(() => { flip(); });
  }
  /* ---- تسجيل صوتي ---- */
  const REC = { wv: [], an: null, ctx2: null, mr: null, chunks: [], t0: 0, tm: 0, stream: null, cancel: false, mime: '', ctx: null };
  async function recStart() {
    if (REC.mr) return;
    if (!navigator.mediaDevices || !window.MediaRecorder) return toast('التسجيل الصوتي غير مدعوم على هذا الجهاز');
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const mt = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
      const mr = new MediaRecorder(st, Object.assign({ audioBitsPerSecond: 24000 }, mt ? { mimeType: mt } : {}));
      REC.mr = mr; REC.stream = st; REC.chunks = []; REC.cancel = false; REC.mime = (mr.mimeType || mt || 'audio/webm').split(';')[0] + ((mr.mimeType || mt || '').includes('codecs') ? ';codecs=' + (mr.mimeType || mt).split('codecs=')[1].replace(/"/g, '') : '');
      mr.ondataavailable = e => { if (e.data && e.data.size) REC.chunks.push(e.data); };
      mr.onstop = recDone; REC.wv = [];
      try { const AC = window.AudioContext || window.webkitAudioContext, cx = new AC(), src = cx.createMediaStreamSource(st), an = cx.createAnalyser(); an.fftSize = 512; src.connect(an); REC.an = an; REC.ctx2 = cx; } catch (e) { REC.an = null; }
      mr.start(250); REC.t0 = Date.now();
      $$('pcForm').hidden = true; $$('pcRec').hidden = false; ac();
      REC.tm = setInterval(() => { const s = (Date.now() - REC.t0) / 1000; $$('pcRecT').textContent = fmtT(s); let lv = 0; if (REC.an) { const d = new Uint8Array(REC.an.fftSize); REC.an.getByteTimeDomainData(d); let mx = 0; for (const v of d) mx = Math.max(mx, Math.abs(v - 128)); lv = Math.min(31, Math.round(mx / 128 * 40)); } else lv = Math.round(8 + 14 * Math.abs(Math.sin(s * 5))); REC.wv.push(lv); const L = $$('pcRecL'); L.innerHTML = REC.wv.slice(-34).map(v => `<b style="height:${Math.max(10, Math.round((v + 2) / 33 * 100))}%"></b>`).join(''); if (s >= 90) recStop(false); }, 100);
      try { navigator.vibrate && navigator.vibrate(30); } catch (e) { }
    } catch (e) { toast('اسمح للتطبيق باستخدام المايك من إعدادات الجهاز 🎤'); }
  }
  function recStop(cancel) { if (!REC.mr) return; REC.cancel = !!cancel; try { REC.mr.stop(); } catch (e) { recDone(); } }
  async function recDone() {
    clearInterval(REC.tm); const dur = (Date.now() - REC.t0) / 1000, chunks = REC.chunks, mime = REC.mime, cancel = REC.cancel;
    try { REC.stream && REC.stream.getTracks().forEach(t => t.stop()); } catch (e) { }
    try { REC.ctx2 && REC.ctx2.close(); } catch (e) { } const wv0 = REC.wv.slice(); REC.an = null; REC.ctx2 = null;
    REC.mr = null; REC.stream = null; $$('pcRec').hidden = true; $$('pcForm').hidden = false;
    if (cancel || !chunks.length || dur < 0.7) { if (!cancel && dur < .7) toast('التسجيل قصير جداً'); return; }
    const blob = new Blob(chunks, { type: mime });
    const url = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
    const fixed = url.replace(/^data:[^;,]*(;[^,]*)?;base64,/, 'data:' + mime + ';base64,');
    if (fixed.length > 540000) return toast('التسجيل طويل جداً، اجعله أقصر');
    const N = 36, wv = Array.from({ length: N }, (_, i) => { const a = Math.floor(i * wv0.length / N), b = Math.max(a + 1, Math.floor((i + 1) * wv0.length / N)); let m = 0; for (let k = a; k < b && k < wv0.length; k++) m = Math.max(m, wv0[k]); return m; });
    pcSend('', '', fixed, Math.round(dur), wv);
  }

  /* ================= ملصقات «لنا ❤️» + ورقة المرفقات الموحّدة + الفيديو ================= */
  const STK = [
    ['love', '❤️', 'أحبك', '#ff5e9c', '#7b2ff7', 'beat'], ['miss', '🥺', 'اشتقتلك', '#8e7bff', '#3b2a7a', 'float'], ['gm', '☀️', 'صباح الخير', '#ffb347', '#ff5e62', 'spin'], ['gn', '🌙', 'تصبح على خير', '#4a6cf7', '#1b1464', 'float'],
    ['kiss', '😘', 'بوسة', '#ff7eb3', '#c2185b', 'beat'], ['hug', '🤗', 'حضن', '#ffd166', '#ef476f', 'wig'], ['ok', '👍', 'تمام', '#38d996', '#0a7a58', 'pop'], ['lol', '😂', 'ضحكتني', '#ffe259', '#ff9d2f', 'wig'],
    ['cry', '😭', 'زعلان', '#59b4ff', '#1d4e89', 'float'], ['angry', '😡', 'زعلت', '#ff6b6b', '#8b1a1a', 'wig'], ['wow', '😍', 'يا سلام', '#ff9ad5', '#a83279', 'beat'], ['sleep', '😴', 'نعسان', '#7f8cff', '#2c2a6b', 'float'],
    ['eat', '🍕', 'جوعان', '#ffb199', '#ff0844', 'pop'], ['coffee', '☕', 'قهوة؟', '#c79a6b', '#5a3825', 'float'], ['rose', '🌹', 'وردة إلج', '#ff5f6d', '#7a0c2e', 'beat'], ['star', '⭐', 'أنت نجمي', '#fddb6d', '#c77d00', 'spin'],
    ['call', '📞', 'اتصل بيّ', '#43e97b', '#0b6e4f', 'wig'], ['wait', '⏳', 'دقيقة', '#a8c0ff', '#3f2b96', 'float'], ['sorry', '🙏', 'آسف', '#cfd9df', '#5b6b7a', 'pop'], ['thanks', '💐', 'شكراً', '#f6a6d5', '#7b2cbf', 'beat'],
    ['cool', '😎', 'رايق', '#00c6ff', '#0052d4', 'pop'], ['think', '🤔', 'أفكر', '#c3a6ff', '#4b2e83', 'float'], ['party', '🎉', 'مبروك', '#f857a6', '#ff5858', 'wig'], ['strong', '💪', 'قوة', '#f7971e', '#b4400c', 'pop']
  ];
  const stkOf = id => STK.find(x => x[0] === id);
  const ART = () => window.STKART2 || [];
  const artSvg = id => { for (const L of [window.STKART2 || [], window.STKART || []]) for (const c of L) for (const x of c[2]) if (x[0] === id) return x[1]; return ''; };
  const isArt = id => /^[ab]\d+_\d+$/.test(id || '');
  const stkHtml = id => { if (isArt(id)) { const v = artSvg(id); return v ? `<div class="stk-art">${v}</div>` : '<div class="stk-x">🎟 ملصق</div>'; } const s = stkOf(id); if (!s) return '<div class="stk-x">🎟 ملصق</div>'; return `<div class="stk st-${s[5]}" style="--c1:${s[3]};--c2:${s[4]}"><span class="stk-e">${s[1]}</span><b>${esc(s[2])}</b></div>`; };
  const prevOf = m => m.text || (m.aud ? '🎤 رسالة صوتية' : m.vid ? '🎥 فيديو' : m.st ? '🎟 ملصق' : '📷 صورة');
  function openHub(tab) {
    let ctab = 'rec';
    const recent = () => { try { return JSON.parse(localStorage.getItem('qm_stk_rec') || '[]').filter(i => /^b\d+_\d+$/.test(i)); } catch (e) { return []; } };
    const stkGrid = () => {
      const cats = ART(), rec = recent();
      const ord = cats.map((c, i) => i);
      const tabs = [['rec', '⏱']].concat(ord.map(i => [String(i), cats[i][0]]));
      if (ctab === 'rec' && !rec.length) ctab = '0';
      let ids, title;
      if (ctab === 'rec') { ids = rec; title = 'الأخيرة'; } else { const c = cats[+ctab] || [0, '', []]; ids = c[2].map(x => x[0]); title = c[0] + ' ' + c[1]; }
      return `<div class="hub-stt">${tabs.map(t => `<button type="button" class="${t[0] === ctab ? 'on' : ''}" data-sc="${t[0]}">${t[1]}</button>`).join('')}</div><div class="hub-st2">${title}</div><div class="hub-stk art">${ids.map(i => `<button type="button" data-st="${i}">${stkHtml(i)}</button>`).join('')}</div>`;
    };
    const menu = () => `<h3>إرسال</h3><div class="hub-grid">
      <button type="button" data-h="gal"><i style="--c1:#8e7bff;--c2:#5b3fd6">🖼️</i><b>المعرض</b><small>صور وفيديو</small></button>
      <button type="button" data-h="cam"><i style="--c1:#ff7eb3;--c2:#c2185b">📷</i><b>الكاميرا</b><small>التقط الآن</small></button>
      <button type="button" data-h="stk"><i style="--c1:#ffb347;--c2:#ff5e62">🎟️</i><b>ملصقات</b><small>حزمة لنا ❤️</small></button>
      <button type="button" data-h="rec"><i style="--c1:#43e97b;--c2:#0b6e4f">🎙️</i><b>بصمة صوتية</b><small>سجّل صوتك</small></button></div>`;
    const draw = t => {
      const s = sheet(t === 'stk' ? `<h3>ملصقات قمران</h3>${stkGrid()}<button type="button" class="pk-b" data-h="menu">رجوع</button>` : menu(), 'hub');
      s.onclick = e => {
        if (e.target === s) { s.classList.remove('on'); return; }
        const sc = e.target.closest('[data-sc]'); if (sc) { ctab = sc.dataset.sc; return draw('stk'); }
        const st = e.target.closest('[data-st]'); if (st) { s.classList.remove('on'); sendSticker(st.dataset.st); return; }
        const h = e.target.closest('[data-h]'); if (!h) return;
        const k = h.dataset.h;
        if (k === 'menu' || k === 'stk') return draw(k);
        s.classList.remove('on');
        if (k === 'gal') $$('pcFile').click(); else if (k === 'cam') $$('pcCam').click(); else if (k === 'rec') recStart();
      };
    };
    draw(tab);
  }
  function sendSticker(id) {
    try { const r = JSON.parse(localStorage.getItem('qm_stk_rec') || '[]').filter(x => x !== id); r.unshift(id); localStorage.setItem('qm_stk_rec', JSON.stringify(r.slice(0, 16))); } catch (e) { }
    if (isArt(id)) { if (!artSvg(id)) return; return pcSend('🎟 ملصق', '', '', 0, null, { st: id }); }
    const s = stkOf(id); if (!s) return; pcSend(s[1] + ' ' + s[2], '', '', 0, null, { st: id });
  }
  function videoInfo(file) {
    return new Promise(res => {
      const url = URL.createObjectURL(file), v = document.createElement('video'); let done = false;
      const fin = (poster, dur) => { if (done) return; done = true; URL.revokeObjectURL(url); res({ poster: poster || '', dur: dur || 0 }); };
      const to = setTimeout(() => fin('', v.duration), 7000);
      v.muted = true; v.playsInline = true; v.preload = 'metadata'; v.src = url;
      v.onerror = () => { clearTimeout(to); fin('', 0); };
      v.onloadedmetadata = () => { try { v.currentTime = Math.min(0.6, (v.duration || 1) / 4); } catch (e) { clearTimeout(to); fin('', v.duration); } };
      v.onseeked = () => {
        try {
          const k = Math.min(1, 480 / Math.max(v.videoWidth || 480, v.videoHeight || 480)), c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(v.videoWidth * k)); c.height = Math.max(1, Math.round(v.videoHeight * k));
          c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
          let q = .7, out = c.toDataURL('image/jpeg', q); while (out.length > 150000 && q > .3) { q -= .1; out = c.toDataURL('image/jpeg', q); }
          clearTimeout(to); fin(out.length <= 200000 ? out : '', v.duration);
        } catch (e) { clearTimeout(to); fin('', v.duration); }
      };
    });
  }
  function uploadVideo(file, to, onp) {
    return new Promise((res, rej) => {
      const x = new XMLHttpRequest(); x.open('PUT', '/api/media?to=' + encodeURIComponent(to));
      x.setRequestHeader('authorization', 'Bearer ' + getToken());
      x.setRequestHeader('content-type', /^video\/(mp4|webm|quicktime|3gpp|x-matroska)$/.test(file.type) ? file.type : 'video/mp4');
      x.upload.onprogress = e => { if (e.lengthComputable && onp) onp(Math.round(e.loaded / e.total * 100)); };
      x.onload = () => { try { const j = JSON.parse(x.responseText); if (x.status === 200 && j.id) res(j.id); else rej(j.error || 'err'); } catch (e) { rej('err'); } };
      x.onerror = () => rej('net'); x.ontimeout = () => rej('net'); x.timeout = 600000; x.send(file);
    });
  }
  async function sendVideo(f) {
    if (!otherId()) return toast('لا يوجد شريك محادثة مرتبط بحسابك');
    if (f.size > 40 * 1024 * 1024) return toast('الفيديو أكبر من 40MB، اختر فيديو أقصر');
    const info = await videoInfo(f);
    const tmp = { id: 'tmp_' + (++seq), from: meId(), t: Date.now(), room: 'main', text: '', img: info.poster, vid: 'up', vdur: Math.round(info.dur), up: 0, tmp: 1 };
    MAIN.map.set(tmp.id, tmp); renderMain(true);
    let id = '';
    try {
      id = await uploadVideo(f, otherId(), pc => { tmp.up = pc; const el = $$('pcLog').querySelector(`[data-id="${tmp.id}"] .vid-pct`); if (el) el.textContent = pc + '%'; });
    } catch (e) { MAIN.map.delete(tmp.id); renderMain(true); toast(e === 'too_big' ? 'الفيديو كبير جداً (الحد 40MB)' : e === 'bad_type' ? 'صيغة الفيديو غير مدعومة' : 'فشل رفع الفيديو، تأكد من الاتصال'); return; }
    MAIN.map.delete(tmp.id);
    const body = { text: '', room: 'main', to: otherId(), vid: id, vdur: Math.round(info.dur) }; if (info.poster) body.img = info.poster;
    const { ok, j } = await post('/api/msg', body);
    if (ok && j) MAIN.map.set(j.id, { id: j.id, from: meId(), t: j.t, u: j.t, room: 'main', text: '', img: info.poster, vid: id, vdur: Math.round(info.dur) });
    else toast('تم رفع الفيديو لكن ما انرسلت الرسالة');
    renderMain(true); MAIN.pull();
  }
  function openVideo(id) {
    const s = sheet(`<video class="pk-vid" src="/api/media/${id}?k=${encodeURIComponent(getToken())}" controls autoplay playsinline></video><button type="button" class="pk-b" data-close>إغلاق</button>`, 'viewer');
    s.onclick = e => { if (e.target.tagName !== 'VIDEO' && !e.target.closest('button') ) { const v = s.querySelector('video'); if (v) v.pause(); s.classList.remove('on'); } else if (e.target.closest('[data-close]')) { const v = s.querySelector('video'); if (v) v.pause(); } };
  }
  async function pcSend(text, img, aud, dur, wv, extra) {
    text = (text || '').trim(); extra = extra || {}; if (!text && !img && !aud && !extra.st) return;
    if (!otherId()) { toast('لا يوجد شريك محادثة مرتبط بحسابك'); return; }
    const tmp = { id: 'tmp_' + (++seq), from: meId(), t: Date.now(), room: 'main', text, img, aud, dur, wv, reply: REPLY, tmp: 1, st: extra.st };
    MAIN.map.set(tmp.id, tmp); setReply(''); renderMain(true);
    const body = { text, room: 'main', to: otherId() }; if (img) body.img = img; if (aud) { body.aud = aud; body.dur = dur || 0; if (wv) body.wv = wv; } if (tmp.reply) body.reply = tmp.reply; if (extra.st) body.st = extra.st;
    const { ok, j } = await post('/api/msg', body);
    MAIN.map.delete(tmp.id);
    if (ok && j) MAIN.map.set(j.id, Object.assign({}, tmp, { id: j.id, t: j.t, u: j.t, tmp: 0 }));
    else { tmp.tmp = 0; tmp.fail = 1; tmp.id = 'tmp_' + (++seq); MAIN.map.set(tmp.id, tmp); toast('ما انرسلت الرسالة، اضغط عليها لإعادة المحاولة'); }
    renderMain(true); MAIN.pull();
  }
  function setReply(id) {
    REPLY = id || ''; const b = $$('pcReply'); if (!b) return;
    if (!id) { b.hidden = true; return; }
    const m = MAIN.map.get(id); b.hidden = false; $$('pcReplyT').innerHTML = '↩ رد على <b>' + esc(prof(m.from).name) + '</b>: ' + esc(prevOf(m).slice(0, 50));
  }
  function sheet(html, cls) {
    let s = $$('pkSheet'); if (!s) { s = document.createElement('div'); s.id = 'pkSheet'; document.body.appendChild(s); s.addEventListener('click', e => { if (e.target === s || e.target.closest('[data-close]')) s.classList.remove('on'); }); }
    s.className = 'on ' + (cls || ''); s.innerHTML = `<div class="pk-card">${html}</div>`; return s;
  }
  function openMenu(id) {
    const m = MAIN.map.get(id); if (!m || m.del) return;
    if (m.fail) { MAIN.map.delete(m.id); pcSend(m.text, m.img, typeof m.aud === 'string' ? m.aud : '', m.dur, m.wv, m.st ? { st: m.st } : null); return; }
    if (m.tmp) return;
    const mine = m.from === meId();
    const s = sheet(`<div class="pk-rx">${['❤️', '😂', '😮', '😢', '👍', '🔥'].map(e => `<button type="button" data-rx="${e}">${e}</button>`).join('')}</div>
      <button type="button" class="pk-b" data-act="reply">↩ رد</button>
      ${m.text ? '<button type="button" class="pk-b" data-act="copy">📋 نسخ</button>' : ''}
      ${mine ? '<button type="button" class="pk-b dng" data-act="del">🗑 حذف الرسالة</button>' : '<button type="button" class="pk-b dng" data-act="rep">🚩 إبلاغ عن الرسالة</button>'}`);
    s.onclick = async e => {
      const t = e.target.closest('button'); if (!t) { if (e.target === s) s.classList.remove('on'); return; }
      s.classList.remove('on');
      if (t.dataset.rx) { const cur = m.r && m.r[meId()]; m.r = Object.assign({}, m.r); if (cur === t.dataset.rx) delete m.r[meId()]; else m.r[meId()] = t.dataset.rx; renderMain(true); await post('/api/msg', { id: m.id, react: cur === t.dataset.rx ? '' : t.dataset.rx }); MAIN.pull(); }
      else if (t.dataset.act === 'reply') { setReply(m.id); $$('pcIn').focus(); }
      else if (t.dataset.act === 'copy') copyText(m.text);
      else if (t.dataset.act === 'rep') { const kind = m.img ? 'image' : m.aud ? 'audio' : m.vid ? 'video' : m.st ? 'sticker' : 'text'; window.q2 && q2.report('msg', m.from, { mid: String(m.id).replace(/[^\w]/g, '').slice(0, 40), kind, snip: m.text || '' }); }
      else if (t.dataset.act === 'del') { if (!confirm('حذف الرسالة عند الطرفين؟')) return; MAIN.map.set(m.id, { id: m.id, from: m.from, t: m.t, room: 'main', del: 1, u: Date.now() }); renderMain(true); await post('/api/msg', { del: m.id }); MAIN.pull(); }
    };
  }
  function openViewer(src) {
    const s = sheet(`<img class="pk-big" src="${src}" alt="صورة"><button type="button" class="pk-b" data-close>إغلاق</button>`, 'viewer');
    s.onclick = e => { if (e.target.tagName !== 'IMG') s.classList.remove('on'); };
  }
  function openLook() {
    const draw = () => {
      const s = sheet(`<h3>🎨 شكل الدردشة</h3>
        <div class="pk-l">الثيم</div><div class="pk-th">${Object.entries(THEMES).map(([k, v]) => `<button type="button" data-th="${k}" class="${LOOK.th === k ? 'on' : ''}" style="--c1:${v[1]};--c2:${v[2]}"><i></i><small>${v[0]}</small></button>`).join('')}</div>
        <div class="pk-l">شكل الفقاعات</div><div class="pk-seg">${[['round', 'دائرية'], ['soft', 'ناعمة'], ['sharp', 'حادة']].map(([k, l]) => `<button type="button" data-shape="${k}" class="${LOOK.shape === k ? 'on' : ''}">${l}</button>`).join('')}</div>
        <div class="pk-l">حجم الخط</div><div class="pk-seg">${[['s', 'صغير'], ['m', 'وسط'], ['l', 'كبير']].map(([k, l]) => `<button type="button" data-size="${k}" class="${LOOK.size === k ? 'on' : ''}">${l}</button>`).join('')}</div>
        <div class="pk-l">الخلفية</div><div class="pk-seg">${[['hearts', '💗 قلوب'], ['dots', '• نقاط'], ['none', 'سادة']].map(([k, l]) => `<button type="button" data-wall="${k}" class="${LOOK.wall === k ? 'on' : ''}">${l}</button>`).join('')}</div>
        <button type="button" class="pk-b" data-close>تم</button>`);
      s.onclick = e => {
        const b = e.target.closest('button'); if (!b) { if (e.target === s) s.classList.remove('on'); return; }
        if (b.dataset.close !== undefined) return s.classList.remove('on');
        for (const k of ['th', 'shape', 'size', 'wall']) if (b.dataset[k]) LOOK[k] = b.dataset[k];
        lsSet('lana_look', LOOK); applyLook(); draw();
      };
    }; draw();
  }
  const grow = () => { const t = $$('pcIn'); t.style.height = 'auto'; t.style.height = Math.min(130, t.scrollHeight) + 'px'; };
  $$('pcForm').addEventListener('submit', e => { e.preventDefault(); const t = $$('pcIn'), v = t.value; if (!v.trim()) return; t.value = ''; grow(); pcSend(v); t.focus(); });
  $$('pcIn').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && innerWidth > 760) { e.preventDefault(); $$('pcForm').requestSubmit(); } });
  $$('pcIn').addEventListener('input', () => { grow(); $$('pcForm').classList.toggle('has', !!$$('pcIn').value.trim()); if (Date.now() - lastTyping > 2500) { lastTyping = Date.now(); post('/api/seen', { typing: 1, with: otherId() }); } });
  $$('pcIn').addEventListener('focus', () => { if (innerWidth < 760) document.body.classList.add('kb'); setTimeout(() => { $$('pcLog').scrollTop = $$('pcLog').scrollHeight; }, 250); });
  $$('pcIn').addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== $$('pcIn')) document.body.classList.remove('kb'); }, 120));
  $$('pcPlus').onclick = () => openHub('menu');
  $$('pcStk').onclick = () => openHub('stk');
  /* تسجيل بالضغط المطوّل: أفلت للإرسال، اسحب للإلغاء، ونقرة سريعة = تسجيل ثابت */
  (function () {
    const mic = $$('pcMic'); let t0 = 0, x0 = 0, on = false;
    mic.addEventListener('contextmenu', e => e.preventDefault());
    const mv = e => { $$('pcRec').classList.toggle('cx', Math.abs(e.clientX - x0) > 90); };
    const up = e => {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      if (!on) return; on = false; const cx = Math.abs(e.clientX - x0) > 90; $$('pcRec').classList.remove('cx');
      if (cx) { recStop(true); return; }
      if (Date.now() - t0 > 650) recStop(false);
    };
    mic.addEventListener('pointerdown', e => { e.preventDefault(); on = true; t0 = Date.now(); x0 = e.clientX; window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); recStart(); });
  })();
  $$('pcRecX').onclick = () => recStop(true); $$('pcRecOk').onclick = () => recStop(false);
  const pickFiles = async inp => {
    const fs = Array.from(inp.files || []); inp.value = ''; if (!fs.length) return;
    let cap = $$('pcIn').value; $$('pcIn').value = ''; grow(); $$('pcForm').classList.remove('has');
    for (const f of fs.slice(0, 6)) {
      if (/^video\//.test(f.type) || /\.(mp4|mov|webm|3gp|mkv)$/i.test(f.name)) { await sendVideo(f); continue; }
      toast('جارٍ تجهيز الصورة…'); const img = await fitImage(f, 200000, 1000).catch(() => '');
      if (!img) { toast('ما كدرت أجهّز الصورة'); continue; }
      await pcSend(cap, img); cap = '';
    }
  };
  $$('pcFile').onchange = () => pickFiles($$('pcFile')); $$('pcCam').onchange = () => pickFiles($$('pcCam'));
  $$('pcReplyX').onclick = () => setReply('');
  $$('pcLook').onclick = openLook;
  $$('pcWho').onclick = () => { const o = otherId(); if (o && window.fprof) fprof.open(o); else go('profile'); };
  $$('pcMore').onclick = () => { const o = otherId(); if (o && window.fprof) fprof.menu(o); };
  $$('pcDown').onclick = () => { const l = $$('pcLog'); l.scrollTop = l.scrollHeight; $$('pcDown').hidden = true; };
  $$('pcLog').addEventListener('scroll', () => { const l = $$('pcLog'); if (l.scrollHeight - l.scrollTop - l.clientHeight < 90) $$('pcDown').hidden = true; });
  $$('pcLog').addEventListener('click', e => {
    const spd = e.target.closest('.pb-spd'); if (spd) { PLAY.rate = PLAY.rate === 1 ? 1.5 : PLAY.rate === 1.5 ? 2 : 1; if (PLAY.audio) PLAY.audio.playbackRate = PLAY.rate; document.querySelectorAll('.pb-spd').forEach(x => x.textContent = PLAY.rate + '×'); return; }
    const wvE = e.target.closest('.pb-wave'); if (wvE) { const au0 = wvE.closest('.pb-aud'); if (au0 && PLAY.id === au0.dataset.aid && PLAY.audio && PLAY.audio.duration) { const r = wvE.getBoundingClientRect(), f = Math.min(1, Math.max(0, (document.dir === 'rtl' || getComputedStyle(wvE).direction === 'rtl' ? (r.right - e.clientX) : (e.clientX - r.left)) / r.width)); PLAY.audio.currentTime = f * PLAY.audio.duration; return; } }
    const au = e.target.closest('.pb-aud'); if (au) return playAud(au.dataset.aid, au);
    const vb = e.target.closest('.pb-vid'); if (vb) { if (vb.dataset.vid !== 'up') openVideo(vb.dataset.vid); return; }
    const im = e.target.closest('.pb-img'); if (im) return openViewer(im.src);
    if (e.target.closest('a')) return;
    const row = e.target.closest('.pb-row[data-id]'); if (!row) return;
    if (Date.now() < LP.sup) return;
    const m0 = MAIN.map.get(row.dataset.id); if (m0 && m0.fail) return openMenu(row.dataset.id);
    const now = Date.now(); if (LP.id === row.dataset.id && now - LP.t < 340) { LP.t = 0; return quickReact(row.dataset.id); } LP.id = row.dataset.id; LP.t = now;
  });
  /* ضغط مطوّل = قائمة (تفاعل/رد/إبلاغ) · ضغطتان = ❤️ */
  const LP = { id: '', t: 0, sup: 0, tm: 0, x: 0, y: 0 };
  (function () {
    const log = $$('pcLog'); const stop = () => { clearTimeout(LP.tm); };
    log.addEventListener('touchstart', e => { const row = e.target.closest('.pb-row[data-id]'); if (!row || e.touches.length !== 1) return; LP.x = e.touches[0].clientX; LP.y = e.touches[0].clientY; clearTimeout(LP.tm); LP.tm = setTimeout(() => { LP.sup = Date.now() + 700; try { navigator.vibrate && navigator.vibrate(18); } catch (x) { } openMenu(row.dataset.id); }, 480); }, { passive: true });
    log.addEventListener('touchmove', e => { if (Math.abs(e.touches[0].clientX - LP.x) > 9 || Math.abs(e.touches[0].clientY - LP.y) > 9) stop(); }, { passive: true });
    log.addEventListener('touchend', stop); log.addEventListener('touchcancel', stop);
    log.addEventListener('contextmenu', e => { const row = e.target.closest('.pb-row[data-id]'); if (row) { e.preventDefault(); LP.sup = Date.now() + 700; openMenu(row.dataset.id); } });
  })();
  async function quickReact(id) {
    const m = MAIN.map.get(id); if (!m || m.del || m.tmp || m.fail) return; const me0 = meId(), cur = m.r && m.r[me0], e = '❤️';
    m.r = Object.assign({}, m.r); if (cur === e) delete m.r[me0]; else m.r[me0] = e; renderMain(true);
    await post('/api/msg', { id: m.id, react: cur === e ? '' : e }); MAIN.pull();
  }
  /* زر "الدردشة مع مصطفى الذكي" يرجع هنا */
  (function () {
    const head = document.querySelector('#v-chat .ch-acts');
    if (head && !$$('chBack')) { const b = document.createElement('button'); b.type = 'button'; b.className = 'ico'; b.id = 'chBack'; b.title = 'الدردشة الحقيقية'; b.setAttribute('aria-label', 'الدردشة الحقيقية'); b.textContent = '💬'; b.onclick = () => go('pchat'); head.prepend(b); }
    const t = document.querySelector('#v-chat .ch-t b'); if (t) t.textContent = 'مصطفى 🤖 الذكي';
  })();
  /* الزر السفلي «الرسائل» يفتح الدردشة الحقيقية */
  document.querySelector('#nav [data-nav="chat"]').addEventListener('click', e => { e.preventDefault(); e.stopImmediatePropagation(); go('inbox'); }, true);

  /* ---------------- دردشة السينما ---------------- */
  let cMode = lsGet('lana_cnmode', 'over');
  const CMODES = { over: 'آخر 3 أسطر فوق الفيديو', full: 'القائمة كاملة', off: 'مخفية' };
  const overHide = {};
  function cineRender() {
    const list = CINE.list().filter(m => !m.del), me = meId();
    const line = m => `<div class="cl ${m.from === me ? 'me' : ''}"><b>${esc(m.from === me ? 'أنا' : prof(m.from).name)}</b> ${esc(m.text || '')}</div>`;
    const over = $$('cnOver'); if (over) {
      if (cMode === 'over') { const now = Date.now(); over.innerHTML = list.slice(-3).filter(m => now - m.t < 45000 || m.tmp).map(line).join(''); over.style.display = ''; }
      else { over.innerHTML = ''; over.style.display = 'none'; }
    }
    const full = $$('cnFull'); if (full) {
      full.hidden = cMode !== 'full';
      if (cMode === 'full') { const near = full.scrollHeight - full.scrollTop - full.clientHeight < 80; full.innerHTML = list.length ? list.map(m => `<div class="cl ${m.from === me ? 'me' : ''}"><b>${esc(m.from === me ? 'أنا' : prof(m.from).name)}</b> ${esc(m.text || '')}<time>${tm(m.t)}</time></div>`).join('') : '<div class="cl none">لا توجد رسائل بعد… اكتب أول تعليق 🎬</div>'; if (near) full.scrollTop = full.scrollHeight; }
    }
    const b = $$('cnChMode'); if (b) b.textContent = CMODES[cMode];
  }
  CINE.ls.push(cineRender);
  CINE.onNew = fresh => { if (curV() === 'cinema') playSound('drop', NC.vol * .35); };
  setInterval(() => { if (curV() === 'cinema' && cMode === 'over') cineRender(); }, 5000);
  async function cineSend(text) {
    const tmp = { id: 'tmp_c' + (++seq), from: meId(), t: Date.now(), room: 'cine', text, tmp: 1 };
    CINE.map.set(tmp.id, tmp); cineRender();
    const { ok, j } = await post('/api/msg', { text, room: 'cine' });
    CINE.map.delete(tmp.id); if (ok && j) CINE.map.set(j.id, Object.assign({}, tmp, { id: j.id, t: j.t, u: j.t, tmp: 0 }));
    cineRender(); CINE.pull();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('#cnChMode'); if (!b) return;
    cMode = cMode === 'over' ? 'full' : cMode === 'full' ? 'off' : 'over'; lsSet('lana_cnmode', cMode); cineRender();
  });

  /* =====================================================================
     الملف الشخصي + الإعداد الأول
     ===================================================================== */
  const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function formHtml(p, setup) {
    return `
      <div class="pf-ph"><button type="button" class="pf-photo" id="pfPhotoBtn" aria-label="اختيار صورة">${p.photo ? `<img src="${p.photo}" alt="">` : `<span class="pf-ph0">📷<small>أضف صورتك</small></span>`}<i>✎</i></button>
        ${p.photo ? '<button type="button" class="pf-rm" id="pfRm">إزالة الصورة</button>' : ''}<input type="file" id="pfFile" accept="image/*" hidden></div>
      <label class="pf-f"><span>الاسم الظاهر</span><input id="pfName" maxlength="24" value="${esc(p.name || '')}" placeholder="اسمك" autocomplete="off"></label>
      <div class="pf-f"><span>الجنس</span><div class="pf-seg" id="pfGender"><button type="button" data-g="f" class="${p.gender === 'f' ? 'on' : ''}">👩 أنثى</button><button type="button" data-g="m" class="${p.gender === 'm' ? 'on' : ''}">👨 ذكر</button></div></div>
      <label class="pf-f"><span>تاريخ الميلاد</span><input id="pfBirth" type="date" min="1920-01-01" max="${todayStr()}" value="${esc(p.birth || '')}" dir="ltr"></label>
      <label class="pf-f"><span>التوقيع <em>(يظهر للآخرين فقط عند فتح ملفك)</em></span><input id="pfSig" maxlength="60" value="${esc(p.sig || '')}" placeholder="جملة قصيرة تميّزك…" autocomplete="off"></label>
      <label class="pf-f"><span>النبذة <em>(اختياري)</em></span><textarea id="pfBio" maxlength="160" rows="3" placeholder="جملة تعرّف عنك…">${esc(p.bio || '')}</textarea></label>
      ${setup ? '' : `<div class="pf-f"><span>غلاف الملف</span><div class="pf-cvp" id="pfCvP" style="background:${CG[p.cg || 0] || CG[0]}"><button type="button" id="pfCvBtn">🖼 صورة الغلاف</button></div><div class="pf-cgs" id="pfCg">${CG.map((g, i) => `<button type="button" data-cg="${i}" class="${(p.cg || 0) === i ? 'on' : ''}" style="background:${g}" aria-label="لون ${i + 1}"></button>`).join('')}</div><input type="file" id="pfCvFile" accept="image/*" hidden></div>`}
      <div class="lg-err" id="pfErr" role="alert"></div>`;
  }
  const draft = {};
  function bindForm(root, setup, onSaved) {
    const d = draft; d.photo = (P.me && P.me.photo) || ''; d.gender = (P.me && P.me.gender) || ''; d.photoChanged = false; d.cg = (P.me && P.me.cg) || 0; d.cgChanged = false; d.cover = null; d.coverImg = d.coverImg || '';
    const rebind = () => {
      root.querySelector('#pfPhotoBtn').onclick = () => root.querySelector('#pfFile').click();
      root.querySelector('#pfFile').onchange = async e => {
        const f = e.target.files[0]; if (!f) return;
        const img = await fitImage(f, 90000, 360, true).catch(() => ''); if (!img) return toast('ما كدرت أجهّز الصورة');
        d.photo = img; d.photoChanged = true; const box = root.querySelector('.pf-ph'); box.querySelector('#pfPhotoBtn').innerHTML = `<img src="${img}" alt=""><i>✎</i>`;
      };
      const rm = root.querySelector('#pfRm'); if (rm) rm.onclick = () => { d.photo = ''; d.photoChanged = true; root.querySelector('#pfPhotoBtn').innerHTML = '<span class="pf-ph0">📷<small>أضف صورتك</small></span><i>✎</i>'; rm.remove(); };
      root.querySelectorAll('#pfCg [data-cg]').forEach(b => b.onclick = () => { d.cg = +b.dataset.cg; d.cgChanged = true; root.querySelectorAll('#pfCg button').forEach(x => x.classList.toggle('on', x === b)); const v = root.querySelector('#pfCvP'); if (v && d.cover == null && !d.coverImg) v.style.background = CG[d.cg]; });
      const cb = root.querySelector('#pfCvBtn'); if (cb) cb.onclick = () => root.querySelector('#pfCvFile').click();
      const cf = root.querySelector('#pfCvFile'); if (cf) cf.onchange = async e => { const f = e.target.files[0]; if (!f) return; const img = await fitImage(f, 200000, 900, false).catch(() => ''); if (!img) return toast('ما كدرت أجهّز الصورة'); d.cover = img; root.querySelector('#pfCvP').style.background = `center/cover url(${img})`; };
      root.querySelectorAll('#pfGender button').forEach(b => b.onclick = () => { d.gender = b.dataset.g; root.querySelectorAll('#pfGender button').forEach(x => x.classList.toggle('on', x === b)); });
    }; rebind();
    return async function save(btn) {
      const name = root.querySelector('#pfName').value.trim(), birth = root.querySelector('#pfBirth').value, bio = root.querySelector('#pfBio').value.trim();
      const err = m => { root.querySelector('#pfErr').textContent = m || ''; return false; };
      if (!name) return err('اكتب اسمك'); if (!d.gender) return err('اختر الجنس'); if (!birth) return err('اختر تاريخ ميلادك');
      if (setup && !d.photo && !d.skipPhoto && !confirm('ما أضفت صورة شخصية. تكمل بدونها؟')) return false;
      err(''); btn.disabled = true; const t0 = btn.textContent; btn.textContent = 'جارٍ الحفظ…';
      const body = { name, gender: d.gender, birth, bio, done: true }; { const sgEl = root.querySelector('#pfSig'); if (sgEl && sgEl.value.trim() !== String((P.me && P.me.sig) || '')) body.sig = sgEl.value.trim(); } if (d.photoChanged) body.photo = d.photo; if (d.cgChanged) body.cg = d.cg; if (d.cover) body.cover = d.cover;
      const { ok, j } = await post('/api/profile', body);
      btn.disabled = false; btn.textContent = t0;
      if (!ok && j && j.error === 'bad_birth') return err('تاريخ الميلاد غير صالح (العمر من 10 إلى 100 سنة)');
      if (!ok || !j) return err('ما انحفظ الملف، تأكد من الإنترنت وجرّب مرة ثانية');
      setMe(j.me); if (d.cover) { coverCache[j.me.id] = d.cover; d.coverImg = d.cover; } await loadPeople(); toast('تم حفظ ملفك ✓'); if (onSaved) onSaved(); return true;
    };
  }
  function setup() {
    if ($$('pfSetup')) return;
    const o = document.createElement('div'); o.id = 'pfSetup';
    o.innerHTML = `<div class="glass pf-card"><div class="pf-step">خطوة أخيرة ✨</div><h2 class="gold">جهّز ملفك الشخصي</h2><p class="muted">تظهر هذه المعلومات في الدردشة وملفك الشخصي، وتتزامن عند الطرفين.</p><div id="pfBody">${formHtml(Object.assign({}, P.me || {}), true)}</div><button type="button" class="btn lg-go" id="pfSave"><span>ابدأ</span></button></div>`;
    document.body.appendChild(o); document.body.classList.add('pfopen');
    const save = bindForm(o, true, () => { o.remove(); document.body.classList.remove('pfopen'); go('home'); setTimeout(ensureNotif, 400); });
    $$('pfSave').onclick = () => save($$('pfSave'));
  }

  mk('profile', `
    <div class="page-head"><div><h2 class="gold">ملفي الشخصي</h2><p>معلوماتك، الإشعارات، وشكل الدردشة</p></div><button type="button" class="btn ghost sm" data-go="home" aria-label="رجوع"><svg class="i"><use href="#i-back"/></svg></button></div>
    <div class="stack" id="pfRoot"></div>`);
  let editing = false, saveFn = null;
  function ntfRows() {
    return Object.entries(KINDS).map(([k, v]) => { const c = NC.kinds[k]; return `
      <div class="nt-row" data-k="${k}">
        <div class="nt-h"><span>${v.ico} ${v.l}</span><label class="sw"><input type="checkbox" data-on="${k}" ${c.on ? 'checked' : ''}><i></i></label></div>
        <div class="nt-c">
          <select data-snd="${k}" aria-label="صوت ${v.l}">${Object.entries(SOUNDS).map(([id, s]) => `<option value="${id}" ${c.sound === id ? 'selected' : ''}>🔊 ${s[0]}</option>`).join('')}</select>
          <button type="button" class="nt-t" data-test="${k}" aria-label="تجربة الصوت">▶</button>
          <select data-vib="${k}" aria-label="اهتزاز ${v.l}">${Object.entries(VIBS).map(([id, s]) => `<option value="${id}" ${c.vib === id ? 'selected' : ''}>📳 ${s[0]}</option>`).join('')}</select>
        </div></div>`; }).join('');
  }
  const fmtDate = ts => ts ? new Date(ts).toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' }) : '—';
  const fmtBirth = b => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(b || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' }) : '—'; };
  const coverCache = {};
  async function loadCover(id) {
    try { let c = coverCache[id]; if (c == null) { const { ok, j } = await api('/api/profile/view?id=' + encodeURIComponent(id)); c = coverCache[id] = ok && j ? (j.cover || '') : ''; } const b = $$('pfCoverBox'); if (b && c) b.style.background = `center/cover url(${c})`; const v = $$('pfCvP'); if (v && c) v.style.background = `center/cover url(${c})`; if (c && draft) draft.coverImg = c; } catch (e) { }
  }
  function paintProfile() {
    const root = $$('pfRoot'); if (!root || !P.me) return;
    const me = P.me;
    if (editing) {
      root.innerHTML = `<div class="glass pf-hero"><h3>✎ إعداد الملف الشخصي</h3><div class="pf-form" id="pfForm">${formHtml(me, false)}<div class="pf-btns"><button type="button" class="btn" id="pfOk">حفظ</button><button type="button" class="btn ghost" id="pfNo">إلغاء</button></div></div></div>`;
      saveFn = bindForm($$('pfForm'), false, () => { editing = false; paintProfile(); }); $$('pfOk').onclick = () => saveFn($$('pfOk')); $$('pfNo').onclick = () => { editing = false; paintProfile(); };
      return;
    }
    root.innerHTML = '<div class="fp2-host" id="pfHost"></div>';
    try { window.fprof.build($$('pfHost'), me.id, { overlay: false, tab: 'photos' }); } catch (e) { }
  }
  function editProfile() { go('profile'); editing = true; paintProfile(); }
  /* مرجع لباقي الوحدات: ضبط الإشعارات والأصوات للإعدادات */
  function notifSheetHtml() {
    const grp = (t, ks) => `<div class="nt-grp"><h4>${t}</h4>${ks.map(k => { const v = KINDS[k], c = NC.kinds[k]; const so = Object.entries(SOUNDS).filter(([id]) => k === 'call' ? (id.startsWith('ring_') || id === 'none') : !id.startsWith('ring_')); return `<div class="nt-row" data-k="${k}"><div class="nt-h"><span>${v.ico} ${v.l}</span><label class="sw"><input type="checkbox" data-on="${k}" ${c.on ? 'checked' : ''}><i></i></label></div><div class="nt-c"><select data-snd="${k}">${so.map(([id, s]) => `<option value="${id}" ${c.sound === id ? 'selected' : ''}>🔊 ${s[0]}</option>`).join('')}</select><button type="button" class="nt-t" data-test="${k}">▶</button><select data-vib="${k}">${Object.entries(VIBS).map(([id, s]) => `<option value="${id}" ${c.vib === id ? 'selected' : ''}>📳 ${s[0]}</option>`).join('')}</select></div></div>`; }).join('')}</div>`;
    return `<div class="nt-top"><span>تفعيل الإشعارات</span><label class="sw"><input type="checkbox" id="ntOn" ${NC.on ? 'checked' : ''}><i></i></label></div><div class="nt-top"><span>مستوى الصوت</span><input type="range" id="ntVol" min="0" max="100" value="${Math.round(NC.vol * 100)}"></div><div class="nt-top"><span>الاهتزاز</span><label class="sw"><input type="checkbox" id="ntVib" ${NC.vib ? 'checked' : ''}><i></i></label></div><div class="nt-top"><span>إشعارات خارج التطبيق</span><label class="sw"><input type="checkbox" id="ntSys" ${NC.sys ? 'checked' : ''}><i></i></label></div>${grp('📞 المكالمات', ['call'])}${grp('💬 الرسائل', ['msg'])}${grp('🔔 إشعارات النظام (السينما والمميزات)', ['sys', 'ping', 'touch'])}`;
  }
  function bindNotifSheet(root) {
    const q = id => root.querySelector('#' + id);
    q('ntOn').onchange = e => { NC.on = e.target.checked; saveNC(); };
    q('ntVib').onchange = e => { NC.vib = e.target.checked; saveNC(); if (NC.vib) vibrate('short'); };
    q('ntSys').onchange = e => { NC.sys = e.target.checked; saveNC(); if (NC.sys) askPerm(true); };
    q('ntVol').oninput = e => { NC.vol = e.target.value / 100; saveNC(); }; q('ntVol').onchange = () => playSound('pop', NC.vol);
    root.querySelectorAll('[data-on]').forEach(i => i.onchange = () => { NC.kinds[i.dataset.on].on = i.checked; saveNC(); });
    root.querySelectorAll('[data-snd]').forEach(i => i.onchange = () => { NC.kinds[i.dataset.snd].sound = i.value; saveNC(); playSound(i.value, NC.vol); if (NATIVE) fcmSync(); });
    root.querySelectorAll('[data-vib]').forEach(i => i.onchange = () => { NC.kinds[i.dataset.vib].vib = i.value; saveNC(); vibrate(i.value); });
    root.querySelectorAll('[data-test]').forEach(b => b.onclick = () => { const k = NC.kinds[b.dataset.test]; playSound(k.sound, NC.vol); vibrate(k.vib); });
  }

  /* =====================================================================
     الحلقة الرئيسية
     ===================================================================== */
  let lastPres = 0, lastPeople = 0, running = false;
  async function loop() {
    if (running) return; running = true;
    try {
      if (isIn() && getToken() && P.me) {
        const v = curV(), vis = !document.hidden, t = Date.now();
        if (vis && t - lastPres > 25000) { lastPres = t; post('/api/seen', { pres: 1 }); }
        if (t - lastPeople > 40000) { lastPeople = t; loadPeople(); }
        const tasks = [MAIN.pull()]; if (v === 'cinema' && vis) tasks.push(CINE.pull());
        await Promise.all(tasks);
      }
    } catch (e) { }
    running = false;
    const v = curV(), vis = !document.hidden;
    setTimeout(loop, !isIn() ? 1500 : v === 'pchat' && vis ? 1300 : v === 'cinema' && vis ? 1100 : vis ? 4000 : 15000);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { lastPres = 0; MAIN.pull(); paintBadges(); markSeen(); } else paintBadges(); });

  function onGo(name) {
    if (name === 'home') { paintGreeting(); paintMe(); paintStatus(); paintBadges(); }
    if (name === 'pchat') { applyLook(); renderMain(true); paintStatus(); MAIN.pull().then(() => { renderMain(true); markSeen(); }); setTimeout(() => { const l = $$('pcLog'); if (l) l.scrollTop = l.scrollHeight; }, 60); }
    if (name === 'profile') { editing = false; paintProfile(); loadPeople(); }
    if (name === 'cinema') { CINE.pull().then(cineRender); cineRender(); }
    if (name === 'chat' && !window.__bot && document.body.classList.contains('in') && P.me && P.me.done !== false && window.__botGuard) { }
  }
  async function notifGranted() {
    if (NATIVE) { try { const PN = Capacitor.Plugins.PushNotifications; return (await PN.checkPermissions()).receive === 'granted'; } catch (e) { return true; } }
    if (!('Notification' in window)) return true;          // الجهاز لا يدعمها (مثل آيفون خارج التثبيت)
    return Notification.permission === 'granted';
  }
  async function ensureNotif() {
    if (MINI) return;
    if (!isIn() || !P.me || !P.me.done || $$('pfSetup')) return;
    if (await notifGranted()) { const g = $$('ntGate'); if (g) { g.remove(); document.body.classList.remove('pfopen'); } if (!lsGet('lana_pushed', false)) pushSub(); return; }
    let g = $$('ntGate');
    if (!g) {
      g = document.createElement('div'); g.id = 'ntGate';
      g.innerHTML = `<div class="glass pf-card"><div class="nt-gico">🔔</div><h2 class="gold">فعّل الإشعارات</h2><p class="muted">لا يمكن استخدام التطبيق بدونها، حتى تصلك الرسائل والتنبيهات حتى وأنت خارج التطبيق.</p><div class="lg-err" id="ntGateErr"></div><button type="button" class="btn lg-go" id="ntGateGo"><span>تفعيل الإشعارات</span></button><button type="button" class="btn ghost sm" id="ntGateChk">تحققت من الإعدادات، أعد المحاولة</button></div>`;
      document.body.appendChild(g); document.body.classList.add('pfopen');
      $$('ntGateGo').onclick = async () => { await askPerm(true); if (await notifGranted()) return ensureNotif(); $$('ntGateErr').textContent = NATIVE ? 'الإذن مرفوض. افتح إعدادات الجهاز ← التطبيقات ← قمران ← الإشعارات، وفعّلها ثم ارجع واضغط «أعد المحاولة».' : 'الإذن محجوب. اضغط أيقونة القفل بجانب عنوان الموقع ← الإشعارات ← سماح، ثم أعد المحاولة.'; };
      $$('ntGateChk').onclick = async () => { if (await notifGranted()) ensureNotif(); else $$('ntGateGo').click(); };
    }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) ensureNotif(); });
  function afterEnter() {
    paintMe(); paintGreeting(); loadPeople(); loop();
    const hm = /go=([a-z]+)/.exec(location.hash); if (hm) { try { history.replaceState(null, '', location.pathname); } catch (e) { } setTimeout(() => window.go(hm[1]), 50); }
    if (MINI) { } else if (NATIVE) setTimeout(fcmInit, 1500);
    else if ('Notification' in window && Notification.permission === 'granted') setTimeout(pushSub, 1500);
    if (P.me && !P.me.done) setup(); else setTimeout(ensureNotif, 800);
    api('/api/me').then(({ ok, j }) => { if (ok && j && j.me) { setMe(j.me); try { acct.setPolicy(j.policy); } catch (e) { } if (!j.me.done) setup(); else setTimeout(ensureNotif, 300); } });
  }
  applyLook(); paintMe();
  window.people = { CG, remember: (o) => { try { if (o && o.id && (('photo' in o && (o.photo || o.hasPhoto !== true)) || o.hasPhoto === false)) { const old = P.people[o.id] || {}; P.people[o.id] = Object.assign({}, old, { id: o.id, name: o.name || old.name, gender: o.gender || old.gender, photo: o.photo || '' }); } } catch (e) { } }, edit: editProfile, notifSheetHtml, bindNotifSheet, syncPhotos, ringSound: () => (NC.kinds.call || {}).sound || 'ring_modern', ringOn: () => NC.on && (NC.kinds.call || { on: true }).on, playSound, vol: () => NC.vol, loadCover, dropCover: id => { delete coverCache[id]; }, fitImage, reload: loadPeople, partnerId: () => P.partner || '', addProfiles(l) { (l || []).forEach(u => { if (!u || !u.id) return; const o = Object.assign({}, u); if (!('photo' in o) || (o.photo === '' && o.hasPhoto === true)) delete o.photo; P.people[u.id] = Object.assign({}, P.people[u.id] || {}, o); }); savePeople(); syncPhotos(); }, openWith(id) { if (P.chatWith !== id) { P.chatWith = id; MAIN.map.clear(); MAIN.since = 0; MAIN.seen = {}; MAIN.typing = {}; MAIN.pres = {}; sig = ''; REPLY = ''; } }, pushOff, pushSub, setMe, afterEnter, onGo, me: () => P.me, avatar, prof, otherId, otherName, cineSend, unread };
  window.notif = { fire, feel, play: playSound, askPerm, cfg: () => NC };
  if (document.body.classList.contains('in')) afterEnter();
})();
