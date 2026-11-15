/* ===================== الطقس (بغداد · النجف) ===================== */
const WX_CITIES = [['bg', 'بغداد', 33.31, 44.36], ['nj', 'النجف', 32.00, 44.34]];
const WXC = { 0: ['صافي', '☀️', '🌙'], 1: ['صافي غالباً', '🌤️', '🌙'], 2: ['غيوم متفرقة', '⛅', '☁️'], 3: ['غائم', '☁️', '☁️'], 45: ['ضباب', '🌫️', '🌫️'], 48: ['ضباب كثيف', '🌫️', '🌫️'],
  51: ['رذاذ خفيف', '🌦️', '🌧️'], 53: ['رذاذ', '🌦️', '🌧️'], 55: ['رذاذ كثيف', '🌧️', '🌧️'], 61: ['مطر خفيف', '🌦️', '🌧️'], 63: ['مطر', '🌧️', '🌧️'], 65: ['مطر غزير', '🌧️', '🌧️'],
  71: ['ثلج خفيف', '🌨️', '🌨️'], 73: ['ثلج', '🌨️', '🌨️'], 75: ['ثلج كثيف', '❄️', '❄️'], 80: ['زخات مطر', '🌦️', '🌧️'], 81: ['زخات مطر', '🌧️', '🌧️'], 82: ['زخات غزيرة', '⛈️', '⛈️'], 95: ['عاصفة رعدية', '⛈️', '⛈️'], 96: ['عاصفة وبَرَد', '⛈️', '⛈️'], 99: ['عاصفة وبَرَد', '⛈️', '⛈️'] };
function wxInfo(code, isDay) {
  let k = WXC[code]; if (!k) { const near = [66, 67].includes(code) ? 65 : [56, 57].includes(code) ? 55 : [77].includes(code) ? 71 : [85, 86].includes(code) ? 75 : 3; k = WXC[near]; }
  return { t: k[0], i: isDay ? k[1] : k[2] };
}
let wxData = store.get('wx2', null), wxBusy = false, wxCity = store.get('wxCity', 'bg');
async function loadWx(force) {
  if (!WX_CITIES.length) return wxData;
  if (!force && wxData && Date.now() - wxData.t < 20 * 60 * 1000) return wxData;
  if (wxBusy) return wxData; wxBusy = true;
  try {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 8000);
    const q = `latitude=${WX_CITIES.map(c => c[2]).join(',')}&longitude=${WX_CITIES.map(c => c[3]).join(',')}`
      + '&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,precipitation,is_day'
      + '&hourly=temperature_2m,precipitation_probability,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max'
      + '&timezone=auto&forecast_days=2&wind_speed_unit=kmh';
    const r = await fetch('https://api.open-meteo.com/v1/forecast?' + q, { signal: ctl.signal }); clearTimeout(to);
    const j = await r.json(), arr = Array.isArray(j) ? j : [j];
    const out = { t: Date.now(), c: {} };
    WX_CITIES.forEach((c, i) => {
      const d = arr[i]; if (!d || !d.current) return;
      const cu = d.current, h = d.hourly, di = h.time.findIndex(x => x >= cu.time.slice(0, 13)); const hrs = [];
      for (let n = 1; n <= 8 && di >= 0 && di + n < h.time.length; n++) { const x = di + n; hrs.push({ time: h.time[x], temp: Math.round(h.temperature_2m[x]), pop: h.precipitation_probability[x], code: h.weather_code[x], day: h.is_day[x] }); }
      out.c[c[0]] = { temp: Math.round(cu.temperature_2m), feel: Math.round(cu.apparent_temperature), hum: cu.relative_humidity_2m, code: cu.weather_code, wind: Math.round(cu.wind_speed_10m), rain: cu.precipitation, day: cu.is_day,
        max: Math.round(d.daily.temperature_2m_max[0]), min: Math.round(d.daily.temperature_2m_min[0]), pop: d.daily.precipitation_probability_max[0], uv: Math.round(d.daily.uv_index_max[0]),
        sr: d.daily.sunrise[0].slice(11, 16), ss: d.daily.sunset[0].slice(11, 16), hrs };
    });
    if (Object.keys(out.c).length) { wxData = out; store.set('wx2', out); }
  } catch (e) { /* بدون إنترنت: نبقي آخر بيانات */ }
  wxBusy = false; return wxData;
}
function wxAdvice(w) {
  if (w.pop >= 60 || w.rain > 0.2) return '☂️ احتمال مطر، خذ المظلة وانتبه من الزحمة';
  if (w.temp >= 42) return '🥵 حر شديد، لا تطلع وقت الظهر واشرب ماي كثير';
  if (w.temp >= 35) return '💧 الجو حار، خلّي ماي وياك وابقَ بالظل';
  if (w.temp <= 8) return '🧣 برد، البس ثقيل واشرب شي دافي';
  if (w.temp <= 15) return '🧥 جو بارد شوية، خذ جاكيت';
  if (w.wind >= 35) return '🌬️ رياح قوية، انتبه على نفسك';
  return '🌸 جو حلو، اطلع واستمتع بيومك';
}
const hr12 = s => new Date(s).toLocaleTimeString(LOC, { hour: 'numeric' });
const hm12 = s => { const [h, m] = s.split(':').map(Number); return new Date(2000, 0, 1, h, m).toLocaleTimeString(LOC, { hour: 'numeric', minute: '2-digit' }); };
function renderWeather() {
  const el = $('wx'); if (!el) return; const d = wxData;
  if (!d || !d.c[wxCity]) { el.className = 'glass wx'; el.innerHTML = `<div class="wx-head"><b>الطقس</b><small>بغداد · النجف</small></div><div class="wx-empty">${wxBusy || !d ? 'نجيب الطقس… 🌤️' : 'ما كدرت أجيب الطقس، تأكد من الإنترنت'}</div>`; return; }
  const w = d.c[wxCity], inf = wxInfo(w.code, w.day), kind = [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(w.code) ? 'rain' : w.code >= 3 && w.code < 50 ? 'cloud' : w.day ? 'day' : 'night';
  const ago = Math.max(0, Math.round((Date.now() - d.t) / 60000)), cn = WX_CITIES.find(c => c[0] === wxCity)[1];
  el.className = 'glass wx wx-' + kind;
  const tabs = WX_CITIES.map(([k, n]) => { const c = d.c[k]; if (!c) return ''; const i2 = wxInfo(c.code, c.day); return `<button type="button" class="wx-tab ${k === wxCity ? 'on' : ''}" data-city="${k}" aria-pressed="${k === wxCity}"><span class="t-i">${i2.i}</span><span class="t-n">${n}</span><b>${c.temp}°</b></button>`; }).join('');
  const stat = (i2, l, v, sm) => `<div class="wx-s"><span>${i2}</span><small>${l}</small><b>${v}</b>${sm ? `<em>${sm}</em>` : ''}</div>`;
  const fx = kind === 'rain' ? '<i class="cl"></i><i class="cl c2"></i>' + Array.from({ length: 18 }, (_, i) => `<i style="left:${(i * 5.6 + 2) % 100}%;animation-delay:-${(i % 8) * .13}s;animation-duration:${(.65 + (i % 5) * .08).toFixed(2)}s"></i>`).join('')
    : kind === 'night' ? '<i class="mn"></i>' + Array.from({ length: 16 }, (_, i) => `<i class="st" style="left:${(i * 7.1 + 3) % 100}%;top:${(i * 23) % 60}%;animation-delay:-${i % 5}s"></i>`).join('')
    : kind === 'day' ? '<i class="rays"></i><i class="sun"></i>' : '<i class="cl c1"></i><i class="cl c2"></i>';
  const pos = clamp((w.temp - w.min) / Math.max(1, w.max - w.min), 0, 1) * 100;
  const ts = w.hrs.map(h => h.temp), mn = Math.min(...ts), mx = Math.max(...ts);
  el.innerHTML = `
    <div class="wx-fx" aria-hidden="true">${fx}</div>
    <div class="wx-head"><b>${cn}</b><small>${ago < 1 ? 'محدّث الآن' : 'قبل ' + (ago < 60 ? ago + ' دقيقة' : Math.round(ago / 60) + ' ساعة')}</small></div>
    <div class="wx-tabs">${tabs}</div>
    <div class="wx-hero"><div class="wx-t"><b>${w.temp}<sup>°</sup></b><span>${inf.t}</span><small>تحسّه مثل ${w.feel}°</small></div><div class="wx-ico">${inf.i}</div></div>
    <div class="wx-range"><span>${w.min}°</span><div class="wx-rbar"><u style="left:${pos}%"></u></div><span>${w.max}°</span></div>
    <div class="wx-adv">${wxAdvice(w)}</div>
    ${w.hrs.length ? `<div class="wx-hrs">${w.hrs.map(h => `<div><small>${hr12(h.time)}</small><span>${wxInfo(h.code, h.day).i}</span><i style="height:${10 + (h.temp - mn) / Math.max(1, mx - mn) * 30}px"></i><b>${h.temp}°</b><em>${h.pop > 0 ? '💧' + h.pop + '%' : '&nbsp;'}</em></div>`).join('')}</div>` : ''}
    <div class="wx-grid">
      ${stat('💧', 'الرطوبة', w.hum + '%')}${stat('🌬️', 'الرياح', w.wind, 'كم/س')}${stat('☔', 'احتمال المطر', (w.pop ?? 0) + '%', w.rain > 0 ? w.rain + ' ملم' : '')}
      ${stat('☀️', 'الأشعة UV', w.uv, w.uv >= 8 ? 'عالية جداً' : w.uv >= 6 ? 'عالية' : w.uv >= 3 ? 'متوسطة' : 'منخفضة')}${stat('🌅', 'الشروق', hm12(w.sr))}${stat('🌇', 'الغروب', hm12(w.ss))}
    </div>`;
}
$('wx').addEventListener('click', e => { const b = e.target.closest('[data-city]'); if (!b) return; wxCity = b.dataset.city; store.set('wxCity', wxCity); tap(); renderWeather(); });
function refreshWeather() { renderWeather(); loadWx().then(() => { if ($('v-home').classList.contains('on')) renderWeather(); }); }
setInterval(() => { if (isIn() && $('v-home').classList.contains('on')) refreshWeather(); }, 10 * 60 * 1000);
/* ===================== المزيد ===================== */
function renderMore() {
  const p = plGet(), el = $('mGarden'); if (!el) return;
  el.innerHTML = miniScene(p.G, p.owned.filter(i => !p.off.includes(i)), wiltOf(p));
  $('mgName').textContent = (p.name || 'نبتتنا') + (p.born ? ` · يوم ${ageDays(p) + 1}` : '');
  $('mgStatus').textContent = gStatus(p);
}
/* ===================== نشرة أخبارنا 📰 ===================== */
const NW_PREV = store.get('lastSeen', 0); store.set('lastSeen', Date.now());
const nwDay = () => dayKey(new Date());
const nwPick = (arr, salt) => arr[Math.floor(hsh(nwDay() + '|' + salt) * arr.length) % arr.length];
const NW_CAT = {
  plant: ['🌱', 'أخبار الحديقة'], streak: ['🔥', 'السلسلة اليومية'], weather: ['⛅', 'النشرة الجوية'], occ: ['🎉', 'المناسبات'],
  album: ['📸', 'الأرشيف الوطني'], songs: ['🎵', 'الفن والطرب'], chat: ['💬', 'قاعة الرسائل'], love: ['💗', 'الشأن العام'],
  iq: ['🇮🇶', 'أخبار العراق'], world: ['🌍', 'أخبار العالم'], sport: ['⚽', 'الرياضة'], eco: ['💰', 'الاقتصاد'], tech: ['💡', 'التقنية'], health: ['🩺', 'الصحة'],
  friends: ['👥', 'أصدقاؤك'], joke: ['😂', 'نكتة'], gazal: ['💘', 'غزل'], funny: ['🤪', 'خبر مزح']
};
let nwAlbumN = store.get('nwAlbumN', null);
function nwAlbumSync() {
  try { dbAll().then(a => { if (a.length !== nwAlbumN) { nwAlbumN = a.length; store.set('nwAlbumN', nwAlbumN); nwRenderHome(true); } }).catch(() => {}); } catch (e) {}
}

const NW_EVERY = 5 * 60 * 1000;
const nwBlk = () => Math.floor(Date.now() / NW_EVERY);
const nwPickB = (a, s) => a[Math.floor(hsh(nwBlk() + '|' + s) * a.length) % a.length];

/* ---- أخبار التطبيق الداخلية (بلهجة عراقية) ---- */
function nwBase() {
  const L = nwBase0(); if (!document.body.classList.contains('nolegacy')) return L;
  return nwLive().concat(L.filter(x => !['love', 'album', 'occ', 'songs'].includes(x.cat))).sort((a, b) => b.pr - a.pr);
}
/* أخبار حيّة من نشاطك الفعلي: رسائل، أصدقاء، دعوات، أعياد ميلاد */
function nwLive() {
  const L = [], add = (cat, pr, h, b) => L.push({ cat, pr, h, b });
  try {
    const f = window.friends, fl = f ? f.list() : [], un = f ? f.msgUnread() : 0, on = fl.filter(x => Date.now() - (x.pres || 0) < 55000);
    if (un) add('chat', 9, `عندك ${un} ${un > 10 ? 'رسالة' : 'رسائل'} جديدة بانتظارك`, 'افتح الأصدقاء وردّ عليهم، تأخير الرد يصير حچاية 💬');
    if (on.length) add('friends', 6, on.length === 1 ? `${on[0].name} متصل هسه` : `${on.length} من أصدقائك متصلين هسه`, 'فرصة حلوة لدردشة سريعة أو «فكّرت بك» 💭');
    if (fl.length) add('friends', 2, `قائمة أصدقائك بيها ${fl.length} ${fl.length > 10 ? 'صديق' : 'أصدقاء'}`, 'كل صديق جديد يضيف حچاية جديدة ✨'); else add('friends', 3, 'ما عندك أصدقاء بعد', 'ابحث عن صديقك باسم المستخدم وأرسل له طلب صداقة 🔎');
    bdSoon().slice(0, 2).forEach(x => add('occ', 10, x.i.isDay ? `🎂 اليوم عيد ميلاد ${x.p.name}` : `🎁 غداً عيد ميلاد ${x.p.name}`, x.i.isDay ? 'لا تنسى تبارك له' : 'جهّز تهنئتك من هسه'));
    const pt = window.people && people.partnerId && people.partnerId(); if (pt) add('friends', 1, 'أنت مرتبط بشريك داخل التطبيق', 'الدردشة وبعض المزايا الخاصة تجمعكما 💞');
  } catch (e) { }
  return L;
}
function nwBase0() {
  const e = elapsed(), L = [], add = (cat, pr, h, b) => L.push({ cat, pr, h, b });
  const p = plGet(), pn = p.name || 'نبتتنا', st = store.get('streak', { last: '', n: 0 });
  if (!p.born) add('plant', 3, nwPickB(['بذرة تنتظر أول سقية… والتربة جاهزة', 'عاجل: بذرة جديدة بالحديقة تنتظر منو يسقيها'], 'pl0'), 'مصادر مطلعة: ماكو شي ناقص غير قلب حنون وتبدي الحكاية 🌰');
  else {
    const unopen = p.flowers.filter(f => !f.open).length, left = Math.max(0, WATER_MAX - watersToday(p)), age = ageDays(p) + 1;
    if (unopen) add('plant', 6, `عاجل: ${unopen > 1 ? unopen + ' زهور جديدة طاحت' : 'زهرة جديدة طاحت'} من ${pn} وتنتظر منو يفتحها`, 'مصادر الحديقة: الزهرة تنتظر لمسة حنونة، والتأخير مسموح بس يزعّل شوية 🌷');
    else if (wiltOf(p) > .5) add('plant', 4, `${pn} تلمّح إلها عطش حلو`, 'خبراء النبات: سقية وحدة ترجّع الضحكة للورق 💧');
    else if (left === 0) add('plant', 2, `${pn} ارتوت وراضية تماماً`, `عمرها اليوم ${age} يوم، ورصيد القلوب ${p.hearts} 💗`);
    else add('plant', 2, `${pn} بيومها ${age} ومعنوياتها فوگ`, `باقي ${left === 2 ? 'سقيتين' : 'سقية'} اليوم، والمصادر تگول النبتة مستعدة تشرب 💧`);
  }
  const live = st.last === nwDay() || st.last === dayKey(new Date(Date.now() - DAY)), sn = live ? st.n : 0;
  if (sn >= 2) add('streak', sn >= 7 ? 5 : 2, `السلسلة اليومية صارت ${sn} ${sn <= 10 ? 'أيام' : 'يوم'} ورا بعض`, sn >= 7 ? 'الأوساط الرسمية توصف الإنجاز بالخرافي والتصفيك شغّال 👏' : 'الالتزام مستمر والجهات المعنية مرتاحة 🔥');
  else if (sn === 1) add('streak', 2, 'انطلاق سلسلة يومية جديدة اليوم', 'خبراء: كل مشوار طويل يبدي بفتحة تطبيق ✨');
  WX_CITIES.forEach(([k, cn]) => {
    const w = wxData && wxData.c && wxData.c[k]; if (!w) return;
    const t = w.temp, rain = (w.pop >= 60) || w.rain > .2; let h;
    if (rain) h = nwPickB([`نشرة جوية: مطر محتمل بـ${cn} والمظلة تتصدر المشهد`, `غيوم ماطرة بـ${cn}… ومصادر تأكد إن الچاي نجم السهرة`], 'wr' + k);
    else if (t >= 40) h = nwPickB([`${cn} على ${t}°: المكيّف يعلن الطوارئ`, `حرارة ${t}° بـ${cn} والظل صار عملة نادرة`], 'wh' + k);
    else if (t >= 32) h = `${cn} ${t}°: جو حار والماي البارد يتصدر المطالب`;
    else if (t <= 10) h = `${t}° بـ${cn}: البطانية تتصدر المشهد بلا منازع`;
    else if (t <= 17) h = `${t}° بـ${cn}: الجاكيت يشارك رسمياً بالتغطية`;
    else h = `${t}° بـ${cn} وجو حلو… مرصد المزاج يتوقع ابتسامة`;
    add('weather', rain ? 6 : (t >= 40 || t <= 8) ? 5 : 2, h, `العظمى ${w.max}° والصغرى ${w.min}°، وتحسّه مثل ${w.feel}°.`);
  });
  const o = occList()[0];
  if (o) {
    if (o.isDay) add('occ', 10, `اليوم: ${o.name}… عطلة رسمية بقلوب الثنائي`, 'الاحتفالات عمّت المكان وكل القلوب خذت إجازة من الهموم 🎉');
    else add('occ', o.left <= 7 ? 7 : 2, `بقى ${arCount(o.left, 'يوم واحد', 'يومين', 'أيام', 'يوم')} على ${o.name}`, o.left <= 7 ? 'التحضيرات على قدم وساق، ومصادر مطلعة تحچي عن مفاجآت بالطريق 🎁' : 'اللجنة المنظمة تأكد إن كلشي ماشي حسب الخطة.');
  }
  if (MILES.includes(e.days)) add('love', 9, `اليوم يكمل ${e.days} يوم على حكايتنا`, 'رقم تاريخي ينسجّل بسجلات المحبة الرسمية 📜');
  else { const nm = nextMile(e.days); if (nm) add('love', 1, `بقى ${arCount(nm - e.days, 'يوم واحد', 'يومين', 'أيام', 'يوم')} على علامة الـ${nm} يوم`, 'اللجنة المنظمة تشتغل بلا كلل والمؤشرات كلها صاعدة.'); }
  add('love', 0, `العدّاد الوطني: ${e.days} يوم من الحب`, sinceWords() + '، والتوقعات تشير لاستمرار الأجواء الحلوة ✨');
  if (NW_PREV && Date.now() - NW_PREV > 20 * 36e5 && Date.now() - NW_PREV < 30 * DAY) add('love', 3, 'رجعة ميمونة للتطبيق', 'مصادر مطلعة: الفرحة عمّت الشاشة والقلوب تستقبل الزايرة بالورد 🌸');
  const chatN = history_.filter(m => !m.err && m.t >= +today0()).length;
  if (chatN === 0) add('chat', 1, 'هدوء حذر بقاعة الرسائل', 'التوقعات: رسالة قصيرة تگدر تقلب المزاج للأحسن 💬');
  else add('chat', chatN > 10 ? 3 : 1, chatN > 10 ? `سيل رسائل: ${chatN} اليوم والأرقام تصعد` : `تبادل ${arCount(chatN, 'رسالة وحدة', 'رسالتين', 'رسائل', 'رسالة')} بقاعة الرسائل اليوم`, 'المراقبون يوصفون الأجواء بالودّية كلش.');
  const sn2 = sgSaved().length;
  if (sn2) add('songs', 1, `قائمة الأغاني المحفوظة بيها ${arCount(sn2, 'أغنية وحدة', 'أغنيتين', 'أغاني', 'أغنية')}`, 'خبراء الطرب: الذوق عالي وماكو اعتراض 🎶');
  else add('songs', 0, 'الساحة الفنية تنتظر أول أغنية محفوظة', 'دوري على أغنية تحملها وتصير أغنيتكم 🎵');
  if (nwAlbumN) add('album', 1, `الأرشيف الوطني بيه ${arCount(nwAlbumN, 'صورة وحدة', 'صورتين', 'صور', 'صورة')}`, 'لجان التحكيم تأكد إن الابتسامات أصلية 100% 📸');
  else if (nwAlbumN === 0) add('album', 0, 'الأرشيف الوطني ينتظر أول صورة', 'المصادر: لقطة وحدة تكفي تبدي المجموعة 📷');
  return L.sort((a, b) => b.pr - a.pr);
}

/* ---- المحرّر الذكي: أخبار حقيقية (بحث) + نكت + غزل + طقس، تتجدد كل 5 دقايق ---- */
let nwFeed = store.get('nwFeed', null);
if (!nwFeed || !Array.isArray(nwFeed.items)) nwFeed = { items: [], k: 0, tr: 0, src: [] };
let nwBusy = false, nwFail = 0; const nwFresh = new Set();
const nwNorm = s => String(s).replace(/[^\u0600-\u06FFa-zA-Z0-9]/g, '').slice(0, 24);
const nwKind = k => nwFeed.items.filter(x => x.kd === k);
const nwSave = () => { nwFeed.items = nwFeed.items.filter(x => Date.now() - x.t < 18 * 36e5).slice(0, 80); store.set('nwFeed', nwFeed); };
const NW_DIAL = 'اكتب بلهجة عراقية بغدادية صرفة فقط وبكلام الناس البسيط (مثل: شكو، ماكو، هسه، گال، چان، هالشي، هواية). ممنوع الفصحى نهائياً وممنوع كلمات مثل (لقد، سوف، حيث، ذلك، هذا). ';
const NW_REAL = 'أنت مذيع نشرة أخبار عراقي. ابحث بالإنترنت هسه عن أحدث الأخبار الحقيقية وانقلها للمستمعة. ' + NW_DIAL + 'ممنوع تخترع أي خبر: كل اسم ورقم ومكان ونتيجة لازم يكون من نتائج البحث، وإذا ما لكيت خبر مؤكد غيّر الموضوع. ابتعد عن مشاهد الدم والعنف والمفجعات وانقل الأخبار بنبرة هادية. أخرج 4 أخبار، كل خبر بسطر واحد بالشكل بالضبط: القسم || العنوان || التفصيل. القسم واحد من: العراق، العالم، رياضة، اقتصاد، تقنية، صحة. العنوان أقل من 14 كلمة والتفصيل جملتين قصار بالكثير. لا تكتب أي شي غير الأسطر الأربعة.';
const nwFunSys = () => {
  if (!document.body.classList.contains('nolegacy')) return NW_FUN;
  const me = (window.people && people.me()) || {};
  return 'أنت كاتب «نشرة اليوم» للمستخدم ' + (me.name || '') + '. ' + NW_DIAL + 'أخرج 6 أسطر، كل سطر بالشكل بالضبط: النوع || العنوان || النص، وبهالترتيب: نكتة، نكتة، غزل، غزل، خبر مزح، طقس. النكتة عراقية نظيفة وخفيفة (بدون سياسة وطائفية وجرح). النوع «غزل» هنا يعني كلاماً طيباً مشجعاً وبيت شعر شعبي راقٍ أو حكمة قصيرة تفرّح المستخدم، وبدون أي إيحاءات رومانسية. خبر المزح خبر ساخر وهمي خفيف عن المستخدم. الطقس: جملة مرحة تعتمد فقط على أرقام الطقس المعطاة ولا تخترع أرقام (إذا ما انعطت أرقام لا تكتب سطر الطقس). لا تضف أي نص خارج الأسطر الستة.';
};
const NW_FUN = 'أنت كاتب «نشرة أخبارنا» بين حبيبين: مصطفى وغدير. ' + NW_DIAL + 'أخرج 6 أسطر، كل سطر بالشكل بالضبط: النوع || العنوان || النص، وبهالترتيب: نكتة، نكتة، غزل، غزل، خبر مزح، طقس. النكتة عراقية نظيفة وخفيفة ومبتكرة (بدون سياسة وطائفية وجرح). الغزل رومانسي راقي ومؤدب: بيت شعر شعبي أو كلام حلو قصير من مصطفى لغدير، بدون إيحاءات. خبر المزح خبر ساخر وهمي خفيف عن الثنائي مبني على معطيات التطبيق. الطقس: جملة مرحة تعتمد فقط على أرقام الطقس المعطاة لبغداد والنجف ولا تخترع أرقام (إذا ما انعطت أرقام لا تكتب سطر الطقس). العنوان أقل من 12 كلمة والنص جملة أو جملتين. لا تكتب أي شي ثاني.';
const NW_FOCUS = ['أخبار العراق المهمة (سياسة وخدمات)', 'أخبار بغداد', 'أخبار النجف', 'الاقتصاد والنفط والدينار', 'الرياضة والكرة العراقية', 'أخبار العالم المهمة', 'التقنية والعلوم', 'الصحة'];
const NW_SEED = ['الچاي', 'الزحمة', 'الحر', 'المطر', 'الواتساب', 'الأكل', 'النوم', 'الدوام', 'السيارة', 'القمر', 'الحلا', 'الانتظار', 'الشوكولاتة', 'السفر'];
const NW_SEC = { 'العراق': 'iq', 'العالم': 'world', 'رياضة': 'sport', 'اقتصاد': 'eco', 'تقنية': 'tech', 'صحة': 'health' };
const NW_TY = { 'نكتة': ['joke', 'joke'], 'غزل': ['gazal', 'gazal'], 'خبر مزح': ['funny', 'funny'], 'طقس': ['wx', 'weather'] };
function nwParse(t) {
  const out = [];
  String(t || '').split('\n').forEach(raw => {
    const l = raw.replace(/^[\s\-*•\d.)]+/, '').replace(/\*\*/g, '').trim(); if (!l.includes('||')) return;
    const p = l.split('||').map(x => x.trim()), ty = p[0].replace(/[:：_]/g, ' ').trim(), h = p[1], b = p.slice(2).join(' ').trim();
    if (!h || !b) return;
    if (NW_SEC[ty]) out.push({ kd: 'news', cat: NW_SEC[ty], h, b }); else if (NW_TY[ty]) out.push({ kd: NW_TY[ty][0], cat: NW_TY[ty][1], h, b });
  });
  return out;
}
async function nwCall(sys, text, o) {
  let err = '';
  for (const model of CHAT_MODELS) {
    try {
      const gc = { temperature: o.temp, maxOutputTokens: o.max };
      if (/gemini-2\.5/.test(model)) gc.thinkingConfig = { thinkingBudget: 0 };
      const body = { systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: 'user', parts: [{ text }] }], generationConfig: gc };
      if (o.search) body.tools = [{ google_search: {} }];
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': API_KEY }, body: JSON.stringify(body) });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) { err = (d.error && d.error.message) || 'HTTP ' + res.status; if (res.status === 429) break; continue; }
      const c = (d.candidates || [])[0] || {}, t = ((c.content || {}).parts || []).map(p => p.text || '').join('').trim();
      if (t) return { t, src: (((c.groundingMetadata || {}).groundingChunks) || []).map(g => g.web && g.web.title).filter(Boolean) };
      err = 'empty';
    } catch (e) { err = e.message || 'net'; }
  }
  throw new Error(err);
}
const nwNow = () => new Date().toLocaleString(LOC, { dateStyle: 'full', timeStyle: 'short' });
async function nwReal(k) {
  const seen = nwKind('news').slice(0, 14).map(x => x.h).join(' | ');
  const r = await nwCall(NW_REAL, `الوگت: ${nwNow()}.\nركّز هالمرة على: ${NW_FOCUS[k % NW_FOCUS.length]} و${NW_FOCUS[(k + 3) % NW_FOCUS.length]}.\nلا تكرر هالعناوين اللي طلعت قبل: ${seen || 'ماكو'}`, { search: true, temp: .6, max: 900 });
  return { items: nwParse(r.t).filter(x => x.kd === 'news'), src: [...new Set(r.src)].slice(0, 3) };
}
async function nwFun() {
  const w = wxData && wxData.c, wx = WX_CITIES.map(c => { const x = w && w[c[0]]; return x ? `${c[1]}: ${x.temp}° (العظمى ${x.max}° والصغرى ${x.min}°، إحساس ${x.feel}°، رطوبة ${x.hum}%، رياح ${x.wind} كم/س، احتمال مطر ${x.pop || 0}%، ${wxInfo(x.code, x.day).t})` : ''; }).filter(Boolean).join('\n') || 'ماكو أرقام طقس';
  const seen = nwFeed.items.filter(x => x.kd !== 'news' && x.kd !== 'wx').slice(0, 16).map(x => x.h).join(' | ');
  const seed = [...NW_SEED].sort(() => Math.random() - .5).slice(0, 3).join('، ');
  const app = nwBase().filter(x => x.cat !== 'weather').slice(0, 4).map(x => '- ' + x.h).join('\n');
  const r = await nwCall(nwFunSys(), `الوگت: ${nwNow()}.\nأرقام الطقس الحقيقية:\n${wx}\nمعطيات التطبيق:\n${app}\nأفكار هالمرة (اختار منها بحرية): ${seed}\nلا تكرر هذي: ${seen || 'ماكو'}`, { temp: 1.1, max: 1000 });
  return { items: nwParse(r.t).filter(x => x.kd !== 'news') };
}
async function nwTick(force) {
  if (nwBusy || !navigator.onLine) return;
  const now = Date.now(), wait = NW_EVERY * Math.min(1 + nwFail, 4);
  if (now - nwFeed.tr < (force ? 15000 : wait)) return;
  nwBusy = true; nwFeed.tr = now; if ($('v-news').classList.contains('on')) renderNews();
  try { await loadWx(); } catch (e) {}
  const k = (nwFeed.k || 0) + 1, [a, b] = await Promise.allSettled([nwReal(k), nwFun()]);
  const seen = new Set(nwFeed.items.map(x => nwNorm(x.h))), add = []; nwFresh.clear();
  const push = x => { const n = nwNorm(x.h); if (!n || seen.has(n)) return; seen.add(n); add.push({ ...x, t: Date.now(), id: n }); };
  if (a.status === 'fulfilled') { a.value.items.forEach(push); if (a.value.src.length) nwFeed.src = a.value.src; }
  if (b.status === 'fulfilled') b.value.items.forEach(push);
  if (add.length) { nwFeed.items = add.concat(nwFeed.items); nwFeed.k = k; nwFail = 0; add.forEach(x => nwFresh.add(x.id)); } else nwFail++;
  nwSave(); nwBusy = false; nwRenderHome(true); if ($('v-news').classList.contains('on')) renderNews();
}
setInterval(() => { if (isIn() && !document.hidden) nwTick(false); }, 20000);
setTimeout(() => { if (isIn()) nwTick(false); }, 4000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && isIn()) nwTick(false); });
setInterval(() => {
  const el = $('nwCd'); if (!el || !$('v-news').classList.contains('on')) return;
  const left = Math.max(0, NW_EVERY * Math.min(1 + nwFail, 4) - (Date.now() - nwFeed.tr)), m = Math.floor(left / 6e4), s = Math.floor(left % 6e4 / 1000);
  el.textContent = nwBusy ? '✍️ المحرّر يكتب هسه…' : `🔄 يتجدّد كل 5 دقايق · الجاي بعد ${m}:${String(s).padStart(2, '0')}`;
}, 1000);
/* مزيج متنوّع للشريط والصفحة الرئيسية */
const nwAll = () => {
  const q = { r: nwKind('news'), a: nwBase(), f: nwKind('funny'), j: nwKind('joke'), g: nwKind('gazal'), w: nwKind('wx') }, L = [];
  'r a r f w j r g a r j f'.split(' ').forEach(k => { const x = q[k].shift(); if (x) L.push({ cat: x.cat, pr: 0, h: x.h, b: x.b }); });
  return L.length ? L : nwBase();
};

/* ---- الصفحة الرئيسية: خبر عاجل يدور ---- */
let nwI = 0;
function nwRenderHome(keep) {
  const el = $('nwhH'); if (!el) return;
  const items = nwAll().slice(0, 7); if (!items.length) return;
  if (!keep || nwI >= items.length) nwI = 0;
  el.textContent = items[nwI].h;
  $('nwhNo').textContent = 'العدد ' + elapsed().days;
  $('nwhDots').innerHTML = items.map((_, i) => `<i class="${i === nwI ? 'on' : ''}"></i>`).join('');
}
setInterval(() => {
  if (!isIn() || document.hidden || reduced.matches || !$('v-home').classList.contains('on')) return;
  const el = $('nwhH'), n = Math.min(nwAll().length, 7); if (!el || n < 2) return;
  el.classList.add('out');
  setTimeout(() => { nwI = (nwI + 1) % n; nwRenderHome(true); el.classList.remove('out'); }, 320);
}, 5200);

/* ---- صفحة النشرة ---- */
const NW_WIS = [
  ['الجار قبل الدار', 'وعلى رأي النشرة: والحبيب قبل الكل.'], ['الصبر مفتاح الفرج', 'خصوصاً وانتي تنتظرين الرد بالواتساب.'],
  ['من جدّ وجد', 'وتنطبق بشكل خاص على سقاية النبتة 🌱'], ['العجلة من الشيطان', 'والتأنّي من استكان چاي.'],
  ['الطيور على أشكالها تقع', 'وإحنا وگعنا… وما ندمنا 💗'], ['كل تأخيرة فيها خيرة', 'وخصوصاً إذا تأخّر الأكل وصار أطيب.'],
  ['الوگت من ذهب', 'وأنا وياج أصرفه كله وما أحاسب.'], ['اللي يزرع الخير يحصده', 'وأنا زرعت حبّج وصار بستان.'],
  ['اللي يحب الورد يصبر على شوكه', 'وإحنا شاطرين بالصبر… وبالورد.'], ['القناعة كنز لا يفنى', 'أما القناعة بقطعة بيتزا وحدة فمو مضمونة.']
];
const NW_ZOD = [
  'الكواكب تنصح اليوم بابتسامة زايدة، وراح تنلگي إعجاب مجاني.', 'يوم حلو لقرارات جريئة، مثل اختيار نوع الحلا.',
  'حظ سعيد بالأمور الصغيرة: الشاحن راح تلگاه من أول محاولة.', 'طاقة اليوم عالية، استغلها بكلمة حلوة لمن تحب.',
  'عطارد بصفّك: رسالة تفرّح القلب بالطريق.', 'القمر يلمّح إن استكان چاي دافي يحل مشكلة أو ثنتين.',
  'يوم مناسب تتراجع بلطف عن أي نقاش ما يستاهل.', 'تنبيه فلكي: احتمال كبير لضحكة غير متوقعة وگت الظهر.',
  'المشتري يبارك كل خطة بسيطة تنتهي بعشاء لذيذ.', 'الأفق صافي، بس يُنصح تخلّي الصبر بجيبك احتياطاً.'
];
const NW_ADS = [
  ['للبيع', 'حضن دافي، استعمال خفيف، السعر قابل للتفاوض (يندفع بحضن مثله).'], ['مطلوب', 'شريك يتقاسم وياي آخر قطعة حلا. الشرط: ماكو تفاوض على الحجم.'],
  ['مفقود', 'مزاج رايق، آخر مرة انشاف جنب استكان الچاي. اللي يلگاه يبلّغ الحبيب فوراً.'], ['خدمات', 'تدليك كتف مجاني مقابل ضحكة. العرض لفترة محدودة.'],
  ['للإيجار', 'أذن صاغية لأي حچاية، الدوام 24 ساعة وبدون تأمين.'], ['مطلوب', 'ضحكة قوية لتبديل جو الظهر. تُفضّل أصحاب الخبرة.'],
  ['للبيع', 'وعد بعشاء برّة، ما انستعمل بعد. يتسلّم عند أول فرصة.'], ['مفقود', 'الريمونت. آخر موقع معروف: بين المخدّتين. نرجو التعاون.'],
  ['خدمات', 'چاي بالهيل يتحضّر خصيصاً، الطلب عن طريق الاشتياق فقط.'], ['إعلان', 'تذكير ودّي: شرب الماي مهم، والسؤال عن الحبيب أهم.']
];
function renderNews() {
  nwAlbumSync();
  if (document.body.classList.contains('nolegacy')) { const m = document.querySelector('#v-news .nw-mast'); if (m && !m.dataset.nl) { m.dataset.nl = 1; const t = m.querySelector('.nw-title'); if (t) t.textContent = 'نشرة اليوم'; const sm = m.querySelector('small'); if (sm) sm.textContent = ''; const by = m.querySelector('.nw-by'); if (by) by.textContent = 'أخبار حقيقية، ونشاطك، وضحك… بلهجتنا ✦'; const h2 = document.querySelector('#v-news .page-head h2'); if (h2) h2.textContent = 'نشرة اليوم'; } }
  const body = $('nwBody'), first = !body.children.length, e = elapsed(), base = nwBase(), cat = c => NW_CAT[c] || ['📰', 'عام'];
  const card = (x, i) => { const f = nwFresh.has(x.id); return `<div class="glass nw-card${f || first ? '' : ' old'}" style="--i:${i}"><div class="nw-ic">${cat(x.cat)[0]}</div><div><small>${cat(x.cat)[1]}${x.kd === 'news' ? ' · من الإنترنت' : ''}${f ? '<em class="nw-new">جديد</em>' : ''}</small><h4>${esc(x.h)}</h4><p>${esc(x.b)}</p></div></div>`; };
  const news = nwKind('news'), jokes = nwKind('joke').concat(nwKind('funny')).sort((a, b) => b.t - a.t), gz = nwKind('gazal'), wxa = nwKind('wx')[0];
  const lead = news[0] || base[0], wb = base.filter(x => x.cat === 'weather'), app = base.filter(x => x.cat !== 'weather').slice(0, 5);
  $('nwSub').textContent = new Date().toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' }) + ' · العدد ' + e.days;
  $('nwTicker').innerHTML = `<div class="nw-tk-in">${nwAll().map(i => `<span>${esc(i.h)}</span>`).join('').repeat(2)}</div>`;
  const zg = zodiac(PEOPLE.g.m, PEOPLE.g.d), zm = zodiac(PEOPLE.m.m, PEOPLE.m.d), nl = document.body.classList.contains('nolegacy'), meB = nl && window.people && (people.me() || {}).birth, mb = /^\d{4}-(\d\d)-(\d\d)$/.exec(meB || ''), zme = mb ? zodiac(+mb[1], +mb[2]) : null, zi = Math.floor(hsh(nwBlk() + '|z') * NW_ZOD.length), zp = 90 + Math.round(hsh(nwBlk() + '|zc') * 10);
  const wi = nwPickB(NW_WIS, 'w'), ai = Math.floor(hsh(nwBlk() + '|ad') * NW_ADS.length), ads = [NW_ADS[ai], NW_ADS[(ai + 5) % NW_ADS.length]];
  const none = news.length ? '' : `<div class="glass nw-card"><div class="nw-ic">📡</div><div style="width:100%"><small>${nwBusy ? 'المحرّر يدوّر على الأخبار…' : 'ماكو أخبار هسه'}</small>${nwBusy ? '<div class="nw-sk"><i></i><i></i><i></i></div>' : '<p>المحرّر بالاستراحة شوية… دوسي «جدّد هسه» وجرّبي ☕</p>'}</div></div>`;
  const FL = window.__nwF || 'all', sh = k => FL === 'all' || FL === k;
  body.innerHTML = `
    <div class="nw-filt" id="nwFilt">${[['all', 'الكل'], ['news', '🔴 عاجل'], ['app', '📱 تطبيقك'], ['fun', '😂 ضحك'], ['wx', '⛅ طقس']].map(x => `<button type="button" data-nf="${x[0]}" class="${FL === x[0] ? 'on' : ''}">${x[1]}</button>`).join('')}</div>
    ${sh('news') ? `<div class="glass nw-lead"><span class="bigic" aria-hidden="true">${cat(lead.cat)[0]}</span><span class="nw-chip">الخبر الرئيسي · ${cat(lead.cat)[1]}</span><h3>${esc(lead.h)}</h3><p>${esc(lead.b)}</p></div>
    <div class="more-sec"><h3>🔴 عاجل من الإنترنت</h3></div>${none}${news.slice(1, 6).map(card).join('')}` : ''}
    ${sh('wx') ? `<div class="more-sec"><h3>⛅ الطقس</h3></div>${wb.map(card).join('')}${wxa ? card(wxa, wb.length) : ''}` : ''}
    ${sh('app') ? `<div class="more-sec"><h3>🌿 أخبار تطبيقك</h3></div>${app.map(card).join('')}` : ''}
    ${sh('fun') ? `<div class="more-sec"><h3>😂 ركن الضحك</h3></div>${jokes.length ? jokes.slice(0, 5).map(card).join('') : '<div class="nw-note">النكت قيد التحضير… ☕</div>'}
    <div class="more-sec"><h3>💘 ركن الغزل</h3></div>${gz.length ? gz.slice(0, 4).map(x => `<div class="nw-letter"><small>💘 ${esc(x.h)}${nwFresh.has(x.id) ? '<em class="nw-new">جديد</em>' : ''}</small><p>${esc(x.b)}</p></div>`).join('') : '<div class="nw-note">الغزل قيد الكتابة… 💗</div>'}` : ''}
    ${FL === 'all' || FL === 'fun' ? `<div class="more-sec"><h3>حكمة الساعة</h3></div>
    <div class="glass nw-wis"><div class="orn">✦ ✦ ✦</div><q>${esc(wi[0])}</q><p>${esc(wi[1])}</p></div>
    <div class="more-sec"><h3>برج الساعة</h3></div>
    <div class="glass nw-zod">
      ${nl ? (zme ? `<div class="z"><span class="zg">${zme[3]}</span><div><b>برجك · ${zme[2]}</b><p>${esc(NW_ZOD[zi])}</p></div></div>` : '') : `<div class="z"><span class="zg">${zg[3]}</span><div><b>برج ${zg[2]} · غدير</b><p>${esc(NW_ZOD[zi])}</p></div></div>
      <div class="z"><span class="zg">${zm[3]}</span><div><b>برج ${zm[2]} · مصطفى</b><p>${esc(NW_ZOD[(zi + 3) % NW_ZOD.length])}</p></div></div>`}
      <div class="nw-zc"><span>نسبة التوافق الفلكي هسه: <b>${zp}%</b></span><u><i style="width:${zp}%"></i></u></div>
    </div>
    <div class="more-sec"><h3>إعلانات مبوّبة</h3></div>
    <div class="nw-ads">${ads.map(a => `<div class="nw-ad"><b>${a[0]}</b><p>${esc(a[1])}</p></div>`).join('')}</div>` : ''}
    <div class="nw-end"><div class="row"><button type="button" class="btn sm" data-nw="speak">${ic('speaker')}اسمع النشرة</button><button type="button" class="btn ghost sm" data-nw="ai">${ic('refresh')}جدّد هسه</button></div>
      ${nwFeed.src && nwFeed.src.length ? `<div class="nw-src">مصادر آخر دفعة: ${nwFeed.src.map(esc).join(' · ')}</div>` : ''}
      <small>الأخبار تنجاب من الإنترنت بالذكاء الاصطناعي وممكن تحتاج تدقيق، والنكت والغزل من خيال المحرّر 💗</small></div>`;
  nwTick(false);
}
function nwSpeak() {
  const t = nwAll().slice(0, 5).map(i => i.h.replace(/^عاجل:\s*/, '') + '. ' + i.b).join(' ');
  speak('هنا نشرة أخبارنا. ' + t.slice(0, 650));
}
$('v-news').addEventListener('click', e => {
  const nf = e.target.closest('[data-nf]'); if (nf) { window.__nwF = nf.dataset.nf; $('nwBody').innerHTML = ''; renderNews(); return; }
  const b = e.target.closest('[data-nw]'); if (!b) return; tap();
  if (b.dataset.nw === 'speak') nwSpeak(); else if (b.dataset.nw === 'ai') nwTick(true);
});
