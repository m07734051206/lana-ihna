/* ===================== المناسبات (عيد الحب · سنة حبنا · الميلاد · شهريات · مخصّصة) ===================== */
const ORD = ['', 'الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة', 'التاسعة', 'العاشرة'];
const ordF = n => ORD[n] || ('رقم ' + n);
const ordM = n => ({1:'الأول',2:'الثاني',3:'الثالث',4:'الرابع',5:'الخامس',6:'السادس',7:'السابع',8:'الثامن',9:'التاسع',10:'العاشر'}[n] || ('رقم ' + n));
function arCount(n, one, two, few, many) { // مفرد / مثنى / 3-10 / 11+
  if (n === 1) return one; if (n === 2) return two; return n + ' ' + (n <= 10 ? few : many);
}
function sinceWords() {
  const e = elapsed(), y = Math.floor(e.months / 12), mo = e.months % 12, d = e.extra, parts = [];
  if (y) parts.push(arCount(y, 'سنة', 'سنتين', 'سنوات', 'سنة'));
  if (mo) parts.push(arCount(mo, 'شهر', 'شهرين', 'أشهر', 'شهر'));
  if (d || !parts.length) parts.push(arCount(d, 'يوم', 'يومين', 'أيام', 'يوم'));
  return parts.join(' و') + ' على حبنا';
}
const occCustom = () => store.get('occCustom', []);
function nextDate(m, d, from) { let x = new Date(from.getFullYear(), m - 1, d); if (x < from) x = new Date(from.getFullYear() + 1, m - 1, d); return x; }
function occList() {
  const t = today0(), L = [], e = elapsed();
  const NL = document.body.classList.contains('nolegacy');
  const push = o => { if (NL && ['ann', 'mon', 'val'].includes(o.kind)) return; L.push(Object.assign({ left: Math.round((o.date - t) / DAY), isDay: +o.date === +t }, o)); };
  // عيد الحب
  { const dt = nextDate(2, 14, t), n = dt.getFullYear() - START.getFullYear();
    push({ id: 'val', kind: 'val', icon: '💘', name: 'عيد الحب', date: dt, rgb: '255,95,140', span: 365, sub: `عيد الحب ${ordM(n)} وياج`, big: true }); }
  // سنة حبنا
  { const dt = nextDate(START.getMonth() + 1, START.getDate(), t), n = dt.getFullYear() - START.getFullYear();
    push({ id: 'ann', kind: 'ann', icon: '💍', name: 'سنة حبنا ' + ordF(n), date: dt, rgb: '244,200,110', span: 365, sub: `تكملون ${arCount(n, 'سنة', 'سنتين', 'سنوات', 'سنة')} على حبكم`, big: true }); }
  // الميلاد
  peopleList().forEach(([k, p]) => {
    const dt = nextDate(p.m, p.d, t), age = dt.getFullYear() - p.y;
    push({ id: 'bd' + k, kind: 'bd', icon: p.icon === '🎀' ? '🎂' : '🎁', name: 'عيد ميلاد ' + p.name, date: dt, rgb: p.gender === 'f' || k === 'g' ? '255,143,184' : '143,166,255', span: 365,
      sub: `${p.name} يكمل ${age} سنة`.replace('يكمل', p.gender === 'f' || k === 'g' ? 'تكمل' : 'يكمل'), go: 'bd', big: true });
  });
  // الشهرية
  { const mn = e.months + 1;
    if (mn % 12) push({ id: 'mon', kind: 'mon', icon: '🌙', name: 'الشهرية ' + mn, date: addMonths(START, mn), rgb: '201,160,255', span: 30, sub: `${mn} شهر على حبنا`, big: false }); }
  // مخصّصة
  occCustom().forEach(c => {
    let dt;
    if (c.yearly) dt = nextDate(c.m, c.d, t); else { dt = new Date(c.y, c.m - 1, c.d); if (dt < t) return; }
    push({ id: 'c' + c.id, kind: 'cus', cid: c.id, icon: c.icon || '⭐', name: c.name, date: dt, rgb: '120,220,200', span: 365, sub: c.yearly ? 'كل سنة' : 'مناسبة خاصة', big: true });
  });
  return L.sort((a, b) => a.date - b.date);
}
function leftParts(ms) {
  ms = Math.max(0, ms);
  return { d: Math.floor(ms / DAY), h: Math.floor(ms % DAY / 36e5), m: Math.floor(ms % 36e5 / 6e4), s: Math.floor(ms % 6e4 / 1e3) };
}
const dateShort = d => d.toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' });
let occKey = '';
function renderOccHome() {
  const L = occList(), hero = L.find(o => o.big) || L[0], rest = L.filter(o => o !== hero).slice(0, 3);
  const el = $('occ'); if (!el || !hero) return;
  occKey = dayKey(new Date());
  const pct = hero.isDay ? 100 : Math.max(2, Math.min(100, Math.round((1 - (hero.date - Date.now()) / (hero.span * DAY)) * 100)));
  el.className = 'glass occ2' + (hero.isDay ? ' isday' : hero.left <= 7 ? ' hot' : '');
  el.style.setProperty('--oc', hero.rgb);
  el.innerHTML = `
    ${hero.isDay ? '<div class="oc-conf" aria-hidden="true">' + Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 7.3 + 3) % 100}%;animation-delay:${(i % 7) * .35}s">${['💗', '✨', '🌸', '🎉'][i % 4]}</i>`).join('') + '</div>' : ''}
    <div class="oc-top">
      <div class="oc-ic"><span>${hero.icon}</span></div>
      <div class="oc-t"><small>المناسبة الجاية</small><b>${esc(hero.name)}</b><em>${dateShort(hero.date)}</em></div>
    </div>
    ${hero.isDay
      ? `<div class="oc-today gold">اليوم! كل عام وإنتِ بخير يا روحي 🎉</div>`
      : `<div class="oc-cd" id="ocCd">
          <div><b id="ocD">0</b><small>يوم</small></div><div><b id="ocH">0</b><small>ساعة</small></div>
          <div><b id="ocM">0</b><small>دقيقة</small></div><div><b id="ocS">0</b><small>ثانية</small></div></div>`}
    <div class="bar"><i style="width:${pct}%"></i></div>
    <div class="oc-sub">${esc(hero.sub)}</div>
    <div class="oc-since"><span>✦</span>${sinceWords()}<span>✦</span></div>
    ${rest.length ? `<div class="oc-next">${rest.map(o => `<div class="oc-row" style="--oc:${o.rgb}"><span class="r-ic">${o.icon}</span><span class="r-n">${esc(o.name)}</span><span class="r-d">${o.isDay ? 'اليوم 🎉' : o.left + ' يوم'}</span></div>`).join('')}</div>` : ''}
    <div class="oc-foot">${hero.go && hero.isDay ? `<button type="button" class="btn sm" data-go="${hero.go}">افتحي المفاجأة</button>` : ''}<button type="button" class="btn ghost sm" data-go="occ">كل مناسباتنا</button></div>`;
  el.removeAttribute('data-go'); el.removeAttribute('role'); el.style.cursor = '';
  tickOcc(hero);
}
let _hero = null;
function tickOcc(h) {
  if (h) _hero = h; if (!_hero || !$('ocD')) return;
  if (dayKey(new Date()) !== occKey) { renderOccHome(); return; }
  const p = leftParts(_hero.date - Date.now());
  $('ocD').textContent = p.d; $('ocH').textContent = p.h; $('ocM').textContent = p.m; $('ocS').textContent = p.s;
}
function renderOccPage() {
  const L = occList(), cust = occCustom();
  $('occAll').innerHTML = L.map(o => {
    const p = leftParts(o.date - Date.now());
    return `<div class="glass oc-item" style="--oc:${o.rgb}"><div class="oi-ic">${o.icon}</div>
      <div class="oi-t"><b>${esc(o.name)}</b><small>${dateShort(o.date)} · ${esc(o.sub)}</small></div>
      <div class="oi-n">${o.isDay ? '<b>🎉</b><small>اليوم</small>' : `<b>${o.left}</b><small>يوم${o.left <= 1 ? '' : ''}</small>`}</div>
      ${o.kind === 'cus' ? `<button type="button" class="oi-x" data-del="${o.cid}" aria-label="حذف"><svg class="i"><use href="#i-trash"/></svg></button>` : ''}</div>`;
  }).join('');
  $('ocSince').textContent = sinceWords();
}
$('occAll').addEventListener('click', e => {
  const b = e.target.closest('[data-del]'); if (!b) return;
  if (!confirm('تحذف هذي المناسبة؟')) return;
  store.set('occCustom', occCustom().filter(c => String(c.id) !== b.dataset.del)); renderOccPage(); toast('انحذفت');
});
$('ocForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('ocName').value.trim(), v = $('ocDate').value; if (!name || !v) { toast('اكتبي الاسم والتاريخ'); return; }
  const [y, m, d] = v.split('-').map(Number), list = occCustom();
  list.push({ id: Date.now(), name, icon: $('ocIcon').value, y, m, d, yearly: $('ocYearly').checked });
  store.set('occCustom', list); $('ocName').value = ''; renderOccPage(); toast('انضافت المناسبة 💗');
});
