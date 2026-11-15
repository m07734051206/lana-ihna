/* مركز الأذونات: الإشعارات · الموقع · المايكروفون */
(function () {
  const $$ = id => document.getElementById(id), NATIVE = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  async function q(name) { try { const r = await navigator.permissions.query({ name }); return r.state; } catch (e) { return 'prompt'; } }
  async function status() {
    let n = 'prompt';
    if (NATIVE) { try { n = (await Capacitor.Plugins.PushNotifications.checkPermissions()).receive; } catch (e) { } }
    else if ('Notification' in window) n = Notification.permission === 'default' ? 'prompt' : Notification.permission; else n = 'unsupported';
    return { n, l: navigator.geolocation ? await q('geolocation') : 'unsupported', m: navigator.mediaDevices ? await q('microphone') : 'unsupported' };
  }
  const T = { granted: ['مفعّل', 'ok'], denied: ['محجوب', 'no'], prompt: ['غير مفعّل', 'off'], unsupported: ['غير مدعوم', 'off'] };
  const ROWS = [
    ['n', '🔔', 'الإشعارات', 'تصلك الرسائل واللمسات والدعوات حتى والتطبيق مغلق'],
    ['l', '📍', 'الموقع', 'لعرض طقس مدينتك وأخبارها (تقريبي فقط)'],
    ['m', '🎤', 'المايكروفون', 'لإرسال الرسائل الصوتية']
  ];
  async function ask(k) {
    try {
      if (k === 'n') { if (NATIVE) { const PN = Capacitor.Plugins.PushNotifications; const rr = await PN.requestPermissions(); if (rr.receive !== 'granted') toast('الإشعارات غير مسموحة. فعّلها من إعدادات الجهاز.'); try { window.people && people.pushSub && people.pushSub(); } catch (e) { } } else if ('Notification' in window) { await Notification.requestPermission(); try { people.pushSub(); } catch (e) { } } }
      else if (k === 'l') { const e = await new Promise(r => navigator.geolocation.getCurrentPosition(() => r(null), x => r(x || {}), { timeout: 12000 })); if (e) { toast(e.code === 1 ? 'الموقع غير مسموح. اختر مدينتك يدوياً من صفحة الطقس.' : 'تعذّر تحديد الموقع الآن. اختر مدينتك من صفحة الطقس.'); } else toast('تم تفعيل الموقع ✅'); }
      else if (k === 'm') { try { const s = await navigator.mediaDevices.getUserMedia({ audio: true }); s.getTracks().forEach(t => t.stop()); toast('تم تفعيل المايكروفون ✅'); } catch (e) { toast('المايكروفون غير مسموح. فعّله من إعدادات الجهاز.'); } }
    } catch (e) { }
  }
  async function open() {
    const old = $$('pmSheet'); if (old) old.remove();
    const d = document.createElement('div'); d.id = 'pmSheet'; document.body.appendChild(d);
    async function paint() {
      const st = await status();
      d.innerHTML = `<div class="fs-bg"></div><div class="fs-box glass"><h3>🛡 الأذونات</h3><small class="fs-sub">فعّل ما تحتاجه ليعمل التطبيق بأفضل شكل</small>` + ROWS.map(([k, ic, t, s]) => { const [lb, cl] = T[st[k]] || T.prompt; return `<div class="pm-row"><span class="pm-i">${ic}</span><span class="pm-t"><b>${t}</b><small>${s}</small></span>${st[k] === 'granted' || st[k] === 'unsupported' ? `<span class="pm-b ${cl}">${lb}</span>` : st[k] === 'denied' ? `<span class="pm-b no" data-help="1">محجوب · الإعدادات</span>` : `<button type="button" class="btn sm" data-ask="${k}">تفعيل</button>`}</div>`; }).join('') + `<button type="button" class="btn ghost" id="pmX">إغلاق</button></div>`;
      requestAnimationFrame(() => d.classList.add('on'));
      d.querySelector('.fs-bg').onclick = () => d.remove(); $$('pmX').onclick = () => d.remove();
      d.querySelectorAll('[data-ask]').forEach(b => b.onclick = async () => { b.disabled = true; await ask(b.dataset.ask); paint(); });
      d.querySelectorAll('[data-help]').forEach(b => b.onclick = () => alert(NATIVE ? 'افتح إعدادات الجهاز ← التطبيقات ← حكاية اثنين ← الأذونات وفعّلها.' : 'اضغط أيقونة القفل بجانب عنوان الصفحة ثم اسمح بالإذن.'));
    }
    paint();
  }
  /* تذكير لطيف مرة واحدة عند الدخول إن كان هناك إذن غير مفعّل */
  async function nudge() {
    try {
      if (!document.body.classList.contains('in') || localStorage.getItem('lana_pmnudge') || $$('ntGate') || $$('pfSetup') || $$('locPick')) return;
      const st = await status(); if (!Object.values(st).includes('prompt')) return;
      localStorage.setItem('lana_pmnudge', '1'); open();
    } catch (e) { }
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-perms]')) open(); });
  setInterval(nudge, 9000);
  window.perms = { open, status };
})();
