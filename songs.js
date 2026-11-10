/* ===================== الموسيقى: مشغّل عام + محفوظات + أغاني الجهاز ===================== */
const SONGS = [
  ['زيديني عشقاً', 'كاظم الساهر'], ['أنا وليلى', 'كاظم الساهر'], ['مدرسة الحب', 'كاظم الساهر'], ['إني خيرتك فاختاري', 'كاظم الساهر'],
  ['هل عندك شك', 'كاظم الساهر'], ['أحبك جداً', 'كاظم الساهر'], ['أنت عمري', 'أم كلثوم'], ['أهواك', 'عبد الحليم حافظ'],
  ['حبيتك بالصيف', 'فيروز'], ['الأماكن', 'محمد عبده'], ['تملي معاك', 'عمرو دياب'], ['بشرة خير', 'حسين الجسمي'],
  ['أخاصمك آه', 'نانسي عجرم'], ['Perfect', 'Ed Sheeran'], ['Thinking Out Loud', 'Ed Sheeran'], ['All of Me', 'John Legend']
];
const SG = {};
let Q = [], qi = -1, cur = null, blobUrl = '', playTok = 0, lastVol = .8, paintId = '';
let sgTab = store.get('sgTab', 'saved'), sgSug = null, sgBusy = false, sgRes = [], sgTok = 0, sgTimer = 0, spOff = store.get('spOff', 0);
let vol = store.get('vol', .8);
var miniGone = false; const AUD = new Audio(); AUD.preload = 'none'; AUD.volume = vol;
const fmt = s => isFinite(s) && s > 0 ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '0:00';
const sgSaved = () => store.get('songsSaved', []);
const sgIsSaved = id => sgSaved().some(t => t.id === id);
const findT = id => SG[id] || sgSaved().find(x => x.id === id);
const mdb = () => new Promise((res, rej) => { const r = indexedDB.open('lna-music', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const mop = async (mode, fn) => { const d = await mdb(); return new Promise((res, rej) => { const t = d.transaction('f', mode), rq = fn(t.objectStore('f')); t.oncomplete = () => res(rq && rq.result); t.onerror = () => rej(t.error); }); };
function songNow() {
  const n = Math.floor((today0() - new Date(2025, 0, 1)) / DAY);
  return SONGS[((n + spOff) % SONGS.length + SONGS.length) % SONGS.length];
}
function jsonp(url) {
  return new Promise((res, rej) => {
    const cb = '__it' + Date.now() + Math.floor(Math.random() * 1e4), el = document.createElement('script');
    const done = () => { clearTimeout(t); delete window[cb]; el.remove(); };
    const t = setTimeout(() => { done(); rej(new Error('timeout')); }, 9000);
    window[cb] = d => { done(); res(d); };
    el.onerror = () => { done(); rej(new Error('net')); };
    el.src = url + '&callback=' + cb; document.head.appendChild(el);
  });
}
async function itunesOnce(q, limit, country) {
  const url = 'https://itunes.apple.com/search?media=music&entity=song&limit=' + limit + '&country=' + country + '&term=' + encodeURIComponent(q);
  let d;
  try { const r = await fetch(url); if (!r.ok) throw new Error('http'); d = await r.json(); }
  catch (e) { d = await jsonp(url); }
  return (d.results || []).filter(x => x.previewUrl).map(x => ({
    id: String(x.trackId), title: x.trackName, artist: x.artistName,
    art: (x.artworkUrl100 || '').replace('100x100', '300x300'), url: x.previewUrl }));
}
async function itunes(q, limit = 8) {
  let r = await itunesOnce(q, limit, 'ae');
  if (!r.length) r = await itunesOnce(q, limit, 'us');
  r.forEach(t => SG[t.id] = t);
  return r;
}

function pausePlayer() { try { AUD.pause(); } catch (e) {} }
let Qradio = false, radioBusy = false, errN = 0;
const PL = new Set(store.get('played', [])), nk = t => (t.title + '|' + t.artist).toLowerCase();
const shuf = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
function setQueue(list, id, radio) { Q = list.slice(); Qradio = !!radio; qi = Math.max(0, Q.findIndex(t => t.id === id)); }
async function playAt(i) {
  if (!Q.length) return;
  const tok = ++playTok; qi = (i + Q.length) % Q.length; const t = cur = Q[qi]; PL.add(t.id); PL.add(nk(t)); store.set('played', [...PL].slice(-300)); paint();
  try {
    let u = t.url;
    if (t.local) {
      const b = await mop('readonly', s => s.get(t.id)); if (tok !== playTok) return;
      if (!b) return toast('الملف مو موجود بالجهاز');
      if (blobUrl) URL.revokeObjectURL(blobUrl); u = blobUrl = URL.createObjectURL(b);
    }
    AUD.src = u; await AUD.play();
  } catch (e) { if (tok === playTok) toast('ما اشتغلت الأغنية، جرّبي مرة ثانية'); }
}
function toggle() {
  if (!cur) { const L = sgSaved(); if (L.length) { setQueue(L, L[0].id); return playAt(qi); } sgTab = 'find'; return go('songs'); }
  AUD.paused ? AUD.play().catch(() => {}) : AUD.pause();
}
async function radioMore() {            // يجلب أغاني جديدة لم تُشغّل ولم تظهر في البحث
  if (radioBusy) return 0; radioBusy = true; let add = [];
  try {
    const seeds = []; if (cur && cur.artist && !cur.local) seeds.push(cur.artist, cur.title + ' ' + cur.artist);
    shuf(SONGS).slice(0, 2).forEach(x => seeds.push(x[1] + ' ' + x[0]));
    for (const sd of shuf(seeds)) {
      const r = await itunes(sd, 15);
      add.push(...r.filter(t => !PL.has(t.id) && !PL.has(nk(t)) && !Q.some(x => x.id === t.id || nk(x) === nk(t)) && !sgRes.some(x => x.id === t.id) && !add.some(x => x.id === t.id)));
      if (add.length >= 6) break;
    }
  } catch (e) {}
  radioBusy = false; add = shuf(add).slice(0, 8); Q.push(...add); return add.length;
}
function startRadio(t) {                 // يبدأ راديو من أي أغنية ويكمل بأغاني مشابهة جديدة
  tap(); setQueue([t], t.id, true); playAt(0); toast('📻 راديو من «' + t.title + '»');
  radioMore();
}
async function nextT() {
  if (Qradio && qi >= Q.length - 2) { if (qi >= Q.length - 1) await radioMore(); else radioMore(); }
  playAt(qi + 1);
}
AUD.addEventListener('playing', () => { errN = 0; });
AUD.addEventListener('error', () => { if (cur && AUD.src && errN++ < 4) setTimeout(nextT, 900); });
const prevT = () => { if (AUD.currentTime > 4) AUD.currentTime = 0; else playAt(qi - 1); };
AUD.addEventListener('ended', nextT);                       // تشغيل التالية تلقائياً
['play', 'pause', 'playing'].forEach(ev => AUD.addEventListener(ev, paint));
['timeupdate', 'loadedmetadata'].forEach(ev => AUD.addEventListener(ev, tick));
AUD.addEventListener('error', () => { if (cur && AUD.src) toast('ما اشتغل هالمقطع'); });

function setVol(v, save = true) {
  vol = Math.min(1, Math.max(0, v)); AUD.volume = vol; if (save) store.set('vol', vol);
  [$('vol'), $('mVol')].forEach(r => { r.value = vol * 100; r.style.setProperty('--p', vol * 100 + '%'); });
  $('bMute').innerHTML = $('mVolBtn').innerHTML = ic(vol === 0 ? 'mute' : 'speaker');
}
$('vol').oninput = e => setVol(e.target.value / 100);
$('mVol').oninput = e => setVol(e.target.value / 100);
$('bMute').onclick = () => { if (vol > 0) { lastVol = vol; setVol(0, false); } else setVol(lastVol || .8); };
$('mVolBtn').onclick = () => $('mini').classList.toggle('vol');
$('seek').oninput = e => { if (AUD.duration) AUD.currentTime = e.target.value / 1000 * AUD.duration; };
$('bPlay').onclick = $('mPlay').onclick = () => { tap(); toggle(); };
$('bNext').onclick = $('mNext').onclick = () => { tap(); nextT(); };
$('bPrev').onclick = $('mPrev').onclick = () => { tap(); prevT(); };
$('bSave').onclick = () => { if (cur) toggleSave(cur); };

function tick() {
  const d = AUD.duration, p = d ? AUD.currentTime / d : 0;
  $('mBar').style.width = p * 100 + '%'; $('mBub').style.setProperty('--pp', p * 360 + 'deg'); $('seek').value = p * 1000; $('seek').style.setProperty('--p', p * 100 + '%');
  $('tCur').textContent = fmt(AUD.currentTime); $('tDur').textContent = fmt(d);
}
function setArt(el, t) { el.style.backgroundImage = t && t.art ? `url("${t.art}")` : ''; el.classList.toggle('noart', !(t && t.art)); }
function paint() {
  const on = !AUD.paused, t = cur, b = document.body;
  if (!AUD.paused) miniGone = false; b.classList.toggle('hasmini', !!t && !miniGone); b.classList.toggle('playing', on); $('mini').hidden = !t || miniGone;
  if (t) {
    $('mT').textContent = $('dT').textContent = t.title; $('mA').textContent = $('dA').textContent = t.artist;
    setArt($('mArt'), t); setArt($('mBubArt'), t); $('dArt').style.backgroundImage = t.art ? `url("${t.art}")` : '';
    if (paintId !== t.id) {
      paintId = t.id;
      try { navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: t.artist, artwork: t.art ? [{ src: t.art, sizes: '300x300' }] : [] }); } catch (e) {}
    }
  }
  ['mPlay', 'bPlay'].forEach(id => { $(id).innerHTML = ic(on ? 'pause' : 'play'); $(id).setAttribute('aria-label', on ? 'إيقاف' : 'تشغيل'); });
  const spin = on && !!cfg().fx; $('vinyl').classList.toggle('spin', spin); $('disc').classList.toggle('spin', spin);
  $('bSave').classList.toggle('on', !!t && sgIsSaved(t.id)); $('dRadio').textContent = Qradio ? '📻 يكمل تلقائياً بأغاني جديدة غير المبحوثة' : '';
  renderTease(); if ($('v-songs').classList.contains('on')) renderLists();
}
try {
  const ms = navigator.mediaSession;
  ms.setActionHandler('play', toggle); ms.setActionHandler('pause', toggle);
  ms.setActionHandler('nexttrack', nextT); ms.setActionHandler('previoustrack', prevT);
} catch (e) {}
function renderTease() {
  if (!$('tzT')) return;
  $('tzT').textContent = cur ? cur.title : 'أغانينا';
  $('tzA').textContent = cur ? (AUD.paused ? cur.artist : 'تشغيل الآن… 🎶') : 'اضغطي لفتح صفحة الأغاني';
}

function sgArt(t) { return `<span class="sg-art ${t.art ? '' : 'noart'}" ${t.art ? `style="background-image:url('${esc(t.art)}')"` : ''}></span>`; }
function sgRow(t, src) {
  const on = !!cur && cur.id === t.id, pl = on && !AUD.paused, sv = sgIsSaved(t.id);
  return `<div class="sg-i ${on ? 'cur' : ''}" data-id="${esc(t.id)}" data-src="${src}">${sgArt(t)}
    <button type="button" class="sg-m" data-p="1"><b>${esc(t.title)}</b><span>${esc(t.artist)}</span></button>
    <button type="button" class="ico sm rd" data-r="1" aria-label="راديو من هالأغنية" title="راديو من هالأغنية">📻</button>
    <button type="button" class="ico sm pl ${pl ? 'on' : ''}" data-p="1" aria-label="${pl ? 'إيقاف' : 'تشغيل'}">${ic(pl ? 'pause' : 'play')}</button>
    ${t.local ? '' : `<a class="ico sm" href="https://www.youtube.com/results?search_query=${encodeURIComponent(t.title + ' ' + t.artist)}" target="_blank" rel="noopener" aria-label="الأغنية كاملة">${ic('share')}</a>`}
    <button type="button" class="ico sm hr ${sv ? 'on' : ''}" data-s="1" aria-label="${t.local ? 'حذف' : sv ? 'إزالة من المحفوظة' : 'حفظ'}">${ic(t.local ? 'trash' : 'heart')}</button></div>`;
}
function renderLists() {
  if (!$('sgSavedList')) return;
  const sv = sgSaved();
  document.querySelectorAll('#sgTabs button').forEach(b => b.classList.toggle('on', b.dataset.t === sgTab));
  $('pSaved').hidden = sgTab !== 'saved'; $('pFind').hidden = sgTab !== 'find';
  $('sgCount').textContent = sv.length ? sv.length + ' أغنية · تتشغّل ورا بعض' : '';
  $('sgSavedList').innerHTML = sv.length ? sv.map(t => sgRow(t, 'saved')).join('') : '<div class="sg-empty">ما بعد عندج أغاني محفوظة 💗<br>اكتشفي أغنية واضغطي القلب، أو أضيفي ملف من جهازج.</div>';
  $('sgNow').innerHTML = sgSug ? sgRow(sgSug, 'sug') : `<div class="sg-empty">${sgBusy ? 'يجهّز الأغنية…' : 'اضغطي «غيرها»'}</div>`;
  $('sgRes').innerHTML = sgRes.map(t => sgRow(t, 'res')).join('');
}
function renderSongs() { renderLists(); tick(); if (sgTab === 'find' && !sgSug && !sgBusy) loadSuggest(); }
async function loadSuggest() {
  if (sgBusy) return; sgBusy = true; sgSug = null; renderLists();
  try {
    for (let k = 0; k < 4 && !sgSug; k++) {
      const [t, a] = songNow(), r = await itunes(t + ' ' + a, 3);
      if (r.length) { sgSug = Object.assign({}, r[0], { title: t, artist: a }); SG[sgSug.id] = sgSug; }
      else { spOff = (spOff + 1) % SONGS.length; store.set('spOff', spOff); }
    }
    if (!sgSug) toast('ما لقيت مقطع، جرّبي «غيرها»');
  } catch (e) { toast('تأكدي من الإنترنت 📶'); }
  sgBusy = false; renderLists();
}
async function doSearch(q) {
  q = q.trim(); const tok = ++sgTok;
  if (q.length < 2) { sgRes = []; $('sgMsg').textContent = ''; return renderLists(); }
  $('sgMsg').textContent = 'يبحث…';
  try {
    const r = await itunes(q, 8); if (tok !== sgTok) return;
    sgRes = r; $('sgMsg').textContent = r.length ? '' : 'ما لقيت، جرّبي اسم ثاني';
  } catch (e) { if (tok !== sgTok) return; sgRes = []; $('sgMsg').textContent = 'تأكدي من الإنترنت 📶'; }
  renderLists();
}
function toggleSave(t) {
  let L = sgSaved(); const had = L.some(x => x.id === t.id);
  if (had) { L = L.filter(x => x.id !== t.id); if (t.local) mop('readwrite', s => s.delete(t.id)).catch(() => {}); }
  else L = [{ id: t.id, title: t.title, artist: t.artist, art: t.art || '', url: t.url || '', local: !!t.local }, ...L];
  store.set('songsSaved', L); SG[t.id] = t; toast(had ? 'انشالت من أغانينا' : 'انحفظت بأغانينا 💗'); paint();
}
$('sgQ').addEventListener('input', () => { clearTimeout(sgTimer); sgTimer = setTimeout(() => doSearch($('sgQ').value), 700); });
$('sgForm').addEventListener('submit', e => { e.preventDefault(); clearTimeout(sgTimer); doSearch($('sgQ').value); $('sgQ').blur(); });
$('sgAdd').onclick = () => $('sgFile').click();
$('sgFile').onchange = async e => {
  const fs = [...e.target.files].filter(f => f.type.startsWith('audio/') || /\.(mp3|m4a|wav|ogg|aac|flac)$/i.test(f.name)); e.target.value = '';
  let L = sgSaved(), n = 0;
  for (const f of fs) {
    const id = 'f' + Date.now() + (n++);
    try { await mop('readwrite', s => s.put(f, id)); } catch (er) { toast('ما كدرت أحفظ الملف'); continue; }
    L = [{ id, title: f.name.replace(/\.[^.]+$/, ''), artist: 'من جهازج', art: '', url: '', local: true }, ...L];
  }
  store.set('songsSaved', L); toast(n ? 'انضافت ' + n + ' 🎵' : 'اختاري ملف صوت'); renderLists();
};
$('v-songs').addEventListener('click', e => {
  const tb = e.target.closest('#sgTabs button');
  if (tb) { sgTab = tb.dataset.t; store.set('sgTab', sgTab); renderLists(); if (sgTab === 'find' && !sgSug && !sgBusy) loadSuggest(); return; }
  if (e.target.closest('#sgRefresh')) { tap(); spOff = (spOff + 1) % SONGS.length; store.set('spOff', spOff); return loadSuggest(); }
  const row = e.target.closest('.sg-i'); if (!row) return;
  const id = row.dataset.id, t = findT(id); if (!t) return;
  if (e.target.closest('[data-r]')) return startRadio(t);
  if (e.target.closest('[data-s]')) return toggleSave(t);
  if (e.target.closest('[data-p]')) {
    tap(); if (cur && cur.id === id) return toggle();
    setQueue(row.dataset.src === 'saved' ? sgSaved() : row.dataset.src === 'res' ? sgRes : [t], id, row.dataset.src !== 'saved'); playAt(qi);
  }
});
let miniMin = store.get('miniMin', true);
function applyMini() { window.placeMini && placeMini(false); $('mini').classList.toggle('min', miniMin); document.body.classList.toggle('minmini', miniMin); store.set('miniMin', miniMin); }
$('mMin').onclick = () => { tap(); miniMin = true; applyMini(); };
(function () {
  const m = $('mini'), S = 64; let pos = store.get('miniPos', null), d = null, moved = false;
  window.placeMini = snap => {
    if (!pos) pos = [innerWidth - S - 14, innerHeight - S - 190];
    let x = Math.min(innerWidth - S - 6, Math.max(6, pos[0])), y = Math.min(innerHeight - S - 6, Math.max(60, pos[1]));
    if (snap) x = x + S / 2 < innerWidth / 2 ? 10 : innerWidth - S - 10;   // يلتصق بأقرب حافة
    pos = [x, y]; m.style.setProperty('--mx', x + 'px'); m.style.setProperty('--my', y + 'px');
  };
  m.addEventListener('pointerdown', e => { if (!m.classList.contains('min')) return; d = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: pos[0], oy: pos[1] }; moved = false; try { m.setPointerCapture(e.pointerId); } catch (x) {} });
  m.addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return; const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
    if (!moved && Math.hypot(dx, dy) < 7) return; if (!moved) { moved = true; m.classList.add('drag'); }
    pos = [d.ox + dx, d.oy + dy]; placeMini(false);
  });
  const end = () => { if (!d) return; d = null; m.classList.remove('drag'); if (moved) { placeMini(true); store.set('miniPos', pos); tap(); setTimeout(() => moved = false, 60); } };
  m.addEventListener('pointerup', end); m.addEventListener('pointercancel', end);
  addEventListener('resize', () => placeMini(true));
  $('mBub').onclick = () => { if (moved) return; tap(); miniMin = false; applyMini(); };
  placeMini(false);
})();
applyMini(); setVol(vol, false); paint();
function dropPlayer() { pausePlayer(); miniGone = true; paint(); toast('انشال المشغّل · يرجع لما تشغّلين أغنية 🎵'); }
document.addEventListener('pointerdown', e => { if (e.target.closest('#mBX')) { e.stopImmediatePropagation(); e.preventDefault(); tap(); dropPlayer(); } }, true);
document.addEventListener('click', e => {
  const x = e.target.closest('#mX,#tzX'); if (!x) return; e.stopImmediatePropagation(); e.preventDefault(); tap();
  if (x.id === 'tzX') { document.body.classList.add('hidetease'); store.set('hideTease', 1); toast('انشال مشغّل الرئيسية'); } else dropPlayer();
}, true);
if (store.get('hideTease', 0)) document.body.classList.add('hidetease');
