/* ===================== الألبوم (IndexedDB) ===================== */
let albumUrls = [], albumItems = [], lbIndex = 0, dbP = null;
function dbOpen() {
  return dbP || (dbP = new Promise((res, rej) => {
    const r = indexedDB.open('lna-album', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id' });
    r.onsuccess = () => res(r.result); r.onerror = () => { dbP = null; rej(r.error); };
  }));
}
async function dbAll() {
  const db = await dbOpen();
  return new Promise((res, rej) => { const q = db.transaction('photos').objectStore('photos').getAll(); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
}
async function dbPut(o) {
  const db = await dbOpen();
  return new Promise((res, rej) => { const t = db.transaction('photos', 'readwrite'); t.objectStore('photos').put(o); t.oncomplete = res; t.onerror = () => rej(t.error); });
}
async function dbDel(id) {
  const db = await dbOpen();
  return new Promise((res, rej) => { const t = db.transaction('photos', 'readwrite'); t.objectStore('photos').delete(id); t.oncomplete = res; t.onerror = () => rej(t.error); });
}
async function renderAlbum() {
  let items = [];
  try { items = await dbAll(); }
  catch (e) {
    $('albumBar').hidden = true;
    $('albumGrid').innerHTML = `<div class="glass emptybox" style="grid-column:1/-1">${ic('image')}<span>المتصفح ما يسمح بحفظ الصور هنا</span></div>`; return;
  }
  albumUrls.forEach(u => URL.revokeObjectURL(u)); albumUrls = [];
  items.sort((a, b) => b.at - a.at);
  albumItems = items;
  const grid = $('albumGrid');
  { const f0 = items.length ? new Date(items[0].at) : null; grid.classList.toggle('feat', !!f0 && items.filter(z => { const d = new Date(z.at); return d.getFullYear() === f0.getFullYear() && d.getMonth() === f0.getMonth(); }).length >= 3); }
  $('albumBar').hidden = !items.length;
  $('albumCount').textContent = items.length ? 'كل صورة حكاية صغيرة' : 'ابدأوا ألبومكم';
  $('albumSub').textContent = items.length + (items.length === 1 ? ' ذكرى' : items.length === 2 ? ' ذكريات' : items.length < 11 ? ' ذكريات' : ' ذكرى');
  grid.innerHTML = items.length
    ? (() => { let lm = ''; return items.map((it, i) => { const u = URL.createObjectURL(it.blob); albumUrls.push(u); const dd = new Date(it.at), mk = dd.getFullYear() + '-' + dd.getMonth(), head = mk !== lm ? (lm = mk, '<div class="mh">' + MO[dd.getMonth()] + ' <small>' + dd.getFullYear() + '</small></div>') : ''; return head + `<button type="button" class="ph" data-photo="${i}" aria-label="افتح الصورة ${i + 1}"><img src="${u}" alt="ذكرى" loading="lazy" decoding="async"></button>`; }).join(''); })()
    : `<button type="button" class="add-hero" id="addPhoto"><span class="orb">${ic('image')}</span><h3 class="gold">ألبومكم فاضي… للحين</h3><p>أضيفوا أول صورة وخلّوا الذكريات تبدأ هنا. صوركم تنحفظ على جهازكم فقط.</p><span class="btn">${ic('plus')}أضف صور</span></button>`;
}
$('albumGrid').addEventListener('click', e => {
  if (e.target.closest('#addPhoto')) return $('fileIn').click();
  const b = e.target.closest('[data-photo]'); if (b) openLightbox(+b.dataset.photo);
});
$('addPhotoTop').onclick = () => $('fileIn').click();
async function shrink(file) {
  try {
    let bmp; try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { bmp = await createImageBitmap(file); }
    const s = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const out = await new Promise(res => c.toBlob(res, 'image/jpeg', 0.86));
    return out || file;
  } catch (e) { return file; }
}
$('fileIn').addEventListener('change', async e => {
  const files = [...e.target.files]; if (!files.length) return;
  toast('جاري حفظ الصور…');
  let ok = 0;
  for (const f of files) {
    try { const blob = await shrink(f); await dbPut({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), blob, at: Date.now() }); ok++; }
    catch (err) { /* تخطّى الصورة الفاشلة */ }
  }
  e.target.value = '';
  toast(ok === files.length ? 'انحفظت الصور 💗' : ok ? `انحفظت ${ok} من ${files.length}` : 'ما كدرت أحفظ الصور');
  renderAlbum();
});
function openLightbox(i) { lbIndex = i; drawLb(); $('lightbox').classList.add('on'); }
function drawLb() {
  const it = albumItems[lbIndex]; if (!it) return closeLightbox();
  const u = URL.createObjectURL(it.blob), img = $('lbImg');
  img.onload = () => URL.revokeObjectURL(u);
  img.style.animation = 'none'; void img.offsetWidth; img.style.animation = '';
  img.src = u;
  $('lbCnt').textContent = (lbIndex + 1) + ' / ' + albumItems.length + '  ·  ' + new Date(it.at).toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' });
}
function closeLightbox() { $('lightbox').classList.remove('on'); }
const lbStep = n => { if (albumItems.length) { lbIndex = (lbIndex + n + albumItems.length) % albumItems.length; drawLb(); } };
$('lbClose').onclick = closeLightbox;
$('lbPrev').onclick = () => lbStep(-1);
$('lbNext').onclick = () => lbStep(1);
$('lightbox').addEventListener('click', e => { if (e.target === $('lightbox') || e.target === $('lbStage')) closeLightbox(); });
(function swipe() {
  let x0 = null, y0 = 0; const st = $('lbStage');
  st.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  st.addEventListener('touchend', e => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) lbStep(dx > 0 ? 1 : -1);   // RTL: السحب لليمين = التالية
  }, { passive: true });
})();
$('lbSave').onclick = () => {
  const it = albumItems[lbIndex]; if (!it) return;
  const u = URL.createObjectURL(it.blob), a = document.createElement('a');
  a.href = u; a.download = 'ذكرى-' + (lbIndex + 1) + '.jpg'; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000); toast('جاري الحفظ…');
};
$('lbDel').onclick = async () => {
  const it = albumItems[lbIndex]; if (!it) return;
  if (!confirm('تحذف هالصورة؟')) return;
  try { await dbDel(it.id); } catch (e) { return toast('ما كدرت أحذفها'); }
  toast('انحذفت');
  await renderAlbum();
  if (!albumItems.length) return closeLightbox();
  lbIndex = Math.min(lbIndex, albumItems.length - 1); drawLb();
};
