/* ===================== المكالمات الصوتية (WebRTC) ===================== */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const PE = () => window.people || {};
  const HLM = /[?&]callacc=([a-z0-9]+)/.exec(location.search); window.__hkHeadless = !!HLM;
  const HK = () => window.HkNative || null;
  const NCALL = () => { try { return !!(window.HkCall && window.HkCall.available && window.HkCall.available()); } catch (e) { return false; } };
  const pushAuth = () => { try { if (NCALL() && getToken()) window.HkCall.setAuth(getToken(), location.origin); } catch (e) { } };
  setInterval(pushAuth, 12000); setTimeout(pushAuth, 1500);
  const NATIVE = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
  const lsG = (k, d) => { try { return Object.assign({}, d, JSON.parse(localStorage.getItem(k) || '{}')); } catch (e) { return d; } };
  const lsS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const tt = m => { try { toast(m); } catch (e) { } };
  async function api(path, opt) {
    try {
      const r = await fetch(path, Object.assign({ headers: { authorization: 'Bearer ' + getToken(), 'content-type': 'application/json' } }, opt || {}));
      let j = null; try { j = await r.json(); } catch (e) { }
      return { ok: r.ok, status: r.status, j };
    } catch (e) { return { ok: false, status: 0, j: null }; }
  }
  const post = (p, b) => api(p, { method: 'POST', body: JSON.stringify(b) });
  const isIn = () => !!(PE().me && PE().me()) && !!getToken();

  const MIX = lsG('lana_callmix', { r: 1, m: 1 });
  let C = null, AC = null;
  const ac = () => { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume().catch(() => { }); return AC; };

  /* ---------- نغمات الرنين ---------- */
  let ringT = 0, vibT = 0;
  function tone(freq, at, dur, vol) {
    try {
      const x = ac(), o = x.createOscillator(), g = x.createGain(); o.type = 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, x.currentTime + at); g.gain.exponentialRampToValueAtTime(vol, x.currentTime + at + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, x.currentTime + at + dur);
      o.connect(g); g.connect(x.destination); o.start(x.currentTime + at); o.stop(x.currentTime + at + dur + 0.05);
    } catch (e) { }
  }
  let ringSrc = null, ringBuf = null, ringLoading = 0;
  function loadRing() {
    if (ringBuf || ringLoading) return; ringLoading = 1;
    try { fetch('/ring.wav').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => ac().decodeAudioData(b, ok, no))).then(d => { ringBuf = d; }).catch(() => { }); } catch (e) { }
  }
  function ringStart(kind) {
    ringStop(); if (window.__hkHeadless) return;
    if (kind === 'in' && window.people && people.ringSound) {
      const snd = people.ringSound(), v = () => { try { navigator.vibrate && navigator.vibrate([500, 220, 500, 220, 500]); } catch (e) { } };
      if (!people.ringOn() || snd === 'none') { ringT = setInterval(v, 3000); v(); return; }
      const go2 = () => { try { people.playSound(snd, Math.max(.6, people.vol())); } catch (e) { } v(); };
      go2(); ringT = setInterval(go2, 2600); return;
    }
    if (kind === 'in') {
      try { loadRing(); } catch (e) { }
      const vib = () => { try { navigator.vibrate && navigator.vibrate([500, 220, 500, 220, 500]); } catch (e) { } };
      const play = () => {
        if (ringBuf) { if (!ringSrc) { try { const x = ac(), s = x.createBufferSource(), g = x.createGain(); s.buffer = ringBuf; s.loop = true; g.gain.value = 0.9; s.connect(g); g.connect(x.destination); s.start(); ringSrc = s; } catch (e) { } } }
        else { [784, 988, 1175, 1568, 0, 1175, 1568, 1976].forEach((f, i) => f && tone(f, i * 0.18, 0.5, 0.2)); }
        vib();
      };
      play(); ringT = setInterval(() => { if (ringBuf && ringSrc) { vib(); } else play(); }, 3000); return;
    }
    const play = () => { tone(440, 0, 0.9, 0.12); tone(480, 0, 0.9, 0.12); };
    play(); ringT = setInterval(play, 3000);
  }
  function ringStop() { clearInterval(ringT); ringT = 0; try { if (ringSrc) ringSrc.stop(); } catch (e) { } ringSrc = null; try { navigator.vibrate && navigator.vibrate(0); } catch (e) { } }

  /* ---------- الواجهة ---------- */
  const ICO = { spk: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>', mic: '<svg viewBox="0 0 24 24"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-2.08A7 7 0 0 0 19 12h-2z"/></svg>', micoff: '<svg viewBox="0 0 24 24"><path d="M19 11h-2a5 5 0 0 1-.6 2.4l1.5 1.5A7 7 0 0 0 19 11zM15 11.2V6a3 3 0 0 0-5.7-1.3L15 11.2zM4.3 3 3 4.3l6 6V12a3 3 0 0 0 4.4 2.7l1.3 1.3A5 5 0 0 1 7 12H5a7 7 0 0 0 6 6.92V21h2v-2.08c.9-.13 1.7-.45 2.4-.9l4.3 4.3 1.3-1.3L4.3 3z"/></svg>', end: '<svg viewBox="0 0 24 24"><path d="M12 9c-1.6 0-3.1.3-4.6.7v3.1c0 .4-.2.7-.6.9-1 .5-1.9 1.1-2.7 1.8-.2.2-.4.3-.7.3s-.5-.1-.7-.3L.3 14.3c-.2-.2-.3-.4-.3-.7s.1-.5.3-.7C3.3 10 7.4 8 12 8s8.7 2 11.7 4.9c.2.2.3.4.3.7s-.1.5-.3.7l-2.4 2.3c-.2.2-.4.3-.7.3s-.5-.1-.7-.3c-.8-.7-1.7-1.3-2.7-1.8-.4-.2-.6-.5-.6-.9V9.7C15.1 9.3 13.6 9 12 9z"/></svg>', ans: '<svg viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg>', mix: '<svg viewBox="0 0 24 24"><path d="M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z"/></svg>' };
  const spkOk = () => !!(window.__spkPreview || (window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.HekayaAudio));
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  let tmr = 0, raf = 0;

  function avHtml(id, name) { const P = PE(), p = P.prof ? P.prof(id) : null; if (p && p.name && p.name !== '—' && P.avatar) return P.avatar(id, 'cl-av'); return `<span class="pav ini gf cl-av">${esc((name || '؟').trim().charAt(0))}</span>`; }
  function screen(peer, mode, nameIn) {
    let el = $('clScr'); if (el) el.remove();
    const P = PE(), pr0 = P.prof ? P.prof(peer) : { name: '', photo: '' }, me = P.me ? P.me() : null;
    const hdrN = document.querySelector('#pcWho b'); const pr = Object.assign({}, pr0, { name: nameIn || ((pr0.name && pr0.name !== '—') ? pr0.name : ((hdrN && hdrN.textContent && hdrN.textContent !== '…') ? hdrN.textContent : 'صديقك')) });
    el = document.createElement('div'); el.id = 'clScr'; el.className = 'cl';
    el.innerHTML = `<div class="cl-bg"${pr.photo ? ` style="background-image:url('${pr.photo.replace(/'/g, '%27')}')"` : ''}></div><div class="cl-shade"></div>
      <div class="cl-top"><span class="cl-chip"><i></i>مكالمة صوتية</span></div>
      <div class="cl-mid">
        <div class="cl-p" id="clPe"><span class="cl-halo"></span><span class="cl-halo h2"></span>${avHtml(peer, pr.name)}</div>
        <h2 id="clName">${esc(pr.name)}</h2>
        <p class="cl-st" id="clSt"></p>
      </div>
      <div class="cl-bot" id="clBot"></div>
      <div class="cl-mix" id="clMix" hidden></div>`;
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
    el.addEventListener('click', onClick);
    setMode(mode);
    return el;
  }
  const ctl = (id, cls, ico, lab) => `<button type="button" class="cl-b ${cls}" data-a="${id}"><span>${ico}</span><em>${lab}</em></button>`;
  function setMode(mode, text) {
    const el = $('clScr'); if (!el) return; el.dataset.mode = mode; const b = $('clBot');
    if (mode === 'in') b.innerHTML = ctl('no', 'red', ICO.end, 'رفض') + ctl('yes', 'green', ICO.ans, 'رد');
    else if (mode === 'out') b.innerHTML = ctl('end', 'red', ICO.end, 'إلغاء');
    else if (mode === 'act') b.innerHTML = ctl('mute', C && C.muted ? 'on' : '', C && C.muted ? ICO.micoff : ICO.mic, C && C.muted ? 'إلغاء الكتم' : 'كتم') + (spkOk() ? ctl('spk', C && C.spk ? 'on' : '', ICO.spk, C && C.spk ? 'مكبّر' : 'سماعة') : '') + ctl('mix', '', ICO.mix, 'الصوت') + ctl('end', 'red', ICO.end, 'إنهاء');
    else b.innerHTML = '';
    if (text != null) st(text);
  }
  const st = t => { const e = $('clSt'); if (e) e.textContent = t; };
  function onClick(e) {
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
    if (a === 'yes') accept(); else if (a === 'no') endCall('decline', true); else if (a === 'end') endCall(C && C.connected ? 'done' : 'cancel', true);
    else if (a === 'mute') { C.muted = !C.muted; if (C.mg) C.mg.gain.value = C.muted ? 0 : MIX.m; setMode('act'); }
    else if (a === 'spk') { C.spk = !C.spk; try { Capacitor.Plugins.HekayaAudio.setSpeaker({ on: C.spk }); } catch (x) { } setMode('act'); }
    else if (a === 'mix') mixer();
    else if (a === 'mixx') { const m = $('clMix'); m.hidden = true; }
  }
  function mixer() {
    const m = $('clMix'); if (!m) return;
    if (!m.hidden) { m.hidden = true; return; }
    const row = (k, ic, lab, max) => `<div class="mx"><div class="mx-h"><span>${ic} ${lab}</span><b id="mv_${k}">${Math.round(MIX[k] * 100)}%</b></div><input type="range" min="0" max="${max}" value="${Math.round(MIX[k] * 100)}" data-k="${k}" style="--p:${Math.round(MIX[k] * 10000 / max)}%"></div>`;
    m.innerHTML = `<div class="mx-box"><i class="mx-grip"></i><h3>التحكم بالصوت</h3>${row('r', '🔊', 'صوت الطرف الآخر', 200)}${row('m', '🎙️', 'حساسية ميكروفونك', 150)}<button type="button" class="mx-ok" data-a="mixx">تم</button></div>`;
    m.hidden = false;
    m.oninput = e => { const r = e.target; if (r.type !== 'range') return; const k = r.dataset.k, v = r.value / 100; MIX[k] = v; lsS('lana_callmix', MIX); $('mv_' + k).textContent = r.value + '%'; r.style.setProperty('--p', (r.value * 100 / r.max) + '%'); if (k === 'r' && C && C.rg) C.rg.gain.value = v; if (k === 'm' && C && C.mg && !C.muted) C.mg.gain.value = v; };
    m.onclick = e => { if (e.target === m) m.hidden = true; };
  }
  function hide(delay) {
    cancelAnimationFrame(raf); clearInterval(tmr);
    const el = $('clScr'); if (!el) return;
    setTimeout(() => { el.classList.remove('on'); setTimeout(() => el.remove(), 300); }, delay || 0);
  }

  /* مستوى الصوت (موجة + هالة) */
  function level(an) { if (!an) return 0; const d = new Uint8Array(an.fftSize); an.getByteTimeDomainData(d); let s = 0; for (let i = 0; i < d.length; i++) { const v = (d[i] - 128) / 128; s += v * v; } return Math.min(1, Math.sqrt(s / d.length) * 5); }
  function anim() {
    const el = $('clScr'); if (!el || !C) return;
    const l = C.muted ? 0 : level(C.lan), r = level(C.ran);
    C.sl = (C.sl || 0) * .6 + l * .4; C.sr = (C.sr || 0) * .6 + r * .4;
    const pe = $('clPe'); if (pe) pe.style.setProperty('--lv', C.sr.toFixed(2));
    raf = requestAnimationFrame(anim);
  }

  /* ---------- الاتصال ---------- */
  const micStream = () => navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false });
  async function buildPC() {
    const ice = ((await api('/api/call/ice')).j || {}).iceServers || [{ urls: 'stun:stun.l.google.com:19302' }];
    const pc = new RTCPeerConnection({ iceServers: ice }); C.pc = pc; C.q = []; C.pend = [];
    const x = ac(), src = x.createMediaStreamSource(C.mic), g = x.createGain(), dst = x.createMediaStreamDestination(), an = x.createAnalyser();
    an.fftSize = 256; g.gain.value = C.muted ? 0 : MIX.m; src.connect(g); g.connect(dst); g.connect(an); C.mg = g; C.lan = an;
    dst.stream.getAudioTracks().forEach(t => pc.addTrack(t, dst.stream));
    pc.onicecandidate = e => { if (e.candidate) C.q.push(JSON.stringify(e.candidate)); };
    pc.ontrack = e => attachRemote(e.streams && e.streams[0] ? e.streams[0] : new MediaStream([e.track]));
    pc.onconnectionstatechange = () => {
      const s = pc.connectionState; if (!C || C.pc !== pc) return;
      if (s === 'connected') { clearTimeout(C.dc); onConnected(); }
      else if (s === 'failed') endCall('fail', true);
      else if (s === 'disconnected') { clearTimeout(C.dc); C.dc = setTimeout(() => { if (C && C.pc === pc && pc.connectionState !== 'connected') endCall('lost', true); }, 9000); }
    };
    C.fl = setInterval(flushIce, 400);
  }
  function attachRemote(stream) {
    if (!C || C.au) return;
    const au = C.au = new Audio(); au.srcObject = stream; au.muted = true; au.play().catch(() => { });
    const x = ac(), s = x.createMediaStreamSource(stream), g = x.createGain(), an = x.createAnalyser(); an.fftSize = 256; g.gain.value = MIX.r;
    s.connect(g); g.connect(x.destination); s.connect(an); C.rg = g; C.ran = an;
  }
  async function flushIce() { if (!C || !C.q || !C.q.length || !C.id) return; const l = C.q.splice(0, 20); for (const d of l) await post('/api/call/sig', { id: C.id, k: 'ice', d }); }
  function onConnected() {
    if (!C || C.connected) return; C.connected = true; C.t0 = Date.now(); ringStop(); setMode('act'); try { HK() && HK().connected(); } catch (e) { }
    clearInterval(tmr); tmr = setInterval(() => st(fmt((Date.now() - C.t0) / 1000)), 500); st('0:00');
    try { navigator.vibrate && navigator.vibrate(60); } catch (e) { }
  }
  async function onSig(s) {
    if (!C || !C.pc) return;
    try {
      if (s.k === 'answer' && C.dir === 'out' && !C.pc.remoteDescription) { await C.pc.setRemoteDescription(JSON.parse(s.d)); const p = C.pend.splice(0); for (const c of p) await C.pc.addIceCandidate(c).catch(() => { }); }
      else if (s.k === 'ice') { const c = JSON.parse(s.d); if (C.pc.remoteDescription) await C.pc.addIceCandidate(c).catch(() => { }); else C.pend.push(c); }
    } catch (e) { }
  }
  async function poll() {
    if (!C) return; const my = C;
    const r = await api('/api/call/poll?id=' + my.id + '&since=' + my.since);
    if (C !== my) return;
    if (r.ok) {
      my.since = r.j.n; for (const s of r.j.sig) await onSig(s);
      if (r.j.st === 'end') return finish(r.j.why);
      if (r.j.st === 'ans' && my.dir === 'out' && !my.connected) st('جارٍ التوصيل…');
    } else if (r.status === 404) return finish('done');
    if (C === my) my.pt = setTimeout(poll, my.connected ? 3500 : 900);
  }
  const WHY = { out: { done: 'انتهت المكالمة', decline: 'تم رفض المكالمة', miss: 'لم يرد', cancel: 'لم يرد' }, in: { done: 'انتهت المكالمة', decline: 'انتهت المكالمة', miss: 'اتصال فائت', cancel: 'اتصال فائت' } };
  function finish(why) {
    if (!C) return; const my = C;
    const txt = (WHY[my.dir][why] || 'انتهت المكالمة'); cleanup(); setMode('end', txt);
    const e = $('clScr'); if (e) e.classList.add('ended'); hide(1500);
  }
  function cleanup() {
    if (!C) return; const my = C; C = null; ringStop(); clearTimeout(my.pt); clearTimeout(my.dc); clearTimeout(my.to); clearInterval(my.fl); clearInterval(tmr); cancelAnimationFrame(raf);
    try { my.pc && my.pc.close(); } catch (e) { } try { my.mic && my.mic.getTracks().forEach(t => t.stop()); } catch (e) { } try { if (my.au) { my.au.pause(); my.au.srcObject = null; } } catch (e) { }
    my.dead = 1; try { HK() && HK().ended(); } catch (e) { }
  }
  async function endCall(why, tell) {
    if (!C) return; const my = C, id = my.id, was = my.connected;
    const reason = why === 'fail' ? 'فشل الاتصال' : why === 'lost' ? 'انقطع الاتصال' : null;
    if (tell && id) { await flushIce(); post('/api/call/end', { id, why: was ? 'hang' : (my.dir === 'out' ? (why === 'miss' ? 'miss' : 'cancel') : 'decline') }); }
    cleanup();
    const txt = reason || (why === 'miss' ? 'لم يرد' : why === 'decline' ? 'تم الرفض' : why === 'cancel' ? 'تم الإلغاء' : 'انتهت المكالمة');
    setMode('end', txt); const e = $('clScr'); if (e) e.classList.add('ended'); hide(1300);
  }

  async function start(peer, video) {
    if (NCALL()) {   // اتصال أصلي: شاشته وصوته منفصلان عن الصفحة
      pushAuth();
      try { if (window.HkCall.busy && window.HkCall.busy()) { window.HkCall.start(peer || '', '', ''); return; } } catch (e) { }
      if (!peer) return tt('اختر صديقًا للاتصال به');
      let p = {}; try { p = (PE().prof && PE().prof(peer)) || {}; } catch (e) { }
      if (!p.name || p.name === '—') { const r = await api('/api/profile/view?id=' + encodeURIComponent(peer)); if (r.ok && r.j && r.j.p) p = Object.assign({}, p, { name: r.j.p.name || p.name }); }
      try { const ph = (p.photo && p.photo.length < 300000) ? p.photo : ''; if (video && window.HkCall.startVideo) window.HkCall.startVideo(peer, p.name || '', ph); else window.HkCall.start(peer, p.name || '', ph); } catch (e) { tt('تعذّر بدء المكالمة'); }
      return;
    }
    if (C) return tt('أنت في مكالمة الآن');
    if (!peer) return tt('اختر صديقًا للاتصال به');
    if (!window.RTCPeerConnection || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return tt('جوالك لا يدعم المكالمات');
    ac(); C = { dir: 'out', peer, since: 0, muted: false }; screen(peer, 'out'); st('جارٍ الاتصال…'); const my = C;
    try { my.mic = await micStream(); } catch (e) { cleanup(); setMode('end', 'اسمح باستخدام الميكروفون من إعدادات الجوال'); hide(2200); return; }
    if (C !== my) { my.mic.getTracks().forEach(t => t.stop()); return; }
    await buildPC(); raf = requestAnimationFrame(anim);
    const off = await my.pc.createOffer({ offerToReceiveAudio: true }); await my.pc.setLocalDescription(off);
    const r = await post('/api/call/start', { to: peer, offer: JSON.stringify(my.pc.localDescription) });
    if (C !== my) { if (r.ok && r.j && r.j.id) post('/api/call/end', { id: r.j.id, why: 'cancel' }); return; }
    if (!r.ok) {
      const er = r.j && r.j.error; cleanup(); setMode('end', er === 'busy' ? 'الخط مشغول الآن' : er === 'refused' ? 'لا يستقبل المكالمات حاليًا' : er === 'not_friends' ? 'لا يمكنك الاتصال به' : 'تعذّر الاتصال، حاول مرة ثانية'); hide(2000); return;
    }
    my.id = r.j.id; st('يرنّ…'); ringStart('out'); my.pt = setTimeout(poll, 700);
    my.to = setTimeout(() => { if (C === my && !my.connected && !my.ansSeen) endCall('miss', true); }, (r.j.ring || 35000) - 2000);
  }

  async function incoming(info) {
    if (NCALL()) return;   // الاتصال الوارد تعرضه الشاشة الأصلية
    if (C || !info || !info.id) return;
    clearNotifs(); ac(); C = { dir: 'in', id: info.id, peer: info.from, since: 0, muted: false }; const my = C;
    screen(info.from, 'in', info.name); st('يتصل بك…'); ringStart('in');
    my.to = setTimeout(() => { if (C === my && !my.connected && !my.acc) { cleanup(); setMode('end', 'اتصال فائت'); hide(1200); } }, Math.max(2000, (info.left || 30000)));
    const rp = async () => {
      if (C !== my || my.acc) return;
      const r = await api('/api/call/poll?id=' + my.id + '&since=0');
      if (C !== my || my.acc) return;
      if (r.ok && r.j.st === 'end') { cleanup(); setMode('end', 'اتصال فائت'); hide(1200); return; }
      my.pt = setTimeout(rp, 2500);
    };
    my.pt = setTimeout(rp, 2500);
  }
  async function accept() {
    const my = C; if (!my || my.acc) return; my.acc = 1; ringStop(); clearTimeout(my.to); clearTimeout(my.pt); setMode('act'); st('جارٍ التوصيل…'); ac();
    try { my.mic = await micStream(); } catch (e) { post('/api/call/end', { id: my.id, why: 'decline' }); cleanup(); setMode('end', 'اسمح باستخدام الميكروفون من إعدادات الجوال'); hide(2200); return; }
    if (C !== my) return;
    const r0 = await api('/api/call/poll?id=' + my.id + '&since=0');
    if (!r0.ok || r0.j.st === 'end') { cleanup(); setMode('end', 'اتصال فائت'); hide(1300); return; }
    await buildPC(); raf = requestAnimationFrame(anim);
    const of = r0.j.sig.find(s => s.k === 'offer'); my.since = r0.j.n;
    if (!of) { endCall('fail', true); return; }
    try {
      await my.pc.setRemoteDescription(JSON.parse(of.d));
      for (const s of r0.j.sig) if (s.k === 'ice') await onSig(s);
      const an = await my.pc.createAnswer(); await my.pc.setLocalDescription(an);
      const ok = await post('/api/call/answer', { id: my.id }); if (!ok.ok) { cleanup(); setMode('end', 'اتصال فائت'); hide(1300); return; }
      await post('/api/call/sig', { id: my.id, k: 'answer', d: JSON.stringify(my.pc.localDescription) });
      my.pt = setTimeout(poll, 500);
    } catch (e) { endCall('fail', true); }
  }

  /* ---------- كشف الاتصال الوارد ---------- */
  let chk = 0;
  async function checkInc() {
    if (C || !isIn() || document.hidden || Date.now() - chk < 1500) return; chk = Date.now();
    const r = await api('/api/call/inc'); if (r.ok && r.j && r.j.call && !C && r.j.call.left > 2500) incoming(r.j.call);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkInc(); });
  setTimeout(checkInc, 3500);
  if (!NATIVE) setInterval(() => { if (!document.hidden) checkInc(); }, 15000);
  (function pn() {
    let n = 0; const t = setInterval(() => {
      try {
        const PN = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.PushNotifications;
        if (PN && PN.addListener) { clearInterval(t); PN.addListener('pushNotificationReceived', x => { if (x && x.data && x.data.kind === 'call') { chk = 0; checkInc(); } }); PN.addListener('pushNotificationActionPerformed', x => { if (x && x.notification && x.notification.data && x.notification.data.kind === 'call') { chk = 0; setTimeout(checkInc, 600); } }); }
      } catch (e) { }
      if (++n > 30) clearInterval(t);
    }, 1000);
  })();
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => { try { if (e.data && (e.data.kind === 'call' || (e.data.payload && e.data.payload.kind === 'call'))) { chk = 0; checkInc(); } } catch (x) { } });

  /* ---------- فتح من إشعار المكالمة (رد / عرض) ---------- */
  function clearNotifs() { try { const PN = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.PushNotifications; PN && PN.removeAllDeliveredNotifications && PN.removeAllDeliveredNotifications(); } catch (e) { } }
  async function fromLink(url) {
    const ms = /^hekaya:\/\/call\/start\?id=([A-Za-z0-9_-]+)/.exec(String(url || '')); if (ms) { setTimeout(() => { try { start(ms[1], false); } catch (e) { } }, 1000); return; }
    const m = /^hekaya:\/\/call\/(accept|ring)\?id=([a-z0-9]+)/.exec(String(url || '')); if (!m) return;
    if (NCALL() && !window.__hkHeadless) return;
    const want = m[1] === 'accept'; let n = 0;
    const go = async () => {
      if (C && C.id === m[2]) { if (want && !C.acc && C.dir === 'in') accept(); return; }
      const r = await api('/api/call/inc');
      if (r.ok && r.j && r.j.call && r.j.call.id === m[2] && !C) { chk = 0; await incoming(r.j.call); clearNotifs(); if (want) accept(); }
      else if (r.ok && r.j && !r.j.call) { return; }
      else if (++n < 12) setTimeout(go, 1200);
    };
    go();
  }
  (function dl() {
    let n = 0; const t = setInterval(() => {
      try {
        const A = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.App;
        if (A && A.addListener) { clearInterval(t); A.addListener('appUrlOpen', e => fromLink(e && e.url)); A.getLaunchUrl && A.getLaunchUrl().then(r => { if (r && r.url) setTimeout(() => fromLink(r.url), 1200); }).catch(() => { }); }
      } catch (e) { }
      if (++n > 30) clearInterval(t);
    }, 700);
  })();

  if (HLM) setTimeout(() => fromLink('hekaya://call/accept?id=' + HLM[1]), 1800);

  /* ---------- زر الاتصال في المحادثة ---------- */
  function mountBtn() {
    const acts = document.querySelector('#v-pchat .ch-acts'); if (!acts || $('pcCall')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ico pc-call'; b.id = 'pcCall'; b.setAttribute('aria-label', 'اتصال صوتي'); b.title = 'اتصال صوتي';
    b.innerHTML = '<svg viewBox="0 0 24 24" class="i" style="fill:currentColor"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg>';
    b.onclick = () => { const id = PE().otherId && PE().otherId(); if (NCALL()) pickSheet(id); else start(id); };
    acts.insertBefore(b, acts.firstChild);
  }
  function pickSheet(id) {
    if (!id) return tt('اختر صديقًا للاتصال به');
    const old = $('clPick'); if (old) old.remove();
    let p = {}; try { p = (PE().prof && PE().prof(id)) || {}; } catch (e) { }
    const el = document.createElement('div'); el.id = 'clPick';
    el.innerHTML = `<div class="cpk-box"><i class="mx-grip"></i><div class="cpk-who">${avHtml(id, p.name)}<b>${esc(p.name || '')}</b><small>اختر نوع المكالمة</small></div>
      <div class="cpk-row"><button type="button" data-t="v" class="cpk-b cpk-voice"><span><svg viewBox="0 0 24 24" style="fill:currentColor"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg></span><b>صوت</b><em>مكالمة صوتية</em></button>
      <button type="button" data-t="c" class="cpk-b cpk-cam"><span><svg viewBox="0 0 24 24" style="fill:currentColor"><path d="M15 8v8H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h10zm1 3 5-3v8l-5-3v-2z"/></svg></span><b>كاميرا</b><em>مكالمة فيديو</em></button></div></div>`;
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
    const close = () => { el.classList.remove('on'); setTimeout(() => el.remove(), 250); };
    el.addEventListener('click', e => { if (e.target === el) return close(); const x = e.target.closest('[data-t]'); if (!x) return; close(); start(id, x.dataset.t === 'c'); });
  }
  mountBtn(); setTimeout(mountBtn, 800); document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-go="pchat"],[data-nav]')) setTimeout(mountBtn, 300); }, true);
  const mo = new MutationObserver(() => { if (!$('pcCall')) mountBtn(); }); mo.observe(document.body, { childList: true, subtree: true });

  /* ---------- شريط المكالمة الجارية (أصلية) ---------- */
  (function () {
    let bar = null, last = '';
    const f = s => { s = Math.max(0, s | 0); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    function tick() {
      let i = ''; try { i = NCALL() && window.HkCall.info ? String(window.HkCall.info() || '') : ''; } catch (e) { }
      if (!i) { if (bar) { bar.remove(); bar = null; document.documentElement.classList.remove('hascall'); } last = ''; return; }
      const a = i.split('|'), st = a[0], nm = a[1] || '', t0 = +a[2] || 0;
      const tx = st === 'active' && t0 ? f((Date.now() - t0) / 1000) : (st === 'ringing' ? 'يرنّ…' : 'جارٍ الاتصال…');
      if (!bar) {
        bar = document.createElement('button'); bar.type = 'button'; bar.id = 'clBar';
        bar.onclick = () => { try { window.HkCall.open(); } catch (e) { } };
        document.body.appendChild(bar); document.documentElement.classList.add('hascall');
      }
      const h = '📞 ' + (nm ? nm + ' · ' : '') + tx + ' — اضغط للعودة للمكالمة';
      if (h !== last) { bar.textContent = h; last = h; }
    }
    setInterval(tick, 1000); setTimeout(tick, 600);
  })();

  /* ---------- من يستطيع الاتصال بي ---------- */
  const PERMS = [['all', '🌍', 'الجميع', 'أي شخص يستطيع الاتصال بك'], ['friends', '👥', 'الأصدقاء فقط', 'أصدقاؤك وشريكك'], ['partner', '💞', 'الشريك فقط', 'شريكك فقط'], ['none', '🔕', 'لا أحد', 'لا تستقبل أي مكالمات']];
  async function permSheet() {
    const old = $('clPerm'); if (old) old.remove();
    const r = await api('/api/call/perm'); const cur = (r.j && r.j.v) || 'friends';
    const el = document.createElement('div'); el.id = 'clPerm';
    el.innerHTML = `<div class="cp-box"><i class="mx-grip"></i><h3>من يستطيع الاتصال بي؟</h3><div class="cp-l">${PERMS.map(p => `<button type="button" data-v="${p[0]}" class="${p[0] === cur ? 'on' : ''}"><span>${p[1]}</span><div><b>${p[2]}</b><small>${p[3]}</small></div><i></i></button>`).join('')}</div></div>`;
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
    const close = () => { el.classList.remove('on'); setTimeout(() => el.remove(), 250); };
    el.addEventListener('click', async e => { if (e.target === el) return close(); const b = e.target.closest('[data-v]'); if (!b) return; el.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); const s = await post('/api/call/perm', { v: b.dataset.v }); tt(s.ok ? 'تم الحفظ ✅' : 'تعذّر الحفظ'); setTimeout(close, 350); });
  }

  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-callback]'); if (!b) return; const id = PE().otherId && PE().otherId(); if (id) start(id, b.dataset.callback === '1'); });
  window.callUI = { hangup() { if (C) endCall('hang', true); else try { HK() && HK().ended(); } catch (e) { } }, start, permSheet, active: () => !!$('clScr'), back() { const m = $('clMix'); if (m && !m.hidden) { m.hidden = true; return true; } return true; } };
})();
