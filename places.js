/* ===================== مدينتي + الطقس المشترك بين الأصدقاء + بوابة الموقع ===================== */
(function () {
  'use strict';
  const $$ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const me = () => { try { return people.me() || {}; } catch (e) { return {}; } };
  const legacy = () => { const i = me().id; return i === 'm1' || i === 'g1'; };
  const isIn = () => document.body.classList.contains('in') && !!getToken();
  async function saveLoc(w) {
    const r = await fetch('/api/profile', { method: 'POST', headers: { authorization: 'Bearer ' + getToken(), 'content-type': 'application/json' }, body: JSON.stringify({ wloc: w }) });
    let j = null; try { j = await r.json(); } catch (e) { } if (r.ok && j && j.me) { people.setMe(j.me); return true; } return false;
  }
  async function geoSearch(q) { try { const r = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=6&language=ar&name=' + encodeURIComponent(q)); const j = await r.json(); return (j.results || []).map(x => ({ n: x.name + (x.admin1 && x.admin1 !== x.name ? '، ' + x.admin1 : '') + (x.country ? ' · ' + x.country : ''), short: x.name, lat: x.latitude, lon: x.longitude })); } catch (e) { return null; } }

  function pick(required) {
    const old = $$('locPick'); if (old) old.remove();
    const d = document.createElement('div'); d.id = 'locPick'; if (required) d.className = 'req';
    d.innerHTML = `<div class="lp-bg"></div><div class="lp-box glass"><div class="lp-ico">🌍</div><h3>${required ? 'حدّد مدينتك' : 'مدينتي'}</h3><p class="lp-p">تُستخدم لعرض الطقس بينك وبين أصدقائك. نحفظ اسم المدينة فقط بدقة تقريبية، وليس موقعك الدقيق، ولا نتتبّع تحركاتك.</p>
      <button type="button" class="btn" id="lpGeo">📍 استخدم موقعي الحالي</button>
      <div class="lp-or">اختر مدينتك</div><div class="lp-grid" id="lpGrid">${(window.IQ_GOV || []).map(g => `<button type="button" data-lg="${g[0]}">${esc(g[1])}</button>`).join('')}</div><div class="lp-or">أو ابحث عن مدينة أخرى</div><form id="lpForm"><input id="lpQ" placeholder="مثلاً: بغداد" autocomplete="off"><button type="submit">🔎</button></form>
      <div id="lpRes" class="lp-res"></div><div class="lp-err" id="lpErr"></div>${required ? '' : '<button type="button" class="btn ghost" id="lpX">إغلاق</button>'}</div>`;
    document.body.appendChild(d); if (required) document.body.classList.add('pfopen');
    const done = async w => { const ok = await saveLoc(w); if (ok) { d.remove(); document.body.classList.remove('pfopen'); toast('تم حفظ مدينتك ✅'); wxRefresh(); } else $$('lpErr').textContent = 'تعذّر الحفظ، حاول مرة أخرى.'; };
    $$('lpForm').onsubmit = async e => { e.preventDefault(); const q = $$('lpQ').value.trim(); if (q.length < 2) return; $$('lpRes').innerHTML = '<small>جارِ البحث…</small>'; const r = await geoSearch(q); if (!r) { $$('lpRes').innerHTML = '<small>تعذّر البحث، تحقق من الإنترنت.</small>'; return; } $$('lpRes').innerHTML = r.length ? r.map((x, i) => `<button type="button" data-i="${i}">${esc(x.n)}</button>`).join('') : '<small>لا نتائج</small>'; $$('lpRes').onclick = ev => { const b = ev.target.closest('[data-i]'); if (b) { const x = r[b.dataset.i]; done({ n: x.short, lat: x.lat, lon: x.lon }); } }; };
    $$('lpGeo').onclick = () => {
      if (!navigator.geolocation) { $$('lpErr').textContent = 'الجهاز لا يدعم تحديد الموقع، ابحث عن مدينتك.'; return; }
      $$('lpErr').textContent = 'جارِ تحديد الموقع…';
      navigator.geolocation.getCurrentPosition(p => { $$('lpErr').textContent = ''; const nm = prompt('اكتب اسم مدينتك', 'موقعي'); if (!nm || !nm.trim()) return; done({ n: nm.trim(), lat: p.coords.latitude, lon: p.coords.longitude }); }, () => { $$('lpErr').textContent = 'لم يُسمح بالموقع. اسمح به من إعدادات الجهاز أو ابحث عن مدينتك يدوياً.'; }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
    };
    $$('lpGrid').onclick = e => { const b = e.target.closest('[data-lg]'); if (!b) return; const g = (window.IQ_GOV || []).find(x => x[0] === b.dataset.lg); if (g) done({ n: g[1], lat: g[2], lon: g[3] }); };
    const x = $$('lpX'); if (x) x.onclick = () => d.remove();
  }

  /* ---- بناء قائمة المدن للطقس ---- */
  function wxRebuild() {
    if (typeof WX_CITIES === 'undefined') return;
    const m = me(), fr = (window.friends && friends.list()) || [];
    let list;
    if (legacy() && !m.wloc && !fr.some(f => f.wloc)) list = [['bg', 'بغداد', 33.31, 44.36], ['nj', 'النجف', 32.00, 44.34]];
    else { list = []; if (m.wloc) list.push(['me', m.wloc.n, m.wloc.lat, m.wloc.lon]); fr.forEach(f => { if (f.wloc) list.push(['f' + f.id, f.wloc.n + ' · ' + f.name, f.wloc.lat, f.wloc.lon]); }); }
    const sig = JSON.stringify(list); if (sig === wxRebuild.sig) return; wxRebuild.sig = sig;
    WX_CITIES.splice(0, WX_CITIES.length, ...list);
    if (!list.find(c => c[0] === wxCity)) wxCity = list[0] ? list[0][0] : 'bg';
    wxData = null; wxRefresh();
  }
  async function wxRefresh() { try { if (WX_CITIES.length) await loadWx(true); renderWeather(); if (typeof paintHome === 'function') { } } catch (e) { } }

  /* ---- بوابة الموقع: تظهر عند كل دخول حتى تُحدَّد المدينة ---- */
  function gate() {
    if (!isIn() || legacy()) return; const m = me(); if (!m.id || !m.done || $$('pfSetup') || $$('ntGate') || $$('locPick')) return; if (m.wloc) return;
    pick(true);
  }
  setInterval(() => { try { gate(); wxRebuild(); } catch (e) { } }, 3000);
  document.addEventListener('click', e => { if (e.target.closest('[data-wxset]')) pick(false); });
  const _rw = window.renderWeather;
  window.renderWeather = function () {
    _rw(); const el = $$('wx'); if (!el || legacy()) return;
    if (!WX_CITIES.length) { el.className = 'glass wx'; el.innerHTML = '<div class="wx-head"><b>الطقس</b></div><div class="wx-empty">حدّد مدينتك ليظهر الطقس 🌤️<br><button type="button" class="btn sm" data-wxset style="margin-top:10px">📍 تحديد مدينتي</button></div>'; return; }
    const only = WX_CITIES.length < 2; el.insertAdjacentHTML('beforeend', `<div class="wx-foot">${only ? '<small>أضف صديقاً وسيظهر طقس مدينته هنا بجانب مدينتك 💞</small>' : ''}<button type="button" class="wx-chg" data-wxset>📍 تغيير مدينتي</button></div>`);
  };
  window.places = { pick, wxRebuild };
})();
