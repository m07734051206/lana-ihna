/* ===================== عسل: الصفحة الرئيسية (منزلها · حديقتها · كل خصائصها) ===================== */
(function () {
  'use strict';
  const $$ = id => document.getElementById(id);
  const base = $$('v-more'); if (!base || $$('v-asal')) return;
  const s = document.createElement('section'); s.className = 'view'; s.id = 'v-asal';
  s.innerHTML = `<div class="page-head"><div><h2 class="gold" id="asT">عسل 👧</h2><p id="asS"></p></div><button type="button" class="btn ghost sm" data-go="more" aria-label="رجوع"><svg class="i"><use href="#i-back"/></svg></button></div>
  <div class="stack">
    <div class="glass as-hero"><div class="as-prev kprev" id="kPrevBox"><div id="kPrev"></div></div><div class="as-info"><b id="asName"></b><small id="kAge"></small><span class="as-pill" id="asPill"></span></div></div>
    <div class="more-sec"><h3>أماكنها</h3></div>
    <button type="button" class="as-card house" data-go="kidroom"><span class="as-ic">🏠</span><span class="as-tx"><b>منزلها</b><small id="asHouse">غرفتها وألعابها</small></span><i>‹</i></button>
    <button type="button" class="as-card garden" data-go="asalgarden"><span class="as-ic">🛝</span><span class="as-tx"><b>حديقتها</b><small id="asGarden">أرجوحة وزحليقة وبركة</small></span><i>‹</i></button>
    <div class="more-sec"><h3>عن عسل</h3></div>
    <div class="glass as-needs kpad" id="kNeeds"></div>
    <button type="button" class="as-card album" data-go="kidalbum"><span class="as-ic">📸</span><span class="as-tx"><b>ألبوم عسل</b><small>صورها ولحظاتها</small></span><i>‹</i></button>
    <button type="button" class="as-card wr" id="kWrBtn2"><span class="as-ic">👗</span><span class="as-tx"><b>الخزانة</b><small>ملابسها وتسريحاتها</small></span><i>‹</i></button>
    <div class="glass kpad"><div class="eyebrow" style="margin-bottom:10px" id="kMomT">لحظات عسل ✨</div><div id="kMom"></div></div>
    <div class="glass kpad"><div class="eyebrow" style="margin-bottom:10px">دفتر كلماتها ⭐</div><div id="kWords"></div></div>
    <div class="glass kpad"><div class="eyebrow" style="margin-bottom:10px">أغاني عسل 🎤</div><div id="kSongsBox"></div></div>
    <div class="glass kpad"><div class="kbtns" id="kBtns"></div></div>
  </div>`;
  base.parentNode.insertBefore(s, base.nextSibling);
  let timer = 0;
  function paint() {
    if (typeof kid === 'undefined' || !window.paintRoom) return;
    try { paintRoom(); } catch (e) { }
    const I = kid.hubInfo();
    $$('asT').textContent = I.name + ' 👧'; $$('asName').textContent = I.name;
    const st = I.mood === 'cry' ? 'تبكي… تحتاج شيئاً 😭' : I.sleeping ? 'نايمة 😴' : 'صاحية ومبسوطة 😊'; $$('asS').textContent = st; $$('asPill').textContent = st;
    $$('asHouse').textContent = I.sleeping ? 'نايمة الآن… ادخل بهدوء 🤫' : 'غرفتها وألعابها';
    const h = new Date().getHours(); $$('asGarden').textContent = h >= 19 || h < 5 ? 'الحديقة ليلاً 🌙 والنجوم ظاهرة' : h >= 17 ? 'غروب جميل في الحديقة 🌇' : 'جو مشمس للعب ☀️';
  }
  window.asalHub = { open() { paint(); clearInterval(timer); timer = setInterval(() => { if ($$('v-asal').classList.contains('on')) paint(); else clearInterval(timer); }, 5000); } };

  /* ملء الشاشة لمنزلها وحديقتها: نخفي الشريط السفلي والعلوي */
  const FS = ['v-kidroom', 'v-asalgarden'];
  let lastFs = null;
  function fs() { const on = FS.some(id => { const e = $$(id); return e && e.classList.contains('on'); }); if (on === lastFs) return; lastFs = on; document.body.classList.toggle('asal-fs', on); setTimeout(() => { try { window.kidFs && kidFs(on); } catch (e) { } try { window.kidRoomResize && kidRoomResize(); } catch (e) { } }, 60); }
  new MutationObserver(fs).observe($$('app') || document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
  fs();
})();
