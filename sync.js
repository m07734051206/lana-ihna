/* ===================== مزامنة الحالة مع السيرفر (2ب) =====================
   الواجهة تبقى تقرأ وتكتب من store كما كانت، وهذا الملف يرسل التغييرات للسيرفر
   ويجلب الحالة بعد الدخول. القاعدة: الأحدث يفوز لكل مفتاح. */
(function () {
  // مفاتيح تتزامن بين الهاتفين. غير المذكورة (الطقس المؤقت، الأخبار، مستوى الصوت، موضع المشغّل...) تبقى على الجهاز.
  const SYNC_KEYS = new Set(['chat', 'streak', 'spOff', 'songsSaved', 'occCustom', 'kid', 'hideTease', 'favs', 'bdTry', 'wxCity', 'played', 'plant', 'nwAlbumN', 'bdWish', 'cfg', 'live']);
  const META_KEY = 'lana_sync_meta';   // وقت آخر تعديل لكل مفتاح على هذا الجهاز
  const INIT_KEY = 'lana_sync_init';   // هل تمت أول مزامنة على هذا الجهاز
  const MAX_LEN = 900000;

  let meta = {};
  try { meta = JSON.parse(localStorage.getItem(META_KEY) || '{}') || {}; } catch (e) { meta = {}; }
  const saveMeta = () => { try { localStorage.setItem(META_KEY, JSON.stringify(meta)); } catch (e) {} };

  const dirty = new Set(), lastPushed = new Map();
  let timer = null, lastPull = 0, pulling = false;

  const origSet = store.set.bind(store), origDel = store.del.bind(store);
  store.set = (k, v) => { origSet(k, v); touch(k); };
  store.del = k => { origDel(k); touch(k); };
  function touch(k) {
    if (!SYNC_KEYS.has(k)) return;
    meta[k] = Date.now(); saveMeta();
    dirty.add(k);
    if (!timer) timer = setTimeout(flush, 3000);   // تجميع التغييرات: إرسال كل 3 ثوانٍ كحد أقصى
  }

  async function push(k, keepalive) {
    const tok = getToken(); if (!tok) return false;
    const raw = localStorage.getItem(k);               // نص JSON كما هو، أو null عند الحذف
    if (raw !== null && raw.length > MAX_LEN) { console.warn('sync: too large', k); return false; }
    if (lastPushed.has(k) && lastPushed.get(k) === raw) return true;   // لا تغيير فعلي، لا حاجة للإرسال
    try {
      const body = JSON.stringify({ v: raw, u: meta[k] || Date.now() });
      const r = await fetch('/api/state/' + encodeURIComponent(k), {
        method: 'PUT', keepalive: !!keepalive && body.length < 60000,
        headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tok }, body
      });
      if (r.ok) lastPushed.set(k, raw);
      return r.ok;
    } catch (e) { return false; }
  }

  async function flush(keepalive) {
    clearTimeout(timer); timer = null;
    const keys = [...dirty]; dirty.clear();
    for (const k of keys) { if (!(await push(k, keepalive))) dirty.add(k); }
    if (dirty.size && !timer) timer = setTimeout(flush, 20000);
  }

  // جلب الحالة من السيرفر ودمجها (يُستدعى بعد الدخول وعند العودة للتطبيق)
  async function pull() {
    const tok = getToken(); if (!tok || pulling) return { ok: false, changed: 0 };
    pulling = true; let changed = 0;
    const ctrl = new AbortController(); const to = setTimeout(() => ctrl.abort(), 7000);
    try {
      const r = await fetch('/api/state', { headers: { authorization: 'Bearer ' + tok }, signal: ctrl.signal });
      if (!r.ok) return { ok: false, changed: 0 };
      const server = await r.json();
      const first = !localStorage.getItem(INIT_KEY);
      const pushes = [];
      for (const k of SYNC_KEYS) {
        // أول مزامنة على هذا الجهاز: ما كتبه التطبيق محليًا عند التشغيل (قيم افتراضية) لا يُعدّ أحدث من السيرفر
        const s = server[k], localRaw = localStorage.getItem(k), lu = first ? 0 : (meta[k] || 0);
        if (!s) { if (localRaw !== null) { if (!lu) meta[k] = Date.now(); pushes.push(k); } continue; }
        // أول مزامنة على هذا الجهاز وبياناته تختلف عن السيرفر: نحفظ نسخة محلية حتى لا يضيع شيء
        if (first && !lu && localRaw !== null && localRaw !== s.v) {
          try { localStorage.setItem('lana_conflict_' + k, localRaw); } catch (e) {}
        }
        if (s.u > lu) {
          try { s.v === null ? localStorage.removeItem(k) : localStorage.setItem(k, s.v); meta[k] = s.u; lastPushed.set(k, s.v); if (localRaw !== s.v) changed++; } catch (e) {}
        } else if (lu > s.u) pushes.push(k);
      }
      try { localStorage.setItem(INIT_KEY, '1'); } catch (e) {}
      saveMeta();
      for (const k of pushes) await push(k);
      lastPull = Date.now();
      return { ok: true, changed };
    } catch (e) { return { ok: false, changed: 0 }; }
    finally { clearTimeout(to); pulling = false; }
  }

  // إرسال ما تبقى عند إخفاء التطبيق، وجلب الجديد عند الرجوع إليه
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (dirty.size) flush(true); }
    else if (document.body.classList.contains('in') && Date.now() - lastPull > 30000) {
      // لو الهاتف الآخر غيّر شيئًا: نعيد تحميل الصفحة حتى لا تكتب الواجهة حالة قديمة فوق الجديدة
      pull().then(r => { if (r.changed && !document.hidden) lanaSync.reload(); });
    }
  });
  async function reload() { try { await flush(); sessionStorage.setItem('lana_resume', '1'); } catch (e) {} location.reload(); }

  window.lanaSync = { pull, flush, reload, keys: SYNC_KEYS };
})();
