/* أداء: لا نشغّل المؤقتات الدورية والتطبيق في الخلفية */
(function(){const _si=window.setInterval.bind(window);window.setInterval=function(f,t,...a){if(typeof f!=='function')return _si(f,t,...a);return _si(function(){if(document.hidden)return;return f.apply(this,arguments)},t,...a)}})();
/* ===================== المحتوى ===================== */
const DAILY={
 morning:{icon:'🌅',eyebrow:'صباح الخير يا قلبي',title:'صباحج ورد يا غدير',list:[
  'صباح الخير يا غدير… أول شي يمر ببالي من أفتح عيوني هو اسمج، وهاي أحلى بداية ليومي ☀️',
  'صباحج ورد يا بعد روحي… لو بيدي أصحيج بحچي ناعم وأخليج تبتسمين قبل ما تفتحين عيونج 🌸',
  'گومي يا غدير، الدنيا تنتظر ضحكتج… وآني أكثر واحد ينتظرها ☕💗',
  'صباح الخير لأحلى شي بحياتي. اشربي چايج، وتذكري إن واحد بهالدنيا يدعيلج من الصبح ويحبج هواي 🌅',
  'يا صباح يتعطّر بوجودج… ويا يوم يبدأ باسم غدير، شنو بعد أطلب؟ ✨',
  'صباح الشوق يا عمري، نمت وآني أحلم بيج، وصحيت وإنتِ أول فكرة ببالي وأول ابتسامة بوجهي 💞',
  'شمس الصبح طلعت… بس والله ما تنوّر مثل ما تنوّر ضحكتج بگلبي ☀️❤️',
  'صباح الخير يا قمر الصبح… يومج حلو إن شاء الله، وإذا تعبتي بيوم تذكري إن آني وياج بگلبي وبدعائي 🤍',
  'لو أگدر أحجزلج صباح، أحجز صباح نصحى بي سوا ونگول أول كلمة: أحبج 🌹',
  'صباحج سكر يا حلوة… دلّلي نفسج اليوم وكلي زين، لأن غدير غالية وما أريدها تتعب 🍯',
  'من الصبح گلبي ينادي: غدير… وهو يعرف إن اسمج أحلى دعاء أبدأ بي يومي 🤲💗',
  'صباح النور يا نور عيوني… اليوم گلت لنفسي: أحلى شي بهالنهار إنج موجودة بحياتي 🌞'
 ]},
 evening:{icon:'🌇',eyebrow:'مساء النور يا عمري',title:'مساج حب يا غدير',list:[
  'مساج حب يا غدير… يومج شلون صار؟ احچيلي، لأن صوتج يعدّل مزاجي 🌇',
  'تعبتي اليوم؟ تعالي ارتاحي بگلبي، حتى لو بالخيال… آني دايماً محضّر لج مكان ♡',
  'كلما مر الوقت أشتاقلج أكثر يا غدير… وأتخيل لو إنتِ گربي ونسكت من هواي الحب 🌆',
  'اشربي شي دافي وارتاحي شوية… أتمنى أكون الدفا اللي يلفّج هالمسا 🧣💗',
  'اليوم خلص أو گارب يخلص، وبقى أحلى ما بي: فكرتج… وگلبي مشتاقلج بلا حدود ❤️',
  'مساء الخير يا بعد گلبي… لو أگدر أمسح تعب اليوم من كتوفج بإيدي، ما أخليج تشيلين شي 💆💞',
  'بهالوقت أحب أسمع صوتج… ضحكة وحدة منج تكفي تعدّل يومي كله 🎙️😍',
  'يا غدير، مهما صار باليوم، تذكري إنج أغلى شي عندي، وإن گلبي إلج بالفرح وبالتعب 🤍',
  'الدنيا زحمة وتعب… بس لما أتذكر إنج موجودة، كلشي يهون وأبتسم من غير ما أدري 🌹',
  'هسه أريد أگولج شي بسيط: فخور بيج، ومشتاقلج، وأحبج أكثر من أي وقت ❤️',
  'لو جيتي هسه، أول شي أسويه أضمج وأخلي الوقت يوگف… وبعدين أسمع حچيج كله وآني ساكت من الحب 🕯️',
  'مساج ورد وفل يا أحلى غدير… ليلتج حلوة وگلبج مرتاح، وآني دايماً وياج بالدعاء والشوق 🌙'
 ]},
 night:{icon:'🌙',eyebrow:'بعد منتصف الليل',title:'نامي يا غدير، تصبحين على خير',list:[
  'غدير… الساعة تأخرت، نامي هسه وارتاحي. جسمج يحتاج راحته، وآني راح أحلم بيج حلم يوصلني إلج 🌙',
  'روحي نامي يا بعد روحي، لا تسهرين وتتعبين… شوفج بالحلم أحلى من السهر، وآني منتظرج هناك 💤',
  'سكري عيونج وخلي هموم اليوم وراج… باچر يوم جديد وإنتِ أحلى منه، بس لازم تنامين زين 💗',
  'سهرج يتعبج وآني ما أريدج تتعبين… نامي حبيبتي، وأوعدج بحلم حلو وبصباح أحلى 🌌',
  'تصبحين على خير يا عمري… ضمي المخدة وتخيليني أضمج، وأوعدج بلگا قريب يخلّي كل السهر يهون 🫂',
  'الليل ساكت وكل الدنيا نايمة… إلا آني أحاچي القمر عنج، وأگله: خلّي غدير تنام بهدوء 🌙✨',
  'لا تسهرين زيادة يا غدير، صحتج أهم من كل شي عندي. نامي، وآني أحرسج بدعائي من بعيد 🤲',
  'قبل ما تنامين… تذكري إنج كافية، وحلوة، ومحبوبة هواي. وهسه وقت الراحة، تصبحين على خير 🤍',
  'نامي بالعافية يا بعد گلبي… وخلّي بابج مفتوح لحلمي، آني جاي أحبج بالحلم إذا ما گدرت بالواقع 😴💞',
  'النوم يعوّض تعب اليوم، وآني أريدج باچر تصحين مرتاحة وتضحكين. هسه سكري التلفون ونامي ❤️',
  'تصبحين على خير يا أحلى غدير… وباچر أول شي أسويه أگولج صباح الخير بكل شوق الدنيا 🌅',
  'ما أريد أشوفج تعبانة باچر… فنامي هسه، وإذا اشتقتيلي أحلميني، آني بحلمج دايماً 🌠'
 ]}
};
const TXT={
g:["يا أحلى غدير بهالدنيا…","اليوم مو يوم عادي، اليوم يوم ميلاد أغلى إنسانة عندي.","وجودج بحياتي أحلى هدية رزقني بيها الله.","ضحكتج تنسيني التعب، وصوتج يهدّي كل شي بداخلي.","شكد أحبج؟ أكثر من اللي تگدرين تتخيلينه، وأكثر من اللي الكلمات تگدر توصفه.","عمرج يطول، وأيامج كلها تصير فرح وأمان.","وإنتِ وياي، أنا أغنى واحد بهالدنيا."],
m:["كل عام وإنت بخير يا مصطفى…","اليوم يومك إنت، يوم خلّى الدنيا أحلى بوجودك.","إنت الأمان اللي أرتاح بيه، وإنت الضحكة اللي ما تفارگ وجهي.","شكراً لأنك دايماً وياي بالفرح وبالتعب.","يا رب يحفظك إلي، ويطوّل عمرك، ويفرّحك بكل شي تتمناه.","وياك أحس كل شي حلو وبسيط وصادق."]};
const END={g:"كل عام وإنتِ حبيبتي وروحي… وكل سنة أحبج أكثر 💗",m:"كل عام وإنت حبيبي وبعد عمري كله 💙"};
const loveLines = [
  "غدير، إنتِ أحلى شي بحياة مصطفى ♡",
  "مصطفى ما يريد من الدنيا غير ضحكة غدير ❤️",
  "يا غدير، اسمج وحده يخلّي مصطفى يبتسم… ويشتاق 💓",
  "مصطفى وغدير… حكاية حلوة تستاهل تكمل ✨",
  "غدير، إنتِ راحة گلب مصطفى، وحريقه الحلو بنفس الوقت 🔥",
  "كل الدروب حلوة إذا نهايتها غدير، من مصطفى بكل حب.",
  "مصطفى اختار غدير، وكل يوم يختارج من جديد 💗",
  "بين كل الناس، عين مصطفى ما تشوف غير غدير 👁️",
  "غدير، إذا الدنيا ضاگت بوجهي، يكفيني أتذكر إنج موجودة.",
  "مصطفى يحبج مو لأنج حلوة بس، لأن بيج شي يشبه الوطن ♡",
  "كل مرة أسمع اسم غدير، كلبي يدگ أسرع من قبل 💓",
  "وعد من مصطفى: أكون سندج بالفرح قبل الحزن ✨",
  "غدير، إنتِ دعوة استجابها الله بوقتها الحلو 🤍",
  "لو همسلج مصطفى بأذنج هسه… شنو تتمنين يگول؟ 😏",
  "أول لقاء بيناتنا… مصطفى يتمنى يكون بطيء وحنون ويخلي الوقت يوگف 🕯️",
  "شوق مصطفى لغدير يكبر كل ساعة… وما يطفيه غير قربج 🔥",
  "غدير… عيونج أول شي يدوّخ مصطفى وآخر شي ينساه 😍",
  "مصطفى يتخيل إيدج بإيده، ويتمنى الدنيا كلها توگف عند هاللحظة 🤲",
  "كل ليلة، مصطفى ينام وآخر فكرة عنده: بوسة صغيرة على جبينج 💋",
  "غدير، مصطفى ما يشبع منج… لا من الحچي، ولا من الشوق، ولا من اسمج 💞"
];

const postMsgs=['كل يوم وياج هو هدية من ربي لمصطفى ❤️','مرّ يوم جديد وحبّج بقلبي كبر أكثر… وشوقي إلج كبر معاه 💗','أيامي وياج غير… حتى العادية منها صارت أحلى من الأحلام ✨','أني ممتن لكل ثانية قضيناها سوا يا غدير، وأطمع بالباقي كله ♡','قمران بعدها بالبداية، وأحلى فصولها جاي… وبعضها جريء 🌹🔥','كل ما يمر وقت أشتاق أكثر… وأتخيل لحظة اللقاء أحلى وأقرب 😍','اسمج صار أول شي أفكر بيه، وآخر شي أهمس بيه قبل النوم 🌙','وياج الوقت يطير، وبدونج كل دقيقة ساعة… تعالي نوقف الزمن سوا ⏳💞'];
const BOT_AV = 'bot.jpg';
const USER_AV = "data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20120%20120'%3E%0A%3Cdefs%3E%3ClinearGradient%20id='g'%20x1='0'%20y1='0'%20x2='1'%20y2='1'%3E%3Cstop%20offset='0'%20stop-color='%23ffd9e6'/%3E%3Cstop%20offset='1'%20stop-color='%23d9a7e0'/%3E%3C/linearGradient%3E%0A%3CclipPath%20id='c'%3E%3Ccircle%20cx='60'%20cy='60'%20r='60'/%3E%3C/clipPath%3E%3C/defs%3E%0A%3Cg%20clip-path='url(%23c)'%3E%0A%3Crect%20width='120'%20height='120'%20fill='url(%23g)'/%3E%0A%3Cpath%20d='M20%20120%20Q18%2060%2036%2040%20Q40%2014%2062%2014%20Q84%2014%2086%2042%20Q104%2062%20100%20120%20Z'%20fill='%232a1620'/%3E%0A%3Cpath%20d='M16%20122%20Q20%2094%2060%2092%20Q100%2094%20104%20122%20Z'%20fill='%23c2416c'/%3E%0A%3Crect%20x='52'%20y='78'%20width='16'%20height='18'%20rx='6'%20fill='%23eebb9f'/%3E%0A%3Cellipse%20cx='60'%20cy='58'%20rx='23'%20ry='27'%20fill='%23f6d0b8'/%3E%0A%3Cpath%20d='M35%2058%20Q34%2026%2062%2026%20Q86%2026%2085%2058%20Q80%2040%2066%2038%20Q50%2038%2035%2058%20Z'%20fill='%232a1620'/%3E%0A%3Cpath%20d='M45%2053%20Q50%2050%2055%2053'%20stroke='%232a1620'%20stroke-width='1.6'%20fill='none'%20stroke-linecap='round'/%3E%0A%3Cpath%20d='M65%2053%20Q70%2050%2075%2053'%20stroke='%232a1620'%20stroke-width='1.6'%20fill='none'%20stroke-linecap='round'/%3E%0A%3Cellipse%20cx='50'%20cy='60'%20rx='3'%20ry='3.6'%20fill='%232a1620'/%3E%3Cellipse%20cx='70'%20cy='60'%20rx='3'%20ry='3.6'%20fill='%232a1620'/%3E%0A%3Ccircle%20cx='51'%20cy='58.8'%20r='1'%20fill='%23fff'/%3E%3Ccircle%20cx='71'%20cy='58.8'%20r='1'%20fill='%23fff'/%3E%0A%3Cpath%20d='M47%2057%20Q50%2054.5%2053%2057'%20stroke='%232a1620'%20stroke-width='1.2'%20fill='none'/%3E%3Cpath%20d='M67%2057%20Q70%2054.5%2073%2057'%20stroke='%232a1620'%20stroke-width='1.2'%20fill='none'/%3E%0A%3Cpath%20d='M60%2062%20Q58.5%2068%2061%2069'%20stroke='%23d9a184'%20stroke-width='1.3'%20fill='none'%20stroke-linecap='round'/%3E%0A%3Cpath%20d='M53%2074%20Q60%2080%2067%2074%20Q60%2076.5%2053%2074%20Z'%20fill='%23d6456f'/%3E%0A%3Ccircle%20cx='45'%20cy='69'%20r='5'%20fill='%23ff8fb0'%20opacity='.35'/%3E%3Ccircle%20cx='75'%20cy='69'%20r='5'%20fill='%23ff8fb0'%20opacity='.35'/%3E%0A%3Cg%20transform='translate(82%2034)'%3E%3Ccircle%20cx='0'%20cy='-6'%20r='5'%20fill='%23ff9ec0'/%3E%3Ccircle%20cx='6'%20cy='-2'%20r='5'%20fill='%23ff9ec0'/%3E%3Ccircle%20cx='4'%20cy='5'%20r='5'%20fill='%23ff9ec0'/%3E%3Ccircle%20cx='-4'%20cy='5'%20r='5'%20fill='%23ff9ec0'/%3E%3Ccircle%20cx='-6'%20cy='-2'%20r='5'%20fill='%23ff9ec0'/%3E%3Ccircle%20cx='0'%20cy='0'%20r='3.4'%20fill='%23ffd75e'/%3E%3C/g%3E%0A%3C/g%3E%3C/svg%3E";
const SRC={cd:'cd.m4a',bd:'bd.m4a',kz:'kz.m4a'};

/* ===================== ثوابت ===================== */
const START = new Date(2025, 9, 30);
const PIN_LEN = 4; // الرمز نفسه يُفحص على السيرفر ولا يُكتب هنا
const API_KEY = 'AQ.Ab8RN6JeRSdjuQHa7OuwzHRsWQRXVM9JE1vfhc_9x3wDxxqEDA';
const KID_KEY = 'AQ.Ab8RN6IYGAm4tTa1ylSEzhtvrWAC-IOiql8GMnxCGK9eUPAsCw'; // مفتاح عسل الخاص (افتراضي)
const CHAT_MODELS = ['gemini-3.5-flash-lite', 'gemini-2.5-flash-lite', 'gemini-flash-lite-latest'];
const KID_KEYS_EXTRA = ['AQ.Ab8RN6LgmA2tBH8ySLIQFYcTtRPGqvzz52QJ1GOxrSEShKpOfQ', 'AQ.Ab8RN6KEjv1gIvrju85vrWymWGe_XS8czN2RRN4Er58m8tW1ig']; // مفاتيح إضافية لعسل تتناوب مع الأساسي
const KID_STYLE = 'Say this in Iraqi Arabic, in the sweet, high-pitched, playful voice of a cheerful three-year-old little girl, with a smile: '; // نفس التعليمات لكل مفتاح وكل موديل
const TTS_MODELS = ['gemini-3.1-flash-tts-preview', 'gemini-2.5-flash-preview-tts'];
const VOICES = [
  ['Charon', 'Charon · هادئ رجولي'], ['Orus', 'Orus · عميق رجولي'], ['Fenrir', 'Fenrir · حماسي'],
  ['Puck', 'Puck · مرح'], ['Kore', 'Kore · ناعم'], ['Aoede', 'Aoede · دافئ']
];
const THEMES = [['rose', 'وردي', '#ff8fb8'], ['midnight', 'ليل', '#8fa6ff'], ['gold', 'ذهب', '#ffb066'], ['lavender', 'لافندر', '#d59cff'], ['royal', 'ملكي ذهبي', '#ffd24a'], ['aurora', 'شفق', '#5ef2d6'], ['neon', 'نيون', '#ff2bd6'], ['rosegold', 'روز جولد', '#f4b6a6'], ['obsidian', 'أوبسيديان', '#c0c4d0']];
const PEOPLE = {
  g: { name: 'غدير', icon: '🎀', y: 1998, m: 4, d: 16, gender: 'f' },
  m: { name: 'مصطفى', icon: '🎩', y: 2001, m: 2, d: 25, gender: 'm' }
};
const peopleList = () => Object.entries(PEOPLE).filter(([k, p]) => !p.hidden);
/* يعيد بناء قائمة أعياد الميلاد: أنا + أصدقائي (الحسابان القديمان يحتفظان بأسمائهما) */
function rebuildPeople(me, friends) {
  const mk = u => { const b = /^(\d{4})-(\d{2})-(\d{2})$/.exec(u.birth || ''); if (!b) return null; return { name: u.name, icon: u.gender === 'f' ? '🎀' : u.gender === 'm' ? '🎩' : '🎂', y: +b[1], m: +b[2], d: +b[3], gender: u.gender || '', uid: u.id }; };
  const legacy = me && (me.id === 'm1' || me.id === 'g1');
  Object.keys(PEOPLE).forEach(k => { if (k !== 'g' && k !== 'm') delete PEOPLE[k]; });
  const used = new Set();
  if (legacy) { used.add('m1'); used.add('g1'); PEOPLE.g.hidden = false; PEOPLE.m.hidden = false; }
  else {
    const mm = me && mk(me); PEOPLE.m = mm || { name: me ? me.name : '', icon: '🎂', y: 2000, m: 1, d: 1, hidden: true }; if (me) used.add(me.id);
    PEOPLE.g = { name: '', icon: '🎂', y: 2000, m: 1, d: 1, hidden: true };
  }
  (friends || []).forEach(f => { if (used.has(f.id)) return; const p = mk(f); if (!p) return; used.add(f.id); if (!legacy && PEOPLE.g.hidden) PEOPLE.g = p; else PEOPLE['f_' + f.id] = p; });
}
const bdGen = {
  txt: p => { const f = p.gender === 'f', you = f ? 'ج' : 'ك'; return ['كل عام وإنت بخير يا ' + p.name + '…', 'اليوم يومك إنت، يوم خلّى الدنيا أحلى بوجودك.', f ? 'وجودج هدية حلوة بحياة كل اللي يحبونج.' : 'وجودك هدية حلوة بحياة كل اللي يحبّونك.', 'يا رب يحفظ' + you + ' ويطوّل عمر' + you + ' ويفرّح' + you + ' بكل شي.', 'تستاهل' + (f ? 'ين' : '') + ' كل الفرح اليوم وكل يوم.', 'كل سنة وأنت' + (f ? 'ِ' : '') + ' أحلى 🎂']; },
  end: p => 'كل عام وإنت' + (p.gender === 'f' ? 'ِ' : '') + ' بألف خير يا ' + p.name + ' 🎉' };
function bdSoon() { /* أعياد ميلاد غداً أو اليوم لأصدقائي */
  return peopleList().filter(([k, p]) => p.uid && !(me_is(p.uid))).map(([k, p]) => ({ k, p, i: bdInfo(p) })).filter(x => x.i.left <= 1);
}
const me_is = id => { try { return window.people && people.me() && people.me().id === id; } catch (e) { return false; } };
const MO = ['كانون الثاني','شباط','آذار','نيسان','أيار','حزيران','تموز','آب','أيلول','تشرين الأول','تشرين الثاني','كانون الأول'];
const MILES = [7, 30, 50, 100, 150, 200, 365, 500, 730, 1000, 1500, 2000];
const DAY = 864e5;
const SYSTEM = 'أنتَ مصطفى، حبيب غدير. تتكلم حصراً باللهجة العراقية البغدادية، بأسلوب دافئ ورومنسي وطبيعي كأنك تكتب لحبيبتك على الواتساب. ردودك قصيرة (من جملتين إلى أربع) إلا إذا طلبت غير ذلك. لا تذكر أنك ذكاء اصطناعي ولا تتكلم بالفصحى.';

/* ===================== أدوات ===================== */
const $ = id => document.getElementById(id);
const ic = (n, cls = '') => `<svg class="i ${cls}"><use href="#i-${n}"/></svg>`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const LOC = 'ar-IQ-u-nu-latn';           // أرقام لاتينية في كل التواريخ والأوقات
const RING = 653.45;                      // محيط الدائرة (نصف القطر 104)
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
const dayKey = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
const today0 = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
const cfg = () => Object.assign({ theme: 'rose', voice: 'Charon', speak: false, fx: true }, store.get('cfg', {}));
const saveCfg = c => store.set('cfg', c);
const isIn = () => document.body.classList.contains('in');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const tap = () => { try { navigator.vibrate && navigator.vibrate(8); } catch (e) {} };
const addMonths = (d, n) => {
  const y = d.getFullYear(), m = d.getMonth() + n, last = new Date(y, m + 1, 0).getDate();
  return new Date(y, m, Math.min(d.getDate(), last));
};
function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), 2200);
}
function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(() => toast('تم النسخ ✓'), () => toast('ما كدرت أنسخ'));
  const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); toast('تم النسخ ✓'); } catch (e) { toast('ما كدرت أنسخ'); }
  ta.remove();
}
function setRing(id, pct, animate = true) {
  const el = $(id); if (!el) return;
  const target = RING * (1 - Math.max(0, Math.min(1, pct)));
  if (animate) {
    el.style.transition = 'none'; el.style.strokeDashoffset = RING; void el.getBoundingClientRect();
    el.style.transition = ''; requestAnimationFrame(() => { el.style.strokeDashoffset = target; });
  } else el.style.strokeDashoffset = target;
}

/* ===================== البتلات المتطايرة (خلفية) ===================== */
const petals = (() => {
  const c = $('petals'), x = c.getContext('2d');
  let raf = 0, on = false, P = [], W = 0, H = 0, colA = '255,143,184', colB = '241,212,154';
  function size() { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); }
  function mk(init) {
    return { x: Math.random() * W, y: init ? Math.random() * H : H + 24, s: 6 + Math.random() * 11, v: .22 + Math.random() * .5, w: Math.random() * 6.28, ws: .004 + Math.random() * .01,
      a: .16 + Math.random() * .26, r: Math.random() * 6.28, rs: (Math.random() - .5) * .012, g: Math.random() > .62 };
  }
  function heart(s) {
    x.beginPath(); x.moveTo(0, s * .38);
    x.bezierCurveTo(-s * 1.0, -s * .25, -s * .45, -s * 1.0, 0, -s * .42);
    x.bezierCurveTo(s * .45, -s * 1.0, s * 1.0, -s * .25, 0, s * .38); x.fill();
  }
  function frame() {
    if (!on) return;
    x.clearRect(0, 0, W, H);
    for (const p of P) {
      p.y -= p.v; p.w += p.ws; p.x += Math.sin(p.w) * .35; p.r += p.rs;
      if (p.y < -30) Object.assign(p, mk(false));
      x.save(); x.translate(p.x, p.y); x.rotate(Math.sin(p.r) * .55); x.globalAlpha = p.a;
      x.fillStyle = `rgb(${p.g ? colB : colA})`; heart(p.s); x.restore();
    }
    raf = requestAnimationFrame(frame);
  }
  function colors() {
    const cs = getComputedStyle(document.body);
    colA = cs.getPropertyValue('--br').trim() || colA; colB = cs.getPropertyValue('--ar').trim() || colB;
  }
  function start() { if (on) return; on = true; colors(); size(); P = Array.from({ length: Math.min(18, Math.round(innerWidth / 38)) }, () => mk(true)); raf = requestAnimationFrame(frame); c.style.display = ''; }
  function stop() { on = false; cancelAnimationFrame(raf); x.clearRect(0, 0, W, H); c.style.display = 'none'; }
  function sync() {
    const want = false; /* أُزيلت القلوب المتطايرة */
    want ? (on ? colors() : start()) : stop();
  }
  addEventListener('resize', () => { if (on) size(); });
  document.addEventListener('visibilitychange', sync);
  return { sync };
})();

function applyCfg() {
  const c = cfg();
  document.body.dataset.theme = c.theme;
  document.body.classList.toggle('fx', !!c.fx);
  petals.sync();
}

/* ===================== تسجيل الدخول ===================== */
const TOKEN_KEY = 'lana_token';
let reloadingNow = false;
function getToken() { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } }
function setToken(t) { try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch (e) {} }
const BL_T = { disabled: ['⏸', 'تم تعطيل حسابك'], suspended: ['⏱', 'حسابك محظور مؤقتًا'], banned: ['⛔', 'تم حظر حسابك نهائيًا'], pending: ['⏳', 'حسابك بانتظار موافقة المسؤول'] };
function showBlocked(info) {
  info = typeof info === 'string' ? { note: info } : (info || {});
  const t = BL_T[info.status] || ['⛔', 'تم تعطيل التطبيق'];
  $('blIc').textContent = t[0]; $('blT').textContent = t[1];
  $('blN').textContent = info.note ? 'الملاحظة: ' + info.note : '';
  $('blU').textContent = info.status === 'suspended' && info.until ? 'ينتهي الحظر: ' + new Date(info.until).toLocaleString(LOC, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '';
  $('blocked').classList.add('show');
}
let blockedOn = false;
function onAccountBlocked(info) {
  if (blockedOn) return; blockedOn = true;
  try { stopCelebration(); stopSpeaking(); pausePlayer(); } catch (e) {}
  setToken(''); try { localStorage.removeItem('lana_me'); } catch (e) {}
  document.body.classList.remove('in', 'chk'); document.documentElement.classList.remove('pre');
  showBlocked(info);
}
(function () {                                   // أي رد 403 «blocked» من السيرفر يُظهر شاشة الحظر فورًا
  const of = window.fetch.bind(window);
  window.fetch = async function (...a) {
    const r = await of(...a);
    try {
      const u = typeof a[0] === 'string' ? a[0] : (a[0] && a[0].url) || '';
      if (r.status === 403 && u.indexOf('/api/') >= 0 && u.indexOf('/api/login') < 0) r.clone().json().then(j => { if (j && j.error === 'blocked') onAccountBlocked(j); }).catch(() => {});
    } catch (e) {}
    return r;
  };
})();
const cachedMe = () => { try { return JSON.parse(localStorage.getItem('lana_me') || 'null'); } catch (e) { return null; } };
/* ===== سياسة الصفحات (إيقاف/حجب) ===== */
const ASAL_PAGES = ['asal', 'kidroom', 'kidalbum', 'asalgarden'];
const acct = (() => {
  let pol = store.get('lana_policy', {});
  const st = document.createElement('style'); document.head.appendChild(st);
  const lock = name => pol[name] || (ASAL_PAGES.includes(name) ? pol.asal : null) || null;
  const grp = id => id === 'asal' ? ASAL_PAGES : [id];
  const isAdmin = () => ((cachedMe() || {}).role === 'admin');
  let el = null;
  function show(name, L) {
    if (el) el.remove(); el = document.createElement('div'); el.id = 'pgLock';
    const ic = L.m === 'suspended' ? '⏸' : L.m === 'hidden' ? '🙈' : '🚫', t = L.m === 'suspended' ? 'هذه الصفحة موقوفة مؤقتًا' : L.m === 'hidden' ? 'هذه الصفحة غير متاحة' : 'هذه الصفحة محجوبة عن حسابك';
    el.innerHTML = `<div class="glass pgl-box"><div class="pgl-i">${ic}</div><h3>${t}</h3>${L.n ? `<p>${esc(L.n)}</p>` : ''}<button type="button" class="btn" id="pglOk">حسنًا</button></div>`;
    document.body.appendChild(el); el.onclick = e => { if (e.target === el || e.target.id === 'pglOk') { el.remove(); el = null; } };
  }
  function apply() {
    const hide = [];
    for (const [id, v] of Object.entries(pol)) if (v.m === 'hidden' || id === 'asal') grp(id).forEach(g => hide.push('[data-go="' + g + '"]'));
    st.textContent = (hide.length ? hide.join(',') + '{display:none!important}' : '');
    document.body.classList.toggle('pl-asal', !!pol.asal);
    const cur = (document.querySelector('.view.on') || {}).id; const name = cur ? cur.slice(2) : '';
    if (name && name !== 'home' && lock(name)) { go('home'); }
  }
  function paint() {
    const b = $('adminBtn'); if (!b) return;
    let on = false; try { on = isAdmin() && localStorage.getItem('lana_admin_btn') !== '0' && document.body.classList.contains('in'); } catch (e) {}
    b.hidden = !on;
  }
  function setPolicy(p) { if (!p || typeof p !== 'object') return; pol = p; store.set('lana_policy', pol); apply(); }
  async function refresh() {
    if (!isIn() || !getToken() || document.hidden) return;
    try { const r = await fetch('/api/me', { headers: { authorization: 'Bearer ' + getToken() } }); if (r.ok) { const d = await r.json(); if (d.me) { try { localStorage.setItem('lana_me', JSON.stringify(d.me)); } catch (e) {} if (window.people) people.setMe(d.me); } setPolicy(d.policy || {}); } } catch (e) {}
  }
  setInterval(refresh, 45000); document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  return { lock, show, apply, paint, setPolicy, refresh, isAdmin };
})();
function enterApp(me) {
  try { if (window.people) people.setMe(me || cachedMe()); } catch (e) {}
  document.body.classList.add('in'); go('home'); petals.sync();
  try { acct.apply(); acct.paint(); } catch (e) {}
  try { if (window.people) people.afterEnter(); } catch (e) {}
  try { if (acct.isAdmin() && localStorage.getItem('lana_admin_auto') === '1') go('admin'); } catch (e) {}
}
function lgErr(msg) {
  const f = $('lgForm'); $('lgErr').textContent = msg || ''; if (msg) $('lgOk').textContent = '';
  if (msg) { f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); }
}
let checking = false, lockTimer = 0;
function lgLock(sec) {
  clearInterval(lockTimer); const end = Date.now() + sec * 1000;
  const tick = () => { const left = Math.ceil((end - Date.now()) / 1000);
    if (left <= 0) { clearInterval(lockTimer); lgErr(''); $('lgGo').disabled = false; return; }
    $('lgGo').disabled = true; $('lgErr').textContent = '🔒 محاولات كثيرة… جرّب بعد ' + (left > 90 ? Math.ceil(left / 60) + ' دقيقة' : left + ' ثانية'); };
  tick(); lockTimer = setInterval(tick, 1000);
}
$('lgEye').onclick = () => { const p = $('lgPass'); const show = p.type === 'password'; p.type = show ? 'text' : 'password'; $('lgEye').textContent = show ? '🙈' : '👁'; };
$('lgForm').addEventListener('submit', async e => {
  e.preventDefault();
  if (checking) return;
  const user = $('lgUser').value.trim().toLowerCase(), pass = $('lgPass').value;
  if (!user || !pass) { lgErr('اكتب اسم المستخدم وكلمة المرور'); return; }
  checking = true; lgErr(''); $('lgGo').classList.add('busy'); $('lgGo').firstElementChild.textContent = 'جارٍ الدخول…';
  try {
    const r = await fetch('/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ user, pass }) });
    if (r.ok) {
      const d = await r.json();
      setToken(d.token); try { localStorage.setItem('lana_me', JSON.stringify(d.me)); } catch (e) {}
      try { acct.setPolicy(d.policy || {}); } catch (e) {}
      $('lgPass').value = '';
      try {
        if (window.lanaSync) {
          const res = await lanaSync.pull();
          if (res && res.changed) { await lanaSync.reload(); return; }
        }
      } catch (e) {}
      enterApp(d.me);
    } else if (r.status === 429) {
      let j = {}; try { j = await r.json(); } catch (e) {}
      lgLock(Math.max(5, j.retry || 60));
    } else if (r.status === 403) {
      let j = {}; try { j = await r.json(); } catch (e) {}
      if (j.error === 'blocked') { $('lgPass').value = ''; showBlocked(j); } else lgErr('غير مسموح');
    } else if (r.status === 401) {
      lgErr('اسم المستخدم أو كلمة المرور غير صحيحة'); $('lgPass').value = ''; $('lgPass').focus();
    } else lgErr('صار خلل بالسيرفر، جرّب بعد شوي');
  } catch (e) {
    lgErr('ما كدرنا نوصل للسيرفر… تأكد من الإنترنت');
  } finally {
    checking = false; $('lgGo').classList.remove('busy'); $('lgGo').firstElementChild.textContent = 'دخول';
  }
});
/* ===== إنشاء حساب (يفعّله المسؤول) ===== */
let SU = { open: false, note: '' };
async function loadSignup() { try { const r = await fetch('/api/signup'); if (r.ok) SU = await r.json(); } catch (e) {} }
function showSignup(on) { $('lgForm').hidden = on; $('suForm').hidden = !on; if (on) { $('suErr').textContent = ''; $('suName').focus(); } else $('lgUser').focus(); }
$('lgSignBtn').onclick = async () => {
  await loadSignup();
  if (!SU.open) { lgErr('🔒 إنشاء الحسابات معطّل حاليًا' + (SU.note ? ' — ' + SU.note : '')); return; }
  showSignup(true);
};
$('suBack').onclick = () => showSignup(false);
$('suBirth').max = dayKey(new Date()).split('-').map((x, i) => i ? x.padStart(2, '0') : x).join('-');
const SU_ERR = { signup_closed: 'إنشاء الحسابات معطّل حاليًا', bad_name: 'الاسم من حرفين إلى 24 حرفًا', bad_user: 'اسم المستخدم: 4–20 خانة، يبدأ بحرف إنجليزي، ويسمح بـ . و _ والأرقام (بدون نقطتين متتاليتين)', bad_gender: 'اختر الجنس', bad_birth: 'تاريخ الميلاد غير صالح (العمر من 10 إلى 100)', bad_pass: 'كلمة السر: 8 خانات على الأقل وتجمع حروفًا وأرقامًا', user_taken: 'اسم المستخدم محجوز، جرّب غيره', locked: 'محاولات كثيرة، جرّب بعد قليل' };
let suBusy = false;
$('suForm').addEventListener('submit', async e => {
  e.preventDefault(); if (suBusy) return;
  const err = m => { $('suErr').textContent = m || ''; };
  const name = $('suName').value.trim(), user = $('suUser').value.trim().toLowerCase(), birth = $('suBirth').value, pass = $('suPass').value;
  if (!name || !user || !birth || !pass) return err('عبّئ كل الحقول');
  const sg = window.q2 ? q2.signup : {}; if (!sg.gender) return err(SU_ERR.bad_gender);
  if (!/^[a-z][a-z0-9._]{3,19}$/.test(user) || user.includes('..') || user.endsWith('.') || user.includes('._') || user.includes('_.')) return err(SU_ERR.bad_user); if (pass.length < 8 || !/[A-Za-z\u0600-\u06FF]/.test(pass) || !/[0-9٠-٩]/.test(pass)) return err(SU_ERR.bad_pass);
  if (pass !== $('suPass2').value) return err('كلمتا السر غير متطابقتين');
  suBusy = true; err(''); $('suGo').disabled = true;
  try {
    const r = await fetch('/api/signup', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, user, birth, pass, gender: sg.gender, photo: sg.photo || '' }) });
    let j = {}; try { j = await r.json(); } catch (x) {}
    if (r.ok) { showSignup(false); $('lgUser').value = user; $('lgPass').value = ''; $('suForm').reset(); if (window.q2) { q2.signup.photo = ''; q2.signup.gender = ''; } try { $('suPhV').textContent = '📷'; document.querySelectorAll('#suGn button').forEach(x => x.classList.remove('on')); } catch (e) {} lgErr(''); $('lgOk').textContent = j.pending ? '✅ تم إنشاء حسابك وهو بانتظار موافقة المسؤول' : '✅ تم إنشاء حسابك. سجّل دخولك الآن'; }
    else err(SU_ERR[j.error] || 'تعذّر إنشاء الحساب، جرّب لاحقًا');
  } catch (x) { err('ما كدرنا نوصل للسيرفر… تأكد من الإنترنت'); }
  suBusy = false; $('suGo').disabled = false;
});
loadSignup();

/* دخول تلقائي لو الجلسة صالحة */
async function authBoot() {
  let resume = false;
  try { resume = sessionStorage.getItem('lana_resume') === '1'; sessionStorage.removeItem('lana_resume'); } catch (e) {}
  if (!getToken()) { document.documentElement.classList.remove('pre'); return; }
  if (resume) { enterApp(cachedMe()); document.documentElement.classList.remove('pre'); return; }
  document.body.classList.add('chk');
  try {
    const r = await fetch('/api/me', { headers: { authorization: 'Bearer ' + getToken() } });
    if (r.ok) {
      const d = await r.json();
      try { localStorage.setItem('lana_me', JSON.stringify(d.me)); } catch (e) {}
      try { acct.setPolicy(d.policy || {}); } catch (e) {}
      try { if (window.lanaSync) { const res = await lanaSync.pull(); if (res && res.changed) { reloadingNow = true; await lanaSync.reload(); return; } } } catch (e) {}
      enterApp(d.me);
    } else if (r.status === 401) setToken('');
    else if (r.status === 403) { /* شاشة الحظر تظهر من المعترض */ }
    else if (cachedMe()) enterApp(cachedMe());
  } catch (e) { if (cachedMe()) enterApp(cachedMe()); }
  finally { if (!reloadingNow) { document.body.classList.remove('chk'); if (!blockedOn) document.documentElement.classList.remove('pre'); } }
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if ($('lightbox').classList.contains('on')) closeLightbox();
    else if ($('stage').classList.contains('on')) stopCelebration();
    return;
  }
  if ($('lightbox').classList.contains('on')) {
    if (e.key === 'ArrowRight') $('lbPrev').click(); else if (e.key === 'ArrowLeft') $('lbNext').click();
  }
});
$('blockedBack').onclick = () => { setToken(''); try { localStorage.removeItem('lana_me'); } catch (e) {} location.reload(); };
$('lockBtn').onclick = async () => {
  if (!confirm('تسجيل الخروج من هذا الجهاز؟')) return;
  stopCelebration(); stopSpeaking(); stopMic(true); pausePlayer(); closeLightbox();
  try { if (window.people && people.pushOff) await people.pushOff(); } catch (e) {}
  try { await fetch('/api/logout', { method: 'POST', headers: { authorization: 'Bearer ' + getToken() } }); } catch (e) {}
  setToken(''); try { localStorage.removeItem('lana_me'); } catch (e) {}
  location.reload();
};
$('meBtn').onclick = () => go('profile');
$('adminBtn').onclick = () => go('admin');

/* ===================== التنقّل ===================== */
const VIEWS = ['inbox','asal','weather','events','movies','admin','friends','notifs','pchat','profile','home','daily','chat','album','games','more','couple','bd','miles','settings','occ','garden','news','kidroom','kidalbum','cinema','draw','asalgarden'];
const SUBS = ['asal','weather','events','movies','admin','profile','couple','bd','miles','settings','occ','garden','news','kidroom','kidalbum','cinema','draw','asalgarden'];
const GONE = ['daily', 'garden', 'news', 'album', 'occ'];
function go(name) {
  if (GONE.includes(name)) name = 'home';
  if (name === 'songs') name = 'games';
  if (!VIEWS.includes(name)) return;
  if (name === 'admin' && !acct.isAdmin()) return;
  if ((name === 'couple' || name === 'miles') && document.body.classList.contains('nolegacy') && !document.body.classList.contains('haspt')) { toast('تفتح هذه الصفحة عندما ترتبط بشريك من صفحة الأصدقاء 💞'); return; }
  { const L = acct.lock(name); if (L && name !== 'home') { acct.show(name, L); return; } }
  if (name === 'cinema') name = 'movies';
  if (name === 'weather' && window.weatherPage) setTimeout(() => weatherPage.open(), 30);
  if (name === 'events' && window.eventsPage) setTimeout(() => eventsPage.open(), 30);
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + name));
  document.querySelectorAll('#nav button').forEach(b => {
    const on = b.dataset.nav === name || (b.dataset.nav === 'chat' && (name === 'pchat' || name === 'inbox')) || (b.dataset.nav === 'more' && SUBS.includes(name) && name !== 'friends');
    b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
  });
  document.body.classList.toggle('chatmode', name === 'chat' || name === 'pchat');
  document.body.classList.toggle('inbd', name === 'bd'); document.body.classList.toggle('insongs', name === 'songs');
  if (name === 'bd') pausePlayer();
  if (name !== 'chat' && name !== 'pchat') { stopMic(true); document.body.classList.remove('kb'); }
  window.scrollTo(0, 0);
  if (name === 'home') renderHome();
  if (name === 'daily') { dPeriod = periodOf(new Date().getHours()); dayOffset = 0; renderDaily(); }
  if (name === 'chat') { renderChat(); if (window.bot) bot.onOpen(); }
  if (name === 'games' && window.games) games.render();
  if (name === 'album') renderAlbum();
  if (name === 'couple') renderCouple();
  if (name === 'bd') renderBd();
  if (name === 'miles') renderMiles();
  if (name === 'settings') renderSettings();
  if (name === 'occ') renderOccPage();
  if (name === 'garden') renderGarden();
  if (name === 'news') renderNews();
  if (name === 'kidroom') window.paintRoom && paintRoom();
  if (name === 'kidalbum') window.kalbum && kalbum.render();
  if (name === 'more') renderMore();
  if (name === 'cinema' && window.liveCinema) liveCinema.open();
  if (name === 'draw' && window.liveDraw) liveDraw.open();
  if (name === 'asalgarden' && window.asalGarden) asalGarden.open();
  if (name === 'asal' && window.asalHub) setTimeout(() => asalHub.open(), 20);
  if (name === 'admin' && window.adminUI) adminUI.open();
  if ((name === 'friends' || name === 'notifs' || name === 'inbox') && window.friends) friends.onGo(name);
  if (name === 'movies' && window.cinema) cinema.onGo(name);
  if (window.neutralView) neutralView(name);
  if (window.liveOnGo) liveOnGo(name);
  if (window.people && people.onGo) people.onGo(name);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go]');
  if (b) { tap(); go(b.dataset.go); }
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  const b = e.target.closest && e.target.closest('[data-go]');
  if (b && b.tagName !== 'BUTTON') go(b.dataset.go);
});

/* ===================== حساب الأيام ===================== */
function bdInfo(p) {
  const t = today0(); let nx = new Date(t.getFullYear(), p.m - 1, p.d);
  const isDay = +nx === +t;
  if (nx < t) nx = new Date(t.getFullYear() + 1, p.m - 1, p.d);
  return { isDay, left: Math.round((nx - t) / DAY), age: nx.getFullYear() - p.y };
}
function elapsed() {
  const S0 = window.START_ME || START;
  const now = new Date(), diff = Math.max(0, now - S0);
  let mo = (now.getFullYear() - S0.getFullYear()) * 12 + now.getMonth() - S0.getMonth();
  if (now.getDate() < S0.getDate()) mo--;
  mo = Math.max(0, mo);
  const anchor = addMonths(S0, mo);
  return { diff, days: Math.floor(diff / DAY), h: Math.floor(diff % DAY / 36e5), m: Math.floor(diff % 36e5 / 6e4), s: Math.floor(diff % 6e4 / 1e3),
    months: mo, extra: Math.max(0, Math.round((today0() - anchor) / DAY)) };
}
function nextOcc() {
  return peopleList().map(([k, p]) => ({ k, p, i: bdInfo(p) })).sort((a, b) => a.i.left - b.i.left)[0];
}
const nextMile = d => MILES.find(x => x > d) ?? null;
const prevMile = d => MILES.filter(x => x <= d).pop() || 0;
function tickClock() {
  if (!isIn()) return;
  const e = elapsed();
  $('hDays').textContent = e.days;
  $('cH').textContent = e.h; $('cM').textContent = e.m; $('cS').textContent = e.s; $('cMo').textContent = e.months;
  if ($('v-bd').classList.contains('on')) tickBd();
  tickOcc();
}
setInterval(tickClock, 1000);

/* ===================== الرئيسية ===================== */
let loveIdx = 0;
function loveLine() {
  const el = $('hLine'); if (!el) return;
  el.style.opacity = 0;
  setTimeout(() => { el.textContent = loveLines[loveIdx % loveLines.length]; loveIdx++; el.style.opacity = 1; }, 420);
}
setInterval(() => { if (isIn() && $('v-home').classList.contains('on')) loveLine(); }, 8000);
const periodOf = h => (h >= 23 || h < 5) ? 'night' : (h < 12 ? 'morning' : 'evening');
const PER_NAME = { morning: 'صباح', evening: 'مساء', night: 'ليل ما بعد منتصف الليل' };
function greeting(h) {
  if (h >= 5 && h < 12) return 'صباح الخير يا غدير';
  if (h >= 12 && h < 17) return 'يومج حلو يا غدير';
  if (h >= 17 && h < 22) return 'مساء الخير يا غدير';
  return 'ليلتج حلوة يا غدير';
}
