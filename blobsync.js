/* ===================== مزامنة الملفات الكبيرة (2ج) =====================
   الأجزاء القديمة تبقى تقرأ وتكتب في IndexedDB كما هي، وهذا الملف يعكس محتواها على السيرفر (R2):
   - ما أُضيف محليًا يُرفع، وما أُضيف من الهاتف الآخر يُنزَّل.
   - ما حُذف يُحذف من الجهاز الآخر (الحذف على السيرفر ناعم، الملف يبقى في R2).
   - حماية: لو اختفت ملفات كثيرة فجأة من الجهاز نعدّه فقدان بيانات (مسح المتصفح) ونستعيدها بدل أن نحذفها من السيرفر. */
(function () {
  const DEFS = [
    { db: 'lna-album',    ver: 1, stores: { photos: 'id' } },
    { db: 'lna-kidalbum', ver: 1, stores: { p: 'id' } },
    { db: 'lna-kid',      ver: 1, stores: { v: 'id' } },
    { db: 'lna-kvoice',   ver: 2, stores: { v: null, l: null } },
    { db: 'lna-music',    ver: 1, stores: { f: null } }
  ];
  const MAN_KEY = 'lana_blob_m';      // مفاتيح عرفنا أنها متزامنة، لنميّز "حُذف" من "جديد"
  const MAX_BLOB = 40 * 1024 * 1024;
  const EVERY = 9000;

  let man = {};
  try { man = JSON.parse(localStorage.getItem(MAN_KEY) || '{}') || {}; } catch (e) { man = {}; }
  const saveMan = () => { try { localStorage.setItem(MAN_KEY, JSON.stringify(man)); } catch (e) {} };

  const idx = new Map();               // sid -> Map(k -> {size,u,d})
  let again = false, kickT = 0, since = 0, running = false, lastRun = 0, firstDone = false, tooBig = new Set();

  const encKey = k => (typeof k === 'number' ? 'n:' : 's:') + k;
  const decKey = k => (k[0] === 'n' ? Number(k.slice(2)) : k.slice(2));
  const hdrs = () => ({ authorization: 'Bearer ' + getToken() });

  /* ---------- IndexedDB ---------- */
  function openDb(def) {
    return new Promise((res, rej) => {
      const r = indexedDB.open(def.db, def.ver);
      r.onupgradeneeded = () => {
        for (const [n, kp] of Object.entries(def.stores))
          if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n, kp ? { keyPath: kp } : undefined);
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
      r.onblocked = () => rej(new Error('blocked'));
    });
  }
  const req = q => new Promise((res, rej) => { q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
  async function withStore(def, name, mode, fn) {
    const db = await openDb(def);
    try {
      const t = db.transaction(name, mode), out = fn(t.objectStore(name));
      const val = await req(out);
      if (mode === 'readwrite') await new Promise((res, rej) => { t.oncomplete = res; t.onerror = () => rej(t.error); });
      return val;
    } finally { db.close(); }
  }

  /* ---------- التغليف: سجل IndexedDB -> ملف واحد (رأس JSON + بيانات ثنائية) ---------- */
  async function pack(val) {
    const parts = []; let off = 0;
    const walk = v => {
      if (v instanceof Blob) { const d = { __t: 'blob', type: v.type, name: v.name || '', lm: v.lastModified || 0, o: off, n: v.size }; parts.push(v); off += v.size; return d; }
      if (v instanceof ArrayBuffer) { const d = { __t: 'ab', o: off, n: v.byteLength }; parts.push(new Blob([v])); off += v.byteLength; return d; }
      if (ArrayBuffer.isView(v)) { const d = { __t: 'ta', c: v.constructor.name, o: off, n: v.byteLength }; parts.push(new Blob([v.buffer.slice(v.byteOffset, v.byteOffset + v.byteLength)])); off += v.byteLength; return d; }
      if (Array.isArray(v)) return v.map(walk);
      if (v && typeof v === 'object') { const o = {}; for (const k in v) o[k] = walk(v[k]); return o; }
      return v === undefined ? null : v;
    };
    const head = new TextEncoder().encode(JSON.stringify({ v: walk(val) }));
    const len = new Uint8Array(4); new DataView(len.buffer).setUint32(0, head.length);
    return new Blob([len, head, ...parts]);
  }
  async function unpack(blob) {
    const hl = new DataView(await blob.slice(0, 4).arrayBuffer()).getUint32(0);
    const head = JSON.parse(await blob.slice(4, 4 + hl).text()), base = 4 + hl;
    const walk = async v => {
      if (Array.isArray(v)) return Promise.all(v.map(walk));
      if (v && typeof v === 'object') {
        if (v.__t === 'blob') { const b = blob.slice(base + v.o, base + v.o + v.n, v.type || ''); return v.name ? new File([b], v.name, { type: v.type, lastModified: v.lm || Date.now() }) : b; }
        if (v.__t === 'ab') return blob.slice(base + v.o, base + v.o + v.n).arrayBuffer();
        if (v.__t === 'ta') { const ab = await blob.slice(base + v.o, base + v.o + v.n).arrayBuffer(); const C = self[v.c] || Uint8Array; return new C(ab); }
        const o = {}; for (const k in v) o[k] = await walk(v[k]); return o;
      }
      return v;
    };
    return walk(head.v);
  }

  /* ---------- السيرفر ---------- */
  async function refreshIndex() {
    for (let guard = 0; guard < 20; guard++) {
      const r = await fetch('/api/blobs?since=' + since, { headers: hdrs() });
      if (r.status === 401) throw new Error('unauthorized');
      if (!r.ok) throw new Error('index ' + r.status);
      const d = await r.json();
      for (const it of d.items) {
        if (!idx.has(it.s)) idx.set(it.s, new Map());
        idx.get(it.s).set(it.k, { size: it.size, u: it.u, d: it.d });
        if (it.u > since) since = it.u;
      }
      if (d.items.length < 5000) break;
    }
  }
  const url = (sid, k) => '/api/blob?s=' + encodeURIComponent(sid) + '&k=' + encodeURIComponent(k);
  async function upload(def, name, sid, k) {
    const v = await withStore(def, name, 'readonly', s => s.get(decKey(k)));
    if (v === undefined) return false;
    const body = await pack(v);
    if (body.size > MAX_BLOB) { tooBig.add(sid + '|' + k); console.warn('blobsync: file too large, skipped', sid, k); return false; }
    const r = await fetch(url(sid, k), { method: 'PUT', headers: hdrs(), body });
    if (r.status === 401) throw new Error('unauthorized');
    return r.ok;
  }
  async function download(def, name, sid, k) {
    const r = await fetch(url(sid, k), { headers: hdrs() });
    if (r.status === 401) throw new Error('unauthorized');
    if (!r.ok) return false;
    const val = await unpack(await r.blob());
    const kp = def.stores[name];
    await withStore(def, name, 'readwrite', s => kp ? s.put(val) : s.put(val, decKey(k)));
    return true;
  }
  async function remoteDelete(sid, k) {
    const r = await fetch(url(sid, k), { method: 'DELETE', headers: hdrs() });
    if (r.status === 401) throw new Error('unauthorized');
    return r.ok;
  }

  /* ---------- دورة المزامنة ---------- */
  async function run() {
    if (running) { again = true; return { ok: false }; }
    if (!getToken()) return { ok: false };
    running = true;
    const stat = { up: 0, down: 0, del: 0, ldel: 0, fail: 0, restored: 0 };
    let toasted = false;
    try {
      await refreshIndex();
      for (const def of DEFS) for (const name of Object.keys(def.stores)) {
        const sid = def.db + '/' + name;
        let L;
        try { L = new Set((await withStore(def, name, 'readonly', s => s.getAllKeys())).map(encKey)); } catch (e) { continue; }
        const M = new Set(man[sid] || []), S = idx.get(sid) || new Map();
        const missing = [...M].filter(k => !L.has(k) && S.has(k) && !S.get(k).d);
        const loss = M.size >= 4 && missing.length > Math.max(3, M.size * 0.25);   // اختفى الكثير فجأة = فُقدت بيانات الجهاز، لا حذف مقصود

        const ups = [], downs = [], sdel = [], ldel = [];
        for (const k of L) { const s = S.get(k); if (!s) ups.push(k); else if (s.d) (M.has(k) ? ldel : ups).push(k); }
        for (const [k, s] of S) { if (s.d) { if (!L.has(k)) M.delete(k); continue; } if (L.has(k)) continue; (M.has(k) && !loss ? sdel : downs).push(k); }

        if (!toasted && ups.length + downs.length >= 4 && typeof toast === 'function') { toast('جاري مزامنة الملفات…'); toasted = true; }
        for (const k of ups) {
          if (tooBig.has(sid + '|' + k)) continue;
          try { if (await upload(def, name, sid, k)) { M.add(k); stat.up++; } else stat.fail++; } catch (e) { if (e.message === 'unauthorized') throw e; stat.fail++; }
        }
        for (const k of downs) {
          try { if (await download(def, name, sid, k)) { M.add(k); stat.down++; if (loss) stat.restored++; } else stat.fail++; } catch (e) { if (e.message === 'unauthorized') throw e; stat.fail++; }
        }
        for (const k of sdel) { try { if (await remoteDelete(sid, k)) { M.delete(k); stat.del++; } } catch (e) { if (e.message === 'unauthorized') throw e; stat.fail++; } }
        for (const k of ldel) {
          try { await withStore(def, name, 'readwrite', s => s.delete(decKey(k))); M.delete(k); stat.ldel++; } catch (e) { stat.fail++; }
        }
        for (const k of [...M]) if (!L.has(k) && !S.has(k) && !downs.includes(k)) M.delete(k);   // لا أثر له في أي مكان
        man[sid] = [...M];
      }
      saveMan();
      firstDone = true; lastRun = Date.now();
      if (stat.down || stat.ldel) refreshViews();
      if (toasted && typeof toast === 'function') toast('تمت مزامنة الملفات ✓');
      return { ok: true, ...stat };
    } catch (e) {
      return { ok: false, error: e.message, ...stat };
    } finally { running = false; if (again) { again = false; kick(400); } }
  }

  function refreshViews() {
    try { const v = document.getElementById('v-album'); if (v && v.classList.contains('on') && typeof renderAlbum === 'function') renderAlbum(); } catch (e) {}
    try { if (typeof nwAlbumSync === 'function') nwAlbumSync(); } catch (e) {}
    try { const k = document.getElementById('v-kidroom'); if (k && k.classList.contains('on') && typeof window.paintRoom === 'function') window.paintRoom(); } catch (e) {}
  }
  function kick(ms) { clearTimeout(kickT); kickT = setTimeout(() => { if (document.body.classList.contains('in') && getToken()) run(); }, ms || 1200); }
  // أي حفظ أو حذف في قواعد الملفات يشغّل المزامنة فوراً (بدل الانتظار دقيقة)
  try {
    const P = IDBObjectStore.prototype;
    ['put', 'add', 'delete', 'clear'].forEach(m => { const o = P[m]; P[m] = function () { try { if (!running && /^lna-/.test(this.transaction.db.name)) kick(1200); } catch (e) {} return o.apply(this, arguments); }; });
  } catch (e) {}

  /* ---------- التشغيل ---------- */
  setInterval(() => {
    if (!document.body.classList.contains('in') || document.hidden || !getToken()) return;
    if (!firstDone || Date.now() - lastRun > EVERY) run();
  }, 4000);
  document.addEventListener('visibilitychange', () => { if (document.body.classList.contains('in')) run(); });

  window.lanaBlobs = { kick, run, pack, unpack, DEFS, _man: () => man };
})();
