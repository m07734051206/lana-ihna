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
  const AVS = [['🌙','#7c3aed','#2e1065'],['🦋','#ec4899','#500724'],['🌸','#f472b6','#831843'],['🦊','#f59e0b','#7c2d12'],['🐼','#64748b','#0f172a'],['🤖','#06b6d4','#083344'],['🧑‍🚀','#6366f1','#1e1b4b'],['🦄','#d946ef','#3b0764'],['🌿','#10b981','#052e16'],['🔥','#ef4444','#450a0a']].map(a => 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><radialGradient id="g" cx=".35" cy=".3" r="1"><stop offset="0" stop-color="${a[1]}"/><stop offset="1" stop-color="${a[2]}"/></radialGradient></defs><rect width="100" height="100" fill="url(#g)"/><text x="50" y="52" font-size="52" text-anchor="middle" dominant-baseline="central">${a[0]}</text></svg>`));
  const NAMES = { f: ['نور', 'سارة', 'لمى', 'ريم', 'هدى', 'رغد'], m: ['سامر', 'علي', 'حيدر', 'زيد', 'يوسف', 'كرار'] };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const me = () => { try { return people.me() || {}; } catch (e) { return {}; } };
  const legacy = () => false;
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
      <div class="bs-ph"><button type="button" id="bsPh" class="bs-photo">${c.photo ? `<img src="${esc(c.photo)}" alt="">` : '<span>📷<br><small>ارفع صورتك</small></span>'}</button><input type="file" id="bsFile" accept="image/*" hidden></div>
      <div class="bs-avs" id="bsAv">${AVS.map((a, i) => `<button type="button" data-i="${i}"><img src="${a}" alt=""></button>`).join('')}<button type="button" id="bsUp" class="up">＋<small>صورتي</small></button></div>
      <label class="bs-l">الاسم<input id="bsName" maxlength="24" placeholder="مثلاً: نور، سامر…" value="${esc(c.name)}"></label><div class="bs-chips" id="bsNm"></div>
      <div class="bs-l">جنسه<div class="bs-seg" id="bsG"><button type="button" data-g="f">👩 أنثى</button><button type="button" data-g="m">👨 ذكر</button></div></div>
      <div class="bs-l">أسلوبه<div class="bs-chips" id="bsS">${STYLES.map(s => `<button type="button" data-s="${s[0]}">${s[1]}</button>`).join('')}</div></div>
      <div class="bs-err" id="bsErr"></div><div class="bs-prev" id="bsPrev"></div><div class="bs-row"><button type="button" class="btn" id="bsSave">حفظ</button>${first ? '' : '<button type="button" class="btn ghost" id="bsGo">💬 فتح المحادثة</button><button type="button" class="btn ghost" id="bsX">إغلاق</button>'}</div></div>`;
    document.body.appendChild(d);
    const paint = () => { d.querySelectorAll('#bsG button').forEach(b => b.classList.toggle('on', b.dataset.g === c.gender)); d.querySelectorAll('#bsS button').forEach(b => b.classList.toggle('on', b.dataset.s === c.style)); };
    const nm = d.querySelector('#bsName');
    const sug = () => { const l = NAMES[c.gender] || NAMES.f.concat(NAMES.m); d.querySelector('#bsNm').innerHTML = l.map(n => `<button type="button">${n}</button>`).join('') + '<button type="button" data-r="1">🎲 عشوائي</button>'; };
    const prev = () => { const u = me(), g = c.gender === 'f'; d.querySelector('#bsPrev').innerHTML = `<b>${esc(nm.value || 'رفيقي')}</b>: هلا ${esc(u.name || '')} 👋 ${g ? 'جاهزة' : 'جاهز'} أسمعك${u.gender ? (u.gender === 'f' ? '، شلونج؟' : '، شلونك؟') : '.'}`; };
    const paintAv = () => d.querySelectorAll('#bsAv button[data-i]').forEach(b => b.classList.toggle('on', AVS[b.dataset.i] === c.photo));
    paint(); sug(); prev(); paintAv();
    d.querySelector('#bsNm').onclick = e => { const b = e.target.closest('button'); if (!b) return; const l = NAMES[c.gender] || NAMES.f.concat(NAMES.m); nm.value = b.dataset.r ? l[Math.floor(Math.random() * l.length)] : b.textContent; prev(); };
    nm.oninput = prev;
    d.querySelector('#bsAv').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'bsUp') { d.querySelector('#bsFile').click(); return; } c.photo = AVS[b.dataset.i]; d.querySelector('#bsPh').innerHTML = `<img src="${c.photo}" alt="">`; paintAv(); };
    d.querySelector('#bsG').onclick = e => { const b = e.target.closest('button'); if (b) { c.gender = b.dataset.g; paint(); sug(); prev(); } };
    d.querySelector('#bsS').onclick = e => { const b = e.target.closest('button'); if (b) { c.style = b.dataset.s; paint(); } };
    d.querySelector('#bsPh').onclick = () => d.querySelector('#bsFile').click();
    d.querySelector('#bsFile').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { c.photo = await resize(f, 220); d.querySelector('#bsPh').innerHTML = `<img src="${c.photo}" alt="">`; paintAv(); } catch (x) { } };
    const close = () => d.remove(); const gb = d.querySelector('#bsGo'); if (gb) gb.onclick = () => { close(); go('chat'); }; const x = d.querySelector('#bsX'); if (x) x.onclick = close; d.querySelector('.bs-bg').onclick = () => { if (!first) close(); };
    d.querySelector('#bsSave').onclick = () => {
      c.name = d.querySelector('#bsName').value.trim(); const er = d.querySelector('#bsErr');
      if (!c.name) { er.textContent = 'اكتب اسماً للرفيق'; return; } if (!c.gender) { er.textContent = 'اختر الجنس'; return; }
      store.set('botcfg', c); close(); applyUI(); if (typeof renderChat === 'function') { if (first || !history_.some(m => m.role === 'user')) { history_ = []; store.del('chat'); } renderChat(); } toast('تم حفظ الرفيق ✅'); try { const v = document.getElementById('v-inbox'); if (v && v.offsetParent && window.friends) friends.onGo('inbox'); } catch (x) { }
    };
  }
  function card() {
    const c = get(), n = name(), a = av();
    const sub = c ? (c.gender === 'f' ? 'رفيقتك' : 'رفيقك') + ' الذكي · اضغط للدردشة' : 'اضغط لتجهيز رفيقك الذكي ✨';
    return `<div role="button" tabindex="0" class="fr-row ib-row bot-card" data-bot="1"><span class="fr-avw bc-av">${a ? `<img src="${esc(a)}" alt="">` : '<span class="bc-q">🤖</span>'}</span><span class="fr-t"><b>${esc(n)}</b><small>${esc(sub)}</small></span><button type="button" class="bc-edit" data-botedit="1" aria-label="تعديل الرفيق">✏️</button></div>`;
  }
  function tap(edit) { if (edit || !get()) setup(!get()); else go('chat'); }
  function onOpen() { applyUI(); if (botOn() && !get()) setup(true); }
  window.bot = { card, tap, system, greeting, sugs, name, av, botOn, applyUI, onOpen, setup, legacy };

  /* ===== «ما الجديد؟» ===== */
  (function () {
    const VER = '1.0.44', K = 'qamran_seen';
    const ITEMS = ['⚡ ألعاب أسرع: حركة فورية بلا انتظار','✨ إضافات الملف بمحرّك تأثيرات حقيقي (ثلج، مطر، لهب، شرارات...) وشيت مرتّب','✒️ أكثر من توقيع في الملف الشخصي، جنب بعض أو فوق بعض','🎲 نرد وخرائط وأحجار واقعية، وتخصيص داخل لودو','🎬 سينما بتصميم جديد، غرفة أخيرة خاصة، ودعوات تصل للخاص','🎨 ثيمات تطبيق جذرية (ذهبي، نيون، زمردي...) من «المزيد»','🔔 إشعارات بتبويبات وشارات حمراء، وحذف اللمسات','🎲 لودو جديد كلياً: نرد واحد، والـ6 تتراكم (6+6+6 يضيع الدور)','🎨 5 خرائط و5 نردات و5 أحجار — تخصيصها من صفحة الألعاب','🎙 مكالمة صوتية مع كتم المايك والسماعة، وملصقات بجانب الصور','📨 غرفة انتظار وعدّ تنازلي عند قبول الدعوة','❌⭕ إكس-أو بنفس الشكل الجديد (3×3)'];
    const seen = () => { try { return localStorage.getItem(K); } catch (e) { return VER; } };
    function show() {
      if (seen() === VER || document.getElementById('wnBox') || !document.body.classList.contains('in')) return;
      const d = document.createElement('div'); d.id = 'wnBox';
      d.innerHTML = `<div class="wn-c"><div class="wn-h"><b>✨ ما الجديد في قمران</b><small>الإصدار ${VER}</small></div><ul>${ITEMS.map(i => `<li>${i}</li>`).join('')}</ul><button type="button" class="btn">تمام 👍</button></div>`;
      d.querySelector('button').onclick = () => { try { localStorage.setItem(K, VER); } catch (e) { } d.remove(); };
      document.body.appendChild(d); setTimeout(() => { try { localStorage.setItem(K, VER); } catch (e) { } d.remove(); }, 9000);
    }
    let n = 0; const t = setInterval(() => { if (++n > 40 || seen() === VER) return clearInterval(t); if (document.body.classList.contains('in')) { clearInterval(t); setTimeout(show, 1500); } }, 1000);
  })();
})();
