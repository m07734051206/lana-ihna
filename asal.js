/* ===================== عسل: الصفحة الرئيسية (منزلها · حديقتها) ===================== */
(function () {
  'use strict';
  const $$ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const base = $$('v-more'); if (!base || $$('v-asal')) return;
  const s = document.createElement('section'); s.className = 'view'; s.id = 'v-asal';
  s.innerHTML = `<div class="page-head"><div><h2 class="gold" id="asT">عسل 👧</h2><p id="asS"></p></div><button type="button" class="btn ghost sm" data-go="more" aria-label="رجوع"><svg class="i"><use href="#i-back"/></svg></button></div>
  <div class="stack">
    <div class="glass as-hero"><div class="as-prev" id="asPrev"></div><div class="as-info"><b id="asName"></b><small id="asAge"></small><span class="as-pill" id="asPill"></span></div></div>
    <div class="glass as-needs" id="asNeeds"></div>
    <div class="as-qa" id="asQa"></div>
    <div class="more-sec"><h3>أماكنها</h3></div>
    <button type="button" class="as-card house" data-go="kidroom"><span class="as-ic">🏠</span><span class="as-tx"><b>منزلها</b><small id="asHouse">غرفتها وألعابها وجدولها اليومي</small></span><i>‹</i></button>
    <button type="button" class="as-card garden" data-go="asalgarden"><span class="as-ic">🛝</span><span class="as-tx"><b>حديقتها</b><small id="asGarden">أرجوحة وزحليقة وبركة وفراشات</small></span><i>‹</i></button>
    <button type="button" class="as-card album" data-go="kidalbum"><span class="as-ic">📸</span><span class="as-tx"><b>ألبوم عسل</b><small>صورها ولحظاتها</small></span><i>‹</i></button>
  </div>`;
  base.parentNode.insertBefore(s, base.nextSibling);
  let timer = 0;
  function paint() {
    if (typeof kid === 'undefined' || !window.paintRoom) return;
    try { paintRoom(); } catch (e) { }
    const I = kid.hubInfo(), bar = (l, v) => `<div class="nb"><span>${l}</span><i><b style="width:${Math.max(4, Math.min(100, 100 - v * 100))}%"></b></i></div>`;
    $$('asT').textContent = I.name + ' 👧'; $$('asName').textContent = I.name;
    const st = I.mood === 'cry' ? 'تبكي… تحتاج شيئاً 😭' : I.sleeping ? 'نايمة 😴' : 'صاحية ومبسوطة 😊'; $$('asS').textContent = st; $$('asPill').textContent = st;
    $$('asAge').textContent = I.age < 1 ? 'وُلدت اليوم 🎂' : 'عمرها ' + I.age + (I.age > 10 ? ' يوم' : ' أيام');
    const pv = $$('kPrev'); if (pv) $$('asPrev').innerHTML = pv.innerHTML;
    $$('asNeeds').innerHTML = bar('🍼 الشبع', I.nd.h) + bar('😴 الراحة', I.nd.s) + bar('🧸 اللعب', I.nd.b) + bar('💗 المزاج', I.mood === 'cry' ? .9 : .1);
    $$('asQa').innerHTML = `<button type="button" data-q="feed">🍼 أكّليها</button><button type="button" data-q="sleep">${I.sleeping ? '☀️ أيقظها' : '😴 نيّمها'}</button>`;
    $$('asHouse').textContent = I.sleeping ? 'نايمة الآن… ادخل بهدوء 🤫' : 'غرفتها وألعابها وجدولها اليومي';
    const h = new Date().getHours(); $$('asGarden').textContent = h >= 19 || h < 5 ? 'الحديقة ليلاً 🌙 والنجوم ظاهرة' : h >= 17 ? 'غروب جميل في الحديقة 🌇' : 'جو مشمس للعب ☀️';
  }
  $$('asQa').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; const t = document.querySelector('#kBtns [data-k="' + b.dataset.q + '"]'); if (t) { t.click(); setTimeout(paint, 300); } });
  window.asalHub = { open() { paint(); clearInterval(timer); timer = setInterval(() => { if ($$('v-asal').classList.contains('on')) paint(); else clearInterval(timer); }, 5000); } };
})();
