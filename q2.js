/* قمران · الحزمة الجديدة: القائمة ☰ · المزيد · الإعدادات · المساعدة · البلاغات · المؤسس · التسجيل */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tk = () => { try { return getToken(); } catch (e) { return ''; } };
  const H = () => ({ authorization: 'Bearer ' + tk(), 'content-type': 'application/json' });
  async function api(p, body) { try { const r = await fetch(p, body ? { method: 'POST', headers: H(), body: JSON.stringify(body) } : { headers: H() }); let j = null; try { j = await r.json(); } catch (e) { } return { ok: r.ok, s: r.status, j }; } catch (e) { return { ok: false, s: 0, j: null }; } }
  const say = m => { try { toast(m); } catch (e) { } };
  const me = () => { try { return (window.people && people.me()) || {}; } catch (e) { return {}; } };
  const isAdm = () => { try { return !!acct.isAdmin(); } catch (e) { return false; } };
  const av = (id, cls, u) => { try { return people.avatar(id, cls || 'pav', u); } catch (e) { return ''; } };
  const loggedIn = () => document.body.classList.contains('in');

  /* ---------- نوافذ ---------- */
  function ov(id, cls, html) { const o = $(id); if (o) o.remove(); const d = document.createElement('div'); d.id = id; d.className = 'q2-ov ' + cls; d.innerHTML = html; document.body.appendChild(d); requestAnimationFrame(() => d.classList.add('on')); return d; }
  function shut(id) { const d = $(id); if (!d) return; d.classList.remove('on'); setTimeout(() => { if (d.isConnected && !d.classList.contains('on')) d.remove(); }, 220); }
  const LO = $('lockBtn') ? $('lockBtn').onclick : null; // دالة تسجيل الخروج الأصلية
  const logout = () => { shut('q2Menu'); if (LO) LO(); };

  /* ---------- العناصر المشتركة ---------- */
  const TILES = [
    ['profile', '👤', 'ملفي', '189,140,255'], ['asal', '👧', 'عسل', '255,200,140'], ['weather', '🌤', 'الطقس', '90,170,255'],
    ['occ', '🎉', 'المناسبات', '255,190,90'], ['couple', '💞', 'أنا وحبيبي', '255,143,184'], ['miles', '🏆', 'مسار أيامنا', '244,215,159'],
    ['cinema', '🎬', 'السينما', '255,120,100'], ['qt', '🖼', 'ثيمات التطبيق', '255,200,90'], ['settings', '⚙️', 'الإعدادات', '143,166,255'], ['help', '🆘', 'المساعدة', '95,208,255']
  ];
  const tileHtml = (t, cls) => `<button type="button" class="${cls}" data-q2="${t[0]}" style="--t:${t[3]}"><span class="q2-ti">${t[1]}</span><b>${t[2]}</b></button>`;
  function act(a) {
    if (a === 'occ') return occHub();
    if (a === 'help') return helpPage();
    if (a === 'logout') return logout();
    if (a === 'adm') return go('admin');
    if (a === 'notifs') return go('notifs');
    if (a === 'themes') return themesSheet();
    if (a === 'qt') return window.q7 && q7.open();
    if (a === 'privacy') return window.people && people.edit && people.edit();
    if (a === 'account') return accountSheet();
    if (a === 'asalset') return asalSheet();
    if (a === 'ntfset') return notifSheet();
    if (a === 'perf') return perfSheet();
    go(a);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-q2]'); if (!b) return;
    const a = b.dataset.q2; const inMenu = b.closest('#q2Menu');
    if (inMenu) { shut('q2Menu'); setTimeout(() => act(a), 140); } else act(a);
  });

  /* ---------- زر القائمة ☰ ---------- */
  const lock = $('lockBtn');
  if (lock) {
    lock.innerHTML = '<span class="q2-burger" aria-hidden="true"><i></i><i></i><i></i></span>';
    lock.setAttribute('aria-label', 'القائمة'); lock.title = 'القائمة'; lock.classList.add('q2-bb');
    lock.onclick = e => { if (e) e.stopPropagation(); $('q2Menu') ? shut('q2Menu') : openMenu(); };
  }
  function openMenu() {
    const u = me();
    const it = [['profile', '👤', 'الملف الشخصي', '189,140,255'], ['privacy', '🛡', 'الخصوصية وإعداد الملف', '95,208,255'], ['settings', '⚙️', 'الإعدادات', '143,166,255'], ['notifs', '🔔', 'الإشعارات', '255,220,120']];
    const d = ov('q2Menu', 'q2-menu', `<div class="q2-bg" data-close></div><div class="q2-panel">
      <div class="q2-grab"></div>
      <button type="button" class="q2-mecard" data-q2="profile"><span class="q2-mav">${u.id ? av(u.id, 'pav', u) : '👤'}</span><span><b>${esc(u.name || 'حسابي')}</b><small dir="ltr">@${esc(u.login || '')}</small></span><i>‹</i></button>
      <div class="q2-mlist">${it.slice(1).map(t => `<button type="button" data-q2="${t[0]}" style="--t:${t[3]}"><span class="q2-si">${t[1]}</span><b>${t[2]}</b><i>‹</i></button>`).join('')}</div>
      <button type="button" class="q2-logout" data-q2="logout"><span>⎋</span>تسجيل الخروج</button></div>`);
    d.querySelector('.q2-bg').addEventListener('click', () => shut('q2Menu'));
  }

  /* ---------- المزيد ---------- */
  function renderMore() {
    const v = $('v-more'); if (!v) return; const u = me();
    v.innerHTML = `<div class="page-head"><div><h2 class="gold">المزيد</h2><p>كل شيء في مكان واحد</p></div></div>
      <button type="button" class="q2-mecard big" data-q2="profile"><span class="q2-mav">${u.id ? av(u.id, 'pav', u) : '👤'}</span><span><b>${esc(u.name || 'حسابي')}</b><small dir="ltr">@${esc(u.login || '')}</small></span><i>‹</i></button>
      <div class="q2-tiles">${TILES.filter(t => t[0] !== 'profile').map(t => tileHtml(t, 'q2-tile')).join('')}</div>
      <button type="button" class="q2-logout wide" data-q2="logout"><span>⎋</span>تسجيل الخروج</button>`;
  }
  renderMore();

  /* ---------- الثيمات الجديدة ---------- */
  try {
    [['ocean', 'محيط', '#4cc9f0'], ['emerald', 'زمرد', '#34d399'], ['sunset', 'غروب', '#ff7a59'], ['cherry', 'كرز', '#ff3d6e'], ['mocha', 'موكا', '#d4a373'], ['aurora', 'شفق', '#7cf3c8'], ['graphite', 'غرافيت', '#a8b3c7'], ['sakura', 'ساكورا', '#ffb3d1']].forEach(t => { if (!THEMES.some(x => x[0] === t[0])) THEMES.push(t); });
  } catch (e) { }
  function themesSheet() {
    const c = cfg(), d = ov('q2Sh', 'q2-sh', `<div class="q2-bg" data-close></div><div class="q2-sheet"><div class="q2-grab"></div><h3>🎨 الثيمات</h3><p class="q2-sub">اختر ألوان التطبيق كله</p>
      <div class="q2-thg">${THEMES.map(([k, n, col]) => `<button type="button" class="q2-th${c.theme === k ? ' on' : ''}" data-th="${k}"><i style="background:radial-gradient(circle at 30% 28%,#fff9,${col} 62%)"></i><b>${n}</b></button>`).join('')}</div></div>`);
    d.querySelector('.q2-bg').onclick = () => shut('q2Sh');
    d.onclick = e => { const b = e.target.closest('[data-th]'); if (!b) return; const c2 = cfg(); c2.theme = b.dataset.th; saveCfg(c2); applyCfg(); d.querySelectorAll('.q2-th').forEach(x => x.classList.toggle('on', x === b)); try { renderSettings(); } catch (er) { } };
  }

  /* ---------- الحساب والإشعارات ---------- */
  function accountSheet() {
    const u = me(), adm = isAdm();
    const d = ov('q2Sh', 'q2-sh', `<div class="q2-bg" data-close></div><div class="q2-sheet"><div class="q2-grab"></div><h3>👤 الحساب</h3>
      <label class="q2-acph"><input type="file" id="acPh" accept="image/*" hidden><span id="acPv">${av(u.id, 'pav', u)}</span><small>اضغط لتغيير الصورة</small></label>
      <label class="pf-f"><span>الاسم</span><input id="acNm" maxlength="24" value="${esc(u.name || '')}"></label>
      <label class="pf-f"><span>اسم المستخدم</span><input id="acUn" dir="ltr" maxlength="20" value="${esc(u.login || '')}"></label>
      ${adm ? `<button type="button" class="q4-sgb" id="acSgo"><i>✒</i><span><b>توقيعي</b><small>خط وألوان وتأثير يظهر في ملفك</small></span><em>‹</em></button>` : ''}
      <div class="pf-f"><span>👥 من يرى قائمة أصدقائك؟</span><div class="q4-fxo" id="acFv">${[['all', '🌍 الجميع'], ['friends', '👫 أصدقائي فقط'], ['me', '🔒 أنا فقط']].map(o => `<button type="button" data-fv="${o[0]}" class="${(u.fv || 'friends') === o[0] ? 'on' : ''}">${o[1]}</button>`).join('')}</div></div>
      <button type="button" class="btn" id="acSave">حفظ التغييرات</button>
      <h4 class="q2-h4">🔑 كلمة المرور</h4>
      <label class="pf-f"><span>الحالية</span><input id="acOld" type="password" dir="ltr" autocomplete="current-password"></label>
      <label class="pf-f"><span>الجديدة (8 خانات: حروف وأرقام)</span><input id="acNew" type="password" dir="ltr" autocomplete="new-password"></label>
      <button type="button" class="btn ghost" id="acPw">تغيير كلمة المرور</button><div class="lg-err" id="acErr"></div></div>`);
    d.querySelector('.q2-bg').onclick = () => shut('q2Sh');
    let photo = null, fv = u.fv || 'friends'; $('acFv').onclick = e => { const b = e.target.closest('[data-fv]'); if (!b) return; fv = b.dataset.fv; $('acFv').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); };
    const err = m => { $('acErr').textContent = m || ''; };
    $('acPh').onchange = e => { const fl = e.target.files && e.target.files[0]; if (!fl) return; const im = new Image(), url = URL.createObjectURL(fl);
      im.onload = () => { const c = document.createElement('canvas'), z = 256, r = Math.min(im.width, im.height); c.width = c.height = z; c.getContext('2d').drawImage(im, (im.width - r) / 2, (im.height - r) / 2, r, r, 0, 0, z, z); photo = c.toDataURL('image/jpeg', .82); URL.revokeObjectURL(url); $('acPv').innerHTML = `<img class="pav" src="${photo}" alt="">`; };
      im.onerror = () => say('تعذّر قراءة الصورة'); im.src = url; };
    if ($('acSgo')) $('acSgo').onclick = () => { shut('q2Sh'); sigSheet(); };
    $('acPw').onclick = async () => { const o = $('acOld').value, n = $('acNew').value; if (!o) return err('اكتب كلمة المرور الحالية'); if (n.length < 8 || !/[A-Za-z؀-ۿ]/.test(n) || !/[0-9٠-٩]/.test(n)) return err('الجديدة: 8 خانات على الأقل وتجمع حروفًا وأرقامًا'); const r = await api('/api/password', { old: o, new: n }); if (r.ok) { say('تم تغيير كلمة المرور ✓'); $('acOld').value = $('acNew').value = ''; err(''); } else err(r.j && r.j.error === 'wrong_old' ? 'كلمة المرور الحالية غير صحيحة' : 'تعذّر التغيير'); };
    $('acSave').onclick = async () => {
      const b = {}, nm = $('acNm').value.trim(), un = $('acUn').value.trim().toLowerCase(); if (!nm) return err('اكتب الاسم'); if (nm !== u.name) b.name = nm; if (photo) b.photo = photo; if (fv !== (u.fv || 'friends')) b.fv = fv;
      if (un !== u.login) { if (!validUser(un)) return err('اسم المستخدم: يبدأ بحرف إنجليزي (4–20) ويسمح بـ . و _ والأرقام'); const r = await api('/api/username', { login: un }); if (!r.ok) return err(r.j && r.j.error === 'user_taken' ? 'اسم المستخدم محجوز' : 'اسم المستخدم غير صالح'); }
      if (Object.keys(b).length) { const r = await api('/api/profile', b); if (!r.ok || !r.j) return err('ما انحفظت التغييرات، جرّب مرة ثانية'); try { people.setMe(r.j.me); } catch (e) { } }
      try { await people.reload(); people.syncPhotos(); } catch (e) { } say('تم الحفظ ✓'); shut('q2Sh');
    };
  }

  /* ---------- التوقيع (يكتبه المسؤول للمستخدم) ---------- */
  const SGF = [['ruqaa', 'رقعة', 'خط الرقعة المائل الأنيق'], ['naskh', 'نسخ', 'خط النسخ الواضح الهادئ'], ['kufi', 'كوفي', 'خط كوفي عصري بحروف قوية'], ['thuluth', 'ثلث', 'خط الثلث المائل الفخم'], ['hand', 'يد', 'خط خفيف يشبه الكتابة باليد'], ['bold', 'عريض', 'خط عريض قوي الحضور'], ['serif', 'فخم', 'خط أميري مائل بحضور كلاسيكي']];
  const SGC = [['gold', '#ffc857', 'ذهبي'], ['rose', '#ff7ab8', 'وردي'], ['aqua', '#5fd0ff', 'سماوي'], ['violet', '#b48cff', 'بنفسجي'], ['mint', '#5df0a0', 'نعناعي'], ['white', '#ffffff', 'أبيض لؤلؤي'], ['sunset', 'linear-gradient(135deg,#ffb347,#ff5f8f)', 'تدرج غروب'], ['ocean', 'linear-gradient(135deg,#5fd0ff,#6b6bff)', 'تدرج محيط'], ['flame', 'linear-gradient(135deg,#ffd84d,#ff4d2e)', 'تدرج لهب'], ['candy', 'linear-gradient(135deg,#ff8fc4,#b48cff)', 'تدرج حلوى'], ['aurora', 'linear-gradient(135deg,#5df0a0,#5fd0ff,#b48cff)', 'تدرج شفق'], ['lava', 'linear-gradient(135deg,#ff5f6d,#ffc371)', 'تدرج حمم']];
  const SGE = [['none', '— عادي', 'نص ثابت بلا حركة'], ['glow', '✨ توهج', 'هالة ناعمة تنبض حول الحروف'], ['shine', '💫 لمعان', 'لمعة تمرّ على النص باستمرار'], ['wave', '🌊 موج', 'يهتز النص صعوداً ونزولاً'], ['neon', '💡 نيون', 'يتوهج كلافتة نيون تنبض'], ['rainbow', '🌈 قوس قزح', 'ألوان تتحرك عبر الحروف'], ['type', '⌨️ كتابة', 'يُكتب حرفاً حرفاً ثم يعيد'], ['float', '🎈 طفو', 'يطفو بنعومة'], ['sparkle', '🌟 تلألؤ', 'نجوم تتلألأ حول النص'], ['glitch', '📺 تشويش', 'اهتزاز رقمي عصري'], ['pulse', '💓 نبض', 'يكبر ويصغر بنبض هادئ'], ['swing', '🎐 تأرجح', 'يتأرجح يميناً ويساراً بخفة'], ['flicker', '🕯 وميض', 'وميض خافت كشمعة']];
  const SGD = [['line', '— خط', 'خط رفيع متدرج تحت النص'], ['dots', '··· نقاط', 'صف نقاط مزخرفة'], ['wave', '〰 موجة', 'خط متموّج'], ['stars', '✦ نجوم', 'نجوم صغيرة تفصل النص'], ['none', 'بدون', 'بلا فاصل']];
  const SGO = [['none', 'بدون', 'بلا زخرفة جانبية'], ['stars', '✨', 'نجمتان على الجانبين'], ['moon', '🌙', 'هلال على الجانبين'], ['rose', '🌹', 'وردة على الجانبين'], ['butterfly', '🦋', 'فراشة على الجانبين'], ['crown', '👑', 'تاج على الجانبين'], ['heart', '💗', 'قلب على الجانبين'], ['bolt', '⚡', 'صاعقة على الجانبين'], ['flame', '🔥', 'لهب على الجانبين'], ['diamond', '💎', 'ألماس على الجانبين']];
  const SGB = [['soft', 'هادئة', 'بطاقة شفافة بحدود رقيقة'], ['glass', 'زجاج', 'بطاقة زجاجية ضبابية'], ['solid', 'ممتلئة', 'خلفية بلون التوقيع'], ['ticket', 'تذكرة', 'حواف مثقوبة كتذكرة'], ['neon', 'نيون', 'إطار نيون مضيء ينبض'], ['grad', 'تدرج', 'حدود متدرجة متحركة'], ['stamp', 'ختم', 'ختم مائل بحدود مزدوجة'], ['ribbon', 'شريط', 'شريط ملوّن بأطراف مقصوصة'], ['speech', 'فقاعة', 'فقاعة كلام بذيل'], ['quote', 'اقتباس', 'اقتباس بخط جانبي وعلامة كبيرة'], ['brackets', 'أقواس', 'أقواس زوايا عصرية'], ['none', 'بدون', 'نص بلا بطاقة']];
  const SGR = [['solid', 'عادية', 'حدود رقيقة بلون التوقيع'], ['dashed', 'منقطة', 'حدود منقطة أنيقة'], ['double', 'مزدوجة', 'إطار مزدوج كشهادة'], ['rainbow', 'قوس قزح', 'حدود بألوان متحركة'], ['glow', 'متوهجة', 'حدود مضيئة بهالة'], ['none', 'بدون', 'بلا حدود']];
  const SGV = [['slow', '🐢 بطيئة', 'حركة هادئة'], ['mid', '🚶 متوسطة', 'السرعة الافتراضية'], ['fast', '⚡ سريعة', 'حركة نشطة']];
  const SGH = [['none', 'بدون', 'نص بلا ظل'], ['soft', 'ناعم', 'ظل ناعم خلف الحروف'], ['long', 'طويل', 'ظل ممتد بعمق'], ['emboss', 'بارز', 'حروف بارزة كالنقش']];
  const SGL = [['col', '↕️ عمودي', 'التواقيع فوق بعضها'], ['row', '↔️ جنب بعض', 'التواقيع بجانب بعضها في صف'], ['grid', '▦ شبكة', 'عمودان متجاوران']];
  const SG0 = { f: 'ruqaa', c: 'gold', e: 'shine', a: 'c', d: 'line', s: 24, o: 'none', b: 'soft', q: 0, r: 'solid', v: 'mid', h: 'none' };
  const ORN = { stars: '✨', moon: '🌙', rose: '🌹', butterfly: '🦋', crown: '👑', heart: '💗', bolt: '⚡', flame: '🔥', diamond: '💎' };
  function sigOne(P) {
    const t = (P && P.sig || '').trim(); if (!t) return ''; const g = Object.assign({}, SG0, P.sg || {}), o = ORN[g.o] ? `<u>${ORN[g.o]}</u>` : '';
    return `<div class="fp-sig sg sg-f-${g.f} sg-c-${g.c} sg-e-${g.e} sg-a-${g.a} sg-d-${g.d} sg-b-${g.b} sg-r-${g.r} sg-v-${g.v} sg-h-${g.h}" dir="auto" style="--sgs:${+g.s || 24}px"><div class="sg-r">${o}<b data-t="${esc(t)}">${g.q ? '❝ ' : ''}${esc(t)}${g.q ? ' ❞' : ''}</b>${o}</div><i></i></div>`;
  }
  const sigList = P => { const l = P && Array.isArray(P.sigs) && P.sigs.length ? P.sigs : (P && P.sig ? [{ sig: P.sig, sg: P.sg }] : []); return l.filter(x => x && (x.sig || '').trim()); };
  function sigHtml(P) {
    const l = sigList(P); if (!l.length) return ''; if (l.length === 1) return sigOne(l[0]);
    return `<div class="fp-sigs fl-${['row', 'grid'].includes(P.sigl) ? P.sigl : 'col'} n${l.length}">${l.map(sigOne).join('')}</div>`;
  }
  function sigSheet(tg) {
    const u = tg || me(); let items = sigList(u).map(x => ({ sig: x.sig, sg: Object.assign({}, SG0, x.sg || {}) })); if (!items.length) items = [{ sig: '', sg: Object.assign({}, SG0) }];
    let cur = 0, lay = ['row', 'grid'].includes(u.sigl) ? u.sigl : 'col';
    const opt = (k, L, sw) => `<div class="q4-fxo" data-sk="${k}">${L.map(o => `<button type="button" data-v="${o[0]}" title="${o[2] || ''}" ${sw ? `style="background:${o[1]};width:38px;min-width:38px;height:38px;padding:0;border-radius:50%"` : ''}>${sw ? '' : o[1]}</button>`).join('')}</div>`;
    const row = (ic, t, k, L, sw) => `<div class="q4-fxr"><div class="q4-fxh"><i>${ic}</i><div><b>${t}</b></div></div>${opt(k, L, sw)}</div>`;
    const ALL = { f: SGF, c: SGC, e: SGE, d: SGD, o: SGO, b: SGB, r: SGR, v: SGV, h: SGH };
    const d = ov('q2Sh', 'q2-sh', `<div class="q2-bg" data-close></div><div class="q2-sheet tall"><div class="q2-grab"></div><h3>✒ ${tg ? 'توقيعات ' + esc(u.name || '') : 'توقيعاتي'}</h3><p class="q2-sub">${tg ? 'يكتبها المسؤول وتظهر في ملف هذا المستخدم' : 'تظهر في ملفك الشخصي'} — حتى 6 توقيعات بأشكال مختلفة، وترى النتيجة فوراً قبل الحفظ.</p>
      <div class="q4-pvs"><div class="q4-sgp" id="sgPrev"></div><div class="q4-dsc" id="sgDsc"><b>التواقيع</b><span>اكتب النص ثم اختر الخط والتأثير</span></div></div>
      <div class="q4-sgt" id="sgTabsQ"></div>
      <div class="q9-sgl" id="sgList"></div>
      <div class="q4-fxr"><div class="q4-fxh"><i>🧩</i><div><b>ترتيب التواقيع</b></div></div>${opt('lay', SGL)}</div>
      <label class="pf-f"><span>نص هذا التوقيع</span><input id="sgTx" maxlength="90" placeholder="مثال: أحبّ فأبقى · قمران يجمعنا"></label>
      ${row('🔤', 'الخط', 'f', SGF)}${row('🎨', 'اللون', 'c', SGC, 1)}${row('✨', 'التأثير المتحرك', 'e', SGE)}${row('🖼', 'شكل البطاقة', 'b', SGB)}${row('🌹', 'زخرفة الجانبين', 'o', SGO)}${row('➖', 'الفاصل', 'd', SGD)}${row('🔲', 'حدود البطاقة', 'r', SGR)}${row('🌑', 'ظل الحروف', 'h', SGH)}${row('⏱', 'سرعة الحركة', 'v', SGV)}
      <div class="q4-fxr"><div class="q4-fxh"><i>↔️</i><div><b>المحاذاة والاقتباس</b></div></div><div class="q4-fxo" data-sk="a">${[['c', 'وسط'], ['r', 'يمين']].map(o => `<button type="button" data-v="${o[0]}">${o[1]}</button>`).join('')}<button type="button" id="sgQ">❝ علامتا اقتباس</button></div></div>
      <div class="q4-fxr"><div class="q4-fxh"><i>🔠</i><div><b>الحجم</b></div></div><input type="range" id="sgSz" min="14" max="34" style="width:100%"></div>
      <div class="q4-fxbar"><button type="button" class="btn ghost" id="sgRm">حذف هذا التوقيع</button><button type="button" class="btn" id="sgGo">حفظ الكل</button></div><div class="lg-err" id="sgErr"></div></div>`);
    const S = () => items[cur].sg;
    const paint = () => {
      const ok = items.filter(x => x.sig.trim());
      $('sgPrev').innerHTML = sigHtml({ sigs: items.map((x, i) => ({ sig: x.sig.trim() || (i === cur ? 'توقيعك هنا ✒' : ''), sg: x.sg })).filter(x => x.sig), sigl: lay });
      $('sgTabsQ').innerHTML = items.map((x, i) => `<button type="button" data-tab="${i}" class="${i === cur ? 'on' : ''}">${i + 1}</button>`).join('') + (items.length < 6 ? '<button type="button" data-add="1" class="add">＋ توقيع</button>' : '');
      { const L = $('sgList'); if (L) L.innerHTML = items.map((x, i) => `<div class="q9-sgi${i === cur ? ' on' : ''}" data-row="${i}"><b>${i + 1}</b><span>${x.sig.trim() ? esc(x.sig) : '<em>فارغ</em>'}</span><button type="button" data-up="${i}" ${i ? '' : 'disabled'} aria-label="أعلى">▲</button><button type="button" data-dn="${i}" ${i < items.length - 1 ? '' : 'disabled'} aria-label="أسفل">▼</button><button type="button" data-ed="${i}" aria-label="تعديل">✎</button><button type="button" data-dl="${i}" aria-label="حذف">🗑</button></div>`).join(''); }
      d.querySelectorAll('[data-sk]').forEach(r => r.querySelectorAll('button[data-v]').forEach(b => b.classList.toggle('on', r.dataset.sk === 'lay' ? lay === b.dataset.v : S()[r.dataset.sk] === b.dataset.v)));
      $('sgQ').classList.toggle('on', !!S().q); $('sgTx').value = items[cur].sig; $('sgSz').value = S().s; void ok;
    };
    paint();
    d.querySelector('.q2-bg').onclick = () => shut('q2Sh');
    const upd = () => { const ok = items.filter(x => x.sig.trim()); $('sgPrev').innerHTML = sigHtml({ sigs: items.map((x, i) => ({ sig: x.sig.trim() || (i === cur ? 'توقيعك هنا ✒' : ''), sg: x.sg })).filter(x => x.sig), sigl: lay }); void ok; };
    $('sgTx').oninput = e => { items[cur].sig = e.target.value; upd(); const rs = d.querySelector('.q9-sgi.on span'); if (rs) rs.innerHTML = e.target.value.trim() ? esc(e.target.value) : '<em>فارغ</em>'; }; $('sgSz').oninput = e => { S().s = +e.target.value; upd(); };
    $('sgQ').onclick = () => { S().q = S().q ? 0 : 1; paint(); };
    d.onclick = e => {
      const t = e.target.closest('[data-tab]'); if (t) { cur = +t.dataset.tab; return paint(); }
      { const ed = e.target.closest('[data-ed],[data-row]'); const dl = e.target.closest('[data-dl]'), up = e.target.closest('[data-up]'), dn = e.target.closest('[data-dn]');
        if (dl) { cur = +dl.dataset.dl; return $('sgRm').onclick(); }
        if (up || dn) { const i = +(up || dn).dataset[up ? 'up' : 'dn'], j = up ? i - 1 : i + 1; if (items[j]) { [items[i], items[j]] = [items[j], items[i]]; cur = j; paint(); } return; }
        if (ed) { cur = +(ed.dataset.ed != null ? ed.dataset.ed : ed.dataset.row); paint(); return $('sgTx').focus(); } }
      if (e.target.closest('[data-add]')) { items.push({ sig: '', sg: Object.assign({}, items[cur].sg) }); cur = items.length - 1; paint(); return $('sgTx').focus(); }
      const b = e.target.closest('[data-v]'); if (!b) return; const k = b.parentElement.dataset.sk; if (!k) return;
      if (k === 'lay') lay = b.dataset.v; else S()[k] = b.dataset.v; paint();
      const it = (k === 'lay' ? SGL : ALL[k] || []).find(o => o[0] === b.dataset.v); if (it) $('sgDsc').innerHTML = `<b>${esc(String(it[1]).replace(/^[^؀-ۿA-Za-z]+/, '') || it[2])}</b><span>${esc(it[2] || '')}${k === 'c' || k === 'f' ? '' : ' · اضغط «حفظ الكل» لتفعيله'}</span>`;
    };
    const save = async () => {
      const list = items.filter(x => x.sig.trim()).map(x => ({ sig: x.sig.trim(), sg: x.sg }));
      const r = await api('/api/sig', { id: u.id, list, lay });
      if (r.ok) { if (tg && window.fprof) fprof.open(u.id); else try { await people.reload(); } catch (e) { } shut('q2Sh'); say(list.length ? 'تم حفظ التواقيع ✓' : 'تم حذف التواقيع'); } else $('sgErr').textContent = 'ما انحفظ (' + ((r.j && r.j.error) || r.status || 'خطأ') + ')، جرّب مرة ثانية';
    };
    $('sgGo').onclick = () => { if (!items.some(x => x.sig.trim())) return $('sgErr').textContent = 'اكتب نص توقيع واحد على الأقل (أو اضغط حذف)'; save(); };
    $('sgRm').onclick = () => { if (items.length > 1) { items.splice(cur, 1); cur = Math.max(0, cur - 1); paint(); } else { items[0].sig = ''; paint(); if (confirm('حذف كل التواقيع؟')) { items = []; save(); } } };
  }
  function asalSheet() {
    let g = { on: true, req: true, only: false, cmd: true }; try { g = kid.uiGet(); } catch (e) { }
    const sw = (k, t, sub, v) => `<label class="q2-sw"><span><b>${t}</b><small style="display:block;opacity:.65">${sub}</small></span><input type="checkbox" data-ak="${k}" ${v ? 'checked' : ''}><i></i></label>`;
    const d = ov('q2Sh', 'q2-sh', `<div class="q2-bg" data-close></div><div class="q2-sheet"><div class="q2-grab"></div><h3>🧚 عسل</h3><p class="q2-sub">تحكّم بها حتى لا تزعجك — وتبقى متاحة متى شئت.</p>
      ${sw('on', 'ظهور عسل في التطبيق', 'إيقافه يخفيها من كل الصفحات', g.on)}
      ${sw('cmd', 'زر الأوامر (تعالي / اذهبي)', 'الزر العائم للتحدث معها وإعطائها أوامر', g.cmd)}
      ${sw('req', 'طلباتها وأسئلتها', 'مثل طلب أغنية أو سؤالك عن شيء', g.req)}
      ${sw('only', 'تظهر في غرفتها فقط', 'لا تتجوّل في بقية الصفحات', g.only)}</div>`);
    d.querySelector('.q2-bg').onclick = () => shut('q2Sh');
    d.querySelectorAll('[data-ak]').forEach(i => i.onchange = () => { try { kid.uiSet(i.dataset.ak, i.checked); } catch (e) { } });
  }
  function notifSheet() {
    const d = ov('q2Sh', 'q2-sh', `<div class="q2-bg" data-close></div><div class="q2-sheet tall"><div class="q2-grab"></div><h3>🔔 الإشعارات</h3><p class="q2-sub">اختر صوتاً لكل نوع — جرّبه بزر ▶</p><div class="q2-nts">${people.notifSheetHtml()}</div><small class="q2-sub">أصوات الإشعارات وأنت خارج التطبيق يحددها نظام أندرويد حسب قناة الإشعار.</small></div>`);
    d.querySelector('.q2-bg').onclick = () => shut('q2Sh'); people.bindNotifSheet(d);
  }

  /* ---------- الأداء ---------- */
  const PERFK = 'qm_perf';
  const perfMode = () => { try { return localStorage.getItem(PERFK) || 'auto'; } catch (e) { return 'auto'; } };
  const isLow = () => { const m = navigator.deviceMemory || 8, c = navigator.hardwareConcurrency || 8; return m <= 1 || c <= 2; };
  const applyPerf = () => { const m = perfMode(); document.documentElement.classList.toggle('lite', m === 'lite' || (m === 'auto' && isLow())); };
  applyPerf();
  function perfSheet() {
    const cur = perfMode(), O = [['auto', '🤖 تلقائي', 'يختار حسب قوة جهازك (كل الإضافات تعمل بكامل جمالها، ويخفّف فقط على الأجهزة الضعيفة جداً)'], ['lite', '⚡ سلس', 'يوقف الضبابية الزجاجية فقط ويبقي كل الحركات — أخف على البطارية'], ['full', '✨ كامل', 'كل الحركات والتأثيرات بأعلى جمال']];
    const d = ov('q2Sh', 'q2-sh', `<div class="q2-bg" data-close></div><div class="q2-sheet"><div class="q2-grab"></div><h3>⚡ الأداء</h3><p class="q2-sub">إن شعرت ببطء أو تقطيع اختر «سلس».</p><div class="q4-fxo" id="pfO" style="display:grid;gap:8px">${O.map(o => `<button type="button" data-v="${o[0]}" class="${cur === o[0] ? 'on' : ''}" style="text-align:right;border-radius:18px;padding:12px 14px"><b>${o[1]}</b><br><small style="opacity:.75">${o[2]}</small></button>`).join('')}</div></div>`);
    d.querySelector('.q2-bg').onclick = () => shut('q2Sh');
    d.querySelector('#pfO').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; try { localStorage.setItem(PERFK, b.dataset.v); } catch (x) { } applyPerf(); d.querySelectorAll('#pfO button').forEach(x => x.classList.toggle('on', x === b)); say('تم تطبيق وضع الأداء'); };
  }

  /* ---------- الإعدادات ---------- */
  function setupSettings() {
    const v = $('v-settings'); if (!v || v.dataset.q2) return; v.dataset.q2 = 1;
    const kids = [...v.children]; // [head, t, g, t, g, t, g]
    kids.slice(1, 5).forEach(x => x.classList.add('q2-hide'));
    const h = kids[0];
    h.insertAdjacentHTML('afterend', `<div class="q2-setl"><button type="button" data-q2="account"><span class="q2-si" style="--t:189,140,255">👤</span><span><b>الحساب</b><small>الصورة · الاسم · اسم المستخدم · كلمة السر</small></span><i>‹</i></button>
      <button type="button" data-q2="ntfset"><span class="q2-si" style="--t:255,220,120">🔔</span><span><b>الإشعارات</b><small>أصوات المكالمات · الرسائل · النظام</small></span><i>‹</i></button>
      <button type="button" data-q2="asalset"><span class="q2-si" style="--t:255,170,210">🧚</span><span><b>عسل</b><small>تفعيل/تعطيل ظهورها وأوامرها وطلباتها</small></span><i>‹</i></button>
      <button type="button" data-q2="perf"><span class="q2-si" style="--t:120,230,160">⚡</span><span><b>الأداء</b><small>سلس · كامل · تلقائي</small></span><i>‹</i></button>
      <button type="button" data-q2="qt"><span class="q2-si" style="--t:255,200,90">🖼</span><span><b>ثيمات التطبيق</b><small>ذهبي · نيون · محيط · ناري · جليدي وأكثر</small></span><i>‹</i></button>
      <button type="button" data-q2="themes"><span class="q2-si" style="--t:255,143,184">🎨</span><span><b>الثيمات</b><small>ألوان وأجواء التطبيق</small></span><i>‹</i></button>
      <button type="button" data-q2="help"><span class="q2-si" style="--t:95,208,255">🆘</span><span><b>المساعدة</b><small>تواصل · شروط · خصوصية</small></span><i>‹</i></button></div>`);
  }
  setupSettings();
  /* الصوت يُثبَّت تلقائياً هادئاً حسب جنس المساعد */
  function syncVoice() {
    try { const b = store.get('botcfg', null) || {}; const v = b.gender === 'f' ? 'Kore' : 'Charon'; const c = cfg(); if (c.voice !== v) { c.voice = v; saveCfg(c); } } catch (e) { }
  }
  syncVoice(); setInterval(syncVoice, 15000);

  /* ---------- المناسبات + أعياد الميلاد ---------- */
  const SUG = {
    dn: ['أجواء روحانية: دعاء، صلة أرحام، وقراءة قرآن', 'يوم هادئ للتأمل والزيارة'],
    wt: ['يوم وطني: ارفع العلم وشاركه مع أحبابك', 'مناسبة للفخر بالوطن والتجمّع العائلي'],
    gl: ['فرصة لرسالة لطيفة أو هدية صغيرة', 'يوم يستحق مفاجأة بسيطة وصورة تذكارية']
  };
  const DAYN = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  function nextBirthdays() {
    const out = [], t0 = new Date(); t0.setHours(0, 0, 0, 0);
    try { Object.entries(PEOPLE).forEach(([k, p]) => { if (p.hidden || !p.m || !p.d) return; let d = new Date(t0.getFullYear(), p.m - 1, p.d); if (d < t0) d = new Date(t0.getFullYear() + 1, p.m - 1, p.d); out.push({ d, ic: '🎂', n: 'عيد ميلاد ' + p.name, k: 'bd', age: d.getFullYear() - p.y }); }); } catch (e) { }
    return out.sort((a, b) => a.d - b.d);
  }
  function occHub() {
    let L = []; try { L = (window.eventsPage && eventsPage.list && eventsPage.list()) || []; } catch (e) { }
    const B = nextBirthdays(), t0 = new Date(); t0.setHours(0, 0, 0, 0);
    const left = d => Math.round((d - t0) / 864e5);
    const all = L.concat(B).sort((a, b) => a.d - b.d), f = all[0];
    const sug = f ? (f.k === 'bd' ? ['هدية مميزة، كعكة، ومفاجأة مع رسالة حب', 'جهّز فيديو أو ألبوم ذكريات يفرّحه'][f.age % 2] : (SUG[f.k] || SUG.gl)[f.d.getDate() % 2]) : '';
    const n = f ? left(f.d) : 0;
    const card = f ? `<div class="q2-next"><div class="q2-ring" style="--p:${Math.max(6, Math.min(100, 100 - n * 100 / 60))}"><span>${f.ic}</span></div>
      <div class="q2-nx"><small>المناسبة القادمة · تقريباً</small><b>${esc(f.n)}</b><em>${n === 0 ? 'اليوم 🎉' : n === 1 ? 'غداً' : 'بعد ' + n + ' يوم'} · ${DAYN[f.d.getDay()]}</em><p>💡 ${esc(sug)}</p></div></div>` : '';
    const rows = all.slice(1, 7).map(x => `<div class="q2-orow"><span>${x.ic}</span><b>${esc(x.n)}</b><small>${left(x.d)} يوم</small></div>`).join('');
    const d = ov('q2Pg', 'q2-pg', `<div class="q2-pgh"><button type="button" class="q2-back" data-close aria-label="رجوع">‹</button><h2>المناسبات</h2></div>
      <div class="q2-pgb">${card}
      <div class="q2-two"><button type="button" data-oc="events" style="--t:255,190,90"><span>🎉</span><b>المناسبات</b><small>دينية · وطنية · عالمية</small></button><button type="button" data-oc="bd" style="--t:255,127,174"><span>🎂</span><b>أعياد الميلاد</b><small>عدّ تنازلي لكل صديق</small></button></div>
      ${rows ? `<div class="q2-sec">القادمة بعدها</div><div class="q2-olist">${rows}</div>` : ''}</div>`);
    d.querySelector('.q2-back').onclick = () => shut('q2Pg');
    d.onclick = e => { const b = e.target.closest('[data-oc]'); if (b) { shut('q2Pg'); setTimeout(() => go(b.dataset.oc), 120); } };
  }

  /* ---------- المساعدة ---------- */
  const WA = { n: '55rg' };
  const waIcon = '<svg viewBox="0 0 64 64" width="38" height="38" aria-hidden="true"><defs><linearGradient id="q2wg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5df08f"/><stop offset="1" stop-color="#16a34a"/></linearGradient></defs><circle cx="32" cy="32" r="30" fill="url(#q2wg)"/><path d="M32 13.5a18.4 18.4 0 0 0-15.8 27.8L13.6 50.5l9.4-2.5A18.4 18.4 0 1 0 32 13.5z" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M25.8 24.4c-.6-.9-1.3-.8-1.8-.8-.9.1-2.2 1.2-2.4 2.7-.4 2.5 1.3 5.6 4 8.6 3 3.2 6.4 5 8.8 5.2 1.6.1 3.1-1 3.5-2.3.2-.7.2-1.3 0-1.5-.3-.3-3-1.6-3.5-1.8-.5-.2-.9-.1-1.2.3l-1.5 1.8c-.3.4-.7.4-1.1.2-2.2-1-4-2.4-5.3-4.6-.2-.4-.2-.7.1-1l1.2-1.5c.3-.4.3-.8.1-1.2z" fill="#fff"/></svg>';
  async function loadWA() { if (!tk()) return; const r = await api('/api/founder'); if (r.ok && r.j) { WA.n = r.j.wa || '55rg'; if (r.j.founder) { FND.f = r.j.founder; FND.me = !!r.j.me; FND.ok = 1; } } }
  function helpPage() {
    const founder = FND.me;
    const d = ov('q2Pg', 'q2-pg help', `<div class="q2-pgh"><button type="button" class="q2-back" data-close aria-label="رجوع">‹</button><h2>المساعدة</h2></div>
      <div class="q2-pgb">
        <div class="q2-hhero"><div class="q2-hico">🛟</div><h3>نحن هنا لمساعدتك</h3><p>اكتب لنا مباشرة داخل التطبيق أو تواصل عبر واتساب، وسنرد عليك بأسرع وقت.</p></div>
        <div class="q2-card"><h4>✉️ تواصل مع المسؤول</h4>
          <div class="q2-kinds" id="q2Kinds"><button type="button" class="on" data-k="support">🙋 مساعدة</button><button type="button" data-k="bug">🐞 مشكلة</button><button type="button" data-k="idea">💡 اقتراح</button><button type="button" data-k="other">💬 أخرى</button></div>
          <textarea id="q2HelpTx" maxlength="1000" rows="4" placeholder="اكتب رسالتك أو طلبك هنا…"></textarea>
          <div class="q2-hf"><small id="q2HelpN">0 / 1000</small><button type="button" class="btn" id="q2HelpGo">إرسال للمسؤول</button></div>
        </div>
        <button type="button" class="q2-wa" id="q2Wa"><span class="q2-waic">${waIcon}</span><span><b>تواصل عبر واتساب</b><small>محادثة مباشرة وسريعة</small></span><i>‹</i></button>
        ${founder ? `<div class="q2-card slim"><h4>📱 يوزر واتساب (للمؤسس فقط)</h4><div class="q2-wrow"><input id="q2WaIn" dir="ltr" inputmode="numeric" placeholder="55rg" value="${esc(WA.n)}"><button type="button" class="btn sm" id="q2WaSave">حفظ</button></div><small class="q2-sub">الرابط: wa.me/ + اليوزر</small></div>` : ''}
        <div class="q2-sec">السياسات والشروط</div>
        <div class="q2-pol">${Object.entries(window.Q2_POL || {}).map(([k, p]) => `<button type="button" data-pol="${k}"><span>${p.ic}</span><b>${p.t}</b><i>‹</i></button>`).join('')}</div>
      </div>`);
    let kind = 'support';
    d.querySelector('.q2-back').onclick = () => shut('q2Pg');
    d.querySelector('#q2Kinds').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; kind = b.dataset.k; d.querySelectorAll('#q2Kinds button').forEach(x => x.classList.toggle('on', x === b)); };
    const tx = d.querySelector('#q2HelpTx'); tx.oninput = () => { d.querySelector('#q2HelpN').textContent = tx.value.length + ' / 1000'; };
    d.querySelector('#q2HelpGo').onclick = async () => {
      const t = tx.value.trim(); if (t.length < 3) return say('اكتب رسالتك أولاً'); const b = d.querySelector('#q2HelpGo'); b.disabled = true;
      const r = await api('/api/help', { kind, text: t }); b.disabled = false;
      if (r.ok) { tx.value = ''; d.querySelector('#q2HelpN').textContent = '0 / 1000'; say('✅ وصلت رسالتك للمسؤول'); } else say(r.s === 429 ? 'أرسلت رسائل كثيرة، جرّب بعد قليل' : 'تعذّر الإرسال، جرّب لاحقاً');
    };
    d.querySelector('#q2Wa').onclick = () => openWA();
    const ws = d.querySelector('#q2WaSave'); if (ws) ws.onclick = async () => { const r = await api('/api/appcfg', { wa: d.querySelector('#q2WaIn').value }); if (r.ok) { WA.n = r.j.wa; say('تم حفظ الرقم'); } else say('تعذّر الحفظ'); };
    d.addEventListener('click', e => { const b = e.target.closest('[data-pol]'); if (b) polPage(b.dataset.pol); });
  }
  function openWA() {
    if (!WA.n) return say('يوزر واتساب لم يُضبط بعد');
    const u = 'https://wa.me/' + WA.n;
    try { if (window.HkCall && HkCall.openUrl && HkCall.openUrl(u)) return; } catch (e) { }
    try { location.href = u; } catch (e) { }
  }
  function polPage(k) {
    const p = (window.Q2_POL || {})[k]; if (!p) return;
    const d = ov('q2Pol', 'q2-pg pol', `<div class="q2-pgh"><button type="button" class="q2-back" data-close aria-label="رجوع">‹</button><h2>${p.t}</h2></div>
      <div class="q2-pgb"><div class="q2-doc"><div class="q2-dh">${p.h}</div><div class="q2-dt">${p.ic} ${p.t}</div>${p.p.map(x => `<h5>${x[0]}</h5><p>${x[1]}</p>`).join('')}<div class="q2-df">${p.f}</div></div></div>`);
    d.querySelector('.q2-back').onclick = () => shut('q2Pol');
  }

  /* ---------- البلاغات ---------- */
  const REASONS = [['spam', '📢 إزعاج'], ['abuse', '🤬 إساءة'], ['harass', '⚠️ تحرّش'], ['fake', '🎭 انتحال'], ['illegal', '🚫 محتوى غير قانوني'], ['other', '… أخرى']];
  const TYPEN = { user: 'الحساب', post: 'المنشور', chat: 'المحادثة', msg: 'الرسالة', story: 'الحالة' };
  function report(type, target, extra) {
    let reason = 'spam';
    const d = ov('q2Sh', 'q2-sh', `<div class="q2-bg" data-close></div><div class="q2-sheet"><div class="q2-grab"></div><h3>🚩 إبلاغ عن ${TYPEN[type] || ''}</h3><p class="q2-sub">اختر السبب، وسيراجع المسؤول البلاغ.</p>
      <div class="q2-rs" id="q2Rs">${REASONS.map((r, i) => `<button type="button" class="${i ? '' : 'on'}" data-r="${r[0]}">${r[1]}</button>`).join('')}</div>
      <textarea id="q2RpTx" maxlength="300" rows="3" placeholder="تفاصيل إضافية (اختياري)"></textarea>
      <button type="button" class="btn" id="q2RpGo" style="width:100%;margin-top:10px">إرسال البلاغ</button></div>`);
    d.querySelector('.q2-bg').onclick = () => shut('q2Sh');
    d.querySelector('#q2Rs').onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; reason = b.dataset.r; d.querySelectorAll('#q2Rs button').forEach(x => x.classList.toggle('on', x === b)); };
    d.querySelector('#q2RpGo').onclick = async () => {
      const b = d.querySelector('#q2RpGo'); b.disabled = true;
      const r = await api('/api/report', Object.assign({ type, target, reason, note: d.querySelector('#q2RpTx').value }, extra || {}));
      b.disabled = false;
      if (r.ok) { shut('q2Sh'); say(r.j && r.j.dup ? 'سبق أن أبلغت عن هذا' : '✅ تم إرسال البلاغ، شكراً لك'); } else say(r.s === 429 ? 'تجاوزت حد البلاغات اليوم' : 'تعذّر إرسال البلاغ');
    };
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-q2rep]'); if (!b) return; e.preventDefault(); e.stopPropagation();
    const [t, ...r] = b.dataset.q2rep.split(':'); report(t, r.join(':'));
  }, true);

  /* زر الإبلاغ داخل المحادثة */
  function chatRepBtn() {
    const a = document.querySelector('#v-pchat .ch-acts'); if (!a) return; const old = a.querySelector('#q2PcRep'); if (old) old.remove(); return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ico'; b.id = 'q2PcRep'; b.title = 'إبلاغ'; b.setAttribute('aria-label', 'إبلاغ'); b.textContent = '🚩';
    b.onclick = () => { let id = ''; try { id = people.otherId(); } catch (e) { } if (id) report('chat', id); else say('افتح محادثة أولاً'); };
    a.insertBefore(b, a.firstChild);
  }

  /* ---------- لوحة بلاغات النظام + رسائل المساعدة (للمسؤولين) ---------- */
  const RN = { spam: 'إزعاج', abuse: 'إساءة', harass: 'تحرّش', fake: 'انتحال', illegal: 'محتوى غير قانوني', other: 'أخرى' };
  const KN = { support: '🙋 مساعدة', bug: '🐞 مشكلة', idea: '💡 اقتراح', other: '💬 رسالة' };
  const tm = t => new Date(t).toLocaleString('ar-IQ-u-nu-latn', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  async function adminPanel(tab) {
    if (!isAdm()) return;
    tab = tab || 'reports';
    const d = ov('q2Pg', 'q2-pg adm', `<div class="q2-pgh"><button type="button" class="q2-back" data-close aria-label="رجوع">‹</button><h2>النظام المساعد</h2></div>
      <div class="q2-tabs"><button type="button" data-at="reports" class="${tab === 'reports' ? 'on' : ''}">🚩 بلاغات النظام</button><button type="button" data-at="help" class="${tab === 'help' ? 'on' : ''}">🆘 رسائل المساعدة</button></div>
      <div class="q2-pgb" id="q2AdmB"><div class="fd-more"><span class="fd-dots"><i></i><i></i><i></i></span></div></div>`);
    d.querySelector('.q2-back').onclick = () => shut('q2Pg');
    d.querySelector('.q2-tabs').onclick = e => { const b = e.target.closest('[data-at]'); if (b) adminPanel(b.dataset.at); };
    const body = d.querySelector('#q2AdmB');
    if (tab === 'reports') {
      const r = await api('/api/reports'); const L = (r.j && r.j.items) || [];
      body.innerHTML = L.length ? L.map(x => `<div class="q2-rep ${x.st}"><div class="q2-rh"><span class="q2-tag">${x.type === 'post' ? '📝 منشور' : x.type === 'chat' ? '💬 محادثة' : '👤 حساب'}</span><small>${tm(x.t)}</small></div>
        <div class="q2-rl"><span>المُبلِّغ</span><b>${esc(x.byName)} <em dir="ltr">@${esc(x.byLogin)}</em></b></div>
        <div class="q2-rl"><span>المُبلَّغ عنه</span><b>${esc(x.offName)} <em dir="ltr">@${esc(x.offLogin)}</em></b></div>
        <div class="q2-rl"><span>السبب</span><b>${RN[x.reason] || x.reason}</b></div>
        ${x.note ? `<p class="q2-rn">${esc(x.note)}</p>` : ''}${x.snip ? `<p class="q2-rq">«${esc(x.snip)}»</p>` : ''}
        ${x.st === 'open' ? `<div class="q2-ra" data-rid="${x.id}"><button type="button" data-ra="warn">⚠️ تنبيه</button>${x.type === 'post' || x.type === 'story' ? '<button type="button" data-ra="delpost">🗑 حذف ' + (x.type === 'story' ? 'الحالة' : 'المنشور') + '</button>' : ''}<button type="button" data-ra="suspend1">⏸ إيقاف يوم</button><button type="button" data-ra="suspend7">⛔ إيقاف 7 أيام</button><button type="button" data-ra="dismiss">✓ تجاهل</button><button type="button" data-ra="view">👁 فتح الحساب</button></div>` : `<div class="q2-done">✔ ${esc(x.act || 'تمت المعالجة')}</div>`}
      </div>`).join('') : '<div class="fd-empty">لا توجد بلاغات 🎉</div>';
      body.onclick = async e => {
        const b = e.target.closest('[data-ra]'); if (!b) return; const wrap = b.closest('[data-rid]'); const x = L.find(y => y.id === wrap.dataset.rid);
        if (b.dataset.ra === 'view') { if (x && window.fprof) { shut('q2Pg'); fprof.open(x.off); } return; }
        if (b.dataset.ra !== 'dismiss' && !confirm('تأكيد الإجراء؟')) return;
        wrap.querySelectorAll('button').forEach(z => z.disabled = true);
        const r2 = await api('/api/reports', { id: wrap.dataset.rid, act: b.dataset.ra });
        if (r2.ok) { say('✅ ' + r2.j.done); adminPanel('reports'); } else { say('تعذّر تنفيذ الإجراء'); wrap.querySelectorAll('button').forEach(z => z.disabled = false); }
      };
    } else {
      const r = await api('/api/help'); const L = (r.j && r.j.items) || [];
      body.innerHTML = L.length ? L.map(x => `<div class="q2-rep"><div class="q2-rh"><span class="q2-tag">${KN[x.kind] || '💬'}</span><small>${tm(x.t)}</small></div>
        <div class="q2-rl"><span>المرسل</span><b>${esc(x.name)} <em dir="ltr">@${esc(x.login)}</em></b></div><p class="q2-rn big">${esc(x.text)}</p>
        <div class="q2-ra"><button type="button" data-hv="${esc(x.by)}">👁 فتح الحساب</button><button type="button" data-hc="${esc(x.by)}">💬 مراسلة</button></div></div>`).join('') : '<div class="fd-empty">لا توجد رسائل</div>';
      body.onclick = e => {
        const v = e.target.closest('[data-hv]'); if (v && window.fprof) { shut('q2Pg'); fprof.open(v.dataset.hv); return; }
        const c = e.target.closest('[data-hc]'); if (c && window.friends) { shut('q2Pg'); friends.openChat(c.dataset.hc); }
      };
    }
  }
  function admBox() {
    const v = $('v-notifs'); if (!v) return; let b = $('q2NtAdm');
    if (!isAdm()) { if (b) b.remove(); return; }
    if (b) return; b = document.createElement('div'); b.id = 'q2NtAdm'; b.className = 'q2-ntadm';
    b.innerHTML = '<button type="button" data-aa="reports"><span>🚩</span><b>بلاغات النظام</b><small>بلاغات الحسابات والمنشورات والمحادثات</small></button><button type="button" data-aa="help"><span>🆘</span><b>رسائل المساعدة</b><small>طلبات المستخدمين للمسؤول</small></button>';
    b.onclick = e => { const x = e.target.closest('[data-aa]'); if (x) adminPanel(x.dataset.aa); };
    const h = v.querySelector('.page-head'); h ? h.insertAdjacentElement('afterend', b) : v.prepend(b);
  }

  /* ---------- المؤسس ---------- */
  const FND = { f: null, me: false, ok: 0 };
  function founderId() { return FND.f ? FND.f.id : ''; }
  async function founderRow() {
    if (!FND.ok) await loadWA(); const f = FND.f; if (!f) return '';
    return `<button type="button" class="q2-fnd" data-fprof="${esc(f.id)}"><span class="q2-fglow"></span><span class="q2-fav">${av(f.id, 'pav', { id: f.id, name: f.name, photo: f.photo })}</span><span class="q2-ft"><b class="q2n-shine">${esc(f.name)}</b><small dir="ltr">@${esc(f.login)}</small><em>مؤسس قمران</em></span><i>✦</i></button>`;
  }
  const FXO = {
    theme: [['', '⛔ بدون', 'إيقاف الثيم فقط'], ['royal', '👑 ملكي', 'ذهبي دافئ وخلفية ملكية للملف كله'], ['sakura', '🌸 ساكورا', 'وردي حالم ناعم'], ['ocean', '🌊 محيط', 'أزرق عميق هادئ'], ['galaxy', '🪐 مجرّة', 'بنفسجي كوني بنجوم متوهجة'], ['emerald', '💚 زمرد', 'أخضر زمردي فخم'], ['sunset', '🌇 غروب', 'تدرجات برتقالي ووردي'], ['mono', '🖤 أسود فاخر', 'أسود وفضي أنيق'], ['aurora', '🌌 شفق', 'ألوان الشفق القطبي المتحركة'], ['rosegold', '🌷 ذهب وردي', 'ذهبي وردي راقٍ'], ['cyber', '🤖 سايبر', 'نيون سماوي وبنفسجي مستقبلي'], ['desert', '🏜 صحراء', 'رمال دافئة وغروب ذهبي'], ['midnight', '🌙 منتصف الليل', 'أزرق ليلي مع قمر ونجوم'], ['candy', '🍬 حلوى', 'ألوان حلوى مرحة'], ['forest', '🌲 غابة', 'أخضر غامق هادئ'], ['ice', '🧊 جليد', 'أزرق جليدي منعش'], ['lava', '🌋 حمم', 'أحمر وبرتقالي ناري'], ['vapor', '📼 فيبور', 'وردي وسماوي بطابع الثمانينات'], ['crimson', '🍷 قرمزي', 'أحمر عميق فخم']],
    frame: [['', '⛔ بدون', 'بدون إطار — تظهر حلقة الحالة فقط إن وُجدت'], ['gold', '🥇 ذهبي', 'إطار ذهبي متوهج يدور'], ['neon', '💠 نيون', 'إطار سماوي مضيء ينبض'], ['rainbow', '🌈 قوس قزح', 'إطار بألوان متحركة'], ['crown', '👑 تاج', 'إطار ذهبي مع تاج'], ['double', '⭕ مزدوج', 'إطاران متداخلان بلونين'], ['flame', '🔥 لهب', 'إطار ناري متوهج']],
    ring: [['', '⛔ بدون', ''], ['orbit', '🪐 مدار', 'حلقة ضوئية تدور حول الصورة'], ['pulse', '💓 نبض', 'حلقة تنبض وتتسع'], ['spark', '⚡ شرارات', 'حلقة بألوان متحركة'], ['rainbow', '🌈 طيف', 'حلقة طيفية سريعة'], ['dash', '〰 متقطعة', 'حلقة متقطعة تدور'], ['double', '🔆 مزدوجة', 'حلقتان تدوران عكس بعض']],
    shape: [['', '⭕ دائرة', 'الشكل الافتراضي'], ['squircle', '🔲 مربع ناعم', 'زوايا دائرية ناعمة'], ['hex', '⬢ سداسي', 'سداسي عصري'], ['heart', '💖 قلب', 'على شكل قلب'], ['star', '⭐ نجمة', 'على شكل نجمة'], ['diamond', '💎 معيّن', 'على شكل ألماسة']],
    beam: [['', '⛔ بدون', ''], ['gold', '🟡 ذهبي', 'شعاع ضوء ذهبي خلف الصورة'], ['rose', '🌸 وردي', 'شعاع وردي حالم'], ['aqua', '🌊 سماوي', 'شعاع سماوي منعش']],
    aura: [['', '⛔ بدون', ''], ['gold', '🟡 ذهبي', 'إضاءة ذهبية تنبض أسفل الغلاف'], ['rose', '🌸 وردي', 'إضاءة وردية ناعمة'], ['aqua', '🌊 أزرق', 'إضاءة زرقاء باردة'], ['violet', '🔮 بنفسجي', 'إضاءة بنفسجية'], ['fire', '🔥 ناري', 'إضاءة برتقالية حارة'], ['mint', '🍃 نعناعي', 'إضاءة خضراء منعشة']],
    cov: [['', '⛔ بدون', ''], ['wave', '🌊 أمواج', 'أمواج شفافة تتحرك'], ['grid', '🔳 شبكة', 'شبكة مضيئة تنساب'], ['rays', '☀️ أشعة', 'أشعة ضوء تدور'], ['aurora', '🌌 شفق', 'أضواء شفق تتمايل على الغلاف'], ['bokeh', '🔵 بوكيه', 'دوائر ضوء ناعمة تتحرك'], ['scan', '📡 ماسح', 'خط ضوئي يمسح الغلاف']],
    bg: [['', '⛔ بدون', ''], ['stars', '⭐ نجوم', 'نجوم تنساب خلف الملف'], ['aurora', '🌌 شفق', 'شفق متموّج'], ['hearts', '💗 قلوب', 'قلوب ناعمة'], ['snow', '❄️ ثلج', 'ثلج يتساقط'], ['rain', '🌧 مطر', 'مطر خفيف ينساب'], ['matrix', '🟩 شيفرة', 'خطوط رقمية تهطل'], ['bokeh', '✨ بوكيه', 'بقع ضوء ناعمة']],
    name: [['', '⛔ بدون', ''], ['shine', '✨ لامع', 'لمعة ذهبية تمرّ على الاسم'], ['flow', '🌊 متدرّج', 'ألوان تنساب في الاسم'], ['neon', '💡 نيون', 'توهج نيون ينبض'], ['holo', '🌈 هولوغرام', 'ألوان هولوغرامية'], ['fire', '🔥 لهب', 'لهب متراقص'], ['glitch', '📺 تشويش', 'اهتزاز رقمي عصري'], ['wave', '〰 موج', 'الاسم يتموّج بنعومة بألوان متحركة'], ['ice', '🧊 جليد', 'بريق جليدي بارد'], ['aurora', '🌌 شفق', 'ألوان الشفق في الاسم'], ['gold3d', '🥇 ذهب ثلاثي', 'ذهب بارز بعمق']],
    font: [['', '⛔ بدون', ''], ['ruqaa', '✒ رقعة', 'اسمك بخط الرقعة'], ['kufi', '🔷 كوفي', 'كوفي عصري'], ['thuluth', '📜 ثلث', 'ثلث فخم'], ['hand', '🖋 يد', 'خط خفيف كالكتابة باليد']],
    bs: [['float', '🎈 طفو', 'الشارة تطفو للأعلى والأسفل'], ['glow', '💡 توهج', 'توهج نابض'], ['spin', '🔄 دوران', 'تدور بثلاثة أبعاد'], ['pop', '💥 نبض', 'تكبر وتصغر'], ['still', '⏸ ثابتة', 'بلا حركة']],
    ts: [['gold', '🥇 ذهبي', ''], ['star', '🔵 أزرق', ''], ['vip', '🟣 بنفسجي', ''], ['prince', '🟢 أخضر', ''], ['queen', '🌸 وردي', ''], ['neon', '💠 نيون', ''], ['glass', '🧊 زجاجي', ''], ['fire', '🔥 ناري', ''], ['mono', '⚫ فضي', ''], ['rainbow', '🌈 قوس قزح', '']],
    card: [['', '⛔ بدون', ''], ['glass', '🧊 زجاجي', 'بطاقات بزجاج ضبابي'], ['gold', '🥇 ذهبي', 'حواف وتوهج ذهبي'], ['holo', '🌈 هولوغرام', 'ألوان متحركة'], ['neon', '💠 نيون', 'حدود نيون تنبض'], ['aurora', '🌌 شفق', 'حدود شفق متحركة']],
    bio: [['', '⛔ بدون', ''], ['quote', '❝ اقتباس', 'النبذة بعلامة اقتباس كبيرة'], ['neon', '💡 نيون', 'نبذة متوهجة'], ['glow', '✨ توهج', 'نبذة بهالة ناعمة'], ['grad', '🌈 متدرّجة', 'نص النبذة بتدرج لوني متحرك']],
    stat: [['', '⛔ بدون', ''], ['glass', '🧊 زجاجي', 'أرقام داخل شريط زجاجي'], ['gold', '🥇 ذهبي', 'شريط ذهبي'], ['neon', '💡 نيون', 'أرقام نيون']],
    btn: [['', '⛔ بدون', ''], ['gradient', '🌈 متدرّج', 'أزرار بتدرج ناعم'], ['outline', '▫️ حدود', 'حدود مضيئة'], ['glow', '✨ توهج', 'توهج ينبض'], ['shine', '💫 لمعان', 'لمعة تمرّ على الأزرار']],
    fly: [['', '⛔ بدون', ''], ['petals', '🌸 بتلات', 'بتلات تتساقط'], ['embers', '🔥 جمر', 'شرارات جمر تصعد'], ['bubbles', '🫧 فقاعات', 'فقاعات تطفو'], ['fireflies', '✨ يراعات', 'يراعات مضيئة'], ['confetti', '🎉 قصاصات', 'قصاصات ملوّنة تتساقط'], ['stars', '⭐ نجوم', 'نجوم صغيرة تتصاعد'], ['hearts', '💗 قلوب', 'قلوب تطفو'], ['snow', '❄️ ثلج', 'ندف ثلج'], ['sparks', '⚡ شرر', 'شرر ذهبي سريع']],
    entry: [['', '⛔ بدون', ''], ['zoom', '🔍 تكبير', 'يظهر بتكبير ناعم'], ['rise', '⬆️ صعود', 'يصعد من الأسفل'], ['flip', '🔄 قلب', 'دوران ثلاثي الأبعاد'], ['drop', '⬇️ هبوط', 'يهبط من الأعلى بارتداد'], ['blur', '🌫 ضباب', 'يظهر من ضباب']]
  };
  const FXG = [['🎨 المظهر العام', ['ac', 'theme', 'cov', 'bg', 'aura']], ['🖼 الصورة', ['frame', 'ring', 'shape', 'beam']], ['🔤 الاسم', ['name', 'font']], ['🏅 الشارة واللقب', ['badge', 'bs', 'title', 'ts']], ['🪟 البطاقات', ['card', 'bio', 'stat', 'btn']], ['🎬 الحركات', ['fly', 'entry']]];
  const FXN = { ac: ['🖌', 'لون الملف المخصص (أي لون تختاره)'], theme: ['🎨', 'ثيم الملف الكامل'], frame: ['🖼', 'إطار الصورة'], ring: ['💍', 'حلقة متحركة'], shape: ['⬢', 'شكل الصورة'], aura: ['💡', 'إضاءة الغلاف'], cov: ['🌊', 'حركة الغلاف'], fly: ['🦋', 'جزيئات عائمة'], name: ['🔤', 'تأثير الاسم'], badge: ['🏅', 'الشارة بجانب الاسم (منفصلة عن الاسم)'], bs: ['🎞', 'حركة الشارة'], title: ['🎖', 'اللقب — اكتبه بنفسك'], ts: ['🎨', 'شكل اللقب'], card: ['🪟', 'شكل البطاقات'], bio: ['📝', 'شكل النبذة'], bg: ['🌌', 'خلفية متحركة'], entry: ['🎬', 'حركة الدخول'], stat: ['📊', 'شريط الأرقام'], btn: ['🔘', 'شكل الأزرار'], beam: ['🔦', 'شعاع خلف الصورة'], font: ['🔡', 'خط الاسم'] };
  /* شارات SVG عصرية */
  const BDG = {
    verified: ['موثّق', '#4fc3ff', '#2979ff'], crown: ['تاج', '#ffe07a', '#f59e0b'], bolt: ['صاعقة', '#fff176', '#ff9800'], moon: ['هلال', '#e8ecff', '#9aa8ff'], heart: ['قلب', '#ff9bbd', '#ff2d6f'], rocket: ['صاروخ', '#ffd1a8', '#ff6a3d'], diamond: ['ألماس', '#aaf5ff', '#6a7bff'], star: ['نجمة', '#ffe58a', '#ffb300'], flame: ['لهب', '#ffd54f', '#ff3d00'], shield: ['درع', '#8cf5c3', '#12a574'], clover: ['برسيم', '#c0f58a', '#2ea44f'], flower: ['زهرة', '#ffc6e5', '#ff5fa8'], wing: ['جناح', '#ffffff', '#8fd0ff'], planet: ['كوكب', '#ffd59e', '#b07bff']
  };
  const seal = (n, r1, r2) => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI * i / n, r = i % 2 ? r2 : r1; return (12 + r * Math.sin(a)).toFixed(2) + ',' + (12 - r * Math.cos(a)).toFixed(2); }).join(' ');
  const BDP = {
    verified: () => `<polygon points="${seal(10, 11, 9.3)}" fill="url(#g)"/><path d="M7.4 12.4l3.1 3.1 6.1-6.6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
    crown: () => `<path d="M2.5 18.5L1.5 7l5.6 4.6L12 3.5l4.9 8.1L22.5 7l-1 11.5z" fill="url(#g)"/><rect x="3.5" y="19.8" width="17" height="2.4" rx="1.2" fill="url(#g)"/><circle cx="12" cy="13.5" r="1.5" fill="#fff" opacity=".85"/>`,
    bolt: () => `<path d="M13.5 1.5L4 13.5h6.2L9 22.5l10.5-13h-6.5z" fill="url(#g)" stroke="#fff" stroke-opacity=".5" stroke-width=".8" stroke-linejoin="round"/>`,
    moon: () => `<path d="M20.5 14.8A8.8 8.8 0 1 1 9.2 3.5a7.2 7.2 0 0 0 11.3 11.3z" fill="url(#g)"/><circle cx="17.5" cy="6" r="1.1" fill="#fff"/><circle cx="20.2" cy="9.4" r=".7" fill="#fff"/>`,
    heart: () => `<path d="M12 21.5s-8.5-5.3-8.5-11.6A4.7 4.7 0 0 1 12 7.2a4.7 4.7 0 0 1 8.5 2.7c0 6.3-8.5 11.6-8.5 11.6z" fill="url(#g)"/><path d="M7 9.6a2.6 2.6 0 0 1 2.4-1.8" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.5" stroke-linecap="round"/>`,
    rocket: () => `<path d="M12 1.8c3.4 2.2 5.2 5.8 5 10l-2.4 3.4H9.4L7 11.8c-.2-4.2 1.6-7.8 5-10z" fill="url(#g)"/><circle cx="12" cy="9.5" r="2.1" fill="#fff"/><path d="M7.2 13.4L4 17.4l3.4-.6zM16.8 13.4l3.2 4-3.4-.6z" fill="url(#g)"/><path d="M10.2 18.5c.4 1.6 1 2.8 1.8 3.7.8-.9 1.4-2.1 1.8-3.7z" fill="#ffd54f"/>`,
    diamond: () => `<path d="M6.2 3h11.6l4.4 6L12 22 1.8 9z" fill="url(#g)"/><path d="M1.8 9h20.4M8.5 3L7 9l5 13 5-13-1.5-6" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1" stroke-linejoin="round"/>`,
    star: () => `<path d="M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.2L12 17.9l-6.4 3.6L7 14.3 1.7 9.3l7.2-.9z" fill="url(#g)" stroke="#fff" stroke-opacity=".5" stroke-width=".8" stroke-linejoin="round"/>`,
    flame: () => `<path d="M12.5 1.5c.9 4.4 5.8 6.4 5.8 11.8a6.3 6.3 0 0 1-12.6 0c0-2.4 1.1-4 2.5-5.2.1 2 1 3 2.2 3.3-.7-4 .1-6.6 2.1-9.9z" fill="url(#g)"/><path d="M12 22a3.2 3.2 0 0 1-3.2-3.2c0-1.8 1.4-2.8 2.2-4.2 1.7 1.2 4.2 2.4 4.2 4.4A3.2 3.2 0 0 1 12 22z" fill="#fff" opacity=".6"/>`,
    shield: () => `<path d="M12 1.8l8.2 3v6.4c0 5-3.4 9.1-8.2 11-4.8-1.9-8.2-6-8.2-11V4.8z" fill="url(#g)"/><path d="M8 11.8l3 3 5.2-5.6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
    clover: () => `<g fill="url(#g)"><circle cx="8.2" cy="8.2" r="4.6"/><circle cx="15.8" cy="8.2" r="4.6"/><circle cx="8.2" cy="15" r="4.6"/><circle cx="15.8" cy="15" r="4.6"/></g><path d="M12 12.5L17.5 22" stroke="#2ea44f" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="11.6" r="1.4" fill="#fff" opacity=".6"/>`,
    flower: () => `<g fill="url(#g)">${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="12" cy="6.4" rx="3.3" ry="4.6" transform="rotate(${a} 12 12)"/>`).join('')}</g><circle cx="12" cy="12" r="3.1" fill="#ffe27a"/>`,
    wing: () => `<path d="M1.5 12.5c4.8-.8 7.4-4.2 9.2-9 .9 3.4 3.2 5.5 6.2 6.4-.8.4-1.6.6-2.4.7 2.8 1 4.6 2.4 7.4 3-2.9.5-4.8 1.8-5.8 3.9-1.2-1.4-2.6-2.2-4.4-2.5.6 1.5.6 2.8.2 4.1-2.4-1.9-3.6-4.2-4.2-6.7-.8.6-1.7.9-2.6 1-.5-.3-.9-.6-1.6-.9z" fill="url(#g)"/>`,
    planet: () => `<circle cx="12" cy="12" r="6.2" fill="url(#g)"/><ellipse cx="12" cy="12" rx="11" ry="3.6" transform="rotate(-24 12 12)" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1.6"/><path d="M5.4 16.4A6.2 6.2 0 0 0 12 18.2" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.4" stroke-linecap="round"/>`
  };
  const bdgSvg = k => { const c = BDG[k]; if (!c || !BDP[k]) return ''; return `<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="bg_${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient></defs>${BDP[k]().replace(/url\(#g\)/g, `url(#bg_${k})`)}</svg>`; };
  const bdgHtml = (k, st) => BDG[k] ? `<span class="q4-bdg q4b-${esc(st || 'float')}" data-b="${esc(k)}" title="${esc(BDG[k][0])}" style="--bc:${BDG[k][2]}">${bdgSvg(k)}</span>` : `<span class="q4-bdg q4b-${esc(st || 'float')} em">${esc(k)}</span>`;
  const OLDT = { legend: '🏆 أسطورة قمران', star: '⭐ نجم قمران', vip: '💎 VIP', prince: '🤴 أمير القمر', queen: '👸 أميرة القمر' };
  const FXK = ['ac', 'theme', 'frame', 'ring', 'shape', 'beam', 'aura', 'cov', 'bg', 'name', 'font', 'badge', 'bs', 'title', 'ts', 'card', 'bio', 'stat', 'btn', 'fly', 'entry'];
  function fxSheet(id, name, cur, who, tgt) {
    const s = {}; FXK.forEach(k => s[k] = ''); Object.assign(s, cur || {}); delete s.on; if (!s.bs) s.bs = 'float'; if (s.title && !s.ts) s.ts = OLDT[s.title] ? s.title : 'gold'; if (OLDT[s.title]) s.title = OLDT[s.title].replace(/^[^؀-ۿA-Za-z0-9]+/, '').trim();
    const sgCount = () => { const T = who ? (tgt || {}) : me(); const n = Array.isArray(T.sigs) && T.sigs.length ? T.sigs.length : (T.sig ? 1 : 0); return n ? n + ' توقيع' : 'بدون'; };
    const pill = (k, o) => `<button type="button" data-v="${esc(o[0])}" class="${s[k] === o[0] ? 'on' : ''}">${o[1]}</button>`;
    const curLb = k => { if (k === 'ac') return s.ac ? s.ac : 'بدون'; if (k === 'badge') return s.badge ? (BDG[s.badge] ? BDG[s.badge][0] : s.badge) : 'بدون'; const o = FXO[k].find(x => x[0] === s[k]); return o ? String(o[1]).replace(/^[^؀-ۿA-Za-z0-9]+/, '').trim() || o[1] : 'بدون'; };
    const acc = (k, inner) => `<div class="q4-fxr q4-acc" data-ak="${k}"><button type="button" class="q4-ach"><i>${FXN[k][0]}</i><b>${FXN[k][1]}</b><em>${esc(curLb(k))}</em><span>▾</span></button>${inner}</div>`;
    const row = k => {
      if (k === 'badge') return acc(k, `<div class="q4-fxo q4-bgl" data-fk="badge"><button type="button" data-v="" class="${!s.badge ? 'on' : ''}">⛔</button>${Object.keys(BDG).map(b => `<button type="button" data-v="${b}" title="${BDG[b][0]}" class="${s.badge === b ? 'on' : ''}">${bdgSvg(b)}</button>`).join('')}</div>`);
      if (k === 'ac') return acc(k, `<div class="q4-fxo q4-acp"><input type="color" id="fxAc" value="${s.ac || '#ff5f8f'}">${['#ff5f8f', '#ffc857', '#5df0a0', '#5fd0ff', '#b48cff', '#ff7a45', '#e8e8f2', '#00e5ff'].map(c => `<button type="button" data-ac="${c}" style="background:${c}"></button>`).join('')}<button type="button" data-ac="">⛔ بدون</button></div>`);
      if (k === 'title') return `<div class="q4-fxr"><div class="q4-fxh"><i>${FXN[k][0]}</i><div><b>${FXN[k][1]}</b></div></div><input class="q4-tin" id="fxTt" maxlength="22" value="${esc(s.title)}" placeholder="مثال: ملك الكلام · أسطورة · عاشق القمر"></div>`;
      return acc(k, `<div class="q4-fxo q4-fxl" data-fk="${k}">${FXO[k].map(o => `<button type="button" data-v="${esc(o[0])}" class="${s[k] === o[0] ? 'on' : ''}"><b>${o[1]}</b>${o[2] ? `<small>${o[2]}</small>` : ''}</button>`).join('')}</div>`);
    };
    const d = ov('q2Sh', 'q2-sh', `<div class="q2-bg" data-close></div><div class="q2-sheet tall q9fx"><div class="q2-grab"></div>
      <h3>✨ إضافات الملف</h3><p class="q2-sub">${esc(name)} — ${who === 'grant' ? 'تمنحها أنت لهذا المستخدم وتظهر لكل من يفتح ملفه' : 'كل إضافة تعمل أو تتوقف لوحدها'}. ترى النتيجة فوراً قبل الحفظ.</p>
      <div class="q4-pvs"><div class="q4-pvw"><div class="fp fp2 q4-pv" id="fxPv"></div></div><div class="q4-dsc" id="fxDsc"><b>معاينة مباشرة</b><span>اضغط أي خيار لترى شكله وطريقة عمله</span></div></div>
      <div class="q9-list" id="q9List">${isAdm() ? `<div class="q4-fxr"><button type="button" class="q4-ach q9-sgbtn" id="fxSgBtn"><i>✒</i><b>التواقيع</b><em>${sgCount()}</em><span>◂</span></button></div>` : ''}${FXG.map(g => `<h4 class="q4-gh">${g[0]}</h4>` + g[1].map(row).join('')).join('')}</div>
      <div class="q4-fxbar"><button type="button" class="btn ghost" id="q2FxOff">إيقاف الكل</button><button type="button" class="btn" id="q2FxGo">حفظ</button></div></div>`);
    const paintPv = () => {
      const pv = $('fxPv'); if (!pv) return; pv.className = 'fp fp2 q4-pv'; Object.keys(pv.dataset).forEach(k => delete pv.dataset[k]);
      pv.innerHTML = `<div class="fp-cover" style="background:linear-gradient(135deg,#6a2c91,#c64d8a)"></div><div class="fp-body"><div class="fp-av">${window.people ? people.avatar(id, 'fp-pav') : ''}</div><h2>${esc(name)}</h2><small class="fp-un">@username</small><p class="fp-bio">هذه معاينة لشكل ملفك</p></div>`;
      try { decorate(pv, { id, name, fx: Object.assign({}, s), founder: false }, true); } catch (e) { }
    };
    paintPv();
    try { window.q5fx && q5fx.picker(d); } catch (e) { }
    d.querySelector('.q2-bg').onclick = () => shut('q2Sh');
    const ci0 = d.querySelector('#fxAc'); if (ci0) ci0.oninput = () => { s.ac = ci0.value; const em = d.querySelector('[data-ak=ac] .q4-ach em'); if (em) em.textContent = s.ac; paintPv(); };
    const tt = d.querySelector('#fxTt'); if (tt) tt.oninput = () => { s.title = tt.value.replace(/[<>]/g, '').slice(0, 22); if (s.title && !s.ts) s.ts = 'gold'; paintPv(); };
    d.onclick = e => { if (e.target.closest('#fxSgBtn')) { shut('q2Sh'); const m = me(), T = who ? (tgt || {}) : m; return sigSheet({ id: T.id || id, name: T.name || name, sig: T.sig, sg: T.sg, sigs: T.sigs, sigl: T.sigl }); } const h = e.target.closest('.q4-ach'); if (h) { const r = h.parentElement, was = r.classList.contains('open'); d.querySelectorAll('.q4-acc.open').forEach(x => x.classList.remove('open')); if (!was) { r.classList.add('open'); setTimeout(() => { try { r.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (x) { } }, 60); } return; }
      const ab = e.target.closest('[data-ac]'); if (ab) { s.ac = ab.dataset.ac; const ci = $('fxAc'); if (ci && s.ac) ci.value = s.ac; const em = ab.closest('.q4-acc').querySelector('.q4-ach em'); if (em) em.textContent = curLb('ac'); paintPv(); return; }
      const b = e.target.closest('[data-v]'); if (!b) return; const k = b.parentElement.dataset.fk; if (!k) return; s[k] = b.dataset.v; { const ar = b.closest('.q4-acc'); if (ar) { const em = ar.querySelector('.q4-ach em'); if (em) em.textContent = curLb(k); } } b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); { const sh = d.querySelector('#q9List') || d.querySelector('.q2-sheet'), st = sh ? sh.scrollTop : 0; paintPv(); if (sh) sh.scrollTop = st; }
      const it = k === 'badge' ? [b.dataset.v, (BDG[b.dataset.v] || ['بدون'])[0], 'شارة عصرية منفصلة بجانب الاسم لا تتأثر بتأثير الاسم'] : (FXO[k].find(o => o[0] === b.dataset.v) || ['', '', '']); const dsc = $('fxDsc'); if (dsc) dsc.innerHTML = `<b>${esc(FXN[k][1])}: ${esc(String(it[1]).replace(/^[^؀-ۿA-Za-z0-9]+/, '').trim() || it[1])}</b><span>${esc(it[2] || (b.dataset.v ? '' : 'إيقاف هذه الإضافة فقط'))}${b.dataset.v ? ' — اضغط «حفظ» ليظهر في الملف' : ''}</span>`; };
    const save = async (clear) => {
      if (clear) FXK.forEach(k => s[k] = '');
      const r = await api('/api/fx', { id, fx: s });
      if (r.ok) { shut('q2Sh'); say(r.j && r.j.fx ? '✅ تم الحفظ' : 'تم إيقاف كل الإضافات'); if (window.fprof) fprof.open(id); } else say('تعذّر الحفظ');
    };
    d.querySelector('#q2FxGo').onclick = () => save(false); d.querySelector('#q2FxOff').onclick = () => save(true);
  }
  function decorate(d, P, isMe) {
    if (!d || !P) return;
    const h = d.querySelector('.fp-body h2'), fx = P.fx || {};
    if (h && !h.querySelector('.q4-nt')) { const nt = document.createElement('span'); nt.className = 'q4-nt'; while (h.firstChild) nt.appendChild(h.firstChild); h.appendChild(nt); }
    if (fx.badge && h && !h.querySelector('.q4-bdg')) h.insertAdjacentHTML('beforeend', bdgHtml(fx.badge, fx.bs));
    if (fx.title && h && !d.querySelector('.q4-title')) { const tx = OLDT[fx.title] || fx.title, ts = fx.ts || (OLDT[fx.title] ? fx.title : 'gold'); h.insertAdjacentHTML('afterend', `<span class="q4-title q4t-${esc(ts)}"><span>${esc(tx)}</span></span>`); }
    if (['ac', 'aura', 'frame', 'name', 'bg', 'theme', 'ring', 'fly', 'card', 'entry', 'shape', 'cov', 'stat', 'btn', 'beam', 'font', 'bio'].some(k => fx[k])) {
      d.classList.add('q2fx'); d.dataset.aura = fx.aura || ''; d.dataset.frame = fx.frame || 'none';
      ['stat:pstat', 'btn:pbtn', 'beam:beam', 'font:nfont', 'entry:entry', 'shape:shape', 'card:pcard', 'bio:pbio', 'bg:bgfx', 'theme:ptheme'].forEach(p => { const [k, a] = p.split(':'); if (fx[k]) d.dataset[a] = fx[k]; });
      if (fx.ac) { const h6 = fx.ac, r = parseInt(h6.substr(1, 2), 16), g = parseInt(h6.substr(3, 2), 16), bl = parseInt(h6.substr(5, 2), 16), mx = v => Math.round(v + (255 - v) * .45); d.style.setProperty('--ar', r + ',' + g + ',' + bl); d.style.setProperty('--br', mx(r) + ',' + mx(g) + ',' + mx(bl)); if (!fx.theme) d.dataset.ptheme = 'custom'; }
      if (fx.cov) { const c1 = d.querySelector('.fp-cover'); if (c1 && !c1.querySelector('.q4-cov')) c1.insertAdjacentHTML('beforeend', `<span class="q4-cov q4c-${esc(fx.cov)}"><i></i><i></i><i></i></span>`); }
      if (fx.ring) { const a0 = d.querySelector('.fp-av'); if (a0) { a0.classList.add('q4-ring', 'q4r-' + fx.ring); if (!a0.querySelector('.q4-rg')) a0.insertAdjacentHTML('afterbegin', '<u class="q4-rg"></u><u class="q4-rg q4-rg2"></u>'); } }
      if (fx.fly) { const c0 = d.querySelector('.fp-cover'); if (c0 && !c0.querySelector('.q4-fly')) c0.insertAdjacentHTML('beforeend', `<span class="q4-fly q4f-${esc(fx.fly)}">${Array.from({ length: 16 }, (_, i) => `<i style="--x:${(i * 6.1 + 4) % 96}%;--d:${-((i * 0.61) % 5).toFixed(2)}s;--t:${4 + (i * 0.37) % 4}s;--z:${0.7 + (i % 5) * 0.2};--h:${(i * 47) % 360}"></i>`).join('')}</span>`); }
      if (h && fx.name) { const nt = h.querySelector('.q4-nt'); (nt || h).classList.add('q2n-' + fx.name); if (nt) nt.dataset.t = nt.textContent; }
      const a = d.querySelector('.fp-av'); if (a && fx.frame) { a.classList.add('q2-frame'); }
      const c = d.querySelector('.fp-cover'); if (c && (fx.aura || fx.bg)) c.insertAdjacentHTML('beforeend', (fx.aura ? '<span class="q2-aura"></span>' : '') + '<span class="q2-spark"></span>');
    }
    try { window.q5fx && q5fx.paint(d, fx); } catch (e) { }
    const acts = d.querySelector('.fp-acts'), mkb = (cls, txt, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = txt; b.onclick = fn; acts.appendChild(b); };
    if (acts) {
      if (FND.me || isAdm()) mkb('btn ghost q2-fxb', isMe ? '✨ إضافات الملف' : '🎁 منح إضافات الملف', () => fxSheet(P.id, P.name, P.fx, isMe ? '' : 'grant', P));
      if (isAdm() && isMe) mkb('btn ghost', '✒ تنسيق توقيعي', () => { const m = me(); sigSheet({ id: m.id, name: m.name, sig: m.sig, sg: m.sg, sigs: m.sigs, sigl: m.sigl }); });
      if (isAdm() && !isMe) mkb('btn ghost', '✒ كتابة توقيع', () => sigSheet({ id: P.id, name: P.name, sig: P.sig, sg: P.sg, sigs: P.sigs, sigl: P.sigl }));
      if (!isMe) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost q2-repb'; b.dataset.q2rep = 'user:' + P.id; b.textContent = '🚩 إبلاغ'; acts.appendChild(b); }
    }
  }

  /* ---------- التسجيل وتسجيل الدخول ---------- */
  const SU = { photo: '', gender: '' };
  function setupSignup() {
    const f = $('suForm'); if (!f || f.dataset.q2) return; f.dataset.q2 = 1;
    const logo = f.querySelector('.lg-logo');
    logo.insertAdjacentHTML('afterend', `<label class="q2-suph" aria-label="صورة الملف الشخصي"><input type="file" id="suPhoto" accept="image/*" hidden><span id="suPhV">📷</span><small>صورة الملف (اختيارية)</small></label>`);
    const name = $('suName').closest('.lg-f');
    name.insertAdjacentHTML('afterend', `<div class="lg-f"><span>الجنس</span><div class="q2-seg" id="suGn"><button type="button" data-g="m">👨 ذكر</button><button type="button" data-g="f">👩 أنثى</button></div></div>`);
    const un = $('suUser'); un.placeholder = 'مثال: ali.hassan_9'; un.maxLength = 20;
    un.closest('.lg-f').insertAdjacentHTML('beforeend', '<small class="q2-hint" id="suUnH">يبدأ بحرف إنجليزي، ويسمح بـ . و _ و الأرقام (4–20)</small>');
    $('suPass').closest('.lg-f').insertAdjacentHTML('beforeend', '<div class="q2-str" id="suStr"><i></i><i></i><i></i><i></i></div>');
    $('suPhoto').onchange = e => {
      const fl = e.target.files && e.target.files[0]; if (!fl) return; const im = new Image(), u = URL.createObjectURL(fl);
      im.onload = () => { const c = document.createElement('canvas'), s = 256, r = Math.min(im.width, im.height); c.width = c.height = s; c.getContext('2d').drawImage(im, (im.width - r) / 2, (im.height - r) / 2, r, r, 0, 0, s, s); SU.photo = c.toDataURL('image/jpeg', .82); $('suPhV').innerHTML = `<img src="${SU.photo}" alt="">`; URL.revokeObjectURL(u); };
      im.onerror = () => { URL.revokeObjectURL(u); say('تعذّر قراءة الصورة'); }; im.src = u;
    };
    $('suGn').onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; SU.gender = b.dataset.g; $('suGn').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); };
    $('suPass').addEventListener('input', () => { const v = $('suPass').value; let sc = 0; if (v.length >= 8) sc++; if (/[A-Za-z؀-ۿ]/.test(v) && /[0-9٠-٩]/.test(v)) sc++; if (v.length >= 11) sc++; if (/[^A-Za-z0-9؀-ۿ]/.test(v)) sc++; const s = $('suStr'); s.dataset.s = sc; [...s.children].forEach((x, i) => x.classList.toggle('on', i < sc)); });
    un.addEventListener('input', () => { un.value = un.value.toLowerCase().replace(/[^a-z0-9._]/g, ''); const ok = validUser(un.value); $('suUnH').classList.toggle('bad', !!un.value && !ok); });
    [['suPass', 'suPass'], ['suPass2', 'suPass2']].forEach(([a]) => { const i = $(a), w = i.closest('.lg-in'); if (!w.querySelector('.lg-eye')) { const b = document.createElement('button'); b.type = 'button'; b.className = 'lg-eye'; b.textContent = '👁'; b.onclick = () => { i.type = i.type === 'password' ? 'text' : 'password'; }; w.appendChild(b); } });
  }
  const validUser = l => /^[a-z][a-z0-9._]{3,19}$/.test(l) && !l.includes('..') && !l.endsWith('.') && !l.includes('._') && !l.includes('_.');
  setupSignup();

  /* ---------- الصفحة الرئيسية ---------- */
  let lastHome = 0;
  function homeRefresh() { if (Date.now() - lastHome < 2500) return; lastHome = Date.now(); try { window.feed && feed.home && feed.home(); } catch (e) { } }
  document.addEventListener('click', e => { const b = e.target.closest('#nav [data-nav="home"]'); if (b && document.querySelector('#v-home.on')) { lastHome = 0; homeRefresh(); window.scrollTo({ top: 0, behavior: 'smooth' }); } });

  /* ---------- ربط go ---------- */
  const g0 = window.go;
  if (typeof g0 === 'function') {
    window.go = function (name) {
      if (name === 'draw') name = 'more';
      const r = g0.call(this, name);
      try {
        if (name === 'home') setTimeout(homeRefresh, 80);
        if (name === 'more') renderMore();
        if (name === 'settings') setupSettings();
        if (name === 'notifs') setTimeout(admBox, 60);
        if (name === 'pchat') setTimeout(chatRepBtn, 60);
      } catch (e) { }
      return r;
    };
  }

  /* عند الدخول: حمّل المؤسس وإعدادات الواتساب */
  let booted = 0;
  setInterval(() => { if (loggedIn() && !booted) { booted = 1; loadWA(); renderMore(); setupSettings(); } if (!loggedIn()) booted = 0; }, 1500);

  /* أداء: إيقاف الحركات عندما تكون الشاشة مخفية */

  window.q2 = { founderId, founderRow, decorate, report, openMenu, adminPanel, helpPage, occHub, themesSheet, accountSheet, notifSheet, fxSheet, validUser, sigHtml, sigSheet, bdgHtml, asalSheet, signup: SU };
})();
