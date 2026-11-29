// لنا إحنا — السيرفر (Cloudflare Worker)
// المرحلة 2أ: تسجيل الدخول بالرمز + جلسات. الرمز يُحفظ في Secret باسم PIN ولا يظهر في أي ملف.

const enc = new TextEncoder();
const HOUR = 3600, DAY = 86400;
const SESSION_TTL = 180 * DAY;     // الجلسة تنتهي بعد 180 يومًا بلا استعمال
const IP_FREE_TRIES = 5;           // محاولات خاطئة مسموحة لكل عنوان قبل القفل
const GLOBAL_FAIL_LIMIT = 40;      // حد المحاولات الخاطئة الكلية في 10 دقائق (حماية من التخمين الموزّع)
const MAX_BLOB = 40 * 1024 * 1024; // أكبر ملف يُرفع (40MB)
const BLOB_STORES = new Set(['lna-album/photos', 'lna-kidalbum/p', 'lna-kid/v', 'lna-kvoice/v', 'lna-kvoice/l', 'lna-music/f']);

/* ---------- الحسابات (تُخزَّن في قاعدة البيانات؛ هذي بذرة أول تشغيل فقط) ---------- */
const SEED = {
  m1: { login: 'mg', name: 'مصطفى', salt: '210f42c65e78b1770556727b76246d85', hash: 'c0b7e991e586a3b7fa80601a111e21e2b97cdef40a060f2634ccfd3359cc4c3f', role: 'admin', status: 'active', birth: '2001-02-25', partner: 'g1', space: 'shared' },
  g1: { login: 'gm', name: 'غدير', salt: '3c806eb86954137d7fb03727546496ff', hash: '643a0a21dce6584c873a9dba5b930f3574fabf352e31e9343e704f2a1997e761', role: 'user', status: 'disabled', note: 'تم إيقاف الحساب', birth: '1998-04-16', partner: 'm1', space: 'shared' }
};
const hexToBytes = h => new Uint8Array(h.match(/../g).map(x => parseInt(x, 16)));
async function pbk(pass, saltHex) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: hexToBytes(saltHex), iterations: 100000 }, key, 256);
  return [...new Uint8Array(bits)].map(x => x.toString(16).padStart(2, '0')).join('');
}
const PRIVATE_KEY = /^(ses|usr|msg|seen|typ|pres|sub|acc|sys|ns|fr|bl|nt|cr|ytc|st|sh|pr|fd|po|sv)_/;     // مفاتيح خاصة بالسيرفر: لا تُرسل ولا تُكتب عبر /api/state
const UIDS = new WeakMap();
const ACCS = new WeakMap(), BLK = new WeakMap();
const PAGE_IDS = ['pchat', 'chat', 'daily', 'album', 'games', 'couple', 'bd', 'miles', 'occ', 'garden', 'news', 'cinema', 'draw', 'asal', 'settings', 'more'];
const STATUSES = ['active', 'pending', 'disabled', 'suspended', 'banned'];


/* ---------- إشعارات الدفع (Web Push + VAPID) ---------- */
const VAPID = { pub: 'BFqfC9mE3kWr31HDpM6WEra-JvvnrMulIZiJ77HctFFTU00ZidGzynhlmSevpTN0sFvrTqR2-fNnmjauLNEb6wE', d: 'fCvt5dC6a0v8zvD4kX0QmNWG3MuiBIrRRT381zGfQQg', x: 'Wp8L2YTeRavfUcOkzpYStr4m--esy6UhmInvsdy0UVM', y: 'U00ZidGzynhlmSevpTN0sFvrTqR2-fNnmjauLNEb6wE' };
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - s.length % 4) % 4)), c => c.charCodeAt(0));
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
async function vapidAuth(endpoint) {
  const aud = new URL(endpoint).origin;
  const h = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))), pl = b64u(enc.encode(JSON.stringify({ aud, exp: now() + 12 * HOUR, sub: 'mailto:admin@lana-ihna.app' })));
  const key = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', d: VAPID.d, x: VAPID.x, y: VAPID.y, ext: true }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(h + '.' + pl));
  return 'vapid t=' + h + '.' + pl + '.' + b64u(sig) + ', k=' + VAPID.pub;
}
async function hkdf(salt, ikm, info, len) {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, len * 8));
}
async function encryptPush(sub, text) {            // RFC 8291 (aes128gcm)
  const ua = unb64u(sub.keys.p256dh), auth = unb64u(sub.keys.auth);
  const eph = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', eph.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, eph.privateKey, 256));
  const prk = await hkdf(auth, ecdh, cat(enc.encode('WebPush: info\0'), ua, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, prk, enc.encode('Content-Encoding: aes128gcm\0'), 16), nonce = await hkdf(salt, prk, enc.encode('Content-Encoding: nonce\0'), 12);
  const aes = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aes, cat(enc.encode(text), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0]), new Uint8Array([65]), asPub, ct);
}

/* ---------- إشعارات أندرويد عبر Firebase (FCM HTTP v1) ---------- */
let FCM_TOK = { t: '', exp: 0 };
async function fcmToken(env) {
  if (FCM_TOK.t && FCM_TOK.exp > Date.now() + 120000) return FCM_TOK.t;
  const sa = JSON.parse(env.FCM_KEY), iat = now();
  const h = b64u(enc.encode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))), pl = b64u(enc.encode(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging', aud: 'https://oauth2.googleapis.com/token', iat, exp: iat + 3600 })));
  const der = Uint8Array.from(atob(sa.private_key.replace(/-----[A-Z ]+-----/g, '').replace(/\s+/g, '')), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, enc.encode(h + '.' + pl));
  const r = await fetch(env.FCM_TOKEN_URL || 'https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'grant_type=' + encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer') + '&assertion=' + h + '.' + pl + '.' + b64u(sig) });
  const j = await r.json(); if (!j.access_token) throw new Error('fcm_auth');
  FCM_TOK = { t: j.access_token, exp: Date.now() + (j.expires_in || 3600) * 1000 };
  return FCM_TOK.t;
}
async function fcmSend(env, token, payload) {
  const sa = JSON.parse(env.FCM_KEY), at = await fcmToken(env);
  const res = await fetch(env.FCM_SEND_URL || ('https://fcm.googleapis.com/v1/projects/' + sa.project_id + '/messages:send'), {
    method: 'POST', headers: { authorization: 'Bearer ' + at, 'content-type': 'application/json' },
    body: JSON.stringify({ message: (() => {
      const data = { kind: String(payload.kind), call: String(payload.call || ''), go: String(payload.go || 'home'), title: String(payload.title || ''), body: String(payload.body || ''), dt: String(payload.dt || ''), base: String(payload.base || ''), name: String(payload.name || ''), frm: String(payload.from || ''), tag: String(payload.tag || ''), channel: String(payload.channel || '') };
      if (payload.kind === 'callend') return { token, android: { priority: 'HIGH', ttl: '30s' }, data };
      if (payload.kind === 'call' && payload.native) return { token, android: { priority: 'HIGH', ttl: '35s' }, data };
      if (payload.kind === 'msg' && payload.native && payload.bubble) return { token, android: { priority: 'HIGH', ttl: '86400s' }, data };   // رسالة بيانات فقط ليعرضها التطبيق مع الفقاعة
      return { token, notification: { title: payload.title, body: payload.body }, data, android: { priority: 'HIGH', ttl: payload.kind === 'call' ? '35s' : '86400s', notification: { channel_id: payload.channel || 'hekaya', tag: payload.tag || ('lana-' + payload.kind), sound: 'default', default_vibrate_timings: true, notification_priority: 'PRIORITY_HIGH' } } };
    })() })
  });
  return res.status;
}
async function pushTo(env, uid, payload) {
  if (!uid) return;
  try {
    const tg = await getAcc(env, uid); if (!tg || effStatus(tg) !== 'active') return;
    const rs = await env.DB.prepare("SELECT k, v FROM kv WHERE k LIKE ? ESCAPE '\\'").bind('sub\\_' + uid + '\\_%').all();
    const text = JSON.stringify(Object.assign({}, payload, { dt: undefined, base: undefined }));
    await Promise.all(rs.results.map(async r => {
      try {
        const sub = JSON.parse(r.v);
        if (sub.fcm) { if (env.FCM_KEY) { const st = await fcmSend(env, sub.fcm, Object.assign({}, payload, { native: !!sub.cn, bubble: !!sub.bb, channel: (sub.ch && sub.ch[payload.kind]) || '' })); if (st === 404 || st === 410) await env.DB.prepare('DELETE FROM kv WHERE k = ?').bind(r.k).run(); } return; }
        if (payload.kind === 'callend') return;
        const body = await encryptPush(sub, text);
        const res = await fetch(sub.endpoint, { method: 'POST', headers: { 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'high', Authorization: await vapidAuth(sub.endpoint) }, body });
        if (res.status === 404 || res.status === 410) await env.DB.prepare('DELETE FROM kv WHERE k = ?').bind(r.k).run();
      } catch (e) { }
    }));
  } catch (e) { }
}

/* ---------- المكالمات الصوتية (إشارات WebRTC) ---------- */
const kvJ = (env, k, v) => kvPut(env, k, JSON.stringify(v));
const CALL_RING = 35000, CALL_MAX = 6 * 3600000;
const callFresh = c => !!c && c.st !== 'end' && (c.st === 'ans' ? Date.now() - (c.ans || c.t) < CALL_MAX : Date.now() - c.t < CALL_RING + 6000);
async function callOf(env, uid) { const id = await kvGet(env, 'sys_callof_' + uid, ''); if (!id) return null; const c = await kvGet(env, 'sys_call_' + id, null); if (!callFresh(c)) { if (c && c.st !== 'end') await finishCall(env, c, c.st === 'ans' ? 'done' : 'miss'); else await kvJ(env, 'sys_callof_' + uid, ''); return null; } return c; }
async function finishCall(env, c, why) {
  if (!c || c.st === 'end') return;
  const had = c.st === 'ans', t = Date.now(); c.st = 'end'; c.why = why; c.end = t;
  await kvPut(env, 'sys_call_' + c.id, c);
  for (const u of [c.from, c.to]) if ((await kvGet(env, 'sys_callof_' + u, '')) === c.id) await kvJ(env, 'sys_callof_' + u, '');
  if (!had) await pushTo(env, c.to, { kind: 'callend', call: c.id });
  let text = '';
  const ic = c.vid ? '🎥' : '📞', ty = c.vid ? 'مكالمة فيديو' : 'مكالمة صوتية';
  if (had) { const d = Math.max(1, Math.round((t - (c.ans || t)) / 1000)); text = ic + ' ' + ty + ' · ' + Math.floor(d / 60) + ':' + String(d % 60).padStart(2, '0'); }
  else if (why === 'decline') text = ic + ' تم رفض المكالمة';
  else text = ic + ' ' + (c.vid ? 'مكالمة فيديو فائتة' : 'اتصال فائت');
  const id = 'msg_' + String(t).padStart(13, '0') + '_' + randHex(2).slice(0, 4);
  const m = { id, from: c.from, t, room: 'main', pk: pairKey(c.from, c.to), text, call: had ? 'done' : why === 'decline' ? 'decline' : 'missed', cv: c.vid ? 1 : 0 };
  await env.DB.prepare('INSERT INTO kv (k, v, u) VALUES (?, ?, ?)').bind(id, JSON.stringify(m), t).run();
  if (!had && why !== 'decline') { const me = await getProfile(env, c.from); await notify(env, c.to, { k: 'msg', from: c.from, title: me.name, body: c.vid ? '🎥 مكالمة فيديو فائتة' : '📞 اتصال فائت', ck: 1, go: 'pchat' }); }
}
async function iceServers(env) {
  const base = [{ urls: 'stun:stun.cloudflare.com:3478' }, { urls: 'stun:stun.l.google.com:19302' }];
  if (!env.TURN_KEY_ID || !env.TURN_KEY_API_TOKEN) return base;
  try {
    const r = await fetch('https://rtc.live.cloudflare.com/v1/turn/keys/' + encodeURIComponent(env.TURN_KEY_ID) + '/credentials/generate', { method: 'POST', headers: { authorization: 'Bearer ' + env.TURN_KEY_API_TOKEN, 'content-type': 'application/json' }, body: JSON.stringify({ ttl: 7200 }) });
    if (!r.ok) return base; const j = await r.json(); const l = Array.isArray(j.iceServers) ? j.iceServers : (j.iceServers ? [j.iceServers] : []);
    const out = l.map(x => ({ ...x, urls: (Array.isArray(x.urls) ? x.urls : [x.urls]).filter(u => u && !/:53(\?|$)/.test(u)) })).filter(x => x.urls.length);
    return out.length ? out.concat(base.slice(1)) : base;
  } catch (e) { return base; }
}
const pairKey = (a, b) => [a, b].sort().join('|');
const msgVisible = (m, pk) => !!pk && (m.pk ? m.pk === pk : pk === 'g1|m1');
async function partnerOf(env, uid) { const a = await getAcc(env, uid); if (!a || !a.partner) return ''; const o = await getAcc(env, a.partner); return o ? o.id : ''; }

/* ---------- الأصدقاء والإشعارات ---------- */
const frKey = (a, b) => 'fr_' + [a, b].sort().join('_');
const canSee = (m, uid) => m.pk ? m.pk.split('|').includes(uid) : (uid === 'g1' || uid === 'm1');
async function relOf(env, a, b) {
  if (!a || !b) return 'none'; if (a === b) return 'self';
  if (await kvGet(env, 'bl_' + a + '_' + b, 0) || await kvGet(env, 'bl_' + b + '_' + a, 0)) return 'blocked';
  const A = await getAcc(env, a), B = await getAcc(env, b);
  if (!A || !B) return 'none';
  if ((B.iso || B.hid) && A.role !== 'admin') return 'blocked';
  if (A.partner === b || B.partner === a) return 'ok';
  const f = await kvGet(env, frKey(a, b), null);
  if (!f) return 'none'; return f.st === 'ok' ? 'ok' : (f.by === a ? 'out' : 'in');
}
async function ensureFriends(env, a, b) { if (!a || !b || a === b) return; const f = await kvGet(env, frKey(a, b), null); if (f && f.st === 'ok') return; const s = [a, b].sort(); await kvPut(env, frKey(a, b), { a: s[0], b: s[1], st: 'ok', by: a, t: Date.now() }); }
async function shadowed(env, viewer, id) { if (!viewer || viewer.role === 'admin' || viewer.id === id) return false; const t = await getAcc(env, id); return !!(t && (t.iso || t.hid)); }
async function frRows(env, uid) {
  const rs = await env.DB.prepare("SELECT v FROM kv WHERE k LIKE 'fr\\_%' ESCAPE '\\'").all(), o = [];
  for (const r of rs.results) { try { const f = JSON.parse(r.v); if (f.a === uid || f.b === uid) o.push(f); } catch (e) { } }
  return o;
}
const other = (f, uid) => f.a === uid ? f.b : f.a;
async function notify(env, uid, n, pushKind) {
  try {
    const k = 'nt_' + uid, l = await kvGet(env, k, []), t = Date.now();
    const ex = n.k === 'msg' ? l.find(x => x.k === 'msg' && x.from === n.from && !x.r) : null;
    const isCall = !!n.ck;
    let ent;
    if (ex) { ex.n = (ex.n || 1) + 1; ex.t = t; ex.m = (ex.m || 0) + (isCall ? 0 : 1); ex.cl = (ex.cl || 0) + (isCall ? 1 : 0); ex.lb = n.body; ent = ex; l.sort((a, b) => b.t - a.t); }
    else { ent = { id: t.toString(36) + randHex(1), t, r: 0, n: 1, m: isCall ? 0 : 1, cl: isCall ? 1 : 0, lb: n.body, ...n }; l.unshift(ent); }
    if (n.k === 'msg') {   // تجميع لكل شخص: «3 رسائل جديدة · مكالمة فائتة ×2»
      const m = ent.m || 0, cl = ent.cl || 0, parts = [];
      if (m === 1 && cl === 0) { /* رسالة واحدة: نصّها كما هو */ }
      else {
        if (m) parts.push('💬 ' + (m === 1 ? 'رسالة جديدة' : m === 2 ? 'رسالتان جديدتان' : m + ' رسائل جديدة'));
        if (cl) parts.push('📞 مكالمة فائتة' + (cl > 1 ? ' ×' + cl : ''));
        n = Object.assign({}, n, { body: parts.join(' · ') + (m && ent.lb ? '\nآخر رسالة: ' + String(ent.lb).slice(0, 60) : '') });
        ent.body = n.body;
      }
      n = Object.assign({}, n, { tag: 'p-' + n.from });
    }
    await kvPut(env, k, l.slice(0, 100));
  } catch (e) { }
  await pushTo(env, uid, { kind: pushKind || n.k, title: n.title, body: n.body, go: n.go || 'home', tag: n.tag || '', from: n.from || '' });
}
// ===== توقيعات وإضافات الملف (تحديث 39) =====
const SGL = { f: ['ruqaa', 'naskh', 'kufi', 'thuluth', 'hand', 'bold', 'serif'], c: ['gold', 'rose', 'aqua', 'violet', 'mint', 'white', 'sunset', 'ocean', 'flame', 'candy', 'aurora', 'lava'], e: ['none', 'glow', 'shine', 'wave', 'neon', 'rainbow', 'type', 'float', 'sparkle', 'glitch', 'pulse', 'swing', 'flicker'], r: ['solid', 'dashed', 'double', 'rainbow', 'glow', 'none'], v: ['mid', 'slow', 'fast'], h: ['none', 'soft', 'long', 'emboss'], a: ['c', 'r'], d: ['line', 'none', 'dots', 'wave', 'stars'], o: ['none', 'stars', 'moon', 'rose', 'butterfly', 'crown', 'heart', 'bolt', 'flame', 'diamond'], b: ['soft', 'glass', 'solid', 'none', 'ticket', 'neon', 'grad', 'stamp', 'ribbon', 'speech', 'quote', 'brackets'] };
const cleanTxt = (x, max) => String(x == null ? '' : x).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const cleanSg = g => { g = g || {}; const E = (v, L) => L.includes(v) ? v : L[0]; return { f: E(g.f, SGL.f), c: E(g.c, SGL.c), e: E(g.e, SGL.e), r: E(g.r, SGL.r), v: E(g.v, SGL.v), h: E(g.h, SGL.h), a: E(g.a, SGL.a), d: E(g.d, SGL.d), s: Math.max(14, Math.min(34, parseInt(g.s, 10) || 24)), o: E(g.o, SGL.o), b: E(g.b, SGL.b), q: g.q ? 1 : 0 }; };
const cleanSigs = (list, lay) => { const out = []; for (const it of (Array.isArray(list) ? list : []).slice(0, 6)) { const t = cleanTxt(it && it.sig, 90); if (t) out.push({ sig: t, sg: cleanSg(it.sg) }); } return { sigs: out, sigl: ['col', 'row', 'grid'].includes(lay) ? lay : 'col' }; };
const FXL = { aura: ['gold', 'rose', 'aqua', 'violet', 'fire', 'mint'], frame: ['gold', 'neon', 'rainbow', 'crown', 'double', 'flame'], name: ['shine', 'flow', 'neon', 'holo', 'fire', 'glitch', 'wave', 'ice', 'aurora', 'gold3d'], bg: ['stars', 'aurora', 'hearts', 'snow', 'rain', 'matrix', 'bokeh'], badge: ['verified', 'crown', 'bolt', 'moon', 'heart', 'rocket', 'diamond', 'star', 'flame', 'shield', 'clover', 'flower', 'wing', 'planet', '💎', '🌟', '🔥', '💫', '🦋', '👑'], bs: ['float', 'glow', 'spin', 'pop', 'still'], theme: ['royal', 'sakura', 'ocean', 'galaxy', 'emerald', 'sunset', 'mono', 'aurora', 'rosegold', 'cyber', 'desert', 'midnight', 'candy', 'forest', 'ice', 'lava', 'vapor', 'crimson'], ring: ['orbit', 'pulse', 'spark', 'rainbow', 'dash', 'double'], fly: ['petals', 'embers', 'bubbles', 'fireflies', 'confetti', 'stars', 'hearts', 'snow', 'sparks'], ts: ['gold', 'star', 'vip', 'prince', 'queen', 'neon', 'glass', 'fire', 'mono', 'rainbow'], card: ['glass', 'gold', 'holo', 'neon', 'aurora'], entry: ['zoom', 'rise', 'flip', 'drop', 'blur'], stat: ['glass', 'gold', 'neon'], btn: ['gradient', 'outline', 'glow', 'shine'], beam: ['gold', 'rose', 'aqua'], font: ['ruqaa', 'kufi', 'thuluth', 'hand'], shape: ['squircle', 'hex', 'heart', 'star', 'diamond'], cov: ['wave', 'grid', 'rays', 'aurora', 'bokeh', 'scan'], bio: ['quote', 'neon', 'glow', 'grad'], sep: ['dots', 'stars', 'line', 'wave'] };
const cleanFx = x => { x = x || {}; const o = {}; for (const k of Object.keys(FXL)) { const v = String(x[k] == null ? '' : x[k]); o[k] = FXL[k].includes(v) ? v : ''; } o.ac = /^#[0-9a-f]{6}$/i.test(String(x.ac || '')) ? String(x.ac).toLowerCase() : ''; o.title = cleanTxt(x.title, 22); if (!o.title) o.ts = ''; return o; };

// ===== ألعاب أونلاين (إكس أو + لودو) =====
const GM = (function () {
  /* ===== إكس أو ===== */
  const xoLines = (n, k) => { const L = []; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { const er = r + dr * (k - 1), ec = c + dc * (k - 1); if (er < 0 || er >= n || ec < 0 || ec >= n) continue; const l = []; for (let i = 0; i < k; i++) l.push((r + dr * i) * n + c + dc * i); L.push(l); } return L; };
  const XL = { 3: xoLines(3, 3), 5: xoLines(5, 4) };
  const xo = {
    init(n) { n = n === 5 ? 5 : 3; return { game: 'xo', n, k: n === 3 ? 3 : 4, b: Array(n * n).fill(''), turn: 0, first: 0, win: null, over: false, w: [0, 0], d: 0, round: 1, last: -1, v: 0 }; },
    check(st) { for (const l of XL[st.n]) { const m = st.b[l[0]]; if (m && l.every(i => st.b[i] === m)) return l; } return null; },
    move(st, pi, c) {
      if (st.over) return 'over'; if (pi !== st.turn) return 'turn'; if (!(c >= 0 && c < st.b.length) || st.b[c]) return 'cell';
      st.b[c] = pi === 0 ? 'X' : 'O'; st.last = c; const w = xo.check(st);
      if (w) { st.win = w; st.over = true; st.w[pi]++; } else if (st.b.every(Boolean)) { st.over = true; st.d++; } else st.turn = 1 - st.turn;
      st.v++; return '';
    },
    next(st) { if (!st.over) return 'busy'; st.b = Array(st.b.length).fill(''); st.over = false; st.win = null; st.first = 1 - st.first; st.turn = st.first; st.round++; st.last = -1; st.v++; return ''; },
    ai(st, level) {
      const b = st.b, n = st.n, mark = st.turn === 0 ? 'X' : 'O', opp = mark === 'X' ? 'O' : 'X', E = b.map((v, i) => v ? -1 : i).filter(i => i >= 0);
      const rnd = a => a[Math.floor(Math.random() * a.length)];
      const find = m => { for (const i of E) { b[i] = m; const w = xo.check({ n, b }); b[i] = ''; if (w) return i; } return -1; };
      if (level === 'easy') { if (Math.random() < .35) { const w = find(mark); if (w >= 0) return w; } return rnd(E); }
      if (level === 'mid') { let w = find(mark); if (w >= 0) return w; w = find(opp); if (w >= 0 && Math.random() < .85) return w; return rnd(E); }
      if (n === 3) {
        const mm = (bd, turnMark, depth, a, bt) => {
          const w = xo.check({ n: 3, b: bd }); if (w) return bd[w[0]] === mark ? 10 - depth : depth - 10;
          const em = bd.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (!em.length) return 0;
          let best = turnMark === mark ? -99 : 99;
          for (const i of em) { bd[i] = turnMark; const s = mm(bd, turnMark === 'X' ? 'O' : 'X', depth + 1, a, bt); bd[i] = ''; if (turnMark === mark) { if (s > best) best = s; a = Math.max(a, s); } else { if (s < best) best = s; bt = Math.min(bt, s); } if (bt <= a) break; }
          return best;
        };
        let bs = -99, pick = []; for (const i of E) { b[i] = mark; const s = mm(b, opp, 1, -99, 99); b[i] = ''; if (s > bs) { bs = s; pick = [i]; } else if (s === bs) pick.push(i); }
        return rnd(pick);
      }
      /* 5×5: تقييم الخطوط */
      let bs = -1, pick = [];
      for (const i of E) {
        let s = 0; for (const l of XL[5]) { if (!l.includes(i)) continue; let c = 0, o = 0; for (const j of l) { if (b[j] === mark) c++; else if (b[j] === opp) o++; } if (o === 0) s += Math.pow(9, c + 1); if (c === 0) s += Math.pow(9, o) * .9; }
        const r = Math.floor(i / n), cc = i % n; s += 4 - (Math.abs(r - 2) + Math.abs(cc - 2));
        if (s > bs) { bs = s; pick = [i]; } else if (s === bs) pick.push(i);
      }
      return rnd(pick);
    }
  };
  /* ===== لودو ===== */
  const PATH = []; (() => {
    const seg = [[6, 1, 0, 1, 5], [5, 6, -1, 0, 6], [0, 7, 0, 1, 2], [1, 8, 1, 0, 5], [6, 9, 0, 1, 6], [7, 14, 1, 0, 2], [8, 13, 0, -1, 5], [9, 8, 1, 0, 6], [14, 7, 0, -1, 2], [13, 6, -1, 0, 5], [8, 5, 0, -1, 6], [7, 0, -1, 0, 2]];
    for (const [r, c, dr, dc, n] of seg) for (let i = 0; i < n; i++) PATH.push([r + dr * i, c + dc * i]);
  })();
  const HOME = [[1, 2, 3, 4, 5].map(i => [7, i]), [1, 2, 3, 4, 5].map(i => [i, 7]), [13, 12, 11, 10, 9].map(i => [7, i]), [13, 12, 11, 10, 9].map(i => [i, 7])];
  const YARD = [[1.5, 1.5], [1.5, 3.5], [3.5, 1.5], [3.5, 3.5]];
  const YO = [[0, 0], [0, 9], [9, 9], [9, 0]];
  const abs = (seat, p) => (seat * 13 + p) % 52;
  const safe = a => a % 13 === 0 || a % 13 === 8;
  const cellOf = (seat, ti, p) => {
    if (p < 0) { const y = YARD[ti], o = YO[seat]; return [o[0] + y[0], o[1] + y[1]]; }
    if (p <= 50) return PATH[abs(seat, p)];
    if (p <= 55) return HOME[seat][p - 51];
    return [7 + [0, -.6, 0, .6][seat] * 1, 7 + [-.6, 0, .6, 0][seat] * 1];
  };
  const ludo = {
    PATH, HOME, abs, safe, cellOf,
    init(seats, nd) { const tok = {}; seats.forEach(s => tok[s] = [-1, -1, -1, -1]); return { game: 'ludo', seats, tok, nd: nd === 2 ? 2 : 1, turn: 0, die: 0, dv: [], used: [], si: 0, bonus: 0, dseat: -1, sixes: 0, owe: 0, rc: 0, phase: 'roll', win: null, last: null, v: 0 }; },
    seat(st) { return st.seats[st.turn]; },
    moves(st) { if (st.phase !== 'move') return []; const s = ludo.seat(st), d = st.die, l = []; st.tok[s].forEach((p, i) => { if (p === -1) { if (d === 6) l.push(i); } else if (p + d <= 56) l.push(i); }); return l; },
    can(st, ti, d) { const s = ludo.seat(st), p = st.tok[s][ti]; return p === -1 ? d === 6 : p + d <= 56; },
    anyMoves(st) { if (st.phase !== 'move') return []; const s = ludo.seat(st), l = []; st.tok[s].forEach((p, i) => { if (st.dv.some((d, k) => !st.used[k] && ludo.can(st, i, d))) l.push(i); }); return l; },
    diceFor(st, ti) { const r = []; st.dv.forEach((d, k) => { if (!st.used[k] && ludo.can(st, ti, d) && !r.some(x => st.dv[x] === d)) r.push(k); }); return r; },
    pass(st) { st.sixes = 0; st.bonus = 0; st.owe = 0; st.dv = []; st.used = []; st.turn = (st.turn + 1) % st.seats.length; st.phase = 'roll'; },
    fix(st) { const n = st.dv.length; for (let k = 0; k < n; k++) { const i = (st.si + k) % n; if (st.used[i]) continue; st.si = i; st.die = st.dv[i]; if (ludo.moves(st).length) return true; } return false; },
    endTurn(st) { if (st.owe) { st.phase = 'roll'; return; } if (st.bonus) { st.bonus = 0; st.phase = 'roll'; st.dv = []; st.used = []; st.sixes = 0; } else ludo.pass(st); },
    roll(st, rnd, rnd2) {
      if (st.win !== null || !(st.phase === 'roll' || (st.phase === 'move' && st.owe))) return 'phase';
      const a = 1 + Math.floor(rnd * 6); st.rc = (st.rc || 0) + 1; const wasOwe = st.phase === 'move';
      if (!wasOwe && (!st.dv.length || st.used.every(x => x))) { st.dv = []; st.used = []; st.sixes = 0; }
      st.dseat = ludo.seat(st); st.last = null; st.v++; st.die = a; st.owe = 0; if (!wasOwe) st.bonus = 0;
      if (a === 6) {
        st.sixes++;
        if (st.sixes >= 3) { st.last = { seat: st.dseat, pass: 1, why: 'six3', dv: st.dv.concat([6]) }; ludo.pass(st); return ''; }
        st.dv.push(6); st.used.push(0); st.owe = 1; st.phase = 'move'; st.si = st.dv.length - 1; if (!ludo.fix(st)) st.phase = 'roll'; return '';
      }
      st.dv.push(a); st.used.push(0); st.phase = 'move'; st.si = st.dv.length - 1;
      if (!ludo.fix(st)) { st.last = { seat: st.dseat, pass: 1 }; ludo.pass(st); }
      return '';
    },
    sel(st, i) { if (st.phase !== 'move' || !(i >= 0 && i < st.dv.length) || st.used[i]) return 'bad'; const o = st.si; st.si = i; st.die = st.dv[i]; if (!ludo.moves(st).length) { st.si = o; st.die = st.dv[o]; return 'bad'; } st.v++; return ''; },
    move(st, ti, di) {
      if (st.win !== null || st.phase !== 'move') return 'phase'; if (di != null && di !== st.si) { const e = ludo.sel(st, di); if (e) return e; } const l = ludo.moves(st); if (!l.includes(ti)) return 'bad';
      const s = ludo.seat(st), d = st.die, p = st.tok[s][ti], np = p === -1 ? 0 : p + d; st.tok[s][ti] = np; let cap = 0;
      if (np <= 50) { const a = abs(s, np); if (!safe(a)) for (const o of st.seats) { if (o === s) continue; st.tok[o].forEach((q, j) => { if (q >= 0 && q <= 50 && abs(o, q) === a) { st.tok[o][j] = -1; cap++; } }); } }
      const fin = np === 56; st.last = { seat: s, ti, from: p, to: np, cap, fin, die: d }; st.v++; st.used[st.si] = 1;
      if (st.tok[s].every(x => x === 56)) { st.win = s; st.phase = 'over'; return ''; }
      if (cap || fin) st.bonus = 1;
      const nx = st.used.findIndex(u => !u);
      if (nx >= 0) { st.si = nx; st.die = st.dv[nx]; if (!ludo.fix(st)) ludo.endTurn(st); } else ludo.endTurn(st);
      return '';
    },
    ai(st) {
      const s = ludo.seat(st), d = st.die, l = ludo.moves(st); let best = -1e9, pick = l[0];
      for (const ti of l) {
        const p = st.tok[s][ti], np = p === -1 ? 0 : p + d; let sc = np / 10 + Math.random();
        if (p === -1) sc += 50; if (np === 56) sc += 100; if (np > 50 && p <= 50) sc += 40;
        if (np <= 50) {
          const a = abs(s, np); if (safe(a)) sc += 25;
          for (const o of st.seats) { if (o === s) continue; st.tok[o].forEach((q, j) => { if (q < 0 || q > 50) return; const oa = abs(o, q); if (oa === a && !safe(a)) sc += 80; const gap = (a - oa + 52) % 52; if (!safe(a) && gap >= 1 && gap <= 6) sc -= 18; }); }
        }
        if (p >= 0 && p <= 50) { const a0 = abs(s, p); for (const o of st.seats) { if (o === s) continue; st.tok[o].forEach(q => { if (q < 0 || q > 50) return; const gap = (a0 - abs(o, q) + 52) % 52; if (!safe(a0) && gap >= 1 && gap <= 6) sc += 30; }); } }
        if (sc > best) { best = sc; pick = ti; }
      }
      return pick;
    }
  };
  return { xo, ludo };
})();
const gmRnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
const gmPub = (r) => r;
async function gmList(env, uid) { return kvGet(env, 'gmi_' + uid, []); }
async function gmPush(env, uid, id) { const l = (await gmList(env, uid)).filter(x => x !== id); l.unshift(id); await kvPut(env, 'gmi_' + uid, l.slice(0, 20)); }
const GMNAME = { xo: '❌⭕ إكس – أو', ludo: '🎲 لودو' };
const miniProf = async (env, id, withPhoto, showBirth) => { const p = await getProfile(env, id), a = await getAcc(env, id) || {}; return { id, login: p.login, name: p.name, gender: p.gender, bio: p.bio, status: p.status || '', sig: p.sig || '', fx: (p.fx && p.fx.on) ? p.fx : undefined, age: p.age, ...(withPhoto ? { photo: p.photo } : { hasPhoto: !!p.photo }), role: a.role === 'admin' ? 'admin' : 'user', ...(withPhoto ? { wloc: p.wloc || null } : {}), ...(showBirth ? { birth: a.birth || '' } : {}) }; };

const json = (obj, status = 200, extra = {}) => new Response(JSON.stringify(obj), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra }
});

const now = () => Math.floor(Date.now() / 1000);

async function sha256(s) {
  const b = await crypto.subtle.digest('SHA-256', enc.encode(String(s)));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
function randHex(bytes = 32) {
  const a = new Uint8Array(bytes); crypto.getRandomValues(a);
  return [...a].map(x => x.toString(16).padStart(2, '0')).join('');
}
function safeEq(a, b) {
  if (a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

async function readBody(request, max = 2048) {
  const text = await request.text();
  if (text.length > max) throw new Error('too_large');
  return text ? JSON.parse(text) : {};
}

/* ---------- الحسابات: تخزين وقراءة ---------- */

/* ---------- السينما: TMDB + يوتيوب + غرف المشاهدة ---------- */
const GENRES = { action: [28, 'أكشن', '💥'], horror: [27, 'رعب', '👻'], animation: [16, 'كرتون', '🧸'], comedy: [35, 'كوميديا', '😂'], romance: [10749, 'رومانسي', '💞'], scifi: [878, 'خيال علمي', '🚀'], drama: [18, 'دراما', '🎭'], thriller: [53, 'إثارة', '🔪'], family: [10751, 'عائلي', '👨‍👩‍👧'], war: [10752, 'حرب', '🪖'] };
const IMG = 'https://image.tmdb.org/t/p/';
async function tmdb(env, path, params) {
  const k = String(env.TMDB_KEY || '').trim(); if (!k) return { _err: 'no_key' };
  const u = new URL('https://api.themoviedb.org/3' + path); for (const [a, b] of Object.entries(params || {})) u.searchParams.set(a, b);
  const h = { accept: 'application/json' }; if (k.startsWith('eyJ')) h.authorization = 'Bearer ' + k; else u.searchParams.set('api_key', k);
  try { const r = await fetch(u.toString(), { headers: h }); if (!r.ok) return { _err: r.status === 401 ? 'bad_key' : 'tmdb_' + r.status }; return await r.json(); } catch (e) { return { _err: 'net' }; }
}
const card = m => ({ id: m.id, title: m.title || m.name || '', year: String(m.release_date || '').slice(0, 4), rating: m.vote_average ? Math.round(m.vote_average * 10) / 10 : 0, poster: m.poster_path ? IMG + 'w342' + m.poster_path : '', back: m.backdrop_path ? IMG + 'w780' + m.backdrop_path : '', about: String(m.overview || '').slice(0, 400) });
async function ytSearch(env, q) {
  const k = String(env.YT_KEY || '').trim(); if (!k) return { _err: 'no_key' };
  const key = 'ytc_' + (await sha(q.toLowerCase())).slice(0, 24), c = await kvGet(env, key, null);
  if (c && Date.now() - c.t < 864e5) return { items: c.items };
  const u = new URL('https://www.googleapis.com/youtube/v3/search'); const P = { part: 'snippet', type: 'video', videoEmbeddable: 'true', videoSyndicated: 'true', maxResults: '10', q, relevanceLanguage: 'ar', safeSearch: 'moderate', key: k };
  for (const [a, b] of Object.entries(P)) u.searchParams.set(a, b);
  try { const r = await fetch(u.toString()); const j = await r.json(); if (!r.ok) return { _err: (j.error && j.error.errors && j.error.errors[0] && j.error.errors[0].reason) || 'yt_' + r.status };
    const items = (j.items || []).map(x => ({ vid: x.id.videoId, title: x.snippet.title, ch: x.snippet.channelTitle, thumb: (x.snippet.thumbnails.medium || x.snippet.thumbnails.default || {}).url || '' }));
    await kvPut(env, key, { t: Date.now(), items }); return { items }; } catch (e) { return { _err: 'net' }; }
}
const ROOM_TTL = 12 * 36e5;
const roomKey = id => 'cr_' + id;
const ROOM_EMPTY_TTL = 10 * 60e3;   // تُحذف الغرفة بعد 10 دقائق من خروج آخر شخص منها
const roomDead = r => !r || !Array.isArray(r.members) || Date.now() - r.ts > ROOM_TTL || (r.members.length === 0 && r.emp && Date.now() - r.emp > ROOM_EMPTY_TTL);
const roomDrop = async (env, id) => { try { await env.DB.prepare("DELETE FROM kv WHERE k = ? OR k LIKE ? ESCAPE '\\'").bind(roomKey(id), 'cr\\_%\\_' + id + '\\_%').run(); } catch (e) { } };
/* بطاقة دعوة تصل في المحادثة الخاصة: الحقل inv = {k:'cine'|'game', id, ti} */
async function postInviteCard(env, from, to, kind, id, title) {
  const t = Date.now(), mid = 'msg_' + String(t).padStart(13, '0') + '_' + randHex(2).slice(0, 4), ti = String(title || '').slice(0, 80);
  const m = { id: mid, from, t, room: 'main', pk: pairKey(from, to), text: (kind === 'cine' ? '🎬 دعوة لمشاهدة: ' : '🎮 دعوة للعب: ') + ti, inv: { k: kind, id, ti } };
  await env.DB.prepare('INSERT INTO kv (k, v, u) VALUES (?, ?, ?)').bind(mid, JSON.stringify(m), t).run();
}
async function sha(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }

const kvPut = (env, k, v) => env.DB.prepare('INSERT INTO kv (k, v, u) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, u = excluded.u').bind(k, typeof v === 'string' ? v : JSON.stringify(v), Date.now()).run();
async function kvGet(env, k, d) { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?').bind(k).first(); if (!r) return d; try { return JSON.parse(r.v); } catch (e) { return d; } }
async function getAcc(env, id) { if (!id || !/^[a-z0-9]{2,16}$/.test(id)) return null; return await kvGet(env, 'acc_' + id, null); }
async function saveAcc(env, a) { await kvPut(env, 'acc_' + a.id, a); }
async function listAccs(env) {
  const rs = await env.DB.prepare("SELECT v FROM kv WHERE k LIKE 'acc\\_%' ESCAPE '\\'").all(); const o = [];
  for (const r of rs.results) { try { o.push(JSON.parse(r.v)); } catch (e) { } }
  return o;
}
async function founderOf(env) { const all = (await listAccs(env)).filter(a => a.role === 'admin' && effStatus(a) === 'active'); all.sort((x, y) => (x.created || 0) - (y.created || 0)); return all[0] || null; }
const effStatus = a => (a.status === 'suspended' && a.until && a.until <= Date.now()) ? 'active' : (a.status || 'active');
const pubAcc = a => { const { salt, hash, iso, hid, ...o } = a; return { ...o, status: effStatus(a) }; };
let SEEDED = false;
async function ensureSeed(env) {
  if (SEEDED) return;
  const r = await env.DB.prepare("SELECT 1 AS x FROM kv WHERE k = 'sys_seed'").first();
  if (!r) { for (const [id, a] of Object.entries(SEED)) await saveAcc(env, { id, created: Date.now(), pages: [], ...a }); await kvPut(env, 'sys_seed', '1'); }
  SEEDED = true;
}
const CFG0 = { signup: { open: false, approve: false, note: '' }, pages: {} };
const APK_MIN0 = 0;
async function getCfg(env) { const c = await kvGet(env, 'sys_cfg', {}); return { signup: { ...CFG0.signup, ...(c.signup || {}) }, pages: c.pages || {} }; }
async function logAct(env, who, text) { const l = await kvGet(env, 'sys_log', []); l.unshift({ t: Date.now(), by: who, x: String(text).slice(0, 160) }); await kvPut(env, 'sys_log', l.slice(0, 80)); }
function policyFor(a, cfg) {
  if (!a || a.role === 'admin') return {};
  const o = {};
  for (const [id, v] of Object.entries(cfg.pages || {})) if (PAGE_IDS.includes(id) && v && (v.mode === 'suspended' || v.mode === 'hidden')) o[id] = { m: v.mode, n: String(v.note || '').slice(0, 160) };
  for (const id of (a.pages || [])) if (PAGE_IDS.includes(id)) o[id] = { m: 'blocked', n: 'تم حجب هذه الصفحة عن حسابك' };
  if (a.charOff) o.asal = { m: 'blocked', n: 'تم تعطيل هذه الشخصية في حسابك' };
  return o;
}
const strongPass = p => p.length >= 8 && p.length <= 60 && /[A-Za-z\u0600-\u06FF]/.test(p) && /[0-9٠-٩]/.test(p);
const ageOf = b => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(b || ''); if (!m) return 0; const n = new Date(); let y = n.getFullYear() - +m[1]; if (n.getMonth() + 1 < +m[2] || (n.getMonth() + 1 === +m[2] && n.getDate() < +m[3])) y--; return y > 0 && y < 120 ? y : 0; };
const validBirth = b => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(b || '')); if (!m) return false; const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); if (d.getUTCFullYear() !== +m[1] || d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) return false; const a = ageOf(b); return a >= 10 && a <= 100; };

/* ---------- الجلسات ---------- */
async function authed(request, env) {
  await ensureSeed(env);
  const h = request.headers.get('authorization') || '';
  const m = /^Bearer ([a-f0-9]{64})$/.exec(h);
  if (!m) return null;
  const hash = await sha256(m[1]);
  const t = now();
  const row = await env.DB.prepare("SELECT s.last_seen AS last_seen, k.v AS uid FROM sessions s LEFT JOIN kv k ON k.k = 'ses_' || s.token_hash WHERE s.token_hash = ?").bind(hash).first();
  if (!row || row.last_seen < t - SESSION_TTL || !row.uid) return null;
  const a = await getAcc(env, row.uid);
  if (!a) return null;
  const st = effStatus(a);
  if (st !== 'active') { BLK.set(request, { status: st, note: a.note || '', until: a.until || 0 }); return null; }
  if (t - row.last_seen > HOUR) await env.DB.prepare('UPDATE sessions SET last_seen = ? WHERE token_hash = ?').bind(t, hash).run();
  UIDS.set(request, row.uid); ACCS.set(request, a);
  return hash;
}
const uidOf = request => UIDS.get(request) || '';
const accOf = request => ACCS.get(request) || null;
const isAdmin = request => { const a = accOf(request); return !!a && a.role === 'admin'; };
const deny = request => { const b = BLK.get(request); return b ? json({ error: 'blocked', ...b }, 403) : json({ error: 'unauthorized' }, 401); };
const nsOf = request => { const a = accOf(request); return a && a.space === 'shared' ? '' : 'ns_' + (a ? a.id : 'x') + '_'; };
async function pageLocked(env, request, id) { const a = accOf(request); if (!a || a.role === 'admin') return null; const p = policyFor(a, await getCfg(env))[id]; return p || null; }

/* ---------- الملفات الشخصية ---------- */
async function getProfile(env, uid) {
  const r = await env.DB.prepare('SELECT v, u FROM kv WHERE k = ?').bind('usr_' + uid).first();
  let p = {}; try { p = r ? JSON.parse(r.v) : {}; } catch (e) {}
  const a = (await getAcc(env, uid)) || { id: uid, name: uid, login: uid };
  return { id: uid, fv: ['all', 'friends', 'me'].includes(p.fv) ? p.fv : 'friends', login: a.login, name: p.name || a.name, photo: p.photo || '', gender: p.gender || '', age: ageOf(a.birth) || p.age || 0, birth: a.birth || '', bio: p.bio || '', status: p.status || '', cg: Number.isInteger(p.cg) ? p.cg : 0, theme: p.theme || '', wloc: p.wloc || null, done: !!p.done, fx: p.fx || null, sig: p.sig || '', sg: p.sg, sigs: p.sigs || null, sigl: p.sigl || 'col' || null, role: a.role || 'user', created: a.created || 0, u: r ? r.u : 0 };
}
async function putProfile(env, uid, p) {
  await env.DB.prepare('INSERT INTO kv (k, v, u) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, u = excluded.u')
    .bind('usr_' + uid, JSON.stringify(p), Date.now()).run();
}

/* ---------- تسجيل الدخول ---------- */
async function login(request, env) {
  let body;
  try { body = await readBody(request); } catch { return json({ error: 'bad_request' }, 400); }
  const user = typeof body.user === 'string' ? body.user.trim().toLowerCase() : '';
  const pass = typeof body.pass === 'string' ? body.pass : '';
  if (!/^[a-z0-9_.]{1,24}$/.test(user) || pass.length < 1 || pass.length > 100) return json({ error: 'bad_request' }, 400);

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const t = now();

  if (Math.random() < 0.05) await env.DB.prepare('DELETE FROM login_fails WHERE ts < ?').bind(t - DAY).run();

  const g = await env.DB.prepare('SELECT COUNT(*) AS c, MAX(ts) AS last FROM login_fails WHERE ts > ?').bind(t - 600).first();
  if (g && g.c >= GLOBAL_FAIL_LIMIT) return json({ error: 'locked', retry: Math.max(1, (g.last + 600) - t) }, 429);

  const f = await env.DB.prepare('SELECT COUNT(*) AS c, MAX(ts) AS last FROM login_fails WHERE ip = ? AND ts > ?').bind(ip, t - 15 * 60).first();
  if (f && f.c >= IP_FREE_TRIES) {
    const wait = Math.min(HOUR, 30 * 2 ** (f.c - IP_FREE_TRIES));
    const left = f.last + wait - t;
    if (left > 0) return json({ error: 'locked', retry: left }, 429);
  }

  await ensureSeed(env);
  const u = (await listAccs(env)).find(a => a.login === user);
  // نحسب الهاش دائمًا (حتى لو المستخدم غير موجود) حتى لا يُعرف وجود الحساب من الزمن
  const calc = await pbk(pass, (u || SEED.m1).salt);
  const ok = !!u && safeEq(calc, u.hash);
  if (!ok) {
    await env.DB.prepare('INSERT INTO login_fails (ip, ts) VALUES (?, ?)').bind(ip, t).run();
    return json({ error: 'wrong_login' }, 401);
  }
  const st = effStatus(u);
  if (st !== 'active') return json({ error: 'blocked', status: st, note: u.note || '', until: u.until || 0 }, 403);

  await env.DB.prepare('DELETE FROM login_fails WHERE ip = ?').bind(ip).run();
  const token = randHex(32), th = await sha256(token);
  await env.DB.prepare('INSERT INTO sessions (token_hash, created, last_seen) VALUES (?, ?, ?)').bind(th, t, t).run();
  await env.DB.prepare('INSERT INTO kv (k, v, u) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, u = excluded.u').bind('ses_' + th, u.id, Date.now()).run();
  u.last = Date.now();
  if (!u.loc) { const cf = request.cf || {}; if (cf.city || cf.country) u.loc = { city: String(cf.city || '').slice(0, 40), country: String(cf.country || '').slice(0, 4), t: u.last }; }
  await saveAcc(env, u);
  return json({ token, me: await getProfile(env, u.id), policy: policyFor(u, await getCfg(env)) });
}

/* ---------- التسجيل (معطّل افتراضيًا ويفعّله المسؤول) ---------- */
const validLogin = l => /^[a-z][a-z0-9._]{3,19}$/.test(l) && !l.includes('..') && !l.endsWith('.') && !l.includes('._') && !l.includes('_.');
async function signup(request, env) {
  await ensureSeed(env);
  const cfg = await getCfg(env);
  if (!cfg.signup.open) return json({ error: 'signup_closed', note: cfg.signup.note || '' }, 403);
  let b; try { b = await readBody(request, 240000); } catch { return json({ error: 'bad_request' }, 400); }
  const ip = 'su:' + (request.headers.get('CF-Connecting-IP') || 'unknown'), t = now();
  const f = await env.DB.prepare('SELECT COUNT(*) AS c FROM login_fails WHERE ip = ? AND ts > ?').bind(ip, t - HOUR).first();
  if (f && f.c >= 5) return json({ error: 'locked', retry: 600 }, 429);
  await env.DB.prepare('INSERT INTO login_fails (ip, ts) VALUES (?, ?)').bind(ip, t).run();
  const name = String(b.name || '').replace(/[\u0000-\u001f]/g, ' ').trim(), login = String(b.user || '').trim().toLowerCase(), pass = String(b.pass || ''), birth = String(b.birth || '');
  if (name.length < 2 || name.length > 24) return json({ error: 'bad_name' }, 400);
  if (!validLogin(login)) return json({ error: 'bad_user' }, 400);
  const sgender = ['f', 'm'].includes(b.gender) ? b.gender : '';
  if (!sgender) return json({ error: 'bad_gender' }, 400);
  const sphoto = (typeof b.photo === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(b.photo) && b.photo.length <= 160000) ? b.photo : '';
  if (!validBirth(birth)) return json({ error: 'bad_birth' }, 400);
  if (!strongPass(pass)) return json({ error: 'bad_pass' }, 400);
  const all = await listAccs(env);
  if (all.some(a => a.login === login) || ['admin', 'root', 'system', 'support'].includes(login)) return json({ error: 'user_taken' }, 409);
  const id = 'u' + randHex(4), salt = randHex(16);
  const acc = { id, login, name, birth, salt, hash: await pbk(pass, salt), role: 'user', status: cfg.signup.approve ? 'pending' : 'active', note: '', created: Date.now(), pages: [], partner: '', space: 'own' };
  await saveAcc(env, acc);
  try { await putProfile(env, id, { name, gender: sgender, photo: sphoto, bio: '', status: '', cg: 0, done: false }); } catch (e) { }
  await logAct(env, 'نظام', 'تسجيل جديد: ' + login);
  return json({ ok: true, pending: acc.status === 'pending' });
}

/* ---------- النسخ الاحتياطي اليومي ---------- */
const BACKUP_KEEP = 14;   // نحتفظ بآخر 14 نسخة، والأقدم يُحذف

async function runBackup(env, when = new Date()) {
  const kv = (await env.DB.prepare('SELECT k, v, u FROM kv').all()).results;
  const blobs = (await env.DB.prepare('SELECT s, k, size, u, d, r FROM blobs').all()).results;
  const name = 'backups/db-' + when.toISOString().slice(0, 10) + '.json';   // نسخة واحدة لكل يوم (UTC)
  await env.FILES.put(name, JSON.stringify({ v: 1, at: when.toISOString(), kv, blobs }));

  // حذف الأقدم بعد الاحتفاظ بآخر BACKUP_KEEP
  const keys = []; let cursor;
  for (let i = 0; i < 20; i++) {
    const l = await env.FILES.list({ prefix: 'backups/db-', cursor });
    for (const o of l.objects) keys.push(o.key);
    if (!l.truncated) break;
    cursor = l.cursor;
  }
  keys.sort();
  const old = keys.slice(0, Math.max(0, keys.length - BACKUP_KEEP));
  for (const k of old) await env.FILES.delete(k);
  return { saved: name, kept: keys.length - old.length, removed: old.length };
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(runBackup(env));
  },

  async fetch(request, env, ctx) {
    const bg = p => { if (ctx && ctx.waitUntil) ctx.waitUntil(p); else return p; };
    const url = new URL(request.url);
    const p = url.pathname;

    if ((request.method === 'GET' || request.method === 'HEAD') && /^\/hekaya-two(-\d{1,3}\.\d{1,3}\.\d{1,3})?\.apk$/.test(p)) {
      const nm = p.slice(1);
      const o = request.method === 'HEAD' ? await env.FILES.head('apk/' + nm) : await env.FILES.get('apk/' + nm, { range: request.headers });
      if (o) {
        const h = new Headers();
        h.set('content-type', 'application/vnd.android.package-archive'); h.set('content-disposition', 'attachment; filename="' + nm.replace(/^hekaya-two/, 'qamran') + '"');
        h.set('cache-control', 'no-cache'); h.set('accept-ranges', 'bytes'); h.set('etag', o.httpEtag);
        if (request.method === 'HEAD') { h.set('content-length', String(o.size)); return new Response(null, { headers: h }); }
        if (o.range) { const off = o.range.offset || 0, ln = o.range.length != null ? o.range.length : o.size - off; h.set('content-range', 'bytes ' + off + '-' + (off + ln - 1) + '/' + o.size); h.set('content-length', String(ln)); return new Response(o.body, { status: 206, headers: h }); }
        h.set('content-length', String(o.size));
        return new Response(o.body, { headers: h });
      }
    }
    if (!p.startsWith('/api/')) {
      if (/^\/(worker\.js|schema\.sql|wrangler\.jsonc|package(-lock)?\.json|capacitor\.config\.json|google-services\.json|\.assetsignore|[^/]*\.keystore|[^/]*\.sh|\.github\/.*|android\/.*|node_modules\/.*)$/i.test(p)) return new Response('Not found', { status: 404 });
      return env.ASSETS.fetch(request);
    }

    try {
      /* ---------- إصدار التطبيق (شاشة التحديث الإجباري) ---------- */
      if (p === '/api/appver' && request.method === 'GET') {
        const b = parseInt(url.searchParams.get('b') || '0', 10) || 0;
        const min = Math.max(parseInt(await kvGet(env, 'sys_apkmin', 0), 10) || 0, APK_MIN0);
        const need = b < min;
        const name = [Math.floor(min / 10000), Math.floor(min / 100) % 100, min % 100].join('.');
        let file = 'hekaya-two.apk';
        if (min >= 10000) {
          const f = 'hekaya-two-' + name + '.apk';
          try { if (await env.FILES.head('apk/' + f)) file = f; else { const r = await env.ASSETS.fetch(new Request(url.origin + '/' + f, { method: 'HEAD' })); if (r.ok) file = f; } } catch (e) { }
        }
        return json(need ? { need: true, min, name, link: url.origin + '/' + file } : { need: false, min, name, file });
      }
      /* ملف التطبيق يُحفظ في R2 (بلا حد 25MB للموقع) ويُقدَّم من هنا */
      if (p === '/api/apk/upload' && request.method === 'PUT') {
        const tk = request.headers.get('x-apk-token') || '';
        if (!env.APK_TOKEN || tk.length < 16 || tk !== env.APK_TOKEN) return json({ error: 'forbidden' }, 403);
        const nm = String(url.searchParams.get('name') || '');
        if (!/^hekaya-two(-\d{1,3}\.\d{1,3}\.\d{1,3})?\.apk$/.test(nm)) return json({ error: 'bad_name' }, 400);
        const len = parseInt(request.headers.get('content-length') || '0', 10) || 0;
        if (len < 1000000 || len > 90000000) return json({ error: 'bad_size' }, 400);
        await env.FILES.put('apk/' + nm, request.body);
        return json({ ok: true, name: nm, size: len });
      }
      if (p === '/api/apk/release' && request.method === 'POST') {
        const tk = request.headers.get('x-apk-token') || '';
        if (!env.APK_TOKEN || tk.length < 16 || tk !== env.APK_TOKEN) return json({ error: 'forbidden' }, 403);
        let bd = {}; try { bd = await request.json(); } catch (e) { }
        const v = parseInt(bd.version, 10);
        if (!(v > 0 && v < 10000000)) return json({ error: 'bad_request' }, 400);
        const cur = parseInt(await kvGet(env, 'sys_apkmin', 0), 10) || 0;
        if (v > cur) await kvPut(env, 'sys_apkmin', v);
        return json({ ok: true, min: Math.max(v, cur) });
      }
      if (p === '/api/login' && request.method === 'POST') return await login(request, env);
      if (p === '/api/signup' && request.method === 'GET') { await ensureSeed(env); const c = (await getCfg(env)).signup; return json({ open: !!c.open, approve: !!c.approve, note: c.open ? '' : (c.note || '') }); }
      if (p === '/api/signup' && request.method === 'POST') return await signup(request, env);

      if (p === '/api/me' && request.method === 'GET') {
        if (!(await authed(request, env))) return deny(request);
        return json({ ok: true, me: await getProfile(env, uidOf(request)), policy: policyFor(accOf(request), await getCfg(env)), now: Date.now() });
      }

      if (p === '/api/logout' && request.method === 'POST') {
        const hash = await authed(request, env);
        if (hash) { await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(hash).run(); await env.DB.prepare('DELETE FROM kv WHERE k = ?').bind('ses_' + hash).run(); }
        return json({ ok: true });
      }

      /* ---------- حالة التطبيق (المرحلة 2ب) ---------- */
      if (p === '/api/state' && request.method === 'GET') {
        if (!(await authed(request, env))) return deny(request);
        const ns = nsOf(request);
        const rs = ns
          ? await env.DB.prepare("SELECT k, v, u FROM kv WHERE k LIKE ? ESCAPE '\\' AND k NOT LIKE ? ESCAPE '\\'").bind(ns.replace(/_/g, '\\_') + '%', ns.replace(/_/g, '\\_') + 'rt\\_%').all()
          : await env.DB.prepare("SELECT k, v, u FROM kv WHERE k NOT LIKE 'rt\\_%' ESCAPE '\\' AND k NOT LIKE 'ses\\_%' ESCAPE '\\' AND k NOT LIKE 'usr\\_%' ESCAPE '\\' AND k NOT LIKE 'msg\\_%' ESCAPE '\\' AND k NOT LIKE 'seen\\_%' ESCAPE '\\' AND k NOT LIKE 'typ\\_%' ESCAPE '\\' AND k NOT LIKE 'pres\\_%' ESCAPE '\\' AND k NOT LIKE 'sub\\_%' ESCAPE '\\' AND k NOT LIKE 'acc\\_%' ESCAPE '\\' AND k NOT LIKE 'sys\\_%' ESCAPE '\\' AND k NOT LIKE 'ns\\_%' ESCAPE '\\' AND k NOT LIKE 'fr\\_%' ESCAPE '\\' AND k NOT LIKE 'bl\\_%' ESCAPE '\\' AND k NOT LIKE 'nt\\_%' ESCAPE '\\'").all();
        const out = {};
        for (const r of rs.results) out[ns ? r.k.slice(ns.length) : r.k] = { v: r.v, u: r.u };
        return json(out);
      }

      /* ---------- المكالمات الصوتية ---------- */
      if (p === '/api/call/decline' && request.method === 'POST') {   // من زر «رفض» في إشعار الجوال (بدون فتح التطبيق)
        let b; try { b = await readBody(request, 900); } catch { return json({ error: 'bad_request' }, 400); }
        const id = String(b.id || ''); if (!/^c[a-z0-9]{6,24}$/.test(id) || !/^[a-f0-9]{8,32}$/.test(String(b.dt || ''))) return json({ error: 'bad_request' }, 400);
        const c = await kvGet(env, 'sys_call_' + id, null);
        if (!c || !c.dt || c.dt !== b.dt) return json({ error: 'not_found' }, 404);
        if (c.st === 'ring') await finishCall(env, c, 'decline');
        const qm = typeof b.msg === 'string' ? b.msg.trim().slice(0, 80) : '';
        if (qm && c.to && c.from) {   // رد سريع عند الرفض: يصل كرسالة من المرفوض إلى المتصل
          const t2 = Date.now() + 1, mid = 'msg_' + String(t2).padStart(13, '0') + '_' + randHex(2).slice(0, 4);
          const mm = { id: mid, from: c.to, t: t2, room: 'main', pk: pairKey(c.from, c.to), text: qm };
          await env.DB.prepare('INSERT INTO kv (k, v, u) VALUES (?, ?, ?)').bind(mid, JSON.stringify(mm), t2).run();
          const me2 = await getProfile(env, c.to); await bg(notify(env, c.from, { k: 'msg', from: c.to, title: me2.name, body: qm, go: 'pchat' }));
        }
        return json({ ok: true });
      }
      if (p === '/api/call/avatar' && request.method === 'GET') {      // صورة المتصل لشاشة الاتصال الأصلية (برمز المكالمة المؤقت)
        const id = String(url.searchParams.get('id') || ''), dt = String(url.searchParams.get('dt') || '');
        if (!/^c[a-z0-9]{6,24}$/.test(id) || !/^[a-f0-9]{8,32}$/.test(dt)) return new Response('', { status: 400 });
        const c = await kvGet(env, 'sys_call_' + id, null);
        if (!c || !c.dt || c.dt !== dt || Date.now() - c.t > 120000) return new Response('', { status: 404 });
        const pr = await getProfile(env, c.from);
        const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(pr.photo || '');
        if (!m) return new Response('', { status: 404 });
        const bin = Uint8Array.from(atob(m[2]), ch => ch.charCodeAt(0));
        return new Response(bin, { headers: { 'content-type': m[1], 'cache-control': 'no-store' } });
      }
      if (p.startsWith('/api/call/')) {
        if (!(await authed(request, env))) return deny(request);
        const uid = uidOf(request), t = Date.now();
        if (p === '/api/call/ice' && request.method === 'GET') return json({ iceServers: await iceServers(env) });
        if (p === '/api/call/perm') {
          if (request.method === 'GET') return json({ v: await kvGet(env, 'sys_cp_' + uid, 'friends') });
          let b; try { b = await readBody(request, 400); } catch { return json({ error: 'bad_request' }, 400); }
          if (!['all', 'friends', 'partner', 'none'].includes(b.v)) return json({ error: 'bad_request' }, 400);
          await kvJ(env, 'sys_cp_' + uid, b.v); return json({ ok: true, v: b.v });
        }
        if (p === '/api/call/inc' && request.method === 'GET') {
          const c = await callOf(env, uid);
          if (!c || c.st !== 'ring' || c.to !== uid) return json({ call: null });
          const pr = await getProfile(env, c.from);
          return json({ call: { id: c.id, from: c.from, name: pr.name, t: c.t, left: Math.max(0, CALL_RING - (t - c.t)) } });
        }
        if (p === '/api/call/start' && request.method === 'POST') {
          let b; try { b = await readBody(request, 14000); } catch { return json({ error: 'bad_request' }, 400); }
          const to = /^[a-z0-9]{2,16}$/.test(b.to || '') ? b.to : ''; const offer = typeof b.offer === 'string' && b.offer.length < 10000 ? b.offer : '';
          if (!to || !offer || to === uid) return json({ error: 'bad_request' }, 400);
          if ((await relOf(env, uid, to)) !== 'ok') return json({ error: 'not_friends' }, 403);
          const perm = await kvGet(env, 'sys_cp_' + to, 'friends');
          if (perm === 'none') return json({ error: 'refused' }, 403);
          if (perm === 'partner') { const A = await getAcc(env, uid), B = await getAcc(env, to); if (!(A && B && (A.partner === to || B.partner === uid))) return json({ error: 'refused' }, 403); }
          if (await callOf(env, to)) return json({ error: 'busy' }, 409);
          { const mine = await callOf(env, uid); if (mine) await finishCall(env, mine, mine.st === 'ans' ? 'done' : 'cancel'); }
          const id = 'c' + t.toString(36) + randHex(2);
          const c = { id, from: uid, to, t, st: 'ring', dt: randHex(8), vid: b.vid ? 1 : 0, sig: [{ f: uid, k: 'offer', d: offer }] };
          await kvPut(env, 'sys_call_' + id, c); await kvJ(env, 'sys_callof_' + uid, id); await kvJ(env, 'sys_callof_' + to, id);
          const me = await getProfile(env, uid);
          await bg(pushTo(env, to, { kind: 'call', title: me.name, body: c.vid ? '🎥 مكالمة فيديو واردة…' : '📞 اتصال صوتي وارد…', go: 'pchat', call: id, dt: c.dt, base: url.origin, name: me.name, vid: c.vid ? '1' : '0' }));
          return json({ ok: true, id, ring: CALL_RING });
        }
        let b = {}; if (request.method === 'POST') { try { b = await readBody(request, 14000); } catch { return json({ error: 'bad_request' }, 400); } }
        const id = String(request.method === 'GET' ? url.searchParams.get('id') : b.id) || '';
        if (!/^c[a-z0-9]{6,24}$/.test(id)) return json({ error: 'bad_request' }, 400);
        let c = await kvGet(env, 'sys_call_' + id, null);
        if (!c || (c.from !== uid && c.to !== uid)) return json({ error: 'not_found' }, 404);
        if (c.st === 'ring' && t - c.t > CALL_RING + 4000) { await finishCall(env, c, 'miss'); c = await kvGet(env, 'sys_call_' + id, c); }
        if (p === '/api/call/poll' && request.method === 'GET') {
          const since = Math.max(0, parseInt(url.searchParams.get('since') || '0', 10) || 0);
          return json({ st: c.st, why: c.why || '', n: c.sig.length, sig: c.sig.slice(since).filter(x => x.f !== uid), t: c.t });
        }
        if (p === '/api/call/answer' && request.method === 'POST') {
          if (c.to !== uid || c.st !== 'ring') return json({ error: 'gone' }, 409);
          c.st = 'ans'; c.ans = t; await kvPut(env, 'sys_call_' + id, c); return json({ ok: true });
        }
        if (p === '/api/call/sig' && request.method === 'POST') {
          if (c.st === 'end') return json({ error: 'gone' }, 409);
          if (!['answer', 'ice', 'vid', 'mut', 'reoffer', 'reans'].includes(b.k) || typeof b.d !== 'string' || b.d.length > 10000) return json({ error: 'bad_request' }, 400);
          if (c.sig.length >= 160) return json({ error: 'too_many' }, 429);
          c.sig.push({ f: uid, k: b.k, d: b.d }); await kvPut(env, 'sys_call_' + id, c); return json({ ok: true, n: c.sig.length });
        }
        if (p === '/api/call/end' && request.method === 'POST') {
          const why = c.st === 'ans' ? 'done' : uid === c.from ? (b.why === 'miss' ? 'miss' : 'cancel') : 'decline';
          await finishCall(env, c, why); return json({ ok: true });
        }
        return json({ error: 'not_found' }, 404);
      }

      if (p === '/api/push/key' && request.method === 'GET') return json({ key: VAPID.pub });
      if (p === '/api/push' && request.method === 'POST') {
        if (!(await authed(request, env))) return deny(request);
        let b; try { b = await readBody(request, 4000); } catch { return json({ error: 'bad_request' }, 400); }
        const uid = uidOf(request);
        if (typeof b.fcm === 'string' && b.fcm.length >= 40 && b.fcm.length <= 400 && /^[A-Za-z0-9_:\-.]+$/.test(b.fcm)) {
          await env.DB.prepare('INSERT INTO kv (k, v, u) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, u = excluded.u').bind('sub_' + uid + '_' + (await sha256(b.fcm)).slice(0, 24), JSON.stringify({ fcm: b.fcm, cn: b.cn ? 1 : 0, bb: b.bb ? 1 : 0, ch: (b.ch && typeof b.ch === 'object') ? Object.fromEntries(['msg', 'ping', 'touch'].filter(k => typeof b.ch[k] === 'string' && /^[a-z0-9_]{3,40}$/.test(b.ch[k])).map(k => [k, b.ch[k]])) : {} }), Date.now()).run();
          return json({ ok: true });
        }
        if (b.off) { await env.DB.prepare('DELETE FROM kv WHERE k = ?').bind('sub_' + uid + '_' + (await sha256(String(b.off))).slice(0, 24)).run(); return json({ ok: true }); }
        const sub = b.sub;
        if (!sub || typeof sub.endpoint !== 'string' || !/^(https:\/\/|http:\/\/localhost:)/.test(sub.endpoint) || sub.endpoint.length > 700 || !sub.keys || typeof sub.keys.p256dh !== 'string' || typeof sub.keys.auth !== 'string') return json({ error: 'bad_request' }, 400);
        const v = JSON.stringify({ endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } });
        await env.DB.prepare('INSERT INTO kv (k, v, u) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, u = excluded.u').bind('sub_' + uid + '_' + (await sha256(sub.endpoint)).slice(0, 24), v, Date.now()).run();
        return json({ ok: true });
      }

      /* ---------- الأشخاص والدردشة الحقيقية ---------- */
      if (p === '/api/people' && request.method === 'GET') {
        if (!(await authed(request, env))) return deny(request);
        const out = {}, me = uidOf(request), pt = await partnerOf(env, me);
        out[me] = await getProfile(env, me); if (pt) out[pt] = await getProfile(env, pt);
        return json({ people: out, me, partner: pt, now: Date.now() });
      }
      if (p === '/api/profile' && request.method === 'POST') {
        if (!(await authed(request, env))) return deny(request);
        let b; try { b = await readBody(request, 400000); } catch { return json({ error: 'bad_request' }, 400); }
        const uid = uidOf(request), cur = await getProfile(env, uid), n = { ...cur };
        const str = (x, max) => String(x == null ? '' : x).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
        if ('name' in b) { n.name = str(b.name, 24) || cur.name; }
        if ('bio' in b) n.bio = str(b.bio, 160);
        if ('sig' in b) { const t = cleanTxt(b.sig, 60), old = (cur.sigs && cur.sigs[0] && cur.sigs[0].sg) || cur.sg || null, cs = cleanSigs(t ? [{ sig: t, sg: old }] : [], cur.sigl); n.sigs = cs.sigs.length ? cs.sigs : null; n.sigl = cs.sigl; n.sig = cs.sigs[0] ? cs.sigs[0].sig : ''; n.sg = cs.sigs[0] ? cs.sigs[0].sg : null; }
        if ('status' in b) n.status = str(b.status, 40);
        if ('cg' in b) n.cg = Math.max(0, Math.min(9, parseInt(b.cg, 10) || 0));
        if ('cover' in b) { if (b.cover === '') await env.DB.prepare('DELETE FROM kv WHERE k = ?').bind('usr_cv_' + uid).run(); else if (typeof b.cover === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(b.cover) && b.cover.length <= 230000) await kvPut(env, 'usr_cv_' + uid, { img: b.cover, t: Date.now() }); else return json({ error: 'bad_cover' }, 400); }
        if ('gender' in b) n.gender = ['f', 'm'].includes(b.gender) ? b.gender : '';
        if ('birth' in b) { if (!validBirth(b.birth)) return json({ error: 'bad_birth' }, 400); const ac = await getAcc(env, uid); ac.birth = String(b.birth); await saveAcc(env, ac); }
        else if ('age' in b) { const a = Math.floor(Number(b.age)); n.age = a >= 10 && a <= 100 ? a : 0; }
        if ('fv' in b) n.fv = ['all', 'friends', 'me'].includes(b.fv) ? b.fv : 'friends';
        if (false) { const g = b.sg || {}, E = (v, L) => L.includes(v) ? v : L[0]; n.sg = b.sg ? { f: E(g.f, ['ruqaa', 'naskh', 'kufi', 'thuluth', 'hand']), c: E(g.c, ['gold', 'rose', 'aqua', 'violet', 'mint', 'white']), e: E(g.e, ['none', 'glow', 'shine', 'wave', 'neon']), a: E(g.a, ['c', 'r']), d: E(g.d, ['line', 'none', 'dots', 'wave']), s: Math.max(16, Math.min(34, parseInt(g.s, 10) || 24)) } : null; }
        if ('theme' in b) n.theme = str(b.theme, 16);
        if ('wloc' in b) { const w = b.wloc; if (!w) n.wloc = null; else { const la = Number(w.lat), lo = Number(w.lon), nm = str(w.n, 40); if (!(la >= -90 && la <= 90 && lo >= -180 && lo <= 180) || !nm) return json({ error: 'bad_loc' }, 400); n.wloc = { n: nm, lat: Math.round(la * 100) / 100, lon: Math.round(lo * 100) / 100 }; } }
        if ('photo' in b) {
          if (b.photo === '') n.photo = '';
          else if (typeof b.photo === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(b.photo) && b.photo.length <= 160000) n.photo = b.photo;
          else return json({ error: 'bad_photo' }, 400);
        }
        if (b.done === true) n.done = true;
        delete n.id; delete n.u; delete n.login; delete n.role; delete n.created; delete n.birth;
        await putProfile(env, uid, n);
        return json({ ok: true, me: await getProfile(env, uid) });
      }

      if (p === '/api/profile/view' && request.method === 'GET') {
        if (!(await authed(request, env))) return deny(request);
        const me = uidOf(request), id = String(url.searchParams.get('id') || '').replace(/[^a-z0-9]/gi, '').slice(0, 20);
        if (!id) return json({ error: 'bad_request' }, 400);
        const rel = id === me ? 'self' : await relOf(env, me, id);
        if (rel === 'blocked') return json({ error: 'not_found' }, 404);
        const pf = await getProfile(env, id), cv = await kvGet(env, 'usr_cv_' + id, null);
        const full = rel === 'self' || rel === 'ok';
        const posts = (await env.DB.prepare("SELECT COUNT(*) c FROM kv WHERE k LIKE ? ESCAPE '\\'").bind('po\\_' + id + '\\_%').first()).c || 0;
        const fr = (await frRows(env, id)).filter(r => r.st === 'ok').length;
        const st = (await env.DB.prepare("SELECT COUNT(*) c FROM kv WHERE k LIKE ? ESCAPE '\\' AND k > ?").bind('st\\_' + id + '\\_%', 'st_' + id + '_' + String(Date.now() - 864e5).padStart(13, '0')).first()).c || 0;
        return json({ rel, p: { id, login: pf.login, name: pf.name, gender: pf.gender, bio: pf.bio, status: pf.status, cg: pf.cg, age: pf.age, city: full && pf.wloc ? pf.wloc.n : '', created: pf.created, hasPhoto: !!pf.photo, photo: pf.photo || '', role: pf.role, fx: pf.fx || null, sig: pf.sig || '', sg: rel === 'self' ? null : pf.sg, sigs: pf.sigs || null, sigl: pf.sigl || 'col' || null, pv: pf.u || 0, birthY: full && pf.birth ? String(pf.birth).slice(0, 4) : '', founder: !!(await founderOf(env)) && (await founderOf(env)).id === id }, cover: full && cv ? cv.img : '', fok: rel === 'self' || pf.fv === 'all' || ((pf.fv || 'friends') === 'friends' && rel === 'ok'), fv: rel === 'self' ? pf.fv : undefined, stats: full ? { posts, friends: (rel === 'self' || pf.fv === 'all' || ((pf.fv || 'friends') === 'friends')) ? fr : -1, story: st > 0 } : null, now: Date.now() });
      }
      if (p === '/api/user/friends' && request.method === 'GET') {
        if (!(await authed(request, env))) return deny(request);
        const me = uidOf(request), id = String(url.searchParams.get('id') || '').replace(/[^a-z0-9]/gi, '').slice(0, 20);
        const rel = id === me ? 'self' : await relOf(env, me, id);
        const pf0 = await getProfile(env, id), fv0 = pf0.fv || 'friends';
        if (!id || rel === 'blocked' || (rel !== 'self' && !(fv0 === 'all' || (fv0 === 'friends' && rel === 'ok')))) return json({ items: [], hidden: 1 });
        const out = [];
        for (const f of await frRows(env, id)) { if (f.st !== 'ok') continue; const o = other(f, id); if (o === me) continue; const pf = await getProfile(env, o); out.push({ id: o, name: pf.name, login: pf.login, hasPhoto: !!pf.photo, photo: out.length < 30 && pf.photo && pf.photo.length < 50000 ? pf.photo : '', role: pf.role }); if (out.length >= 60) break; }
        return json({ items: out });
      }
      if (p === '/api/msg' && request.method === 'POST') {
        if (!(await authed(request, env))) return deny(request);
        let b; try { b = await readBody(request, 620000); } catch { return json({ error: 'bad_request' }, 400); }
        const uid = uidOf(request), t = Date.now();
        const room = b.room === 'cine' ? 'cine' : 'main';
        { const lk = await pageLocked(env, request, 'pchat'); if (lk) return json({ error: 'page_locked', note: lk.n }, 403); }
        let pt = String(b.to || b.with || '') || await partnerOf(env, uid);
        if (pt && (await relOf(env, uid, pt)) !== 'ok') return json({ error: 'not_friends' }, 403);
        const myPk = pt ? pairKey(uid, pt) : '';
        if (b.del || b.react !== undefined) {                      // حذف رسالتي أو تفاعل على أي رسالة
          const id = String(b.del || b.id || '');
          if (!/^msg_\d{13}_[a-z0-9]{4}$/.test(id)) return json({ error: 'bad_request' }, 400);
          const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?').bind(id).first();
          if (!r) return json({ error: 'not_found' }, 404);
          let m = {}; try { m = JSON.parse(r.v); } catch (e) {}
          if (!canSee(m, uid)) return json({ error: 'forbidden' }, 403);
          if (b.del) { if (m.from !== uid) return json({ error: 'forbidden' }, 403); m = { id, from: uid, t: m.t, room: m.room, pk: m.pk, del: 1 }; }
          else { m.r = m.r || {}; const e = String(b.react || '').slice(0, 8); if (e) m.r[uid] = e; else delete m.r[uid]; }
          await env.DB.prepare('UPDATE kv SET v = ?, u = ? WHERE k = ?').bind(JSON.stringify(m), t, id).run();
          return json({ ok: true });
        }
        const text = String(b.text == null ? '' : b.text).slice(0, 2000);
        let img = '';
        if (b.img) { if (typeof b.img === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(b.img) && b.img.length <= 220000) img = b.img; else return json({ error: 'bad_photo' }, 400); }
        let aud = '', dur = 0, wv = null;
        if (b.aud) { if (typeof b.aud === 'string' && /^data:audio\/(webm|ogg|mp4|mpeg|aac|x-m4a|wav)(;codecs=[a-z0-9.,]+)?;base64,[A-Za-z0-9+/=]+$/.test(b.aud) && b.aud.length <= 560000) { aud = b.aud; dur = Math.max(0, Math.min(180, Math.round(Number(b.dur) || 0))); if (Array.isArray(b.wv)) wv = b.wv.slice(0, 48).map(x => Math.max(0, Math.min(31, Math.round(Number(x) || 0)))); } else return json({ error: 'bad_audio' }, 400); }
        let st = ''; if (b.st) { if (typeof b.st === 'string' && /^[a-z0-9_]{1,24}$/.test(b.st)) st = b.st; else return json({ error: 'bad_sticker' }, 400); }
        let vid = '', vdur = 0;
        if (b.vid) { if (typeof b.vid !== 'string' || !/^v_[a-f0-9]{16}$/.test(b.vid)) return json({ error: 'bad_video' }, 400); const vo = await env.FILES.head('media/' + b.vid); if (!vo || (vo.customMetadata || {}).from !== uid) return json({ error: 'bad_video' }, 400); vid = b.vid; vdur = Math.max(0, Math.min(3600, Math.round(Number(b.vdur) || 0))); }
        let inv = null;   // بطاقة دعوة (سينما/ألعاب): {k:'cine'|'game', id, ti}
        if (b.inv && typeof b.inv === 'object') {
          const ik = String(b.inv.k || ''), iid = String(b.inv.id || '');
          if (!['cine', 'game'].includes(ik) || !/^[A-Za-z0-9_-]{1,48}$/.test(iid)) return json({ error: 'bad_request' }, 400);
          if (ik === 'cine') { const rr = await kvGet(env, roomKey(iid.replace(/[^a-z0-9]/g, '')), null); if (roomDead(rr) || !(rr.members.includes(uid) || rr.inv.includes(uid))) return json({ error: 'forbidden' }, 403); }
          inv = { k: ik, id: iid, ti: String(b.inv.ti || '').slice(0, 80) };
        }
        if (!text.trim() && !img && !aud && !st && !vid && !inv) return json({ error: 'empty' }, 400);
        if (!myPk) return json({ error: 'no_partner' }, 403);
        const id = 'msg_' + String(t).padStart(13, '0') + '_' + randHex(2).slice(0, 4);
        const rep = /^msg_\d{13}_[a-z0-9]{4}$/.test(b.reply || '') ? b.reply : '';
        const m = { id, from: uid, t, room, pk: myPk, text, ...(img ? { img } : {}), ...(aud ? { aud, dur, ...(wv ? { wv } : {}) } : {}), ...(st ? { st } : {}), ...(vid ? { vid, vdur } : {}), ...(rep ? { reply: rep } : {}), ...(inv ? { inv } : {}) };
        await env.DB.prepare('INSERT INTO kv (k, v, u) VALUES (?, ?, ?)').bind(id, JSON.stringify(m), t).run();
        if (room === 'main') { const me = await getProfile(env, uid); await bg(notify(env, pt, { k: 'msg', from: uid, title: me.name, body: text ? text.slice(0, 90) : aud ? '🎤 رسالة صوتية' : vid ? '🎥 فيديو' : st ? '🎟 ملصق' : '📷 صورة', go: 'pchat', ...(pt ? {} : {}) })); }
        return json({ ok: true, id, t });
      }
      if (p === '/api/msgs' && request.method === 'GET') {
        if (!(await authed(request, env))) return deny(request);
        { const lk = await pageLocked(env, request, 'pchat'); if (lk) return json({ error: 'page_locked', note: lk.n }, 403); }
        const since = Number(url.searchParams.get('since')) || 0;
        const room = url.searchParams.get('room') === 'cine' ? 'cine' : 'main';
        const me0 = uidOf(request); let pt0 = url.searchParams.get('with') || await partnerOf(env, me0);
        if (pt0 && (await relOf(env, me0, pt0)) !== 'ok') pt0 = '';
        const myPk = pt0 ? pairKey(me0, pt0) : '';
        const lim = Math.min(300, Number(url.searchParams.get('limit')) || 120);
        let rs;
        if (since) rs = await env.DB.prepare("SELECT v, u FROM kv WHERE k LIKE 'msg\\_%' ESCAPE '\\' AND u > ? ORDER BY u LIMIT 300").bind(since).all();
        else rs = await env.DB.prepare("SELECT v, u FROM kv WHERE k LIKE 'msg\\_%' ESCAPE '\\' ORDER BY u DESC LIMIT ?").bind(lim * 2).all();
        const items = [];
        for (const r of rs.results) { try { const m = JSON.parse(r.v); if (m.room === room && msgVisible(m, myPk)) { if (m.aud) m.aud = 1; items.push({ ...m, u: r.u }); } } catch (e) {} }
        if (!since) items.reverse();
        const seen = {}, typing = {}, pres = {};
        if (pt0) {
          const ks = await env.DB.prepare('SELECT k, v FROM kv WHERE k IN (?, ?, ?, ?)').bind('seen_' + me0 + '_' + pt0, 'seen_' + pt0 + '_' + me0, 'typ_' + pt0 + '_' + me0, 'pres_' + pt0).all();
          for (const r of ks.results) { const v = Number(r.v) || 0; if (r.k === 'seen_' + me0 + '_' + pt0) seen[me0] = v; else if (r.k === 'seen_' + pt0 + '_' + me0) seen[pt0] = v; else if (r.k.startsWith('typ_')) typing[pt0] = v; else pres[pt0] = v; }
        }
        return json({ items: items.slice(-lim), seen, typing, pres, now: Date.now(), me: uidOf(request) });
      }
      if (p === '/api/media' && request.method === 'PUT') {
        if (!(await authed(request, env))) return deny(request);
        { const lk = await pageLocked(env, request, 'pchat'); if (lk) return json({ error: 'page_locked', note: lk.n }, 403); }
        const uid = uidOf(request);
        const ct = (request.headers.get('content-type') || '').split(';')[0].toLowerCase();
        if (!/^video\/(mp4|webm|quicktime|3gpp|x-matroska)$/.test(ct)) return json({ error: 'bad_type' }, 400);
        const len = Number(request.headers.get('content-length')) || 0;
        if (!len) return json({ error: 'bad_request' }, 400);
        if (len > 40 * 1024 * 1024) return json({ error: 'too_big' }, 413);
        const pt = String(url.searchParams.get('to') || '') || await partnerOf(env, uid);
        if (!pt || (await relOf(env, uid, pt)) !== 'ok') return json({ error: 'not_friends' }, 403);
        const id = 'v_' + randHex(8);
        await env.FILES.put('media/' + id, request.body, { httpMetadata: { contentType: ct }, customMetadata: { from: uid, pk: pairKey(uid, pt) } });
        return json({ ok: true, id });
      }
      if (p.startsWith('/api/media/') && (request.method === 'GET' || request.method === 'HEAD')) {
        const id = p.slice(11);
        if (!/^v_[a-f0-9]{16}$/.test(id)) return json({ error: 'bad_request' }, 400);
        const k = url.searchParams.get('k') || '';
        const hd = new Headers(request.headers); if (k) hd.set('authorization', 'Bearer ' + k);
        const rq = new Request(request.url, { method: request.method, headers: hd });
        if (!(await authed(rq, env))) return deny(rq);
        const uid = uidOf(rq);
        const o = request.method === 'HEAD' ? await env.FILES.head('media/' + id) : await env.FILES.get('media/' + id, { range: request.headers });
        const md = o && o.customMetadata || {};
        if (!o || !(md.pk || '').split('|').includes(uid)) return json({ error: 'not_found' }, 404);
        const h = new Headers();
        h.set('content-type', (o.httpMetadata && o.httpMetadata.contentType) || 'video/mp4'); h.set('cache-control', 'private, max-age=3600'); h.set('accept-ranges', 'bytes'); h.set('etag', o.httpEtag);
        if (request.method === 'HEAD') { h.set('content-length', String(o.size)); return new Response(null, { headers: h }); }
        if (o.range) { const off = o.range.offset || 0, ln = o.range.length != null ? o.range.length : o.size - off; h.set('content-range', 'bytes ' + off + '-' + (off + ln - 1) + '/' + o.size); h.set('content-length', String(ln)); return new Response(o.body, { status: 206, headers: h }); }
        h.set('content-length', String(o.size));
        return new Response(o.body, { headers: h });
      }
      if (p === '/api/aud' && request.method === 'GET') {
        if (!(await authed(request, env))) return deny(request);
        const id = url.searchParams.get('id') || '';
        if (!/^msg_\d{13}_[a-z0-9]{4}$/.test(id)) return json({ error: 'bad_request' }, 400);
        const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?').bind(id).first();
        let m = {}; try { m = JSON.parse(r ? r.v : '{}'); } catch (e) {}
        if (!canSee(m, uidOf(request))) return json({ error: 'not_found' }, 404);
        return m.aud ? json({ aud: m.aud }) : json({ error: 'not_found' }, 404);
      }
      if (p === '/api/seen' && request.method === 'POST') {
        if (!(await authed(request, env))) return deny(request);
        let b; try { b = await readBody(request); } catch { return json({ error: 'bad_request' }, 400); }
        const uid = uidOf(request), w = /^[a-z0-9]{2,16}$/.test(b.with || '') ? b.with : '', key = (b.pres ? 'pres_' : b.typing ? 'typ_' : 'seen_') + uid + (!b.pres && w ? '_' + w : '');
        if (!b.pres && !w) return json({ ok: true });
        const v = (b.typing || b.pres) ? Date.now() : Math.min(Number(b.t) || 0, Date.now());
        await env.DB.prepare('INSERT INTO kv (k, v, u) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, u = excluded.u').bind(key, String(v), Date.now()).run();
        return json({ ok: true });
      }

      /* ---------- قنوات اللحظة الحيّة: سينما، لمسة، رسم (مفاتيح rt_*) ---------- */
      if (p === '/api/rt' && request.method === 'GET') {
        if (!(await authed(request, env))) return deny(request);
        const keys = (url.searchParams.get('k') || '').split(',').filter(x => /^rt_[A-Za-z0-9_]{1,40}$/.test(x)).slice(0, 8);
        const out = {}, ns = nsOf(request);
        for (const k of keys) { const r = await env.DB.prepare('SELECT v, u FROM kv WHERE k = ?').bind(ns + k).first(); if (r) out[k] = { v: r.v, u: r.u }; }
        return json({ now: Date.now(), items: out });
      }

      /* ---------- الملفات: صور وأغاني وأصوات (المرحلة 2ج) ---------- */
      if (p === '/api/blobs' && request.method === 'GET') {
        if (!(await authed(request, env))) return deny(request);
        const since = Number(url.searchParams.get('since')) || 0;
        const ns = nsOf(request);
        const rs = ns
          ? await env.DB.prepare("SELECT s, k, size, u, d FROM blobs WHERE u >= ? AND k LIKE ? ESCAPE '\\' ORDER BY u LIMIT 5000").bind(since, ns.replace(/_/g, '\\_') + '%').all()
          : await env.DB.prepare("SELECT s, k, size, u, d FROM blobs WHERE u >= ? AND k NOT LIKE 'ns\\_%' ESCAPE '\\' ORDER BY u LIMIT 5000").bind(since).all();
        return json({ items: rs.results.map(r => ns ? { ...r, k: r.k.slice(ns.length) } : r), now: Date.now() });
      }
      if (p === '/api/blob') {
        if (!(await authed(request, env))) return deny(request);
        const s = url.searchParams.get('s') || '', k0 = url.searchParams.get('k') || '';
        if (!BLOB_STORES.has(s) || k0.length < 1 || k0.length > 300) return json({ error: 'bad_request' }, 400);
        const k = nsOf(request) + k0;

        if (request.method === 'PUT') {
          const cl = Number(request.headers.get('content-length')) || 0;
          if (cl > MAX_BLOB) return json({ error: 'too_large' }, 413);
          const buf = await request.arrayBuffer();
          if (!buf.byteLength || buf.byteLength > MAX_BLOB) return json({ error: 'too_large' }, 413);
          const r = 'b/' + (await sha256(s + '|' + k));
          await env.FILES.put(r, buf);
          await env.DB.prepare(
            'INSERT INTO blobs (s, k, size, u, d, r) VALUES (?, ?, ?, ?, 0, ?) ON CONFLICT(s, k) DO UPDATE SET size = excluded.size, u = excluded.u, d = 0, r = excluded.r'
          ).bind(s, k, buf.byteLength, Date.now(), r).run();
          return json({ ok: true });
        }
        if (request.method === 'GET') {
          const row = await env.DB.prepare('SELECT r, d FROM blobs WHERE s = ? AND k = ?').bind(s, k).first();
          if (!row || row.d) return json({ error: 'not_found' }, 404);
          const obj = await env.FILES.get(row.r);
          if (!obj) return json({ error: 'not_found' }, 404);
          return new Response(obj.body, { headers: { 'content-type': 'application/octet-stream', 'cache-control': 'no-store' } });
        }
        if (request.method === 'DELETE') {
          // حذف ناعم: يبقى الملف في R2 ويُعلَّم محذوفًا
          await env.DB.prepare('UPDATE blobs SET d = 1, u = ? WHERE s = ? AND k = ?').bind(Date.now(), s, k).run();
          return json({ ok: true });
        }
      }

      /* ---------- الأصدقاء ---------- */
      if (p.startsWith('/api/gm/')) {
        if (!(await authed(request, env))) return deny(request);
        const me = uidOf(request), tnow = Date.now(), POST = request.method === 'POST';
        const nameOf = async id => ((await getProfile(env, id)) || {}).name || 'صديق';
        const wrap = r => Object.assign({}, r, { pi: r.p.indexOf(me) });
        const brief = r => ({ pi: r.p.indexOf(me), id: r.id, game: r.game, p: r.p, names: r.names, status: r.status, upd: r.upd, by: r.by });
        const curPi = r => { if (r.status !== 'live') return -1; if (r.game === 'xo') return r.st.over ? -1 : r.st.turn; return r.st.win !== null ? -1 : r.st.seats.indexOf(GM.ludo.seat(r.st)); };
        const touch = async (id, pi) => { const k = 'gms_' + id + '_' + pi, v = await kvGet(env, k, 0); if (tnow - v > 4000) await kvPut(env, k, tnow); };
        // اللعب الآلي: الخامل 30 ث أو الغائب (التطبيق متوقف) يلعب عنه الخادم بخطوة كل ~1.2 ث
        const auto = async r => {
          const c = curPi(r); if (c < 0) return false; r.ap = r.ap || [false, false]; const other = 1 - c;
          if (r.p[other] !== me) return false;                       // لا يقود اللعب الآلي إلا خصمه الحاضر
          if (!r.ap[c]) { const seen = await kvGet(env, 'gms_' + r.id + '_' + c, r.upd); if (tnow - r.upd > 30000 || (tnow - seen > 15000 && tnow - r.upd > 4000)) r.ap[c] = true; else return false; }
          if (tnow - r.upd < 1200 && r.ap[c] && r.apd) return false;
          let err = 'bad';
          if (r.game === 'xo') { const cell = GM.xo.ai(r.st, 'normal'); err = GM.xo.move(r.st, c, cell); }
          else if (r.st.phase === 'roll' || (r.st.phase === 'move' && r.st.owe && !GM.ludo.anyMoves(r.st).length)) err = GM.ludo.roll(r.st, gmRnd(), gmRnd());
          else if (r.st.phase === 'move') { const l = GM.ludo.moves(r.st); if (!l.length) GM.ludo.fix(r.st); err = GM.ludo.move(r.st, GM.ludo.ai(r.st)); }
          r.apd = 1; r.upd = tnow; r.v++; await kvPut(env, 'gm_' + r.id, r); return !err || true;
        };
        if (p === '/api/gm/new' && POST) {
          let b; try { b = await readBody(request, 2000); } catch { return json({ error: 'bad_request' }, 400); }
          const game = b.game === 'ludo' ? 'ludo' : b.game === 'xo' ? 'xo' : '', to = /^[a-z0-9]{2,16}$/.test(b.to || '') ? b.to : '';
          if (!game || !to || to === me) return json({ error: 'bad_request' }, 400);
          if ((await relOf(env, me, to)) !== 'ok') return json({ error: 'not_friends' }, 403);
          const n = b.n === 5 ? 5 : 3, st = game === 'xo' ? GM.xo.init(n) : GM.ludo.init([0, 2], b.nd === 2 ? 2 : 1), id = randHex(6);
          const room = { id, game, p: [me, to], names: [await nameOf(me), await nameOf(to)], status: 'invite', st, upd: tnow, v: 1, by: me, cfg: { n, nd: b.nd === 2 ? 2 : 1 } };
          await kvPut(env, 'gm_' + id, room); await gmPush(env, me, id); await gmPush(env, to, id);
          try { await postInviteCard(env, me, to, 'game', id, GMNAME[game]); } catch (e) { }   // بطاقة الدعوة تصل في الخاص
          await notify(env, to, { k: 'game', from: me, room: id, title: room.names[0], body: 'يدعوك للعب ' + GMNAME[game], go: 'games' }, 'ping');
          return json({ room: wrap(room) });
        }
        if (p === '/api/gm/inbox' && !POST) {
          const out = []; for (const id of await gmList(env, me)) { const r = await kvGet(env, 'gm_' + id, null); if (!r || tnow - r.upd > 6 * 3600000) continue; if (r.status === 'invite' || r.status === 'live') out.push(brief(r)); }
          return json({ rooms: out });
        }
        if (p === '/api/gm/get' && !POST) {
          const id = (url.searchParams.get('id') || '').replace(/[^a-z0-9]/gi, ''), r = await kvGet(env, 'gm_' + id, null);
          if (!r || !r.p.includes(me)) return json({ error: 'not_found' }, 404);
          await touch(id, r.p.indexOf(me));
          let rr = r; try { await auto(rr); } catch (e) { }
          if (Number(url.searchParams.get('v')) === rr.v) {
            if (url.searchParams.get('w') === '1') { for (let i = 0; i < 16 && rr && rr.v === r.v; i++) { await new Promise(k => setTimeout(k, 300)); rr = await kvGet(env, 'gm_' + id, null); if (rr && rr.v === r.v) { try { await auto(rr); } catch (e) { } } } if (!rr) return json({ error: 'not_found' }, 404); if (rr.v === r.v) return json({ same: 1 }); }
            else return json({ same: 1 });
          }
          return json({ room: wrap(rr) });
        }
        if (p === '/api/gm/join' && POST) {
          let b; try { b = await readBody(request, 1000); } catch { return json({ error: 'bad_request' }, 400); }
          const r = await kvGet(env, 'gm_' + String(b.id || '').replace(/[^a-z0-9]/gi, ''), null);
          if (!r || r.p[1] !== me) return json({ error: 'not_found' }, 404);
          if (r.status !== 'invite') { if (b.accept && r.status === 'live') return json({ room: wrap(r) }); return json({ error: 'gone', room: wrap(r) }, 404); }
          r.status = b.accept ? 'live' : 'declined'; r.upd = tnow; r.v++; await kvPut(env, 'gm_' + r.id, r);
          if (b.accept) await notify(env, r.p[0], { k: 'game', from: me, title: r.names[1], body: 'قبل دعوتك — ابدأ اللعب 🎮', go: 'games' }, 'ping');
          return json({ room: wrap(r) });
        }
        if (p === '/api/gm/act' && POST) {
          let b; try { b = await readBody(request, 1000); } catch { return json({ error: 'bad_request' }, 400); }
          const r = await kvGet(env, 'gm_' + String(b.id || '').replace(/[^a-z0-9]/gi, ''), null), pi = r ? r.p.indexOf(me) : -1;
          if (!r || pi < 0) return json({ error: 'not_found' }, 404);
          await touch(r.id, pi); r.ap = r.ap || [false, false];
          if (b.a === 'noap') { if (r.ap[pi]) { r.ap[pi] = false; r.apd = 0; r.upd = tnow; r.v++; await kvPut(env, 'gm_' + r.id, r); } return json({ room: wrap(r) }); }
          if (r.status === 'live' && r.ap[pi] && b.a !== 'leave' && b.a !== 'resign') return json({ error: 'ap', room: wrap(r) }, 409);
          if (b.a === 'leave' || b.a === 'resign') { if (r.status === 'live' || r.status === 'invite') { r.status = 'ended'; r.quit = pi; r.upd = tnow; r.v++; await kvPut(env, 'gm_' + r.id, r); } return json({ room: wrap(r) }); }
          if (r.status !== 'live') return json({ error: 'not_live', room: wrap(r) }, 409);
          let err = 'bad';
          if (r.game === 'xo') { if (b.a === 'move') err = GM.xo.move(r.st, pi, parseInt(b.c, 10)); else if (b.a === 'next') err = GM.xo.next(r.st); }
          else { const seat = r.st.seats[pi]; if (GM.ludo.seat(r.st) !== seat) err = 'turn'; else if (b.a === 'roll') err = GM.ludo.roll(r.st, gmRnd(), gmRnd()); else if (b.a === 'sel') err = GM.ludo.sel(r.st, parseInt(b.c, 10)); else if (b.a === 'move') { const pp = String(b.c).split(':'); err = GM.ludo.move(r.st, parseInt(pp[0], 10), pp.length > 1 ? parseInt(pp[1], 10) : undefined); } }
          if (err) return json({ error: err, room: wrap(r) }, 409);
          r.upd = tnow; r.v++; await kvPut(env, 'gm_' + r.id, r); return json({ room: wrap(r) });
        }
        if (p === '/api/gm/x') {
          let b = {}; if (POST) { try { b = await readBody(request, 12000); } catch { return json({ error: 'bad_request' }, 400); } }
          const id = String(POST ? b.id : (url.searchParams.get('id') || '')).replace(/[^a-z0-9]/gi, ''), r = await kvGet(env, 'gm_' + id, null), pi = r ? r.p.indexOf(me) : -1;
          if (!r || pi < 0) return json({ error: 'not_found' }, 404);
          if (POST) {
            const key = 'gmx_' + id + '_' + pi, d = await kvGet(env, key, { chat: [], sigs: [], cn: 0, sn: 0 });
            if (b.chat && typeof b.chat === 'object') { const k = b.chat.k === 's' ? 's' : 't', v = k === 's' ? (/^[ab]\d+_\d+$/.test(String(b.chat.v)) ? String(b.chat.v) : '') : cleanTxt(b.chat.v, 80); if (v) { d.cn++; d.chat.push({ n: d.cn, k, v, t: tnow }); d.chat = d.chat.slice(-30); } }
            if (typeof b.sig === 'string' && b.sig.length < 9000) { d.sn++; d.sigs.push({ n: d.sn, m: b.sig, t: tnow }); d.sigs = d.sigs.slice(-150); }
            await kvPut(env, key, d); return json({ ok: 1 });
          }
          const d = await kvGet(env, 'gmx_' + id + '_' + (1 - pi), null), c = Number(url.searchParams.get('c')) || 0, s = Number(url.searchParams.get('s')) || 0;
          return json({ chat: d ? d.chat.filter(x => x.n > c) : [], sigs: d ? d.sigs.filter(x => x.n > s) : [], c: d ? d.cn : 0, s: d ? d.sn : 0 });
        }
        return json({ error: 'not_found' }, 404);
      }
      if (p === '/api/friends' && request.method === 'GET') {
        if (!(await authed(request, env))) return deny(request);
        const me = uidOf(request), A = accOf(request), ids = new Set(), inc = [], out = [];
        if (A.partner && (await getAcc(env, A.partner)) && !(await shadowed(env, A, A.partner))) ids.add(A.partner);
        for (const f of await frRows(env, me)) { const o = other(f, me); if (await kvGet(env, 'bl_' + o + '_' + me, 0)) continue; if (await shadowed(env, A, o)) continue; if (f.st === 'ok') ids.add(o); else if (f.by === me) out.push(o); else inc.push(o); }
        const pr = (await env.DB.prepare("SELECT k, v FROM kv WHERE k LIKE 'pres\\_%' ESCAPE '\\'").all()).results, pres = {}; pr.forEach(r => { pres[r.k.slice(5)] = Number(r.v) || 0; });
        const fr = []; for (const id of ids) { if (await kvGet(env, 'bl_' + me + '_' + id, 0)) continue; const a = await getAcc(env, id); if (!a || effStatus(a) !== 'active') continue; fr.push({ ...(await miniProf(env, id, true, id === A.partner)), pres: pres[id] || 0 }); }
        const mk = async l => { const o = []; for (const id of l) { const a = await getAcc(env, id); if (a && effStatus(a) === 'active') o.push(await miniProf(env, id, false)); } return o; };
        const bls = (await env.DB.prepare("SELECT k FROM kv WHERE k LIKE ? ESCAPE '\\'").bind('bl\\_' + me + '\\_%').all()).results.map(r => r.k.split('_')[2]);
        const blocked = []; for (const id of bls) { const a = await getAcc(env, id); if (a) blocked.push({ id, login: a.login, name: a.name }); }
        return json({ friends: fr, incoming: await mk(inc), outgoing: await mk(out), blocked, now: Date.now() });
      }
      if (p === '/api/users/search' && request.method === 'GET') {
        if (!(await authed(request, env))) return deny(request);
        const q = (url.searchParams.get('q') || '').trim().toLowerCase().replace(/^@/, ''), me = uidOf(request);
        if (q.length < 2) return json({ users: [] });
        const rs = [];
        for (const a of await listAccs(env)) {
          if (a.id === me || effStatus(a) !== 'active' || !(a.login === q || (q.length >= 3 && a.login.startsWith(q)))) continue;
          const r = await relOf(env, me, a.id); if (r === 'blocked') continue;
          rs.push({ ...(await miniProf(env, a.id, false)), rel: r });
          if (rs.length >= 10) break;
        }
        return json({ users: rs });
      }
      /* ---------- الخلاصة: فيديوهات (كوميديا/رائج/بحث) ---------- */
      if (p === '/api/feed' && request.method === 'GET') {
        if (!(await authed(request, env))) return deny(request);
        const mode = url.searchParams.get('mode') === 'comedy' ? 'comedy' : 'videos', q0 = String(url.searchParams.get('q') || '').trim().slice(0, 80), pg = String(url.searchParams.get('page') || '').replace(/[^\w|\-]/g, '').slice(0, 120), dubQ = url.searchParams.get('dub') !== '0';
        if (!env.YT_KEY) return json({ items: [], next: '', notes: { video: 'no_key' } });
        const CQ = ['مقاطع مضحكة عراقية', 'كوميديا عراقية', 'مواقف مضحكة', 'ستاند اب كوميدي عربي', 'مقالب مضحكة', 'كوميديا خليجية', 'اطرف المواقف', 'مقاطع كوميدية قصيرة'];
        const K = '&key=' + encodeURIComponent(env.YT_KEY), B = 'https://www.googleapis.com/youtube/v3/';
        const strip = h => String(h || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/<[^>]*>/g, '').trim();
        const iso = d => { const m = String(d || '').match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/); return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0; };
        const vj = async u => { try { const r = await fetch(u); const j = await r.json().catch(() => null); return { ok: r.ok, j }; } catch (e) { return { ok: false, j: null }; } };
        const quota = r => !r.ok && r.j && r.j.error && JSON.stringify(r.j.error).includes('quota');
        const hsh = x => { let h = 5381; for (let i = 0; i < x.length; i++) h = ((h << 5) + h + x.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
        const isQ = !!q0; let qq = q0;
        if (isQ && dubQ && /مسلسل|فيلم|فلم|كوري|تركي|هندي|أنمي|انمي|كرتون|دراما/.test(q0) && !/مترجم|مدبلج|معرب|مدبلجة/.test(q0)) qq = q0 + ' مدبلج بالعربية';
        const ck = 'fd_' + hsh(mode + '|' + qq + '|' + pg), hit = await kvGet(env, ck, null);
        if (hit && Date.now() - hit.t < (isQ ? 6 : 2) * 3600000) return json(hit.r);
        const toItems = async ids => {
          if (!ids.length) return [];
          const r = await vj(B + 'videos?part=snippet,contentDetails,status&maxResults=50&id=' + ids.join(',') + K); if (quota(r)) throw new Error('quota');
          const out = [];
          for (const v of (r.j && r.j.items) || []) {
            if (!v.status || !v.status.embeddable) continue; const d = iso(v.contentDetails && v.contentDetails.duration);
            if (d < (isQ ? 20 : 8) || d > (isQ ? 14400 : 1500)) continue;
            const sn = v.snippet || {}, th = sn.thumbnails || {};
            out.push({ k: 'v', id: 'v' + v.id, vid: v.id, title: strip(sn.title).slice(0, 140), ch: strip(sn.channelTitle), t: Date.parse(sn.publishedAt) || 0, thumb: (th.high || th.medium || th.default || {}).url || '', d });
          }
          return out;
        };
        const search = async (qs, tok) => { const r = await vj(B + 'search?part=snippet&type=video&videoEmbeddable=true&safeSearch=moderate&maxResults=24&regionCode=IQ&relevanceLanguage=ar&q=' + encodeURIComponent(qs) + (tok ? '&pageToken=' + encodeURIComponent(tok) : '') + K); if (quota(r)) throw new Error('quota'); const j = r.j || {}; return { ids: (j.items || []).map(x => x.id && x.id.videoId).filter(Boolean), next: j.nextPageToken || '' }; };
        let res;
        try {
          let items = [], next = '';
          if (isQ) { const sr = await search(qq, pg); items = await toItems(sr.ids); next = sr.next; }
          else if (mode === 'comedy') {
            const [qi0, tok] = pg.split('|'); let qi = +qi0 || 0; const sr = await search(CQ[qi % CQ.length], tok || '');
            items = await toItems(sr.ids); next = sr.next ? qi + '|' + sr.next : (qi + 1 < CQ.length * 2 ? (qi + 1) + '|' : '');
          } else {
            const r = await vj(B + 'videos?part=snippet,contentDetails,status&chart=mostPopular&regionCode=IQ&hl=ar&maxResults=30' + (pg ? '&pageToken=' + encodeURIComponent(pg) : '') + K); if (quota(r)) throw new Error('quota');
            const j = r.j || {}; items = []; next = j.nextPageToken || '';
            for (const v of j.items || []) { if (!v.status || !v.status.embeddable) continue; const d = iso(v.contentDetails && v.contentDetails.duration); if (d < 8 || d > 1500) continue; const sn = v.snippet || {}, th = sn.thumbnails || {}; items.push({ k: 'v', id: 'v' + v.id, vid: v.id, title: strip(sn.title).slice(0, 140), ch: strip(sn.channelTitle), t: Date.parse(sn.publishedAt) || 0, thumb: (th.high || th.medium || th.default || {}).url || '', d }); }
            if (!items.length && !pg) { const sr = await search('فيديوهات رائجة', ''); items = await toItems(sr.ids); next = sr.next; }
          }
          res = { items, next, notes: {} };
        } catch (e) { if (hit) return json(hit.r); return json({ error: 'quotaExceeded' }, 429); }
        if (res.items.length) await kvPut(env, ck, { t: Date.now(), r: res });
        return json(res);
      }
      /* ---------- منشورات الأصدقاء ---------- */
      const postVisible = async (me, id) => { const au = String(id).split('_')[1]; return au === me || (await relOf(env, me, au)) === 'ok'; };
      const friendIds = async me => { const A = await getAcc(env, me), o = [me]; for (const f of await frRows(env, me)) if (f.st === 'ok' && !(await shadowed(env, A, other(f, me)))) o.push(other(f, me)); return o; };
      const postOut = async (po, key, me, names) => { const au = key.split('_')[1]; if (!names[au]) { const m = await miniProf(env, au, false); names[au] = { name: m.name, gender: m.gender }; } return { k: 'p', id: key, uid: au, name: names[au].name, x: po.x || '', img: po.img || '', fl: po.fl || '', bg: po.bg || 0, t: po.t, lk: (po.lk || []).length, me: (po.lk || []).includes(me), cm: (po.cm || []).length, mine: au === me }; };
      if (p === '/api/posts' && request.method === 'GET') {
        if (!(await authed(request, env))) return deny(request);
        const me = uidOf(request), before = Number(url.searchParams.get('before')) || Date.now() + 1; let ids = await friendIds(me); const onlyU = String(url.searchParams.get('uid') || '').replace(/[^a-z0-9]/gi, ''); if (onlyU) { if (!ids.includes(onlyU)) return json({ items: [], next: 0 }); ids = [onlyU]; } const keys = [];
        for (const id of ids) { const rs = await env.DB.prepare("SELECT k FROM kv WHERE k LIKE ? ESCAPE '\\' ORDER BY k DESC LIMIT 12").bind('po\\_' + id + '\\_%').all(); for (const r of rs.results) keys.push(r.k); }
        const L = [], names = {};
        for (const k of keys) { const po = await kvGet(env, k, null); if (po && po.t < before) L.push([k, po]); }
        L.sort((a, b) => b[1].t - a[1].t); const page = L.slice(0, 10), out = [];
        for (const [k, po] of page) out.push(await postOut(po, k, me, names));
        return json({ items: out, next: L.length > 10 ? page[page.length - 1][1].t : 0 });
      }
      if (p === '/api/posts' && request.method === 'POST') {
        if (!(await authed(request, env))) return deny(request);
        let b; try { b = await readBody(request); } catch { return json({ error: 'bad_request' }, 400); }
        const me = uidOf(request), act = String(b.act || ''), id = String(b.id || '');
        if (act === 'create') {
          const x = String(b.x || '').trim().slice(0, 1000), img = String(b.img || ''), fl = String(b.fl || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 30), pbg = Math.max(0, Math.min(7, parseInt(b.bg, 10) || 0));
          if (!x && !img) return json({ error: 'empty' }, 400);
          if (img && (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(img) || img.length > 420000)) return json({ error: 'bad_image' }, 400);
          const key = 'po_' + me + '_' + String(Date.now()).padStart(13, '0') + '_' + randHex(2), po = { x, img, t: Date.now(), lk: [], cm: [], fl, bg: img ? 0 : pbg };
          await kvPut(env, key, po); return json({ ok: true, item: await postOut(po, key, me, {}) });
        }
        if (!/^po_[a-z0-9]+_\d{13}_[0-9a-f]{4}$/.test(id)) return json({ error: 'bad_request' }, 400);
        const po = await kvGet(env, id, null); if (!po) return json({ error: 'not_found' }, 404);
        if (act === 'del') { if (id.split('_')[1] !== me && !isAdmin(request)) return json({ error: 'forbidden' }, 403); await env.DB.prepare('DELETE FROM kv WHERE k = ?').bind(id).run(); return json({ ok: true }); }
        if (!(await postVisible(me, id))) return json({ error: 'forbidden' }, 403);
        const au = id.split('_')[1];
        if (act === 'like') {
          po.lk = po.lk || []; const i = po.lk.indexOf(me); if (i >= 0) po.lk.splice(i, 1); else { po.lk.push(me); if (au !== me) { const mp = await getProfile(env, me); await bg(notify(env, au, { k: 'post', from: me, title: mp.name, body: 'أعجب بمنشورك ❤️', go: 'home' }, 'friend')); } }
          await kvPut(env, id, po); return json({ ok: true, lk: po.lk.length, me: i < 0 });
        }
        if (act === 'comment') {
          const x = String(b.x || '').trim().slice(0, 300); if (!x) return json({ error: 'empty' }, 400);
          po.cm = po.cm || []; if (po.cm.length >= 100) return json({ error: 'full' }, 409); po.cm.push({ u: me, x, t: Date.now() });
          await kvPut(env, id, po); if (au !== me) { const mp = await getProfile(env, me); await bg(notify(env, au, { k: 'post', from: me, title: mp.name, body: 'علّق على منشورك: ' + x.slice(0, 60), go: 'home' }, 'friend')); }
          return json({ ok: true, cm: po.cm.length });
        }
        if (act === 'comments') { const names = {}, out = []; for (const c of po.cm || []) { if (!names[c.u]) names[c.u] = (await getProfile(env, c.u)).name; out.push({ name: names[c.u], x: c.x, t: c.t, mine: c.u === me }); } return json({ items: out }); }
        return json({ error: 'bad_request' }, 400);
      }
      /* ---------- المحفوظات ---------- */
      if (p === '/api/saved' && request.method === 'GET') {
        if (!(await authed(request, env))) return deny(request);
        const me = uidOf(request), sv = await kvGet(env, 'sv_' + me, { items: [] }), out = [], names = {};
        for (const it of sv.items) {
          if (it.k === 'p') { const po = await kvGet(env, it.id, null); if (po && (await postVisible(me, it.id))) out.push(await postOut(po, it.id, me, names)); }
          else out.push(it);
        }
        return json({ items: out });
      }
      if (p === '/api/saved' && request.method === 'POST') {
        if (!(await authed(request, env))) return deny(request);
        let b; try { b = await readBody(request); } catch { return json({ error: 'bad_request' }, 400); }
        const me = uidOf(request), sv = await kvGet(env, 'sv_' + me, { items: [] }), it = b.item || {}, id = String(b.id || it.id || '');
        if (b.act === 'rm') { sv.items = sv.items.filter(x => x.id !== id); await kvPut(env, 'sv_' + me, sv); return json({ ok: true }); }
        if (b.act !== 'add') return json({ error: 'bad_request' }, 400);
        if (sv.items.some(x => x.id === id)) return json({ ok: true });
        let n;
        if (it.k === 'v' && /^[\w-]{11}$/.test(String(it.vid || ''))) n = { k: 'v', id: 'v' + it.vid, vid: it.vid, title: String(it.title || '').slice(0, 140), ch: String(it.ch || '').slice(0, 60), thumb: /^https:\/\/i\.ytimg\.com\//.test(String(it.thumb || '')) ? it.thumb : '', d: Math.max(0, Math.min(99999, +it.d || 0)), t: +it.t || 0 };
        else if (it.k === 'p' && /^po_[a-z0-9]+_\d{13}_[0-9a-f]{4}$/.test(id) && (await postVisible(me, id))) n = { k: 'p', id };
        else return json({ error: 'bad_request' }, 400);
        sv.items.unshift(n); sv.items = sv.items.slice(0, 300); await kvPut(env, 'sv_' + me, sv); return json({ ok: true });
      }
      /* ---------- الارتباط بشريك بدعوة ---------- */
      if (p === '/api/partner' && request.method === 'GET') {
        if (!(await authed(request, env))) return deny(request);
        const me = uidOf(request), A = accOf(request), inc = [], out = [];
        const rs = (await env.DB.prepare("SELECT k, v FROM kv WHERE k LIKE 'pr\\_%' ESCAPE '\\'").all()).results;
        for (const r of rs) { const [, f, t] = r.k.split('_'); if (t === me) inc.push(f); else if (f === me) out.push(t); }
        const mk = async l => { const o = []; for (const id of l) { const a = await getAcc(env, id); if (a && effStatus(a) === 'active') o.push(await miniProf(env, id, false)); } return o; };
        const pt = A.partner ? await getAcc(env, A.partner) : null;
        return json({ partner: pt ? await miniProf(env, pt.id, true, true) : null, since: pt ? (A.psince || 0) : 0, incoming: await mk(inc), outgoing: await mk(out) });
      }
      if (p === '/api/partner' && request.method === 'POST') {
        if (!(await authed(request, env))) return deny(request);
        let b; try { b = await readBody(request); } catch { return json({ error: 'bad_request' }, 400); }
        const me = uidOf(request), A = await getAcc(env, me), id = String(b.id || ''), act = String(b.act || ''), mp = await getProfile(env, me);
        const kIn = 'pr_' + id + '_' + me, kOut = 'pr_' + me + '_' + id, del = k => env.DB.prepare('DELETE FROM kv WHERE k = ?').bind(k).run();
        if (act === 'unlink') {
          const pid = A.partner; if (!pid) return json({ ok: true });
          await ensureFriends(env, me, pid); const O = await getAcc(env, pid); A.partner = ''; await saveAcc(env, A);
          if (O && O.partner === me) { O.partner = ''; await saveAcc(env, O); }
          return json({ ok: true });
        }
        const tg = await getAcc(env, id); if (!tg || id === me) return json({ error: 'not_found' }, 404);
        if (act === 'cancel') { await del(kOut); return json({ ok: true }); }
        if (act === 'decline') { await del(kIn); return json({ ok: true }); }
        if (act === 'invite') {
          if (A.partner) return json({ error: 'have_partner' }, 409);
          if (tg.partner) return json({ error: 'target_taken' }, 409);
          if (effStatus(tg) !== 'active' || (await relOf(env, me, id)) !== 'ok') return json({ error: 'not_friends' }, 403);
          if (await kvGet(env, kIn, null)) return json({ error: 'already_invited_you' }, 409);
          await kvPut(env, kOut, { t: Date.now() });
          await bg(notify(env, id, { k: 'partner', from: me, title: mp.name, body: 'يدعوك للارتباط كشريك 💞', go: 'friends' }, 'friend'));
          return json({ ok: true });
        }
        if (act === 'accept') {
          if (!(await kvGet(env, kIn, null))) return json({ error: 'no_invite' }, 404);
          if (A.partner || tg.partner) { await del(kIn); return json({ error: 'taken' }, 409); }
          await ensureFriends(env, me, id); const ps = Date.now(); A.partner = id; tg.partner = me; A.psince = ps; tg.psince = ps; await saveAcc(env, A); await saveAcc(env, tg);
          await del(kIn); await del(kOut);
          for (const x of [me, id]) for (const y of [me, id]) if (x !== y) await del('pr_' + x + '_' + y);
          await bg(notify(env, id, { k: 'partner', from: me, title: mp.name, body: 'قبل دعوة الارتباط 🎉', go: 'home' }, 'friend'));
          return json({ ok: true });
        }
        return json({ error: 'bad_request' }, 400);
      }
      if (p === '/api/friends' && request.method === 'POST') {
        if (!(await authed(request, env))) return deny(request);
        let b; try { b = await readBody(request); } catch { return json({ error: 'bad_request' }, 400); }
        const me = uidOf(request), id = String(b.id || ''), act = String(b.act || ''), tg = await getAcc(env, id);
        if (!tg || id === me) return json({ error: 'not_found' }, 404);
        const rel = await relOf(env, me, id), mp = await getProfile(env, me), t = Date.now();
        const clearPartner = async () => { const A = accOf(request); if (A.partner === id) { A.partner = ''; await saveAcc(env, A); } if (tg.partner === me) { tg.partner = ''; await saveAcc(env, tg); } };
        if (act === 'add') {
          if (effStatus(tg) !== 'active' || rel === 'blocked') return json({ error: 'not_found' }, 404);
          if (rel === 'ok' || rel === 'out') return json({ ok: true, rel });
          if (rel === 'in') { await kvPut(env, frKey(me, id), { a: [me, id].sort()[0], b: [me, id].sort()[1], st: 'ok', by: id, t }); await bg(notify(env, id, { k: 'accept', from: me, title: mp.name, body: 'قبل طلب صداقتك 🎉', go: 'friends' }, 'friend')); return json({ ok: true, rel: 'ok' }); }
          if ((await frRows(env, me)).filter(f => f.st !== 'ok' && f.by === me).length >= 30) return json({ error: 'too_many' }, 429);
          await kvPut(env, frKey(me, id), { a: [me, id].sort()[0], b: [me, id].sort()[1], st: 'pending', by: me, t });
          await bg(notify(env, id, { k: 'friend', from: me, title: mp.name, body: 'أرسل لك طلب صداقة', go: 'friends' }, 'friend'));
          return json({ ok: true, rel: 'out' });
        }
        if (act === 'accept' && rel === 'in') { await kvPut(env, frKey(me, id), { a: [me, id].sort()[0], b: [me, id].sort()[1], st: 'ok', by: id, t }); await bg(notify(env, id, { k: 'accept', from: me, title: mp.name, body: 'قبل طلب صداقتك 🎉', go: 'friends' }, 'friend')); return json({ ok: true, rel: 'ok' }); }
        if ((act === 'decline' && rel === 'in') || (act === 'cancel' && rel === 'out') || act === 'remove') { await env.DB.prepare('DELETE FROM kv WHERE k = ?').bind(frKey(me, id)).run(); if (act === 'remove') await clearPartner(); return json({ ok: true, rel: 'none' }); }
        if (act === 'block') { await kvPut(env, 'bl_' + me + '_' + id, 1); await env.DB.prepare('DELETE FROM kv WHERE k = ?').bind(frKey(me, id)).run(); await clearPartner(); return json({ ok: true, rel: 'blocked' }); }
        if (act === 'unblock') { await env.DB.prepare('DELETE FROM kv WHERE k = ?').bind('bl_' + me + '_' + id).run(); return json({ ok: true, rel: 'none' }); }
        return json({ error: 'bad_request' }, 400);
      }
      if (p === '/api/chats' && request.method === 'GET') {
        if (!(await authed(request, env))) return deny(request);
        const me = uidOf(request), rs = await env.DB.prepare("SELECT v FROM kv WHERE k LIKE 'msg\\_%' ESCAPE '\\' ORDER BY u DESC LIMIT 500").all(), out = {};
        for (const r of rs.results) { try { const m = JSON.parse(r.v); if (m.room !== 'main' || !canSee(m, me)) continue; const o = m.pk ? m.pk.split('|').find(x => x !== me) : (me === 'g1' ? 'm1' : 'g1'); if (o && !out[o]) out[o] = { from: m.from, t: m.t, text: m.del ? '' : (m.text || '').slice(0, 60), img: !!m.img, aud: !!m.aud, vid: !!m.vid, st: !!m.st, del: !!m.del }; } catch (e) { } }
        return json({ chats: out });
      }
      if (p === '/api/share' || p === '/api/space' || p === '/api/space/blob') {
        if (!(await authed(request, env))) return deny(request);
        if (await pageLocked(env, request, 'friends')) return json({ error: 'page_locked' }, 403);
        const me = uidOf(request), SEC = ['album', 'songs', 'occ', 'garden'];
        if (p === '/api/share' && request.method === 'GET') {
          const rs = await env.DB.prepare("SELECT k, v FROM kv WHERE k LIKE 'sh\\_%' ESCAPE '\\'").all(), out = {}, inn = [];
          for (const r of rs.results) { const [, o, v] = r.k.split('_'); let g; try { g = JSON.parse(r.v); } catch (e) { continue; } if (o === me) out[v] = g.sections; if (v === me && g.sections.length) { const a = await getAcc(env, o); if (a && effStatus(a) === 'active' && (await relOf(env, me, o)) === 'ok') inn.push({ id: o, name: a.name, sections: g.sections }); } }
          return json({ out, in: inn });
        }
        if (p === '/api/share' && request.method === 'POST') {
          let b; try { b = await readBody(request); } catch { return json({ error: 'bad_request' }, 400); }
          const to = String(b.to || ''), secs = (Array.isArray(b.sections) ? b.sections : []).filter(x => SEC.includes(x));
          if ((await relOf(env, me, to)) !== 'ok') return json({ error: 'not_friends' }, 403);
          const k = 'sh_' + me + '_' + to, old = await kvGet(env, k, null);
          if (!secs.length) await env.DB.prepare('DELETE FROM kv WHERE k = ?').bind(k).run(); else await kvPut(env, k, { sections: secs, t: Date.now() });
          const prev = (old && old.sections) || [], added = secs.filter(x => !prev.includes(x));
          if (added.length) { const mp = await getProfile(env, me); await bg(notify(env, to, { k: 'share', from: me, title: mp.name + ' شاركك مساحته', body: 'يمكنك الاطلاع عليها من صفحة الأصدقاء', go: 'friends' }, 'ping')); }
          return json({ ok: true, sections: secs });
        }
        const owner = String(url.searchParams.get('u') || '').replace(/[^a-z0-9]/g, ''), sec = String(url.searchParams.get('sec') || '');
        const grant = await kvGet(env, 'sh_' + owner + '_' + me, null), oa = await getAcc(env, owner);
        if (!grant || !grant.sections.includes(sec) || !oa || oa.space === 'shared' || (await relOf(env, me, owner)) !== 'ok') return json({ error: 'forbidden' }, 403);
        const ns = 'ns_' + owner + '_', stv = async k => { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?').bind(ns + k).first(); try { return r ? JSON.parse(r.v) : null; } catch (e) { return null; } };
        if (p === '/api/space/blob') {
          if (sec !== 'album') return json({ error: 'forbidden' }, 403);
          const k = ns + String(url.searchParams.get('k') || ''), row = await env.DB.prepare("SELECT r, d FROM blobs WHERE s = 'lna-album/photos' AND k = ?").bind(k).first();
          if (!row || row.d) return json({ error: 'not_found' }, 404); const obj = await env.FILES.get(row.r); if (!obj) return json({ error: 'not_found' }, 404);
          return new Response(obj.body, { headers: { 'content-type': 'application/octet-stream', 'cache-control': 'private, max-age=3600' } });
        }
        if (sec === 'album') { const rs = await env.DB.prepare("SELECT k, size, u FROM blobs WHERE s = 'lna-album/photos' AND d = 0 AND k LIKE ? ESCAPE '\\' ORDER BY u DESC LIMIT 200").bind(ns.replace(/_/g, '\\_') + '%').all(); return json({ items: rs.results.map(r => ({ k: r.k.slice(ns.length), size: r.size, u: r.u })) }); }
        if (sec === 'songs') { const l = (await stv('songsSaved')) || []; return json({ items: l.slice(0, 200).map(x => ({ title: String(x.title || '').slice(0, 120), artist: String(x.artist || '').slice(0, 80), art: String(x.art || '').slice(0, 300) })) }); }
        if (sec === 'occ') return json({ items: ((await stv('occCustom')) || []).slice(0, 100), birth: (oa.partner === me && ((await getAcc(env, me)) || {}).partner === owner) ? (oa.birth || '') : '' });
        if (sec === 'garden') { const g = (await stv('plant')) || {}; return json({ name: String(g.name || ''), born: g.born || 0, hearts: g.hearts || 0, flowers: (g.flowers || []).length, fruits: (g.fruits || []).length, waters: (g.waters || []).length, G: g.G || 0 }); }
        return json({ error: 'bad_request' }, 400);
      }
      if (p === '/api/stories' && request.method === 'GET') {
        if (!(await authed(request, env))) return deny(request);
        const me = uidOf(request), t = Date.now(), A0 = accOf(request), ids = [me]; for (const r of await frRows(env, me)) { if (r.st !== 'ok') continue; const o = r.a === me ? r.b : r.a; if (!(await shadowed(env, A0, o))) ids.push(o); }
        const out = [];
        for (const id of ids) { const rs = await env.DB.prepare("SELECT v FROM kv WHERE k LIKE ? ESCAPE '\\' ORDER BY k DESC LIMIT 12").bind('st\\_' + id + '\\_%').all(); const l = []; for (const r of rs.results) { try { const s = JSON.parse(r.v); if (t - s.t < 864e5) l.push(s); } catch (e) { } } if (l.length) { const pf = await getProfile(env, id); const names = {}; const nm = async u => names[u] || (names[u] = (await getProfile(env, u)).name); const items = []; for (const s of l.reverse()) { const o = { id: s.id, t: s.t, text: s.text, img: s.img, bg: s.bg }; const rx = s.rx || {}; o.me = rx[me] || ''; o.rc = Object.keys(rx).length; if (id === me) { o.vw = []; for (const u of (s.vw || []).slice(0, 40)) o.vw.push({ id: u, name: await nm(u), e: rx[u] || '' }); o.rp = []; for (const r of (s.rp || []).slice(-20)) o.rp.push({ name: await nm(r.u), x: r.x, t: r.t }); } items.push(o); } out.push({ id, name: pf.name, items }); } }
        return json({ users: out, now: t });
      }
      if (p === '/api/stories' && request.method === 'POST') {
        if (!(await authed(request, env))) return deny(request);
        let b; try { b = await readBody(request, 300000); } catch { return json({ error: 'bad_request' }, 400); }
        const me = uidOf(request), t = Date.now();
        if (b.del) { await env.DB.prepare("DELETE FROM kv WHERE k = ? AND k LIKE ? ESCAPE '\\'").bind(String(b.del), 'st\\_' + me + '\\_%').run(); return json({ ok: true }); }
        if (b.react || b.view || b.reply) {
          const sid = String(b.react || b.view || b.reply); if (!/^st_[a-z0-9]+_\d{13}$/.test(sid)) return json({ error: 'bad_request' }, 400);
          const owner = sid.split('_')[1]; if (owner !== me && (await relOf(env, me, owner)) !== 'ok') return json({ error: 'forbidden' }, 403);
          const s = await kvGet(env, sid, null); if (!s) return json({ error: 'gone' }, 404); const mp = await getProfile(env, me);
          if (b.view) { if (owner === me) return json({ ok: true }); s.vw = s.vw || []; if (!s.vw.includes(me)) { s.vw.push(me); if (s.vw.length > 200) s.vw.shift(); await kvPut(env, sid, s); } return json({ ok: true }); }
          if (b.react) { const e = String(b.e || '').slice(0, 8); s.rx = s.rx || {}; if (!e || s.rx[me] === e) delete s.rx[me]; else { s.rx[me] = e; if (owner !== me) await bg(notify(env, owner, { k: 'post', from: me, title: mp.name, body: 'تفاعل مع قصتك ' + e, go: 'friends' }, 'friend')); } await kvPut(env, sid, s); return json({ ok: true, e: s.rx[me] || '' }); }
          const x = String(b.x || '').trim().slice(0, 200); if (!x) return json({ error: 'empty' }, 400); s.rp = s.rp || []; s.rp.push({ u: me, x, t: Date.now() }); s.rp = s.rp.slice(-30); await kvPut(env, sid, s);
          if (owner !== me) await bg(notify(env, owner, { k: 'post', from: me, title: mp.name, body: 'ردّ على قصتك: ' + x.slice(0, 60), go: 'friends' }, 'friend')); return json({ ok: true });
        }
        const text = String(b.text || '').trim().slice(0, 240); let img = '';
        if (b.img) { if (typeof b.img === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(b.img) && b.img.length <= 200000) img = b.img; else return json({ error: 'bad_photo' }, 400); }
        if (!text && !img) return json({ error: 'empty' }, 400);
        const id = 'st_' + me + '_' + String(t).padStart(13, '0');
        await kvPut(env, id, { id, t, text, img, bg: Math.max(0, Math.min(5, parseInt(b.bg, 10) || 0)) }); return json({ ok: true, id });
      }
      if (p.startsWith('/api/cinema/')) {
        if (!(await authed(request, env))) return deny(request);
        if (await pageLocked(env, request, 'cinema')) return json({ error: 'page_locked' }, 403);
        const me = uidOf(request);
        if (p === '/api/cinema/genres') return json({ genres: Object.entries(GENRES).map(([k, v]) => ({ k, id: v[0], n: v[1], i: v[2] })), tmdb: !!env.TMDB_KEY, yt: !!env.YT_KEY });
        if (p === '/api/cinema/list') {
          const g = GENRES[url.searchParams.get('g')]; if (!g) return json({ error: 'bad_request' }, 400);
          const page = 1 + Math.floor(Math.random() * 4), j = await tmdb(env, '/discover/movie', { with_genres: g[0], language: 'ar', sort_by: 'popularity.desc', 'vote_count.gte': '800', 'vote_average.gte': '6.3', include_adult: 'false', page: String(page) });
          if (j._err) return json({ error: j._err }, j._err === 'no_key' ? 503 : 502);
          const pool = (j.results || []).filter(m => m.poster_path), pick = []; while (pick.length < 5 && pool.length) pick.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
          return json({ items: pick.map(card) });
        }
        if (p === '/api/cinema/search') {
          const q = String(url.searchParams.get('q') || '').trim().slice(0, 80); if (q.length < 2) return json({ items: [] });
          const j = await tmdb(env, '/search/movie', { query: q, language: 'ar', include_adult: 'false' }); if (j._err) return json({ error: j._err }, j._err === 'no_key' ? 503 : 502);
          return json({ items: (j.results || []).filter(m => m.poster_path).slice(0, 18).map(card) });
        }
        if (p === '/api/cinema/movie') {
          const id = parseInt(url.searchParams.get('id'), 10); if (!id) return json({ error: 'bad_request' }, 400);
          const [d, vs] = await Promise.all([tmdb(env, '/movie/' + id, { language: 'ar' }), tmdb(env, '/movie/' + id + '/videos', { language: 'en-US' })]);
          if (d._err) return json({ error: d._err }, 502);
          const tr = ((vs && vs.results) || []).filter(v => v.site === 'YouTube').sort((a, b) => (b.type === 'Trailer') - (a.type === 'Trailer'));
          return json({ ...card(d), about: d.overview || '', genres: (d.genres || []).map(x => x.name), mins: d.runtime || 0, trailers: tr.slice(0, 3).map(v => ({ vid: v.key, name: v.name })), orig: d.original_title || '' });
        }
        if (p === '/api/cinema/yt') {
          const q = String(url.searchParams.get('q') || '').trim().slice(0, 100); if (q.length < 2) return json({ items: [] });
          const j = await ytSearch(env, q); if (j._err) return json({ error: j._err }, j._err === 'no_key' ? 503 : 502); return json(j);
        }
        if (p === '/api/cinema/last' && request.method === 'GET') {      // آخر غرفة لي (إن كنت من أطرافها ولم تنتهِ)
          const lid = String((await kvGet(env, 'cr_last_' + me, null) || {}).id || '').replace(/[^a-z0-9]/g, ''); if (!lid) return json({ room: null });
          const r = await kvGet(env, roomKey(lid), null);
          if (roomDead(r)) { if (r) await roomDrop(env, lid); return json({ room: null }); }
          if (!r.members.includes(me) && !r.inv.includes(me)) return json({ room: null });
          const names = {}; for (const u of new Set([...r.members, ...r.inv])) { const pf = await getProfile(env, u); names[u] = { name: pf.name, photo: pf.photo ? 1 : 0 }; }
          return json({ room: { id: r.id, host: r.host, vid: r.vid, title: r.title, members: r.members, inv: r.inv, inside: r.members.includes(me), emp: r.emp || 0, exp: r.emp ? r.emp + ROOM_EMPTY_TTL : 0, st: r.st }, names, now: Date.now() });
        }
        if (p === '/api/cinema/av' && request.method === 'GET') {      // صورة عضو في الغرفة (للأعضاء فقط)
          const r = await kvGet(env, roomKey(String(url.searchParams.get('id') || '').replace(/[^a-z0-9]/g, '')), null), u = String(url.searchParams.get('u') || '').replace(/[^a-z0-9]/gi, '').slice(0, 20);
          if (!r || !r.members.includes(me) || !(r.members.includes(u) || r.inv.includes(u))) return json({ error: 'forbidden' }, 403);
          const pf = await getProfile(env, u); return json({ id: u, name: pf.name, gender: pf.gender || '', photo: pf.photo || '' });
        }
        if (p === '/api/cinema/room' && request.method === 'GET') {
          const r = await kvGet(env, roomKey(String(url.searchParams.get('id') || '').replace(/[^a-z0-9]/g, '')), null);
          if (roomDead(r)) { if (r) await roomDrop(env, r.id); return json({ error: 'gone' }, 404); }
          if (!r.members.includes(me) && !r.inv.includes(me)) return json({ error: 'forbidden' }, 403);   // الغرفة خاصة: المنشئ والمدعو فقط
          const names = {}; if (url.searchParams.get('nm') !== '0') for (const u of new Set([...r.members, ...r.inv])) { const pf = await getProfile(env, u); names[u] = { name: pf.name, photo: pf.photo ? 1 : 0 }; }
          const out = { room: r, names, now: Date.now() };
          try {
            out.rtc = {}; for (const u of r.members) { const p = await kvGet(env, 'cr_rt_' + r.id + '_' + u, null); if (p) out.rtc[u] = p; }
            if (url.searchParams.get('since') !== null) { const since = Number(url.searchParams.get('since')) || 0, sl = await kvGet(env, 'cr_sg_' + r.id + '_' + me, []); out.sig = sl.filter(x => x.i > since); out.sn = sl.length ? sl[sl.length - 1].i : 0; }
          } catch (e) { }
          return json(out);
        }
        if (p === '/api/cinema/room' && request.method === 'POST') {
          let b; try { b = await readBody(request, 9000); } catch { return json({ error: 'bad_request' }, 400); }
          const mp = await getProfile(env, me);
          const inviteAll = async (r, ids) => { let n = 0; for (let f of ids || []) { f = String(f); if (f === me || r.members.includes(f) || r.inv.includes(f)) continue; if (r.members.length + r.inv.length >= 2) break; if ((await relOf(env, me, f)) !== 'ok') continue; r.inv.push(f); n++; try { await kvPut(env, 'cr_last_' + f, { id: r.id }); await postInviteCard(env, me, f, 'cine', r.id, r.title || 'فيلم'); } catch (e) { } await bg(notify(env, f, { k: 'cine', from: me, room: r.id, title: mp.name + ' يدعوك لمشاهدة معاً 🎬', body: r.title || 'فيلم', go: 'movies' }, 'ping')); } return n; };
          if (b.act === 'create') {
            const id = (Date.now().toString(36) + Math.random().toString(36).slice(2, 6)).replace(/[^a-z0-9]/g, '');
            const r = { id, host: me, members: [me], inv: [], vid: String(b.vid || '').replace(/[^\w-]/g, '').slice(0, 20), title: String(b.title || '').slice(0, 120), st: { p: 0, t: 0, at: Date.now(), by: me }, chat: [], ts: Date.now() };
            await inviteAll(r, b.invite); await kvPut(env, roomKey(id), r); await kvPut(env, 'cr_last_' + me, { id }); return json({ ok: true, id });
          }
          const id = String(b.id || '').replace(/[^a-z0-9]/g, ''), r = await kvGet(env, roomKey(id), null);
          if (roomDead(r)) { if (r) await roomDrop(env, r.id); return json({ error: 'gone' }, 404); }
          const mem = r.members.includes(me);
          if (b.act === 'join') { if (!mem) { if (!r.inv.includes(me)) return json({ error: 'forbidden' }, 403); r.inv = r.inv.filter(x => x !== me); r.members.push(me); r.chat.push({ u: me, x: '— انضم —', t: Date.now(), sys: 1 }); } r.emp = 0; try { await kvPut(env, 'cr_last_' + me, { id }); } catch (e) { } }
          else if (!mem) return json({ error: 'forbidden' }, 403);
          else if (b.act === 'leave') {   // الخروج يوقف الفيلم مؤقتاً للجميع، والغرفة تبقى 10 دقائق إن لم يدخلها أحد ثم تُحذف
            const ex = (r.st.t || 0) + (r.st.p ? (Date.now() - r.st.at) / 1000 : 0), tt = b.t !== undefined && isFinite(Number(b.t)) ? Math.max(0, Number(b.t)) : ex;
            r.st = { p: 0, t: tt, at: Date.now(), by: me }; r.members = r.members.filter(x => x !== me); if (!r.inv.includes(me)) r.inv.push(me); r.chat.push({ u: me, x: '— غادر —', t: Date.now(), sys: 1 }); if (!r.members.length) r.emp = Date.now(); try { await kvPut(env, 'cr_last_' + me, { id }); } catch (e) { } try { await kvPut(env, 'cr_rt_' + id + '_' + me, null); await kvPut(env, 'cr_sg_' + id + '_' + me, []); } catch (e) { } }
          else if (b.act === 'invite') { await inviteAll(r, b.ids); }
          else if (b.act === 'state') {
            if (b.vid !== undefined) { r.vid = String(b.vid).replace(/[^\w-]/g, '').slice(0, 20); r.title = String(b.title || r.title).slice(0, 120); }
            const st = b.st || {}; r.st = { p: st.p ? 1 : 0, t: Math.max(0, Number(st.t) || 0), at: Date.now(), by: me };
          }
          else if (b.act === 'play') {   // تغيير الفيديو داخل الغرفة
            const v = String(b.vid || '').replace(/[^\w-]/g, '').slice(0, 20); if (!v) return json({ error: 'bad_request' }, 400);
            r.vid = v; r.title = String(b.title || '').slice(0, 120); r.st = { p: 1, t: 0, at: Date.now(), by: me }; r.q = (r.q || []).filter(x => x.vid !== v);
            r.chat.push({ u: me, x: '— غيّر الفيديو: ' + r.title.slice(0, 50) + ' —', t: Date.now(), sys: 1 }); r.chat = r.chat.slice(-60);
          }
          else if (b.act === 'queue') {   // دور التشغيل
            r.q = r.q || [];
            if (b.op === 'add') { const v = String(b.vid || '').replace(/[^\w-]/g, '').slice(0, 20); if (!v || r.q.length >= 20 || r.q.some(x => x.vid === v)) return json({ ok: true }); r.q.push({ vid: v, title: String(b.title || '').slice(0, 120), thumb: String(b.thumb || '').slice(0, 200), by: me }); }
            else if (b.op === 'rm') { r.q.splice(Math.max(0, Number(b.i) | 0), 1); }
            else if (b.op === 'next') { if (String(b.cur || '') !== r.vid || !r.q.length) return json({ ok: true }); const n = r.q.shift(); r.vid = n.vid; r.title = n.title; r.st = { p: 1, t: 0, at: Date.now(), by: me }; }
            else return json({ error: 'bad_request' }, 400);
          }
          else if (b.act === 'rtc') {   // حضور الصوت/الكاميرا (مفتاح مستقل لكل مستخدم كي لا تضيع التحديثات)
            const k = 'cr_rt_' + id + '_' + me;
            if (b.off) { await kvPut(env, k, null); await kvPut(env, 'cr_sg_' + id + '_' + me, []); return json({ ok: true }); }
            if (b.fresh) await kvPut(env, 'cr_sg_' + id + '_' + me, []);   // دخول جديد: تُمسح إشارات الجلسات القديمة
            await kvPut(env, k, { m: b.m ? 1 : 0, c: b.c ? 1 : 0, e: String(b.e || '').slice(0, 12), t: Date.now() }); return json({ ok: true });
          }
          else if (b.act === 'sig') {   // إشارات WebRTC بين المشاهدين
            const to = String(b.to || ''), kd = String(b.k || '').slice(0, 2), d = String(b.d || '');
            if (!r.members.includes(to) || to === me || !['o', 'a', 'c'].includes(kd) || d.length > 8000) return json({ error: 'bad_request' }, 400);
            const k = 'cr_sg_' + id + '_' + to, l = await kvGet(env, k, []), i = (l.length ? l[l.length - 1].i : 0) + 1;
            l.push({ i, f: me, k: kd, d }); await kvPut(env, k, l.slice(-150)); return json({ ok: true });
          }
          else if (b.act === 'say') { const x = String(b.x || '').trim().slice(0, 300); if (!x) return json({ error: 'bad_request' }, 400); r.chat.push({ u: me, x, t: Date.now() }); r.chat = r.chat.slice(-60); }
          else return json({ error: 'bad_request' }, 400);
          r.ts = Date.now(); await kvPut(env, roomKey(id), r); return json({ ok: true });
        }
        return json({ error: 'not_found' }, 404);
      }
      /* ---------- المؤسس · الإضافات · المساعدة · البلاغات ---------- */
      if (p === '/api/founder' && request.method === 'GET') {
        if (!(await authed(request, env))) return deny(request);
        const f = await founderOf(env); if (!f) return json({ founder: null });
        const pf = await getProfile(env, f.id);
        return json({ founder: { id: f.id, name: pf.name, login: f.login, photo: pf.photo || '', status: pf.status || '' }, me: f.id === uidOf(request), wa: await kvGet(env, 'app_wa', '55rg') });
      }
      if (p === '/api/appcfg' && request.method === 'POST') {
        if (!(await authed(request, env))) return deny(request);
        const f = await founderOf(env); if (!f || f.id !== uidOf(request)) return json({ error: 'forbidden' }, 403);
        let b; try { b = await readBody(request); } catch { return json({ error: 'bad_request' }, 400); }
        const wa = String(b.wa || '').trim().replace(/^.*wa\.me\//i, '').replace(/[^A-Za-z0-9._@]/g, '').slice(0, 40) || '55rg'; await kvPut(env, 'app_wa', wa); return json({ ok: true, wa });
      }
      if (p === '/api/sig' && request.method === 'POST') {
        if (!(await authed(request, env))) return deny(request);
        const ad = accOf(request); if (!ad || ad.role !== 'admin') return json({ error: 'forbidden' }, 403);
        let b; try { b = await readBody(request); } catch { return json({ error: 'bad_request' }, 400); }
        const id = String(b.id || '').replace(/[^a-z0-9]/gi, '').slice(0, 20); if (!id || !(await getAcc(env, id))) return json({ error: 'not_found' }, 404);
        const pf = await getProfile(env, id), n = { ...pf }; delete n.id; delete n.u; delete n.login; delete n.role; delete n.created; delete n.birth;
        const str = (x, max) => String(x == null ? '' : x).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
        const lst = Array.isArray(b.list) ? b.list : (b.sig ? [{ sig: b.sig, sg: b.sg }] : []);
        const cs = cleanSigs(lst, b.lay); n.sigs = cs.sigs.length ? cs.sigs : null; n.sigl = cs.sigl;
        n.sig = cs.sigs[0] ? cs.sigs[0].sig : ''; n.sg = cs.sigs[0] ? cs.sigs[0].sg : null;
        await putProfile(env, id, n); await logAct(env, ad.name || 'مسؤول', 'توقيع الملف: ' + id);
        return json({ ok: true });
      }
      if (p === '/api/ai' && request.method === 'POST') {   // وكيل الدردشة الذكية: المفتاح سرّ بالسيرفر (GEMINI_KEY) — إن لم يُضبط يرجع 503 والتطبيق يستعمل الاتصال المباشر
        if (!(await authed(request, env))) return deny(request);
        if (!env.GEMINI_KEY) return json({ error: 'no_key' }, 503);
        let b; try { b = await readBody(request, 60000); } catch { return json({ error: 'bad_request' }, 400); }
        const cs = Array.isArray(b.contents) ? b.contents.slice(-20) : [];
        if (!cs.length || cs.some(c => !c || !['user', 'model'].includes(c.role) || !Array.isArray(c.parts) || typeof (c.parts[0] || {}).text !== 'string')) return json({ error: 'bad_request' }, 400);
        const payload = JSON.stringify({ systemInstruction: { parts: [{ text: String(b.system || '').slice(0, 6000) }] }, contents: cs.map(c => ({ role: c.role, parts: [{ text: c.parts[0].text.slice(0, 4000) }] })), generationConfig: { temperature: 0.9, maxOutputTokens: 600 } });
        let lastS = 502;
        for (const model of String(env.GEMINI_MODELS || 'gemini-2.5-flash-lite,gemini-2.5-flash').split(',').map(x => x.trim()).filter(Boolean)) {
          for (let t = 0; t < 2; t++) {
            try {
              const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_KEY }, body: payload, signal: AbortSignal.timeout(20000) });
              lastS = r.status;
              if (r.ok) { const j = await r.json().catch(() => ({})); const tx = (((j.candidates || [])[0] || {}).content?.parts || []).map(x => x.text || '').join('').trim(); if (tx) return json({ text: tx, model }); break; }
              if (r.status < 500) break;
            } catch (e) { lastS = 504; }
          }
        }
        return json({ error: 'ai_failed', status: lastS }, 502);
      }
      if (p === '/api/fx' && request.method === 'POST') {
        if (!(await authed(request, env))) return deny(request);
        const f = await founderOf(env), adm = accOf(request); if (!((f && f.id === uidOf(request)) || (adm && adm.role === 'admin'))) return json({ error: 'forbidden' }, 403);
        let b; try { b = await readBody(request); } catch { return json({ error: 'bad_request' }, 400); }
        const id = String(b.id || '').replace(/[^a-z0-9]/gi, '').slice(0, 20); if (!id || !(await getAcc(env, id))) return json({ error: 'not_found' }, 404);
        const pf = await getProfile(env, id), n = { ...pf }; delete n.id; delete n.u; delete n.login; delete n.role; delete n.created; delete n.birth;
        const nf = cleanFx(b.fx);
        n.fx = Object.values(nf).some(Boolean) ? { on: 1, ...nf } : null;
        await putProfile(env, id, n); await logAct(env, 'مؤسس', 'إضافات الملف: ' + id + (n.fx ? ' تفعيل' : ' إيقاف'));
        return json({ ok: true, fx: n.fx });
      }
      if (p === '/api/help' && request.method === 'POST') {
        if (!(await authed(request, env))) return deny(request);
        let b; try { b = await readBody(request, 4000); } catch { return json({ error: 'bad_request' }, 400); }
        const me = uidOf(request), text = String(b.text || '').replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().slice(0, 1000), kind = ['support', 'bug', 'idea', 'other'].includes(b.kind) ? b.kind : 'support';
        if (text.length < 3) return json({ error: 'empty' }, 400);
        const l = await kvGet(env, 'help_msgs', []), t = Date.now();
        if (l.filter(x => x.by === me && t - x.t < 3600000).length >= 5) return json({ error: 'rate' }, 429);
        const mp = await getProfile(env, me), id = t.toString(36) + randHex(1), ent = { id, t, by: me, name: mp.name, login: mp.login, kind, text, st: 'open' };
        l.unshift(ent); await kvPut(env, 'help_msgs', l.slice(0, 300));
        const KN = { support: 'مساعدة', bug: 'مشكلة', idea: 'اقتراح', other: 'رسالة' };
        for (const a of await listAccs(env)) if (a.role === 'admin' && effStatus(a) === 'active') await bg(notify(env, a.id, { k: 'help', from: me, hid: id, title: '🆘 ' + KN[kind] + ' من ' + mp.name + ' (@' + mp.login + ')', body: text.slice(0, 140), go: 'notifs' }, 'friend'));
        return json({ ok: true });
      }
      if (p === '/api/help' && request.method === 'GET') {
        if (!(await authed(request, env))) return deny(request); if (!isAdmin(request)) return json({ error: 'forbidden' }, 403);
        return json({ items: await kvGet(env, 'help_msgs', []) });
      }
      if (p === '/api/report' && request.method === 'POST') {
        if (!(await authed(request, env))) return deny(request);
        let b; try { b = await readBody(request, 4000); } catch { return json({ error: 'bad_request' }, 400); }
        const me = uidOf(request), type = ['user', 'post', 'chat', 'msg', 'story'].includes(b.type) ? b.type : '', reason = ['spam', 'abuse', 'harass', 'fake', 'illegal', 'other'].includes(b.reason) ? b.reason : 'other';
        const target = String(b.target || '').replace(/[^a-zA-Z0-9_]/g, '').slice(0, 60), note = String(b.note || '').replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().slice(0, 300);
        if (!type || !target) return json({ error: 'bad_request' }, 400);
        let offender = type === 'post' ? (/^po_([a-z0-9]+)_/.exec(target) || [])[1] || '' : type === 'story' ? (/^st_([a-z0-9]+)_/.exec(target) || [])[1] || '' : target;
        if (!offender || offender === me || !(await getAcc(env, offender))) return json({ error: 'bad_target' }, 400);
        let snip = ''; if (type === 'msg') { if ((await relOf(env, me, offender)) !== 'ok') return json({ error: 'bad_target' }, 400); snip = '[' + String(b.kind || 'text').replace(/[^a-z]/g, '').slice(0, 8) + '] ' + String(b.snip || '').replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').slice(0, 120); }
        if (type === 'story') { const so = await kvGet(env, target, null); if (!so) return json({ error: 'not_found' }, 404); if ((await relOf(env, me, offender)) !== 'ok') return json({ error: 'bad_target' }, 400); snip = String(so.text || (so.img ? '[صورة]' : '')).slice(0, 140); }
        if (type === 'post') { const po = await kvGet(env, target, null); if (!po) return json({ error: 'not_found' }, 404); snip = String(po.x || '').slice(0, 140); }
        const l = await kvGet(env, 'reports', []), t = Date.now();
        if (l.filter(x => x.by === me && t - x.t < 86400000).length >= 10) return json({ error: 'rate' }, 429);
        if (l.some(x => x.by === me && x.target === target && x.type === type && x.st === 'open')) return json({ ok: true, dup: true });
        const mp = await getProfile(env, me), op = await getProfile(env, offender), id = t.toString(36) + randHex(1);
        const ent = { id, t, type, by: me, byName: mp.name, byLogin: mp.login, target, off: offender, offName: op.name, offLogin: op.login, reason, note, snip, st: 'open', act: '' };
        l.unshift(ent); await kvPut(env, 'reports', l.slice(0, 500));
        const TN = { user: 'حساب', post: 'منشور', chat: 'محادثة', msg: 'رسالة', story: 'قصة' };
        for (const a of await listAccs(env)) if (a.role === 'admin' && effStatus(a) === 'active') await bg(notify(env, a.id, { k: 'report', from: me, rid: id, title: '🚩 بلاغ عن ' + TN[type] + ': ' + op.name, body: 'المُبلِّغ: ' + mp.name + ' · السبب: ' + ({ spam: 'إزعاج', abuse: 'إساءة', harass: 'تحرش', fake: 'انتحال', illegal: 'محتوى غير قانوني', other: 'آخر' }[reason]), go: 'notifs' }, 'friend'));
        return json({ ok: true });
      }
      if (p === '/api/reports' && request.method === 'GET') {
        if (!(await authed(request, env))) return deny(request); if (!isAdmin(request)) return json({ error: 'forbidden' }, 403);
        return json({ items: await kvGet(env, 'reports', []) });
      }
      if (p === '/api/reports' && request.method === 'POST') {
        if (!(await authed(request, env))) return deny(request); if (!isAdmin(request)) return json({ error: 'forbidden' }, 403);
        let b; try { b = await readBody(request); } catch { return json({ error: 'bad_request' }, 400); }
        const l = await kvGet(env, 'reports', []), r = l.find(x => x.id === b.id); if (!r) return json({ error: 'not_found' }, 404);
        const act = String(b.act || ''), me = uidOf(request); let done = '';
        const off = await getAcc(env, r.off);
        if (act === 'dismiss') done = 'تم تجاهل البلاغ';
        else if (act === 'warn') { await bg(notify(env, r.off, { k: 'ann', from: me, title: '⚠️ تنبيه من الإدارة', body: 'وصلنا بلاغ عن مخالفة لشروط الاستخدام. يرجى الالتزام بها لتجنّب تقييد حسابك.', go: 'notifs' }, 'friend')); done = 'تم إرسال تنبيه للمستخدم'; }
        else if (act === 'delpost' && r.type === 'story') { await env.DB.prepare('DELETE FROM kv WHERE k = ?').bind(r.target).run(); done = 'تم حذف القصة'; }
        else if (act === 'delpost' && r.type === 'post') { await env.DB.prepare('DELETE FROM kv WHERE k = ?').bind(r.target).run(); done = 'تم حذف المنشور'; }
        else if ((act === 'suspend1' || act === 'suspend7') && off && off.role !== 'admin') { off.status = 'suspended'; off.until = Date.now() + (act === 'suspend1' ? 1 : 7) * 86400000; await saveAcc(env, off); done = act === 'suspend1' ? 'تم إيقاف الحساب يوماً' : 'تم إيقاف الحساب 7 أيام'; }
        else return json({ error: 'bad_request' }, 400);
        r.st = 'done'; r.act = done; r.by2 = me; r.t2 = Date.now(); await kvPut(env, 'reports', l);
        if (r.by && r.by !== me) await bg(notify(env, r.by, { k: 'ann', from: me, title: '✅ تمت معالجة بلاغك', body: 'راجعت الإدارة بلاغك عن ' + (r.offName || 'المستخدم') + ' واتخذت الإجراء المناسب. شكراً لمساعدتك.', go: 'notifs' }, 'friend')); await logAct(env, 'بلاغ', done + ' · ' + r.offLogin);
        return json({ ok: true, done });
      }
      if (p === '/api/notifs' && request.method === 'GET') {
        if (!(await authed(request, env))) return deny(request);
        const me = uidOf(request), l = (await kvGet(env, 'nt_' + me, [])).filter(x => x.k !== 'touch' && x.k !== 'ping'), since = Number(url.searchParams.get('since')) || 0;
        const msgUnread = {}; let unread = 0; for (const x of l) if (!x.r) { unread++; if (x.k === 'msg') msgUnread[x.from] = (msgUnread[x.from] || 0) + (x.n || 1); }
        return json({ items: url.searchParams.get('full') ? l : l.filter(x => x.t > since), unread, msgUnread, now: Date.now() });
      }
      if (p === '/api/notifs' && request.method === 'POST') {
        if (!(await authed(request, env))) return deny(request);
        let b; try { b = await readBody(request); } catch { return json({ error: 'bad_request' }, 400); }
        const me = uidOf(request), k = 'nt_' + me; let l = await kvGet(env, k, []);
        if (b.clear) l = []; else if (b.readAll) l.forEach(x => { x.r = 1; }); else if (b.readKind) l.forEach(x => { if (x.k === String(b.readKind)) x.r = 1; }); else if (b.readMsg) l.forEach(x => { if (x.k === 'msg' && x.from === b.readMsg) x.r = 1; }); else if (b.read) l.forEach(x => { if (x.id === b.read) x.r = 1; }); else if (b.del) l = l.filter(x => x.id !== b.del);
        await kvPut(env, k, l);
        return json({ ok: true });
      }

      /* ---------- كلمة المرور الشخصية ---------- */
      if (p === '/api/username' && request.method === 'POST') {
        if (!(await authed(request, env))) return deny(request);
        let b; try { b = await readBody(request, 2000); } catch { return json({ error: 'bad_request' }, 400); }
        const a = accOf(request), l = String(b.login || '').trim().toLowerCase();
        if (!validLogin(l)) return json({ error: 'bad_user' }, 400);
        if (l === a.login) return json({ ok: true, login: l });
        const all = await listAccs(env);
        if (all.some(x => x.login === l && x.id !== a.id) || ['admin', 'root', 'system', 'support'].includes(l)) return json({ error: 'user_taken' }, 409);
        a.login = l; await saveAcc(env, a); return json({ ok: true, login: l });
      }
      if (p === '/api/password' && request.method === 'POST') {
        if (!(await authed(request, env))) return deny(request);
        let b; try { b = await readBody(request); } catch { return json({ error: 'bad_request' }, 400); }
        const a = accOf(request), np = String(b.new || '');
        if (!strongPass(np)) return json({ error: 'bad_pass' }, 400);
        if (!safeEq(await pbk(String(b.old || ''), a.salt), a.hash)) return json({ error: 'wrong_old' }, 403);
        a.salt = randHex(16); a.hash = await pbk(np, a.salt); await saveAcc(env, a);
        return json({ ok: true });
      }

      /* ---------- لوحة المسؤول ---------- */
      if (p.startsWith('/api/admin/')) {
        if (!(await authed(request, env))) return deny(request);
        if (!isAdmin(request)) return json({ error: 'forbidden' }, 403);
        const me = accOf(request), str = (x, n) => String(x == null ? '' : x).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
        const revoke = async uid => {
          await env.DB.prepare("DELETE FROM sessions WHERE token_hash IN (SELECT substr(k, 5) FROM kv WHERE k LIKE 'ses\\_%' ESCAPE '\\' AND v = ?)").bind(uid).run();
          await env.DB.prepare("DELETE FROM kv WHERE k LIKE 'ses\\_%' ESCAPE '\\' AND v = ?").bind(uid).run();
        };
        if (p === '/api/admin/overview' && request.method === 'GET') {
          const all = await listAccs(env), t = Date.now(), c = { total: all.length, active: 0, pending: 0, disabled: 0, suspended: 0, banned: 0, admins: 0, online: 0 };
          const pr = await env.DB.prepare("SELECT k, v FROM kv WHERE k LIKE 'pres\\_%' ESCAPE '\\'").all(), pres = {};
          for (const r of pr.results) pres[r.k.slice(5)] = Number(r.v) || 0;
          for (const a of all) { c[effStatus(a)]++; if (a.role === 'admin') c.admins++; if (t - (pres[a.id] || 0) < 120000) c.online++; }
          const day = 864e5, gr = {}; for (let i = 13; i >= 0; i--) gr[new Date(t - i * day).toISOString().slice(5, 10)] = 0;
          for (const a of all) { const k = new Date(a.created || 0).toISOString().slice(5, 10); if (k in gr) gr[k]++; }
          const mr = await env.DB.prepare("SELECT v FROM kv WHERE k LIKE 'msg\\_%' ESCAPE '\\' ORDER BY k DESC LIMIT 1500").all(), cnt = {};
          for (const r of mr.results) { try { const m = JSON.parse(r.v); if (m.from) cnt[m.from] = (cnt[m.from] || 0) + 1; } catch (e) { } }
          const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, n]) => { const a = all.find(x => x.id === id); return { id, n, name: a ? a.name : id }; });
          return json({ counts: c, cfg: await getCfg(env), log: await kvGet(env, 'sys_log', []), growth: gr, top, now: t });
        }
        if (p === '/api/admin/userview' && request.method === 'GET') {
          const u = String(url.searchParams.get('u') || '').replace(/[^a-z0-9]/g, ''), A = await getAcc(env, u); if (!A) return json({ error: 'not_found' }, 404);
          const row = async id => { const a = await getAcc(env, id); return a ? { id, name: a.name, login: a.login, status: effStatus(a) } : { id, name: id, login: '', status: 'gone' }; };
          const fr = [], inc = [], out = [];
          for (const f of await frRows(env, u)) { const o = other(f, u); (f.st === 'ok' ? fr : f.by === u ? out : inc).push(await row(o)); }
          const bls = (await env.DB.prepare("SELECT k FROM kv WHERE k LIKE ? ESCAPE '\\'").bind('bl\\_' + u + '\\_%').all()).results.map(r => r.k.split('_')[2]);
          const blocked = []; for (const id of bls) blocked.push(await row(id));
          const prs = (await env.DB.prepare("SELECT k FROM kv WHERE k LIKE 'pr\\_%' ESCAPE '\\'").all()).results.map(r => r.k.split('_')).filter(x => x[1] === u || x[2] === u);
          const stories = (await env.DB.prepare("SELECT COUNT(*) c FROM kv WHERE k LIKE ? ESCAPE '\\'").bind('st\\_' + u + '\\_%').first()).c || 0;
          const pf = await getProfile(env, u), cv = await kvGet(env, 'usr_cv_' + u, null);
          const pr2 = (await env.DB.prepare("SELECT k, v FROM kv WHERE k LIKE ? ESCAPE '\\' ORDER BY k DESC LIMIT 6").bind('po\\_' + u + '\\_%').all()).results, rp = [];
          for (const r of pr2) { try { const po = JSON.parse(r.v); rp.push({ id: r.k, x: String(po.x || '').slice(0, 120), img: !!po.img, t: po.t, lk: (po.lk || []).length, cm: (po.cm || []).length }); } catch (e) { } }
          const pcount = (await env.DB.prepare("SELECT COUNT(*) c FROM kv WHERE k LIKE ? ESCAPE '\\'").bind('po\\_' + u + '\\_%').first()).c || 0;
          if (url.searchParams.get('q') !== '1') await logAct(env, accOf(request).login, 'اطّلع على حساب ' + A.login);
          return json({ profile: { status: pf.status || '', bio: pf.bio || '', cg: pf.cg || 0, gender: pf.gender || '', hasPhoto: !!pf.photo, photo: pf.photo || '', city: pf.wloc ? pf.wloc.n : '' }, cover: cv ? cv.img : '', posts: pcount, recent: rp, iso: !!A.iso, hid: !!A.hid, partner: A.partner ? await row(A.partner) : null, friends: fr, incoming: inc, outgoing: out, blocked, partnerInvites: prs.length, stories, seen: Number(await kvGet(env, 'pres_' + u, 0)) || 0 });
        }
        if (p === '/api/admin/chats' && request.method === 'GET') {
          const u = String(url.searchParams.get('u') || '').replace(/[^a-z0-9]/g, ''), peer = String(url.searchParams.get('w') || '').replace(/[^a-z0-9]/g, '');
          const rs = await env.DB.prepare("SELECT v FROM kv WHERE k LIKE 'msg\\_%' ESCAPE '\\' ORDER BY k DESC LIMIT 3000").all(), ms = [];
          for (const r of rs.results) { try { const m = JSON.parse(r.v); if (m.room === 'cine' || !canSee(m, u)) continue; ms.push(m); } catch (e) { } }
          if (!peer) { const c = {}; for (const m of ms) { const pk = m.pk || 'g1|m1', o = pk.split('|').find(x => x !== u); if (o) { c[o] = c[o] || { n: 0, t: 0 }; c[o].n++; c[o].t = Math.max(c[o].t, m.t); } } const out = []; for (const [id, v] of Object.entries(c)) { const a = await getAcc(env, id); out.push({ id, name: a ? a.name : id, ...v }); } return json({ chats: out.sort((a, b) => b.t - a.t) }); }
          await logAct(env, accOf(request).login, 'اطّلع على محادثة ' + u + ' ↔ ' + peer);
          const pk = pairKey(u, peer), items = ms.filter(m => msgVisible(m, pk)).slice(0, 120).reverse().map(m => ({ from: m.from, t: m.t, text: m.text || '', img: m.img ? 1 : 0, aud: m.aud ? 1 : 0 }));
          return json({ items });
        }
        if (p === '/api/admin/announce' && request.method === 'POST') {
          let b; try { b = await readBody(request); } catch { return json({ error: 'bad_request' }, 400); }
          const text = String(b.text || '').trim().slice(0, 400); if (!text) return json({ error: 'bad_request' }, 400);
          const all = (await listAccs(env)).filter(a => effStatus(a) === 'active' && a.id !== uidOf(request)); let n = 0;
          for (const a of all) { await notify(env, a.id, { k: 'ann', from: uidOf(request), title: 'إعلان من الإدارة', body: text, go: 'notifs' }, 'ping'); n++; }
          await logAct(env, accOf(request).login, 'إعلان عام: ' + text.slice(0, 60)); return json({ ok: true, sent: n });
        }
        if (p === '/api/admin/users' && request.method === 'GET') {
          const q = (url.searchParams.get('q') || '').trim().toLowerCase(), st = url.searchParams.get('status') || '';
          let all = await listAccs(env);
          const prs = {}; (await env.DB.prepare("SELECT k, v FROM kv WHERE k LIKE 'usr\\_%' ESCAPE '\\' AND k NOT LIKE 'usr\\_cv\\_%' ESCAPE '\\'").all()).results.forEach(r => { try { prs[r.k.slice(4)] = JSON.parse(r.v); } catch (e) { } });
          const pr = await env.DB.prepare("SELECT k, v FROM kv WHERE k LIKE 'pres\\_%' ESCAPE '\\'").all(), pres = {};
          for (const r of pr.results) pres[r.k.slice(5)] = Number(r.v) || 0;
          all = all.map(a => { const x = pubAcc(a), pf = prs[a.id] || {}; return { ...x, name: pf.name || a.name, bio: pf.bio || '', gender: pf.gender || '', hasPhoto: !!pf.photo, age: ageOf(a.birth), seen: pres[a.id] || 0, iso: !!a.iso, hid: !!a.hid }; });
          if (st && STATUSES.includes(st)) all = all.filter(a => a.status === st);
          if (q) all = all.filter(a => (a.login + ' ' + a.name + ' ' + a.id).toLowerCase().includes(q));
          all.sort((a, b) => (b.created || 0) - (a.created || 0));
          return json({ users: all.slice(0, 300), total: all.length, now: Date.now() });
        }
        if (p === '/api/admin/config' && request.method === 'POST') {
          let b; try { b = await readBody(request, 8000); } catch { return json({ error: 'bad_request' }, 400); }
          const cfg = await getCfg(env);
          if (b.signup && typeof b.signup === 'object') { const g = b.signup; if ('open' in g) cfg.signup.open = !!g.open; if ('approve' in g) cfg.signup.approve = !!g.approve; if ('note' in g) cfg.signup.note = str(g.note, 160); }
          if (b.pages && typeof b.pages === 'object') for (const [id, v] of Object.entries(b.pages)) {
            if (!PAGE_IDS.includes(id)) continue;
            if (!v || !['suspended', 'hidden'].includes(v.mode)) delete cfg.pages[id]; else cfg.pages[id] = { mode: v.mode, note: str(v.note, 160) };
          }
          await kvPut(env, 'sys_cfg', cfg);
          await logAct(env, me.login, 'تعديل إعدادات الموقع');
          return json({ ok: true, cfg });
        }
        if (p === '/api/admin/user' && request.method === 'POST') {
          let b; try { b = await readBody(request, 8000); } catch { return json({ error: 'bad_request' }, 400); }
          const act = String(b.act || ''), all = await listAccs(env);
          if (act === 'create') {
            const name = str(b.name, 24), login = str(b.login, 20).toLowerCase(), pass = String(b.pass || '');
            if (name.length < 2) return json({ error: 'bad_name' }, 400);
            if (!/^[a-z0-9_]{1,20}$/.test(login)) return json({ error: 'bad_user' }, 400);
            if (pass.length < 1 || pass.length > 60) return json({ error: 'bad_pass' }, 400);
            if (b.birth && !validBirth(b.birth)) return json({ error: 'bad_birth' }, 400);
            if (all.some(a => a.login === login)) return json({ error: 'user_taken' }, 409);
            const id = 'u' + randHex(4), salt = randHex(16);
            const acc = { id, login, name, birth: b.birth || '', salt, hash: await pbk(pass, salt), role: b.role === 'admin' ? 'admin' : 'user', status: 'active', note: '', created: Date.now(), pages: [], partner: '', space: b.space === 'shared' ? 'shared' : 'own' };
            await saveAcc(env, acc); await logAct(env, me.login, 'إنشاء حساب ' + login);
            return json({ ok: true, user: pubAcc(acc) });
          }
          const a = all.find(x => x.id === b.id);
          if (!a) return json({ error: 'not_found' }, 404);
          const self = a.id === me.id, adminsLeft = all.filter(x => x.role === 'admin' && effStatus(x) === 'active' && x.id !== a.id).length;
          if (act === 'flags') { if (self) return json({ error: 'self' }, 400); if ('iso' in b) a.iso = !!b.iso; if ('hid' in b) a.hid = !!b.hid; await saveAcc(env, a); await logAct(env, me.login, (a.iso ? 'عزل ' : 'رفع العزل عن ') + a.login + (a.hid ? ' · مخفي' : '')); return json({ ok: true, iso: !!a.iso, hid: !!a.hid }); }
          if (act === 'edit') {
            if ('name' in b) { const n = str(b.name, 24); if (n.length < 2) return json({ error: 'bad_name' }, 400); a.name = n; }
            if ('login' in b) { const l = str(b.login, 20).toLowerCase(); if (!/^[a-z0-9_]{1,20}$/.test(l)) return json({ error: 'bad_user' }, 400); if (all.some(x => x.login === l && x.id !== a.id)) return json({ error: 'user_taken' }, 409); a.login = l; }
            if ('birth' in b) { if (b.birth && !validBirth(b.birth)) return json({ error: 'bad_birth' }, 400); a.birth = b.birth || ''; }
            if ('role' in b) { const r = b.role === 'admin' ? 'admin' : 'user'; if (r !== 'admin' && a.role === 'admin' && adminsLeft < 1) return json({ error: 'last_admin' }, 400); a.role = r; }
            if ('space' in b) a.space = b.space === 'shared' ? 'shared' : 'own';
            if ('partner' in b) {
              const np = b.partner ? all.find(x => x.id === b.partner && x.id !== a.id) : null;
              if (b.partner && !np) return json({ error: 'bad_partner' }, 400);
              for (const x of all) if (x.id !== a.id && x.partner === a.id) { await ensureFriends(env, a.id, x.id); x.partner = ''; await saveAcc(env, x); }
              if (a.partner) { await ensureFriends(env, a.id, a.partner); const old = all.find(x => x.id === a.partner); if (old && old.partner === a.id) { old.partner = ''; await saveAcc(env, old); } }
              a.partner = np ? np.id : ''; if (np) { await ensureFriends(env, a.id, np.id); const ps = Date.now(); a.psince = ps; np.psince = ps; await saveAcc(env, np); }
              if (np) { if (np.partner && np.partner !== a.id) { const o2 = all.find(x => x.id === np.partner); if (o2 && o2.partner === np.id) { o2.partner = ''; await saveAcc(env, o2); } } np.partner = a.id; await saveAcc(env, np); }
            }
            await saveAcc(env, a);
            if ('bio' in b || 'gender' in b || b.clearPhoto) {
              const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?').bind('usr_' + a.id).first(); let pf = {}; try { pf = r ? JSON.parse(r.v) : {}; } catch (e) { }
              if ('bio' in b) pf.bio = str(b.bio, 120); if ('gender' in b) pf.gender = ['f', 'm'].includes(b.gender) ? b.gender : ''; if (b.clearPhoto) pf.photo = '';
              await putProfile(env, a.id, pf);
            }
            await logAct(env, me.login, 'تعديل بيانات ' + a.login);
          } else if (act === 'pass') {
            const np = String(b.pass || ''); if (np.length < 1 || np.length > 60) return json({ error: 'bad_pass' }, 400);
            a.salt = randHex(16); a.hash = await pbk(np, a.salt); await saveAcc(env, a); if (!self) await revoke(a.id);
            await logAct(env, me.login, 'تغيير كلمة سر ' + a.login);
          } else if (act === 'status') {
            const st = String(b.status || '');
            if (!STATUSES.includes(st)) return json({ error: 'bad_status' }, 400);
            if (st !== 'active' && self) return json({ error: 'self' }, 400);
            if (st !== 'active' && a.role === 'admin' && adminsLeft < 1) return json({ error: 'last_admin' }, 400);
            a.status = st; a.note = str(b.note, 160); a.until = 0;
            if (st === 'suspended') { const h = Math.max(1, Math.min(24 * 365, Number(b.hours) || 24)); a.until = Date.now() + h * 3600 * 1000; }
            await saveAcc(env, a);
            await logAct(env, me.login, 'حالة ' + a.login + ' ← ' + st + (a.note ? ' (' + a.note + ')' : ''));
          } else if (act === 'pages') {
            a.pages = (Array.isArray(b.pages) ? b.pages : []).filter(x => PAGE_IDS.includes(x)); a.charOff = !!b.charOff;
            await saveAcc(env, a); await logAct(env, me.login, 'صلاحيات صفحات ' + a.login);
          } else if (act === 'kick') {
            await revoke(a.id); await logAct(env, me.login, 'إخراج ' + a.login + ' من كل الأجهزة');
          } else if (act === 'delete') {
            if (self) return json({ error: 'self' }, 400);
            if (a.role === 'admin' && adminsLeft < 1) return json({ error: 'last_admin' }, 400);
            await revoke(a.id);
            for (const x of all) if (x.partner === a.id) { x.partner = ''; await saveAcc(env, x); }
            await env.DB.prepare("DELETE FROM kv WHERE k = ? OR k = ? OR k LIKE ? ESCAPE '\\' OR k LIKE ? ESCAPE '\\' OR k LIKE ? ESCAPE '\\' OR k LIKE ? ESCAPE '\\' OR k LIKE ? ESCAPE '\\' OR k = ? OR k LIKE ? ESCAPE '\\' OR k LIKE ? ESCAPE '\\'").bind('acc_' + a.id, 'usr_' + a.id, 'sub\\_' + a.id + '\\_%', 'ns\\_' + a.id + '\\_%', '%\\_' + a.id, 'fr\\_' + a.id + '\\_%', 'bl\\_' + a.id + '\\_%', 'nt_' + a.id, 'st\\_' + a.id + '\\_%', 'sh\\_' + a.id + '\\_%').run();
            await env.DB.prepare("DELETE FROM kv WHERE k LIKE ? ESCAPE '\\' OR k = ? OR k = ?").bind('po\\_' + a.id + '\\_%', 'sv_' + a.id, 'usr_cv_' + a.id).run();
            await logAct(env, me.login, 'حذف حساب ' + a.login);
            return json({ ok: true, deleted: true });
          } else return json({ error: 'bad_request' }, 400);
          const fresh = (await getAcc(env, a.id)) || a;
          return json({ ok: true, user: pubAcc(fresh) });
        }
        return json({ error: 'not_found' }, 404);
      }

      const m = /^\/api\/state\/([A-Za-z0-9_.-]{1,60})$/.exec(p);
      if (m && request.method === 'PUT') {
        if (!(await authed(request, env))) return deny(request);
        if (PRIVATE_KEY.test(m[1])) return json({ error: 'forbidden' }, 403);
        let body;
        try { body = await readBody(request, 1000000); } catch { return json({ error: 'bad_request' }, 400); }
        const v = body.v;
        if (!(v === null || typeof v === 'string')) return json({ error: 'bad_request' }, 400);
        if (typeof v === 'string' && v.length > 900000) return json({ error: 'too_large' }, 413);
        let u = Number(body.u);
        if (!Number.isFinite(u) || u <= 0) return json({ error: 'bad_request' }, 400);
        u = Math.min(Math.floor(u), Date.now() + DAY * 1000); // لا نقبل وقتًا بعيدًا في المستقبل
        // الأحدث يفوز: لا يُستبدل المحفوظ إلا بقيمة أحدث أو مساوية
        await env.DB.prepare(
          'INSERT INTO kv (k, v, u) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, u = excluded.u WHERE excluded.u >= kv.u'
        ).bind(nsOf(request) + m[1], v, u).run();
        return json({ ok: true });
      }

      return json({ error: 'not_found' }, 404);
    } catch (e) {
      return json({ error: 'server_error' }, 500);
    }
  }
};
