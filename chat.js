/* ===================== الرسائل (المحادثة) ===================== */
let history_ = store.get('chat', []);
const SUGGEST = ['اشتقتلك 🥺', 'شلونك حبيبي؟', 'احچيلي شي حلو', 'شنو سويت اليوم؟', 'گولي أحبك', 'تصبح على خير 🌙'];
const fmtTime = ts => new Date(ts).toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' });
function dayLabel(ts) {
  const d = new Date(ts), t = today0(), diff = Math.round((t - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / DAY);
  return diff === 0 ? 'اليوم' : diff === 1 ? 'أمس' : d.toLocaleDateString(LOC, { day: 'numeric', month: 'long' });
}
const myAv = () => { try { const m = window.people && people.me && people.me(); return (m && m.photo) || USER_AV; } catch (e) { return USER_AV; } };
function bubble(m, i) {
  const time = m.t ? `<time>${fmtTime(m.t)}</time>` : '';
  if (m.kid) return `<div class="crow me kidm"><div class="bub me" style="background:linear-gradient(135deg,#ff8fc4,#c46bff)">👧 ${esc(m.text)}${time}</div></div>`;
  if (m.role === 'user') return `<div class="crow me"><img class="av" src="${myAv()}" alt=""><div class="bub me">${esc(m.text)}${time}</div></div>`;
  if (m.err) return `<div class="crow bot"><div class="bub err">${esc(m.text)}<div class="retry"><button type="button" class="btn ghost sm" data-retry="1">${ic('refresh')}إعادة المحاولة</button></div></div><img class="av" src="${bot.av()}" alt=""></div>`;
  return `<div class="crow bot"><div class="bub bot">${esc(m.text)}<div class="bact"><button type="button" class="speak" data-speak="${i}">${ic('speaker')}اسمعه</button>${time}</div></div><img class="av" src="${bot.av()}" alt=""></div>`;
}
function renderChat() {
  if (!history_.length) history_ = [{ role: 'model', text: bot.greeting() }];
  bot.applyUI(); if (bot.av()) $('chatAv').src = bot.av();
  let html = '', prev = null;
  history_.forEach((m, i) => {
    const k = dayKey(m.t ? new Date(m.t) : new Date());
    if (k !== prev) { html += `<div class="day">${m.t ? dayLabel(m.t) : 'اليوم'}</div>`; prev = k; }
    html += bubble(m, i);
  });
  $('log').innerHTML = html;
  const on = cfg().speak; $('speakOn').classList.toggle('on', on); $('speakOn').setAttribute('aria-pressed', on);
  const few = !history_.some(m => m.role === 'user');
  $('sugs').hidden = !few;
  if (few) $('sugs').innerHTML = (bot.sugs() || SUGGEST).map(s => `<button type="button" data-sug="${esc(s)}">${esc(s)}</button>`).join('');
  $('log').scrollTop = $('log').scrollHeight;
}
function showTyping() {
  const log = $('log');
  log.insertAdjacentHTML('beforeend', `<div class="crow bot typing" id="typing"><div class="bub bot"><span class="tdots"><i></i><i></i><i></i></span></div><img class="av" src="${bot.av()}" alt=""></div>`);
  $('chatSub').textContent = bot.botOn() ? 'يكتب…' : 'يكتب الحين…';
  log.scrollTop = log.scrollHeight;
}
function hideTyping() { const x = $('typing'); if (x) x.remove(); $('chatSub').textContent = bot.botOn() ? 'أونلاين' : 'أونلاين · يحچي وياج'; }
function pushMsg(role, text, err) {
  history_.push({ role: role === 'user' ? 'user' : 'model', text, err: !!err, t: Date.now() });
  history_ = history_.slice(-40); store.set('chat', history_);
}
function friendlyErr(err) {
  const w = (err && err.why) || '', m = String(err && err.message || err || '');
  const f = bot.botOn() ? '' : 'ي';
  if (w === 'quota' || /quota|429|exhaust|rate/i.test(m)) return 'الحصة خلصت مؤقتاً، جرّب بعد شوية ⏳';
  if (w === 'net' || /fetch|network|timeout|abort/i.test(m)) return 'تأكد من الإنترنت وجرّب مرة ثانية 📶';
  if (w === 'key') return 'مفتاح الذكاء الاصطناعي مرفوض أو منتهي (يحتاج المسؤول يحدّثه) 🔑';
  if (w === 'model') return 'موديل الذكاء الاصطناعي غير متاح حالياً، المسؤول يحتاج يحدّثه 🛠';
  return 'صار خلل بسيط، جرّب مرة ثانية 💗';
}
/* ---- الذكاء الاصطناعي: مفاتيح متعددة × موديلات متعددة + مهلة + إعادة محاولة + سبب واضح ---- */
const AI_MAX_MSG = 3500;
function aiKeys() { const ks = [typeof API_KEY === 'string' ? API_KEY : '', typeof KID_KEY === 'string' ? KID_KEY : '', ...(typeof KID_KEYS_EXTRA !== 'undefined' ? KID_KEYS_EXTRA : [])]; return ks.filter((k, i, a) => k && a.indexOf(k) === i); }
function aiReason(status, msg) {
  const m = String(msg || '');
  if (status === 429 || /quota|exhaust|rate/i.test(m)) return 'quota';
  if (status === 401 || status === 403 || /api key|leaked|permission|denied|disabled|expired|invalid/i.test(m)) return 'key';
  if (status === 404 || /not found|not supported/i.test(m)) return 'model';
  if (status === 0 || /abort|timeout|fetch|network|failed to/i.test(m)) return 'net';
  return 'other';
}
async function aiCall(model, key, body, ms) {
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), ms);
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { status: res.status, err: (data.error && data.error.message) || ('HTTP ' + res.status) };
    const cand = (data.candidates || [])[0] || {};
    const text = ((cand.content && cand.content.parts) || []).map(p => p.text || '').join('').trim();
    if (text) return { text };
    return { status: 200, err: data.promptFeedback && data.promptFeedback.blockReason ? 'blocked ' + data.promptFeedback.blockReason : 'رد فارغ ' + (cand.finishReason || '') };
  } catch (e) { return { status: 0, err: e && e.name === 'AbortError' ? 'timeout' : (e.message || 'network') }; }
  finally { clearTimeout(to); }
}
async function askChat() {
  /* سجل صالح: يبدأ بـ user، أدوار متناوبة (يدمج المتتالية)، نص غير فارغ ومقصوص */
  const raw = history_.filter(m => !m.err && m.text && String(m.text).trim()).slice(-16).map(m => ({ role: m.role === 'user' ? 'user' : 'model', text: String(m.kid ? 'ابنتكم الصغيرة تكتب لك: ' + m.text : m.text).slice(0, AI_MAX_MSG) }));
  const contents = [];
  for (const m of raw) { const l = contents[contents.length - 1]; if (l && l.role === m.role) l.parts[0].text += '\n' + m.text; else contents.push({ role: m.role, parts: [{ text: m.text }] }); }
  while (contents.length && contents[0].role !== 'user') contents.shift();
  if (!contents.length) throw new Error('لا توجد رسالة');
  const sys = bot.system() + (typeof kidCtx === 'function' ? kidCtx() : '') + (history_.length && history_[history_.length - 1].kid ? '\nملاحظة: آخر رسالة جاءتك من ابنتكم الصغيرة (طفلة) وليس من غدير. ردّ عليها كأب حنون بجملة أو جملتين قصيرتين وبسيطتين.' : '');
  const bodyFor = model => { const gc = { temperature: 0.9, maxOutputTokens: 600 }; if (/gemini-2\.5/.test(model)) gc.thinkingConfig = { thinkingBudget: 0 }; return JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents, generationConfig: gc }); };
  /* 1) وكيل السيرفر إن كان مفتاحه مضبوطاً (المفتاح لا يظهر بالتطبيق) */
  try {
    const r = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json', authorization: 'Bearer ' + getToken() }, body: JSON.stringify({ system: sys, contents }) });
    if (r.ok) { const j = await r.json().catch(() => null); if (j && j.text) return j.text; }
  } catch (e) { }
  /* 2) مباشرة: كل موديل × كل مفتاح، وإعادة محاولة واحدة لأخطاء الشبكة/الخادم */
  const keys = aiKeys(), seen = {}; let last = { status: 0, err: 'لا يوجد مفتاح' }, bad = {};
  outer: for (const model of CHAT_MODELS) {
    for (const key of keys) {
      if (bad[key]) continue;
      for (let t = 0; t < 2; t++) {
        const r = await aiCall(model, key, bodyFor(model), 20000);
        if (r.text) return r.text;
        last = r; const why = aiReason(r.status, r.err); seen[why] = (seen[why] || 0) + 1;
        if (why === 'key') { bad[key] = 1; break; }
        if (why === 'quota' || why === 'model') break;
        if (t === 0 && (why === 'net' || r.status >= 500)) { await new Promise(x => setTimeout(x, 700)); continue; }
        break;
      }
    }
  }
  try { console.warn('[chat-ai] failed', last, seen); } catch (e) { }
  const e = new Error(last.err || 'خطأ'); e.why = seen.quota ? 'quota' : (seen.net && !seen.key && !seen.model) ? 'net' : seen.key ? 'key' : seen.model ? 'model' : 'other'; e.status = last.status; throw e;
}
async function respond() {
  showTyping(); $('chatSend').disabled = true;
  try {
    const reply = await askChat();
    pushMsg('model', reply);
    if (cfg().speak) speak(reply);
  } catch (err) {
    pushMsg('model', '⚠️ ما كدرت أرد هسه. ' + friendlyErr(err), true);
  } finally {
    hideTyping(); $('chatSend').disabled = false; renderChat();
  }
}
function growInput() { const t = $('chatIn'); t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 130) + 'px'; }
$('composer').addEventListener('submit', e => {
  e.preventDefault();
  if ($('chatSend').disabled) return;
  const input = $('chatIn'), text = input.value.trim();
  if (!text) return;
  input.value = ''; growInput(); pushMsg('user', text); renderChat(); respond();
});
$('chatIn').addEventListener('input', growInput);
$('chatIn').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('composer').requestSubmit(); } });
$('chatIn').addEventListener('focus', () => { if (innerWidth < 760) document.body.classList.add('kb'); setTimeout(() => { $('log').scrollTop = $('log').scrollHeight; }, 250); });
$('chatIn').addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== $('chatIn')) document.body.classList.remove('kb'); }, 120));
$('sugs').addEventListener('click', e => { const b = e.target.closest('[data-sug]'); if (!b) return; $('chatIn').value = b.dataset.sug; $('composer').requestSubmit(); });
$('clearChat').onclick = () => { if (history_.length > 1 && !confirm('تمسح المحادثة؟')) return; history_ = []; store.del('chat'); renderChat(); };
$('speakOn').onclick = () => { const c = cfg(); c.speak = !c.speak; saveCfg(c); renderChat(); toast(c.speak ? 'راح يقرأ لج الردود 🔊' : 'انطفى القراءة'); };
$('log').addEventListener('click', e => {
  const r = e.target.closest('[data-retry]');
  if (r) { if ($('chatSend').disabled) return; if (history_.length && history_[history_.length - 1].err) history_.pop(); store.set('chat', history_); renderChat(); respond(); return; }
  const b = e.target.closest('[data-speak]'); if (!b) return;
  const m = history_[+b.dataset.speak]; if (m) speak(m.text);
});

/* ----- الصوت: الإدخال (المايك) ----- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null, micState = 'idle', micT0 = 0, micText = '';
const micEl = $('mic');
function micStart(e) {
  if (micState !== 'idle') return;
  if (!SR) return toast('المتصفح ما يدعم المايك');
  if (!window.isSecureContext) return toast('المايك يحتاج رابط https');
  micText = '';
  rec = new SR(); rec.lang = 'ar-IQ'; rec.continuous = true; rec.interimResults = true;
  rec.onresult = ev => { let t = ''; for (let i = 0; i < ev.results.length; i++) t += ev.results[i][0].transcript; micText = t; if (!$('review').hidden) $('rvText').textContent = t || 'أسمعج…'; };
  rec.onerror = ev => { if (ev.error === 'not-allowed') toast('اسمحي للمتصفح يستخدم المايك'); };
  rec.onend = () => { if (micState === 'review') showReview(); };
  try { rec.start(); } catch (err) { return; }
  micState = 'hold'; micT0 = Date.now(); tap();
  micEl.classList.add('rec');
}
function micRelease() {
  if (micState !== 'hold') return;
  micEl.classList.remove('rec');
  const held = Date.now() - micT0;
  if (held < 3000) {
    micState = 'idle';
    try { rec.abort(); } catch (e) {}
    toast('اضغطي مطوّلاً 3 ثواني على الأقل 🎙️');
    return;
  }
  micState = 'review';
  try { rec.stop(); } catch (e) {}
  setTimeout(() => { if (micState === 'review') showReview(); }, 900);
}
function showReview() {
  $('review').hidden = false;
  $('rvText').textContent = micText || 'ما سمعت شي، جرّبي مرة ثانية';
  $('rvSend').disabled = !micText;
}
function stopMic() {
  if (micState === 'idle') return;
  try { rec && rec.abort(); } catch (e) {}
  micState = 'idle'; micEl.classList.remove('rec');
  $('review').hidden = true;
}
micEl.addEventListener('pointerdown', e => { e.preventDefault(); micEl.setPointerCapture?.(e.pointerId); micStart(e); });
micEl.addEventListener('pointerup', micRelease);
micEl.addEventListener('pointercancel', micRelease);
micEl.addEventListener('lostpointercapture', micRelease);
micEl.addEventListener('contextmenu', e => e.preventDefault());
$('rvCancel').onclick = () => { $('chatIn').value = ''; stopMic(); };
$('rvSend').onclick = () => {
  const t = micText.trim(); stopMic();
  if (!t) return;
  $('chatIn').value = t; $('composer').requestSubmit();
};

/* ----- الصوت: القراءة (Gemini TTS) ----- */
let actx = null, curSrc = null;
function stopSpeaking() { try { curSrc && curSrc.stop(); } catch (e) {} curSrc = null; }
function cleanForSpeech(t) {
  return t.replace(/\p{Extended_Pictographic}/gu, '').replace(/[*_`#>~\[\]]/g, '').replace(/\s+/g, ' ').trim();
}
function playPCM(b64) {
  const bin = atob(b64), n = bin.length >> 1, f = new Float32Array(n);
  for (let i = 0; i < n; i++) { let v = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); if (v & 0x8000) v -= 0x10000; f[i] = v / 32768; }
  actx = actx || new (window.AudioContext || window.webkitAudioContext)();
  if (actx.state === 'suspended') actx.resume();
  const buf = actx.createBuffer(1, n, 24000); buf.getChannelData(0).set(f);
  const src = actx.createBufferSource(); src.buffer = buf; src.connect(actx.destination);
  stopSpeaking(); curSrc = src; src.start();
}
async function speak(text) {
  const clean = cleanForSpeech(text); if (!clean) return;
  stopSpeaking(); toast('يجهّز الصوت…');
  for (const model of TTS_MODELS) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': API_KEY },
        body: JSON.stringify({ contents: [{ parts: [{ text: clean }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: cfg().voice } } } } })
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 429) return toast('حصة الصوت خلصت اليوم ⏳');
      if (!res.ok) continue;
      const part = (((data.candidates || [])[0] || {}).content?.parts || []).find(p => p.inlineData);
      if (!part) continue;
      return playPCM(part.inlineData.data);
    } catch (e) { /* جرّب الموديل الثاني */ }
  }
  toast('ما كدرت أقرأ الرد');
}

/* ===================== الإعدادات ===================== */
function renderSettings() {
  const c = cfg();
  $('themes').innerHTML = THEMES.map(([k, n, col]) => `<button type="button" class="theme ${c.theme === k ? 'on' : ''}" data-theme="${k}" aria-pressed="${c.theme === k}"><i style="background:radial-gradient(circle at 30% 28%,#fff9,${col} 62%)"></i>${n}</button>`).join('');
  $('voices').innerHTML = VOICES.map(([k, n]) => { const [a, b] = n.split(' · '); return `<button type="button" class="voice ${c.voice === k ? 'on' : ''}" data-voice="${k}"><b>${a}</b><small>${b || ''}</small></button>`; }).join('');
  $('fxOn').checked = !!c.fx; $('speakDefault').checked = !!c.speak;
}
$('themes').addEventListener('click', e => { const b = e.target.closest('[data-theme]'); if (!b) return; const c = cfg(); c.theme = b.dataset.theme; saveCfg(c); applyCfg(); renderSettings(); });
$('voices').addEventListener('click', e => { const b = e.target.closest('[data-voice]'); if (!b) return; const c = cfg(); c.voice = b.dataset.voice; saveCfg(c); renderSettings(); toast('تم اختيار الصوت'); });
$('fxOn').onchange = e => { const c = cfg(); c.fx = e.target.checked; saveCfg(c); applyCfg(); };
$('speakDefault').onchange = e => { const c = cfg(); c.speak = e.target.checked; saveCfg(c); };
$('wipe').onclick = () => {
  if (!confirm('تمسح المحادثة والمحفوظة والرسائل الشخصية؟')) return;
  ['chat', 'favs', 'streak'].forEach(k => store.del(k));
  history_ = []; toast('انمسحت البيانات');
};

// عسل تراسل بابا: تظهر رسالتها بالمحادثة وتنتظر رد البوت
window.kidChatSend = async function (text) {
  history_.push({ role: 'user', text, kid: true, t: Date.now() }); history_ = history_.slice(-40); store.set('chat', history_); renderChat();
  if ($('chatSend').disabled) return null;
  showTyping(); $('chatSend').disabled = true; let reply = null;
  try { reply = await askChat(); pushMsg('model', reply); } catch (e) { reply = null; }
  finally { hideTyping(); $('chatSend').disabled = false; renderChat(); }
  return reply;
};
