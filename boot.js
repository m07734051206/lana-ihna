/* ===================== بدء ===================== */
applyCfg();
go('home');
// رجعنا من إعادة تحميل بعد جلب بيانات السيرفر: ندخل مباشرة (مرة واحدة فقط)
(function () {
  let resume = false;
  try { resume = sessionStorage.getItem('lana_resume') === '1'; sessionStorage.removeItem('lana_resume'); } catch (e) {}
  if (resume && getToken()) { document.body.classList.add('in'); go('home'); petals.sync(); }
})();
