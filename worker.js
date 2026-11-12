// لنا إحنا — السيرفر (Cloudflare Worker)
// المرحلة 2أ: تسجيل الدخول بالرمز + جلسات. الرمز يُحفظ في Secret باسم PIN ولا يظهر في أي ملف.

const enc = new TextEncoder();
const HOUR = 3600, DAY = 86400;
const SESSION_TTL = 180 * DAY;     // الجلسة تنتهي بعد 180 يومًا بلا استعمال
const IP_FREE_TRIES = 5;           // محاولات خاطئة مسموحة لكل عنوان قبل القفل
const GLOBAL_FAIL_LIMIT = 40;      // حد المحاولات الخاطئة الكلية في 10 دقائق (حماية من التخمين الموزّع)
const MAX_BLOB = 40 * 1024 * 1024; // أكبر ملف يُرفع (40MB)
const BLOB_STORES = new Set(['lna-album/photos', 'lna-kidalbum/p', 'lna-kid/v', 'lna-kvoice/v', 'lna-kvoice/l', 'lna-music/f']);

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
  const row = await env.DB.prepare('SELECT token_hash, last_seen FROM sessions WHERE token_hash = ?').bind(hash).first();
  if (!row || row.last_seen < t - SESSION_TTL) return null;
  if (t - row.last_seen > HOUR) await env.DB.prepare('UPDATE sessions SET last_seen = ? WHERE token_hash = ?').bind(t, hash).run();
  return hash;
}

/* ---------- تسجيل الدخول ---------- */
async function login(request, env) {
  if (!env.PIN) return json({ error: 'server_not_configured' }, 500);
  let body;
  try { body = await readBody(request); } catch { return json({ error: 'bad_request' }, 400); }
  const pin = typeof body.pin === 'string' ? body.pin : '';
  if (!/^\d{4,8}$/.test(pin)) return json({ error: 'bad_request' }, 400);

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const t = now();

  // تنظيف قديم
  if (Math.random() < 0.05) await env.DB.prepare('DELETE FROM login_fails WHERE ts < ?').bind(t - DAY).run();

  // قفل الكلّي
  const g = await env.DB.prepare('SELECT COUNT(*) AS c, MAX(ts) AS last FROM login_fails WHERE ts > ?').bind(t - 600).first();
  if (g && g.c >= GLOBAL_FAIL_LIMIT) return json({ error: 'locked', retry: Math.max(1, (g.last + 600) - t) }, 429);

  // قفل العنوان (يتضاعف مع كل محاولة خاطئة)
  const f = await env.DB.prepare('SELECT COUNT(*) AS c, MAX(ts) AS last FROM login_fails WHERE ip = ? AND ts > ?').bind(ip, t - 15 * 60).first();
  if (f && f.c >= IP_FREE_TRIES) {
    const wait = Math.min(HOUR, 30 * 2 ** (f.c - IP_FREE_TRIES));
    const left = f.last + wait - t;
    if (left > 0) return json({ error: 'locked', retry: left }, 429);
  }

  const ok = safeEq(await sha256(pin), await sha256(env.PIN));
  if (!ok) {
    await env.DB.prepare('INSERT INTO login_fails (ip, ts) VALUES (?, ?)').bind(ip, t).run();
    return json({ error: 'wrong_pin' }, 401);
  }

  await env.DB.prepare('DELETE FROM login_fails WHERE ip = ?').bind(ip).run();
  const token = randHex(32);
  await env.DB.prepare('INSERT INTO sessions (token_hash, created, last_seen) VALUES (?, ?, ?)').bind(await sha256(token), t, t).run();
  return json({ token });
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

  async fetch(request, env) {
    const url = new URL(request.url);
    const p = url.pathname;

    if (!p.startsWith('/api/')) return env.ASSETS.fetch(request);

    try {
      if (p === '/api/login' && request.method === 'POST') return await login(request, env);

      if (p === '/api/me' && request.method === 'GET') {
        return (await authed(request, env)) ? json({ ok: true }) : json({ error: 'unauthorized' }, 401);
      }

      if (p === '/api/logout' && request.method === 'POST') {
        const hash = await authed(request, env);
        if (hash) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(hash).run();
        return json({ ok: true });
      }

      /* ---------- حالة التطبيق (المرحلة 2ب) ---------- */
      if (p === '/api/state' && request.method === 'GET') {
        if (!(await authed(request, env))) return json({ error: 'unauthorized' }, 401);
        const rs = await env.DB.prepare("SELECT k, v, u FROM kv WHERE k NOT LIKE 'rt\\_%' ESCAPE '\\'").all();
        const out = {};
        for (const r of rs.results) out[r.k] = { v: r.v, u: r.u };
        return json(out);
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
        return json({ ok: true });
      }

      return json({ error: 'not_found' }, 404);
    } catch (e) {
      return json({ error: 'server_error' }, 500);
    }
  }
};
