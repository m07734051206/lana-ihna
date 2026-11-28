/* q7.js — ثيمات التطبيق (حفظ + تطبيق مبكر + منتقي بمعاينات مرسومة) */
(function () {
  'use strict';
  const KEY = 'qamran_qt';
  const LIST = [
    ['default', 'الافتراضي', 'الشكل الحالي للتطبيق'],
    ['royal', 'ذهبي ملكي', 'ذهب لامع وحواف معدنية فاخرة'],
    ['blackgold', 'أسود وذهب', 'أسود عميق وخطوط ذهبية حادة'],
    ['neon', 'بنفسجي نيون', 'توهّج نيون وشبكة مضيئة'],
    ['ocean', 'أزرق محيط', 'تدرجات بحرية وبطاقات دائرية'],
    ['pink', 'وردي لامع', 'سطح لامع كالزجاج المصقول'],
    ['emerald', 'أخضر زمردي', 'زمرد داكن وحواف مشطوفة'],
    ['fire', 'ناري', 'جمر متوهّج وزوايا حادة'],
    ['ice', 'جليدي زجاجي', 'زجاج مصنفر شفاف وبريق جليد'],
    ['rosegold', 'ذهب وردي', 'نعومة معدنية دافئة']
  ];
  const IDS = LIST.map(x => x[0]);
  const META = { royal: '#0d0804', blackgold: '#000000', neon: '#07031a', ocean: '#031325', pink: '#1a0510', emerald: '#02100b', fire: '#0e0300', ice: '#030b14', rosegold: '#12070a' };
  const root = document.documentElement;

  function get() { try { const v = localStorage.getItem(KEY); return IDS.includes(v) && v !== 'default' ? v : ''; } catch (e) { return ''; } }
  function paint(id) {
    if (id && id !== 'default') root.setAttribute('data-qt', id); else root.removeAttribute('data-qt');
    try { const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', META[id] || '#09050e'); } catch (e) { }
  }
  function set(id) {
    if (!IDS.includes(id)) id = 'default';
    try { if (id === 'default') localStorage.removeItem(KEY); else localStorage.setItem(KEY, id); } catch (e) { }
    paint(id);
    document.querySelectorAll('.qtc').forEach(b => { const on = b.dataset.qt === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    try { window.dispatchEvent(new CustomEvent('qt:change', { detail: id })); } catch (e) { }
  }
  paint(get()); /* يُطبَّق فوراً وقبل أول رسم */

  const prev = id => `<span class="qtp" data-qtk="${id}" aria-hidden="true"><span class="qtp-top"></span><span class="qtp-card"><i></i><i></i></span><span class="qtp-btn"></span><span class="qtp-nav"><i></i><i class="on"></i><i></i><i></i></span></span>`;
  const grid = cur => `<div class="qt-grid" role="group" aria-label="ثيمات التطبيق">${LIST.map(t => `<button type="button" class="qtc${t[0] === cur ? ' on' : ''}" data-qt="${t[0]}" aria-pressed="${t[0] === cur}">${prev(t[0])}<b>${t[1]}</b><small>${t[2]}</small></button>`).join('')}</div>`;

  function open() {
    const old = document.getElementById('q2Sh'); if (old) old.remove();
    const d = document.createElement('div'); d.id = 'q2Sh'; d.className = 'q2-ov q2-sh qt-sheet';
    d.innerHTML = `<div class="q2-bg" data-close></div><div class="q2-sheet tall"><div class="q2-grab"></div><h3>🖼 ثيمات التطبيق</h3><p class="q2-sub">تغيّر شكل التطبيق كله: البطاقات والأزرار والشريط السفلي والخلفيات. تُحفظ تلقائياً.</p>${grid(get() || 'default')}<p class="qt-note">«الافتراضي» يعيد الشكل الأصلي وألوان «الثيمات» العادية.</p></div>`;
    document.body.appendChild(d); requestAnimationFrame(() => d.classList.add('on'));
    const close = () => { d.classList.remove('on'); setTimeout(() => d.remove(), 260); };
    d.querySelector('.q2-bg').onclick = close;
    d.addEventListener('click', e => { const b = e.target.closest('.qtc'); if (b) set(b.dataset.qt); });
  }

  window.q7 = { open, set, get, list: LIST };
})();
