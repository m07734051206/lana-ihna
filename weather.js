/* ===================== صفحة الطقس: اختر أي محافظة عراقية ===================== */
(function () {
  'use strict';
  const $$ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const GOV = [['bg', 'بغداد', 33.31, 44.37], ['bs', 'البصرة', 30.51, 47.78], ['nn', 'نينوى', 36.34, 43.13], ['ar', 'أربيل', 36.19, 44.01], ['su', 'السليمانية', 35.56, 45.43], ['dh', 'دهوك', 36.87, 42.99], ['kk', 'كركوك', 35.47, 44.39], ['an', 'الأنبار', 33.42, 43.30], ['dy', 'ديالى', 33.75, 44.62], ['sd', 'صلاح الدين', 34.60, 43.68], ['bb', 'بابل', 32.48, 44.42], ['kr', 'كربلاء', 32.62, 44.02], ['nj', 'النجف', 32.00, 44.34], ['qd', 'القادسية', 31.99, 44.93], ['wa', 'واسط', 32.51, 45.82], ['ms', 'ميسان', 31.84, 47.14], ['dq', 'ذي قار', 31.04, 46.26], ['mt', 'المثنى', 31.31, 45.28]];
  window.IQ_GOV = GOV;
  const WC = c => c === 0 ? ['☀️', 'صافٍ'] : c <= 2 ? ['🌤', 'غائم جزئياً'] : c === 3 ? ['☁️', 'غائم'] : c <= 48 ? ['🌫', 'ضباب'] : c <= 57 ? ['🌦', 'رذاذ'] : c <= 67 ? ['🌧', 'أمطار'] : c <= 77 ? ['❄️', 'ثلوج'] : c <= 82 ? ['🌧', 'زخات مطر'] : c <= 86 ? ['❄️', 'زخات ثلج'] : ['⛈', 'عاصفة رعدية'];
  const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const W = { sel: null, cache: {}, my: null };
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  const base = $$('v-more'); if (!base || $$('v-weather')) return;
  const s = document.createElement('section'); s.className = 'view'; s.id = 'v-weather';
  s.innerHTML = `<div class="page-head"><div><h2 class="gold">الطقس</h2><p>اختر المحافظة التي تريدها</p></div><button type="button" class="btn ghost sm" data-go="more" aria-label="رجوع"><svg class="i"><use href="#i-back"/></svg></button></div><div class="wx-gv" id="wxGv"></div><div id="wxBody"></div>`;
  base.parentNode.insertBefore(s, base.nextSibling);
  function mine() { try { const m = window.people && people.me && people.me(); if (m && m.wloc && m.wloc.lat) return ['me', '📍 ' + (m.wloc.n || 'مدينتي'), m.wloc.lat, m.wloc.lon]; } catch (e) { } return null; }
  function chips() {
    const m = mine(), list = (m ? [m] : []).concat(GOV);
    $$('wxGv').innerHTML = list.map(g => `<button type="button" data-g="${g[0]}" class="${W.sel === g[0] ? 'on' : ''}">${esc(g[1])}</button>`).join('');
    return list;
  }
  async function show(id) {
    W.sel = id; ls.set('wx_sel', id); const list = chips(), g = list.find(x => x[0] === id) || list[0]; if (!g) return;
    const gvE = $$('wxGv'), on = gvE.querySelector('.on'); if (on) { const t = on.offsetLeft - gvE.clientWidth / 2 + on.offsetWidth / 2; try { gvE.scrollTo({ left: Math.max(0, t), behavior: 'auto' }); } catch (e) { gvE.scrollLeft = t; } }
    const B = $$('wxBody'); B.innerHTML = '<div class="wx-sk"></div><div class="wx-sk s"></div>';
    let d = W.cache[g[0]]; if (!d || Date.now() - d.t > 600000) {
      try {
        const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${g[2]}&longitude=${g[3]}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto&forecast_days=6`);
        if (!r.ok) throw 0; d = { t: Date.now(), j: await r.json() }; W.cache[g[0]] = d;
      } catch (e) { B.innerHTML = '<div class="fd-empty">تعذّر تحميل الطقس. تأكد من الإنترنت ثم اضغط على المحافظة مرة ثانية.</div>'; return; }
    }
    if (W.sel !== id) return;
    const j = d.j, c = j.current, w = WC(c.weather_code), nowH = new Date().getHours();
    const hrs = []; const t0 = j.hourly.time; for (let i = 0; i < t0.length && hrs.length < 12; i++) { if (new Date(t0[i]) >= new Date(Date.now() - 36e5)) hrs.push(i); }
    const hh = i => { const h = new Date(t0[i]).getHours(); return (h % 12 || 12) + (h < 12 ? ' ص' : ' م'); };
    const tm = x => { const h = new Date(x); return (h.getHours() % 12 || 12) + ':' + String(h.getMinutes()).padStart(2, '0') + (h.getHours() < 12 ? ' ص' : ' م'); };
    const adv = c.temperature_2m >= 42 ? 'حرارة شديدة جداً، تجنّب الشمس واشرب ماء كثير.' : c.temperature_2m >= 35 ? 'الجو حار، خفّف الخروج وقت الظهيرة.' : c.temperature_2m <= 8 ? 'برد قارس، البس ثقيل.' : c.temperature_2m <= 15 ? 'الجو بارد، خذ جاكيت.' : [61, 63, 65, 80, 81, 82, 95, 96, 99].includes(c.weather_code) ? 'خذ مظلة معك.' : 'جو معتدل ومناسب للخروج.';
    B.innerHTML = `<div class="glass wx-hero"><div class="wx-city">${esc(g[1].replace('📍 ', ''))}</div><div class="wx-big"><span>${w[0]}</span><b>${Math.round(c.temperature_2m)}°</b></div><div class="wx-d">${w[1]} · الإحساس ${Math.round(c.apparent_temperature)}°</div><div class="wx-m"><span>💧 ${Math.round(c.relative_humidity_2m)}%</span><span>💨 ${Math.round(c.wind_speed_10m)} كم/س</span><span>🌅 ${tm(j.daily.sunrise[0])}</span><span>🌇 ${tm(j.daily.sunset[0])}</span></div><p class="wx-adv">${adv}</p></div>
      <div class="more-sec"><h3>الساعات القادمة</h3></div><div class="glass wx-hrs">${hrs.map(i => { const x = WC(j.hourly.weather_code[i]); return `<div><small>${hh(i)}</small><i>${x[0]}</i><b>${Math.round(j.hourly.temperature_2m[i])}°</b></div>`; }).join('')}</div>
      <div class="more-sec"><h3>الأيام القادمة</h3></div><div class="glass wx-days">${j.daily.time.map((t, i) => { const x = WC(j.daily.weather_code[i]); return `<div><span>${i === 0 ? 'اليوم' : DAYS[new Date(t).getDay()]}</span><i>${x[0]}</i><small>${x[1]}</small><b>${Math.round(j.daily.temperature_2m_max[i])}°<em>${Math.round(j.daily.temperature_2m_min[i])}°</em></b></div>`; }).join('')}</div>`;
  }
  $$('wxGv').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) show(b.dataset.g); });
  window.weatherPage = { open() { const m = mine(); show(W.sel && (W.sel !== 'me' || m) ? W.sel : (m ? 'me' : (ls.get('wx_sel') || 'bg'))); } };
})();
