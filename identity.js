/* ===================== هوية المستخدم الداخل: الأسماء والرسائل ===================== */
(function () {
  'use strict';
  const orig = { daily: JSON.stringify(DAILY), love: loveLines.slice(), post: postMsgs.slice(), greet: greeting };
  let mode = '';
  const legacy = me => !!me && (me.id === 'm1' || me.id === 'g1');
  window.SIGN = 'من مصطفى إلى غدير ❤️';
  function gen(me) {
    const n = (me.name || '').trim(), f = me.gender === 'f', m = me.gender === 'm', nm = n || '', yn = nm ? ' يا ' + nm : '';
    const you = f ? 'ج' : 'ك';
    return {
      daily: {
        morning: { icon: '🌅', eyebrow: 'صباح الخير', title: 'صباحك ورد' + yn, list: [
          'صباح الخير' + yn + '… يوم جديد وفرصة حلوة تبدأ بيها بخير ☀️', 'گوم' + (f ? 'ي' : '') + ' وابتسم' + (f ? 'ي' : '') + '، الدنيا تنتظر خطوتك الحلوة اليوم ☕', 'صباح الأمل' + yn + '، الله يفتح عليك' + (f ? 'ج' : '') + ' أبواب الخير 🤲',
          'ابدأ' + (f ? 'ي' : '') + ' يومك بنَفَس عميق وفكرة حلوة، والباقي يمشي زين ✨', 'صباحك سكر' + yn + '، لا تنسى' + (f ? 'ين' : '') + ' تفطر' + (f ? 'ين' : '') + ' وتشرب' + (f ? 'ين' : '') + ' مي 🍯', 'كل يوم يبدأ هو بداية جديدة، وأنت' + (f ? 'ِ' : '') + ' تستاهل' + (f ? 'ين' : '') + ' الأفضل 🌤️'] },
        evening: { icon: '🌇', eyebrow: 'مساء النور', title: 'مساك حلو' + yn, list: [
          'مساء الخير' + yn + '… شلون صار يومك؟ تستاهل' + (f ? 'ين' : '') + ' ترتاح' + (f ? 'ين' : '') + ' شوية 🌇', 'مهما تعبت اليوم، إنجازك مو قليل. فخور بيك' + (f ? 'ِ' : '') + ' 🤍', 'خذ' + (f ? 'ي' : '') + ' استراحة وحضّر' + (f ? 'ي' : '') + ' لنفسك شي تحبه هالمساء ☕',
          'مساء الورد' + yn + '، اليوم يمر وتبقى الذكريات الحلوة 🌹', 'خلّي مساك هادئ، وسيب' + (f ? 'ي' : '') + ' الهموم لباچر 🌆', 'تحية حلوة لمساك' + yn + ' ✨'] },
        night: { icon: '🌙', eyebrow: 'ليلة هادئة', title: 'نام' + (f ? 'ي' : '') + ' على خير' + yn, list: [
          'الليل ساكت' + yn + '… ارتاح' + (f ? 'ي' : '') + ' وخلّي أحلامك حلوة 🌙', 'تصبح' + (f ? 'ين' : '') + ' على خير، وباچر يوم أحلى بإذن الله 🤲', 'لا تسهر' + (f ? 'ين' : '') + ' زيادة، صحتك أهم من كل شي 💤',
          'يومك خلص، وكل تعبه راح. نوم هانئ' + yn + ' ✨', 'نامي' .replace('نامي', f ? 'نامي' : 'نام') + ' وانت مرتاح البال، الله يحفظك 🌙', 'ليلتك سعيدة' + yn + ' 🌠'] }
      },
      love: ['اليوم يوم جديد وفرصة حلوة 🌟', 'ابتسامتك' + (f ? 'ِ' : '') + ' تفرق بيوم أحد ما يعرفك 😊', 'أنت' + (f ? 'ِ' : '') + ' تستاهل' + (f ? 'ين' : '') + ' كل الخير ✨', 'خذ' + (f ? 'ي' : '') + ' نَفَس… وكمّل' + (f ? 'ي' : '') + ' بثقة 💪', 'الأصدقاء الطيبين هدية، لا تنسى' + (f ? 'ين' : '') + ' تسأل' + (f ? 'ين' : '') + ' عنهم 💬', 'الأيام الحلوة تبدأ بنية طيبة 🌷', 'اليوم خلّي نفسك أولوية 🤍', 'لحظة هدوء ترد الروح 🍃'],
      post: ['يوم جديد وإنجاز جديد 🌟', 'كل يوم يمر فيك قصة تستاهل تنحچى ✨', 'خطوة بخطوة، وتوصل لكل شي تحلم بيه 💫']
    };
  }
  function apply(me) {
    const key = me ? (legacy(me) ? 'L' : 'U' + me.id + '|' + me.name + '|' + me.gender) : '';
    if (key === mode) return; mode = key;
    document.body.classList.toggle('nolegacy', !!me && !legacy(me));
    window.START_ME = me && !legacy(me) && me.created ? new Date(new Date(me.created).getFullYear(), new Date(me.created).getMonth(), new Date(me.created).getDate()) : null;
    const eb = document.querySelector('#v-home .hero .eyebrow'), un = document.querySelector('#v-home .hero .unit');
    if (eb) eb.textContent = me && !legacy(me) ? 'مساحتك الخاصة' : 'مساحتنا الخاصة'; if (un) un.textContent = me && !legacy(me) ? 'يوم معنا' : 'يوم من حكايتنا';
    const O = JSON.parse(orig.daily);
    if (!me || legacy(me)) { Object.keys(O).forEach(k => Object.assign(DAILY[k], O[k])); loveLines.splice(0, loveLines.length, ...orig.love); postMsgs.splice(0, postMsgs.length, ...orig.post); window.SIGN = 'من مصطفى إلى غدير ❤️'; window.greeting = orig.greet; return; }
    const G = gen(me);
    Object.keys(G.daily).forEach(k => Object.assign(DAILY[k], G.daily[k]));
    loveLines.splice(0, loveLines.length, ...G.love); postMsgs.splice(0, postMsgs.length, ...G.post);
    window.SIGN = me.name ? 'من ' + me.name + ' 🤍' : '🤍';
    const f = me.gender === 'f', nm = me.name || '';
    window.greeting = h => { const y = nm ? ' يا ' + nm : ''; if (h >= 5 && h < 12) return 'صباح الخير' + y; if (h >= 12 && h < 17) return (f ? 'يومج' : 'يومك') + ' حلو' + y; if (h >= 17 && h < 22) return 'مساء الخير' + y; return (f ? 'ليلتج' : 'ليلتك') + ' حلوة' + y; };
    try { renderDaily && renderDaily(); } catch (e) { }
  }
  window.applyIdentity = apply;
})();
