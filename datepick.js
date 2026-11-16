/* منتقي تواريخ رقمي: يوم / شهر / سنة بدل منتقي المتصفح، يعمل مع كل input[type=date] تلقائياً */
(function () {
  'use strict';
  const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  const pad = n => String(n).padStart(2, '0');
  function upgrade(inp) {
    if (inp._dp) return; inp._dp = 1;
    const y0 = new Date().getFullYear();
    const minY = inp.min ? +inp.min.slice(0, 4) : 1920, maxY = inp.max ? +inp.max.slice(0, 4) : (/birth/i.test(inp.id) ? y0 : y0 + 10);
    const wrap = document.createElement('div'); wrap.className = 'dp'; wrap.dir = 'ltr';
    const mk = (cls, ph, from, to, desc2) => { const s = document.createElement('select'); s.className = cls; s.innerHTML = '<option value="">' + ph + '</option>'; const a = []; for (let i = from; i <= to; i++) a.push(i); if (desc2) a.reverse(); a.forEach(i => s.insertAdjacentHTML('beforeend', '<option value="' + i + '">' + i + '</option>')); return s; };
    const dd = mk('dp-d', 'يوم', 1, 31), mm = mk('dp-m', 'شهر', 1, 12), yy = mk('dp-y', 'سنة', minY, maxY, true);
    wrap.append(dd, mm, yy); inp.style.display = 'none'; inp.parentNode.insertBefore(wrap, inp.nextSibling);
    const get = () => desc.get.call(inp);
    const fromSel = () => {
      const y = +yy.value, m = +mm.value, d = +dd.value;
      if (y && m) { const max = new Date(y, m, 0).getDate(); [...dd.options].forEach(o => { if (o.value) o.hidden = +o.value > max; }); if (d > max) dd.value = String(max); }
      const dv = +dd.value; desc.set.call(inp, y && m && dv ? y + '-' + pad(m) + '-' + pad(dv) : '');
      inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true }));
    };
    const toSel = v => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v || ''); if (m) { yy.value = String(+m[1]); mm.value = String(+m[2]); dd.value = String(+m[3]); } else { yy.value = mm.value = dd.value = ''; } };
    [dd, mm, yy].forEach(s => s.addEventListener('change', fromSel));
    Object.defineProperty(inp, 'value', { get() { return get(); }, set(v) { desc.set.call(inp, v); toSel(v); }, configurable: true });
    toSel(get());
  }
  const scan = r => (r || document).querySelectorAll('input[type=date]').forEach(upgrade);
  new MutationObserver(ms => { for (const m of ms) m.addedNodes.forEach(n => { if (n.nodeType === 1) { if (n.matches && n.matches('input[type=date]')) upgrade(n); else if (n.querySelectorAll) scan(n); } }); }).observe(document.documentElement, { childList: true, subtree: true });
  scan();
})();
