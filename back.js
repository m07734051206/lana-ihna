/* ===================== زر الرجوع الذكي + شاشة التحديث الإجباري (للتطبيق الأندرويد) ===================== */
(function () {
  'use strict';
  const $$ = id => document.getElementById(id);
  const CAP = window.Capacitor, NATIVE = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform());
  const mv = /HekayaApk\/(\d+)/.exec(navigator.userAgent || ''); const VER = mv ? +mv[1] : 0;
  window.APK_VER = VER;
  const css = document.createElement('style');
  css.textContent = `
  #exDlg{position:fixed;inset:0;z-index:100001;display:grid;place-items:center;background:rgba(6,2,12,.62);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:0;transition:opacity .22s}
  #exDlg.on{opacity:1}
  #exDlg .ex-box{width:min(86vw,330px);padding:26px 22px 18px;border-radius:26px;text-align:center;background:linear-gradient(160deg,rgba(60,32,70,.96),rgba(18,8,28,.98));border:1px solid rgba(246,205,98,.35);box-shadow:0 24px 70px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.04) inset;transform:translateY(16px) scale(.96);transition:transform .25s cubic-bezier(.2,.9,.3,1.2)}
  #exDlg.on .ex-box{transform:none}
  #exDlg .ex-ic{width:68px;height:68px;margin:0 auto 12px;border-radius:50%;display:grid;place-items:center;font-size:32px;background:radial-gradient(circle at 30% 30%,#ffe9a8,#e0a93a);box-shadow:0 8px 24px rgba(224,169,58,.4)}
  #exDlg h3{margin:0 0 6px;font:800 19px/1.3 Cairo,sans-serif;color:#fff}
  #exDlg p{margin:0 0 18px;font:600 13px/1.6 Cairo,sans-serif;color:rgba(255,255,255,.7)}
  #exDlg .ex-b{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  #exDlg button{height:46px;border-radius:16px;border:0;font:800 14px Cairo,sans-serif;cursor:pointer}
  #exDlg .ex-no{background:linear-gradient(135deg,#f6cd62,#c98d22);color:#2a1a02}
  #exDlg .ex-yes{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.18)}
  #exDlg button:active{transform:scale(.96)}
  #upGate{position:fixed;inset:0;z-index:99999;background:#040107 url(splash.jpg) center/cover no-repeat;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0 24px calc(env(safe-area-inset-bottom,0px) + 9%);touch-action:none;overscroll-behavior:contain}
  #upGate::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(4,1,7,.55),rgba(4,1,7,0) 28%,rgba(4,1,7,0) 62%,rgba(4,1,7,.88))}
  #upGate>*{position:relative}
  #upGate .ug-t{position:absolute;top:10.5%;left:0;right:0;text-align:center;font:800 40px/1.25 "Aref Ruqaa",Cairo,sans-serif;background:linear-gradient(180deg,#fff7d9,#f6cd62 52%,#b9852a);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 12px rgba(0,0,0,.75))}
  #upGate h2{margin:0 0 6px;font:800 21px/1.3 Cairo,sans-serif;color:#fff;text-align:center}
  #upGate p{margin:0 0 16px;font:600 13.5px/1.7 Cairo,sans-serif;color:rgba(255,255,255,.78);text-align:center;max-width:300px}
  #upGate button{width:min(100%,320px);height:54px;border-radius:18px;border:0;font:800 17px Cairo,sans-serif;color:#2a1a02;background:linear-gradient(135deg,#ffe28a,#f0b43c 55%,#c98d22);box-shadow:0 10px 30px rgba(240,180,60,.35),0 0 0 1px rgba(255,255,255,.25) inset;cursor:pointer;animation:ugPulse 1.8s ease-in-out infinite}
  @keyframes ugPulse{50%{transform:scale(1.03);box-shadow:0 14px 38px rgba(240,180,60,.5),0 0 0 1px rgba(255,255,255,.3) inset}}`;
  document.head.appendChild(css);

  /* ---------- مكدّس التنقل ---------- */
  const stack = []; let navBack = false;
  const curV = () => { const v = document.querySelector('.view.on'); return v ? v.id.slice(2) : 'home'; };
  function hook() {
    const g = window.go; if (typeof g !== 'function' || g.__bk) return;
    const w = function (name) { const r = g.apply(this, arguments); try { const c = curV(); if (!navBack && c && stack[stack.length - 1] !== c) { stack.push(c); if (stack.length > 40) stack.shift(); } } catch (e) { } return r; };
    w.__bk = 1; window.go = w; try { stack.push(curV()); } catch (e) { }
  }
  hook(); setTimeout(hook, 500); setTimeout(hook, 2500);

  /* ---------- إغلاق أي نافذة مفتوحة ---------- */
  const OV = ['cmModal', 'fdSheet', 'frSheet', 'pkSheet', 'pmSheet', 'kSheet', 'kWr', 'kWb', 'kaPick', 'kMenu', 'botSet', 'botSheet', 'spView', 'stView', 'fpView', 'kaView', 'fdViewer', 'cmPlayer', 'rmJoin', 'kNote', 'cmChg', 'q2Menu', 'q2Sh', 'q2Pol', 'q2Pg'];
  const CLS = '[data-close],[data-x],.x,.close,.cl,[aria-label="إغلاق"],[aria-label="رجوع"],#cpBack,.fs-bg,.cmm-bg';
  function closeOverlay() {
    const g = $$('gModal'); if (g && g.classList.contains('on')) { try { if (!(g.className.includes('name') && window.plGet && !plGet().name)) { window.gClose && gClose(); return true; } } catch (e) { } }
    const lb = $$('lightbox'); if (lb && lb.classList.contains('on')) { try { closeLightbox(); } catch (e) { lb.click(); } return true; }
    const st = $$('stage'); if (st && st.classList.contains('on')) { try { stopCelebration(); } catch (e) { } return true; }
    if ($$('clScr')) { try { callUI.back(); } catch (e) { } return true; }
    const cp = $$('clPerm'); if (cp) { cp.click(); return true; }
    const kc = $$('kCmd'); if (kc) { const kb = $$('kCmdBtn'); if (kb) kb.click(); return true; }
    const kw = $$('kWrite'); if (kw) { kw.remove(); return true; }
    const ks = $$('kSheet'); if (ks && ks.classList.contains('on')) { ks.classList.remove('on'); return true; }
    let top = null, ti = -1;
    OV.forEach(id => { const e = $$(id); if (e && e.isConnected && e.id !== 'kSheet' && getComputedStyle(e).display !== 'none') { const ix = [...document.body.children].indexOf(e); if (ix >= ti) { top = e; ti = ix; } } });
    if (!top) return false;
    if (top.id === 'cmPlayer') {
      const mx = $$('rmMix'); if (mx) { mx.remove(); return true; }
      const tb = $$('rmTb'); if (tb) { tb.remove(); return true; }
      const bx = top.querySelector('.cp-box');   // وضع التكبير: الرجوع يصغّر الشاشة فقط ولا يخرج من الفيلم
      if (bx && (bx.classList.contains('ls-on') || document.fullscreenElement)) { if (bx.classList.contains('ls-on') && window.fdLandscape) { try { window.fdLandscape(bx); } catch (e) { } } else { try { document.exitFullscreen(); } catch (e) { } } return true; }
      const b = $$('cpBack'); if (b) { b.click(); return true; }
    }
    const b = top.querySelector(CLS);
    if (b) b.click();
    setTimeout(() => { if (top.isConnected && top.id !== 'kSheet') { try { top.remove(); } catch (e) { } document.body.classList.remove('fd-open', 'fp-open', 'cm-playing', 'ls-lock'); } }, 120);
    return true;
  }

  /* ---------- نافذة الخروج ---------- */
  function exitDlg() {
    if ($$('exDlg')) return;
    const d = document.createElement('div'); d.id = 'exDlg';
    d.innerHTML = '<div class="ex-box"><div class="ex-ic">👋</div><h3>الخروج من التطبيق؟</h3><p>هل تريد الخروج من «قمران» الآن؟</p><div class="ex-b"><button type="button" class="ex-yes" data-ex="1">خروج</button><button type="button" class="ex-no" data-ex="0">إلغاء</button></div></div>';
    document.body.appendChild(d); requestAnimationFrame(() => d.classList.add('on'));
    d.addEventListener('click', e => { const b = e.target.closest('[data-ex]'); if (b) { if (b.dataset.ex === '1') quit(); else closeDlg(); } else if (e.target === d) closeDlg(); });
  }
  function closeDlg() { const d = $$('exDlg'); if (!d) return false; d.classList.remove('on'); setTimeout(() => d.remove(), 200); return true; }
  function quit() { try { CAP.Plugins.App.exitApp(); } catch (e) { try { history.go(-history.length); } catch (x) { } } }

  /* ---------- زر الرجوع ---------- */
  let last = 0;
  function onBack() {
    if ($$('upGate')) { const now = Date.now(); if (now - last < 600) exitDlg(); last = now; return; }
    if (closeDlg()) { last = 0; return; }
    const now = Date.now(), quick = now - last < 650; last = now;
    if (quick) { exitDlg(); return; }
    if (closeOverlay()) return;
    let c = curV();
    while (stack.length && stack[stack.length - 1] === c) stack.pop();
    let prev = stack.pop();
    if (!prev || prev === c) prev = c === 'home' ? null : (window.SUBS && SUBS.includes(c) ? 'more' : 'home');
    if (prev) { navBack = true; try { go(prev); } finally { navBack = false; } try { if (stack[stack.length - 1] !== prev) stack.push(prev); } catch (e) { } return; }
    try { toast('اضغط رجوع مرتين بسرعة للخروج'); } catch (e) { }
  }
  window.hekayaBack = onBack;
  if (NATIVE) {
    const reg = () => { try { const A = CAP.Plugins && CAP.Plugins.App; if (!A || !A.addListener) return false; A.addListener('backButton', onBack); return true; } catch (e) { return false; } };
    if (!reg()) { let n = 0; const t = setInterval(() => { if (reg() || ++n > 20) clearInterval(t); }, 500); }
  }

  /* ---------- شاشة التحديث الإجباري ---------- */
  async function checkVer() {
    if (!NATIVE || $$('upGate')) return;
    try {
      const r = await fetch('/api/appver?b=' + VER, { cache: 'no-store' }); if (!r.ok) return; const j = await r.json();
      if (j && j.need) showGate(j.link || '');
    } catch (e) { }
  }
  function showGate(link) {
    if ($$('upGate')) return;
    const g = document.createElement('div'); g.id = 'upGate';
    g.innerHTML = '<div class="ug-t">قمران</div><h2>يلزم تحديث التطبيق</h2><p>صدر إصدار جديد فيه تحسينات مهمة. اضغط الزر لتنزيل التحديث وتثبيته.</p><button type="button" id="ugGo">حدّث الآن</button>';
    document.body.appendChild(g);
    $$('ugGo').onclick = async () => {
      if (!link) return;
      try { const Br = CAP.Plugins && CAP.Plugins.Browser; if (Br && Br.open) { await Br.open({ url: link }); return; } } catch (e) { }
      try { const u = new URL(link); location.href = 'intent://' + u.host + u.pathname + '#Intent;scheme=https;action=android.intent.action.VIEW;end'; return; } catch (e) { }
      let w = null; try { w = window.open(link, '_blank'); } catch (e) { } if (!w) location.href = link;
    };
    ['touchmove', 'wheel'].forEach(ev => g.addEventListener(ev, e => e.preventDefault(), { passive: false }));
  }
  if (NATIVE) { setTimeout(checkVer, 1200); document.addEventListener('visibilitychange', () => { if (!document.hidden) checkVer(); }); setInterval(checkVer, 300000); }

  /* إخفاء شاشة البداية الأصلية فور جاهزية الواجهة */
  if (NATIVE) { const hide = () => { try { CAP.Plugins.SplashScreen.hide({ fadeOutDuration: 250 }); } catch (e) { } }; setTimeout(hide, 900); setTimeout(hide, 2600); window.addEventListener('load', () => setTimeout(hide, 400)); }
})();
