/* ===================== بدء ===================== */
applyCfg();
go('home');
authBoot();

/* وضع خفيف تلقائي: لو الجهاز بطيء (أقل من ~38 إطار/ثانية) نوقف التمويه والحركات اللانهائية */
(function () {
  const KEY = 'lana_lite';
  let lite = false; try { lite = localStorage.getItem(KEY) === '1'; } catch (e) {}   /* كان الافتراضي «خفيف» دائماً فتتوقف كل الحركات بعد دورة واحدة */
  const apply = on => { document.body.classList.toggle('lite', on); if (on) document.body.classList.remove('fx'); };
  apply(lite);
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
  window.lanaLite = { on: () => { apply(true); try { localStorage.removeItem(KEY); } catch (e) {} }, off: () => { apply(false); document.body.classList.add('fx'); try { localStorage.setItem(KEY, '0'); } catch (e) {} } };
})();

/* تحديث تلقائي عند الرجوع للتطبيق */
(function () { let t = 0; const run = () => { if (document.hidden || Date.now() - t < 1500) return; t = Date.now(); [() => refresh(), () => MAIN.pull(), () => pollNotifs(), () => checkInc()].forEach(f => { try { f(); } catch (e) { } }); };
  addEventListener('pageshow', run); addEventListener('focus', run); addEventListener('online', run); document.addEventListener('visibilitychange', run); })();
