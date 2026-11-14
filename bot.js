/* ===================== الدردشة الذكية الشخصية ===================== */
(function () {
  'use strict';
  const STYLES = [
    ['calm', '😌 عادي هادئ', 'هادئ ومتزن وودود، يستمع أكثر مما يتكلم، ردوده بسيطة وطبيعية.'],
    ['friend', '🤝 صديق', 'صديق مقرّب، عفوي ويحچي بحرية ويشجّع ويسمع الهموم.'],
    ['funny', '😄 مرح', 'خفيف الظل يحب المزح والنكتة البريئة ويضحّك المستخدم.'],
    ['tender', '🤍 حنون', 'دافئ ولطيف ويهتم بمشاعر المستخدم ويطمئنه.'],
    ['serious', '🧠 جاد', 'جاد ومباشر وعملي، يعطي نصائح واضحة ومختصرة.']
  ];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const me = () => { try { return people.me() || {}; } catch (e) { return {}; } };
  const legacy = () => { const i = me().id; return i === 'm1' || i === 'g1'; };
  const get = () => store.get('botcfg', null);
  const botOn = () => !legacy();
  const name = () => legacy() ? 'مصطفى' : ((get() || {}).name || 'رفيقي');
  const av = () => legacy() ? BOT_AV : ((get() || {}).photo || '');
  const fem = () => (get() || {}).gender === 'f';
  const ageOf = b => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(b || ''); if (!m) return 0; const n = new Date(); let a = n.getFullYear() - m[1]; if (n.getMonth() + 1 < +m[2] || (n.getMonth() + 1 === +m[2] && n.getDate() < +m[3])) a--; return a; };

  function system() {
    if (legacy()) return SYSTEM;
    const c = get() || {}, u = me(), st = (STYLES.find(s => s[0] === c.style) || STYLES[0])[2];
    const ug = u.gender === 'f' ? 'أنثى' : u.gender === 'm' ? 'ذكر' : '';
    return `أنت «${c.name || 'رفيقي'}»، رفيق دردشة ${c.gender === 'f' ? 'أنثى' : 'ذكر'} داخل تطبيق خاص. تتكلم حصراً باللهجة العراقية العامية الطبيعية وتتجنب الفصحى. أسلوبك: ${st} ردودك قصيرة (جملتين إلى أربع) إلا إذا طُلب غير ذلك. ` +
      `تتكلم عن نفسك بصيغة ${c.gender === 'f' ? 'المؤنث' : 'المذكر'}. المستخدم اسمه ${u.name || ''}${ug ? '، وهو ' + ug + ' فخاطبه بصيغة ' + (u.gender === 'f' ? 'المؤنث' : 'المذكر') : ''}${u.birth ? '، عمره ' + ageOf(u.birth) + ' سنة' : ''}${u.bio ? '. نبذة عنه: ' + String(u.bio).slice(0, 200) : ''}. ناديه باسمه أحياناً بشكل طبيعي. ` +
      `لا تكتب سوى نص (لا صوت). إذا سألك بجدية هل أنت إنسان أو ذكاء اصطناعي فأجب بصدق أنك ذكاء اصطناعي. لا تقدّم محتوى جنسياً أو عنيفاً، وإذا بدا المستخدم في ضيق شديد فاهتم به بلطف وشجّعه على التواصل مع شخص يثق به.`;
  }
  const greeting = () => legacy() ? 'هلا غدير ❤️ شلونج؟ آني هنا، احچي وياي.' : `هلا ${me().name || ''} 👋 آني ${name()}، ${fem() ? 'جاهزة' : 'جاهز'} أسمعك. شنو بالك اليوم؟`;
  const sugs = () => legacy() ? null : ['هلا، شلونك؟', 'احچيلي شي حلو', 'شنو أسوي اليوم؟', 'أريد أحچي وياك', 'گلي نكتة 😄', 'أحتاج نصيحة'];

  function applyUI() {
    const on = botOn();
    document.body.classList.toggle('bot-text', on);
    const n = document.getElementById('chatName'); if (n) n.textContent = name();
    const i = document.getElementById('chatIn'); if (i) i.placeholder = on ? 'اكتب رسالتك…' : 'اكتبي رسالتج…';
    const a = document.getElementById('chatAv'); if (a) { a.alt = name(); if (on && !av()) { a.removeAttribute('src'); a.style.visibility = 'hidden'; } else { a.style.visibility = ''; } }
    let b = document.getElementById('botSet'); if (on && !b) { const acts = document.querySelector('.ch-acts'); if (acts) { b = document.createElement('button'); b.type = 'button'; b.className = 'ico'; b.id = 'botSet'; b.title = 'إعدادات الرفيق'; b.setAttribute('aria-label', 'إعدادات الرفيق'); b.textContent = '⚙️'; b.onclick = () => setup(); acts.insertBefore(b, acts.firstChild); } }
    if (b) b.style.display = on ? '' : 'none';
  }
  function resize(file, max) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file), im = new Image();
      im.onload = () => { const s = Math.min(im.width, im.height), sx = (im.width - s) / 2, sy = (im.height - s) / 2, k = Math.min(1, max / s); const c = document.createElement('canvas'); c.width = c.height = Math.max(1, Math.round(s * k)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, sx, sy, s, s, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', .82)); };
      im.onerror = () => { URL.revokeObjectURL(url); rej(); }; im.src = url;
    });
  }
  function setup(first) {
    const old = document.getElementById('botSheet'); if (old) old.remove();
    const c = Object.assign({ name: '', photo: '', gender: '', style: 'calm' }, get() || {});
    const d = document.createElement('div'); d.id = 'botSheet';
    d.innerHTML = `<div class="bs-bg"></div><div class="bs-box glass"><h3>${first ? 'جهّز رفيقك الذكي 🤖' : 'إعدادات الرفيق'}</h3><small class="bs-sub">أنت من يختار اسمه وشكله وأسلوبه، وتغيّره متى شئت.</small>
      <div class="bs-ph"><button type="button" id="bsPh" class="bs-photo">${c.photo ? `<img src="${esc(c.photo)}" alt="">` : '<span>📷<br><small>اختر صورة</small></span>'}</button><input type="file" id="bsFile" accept="image/*" hidden></div>
      <label class="bs-l">الاسم<input id="bsName" maxlength="24" placeholder="مثلاً: نور، سامر…" value="${esc(c.name)}"></label>
      <div class="bs-l">جنسه<div class="bs-seg" id="bsG"><button type="button" data-g="f">👩 أنثى</button><button type="button" data-g="m">👨 ذكر</button></div></div>
      <div class="bs-l">أسلوبه<div class="bs-chips" id="bsS">${STYLES.map(s => `<button type="button" data-s="${s[0]}">${s[1]}</button>`).join('')}</div></div>
      <div class="bs-err" id="bsErr"></div><div class="bs-row"><button type="button" class="btn" id="bsSave">حفظ</button>${first ? '' : '<button type="button" class="btn ghost" id="bsX">إغلاق</button>'}</div></div>`;
    document.body.appendChild(d);
    const paint = () => { d.querySelectorAll('#bsG button').forEach(b => b.classList.toggle('on', b.dataset.g === c.gender)); d.querySelectorAll('#bsS button').forEach(b => b.classList.toggle('on', b.dataset.s === c.style)); };
    paint();
    d.querySelector('#bsG').onclick = e => { const b = e.target.closest('button'); if (b) { c.gender = b.dataset.g; paint(); } };
    d.querySelector('#bsS').onclick = e => { const b = e.target.closest('button'); if (b) { c.style = b.dataset.s; paint(); } };
    d.querySelector('#bsPh').onclick = () => d.querySelector('#bsFile').click();
    d.querySelector('#bsFile').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { c.photo = await resize(f, 220); d.querySelector('#bsPh').innerHTML = `<img src="${c.photo}" alt="">`; } catch (x) { } };
    const close = () => d.remove(); const x = d.querySelector('#bsX'); if (x) x.onclick = close; d.querySelector('.bs-bg').onclick = () => { if (!first) close(); };
    d.querySelector('#bsSave').onclick = () => {
      c.name = d.querySelector('#bsName').value.trim(); const er = d.querySelector('#bsErr');
      if (!c.name) { er.textContent = 'اكتب اسماً للرفيق'; return; } if (!c.gender) { er.textContent = 'اختر الجنس'; return; }
      store.set('botcfg', c); close(); applyUI(); if (typeof renderChat === 'function') { if (first || !history_.some(m => m.role === 'user')) { history_ = []; store.del('chat'); } renderChat(); } toast('تم حفظ الرفيق ✅');
    };
  }
  function onOpen() { applyUI(); if (botOn() && !get()) setup(true); }
  window.bot = { system, greeting, sugs, name, av, botOn, applyUI, onOpen, setup, legacy };
})();
