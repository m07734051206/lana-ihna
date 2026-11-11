/* ===================== بدء ===================== */
applyCfg();
go('home');
// رجعنا من إعادة تحميل بعد جلب بيانات السيرفر: ندخل مباشرة (مرة واحدة فقط)
(function () {
  let resume = false;
  try { resume = sessionStorage.getItem('lana_resume') === '1'; sessionStorage.removeItem('lana_resume'); } catch (e) {}
  if (resume && getToken()) { document.body.classList.add('in'); go('home'); petals.sync(); }
})();

/* وضع خفيف تلقائي: لو الجهاز بطيء (أقل من ~38 إطار/ثانية) نوقف التمويه والحركات اللانهائية */
(function () {
  const KEY = 'lana_lite';
  let lite = false; try { lite = localStorage.getItem(KEY) === '1'; } catch (e) {}
  const apply = on => { document.body.classList.toggle('lite', on); if (on) document.body.classList.remove('fx'); };
  if (lite) apply(true);
  let tries = 0;
  function probe() {
    if (!document.body.classList.contains('in') || document.hidden) { if (tries++ < 20) setTimeout(probe, 3000); return; }
    let n = 0; const t0 = performance.now();
    (function f() { n++; const t = performance.now(); if (t - t0 < 2500) return requestAnimationFrame(f);
      const fps = n / ((t - t0) / 1000);
      if (fps < 38 && !document.body.classList.contains('lite')) { apply(true); try { localStorage.setItem(KEY, '1'); } catch (e) {} }
      else if (fps >= 55 && lite) { /* جهاز قوي بوضع خفيف: نتركه كما هو لتفادي التذبذب */ }
    })();
  }
  setTimeout(probe, 6000);
  window.lanaLite = { on: () => { apply(true); try { localStorage.setItem(KEY, '1'); } catch (e) {} }, off: () => { apply(false); document.body.classList.add('fx'); try { localStorage.removeItem(KEY); } catch (e) {} } };
})();
