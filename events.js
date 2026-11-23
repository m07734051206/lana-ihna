/* ===================== المناسبات العامة (دينية · وطنية · عالمية) — تُحسب من التاريخ الحالي ===================== */
(function () {
  'use strict';
  const $$ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const base = $$('v-more'); if (!base || $$('v-events')) return;
  const s = document.createElement('section'); s.className = 'view'; s.id = 'v-events';
  s.innerHTML = `<div class="page-head"><div><h2 class="gold">المناسبات</h2><p>مناسبات حقيقية قادمة</p></div><button type="button" class="btn ghost sm" data-go="more" aria-label="رجوع"><svg class="i"><use href="#i-back"/></svg></button></div><div class="wx-gv" id="evF"></div><div id="evBody"></div>`;
  base.parentNode.insertBefore(s, base.nextSibling);
  /* هجري (أم القرى) */
  let hf = null; try { hf = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' }); } catch (e) { }
  const hij = d => { if (!hf) return null; const o = {}; hf.formatToParts(d).forEach(p => { if (p.type === 'day' || p.type === 'month' || p.type === 'year') o[p.type] = parseInt(p.value, 10); }); return o; };
  const HM = ['', 'محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
  const MN = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'], DN = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const HJ = [[1, 1, '🌙', 'رأس السنة الهجرية', 'dn'], [10, 1, '🕯', 'يوم عاشوراء', 'dn'], [20, 2, '🚶', 'زيارة الأربعين', 'dn'], [12, 3, '🌟', 'المولد النبوي الشريف', 'dn'], [15, 8, '✨', 'ليلة النصف من شعبان', 'dn'], [1, 9, '🌙', 'بداية شهر رمضان المبارك', 'dn'], [1, 10, '🎉', 'عيد الفطر المبارك', 'dn'], [9, 12, '🕋', 'يوم عرفة', 'dn'], [10, 12, '🐑', 'عيد الأضحى المبارك', 'dn'], [18, 12, '💚', 'عيد الغدير', 'dn']];
  const FX = [[1, 1, '🎆', 'رأس السنة الميلادية', 'gl'], [6, 1, '🎖', 'عيد الجيش العراقي', 'wt'], [14, 2, '❤️', 'عيد الحب', 'gl'], [8, 3, '👩', 'اليوم العالمي للمرأة', 'gl'], [21, 3, '🌸', 'عيد الأم · عيد النوروز', 'wt'], [1, 5, '🛠', 'عيد العمال', 'gl'], [14, 7, '🇮🇶', 'ذكرى ثورة 14 تموز', 'wt'], [3, 10, '🇮🇶', 'عيد الاستقلال العراقي', 'wt'], [20, 11, '🧒', 'يوم الطفل العالمي', 'gl'], [18, 12, '🔤', 'اليوم العالمي للغة العربية', 'gl'], [25, 12, '🎄', 'عيد الميلاد المجيد', 'gl']];
  const thirdSun = (y, m) => { const d = new Date(y, m, 1); const off = (7 - d.getDay()) % 7; return new Date(y, m, 1 + off + 14); };
  function build() {
    const t0 = new Date(); t0.setHours(0, 0, 0, 0); const out = [], end = new Date(t0.getTime() + 400 * 864e5);
    for (let d = new Date(t0); d <= end; d = new Date(d.getTime() + 864e5)) {
      const h = hij(new Date(d.getTime() + 12 * 36e5)); if (!h) break;
      for (const [hd, hm, ic, n, k] of HJ) if (h.day === hd && h.month === hm) out.push({ d: new Date(d), ic, n, k, h: hd + ' ' + HM[hm], approx: true });
    }
    for (let y = t0.getFullYear(); y <= t0.getFullYear() + 1; y++) {
      for (const [dd, mm, ic, n, k] of FX) { const d = new Date(y, mm - 1, dd); if (d >= t0 && d <= end) out.push({ d, ic, n, k }); }
      const fd = thirdSun(y, 5); if (fd >= t0 && fd <= end) out.push({ d: fd, ic: '👨', n: 'عيد الأب', k: 'gl' });
    }
    return out.sort((a, b) => a.d - b.d);
  }
  const K = { all: 'الكل', dn: '🕌 دينية', wt: '🇮🇶 وطنية', gl: '🌍 عالمية' }; let F = 'all', LIST = [];
  const left = d => Math.round((d - (() => { const x = new Date(); x.setHours(0, 0, 0, 0); return x; })()) / 864e5);
  const fmt = d => DN[d.getDay()] + ' ' + d.getDate() + ' ' + MN[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : '');
  const lbl = n => n === 0 ? 'اليوم 🎉' : n === 1 ? 'غداً' : n === 2 ? 'بعد يومين' : n <= 10 ? 'بعد ' + n + ' أيام' : 'بعد ' + n + ' يوم';
  function paint() {
    $$('evF').innerHTML = Object.keys(K).map(k => `<button type="button" data-k="${k}" class="${F === k ? 'on' : ''}">${K[k]}</button>`).join('');
    const L = LIST.filter(x => F === 'all' || x.k === F); if (!L.length) { $$('evBody').innerHTML = '<div class="fd-empty">لا توجد مناسبات في هذا التصنيف.</div>'; return; }
    const f = L[0], n = left(f.d);
    $$('evBody').innerHTML = `<div class="glass ev-hero"><span class="ev-ic">${f.ic}</span><small>المناسبة القادمة</small><h3>${esc(f.n)}</h3><div class="ev-n"><b>${n}</b><span>${n === 0 ? 'اليوم!' : n === 1 ? 'يوم واحد' : 'يوم'}</span></div><p>${fmt(f.d)}${f.h ? ' · ' + f.h + ' هـ' : ''}</p>${f.approx ? '<em>التاريخ الهجري تقريبي وقد يختلف يوماً حسب رؤية الهلال.</em>' : ''}</div>
      <div class="more-sec"><h3>القادمة بعدها</h3></div>` + L.slice(1, 30).map(x => { const m = left(x.d); return `<div class="ev-row ${x.k}"><span class="ev-i">${x.ic}</span><span class="ev-t"><b>${esc(x.n)}</b><small>${fmt(x.d)}${x.h ? ' · ' + x.h + ' هـ' : ''}</small></span><span class="ev-l${m <= 7 ? ' near' : ''}">${lbl(m)}</span></div>`; }).join('');
  }
  $$('evF').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { F = b.dataset.k; paint(); } });
  window.eventsPage = { open() { LIST = build(); paint(); }, list() { return build(); } };
})();
