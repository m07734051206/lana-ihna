/* قمران — عامل الخدمة: تشغيل بلا إنترنت + إشعارات الدفع + تحديث تلقائي */
const CACHE = 'lana-shell-v66';
const SHELL = ['/', 'index.html', 'style.css', 'q2.css', 'q4.css', './q5.css', 'q6.css', 'q7.css', 'q7.js', 'q8.css', 'q8.js', 'q9.css', 'ds.css', 'ds2.css', 'dshome.js', 'dsart.js', 'q9.js', 'q6.js','stickers.js', 'stickers2.js', 'gm-core.js', 'gx-art.js', 'gz.css', 'games.js', 'stkpanel.html', 'q2.js', 'q5.js', 'policies.js', 'core.js', 'sync.js', 'blobsync.js', 'home.js', 'celebrations.js', 'album.js', 'chat.js', 'bot.js', 'songs.js', 'occasions.js', 'garden.js', 'weather-news.js', 'guards.js', 'kidroom.js', 'kid-extras.js', 'live.js', 'people.js', 'identity.js', 'friends.js', 'perms.js', 'feed.js', 'weather.js', 'events.js', 'asal.js', 'datepick.js', 'fprofile.js', 'spaces.js', 'places.js', 'cinema.js', 'admin.js', 'boot.js', 'back.js', 'call.js', 'splash.jpg', 'manifest.json', 'icon-192.png', 'bot.jpg'];
const VIB = { msg: [70], ping: [70, 80, 70] };

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => { })))));
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

/* الذاكرة أولاً للفتح السريع + تحديث بالخلفية (التحديث يظهر في الفتح التالي) */
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/') || r.headers.has('range')) return;
  if (/\.(m4a|mp3|mp4|wav|apk)$/i.test(u.pathname) || /^\/get(\.html)?$/.test(u.pathname)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const nav = r.mode === 'navigate';
    const key = nav ? 'index.html' : r;
    /* الشبكة أولاً (حتى لا تختلط نسخ قديمة وجديدة من الملفات)، والذاكرة عند بطء الشبكة أو انقطاعها */
    const net = fetch(r, { cache: 'no-cache' }).then(res => { if (res.ok && res.type === 'basic') c.put(nav ? 'index.html' : r, res.clone()).catch(() => { }); return res; });
    const slow = new Promise(res => setTimeout(() => res(null), 3500));
    try {
      const first = await Promise.race([net.catch(() => null), slow]);
      if (first && (first.ok || first.status < 500)) return first;
    } catch (err) { }
    const hit = await c.match(key, { ignoreSearch: true }) || (nav ? await c.match('/') : null);
    if (hit) { e.waitUntil(net.catch(() => { })); return hit; }
    try { return await net; } catch (err) { return Response.error(); }
  })());
});

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch (x) { d = { title: 'قمران', body: 'لديك إشعار جديد', kind: 'msg', go: 'home' }; }
  e.waitUntil((async () => {
    const cl = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (cl.some(c => c.visibilityState === 'visible')) { cl.forEach(c => c.postMessage({ push: d })); return; }   // التطبيق أمامك: المتصفح يعرضه داخلياً
    await self.registration.showNotification(d.title || 'قمران', {
      body: d.body || '', tag: d.tag || ('lana-' + (d.kind || 'msg')), renotify: true, icon: 'icon-192.png', badge: 'icon-192.png',
      vibrate: VIB[d.kind] || [100], data: { go: d.go || 'home', from: d.from || '' }
    });
  })());
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const nd = e.notification.data || {}, go = nd.go || 'home', from = nd.from || '';
  e.waitUntil((async () => {
    const cl = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (cl.length) { const c = cl[0]; try { await c.focus(); } catch (x) { } c.postMessage({ go, from }); return; }
    await self.clients.openWindow('/#go=' + go + (from ? '&from=' + from : ''));
  })());
});
