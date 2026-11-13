/* ===================== اللحظة الحيّة: سينما · لمسة · أفكر فيك · رسم · تحديات · أوسمة · الرئيسية الجديدة ===================== */
(function () {
  'use strict';
  const eh = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const DEVK = 'lana_dev';
  const DEV = (() => { try { let d = localStorage.getItem(DEVK); if (!d) { d = Math.random().toString(36).slice(2, 10); localStorage.setItem(DEVK, d); } return d; } catch (e) { return 'x' + Math.random().toString(36).slice(2, 8); } })();
  const tok = () => (typeof getToken === 'function' ? getToken() : '');
  const curV = () => { const v = document.querySelector('.view.on'); return v ? v.id.slice(2) : ''; };
  const dKey = () => dayKey(new Date());

  /* ---------- حالة اللعبة المتزامنة (store 'live') ---------- */
  const LV = () => Object.assign({ d: '', done: {}, claimed: {}, tot: { ping: 0, touch: 0, cine: 0, draw: 0 }, seen: {} }, store.get('live', {}));
  const LS = o => store.set('live', o);
  function bump(k, daily) {
    const o = LV(); if (o.d !== dKey()) { o.d = dKey(); o.done = {}; o.claimed = {}; }
    o.tot[k] = (o.tot[k] || 0) + 1; if (daily !== false) o.done[k] = 1; LS(o);
  }
  function addHearts(n) { try { const p = plGet(); p.hearts += n; plSet(p); } catch (e) { } }

  /* ---------- القناة الحيّة عبر الخادم ---------- */
  let off = 0, polling = false;
  const seenU = {};
  const nowS = () => Date.now() + off;
  async function rtPut(ch, obj) {
    obj = Object.assign({}, obj, { by: DEV, u: nowS() });
    try { await fetch('/api/state/rt_' + ch, { method: 'PUT', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tok() }, body: JSON.stringify({ v: JSON.stringify(obj), u: obj.u }) }); } catch (e) { }
    return obj;
  }
  async function rtGet(chs) {
    const r = await fetch('/api/rt?k=' + chs.map(c => 'rt_' + c).join(','), { headers: { authorization: 'Bearer ' + tok() } });
    if (!r.ok) throw 0; const j = await r.json(); off = j.now - Date.now();
    const out = {}; for (const c of chs) { const it = j.items['rt_' + c]; if (it) { try { out[c] = JSON.parse(it.v); } catch (e) { } } }
    return out;
  }
  const subs = {};
  const sub = (ch, fn) => { (subs[ch] = subs[ch] || []).push(fn); };
  async function pollOnce() {
    if (!tok() || document.hidden) return;
    const v = curV(), chs = ['ping', 'touch'];
    if (v === 'cinema') chs.push('cine', 'cinefx'); if (v === 'draw') chs.push('draw', 'drawg');
    let d; try { d = await rtGet(chs); } catch (e) { return; }
    for (const c of chs) { const o = d[c]; if (!o) continue; if (seenU[c] === undefined) { seenU[c] = o.u; (subs[c] || []).forEach(f => f(o, true)); continue; } if (o.u > seenU[c]) { seenU[c] = o.u; (subs[c] || []).forEach(f => f(o, false)); } }
  }
  (function loop() { setTimeout(async () => { if (!polling) { polling = true; try { await pollOnce(); } catch (e) { } polling = false; } loop(); }, curV() === 'cinema' ? 600 : curV() === 'draw' ? 380 : 2500); })();
  // عند مغادرة/دخول صفحة حيّة نعيد قراءة أولية فورية
  window.liveOnGo = name => { if (name === 'home') paintHome(); if (name === 'more') paintMore(); if (['cinema', 'draw'].includes(name)) { Object.keys(seenU).forEach(k => { if (/^(cine|cinefx|draw|drawg)$/.test(k)) delete seenU[k]; }); pollOnce(); } };

  /* ---------- أفكر فيك الآن + لمسة عن بُعد ---------- */
  let pingBadge = (() => { try { return +localStorage.getItem('lana_pingbadge') || 0; } catch (e) { return 0; } })();
  const setBadge = u => { pingBadge = u; try { localStorage.setItem('lana_pingbadge', String(u)); } catch (e) { } paintHome(); };
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } };
  function heartBurst(n) {
    for (let i = 0; i < (n || 7); i++) {
      const h = document.createElement('div'); h.className = 'lx-heart'; h.textContent = pick(['💗', '💖', '💓', '💞']);
      h.style.left = (20 + Math.random() * 60) + 'vw'; h.style.fontSize = (22 + Math.random() * 26) + 'px'; h.style.animationDelay = (i * .12) + 's';
      document.body.appendChild(h); setTimeout(() => h.remove(), 2600);
    }
  }
  sub('ping', (o, first) => { if (o.by === DEV) return; if (first && nowS() - o.u > 36e5 * 12) return; if (first && o.u <= (LV().seen.ping || 0)) return; const S = LV(); S.seen.ping = o.u; LS(S); setBadge(o.u); if (!first || nowS() - o.u < 6e4) { heartBurst(5); if (window.notif) notif.fire('ping', { title: (window.people ? people.otherName() : 'حبيبك') + ' يفكر فيك 💭', body: o.msg || 'يفكر فيك الآن', go: 'home' }); else { buzz([40, 60, 40]); toast('💭 ' + (o.msg || 'يفكر فيك الآن')); } } });
  sub('touch', (o, first) => { if (o.by === DEV) return; if (nowS() - o.u > 25000) return; if (window.notif) notif.fire('touch', { title: (window.people ? people.otherName() : 'حبيبك') + ' لمسك 💓', body: 'لمسة عن بُعد', go: 'home', banner: false }); else buzz([30, 70, 30, 70, 120]); heartBurst(9); const el = document.getElementById('lxPulseFx') || (() => { const e = document.createElement('div'); e.id = 'lxPulseFx'; document.body.appendChild(e); return e; })(); el.className = ''; void el.offsetWidth; el.className = 'on'; setTimeout(() => el.className = '', 1800); });
  async function sendPing() { bump('ping'); if (window.notif) notif.feel('ping'); await rtPut('ping', { msg: pick(['أفكر فيك الآن 💭', 'اشتقتلك 💗', 'ابتسمتي/ابتسمت وأنا أفكر فيك 😊', 'أنت/ي ببالي هسه 💞']) }); toast('وصلت رسالتك 💭'); heartBurst(4); paintHome(); }
  async function sendTouch() { bump('touch'); if (window.notif) notif.feel('touch'); else buzz([20, 40, 20]); heartBurst(6); await rtPut('touch', { n: Date.now() }); }

  /* ---------- الرئيسية الجديدة: خلفية الوقت + بطاقة اللمس + نبض اليوم ---------- */
  function timeLayer() {
    let el = document.getElementById('lxTime'); if (!el) { el = document.createElement('div'); el.id = 'lxTime'; document.body.prepend(el); }
    const h = new Date().getHours() + new Date().getMinutes() / 60;
    const g = h < 5 ? 'linear-gradient(180deg,rgba(10,10,50,.0),rgba(20,10,60,.0))' : h < 8 ? 'linear-gradient(180deg,rgba(255,150,120,.32),rgba(255,210,140,.1) 55%,transparent)' : h < 16.5 ? 'linear-gradient(180deg,rgba(120,190,255,.22),rgba(255,236,170,.07) 55%,transparent)' : h < 19.3 ? 'linear-gradient(180deg,rgba(255,120,70,.34),rgba(200,70,140,.16) 55%,transparent)' : 'linear-gradient(180deg,rgba(40,50,140,.22),rgba(10,8,40,.0))';
    el.style.background = g; let rain = false;
    try { rain = typeof wxNow === 'function' && ['rain', 'storm', 'drizzle'].includes(wxNow().kind); } catch (e) { }
    el.classList.toggle('rain', rain);
  }
  setInterval(timeLayer, 300000); timeLayer();

  function mountHome() {
    const st = document.querySelector('#v-home .stack'); if (!st || document.getElementById('lxLive')) return;
    const hero = st.querySelector('.hero'); const box = document.createElement('div'); box.id = 'lxLive';
    box.innerHTML = '<div class="lx-pulse" id="lxPulse"></div><div class="lx-duo"><button type="button" class="lx-b" id="lxPing"><i>💭</i><b>أفكر فيك الآن</b><small>رسالة صغيرة تضيء عندها</small></button><button type="button" class="lx-b lx-touch" id="lxTouch"><i>💓</i><b>لمسة</b><small>اضغطي مطولاً</small></button></div>';
    st.insertBefore(box, hero ? hero.nextSibling : st.firstChild);
    $('lxPing').onclick = sendPing;
    const t = $('lxTouch'); let tm = 0, held = false;
    const start = e => { e.preventDefault(); held = false; t.classList.add('hold'); tm = setTimeout(() => { held = true; sendTouch(); t.classList.remove('hold'); t.classList.add('sent'); setTimeout(() => t.classList.remove('sent'), 900); }, 550); };
    const end = () => { clearTimeout(tm); t.classList.remove('hold'); };
    t.addEventListener('touchstart', start, { passive: false }); t.addEventListener('touchend', end); t.addEventListener('touchcancel', end);
    t.addEventListener('mousedown', start); t.addEventListener('mouseup', end); t.addEventListener('mouseleave', end);
    t.addEventListener('click', () => { if (!held) toast('اضغطي مطولاً لترسلي لمسة 💓'); });
    box.addEventListener('click', e => { const g = e.target.closest('[data-lxgo]'); if (g) go(g.dataset.lxgo); });
  }
  function paintHome() {
    mountHome(); const p = $('lxPulse'); if (!p) return; const items = [];
    if (pingBadge && nowS() - pingBadge < 864e5 * 2) items.push(['💭', 'يفكر فيك الآن', 'lxClear']);
    try { if (typeof kid !== 'undefined' && kid.PEND) items.push(['🧸', ((kid.KD && kid.KD.name) || 'عسل') + ' تطلب شيئاً', 'kidroom']); } catch (e) { }
    try { const S = LV(), d = S.d === dKey(), n = d ? Object.keys(S.done).length : 0; const t = todayChallenges().length; items.push(['🎯', 'تحدّي اليوم ' + Math.min(n, t) + '/' + t, 'more']); } catch (e) { }
    try { const pl = plGet(); if (watersToday(pl) < 1) items.push(['💧', 'نبتتنا تنتظر سقايتك', 'garden']); } catch (e) { }
    p.innerHTML = '<span class="lx-pt">نبض اليوم</span>' + items.map(([i, t, g]) => `<button type="button" class="lx-chip${g === 'lxClear' ? ' glow' : ''}" data-lxgo="${g}">${i} ${eh(t)}</button>`).join('');
    p.querySelectorAll('[data-lxgo="lxClear"]').forEach(b => b.onclick = e => { e.stopPropagation(); setBadge(0); });
  }
  setInterval(() => { if (curV() === 'home') paintHome(); }, 20000);

  /* ---------- التحديات اليومية والأوسمة ---------- */
  const CH_POOL = [
    { id: 'water', ico: '💧', t: 'اسقي نبتتنا', ok: () => { try { return watersToday(plGet()) >= 1; } catch (e) { return false; } }, go: 'garden' },
    { id: 'ping', ico: '💭', t: 'قولي «أفكر فيك الآن»', go: 'home' },
    { id: 'touch', ico: '💓', t: 'أرسلي لمسة عن بُعد', go: 'home' },
    { id: 'cine', ico: '🎬', t: 'ادخلوا ليلة سينما', go: 'cinema' },
    { id: 'draw', ico: '🎨', t: 'العبوا جولة رسم', go: 'draw' }
  ];
  function todayChallenges() { const s = [...dKey()].reduce((a, c) => a + c.charCodeAt(0), 0); const a = CH_POOL.slice(); const out = []; for (let i = 0; i < 3; i++) out.push(a.splice((s * (i + 3)) % a.length, 1)[0]); return out; }
  function chDone(c) { const S = LV(); return c.ok ? c.ok() : (S.d === dKey() && S.done[c.id]); }
  function claimCh(id) {
    const S = LV(); if (S.d !== dKey()) { S.d = dKey(); S.done = {}; S.claimed = {}; } const list = todayChallenges(), c = list.find(x => x.id === id); if (!c || !chDone(c) || S.claimed[id]) return;
    S.claimed[id] = 1; let g = 30; if (list.every(x => S.claimed[x.id])) g += 50; LS(S); addHearts(g); toast('🎁 +' + g + ' 💗 للمتجر'); heartBurst(6); paintMore();
  }
  const days = () => Math.max(0, Math.floor((Date.now() - START) / DAY));
  const BADGES = [
    ['🌱', 'بداية الحكاية', '30 يوماً معاً', () => days() >= 30], ['💞', 'مئة يوم', '100 يوم معاً', () => days() >= 100], ['🌙', 'مئتا يوم', '200 يوم معاً', () => days() >= 200], ['🎂', 'سنة كاملة', '365 يوماً معاً', () => days() >= 365],
    ['🌷', 'أول زهرة', 'سقطت زهرة بنبتتنا', () => { try { return plGet().flowers.length >= 1; } catch (e) { return false; } }], ['💐', 'بستان', '5 زهور', () => { try { return plGet().flowers.length >= 5; } catch (e) { return false; } }], ['🍎', 'أول ثمرة', 'نضجت ثمرة', () => { try { return plGet().fruits.length >= 1; } catch (e) { return false; } }],
    ['🛍️', 'مزيّنة الحديقة', 'اشتريتم 5 أغراض', () => { try { return plGet().owned.length >= 5; } catch (e) { return false; } }],
    ['⭐', 'عسل تتعلم', '50 كلمة', () => { try { return (kid.KD.wTot || 0) >= 50; } catch (e) { return false; } }], ['📚', 'عسل شاطرة', '200 كلمة', () => { try { return (kid.KD.wTot || 0) >= 200; } catch (e) { return false; } }], ['🎤', 'مغنّية صغيرة', '10 أغاني محفوظة', () => { try { return (kid.KD.songs || []).length >= 10; } catch (e) { return false; } }],
    ['💭', 'على بالي', 'أرسلتم «أفكر فيك»', () => LV().tot.ping >= 1], ['💓', 'نبض', '5 لمسات', () => LV().tot.touch >= 5], ['🎬', 'سهرة سينما', 'شاهدتم معاً', () => LV().tot.cine >= 1], ['🎨', 'فنانان', '3 جولات رسم', () => LV().tot.draw >= 3]
  ];
  function mountMore() {
    const m = document.getElementById('v-more'); if (!m || document.getElementById('lxMore')) return; const box = document.createElement('div'); box.id = 'lxMore';
    const hero = m.querySelector('.mg-hero'); m.insertBefore(box, hero || m.children[1] || null);
    // بطاقات جديدة في المزيد
    const sec = document.createElement('div'); sec.innerHTML = '<div class="more-sec"><h3>نلعب ونشاهد معاً</h3></div><div class="more-grid"><button type="button" class="tile feat" data-go="cinema" style="--t:255,120,100"><span class="ti" style="font-size:24px">🎬</span><span><b>ليلة سينما</b><small>شاهدا معاً بتزامن</small></span></button><button type="button" class="tile feat" data-go="draw" style="--t:120,180,255"><span class="ti" style="font-size:24px">🎨</span><span><b>تحدّي الرسم</b><small>ارسم ويخمّن</small></span></button><button type="button" class="tile feat" data-go="asalgarden" style="--t:120,220,150"><span class="ti" style="font-size:24px">🛝</span><span><b>حديقة عسل</b><small>ألعابها وملعبها</small></span></button></div>';
    const first = m.querySelector('.more-sec'); while (sec.firstChild) m.insertBefore(sec.firstChild, first);
  }
  function paintMore() {
    mountMore(); const box = $('lxMore'); if (!box) return; const S = LV(), hearts = (() => { try { return plGet().hearts; } catch (e) { return 0; } })(), list = todayChallenges(), cl = S.d === dKey() ? S.claimed : {};
    const bs = BADGES.map(([i, n, d, f]) => { let ok = false; try { ok = !!f(); } catch (e) { } return `<div class="lx-bd${ok ? ' on' : ''}" title="${eh(d)}"><i>${ok ? i : '🔒'}</i><b>${eh(n)}</b><small>${eh(d)}</small></div>`; });
    box.innerHTML = `<div class="lx-wallet glass"><div><small>رصيد المتجر</small><b>💗 ${hearts}</b></div><div><small>أوسمتكم</small><b>🏅 ${bs.filter(x => x.includes(' on')).length}/${BADGES.length}</b></div></div>
    <div class="more-sec"><h3>تحدّيات اليوم 🎯</h3></div><div class="lx-ch">${list.map(c => { const d = chDone(c), k = cl[c.id]; return `<div class="lx-c glass${d ? ' done' : ''}"><i>${c.ico}</i><b>${c.t}</b>${k ? '<span class="ok">✓ استلمتم</span>' : d ? `<button type="button" class="btn sm" data-lxc="${c.id}">🎁 استلام 30 💗</button>` : `<button type="button" class="btn ghost sm" data-go="${c.go}">اذهبوا</button>`}</div>`; }).join('')}<small class="lx-note">أنجزوا الثلاثة كلها وخذوا +50 💗 إضافية</small></div>
    <div class="more-sec"><h3>الأوسمة 🏅</h3></div><div class="lx-bds">${bs.join('')}</div>`;
    box.querySelectorAll('[data-lxc]').forEach(b => b.onclick = () => claimCh(b.dataset.lxc));
  }

  /* ---------- مساعد: إنشاء صفحة ---------- */
  function mkView(id, html) {
    if (document.getElementById('v-' + id)) return;
    const s = document.createElement('section'); s.className = 'view'; s.id = 'v-' + id; s.innerHTML = html;
    const base = document.getElementById('v-kidroom') || document.querySelector('.view'); base.parentNode.insertBefore(s, base.nextSibling);
  }
  const head = (t, p) => `<div class="page-head"><div><h2 class="gold">${t}</h2><p>${p}</p></div><button type="button" class="btn ghost sm" data-go="more" aria-label="رجوع"><svg class="i"><use href="#i-back"/></svg></button></div>`;

  /* ---------- ليلة السينما ---------- */
  mkView('cinema', head('ليلة السينما 🎬', 'شاهدا معاً… كل ما يتحرك عندك يتحرك عندها') + `
    <div class="stack">
      <div class="glass cn-url"><input id="cnUrl" type="url" inputmode="url" placeholder="الصقي رابط يوتيوب هنا" autocomplete="off"><button type="button" class="btn sm" id="cnGo">▶ شغّلي</button></div>
      <div class="glass cn-box"><div class="cn-frame"><div id="cnPlayer"></div><div class="cn-over" id="cnOver"></div><button type="button" class="cn-join" id="cnJoin" style="display:none">▶ اضغطي لتنضمي للعرض</button><div class="cn-empty" id="cnEmpty">🎬<br>الصقي رابط فيديو من يوتيوب ليبدأ العرض عندكما معاً</div><div class="cn-fx" id="cnFx"></div></div>
        <div class="cn-st" id="cnSt">غير متصل بعرض</div>
        <div class="cn-ctl"><button type="button" id="cnVm" aria-label="خفض">🔉</button><input type="range" id="cnVol" min="0" max="100" value="80" aria-label="الصوت"><button type="button" id="cnVp" aria-label="رفع">🔊</button><button type="button" id="cnBig" aria-label="تكبير">⛶ تكبير</button><button type="button" id="cnDel" aria-label="حذف الفيديو">🗑️</button></div>
        <div class="cn-re">${['😂', '😢', '💗', '🔥', '👏', '😮'].map(e => `<button type="button" data-cre="${e}">${e}</button>`).join('')}</div>
        <div class="cn-chbar"><b>💬 دردشة السينما</b><button type="button" id="cnChMode">آخر 3 أسطر فوق الفيديو</button></div>
        <div class="cn-full" id="cnFull" hidden></div>
        <div class="cn-chat"><input id="cnMsg" placeholder="اكتب تعليقاً…" maxlength="300" autocomplete="off"><button type="button" class="btn sm" id="cnSend">إرسال</button></div></div>
      <div class="cn-help">بعض الفيديوهات يمنع صاحبها تشغيلها خارج يوتيوب. إن ظهرت رسالة «غير متاح» جرّبي فيديو آخر.</div>
    </div>`);
  const CN = { p: null, ready: false, vid: '', apply: false, last: null, tm: 0, loading: false };
  const ytId = u => { u = String(u || '').trim(); let m = /(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/.exec(u); if (m) return m[1]; if (/^[A-Za-z0-9_-]{11}$/.test(u)) return u; return ''; };
  function loadYT() {
    return new Promise((res, rej) => {
      if (window.YT && YT.Player) return res();
      if (CN.loading) { const w = setInterval(() => { if (window.YT && YT.Player) { clearInterval(w); res(); } }, 200); return; }
      CN.loading = true; window.onYouTubeIframeAPIReady = () => res();
      const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => rej(); document.head.appendChild(s);
    });
  }
  CN.vol = 80;
  const cnSetVol = (v, quiet) => { v = Math.max(0, Math.min(100, Math.round(v))); CN.vol = v; try { $('cnVol').value = v; $('cnVm').textContent = v < 1 ? '🔇' : '🔉'; } catch (e) { } try { CN.p && CN.p.setVolume && CN.p.setVolume(v); if (v > 0 && CN.p && CN.p.isMuted && CN.p.isMuted()) CN.p.unMute(); } catch (e) { } if (!quiet) cnPush({ vol: v }); };
  function cnInit() {
    if (CN.initP) return CN.initP;
    CN.initP = loadYT().then(() => new Promise(res => { CN.p = new YT.Player('cnPlayer', { width: '100%', height: '100%', playerVars: { playsinline: 1, rel: 0, modestbranding: 1 }, events: { onReady: () => { CN.ready = true; try { CN.p.setVolume(CN.vol); } catch (e) { } res(); }, onStateChange: cnState, onError: () => { $('cnSt').textContent = '⚠️ هذا الفيديو غير متاح للتضمين، جرّبي غيره'; } } }); }));
    CN.initP.catch(() => { CN.initP = null; CN.loading = false; });
    return CN.initP;
  }
  async function cnMake(vid, t, playing) {
    await cnInit(); $('cnEmpty').style.display = 'none';
    if (CN.vid === vid) return; CN.vid = vid; CN.apply = true;
    try { CN.p.loadVideoById({ videoId: vid, startSeconds: Math.max(0, t || 0) }); CN.p.setVolume(CN.vol); } catch (e) { }
    if (!playing) setTimeout(() => { try { CN.p.pauseVideo(); } catch (e) { } CN.apply = false; }, 800); else setTimeout(() => CN.apply = false, 800);
    // لو المتصفح منع التشغيل التلقائي نعرض زر انضمام
    if (playing) setTimeout(() => { try { if (CN.p.getPlayerState() !== 1 && CN.last && CN.last.playing) $('cnJoin').style.display = ''; } catch (e) { } }, 2600);
  }
  function cnClear(remote) { try { CN.apply = true; CN.p && CN.p.stopVideo && CN.p.stopVideo(); setTimeout(() => CN.apply = false, 600); } catch (e) { } CN.vid = ''; CN.last = null; $('cnEmpty').style.display = ''; $('cnJoin').style.display = 'none'; $('cnSt').textContent = remote ? '🗑️ الطرف الآخر أنهى العرض' : 'غير متصل بعرض'; $('cnUrl').value = ''; }
  function cnPush(extra) { if (!CN.p || !CN.p.getCurrentTime) return; const st = CN.p.getPlayerState(); const o = Object.assign({ vid: CN.vid, t: CN.p.getCurrentTime(), playing: st === 1, vol: CN.vol }, extra || {}); CN.last = o; rtPut('cine', o).then(x => { CN.last = x; }); }
  function cnState(e) { if (CN.apply) return; if ([1, 2].includes(e.data)) cnPush(); }
  function cnExpected(o) { return o.playing ? o.t + (nowS() - o.u) / 1000 : o.t; }
  sub('cine', async o => {
    if (o.by === DEV || curV() !== 'cinema') return; if (!o.vid) { cnClear(true); return; } if (o.vid !== CN.vid) { CN.last = o; if (typeof o.vol === 'number') cnSetVol(o.vol, true); try { await cnMake(o.vid, cnExpected(o), o.playing); } catch (e) { $('cnSt').textContent = '⚠️ تعذّر تحميل المشغّل'; } return; }
    if (!CN.p || !CN.p.getCurrentTime) return; if (typeof o.vol === 'number' && o.vol !== CN.vol) cnSetVol(o.vol, true); CN.last = o; CN.apply = true; try { const exp = cnExpected(o), cur = CN.p.getCurrentTime(); if (Math.abs(cur - exp) > 2) CN.p.seekTo(exp, true); const st = CN.p.getPlayerState(); if (o.playing && st !== 1) CN.p.playVideo(); if (!o.playing && st === 1) CN.p.pauseVideo(); } catch (e) { } setTimeout(() => CN.apply = false, 700);
    $('cnSt').textContent = o.playing ? '▶ يعرض الآن معكما' : '⏸ متوقّف مؤقتاً';
  });
  sub('cinefx', o => { if (o.by !== DEV && curV() === 'cinema') cnFloat(o.e); });

  function cnFloat(e) { const f = $('cnFx'); if (!f) return; const s = document.createElement('span'); s.textContent = e; s.style.left = (10 + Math.random() * 78) + '%'; f.appendChild(s); setTimeout(() => s.remove(), 2400); buzz(12); }
  function cnNote(m) { const n = $('cnNote'); if (!n) return; n.textContent = m; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); }
  const CN_AS = ['هذا المشهد حلو! 😍', 'أنا أحب أشوف معاكم 🍿', 'ممكن أخذ فشار؟ 🍿', 'شنو صار هسه؟ 😮', 'ماما بابا، أحبكم 💗', 'أنا نعسانة بس أكمل أشوف 🥱'];
  function cnAsal() { if (curV() !== 'cinema') return; try { if (CN.p && CN.p.getPlayerState && CN.p.getPlayerState() === 1 && typeof kid !== 'undefined' && kid.K.vis) kid.say(pick(CN_AS), 3500); } catch (e) { } }
  setInterval(cnAsal, 55000);
  window.liveCinema = {
    open() { bump('cine'); cnInit().catch(() => { }); if (!document.getElementById('cnGo').onclick) { $('cnGo').onclick = async () => { const id = ytId($('cnUrl').value); if (!id) { toast('ما فهمت الرابط، الصقي رابط يوتيوب'); return; } CN.last = { by: DEV }; rtPut('cine', { vid: id, t: 0, playing: true, vol: CN.vol }); try { await cnMake(id, 0, true); } catch (e) { toast('تعذّر تحميل مشغّل يوتيوب'); return; } $('cnSt').textContent = '▶ بدأتِ العرض'; for (let i = 0; i < 25; i++) { await new Promise(r => setTimeout(r, 160)); try { if (CN.p.getPlayerState() === 1) { cnPush({ playing: true }); break; } } catch (e) { } } }; document.querySelectorAll('[data-cre]').forEach(b => b.onclick = () => { cnFloat(b.dataset.cre); rtPut('cinefx', { e: b.dataset.cre }); }); const send = () => { const m = $('cnMsg').value.trim(); if (!m) return; $('cnMsg').value = ''; if (window.people) people.cineSend(m); }; $('cnSend').onclick = send; $('cnDel').onclick = () => { if (!CN.vid) { toast('ما في فيديو لحذفه'); return; } cnClear(false); rtPut('cine', { vid: '', t: 0, playing: false, vol: CN.vol }); toast('🗑️ انحذف الفيديو عندكما'); }; $('cnVol').oninput = () => cnSetVol(+$('cnVol').value); $('cnVm').onclick = () => cnSetVol(CN.vol - 10); $('cnVp').onclick = () => cnSetVol(CN.vol + 10);
        let sz = 0; $('cnBig').onclick = () => { sz = (sz + 1) % 3; const box = document.querySelector('#v-cinema .cn-box'), fr = document.querySelector('#v-cinema .cn-frame'); box.classList.toggle('big', sz === 1); $('cnBig').textContent = sz === 0 ? '⛶ تكبير' : sz === 1 ? '⛶ ملء الشاشة' : '↙ تصغير'; if (sz === 2) { try { (fr.requestFullscreen || fr.webkitRequestFullscreen).call(fr); } catch (e) { toast('الجهاز ما يدعم ملء الشاشة'); sz = 0; box.classList.remove('big'); $('cnBig').textContent = '⛶ تكبير'; } } else if (document.fullscreenElement) { try { document.exitFullscreen(); } catch (e) { } } };
        document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && sz === 2) { sz = 0; document.querySelector('#v-cinema .cn-box').classList.remove('big'); $('cnBig').textContent = '⛶ تكبير'; } });
        $('cnJoin').onclick = () => { try { CN.apply = true; const o = CN.last; CN.p.playVideo(); if (o) CN.p.seekTo(cnExpected(o), true); setTimeout(() => CN.apply = false, 700); } catch (e) { } $('cnJoin').style.display = 'none'; }; $('cnMsg').onkeydown = e => { if (e.key === 'Enter') send(); }; }
      clearInterval(CN.tm); CN.tm = setInterval(() => { if (curV() !== 'cinema') { clearInterval(CN.tm); try { CN.p && CN.p.pauseVideo(); } catch (e) { } return; } try { if (CN.p && CN.p.getPlayerState && !CN.apply && CN.last) { const st = CN.p.getPlayerState(), pl = st === 1, exp = cnExpected(CN.last); if (pl && Math.abs(CN.p.getCurrentTime() - exp) > 3 && CN.last.by === DEV) cnPush(); } } catch (e) { } }, 3000); }
  };

  /* ---------- تحدّي الرسم ---------- */
  mkView('draw', head('تحدّي الرسم 🎨', 'ارسمي الكلمة… وهو يخمّن') + `
    <div class="stack">
      <div class="glass dr-top"><div id="drInfo">اضغطي «ابدأ الرسم» لتصيري الراسمة</div><button type="button" class="btn sm" id="drStart">✏️ ابدأ الرسم</button></div>
      <div class="glass dr-box"><canvas id="drCv" width="600" height="600"></canvas></div>
      <div class="glass dr-tools" id="drTools"><div class="dr-col">${['#ffffff', '#ff5f8c', '#ffd23f', '#5ad48a', '#5aa9ff', '#b57bff'].map((c, i) => `<button type="button" data-drc="${c}" style="background:${c}" class="${i ? '' : 'on'}"></button>`).join('')}</div><button type="button" class="btn ghost sm" id="drW">✒️ سميك</button><button type="button" class="btn ghost sm" id="drUndo">↩️ تراجع</button><button type="button" class="btn ghost sm" id="drClr">🗑️ مسح</button></div>
      <div class="glass dr-guess" id="drGuess"><input id="drIn" placeholder="شنو تظنين الرسمة؟" autocomplete="off"><button type="button" class="btn sm" id="drSend">خمّني</button><div id="drLog"></div></div>
    </div>`);
  const DW = ['قطة', 'بيت', 'شمس', 'قمر', 'وردة', 'شجرة', 'سيارة', 'كرة', 'قلب', 'نجمة', 'فراشة', 'سمكة', 'طيارة', 'كتاب', 'ساعة', 'مظلة', 'تفاحة', 'موزة', 'كعكة', 'دب', 'أرنب', 'عصفور', 'جبل', 'بحر', 'مطر', 'قوس قزح', 'هاتف', 'نظارة', 'تاج', 'خاتم', 'هدية', 'بالون', 'كرسي', 'مفتاح', 'قارب', 'دراجة', 'فيل', 'أسد', 'بطة', 'قهوة'];
  const DR = { st: null, role: '', strokes: [], cur: null, col: '#ffffff', w: 6, dirty: false, round: 0, solved: 0, ctx: null };
  const norm = s => String(s || '').replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, '').toLowerCase();
  function drDraw() { const cv = $('drCv'), c = cv.getContext('2d'); c.fillStyle = '#12091f'; c.fillRect(0, 0, 600, 600); c.lineCap = 'round'; c.lineJoin = 'round'; DR.strokes.forEach(s => { c.strokeStyle = s.c; c.lineWidth = s.w * .6; c.beginPath(); for (let i = 0; i < s.p.length; i += 2) { const x = s.p[i] * .6, y = s.p[i + 1] * .6; i ? c.lineTo(x, y) : c.moveTo(x, y); } if (s.p.length === 2) c.lineTo(s.p[0] * .6 + .1, s.p[1] * .6); c.stroke(); }); }
  function drUI() {
    const me = DR.role === 'draw', has = !!DR.st && !DR.solved;
    $('drTools').style.display = me ? '' : 'none'; $('drGuess').style.display = DR.role === 'guess' && has ? '' : 'none';
    $('drInfo').innerHTML = !DR.st ? 'اضغطي «ابدأ الرسم» لتصيري الراسمة' : DR.solved ? '🎉 انخمّنت الكلمة! ابدأي جولة جديدة' : me ? 'ارسمي: <b class="gold">' + eh(DR.st.word) + '</b>' : 'الطرف الآخر يرسم… خمّني الكلمة (' + DR.st.word.length + ' أحرف)';
  }
  async function drPush() {
    if (DR.role !== 'draw' || !DR.dirty) return; if (DR.busy) { DR.again = true; return; }
    DR.busy = true; DR.dirty = false;
    try { const o = await rtPut('draw', { round: DR.round, word: DR.st.word, strokes: DR.strokes.slice(-120) }); DR.st = o; } catch (e) { DR.dirty = true; }
    DR.busy = false; if (DR.again || DR.dirty) { DR.again = false; setTimeout(drPush, 60); }
  }
  const drPushSoon = () => { if (DR.pt) return; DR.pt = setTimeout(() => { DR.pt = 0; drPush(); }, 160); };
  function drSetup() {
    const cv = $('drCv'); if (cv._ok) return; cv._ok = true;
    const pos = e => { const r = cv.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return [Math.round((t.clientX - r.left) / r.width * 1000), Math.round((t.clientY - r.top) / r.height * 1000)]; };
    const down = e => { if (DR.role !== 'draw' || DR.solved) return; e.preventDefault(); const [x, y] = pos(e); DR.cur = { c: DR.col, w: DR.w, p: [x, y] }; DR.strokes.push(DR.cur); drDraw(); };
    const move = e => { if (!DR.cur) return; e.preventDefault(); const [x, y] = pos(e); DR.cur.p.push(x, y); DR.dirty = true; drDraw(); drPushSoon(); };
    const up = () => { if (DR.cur) { DR.cur = null; DR.dirty = true; drPush(); } };
    cv.addEventListener('touchstart', down, { passive: false }); cv.addEventListener('touchmove', move, { passive: false }); cv.addEventListener('touchend', up);
    cv.addEventListener('mousedown', down); window.addEventListener('mousemove', move); window.addEventListener('mouseup', up);
    document.querySelectorAll('[data-drc]').forEach(b => b.onclick = () => { DR.col = b.dataset.drc; document.querySelectorAll('[data-drc]').forEach(x => x.classList.toggle('on', x === b)); });
    $('drW').onclick = () => { DR.w = DR.w === 6 ? 14 : 6; $('drW').textContent = DR.w === 6 ? '✒️ سميك' : '🖊️ رفيع'; };
    $('drUndo').onclick = () => { DR.strokes.pop(); DR.dirty = true; drDraw(); drPush(); };
    $('drClr').onclick = () => { DR.strokes = []; DR.dirty = true; drDraw(); drPush(); };
    $('drStart').onclick = async () => { DR.role = 'draw'; DR.round = Date.now(); DR.solved = 0; DR.strokes = []; const word = pick(DW); DR.st = { word }; DR.dirty = true; DR.st = await rtPut('draw', { round: DR.round, word, strokes: [] }); $('drLog').innerHTML = ''; drDraw(); drUI(); };
    const guess = async () => { const g = $('drIn').value.trim(); if (!g || !DR.st) return; $('drIn').value = ''; const ok = norm(g) === norm(DR.st.word); $('drLog').insertAdjacentHTML('afterbegin', `<div class="${ok ? 'ok' : ''}">${ok ? '✅' : '❌'} ${eh(g)}</div>`); rtPut('drawg', { round: DR.st.round, guess: g, ok }); if (ok) { DR.solved = 1; bump('draw'); addHearts(15); toast('🎉 صح! +15 💗'); heartBurst(8); drUI(); } };
    $('drSend').onclick = guess; $('drIn').onkeydown = e => { if (e.key === 'Enter') guess(); };
  }
  sub('draw', o => { if (o.by === DEV) return; if (DR.role === 'draw' && DR.round === o.round) return; DR.role = 'guess'; if (DR.round !== o.round) { DR.solved = 0; if (document.getElementById('drLog')) $('drLog').innerHTML = ''; } DR.round = o.round; DR.st = o; DR.strokes = o.strokes || []; if (document.getElementById('drCv')) { drDraw(); drUI(); } });
  sub('drawg', o => { if (o.by === DEV || !DR.st || o.round !== DR.round) return; $('drLog').insertAdjacentHTML('afterbegin', `<div class="${o.ok ? 'ok' : ''}">${o.ok ? '✅' : '💬'} ${eh(o.guess)}</div>`); if (o.ok && !DR.solved) { DR.solved = 1; bump('draw'); addHearts(15); toast('🎉 خمّن رسمتك! +15 💗'); heartBurst(8); drUI(); } });
  window.liveDraw = { open() { drSetup(); drDraw(); drUI(); setTimeout(() => { if (!DR.st) { DR.role = ''; } }, 0); } };


  /* ---------- حديقة عسل ---------- */
  mkView('asalgarden', head('حديقة عسل 🛝', 'ملعبها الخاص… اضغطي على أي لعبة لتلعبها') + `
    <div class="ag-scene" id="agScene">
      <div class="ag-sun"></div><div class="ag-cloud c1"></div><div class="ag-cloud c2"></div>
      <div class="ag-hill h1"></div><div class="ag-hill h2"></div>
      <div class="ag-tree" style="left:44%">🌳</div><div class="ag-tree t2" style="left:70%">🌲</div>
      <div class="ag-pond" id="agPond" data-ag="pond"><i>🦆</i></div>
      <div class="ag-flowers" id="agFlowers" data-ag="flowers">🌸🌼🌷🌺🌻🌸🌼</div>
      <div class="ag-sand" id="agSand" data-ag="sand"><span>🏰</span></div>
      <div class="ag-swing" id="agSwing" data-ag="swing"><div class="ag-bar"></div><div class="ag-pend"><i class="rope l"></i><i class="rope r"></i><div class="ag-seat" id="agSeat"></div></div></div>
      <div class="ag-slide" data-ag="slide"><div class="ag-ramp"></div><div class="ag-tower"></div><div class="ag-top" id="agTop"></div><div class="ag-lad" id="agLad"></div><div class="ag-end" id="agEnd"></div></div>
      <div class="ag-bar-btns"><button type="button" data-ag="ball">⚽ كرة</button><button type="button" data-ag="plane">✈️ طيارة</button></div>
    </div>`);
  window.asalGarden = {
    open() {
      const sc = $('agScene'); if (!sc) return; const t = sc.getBoundingClientRect().top + scrollY; sc.style.height = Math.max(420, innerHeight - 80 - t) + 'px';
      if (!sc._ok) { sc._ok = true; sc.addEventListener('click', e => { const b = e.target.closest('[data-ag]'); if (!b || typeof kid === 'undefined') return; kid.agPlay(b.dataset.ag); }); }
    }
  };

  /* ---------- تهيئة ---------- */
  function init() { mountHome(); mountMore(); paintHome(); if (curV() === 'more') paintMore(); }
  window.live = { DEV, rtPut, rtGet, bump, addHearts, paintHome, paintMore, sendPing, sendTouch, BADGES, todayChallenges, mkView, head };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  setTimeout(init, 1500);
})();
