// لنا إحنا — السيرفر (Cloudflare Worker)
// المرحلة 2أ: تسجيل الدخول بالرمز + جلسات. الرمز يُحفظ في Secret باسم PIN ولا يظهر في أي ملف.

const enc = new TextEncoder();
const HOUR = 3600, DAY = 86400;
const SESSION_TTL = 180 * DAY;     // الجلسة تنتهي بعد 180 يومًا بلا استعمال
const IP_FREE_TRIES = 5;           // محاولات خاطئة مسموحة لكل عنوان قبل القفل
const GLOBAL_FAIL_LIMIT = 40;      // حد المحاولات الخاطئة الكلية في 10 دقائق (حماية من التخمين الموزّع)
const MAX_BLOB = 40 * 1024 * 1024; // أكبر ملف يُرفع (40MB)
const BLOB_STORES = new Set(['lna-album/photos', 'lna-kidalbum/p', 'lna-kid/v', 'lna-kvoice/v', 'lna-kvoice/l', 'lna-music/f']);

/* ---------- الحسابات (تسجيل دخول فقط، بلا إنشاء حسابات) ---------- */
const USERS = {
  g1: { id: 'g1', name: 'غدير', salt: '3c806eb86954137d7fb03727546496ff', hash: '643a0a21dce6584c873a9dba5b930f3574fabf352e31e9343e704f2a1997e761' },
  m1: { id: 'm1', name: 'مصطفى', salt: '9a15017d07341d711934a0e63ff6e5b8', hash: '7b90877d82a3dc2a3cc891269ef957cef9e7117f6ee5e4c39b5cfad573d72746' }
};
const hexToBytes = h => new Uint8Array(h.match(/../g).map(x => parseInt(x, 16)));
async function pbk(pass, saltHex) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: hexToBytes(saltHex), iterations: 100000 }, key, 256);
  return [...new Uint8Array(bits)].map(x => x.toString(16).padStart(2, '0')).join('');
}
const PRIVATE_KEY = /^(ses|usr|msg|seen|typ|pres|sub)_/;     // مفاتيح خاصة بالسيرفر: لا تُرسل ولا تُكتب عبر /api/state
const UIDS = new WeakMap();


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
    body: JSON.stringify({ message: { token, notification: { title: payload.title, body: payload.body }, data: { kind: String(payload.kind), go: String(payload.go || 'home'), title: String(payload.title), body: String(payload.body) }, android: { priority: 'HIGH', ttl: '86400s', notification: { channel_id: 'hekaya', tag: 'lana-' + payload.kind, sound: 'default', default_vibrate_timings: true, notification_priority: 'PRIORITY_HIGH' } } } })
  });
  return res.status;
}
async function pushTo(env, uid, payload) {
  try {
    const rs = await env.DB.prepare("SELECT k, v FROM kv WHERE k LIKE ? ESCAPE '\\'").bind('sub\\_' + uid + '\\_%').all();
    const text = JSON.stringify(payload);
    await Promise.all(rs.results.map(async r => {
      try {
        const sub = JSON.parse(r.v);
        if (sub.fcm) { if (env.FCM_KEY) { const st = await fcmSend(env, sub.fcm, payload); if (st === 404 || st === 400 || st === 410) await env.DB.prepare('DELETE FROM kv WHERE k = ?').bind(r.k).run(); } return; }
        const body = await encryptPush(sub, text);
        const res = await fetch(sub.endpoint, { method: 'POST', headers: { 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'high', Authorization: await vapidAuth(sub.endpoint) }, body });
        if (res.status === 404 || res.status === 410) await env.DB.prepare('DELETE FROM kv WHERE k = ?').bind(r.k).run();
      } catch (e) { }
    }));
  } catch (e) { }
}
const otherOf = uid => (uid === 'g1' ? 'm1' : 'g1');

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

/* ---------- الجلسات ---------- */
async function authed(request, env) {
  const h = request.headers.get('authorization') || '';
  const m = /^Bearer ([a-f0-9]{64})$/.exec(h);
  if (!m) return null;
  const hash = await sha256(m[1]);
  const t = now();
  const row = await env.DB.prepare("SELECT s.last_seen AS last_seen, k.v AS uid FROM sessions s LEFT JOIN kv k ON k.k = 'ses_' || s.token_hash WHERE s.token_hash = ?").bind(hash).first();
  if (!row || row.last_seen < t - SESSION_TTL || !USERS[row.uid]) return null;   // جلسات الرمز القديم لا تصلح
  if (t - row.last_seen > HOUR) await env.DB.prepare('UPDATE sessions SET last_seen = ? WHERE token_hash = ?').bind(t, hash).run();
  UIDS.set(request, row.uid);
  return hash;
}
const uidOf = request => UIDS.get(request) || '';

/* ---------- الملفات الشخصية ---------- */
async function getProfile(env, uid) {
  const r = await env.DB.prepare('SELECT v, u FROM kv WHERE k = ?').bind('usr_' + uid).first();
  let p = {}; try { p = r ? JSON.parse(r.v) : {}; } catch (e) {}
  return { id: uid, name: p.name || USERS[uid].name, photo: p.photo || '', gender: p.gender || '', age: p.age || 0, bio: p.bio || '', theme: p.theme || '', done: !!p.done, u: r ? r.u : 0 };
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
  if (!/^[a-z0-9_]{1,24}$/.test(user) || pass.length < 1 || pass.length > 100) return json({ error: 'bad_request' }, 400);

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

  const u = USERS[user];
  // نحسب الهاش دائمًا (حتى لو المستخدم غير موجود) حتى لا يُعرف وجود الحساب من الزمن
  const calc = await pbk(pass, (u || USERS.g1).salt);
  const ok = !!u && safeEq(calc, u.hash);
  if (!ok) {
    await env.DB.prepare('INSERT INTO login_fails (ip, ts) VALUES (?, ?)').bind(ip, t).run();
    return json({ error: 'wrong_login' }, 401);
  }

  await env.DB.prepare('DELETE FROM login_fails WHERE ip = ?').bind(ip).run();
  const token = randHex(32), th = await sha256(token);
  await env.DB.prepare('INSERT INTO sessions (token_hash, created, last_seen) VALUES (?, ?, ?)').bind(th, t, t).run();
  await env.DB.prepare('INSERT INTO kv (k, v, u) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, u = excluded.u').bind('ses_' + th, u.id, Date.now()).run();
  return json({ token, me: await getProfile(env, u.id) });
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

    if (!p.startsWith('/api/')) {
      if (/^\/(worker\.js|schema\.sql|wrangler\.jsonc|package(-lock)?\.json|capacitor\.config\.json|google-services\.json|\.assetsignore|[^/]*\.keystore|[^/]*\.sh|\.github\/.*|android\/.*|node_modules\/.*)$/i.test(p)) return new Response('Not found', { status: 404 });
      return env.ASSETS.fetch(request);
    }

    try {
      if (p === '/api/login' && request.method === 'POST') return await login(request, env);

      if (p === '/api/me' && request.method === 'GET') {
        if (!(await authed(request, env))) return json({ error: 'unauthorized' }, 401);
        return json({ ok: true, me: await getProfile(env, uidOf(request)), now: Date.now() });
      }

      if (p === '/api/logout' && request.method === 'POST') {
        const hash = await authed(request, env);
        if (hash) { await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(hash).run(); await env.DB.prepare('DELETE FROM kv WHERE k = ?').bind('ses_' + hash).run(); }
        return json({ ok: true });
      }

      /* ---------- حالة التطبيق (المرحلة 2ب) ---------- */
      if (p === '/api/state' && request.method === 'GET') {
        if (!(await authed(request, env))) return json({ error: 'unauthorized' }, 401);
        const rs = await env.DB.prepare("SELECT k, v, u FROM kv WHERE k NOT LIKE 'rt\\_%' ESCAPE '\\' AND k NOT LIKE 'ses\\_%' ESCAPE '\\' AND k NOT LIKE 'usr\\_%' ESCAPE '\\' AND k NOT LIKE 'msg\\_%' ESCAPE '\\' AND k NOT LIKE 'seen\\_%' ESCAPE '\\' AND k NOT LIKE 'typ\\_%' ESCAPE '\\' AND k NOT LIKE 'pres\\_%' ESCAPE '\\' AND k NOT LIKE 'sub\\_%' ESCAPE '\\'").all();
        const out = {};
        for (const r of rs.results) out[r.k] = { v: r.v, u: r.u };
        return json(out);
      }



      if (p === '/api/push/key' && request.method === 'GET') return json({ key: VAPID.pub });
      if (p === '/api/push' && request.method === 'POST') {
        if (!(await authed(request, env))) return json({ error: 'unauthorized' }, 401);
        let b; try { b = await readBody(request, 4000); } catch { return json({ error: 'bad_request' }, 400); }
        const uid = uidOf(request);
        if (typeof b.fcm === 'string' && b.fcm.length >= 40 && b.fcm.length <= 400 && /^[A-Za-z0-9_:\-.]+$/.test(b.fcm)) {
          await env.DB.prepare('INSERT INTO kv (k, v, u) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, u = excluded.u').bind('sub_' + uid + '_' + (await sha256(b.fcm)).slice(0, 24), JSON.stringify({ fcm: b.fcm }), Date.now()).run();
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
        if (!(await authed(request, env))) return json({ error: 'unauthorized' }, 401);
        const out = {}; for (const id of Object.keys(USERS)) out[id] = await getProfile(env, id);
        return json({ people: out, me: uidOf(request), now: Date.now() });
      }
      if (p === '/api/profile' && request.method === 'POST') {
        if (!(await authed(request, env))) return json({ error: 'unauthorized' }, 401);
        let b; try { b = await readBody(request, 400000); } catch { return json({ error: 'bad_request' }, 400); }
        const uid = uidOf(request), cur = await getProfile(env, uid), n = { ...cur };
        const str = (x, max) => String(x == null ? '' : x).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
        if ('name' in b) { n.name = str(b.name, 24) || cur.name; }
        if ('bio' in b) n.bio = str(b.bio, 120);
        if ('gender' in b) n.gender = ['f', 'm'].includes(b.gender) ? b.gender : '';
        if ('age' in b) { const a = Math.floor(Number(b.age)); n.age = a >= 10 && a <= 100 ? a : 0; }
        if ('theme' in b) n.theme = str(b.theme, 16);
        if ('photo' in b) {
          if (b.photo === '') n.photo = '';
          else if (typeof b.photo === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(b.photo) && b.photo.length <= 160000) n.photo = b.photo;
          else return json({ error: 'bad_photo' }, 400);
        }
        if (b.done === true) n.done = true;
        delete n.id; delete n.u;
        await putProfile(env, uid, n);
        return json({ ok: true, me: await getProfile(env, uid) });
      }

      if (p === '/api/msg' && request.method === 'POST') {
        if (!(await authed(request, env))) return json({ error: 'unauthorized' }, 401);
        let b; try { b = await readBody(request, 260000); } catch { return json({ error: 'bad_request' }, 400); }
        const uid = uidOf(request), t = Date.now();
        const room = b.room === 'cine' ? 'cine' : 'main';
        if (b.del || b.react !== undefined) {                      // حذف رسالتي أو تفاعل على أي رسالة
          const id = String(b.del || b.id || '');
          if (!/^msg_\d{13}_[a-z0-9]{4}$/.test(id)) return json({ error: 'bad_request' }, 400);
          const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?').bind(id).first();
          if (!r) return json({ error: 'not_found' }, 404);
          let m = {}; try { m = JSON.parse(r.v); } catch (e) {}
          if (b.del) { if (m.from !== uid) return json({ error: 'forbidden' }, 403); m = { id, from: uid, t: m.t, room: m.room, del: 1 }; }
          else { m.r = m.r || {}; const e = String(b.react || '').slice(0, 8); if (e) m.r[uid] = e; else delete m.r[uid]; }
          await env.DB.prepare('UPDATE kv SET v = ?, u = ? WHERE k = ?').bind(JSON.stringify(m), t, id).run();
          return json({ ok: true });
        }
        const text = String(b.text == null ? '' : b.text).slice(0, 2000);
        let img = '';
        if (b.img) { if (typeof b.img === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(b.img) && b.img.length <= 220000) img = b.img; else return json({ error: 'bad_photo' }, 400); }
        if (!text.trim() && !img) return json({ error: 'empty' }, 400);
        const id = 'msg_' + String(t).padStart(13, '0') + '_' + randHex(2).slice(0, 4);
        const rep = /^msg_\d{13}_[a-z0-9]{4}$/.test(b.reply || '') ? b.reply : '';
        const m = { id, from: uid, t, room, text, ...(img ? { img } : {}), ...(rep ? { reply: rep } : {}) };
        await env.DB.prepare('INSERT INTO kv (k, v, u) VALUES (?, ?, ?)').bind(id, JSON.stringify(m), t).run();
        if (room === 'main') { const me = await getProfile(env, uid); await bg(pushTo(env, otherOf(uid), { kind: 'msg', title: me.name, body: text ? text.slice(0, 90) : '📷 صورة', go: 'pchat' })); }
        return json({ ok: true, id, t });
      }
      if (p === '/api/msgs' && request.method === 'GET') {
        if (!(await authed(request, env))) return json({ error: 'unauthorized' }, 401);
        const since = Number(url.searchParams.get('since')) || 0;
        const room = url.searchParams.get('room') === 'cine' ? 'cine' : 'main';
        const lim = Math.min(300, Number(url.searchParams.get('limit')) || 120);
        let rs;
        if (since) rs = await env.DB.prepare("SELECT v, u FROM kv WHERE k LIKE 'msg\\_%' ESCAPE '\\' AND u > ? ORDER BY u LIMIT 300").bind(since).all();
        else rs = await env.DB.prepare("SELECT v, u FROM kv WHERE k LIKE 'msg\\_%' ESCAPE '\\' ORDER BY u DESC LIMIT ?").bind(lim * 2).all();
        const items = [];
        for (const r of rs.results) { try { const m = JSON.parse(r.v); if (m.room === room) items.push({ ...m, u: r.u }); } catch (e) {} }
        if (!since) items.reverse();
        const ks = await env.DB.prepare("SELECT k, v FROM kv WHERE k LIKE 'seen\\_%' ESCAPE '\\' OR k LIKE 'typ\\_%' ESCAPE '\\' OR k LIKE 'pres\\_%' ESCAPE '\\'").all();
        const seen = {}, typing = {}, pres = {};
        for (const r of ks.results) { if (r.k.startsWith('seen_')) seen[r.k.slice(5)] = Number(r.v) || 0; else if (r.k.startsWith('pres_')) pres[r.k.slice(5)] = Number(r.v) || 0; else typing[r.k.slice(4)] = Number(r.v) || 0; }
        return json({ items: items.slice(-lim), seen, typing, pres, now: Date.now(), me: uidOf(request) });
      }
      if (p === '/api/seen' && request.method === 'POST') {
        if (!(await authed(request, env))) return json({ error: 'unauthorized' }, 401);
        let b; try { b = await readBody(request); } catch { return json({ error: 'bad_request' }, 400); }
        const uid = uidOf(request), key = (b.pres ? 'pres_' : b.typing ? 'typ_' : 'seen_') + uid;
        const v = (b.typing || b.pres) ? Date.now() : Math.min(Number(b.t) || 0, Date.now());
        await env.DB.prepare('INSERT INTO kv (k, v, u) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, u = excluded.u').bind(key, String(v), Date.now()).run();
        return json({ ok: true });
      }

      /* ---------- قنوات اللحظة الحيّة: سينما، لمسة، رسم (مفاتيح rt_*) ---------- */
      if (p === '/api/rt' && request.method === 'GET') {
        if (!(await authed(request, env))) return json({ error: 'unauthorized' }, 401);
        const keys = (url.searchParams.get('k') || '').split(',').filter(x => /^rt_[A-Za-z0-9_]{1,40}$/.test(x)).slice(0, 8);
        const out = {};
        for (const k of keys) { const r = await env.DB.prepare('SELECT v, u FROM kv WHERE k = ?').bind(k).first(); if (r) out[k] = { v: r.v, u: r.u }; }
        return json({ now: Date.now(), items: out });
      }

      /* ---------- الملفات: صور وأغاني وأصوات (المرحلة 2ج) ---------- */
      if (p === '/api/blobs' && request.method === 'GET') {
        if (!(await authed(request, env))) return json({ error: 'unauthorized' }, 401);
        const since = Number(url.searchParams.get('since')) || 0;
        const rs = await env.DB.prepare('SELECT s, k, size, u, d FROM blobs WHERE u >= ? ORDER BY u LIMIT 5000').bind(since).all();
        return json({ items: rs.results, now: Date.now() });
      }
      if (p === '/api/blob') {
        if (!(await authed(request, env))) return json({ error: 'unauthorized' }, 401);
        const s = url.searchParams.get('s') || '', k = url.searchParams.get('k') || '';
        if (!BLOB_STORES.has(s) || k.length < 1 || k.length > 300) return json({ error: 'bad_request' }, 400);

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

      const m = /^\/api\/state\/([A-Za-z0-9_.-]{1,60})$/.exec(p);
      if (m && request.method === 'PUT') {
        if (!(await authed(request, env))) return json({ error: 'unauthorized' }, 401);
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
        ).bind(m[1], v, u).run();
        if (m[1] === 'rt_ping' || m[1] === 'rt_touch') {
          const uid = uidOf(request), me = await getProfile(env, uid); let msg = '';
          try { msg = String(JSON.parse(v).msg || '').slice(0, 90); } catch (e) { }
          await bg(pushTo(env, otherOf(uid), m[1] === 'rt_ping' ? { kind: 'ping', title: me.name + ' يفكر فيك 💭', body: msg || 'يفكر فيك الآن', go: 'home' } : { kind: 'touch', title: me.name + ' لمسك 💓', body: 'لمسة عن بُعد', go: 'home' }));
        }
        return json({ ok: true });
      }

      return json({ error: 'not_found' }, 404);
    } catch (e) {
      return json({ error: 'server_error' }, 500);
    }
  }
};
