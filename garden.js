/* ===================== نبتتنا 🌱 ===================== */
const GD = 7 * DAY, FD = 30 * DAY;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
function hsh(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; }
const RR = (id, s) => hsh(id + '|' + s);
const h2r = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mixc = (a, b, t) => { const A = h2r(a), B = h2r(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join(''); };
let gUid = 0;

/* ---------- الحالة ---------- */
const PL_DEF = { name: '', born: 0, G: 0, waters: [], hearts: 0, flowers: [], fruits: [], owned: [], off: [], snaps: [], seenAnimals: [], dg: '' };
const plGet = () => Object.assign({}, PL_DEF, store.get('plant', {}));
const plSet = p => store.set('plant', p);
const gHour = () => (window.__gHour != null ? window.__gHour : (new Date().getHours() + new Date().getMinutes() / 60));
const gNow = () => (window.__gNow != null ? window.__gNow : Date.now());
const WATER_MAX = 2;
function watersToday(p) { const d0 = new Date(gNow()); d0.setHours(0, 0, 0, 0); return p.waters.filter(t => t >= +d0).length; }
function wiltOf(p) { // 0 سليمة … 1 ذابلة
  if (!p.waters.length) return 0;
  const hrs = (gNow() - p.waters[p.waters.length - 1]) / 36e5;
  return clamp((hrs - 36) / 72, 0, 1);
}
const ageDays = p => p.born ? Math.floor((gNow() - p.born) / DAY) : 0;
const depthOf = G => Math.min(6.4, 1.2 * Math.log2(1 + G / 2.2));
const heightOf = G => Math.min(330, 36 + 200 * (1 - Math.exp(-G / 30)) + 38 * Math.log2(1 + G / 80));

/* ---------- رسائل الزهور (لا تنتهي ولا تتكرر قريباً) ---------- */
const FL_OPEN = ['حبيبتي غدير،', 'غديري،', 'يا أحلى ما بقلبي،', 'يا روحي،', 'عمري غدير،', 'يا نور عيوني،', 'حياتي،', 'يا أغلى الناس،', 'يا بعد روحي،', 'وحشتيني قبل لا تقرين هذي،', 'غدير،', 'يا ملاكي،'];
const FL_BODY = [
  'وجودج بحياتي خلّى كل شي أحلى، حتى الأيام التعبانة صارت تنتظر شوفتج.',
  'أحبج مو لأنج حلوة بس، أحبج لأن قلبج يخلّيني أحس إني بخير.',
  'كل ما أضيع، أتذكر ضحكتج وأرجع أعرف دربي.',
  'يمكن الدنيا تتغير، بس اللي بقلبي إلج ما يتغير.',
  'ما أطلب من ربي أكثر من إنج تبقين وياي، والباقي يهون.',
  'هاي الزهرة فكرة صغيرة: حبنا يكبر بهدوء مثل نبتتنا، يوم بعد يوم.',
  'لا تنسين تشربين ماي وتضحكين اليوم… هاي أوامر من قلبي.',
  'لو عندي كل الكلمات بالدنيا، بعدني أحس ما توصف شعوري إلج.',
  'تدرين شنو أحلى شي؟ إنج بعدج ما تعرفين شكد أنتِ مهمة عندي.',
  'إذا اليوم ثقيل عليج، تذكري إن واحد بمكان ما فخور بيج كلش.',
  'كل يوم أختارج من جديد، وبكل مرة أختارج بقلب أمتن.',
  'عيونج بيت، وأني أحب أرجع إله كل مرة.',
  'تعلمت منج إن الحب مو كلام، هو اهتمام صغير يتكرر كل يوم.',
  'ابتسامتج تسوي بيّ شي ما أعرف أشرحه… بس أعرف إني أريدها دايماً.',
  'خلي قلبج مطمّن، أني وياج بكل الحالات، بالفرح وبالتعب.',
  'أحلى هدية بالدنيا إنج مرّيتي بحياتي.',
  'مثل ما هالنبتة تكبر بسقيج، أني أكبر بحبج.',
  'أريدج تعرفين إن وياج أني أحلى نسخة من نفسي.',
  'كل هالأيام وياج كانت قصيدة، وبعدنا بأول أبياتها.',
  'لا تخافين من باجر، لأن بكل باجر أني بجنبج.',
  'اشتقتلج… وهاي الكلمة بعدها صغيرة على اللي أحس بيه.',
  'حتى الصمت وياج حلو، فكيف بالحچي!',
  'أحب فيج حتى التفاصيل اللي إنتِ ما تنتبهين إلها.',
  'يا ريت الوكت يوكّف شوية كل ما نضحك سوا.'
];
const FL_END = ['أحبج 💗', 'دوم وياي ❤️', 'مصطفى يحبج 🌷', 'ما أبدلج بالدنيا ✨', 'قلبي إلج 💞', 'وياج للأبد بإذن الله 🤍', 'أنتِ بيتي 🏡', 'بوسة على جبينج 😘', 'لج أحلى سلام 🌸', 'إنتِ كل شي 💖'];
const FL_FIRST = 'أول زهرة بنبتتنا… وأول كلمة: أحبج. اسقيها كل يوم، وبكل أسبوع راح تهديج زهرة جديدة وكلمة من قلبي 🌷';
const FL_OCC = {
  val: ['كل عام وإنتِ حبّي يا غدير 💘 هالزهرة الحمرا من قلبي، وبعد عيد الحب أحبج أكثر.', 'عيد حب سعيد يا أحلى حبيبة 🌹 بيج صار الحب شي أحسه كل يوم مو بس بهالتاريخ.'],
  ann: ['سنة جديدة وياج، وقلبي بعده نفس أول يوم، بل أحلى 💍 كل عام وحبنا يكبر.', 'يا غدير، شكراً إنج بقيتي وياي وكبّرتي حبنا يوم بعد يوم 🥂'],
  bdg: ['كل عام وإنتِ بخير يا أحلى ميلاد 🎂 يا ريت أكدر أعطيج الدنيا بس هاي زهرة من قلبي.'],
  bdm: ['اليوم يوم ميلادي، وأحلى هدية إني أعرفج 🎁 شكراً لأنج بحياتي.']
};
function perm(n, m, k) { return (n * k + Math.floor(n / m) * 7 + 3) % m; } // k أولي مع m
function flowerMsg(n, ts, name) {
  const d = new Date(ts), md = (d.getMonth() + 1) * 100 + d.getDate(), near = (m, dd) => Math.abs(d - new Date(d.getFullYear(), m - 1, dd)) <= 3 * DAY;
  if (n === 1) return FL_FIRST;
  let pool = null;
  if (near(2, 14)) pool = FL_OCC.val; else if (near(START.getMonth() + 1, START.getDate())) pool = FL_OCC.ann;
  else if (!PEOPLE.g.hidden && near(PEOPLE.g.m, PEOPLE.g.d)) pool = FL_OCC.bdg; else if (!PEOPLE.m.hidden && near(PEOPLE.m.m, PEOPLE.m.d)) pool = FL_OCC.bdm;
  if (pool) return pool[n % pool.length];
  const o = FL_OPEN[perm(n, FL_OPEN.length, 5)], b = FL_BODY[perm(n, FL_BODY.length, 7)], e = FL_END[perm(n, FL_END.length, 3)];
  const extra = (name && n % 5 === 0) ? `\nونبتتنا «${name}» تهديج هالزهرة وتسلّم عليج.` : '';
  return `${o}\n${b}${extra}\n${e}`;
}
function flowerTone(ts) {
  const d = new Date(ts), near = (m, dd) => Math.abs(d - new Date(d.getFullYear(), m - 1, dd)) <= 3 * DAY;
  if (near(2, 14)) return ['#ff4f7e', 'عيد الحب']; if (near(START.getMonth() + 1, START.getDate())) return ['#f4c86e', 'سنة حبنا'];
  if (!PEOPLE.g.hidden && near(PEOPLE.g.m, PEOPLE.g.d)) return ['#d59cff', 'ميلادج']; if (!PEOPLE.m.hidden && near(PEOPLE.m.m, PEOPLE.m.d)) return ['#8fa6ff', 'ميلاد مصطفى'];
  return [null, ''];
}
const FL_COLS = ['#ff8fb8', '#ffc0d8', '#f4d79f', '#ff7fae', '#c9a0ff', '#fff0f5', '#ffb7a0'];
const flowerColor = f => flowerTone(f.ts)[0] || FL_COLS[(f.n * 3) % FL_COLS.length];
/* ---------- قسائم الثمار ---------- */
const COUPONS = [
  ['🍽️', 'قسيمة عشا من اختيارج، وأنتِ تأمرين'], ['📞', 'قسيمة مكالمة طويلة لحد ما ننعس الاثنين'], ['🎵', 'قسيمة أغنية أهديها إلج بصوتي'],
  ['👑', 'قسيمة طلب واحد ما أكدر أرفضه'], ['🎙️', 'قسيمة رسالة صوتية طويلة من مصطفى'], ['🌟', 'قسيمة يوم كامل أنتِ تقررين بي كل شي'],
  ['🍰', 'قسيمة حلويات من اختيارج'], ['🎬', 'قسيمة سهرة فلم وياج وأنتِ تختارين الفلم'], ['✍️', 'قسيمة رسالة حب مكتوبة بخط يدي'],
  ['🎁', 'قسيمة مفاجأة صغيرة تجيج بالطريق'], ['🌙', 'قسيمة تمشية وياج بأي مكان تختارينه'], ['🕊️', 'قسيمة تعويض عن أي زعل، وبوسة صلح'],
  ['💭', 'قسيمة جواب صادق عن أي سؤال تسألينه'], ['📸', 'قسيمة صورة قديمة وقصتها من مصطفى']
];
/* ---------- المتجر ---------- */
const SHOP = [
  ['mush', '🍄', 'فطر ساحر', 40], ['tulips', '🌷', 'توليب ملوّن', 50], ['gnome', '🧙', 'قزم الحديقة', 60], ['fence', '🪵', 'سياج صغير', 60],
  ['lights', '✨', 'أضواء الجنّة', 70], ['sunflowers', '🌻', 'دوّار الشمس', 70], ['lantern', '🏮', 'فانوس', 90], ['kite', '🪁', 'طائرة ورقية', 80],
  ['house', '🏠', 'بيت عصافير', 100], ['balloons', '🎈', 'بالونات قلوب', 110], ['bunny', '🐰', 'أرنب صغير', 120], ['windmill', '🌬️', 'طاحونة هواء', 90],
  ['hotair', '🎈', 'منطاد', 130], ['fountain', '⛲', 'نافورة', 140], ['bench', '🪑', 'مقعد الحبيبين', 150], ['pond', '🪷', 'بركة اللوتس', 150], ['rainbow', '🌈', 'قوس قزح', 150]
];
/* ---------- الزوّار ---------- */
const VISITORS = [
  ['butterfly', '🦋', 'فراشة', 3, 'نهاراً'], ['ladybug', '🐞', 'دعسوقة', 7, 'نهاراً'], ['bee', '🐝', 'نحلة', 10, 'نهاراً'],
  ['bird', '🐦', 'عصفور', 21, 'يقف على غصنها'], ['cat', '🐱', 'قطة', 45, 'تنام تحت الشجرة'], ['firefly', '✨', 'يراعات', 1, 'بالليل']
];

/* ---------- الطقس الحقيقي (بغداد) ---------- */
let gWeather = store.get('gWeather', null);
function wxKind(c) {
  if (c == null) return 'clear'; if (c <= 1) return 'clear'; if (c === 2) return 'part'; if (c === 3) return 'cloud'; if (c === 45 || c === 48) return 'fog';
  if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return 'rain'; if (c >= 71 && c <= 77) return 'snow'; if (c >= 95) return 'storm'; return 'part';
}
async function loadWeather() {
  if (gWeather && Date.now() - gWeather.t < 30 * 60 * 1000) return gWeather;
  try {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 6000);
    const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=33.31&longitude=44.36&current=temperature_2m,weather_code,wind_speed_10m&timezone=auto', { signal: ctl.signal });
    clearTimeout(to); const j = await r.json(), c = j.current;
    gWeather = { t: Date.now(), code: c.weather_code, temp: Math.round(c.temperature_2m), wind: c.wind_speed_10m };
    store.set('gWeather', gWeather);
  } catch (e) { gWeather = gWeather || null; }
  return gWeather;
}
const wxNow = () => window.__gWx || (gWeather ? { kind: wxKind(gWeather.code), temp: gWeather.temp, wind: gWeather.wind } : { kind: 'clear', temp: null, wind: 8 });
const WX_ICON = { clear: '☀️', part: '⛅', cloud: '☁️', fog: '🌫️', rain: '🌧️', snow: '🌨️', storm: '⛈️' };

/* ---------- السماء ---------- */
const SKY = [[0, '#050a1f', '#101a40'], [5, '#1b2457', '#5a3a73'], [6.5, '#6f86d6', '#ffb98e'], [9, '#4f9be8', '#bfe3ff'], [14, '#3f8fe6', '#a9dcff'], [17.5, '#6a86d8', '#ffc08f'], [19, '#3a2a68', '#e0749a'], [20.5, '#0f1538', '#2a2058'], [24, '#050a1f', '#101a40']];
function skyCols(h) {
  for (let i = 0; i < SKY.length - 1; i++) { const a = SKY[i], b = SKY[i + 1]; if (h >= a[0] && h <= b[0]) { const t = (h - a[0]) / (b[0] - a[0]); return [mixc(a[1], b[1], t), mixc(a[2], b[2], t)]; } }
  return [SKY[0][1], SKY[0][2]];
}
function sunTimes() { const d = new Date(gNow()), doy = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / DAY), c = Math.cos(2 * Math.PI * (doy - 172) / 365); return [6 - 1.1 * c, 18 + 1.4 * c]; }
const nightAmt = h => { const [sr, ss] = sunTimes(); if (h > sr + .6 && h < ss - .6) return 0; if (h <= sr - .4 || h >= ss + 1) return 1; return h < 12 ? clamp((sr + .6 - h) / 1, 0, 1) : clamp((h - (ss - .6)) / 1.6, 0, 1); };
function skySVG(o) {
  const h = o.hour, [c1, c2] = skyCols(h), [sr, ss] = sunTimes(), night = nightAmt(h), kind = o.wx.kind, u = o.u;
  const dayT = (h - sr) / (ss - sr), isDay = dayT >= 0 && dayT <= 1;
  let s = `<defs><linearGradient id="${u}sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
    <radialGradient id="${u}sun"><stop offset="0" stop-color="#fff6c8"/><stop offset=".35" stop-color="#ffd76a" stop-opacity=".9"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}mn"><stop offset="0" stop-color="#fffbe8"/><stop offset=".4" stop-color="#e8ecff" stop-opacity=".8"/><stop offset="1" stop-color="#9fb4ff" stop-opacity="0"/></radialGradient></defs>
    <rect width="400" height="560" fill="url(#${u}sk)"/>`;
  if (night > .05) { let st = ''; for (let i = 0; i < 46; i++) st += `<circle class="${o.anim ? 'gstar' : ''}" cx="${(RR('s' + i, 'x') * 400).toFixed(0)}" cy="${(RR('s' + i, 'y') * 330).toFixed(0)}" r="${(.5 + RR('s' + i, 'r') * 1.1).toFixed(1)}" fill="#fff" opacity="${(night * (.4 + RR('s' + i, 'o') * .6)).toFixed(2)}" style="animation-delay:${(RR('s' + i, 'd') * 4).toFixed(1)}s"/>`; s += st; }
  if (isDay && kind !== 'storm') { const t = dayT, x = 40 + 320 * t, y = 330 - 270 * Math.sin(Math.PI * t); s += `<circle cx="${x}" cy="${y}" r="70" fill="url(#${u}sun)" opacity="${kind === 'cloud' || kind === 'rain' ? .35 : 1}"/><circle cx="${x}" cy="${y}" r="20" fill="#fff4c4" opacity="${kind === 'cloud' || kind === 'rain' ? .5 : 1}"/>`; }
  else if (!isDay) { const nl = 24 - ss + sr, t = clamp(((h >= ss ? h - ss : h + 24 - ss)) / nl, 0, 1), x = 50 + 300 * t, y = 330 - 250 * Math.sin(Math.PI * t); s += `<circle cx="${x}" cy="${y}" r="52" fill="url(#${u}mn)" opacity=".8"/><circle cx="${x}" cy="${y}" r="17" fill="#fffbe8"/><circle cx="${x + 6}" cy="${y - 3}" r="15" fill="${mixc(c1, c2, .3)}" opacity=".0"/>`; }
  const nc = { clear: 2, part: 4, cloud: 6, fog: 5, rain: 6, snow: 5, storm: 7 }[kind], dark = (kind === 'rain' || kind === 'storm') ? .6 : kind === 'cloud' ? .35 : 0;
  const cc = mixc(mixc('#ffffff', '#8c93a8', dark), '#2a2f55', night * .75);
  for (let i = 0; i < nc; i++) { const y = 40 + RR('c' + i, 'y') * 190, x = RR('c' + i, 'x') * 440 - 40, sc = .7 + RR('c' + i, 's') * .9;
    s += `<g class="${o.anim ? 'gcloud' : ''}" style="animation-duration:${60 + RR('c' + i, 'd') * 70}s;animation-delay:-${RR('c' + i, 'o') * 90}s"><g transform="translate(${x} ${y}) scale(${sc})" fill="${cc}" opacity="${kind === 'fog' ? .55 : .86}"><ellipse cx="0" cy="0" rx="46" ry="15"/><ellipse cx="-22" cy="-9" rx="22" ry="16"/><ellipse cx="10" cy="-14" rx="26" ry="19"/><ellipse cx="30" cy="-3" rx="20" ry="12"/></g></g>`; }
  if ((kind === 'rain' || kind === 'storm') && o.anim) { let r = ''; for (let i = 0; i < 38; i++) r += `<line class="grain" x1="${(RR('r' + i, 'x') * 440 - 20).toFixed(0)}" y1="-30" x2="${(RR('r' + i, 'x') * 440 - 28).toFixed(0)}" y2="-8" style="animation-delay:-${(RR('r' + i, 'd') * 1.1).toFixed(2)}s;animation-duration:${(.7 + RR('r' + i, 's') * .5).toFixed(2)}s"/>`; s += `<g stroke="#cfe3ff" stroke-width="1.4" opacity=".6">${r}</g>`; }
  if (kind === 'fog') s += `<rect width="400" height="560" fill="#dfe6f0" opacity="${.22 * (1 - night * .6)}"/>`;
  if (o.items.includes('rainbow')) s += `<g opacity="${night > .5 ? .22 : (kind === 'rain' ? .75 : .5)}" fill="none" stroke-width="5">${['#ff5e6c', '#ffa24a', '#ffe14f', '#6fdc8c', '#5aa9ff', '#a77bff'].map((c, i) => `<path d="M-20 ${470 - i * 5} Q200 ${70 + i * 5} 420 ${470 - i * 5}" stroke="${c}"/>`).join('')}</g>`;
  return `<svg class="gsky" viewBox="0 0 400 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`;
}

/* ---------- رسم العالم: الأرض + النبتة + الزوّار + الزينة ---------- */
const LEAF = 'M0 0C4-7 13-8 19 0C13 8 4 7 0 0Z';
const GREENS = ['#58c07a', '#46a867', '#74d08a', '#3a9962', '#62c47f'];
function worldSVG(p, o) {
  const G = o.G, dF = depthOf(G), H = heightOf(G), w = o.wilt, night = o.night, u = o.u, anim = o.anim, wx = o.wx;
  const tint = c => night > .02 ? mixc(c, '#1a2050', night * .55) : c;
  const wc = (c, k) => tint(w > 0 ? mixc(c, k || '#a99552', w * .75) : c);
  const Vh = clamp(H * 1.22 + 112, 185, 610), Vw = Vh * 400 / 560, vx = 200 - Vw / 2, vy = 548 - Vh;
  const items = o.items, born = p.born || 0, days = o.days;
  const bloomP = clamp((G - 18) / 110, 0, 1) * .62, size = .9 + .25 * Math.min(Math.log2(1 + G / 60), 2.2), dens = 2 + Math.min(Math.log2(1 + G / 70) * 1.2, 3);
  const fx = o.fx; // {nextProg, nextId, fruitsUnclaimed, fallingAt}
  let defs = `<defs>
    <linearGradient id="${u}hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tint('#7ed488')}"/><stop offset="1" stop-color="${tint('#2f7a52')}"/></linearGradient>
    <linearGradient id="${u}hill2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tint('#5fbf78')}"/><stop offset="1" stop-color="${tint('#236246')}"/></linearGradient>
    <linearGradient id="${u}bark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${wc('#7a4a34', '#8a7050')}"/><stop offset="1" stop-color="${wc('#a8704f', '#a8906a')}"/></linearGradient>
    <radialGradient id="${u}gl"><stop offset="0" stop-color="#fff2b0" stop-opacity=".95"/><stop offset="1" stop-color="#ffb3d2" stop-opacity="0"/></radialGradient>
    <g id="${u}bl"><g>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-5.2" rx="3.6" ry="5.6" transform="rotate(${a})" fill="currentColor"/>`).join('')}</g><circle r="2.3" fill="#ffe27a"/><circle r="1" fill="#e49b2d"/></g></defs>`;
  let s = '';
  // ---- الأرض
  { let g = '';
    for (let i = 0; i < 26; i++) { const x = -80 + i * 20 + RR('hd' + i, 'x') * 8, y = 452 + RR('hd' + i, 'y') * 10, r = 15 + RR('hd' + i, 'r') * 8; g += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(0)}" fill="${tint(i % 2 ? '#2c7a4c' : '#378a56')}"/>`; }
    for (let i = 0; i < 50; i++) { const x = -70 + RR('hl' + i, 'x') * 540, y = 436 + RR('hl' + i, 'y') * 30; g += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(1.6 + RR('hl' + i, 'r') * 1.8).toFixed(1)}" fill="${tint(RR('hl' + i, 'c') > .5 ? '#55b878' : '#1f6a42')}" opacity=".8"/>`; }
    for (let i = 0; i < 9; i++) g += `<g transform="translate(${(-40 + RR('hf' + i, 'x') * 480).toFixed(0)} ${(446 + RR('hf' + i, 'y') * 12).toFixed(0)})" style="color:${tint(['#ff8fb6', '#fff', '#ffd05a'][i % 3])}"><use href="#${u}bl" transform="scale(.6)"/></g>`;
    s += `<g>${g}</g>`; }
  s += `<ellipse cx="200" cy="640" rx="620" ry="190" fill="url(#${u}hill2)"/><ellipse cx="210" cy="600" rx="420" ry="132" fill="url(#${u}hill)"/>`;

  // عشب مقصوص بخطوط، ممر حجري، أحواض زهور، ظل الشجرة
  { let L = `<clipPath id="${u}cl"><ellipse cx="210" cy="600" rx="420" ry="132"/></clipPath><g clip-path="url(#${u}cl)">`;
    for (let i = -9; i < 10; i++) L += `<path d="M${200 + i * 26} 470L${200 + i * 26 + 26} 470L${200 + (i + 1) * 80} 650L${200 + i * 80} 650Z" fill="${i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,30,10,.08)'}"/>`;
    L += `</g><ellipse cx="200" cy="476" rx="78" ry="11" fill="rgba(0,20,10,.22)"/>`;
    [[188, 600], [212, 572], [195, 549], [208, 530], [198, 515], [203, 503], [200, 493]].forEach(([x, y]) => { const rx = 7 + (y - 480) / 120 * 19, ry = rx * .38; L += `<ellipse cx="${x}" cy="${y + 2}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="rgba(0,0,0,.22)"/><ellipse cx="${x}" cy="${y}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${tint('#d6cfc3')}"/><ellipse cx="${x - rx * .15}" cy="${y - ry * .2}" rx="${(rx * .7).toFixed(1)}" ry="${(ry * .55).toFixed(1)}" fill="${tint('#ece6da')}"/>`; });
    [[96, 566], [304, 574]].forEach(([bx, by], b) => { L += `<ellipse cx="${bx}" cy="${by + 3}" rx="40" ry="10" fill="rgba(0,0,0,.2)"/><ellipse cx="${bx}" cy="${by}" rx="38" ry="9.5" fill="${tint('#6b4430')}"/><ellipse cx="${bx}" cy="${by - 1.5}" rx="33" ry="7" fill="${tint('#7e5238')}"/>`;
      for (let i = 0; i < 7; i++) { const fx = bx - 28 + i * 9.3 + RR('bd' + b + i, 'x') * 3, fy = by - 2 + RR('bd' + b + i, 'y') * 4, c = ['#ff8fb6', '#ffd05a', '#c9a0ff', '#ff7a6a', '#ffffff'][(i + b * 2) % 5]; L += `<g transform="translate(${fx.toFixed(0)} ${fy.toFixed(0)})"><path d="M0 0v-${9 + (i % 3) * 3}" stroke="${tint('#3c9a62')}" stroke-width="1.5"/><g transform="translate(0 -${10 + (i % 3) * 3}) scale(${(.65 + (i % 3) * .1).toFixed(2)})" style="color:${tint(c)}"><use href="#${u}bl"/></g></g>`; } });
    s += L; }
  if (items.includes('pond')) s += `<g><ellipse cx="318" cy="506" rx="46" ry="12" fill="${tint('#4aa6d8')}"/><ellipse cx="318" cy="504" rx="40" ry="9" fill="${tint('#7fd0f0')}" opacity=".7"/><g fill="${tint('#3c9a62')}"><ellipse cx="308" cy="505" rx="9" ry="3.2"/><ellipse cx="330" cy="507" rx="8" ry="3"/></g><g transform="translate(309 502)" style="color:${tint('#ffb3d2')}"><use href="#${u}bl" transform="scale(.8)"/></g></g>`;
  // عشب
  for (let i = 0; i < 38; i++) { const x = RR('g' + i, 'x') * 560 - 80, y = 470 + RR('g' + i, 'y') * 52, hh = 6 + RR('g' + i, 'h') * 9; s += `<path d="M${x} ${y}q-1.5-${hh * .6} -3-${hh}M${x} ${y}q1-${hh * .7} 4-${hh * .9}M${x} ${y}q0-${hh * .5} 0-${hh * .7}" stroke="${tint(i % 3 ? '#4fb06f' : '#74d08a')}" stroke-width="1.7" fill="none" stroke-linecap="round"/>`; }
  // أزهار الأرض (المفتوحة)
  p.flowers.filter(f => f.open).slice(-16).forEach((f, i) => { const x = 40 + RR('f' + f.n, 'x') * 330, y = 482 + RR('f' + f.n, 'y') * 34; s += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><path d="M0 0v-8" stroke="${tint('#3c9a62')}" stroke-width="1.6"/><g transform="translate(0 -9) scale(${(.7 + RR('f' + f.n, 's') * .35).toFixed(2)})" style="color:${tint(flowerColor(f))}"><use href="#${u}bl"/></g></g>`; });
  if (items.includes('mush')) s += `<g transform="translate(88 508)">${[[0, 0, 1], [14, 4, .7], [-12, 5, .6]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-2" y="-8" width="4" height="9" rx="2" fill="${tint('#f6e8d6')}"/><path d="M-9 -7a9 7 0 0 1 18 0z" fill="${tint('#ff6b8a')}"/><circle cx="-3" cy="-10" r="1.4" fill="#fff"/><circle cx="3" cy="-8.5" r="1.1" fill="#fff"/></g>`).join('')}</g>`;
  if (items.includes('fence')) { let f = ''; for (let i = 0; i < 6; i++) f += `<rect x="${32 + i * 15}" y="${474 + (i % 2)}" width="8" height="30" rx="2.5" fill="${tint('#d9b88f')}"/><path d="M${32 + i * 15} ${474 + (i % 2)}l4-6 4 6z" fill="${tint('#d9b88f')}"/>`; s += f + `<rect x="30" y="486" width="92" height="4" fill="${tint('#b8946a')}"/><rect x="30" y="497" width="92" height="4" fill="${tint('#b8946a')}"/>`; }
  if (items.includes('bench')) s += `<g transform="translate(305 470)"><rect x="-24" y="12" width="48" height="6" rx="3" fill="${tint('#a87650')}"/><rect x="-22" y="0" width="44" height="5" rx="2.5" fill="${tint('#a87650')}"/><rect x="-20" y="18" width="4" height="12" fill="${tint('#7a5236')}"/><rect x="16" y="18" width="4" height="12" fill="${tint('#7a5236')}"/><text x="0" y="-4" font-size="10" text-anchor="middle" opacity=".9">💗</text></g>`;
  if (items.includes('house')) s += `<g transform="translate(352 392)"><rect x="-2" y="20" width="4" height="86" fill="${tint('#8a5a3c')}"/><rect x="-16" y="0" width="32" height="26" rx="3" fill="${tint('#e9a98a')}"/><path d="M-20 2l20-17 20 17z" fill="${tint('#c4506e')}"/><circle cx="0" cy="12" r="5" fill="${tint('#4a2a2a')}"/></g>`;
  if (items.includes('lantern')) s += `<g transform="translate(46 410)"><rect x="-1.5" y="0" width="3" height="96" fill="${tint('#6d4a36')}"/><path d="M0 8q16 0 16 10" stroke="${tint('#6d4a36')}" stroke-width="3" fill="none"/><g transform="translate(16 18)"><circle r="${night > .3 ? 26 : 0}" fill="url(#${u}gl)" opacity=".9"/><rect x="-6" y="0" width="12" height="16" rx="3" fill="#ffcf6a" stroke="#c4506e" stroke-width="2"/><rect x="-4" y="-4" width="8" height="4" fill="#c4506e"/></g></g>`;
  if (items.includes('balloons')) s += `<g class="${anim ? 'gbal' : ''}">${[['#ff5f8c', 70, 150], ['#ffcf5a', 332, 120], ['#c9a0ff', 52, 200]].map(([c, x, y], i) => `<g transform="translate(${x} ${y})" style="animation-delay:-${i * 1.3}s"><path d="M0 0c-7 0-10 8-10 14 0 7 6 10 10 12 4-2 10-5 10-12 0-6-3-14-10-14z" fill="${tint(c)}"/><path d="M0 26q-3 14 2 28" stroke="#fff" stroke-opacity=".6" fill="none"/></g>`).join('')}</g>`;
  // ---- زينة جديدة (متحركة)
  if (items.includes('windmill')) s += `<g transform="translate(150 480)"><path d="M-9 0L-5 -46H5L9 0Z" fill="${tint('#e8d5b5')}"/><rect x="-3" y="-14" width="6" height="14" rx="3" fill="${tint('#8a5a3c')}"/><path d="M-7 -46L0 -57L7 -46Z" fill="${tint('#c0504a')}"/><g transform="translate(0 -46)">${anim ? '<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="7s" repeatCount="indefinite" additive="sum"/>' : ''}${[0, 90, 180, 270].map(a => `<g transform="rotate(${a})"><rect x="-1.4" y="-30" width="2.8" height="30" rx="1" fill="${tint('#8a6a46')}"/><rect x="1.4" y="-30" width="11" height="9" rx="1" fill="${tint('#fff')}" opacity=".92"/></g>`).join('')}<circle r="3.4" fill="${tint('#c0504a')}"/></g></g>`;
  if (items.includes('sunflowers')) s += `<g transform="translate(262 498)">${[[0, 0, 1], [20, 6, .8], [-18, 8, .72]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0V-34" stroke="${tint('#3c8a52')}" stroke-width="3"/><path d="M0 -12q10 -4 12 -12q-9 0 -12 12Z" fill="${tint('#4aa264')}"/><g transform="translate(0 -38)">${[0, 30, 60, 90, 120, 150].map(a => `<ellipse cy="-9" rx="3.6" ry="8" fill="${tint('#ffd23f')}" transform="rotate(${a})"/>`).join('')}<circle r="6.4" fill="${tint('#6b3f1e')}"/><circle r="3" fill="${tint('#8a5a2c')}"/></g></g>`).join('')}</g>`;
  if (items.includes('fountain')) s += `<g transform="translate(238 538)"><ellipse cx="0" cy="3" rx="30" ry="8" fill="${tint('#9fb4c8')}"/><ellipse cx="0" cy="0" rx="26" ry="6.5" fill="${tint('#6fc6ee')}"/><rect x="-3" y="-20" width="6" height="20" rx="2" fill="${tint('#c8d4e0')}"/><ellipse cx="0" cy="-20" rx="10" ry="3" fill="${tint('#b8c8d8')}"/>${[-6, 0, 6].map((x, i) => `<circle cx="${x}" cy="-26" r="1.8" fill="#cdeeff">${anim ? `<animate attributeName="cy" values="-26;-40;-8" dur="${1.3 + i * .25}s" repeatCount="indefinite"/><animate attributeName="cx" values="${x};${x * 2.4};${x * 3.4}" dur="${1.3 + i * .25}s" repeatCount="indefinite"/>` : ''}</circle>`).join('')}</g>`;
  if (items.includes('gnome')) s += `<g transform="translate(128 532)"><ellipse cx="0" cy="2" rx="11" ry="3" fill="rgba(0,0,0,.2)"/><path d="M-8 0Q-9 -14 0 -16Q9 -14 8 0Z" fill="${tint('#3c78d8')}"/><circle cx="0" cy="-19" r="6" fill="${tint('#f6d2b0')}"/><path d="M-6 -17Q0 -5 6 -17Q0 -12 -6 -17Z" fill="${tint('#fff')}"/><circle cx="0" cy="-18" r="1.6" fill="${tint('#e8a890')}"/><path d="M-7 -22L0 -42L7 -22Z" fill="${tint('#d92f3a')}"/></g>`;
  if (items.includes('tulips')) s += `<g transform="translate(176 540)">${['#ff6b9a', '#ffd23f', '#c06bff', '#ff8a4a', '#fff'].map((c, i) => `<g transform="translate(${(i - 2) * 9} ${(i % 2) * 3})"><path d="M0 0V-20" stroke="${tint('#3c8a52')}" stroke-width="2"/><path d="M-4 -20Q-5 -29 0 -30Q5 -29 4 -20Q0 -17 -4 -20Z" fill="${tint(c)}"/><path d="M0 -4q6 -3 7 -10q-6 2 -7 10Z" fill="${tint('#4aa264')}"/></g>`).join('')}</g>`;
  if (items.includes('bunny')) s += `<g transform="translate(292 548)"><ellipse cx="0" cy="3" rx="13" ry="3.5" fill="rgba(0,0,0,.2)"/><ellipse cx="0" cy="-6" rx="10" ry="8" fill="${tint('#f4ece4')}"/><circle cx="7" cy="-11" r="6" fill="${tint('#f4ece4')}"/><ellipse cx="5.5" cy="-23" rx="2.2" ry="7" fill="${tint('#f4ece4')}" transform="rotate(-8 5.5 -23)"/><ellipse cx="10" cy="-23" rx="2.2" ry="7" fill="${tint('#f4ece4')}" transform="rotate(8 10 -23)"/><circle cx="9" cy="-12" r="1.2" fill="#2a1f1f"/><circle cx="-10" cy="-6" r="3" fill="#fff"/><ellipse cx="12" cy="-10" rx="1.4" ry="1" fill="#ffa6c0"/>${anim ? '<animateTransform attributeName="transform" type="translate" values="292 548;292 544;292 548" dur="2.6s" repeatCount="indefinite"/>' : ''}</g>`;
  if (items.includes('kite')) s += `<g>${anim ? '<animateTransform attributeName="transform" type="translate" values="0 0;10 -14;-6 -6;0 0" dur="7s" repeatCount="indefinite"/>' : ''}<path d="M96 168L118 190L96 214L74 190Z" fill="${tint('#ff5f8c')}"/><path d="M96 168L96 214M74 190L118 190" stroke="${tint('#fff')}" stroke-width="1.4"/><path d="M96 214q-10 20 4 34t-4 32" stroke="${tint('#ffd23f')}" stroke-width="2" fill="none"/>${[[100, 236], [96, 258]].map(([x, y]) => `<path d="M${x - 5} ${y}l10 0l-5 7z" fill="${tint('#5aa9ff')}"/>`).join('')}</g>`;
  if (items.includes('hotair')) s += `<g>${anim ? '<animateTransform attributeName="transform" type="translate" values="0 0;-8 -10;6 -4;0 0" dur="9s" repeatCount="indefinite"/>' : ''}<g transform="translate(300 160)"><ellipse cx="0" cy="-18" rx="19" ry="24" fill="${tint('#ff7a6a')}"/><path d="M-19 -18Q0 -2 19 -18" fill="none" stroke="${tint('#fff')}" stroke-width="3"/><path d="M-10 -4L-6 12M10 -4L6 12" stroke="#6d4a36" stroke-width="1.4"/><rect x="-7" y="12" width="14" height="9" rx="2" fill="${tint('#c98f5a')}"/></g></g>`;
  // ظل الشجرة
  s += `<ellipse cx="200" cy="478" rx="${Math.min(130, 18 + H * .32)}" ry="${Math.min(15, 4 + H * .04)}" fill="#0b2a1a" opacity=".28"/>`;
  // ---- البذرة
  if (G <= 0) {
    s += `<g><ellipse cx="200" cy="470" rx="22" ry="7" fill="${tint('#6b4430')}"/><ellipse cx="200" cy="466" rx="14" ry="5" fill="${tint('#7e5238')}"/><g class="${anim ? 'gseed' : ''}"><ellipse cx="200" cy="456" rx="6" ry="8" fill="#d8a15a"/><path d="M200 450q-3 6 0 12" stroke="#a8742f" fill="none" stroke-width="1.5"/></g></g>`;
  } else {
    // ---- الشجرة
    const tips = {}; let count = 0;
    const SW = (wx.wind || 8), swd = clamp(7.5 - SW * .18, 2.6, 7.5);
    const leafAt = (id, x, y, ang, k, hi) => {
      const sd = RR(id, 'L' + hi), dir = sd > .5 ? 1 : -1, rot = ang * 57.3 - 90 + dir * (35 + RR(id, 'a' + hi) * 40) + w * 55 * dir, sc = (k * size * (.75 + RR(id, 'sz' + hi) * .6)).toFixed(2);
      const col = wc(GREENS[Math.floor(RR(id, 'gc' + hi) * GREENS.length)], '#b09a4a');
      return `<path d="${LEAF}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)}) scale(${sc})" fill="${col}"/>`;
    };
    const build = (id, x, y, ang, len, wd, lvl) => {
      const f = clamp(dF - lvl, 0, 1); if (f <= .004) return '';
      const L = len * f, droop = w * .3 * Math.sign(Math.sin(ang) || 1) * (lvl + 1) * .12;
      let a = ang + (RR(id, 'b') - .5) * .22 + droop;
      const x2 = x + Math.sin(a) * L, y2 = y - Math.cos(a) * L, cx = x + Math.sin(a + (RR(id, 'c') - .5) * .5) * L * .55, cy = y - Math.cos(a) * L * .5;
      const sw = Math.max(1.6, wd * (.4 + .6 * f));
      let out = `<path d="M${x.toFixed(1)} ${y.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="url(#${u}bark)" stroke-width="${sw.toFixed(1)}" fill="none" stroke-linecap="round"/>`;
      tips[id] = { x: x2, y: y2, f, lvl, L };
      // أوراق
      const lc = lvl === 0 ? (G < 8 ? 2 : 0) : Math.round(dens * (lvl >= 2 ? 1.2 : .7) * f);
      if (lvl === 0 && G < 8) { const k = (.9 + G * .08) * f; out += leafAt(id, x2, y2, a - .9, k * 1.1, 1) + leafAt(id, x2, y2, a + .9, k * 1.1, 2); }
      for (let i = 0; i < lc; i++) { const t = .35 + (i / Math.max(1, lc)) * .65, px = lerp(x, x2, t), py = lerp(y, y2, t); out += leafAt(id, px, py, a, (lvl >= 3 ? .8 : .7) * f, i); }
      if (lvl >= 2 && f > .5) { out += leafAt(id, x2, y2, a, .95 * f, 9) + leafAt(id, x2, y2, a - .6, .8 * f, 8); }
      // أزهار الشجرة
      if (lvl >= 3 && f > .7 && RR(id, 'bl') < bloomP) { const sc = (.75 + RR(id, 'bs') * .5) * size * .85; out += `<g transform="translate(${x2.toFixed(1)} ${y2.toFixed(1)}) scale(${sc.toFixed(2)})" style="color:${tint(FL_COLS[Math.floor(RR(id, 'bc') * FL_COLS.length)])}"><use href="#${u}bl"/></g>`; count++; }
      // أبناء
      if (lvl < 6) {
        const lead = build(id + '0', x2, y2, a + (RR(id, 'l') - .5) * .35, len * .8, wd * .72, lvl + 1);
        const sp = (.55 + RR(id, 's') * .3) * (RR(id, 'd') > .5 ? 1 : -1), tt = .55 + RR(id, 't') * .2;
        const side = build(id + '1', lerp(x, x2, tt), lerp(y, y2, tt), a + sp, len * .64, wd * .6, lvl + 1);
        const side2 = lvl >= 2 && lvl < 5 && RR(id, 'x') > .45 ? build(id + '2', lerp(x, x2, .35), lerp(y, y2, .35), a - sp * .9, len * .5, wd * .5, lvl + 1) : '';
        out += side2 + side + lead;
      }
      if (anim && lvl >= 1 && lvl <= 3) {
        const amp = (.8 + lvl * .5) * (1 + SW / 30) * (1 - w * .6);
        out = `<g class="gsw" style="transform-origin:${x.toFixed(0)}px ${y.toFixed(0)}px;--r1:${(-amp).toFixed(2)}deg;--r2:${amp.toFixed(2)}deg;animation-duration:${(swd + RR(id, 'sd') * 1.6).toFixed(1)}s;animation-delay:-${(RR(id, 'sl') * 5).toFixed(1)}s">${out}</g>`;
      }
      return out;
    };
    const w0 = 3.5 + 10 * (1 - Math.exp(-G / 40)) + Math.min(5, Math.log2(1 + G / 120) * 2.2);
    let tree = build('r', 200, 472, w * .05, H / 3.05, w0, 0);
    // ميزات مرتبطة بعقد محددة (ثمار / الزهرة الجاية / عصفور) — فوق الأغصان
    let extra = '';
    const tip = id => { const t = tips[id]; return t && t.f > .85 ? t : null; };
    if (fx.nextId) { const t = tip(fx.nextId); if (t) { const sc = .5 + fx.nextProg * .95; if (!fx.falling) extra += `<g transform="translate(${t.x.toFixed(1)} ${t.y.toFixed(1)})"><circle r="${(16 + fx.nextProg * 14).toFixed(0)}" fill="url(#${u}gl)" class="${anim ? 'gglow' : ''}"/><g transform="scale(${sc.toFixed(2)})" style="color:${tint('#ff7fae')}"><use href="#${u}bl"/></g></g>`; fx.nextPos = { x: t.x, y: t.y }; } }
    (fx.fruitIds || []).forEach(id => { const t = tip(id); if (t) extra += `<g transform="translate(${t.x.toFixed(1)} ${t.y.toFixed(1)})" data-act="fruit" class="gfruit"><path d="M0 0v6" stroke="#6a4a2a" stroke-width="1.5"/><circle cy="14" r="8" fill="${tint('#d6203c')}"/><circle cx="-2.5" cy="11.5" r="2.6" fill="#fff" opacity=".35"/><path d="M-3.5 6.5l1.5 2.6 1.5-2.6 1.5 2.6 1.5-2.6" fill="${tint('#f2b53a')}"/><circle cy="14" r="22" fill="url(#${u}gl)" class="${anim ? 'gglow' : ''}" pointer-events="all"/></g>`; });
    if (days >= 21 && o.visible.bird) { const t = tips['r1'] && tips['r1'].f > .9 ? tips['r1'] : null; if (t) extra += `<g transform="translate(${(t.x - 6).toFixed(1)} ${(t.y - 2).toFixed(1)})"><g class="${anim ? 'gbird' : ''}"><ellipse cx="0" cy="-5" rx="6.5" ry="5" fill="${tint('#5aa9ff')}"/><circle cx="5" cy="-9" r="3.6" fill="${tint('#5aa9ff')}"/><path d="M8.6-9l3.6 1.3-3.6 1z" fill="#ffb347"/><path d="M-6-4l-8 2.5 7-6z" fill="${tint('#3b82d4')}"/><circle cx="6" cy="-9.6" r=".9" fill="#111"/></g></g>`; }
    // جذع + بذرة صغيرة عند القاعدة
    s += `<ellipse cx="200" cy="474" rx="${(10 + w0 * .9).toFixed(0)}" ry="4" fill="${tint('#6b4430')}"/>`;
    s += tree + extra;
    if (items.includes('lights')) { const R2 = Math.min(150, 40 + H * .36), y0 = 472 - H * .62; let d = ''; for (let i = 0; i <= 12; i++) { const t = i / 12, x = 200 - R2 + t * 2 * R2, y = y0 + Math.sin(t * Math.PI) * 26; d += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="2.8" fill="${['#ffd76a', '#ff9ecb', '#9fe0ff'][i % 3]}" class="${anim ? 'gtw' : ''}" style="animation-delay:${(i * .23).toFixed(2)}s"/>`; } s += `<path d="M${200 - R2} ${y0} Q200 ${y0 + 52} ${200 + R2} ${y0}" stroke="#ffffff" stroke-opacity=".28" fill="none"/>` + d; }
    s += `<g id="gcnt" data-bl="${count}"></g>`;
  }
  // ---- الزهور الساقطة (لم تُفتح بعد)
  p.flowers.filter(f => !f.open).slice(-4).forEach((f, i) => { const x = 140 + i * 36 + RR('u' + f.n, 'x') * 14, y = 494 + (i % 2) * 8; s += `<g transform="translate(${x.toFixed(0)} ${y})" data-act="flower" data-n="${f.n}" class="gfall"><circle r="26" fill="url(#${u}gl)" class="${anim ? 'gglow' : ''}"/><g style="color:${flowerColor(f)}" transform="scale(1.7)"><use href="#${u}bl"/></g></g>`; });
  if (fx.falling && fx.nextPos) s += `<g transform="translate(${fx.nextPos.x.toFixed(0)} ${fx.nextPos.y.toFixed(0)})"><g class="gdrop" style="--dx:${(fx.fallTo.x - fx.nextPos.x).toFixed(0)}px;--dy:${(fx.fallTo.y - fx.nextPos.y).toFixed(0)}px"><g style="color:${fx.fallColor}" transform="scale(1.45)"><use href="#${u}bl"/></g></g></g>`;
  // ---- الزوّار
  const vis = o.visible;
  if (vis.cat) s += `<g transform="translate(262 482)"><ellipse cx="0" cy="2" rx="15" ry="9" fill="${tint('#f0b073')}"/><circle cx="-12" cy="-3" r="7" fill="${tint('#f0b073')}"/><path d="M-17-8l2-6 4 5zM-9-9l3-5 2 6z" fill="${tint('#f0b073')}"/><path d="M14 4q10-2 6-10" stroke="${tint('#f0b073')}" stroke-width="4" fill="none" stroke-linecap="round"/>${night > .3 ? `<path d="M-14-3q2 1 4 0" stroke="#2a1a1a" fill="none"/><text class="${anim ? 'gz' : ''}" x="-4" y="-14" font-size="9" fill="#cfd8ff">z</text><text class="${anim ? 'gz' : ''}" x="3" y="-22" font-size="12" fill="#cfd8ff" style="animation-delay:.8s">Z</text>` : `<circle cx="-14" cy="-4" r="1" fill="#222"/><circle cx="-10" cy="-4" r="1" fill="#222"/>`}</g>`;
  if (vis.ladybug) s += `<g transform="translate(168 478)"><g class="${anim ? 'glady' : ''}"><ellipse rx="4.5" ry="3.6" fill="#e0243c"/><circle cx="4" cy="0" r="2" fill="#222"/><circle cx="-1" cy="-1" r=".8" fill="#222"/><circle cx="-1.5" cy="1.4" r=".8" fill="#222"/></g></g>`;
  if (vis.butterfly) s += `<g class="${anim ? 'gfly1' : ''}" style="--cx:200px;--cy:${(472 - H * .45).toFixed(0)}px"><g class="${anim ? 'gwing' : ''}"><ellipse cx="-5" cy="-2" rx="5" ry="7" fill="#ffa6d0" transform="rotate(-20 -5 -2)"/><ellipse cx="5" cy="-2" rx="5" ry="7" fill="#ffa6d0" transform="rotate(20 5 -2)"/><ellipse cx="-4" cy="5" rx="3.5" ry="4.5" fill="#c9a0ff"/><ellipse cx="4" cy="5" rx="3.5" ry="4.5" fill="#c9a0ff"/></g><rect x="-.8" y="-6" width="1.6" height="13" rx=".8" fill="#4a2a4a"/></g>`;
  if (vis.bee) s += `<g class="${anim ? 'gfly2' : ''}" style="--cx:${(200 + 40).toFixed(0)}px;--cy:${(472 - H * .55).toFixed(0)}px"><ellipse rx="6" ry="4.2" fill="#ffd23c"/><path d="M-2-4v8M2-4v8" stroke="#2a2a2a" stroke-width="1.8"/><ellipse cx="-1" cy="-5" rx="3.4" ry="2.2" fill="#fff" opacity=".7" class="${anim ? 'gwing' : ''}"/></g>`;
  if (vis.firefly) { let ff = ''; for (let i = 0; i < 12; i++) ff += `<circle cx="${(60 + RR('ff' + i, 'x') * 280).toFixed(0)}" cy="${(472 - 20 - RR('ff' + i, 'y') * Math.max(120, H * .8)).toFixed(0)}" r="2.3" fill="#e9ff7a" class="${anim ? 'gff' : ''}" style="animation-delay:-${(RR('ff' + i, 'd') * 6).toFixed(1)}s;animation-duration:${(4 + RR('ff' + i, 'p') * 4).toFixed(1)}s"/>`; s += `<g opacity="${(night * .95).toFixed(2)}">${ff}</g>`; }
  if (anim && (wx.kind === 'rain' || wx.kind === 'storm')) s += `<rect x="${vx}" y="${vy}" width="${Vw}" height="${Vh}" fill="#0b1a33" opacity=".12"/>`;
  return `<svg class="gworld" viewBox="${vx.toFixed(1)} ${vy.toFixed(1)} ${Vw.toFixed(1)} ${Vh.toFixed(1)}" preserveAspectRatio="xMidYMax meet">${defs}${s}</svg>`;
}

/* ---------- تركيب المشهد ---------- */
function gOpts(p, G, anim, extra) {
  const hour = gHour(), wx = wxNow(), u = 'g' + (++gUid) + '_', days = ageDays(p), items = p.owned.filter(i => !p.off.includes(i)), night = nightAmt(hour);
  const unseen = p.flowers.length, due = p.born ? Math.floor((gNow() - p.born) / GD) : 0;
  const nextProg = p.born ? clamp((gNow() - (p.born + p.flowers.length * GD)) / GD, 0, 1) : 0;
  const fDue = p.born ? Math.floor((gNow() - p.born) / FD) : 0, fruitsLeft = clamp(fDue - p.fruits.length, 0, 3);
  const fx = { nextId: depthOf(G) >= 2.9 && p.born ? 'r10' : null, nextProg, fruitIds: ['r01', 'r11', 'r001'].slice(0, fruitsLeft) };
  const dayOn = night < .5;
  const visible = {};
  VISITORS.forEach(([k, , , need]) => { visible[k] = days >= need && p.born; });
  visible.butterfly = visible.butterfly && dayOn && !['rain', 'storm', 'snow'].includes(wx.kind);
  visible.bee = visible.bee && dayOn && ['clear', 'part'].includes(wx.kind);
  visible.ladybug = visible.ladybug && night < .8 && wx.kind !== 'storm';
  visible.bird = visible.bird && night < .6 && !['storm'].includes(wx.kind);
  visible.firefly = visible.firefly && night > .4 && !['rain', 'storm'].includes(wx.kind);
  visible.cat = visible.cat && wx.kind !== 'storm';
  return Object.assign({ G, hour, wx, u, days, items, night, wilt: wiltOf(p), anim, fx, visible }, extra || {});
}
function sceneInner(p, G, anim, extra) {
  const o = gOpts(p, G, anim, extra);
  return { sky: skySVG(o), world: worldSVG(p, o), o };
}
function miniScene(G, items, wilt) {
  const fake = Object.assign({}, PL_DEF, { born: gNow() - 60 * DAY, owned: items || [], off: [], flowers: [] });
  const o = gOpts(fake, G, false); o.wilt = wilt || 0; o.visible = {}; o.fx = { nextId: null, nextProg: 0, fruitIds: [] };
  return `<div class="gmini">${skySVG(o)}${worldSVG(fake, o)}</div>`;
}

/* ---------- الواجهة ---------- */
let gBusy = false, gRaf = 0, gFallN = 0;
const gEl = id => document.getElementById(id);
function gModal(html, cls) {
  const m = gEl('gModal'); m.className = 'on ' + (cls || ''); m.innerHTML = `<div class="gm-card glass" role="dialog" aria-modal="true">${html}</div>`;
  m.onclick = e => { if (cls === 'name' && !plGet().name) return; if (e.target === m || e.target.closest('[data-x]')) gClose(); };
}
function gClose() { const m = gEl('gModal'); m.className = ''; m.innerHTML = ''; }
function gTickState(p) { // يولّد الزهور المستحقة
  let made = 0;
  if (p.born && depthOf(p.G) >= 3 && wiltOf(p) < .35) {
    const due = Math.floor((gNow() - p.born) / GD);
    let n = p.flowers.length, cap = 0;
    while (n < due && cap < 4) { n++; cap++; p.flowers.push({ n, ts: Math.min(gNow(), p.born + n * GD), open: false }); made++; }
    if (n < due && cap >= 4) { /* تراكم قديم: نتجاوز الأقدم */ }
  }
  return made;
}
function gCountdown(ms) { const d = Math.floor(ms / DAY), h = Math.floor(ms % DAY / 36e5); return d > 0 ? `${d} يوم و${h} ساعة` : `${h} ساعة`; }
function gStatus(p) {
  if (!p.born) return 'بذرة تنتظر أول سقاية 🌰';
  const w = wiltOf(p), unopen = p.flowers.filter(f => !f.open).length;
  if (unopen) return `زهرة جديدة سقطت وتنتظرج 🌷`;
  if (w > .5) return 'نبتتنا عطشانة… اسقيها 💧';
  const left = WATER_MAX - watersToday(p);
  return left > 0 ? `باقي لج ${left === 2 ? 'سقايتين' : 'سقاية'} اليوم 💧` : 'نبتتنا ارتوت اليوم 💚';
}
/* هدية يومية: 250 💗 كل يوم للمتجر */
function dailyGrant() {
  try { const p = plGet(), d = new Date(gNow()).toDateString(); if (p.dg === d) return; p.dg = d; p.hearts += 250; plSet(p); setTimeout(() => { try { toast('🎁 هدية اليوم: +250 💗 للمتجر'); } catch (e) { } }, 600); } catch (e) { }
}
function renderGarden(soft) {
  dailyGrant();
  const p = plGet();
  if (!p.name) { // أول مرة: التسمية
    gModal(`<div class="gm-ic">🌱</div><h3 class="gold">سمّي نبتتنا</h3><p class="gm-p">هاي بذرة صغيرة من مصطفى إلج. اسقيها وشوفيها تكبر… وكل أسبوع تهديج زهرة فيها كلمة من قلبه.</p>
      <input type="text" id="gName" maxlength="18" placeholder="مثلاً: حُبّنا" aria-label="اسم النبتة"><button type="button" class="btn" id="gNameOk">ازرعيها 🌱</button>`, 'name');
    gEl('gNameOk').onclick = () => { const q = plGet(); q.name = gEl('gName').value.trim() || 'نبتتنا'; plSet(q); gClose(); renderGarden(); };
    setTimeout(() => { const i = gEl('gName'); i && i.focus(); }, 300);
  }
  const made = gTickState(p); if (made) { gFallN = p.flowers[p.flowers.length - 1].n; }
  // لقطة شهرية
  const d = new Date(gNow()), ym = d.getFullYear() + '-' + (d.getMonth() + 1);
  if (p.born && p.G > 0 && !p.snaps.some(s => s.ym === ym)) p.snaps.push({ ym, ts: gNow(), G: p.G, items: p.owned.filter(i => !p.off.includes(i)), fl: p.flowers.length, days: ageDays(p) });
  plSet(p);
  const fall = gFallN ? p.flowers.find(f => f.n === gFallN) : null;
  const sc = sceneInner(p, p.G, true);
  const wxn = wxNow(), wxText = `${WX_ICON[wxn.kind]} ${wxn.temp != null ? wxn.temp + '°' : ''} بغداد`;
  const wl = watersToday(p), left = WATER_MAX - wl;
  gEl('gScene').innerHTML = `<div class="gsky-w" id="gSky">${sc.sky}</div><div class="gworld-w" id="gWorld">${sc.world}</div>
    <div class="ghud top"><button type="button" class="gchip" id="gRename" aria-label="تغيير الاسم">🌱 ${esc(p.name || 'نبتتنا')} <small>· ${p.born ? 'يوم ' + (ageDays(p) + 1) : 'بذرة'}</small></button><span class="gchip" id="gWx">${wxText}</span></div>
    <div class="ghud bot"><span class="gchip heart">💗 <b id="gHearts">${p.hearts}</b></span><span class="gchip">${'💧'.repeat(wl)}${'<i class="e">💧</i>'.repeat(left)}</span></div>
    <div class="gcan" id="gCan" aria-hidden="true"><svg viewBox="0 0 80 60"><path d="M14 22h40v26a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6z" fill="#7fc4ff"/><path d="M54 28l18-12 3 5-17 14z" fill="#5aa9ff"/><path d="M14 26q-10 2-10 12" stroke="#5aa9ff" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="34" cy="22" rx="20" ry="4" fill="#bfe3ff"/></svg></div>
    <div class="gdrops" id="gDrops"></div>`;
  if (fall) { gAnimateFall(p, fall); }
  gFinishRender(p);
  loadWeather().then(w => { if (w && gEl('gWx') && $('v-garden').classList.contains('on')) { const k = wxNow(); gEl('gWx').textContent = `${WX_ICON[k.kind]} ${k.temp}° بغداد`; if (!gBusy) gRefreshScene(); } });
}
function gRefreshScene() {
  const p = plGet(); const sc = sceneInner(p, p.G, true);
  const s = gEl('gSky'), w = gEl('gWorld'); if (!s || !w) return; s.innerHTML = sc.sky; w.innerHTML = sc.world;
}
function gAnimateFall(p, f) {
  gFallN = 0;
  const sc = sceneInner(p, p.G, true), o = sc.o;
  // نخفي الزهرة الساقطة الجديدة من الأرض خلال السقوط
  const tmp = Object.assign({}, p, { flowers: p.flowers.filter(x => x.n !== f.n) });
  const o2 = gOpts(tmp, p.G, true, {}); o2.fx.falling = true; o2.fx.fallTo = { x: 150 + Math.random() * 100, y: 498 }; o2.fx.fallColor = flowerColor(f); o2.fx.nextId = 'r10'; o2.fx.nextProg = 1;
  gEl('gWorld').innerHTML = worldSVG(tmp, o2);
  setTimeout(() => { if ($('v-garden').classList.contains('on')) gRefreshScene(); }, 2600);
}
function gFinishRender(p) {
  const nextMs = p.born ? (p.born + p.flowers.length * GD) + GD - gNow() : 0;
  const fDue = p.born ? Math.floor((gNow() - p.born) / FD) : 0, fruitMs = p.born ? (p.born + (fDue + 1) * FD) - gNow() : 0;
  const w = wiltOf(p), grown = depthOf(p.G) >= 3;
  const ready = p.flowers.filter(f => !f.open).length;
  gEl('gStatus').textContent = gStatus(p);
  const left = WATER_MAX - watersToday(p);
  const wb = gEl('gWater'); wb.disabled = gBusy; wb.innerHTML = left > 0 ? `<span>💧</span> ${p.born ? 'اسقيها' : 'ازرعي واسقي'} <small>(${left} من ${WATER_MAX})</small>` : `<span>🌙</span> ارتوت… ارجعي باجر`;
  wb.classList.toggle('done', left <= 0);
  const prog = p.born ? clamp(1 - Math.max(0, nextMs) / GD, 0, 1) : 0;
  gEl('gInfo').innerHTML = `
    <div class="glass ginfo"><div class="gi-ic">🌷</div><div class="gi-t"><b>الزهرة الجاية</b><small>${!p.born ? 'تبدأ بعد أول سقاية' : ready ? 'زهرة تنتظرج على الأرض!' : !grown ? 'تنتظر تكبر النبتة أكثر 🌱' : w >= .35 ? 'تنتظر سقايتج 💧' : 'تسقط بعد ' + gCountdown(nextMs)}</small><div class="bar"><i style="width:${Math.round(prog * 100)}%"></i></div></div></div>
    <div class="glass ginfo"><div class="gi-ic">🍎</div><div class="gi-t"><b>الثمرة الجاية</b><small>${!p.born ? '—' : 'تنضج بعد ' + gCountdown(fruitMs) + ' (كل 30 يوم)'}</small><div class="bar"><i style="width:${p.born ? Math.round((1 - fruitMs / FD) * 100) : 0}%"></i></div></div></div>`;
  gEl('gVis').innerHTML = VISITORS.map(([k, ic2, n, need, hint]) => { const ok = p.born && ageDays(p) >= need; return `<div class="gv ${ok ? 'on' : ''}"><span>${ok ? ic2 : '🔒'}</span><b>${n}</b><small>${ok ? hint : 'بعد ' + Math.max(0, need - ageDays(p)) + ' يوم'}</small></div>`; }).join('');
  gEl('gFlowers').innerHTML = p.flowers.length ? [...p.flowers].reverse().map(f => `<button type="button" class="gf ${f.open ? '' : 'new'}" data-n="${f.n}" style="--fc:${flowerColor(f)}"><i><svg viewBox="-12 -12 24 24"><g style="color:${flowerColor(f)}">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-5.2" rx="3.6" ry="5.6" transform="rotate(${a})" fill="currentColor"/>`).join('')}<circle r="2.3" fill="#ffe27a"/></g></svg></i><b>زهرة ${f.n}</b><small>${new Date(f.ts).toLocaleDateString(LOC, { day: 'numeric', month: 'short' })}${f.open ? '' : ' · جديدة'}</small></button>`).join('') : '<div class="gempty">أول زهرة تسقط بعد 7 أيام من أول سقاية 🌷</div>';
  gEl('gFruits').innerHTML = p.fruits.length ? p.fruits.slice().reverse().map(f => `<div class="gcoupon ${f.used ? 'used' : ''}"><span>${f.c[0]}</span><div><b>${esc(f.c[1])}</b><small>ثمرة ${f.n} · ${new Date(f.ts).toLocaleDateString(LOC, { day: 'numeric', month: 'long' })}</small></div><button type="button" class="btn ghost sm" data-use="${f.n}">${f.used ? 'مستخدمة ✓' : 'استخدمتها'}</button></div>`).join('') : '<div class="gempty">أول ثمرة تنضج بعد 30 يوم 🍎 وفيها قسيمة من مصطفى</div>';
  gEl('gShop').innerHTML = `<div class="gdaily" style="grid-column:1/-1">🎁 <span>تنضاف لكم <b>250 💗</b> كل يوم · أعلى سعر بالمتجر <b>150</b></span></div>` + SHOP.map(([k, ic2, n, pr]) => { const own = p.owned.includes(k), on = own && !p.off.includes(k); return `<div class="gs ${own ? 'own' : ''}"><span>${ic2}</span><b>${n}</b>${own ? `<button type="button" class="btn ghost sm" data-tog="${k}">${on ? 'إخفاء' : 'إظهار'}</button>` : `<button type="button" class="btn sm" data-buy="${k}" ${p.hearts < pr ? 'data-low="1"' : ''}>💗 ${pr}</button>`}</div>`; }).join('');
  gEl('gSnaps').innerHTML = p.snaps.length ? p.snaps.slice().reverse().map(s => `<div class="gsn">${miniScene(s.G, s.items, 0)}<b>${new Date(s.ts).toLocaleDateString(LOC, { month: 'long', year: 'numeric' })}</b><small>يوم ${s.days + 1} · ${s.fl} زهرة</small></div>`).join('') : '<div class="gempty">أول لقطة تنحفظ لما تبدين السقاية 📸</div>';
}
/* ---------- السقاية ---------- */
function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
function gWater() {
  if (gBusy) return;
  const p = plGet(); if (!p.name) return;
  if (watersToday(p) >= WATER_MAX) { toast('ارتوت النبتة اليوم 🌙 ارجعي باجر'); return; }
  gBusy = true; tap(); gEl('gWater').disabled = true;
  const can = gEl('gCan'), dr = gEl('gDrops'); can.classList.add('pour');
  dr.innerHTML = Array.from({ length: 9 }, (_, i) => `<i style="left:${46 + (i % 5) * 3 + Math.random() * 3}%;animation-delay:${(.55 + i * .09).toFixed(2)}s"></i>`).join('');
  setTimeout(() => {
    const q = plGet(); if (!q.born) q.born = gNow();
    const from = q.G; q.G += 1; q.waters.push(gNow()); q.waters = q.waters.slice(-40); q.hearts += 5; plSet(q);
    const t0 = performance.now(), dur = 2000; const w = gEl('gWorld');
    cancelAnimationFrame(gRaf);
    const step = now => {
      const t = clamp((now - t0) / dur, 0, 1), G = lerp(from, q.G, easeOut(t));
      w.innerHTML = sceneInner(q, G, false).world;
      if (t < 1) gRaf = requestAnimationFrame(step); else { can.classList.remove('pour'); dr.innerHTML = ''; gBusy = false; toast('+1 💧  +5 💗 كبرت نبتتنا'); gAfterWater(); }
    };
    gRaf = requestAnimationFrame(step);
  }, 1000);
}
function gAfterWater() {
  const p = plGet(); const made = gTickState(p); if (made) gFallN = p.flowers[p.flowers.length - 1].n; plSet(p);
  renderGarden();
}
/* ---------- الزهور والثمار ---------- */
function showFlower(n) {
  const p = plGet(), f = p.flowers.find(x => x.n === n); if (!f) return;
  const first = !f.open; if (first) { f.open = true; p.hearts += 25; plSet(p); }
  const tone = flowerTone(f.ts)[1], msg = flowerMsg(f.n, f.ts, p.name);
  gModal(`<div class="gm-flower" style="color:${flowerColor(f)}"><svg viewBox="-14 -14 28 28"><g>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-5.2" rx="3.6" ry="5.6" transform="rotate(${a})" fill="currentColor"/>`).join('')}<circle r="2.3" fill="#ffe27a"/></g></svg></div>
    <div class="eyebrow">زهرة رقم ${f.n}${tone ? ' · ' + tone : ''}</div><div class="gm-msg">${esc(msg).replace(/\n/g, '<br>')}</div>
    <small class="gm-d">${new Date(f.ts).toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}${first ? ' · +25 💗' : ''}</small>
    <button type="button" class="btn" data-x>شكراً يا قلبي 💗</button>`, 'flower');
  if (first) { tap(); renderGarden(); }
}
function pickFruit() {
  const p = plGet(), fDue = Math.floor((gNow() - p.born) / FD); if (fDue <= p.fruits.length) return;
  const n = p.fruits.length + 1, c = COUPONS[perm(n, COUPONS.length, 5)];
  p.fruits.push({ n, ts: gNow(), c, used: false }); p.hearts += 60; plSet(p); tap();
  gModal(`<div class="gm-fruit">🍎</div><div class="eyebrow">ثمرة رقم ${n} · نضجت اليوم</div><div class="gm-coupon"><span>${c[0]}</span><b>${esc(c[1])}</b></div>
    <p class="gm-p">اعرضيها لمصطفى وقت ما تريدين 💗 · +60 💗</p><button type="button" class="btn" data-x>أحلى هدية 🥹</button>`, 'fruit');
  renderGarden();
}

/* ---------- أحداث ---------- */
$('gWater').onclick = gWater;
$('gScene').addEventListener('click', e => {
  const a = e.target.closest('[data-act]'); if (!a) { if (e.target.closest('#gRename')) gRename(); return; }
  if (a.dataset.act === 'flower') showFlower(+a.dataset.n); else if (a.dataset.act === 'fruit') pickFruit();
});
function gRename() {
  const p = plGet();
  gModal(`<div class="gm-ic">🌱</div><h3 class="gold">اسم النبتة</h3><input type="text" id="gName" maxlength="18" value="${esc(p.name)}" aria-label="اسم النبتة"><button type="button" class="btn" id="gNameOk">حفظ</button>`, 'name');
  gEl('gNameOk').onclick = () => { const q = plGet(); q.name = gEl('gName').value.trim() || q.name; plSet(q); gClose(); renderGarden(); };
}
$('gFlowers').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) showFlower(+b.dataset.n); });
$('gFruits').addEventListener('click', e => { const b = e.target.closest('[data-use]'); if (!b) return; const p = plGet(), f = p.fruits.find(x => x.n === +b.dataset.use); if (f) { f.used = !f.used; plSet(p); renderGarden(); } });
$('gShop').addEventListener('click', e => {
  const buy = e.target.closest('[data-buy]'), tg = e.target.closest('[data-tog]');
  const p = plGet();
  if (buy) { const it = SHOP.find(s => s[0] === buy.dataset.buy); if (p.hearts < it[3]) { toast(`تحتاجين ${it[3] - p.hearts} 💗 زيادة · اسقي وافتحي الزهور`); return; } p.hearts -= it[3]; p.owned.push(it[0]); plSet(p); toast(`${it[1]} صارت بحديقتنا!`); tap(); renderGarden(); }
  if (tg) { const k = tg.dataset.tog; p.off = p.off.includes(k) ? p.off.filter(x => x !== k) : p.off.concat(k); plSet(p); renderGarden(); }
});
setInterval(() => { if (isIn() && $('v-garden').classList.contains('on') && !gBusy && !$('gModal').classList.contains('on')) renderGarden(true); }, 120000);
/* بطاقة الرئيسية */
function renderPlantTease() {
  const el = $('pTease'); if (!el) return; const p = plGet();
  el.innerHTML = `${miniScene(p.G, p.owned.filter(i => !p.off.includes(i)), wiltOf(p))}<div class="pt-t"><b>${esc(p.name || 'نبتتنا')}</b><small>${gStatus(p)}</small><span class="btn sm">${p.born ? 'زورها' : 'ازرعيها'} 🌱</span></div>`;
}
