/* ===================== منع النسخ والتحديد ===================== */
const isField = t => t && t.closest && t.closest('input,textarea,[contenteditable="true"]');
['selectstart', 'copy', 'cut', 'contextmenu', 'dragstart'].forEach(ev => document.addEventListener(ev, e => { if (!isField(e.target)) e.preventDefault(); }, true));

/* ===================== زر الرجوع: لا يخرج من التطبيق ===================== */
(function () {
  const parentOf = v => SUBS.includes(v) ? 'more' : 'home';
  const cur = () => { const v = document.querySelector('.view.on'); return v ? v.id.slice(2) : 'home'; };
  try { history.replaceState({ base: 1 }, ''); } catch (e) {}
  /* نضيف مدخل التطبيق عند أول لمسة حقيقية (المتصفح يتجاهل المداخل المضافة بلا تفاعل) */
  let armed = false;
  const arm = () => { if (armed) return; armed = true; try { history.pushState({ app: 1 }, ''); } catch (e) {} };
  ['touchend', 'click', 'keydown'].forEach(ev => addEventListener(ev, arm, { passive: true }));
  let restoring = false;
  addEventListener('popstate', e => {
    if (restoring) { restoring = false; return; }
    const atBase = !e.state || e.state.base;
    if (atBase && armed) { restoring = true; try { history.go(1); } catch (x) { restoring = false; } } /* نرجع لمدخل التطبيق بدل الخروج */
    if (!isIn()) return;
    if ($('gModal').classList.contains('on')) { if (!($('gModal').className.includes('name') && !plGet().name)) gClose(); return; }
    if ($('lightbox').classList.contains('on')) { closeLightbox(); return; }
    if ($('stage').classList.contains('on')) { stopCelebration(); return; }
    const v = cur();
    if (v !== 'home') go(parentOf(v));
  });
})();
