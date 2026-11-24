/* ===================== نور · الطفل الملاك 👼 ===================== */
const kid = (() => {
  const KD = Object.assign({ name: 'عسل', snd: true, on: true, vol: .85, mix: .85, fed: Date.now(), rested: Date.now(), outfit: 'dress', hair: 'pig', hcol: 0, toy: '', only: false, naughty: true, cry: true, req: true }, store.get('kid', {}));
  if (!KD.v4) { if (!KD.name || KD.name === 'نور') KD.name = 'عسل'; KD.outfit = 'dress'; KD.hair = 'pig'; KD.hcol = 0; KD.born = Date.now(); KD.stage = undefined; KD.v4 = 1; store.set('kid', KD); }
  const age = () => Math.max(0, Math.floor((Date.now() - (KD.born || Date.now())) / 864e5));
  const saveK = () => store.set('kid', KD);
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const stage = () => { const d = age(); return d < 30 ? 1 : d < 120 ? 2 : 3; };

  /* ---------- الرسم ---------- */
  const SVG = `<svg id="kSvg" viewBox="0 0 120 150" aria-hidden="true">
  <defs>
    <radialGradient id="kSk" cx=".42" cy=".34" r=".85"><stop offset="0" stop-color="#ffefdf"/><stop offset=".55" stop-color="#ffd8bd"/><stop offset="1" stop-color="#ecab88"/></radialGradient>
    <linearGradient id="kHr" x1="0" y1="0" x2="1" y2="1"><stop id="kh1" offset="0" stop-color="#a06a42"/><stop id="kh2" offset=".5" stop-color="#6b3e22"/><stop id="kh3" offset="1" stop-color="#3d2012"/></linearGradient>
    <linearGradient id="kGn" x1="0" y1="0" x2="0" y2="1"><stop id="kg1" offset="0" stop-color="#ffc2dc"/><stop id="kg2" offset=".7" stop-color="#ff94bd"/><stop id="kg3" offset="1" stop-color="#ff6fa5"/></linearGradient>
    <radialGradient id="kIr" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#c58a50"/><stop offset=".55" stop-color="#6e3f1f"/><stop offset="1" stop-color="#341a0b"/></radialGradient>
    <filter id="kBl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4"/></filter>
  </defs>
  <ellipse id="kSh" cx="60" cy="141" rx="25" ry="4.2" fill="rgba(0,0,0,.4)" filter="url(#kBl)"/>
  <g id="kAll">
    <g id="kWL"></g><g id="kWR"></g>
    <g id="kHbk" style="display:none"><path d="M27 48 C15 70 17 98 27 119 Q37 126 48 120 L72 120 Q83 126 93 119 C103 98 105 70 93 48 Z" fill="url(#kHr)"/><path d="M24 70 Q26 100 33 118 M96 70 Q94 100 87 118" stroke="rgba(0,0,0,.18)" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M20 62 Q19 84 24 104" stroke="rgba(255,255,255,.22)" stroke-width="2" fill="none" stroke-linecap="round"/></g>
    <g id="kBody">
      <g id="kLL" transform="translate(53,108)"><rect x="-4" y="-2" width="8" height="15.5" rx="4" fill="url(#kSk)"/><g id="kKL" transform="translate(0,13)"><rect x="-3.5" y="-1" width="7" height="13" rx="3.4" fill="url(#kSk)"/><rect x="-4" y="5.2" width="8" height="6.6" rx="2.6" fill="#fff"/><path d="M-4.2 11.4 Q-6.4 13 -6 15.6 Q-5.2 17.7 -2 17.7 L6 17.7 Q9.6 17.5 9.2 15 Q8.8 12.4 4.4 11.4Z" style="fill:var(--ksh,#d6456f)"/><path d="M-3.8 12.8 L4 12.8" stroke="#fff" stroke-opacity=".55" stroke-width="1.1" stroke-linecap="round"/><path d="M-5.2 17.1 L8.8 17.1" stroke="rgba(0,0,0,.25)" stroke-width="1.2" stroke-linecap="round"/></g></g>
      <g id="kLR" transform="translate(67,108)"><rect x="-4" y="-2" width="8" height="15.5" rx="4" fill="url(#kSk)"/><g id="kKR" transform="translate(0,13)"><rect x="-3.5" y="-1" width="7" height="13" rx="3.4" fill="url(#kSk)"/><rect x="-4" y="5.2" width="8" height="6.6" rx="2.6" fill="#fff"/><path d="M-4.2 11.4 Q-6.4 13 -6 15.6 Q-5.2 17.7 -2 17.7 L6 17.7 Q9.6 17.5 9.2 15 Q8.8 12.4 4.4 11.4Z" style="fill:var(--ksh,#d6456f)"/><path d="M-3.8 12.8 L4 12.8" stroke="#fff" stroke-opacity=".55" stroke-width="1.1" stroke-linecap="round"/><path d="M-5.2 17.1 L8.8 17.1" stroke="rgba(0,0,0,.25)" stroke-width="1.2" stroke-linecap="round"/></g></g>
      <ellipse cx="60" cy="77" rx="7" ry="4.5" fill="url(#kSk)"/>
      <g id="kDr">
      <path d="M46.5 78.5 Q60 73.5 73.5 78.5 L75.5 96 C84 103 87.5 112 88 120 Q74 126 60 123.5 Q46 126 32 120 C32.5 112 36 103 44.5 96 Z" fill="url(#kGn)"/>
      <path d="M52 100 Q50 112 46.5 121 M60 100 L60 123 M68 100 Q70 112 73.5 121" stroke="rgba(0,0,0,.09)" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <path d="M45.4 96 Q60 100.6 74.6 96 L74.9 99.2 Q60 103.8 45.1 99.2 Z" fill="rgba(255,255,255,.45)"/>
      </g>
      <g id="kDx"></g>
      <g id="kAL" transform="translate(45,82) rotate(6)"><rect x="-3.6" y="2" width="7.2" height="14" rx="3.6" fill="url(#kSk)"/><circle cx="0" cy="17.8" r="4.4" fill="url(#kSk)"/><ellipse cx="0" cy="1.2" rx="6.3" ry="6.8" style="fill:var(--ksl,url(#kGn))"/></g>
      <g id="kAR" transform="translate(75,82) rotate(-6)"><rect x="-3.6" y="2" width="7.2" height="14" rx="3.6" fill="url(#kSk)"/><circle cx="0" cy="17.8" r="4.4" fill="url(#kSk)"/><ellipse cx="0" cy="1.2" rx="6.3" ry="6.8" style="fill:var(--ksl,url(#kGn))"/><g id="kHold" transform="translate(0,20)"></g></g>
    </g>
    <g id="kHead">
      <g id="kHsPony" style="display:none"><g id="kHpy"><path d="M70 17 C92 5 113 26 105 53 C102 66 99 75 94 82 C92 66 95 52 88 40 C84 30 76 24 70 17Z" fill="url(#kHr)"/><path d="M82 20 C97 25 103 45 99 67" stroke="rgba(255,255,255,.28)" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="73" cy="17.5" rx="4.4" ry="3.4" transform="rotate(-25 73 17.5)" style="fill:var(--khr,#ff7fae)"/></g></g>
      <g id="kHsPig" style="display:none">
        <g id="kHpL"><path d="M34 46 C23 51 15 66 17 83 C18 92 24 95 27.5 89 C30.5 79 33.5 68 38 58 Z" fill="url(#kHr)"/><path d="M22 62 Q19 74 21 86" stroke="rgba(255,255,255,.25)" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="31" cy="50" r="3.9" style="fill:var(--khr,#ff7fae)"/><circle cx="31" cy="50" r="1.4" fill="#fff" opacity=".7"/></g>
        <g id="kHpR"><g transform="translate(120,0) scale(-1,1)"><path d="M34 46 C23 51 15 66 17 83 C18 92 24 95 27.5 89 C30.5 79 33.5 68 38 58 Z" fill="url(#kHr)"/><path d="M22 62 Q19 74 21 86" stroke="rgba(255,255,255,.25)" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="31" cy="50" r="3.9" style="fill:var(--khr,#ff7fae)"/><circle cx="31" cy="50" r="1.4" fill="#fff" opacity=".7"/></g></g>
      </g>
      <g id="kHsBraid" style="display:none">
        <g id="kHbL"><g fill="url(#kHr)"><ellipse cx="25" cy="60" rx="7" ry="6.2"/><ellipse cx="22.5" cy="70" rx="6.6" ry="5.8" opacity=".92"/><ellipse cx="21" cy="80" rx="6.4" ry="5.8"/><ellipse cx="20.5" cy="90" rx="6" ry="5.4" opacity=".92"/><ellipse cx="20.5" cy="99" rx="5.4" ry="5"/></g><path d="M18 56 L23 66 M26 66 L19 76 M18 76 L24 86 M25 86 L17 95" stroke="rgba(0,0,0,.2)" stroke-width="1.2" fill="none" stroke-linecap="round"/><circle cx="26" cy="54" r="3.6" style="fill:var(--khr,#ff7fae)"/><circle cx="20.5" cy="104" r="3.3" style="fill:var(--khr,#ff7fae)"/></g>
        <g id="kHbR"><g transform="translate(120,0) scale(-1,1)"><g fill="url(#kHr)"><ellipse cx="25" cy="60" rx="7" ry="6.2"/><ellipse cx="22.5" cy="70" rx="6.6" ry="5.8" opacity=".92"/><ellipse cx="21" cy="80" rx="6.4" ry="5.8"/><ellipse cx="20.5" cy="90" rx="6" ry="5.4" opacity=".92"/><ellipse cx="20.5" cy="99" rx="5.4" ry="5"/></g><path d="M18 56 L23 66 M26 66 L19 76 M18 76 L24 86 M25 86 L17 95" stroke="rgba(0,0,0,.2)" stroke-width="1.2" fill="none" stroke-linecap="round"/><circle cx="26" cy="54" r="3.6" style="fill:var(--khr,#ff7fae)"/><circle cx="20.5" cy="104" r="3.3" style="fill:var(--khr,#ff7fae)"/></g></g>
      </g>
      <g id="kHsBun" style="display:none"><circle cx="60" cy="10.5" r="10.5" fill="url(#kHr)"/><path d="M52 7 Q60 2 68 8 M51 12.5 Q60 8 70 12.5" stroke="rgba(255,255,255,.3)" stroke-width="1.6" fill="none" stroke-linecap="round"/><ellipse cx="60" cy="19" rx="10" ry="3.2" style="fill:var(--khr,#ff7fae)"/></g>
      <g id="kHsBuns" style="display:none"><circle cx="37" cy="15" r="10" fill="url(#kHr)"/><circle cx="83" cy="15" r="10" fill="url(#kHr)"/><path d="M31 11 Q37 6 43 10 M77 10 Q83 6 89 11" stroke="rgba(255,255,255,.32)" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="40" cy="24" r="2.4" style="fill:var(--khr,#ff7fae)"/><circle cx="80" cy="24" r="2.4" style="fill:var(--khr,#ff7fae)"/></g>
      <g id="kHsBob" style="display:none"><path d="M26 46 C15 62 17 85 30 93 Q42 99 52 91 L68 91 Q78 99 90 93 C103 85 105 62 94 46Z" fill="url(#kHr)"/><path d="M24 66 Q25 82 32 91 M96 66 Q95 82 88 91" stroke="rgba(255,255,255,.22)" stroke-width="2" fill="none" stroke-linecap="round"/></g>
      <g id="kHsHigh" style="display:none"><path d="M56 13 C66 -8 100 0 100 34 C100 50 95 60 90 66 C92 48 88 32 78 24 C72 18 62 18 56 13Z" fill="url(#kHr)"/><path d="M86 22 C95 30 96 46 92 60" stroke="rgba(255,255,255,.28)" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="58" cy="13" rx="5" ry="3.6" style="fill:var(--khr,#ff7fae)"/></g>
      <g id="kHsSide" style="display:none"><g transform="translate(120,0) scale(-1,1)"><path d="M70 17 C92 5 113 26 105 53 C102 66 99 75 94 82 C92 66 95 52 88 40 C84 30 76 24 70 17Z" fill="url(#kHr)"/><path d="M82 20 C97 25 103 45 99 67" stroke="rgba(255,255,255,.28)" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="73" cy="17.5" rx="4.4" ry="3.4" transform="rotate(-25 73 17.5)" style="fill:var(--khr,#ff7fae)"/></g></g>
      <g id="kHsSBraid" style="display:none"><g fill="url(#kHr)"><ellipse cx="88" cy="48" rx="6.6" ry="5.2" transform="rotate(-20 88 48)"/><ellipse cx="90" cy="58" rx="6.6" ry="5.2" transform="rotate(20 90 58)"/><ellipse cx="92" cy="68" rx="6.6" ry="5.2" transform="rotate(-20 92 68)"/><ellipse cx="92" cy="78" rx="6.6" ry="5.2" transform="rotate(20 92 78)"/><ellipse cx="91" cy="88" rx="6.6" ry="5.2" transform="rotate(-20 91 88)"/><ellipse cx="92" cy="98" rx="6.6" ry="5.2" transform="rotate(20 92 98)"/></g><ellipse cx="92" cy="107" rx="4.6" ry="3.2" style="fill:var(--khr,#ff7fae)"/></g>
      <g id="kHsCBraid" style="display:none"><path d="M29 52 C25 14 95 14 91 52" fill="none" stroke="url(#kHr)" stroke-width="9" stroke-linecap="round"/><path d="M31 48 C28 20 92 20 89 48" fill="none" stroke="rgba(0,0,0,.16)" stroke-width="7" stroke-dasharray="1.6 4.2"/></g>
      <g id="kHsPuffs" style="display:none"><circle cx="29" cy="24" r="14" fill="url(#kHr)"/><circle cx="91" cy="24" r="14" fill="url(#kHr)"/><path d="M21 18 Q28 11 36 15 M84 15 Q92 11 99 18" stroke="rgba(255,255,255,.3)" stroke-width="1.8" fill="none" stroke-linecap="round"/><ellipse cx="37" cy="35" rx="3.6" ry="2.6" style="fill:var(--khr,#ff7fae)"/><ellipse cx="83" cy="35" rx="3.6" ry="2.6" style="fill:var(--khr,#ff7fae)"/></g>
      <g id="kHsHiPig" style="display:none"><path d="M44 14 C26 -2 6 14 12 46 C14 60 20 68 24 72 C22 56 26 40 34 30 C38 24 42 20 44 14Z" fill="url(#kHr)"/><g transform="translate(120,0) scale(-1,1)"><path d="M44 14 C26 -2 6 14 12 46 C14 60 20 68 24 72 C22 56 26 40 34 30 C38 24 42 20 44 14Z" fill="url(#kHr)"/></g><ellipse cx="44" cy="14.5" rx="4.4" ry="3.2" style="fill:var(--khr,#ff7fae)"/><ellipse cx="76" cy="14.5" rx="4.4" ry="3.2" style="fill:var(--khr,#ff7fae)"/></g>
      <g id="kHsHBun" style="display:none"><circle cx="37" cy="15" r="10" fill="url(#kHr)"/><circle cx="83" cy="15" r="10" fill="url(#kHr)"/><path transform="translate(37,15) scale(2.2)" d="M0 2 C-4 -1 -3 -4 0 -2.4 C3 -4 4 -1 0 2Z" style="fill:var(--khr,#ff7fae)"/><path transform="translate(83,15) scale(2.2)" d="M0 2 C-4 -1 -3 -4 0 -2.4 C3 -4 4 -1 0 2Z" style="fill:var(--khr,#ff7fae)"/></g>
      <g id="kHsBowL" style="display:none"><path d="M60 14 C44 -2 34 14 44 22 C52 28 58 20 60 14Z M60 14 C76 -2 86 14 76 22 C68 28 62 20 60 14Z" style="fill:var(--khr,#ff7fae)"/><circle cx="60" cy="15" r="4.2" style="fill:var(--khr,#ff7fae);filter:brightness(.82)"/></g>
      <g id="kHsCurl" style="display:none"><g fill="url(#kHr)"><circle cx="25" cy="42" r="9"/><circle cx="19" cy="55" r="9.5"/><circle cx="21" cy="69" r="9"/><circle cx="27" cy="82" r="8.4"/><circle cx="95" cy="42" r="9"/><circle cx="101" cy="55" r="9.5"/><circle cx="99" cy="69" r="9"/><circle cx="93" cy="82" r="8.4"/><circle cx="34" cy="22" r="9"/><circle cx="47" cy="14" r="9"/><circle cx="60" cy="11" r="9"/><circle cx="73" cy="14" r="9"/><circle cx="86" cy="22" r="9"/></g><g fill="rgba(255,255,255,.22)"><circle cx="22" cy="52" r="2.4"/><circle cx="98" cy="52" r="2.4"/><circle cx="50" cy="12" r="2.4"/><circle cx="72" cy="12" r="2.4"/></g></g>
      <g id="kHsHalf" style="display:none"><path d="M27 48 C17 66 19 92 30 106 Q42 112 52 104 L68 104 Q78 112 90 106 C101 92 103 66 93 48Z" fill="url(#kHr)"/><path d="M24 70 Q26 94 33 105 M96 70 Q94 94 87 105" stroke="rgba(255,255,255,.2)" stroke-width="2" fill="none"/><ellipse cx="60" cy="11" rx="9" ry="6.5" fill="url(#kHr)"/><path d="M50 13 Q60 3 70 13 Q60 21 50 13Z" style="fill:var(--khr,#ff7fae)"/><circle cx="60" cy="13" r="2.2" fill="#fff" opacity=".85"/></g>
      <ellipse cx="60" cy="46" rx="32" ry="31" fill="url(#kHr)"/>
      <ellipse cx="60" cy="74" rx="6.8" ry="4.6" fill="url(#kSk)"/>
      <circle cx="31.6" cy="52.5" r="4.4" fill="url(#kSk)"/><circle cx="88.4" cy="52.5" r="4.4" fill="url(#kSk)"/>
      <circle cx="31.6" cy="52.5" r="2" fill="#f2a58c" opacity=".55"/><circle cx="88.4" cy="52.5" r="2" fill="#f2a58c" opacity=".55"/>
      <circle cx="31.2" cy="57.4" r="1.5" fill="#f4d79f"/><circle cx="88.8" cy="57.4" r="1.5" fill="#f4d79f"/>
      <ellipse cx="60" cy="48" rx="28.6" ry="28" fill="url(#kSk)"/>
      <ellipse cx="60" cy="60" rx="20" ry="12" fill="#ffc9ae" opacity=".18"/>
      <g id="kFt">
        <ellipse cx="38.5" cy="59" rx="6.4" ry="4.2" fill="#ff8fb0" opacity=".45"/><ellipse cx="81.5" cy="59" rx="6.4" ry="4.2" fill="#ff8fb0" opacity=".45"/>
        <g id="kBls" opacity="0"><ellipse cx="38.5" cy="59" rx="8.5" ry="6" fill="#ff4f86" opacity=".55"/><ellipse cx="81.5" cy="59" rx="8.5" ry="6" fill="#ff4f86" opacity=".55"/></g>
        <g fill="#e7a98a" opacity=".5"><circle cx="54.5" cy="55.2" r=".75"/><circle cx="57" cy="53.8" r=".7"/><circle cx="65.5" cy="55.2" r=".75"/><circle cx="63" cy="53.8" r=".7"/></g>
        <path d="M58.3 56.6 Q60 58.6 61.7 56.6" fill="none" stroke="#e29a7e" stroke-width="1.35" stroke-linecap="round"/><ellipse cx="59.3" cy="55.4" rx="1.1" ry=".7" fill="#fff" opacity=".5"/>
      </g>
      <g id="kMk"></g>
      <g id="kBrL" transform="translate(47,40)"><path d="M-6.8 1.2 Q-1 -3.4 6.6 .2" fill="none" stroke="#7a4a2a" stroke-width="1.6" stroke-linecap="round"/></g>
      <g id="kBrR" transform="translate(73,40)"><path d="M-6.6 .2 Q1 -3.4 6.8 1.2" fill="none" stroke="#7a4a2a" stroke-width="1.6" stroke-linecap="round"/></g>
      <g id="kEL" transform="translate(47,50)"><ellipse rx="5.7" ry="6.9" fill="#fff"/><ellipse cx="0" cy=".7" rx="4.6" ry="6" fill="url(#kIr)"/><ellipse cx="0" cy=".9" rx="2.3" ry="3.3" fill="#1b0d07"/><circle cx="-1.9" cy="-2.3" r="1.9" fill="#fff"/><circle cx="1.6" cy="2.4" r=".9" fill="#fff" opacity=".85"/><path d="M-6.5 -2.2 Q-5.6 -8.6 .4 -8.4 Q5 -8.3 6.4 -3" fill="none" stroke="#2a140b" stroke-width="1.9" stroke-linecap="round"/><path d="M-6.4 -3.4 L-9.2 -5.6 M-6.8 -.8 L-9.6 -1.8" stroke="#2a140b" stroke-width="1.15" stroke-linecap="round"/></g>
      <g id="kER" transform="translate(73,50)"><ellipse rx="5.7" ry="6.9" fill="#fff"/><ellipse cx="0" cy=".7" rx="4.6" ry="6" fill="url(#kIr)"/><ellipse cx="0" cy=".9" rx="2.3" ry="3.3" fill="#1b0d07"/><circle cx="-1.9" cy="-2.3" r="1.9" fill="#fff"/><circle cx="1.6" cy="2.4" r=".9" fill="#fff" opacity=".85"/><path d="M6.5 -2.2 Q5.6 -8.6 -.4 -8.4 Q-5 -8.3 -6.4 -3" fill="none" stroke="#2a140b" stroke-width="1.9" stroke-linecap="round"/><path d="M6.4 -3.4 L9.2 -5.6 M6.8 -.8 L9.6 -1.8" stroke="#2a140b" stroke-width="1.15" stroke-linecap="round"/></g>
      <path id="kMo" d="M54 61 Q60 66 66 61" fill="none" stroke="#c4577c" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse id="kTg" cx="60" cy="66" rx="3.2" ry="2" fill="#ff8fa8" opacity="0"/>
      <path d="M30 49 C25 23 44 13 60 14 C77 13 95 24 90 49 C87.5 39 81 32.5 73.5 30.5 C68.5 29.5 63.5 31 60 33.5 C54 27.5 44 29.5 38 36 C33 39.5 30.8 43.5 30 49Z" fill="url(#kHr)"/>
      <path d="M41 23.5 Q53 16 67 19.5" stroke="#fff" opacity=".38" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M36 38 Q44 30 54 31.5 M64 32 Q74 29.5 83 38" stroke="rgba(0,0,0,.2)" stroke-width="1.3" fill="none" stroke-linecap="round"/>
      <g id="kHx"></g>
      <g id="kAc"></g>
      <g id="kCrown" style="display:none"></g>
      <g id="kHalo"></g>
    </g>
    <g class="kz"><text x="86" y="28">z</text><text x="92" y="20">Z</text><text x="98" y="12">z</text></g>
  </g>
</svg>`;

  const root = document.createElement('div'); root.id = 'kid'; root.setAttribute('aria-hidden', 'true');
  root.innerHTML = `<div class="k-bub" id="kBub"></div>${SVG}<div class="k-hit" id="kHit"></div><div class="k-toy" id="kToy"></div>`;
  document.body.appendChild(root);
  const fxL = document.createElement('div'); fxL.id = 'kidFx'; document.body.appendChild(fxL);
  const $s = id => root.querySelector('#' + id);
  const P = {}; ['kAll', 'kWL', 'kWR', 'kLL', 'kLR', 'kAL', 'kAR', 'kHead', 'kBody', 'kEL', 'kER', 'kBrL', 'kBrR', 'kMo', 'kTg', 'kSh', 'kHalo', 'kCrown', 'kSvg', 'kBub', 'kHit', 'kHx', 'kBls', 'kToy', 'kKL', 'kKR', 'kHbk', 'kHpL', 'kHpR', 'kHbL', 'kHbR', 'kHpy', 'kFt', 'kDx'].forEach(i => P[i] = $s(i));
  const setT = (el, s) => el.setAttribute('transform', s);

  /* ---------- الصوت: تركيب صوت طفل + أصوات حقيقية ---------- */
  let AC = null, MG = null, NB = null;
  function ac() {
    if (!AC) {
      try {
        AC = new (window.AudioContext || window.webkitAudioContext)();
        const comp = AC.createDynamicsCompressor(); MG = AC.createGain(); MG.gain.value = 1; MG.connect(comp); comp.connect(AC.destination);
        NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      } catch (e) { AC = null; return null; }
    }
    if (AC.state === 'suspended') AC.resume().catch(() => { });
    return AC;
  }
  const VOW = {
    a: [[960, 8, 1], [1900, 9, .55], [3300, 10, .22]], e: [[640, 8, 1], [2450, 9, .5], [3400, 10, .22]],
    i: [[390, 8, 1], [3000, 9, .45], [3700, 10, .2]], o: [[570, 8, 1], [1050, 9, .55], [3200, 10, .14]], u: [[410, 8, 1], [920, 9, .4], [3000, 10, .1]]
  };
  const volK = () => clamp(KD.vol, 0, 1) * (typeof AUD !== 'undefined' && !AUD.paused ? .55 : 1);
  function noise(t0, dur, vol, fq, q) {
    const c = AC; if (!c || vol <= 0) return;
    const s = c.createBufferSource(); s.buffer = NB; s.loop = true;
    const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fq; b.Q.value = q || 1.2;
    const g = c.createGain(); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(.012, dur / 2)); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    s.connect(b); b.connect(g); g.connect(MG); s.start(t0); s.stop(t0 + dur + .03);
  }
  function vc(o) {
    const c = ac(); if (!c) return;
    const t0 = c.currentTime + (o.t || 0) + .02, dur = o.dur || .2, vol = (o.vol ?? .4) * volK();
    const src = c.createOscillator(); src.type = 'sawtooth'; src.frequency.setValueAtTime(o.f0, t0);
    if (o.f1) src.frequency.exponentialRampToValueAtTime(o.f1, t0 + dur);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = rnd(5, 6.6); lg.gain.value = o.f0 * (o.vib ?? .022); lfo.connect(lg); lg.connect(src.frequency);
    const mix = c.createGain(); mix.gain.value = 5; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5600;
    VOW[o.v || 'a'].forEach(([f, q, g]) => { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f * (o.fs || 1); b.Q.value = q; const gg = c.createGain(); gg.gain.value = g; src.connect(b); b.connect(gg); gg.connect(mix); });
    const env = c.createGain(), atk = o.atk ?? .014;
    env.gain.setValueAtTime(.0001, t0); env.gain.exponentialRampToValueAtTime(Math.max(vol, .0002), t0 + atk);
    env.gain.setValueAtTime(Math.max(vol, .0002), t0 + Math.max(atk, dur * .5)); env.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    mix.connect(lp); lp.connect(env); env.connect(MG);
    src.start(t0); lfo.start(t0); src.stop(t0 + dur + .05); lfo.stop(t0 + dur + .05);
    if (o.br) noise(t0, Math.min(dur, .09), o.br * vol, 3400, 1);
  }
  const SND = {
    giggle() { const n = 5 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) vc({ t: i * .118, f0: 600 + 80 * Math.sin(i / n * 3.14) + rnd(-12, 12), f1: 520 + 60 * Math.sin(i / n * 3.14), dur: .088, v: i % 2 ? 'e' : 'a', vol: .36 * (1 - i * .05), br: .55, atk: .008 }); return n * .118; },
    laugh() { const n = 8; for (let i = 0; i < n; i++) vc({ t: i * .14, f0: 540 + 60 * Math.sin(i / n * 3.14), f1: 470, dur: .12, v: 'a', vol: .4 * (1 - i * .06), br: .5, atk: .01, vib: .035 }); return n * .14; },
    coo() { vc({ f0: 470, f1: 740, dur: .3, v: 'a', vol: .36, vib: .03 }); vc({ t: .3, f0: 740, f1: 520, dur: .38, v: 'a', vol: .34, vib: .035 }); return .7; },
    wow() { vc({ f0: 430, f1: 860, dur: .36, v: 'o', vol: .38, vib: .03 }); vc({ t: .34, f0: 860, f1: 700, dur: .22, v: 'a', vol: .3 }); return .6; },
    yay() { vc({ f0: 640, f1: 720, dur: .1, v: 'i', vol: .34, br: .3 }); vc({ t: .1, f0: 720, f1: 980, dur: .34, v: 'a', vol: .4, vib: .04 }); vc({ t: .46, f0: 980, f1: 760, dur: .2, v: 'a', vol: .3 }); return .7; },
    hmm() { vc({ f0: 430, f1: 540, dur: .22, v: 'u', vol: .3 }); vc({ t: .24, f0: 540, f1: 480, dur: .2, v: 'e', vol: .28 }); return .5; },
    gasp() { noise(AC ? AC.currentTime + .02 : 0, .22, .18 * volK(), 2200, .8); vc({ t: .1, f0: 560, f1: 760, dur: .18, v: 'a', vol: .28 }); return .35; },
    kiss() { const c = ac(); if (!c) return .3; const t0 = c.currentTime + .03; noise(t0, .06, .35 * volK(), 1800, 3); const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(1100, t0 + .05); o.frequency.exponentialRampToValueAtTime(320, t0 + .12); g.gain.setValueAtTime(.0001, t0 + .05); g.gain.exponentialRampToValueAtTime(.3 * volK(), t0 + .06); g.gain.exponentialRampToValueAtTime(.0001, t0 + .15); o.connect(g); g.connect(MG); o.start(t0 + .05); o.stop(t0 + .17); return .3; },
    yawn() { vc({ f0: 560, f1: 380, dur: .9, v: 'a', vol: .26, br: .5, atk: .25, vib: .02 }); return .9; },
    hum() { [523, 587, 659, 784, 659, 587, 523].forEach((f, i) => vc({ t: i * .34, f0: f, f1: f * 1.01, dur: .3, v: 'o', vol: .22, vib: .03, atk: .04 })); return 2.4; },
    mama() { vc({ f0: 520, f1: 600, dur: .22, v: 'a', vol: .42, vib: .03, br: .3 }); vc({ t: .3, f0: 600, f1: 470, dur: .42, v: 'a', vol: .4, vib: .04 }); return .8; },
    baba() { vc({ f0: 470, f1: 540, dur: .2, v: 'a', vol: .42, br: .9 }); vc({ t: .28, f0: 540, f1: 430, dur: .4, v: 'a', vol: .4, vib: .04, br: .5 }); return .8; },
    cry() { for (let i = 0; i < 4; i++) vc({ t: i * .6, f0: 640 - i * 20, f1: 470, dur: .5, v: 'a', vol: .42, vib: .09, atk: .05, br: .2 }); return 2.4; },
    yum() { vc({ f0: 500, f1: 600, dur: .18, v: 'u', vol: .3 }); vc({ t: .25, f0: 560, f1: 660, dur: .2, v: 'a', vol: .34, br: .4 }); return .6; },
    laLa() { [659, 784, 880, 784].forEach((f, i) => vc({ t: i * .22, f0: f, f1: f, dur: .2, v: 'a', vol: .26, vib: .035 })); return .9; }
  };
  // أصوات حقيقية (رفع/تسجيل) تُحفظ على الجهاز
  let REAL = [];
  const kdb = () => new Promise((res, rej) => { const r = indexedDB.open('lna-kid', 1); r.onupgradeneeded = () => r.result.createObjectStore('v', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const kall = async () => { const db = await kdb(); return new Promise((res, rej) => { const q = db.transaction('v').objectStore('v').getAll(); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); };
  const kput = async o => { const db = await kdb(); return new Promise((res, rej) => { const t = db.transaction('v', 'readwrite'); t.objectStore('v').put(o); t.oncomplete = res; t.onerror = () => rej(t.error); }); };
  const kclear = async () => { const db = await kdb(); return new Promise((res, rej) => { const t = db.transaction('v', 'readwrite'); t.objectStore('v').clear(); t.oncomplete = res; t.onerror = () => rej(t.error); }); };
  async function loadReal() { try { REAL.forEach(r => URL.revokeObjectURL(r.u)); const a = await kall(); REAL = a.map(x => ({ id: x.id, u: URL.createObjectURL(x.blob) })); } catch (e) { REAL = []; } }
  let talkUntil = 0;
  // لا أصوات مصنّعة بالكود: الأصوات (ضحك، بكاء، ماما…) يولّدها Gemini مرة وحدة وتنحفظ بالجهاز
  const VOC = { giggle: ['هيهيهيهي', 'هيهي هيهي هيهي'], laugh: ['هههههههه', 'هاهاهاها هههه'], cry: ['ءااا ءااا ءاااا'], yawn: ['آآآآه'], mama: ['ماما!', 'ماااما'], baba: ['بابا!', 'باااابا'], yay: ['يااااي!'], yum: ['ممممم يمي!'], kiss: ['مووواح!'], coo: ['أوو أووو'], hmm: ['همممم؟'], wow: ['وااااو!'], hum: ['ممم ممم ممم'], laLa: ['لا لا لا لا لا'], meow: ['مياو'], woof: ['هوو هوو'], gasp: ['آه!'] };
  let lastSayT = 0, lastUserAct = 0, lastAmb = 0, lastAmbSnd = 0, forceSay = 0;
  ['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { lastUserAct = Date.now(); }, true));
  const sayNow = (t, ms) => { forceSay = 1; try { say(t, ms); } finally { forceSay = 0; } };
  function snd(kind) {
    if (!KD.snd || PEND) return 0;
    if (!forceSay && !['mama', 'cry'].includes(kind) && Date.now() - lastUserAct > 6000) { if (Date.now() - lastAmbSnd < 60000 || sqNow || SQ.length) return 0; lastAmbSnd = Date.now(); }
    if (REAL.length && !sqNow && !SQ.length && Math.random() < KD.mix && !['kiss', 'gasp', 'cry', 'yum'].includes(kind)) {
      try { const a = new Audio(pick(REAL).u); a.volume = clamp(KD.vol, 0, 1) * (typeof AUD !== 'undefined' && !AUD.paused ? .6 : 1); a.play().catch(() => { }); talkUntil = performance.now() + 1500; return 1.5; } catch (e) { }
    }
    const v = VOC[kind]; if (v) { const t0 = performance.now(); setTimeout(() => { if (Math.abs(lastSayT - t0) > 700 && performance.now() - lastSayT > 700) kSpeak(pick(v), true); }, 260); }
    return 0;
  }

  /* ---------- الحالة ---------- */
  const K = { x: -300, y: -300, hop: 0, face: 1, sit: 0, fly: 0, sleep: 0, dance: 0, phase: 0, walk: 0, moving: '', want: { sit: 0, sleep: 0 }, blinkT: 0, nextBlink: 2, lookX: 0, lookY: 0, mood: 'happy', emote: null, vis: false, drag: false, perch: null, squash: 0, ks: 1, view: 'home', lastAct: Date.now(), taps: [], tapT: 0 };
  let PEND = null, MIS = null, lastAsk = 0, bedOff = false, M = null, TOK = 0, last = performance.now(), ptr = { x: innerWidth / 2, y: innerHeight / 2, t: 0 };
  const alive = tk => tk === TOK;
  const W = (tk, ms) => wait(ms).then(() => alive(tk));
  const SPEED = { walk: 100, run: 220, fly: 300, jump: 160, fall: 700 };

  function moveTo(px, py, kind = 'walk', o = {}) {
    cancelMove();
    return new Promise(res => {
      const dx = px - K.x, dy = py - K.y, dist = Math.hypot(dx, dy);
      if (Math.abs(dx) > 8) K.face = dx > 0 ? 1 : -1;
      const dur = reduced.matches ? 60 : clamp(dist / SPEED[kind] * 1000, kind === 'fall' ? 380 : 400, kind === 'fall' ? 2800 : 16000);
      M = { x0: K.x, y0: K.y, x1: px, y1: py, t0: performance.now(), dur, kind, arc: o.arc ?? (kind === 'jump' ? clamp(dist * .22, 24, 70) : kind === 'fly' ? 10 : 0), ease: kind === 'fly' ? 'io' : kind === 'fall' ? 'in' : 'lin', res };
      K.moving = kind; K.want.sit = 0; K.perch = null;
    });
  }
  function cancelMove() { if (M) { const r = M.res; M = null; K.moving = ''; r && r(false); } }
  const MV = (tk, x, y, kind, o) => moveTo(x, y, kind, o).then(ok => ok && alive(tk));

  /* ---------- صوت عسل الواقعي (Gemini TTS مخزَّن محلياً) ---------- */
  const KV = { ch: Promise.resolve(), busy: false, cur: null, q: [], pq: [], playing: false, gap: 2000, last: 0, err: '', status: 0, retry: 20000 };
  const kvOpen = () => new Promise((res, rej) => { const r = indexedDB.open('lna-kvoice', 2); r.onupgradeneeded = () => { for (const n of ['v', 'l']) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const kvGet = async k => { try { const d = await kvOpen(); return await new Promise(res => { const q = d.transaction('v').objectStore('v').get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }); } catch (e) { return null; } };
  const kvPut = async (k, v) => { try { const d = await kvOpen(); d.transaction('v', 'readwrite').objectStore('v').put(v, k); } catch (e) { } };
  const KVMSG = { 429: 'تجاوزتم حد المفتاح (طلبات كثيرة بالدقيقة أو الحصة اليومية)، تنتظر قليلاً وتكمل', 400: 'المفتاح غير صالح أو ما يدعم الصوت', 401: 'المفتاح غير صالح', 403: 'المفتاح ما عنده صلاحية للصوت', 404: 'موديل الصوت غير متاح لهذا المفتاح', 0: 'ما في اتصال بالإنترنت' };
  async function kvFetch(clean, vn, voc, n = 0) {
    const prompt = voc ? 'Make this sound exactly as a cheerful little three-year-old girl would make it, naturally, expressively and in a high child voice: ' + clean : KID_STYLE + clean;
    KV.status = 0; KV.retry = 20000;
    for (const model of TTS_MODELS) {
      let key = '';
      try {
        key = window.kidKey(); const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 20000);
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: vn } } } } })
        });
        clearTimeout(to); KV.status = res.status; (window.KST = window.KST || {})[key] = res.status;
        if (res.status === 429) { const ra = parseFloat(res.headers.get('retry-after')); KV.retry = ra > 0 ? Math.min(60000, ra * 1000) : 20000; KV.err = KVMSG[429]; window.kidKeyBad(key, KV.retry); if (n < 3 && window.kidKeyOK()) return kvFetch(clean, vn, voc, n + 1); return null; }
        if (!res.ok) { KV.err = KVMSG[res.status] || ('خطأ ' + res.status); if ([401, 403].includes(res.status)) { window.kidKeyBad(key, 6e5);  } continue; }
        const data = await res.json().catch(() => ({})), part = (((data.candidates || [])[0] || {}).content?.parts || []).find(p => p.inlineData);
        if (part) { KV.err = ''; return part.inlineData.data; } KV.err = 'ما رجع صوت من الموديل'; window.KST[key] = 'بدون صوت';
      } catch (e) { KV.status = 0; if (key) (window.KST = window.KST || {})[key] = 'انقطع'; KV.err = navigator.onLine ? 'انقطع الطلب (بطء الشبكة)' : KVMSG[0]; }
    }
    return null;
  }
  // تشغيل متتابع: كل جملة تكمل قبل ما تبدأ اللي بعدها (بدون قطع)
  function kvDecode(b64) { const bin = atob(b64), n = bin.length >> 1, f = new Float32Array(n); for (let i = 0; i < n; i++) { let v = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); if (v & 0x8000) v -= 0x10000; f[i] = v / 32768; } return f; }
  // ===== طابور واحد للنص والصوت: النص ما يظهر إلا مع صوته =====
  const SQ = []; let sqRun = false, sqNow = null;
  const sqCap = t => { t = String(t).replace(/\s+/g, ' ').trim(); const M = 46 + Math.min(24, Math.floor((KD.wTot || 0) / 8)); if (t.length <= M) return t; let o = ''; for (const p of (t.match(/[^،,.!؟?…]+[،,.!؟?…]*/g) || [t])) { const q = p.trim(); if (o && (o + ' ' + q).length > M) break; o = o ? o + ' ' + q : q; } if (o.length > M) { o = o.slice(0, M); const i = o.lastIndexOf(' '); if (i > 12) o = o.slice(0, i); } return o; };
  function kvPlayB64(b64, rate) {
    return new Promise(res => {
      try {
        const f = kvDecode(b64), A = actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (A.state === 'suspended') A.resume().catch(() => { });
        const buf = A.createBuffer(1, f.length, 24000); buf.getChannelData(0).set(f);
        const src = A.createBufferSource(); src.buffer = buf; src.playbackRate.value = (KD.vrate || 1.14) * (rate || 1);
        const g = A.createGain(); g.gain.value = clamp(KD.vol == null ? 1 : KD.vol, 0, 1); src.connect(g); g.connect(A.destination);
        const dur = buf.duration / src.playbackRate.value; KV.cur = src; let done = 0; const fin = () => { if (!done) { done = 1; KV.cur = null; res(); } };
        src.onended = fin; src.start(); talkUntil = performance.now() + dur * 1000; setTimeout(fin, dur * 1000 + 1500);
      } catch (e) { res(); }
    });
  }
  const KW = { q: [], run: 0 };
  function kvSched(it) { return new Promise(res => { KW.q.push({ it, res }); kvPump2(); }); }
  function kvPump2() {
    const max = Math.max(1, Math.min(4, KEYS().filter(k => (KCOOL[k] || 0) < Date.now()).length));
    while (KW.run < max && KW.q.length) { const { it, res } = KW.q.shift(); KW.run++; (it.drop ? Promise.resolve(null) : kvGen(it)).catch(() => null).then(v => { KW.run--; res(v); kvPump2(); }); }
  }
  // توليد صوت جملة بالخلفية: يعيد المحاولة مع حد المفتاح، ويحفظ الصوت بالجهاز
  async function kvGen(it) {
    const c = await kvGet(it.key); if (c) return c;
    if (!navigator.onLine) { KV.err = KVMSG[0]; return null; }
    const day = new Date().toDateString(); if (KD.kvDay !== day) { KD.kvDay = day; KD.kvN = 0; } if ((KD.kvN || 0) >= 800) { KV.err = 'وصلتم الحد اليومي للصوت (٨٠٠)'; return null; }
    for (let k = 0; k < 3; k++) {
      const w = KV.gap / Math.max(1, KW.run) - (Date.now() - KV.last); if (w > 0) await wait(w);
      KV.last = Date.now(); KD.kvN = (KD.kvN || 0) + 1; const b = await kvFetch(it.clean, it.vn, it.voc);
      if (b) { kvPut(it.key, b); KV.gap = Math.max(KEYS().length > 1 ? 900 : 1500, KV.gap * .85); return b; }
      if (KV.status === 429) { KV.gap = Math.min(30000, KV.gap * 2); await wait(Math.min(KV.retry, 20000)); } else if ([400, 401, 403, 404].includes(KV.status)) return null;
    }
    return null;
  }
  // جملة جاهزة (صوتها محفوظ): صياغة ثانية لنفس المعنى، ثم الأصل، ثم أي جملة قصيرة محفوظة
  async function kvReady(seed, vn) {
    const has = async t => { const c = cleanForSpeech(t); return c.length > 1 && (await kvGet(vn + '|' + c)) ? t : null; };
    for (const t of [...(KL.mem[seed] || []).slice().sort(() => Math.random() - .5), seed]) { const r = await has(t); if (r) return r; }
    try {
      const d = await kvOpen(), ks = await new Promise(res => { const q = d.transaction('v').objectStore('v').getAllKeys(); q.onsuccess = () => res(q.result); q.onerror = () => res([]); }), pre = vn + '|';
      const c = ks.filter(k => typeof k === 'string' && k.startsWith(pre) && k.length < pre.length + 34 && !k.includes('تجربة')); if (c.length) return c[Math.floor(Math.random() * c.length)].slice(pre.length);
    } catch (e) { }
    return null;
  }
  // صوت احتياطي من المتصفح لو ما جهز صوتها بعد (حتى ما يكون في كلام بلا صوت)
  function ttsFallback(t) {
    return new Promise(res => {
      try {
        const ss = window.speechSynthesis; if (!ss || KD.voice === false || !KD.snd) { res(false); return; }
        const c = cleanForSpeech(t); if (!c) { res(false); return; }
        const u = new SpeechSynthesisUtterance(c); u.lang = 'ar-SA'; u.pitch = 1.9; u.rate = 1.0; u.volume = clamp(KD.vol == null ? 1 : KD.vol, 0, 1);
        const v = (ss.getVoices() || []).find(x => /^ar/i.test(x.lang)); if (v) u.voice = v;
        talkUntil = performance.now() + Math.max(1200, c.length * 90); let d = 0; const f = () => { if (!d) { d = 1; res(true); } };
        u.onend = f; u.onerror = f; setTimeout(f, 7000); ss.cancel(); ss.speak(u);
      } catch (e) { res(false); }
    });
  }
  async function sqPlay() {
    if (sqRun) return; sqRun = true;
    try {
      while (SQ.length) {
        const it = SQ.shift(); sqNow = it;
        if (it.drop || !K.vis || Date.now() - it.t > 60000) { it.drop = 1; continue; }
        let b64 = await kvGet(it.key), txt = it.text;
        if (!b64) b64 = await Promise.race([it.p, wait(it.w || 2200).then(() => null)]);
        if (!b64 && !it.voc) { const alt = await kvReady(it.seed, it.vn); if (alt) { b64 = await kvGet(it.vn + '|' + cleanForSpeech(alt)); if (b64) txt = alt; } }
        if (!K.vis) continue;
        if (!b64) { if (it.voc) continue; showBub(txt, 6000); learnWords(txt); await ttsFallback(txt); await wait(300); continue; }
        showBub(txt); learnWords(txt); if (!it.voc) repAdd('l'); await kvPlayB64(b64, it.rate); await wait(it.rate ? 120 : 350);
        clearTimeout(bubT); bubT = setTimeout(() => P.kBub.classList.remove('on'), SQ.length ? 300 : 1100);
      }
    } catch (e) { } finally { sqRun = false; sqNow = null; }
  }
  let singRate = 0;
  async function kSpeak(text, voc, seed, w) {
    try {
      if (KD.voice === false || !KD.snd || !K.vis) return;
      text = sqCap(text); const clean = cleanForSpeech(text); if (clean.length < 2 || !/\p{L}/u.test(clean)) return;
      if (voc && (sqNow || SQ.length)) return;
      const vn = KD.vname || 'Leda', key = (voc ? 'v|' : '') + vn + '|' + clean;
      if (SQ.some(x => x.key === key) || (sqNow && sqNow.key === key)) return;
      while (SQ.length >= 8) SQ.shift().drop = 1;
      const it = { key, clean, vn, voc, text, seed: seed || text, rate: singRate || 0, w: w || 2200, t: Date.now(), drop: 0 };
      it.p = kvSched(it);
      SQ.push(it); sqPlay();
    } catch (e) { }
  }
  async function kvTest() {
    toast('🔊 أجرّب صوتها…'); const clean = 'مرحبا ماما، هذي تجربة ' + (Date.now() % 1000), vn = KD.vname || 'Leda';
    const b64 = await kvFetch(clean, vn, false);
    if (b64) { kvPlayB64(b64); toast('✅ الصوت يشتغل'); } else toast('❌ ' + (KV.err || 'فشل الصوت')); kvStats();
  }
  const kvUnlock = () => { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume().catch(() => { }); const b = actx.createBuffer(1, 1, 22050), x = actx.createBufferSource(); x.buffer = b; x.connect(actx.destination); x.start(0); } catch (e) { } };
  ['pointerdown', 'touchstart', 'keydown', 'click'].forEach(ev => document.addEventListener(ev, kvUnlock, { passive: true }));
  setInterval(kvStats, 4000);
  // ===== حفظ واستيراد الكلام والصوت (ملف g.m.asl) =====
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { }
  async function kvStats() {
    if (!document.getElementById('ksMem')) return;
    try { const d = await kvOpen(), cnt = n => new Promise(r => { const q = d.transaction(n).objectStore(n).count(); q.onsuccess = () => r(q.result); q.onerror = () => r(0); }); const [x, y] = await Promise.all([cnt('v'), cnt('l')]); const el = document.getElementById('ksMem'); if (el) el.textContent = x + ' صوت محفوظ · ' + y + ' موقف جمل'; const er = document.getElementById('ksVErr'); if (er) er.textContent = (KV.err ? '⚠️ ' + KV.err : (SQ.length ? 'جاري توليد ' + SQ.length + ' صوت…' : '')) + ' | مفاتيح: ' + KEYS().map(k => '…' + k.slice(-4) + ((KCOOL[k] || 0) > Date.now() ? ' ⏳' : (window.KST || {})[k] === 200 ? ' ✅' : (window.KST || {})[k] == null ? ' ·' : ' ⚠️' + window.KST[k])).join('  '); } catch (e) { }
  }
  async function kvDump() {
    const d = await kvOpen(), all = n => new Promise(res => { const out = {}, rq = d.transaction(n).objectStore(n).openCursor(); rq.onsuccess = () => { const c = rq.result; if (c) { out[c.key] = c.value; c.continue(); } else res(out); }; rq.onerror = () => res(out); });
    return { app: 'g.m.asl', v: 1, at: Date.now(), voices: await all('v'), lines: await all('l'), taste: KD.taste || {}, art: KD.art || [], words: KD.words || {}, wTot: KD.wTot || 0, songs: KD.songs || [], heard: KD.heard || {}, vname: KD.vname || 'Leda' };
  }
  async function kvExport() {
    const txt = JSON.stringify(await kvDump()); let blob;
    if (window.CompressionStream) blob = await new Response(new Blob([txt]).stream().pipeThrough(new CompressionStream('gzip'))).blob(); else blob = new Blob([txt]);
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'g.m.asl'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    toast('تم حفظ نسخة الكلام والصوت: g.m.asl 💾');
  }
  async function kvImport(file) {
    const buf = new Uint8Array(await file.arrayBuffer()); let txt;
    if (buf[0] === 0x1f && buf[1] === 0x8b) { if (!window.DecompressionStream) throw new Error('nogz'); txt = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); } else txt = new TextDecoder().decode(buf);
    const o = JSON.parse(txt); if (!o || o.app !== 'g.m.asl') throw new Error('bad');
    let nv = 0, nl = 0; const vnames = {}, sample = [];
    for (const [k, v] of Object.entries(o.voices || {})) { const nm = k.startsWith('v|') ? k.split('|')[1] : k.split('|')[0]; vnames[nm] = (vnames[nm] || 0) + 1; if (!(await kvGet(k))) { await kvPut(k, v); nv++; if (sample.length < 5) sample.push(k); } }
    for (const [k, v] of Object.entries(o.lines || {})) { const cur = (await lGet(k)) || [], m = [...new Set([...cur, ...(Array.isArray(v) ? v : [])])].slice(-8); if (m.length !== cur.length) { await lPut(k, m); nl++; } }
    KL.mem = {}; const T = KD.taste = KD.taste || { like: {}, dis: {}, art: {} }, O = o.taste || {};
    ['like', 'dis', 'art'].forEach(f => { T[f] = T[f] || {}; Object.entries(O[f] || {}).forEach(([k, v]) => { T[f][k] = Math.max(T[f][k] || 0, v); }); });
    if (!(KD.art || []).length && Array.isArray(o.art)) KD.art = o.art; { const W = KD.words = KD.words || {}, WL = KD.wl = KD.wl || []; Object.entries(o.words || {}).forEach(([w, c]) => { if (!W[w]) WL.push(w); W[w] = Math.max(W[w] || 0, c); }); while (WL.length > 400) delete W[WL.shift()]; KD.wTot = Math.max(KD.wTot || 0, o.wTot || 0, WL.length);
      const have = new Set((KD.songs = KD.songs || []).map(x => x.l.join('|'))); (o.songs || []).forEach(x => { if (x && Array.isArray(x.l) && !have.has(x.l.join('|'))) KD.songs.push(x); }); KD.songs = KD.songs.slice(-40);
      const H = KD.heard = KD.heard || {}; Object.entries(o.heard || {}).forEach(([k, c]) => { H[k] = Math.max(H[k] || 0, c); }); }
    saveK(); kvStats(); try { paintWords(); } catch (e) { } await wait(300);
    let ok = 0; for (const k of sample) if (await kvGet(k)) ok++;
    if (nv && sample.length && !ok) { toast('⚠️ الأصوات ما انحفظت: التخزين ما يشتغل بهذه النسخة أو المتصفح'); return; }
    const top = Object.entries(vnames).sort((a, b) => b[1] - a[1])[0], cur = KD.vname || 'Leda';
    toast('تم الاسترداد: ' + nv + ' صوت و' + nl + ' جملة و' + Object.keys(o.words || {}).length + ' كلمة ✅');
    if (top && top[0] !== cur && confirm('أصوات الملف بصوت «' + top[0] + '» وصوت عسل الحالي «' + cur + '». أبدّل لصوت الملف حتى تنطق منها؟')) { KD.vname = top[0]; saveK(); } try { paintEasel(); } catch (e) { }
  }

  /* ---------- كلام عسل من الذكاء الاصطناعي (يتعلم ويحفظ) ---------- */
  const KL = { busy: false, mem: {} };
  const lGet = async k => { try { const d = await kvOpen(); return await new Promise(res => { const q = d.transaction('l').objectStore('l').get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }); } catch (e) { return null; } };
  const lPut = async (k, v) => { try { const d = await kvOpen(); d.transaction('l', 'readwrite').objectStore('l').put(v, k); } catch (e) { } };
  const aiOK = t => KD.ai !== false && navigator.onLine && typeof t === 'string' && t.length >= 2 && t.length <= 48 && /[؀-ۿ]/.test(t) && !/[0-9٠-٩]/.test(t) && !/^(🗣️|💤)/.test(t) && !/«/.test(t) && !/الساعة/.test(t);
  function kLevel() { const st = KD.stage || 0; return st <= 1 ? 'عمرها سنتين تقريباً: تحچي كلمات قصيرة جداً ومتكسرة (مثل: ماما، بابا، ماي، أبي، لا)، وجملتها من كلمة إلى ثلاث كلمات' : st === 2 ? 'عمرها ثلاث سنين: تحچي جمل قصيرة وبسيطة' : 'عمرها أربع سنين: تحچي جمل بسيطة وذكية وتمزح'; }
  async function genLine(seed) {
    if (KL.busy || Date.now() < (KD.klOff || 0)) return null;
    const day = new Date().toDateString(); if (KD.klDay !== day) { KD.klDay = day; KD.klN = 0; } if ((KD.klN || 0) >= 160) return null;
    KL.busy = true; KD.klN = (KD.klN || 0) + 1;
    try {
      const h = new Date().getHours(), per = h < 5 ? 'ليل' : h < 12 ? 'صباح' : h < 16 ? 'ظهر' : h < 19 ? 'عصر' : 'مساء', nd = need();
      const st = [K.mood === 'cry' ? 'تبچي' : K.mood === 'sad' ? 'زعلانة' : 'مبسوطة', nd.h >= 1 ? 'جوعانة' : '', nd.s >= 1 ? 'نعسانة' : ''].filter(Boolean).join('، ');
      const rec = (typeof history_ !== 'undefined' ? history_ : []).slice(-3).map(m => (m.role === 'user' ? 'ماما: ' : 'بابا: ') + String(m.text || '').slice(0, 60)).join(' | ');
      const kPar = () => { try { const me = people.me() || {}; if (me.id === 'm1' || me.id === 'g1') return 'أمها «ماما» (غدير) وأبوها «بابا» (مصطفى).'; const role = g => g === 'f' ? 'ماما' : g === 'm' ? 'بابا' : 'الكبير'; let t = `من يلعب وياج هو «${role(me.gender)}» واسمه/ها ${me.name}.`; const pid = people.partnerId && people.partnerId(), pf = pid && (window.friends ? friends.list() : []).find(f => f.id === pid); if (pf) t += ` وشريكه/ها «${role(pf.gender)}» واسمه/ها ${pf.name}.`; return t; } catch (e) { return ''; } };
      const sys = `أنتِ «${KD.name}»، طفلة عراقية صغيرة لطيفة وشقية وحنونة، ${kLevel()}. ${kPar()} تحچين باللهجة العراقية البسيطة. ردّي بجملة واحدة فقط قصيرة (٢ إلى ٨ كلمات) مع إيموجي واحد، بدون شرح ولا علامات اقتباس.`;
      const usr = `المعنى المطلوب: «${seed}»\nالوقت: ${per}. حالتك: ${st}.${rec ? '\nآخر كلام بالبيت: ' + rec : ''}\nقوليه بطريقتك أنتِ، وبصياغة مختلفة عن الأصل.`;
      for (const model of CHAT_MODELS) {
        try {
          const key = window.kidKey(), ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 6500);
          const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: 'user', parts: [{ text: usr }] }], generationConfig: { temperature: 1, maxOutputTokens: 60 } }) });
          clearTimeout(to);
          if (res.status === 429) { window.kidKeyBad(key, 60000); if (!window.kidKeyOK()) { KD.klOff = Date.now() + 90000; saveK(); } return null; }
          if (!res.ok) continue;
          const j = await res.json().catch(() => ({})); let t = (((j.candidates || [])[0] || {}).content?.parts || []).map(p => p.text || '').join('').trim().replace(/^["«“]+|["»”]+$/g, '').split('\n')[0].trim();
          if (t && t.length <= 60 && /[؀-ۿ]/.test(t)) { const arr = KL.mem[seed] = (KL.mem[seed] || []); if (!arr.includes(t)) { arr.push(t); if (arr.length > 6) arr.shift(); lPut(seed, arr); } return t; }
        } catch (e) { }
      }
      return null;
    } finally { KL.busy = false; }
  }
  async function kLine(seed) {
    const key = seed.replace(/\s+/g, ' ').trim(); let arr = KL.mem[key];
    if (!arr) arr = KL.mem[key] = (await lGet(key)) || [];
    if ((KV.status === 429 && Date.now() - KV.last < 300000) || SQ.length > 3) return arr.length ? pick(arr) : null; // المفتاح مضغوط: لا نولّد صيغ جديدة
    if (arr.length >= 3 && Math.random() > .22) return pick(arr);
    const g = await Promise.race([genLine(key), wait(2400).then(() => null)]);
    if (g) return g; return arr.length ? pick(arr) : null;
  }
  let sayId = 0;
  let curBub = '';
  function bubExtend(t, ms) { if (curBub === t) { clearTimeout(bubT); bubT = setTimeout(() => P.kBub.classList.remove('on'), ms); } }
  function showBub(t, ms = 9000) { curBub = t; const b = P.kBub; b.textContent = t; b.classList.add('on'); clearTimeout(bubT); bubT = setTimeout(() => b.classList.remove('on'), ms); }
  // لا تكرر نفس الجملة خلال خمس دقائق (إلا لو طلبنا ذلك: غناء، دروس)
  const RECENT = [];
  function freshLine(t) {
    const n = cleanForSpeech(t).replace(/\s+/g, ' ').trim(), now = Date.now(); if (!n) return true;
    while (RECENT.length && now - RECENT[0].t > 3e5) RECENT.shift();
    if (RECENT.some(x => x.n === n)) return false; RECENT.push({ n, t: now }); if (RECENT.length > 16) RECENT.shift(); return true;
  }
  function sayShow(t, ms, seed, w, again) { t = sqCap(t); if (!again && !freshLine(t)) return; if (KD.voice === false || !KD.snd || !/\p{L}/u.test(cleanForSpeech(t))) { showBub(t, ms); return; } kSpeak(t, false, seed || t, w); }

  /* ---------- ظهور الجُمل والتأثيرات ---------- */
  let bubT = 0;
  function say(txt, ms = 2600) {
    if (!K.vis || PEND) return;
    if (!forceSay && Date.now() - lastUserAct > 6000) { if (Date.now() - lastAmb < 45000 || sqNow || SQ.length) return; lastAmb = Date.now(); }
    lastSayT = performance.now(); const id = ++sayId;
    if (!aiOK(txt)) { sayShow(txt, ms); return; }
    kLine(txt).then(l => { if (K.vis) sayShow(l || txt, ms, txt); });
  }
  function fx(ch, n = 5, o = {}) {
    const r = o.at || { x: K.x, y: K.y - 100 * K.ks };
    for (let i = 0; i < n; i++) {
      const e = document.createElement('i'); e.textContent = Array.isArray(ch) ? pick(ch) : ch;
      e.style.left = (r.x + rnd(-24, 24)) + 'px'; e.style.top = (r.y + rnd(-14, 14)) + 'px'; e.style.fontSize = rnd(13, 22) + 'px';
      e.style.setProperty('--dx', rnd(-46, 46) + 'px'); e.style.setProperty('--dy', rnd(-110, -50) + 'px'); e.style.setProperty('--r', rnd(-30, 30) + 'deg');
      e.style.animationDelay = (i * 70) + 'ms'; if (o.cls) e.className = o.cls; fxL.appendChild(e); setTimeout(() => e.remove(), 1900 + i * 70);
    }
  }
  // دموع تنزل من عيونه طول ما يبچي
  function tearsTick() {
    if (K.mood !== 'cry' || !K.vis || K.drag) return;
    for (const el of [P.kEL, P.kER]) {
      if (!el) continue; const r = el.getBoundingClientRect(); if (!r.width) continue;
      const e = document.createElement('i'); e.className = 'tear'; e.textContent = '💧';
      e.style.left = (r.left + r.width / 2) + 'px'; e.style.top = (r.bottom - 2) + 'px'; e.style.setProperty('--tx', rnd(-3, 3) + 'px');
      fxL.appendChild(e); setTimeout(() => e.remove(), 1200);
    }
  }
  setInterval(tearsTick, 380);
  const emote = (name, ms, extra) => new Promise(res => { K.emote = Object.assign({ name, t0: performance.now(), dur: ms, res }, extra || {}); });
  const emoteDone = () => { if (K.emote) { const r = K.emote.res; K.emote = null; r && r(); } };
  const talk = kind => { const d = snd(kind); return d; };

  /* ---------- المجثمات (أماكن الجلوس) ---------- */
  const curView = () => { const v = document.querySelector('.view.on'); return v ? v.id.slice(2) : 'home'; };
  // عسل تمشي على أرضية الشاشة (أو أرضية الحديقة/الغرفة) ولا تطير ولا تقفز على العناصر
  function floorY(v) {
    v = v || curView();
    if (v === 'chat') { const cp = document.querySelector('#v-chat .composer'); if (cp) { const r = cp.getBoundingClientRect(); if (r.top > 190) return Math.min(r.top - 6, innerHeight - 100); } }
    return innerHeight - 126;
  }
  function perchPos(p) {
    if (p.fixed) return { x: p.fixed.x, y: p.fixed.y };
    if (!p.el || !p.el.isConnected) return null;
    const r = p.el.getBoundingClientRect(); if (r.width < 30 || r.height < 6) return null;
    return { x: r.left + r.width * p.fx, y: p.at === 'bottom' ? r.bottom : p.at === 'floor' ? r.top + r.height * p.fy : r.top + 3, r };
  }
  const okPos = q => q && q.y > 108 && q.y < innerHeight - (document.body.classList.contains('asal-fs') ? 116 : 90) && q.x > 24 && q.x < innerWidth - 24;
  function choosePerch(view, avoid) {
    const sc = view === 'garden' ? '#gScene' : view === 'kidroom' ? '#kScene' : view === 'asalgarden' ? '#agIn' : null, out = [];
    if (sc) document.querySelectorAll('.view.on ' + sc).forEach(el => {
      for (let i = 0; i < 5; i++) { const p = { el, fx: rnd(.12, .88), fy: view === 'garden' ? .84 : view === 'asalgarden' ? .86 : rnd(.7, .9), at: 'floor', name: sc }; const q = perchPos(p); if (okPos(q)) out.push(p); }
    });
    if (!out.length) { for (let i = 0; i < 5; i++) { const x = clamp(rnd(.12, .88) * innerWidth, 56, innerWidth - 56); out.push({ el: document.body, fx: 0, fy: 0, at: 'top', floor: true, fixed: { x, y: floorY(view) } }); } }
    const far = out.filter(p => { const q = perchPos(p); return q && Math.abs(q.x - K.x) > 90; });
    return pick(far.length ? far : out);
  }

  /* ---------- الدخول والخروج من حافة الشاشة ---------- */
  async function enterTo(tk, p) {
    const q = perchPos(p); if (!q) return false;
    const fromLeft = Math.random() < .5, sx = fromLeft ? -90 : innerWidth + 90;
    K.x = sx; K.y = q.y; K.face = fromLeft ? 1 : -1; K.vis = true; K.sleep = 0; K.want.sleep = 0; root.classList.remove('sleeping');
    root.classList.add('on'); requestAnimationFrame(() => root.classList.add('vis'));
    if (!await MV(tk, q.x - (fromLeft ? 44 : -44), q.y, 'run')) return false;
    const q2 = perchPos(p) || q;
    if (!await MV(tk, q2.x, q2.y, 'walk')) return false;
    K.perch = p; K.want.sit = 1; K.face = q2.x < innerWidth / 2 ? 1 : -1; K.squash = 1; return true;
  }
  async function leave(tk) {
    const q = { x: K.x, y: K.y }; const left = K.x < innerWidth / 2;
    K.want.sit = 0; K.perch = null; K.emote = null; root.classList.remove('sleeping'); K.want.sleep = 0;
    return MV(tk, left ? -100 : innerWidth + 100, q.y, 'run');
  }
  const GREET = {
    home: ['أهلاً! أنا هنا 👋', 'شوفوا النجوم ✨', 'يلا نلعب؟'], daily: ['شنو كاتبلج اليوم؟ 💌', 'أحب هالرسايل 💗'], chat: ['شنو تحچون؟ 👀', 'ما أسمع… بس أشوف 🤭'],
    album: ['صوركم حلوة هواي 📸', 'هاي ذكرى حلوة 💗'], songs: ['أحب الأغاني 🎵', 'غنّوا وياي 🎶'], more: ['شنو نختار؟ 😃', 'كلها حلوة!'],
    garden: ['النبتة تريد ماي 💧', 'يلا نسقيها 🌱'], kidroom: ['هاي غرفتي! 🧸', 'يلا نلعب ماما 🛝'], _: ['أنا وياكم 🤍', 'هيه! 😄']
  };
  async function arrive(view, force) {
    const tk = ++TOK; cancelMove(); K.emote = null; K.view = view;
    if (window.acct && acct.lock('asal')) { K.vis = false; root.classList.remove('vis'); return; }
    if (!KD.on || (KD.only && view !== 'kidroom' && !force)) { K.vis = false; root.classList.remove('vis'); return; }
    if (sleepLocked()) { if (view === 'kidroom') { if (!K.want.sleep && !bedBusy) goBed(); } else { K.want.sleep = 0; K.want.sit = 0; root.classList.remove('sleeping', 'vis'); K.vis = false; } return; }
    if (K.vis && hiddenNow()) { K.vis = false; root.classList.remove('vis'); }
    for (let n = 0; hiddenNow() && n < 60; n++) { if (!await W(tk, 500)) return; }
    if (MIS && MIS.page === view && K.vis && !hiddenNow() && K.x > -40 && K.x < innerWidth + 40) { await runMission(tk, view, true); return; }
    if (K.vis && K.x > -80 && K.x < innerWidth + 80) { if (!await leave(tk)) return; }
    root.classList.remove('vis'); K.vis = false; stopVoice();
    if (!await W(tk, MIS ? 80 : 250)) return;
    if (MIS) { if (MIS.page !== view) return; await runMission(tk, view); return; }
    let p = null; for (let i = 0; i < 6 && !p; i++) { p = choosePerch(view); if (!p) await wait(280); if (!alive(tk)) return; }
    if (!p) { // لا مكان مناسب: يقف على الأرض
      p = { el: document.body, fx: .8, fy: 0, at: 'top' }; p.fixed = { x: innerWidth * .8, y: innerHeight - 120 };
    }
    if (!await enterTo(tk, p)) return;
    if (view === 'chat') { say(pick(['بابا! 👨💗', 'بابا بابا! 🥰', 'بابا شنو تحچون؟ 👀'])); snd('baba'); }
    else if (Math.random() < .5) { say(pick(['ماما! 🥰', 'ماما ماما 💗', 'ماااما 👶'])); snd('mama'); }
    else { say(pick(GREET[view] || GREET._)); if (Math.random() < .6) snd(pick(['coo', 'hmm', 'giggle'])); }
    idle(tk);
  }

  /* ---------- الدماغ: سلوك الفراغ لكل صفحة ---------- */
  async function hopTo(tk, p, how) {
    const q = perchPos(p); if (!q) return false;
    const far = Math.hypot(q.x - K.x, q.y - K.y);
    const kind = (far > 360 || (far > 170 && Math.random() < .35)) ? 'run' : 'walk';
    K.want.sit = 0; K.perch = null;
    if (!await MV(tk, q.x, q.y, kind)) return false;
    K.perch = p; K.want.sit = 1; K.squash = 1; K.face = q.x < innerWidth / 2 ? 1 : -1; return true;
  }
  async function starVisit(tk) {
    const L = (sky.stars ? sky.stars() : []).filter(o => o.y > 120 && o.y < innerHeight - 220 && !o.s.dim);
    if (!L.length) return false;
    const o = pick(L); K.want.sit = 0; K.perch = null;
    if (!await MV(tk, clamp(o.x, 40, innerWidth - 40), floorY(), Math.abs(o.x - K.x) > 300 ? 'run' : 'walk')) return false;
    K.face = o.x > K.x ? 1 : -1; say('شوفوا هالنجمة! ✨'); snd('wow');
    emote('reach', 1700, { tx: o.x, ty: o.y }); if (!await W(tk, 900)) return false;
    try { sky.show(o.s); } catch (e) { } fx(['✨', '⭐', '💫'], 6, { at: { x: o.x, y: o.y } });
    if (!await W(tk, 1900)) return false; emoteDone(); return true;
  }
  async function plantVisit(tk) {
    const sc = document.querySelector('#v-garden #gScene'); if (!sc) return false;
    const r = sc.getBoundingClientRect(); if (r.top > innerHeight - 260 || r.bottom < 120) return false;
    K.want.sit = 0; K.perch = null;
    if (!await MV(tk, r.left + r.width * .62, clamp(r.top + r.height * .86, 120, innerHeight - 200), 'walk')) return false;
    K.face = -1; say('يلا اسقيها! 💧'); snd('yay');
    await emote('water', 2600, { tx: r.left + r.width * .5, ty: r.top + r.height * .8 }); return alive(tk);
  }
  async function idle(tk) {
    while (alive(tk)) {
      if (PEND) { if (!await W(tk, 3200)) return; if (K.vis && !hiddenNow() && !K.emote) emote('hop', 700); continue; }
      if (MIS) return;
      if (!await W(tk, rnd(5200, 11000))) return;
      if (!K.vis || hiddenNow() || PEND || sqNow || SQ.length) continue;
      const v = curView(), h = new Date().getHours(), night = h >= 23 || h < 5, idleFor = Date.now() - K.lastAct;
      if (sleepLocked()) { if (!await W(tk, 3000)) return; continue; }
      const r = Math.random();
      if (await extra(tk, v, r)) continue;
      { const r2 = Math.random(); if (v !== 'chat' && r2 < .14 && await perform(tk)) continue; if (v !== 'chat' && r2 < .4 && await chatScript(tk)) continue; }
      if (r < .5 && await freeTalk(tk)) continue;
      if (v === 'home' && r < .34 && await starVisit(tk)) { emoteDone(); const p = choosePerch(v, K.perch); if (p && !await hopTo(tk, p, 'fly')) return; continue; }
      if (v === 'garden' && r < .5 && await plantVisit(tk)) { emoteDone(); const p = choosePerch(v); if (p && !await hopTo(tk, p, 'jump')) return; continue; }
      if (r < .5) { const p = choosePerch(v, K.perch); if (p) { if (!await hopTo(tk, p)) return; if (Math.random() < .5) say(pick(GREET[v] || GREET._)); continue; } }
      if (r < .66) { await emote(pick(['look', 'giggle']), 1600); emoteDone(); continue; }
      if (r < .8) { await emote('wave', 1700); emoteDone(); fx('👋', 1); continue; }
      if (r < .9 && v !== 'chat') { const side = K.x < innerWidth / 2; K.want.sit = 0; K.perch = null; if (!await MV(tk, side ? -100 : innerWidth + 100, K.y, 'run')) return; root.classList.remove('vis'); K.vis = false; if (!await W(tk, rnd(3500, 8000))) return; const p = choosePerch(v); if (!p || !await enterTo(tk, p)) return; say('رجعت! 🤗'); snd('giggle'); continue; }
      await emote('look', 1800);
    }
  }
  async function nap(tk) {
    say('نعسانة… 😴', 2200); snd('yawn'); K.want.sit = 1; await emote('yawn', 1400);
    if (!alive(tk)) return; K.want.sleep = 1; root.classList.add('sleeping'); await W(tk, 400); snd('hum');
  }
  function wake(cry = true) {
    if (K.want.sleep && !sleepLocked()) { K.want.sleep = 0; root.classList.remove('sleeping'); snd('yawn'); sayNow('صحيت! 🥱'); }
  }

  /* ---------- اللمس والسحب ---------- */
  const hit = P.kHit; let dragSt = null, pressT = 0, propT = 0;
  hit.addEventListener('pointerdown', e => {
    e.preventDefault(); try { hit.setPointerCapture(e.pointerId); } catch (x) { }
    dragSt = { x: e.clientX, y: e.clientY, moved: false, t: performance.now() }; K.lastAct = Date.now();
    pressT = setTimeout(() => { if (dragSt && !dragSt.moved && !sleepLocked()) { dragSt.hug = true; hug(); } }, 650);
    propT = setTimeout(() => { if (dragSt && !dragSt.moved) menu(true); }, 2000);
  });
  hit.addEventListener('pointermove', e => {
    if (!dragSt) return;
    const dx = e.clientX - dragSt.x, dy = e.clientY - dragSt.y;
    if (!dragSt.moved && Math.hypot(dx, dy) > 10 && !sleepLocked()) {
      dragSt.moved = true; clearTimeout(pressT); clearTimeout(propT); TOK++; cancelMove(); K.emote = null; K.perch = null; K.drag = true; root.classList.add('drag'); K.want.sit = 0; K.want.sleep = 0; root.classList.remove('sleeping'); K.moving = 'carry';
      say('ووو! 😮', 1400); snd('wow');
    }
    if (dragSt.moved) { K.x = e.clientX; K.y = e.clientY + 74 * K.ks; K.face = dx > 0 ? 1 : -1; }
  });
  const endDrag = e => {
    if (!dragSt) return; clearTimeout(pressT); clearTimeout(propT); const d = dragSt; dragSt = null;
    if (d.moved) { K.drag = false; root.classList.remove('drag'); dropped(); }
    else if (!d.hug) tapped();
  };
  hit.addEventListener('pointerup', endDrag); hit.addEventListener('pointercancel', endDrag);
  async function dropped() {
    const tk = ++TOK; K.moving = ''; const gy = Math.min(innerHeight - 128, Math.max(K.y, 140));
    snd('giggle'); await MV(tk, K.x, floorY(), 'fall'); if (!alive(tk)) return;
    K.squash = 1.4; fx('💨', 2, { at: { x: K.x, y: K.y - 10 } }); say('هيهي! 😆');
    if (!await W(tk, 900)) return; const p = choosePerch(curView()); if (p && !await hopTo(tk, p, 'fly')) return; idle(tk);
  }
  function tapped() {
    if (sleepLocked()) { K.lastAct = Date.now(); say('💤', 1400); return; }
    const comfort = cryWake; K.lastAct = Date.now(); wake(); KD.played = Date.now();
    if (comfort) { obeyed(false); say(pick(['شششش… أنا هنا 🥰', 'ماما هنا 💗']), 2400); snd('coo'); emote('hug', 1400); return; }
    const now = performance.now(); K.taps = K.taps.filter(t => now - t < 2200); K.taps.push(now);
    if (K.mood === 'cry') { snd('mama'); const n = need(); sayNow(n.w === 'h' ? 'ماما جوعانة 🍼😭' : 'ماما نعسانة 😴😭', 2600); return; }
    if (K.mood !== 'sad' && Math.random() < .4) { snd('mama'); say(pick(['ماما! 🥰', 'ماااما 💗', 'ماما ماما! 👶'])); emote('hop', 900); fx('💗', 4); return; }
    if (K.mood === 'sad') { K.mood = 'happy'; say('رجعتوا! 🥹💗'); snd('yay'); fx(['💗', '✨'], 8); emote('cheer', 1500); return; }
    if (K.taps.length >= 4) { K.taps = []; say('هههه كلكلة! 🤣', 2200); snd('laugh'); emote('laugh', 2000); fx(['😂', '💗', '✨'], 6); return; }
    const ec = echoes(); if ((KD.stage || 0) >= 1 && ec.length && Math.random() < .12) { snd('coo'); say('🗣️ ' + pick(ec)); emote('hop', 900); return; }
    { const hh = new Date().getHours(); if ((hh >= 21 || hh < 6) && Math.random() < .25) { snd('hum'); say('أبي تهويدة… 🌙'); return; } }
    if ((KD.stage || 0) >= 2 && Math.random() < .3) { snd('mama'); say(pick(KD.stage >= 3 ? ['ماما أحبج 💗', 'بابا وين؟ 👀', 'ماي ماي! 🥰'] : ['ماما! 🥰', 'بابا! 👶', 'ماي! 💗'])); emote('hop', 900); fx('💗', 3); return; }
    const r = Math.random();
    if (r < .35) { snd('giggle'); say(pick(['هيهي 😄', 'دغدغوني؟ 🤭', 'أحبكم! 💗'])); emote('giggle', 1100); fx('💗', 4); }
    else if (r < .6) { snd('coo'); say(pick(['شنو؟ 👀', 'أنا هنا!', 'همم؟'])); emote('hop', 800); }
    else if (r < .8) { snd('kiss'); say('مووواح 😘'); emote('kiss', 1300); fx(['💋', '💗'], 4); }
    else { snd('yay'); say('يااي! 🎉'); emote('cheer', 1400); fx(['🎉', '✨', '🌸'], 6); }
  }
  async function hug() {
    K.lastAct = Date.now(); wake(); snd('kiss'); say('حضن كبير! 🤗💗', 2600); fx(['💗', '💞', '🥰'], 9); await emote('hug', 1800); KD.hugs = (KD.hugs || 0) + 1; if (KD.hugs === 1) pushMoment('أول حضنة 🤗'); saveK();
  }

  /* ---------- حلقة الرسم والحركة ---------- */
  const hiddenNow = () => bedOff || !isIn() || document.hidden || document.body.classList.contains('inbd') || document.body.classList.contains('kb') ||
    $('lightbox')?.classList.contains('on') || $('stage')?.classList.contains('on') || !!$('gModal')?.className || $('kSheet')?.classList.contains('on');
  addEventListener('pointermove', e => { ptr = { x: e.clientX, y: e.clientY, t: performance.now() }; }, { passive: true });
  const ease = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;

  function frame(t) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    if (!KD.on) { root.classList.remove('on'); return; }
    if (K.perch && K.perch.bed && !M) { const bq = perchPos(K.perch); bedOff = !bq || bq.y < 96 || bq.y > innerHeight - 60 || bq.x < 10 || bq.x > innerWidth - 10; } else if (bedOff) bedOff = false;
    const hide = hiddenNow();
    if (hide && K.vis) { root.classList.remove('vis'); }
    else if (!hide && K.vis) root.classList.add('vis');
    if (!K.vis && !M) { if (!root.classList.contains('vis')) { if (!K.vis) root.classList.remove('on'); } return; }
    if (hide) return;
    // الحركة
    if (M) {
      const u = clamp((t - M.t0) / M.dur, 0, 1), e = M.ease === 'io' ? ease(u) : M.ease === 'in' ? u * u : u;
      K.x = lerp(M.x0, M.x1, e); K.y = lerp(M.y0, M.y1, e); K.hop = -M.arc * 4 * u * (1 - u);
      if (M.kind === 'fly') K.hop += Math.sin(u * 9) * 5;
      if (u >= 1) { const r = M.res; M = null; K.moving = ''; K.hop = 0; r && r(true); }
    } else if (K.perch && !K.drag) {
      const q = K.perch.fixed ? K.perch.fixed : perchPos(K.perch);
      if (K.perch.bed) { // السرير: لا نقلها أبداً، تختفي إذا خرج السرير من الشاشة وترجع معه
        if (q && !bedOff) { K.x = q.x; K.y = q.y; K.hop = 0; }
      }
      else if (!q || (!K.perch.fixed && !okPos(q))) { const tk = ++TOK; K.perch = null; (async () => { // خرج مكانها من الشاشة: تنزل للأرض بدل ما تصعد
        const fx0 = clamp(K.x, 56, innerWidth - 56), fy0 = floorY(K.view); K.x = fx0; K.y = Math.min(Math.max(K.y, 120), fy0);
        if (K.y < fy0 - 6) await MV(tk, fx0, fy0, 'fall'); if (!alive(tk)) return;
        K.perch = { el: document.body, fx: 0, fy: 0, at: 'top', floor: true, fixed: { x: fx0, y: fy0 } }; K.want.sit = 1; idle(tk); })(); }
      else { K.x = q.x; K.y = q.y; K.hop = 0; if (K.perch.fixed) { const fy1 = floorY(K.view); if (K.perch.fixed.y !== fy1 && K.perch.floor) K.perch.fixed.y = fy1; } }
    }
    const moving = K.moving === 'walk' || K.moving === 'run' || K.moving === 'jump';
    const flying = K.moving === 'fly' || K.moving === 'fall' || K.moving === 'carry';
    K.sit = lerp(K.sit, K.want.sit && !M ? 1 : 0, Math.min(1, dt * 9));
    K.fly = lerp(K.fly, flying ? 1 : 0, Math.min(1, dt * 7));
    K.sleep = lerp(K.sleep, K.want.sleep ? 1 : 0, Math.min(1, dt * 3));
    const playing = (K.fd || 0) > performance.now() || (typeof AUD !== 'undefined' && !AUD.paused);
    K.dance = lerp(K.dance, playing && !K.drag && K.sleep < .3 && !M ? 1 : 0, Math.min(1, dt * 4));
    if (K.dance > .5) { K.dT = (K.dT || 0) - dt; if (K.dT <= 0) { K.dT = rnd(12, 22); K.dn = ((K.dn ?? Math.floor(Math.random() * 7)) + 1 + Math.floor(Math.random() * 6)) % 7; } } else K.dT = 0;
    { const mv = M && (M.kind === 'walk' || M.kind === 'run' || M.kind === 'jump') ? Math.hypot(M.x1 - M.x0, M.y1 - M.y0) / M.dur * 1000 : 0; K.phase += dt * mv * 6.2832 / (K.moving === 'run' ? 86 : 56); K.turn = lerp(K.turn || 0, mv > 0 ? 1 : 0, Math.min(1, dt * 6)); }
    K.squash = lerp(K.squash, 0, Math.min(1, dt * 7));
    // رمش ونظر
    K.nextBlink -= dt; if (K.nextBlink < 0) { K.blinkT = .16; K.nextBlink = rnd(1.8, 4.6); } K.blinkT = Math.max(0, K.blinkT - dt);
    const fresh = performance.now() - ptr.t < 4000;
    const tgx = K.emote && K.emote.tx != null ? K.emote.tx : fresh ? ptr.x : K.x + K.face * 80, tgy = K.emote && K.emote.ty != null ? K.emote.ty : fresh ? ptr.y : K.y - 70;
    K.lookX = lerp(K.lookX, clamp((tgx - K.x) / 120, -1, 1), Math.min(1, dt * 6)); K.lookY = lerp(K.lookY, clamp((tgy - K.y + 70) / 140, -1, 1), Math.min(1, dt * 6));
    // أطراف
    const sec = t / 1000;
    let aL = 6 + Math.sin(sec * 1.7) * 3, aR = 6 + Math.sin(sec * 1.7 + 1) * 3, lL = 0, lR = 0, wing = 17 + Math.sin(sec * 2.1) * 5, head = Math.sin(sec * 1.3) * 2.5, mouth = 0, bob = Math.sin(sec * 2) * 1.2, body = 0, brow = 0, smile = 1;
    const run = K.moving === 'run', st = KD.stage ?? 3; let kL = 0, kR = 0, lean = 0;
    if (moving) {
      const ph = K.phase, sw = Math.sin(ph), cw = Math.cos(ph), A = (run ? 48 : 28) * (st <= 1 ? .85 : 1), kb = run ? 64 : 34, ar = run ? 46 : 22;
      lL = -sw * A; lR = sw * A; kL = Math.max(0, cw) * kb; kR = Math.max(0, -cw) * kb;
      aL = (run ? 38 : 12) + sw * ar; aR = (run ? 38 : 12) + sw * ar;
      bob = -Math.abs(cw) * (run ? 8.5 : 3.6); lean = run ? 9 : 2.5; body = (st <= 1 ? sw * 3.5 : sw * 1.6);
      head = Math.sin(ph * 2) * 1.6 - lean * .4; mouth = run ? .5 : .22;
    }
    if (K.sit > .02) { lL = lerp(lL, 80, K.sit); lR = lerp(lR, -80, K.sit); kL = lerp(kL, 4, K.sit); kR = lerp(kR, 4, K.sit); aL = lerp(aL, 22, K.sit); aR = lerp(aR, 22, K.sit); }
    if (K.fly > .02) { lL = lerp(lL, 12 + Math.sin(sec * 3.4) * 9, K.fly); lR = lerp(lR, -12 - Math.sin(sec * 3.4 + 1) * 9, K.fly); kL = lerp(kL, 26, K.fly); kR = lerp(kR, 26, K.fly); aL = lerp(aL, 44, K.fly); aR = lerp(aR, 44, K.fly); mouth = lerp(mouth, .5, K.fly); }
    if (K.dance > .02) { const b = Math.sin(sec * 7.5); bob += b * 3.2 * K.dance; head += Math.sin(sec * 3.75) * 9 * K.dance; aL = lerp(aL, 60 + b * 30, K.dance); aR = lerp(aR, 60 - b * 30, K.dance); mouth = lerp(mouth, .5 + b * .3, K.dance); wing += 8 * K.dance; }
    if (talkUntil > performance.now()) mouth = Math.max(mouth, .45 + Math.abs(Math.sin(sec * 22)) * .45);
    // المشاعر والإيماءات
    let hopE = 0, jx = 0, shake = 0, blush = 0;
    if (K.dance > .02) { hopE -= Math.abs(Math.sin(sec * 7.5)) * 7 * K.dance; shake += Math.sin(sec * 3.75) * 2 * K.dance; if (K.dance > .8 && Math.random() < .012) fx(['🎵', '🎶'], 1); }
    if (K.dance > .02 && K.dn) { // 1 دوران · 2 قفز وتصفيق · 3 تمايل · 4 چوبي · 5 فراشة · 6 باليه
      const D = K.dance, q = sec; let A = 60, B = 60, hp = 0, bd = 0, hd = 0;
      switch (K.dn) {
        case 1: A = B = 95; hp = 6; K.face = Math.sin(q * 6) > 0 ? 1 : -1; break;
        case 2: A = B = 40 + (Math.sin(q * 12) + 1) * 32; hp = 15 * Math.abs(Math.sin(q * 6)); mouth = lerp(mouth, .8, D); break;
        case 3: A = 78 + Math.sin(q * 2.2) * 32; B = 78 - Math.sin(q * 2.2) * 32; bd = Math.sin(q * 2.2) * 7; hd = Math.sin(q * 2.2) * 10; break;
        case 4: A = 100 + Math.sin(q * 6) * 14; B = 100 - Math.sin(q * 6) * 14; lL = lerp(lL, Math.sin(q * 6) * 22, D); lR = lerp(lR, -Math.sin(q * 6) * 22, D); bd = Math.sin(q * 6) * 5; hp = 4 * Math.abs(Math.sin(q * 6)); break;
        case 5: A = B = 60 + Math.sin(q * 10) * 55; hp = 3; break;
        case 6: A = B = 150; kL = lerp(kL, 40, D); bd = Math.sin(q * 3) * 4; K.face = Math.sin(q * 2.4) > 0 ? 1 : -1; break;
      }
      aL = lerp(aL, A, D); aR = lerp(aR, B, D); body += bd * D; head += hd * D; hopE -= hp * D;
    }
    if (K.emote) {
      const E = K.emote, u = clamp((performance.now() - E.t0) / E.dur, 0, 1), w = Math.sin(u * Math.PI);
      switch (E.name) {
        case 'wave': aR = 150 + Math.sin(sec * 14) * 18; aL = 8; mouth = .5; brow = -1.5; break;
        case 'giggle': shake = Math.sin(sec * 38) * 2.6; aL = aR = 88; mouth = .9; bob += Math.abs(Math.sin(sec * 20)) * -3; break;
        case 'laugh': shake = Math.sin(sec * 40) * 3.2; aL = aR = 30; mouth = 1; bob += -Math.abs(Math.sin(sec * 17)) * 5; head += Math.sin(sec * 12) * 6; break;
        case 'hop': hopE = -w * 22; aL = aR = 60 * w + 6; mouth = .6; break;
        case 'cheer': hopE = -Math.abs(Math.sin(u * Math.PI * 2)) * 24; aL = aR = 160; mouth = 1; wing = 30 + Math.sin(sec * 24) * 24; break;
        case 'kiss': aR = lerp(30, 110, w); mouth = .15; head = -8 * w; brow = -1; break;
        case 'hug': aL = aR = lerp(10, 125, Math.min(1, u * 5)); mouth = .6; bob += -w * 3; wing = 22; break;
        case 'clap': aL = aR = 62 + Math.sin(sec * 22) * 26; mouth = .7; hopE = -Math.abs(Math.sin(sec * 11)) * 6; break;
        case 'reach': { const dx = (E.tx || K.x) - K.x; K.face = dx > 0 ? 1 : -1; aR = 165; aL = 20; mouth = .6; brow = -2; head = 6; break; }
        case 'water': { aR = 110 + Math.sin(sec * 6) * 8; aL = 18; mouth = .6; if (Math.random() < .12) fx('💧', 1, { cls: 'drop', at: { x: K.x + K.face * 34 * K.ks, y: K.y - 48 * K.ks } }); break; }
        case 'look': head = Math.sin(u * Math.PI * 2) * 11; K.lookX = Math.sin(u * 6) * 1; break;
        case 'yawn': mouth = 1; aR = 120 * w; aL = 8; brow = 1.5; break;
        case 'shy': aL = aR = 198; blush = 1; shake = Math.sin(sec * 30) * 1.2; head = Math.sin(sec * 5) * 8; mouth = .4; break;
        case 'eat': aR = 192 + Math.sin(sec * 10) * 8; aL = 8; mouth = Math.abs(Math.sin(sec * 9)) * .8; head = Math.sin(sec * 9) * 3; break;
        case 'crush': aL = aR = 40 + Math.abs(Math.sin(sec * 12)) * 60; hopE = -Math.abs(Math.sin(sec * 12)) * 8; mouth = 1; break;
        case 'bounce': hopE = -Math.abs(Math.sin(sec * 9)) * 34; aL = aR = 150 + Math.sin(sec * 18) * 10; mouth = 1; break;
      }
      if (u >= 1) emoteDone();
    }
    if (K.mood === 'sad') { smile = -1; brow = 2.4; aL = aR = 4; wing = -10; }
    if (K.mood === 'cry' && !K.sleep) { smile = -1; brow = 2.4; aL = aR = 190 + Math.sin(sec * 14) * 6; mouth = .85; head += Math.sin(sec * 16) * 2; shake += Math.sin(sec * 30); }
    if (K.sleep > .05) { wing = lerp(wing, -26, K.sleep); head = lerp(head, 14, K.sleep); mouth = lerp(mouth, .08, K.sleep); aL = lerp(aL, 4, K.sleep); aR = lerp(aR, 4, K.sleep); bob += Math.sin(sec * 1.4) * 1.2 * K.sleep; }
    // تطبيق
    const blink = Math.max(K.blinkT > 0 ? 1 - Math.abs(K.blinkT / .16 * 2 - 1) : 0, K.sleep, K.mood === 'cry' ? .65 : 0, K.emote && ['giggle', 'laugh', 'kiss', 'hug', 'shy'].includes(K.emote.name) ? .75 : 0);
    P.kBls.setAttribute('opacity', blush);
    const es = 1 - .92 * clamp(blink, 0, 1), lx = K.lookX * 1.9, ly = K.lookY * 1.6, tr = (K.turn || 0) * 3.4;
    setT(P.kEL, `translate(${47 + lx + tr},${50 + ly}) scale(1,${es})`); setT(P.kER, `translate(${73 + lx + tr},${50 + ly}) scale(1,${es})`);
    setT(P.kBrL, `translate(${47 + tr},${40 + brow * -1 + (K.mood === 'sad' ? 1 : 0)}) rotate(${K.mood === 'sad' ? -10 : 0})`); setT(P.kBrR, `translate(${73 + tr},${40 + brow * -1 + (K.mood === 'sad' ? 1 : 0)}) rotate(${K.mood === 'sad' ? 10 : 0})`);
    setT(P.kAL, `translate(45,82) rotate(${aL})`); setT(P.kAR, `translate(75,82) rotate(${-aR})`);
    setT(P.kLL, `translate(53,108) rotate(${lL})`); setT(P.kLR, `translate(67,108) rotate(${lR})`); setT(P.kKL, `translate(0,13) rotate(${kL})`); setT(P.kKR, `translate(0,13) rotate(${kR})`);
    setT(P.kWL, `rotate(${wing},53,84)`); setT(P.kWR, `rotate(${-wing},67,84)`);
    setT(P.kHead, `translate(${shake},${bob * .6}) rotate(${head},60,74)`);
    setT(P.kBody, `translate(${shake * .5},${bob * .4}) rotate(${body + lean},60,100)`);
    { const swy = (moving ? Math.sin(K.phase * 2 + 1.2) * (run ? 9 : 4.5) : Math.sin(sec * 1.6) * 1.5) - head * .5; setT(P.kHpL, `rotate(${swy},31,50)`); setT(P.kHpR, `rotate(${-swy},89,50)`); setT(P.kHbL, `rotate(${swy * .7},26,54)`); setT(P.kHbR, `rotate(${-swy * .7},94,54)`); setT(P.kHpy, `rotate(${swy * .9},72,17)`); }
    // الفم
    const o = clamp(mouth, 0, 1);
    if (smile < 0 && o < .2) { P.kMo.setAttribute('d', 'M54 65 Q60 60 66 65'); P.kMo.setAttribute('fill', 'none'); P.kTg.setAttribute('opacity', 0); }
    else if (o < .12) { P.kMo.setAttribute('d', `M54 ${61 - o * 4} Q60 ${66 + o * 6} 66 ${61 - o * 4}`); P.kMo.setAttribute('fill', 'none'); P.kTg.setAttribute('opacity', 0); }
    else { const w2 = 5.5 + o * 2.2; P.kMo.setAttribute('d', `M${60 - w2} 60.5 Q60 ${61.5 + o * 1.5} ${60 + w2} 60.5 Q${60 + w2 * .8} ${62 + o * 10} 60 ${62 + o * 10} Q${60 - w2 * .8} ${62 + o * 10} ${60 - w2} 60.5Z`); P.kMo.setAttribute('fill', '#c9406a'); P.kTg.setAttribute('opacity', o > .35 ? .95 : 0); P.kTg.setAttribute('cy', 60.5 + o * 8); }
    setT(P.kMo, `translate(${tr},0)`); setT(P.kTg, `translate(${tr},0)`); setT(P.kFt, `translate(${tr * 1.1},0)`);
    // ظل واتجاه وموضع
    const air = clamp(K.fly + K.sit * .12 + (-(K.hop + hopE)) / 60, 0, 1); P.kSh.setAttribute('opacity', 1 - air); P.kSh.setAttribute('rx', 25 - air * 9);
    P.kSvg.style.transform = `scaleX(${K.face})`;
    const ks = K.ks, anchor = lerp(138, 114, K.sit) * (110 / 120), sq = 1 + K.squash * .08 * Math.sin(K.squash * 3);
    const px = K.x - 55 * ks, py = K.y + K.hop + hopE - anchor * ks + (K.sit > .5 ? 0 : 0);
    root.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) scale(${ks * (2 - sq)},${ks * sq})`;
    root.style.transformOrigin = '55px 138px';
    // وميض أثناء الطيران
  }

  /* ---------- شاشة الطفل ---------- */
  const sheet = document.createElement('div'); sheet.id = 'kSheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'الطفل');
  document.body.appendChild(sheet);
  let recMR = null, recStream = null;
  function sheetHTML() {
    return `<div class="ks glass" style="padding:22px 20px calc(var(--safe-b) + 24px)">
    <h3 style="color:var(--a2)">${esc(KD.name)} 👧</h3><p class="sub">طفلتكم الصغيرة تعيش بين صفحات التطبيق. صوتها مُركَّب، وتقدرين تعطينها صوت طفلة حقيقي.</p>
    <div class="row"><div><b>الاسم</b></div><input type="text" id="ksName" maxlength="14" value="${esc(KD.name)}"></div>
    <div class="row"><div><b>تظهر بالتطبيق</b><small>تطلع من طرف الشاشة وتلعب</small></div><button type="button" class="sw ${KD.on ? 'on' : ''}" id="ksOn" aria-label="يظهر"></button></div>
    <div class="row"><div><b>الصوت</b><small>ضحكات وهمسات وأغاني</small></div><button type="button" class="sw ${KD.snd ? 'on' : ''}" id="ksSnd" aria-label="الصوت"></button></div>
    <div class="row"><div><b>تبقى بغرفتها فقط</b><small>ما تتنقل بين الصفحات</small></div><button type="button" class="sw ${KD.only ? 'on' : ''}" id="ksOnly" aria-label="غرفته فقط"></button></div>
    <div class="row"><div><b>مشاغبة الأغاني</b><small>تغيّرها وترجّعها وتقدّمها</small></div><button type="button" class="sw ${KD.naughty ? 'on' : ''}" id="ksNg" aria-label="مشاغبة"></button></div>
    <div class="row"><div><b>كلامها من الذكاء</b><small>تتعلم جمل جديدة وتحفظها</small></div><button type="button" class="sw ${KD.ai !== false ? 'on' : ''}" id="ksAI" aria-label="كلام الذكاء"></button></div>
    <div class="row"><div><b>صوت واقعي لعسل</b><small>صوت طفلة حقيقي (يحتاج إنترنت)</small></div><button type="button" class="sw ${KD.voice !== false ? 'on' : ''}" id="ksVoice" aria-label="صوت واقعي"></button></div>
    <div class="row"><div><b>تبكي لما تجوع وتنعس</b></div><button type="button" class="sw ${KD.cry ? 'on' : ''}" id="ksCry" aria-label="بكاء"></button></div>
    <div class="row"><div><b>🤖 تنفّذ طلباتها تلقائياً</b><small>بدون ما تنتظر موافقتكم</small></div><button type="button" class="sw ${KD.autoAll ? 'on' : ''}" id="ksAuto" aria-label="تلقائي"></button></div>
    <div class="row"><div><b>تطلب أغنية</b><small>تسأل وتنتظر موافقتكم</small></div><button type="button" class="sw ${KD.req ? 'on' : ''}" id="ksReq" aria-label="طلب الأغاني"></button></div>
    <div class="row"><div><b>مشغّل الأغاني</b><small>إذا شلتيه بـ ✕ ارجعيه من هنا</small></div><button type="button" class="btn sm ghost" id="ksTease">إظهار</button></div>
    <button type="button" class="btn done" id="ksDone">تمام</button></div>`;
  }
  function openSheet() { sheet.innerHTML = sheetHTML(); sheet.classList.add('on'); ac(); kvStats(); }
  sheet.addEventListener('change', e => { const f = e.target.id === 'ksImpF' && e.target.files[0]; if (f) kvImport(f).catch(() => toast('الملف غير صالح ❌')); e.target.value = ''; });
  function closeSheet() { sheet.classList.remove('on'); stopRec(); saveK(); }
  const refreshReal = async () => { await loadReal(); if (sheet.classList.contains('on')) { const el = $('ksReal'); if (el) el.textContent = REAL.length ? 'عندك ' + REAL.length + ' صوت محفوظ، تستعملها بدل الصوت المُركَّب.' : 'ما في أصوات محفوظة.'; } };
  function stopRec() { try { recMR && recMR.state !== 'inactive' && recMR.stop(); } catch (e) { } try { recStream && recStream.getTracks().forEach(t => t.stop()); } catch (e) { } recMR = null; recStream = null; const b = $('ksRec'); if (b) { b.classList.remove('live'); b.textContent = '⏺ سجّل'; } }
  sheet.addEventListener('click', async e => {
    if (e.target === sheet || e.target.id === 'ksDone') return closeSheet();
    const t = e.target.closest('button'); if (!t) return;
    if (t.id === 'ksOn') { KD.on = !KD.on; t.classList.toggle('on', KD.on); saveK(); if (KD.on) arrive(curView()); }
    else if (t.id === 'ksSnd') { KD.snd = !KD.snd; t.classList.toggle('on', KD.snd); saveK(); if (KD.snd) snd('giggle'); }
    else if (t.id === 'ksOnly') { KD.only = !KD.only; t.classList.toggle('on', KD.only); saveK(); arrive(curView()); }
    else if (t.id === 'ksNg') { KD.naughty = !KD.naughty; t.classList.toggle('on', KD.naughty); saveK(); }
    else if (t.id === 'ksCry') { KD.cry = !KD.cry; t.classList.toggle('on', KD.cry); saveK(); if (!KD.cry && K.mood === 'cry') K.mood = 'happy'; }
    else if (t.id === 'ksVT') { kvTest(); }
    else if (t.id === 'ksExp') { kvExport().catch(() => toast('ما قدرت أحفظ الملف ❌')); }
    else if (t.id === 'ksImp') { const f = sheet.querySelector('#ksImpF'); if (f) f.click(); }
    else if (t.id === 'ksKeySave') {
      const v = (sheet.querySelector('#ksKey').value || '').trim(); t.disabled = true;
      (async () => {
        let ok = true, note = '';
        if (v) { try { const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1', { headers: { 'x-goog-api-key': v } }); ok = r.ok; } catch (e) { ok = true; note = ' (ما قدرت أتحقق، تأكدوا من الإنترنت)'; } }
        t.disabled = false; if (!ok) { toast('المفتاح غير صحيح ❌'); return; }
        KD.apiKey = v; KD.kvOff = 0; KD.klOff = 0; saveK(); toast(v ? 'تم حفظ مفتاح عسل الخاص 🔑' + note : 'رجعت عسل للمفتاح الافتراضي الخاص بها'); openSheet();
      })();
    }
    else if (t.id === 'ksAI') { KD.ai = KD.ai === false; t.classList.toggle('on', KD.ai !== false); saveK(); }
    else if (t.id === 'ksVoice') { KD.voice = KD.voice === false; t.classList.toggle('on', KD.voice !== false); saveK(); if (KD.voice !== false) say('هلا ماما! 🥰'); }
    else if (t.id === 'ksAuto') { KD.autoAll = !KD.autoAll; t.classList.toggle('on', !!KD.autoAll); saveK(); if (KD.autoAll && PEND) PEND.auto = Date.now() + 1200; }
    else if (t.id === 'ksReq') { KD.req = !KD.req; t.classList.toggle('on', KD.req); saveK(); if (!KD.req) closeReq(); }
    else if (t.id === 'ksTease') { document.body.classList.remove('hidetease'); store.set('hideTease', 0); miniGone = false; paint(); toast('رجع المشغّل 🎵'); }
    else if (t.id === 'ksUp') $('ksFile').click();
    else if (t.id === 'ksClr') { await kclear(); await refreshReal(); toast('انمسحت الأصوات'); }
    else if (t.dataset.ks) { const k = t.dataset.ks, old = REAL; REAL = []; snd(k); REAL = old; }
    else if (t.id === 'ksRec') {
      if (recMR) return stopRec();
      try {
        recStream = await navigator.mediaDevices.getUserMedia({ audio: true }); const ch = []; recMR = new MediaRecorder(recStream);
        recMR.ondataavailable = ev => ev.data.size && ch.push(ev.data);
        recMR.onstop = async () => { if (ch.length) { await kput({ id: 'r' + Date.now(), blob: new Blob(ch, { type: recMR && recMR.mimeType || 'audio/webm' }) }); await refreshReal(); toast('انحفظ الصوت 💗'); } };
        recMR.start(); t.classList.add('live'); t.textContent = '⏹ إيقاف'; setTimeout(() => { if (recMR) stopRec(); }, 8000);
      } catch (er) { toast('المتصفح ما سمح بالمايك'); stopRec(); }
    }
  });
  sheet.addEventListener('input', e => {
    if (e.target.id === 'ksName') { KD.name = e.target.value.trim() || 'عسل'; sheet.querySelector('h3').textContent = KD.name + ' 👧'; saveK(); try { paintRoom(); } catch (x) { } }
    if (e.target.id === 'ksVol') { KD.vol = e.target.value / 100; saveK(); }
  });
  sheet.addEventListener('change', async e => {
    if (e.target.id === 'ksFile') { for (const f of e.target.files) { if (f.size < 6e6) await kput({ id: 'u' + Date.now() + Math.random().toString(36).slice(2, 6), blob: f }); } await refreshReal(); toast('انضافت الأصوات 🎙️'); e.target.value = ''; }
  });

  /* ====== طفلنا v3: ملابس · حاجات · غرفة · مشاغبة · خجل ====== */
  const OUT = [
    { id: 'dress', e: '👗', n: 'فستان وردي', c: ['#ffc2dc', '#ff94bd', '#ff6fa5'], sh: '#d6456f', hr: '#ff7fae', sl: '',
      d: '<path d="M49.5 79.5 Q60 86 70 79.5" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><path d="M33 119.6 Q39.5 124 46 120.6 Q53 125.2 60 122.4 Q67 125.2 74 120.6 Q80.5 124 87 119.6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".92"/><path transform="translate(0,-4)" d="M60 91.8 C57.5 88.4 53.8 90.4 55 93.2 C56 95.4 60 97.6 60 97.6 C60 97.6 64 95.4 65 93.2 C66.2 90.4 62.5 88.4 60 91.8Z" fill="#fff" opacity=".92"/>',
      x: '<g transform="translate(43,20) rotate(-18)"><path d="M0 0 C-9 -7 -12 3 -7 6 C-4 8 -1 4 0 0Z M0 0 C9 -7 12 3 7 6 C4 8 1 4 0 0Z" fill="#ff7fae"/><circle r="2.8" fill="#ff5f9a"/></g>' },
    { id: 'princess', e: '👸', n: 'أميرة', c: ['#eadcff', '#bb96f7', '#8e63da'], sh: '#7a52c7', hr: '#ffd36e', sl: '',
      d: '<path d="M45.4 96 Q60 100.6 74.6 96 L74.9 99.2 Q60 103.8 45.1 99.2Z" fill="#f4d27a"/><path d="M49.5 79.5 Q60 86 70 79.5" fill="none" stroke="#f4d27a" stroke-width="2.6" stroke-linecap="round"/><g fill="#fff" opacity=".9"><path d="M47 108l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z"/><path d="M70 112l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z"/><path d="M58 104l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z"/></g><path d="M33 119.6 Q60 127 87 119.6" fill="none" stroke="#f4d27a" stroke-width="2.4" stroke-linecap="round"/>',
      x: '<path d="M43 24 L47 13 L53 21 L60 9 L67 21 L73 13 L77 24 Q60 19 43 24Z" fill="#ffd978" stroke="#e5b24a" stroke-width="1"/><circle cx="60" cy="13" r="2.1" fill="#ff8fc1"/><circle cx="47" cy="15" r="1.4" fill="#fff"/><circle cx="73" cy="15" r="1.4" fill="#fff"/>' },
    { id: 'summer', e: '🌼', n: 'صيفي', c: ['#fff4b0', '#ffd966', '#ffbf3c'], sh: '#ff8a65', hr: '#7bd88f', sl: '',
      d: '<g><g fill="#ff8fb0"><circle cx="46" cy="108" r="2.6"/><circle cx="68" cy="106" r="2.6"/><circle cx="57" cy="115" r="2.6"/><circle cx="77" cy="116" r="2.4"/><circle cx="41" cy="118" r="2.2"/></g><g fill="#fff"><circle cx="46" cy="108" r="1"/><circle cx="68" cy="106" r="1"/><circle cx="57" cy="115" r="1"/><circle cx="77" cy="116" r="1"/><circle cx="41" cy="118" r="1"/></g></g><path d="M48 80 Q60 85 72 80" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>',
      x: '<ellipse cx="60" cy="25" rx="40" ry="9" fill="#f1d283"/><path d="M38 23 Q40 6 60 5 Q80 6 82 23Z" fill="#f6dd9c"/><path d="M38 22 Q60 28 82 22 L82 18.5 Q60 24.5 38 18.5Z" fill="#ff7fae"/><path d="M44 12 Q60 8 76 12" stroke="rgba(0,0,0,.1)" stroke-width="1.4" fill="none"/>' },
    { id: 'eid', e: '🌙', n: 'فستان العيد', c: ['#ffa0ae', '#e0405f', '#b8203f'], sh: '#e8b84a', hr: '#f4d27a', sl: '',
      d: '<path d="M33 119.4 Q60 127 87 119.4" fill="none" stroke="#f4d27a" stroke-width="3.2" stroke-linecap="round"/><path d="M45.4 96 Q60 100.6 74.6 96 L74.9 99.2 Q60 103.8 45.1 99.2Z" fill="#f4d27a"/><path d="M50 80 Q60 88 70 80" fill="none" stroke="#f4d27a" stroke-width="2.6" stroke-linecap="round"/><g fill="#f4d27a"><circle cx="48" cy="112" r="1.5"/><circle cx="60" cy="110" r="1.5"/><circle cx="72" cy="112" r="1.5"/><circle cx="54" cy="117" r="1.3"/><circle cx="66" cy="117" r="1.3"/></g>',
      x: '<path d="M31 40 Q60 14 89 40" fill="none" stroke="#f4d27a" stroke-width="3.2" stroke-linecap="round"/><circle cx="72" cy="22" r="4.2" fill="#fff"/><circle cx="72" cy="22" r="1.9" fill="#f4d27a"/><circle cx="64.5" cy="20.4" r="2.6" fill="#ffd0da"/><circle cx="79.5" cy="25.4" r="2.6" fill="#ffd0da"/>' },
    { id: 'iraqi', e: '🏺', n: 'ثوب تراثي', c: ['#7be0cb', '#2fb39b', '#178a79'], sh: '#f4d27a', hr: '#f4d27a', sl: '',
      d: '<path d="M34 108 Q60 114.5 86 108" stroke="#f4d27a" stroke-width="3.2" fill="none"/><path d="M33.4 115 Q60 121.5 86.6 115" stroke="#ff9fbf" stroke-width="2.2" stroke-dasharray="1 3.4" stroke-linecap="round" fill="none"/><path d="M50 80.5 Q60 90 70 80.5" stroke="#f4d27a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M60 88 L60 97" stroke="#f4d27a" stroke-width="1.6" stroke-dasharray="1 2.4" stroke-linecap="round"/>',
      x: '<path d="M31 41 Q60 22 89 41" fill="none" stroke="#f4d27a" stroke-width="2" stroke-linecap="round"/><g fill="#f4d27a"><circle cx="38" cy="38.2" r="2.1"/><circle cx="46" cy="34" r="2.1"/><circle cx="53" cy="31.8" r="2.1"/><circle cx="60" cy="31.2" r="2.4"/><circle cx="67" cy="31.8" r="2.1"/><circle cx="74" cy="34" r="2.1"/><circle cx="82" cy="38.2" r="2.1"/></g>' },
    { id: 'school', e: '🎒', n: 'مريول مدرسة', c: ['#6f8bdc', '#3f559f', '#26386f'], sh: '#2b2b3a', hr: '#fff', sl: '#ffffff',
      d: '<path d="M49 79 Q60 87.5 71 79 L66 76.5 L60 80.5 L54 76.5Z" fill="#fff"/><path d="M60 83 L54.5 80.6 L54.5 86.6 Z M60 83 L65.5 80.6 L65.5 86.6Z" fill="#e8445a"/><circle cx="60" cy="83.2" r="1.5" fill="#c92f48"/><path d="M33 119.6 Q60 126.6 87 119.6" fill="none" stroke="#fff" stroke-width="1.6" opacity=".6"/>',
      x: '<g transform="translate(43,20) rotate(-18)"><path d="M0 0 C-9 -7 -12 3 -7 6 C-4 8 -1 4 0 0Z M0 0 C9 -7 12 3 7 6 C4 8 1 4 0 0Z" fill="#fff"/><circle r="2.8" fill="#e2e8ff"/></g>' },
    { id: 'winter', e: '🧣', n: 'شتوي', c: ['#ff9494', '#e04545', '#b82a2a'], sh: '#5a3a2a', hr: '#fff', sl: '',
      d: '<path d="M47.5 79 Q60 88.5 72.5 79 L74 85 Q60 94 46 85Z" fill="#fff"/><path d="M49 82 Q60 90.4 71 82" stroke="#ffb8c4" stroke-width="1.6" fill="none"/><path d="M64.5 87 L70 100 L63.5 101.5 L61.5 90Z" fill="#ffe3e8"/><path d="M63 94 L68 93 M64 98 L69.4 97" stroke="#ffb8c4" stroke-width="1.4"/><g fill="#fff"><circle cx="60" cy="102" r="1.5"/><circle cx="60" cy="109" r="1.5"/></g>',
      x: '<path d="M30 37 C28 9 92 9 90 37 Q60 28 30 37Z" fill="#f2e6d0"/><rect x="28" y="31" width="64" height="10" rx="5" fill="#fff"/><path d="M36 33 L36 40 M44 33 L44 40 M52 33 L52 40 M60 33 L60 40 M68 33 L68 40 M76 33 L76 40 M84 33 L84 40" stroke="#eadfc9" stroke-width="1.4"/><circle cx="60" cy="9" r="6.4" fill="#fff"/>' },
    { id: 'salo', e: '👖', n: 'سالوبيت', c: ['#9cc0f2', '#5b8fdd', '#3f6fc0'], sh: '#ffffff', hr: '#ffd966', sl: '#ffd966',
      d: '<path d="M46.5 78.5 Q60 73.5 73.5 78.5 L75 97 L45 97Z" fill="#ffd966"/><path d="M46.5 80 Q60 75 73.5 80" fill="none" stroke="#ffc233" stroke-width="1.2"/><rect x="51.5" y="85" width="17" height="12" rx="2.4" fill="#5b8fdd"/><path d="M51.5 78.5 L53 85 M68.5 78.5 L67 85" stroke="#4a7fd0" stroke-width="3.4" stroke-linecap="round"/><circle cx="54" cy="86" r="1.2" fill="#ffd966"/><circle cx="66" cy="86" r="1.2" fill="#ffd966"/><rect x="56" y="90" width="8" height="5" rx="1.4" fill="none" stroke="#3f6fc0" stroke-width="1" stroke-dasharray="1.4 1.2"/>',
      x: '<path d="M31 41 Q60 16 89 41" fill="none" stroke="#ffd966" stroke-width="3.6" stroke-linecap="round"/><circle cx="46" cy="24.5" r="1.4" fill="#fff"/><circle cx="60" cy="19" r="1.4" fill="#fff"/><circle cx="74" cy="24.5" r="1.4" fill="#fff"/>' },
    { id: 'pj', e: '🌙', n: 'بيجاما', c: ['#d9cbfa', '#a28ceb', '#7a66cf'], sh: '#b9a8f2', hr: '#ffe28a', sl: '',
      d: '<g fill="#ffe28a"><path d="M47 108l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z"/><path d="M71 111l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z"/><path d="M58 117l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z"/></g><path d="M58 90 a5 5 0 1 0 5 6 a4 4 0 1 1 -5 -6z" fill="#ffe28a"/>',
      x: '<path d="M31 34 C32 14 52 6 68 10 C80 12 90 20 96 34 Q62 24 31 34Z" fill="#9a86e6"/><rect x="29" y="30" width="68" height="8" rx="4" fill="#fff"/><circle cx="98" cy="30" r="5" fill="#fff"/><path d="M52 18l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z" fill="#ffe28a"/>' },
    { id: 'bunny', e: '🐰', n: 'أرنوبة', c: ['#fff6fa', '#ffdbe8', '#ffbcd4'], sh: '#ffd9e6', hr: '#ffb9d2', sl: '',
      d: '<ellipse cx="60" cy="106" rx="10" ry="8.4" fill="#fff" opacity=".78"/><circle cx="60" cy="103" r="1.5" fill="#f58fb0"/><circle cx="55.6" cy="107.4" r="1.2" fill="#f58fb0"/><circle cx="64.4" cy="107.4" r="1.2" fill="#f58fb0"/>',
      x: '<g transform="rotate(-12 44 20)"><ellipse cx="44" cy="2" rx="6.4" ry="17" fill="#fff6fa"/><ellipse cx="44" cy="3" rx="3.2" ry="12" fill="#ffb9d2"/></g><g transform="rotate(12 76 20)"><ellipse cx="76" cy="2" rx="6.4" ry="17" fill="#fff6fa"/><ellipse cx="76" cy="3" rx="3.2" ry="12" fill="#ffb9d2"/></g>' }
,
    { id: 'shorts', e: '🩳', n: 'شورت وتيشيرت', c: ['#fff1a8', '#ffd84f', '#ffc21a'], sh: '#ffffff', hr: '#5b8fdd', sl: '#ffd84f', b: 1,
      d: '<path d="M46.5 78.5 Q60 73.5 73.5 78.5 L75 98 Q60 102 45 98Z" fill="url(#kGn)"/><path d="M60 80v18" stroke="rgba(0,0,0,.07)" stroke-width="1.4"/><path d="M46 97 L74 97 L75.5 113 Q68.5 115.5 61.8 113 L60 105 L58.2 113 Q51.5 115.5 44.5 113Z" fill="#5b8fdd"/><path d="M46 97 L74 97 L74.3 101 L45.7 101Z" fill="#4678c8"/><path d="M52 104 q3 1 4 5" stroke="rgba(0,0,0,.18)" stroke-width="1" fill="none"/><path transform="translate(0,-4)" d="M60 91.8 l1.9 3.9 4.2.6-3 3 .7 4.2-3.8-2-3.8 2 .7-4.2-3-3 4.2-.6z" fill="#fff"/>',
      x: '<g transform="translate(76,22) rotate(14)"><path d="M0 0 C-9 -7 -12 3 -7 6 C-4 8 -1 4 0 0Z M0 0 C9 -7 12 3 7 6 C4 8 1 4 0 0Z" fill="#5b8fdd"/><circle r="2.6" fill="#4678c8"/></g>' },
    { id: 'skirt', e: '🩰', n: 'تنورة قصيرة', c: ['#ffffff', '#f6f0ff', '#e6dbff'], sh: '#ff8fbf', hr: '#ff8fbf', sl: '#ffffff', b: 1,
      d: '<path d="M46.5 78.5 Q60 73.5 73.5 78.5 L75 98 Q60 102 45 98Z" fill="url(#kGn)"/><path d="M60 80v18" stroke="rgba(0,0,0,.07)" stroke-width="1.4"/><path d="M44 96 Q60 101 76 96 L84 113 Q60 121 36 113Z" fill="#ff8fbf"/><path d="M50 99 L45 115 M56 100 L53 118 M64 100 L67 118 M70 99 L75 115" stroke="#ffd0e4" stroke-width="1.3" fill="none" opacity=".7"/><path d="M44 96 Q60 101 76 96" stroke="#ff6fa5" stroke-width="2.4" fill="none"/><circle cx="60" cy="90" r="2.4" fill="#ff8fbf"/>',
      x: '<g transform="translate(43,20) rotate(-18)"><path d="M0 0 C-9 -7 -12 3 -7 6 C-4 8 -1 4 0 0Z M0 0 C9 -7 12 3 7 6 C4 8 1 4 0 0Z" fill="#ff8fbf"/><circle r="2.8" fill="#ff6fa5"/></g>' },
    { id: 'sport', e: '⚽', n: 'رياضية', c: ['#a8f0d4', '#4fd1a5', '#2aa883'], sh: '#ffffff', hr: '#ffffff', sl: '#4fd1a5', b: 1,
      d: '<path d="M46.5 78.5 Q60 73.5 73.5 78.5 L75 98 Q60 102 45 98Z" fill="url(#kGn)"/><path d="M60 80v18" stroke="rgba(0,0,0,.07)" stroke-width="1.4"/><path d="M46 97 L74 97 L75.5 113 Q68.5 115.5 61.8 113 L60 105 L58.2 113 Q51.5 115.5 44.5 113Z" fill="#2f3f7a"/><path d="M46 97 L74 97 L74.3 101 L45.7 101Z" fill="#27346a"/><path d="M52 104 q3 1 4 5" stroke="rgba(0,0,0,.18)" stroke-width="1" fill="none"/><path d="M47.5 99 L46.5 112 M72.5 99 L73.5 112" stroke="#fff" stroke-width="1.6"/><text x="60" y="95" font-family="sans-serif" font-weight="800" font-size="13" text-anchor="middle" fill="#fff">7</text>',
      x: '<path d="M31 40 Q60 15 89 40" fill="none" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round"/><path d="M31 40 Q60 15 89 40" fill="none" stroke="#2f3f7a" stroke-width="1" stroke-dasharray="3 4" stroke-linecap="round"/>' },
    { id: 'tutu', e: '🩰', n: 'باليه', c: ['#ffd0e2', '#ffa6c8', '#ff86b4'], sh: '#ffb7d0', hr: '#ffffff', sl: '', b: 1,
      d: '<path d="M46.5 78.5 Q60 73.5 73.5 78.5 L74 99 Q60 103 46 99Z" fill="url(#kGn)"/><path d="M49 79 Q60 87 71 79" stroke="#fff" stroke-width="1.6" fill="none"/><ellipse cx="60" cy="104" rx="30" ry="9" fill="#ffd0e2" opacity=".95"/><ellipse cx="60" cy="106" rx="27" ry="7" fill="#ffc0da"/><ellipse cx="60" cy="108" rx="23" ry="5" fill="#ffe3ee"/><path d="M36 106 Q60 114 84 106" stroke="#fff" stroke-width="1" stroke-dasharray="2 3" fill="none"/>',
      x: '<path d="M52 10 Q60 0 68 10 Q60 18 52 10Z" fill="#ffffff"/><path d="M52 10 Q60 0 68 10" fill="none" stroke="#ffb7d0" stroke-width="1.2"/><circle cx="60" cy="10" r="2.4" fill="#ff86b4"/>' },
    { id: 'ladybug', e: '🐞', n: 'دعسوقة', c: ['#ff9a9a', '#e83a3a', '#b81f1f'], sh: '#1f1f26', hr: '#1f1f26', sl: '#e83a3a', b: 1,
      d: '<path d="M46.5 78.5 Q60 73.5 73.5 78.5 L75 97 C80 101 83 107 84 113 Q60 120 36 113 C37 107 40 101 45 97Z" fill="url(#kGn)"/><path d="M60 80 L60 118" stroke="#1f1f26" stroke-width="1.6"/><g fill="#1f1f26"><circle cx="50" cy="96" r="3"/><circle cx="70" cy="98" r="3.2"/><circle cx="46" cy="108" r="3.4"/><circle cx="73" cy="109" r="3.4"/><circle cx="58" cy="112" r="2.2"/></g><path d="M45 97 Q60 102 75 97" stroke="#1f1f26" stroke-width="2" fill="none"/>',
      x: '<path d="M50 20 Q46 6 40 2 M70 20 Q74 6 80 2" stroke="#1f1f26" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="40" cy="2.4" r="3.4" fill="#e83a3a"/><circle cx="80" cy="2.4" r="3.4" fill="#e83a3a"/><path d="M33 38 Q60 14 87 38" fill="none" stroke="#1f1f26" stroke-width="2.6" stroke-linecap="round"/>' },
    { id: 'beach', e: '🏖️', n: 'بحر وصيف', c: ['#9ff0f0', '#3cc6d8', '#1ea0b8'], sh: '#ffd84f', hr: '#ffd84f', sl: '', b: 1,
      d: '<path d="M46.5 78.5 Q60 73.5 73.5 78.5 L74.5 99 Q60 103.5 45.5 99Z" fill="url(#kGn)"/><path d="M49 79.5 Q60 86 71 79.5" stroke="#fff" stroke-width="2" fill="none"/><path d="M44 97 Q60 102 76 97 L81 112 Q60 118 39 112Z" fill="#ffe27a"/><g fill="#ff8fb0"><circle cx="48" cy="106" r="2.4"/><circle cx="62" cy="108" r="2.4"/><circle cx="73" cy="104" r="2.2"/></g><g fill="#3cc6d8"><circle cx="55" cy="103" r="1.6"/><circle cx="68" cy="111" r="1.6"/></g>',
      x: '<ellipse cx="60" cy="25" rx="42" ry="9.5" fill="#f1d283"/><path d="M38 23 Q40 5 60 4 Q80 5 82 23Z" fill="#f6dd9c"/><path d="M38 22 Q60 28 82 22 L82 18 Q60 24 38 18Z" fill="#3cc6d8"/><circle cx="76" cy="14" r="3.2" fill="#ff8fb0"/><circle cx="76" cy="14" r="1.3" fill="#ffe27a"/>' },
    { id: 'overall', e: '🧑‍🌾', n: 'سالوبيت قصير', c: ['#fff1a8', '#ffd84f', '#ffc21a'], sh: '#ff8fa8', hr: '#ff8fa8', sl: '#ffd84f', b: 1,
      d: '<path d="M46.5 78.5 Q60 73.5 73.5 78.5 L75 98 Q60 102 45 98Z" fill="url(#kGn)"/><path d="M60 80v18" stroke="rgba(0,0,0,.07)" stroke-width="1.4"/><path d="M46 97 L74 97 L75.5 113 Q68.5 115.5 61.8 113 L60 105 L58.2 113 Q51.5 115.5 44.5 113Z" fill="#5b8fdd"/><path d="M46 97 L74 97 L74.3 101 L45.7 101Z" fill="#4678c8"/><path d="M52 104 q3 1 4 5" stroke="rgba(0,0,0,.18)" stroke-width="1" fill="none"/><path d="M50 90 L70 90 L72 98 L48 98Z" fill="#5b8fdd"/><path d="M52 78.5 L54 90 M68 78.5 L66 90" stroke="#4678c8" stroke-width="3.2" stroke-linecap="round"/><circle cx="54" cy="91" r="1.3" fill="#ffd84f"/><circle cx="66" cy="91" r="1.3" fill="#ffd84f"/><rect x="55.5" y="92.5" width="9" height="4.5" rx="1" fill="#4678c8"/>',
      x: '<path d="M31 41 Q60 17 89 41" fill="none" stroke="#ff8fa8" stroke-width="3.2" stroke-linecap="round"/>' },
    { id: 'rainbow', e: '🌈', n: 'قوس قزح', c: ['#ffffff', '#fdf8ff', '#efe6ff'], sh: '#c9a0ff', hr: '#ff8fb0', sl: '#ffffff', b: 1,
      d: '<path d="M46.5 78.5 Q60 73.5 73.5 78.5 L75 98 Q60 102 45 98Z" fill="url(#kGn)"/><path d="M60 80v18" stroke="rgba(0,0,0,.07)" stroke-width="1.4"/><path d="M50 94 Q60 80 70 94" stroke="#ff6b6b" stroke-width="2" fill="none"/><path d="M52 94 Q60 83 68 94" stroke="#ffd84f" stroke-width="2" fill="none"/><path d="M54 94 Q60 86 66 94" stroke="#5aa8ff" stroke-width="2" fill="none"/><path d="M44 97 Q60 102 76 97 L84 114 Q60 122 36 114Z" fill="#ff9aa8"/><path d="M42 105 Q60 111 78 105 L81 109 Q60 116 39 109Z" fill="#ffd84f"/><path d="M39 112 Q60 118 81 112 L83 115 Q60 122 37 115Z" fill="#7ac8ff"/>',
      x: '<g transform="translate(43,20) rotate(-18)"><path d="M0 0 C-9 -7 -12 3 -7 6 C-4 8 -1 4 0 0Z M0 0 C9 -7 12 3 7 6 C4 8 1 4 0 0Z" fill="#c9a0ff"/><circle r="2.8" fill="#a078e8"/></g>' }
  ];
  const HAIR = [
    { id: 'pig', e: '🎀', n: 'ذيلين', g: ['HsPig'] }, { id: 'pony', e: '🐴', n: 'ذيل حصان', g: ['HsPony'] }, { id: 'braid', e: '🪢', n: 'ضفيرتين', g: ['HsBraid'] },
    { id: 'bun', e: '🍡', n: 'كعكة', g: ['HsBun'] }, { id: 'loose', e: '💁‍♀️', n: 'مفتوح', g: ['Hbk'] },
    { id: 'buns', e: '🐼', n: 'بونيين', g: ['HsBuns'] }, { id: 'bob', e: '✂️', n: 'قصير', g: ['HsBob'] }, { id: 'curl', e: '🌀', n: 'كيرلي', g: ['HsCurl'] }, { id: 'half', e: '🎀', n: 'نص مرفوع', g: ['HsHalf', 'Hbk'] }
  ];
  const ACC = [
    { id: 'none', e: '🚫', n: 'بدون', x: '' },
    { id: 'bow', e: '🎀', n: 'فيونكة', x: '<g transform="translate(60,13)"><path d="M0 0 C-12 -9 -17 4 -9 7 C-4 9 -1 4 0 0Z M0 0 C12 -9 17 4 9 7 C4 9 1 4 0 0Z" fill="#ff6fa5"/><circle r="3.2" fill="#ff3f86"/></g>' },
    { id: 'flowers', e: '🌸', n: 'إكليل زهور', x: '<g>' + [[36, 33], [43, 24], [52, 18], [60, 16], [68, 18], [77, 24], [84, 33]].map(([x, y], i) => '<g transform="translate(' + x + ',' + y + ')"><g fill="' + ['#ff8fb6', '#fff', '#ffd05a', '#c9a0ff'][i % 4] + '">' + [0, 72, 144, 216, 288].map(a => '<ellipse cy="-2.6" rx="1.8" ry="2.8" transform="rotate(' + a + ')"/>').join('') + '</g><circle r="1.2" fill="#ffe27a"/></g>').join('') + '<path d="M34 36 Q60 12 86 36" fill="none" stroke="#4caf6a" stroke-width="1.6" opacity=".7"/></g>' },
    { id: 'band', e: '👑', n: 'طوق ذهبي', x: '<path d="M31 41 Q60 15 89 41" fill="none" stroke="#f4c542" stroke-width="3.4" stroke-linecap="round"/><circle cx="60" cy="17" r="2.6" fill="#ff8fc1"/>' },
    { id: 'glasses', e: '👓', n: 'نظارة', x: '<g fill="rgba(180,220,255,.22)" stroke="#ff6fa5" stroke-width="1.8"><circle cx="47" cy="50" r="9"/><circle cx="73" cy="50" r="9"/></g><path d="M56 49 Q60 46 64 49 M38 48 L31 46 M82 48 L89 46" stroke="#ff6fa5" stroke-width="1.6" fill="none"/>' },
    { id: 'stars', e: '⭐', n: 'مشابك نجوم', x: '<g fill="#ffd84f" stroke="#e5b020" stroke-width=".6"><path transform="translate(40,26)" d="M0-6l1.7 3.8 4.2.5-3.1 2.8.9 4.1L0 3l-3.7 2.2.9-4.1-3.1-2.8 4.2-.5z"/><path transform="translate(82,28)" d="M0-6l1.7 3.8 4.2.5-3.1 2.8.9 4.1L0 3l-3.7 2.2.9-4.1-3.1-2.8 4.2-.5z"/></g>' },
    { id: 'cap', e: '🧢', n: 'كاب', x: '<path d="M32 36 C32 12 88 12 88 36 Q60 26 32 36Z" fill="#5aa8ff"/><path d="M36 34 Q60 28 84 34 L100 40 Q60 36 30 38Z" fill="#3f86d8"/><circle cx="60" cy="14" r="2.4" fill="#fff"/>' }
  ];
  const HCOL = [['بني', '#a06a42', '#6b3e22', '#3d2012', '#9a6a45'], ['أسود', '#555566', '#2a2a33', '#101015', '#6d6d80'], ['كستنائي', '#c0603a', '#8f3d1d', '#4e200d', '#c98a62'], ['أشقر', '#f4d98e', '#d6aa5c', '#a77d3b', '#f0dca8']];
  // ===== ملابس جديدة (فساتين، زفاف، أفراح، شتوي، صيفي، بدلات، داخلية، أزياء…) =====
  {
    const SKINC = '#ffd8bd', TOPB = '<path d="M46.5 78.5 Q60 73.5 73.5 78.5 L75 98 Q60 102 45 98Z" fill="url(#kGn)"/><path d="M60 80v18" stroke="rgba(0,0,0,.07)" stroke-width="1.4"/>';
    const TOPS = '<path d="M46.5 78.5 Q60 73.5 73.5 78.5 L75 98 Q60 102 45 98Z" fill="url(#kSk)"/>';
    const SP = [[46, 106], [62, 104], [74, 110], [42, 116], [56, 114], [70, 118], [80, 117]];
    const star = (x, y, s, c) => `<path transform="translate(${x},${y}) scale(${s})" d="M0-6l1.7 3.8 4.2.5-3.1 2.8.9 4.1L0 3l-3.7 2.2.9-4.1-3.1-2.8 4.2-.5z" fill="${c}"/>`;
    const heart = (x, y, s, c) => `<path transform="translate(${x},${y}) scale(${s})" d="M0 2 C-4 -1 -3 -4 0 -2.4 C3 -4 4 -1 0 2Z" fill="${c}"/>`;
    const D = {
      lace: c => `<path d="M33 119.6 Q39.5 124 46 120.6 Q53 125.2 60 122.4 Q67 125.2 74 120.6 Q80.5 124 87 119.6" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`,
      neck: c => `<path d="M49.5 79.5 Q60 86 70 79.5" fill="none" stroke="${c}" stroke-width="3.2" stroke-linecap="round"/>`,
      belt: c => `<path d="M45.4 96 Q60 100.6 74.6 96 L74.9 99.2 Q60 103.8 45.1 99.2Z" fill="${c}"/>`,
      bow: c => `<g transform="translate(60,98.5)"><path d="M0 0 C-8 -5 -10 3 -5 4 C-2 5 0 2 0 0Z M0 0 C8 -5 10 3 5 4 C2 5 0 2 0 0Z" fill="${c}"/><circle r="1.9" fill="${c}"/></g>`,
      str: (y, c, w = 2) => { const xl = 44.5 - (y - 96) * .52, xr = 75.5 + (y - 96) * .52; return `<path d="M${xl.toFixed(1)} ${y} Q60 ${y + 3} ${xr.toFixed(1)} ${y}" fill="none" stroke="${c}" stroke-width="${w}"/>`; },
      dots: (c, r = 1.5) => [[46, 106], [56, 103], [66, 105], [75, 108], [41, 114], [52, 112], [63, 114], [72, 116], [82, 115], [58, 120], [48, 119], [68, 120]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join(''),
      hearts: c => SP.map(([x, y]) => heart(x, y, 1, c)).join(''),
      stars: c => SP.map(([x, y]) => star(x, y, .55, c)).join(''),
      pearls: c => [0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${(50 + i * 3.35).toFixed(1)}" cy="${(83.6 + Math.sin(i / 6 * Math.PI) * 4.6).toFixed(1)}" r="1.25" fill="${c}"/>`).join(''),
      ruf: c => `<path d="M34 108 Q60 114.5 86 108" stroke="${c}" stroke-width="2" fill="none"/><path d="M33.2 114 Q60 120.5 86.8 114" stroke="${c}" stroke-width="2" fill="none"/>`,
      btn: c => [84, 89.5, 95].map(y => `<circle cx="60" cy="${y}" r="1.4" fill="${c}"/>`).join(''),
      flw: cs => SP.map(([x, y], i) => `<g transform="translate(${x},${y})" fill="${cs[i % cs.length]}">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-1.6" rx=".9" ry="1.5" transform="rotate(${a})"/>`).join('')}</g>`).join(''),
      glit: c => `<g fill="${c}" opacity=".9">${[[42, 112], [52, 108], [64, 112], [74, 106], [48, 118], [60, 117], [80, 116], [70, 120]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9"/>`).join('')}</g>`,
      fur: c => `<path d="M46 80 Q60 90 74 80 L75 86 Q60 96 45 86Z" fill="${c}"/>` + [0, 1, 2, 3, 4].map(i => `<circle cx="${50 + i * 5}" cy="${86 + Math.sin(i / 4 * Math.PI) * 3.5}" r="2.4" fill="${c}"/>`).join(''),
      hemfur: c => [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<circle cx="${(34 + i * 7.4).toFixed(1)}" cy="${(120.6 + Math.sin(i / 7 * Math.PI) * 3.4).toFixed(1)}" r="3" fill="${c}"/>`).join(''),
      patch: c => `<rect x="52" y="104" width="16" height="10" rx="3" fill="${c}"/>`
    };
    const X = {
      tiara: (c, g) => `<path d="M46 24 L49 14 L54 21 L60 11 L66 21 L71 14 L74 24 Q60 19 46 24Z" fill="${c}" stroke="rgba(0,0,0,.14)" stroke-width=".8"/><circle cx="60" cy="13.4" r="2.1" fill="${g}"/><circle cx="49" cy="15.4" r="1.2" fill="${g}"/><circle cx="71" cy="15.4" r="1.2" fill="${g}"/>`,
      veil: (c, o) => `<path d="M34 30 Q27 58 24 92 Q31 98 38 92 Q38 62 40 38Z" fill="${c}" opacity="${o}"/><path d="M86 30 Q93 58 96 92 Q89 98 82 92 Q82 62 80 38Z" fill="${c}" opacity="${o}"/><path d="M33 31 Q60 8 87 31 Q60 22 33 31Z" fill="${c}" opacity="${o}"/>`,
      crown: cs => [[36, 33], [43, 24], [52, 18], [60, 16], [68, 18], [77, 24], [84, 33]].map(([x, y], i) => `<g transform="translate(${x},${y})"><g fill="${cs[i % cs.length]}">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-2.6" rx="2" ry="2.8" transform="rotate(${a})"/>`).join('')}</g><circle r="1.7" fill="#ffd05a"/></g>`).join(''),
      bow: (c, d, x = 60, y = 13, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M0 0 C-12 -9 -17 4 -9 7 C-4 9 -1 4 0 0Z M0 0 C12 -9 17 4 9 7 C4 9 1 4 0 0Z" fill="${c}"/><circle r="3.2" fill="${d}"/></g>`,
      beanie: (c, w, p) => `<path d="M30 37 C28 9 92 9 90 37 Q60 28 30 37Z" fill="${c}"/><rect x="28" y="31" width="64" height="10" rx="5" fill="${w}"/><circle cx="60" cy="9" r="6.4" fill="${p}"/>`,
      ears: (c, i) => `<path d="M34 34 L36 12 L52 24Z" fill="${c}"/><path d="M86 34 L84 12 L68 24Z" fill="${c}"/><path d="M38 29 L39 17 L47 24Z" fill="${i}"/><path d="M82 29 L81 17 L73 24Z" fill="${i}"/>`,
      band: (c, n) => `<path d="M31 41 Q60 15 89 41" fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/>` + (n || ''),
      hijab: c => `<path fill-rule="evenodd" d="M22 58 C16 16 40 -2 60 -2 C80 -2 104 16 98 58 L102 100 Q60 116 18 100Z M32 52 C32 30 44 20 60 20 C76 20 88 30 88 52 C88 70 76 80 60 80 C44 80 32 70 32 52Z" fill="${c}"/><path d="M33 50 C34 30 46 21 60 21 C74 21 86 30 87 50" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="1.4"/>`,      wings: c => `<g opacity=".85"><path d="M34 40 C14 24 12 56 32 52Z" fill="${c}"/><path d="M86 40 C106 24 108 56 88 52Z" fill="${c}"/></g>`,
      antenna: c => `<path d="M50 20 Q46 6 40 2 M70 20 Q74 6 80 2" stroke="#2a2a33" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="40" cy="2.4" r="3.4" fill="${c}"/><circle cx="80" cy="2.4" r="3.4" fill="${c}"/>`,
      witch: c => `<ellipse cx="60" cy="26" rx="42" ry="8" fill="${c}"/><path d="M42 24 Q50 8 66 -10 Q64 10 80 24Z" fill="${c}"/><path d="M42 23 Q60 29 80 23 L80 19 Q60 25 42 19Z" fill="#b57bff"/>`,
      cap: (c, d) => `<path d="M32 36 C32 12 88 12 88 36 Q60 26 32 36Z" fill="${c}"/><path d="M36 34 Q60 28 84 34 L100 40 Q60 36 30 38Z" fill="${d}"/><circle cx="60" cy="14" r="2.4" fill="#fff"/>`,
      chef: c => `<path d="M38 28 C28 12 46 -2 60 6 C74 -2 92 12 82 28Z" fill="${c}"/><rect x="38" y="24" width="44" height="9" rx="3" fill="${c}" stroke="rgba(0,0,0,.08)"/>`
    };
    const PANT = c => `<path d="M46 97 L74 97 L75 127 L62.5 127 L60 106 L57.5 127 L45 127Z" fill="${c}"/><path d="M46 97 L74 97 L74.2 101 L45.8 101Z" fill="rgba(0,0,0,.14)"/>`;
    const SHORTP = c => `<path d="M46 97 L74 97 L75.5 113 Q68.5 115.5 61.8 113 L60 105 L58.2 113 Q51.5 115.5 44.5 113Z" fill="${c}"/><path d="M46 97 L74 97 L74.3 101 L45.7 101Z" fill="rgba(0,0,0,.14)"/>`;
    const SKIRTP = (c, y = 114) => `<path d="M44 96 Q60 101 76 96 L${84 + (y - 113) * .3} ${y} Q60 ${y + 8} ${36 - (y - 113) * .3} ${y}Z" fill="${c}"/>`;
    const LAPEL = (c, w) => `<path d="M60 80 L51 78 L53 96 L60 100Z M60 80 L69 78 L67 96 L60 100Z" fill="${w}"/><path d="M49 78.5 L58 98 L53 98Z M71 78.5 L62 98 L67 98Z" fill="${c}" opacity=".9"/>`;
    const dress = (id, e, n, cat, c, sh, hr, d, x, sl) => ({ id, e, n, cat, c, sh, hr, sl: sl || '', d, x });
    const two = (id, e, n, cat, c, sh, hr, sl, d, x) => ({ id, e, n, cat, c, sh, hr, sl, b: 1, d, x });
    const W = ['#ffffff', '#fdf8ff', '#eee6ff'], IV = ['#fffdf3', '#f6ecd2', '#e8d8aa'];
    OUT.push(
      // ——— أعراس
      dress('wed1', '👰', 'فستان زفاف أبيض', 'wed', W, '#fff', '#ffe8a3', D.neck('#fff') + D.belt('#d9d9ee') + D.bow('#e8dcff') + D.lace('#fff') + D.ruf('rgba(200,190,235,.5)') + D.glit('#fff'), X.veil('#fff', .55) + X.tiara('#ffd978', '#fff')),
      dress('wed2', '💍', 'زفاف عاجي بلؤلؤ', 'wed', IV, '#f6ecd2', '#e8d8aa', D.pearls('#fff') + D.belt('#e8d8aa') + D.lace('#e8d8aa') + D.ruf('rgba(200,170,100,.45)') + D.dots('#fff', 1.1), X.crown(['#fff', '#ffe8f0', '#fff6c8'])),
      dress('wed3', '🌸', 'زفاف وردي ناعم', 'wed', ['#fff0f6', '#ffd0e2', '#ffb0cd'], '#fff', '#ff8fb8', D.neck('#fff') + D.belt('#ff8fb8') + D.bow('#ff6fa5') + D.lace('#fff') + D.hearts('#fff'), X.veil('#ffe0ee', .6) + X.bow('#ff8fb8', '#ff6fa5', 60, 12, .9)),
      dress('wed4', '✨', 'زفاف ذهبي لامع', 'wed', ['#fff3c9', '#ffd978', '#e8b13c'], '#f4d27a', '#ffd978', D.neck('#fff3c9') + D.belt('#fff3c9') + D.stars('#fff') + D.lace('#fff3c9') + D.glit('#fff'), X.tiara('#fff3c9', '#ff8fc1')),
      dress('wed5', '💙', 'زفاف سماوي', 'wed', ['#f0fbff', '#c4ecff', '#8fd6f5'], '#fff', '#8fd6f5', D.neck('#fff') + D.belt('#8fd6f5') + D.bow('#5bbbea') + D.lace('#fff') + D.stars('#fff'), X.veil('#e6f7ff', .55) + X.tiara('#e6f7ff', '#5bbbea')),
      dress('wed6', '🤍', 'زفاف دانتيل فخم', 'wed', ['#ffffff', '#f4eefa', '#e2d6f2'], '#fff', '#fff', D.neck('#fff') + D.ruf('#fff') + D.lace('#fff') + D.dots('#fff', 1.7) + D.belt('#c9b8ea'), X.veil('#fff', .7) + X.crown(['#fff', '#e9dcff'])),
      // ——— أفراح
      dress('par1', '🎉', 'فرح ذهبي', 'party', ['#fff0b8', '#ffd24d', '#e0a40f'], '#f4d27a', '#ffd24d', D.neck('#fff') + D.belt('#fff6d6') + D.stars('#fff') + D.lace('#fff6d6'), X.tiara('#fff6d6', '#ff8fc1')),
      dress('par2', '💜', 'فرح بنفسجي لامع', 'party', ['#e6d2ff', '#b27cf0', '#7e44c9'], '#e6d2ff', '#c9a0ff', D.neck('#f4e8ff') + D.belt('#f4e8ff') + D.glit('#fff') + D.ruf('rgba(255,255,255,.45)') + D.lace('#f4e8ff'), X.tiara('#ead9ff', '#fff')),
      dress('par3', '❤️', 'فرح أحمر', 'party', ['#ff9aa8', '#e8344f', '#a8142c'], '#ffd978', '#ffd978', D.neck('#ffd978') + D.belt('#ffd978') + D.bow('#ffd978') + D.dots('#ffd978', 1.2) + D.lace('#ffd978'), X.band('#ffd978', '<circle cx="60" cy="17" r="2.6" fill="#fff"/>')),
      dress('par4', '🩵', 'فرح فيروزي مطرز', 'party', ['#a8f5ec', '#2fcdb8', '#118c7c'], '#f4d27a', '#f4d27a', D.neck('#f4d27a') + D.belt('#f4d27a') + D.ruf('rgba(244,210,122,.7)') + D.stars('#ffe9a8') + D.lace('#f4d27a'), X.tiara('#f4d27a', '#fff')),
      dress('par5', '🎀', 'فرح وردي بفيونكات', 'party', ['#ffd6ea', '#ff9ac8', '#e5569b'], '#fff', '#ff6fa5', D.neck('#fff') + D.belt('#fff') + D.bow('#fff') + D.hearts('#fff') + D.lace('#fff'), X.bow('#ff6fa5', '#fff', 46, 18, .9) + X.bow('#ff6fa5', '#fff', 74, 18, .9)),
      dress('par6', '🌟', 'فرح أزرق نجوم', 'party', ['#a9c8ff', '#5b86f0', '#2c4fb8'], '#fff', '#ffd978', D.neck('#fff') + D.belt('#ffd978') + D.stars('#ffe9a8') + D.lace('#ffd978'), X.band('#ffd978', star(60, 18, .9, '#fff'))),
      dress('par7', '🧡', 'فرح برتقالي', 'party', ['#ffd9a8', '#ff9a3c', '#d9611a'], '#fff', '#ffd978', D.neck('#fff') + D.belt('#fff') + D.flw(['#fff', '#ffe08a']) + D.lace('#fff'), X.crown(['#fff', '#ffd978', '#ffb3c9'])),
      dress('par8', '💚', 'فرح أخضر زمردي', 'party', ['#b9f2c8', '#35b869', '#17773d'], '#f4d27a', '#f4d27a', D.neck('#f4d27a') + D.belt('#f4d27a') + D.dots('#ffe9a8', 1.3) + D.lace('#f4d27a'), X.tiara('#f4d27a', '#fff')),
      // ——— شتوي
      dress('win2', '🧥', 'معطف وردي', 'winter', ['#ffc4dd', '#ff8fbd', '#e0508f'], '#6b3f3a', '#fff', D.fur('#fff') + D.btn('#fff') + D.hemfur('#fff') + D.belt('rgba(255,255,255,.5)'), X.beanie('#ff8fbd', '#fff', '#fff')),
      dress('win3', '❄️', 'ثلجي أبيض وأزرق', 'winter', ['#f3fbff', '#cfeeff', '#9fd8f5'], '#fff', '#fff', D.fur('#fff') + D.hemfur('#fff') + D.stars('#fff') + D.btn('#7ec8ea'), X.beanie('#9fd8f5', '#fff', '#fff')),
      dress('win4', '🦌', 'كنزة صوف وبنطلون', 'winter', ['#ffb0a0', '#e55a46', '#a8321f'], '#5a3a2a', '#fff', null, null),
      two('win5', '🧶', 'جاكيت أزرق', 'winter', ['#a4c8ff', '#4c82e8', '#2a53b0'], '#fff', '#fff', '#4c82e8', TOPB + LAPEL('#2a53b0', '#fff') + D.btn('#fff') + PANT('#2d3f78'), X.beanie('#4c82e8', '#fff', '#ffd978')),
      dress('win6', '🧣', 'قطيفة بنية دافئة', 'winter', ['#e8c8a8', '#b88458', '#7a5030'], '#4a2e20', '#fff2d8', D.fur('#fff2d8') + D.btn('#fff2d8') + D.hemfur('#fff2d8'), X.beanie('#b88458', '#fff2d8', '#fff2d8')),
      dress('win7', '🎄', 'شتوي أحمر وأخضر', 'winter', ['#ff9a9a', '#d92f3a', '#8f1420'], '#1f7a45', '#2fa862', D.fur('#fff') + D.hemfur('#fff') + D.belt('#1f7a45') + D.btn('#fff'), X.cap('#d92f3a', '#fff')),
      two('win8', '⛄', 'بنطلون وكنزة مخططة', 'winter', ['#ffffff', '#e8f0ff', '#c8d8f8'], '#c33', '#e33', '#ffffff', TOPB + D.str(86, '#e84a5f', 2.2) + D.str(91, '#e84a5f', 2.2) + PANT('#34406e'), X.beanie('#e84a5f', '#fff', '#fff')),
      // ——— صيفي
      dress('sum2', '🍋', 'فستان ليمون', 'summer', ['#fffbb0', '#ffee55', '#e6c800'], '#fff', '#7bd88f', D.neck('#fff') + D.belt('#fff') + D.dots('#fff', 1.6) + D.lace('#fff'), X.cap('#ffee55', '#e6c800')),
      dress('sum3', '🍉', 'فستان بطيخ', 'summer', ['#ffa8b5', '#ff5470', '#d92a4c'], '#7bd88f', '#7bd88f', D.neck('#7bd88f') + D.belt('#7bd88f') + D.dots('#2a1f1f', 1.3) + D.lace('#7bd88f'), X.band('#7bd88f')),
      dress('sum4', '⛵', 'بحري مخطط', 'summer', ['#ffffff', '#f1f6ff', '#dbe6fb'], '#fff', '#2c4fb8', D.str(103, '#2c4fb8') + D.str(108, '#2c4fb8') + D.str(113, '#2c4fb8') + D.str(118, '#2c4fb8') + D.neck('#2c4fb8') + D.bow('#e8344f'), X.cap('#fff', '#2c4fb8')),
      dress('sum5', '🌺', 'استوائي بالزهور', 'summer', ['#fff3c4', '#ffc27a', '#ff8f5a'], '#ffb3c9', '#ff6fa5', D.flw(['#ff5470', '#fff', '#ff8fb8']) + D.neck('#7bd88f') + D.belt('#7bd88f'), X.crown(['#ff5470', '#fff', '#ffb3c9'])),
      two('sum6', '👙', 'مايوه سباحة', 'summer', ['#9ff0f0', '#3cc6d8', '#1ea0b8'], '#ffd84f', '#ffd84f', SKINC, TOPB + '<path d="M46 96 L74 96 L74.6 101 Q60 105 45.4 101Z" fill="#3cc6d8"/><path d="M51 79 L50 74 M69 79 L70 74" stroke="#3cc6d8" stroke-width="2"/>' + star(60, 88, .7, '#fff'), X.cap('#ffd84f', '#ff8f3c')),
      two('sum7', '🌴', 'شورت جينز وتوب', 'summer', ['#ffd0e2', '#ff9ac4', '#e5569b'], '#fff', '#ff6fa5', '#ff9ac4', TOPB + heart(60, 88, 1.6, '#fff') + SHORTP('#5b8fdd') + '<path d="M50 104 L70 104" stroke="#8fb4f0" stroke-width="1"/>', X.band('#ff6fa5')),
      dress('sum8', '🍦', 'فستان آيس كريم', 'summer', ['#e8fff4', '#a8f0cf', '#5ad6a0'], '#ffb3c9', '#ff9ac4', D.neck('#ffb3c9') + D.belt('#ffb3c9') + D.dots('#ffb3c9', 1.8) + D.dots('#fff3b0', 1.0) + D.lace('#ffb3c9'), X.bow('#ffb3c9', '#ff6fa5')),
      // ——— بدلات
      two('suit1', '🤵', 'بدلة رسمية سوداء', 'suit', ['#4a4a5a', '#2a2a36', '#15151d'], '#15151d', '#2a2a36', '#2a2a36', TOPB + LAPEL('#15151d', '#fff') + D.bow('#e8344f') + PANT('#1d1d28'), X.band('#2a2a36')),
      two('suit2', '🕴️', 'بدلة بيضاء', 'suit', ['#ffffff', '#f4f4fb', '#dcdcec'], '#ffffff', '#fff', '#fafafa', TOPB + LAPEL('#d4d4e6', '#fff') + D.bow('#ff6fa5') + PANT('#f2f2fa'), X.tiara('#fff', '#ffd978')),
      two('suit3', '💼', 'بدلة كحلي', 'suit', ['#5b78c9', '#2f4a9a', '#1c2f6e'], '#1c2f6e', '#3b5bc0', '#2f4a9a', TOPB + LAPEL('#1c2f6e', '#fff') + D.bow('#ffd978') + PANT('#24397f'), X.band('#ffd978')),
      two('suit4', '🌷', 'بدلة وردي', 'suit', ['#ffc9de', '#ff8fbd', '#e0508f'], '#fff', '#ff6fa5', '#ff8fbd', TOPB + LAPEL('#e0508f', '#fff') + D.bow('#fff') + PANT('#ff9ac4'), X.bow('#ff6fa5', '#fff', 60, 12, .9)),
      two('suit5', '🎩', 'بدلة عرس (توكسيدو)', 'suit', ['#4a4a5a', '#2a2a36', '#15151d'], '#15151d', '#fff', '#2a2a36', TOPB + LAPEL('#15151d', '#fff') + '<path d="M60 84 L54 81 L54 87Z M60 84 L66 81 L66 87Z" fill="#d92f3a"/><circle cx="60" cy="84" r="1.4" fill="#a8142c"/>' + PANT('#15151d') + D.btn('#ffd978'), X.tiara('#2a2a36', '#ffd978')),
      two('suit6', '🟤', 'بدلة بنية أنيقة', 'suit', ['#d4a878', '#a87a48', '#6a4624'], '#3a2414', '#ffd978', '#a87a48', TOPB + LAPEL('#6a4624', '#fff2d8') + D.bow('#d92f3a') + PANT('#8a6034'), X.cap('#a87a48', '#6a4624')),
      two('suit7', '🌿', 'بدلة خضراء', 'suit', ['#a8e0b8', '#3fa862', '#1f6e3a'], '#fff', '#ffd978', '#3fa862', TOPB + LAPEL('#1f6e3a', '#fff') + D.bow('#ffd978') + PANT('#2f8a50'), X.band('#ffd978')),
      two('suit8', '🧑‍🍳', 'زي الطباخة', 'suit', ['#ffffff', '#f6f6fb', '#e0e0ee'], '#fff', '#fff', '#fff', TOPB + D.btn('#9aa') + '<path d="M44 97 L76 97 L84 122 Q60 128 36 122Z" fill="#fff"/>' + '<path d="M44 97 L76 97 L77 101 L43 101Z" fill="#d92f3a"/>', X.chef('#fff')),
      // ——— نوم
      dress('pj2', '🐱', 'بيجاما قطة', 'sleep', ['#ffe0ec', '#ffb6d0', '#f58fb4'], '#ffd0e2', '#ffb6d0', D.neck('#fff') + D.dots('#fff', 1.3) + D.btn('#fff') + D.lace('#fff'), X.ears('#ffb6d0', '#ffd6e6')),
      dress('pj3', '🌠', 'قميص نوم ناعم', 'sleep', ['#e6ecff', '#b8c8f8', '#8aa0e8'], '#d0dcff', '#ffe28a', D.neck('#fff') + D.stars('#ffe28a') + D.lace('#fff') + D.belt('#fff'), X.beanie('#b8c8f8', '#fff', '#ffe28a')),
      // ——— رياضة
      two('spo2', '🏃‍♀️', 'تدريب رياضي طويل', 'sport', ['#d0c4ff', '#8f78f0', '#5a3fc4'], '#fff', '#fff', '#8f78f0', TOPB + D.btn('#fff') + '<path d="M60 80 L60 98" stroke="#fff" stroke-width="1.2"/>' + PANT('#4a36a8') + '<path d="M47 99 L47 125 M73 99 L73 125" stroke="#fff" stroke-width="1.4"/>', X.band('#fff')),
      two('spo3', '🤸‍♀️', 'جمباز', 'sport', ['#ffb0d4', '#ff6fa8', '#d0387a'], '#ffd0e2', '#fff', '#ff6fa8', TOPB + '<path d="M46 96 L74 96 L74.6 101 Q60 105 45.4 101Z" fill="#ff6fa8"/>' + star(60, 88, .7, '#fff'), X.band('#fff')),
      // ——— تراثي
      dress('tra2', '🧕', 'عباية صغيرة', 'trad', ['#555566', '#2a2a36', '#15151d'], '#15151d', '#ffd978', D.neck('#ffd978') + D.belt('#ffd978') + D.lace('#ffd978') + D.dots('#ffd978', 1.1), X.hijab('#2a2a36')),
      dress('tra3', '🏵️', 'ثوب تراثي أحمر', 'trad', ['#ff9a9a', '#d92f3a', '#8f1420'], '#ffd978', '#ffd978', D.neck('#ffd978') + D.belt('#ffd978') + D.ruf('#ffd978') + D.dots('#ffd978', 1.2) + D.lace('#ffd978'), X.crown(['#ffd978', '#fff'])),
      dress('tra4', '💠', 'ثوب تراثي أزرق', 'trad', ['#a8dcff', '#3ba0e8', '#1c64b0'], '#ffd978', '#ffd978', D.neck('#ffd978') + D.belt('#ffd978') + D.ruf('#ffd978') + D.stars('#ffd978') + D.lace('#ffd978'), X.band('#ffd978', '<circle cx="60" cy="17" r="2.4" fill="#fff"/>')),
      // ——— أزياء وتنكر
      dress('fun2', '🦋', 'فراشة', 'fun', ['#ffe0f4', '#d99aff', '#a05ae0'], '#ffd0ff', '#c9a0ff', D.neck('#fff') + D.belt('#fff') + D.hearts('#fff') + D.lace('#fff'), X.wings('#d99aff') + X.antenna('#d99aff')),
      dress('fun3', '🧚', 'حورية', 'fun', ['#d8fff0', '#8fe8c8', '#3fc79a'], '#d8fff0', '#8fe8c8', D.neck('#fff') + D.ruf('rgba(255,255,255,.6)') + D.glit('#fff') + D.lace('#fff'), X.crown(['#fff', '#ffb3c9', '#e9dcff']) + X.wings('#8fe8c8')),
      dress('fun4', '🧙‍♀️', 'ساحرة صغيرة', 'fun', ['#c9a8ff', '#7a44d0', '#43208f'], '#2a1a4a', '#b57bff', D.neck('#ffd978') + D.belt('#ffd978') + D.stars('#ffd978') + D.lace('#ffd978'), X.witch('#2a1a4a')),
      dress('fun5', '🐝', 'نحلة', 'fun', ['#fff08a', '#ffd21a', '#d9a800'], '#2a2a33', '#2a2a33', D.str(104, '#2a2a33', 3) + D.str(111, '#2a2a33', 3) + D.str(118, '#2a2a33', 3) + D.neck('#2a2a33'), X.antenna('#ffd21a') + X.wings('#cfeeff')),
      dress('fun6', '🐱', 'قطة', 'fun', ['#e8e0f4', '#b8a8d8', '#8a78b8'], '#fff', '#ffb3c9', D.neck('#fff') + D.patch('#fff') + '<path d="M52 108 L50 112 M68 108 L70 112" stroke="#8a78b8" stroke-width="1.2"/>' + D.lace('#fff'), X.ears('#8a78b8', '#ffb3c9')),
      dress('fun7', '🦄', 'يونيكورن', 'fun', ['#fff0fa', '#ffd0f0', '#f59ad8'], '#e6d2ff', '#c9a0ff', D.neck('#fff') + D.stars('#fff') + D.hearts('#c9a0ff') + D.lace('#e6d2ff'), `<path d="M60 -8 L55 17 L65 17Z" fill="#ffd978" stroke="#e0a40f" stroke-width=".8"/><path d="M58 4 L63 2 M57 10 L64 8" stroke="#fff" stroke-width="1"/>` + X.ears('#fff0fa', '#ffb3c9')),
      dress('fun8', '🍓', 'فراولة', 'fun', ['#ffb0b8', '#ff4f66', '#c91f3c'], '#7bd88f', '#7bd88f', D.neck('#7bd88f') + D.dots('#fff3b0', 1.1) + D.belt('#7bd88f') + D.lace('#7bd88f'), `<path d="M44 24 Q60 4 76 24 Q60 18 44 24Z" fill="#46b86a"/><path d="M52 20 L60 6 L68 20Z" fill="#7bd88f"/>`)
    );
    // بدائل أبسط لعنصر win4 (كنزة وبنطلون) بعد التعريف
    OUT.splice(OUT.findIndex(o => o.id === 'win4'), 1,
      two('win4', '🦌', 'كنزة صوف وبنطلون', 'winter', ['#ffb0a0', '#e55a46', '#a8321f'], '#5a3a2a', '#fff', '#e55a46', TOPB + D.str(84, '#fff', 1.6) + D.str(89, '#fff', 1.6) + D.str(94, '#fff', 1.6) + PANT('#6a4a3a'), X.beanie('#e55a46', '#fff', '#fff')));
    HAIR.push(
      { id: 'high', e: '💁‍♀️', n: 'ذيل عالي', g: ['HsHigh'] }, { id: 'side', e: '🎀', n: 'ذيل جانبي', g: ['HsSide'] }, { id: 'sbraid', e: '🪢', n: 'ضفيرة جانبية', g: ['HsSBraid'] },
      { id: 'cbraid', e: '👑', n: 'ضفيرة تاج', g: ['HsCBraid'] }, { id: 'puffs', e: '☁️', n: 'كرتين منفوشتين', g: ['HsPuffs'] }, { id: 'hipig', e: '🎀', n: 'ذيلين عاليين', g: ['HsHiPig'] },
      { id: 'hbun', e: '💗', n: 'بونيين قلب', g: ['HsHBun'] }, { id: 'bowl', e: '🎀', n: 'مفتوح بفيونكة', g: ['Hbk', 'HsBowL'] }
    );
    HCOL.push(['عسلي', '#d6a060', '#a8742f', '#6b4318', '#c9954e'], ['نحاسي', '#e0763a', '#b04a14', '#6a2a08', '#d9743a'], ['أحمر', '#e8505a', '#b02a36', '#6b1020', '#d94450'], ['وردي', '#ffc0dc', '#ff8fbd', '#d0508f', '#ff8fbd'], ['بنفسجي', '#d2a8ff', '#a06ae8', '#6a3aaa', '#a06ae8'], ['أزرق', '#a8d4ff', '#5a9ef0', '#2a5ec0', '#5a9ef0'], ['فضي', '#f4f4fa', '#d0d0e0', '#9a9ab0', '#d8d8e8'], ['أخضر', '#a8f0c8', '#4cd08a', '#1f8a56', '#4cd08a'], ['أسود فاحم', '#4a4a5a', '#1c1c26', '#08080c', '#3a3a48']);
    const flw1 = (x, y, c) => `<g transform="translate(${x},${y})"><g fill="${c}">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-2.6" rx="2" ry="2.8" transform="rotate(${a})"/>`).join('')}</g><circle r="1.7" fill="#ffd05a"/></g>`;
    ACC.push(
      { id: 'tiara', e: '👑', n: 'تاج صغير', x: X.tiara('#ffd978', '#ff8fc1') },
      { id: 'bfly', e: '🦋', n: 'فراشة', x: '<g transform="translate(82,24) rotate(15)"><ellipse cx="-5" cy="-2" rx="5.4" ry="4" fill="#c9a0ff"/><ellipse cx="5" cy="-2" rx="5.4" ry="4" fill="#ff9ac8"/><ellipse cx="-3.6" cy="4" rx="3.6" ry="2.8" fill="#9a78e8"/><ellipse cx="3.6" cy="4" rx="3.6" ry="2.8" fill="#ff6fa5"/><rect x="-.7" y="-5" width="1.4" height="11" rx=".7" fill="#4a3a5a"/></g>' },
      { id: 'rband', e: '🎗️', n: 'عصبة قماش', x: '<path d="M31 41 Q60 15 89 41" fill="none" stroke="#ff6fa5" stroke-width="5.4" stroke-linecap="round"/><path d="M33 40 Q60 19 87 40" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1.2" stroke-dasharray="2 3"/>' },
      { id: 'pband', e: '🤍', n: 'عصبة لؤلؤ', x: [[34, 36], [38, 29], [44, 23], [51, 19], [60, 17], [69, 19], [76, 23], [82, 29], [86, 36]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.3" fill="#fff" stroke="#e6dcf0" stroke-width=".6"/>`).join('') },
      { id: 'cears', e: '🐱', n: 'أذن قطة', x: X.ears('#8a78b8', '#ffb3c9') },
      { id: 'earr', e: '💎', n: 'حلق لامع', x: '<g><circle cx="30.4" cy="59" r="1.7" fill="#ffd978"/><path d="M30.4 60.6 L28.6 66 L32.2 66Z" fill="#7be0ff"/><circle cx="89.6" cy="59" r="1.7" fill="#ffd978"/><path d="M89.6 60.6 L87.8 66 L91.4 66Z" fill="#7be0ff"/></g>' },
      { id: 'neck', e: '📿', n: 'قلادة قلب', x: '<path d="M51 78 Q60 90 69 78" fill="none" stroke="#ffd978" stroke-width="1.4"/><path transform="translate(60,88.5) scale(1.5)" d="M0 2 C-4 -1 -3 -4 0 -2.4 C3 -4 4 -1 0 2Z" fill="#ff6fa5"/>' },
      { id: 'fpin', e: '🌺', n: 'دبوس زهرة', x: flw1(82, 24, '#ff7fae') },
      { id: 'bbow', e: '🎀', n: 'فيونكة كبيرة', x: X.bow('#7bb8ff', '#4a8fe0', 60, 10, 1.5) },
      { id: 'hpins', e: '💗', n: 'مشابك قلوب', x: '<g fill="#ff6fa5"><path transform="translate(40,26) scale(1.7)" d="M0 2 C-4 -1 -3 -4 0 -2.4 C3 -4 4 -1 0 2Z"/><path transform="translate(82,26) scale(1.7)" d="M0 2 C-4 -1 -3 -4 0 -2.4 C3 -4 4 -1 0 2Z"/></g>' },
      { id: 'scrown', e: '🌟', n: 'تاج نجوم', x: '<path d="M31 41 Q60 15 89 41" fill="none" stroke="#ffd978" stroke-width="2.4" stroke-linecap="round"/>' + [[40, 31], [50, 22], [60, 18], [70, 22], [80, 31]].map(([x, y]) => `<path transform="translate(${x},${y}) scale(.7)" d="M0-6l1.7 3.8 4.2.5-3.1 2.8.9 4.1L0 3l-3.7 2.2.9-4.1-3.1-2.8 4.2-.5z" fill="#ffd84f" stroke="#e5b020" stroke-width=".6"/>`).join('') }
    );
    const CATOF = { dress: 'party', princess: 'party', summer: 'summer', eid: 'trad', iraqi: 'trad', school: 'casual', winter: 'winter', salo: 'casual', pj: 'sleep', bunny: 'fun', shorts: 'summer', skirt: 'casual', sport: 'sport', tutu: 'party', ladybug: 'fun', beach: 'summer', overall: 'casual', rainbow: 'fun' };
    OUT.forEach(o => { o.cat = o.cat || CATOF[o.id] || 'fun'; });
  }
  const OCATS = [['all', '✨ الكل'], ['wed', '👰 أعراس'], ['party', '🎉 أفراح'], ['suit', '🤵 بدلات'], ['winter', '❄️ شتوي'], ['summer', '☀️ صيفي'], ['casual', '👚 يومي'], ['sport', '🏃‍♀️ رياضة'], ['sleep', '🌙 نوم'], ['trad', '🏺 تراثي'], ['fun', '🦄 أزياء']];

  // ===== المكياج (يُطبَّق على وجهها + لون أحمر الشفاه) =====
  const cheeks = (c, o) => `<ellipse cx="38" cy="59" rx="7.6" ry="5.2" fill="${c}" opacity="${o}"/><ellipse cx="82" cy="59" rx="7.6" ry="5.2" fill="${c}" opacity="${o}"/>`;
  const shadow = (c, o) => `<ellipse cx="47" cy="43" rx="8.4" ry="4.8" fill="${c}" opacity="${o}"/><ellipse cx="73" cy="43" rx="8.4" ry="4.8" fill="${c}" opacity="${o}"/>`;
  const liner = '<path d="M40.6 46.4 Q37 44.4 35 41.6 M79.4 46.4 Q83 44.4 85 41.6" fill="none" stroke="#2a140b" stroke-width="1.7" stroke-linecap="round"/>';
  const gems = '<circle cx="41" cy="58.6" r="1.1" fill="#7be0ff"/><circle cx="44.6" cy="60" r=".8" fill="#fff"/><circle cx="79" cy="58.6" r="1.1" fill="#7be0ff"/><circle cx="75.4" cy="60" r=".8" fill="#fff"/>';
  const hilite = '<ellipse cx="40" cy="53.4" rx="3.2" ry="1.5" fill="#fff" opacity=".4"/><ellipse cx="80" cy="53.4" rx="3.2" ry="1.5" fill="#fff" opacity=".4"/>';
  const MK = [
    { id: 'none', e: '🚫', n: 'بدون', svg: '' },
    { id: 'nat', e: '🌷', n: 'طبيعي', lip: '#e0707f', lw: 2.4, svg: cheeks('#ff8fa8', .32) },
    { id: 'rose', e: '🌸', n: 'خدود وردية', lip: '#ff6f9a', lw: 2.6, svg: cheeks('#ff5f8c', .5) },
    { id: 'red', e: '💄', n: 'أحمر شفاه', lip: '#d4143c', lw: 3.2, svg: cheeks('#ff8fa8', .25) },
    { id: 'glam', e: '💅', n: 'جلام بنفسجي', lip: '#c2185b', lw: 3, svg: shadow('#b57bff', .55) + liner + cheeks('#ff8fa8', .35) },
    { id: 'gold', e: '✨', n: 'ذهبي حفلات', lip: '#c0392b', lw: 3, svg: shadow('#f4c542', .6) + liner + gems + hilite },
    { id: 'bride', e: '👰', n: 'عروس', lip: '#e0607a', lw: 2.8, svg: shadow('#ffc0d4', .55) + cheeks('#ffb098', .4) + hilite },
    { id: 'smoky', e: '🖤', n: 'دخاني', lip: '#a02a4a', lw: 2.8, svg: shadow('#5a4a6a', .6) + liner },
    { id: 'blue', e: '💙', n: 'أزرق سماوي', lip: '#ff7aa8', lw: 2.6, svg: shadow('#5bbbea', .55) + liner + cheeks('#ff9ab8', .3) },
    { id: 'sparkle', e: '🌟', n: 'لمعة', lip: '#ff7fbf', lw: 2.8, svg: cheeks('#ff9ac8', .35) + '<g fill="#fff" opacity=".95"><circle cx="36" cy="57" r=".9"/><circle cx="40" cy="61" r=".8"/><circle cx="44" cy="57.6" r=".7"/><circle cx="84" cy="57" r=".9"/><circle cx="80" cy="61" r=".8"/><circle cx="76" cy="57.6" r=".7"/></g>' + hilite },
    { id: 'frk', e: '🟤', n: 'نمش', lip: '', svg: cheeks('#ff9aa8', .22) + '<g fill="#c98a62" opacity=".7">' + [[50, 56], [54, 58], [46, 58.6], [70, 56], [66, 58], [74, 58.6], [41, 55], [79, 55]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8"/>`).join('') + '</g>' },
    { id: 'bfly', e: '🦋', n: 'فراشة على الخد', lip: '#ff7fae', lw: 2.6, svg: '<g transform="translate(83,61) scale(.85)"><ellipse cx="-3.6" cy="-2" rx="3.8" ry="2.7" fill="#ff7fbf" transform="rotate(-25 -3.6 -2)"/><ellipse cx="3.6" cy="-2" rx="3.8" ry="2.7" fill="#c9a0ff" transform="rotate(25 3.6 -2)"/><ellipse cx="-2.6" cy="2.4" rx="2.6" ry="2" fill="#9a78e8"/><ellipse cx="2.6" cy="2.4" rx="2.6" ry="2" fill="#ff6fa5"/></g>' },
    { id: 'hrt', e: '💗', n: 'قلب على الخد', lip: '#ff7fae', lw: 2.6, svg: '<path transform="translate(82,60) scale(2.4)" d="M0 2 C-4 -1 -3 -4 0 -2.4 C3 -4 4 -1 0 2Z" fill="#ff4f86" opacity=".85"/>' },
    { id: 'star', e: '⭐', n: 'نجمة بجنب العين', lip: '', svg: '<path transform="translate(84,50) scale(.9)" d="M0-6l1.7 3.8 4.2.5-3.1 2.8.9 4.1L0 3l-3.7 2.2.9-4.1-3.1-2.8 4.2-.5z" fill="#ffd84f" stroke="#e5b020" stroke-width=".5"/>' + cheeks('#ff9ac8', .25) },
    { id: 'cat', e: '🐱', n: 'وجه قطة', lip: '', svg: '<ellipse cx="60" cy="56" rx="2.4" ry="1.6" fill="#ff7fa0"/><path d="M30 57 L42 58.4 M30 62 L42 60.6 M90 57 L78 58.4 M90 62 L78 60.6" stroke="#4a3a5a" stroke-width="1" stroke-linecap="round"/>' },
    { id: 'rain', e: '🌈', n: 'قوس قزح', lip: '#ff7fae', lw: 2.6, svg: ['#ff5f6f', '#ffc94a', '#5ad68a', '#5aa8ff'].map((c, i) => `<path d="M${76 + i * 1.8} 62 Q${84 + i * 1.8} 52 ${92 - i * .6} 60" fill="none" stroke="${c}" stroke-width="1.3" opacity=".85"/>`).join('') }
  ];
  // يطبّق الملابس والتسريحة على أي نسخة من الرسم (الحقيقية أو المعاينة)
  function look(el, pre, st) {
    st = st || KD;
    const g = id => el.querySelector('#' + pre + id), o = OUT.find(x => x.id === st.outfit) || OUT[0], hc = HCOL[st.hcol] || HCOL[0], U = t => (t || '').replace(/url\(#k/g, 'url(#' + pre);
    ['g1', 'g2', 'g3'].forEach((id, i) => { const n = g(id); if (n) n.setAttribute('stop-color', o.c[i]); });
    ['h1', 'h2', 'h3'].forEach((id, i) => { const n = g(id); if (n) n.setAttribute('stop-color', hc[i + 1]); });
    const dx = g('Dx'), hx = g('Hx'), ac = g('Ac'), dr = g('Dr'); if (dx) dx.innerHTML = U(o.d); if (hx) hx.innerHTML = U(o.x); if (dr) dr.style.display = o.b ? 'none' : '';
    if (ac) ac.innerHTML = U((ACC.find(x => x.id === (st.acc || 'none')) || ACC[0]).x);
    const hs = HAIR.find(h => h.id === st.hair) || HAIR[0];
    HAIR.forEach(h => h.g.forEach(id => { const n = g(id); if (n) n.style.display = 'none'; })); hs.g.forEach(id => { const n = g(id); if (n) n.style.display = ''; });
    { const mp = MK.find(m => m.id === (st.mk || 'none')) || MK[0], mkg = g('Mk'), mo = g('Mo'); if (mkg) mkg.innerHTML = U(mp.svg || ''); if (mo) { if (mp.lip) { mo.style.stroke = mp.lip; mo.style.strokeWidth = mp.lw || 2.8; } else { mo.style.removeProperty('stroke'); mo.style.removeProperty('stroke-width'); } } }
    el.style.setProperty('--ksh', o.sh); el.style.setProperty('--khr', o.hr);
    if (o.sl) el.style.setProperty('--ksl', o.sl); else el.style.removeProperty('--ksl');
  }
  const applyOut = () => look(root, 'k');
  // ألعاب بيدها (مرسومة وتتحرك مع الذراع)
  const HOLDSVG = {
    bear: '<g transform="translate(0,5)"><circle cx="-5" cy="-7" r="3" fill="#b9773e"/><circle cx="5" cy="-7" r="3" fill="#b9773e"/><ellipse cy="3" rx="7" ry="8" fill="#c88246"/><ellipse cy="5" rx="4" ry="4.5" fill="#efc99a"/><circle cy="-3" r="6.5" fill="#c88246"/><ellipse cy="-1" rx="3.3" ry="2.6" fill="#efc99a"/><circle cx="-2.5" cy="-4" r=".9" fill="#3a2418"/><circle cx="2.5" cy="-4" r=".9" fill="#3a2418"/><ellipse cy="-2" rx="1.2" ry=".8" fill="#3a2418"/><path d="M-3 4 l3 1.6 3-1.6-1.2 3.6-1.8-1-1.8 1z" fill="#ff6b8e"/></g>',
    bunny: '<g transform="translate(0,5)"><ellipse cx="-3.4" cy="-11" rx="2.4" ry="6.4" fill="#fff"/><ellipse cx="3.4" cy="-11" rx="2.4" ry="6.4" fill="#fff"/><ellipse cx="-3.4" cy="-11" rx="1.2" ry="4.6" fill="#ffb9d2"/><ellipse cx="3.4" cy="-11" rx="1.2" ry="4.6" fill="#ffb9d2"/><ellipse cy="4" rx="6.6" ry="7.6" fill="#fff"/><circle cy="-3" r="6" fill="#fff"/><circle cx="-2.2" cy="-3.6" r=".8" fill="#3a2418"/><circle cx="2.2" cy="-3.6" r=".8" fill="#3a2418"/><ellipse cy="-1.6" rx="1" ry=".7" fill="#ff8fb0"/></g>',
    ball: '<g transform="translate(0,6)"><circle r="7.4" fill="#fff"/><path d="M0 0L7.4 0A7.4 7.4 0 0 0 3.7 -6.4Z" fill="#ff6b8e"/><path d="M0 0L-3.7 -6.4A7.4 7.4 0 0 0 -7.4 0Z" fill="#ffd05a"/><path d="M0 0L-3.7 6.4A7.4 7.4 0 0 0 3.7 6.4Z" fill="#5aa8ff"/><circle r="1.4" fill="#fff"/><ellipse cx="-2.6" cy="-3.6" rx="2.4" ry="1.4" fill="#fff" opacity=".6"/></g>',
    balloon: '<g><path d="M0 0 Q4 -14 2 -34" stroke="#888" stroke-width=".7" fill="none"/><ellipse cx="2" cy="-42" rx="8" ry="9.6" fill="#ff5f8c"/><path d="M2 -32.6l-2 3h4z" fill="#ff5f8c"/><ellipse cx="-1.4" cy="-45" rx="2.2" ry="3.4" fill="#fff" opacity=".5"/></g>',
    book: '<g transform="translate(0,6) rotate(-8)"><rect x="-6" y="-8" width="12" height="16" rx="1.4" fill="#7ab8ff"/><rect x="-6" y="-8" width="3" height="16" rx="1" fill="#4a90e2"/><circle cx="1" cy="-2" r="3" fill="#ffd05a"/><path d="M-1 4h7" stroke="#fff" stroke-width="1.2"/></g>',
    doll: '<g transform="translate(0,6)"><path d="M-4.6 -9 Q0 -14 4.6 -9 L5 -3 L-5 -3Z" fill="#ffd05a"/><circle cy="-5" r="4.4" fill="#ffe0c8"/><circle cx="-1.6" cy="-5.4" r=".7" fill="#3a2418"/><circle cx="1.6" cy="-5.4" r=".7" fill="#3a2418"/><path d="M-5 -1 L5 -1 L7 10 L-7 10Z" fill="#c9a0ff"/><rect x="-3.4" y="10" width="2.4" height="4" fill="#ffe0c8"/><rect x="1" y="10" width="2.4" height="4" fill="#ffe0c8"/></g>',
    flower: '<g transform="translate(0,6)"><path d="M0 2 Q-1 -6 0 -14" stroke="#3c9a62" stroke-width="1.6" fill="none"/><g transform="translate(0,-15)" fill="#ff8fb6"><ellipse cy="-4" rx="3" ry="4.4"/><ellipse cy="-4" rx="3" ry="4.4" transform="rotate(72)"/><ellipse cy="-4" rx="3" ry="4.4" transform="rotate(144)"/><ellipse cy="-4" rx="3" ry="4.4" transform="rotate(216)"/><ellipse cy="-4" rx="3" ry="4.4" transform="rotate(288)"/><circle r="2.4" fill="#ffe27a"/></g><ellipse cx="3" cy="-4" rx="3.4" ry="1.4" fill="#4caf6a" transform="rotate(-30 3 -4)"/></g>',
    brush: '<g transform="translate(0,4) rotate(24)"><rect x="-1" y="-10" width="2" height="14" rx="1" fill="#c98f5a"/><path d="M-1.6 -10 L1.6 -10 L1.2 -15 Q0 -19 -1.2 -15Z" fill="#ff6b8e"/></g>'
  };
  const HN = { bear: '🧸 دبدوب', bunny: '🐰 أرنب', ball: '⚽ كرة', balloon: '🎈 بالون', book: '📖 كتاب', doll: '👧 دمية', flower: '🌸 وردة', brush: '🖌️ فرشاة' };
  const HLIST = ['bear', 'bunny', 'ball', 'balloon', 'book', 'doll', 'flower', ''];
  const HOLDOLD = { '🧸': 'bear', '⚽': 'ball', '🎈': 'balloon', '🪁': 'bunny' };
  const heldId = () => HOLDOLD[KD.toy] || KD.toy || '';
  const applyToy = () => { const h = document.querySelector('#kHold'); if (h) h.innerHTML = HOLDSVG[heldId()] || ''; P.kToy.textContent = ''; };
  // نقاط الألعاب تفتح الملابس
  const outPts = () => 0; // كل الملابس مجانية
  const outOk = o => (KD.pts || 0) >= outPts(o);
  // مراحل النمو حسب عمر الحكاية (من ٣٠ أكتوبر ٢٠٢٥)
  const KSTAGE = [
    { d: 0, id: 0, t: 'بدأت تمشي بخطوات صغيرة مترنّحة 🐣' },
    { d: 30, id: 1, t: 'صارت تمشي أثبت وتركض شوية! 👣' },
    { d: 120, id: 2, t: 'صارت تقول بابا وماما بوضوح 🗣️' },
    { d: 240, id: 3, t: 'صارت تحچي جمل قصيرة 💬' },
  ];
  const kStage = () => { const days = age(); let s = KSTAGE[0]; for (const st of KSTAGE) if (days >= st.d) s = st; return s; };
  const applySpeed = () => { const f = [.6, .8, 1, 1][KD.stage ?? 3]; SPEED.walk = 100 * f; SPEED.run = 220 * f; };
  function checkStage() {
    applySpeed();
    const s = kStage();
    if (KD.stage === undefined) { KD.stage = s.id; saveK(); return; } // أول مرة: نسجّل المرحلة بدون إشعار
    if (s.id > KD.stage) { KD.stage = s.id; saveK(); applySpeed(); { const tt = KD.name + ' ' + s.t; pushMoment(tt); toast(tt); say(s.t, 3200); } fx(['🎉', '💗'], 6); }
  }
  function setOut(id) { const oo = OUT.find(x => x.id === id); if (oo && !outOk(oo)) { say('تحتاج نقاط أكثر حتى تنفتح 🔒', 2200); return; } KD.outfit = id; applyOut(); saveK(); say('ملابس جديدة! 👕✨', 2200); snd('yay'); fx(['✨', '💗'], 5); paintRoom(); }

  // ===== جدول حقيقي: ٣ وجبات و٣ نومات حسب ساعة الجهاز =====
  const MEALS = [{ id: 'b', h: 8, n: 'الفطور', e: '🥣' }, { id: 'l', h: 13, n: 'الغداء', e: '🍛' }, { id: 'd', h: 19, n: 'العشاء', e: '🍲' }];
  const NAPS = [{ id: 'n1', h: 10.5, len: 1.25, n: 'قيلولة الصباح', e: '🌤️' }, { id: 'n2', h: 15.5, len: 1.25, n: 'قيلولة العصر', e: '🌥️' }, { id: 'nt', h: 21, len: 10, n: 'نوم الليل', e: '🌙' }];
  const RH = { bored: 45 * 60e3 };
  const hNow = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  const dkey = (off = 0) => { const d = new Date(Date.now() - off * 864e5); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const slotKey = id => (id === 'nt' && hNow() < 7 ? dkey(1) : dkey()) + ':' + id;
  const isDone = id => !!(KD.done && KD.done[slotKey(id)]);
  const markDone = key => { KD.done = KD.done || {}; KD.done[key] = 1; const ks = Object.keys(KD.done); if (ks.length > 40) ks.slice(0, ks.length - 40).forEach(k => delete KD.done[k]); };
  const since = it => { const x = hNow() - it.h; return x < 0 ? x + 24 : x; };
  const untilH = it => { const x = it.h - hNow(); return x <= 0 ? x + 24 : x; };
  const dueMeal = () => MEALS.find(m => since(m) < 3 && !isDone(m.id));
  const dueNap = () => NAPS.find(n => since(n) < (n.id === 'nt' ? 10 : 2.5) && !isDone(n.id));
  const sleepLocked = () => !!KD.sleepUntil && Date.now() < KD.sleepUntil;
  const fmtH = h => new Date(2000, 0, 1, Math.floor(h), Math.round((h % 1) * 60)).toLocaleTimeString(LOC, { hour: 'numeric', minute: '2-digit' });
  const fmtT = ts => new Date(ts).toLocaleTimeString(LOC, { hour: 'numeric', minute: '2-digit' });
  const nextOf = list => list.slice().sort((p, q) => untilH(p) - untilH(q))[0];
  const need = () => {
    const n = Date.now(), dm = dueMeal(), dn = dueNap(), sl = sleepLocked();
    const h = dm ? 1 + since(dm) : clamp(1 - untilH(nextOf(MEALS)) / 4.5, 0, .95);
    const s = sl ? 0 : dn ? 1 + since(dn) : clamp(1 - untilH(nextOf(NAPS)) / 6, 0, .95);
    const b = (n - (KD.played || KD.rested || n)) / RH.bored;
    const m = Math.max(h, s, b); return { h, s, b, w: m === h ? 'h' : m === s ? 's' : 'b', dm, dn };
  };
  let cryT = 0, lastNg = 0, needSince = 0, cryNeed = false, cryWake = false, bedBusy = false;
  const isAsleep = () => K.want.sleep || root.classList.contains('sleeping');
  const msg = (t, ms) => { if (K.vis) say(t, ms); else toast(t); };
  // تنفيذ الأمر: يسكت ويوقف الصوت، وبعدها يضحك
  function obeyed(laugh = true) {
    curA = null; cryNeed = false; cryWake = false; needSince = 0; if (K.mood === 'cry') K.mood = 'happy';
    if (laugh) setTimeout(() => { if (K.vis && !isAsleep()) { snd('laugh'); emote('laugh', 1400); } }, 900);
  }
  const bedPerch = () => { const el = document.getElementById('kScene'); return el ? { el, fx: .16, fy: .52, at: 'floor', name: '#kScene', bed: true } : null; };
  async function goBed() {
    bedBusy = true; const tk = ++TOK; cancelMove(); K.emote = null; closeMenu();
    try {
      let p = bedPerch(), q = p && perchPos(p);
      if (p && (!q || q.y < 150 || q.y > innerHeight - 140)) { try { document.getElementById('kScene').scrollIntoView({ block: 'center' }); } catch (e) { } await wait(120); q = perchPos(p); }
      bedOff = false;
      if (!q) { K.want.sit = 1; K.want.sleep = 1; root.classList.add('sleeping'); return; }
      if (!K.vis || K.x < -60 || K.x > innerWidth + 60) { K.x = q.x; K.y = q.y; K.vis = true; root.classList.add('on'); requestAnimationFrame(() => root.classList.add('vis')); }
      else { say('أبي أنام… 😴', 2200); if (!await MV(tk, q.x, q.y, 'walk')) return; }
      K.face = 1; K.perch = p; K.want.sit = 1; await emote('yawn', 1400); if (!alive(tk) || !sleepLocked()) return;
      K.want.sleep = 1; root.classList.add('sleeping'); snd('hum');
    } finally { bedBusy = false; }
  }
  function startSleep(it) {
    const now = Date.now(); let until;
    if (it.id === 'nt') { const d = new Date(); d.setHours(7, 0, 0, 0); if (d.getTime() <= now) d.setDate(d.getDate() + 1); until = d.getTime(); }
    else until = now + it.len * 36e5;
    KD.sleepUntil = until; KD.sleepSlot = it.id; KD.sleepKey = slotKey(it.id); KD.rested = now; saveK(); obeyed(false); paintRoom();
  }
  function wakeUp(manual) {
    if (KD.sleepKey) markDone(KD.sleepKey);
    const night = KD.sleepSlot === 'nt'; KD.sleepUntil = 0; KD.sleepKey = ''; KD.rested = Date.now(); saveK();
    if (K.want.sleep || isAsleep() || bedBusy) {
      K.want.sleep = 0; root.classList.remove('sleeping'); K.want.sit = 0; const tk = ++TOK; cancelMove();
      snd('yawn'); sayNow(manual ? 'ممم… لسا نعسانة 🥺' : night ? 'صباح الخير ماما! ☀️' : 'صحيت! 🥱', 2800); idle(tk);
    } else if (!K.vis && KD.on) arrive(curView());
    paintRoom();
  }
  setInterval(() => {
    if (!KD.on) return; const t = Date.now();
    if (KD.sleepUntil && t >= KD.sleepUntil) { wakeUp(false); return; }
    if (sleepLocked()) {
      if (K.drag) return;
      if (curView() !== 'kidroom') { if (K.vis || K.want.sleep) { TOK++; cancelMove(); K.want.sleep = 0; K.want.sit = 0; root.classList.remove('sleeping', 'vis'); K.vis = false; } }
      else if (!K.want.sleep && !bedBusy && !hiddenNow()) goBed();
      return;
    }
    const dn = dueNap(); if (dn && since(dn) >= .15) { startSleep(dn); return; } // تنام لحالها
    { const dm0 = dueMeal(); if (dm0 && since(dm0) >= .12 && !K.drag && !MIS && (!PEND) && !autoEating) { autoEat(dm0); return; } } // وتاكل لحالها
    if (!K.vis || hiddenNow()) return;
    const dm = dueMeal(), w = dm ? 'h' : dn ? 's' : null;
    if (KD.cry && w) {
      if (!needSince) { needSince = t; snd('mama'); sayNow(w === 'h' ? 'ماما! جوعانة، وقت ' + dm.n + ' 🍼' : 'ماما… أبي أنام 😴', 3000); }
      if (t - needSince > 10 * 60e3) cryNeed = true; // ما أحد جاها ١٠ دقايق: تبدأ تبچي
    } else { needSince = 0; cryNeed = false; }
    if (cryNeed) K.mood = 'cry'; else if (K.mood === 'cry') K.mood = 'happy';
    if (cryNeed && t - cryT > 7000) {
      cryT = t; snd('cry'); sayNow(w === 'h' ? 'ماما جوعانة 🍼😭' : 'ماما نعسانة 😴😭', 3200);
      fx('💧', 2, { at: { x: K.x, y: K.y - 80 * K.ks }, cls: 'drop' });
    }
  }, 3000);
  let autoEating = false;
  async function autoEat(m) {
    autoEating = true;
    try {
      if (!K.vis || hiddenNow()) { markDone(slotKey(m.id)); KD.fed = Date.now(); saveK(); return; }
      const tk = ++TOK; cancelMove(); markDone(slotKey(m.id)); KD.fed = Date.now(); saveK(); obeyed(false);
      say('ياي ' + m.e + ' وقت ' + m.n + '! 😋', 2800); snd('yum'); fx([m.e, '🍎', '💗'], 5); await emote('eat', 2600); paintRoom(); idle(tk);
    } finally { autoEating = false; }
  }
  async function feed() {
    closeMenu();
    if (sleepLocked()) { msg('🤫 نايمة، لا توقظينها', 2400); return; }
    let m = dueMeal() || MEALS.find(x => { const d = x.h - hNow(); return d > 0 && d <= .5 && !isDone(x.id); });
    if (!m) { const nx = nextOf(MEALS); snd('hum'); msg('شبعانة ماما 😋 ننتظر ' + nx.n + ' الساعة ' + fmtH(nx.h), 3400); return; }
    const tk = ++TOK; cancelMove(); KD.fed = Date.now(); markDone(slotKey(m.id)); saveK(); obeyed(true);
    say('ممم ' + m.e + ' شكراً ماما! 😋', 2800); snd('yum'); fx([m.e, '🍎', '💗'], 6); await emote('eat', 2600); paintRoom(); idle(tk);
  }
  async function sleepNow() {
    closeMenu(); if (sleepLocked()) { wakeUp(true); return; }
    const it = dueNap() || NAPS.find(x => { const d = x.h - hNow(); return d > 0 && d <= .5 && !isDone(x.id); });
    if (!it) { const nx = nextOf(NAPS); msg('مو وقت نومي ماما 🙅‍♀️ أنام ' + nx.n + ' الساعة ' + fmtH(nx.h), 3400); return; }
    startSleep(it);
    if (curView() === 'kidroom') goBed(); else toast(KD.name + ' راحت تنام بغرفتها 😴');
  }
  // قائمة اللمس: كتم/تشغيل الصوت وغيرها
  let menuEl = null, menuT = 0;
  function closeMenu() { clearTimeout(menuT); if (menuEl) { menuEl.remove(); menuEl = null; } }
  // ذوق نور: لعبة ولون وأغنية مفضلة، ولحظات تنحفظ
  const TOYN = { doll: '🧸 دمية', ball: '⚽ كرة', blocks: '🧱 مكعبات', slide: '🛝 مزلقة', bounce: '🎈 نطيطة', easel: '🎨 الرسم', house: '🏠 بيت الدمية', horse: '🐎 الحصان' };
  const KCOL = ['وردي 💗', 'أزرق 💙', 'أصفر 💛', 'بنفسجي 💜', 'أخضر 💚'];
  const favColor = () => KCOL[Math.floor((Date.now() - START) / (30 * 864e5)) % KCOL.length];
  const topKey = o => { const e = Object.entries(o || {}).sort((a, b) => b[1] - a[1])[0]; return e && e[1] > 0 ? e[0] : null; };
  const favToy = () => { const k = topKey(KD.toyCount); return k ? TOYN[k] : 'ما اختارت بعد'; };
  const favSong = () => topKey(KD.songCount) || 'ما اختارت بعد';
  const pushMoment = t => { KD.moments = (KD.moments || []).concat({ t, ts: Date.now() }).slice(-40); saveK(); };
  const echoes = () => (typeof history_ !== 'undefined' ? history_ : []).filter(m => m.role === 'user' && m.text && m.text.length <= 18).map(m => m.text);
  // بطاقة الخصائص: تظهر بالضغط المطوّل ٣ ثواني فقط
  function propsHTML() {
    const nd = need(), bar = (l, v) => `<div class="nb"><span>${l}</span><i><b style="width:${clamp(100 - v * 100, 4, 100)}%"></b></i></div>`;
    const st = K.mood === 'cry' ? '😭 تبچي' : K.want.sleep ? '😴 نايمة' : '😊 مرتاح';
    const out = (OUT.find(o => o.id === KD.outfit) || OUT[0]).n, song = String(favSong()).slice(0, 24);
    return `<div class="kp">
      <div class="kp-av">${K.want.sleep ? '😴' : K.mood === 'cry' ? '😭' : '👧'}</div>
      <div class="kp-h"><b>${esc(KD.name)}</b><span class="kp-pill">${st}</span></div>
      <div class="kp-chips"><span>⭐ ${KD.pts || 0} نقطة</span><span>🤗 ${KD.hugs || 0} حضنة</span><span>👗 ${out}</span></div>
      ${bar('🍼 الشبع', nd.h)}${bar('😴 الراحة', nd.s)}${bar('🧸 اللعب', nd.b)}${bar('💗 المزاج', K.mood === 'cry' ? .9 : .1)}
      <div class="kp-fav"><span>🎨 ${favColor()}</span><span>🧸 ${favToy()}</span><span>🎵 ${esc(song)}</span></div>
    </div>`;
  }
  function menu(withProps = false) {
    closeMenu(); const m = document.createElement('div'); m.id = 'kMenu';
    m.innerHTML = (withProps ? propsHTML() : '') + `<button data-m="mute">${KD.snd ? '🔇 كتم صوتها' : '🔊 تشغيل صوتها'}</button><button data-m="out">👗 ملابس</button><button data-m="joke">😂 نكتة</button><button data-m="toy">🧸 لعبة</button>${K.view === 'garden' ? '<button data-m="pick">🍃 قطف</button>' : ''}`;
    document.body.appendChild(m); menuEl = m;
    const H = m.offsetHeight; let top = K.y - 138 * K.ks - H + 26;
    if (top < 8) top = K.y + 14; // ما فيه مكان فوق: نحطها تحت الطفل
    top = clamp(top, 8, Math.max(8, innerHeight - H - 8));
    m.style.left = clamp(K.x, innerWidth * .44, innerWidth * .56) + 'px'; m.style.top = top + 'px';
  }
  document.addEventListener('pointerdown', e => { if (menuEl && !e.target.closest('#kMenu,#kHit')) closeMenu(); }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest('#kMenu [data-m]'); if (!b) return; const a = b.dataset.m; K.lastAct = Date.now();
    if (a === 'mute') { KD.snd = !KD.snd; saveK(); closeMenu(); if (KD.snd) { say('رجع صوتي! 🔊', 1800); snd('giggle'); } else say('🤫 (صوتها مكتوم)', 2000); }
    else if (a === 'out') { const i0 = OUT.findIndex(o => o.id === KD.outfit); let nx = null; for (let k = 1; k <= OUT.length && !nx; k++) { const c = OUT[(i0 + k) % OUT.length]; if (outOk(c)) nx = c; } if (nx) setOut(nx.id); closeMenu(); }
    else if (a === 'sleep') sleepNow(); else if (a === 'feed') feed();
    else if (a === 'toy') { KD.played = Date.now(); obeyed(true); const T = HLIST; KD.toy = T[(T.indexOf(heldId()) + 1) % T.length]; applyToy(); saveK(); closeMenu(); if (KD.toy) { say('هاي لعبتي! ' + HN[KD.toy], 2000); snd('giggle'); } }
    else if (a === 'joke') { closeMenu(); const tk = ++TOK; cancelMove(); joke(tk).then(() => idle(tk)); }
    else if (a === 'pick') { closeMenu(); const tk = ++TOK; cancelMove(); plantPick(tk).then(() => idle(tk)); }
  });
  // الخجل عند الغزل
  const HOT = /بوس|حضن|همس|شوق|اشتاق|اشتقت|عيون|ضمة|ضمني|ضمج|أحبك|احبك|أحبج|احبج|حبيبي|حبيبتي|🔥|😏|😘|💋|🥰|😍/;
  async function shyAct() {
    if (sleepLocked()) return;
    const tk = ++TOK; cancelMove(); K.mood = 'happy'; say(pick(['ااايي خجلت 🙈', 'هيهي ماما بابا… 🙈💗', 'ما أشوف! 🙈']), 2600); snd('giggle'); fx(['💗', '😊'], 5);
    await emote('shy', 2600); idle(tk);
  }
  // ألعاب الغرفة
  async function playToy(tk, el) {
    obeyed(false);
    const sc = document.getElementById('kScene'); if (!sc) return false;
    const t = el.dataset.t, sr = sc.getBoundingClientRect(), er = el.getBoundingClientRect();
    const p = { el: sc, fx: clamp((er.left + er.width / 2 - sr.left) / sr.width, .1, .9), fy: .8, at: 'floor', name: '#kScene' }; if (!perchPos(p)) return false;
    if (!await hopTo(tk, p)) return false;
    if (t === 'slide') {
      say('مزلقة! أبي أركب 🛝'); snd('yay'); await emote('reach', 1300, { tx: er.left + er.width / 2, ty: er.top + 10 }); if (!alive(tk)) return false;
      say('ويييي! 🛝'); snd('laugh'); K.squash = 1.4; await emote('cheer', 1400);
    } else if (t === 'bounce') { say('نطيطة! هيهي 😆'); snd('laugh'); K.want.sit = 0; await emote('bounce', 3400); fx(['✨', '🎈'], 6); }
    else if (t === 'doll') { KD.toy = 'bear'; applyToy(); say('دميتي! ماما شوفي 🧸'); snd('mama'); await emote('hug', 2000); }
    else if (t === 'easel') { KD.toy = 'brush'; applyToy(); say('أرسم لكم! 🎨'); snd('yay'); await emote('reach', 1500, { tx: er.left + er.width / 2, ty: er.top + er.height * .3 }); if (!alive(tk)) return false; paintEasel(true); say('شوفوا رسمتي! 🖼️'); snd('giggle'); await emote('cheer', 1400); KD.toy = ''; applyToy(); }
    else if (t === 'house') { KD.toy = 'doll'; applyToy(); say('بيت الدمية! 🏠'); snd('coo'); await emote('hug', 2200); }
    else if (t === 'horse') { el.classList.add('rock'); say('حصاني! ويييي 🐎'); snd('laugh'); K.want.sit = 0; await emote('bounce', 3200); el.classList.remove('rock'); fx(['⭐', '💗'], 5); }
    else if (t === 'ball') { KD.toy = ''; applyToy(); if (!await ballPlay(tk)) return false; }
    else { say('أبني بيت! 🧱'); snd('coo'); await emote('clap', 2200); fx('🧱', 4); }
    KD.played = Date.now(); KD.pts = (KD.pts || 0) + 1; KD.toyCount = KD.toyCount || {}; KD.toyCount[t] = (KD.toyCount[t] || 0) + 1; KD.lastToy = t;
    if (!KD.firstToy) { KD.firstToy = 1; pushMoment('أول لعبة بالغرفة 🧸'); } saveK(); if (!alive(tk)) return false; const p2 = choosePerch('kidroom', p); if (p2) await hopTo(tk, p2); return true;
  }
  // ===== لعب واقعي بفيزياء حقيقية: كرة وطائرة وحيوان أليف =====
  let lastPhys = 0;
  function toyObj(ch, sz) { const e = document.createElement('div'); e.textContent = ch; e.dataset.sz = sz; e.style.cssText = `position:fixed;left:0;top:0;z-index:99990;pointer-events:none;font-size:${sz}px;line-height:1;width:${sz}px;height:${sz}px;text-align:center;will-change:transform`; document.body.appendChild(e); return e; }
  function toyPut(e, o) {
    const h = (+e.dataset.sz) / 2, p = `translate(${(o.x - h).toFixed(1)}px,${(o.y - h).toFixed(1)}px)`;
    e.style.transform = o.plane ? `${p} scaleX(${o.vx < 0 ? -1 : 1}) rotate(${(Math.atan2(o.vy, Math.abs(o.vx)) * 57.3 + 45).toFixed(0)}deg)` : `${p} rotate(${(o.r || 0).toFixed(0)}deg)`;
  }
  function simObj(tk, e, o, c) {
    return new Promise(res => {
      const t0 = performance.now(); let last = t0;
      const step = now => {
        if (!alive(tk) || !e.isConnected) return res(false);
        const dt = Math.min(.034, (now - last) / 1000); last = now;
        o.vy += c.g * dt; o.x += o.vx * dt; o.y += o.vy * dt; if (c.wob) o.y += Math.sin(now / 150) * c.wob * dt * 60; o.r = (o.r || 0) + (o.vr || 0) * dt;
        if (o.x < 18) { o.x = 18; o.vx = Math.abs(o.vx) * .8; } else if (o.x > innerWidth - 18) { o.x = innerWidth - 18; o.vx = -Math.abs(o.vx) * .8; }
        if (o.y < 112) { o.y = 112; o.vy = Math.abs(o.vy) * .5; }
        if (o.y > c.fl) { o.y = c.fl; if (c.bounce && Math.abs(o.vy) > 80) { o.vy = -o.vy * c.bounce; o.vx *= .86; o.vr *= .8; } else { o.vy = 0; o.vx *= Math.pow(c.fric, dt * 60); o.vr = o.vx * 1.2; if (Math.abs(o.vx) < 14) o.rest = 1; } }
        toyPut(e, o);
        if (o.rest || now - t0 > c.max) return res(true);
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }
  function chaseObj(tk, o) { let on = true; (async () => { while (on && alive(tk) && !o.rest) { moveTo(clamp(o.x, 40, innerWidth - 40), floorY(), 'run'); await wait(200); } })(); return () => { on = false; }; }
  async function toFloor(tk) { K.want.sit = 0; K.perch = null; const fl = floorY(); if (Math.abs(K.y - fl) > 6 && !await MV(tk, clamp(K.x, 60, innerWidth - 60), fl, 'walk')) return 0; return fl; }
  async function ballPlay(tk) {
    if (!K.vis || hiddenNow()) return false; const fl = await toFloor(tk); if (!fl) return false;
    const e = toyObj('⚽', 30); let stop = null;
    try {
      say(pick(['كرة! نلعب ⚽', 'هسه أركلها! ⚽']), 2400); snd('giggle');
      let d = K.x < innerWidth / 2 ? 1 : -1; K.face = d;
      const o = { x: K.x + 16 * d, y: K.y - 62 * K.ks, vx: d * (240 + Math.random() * 80), vy: -460, r: 0, vr: d * 300 }; emote('reach', 500, { tx: o.x + 30 * d, ty: o.y });
      for (let k = 0; k < 4; k++) {
        o.rest = 0; stop = chaseObj(tk, o);
        if (!await simObj(tk, e, o, { fl: fl - 14, g: 1500, bounce: .6, fric: .985, max: 3400 })) return false;
        stop(); stop = null; d = o.x < innerWidth / 2 ? 1 : -1;
        if (!await MV(tk, clamp(o.x - d * 34, 30, innerWidth - 30), fl, 'run')) return false;
        K.face = d; if (k === 3) break; if (k === 1) { say(pick(['شوفوا شلون أركلها! ⚽', 'هدف! 🥅']), 2000); snd('yay'); }
        emote('hop', 420); await wait(180); if (!alive(tk)) return false;
        o.vx = d * (300 + Math.random() * 150); o.vy = -(380 + Math.random() * 240); o.vr = d * 420; o.rest = 0; fx(['💨'], 2);
      }
      e.remove();
      if (typeof kpet !== 'undefined' && kpet.on()) { say(pick(['' + kpet.name() + ' جيب الكرة! 🐾', 'يلا ' + kpet.name() + '! ⚽'])); await kpet.fetchBall(K.x + 12 * d, K.y - 70 * K.ks, d); if (!alive(tk)) return false; snd('yay'); await emote('cheer', 1200); }
      else { say('تعبت بس مبسوطة! 😄', 2200); snd('laugh'); await emote('cheer', 1200); }
      physDone('ball'); return alive(tk);
    } finally { e.remove(); stop && stop(); }
  }
  async function planePlay(tk) {
    if (!K.vis || hiddenNow()) return false; const fl = await toFloor(tk); if (!fl) return false;
    const e = toyObj('✈️', 32); let stop = null;
    try {
      say(pick(['طيارتي! ✈️', 'أطيّر الطيارة! ✈️']), 2400); snd('yay');
      for (let k = 0; k < 3; k++) {
        const d = K.x < innerWidth / 2 ? 1 : -1; K.face = d;
        const o = { x: K.x + 12 * d, y: K.y - 78 * K.ks, vx: d * (200 + Math.random() * 90), vy: -170 - Math.random() * 60, plane: 1 }; toyPut(e, o); emote('reach', 450, { tx: o.x + 30 * d, ty: o.y - 10 });
        await wait(300); if (!alive(tk)) return false;
        stop = chaseObj(tk, o);
        if (!await simObj(tk, e, o, { fl: fl - 10, g: 75, bounce: 0, fric: .9, wob: .8, max: 6500 })) return false;
        stop(); stop = null;
        if (!await MV(tk, clamp(o.x, 30, innerWidth - 30), fl, 'run')) return false;
        emote('reach', 700, { tx: o.x, ty: o.y }); say(pick(['طارت بعيد! ✈️', 'ويييي! 🛫', 'مرة ثانية! ✈️']), 1800); snd('giggle'); await wait(700); if (!alive(tk)) return false;
      }
      e.remove(); await emote('cheer', 1100); physDone('plane'); return alive(tk);
    } finally { e.remove(); stop && stop(); }
  }
  function physDone(t) { KD.pts = (KD.pts || 0) + 1; KD.toyCount = KD.toyCount || {}; KD.toyCount[t] = (KD.toyCount[t] || 0) + 1; KD.played = Date.now(); saveK(); }
  async function physPlay(tk) {
    lastPhys = Date.now(); const pet = typeof kpet !== 'undefined' && kpet.on(), r = Math.random();
    if (pet && r < .35) return await petPlay(tk) || alive(tk);
    return r < .65 ? ballPlay(tk) : planePlay(tk);
  }
  // لوحة الرسم: كل مرة ترسم شي جديد وينحفظ
  const ARTS = [c => `<path d="M0 3C-9-3-7-9-3-8 0-7 0-5 0-5s0-2 3-3c4-1 6 5-3 11z" fill="${c}"/>`, c => `<path d="M0-8l2.2 5 5.4.6-4 3.7 1.2 5.3L0 3.6l-4.8 3 1.2-5.3-4-3.7 5.4-.6z" fill="${c}"/>`, c => `<circle r="4" fill="${c}"/><g stroke="${c}" stroke-width="1.2">${[0, 45, 90, 135].map(a => `<line x1="-7" x2="7" transform="rotate(${a})"/>`).join('')}</g>`, c => `<g fill="${c}">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-3.4" rx="2.2" ry="3.4" transform="rotate(${a})"/>`).join('')}</g><circle r="1.8" fill="#ffe27a"/>`, c => `<path d="M-8 4a8 8 0 0 1 16 0" fill="none" stroke="${c}" stroke-width="2"/><path d="M-5.4 4a5.4 5.4 0 0 1 10.8 0" fill="none" stroke="#ffd84f" stroke-width="2"/><path d="M-3 4a3 3 0 0 1 6 0" fill="none" stroke="#5aa8ff" stroke-width="2"/>`, c => `<rect x="-6" y="-1" width="12" height="8" fill="${c}"/><path d="M-8 -1L0 -8 8 -1z" fill="#c98f5a"/><rect x="-1.6" y="2" width="3.2" height="5" fill="#fff"/>`];
  function paintEasel(add) {
    if (add) { KD.art = (KD.art || []).concat([[Math.floor(Math.random() * ARTS.length), pick(['#ff6b8e', '#4a90e2', '#ffb020', '#8e63da', '#2fb39b']), 14 + Math.random() * 32, 16 + Math.random() * 22]]).slice(-6); saveK(); }
    const g = document.getElementById('eslArt'); if (!g) return;
    g.innerHTML = (KD.art || []).map(([t, c, x, y]) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(.9)">${ARTS[t](c)}</g>`).join('');
  }
  // قطف ورقة/وردة وسحقها لتنمو النبتة + نقاط للسوق
  async function plantPick(tk) {
    const sc = document.querySelector('#v-garden #gScene'); if (!sc || !plGet().name) return false;
    const d = dayKey(new Date()); if (!KD.pk || KD.pk.d !== d) KD.pk = { d, n: 0 };
    if (KD.pk.n >= 8) { say('كفاية قطف اليوم 🌿', 2200); return false; }
    const r = sc.getBoundingClientRect(); if (r.top > innerHeight - 260 || r.bottom < 120) return false;
    K.want.sit = 0; K.perch = null;
    if (!await MV(tk, r.left + r.width * .55, clamp(r.top + r.height * .86, 120, innerHeight - 200), 'walk')) return false;
    K.face = -1; const fl = Math.random() < .35, at = { x: r.left + r.width * .5, y: r.top + r.height * .5 };
    say(fl ? 'وردة حلوة لماما 🌹' : 'ورقة صغيرة 🍃'); snd('hmm'); await emote('reach', 1200, { tx: at.x, ty: at.y }); if (!alive(tk)) return false;
    fx(fl ? ['🌹', '🌸'] : ['🍃', '🌿'], 4, { at }); snd('giggle'); await emote('crush', 1800); if (!alive(tk)) return false;
    const q = plGet(); q.G += fl ? .45 : .25; q.hearts += fl ? 6 : 3; plSet(q); KD.pk.n++; saveK();
    fx(['✨', '🌱'], 5); say('سحقها وصارت سماد 🌱 +' + (fl ? 6 : 3) + ' 💗', 2800);
    if ($('v-garden').classList.contains('on')) { try { renderGarden(true); } catch (e) { } }
    return true;
  }
  // مشاغبة الأغاني
  async function naughty(tk) {
    const tg = document.querySelector('.view.on .d-ctl') || document.querySelector('#mini:not([hidden])');
    if (tg) { const r = tg.getBoundingClientRect(); if (r.top > 0 && r.top < innerHeight - 120) { K.want.sit = 0; K.perch = null; if (!await MV(tk, clamp(r.left + r.width * .5, 40, innerWidth - 40), floorY(), 'walk')) return false; emote('reach', 1400, { tx: r.left + r.width / 2, ty: r.top + 10 }); if (!await W(tk, 700)) return false; } }
    const a = pick(['next', 'back', 'rew', 'fwd']);
    if (a === 'next') { nextT(); say('هيهي غيّرتها! 😈'); }
    else if (a === 'back') { AUD.currentTime = 0; say('من الأول! 🔁'); }
    else if (a === 'rew') { AUD.currentTime = Math.max(0, AUD.currentTime - 12); say('رجّعتها شوي ⏪'); }
    else if (isFinite(AUD.duration)) { AUD.currentTime = Math.min(AUD.duration - 1, AUD.currentTime + 15); say('قدّمتها ⏩'); } else { nextT(); say('هيهي غيّرتها! 😈'); }
    snd('giggle'); fx(['😈', '🎵'], 4); await W(tk, 1200); return alive(tk);
  }
  let lastPet = 0;
  async function petPlay(tk) {
    if (typeof kpet === 'undefined' || !kpet.on() || sleepLocked()) return false;
    lastPet = Date.now(); const q = kpet.pos(), n = kpet.name(), side = K.x < q.x ? -1 : 1; K.want.sit = 0; K.perch = null;
    say(pick(['يا ' + n + ' الحلو! 🥰', n + ' تعال! 🐾', 'شوفوا ' + n + '! 😍']), 2600);
    if (!await MV(tk, q.x + side * 46, q.y, 'run')) return false;
    K.face = q.x > K.x ? 1 : -1;
    const r = Math.random();
    if (r < .4) { say(pick(['ناعم! 🥰', 'أحبك ' + n + ' 💗', 'هيهي يدغدغني! 😆'])); kpet.react('pet'); await emote('reach', 2200, { tx: q.x, ty: q.y - 30 }); }
    else if (r < .7) { say(pick(['أضمك ' + n + '! 🤗', n + ' حبيبي 💗'])); kpet.react('hug'); await emote('hug', 2200); }
    else { KD.toy = 'ball'; applyToy(); say('نلعب بالكرة! ⚽'); await emote('reach', 900, { tx: q.x + 60 * K.face, ty: q.y - 60 }); if (!alive(tk)) return false; const d = K.face; KD.toy = ''; applyToy(); await kpet.fetchBall(K.x + 12 * d, K.y - 70 * K.ks, d); if (alive(tk)) { say(pick(['برافو ' + n + '! 👏', 'جابها! 🎉'])); snd('yay'); await emote('cheer', 1500); } }
    KD.pts = (KD.pts || 0) + 1; KD.petPlays = (KD.petPlays || 0) + 1; if (KD.petPlays === 1) pushMoment('أول لعبة مع ' + n + ' 🐾'); saveK(); return alive(tk);
  }
  async function petVisit() { if (!K.vis || sleepLocked()) return; const tk = ++TOK; cancelMove(); K.emote = null; if (await petPlay(tk)) idle(tk); }
  // ===== حديقة عسل: لعب حقيقي على الأرجوحة والزحليقة والرمل والبركة =====
  const AGK = ['swing', 'slide', 'sand', 'pond', 'flowers', 'ball', 'plane', 'swing', 'slide'];
  async function agDo(tk, kind) {
    const el = id => document.getElementById(id), rc = id => { const e = el(id); return e && e.isConnected ? e.getBoundingClientRect() : null; };
    if (!K.vis || curView() !== 'asalgarden') return false; const fl = floorY('asalgarden'); K.want.sit = 0; K.perch = null;
    const stepOff = async x => { K.perch = null; K.want.sit = 0; return await MV(tk, clamp(x, 40, innerWidth - 40), fl, 'walk'); };
    if (kind === 'ball' || kind === 'plane') return kind === 'ball' ? ballPlay(tk) : planePlay(tk);
    if (kind === 'swing') {
      const r = rc('agSeat'), sw = el('agSwing'); if (!r || !sw) return false;
      if (!await MV(tk, r.left + r.width / 2, fl, 'walk')) return false;
      if (!await hopTo(tk, { el: el('agSeat'), fx: .5, fy: 0, at: 'top' })) return false;
      sw.classList.remove('fade'); sw.classList.add('on'); say(pick(['ويييي أرجوحة! 🥰', 'أطير! أطير! 🌈']), 2600); snd('giggle');
      for (let i = 0; i < 3; i++) { if (!await W(tk, 2800)) { sw.classList.remove('on'); return false; } if (i === 1) snd('laugh'); }
      sw.classList.remove('on'); sw.classList.add('fade'); setTimeout(() => sw.classList.remove('fade'), 1400);
      const r2 = rc('agSeat'); return await stepOff(r2 ? r2.left + r2.width / 2 + 60 : K.x);
    }
    if (kind === 'slide') {
      for (let i = 0; i < 2; i++) {
        const lad = rc('agLad'), top = el('agTop'), end = rc('agEnd'); if (!lad || !top || !end) return false;
        if (!await MV(tk, lad.left + lad.width / 2, fl, 'walk')) return false;
        if (!await hopTo(tk, { el: top, fx: .5, fy: 0, at: 'top' })) return false;
        say(pick(['هسه أنزلق! 🛝', 'شوفوني! 🛝']), 1800); await W(tk, 700); if (!alive(tk)) return false;
        K.perch = null; K.want.sit = 0; K.squash = 1; if (!await MV(tk, end.left + end.width / 2, fl, 'run')) return false;
        snd('yay'); fx(['💨', '✨'], 3); await emote('hop', 600);
      }
      return alive(tk);
    }
    if (kind === 'sand') {
      const r = rc('agSand'); if (!r) return false;
      if (!await MV(tk, r.left + r.width * .5, fl, 'walk')) return false; say('أبني قلعة رمل! 🏰', 2400); snd('giggle');
      for (let i = 0; i < 4; i++) { await emote('reach', 600, { tx: K.x + 20 * (i % 2 ? 1 : -1), ty: fl + 20 }); if (!alive(tk)) return false; fx(['🏖️', '✨'], 2); }
      say('خلصت قلعتي 🏰', 2000); await emote('cheer', 900); return alive(tk);
    }
    if (kind === 'pond') {
      const r = rc('agPond'); if (!r) return false;
      if (!await MV(tk, r.left + r.width * .5, fl, 'walk')) return false; say('شوفوا البطة! 🦆', 2400); snd('giggle');
      await emote('reach', 800, { tx: K.x, ty: fl + 18 }); fx(['💦', '🦆', '💧'], 6); await W(tk, 500); await emote('hop', 600); return alive(tk);
    }
    if (kind === 'flowers') {
      const r = rc('agFlowers'); if (!r) return false;
      if (!await MV(tk, r.left + r.width * rnd(.2, .8), fl, 'walk')) return false; say('ورود حلوة! 🌸', 2200); snd('coo');
      await emote('reach', 800, { tx: K.x, ty: fl + 10 }); fx(['🌸', '🌼', '🌷'], 6); await emote('cheer', 800); return alive(tk);
    }
    return false;
  }
  async function extra(tk, v, r) {
    const back = async () => { const p = choosePerch(v, K.perch); if (p) await hopTo(tk, p, 'jump'); };
    if (v === 'asalgarden' && !sleepLocked() && r < .88) { if (Date.now() - lastPet > 90000 && typeof kpet !== 'undefined' && kpet.on() && r < .12) { if (await petPlay(tk)) return true; } if (await agDo(tk, pick(AGK))) { await back(); return true; } }
    if (!sleepLocked()) {
      if ((v === 'garden' || v === 'kidroom') && Date.now() - lastPet > 80000 && r < .5) { if (await petPlay(tk)) return true; }
      if (Date.now() - lastJoke > 170000 && r < .45) { if (await joke(tk)) return true; }
      if (Date.now() - lastGig > 110000 && r < .35) { if (await gigFit(tk)) return true; }
      if ((KD.stage || 0) >= 1 && Date.now() - lastEcho > 200000 && r < .3) { const ec = echoes(); if (ec.length) { lastEcho = Date.now(); const w = lastWords(pick(ec)); if (w) { snd('coo'); say('🗣️ ' + baby(w), 2800); emote('hop', 900); return true; } } }
    }
    if ((v === 'kidroom' || v === 'garden' || v === 'asalgarden') && r < .4 && Date.now() - lastPhys > 45000) { if (await physPlay(tk)) { await back(); return true; } }
    if (v === 'kidroom' && r < .75) { const els = [...document.querySelectorAll('#v-kidroom .toy')]; if (els.length) { await playToy(tk, pick(els)); return true; } }
    if (v === 'garden' && r < .45 && await plantPick(tk)) { await back(); return true; }
    if (typeof AUD !== 'undefined' && !AUD.paused && KD.naughty && Date.now() - lastNg > 35000 && r < .5) { lastNg = Date.now(); if (await naughty(tk)) { await back(); return true; } }
    return false;
  }
  // ===== غرفة عسل: مشهد مرسوم بإضاءة حسب وقت وطقس الحقيقي =====
  const schedHTML = () => {
    const rows = [...MEALS.map(m => Object.assign({ t: 'm' }, m)), ...NAPS.map(n => Object.assign({ t: 's' }, n))].sort((p, q) => p.h - q.h), dm = dueMeal(), dn = dueNap();
    return `<div class="eyebrow" style="margin-bottom:6px">جدول ${esc(KD.name)} اليومي ⏰</div>` + rows.map(r => {
      const done = isDone(r.id), sl = sleepLocked() && KD.sleepSlot === r.id, now = sl || (r.t === 'm' ? (dm || {}).id === r.id : (dn || {}).id === r.id);
      const st = sl ? '😴 نايمة لين ' + fmtT(KD.sleepUntil) : done ? '✅ تمّ' : now ? (r.t === 'm' ? '⏰ وقت الأكل' : '⏰ وقت النوم') : 'قريباً';
      return `<div class="ksr ${done ? 'done' : ''} ${now ? 'now' : ''}"><span>${r.e}</span><b>${r.n}</b><small>${fmtH(r.h)}</small><i>${st}</i></div>`;
    }).join('') + `<small style="display:block;margin-top:8px;color:var(--dim)">تنام وتجوع حسب ساعة جهازكم الحقيقية</small>`;
  };
  let roomKey = '';
  // ديكور الجزء العلوي من الجدار (يظهر عند ملء الشاشة): سقف، زينة، رفوف، ساعة، قوس قزح، فانوس
  function topDecor(et, nt, M, wood, trim, grey) {
    let o = ''; const lamp = M('#ffe9b0', '#ffc66a', nt), soft = M('#ffffff', '#8a86b0', nt * .6), pk = M('#ff8fb6', '#7a3a6a', nt * .6);
    // السقف والإفريز
    o += `<rect y="${-et}" width="400" height="12" fill="${M('#fff8fb', '#3a3560', nt * .75)}"/><rect y="${-et + 12}" width="400" height="5" fill="${trim}"/><rect y="${-et + 17}" width="400" height="3" fill="rgba(0,0,0,.14)"/>`;
    const top = -et + 22;
    // قوس قزح على الجدار
    if (et > 170) { const cx = 200, cy = top + Math.min(et * .42, 180), R = Math.min(120, et * .3); ['#ff7b8e', '#ffb86b', '#ffe27a', '#8fe0a0', '#8cc8ff', '#c9a0ff'].forEach((c, i) => o += `<path d="M${cx - R + i * 8} ${cy} A${R - i * 8} ${R - i * 8} 0 0 1 ${cx + R - i * 8} ${cy}" fill="none" stroke="${M(c, '#4a4a7a', nt * .55)}" stroke-width="8" opacity=".55"/>`); [[cx - R - 6, cy], [cx + R - 4, cy]].forEach(([x, y]) => o += `<g fill="${soft}" opacity=".85"><ellipse cx="${x}" cy="${y}" rx="26" ry="10"/><ellipse cx="${x + 12}" cy="${y - 7}" rx="18" ry="9"/><ellipse cx="${x - 12}" cy="${y - 4}" rx="16" ry="8"/></g>`); }
    // فانوس ورقي معلّق
    if (et > 120) { const lx = 74, ly = top + 52; o += `<line x1="${lx}" y1="${top - 4}" x2="${lx}" y2="${ly - 22}" stroke="${M('#8a7a6a', '#4a4a5a', nt * .5)}" stroke-width="1.4"/><ellipse cx="${lx}" cy="${ly}" rx="22" ry="26" fill="${M('#ffd9e8', '#6a4a7a', nt * .6)}"/><path d="M${lx - 22} ${ly}q22 8 44 0M${lx - 18} ${ly - 14}q18 6 36 0M${lx - 18} ${ly + 14}q18 6 36 0" stroke="${pk}" stroke-width="1.4" fill="none" opacity=".7"/><ellipse cx="${lx}" cy="${ly}" rx="10" ry="14" fill="${lamp}" opacity="${(.25 + nt * .55).toFixed(2)}"/>`; }
    // ساعة جدارية
    if (et > 150) { const cx = 326, cy = top + 60, now = new Date(), hh = now.getHours() % 12 + now.getMinutes() / 60, mm = now.getMinutes(), a1 = hh / 12 * 2 * Math.PI - Math.PI / 2, a2 = mm / 60 * 2 * Math.PI - Math.PI / 2; o += `<circle cx="${cx}" cy="${cy}" r="25" fill="${wood}"/><circle cx="${cx}" cy="${cy}" r="21" fill="${M('#fffaf2', '#cfcde8', nt * .55)}"/>`; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * Math.PI; o += `<line x1="${(cx + Math.cos(a) * 17).toFixed(1)}" y1="${(cy + Math.sin(a) * 17).toFixed(1)}" x2="${(cx + Math.cos(a) * 19.5).toFixed(1)}" y2="${(cy + Math.sin(a) * 19.5).toFixed(1)}" stroke="#7a5a4a" stroke-width="1.4"/>`; } o += `<line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(a1) * 11).toFixed(1)}" y2="${(cy + Math.sin(a1) * 11).toFixed(1)}" stroke="#4a3a3a" stroke-width="2.4" stroke-linecap="round"/><line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(a2) * 16).toFixed(1)}" y2="${(cy + Math.sin(a2) * 16).toFixed(1)}" stroke="#4a3a3a" stroke-width="1.6" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="2" fill="#ff6b8e"/>`; }
    // رفوف جدارية بكتب وألعاب
    if (et > 90) {
      const shelf = (x, y, w, items) => { let g = `<rect x="${x}" y="${y}" width="${w}" height="6" rx="2" fill="${wood}"/><rect x="${x + 6}" y="${y + 6}" width="6" height="6" fill="${wood}" opacity=".7"/><rect x="${x + w - 12}" y="${y + 6}" width="6" height="6" fill="${wood}" opacity=".7"/>`; items.forEach(it => g += it(x, y)); return g; };
      const book = (dx, h, c) => (x, y) => `<rect x="${x + dx}" y="${y - h}" width="9" height="${h}" rx="1.5" fill="${M(c, '#4a4a7a', nt * .5)}"/><rect x="${x + dx + 2}" y="${y - h + 5}" width="5" height="2" fill="#fff" opacity=".55"/>`;
      const ted = dx => (x, y) => `<g transform="translate(${x + dx} ${y - 24})"><circle cx="6" cy="4" r="4" fill="#c98f5a"/><circle cx="18" cy="4" r="4" fill="#c98f5a"/><circle cx="12" cy="14" r="11" fill="#d9a06a"/><circle cx="12" cy="20" r="6" fill="#e8c090"/><circle cx="9" cy="12" r="1.3" fill="#3a2a2a"/><circle cx="15" cy="12" r="1.3" fill="#3a2a2a"/><ellipse cx="12" cy="16" rx="2.4" ry="1.6" fill="#5a3a2a"/></g>`;
      const plant = dx => (x, y) => `<rect x="${x + dx}" y="${y - 12}" width="16" height="12" rx="2" fill="${M('#ff9ab8', '#7a4a6a', nt * .6)}"/><path d="M${x + dx + 8} ${y - 12}q-9-12-5-20 M${x + dx + 8} ${y - 12}q2-14 8-18 M${x + dx + 8} ${y - 12}q10-6 12-14" stroke="${M('#5fbf78', '#2a5a4a', nt * .6)}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      const blk = (dx, c) => (x, y) => `<rect x="${x + dx}" y="${y - 14}" width="14" height="14" rx="2" fill="${M(c, '#4a4a7a', nt * .5)}"/><text x="${x + dx + 7}" y="${y - 3.5}" font-size="9" text-anchor="middle" fill="#fff" font-weight="700">A</text>`;
      o += shelf(18, top + 130, 104, [book(8, 26, '#ff8fb6'), book(18, 30, '#7ab8ff'), book(28, 22, '#ffd05a'), book(38, 28, '#9be09b'), ted(58), plant(84)]);
      o += shelf(278, top + 118, 104, [blk(10, '#ff8fb6'), blk(26, '#7ab8ff'), blk(18, '#ffd05a'), book(52, 28, '#c9a0ff'), book(62, 24, '#ff8f6a'), ted(78)]);
      if (et > 330) o += shelf(150, top + 232, 100, [plant(10), book(36, 26, '#8cc8ff'), book(46, 30, '#ff8fb6'), blk(66, '#ffd05a')]);
    }
    // نجوم وقلوب على الجدار
    [[40, .1], [180, .16], [250, .08], [370, .2], [120, .46], [350, .5], [60, .78]].forEach(([x, f], i) => { const y = top + f * (et - 20); if (y < -6) o += `<path d="M${x} ${y}l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" fill="${i % 2 ? '#ffd05a' : pk}" opacity=".55"/>`; });
    return o;
  }
  function roomSVG(et = 0, eb = 0) {
    const h = gHour(), nt = nightAmt(h), wk = (wxNow() || {}).kind || 'clear', dusk = clamp(1 - Math.abs(nt - .5) * 2.2, 0, 1), M = mixc;
    const grey = wk === 'clear' ? 0 : wk === 'part' ? .25 : .65, day = 1 - nt;
    const wall = M('#fbd3e2', '#2d2850', nt * .8), wall2 = M('#f1b6cf', '#241f45', nt * .8), wain = M('#fff4f8', '#4a4470', nt * .75), trim = M('#ffffff', '#5a5486', nt * .75);
    const f1 = M('#dca56d', '#4e3a3a', nt * .75), f2 = M('#c08850', '#3c2b2c', nt * .75);
    const skyT = M(M('#6fbdf0', '#9aa7b5', grey), '#0a1038', nt), skyB = M(M(M('#d4eeff', '#cfd6dd', grey), '#ff9a6a', dusk * .55), '#232c6a', nt * .85);
    const cur = M('#ff8fb6', '#6a2f55', nt * .7), curD = M('#e8719a', '#55244a', nt * .7), wood = M('#c98f5a', '#4d3a3a', nt * .75);
    let o = `<svg viewBox="0 ${-et} 400 ${340 + et + eb}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg"><defs>
      <linearGradient id="rmW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${wall}"/><stop offset="1" stop-color="${wall2}"/></linearGradient>
      <linearGradient id="rmF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${f2}"/><stop offset="1" stop-color="${f1}"/></linearGradient>
      <linearGradient id="rmS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyT}"/><stop offset="1" stop-color="${skyB}"/></linearGradient>
      <linearGradient id="rmB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <radialGradient id="rmL"><stop offset="0" stop-color="#ffd98a" stop-opacity=".95"/><stop offset="1" stop-color="#ffb35a" stop-opacity="0"/></radialGradient>
      <pattern id="rmP" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M13 7l1.7 3.5 3.8.5-2.8 2.6.7 3.8-3.4-1.9-3.4 1.9.7-3.8-2.8-2.6 3.8-.5z" fill="#fff" opacity=".2"/></pattern>
      <clipPath id="rmC"><rect x="154" y="32" width="92" height="80" rx="3"/></clipPath><filter id="rmG"><feGaussianBlur stdDeviation="2.2"/></filter></defs>`;
    o += `<rect y="${-et}" width="400" height="${176 + et}" fill="url(#rmW)"/><rect y="${-et}" width="400" height="${118 + et}" fill="url(#rmP)"/>`; if (et > 0) o += topDecor(et, nt, M, wood, trim, grey);
    // نصف الجدار السفلي
    o += `<rect y="118" width="400" height="56" fill="${wain}"/>`; for (let i = 0; i < 15; i++) o += `<rect x="${i * 28 + 4}" y="126" width="20" height="40" rx="2" fill="none" stroke="${M(wain, '#a07088', .22)}" stroke-width="1.2"/>`;
    o += `<rect y="116" width="400" height="5" fill="${trim}"/><rect y="170" width="400" height="7" fill="${trim}"/><rect y="176" width="400" height="2" fill="rgba(0,0,0,.18)"/>`;
    // الأرضية خشب بمنظور
    o += `<rect y="177" width="400" height="${163 + eb}" fill="url(#rmF)"/>`;
    for (let i = -10; i <= 10; i++) o += `<line x1="${200 + i * 20}" y1="178" x2="${(200 + i * (20 + 36 * (162 + eb) / 162)).toFixed(0)}" y2="${340 + eb}" stroke="rgba(0,0,0,.13)" stroke-width="1"/>`; for (let y = 340; y < 340 + eb; y += 40) o += `<line x1="0" y1="${y}" x2="400" y2="${y}" stroke="rgba(0,0,0,.08)" stroke-dasharray="${70} ${30}"/>`;
    [190, 206, 228, 256, 290, 326].forEach((y, k) => { o += `<line x1="0" y1="${y}" x2="400" y2="${y}" stroke="rgba(0,0,0,.07)" stroke-dasharray="${40 + k * 12} ${26 + k * 8}"/>`; });
    // سجادة
    o += `<ellipse cx="200" cy="274" rx="130" ry="31" fill="rgba(0,0,0,.16)"/><ellipse cx="200" cy="271" rx="128" ry="29" fill="${M('#ffb6d0', '#6a3a5a', nt * .7)}"/><ellipse cx="200" cy="271" rx="108" ry="23" fill="${M('#ffdbe8', '#7c4a6a', nt * .7)}"/><ellipse cx="200" cy="271" rx="86" ry="17" fill="none" stroke="#fff" stroke-opacity=".55" stroke-dasharray="3 5"/>`;
    for (let i = 0; i < 9; i++) o += `<circle cx="${130 + i * 17}" cy="${271 + Math.sin(i * 1.7) * 6}" r="2.2" fill="${['#ff8fb6', '#ffd05a', '#9fd0ff'][i % 3]}" opacity=".8"/>`;
    // النافذة
    o += `<rect x="148" y="26" width="104" height="94" rx="5" fill="${trim}"/><g clip-path="url(#rmC)"><rect x="154" y="32" width="92" height="80" fill="url(#rmS)"/>`;
    if (nt > .45) { for (let i = 0; i < 16; i++) o += `<circle cx="${156 + RR('st' + i, 'x') * 88}" cy="${34 + RR('st' + i, 'y') * 56}" r="${(.5 + RR('st' + i, 'r') * 1).toFixed(1)}" fill="#fff" opacity="${(.4 + nt * .5).toFixed(2)}"/>`; o += `<circle cx="222" cy="56" r="9" fill="#fff6d8"/><circle cx="226" cy="53" r="8" fill="${skyT}"/>`; }
    else if (grey < .5) o += `<circle cx="${160 + clamp((h - 6) / 14, 0, 1) * 80}" cy="${86 - Math.sin(clamp((h - 6) / 13, 0, 1) * Math.PI) * 44}" r="9" fill="#fff2a8"/><circle cx="${160 + clamp((h - 6) / 14, 0, 1) * 80}" cy="${86 - Math.sin(clamp((h - 6) / 13, 0, 1) * Math.PI) * 44}" r="16" fill="#fff2a8" opacity=".3"/>`;
    o += `<path d="M154 100q18-14 36-4t36-6 20 4v18H154z" fill="${M('#7ed488', '#1d4a3a', nt * .7)}"/><path d="M154 108q30-12 60-2t32-2v8H154z" fill="${M('#5fbf78', '#173a30', nt * .7)}"/>`;
    if (grey > .1) { const cc = M('#ffffff', '#6a7494', nt * .8 + grey * .25); [[176, 52, 20], [212, 44, 24], [200, 70, 18]].forEach(([x, y, r], i) => o += `<g fill="${cc}" opacity="${.55 + grey * .4}"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .42}"/><ellipse cx="${x - r * .4}" cy="${y - 4}" rx="${r * .55}" ry="${r * .4}"/><ellipse cx="${x + r * .35}" cy="${y - 5}" rx="${r * .5}" ry="${r * .36}"/></g>`); }
    if (wk === 'rain' || wk === 'storm') for (let i = 0; i < 18; i++) { const x = 156 + RR('rn' + i, 'x') * 88, y = 34 + RR('rn' + i, 'y') * 70; o += `<line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x - 3).toFixed(0)}" y2="${(y + 9).toFixed(0)}" stroke="#cfe6ff" stroke-width="1.1" opacity=".7"/>`; }
    if (wk === 'snow') for (let i = 0; i < 18; i++) o += `<circle cx="${156 + RR('sn' + i, 'x') * 88}" cy="${34 + RR('sn' + i, 'y') * 74}" r="1.4" fill="#fff"/>`;
    o += `<rect x="154" y="32" width="92" height="40" fill="url(#rmB)"/></g>`;
    o += `<rect x="198" y="32" width="4" height="80" fill="${trim}"/><rect x="154" y="70" width="92" height="4" fill="${trim}"/><rect x="142" y="118" width="116" height="7" rx="2" fill="${trim}"/><rect x="142" y="125" width="116" height="2" fill="rgba(0,0,0,.15)"/>`;
    // الستائر
    o += `<rect x="124" y="18" width="152" height="5" rx="2.5" fill="${M('#d9b25a', '#6a5a3a', nt * .6)}"/><circle cx="122" cy="20" r="4" fill="${M('#e8c76a', '#7a6a4a', nt * .6)}"/><circle cx="278" cy="20" r="4" fill="${M('#e8c76a', '#7a6a4a', nt * .6)}"/>`;
    o += `<path d="M128 23h30v92q-6 6-15 0t-15 0z" fill="${cur}"/><path d="M242 23h30v92q-6 6-15 0t-15 0z" fill="${cur}"/>`;
    [136, 143, 150, 250, 257, 264].forEach(x => o += `<path d="M${x} 24v88" stroke="${curD}" stroke-width="1.6" opacity=".7"/>`);
    // شعاع الشمس
    if (nt < .6 && grey < .5) o += `<polygon points="154,126 246,126 340,290 70,290" fill="#fff6cf" opacity="${(.14 * (1 - nt * 1.6)).toFixed(2)}"/>`;
    // السرير
    o += `<ellipse cx="92" cy="180" rx="68" ry="8" fill="rgba(0,0,0,.2)"/><rect x="26" y="104" width="9" height="76" rx="4" fill="${wood}"/><rect x="146" y="136" width="8" height="44" rx="3" fill="${wood}"/><rect x="34" y="140" width="114" height="30" rx="7" fill="${M('#ffffff', '#8a86b0', nt * .6)}"/>`;
    o += `<rect x="62" y="142" width="86" height="30" rx="8" fill="${M('#a9d6ff', '#2c4a7a', nt * .7)}"/>`; for (let i = 0; i < 5; i++) o += `<path d="M${74 + i * 16} 144v26" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>`;
    o += `<ellipse cx="52" cy="140" rx="17" ry="8" fill="${M('#ffffff', '#9a96c0', nt * .6)}"/><ellipse cx="52" cy="138" rx="13" ry="5" fill="rgba(255,255,255,.6)"/>`;
    // كومودينو ولمبة
    o += `<rect x="158" y="148" width="26" height="30" rx="3" fill="${wood}"/><rect x="161" y="153" width="20" height="9" rx="2" fill="rgba(0,0,0,.14)"/><circle cx="171" cy="157" r="1.4" fill="#e8c76a"/>`;
    o += `<rect x="169" y="140" width="4" height="9" fill="#9a7a5a"/><path d="M160 128h22l4 14h-30z" fill="${M('#ffe9b0', '#ffc66a', nt)}"/>`;
    // صور على الجدار فوق السرير + خزانة ملابس كبيرة
    o += `<rect x="46" y="34" width="34" height="40" rx="2" fill="${wood}"/><rect x="49" y="37" width="28" height="34" fill="${M('#fff3f8', '#6a6490', nt * .6)}"/><path d="M63 62c-9-7-10-14-4-16 3-1 4 1 4 2 0-1 1-3 4-2 6 2 5 9-4 16z" fill="#ff6b8e"/>`;
    o += `<rect x="90" y="40" width="44" height="30" rx="2" fill="${wood}"/><rect x="93" y="43" width="38" height="24" fill="${M('#bfe6ff', '#34406a', nt * .6)}"/><path d="M93 60q10-9 19-2t19-4v13H93z" fill="${M('#7ed488', '#1d4a3a', nt * .6)}"/><circle cx="122" cy="50" r="3.2" fill="#ffe27a"/>`;
    const wd = M('#efd2ae', '#4d3a3a', nt * .75), wd2 = M('#f9e4cb', '#5a4646', nt * .75), wdk = M('#c99d70', '#3a2c2c', nt * .7);
    o += `<ellipse cx="338" cy="180" rx="60" ry="7" fill="rgba(0,0,0,.2)"/><rect x="280" y="40" width="116" height="10" rx="3" fill="${wdk}"/><rect x="284" y="48" width="108" height="124" rx="3" fill="${wd}"/><rect x="282" y="170" width="112" height="8" rx="2" fill="${wdk}"/>`;
    o += `<rect x="290" y="58" width="46" height="106" rx="3" fill="${wd2}" stroke="${wdk}" stroke-width="1.6"/><rect x="340" y="58" width="46" height="106" rx="3" fill="${wd2}" stroke="${wdk}" stroke-width="1.6"/>`;
    o += `<rect x="296" y="66" width="34" height="42" rx="2" fill="none" stroke="${wdk}" stroke-width="1.2"/><rect x="296" y="114" width="34" height="42" rx="2" fill="none" stroke="${wdk}" stroke-width="1.2"/>`;
    o += `<rect x="346" y="66" width="34" height="90" rx="2" fill="${M('#cfe9ff', '#3a4a7a', nt * .65)}" stroke="${wdk}" stroke-width="1.6"/><path d="M352 72l12 0-22 40z M366 72l6 0-26 46z" fill="#fff" opacity=".32" transform="translate(4 4)"/>`;
    o += `<circle cx="334" cy="118" r="3" fill="${M('#e8c76a', '#7a6a4a', nt * .6)}"/><circle cx="342" cy="118" r="3" fill="${M('#e8c76a', '#7a6a4a', nt * .6)}"/>`;
    o += `<g transform="translate(313 88)"><path d="M0-6 q-2-5 3-5 M0-6 L-10 2 H10 Z" fill="none" stroke="${M('#ff6fa5', '#8a3a6a', nt * .6)}" stroke-width="2.2" stroke-linejoin="round"/></g>`;
    o += `<path d="M300 136l2 4 4.4.6-3.2 3 .8 4.4-4-2.1-4 2.1.8-4.4-3.2-3 4.4-.6z" fill="#ffd05a"/><path d="M320 138c-5-4-6-8-2.4-9.4 2-.8 2.8.6 2.8.6s.8-1.4 2.8-.6c3.6 1.4 2.6 5.4-3.2 9.4z" fill="#ff8fb6" transform="translate(0 4)"/>`;
    o += `<rect x="296" y="30" width="26" height="12" rx="3" fill="${M('#ffffff', '#8a86b0', nt * .6)}"/><ellipse cx="309" cy="30" rx="12" ry="4" fill="${M('#ff8fb6', '#6a3a5a', nt * .6)}"/><g transform="translate(366 38)"><path d="M-8 0l2-9h12l2 9z" fill="${M('#e07a5a', '#6a3a3a', nt * .5)}"/><g fill="${M('#4caf6a', '#1d4a3a', nt * .6)}"><ellipse cx="-4" cy="-16" rx="3.5" ry="8" transform="rotate(-25 -4 -16)"/><ellipse cx="4" cy="-17" rx="3.5" ry="8" transform="rotate(25 4 -17)"/><ellipse cx="0" cy="-20" rx="3.2" ry="8"/></g></g>`;
    // أضواء زينة
    let d = 'M0 8'; for (let i = 1; i <= 20; i++) d += ` L${i * 20} ${(8 + Math.sin(i * Math.PI) * 0 + (i % 2 ? 9 : 2)).toFixed(0)}`;
    o += `<path d="${d}" fill="none" stroke="${M('#6a5a4a', '#2a2a3a', nt * .5)}" stroke-width="1" opacity=".7"/>`;
    for (let i = 1; i < 20; i++) { const x = i * 20, y = i % 2 ? 17 : 10, c = ['#ff6b8e', '#ffd05a', '#7ab8ff', '#9be09b', '#c9a0ff'][i % 5]; o += `<circle cx="${x}" cy="${y}" r="${(8 + nt * 4).toFixed(0)}" fill="${c}" opacity="${(.08 + nt * .32).toFixed(2)}" filter="url(#rmG)"/><circle cx="${x}" cy="${y}" r="3" fill="${c}"/>`; }
    // إضاءة الليل
    if (nt > .02) { o += `<rect y="${-et}" width="400" height="${340 + et + eb}" fill="#0b0f3a" opacity="${(nt * .36).toFixed(2)}"/>`; o += `<g style="mix-blend-mode:screen" opacity="${nt.toFixed(2)}"><circle cx="171" cy="138" r="95" fill="url(#rmL)"/><circle cx="171" cy="270" r="70" fill="url(#rmL)" opacity=".35"/></g>`; }
    return o + '</svg>';
  }
  function roomBg() {
    const sc = document.getElementById('kScene'); if (!sc) return;
    let et = 0, eb = 0, k = 1;
    if (document.body.classList.contains('asal-fs')) { const r = sc.getBoundingClientRect(); k = (r.width || 400) / 400; et = Math.max(0, Math.round(r.top / k)); eb = Math.max(0, Math.round((innerHeight - r.bottom) / k)); }
    const key = 'v3|' + Math.round(nightAmt(gHour()) * 20) + '|' + ((wxNow() || {}).kind || '') + '|' + Math.round(gHour() * 4) + '|' + et + '|' + eb + '|' + (new Date().getMinutes()); let bg = document.getElementById('kBg');
    if (bg && key === roomKey) return; roomKey = key;
    if (!bg) { bg = document.createElement('div'); bg.id = 'kBg'; sc.insertBefore(bg, sc.firstChild); }
    bg.style.cssText = et || eb ? `position:absolute;left:0;width:100%;top:${-et * k}px;height:${(340 + et + eb) * k}px;pointer-events:none` : '';
    bg.innerHTML = roomSVG(et, eb);
  }
  // ===== خزانة عسل: ملابس وتسريحات وألوان وإكسسوارات بمعاينة حقيقية =====
  let wrTab = 'o', wrN = 0;
  const WRTABS = [['o', '👗 ملابس'], ['h', '🎀 تسريحات'], ['c', '🎨 لون الشعر'], ['m', '💄 مكياج'], ['a', '✨ إكسسوار'], ['l', '💾 إطلالاتي']];
  let wrCat = 'all';
  function wrThumb(st) {
    const P2 = 'w' + (++wrN) + '_', th = document.createElement('div'); th.className = 'th';
    th.innerHTML = SVG.replace(/<g class="kz">.*?<\/g>/s, '').replace(/id="k/g, 'id="' + P2).replace(/url\(#k/g, 'url(#' + P2); look(th, P2, Object.assign({ mk: KD.mk }, st)); return th;
  }
  function wrPaint() {
    const box = document.getElementById('kWr'); if (!box) return; wrN = 0;
    const pv = box.querySelector('.kwr-prev'), ac = box.querySelector('.kwr-act');
    if (pv) { pv.innerHTML = ''; pv.appendChild(wrThumb({ outfit: KD.outfit, hair: KD.hair, hcol: KD.hcol, acc: KD.acc, mk: KD.mk })); const nm = document.createElement('div'); nm.className = 'kwr-nm'; nm.textContent = ((OUT.find(o => o.id === KD.outfit) || {}).n || '') + ' · ' + ((HAIR.find(h => h.id === KD.hair) || {}).n || ''); pv.appendChild(nm); }
    if (ac) ac.innerHTML = '<button type="button" data-wa="rand">🎲 مفاجأة</button><button type="button" data-wa="today">🌤️ إطلالة اليوم</button><button type="button" data-wa="save">💾 احفظ إطلالتي</button>';
    box.querySelector('.kwr-tabs').innerHTML = WRTABS.map(([k, n]) => `<button type="button" data-wt="${k}" class="${wrTab === k ? 'on' : ''}">${n}</button>`).join('');
    const cats = box.querySelector('.kwr-cats'); cats.style.display = wrTab === 'o' ? '' : 'none'; cats.innerHTML = OCATS.map(([k, n]) => `<button type="button" data-wc="${k}" class="${wrCat === k ? 'on' : ''}">${n}</button>`).join('');
    const grid = box.querySelector('.kwr-grid'); grid.innerHTML = '';
    const items = wrTab === 'l' ? (KD.looks || []).map((l, i) => [i, 'إطلالة ' + (i + 1), { outfit: l.o, hair: l.h, hcol: l.hc, acc: l.a, mk: l.m }, false, 'l']) : wrTab === 'o' ? OUT.filter(o => wrCat === 'all' || o.cat === wrCat).sort((a, b) => ((KD.favs || []).includes(b.id) ? 1 : 0) - ((KD.favs || []).includes(a.id) ? 1 : 0)).map(o => [o.id, o.n, { outfit: o.id, hair: KD.hair, hcol: KD.hcol, acc: KD.acc }, KD.outfit === o.id, 'o'])
      : wrTab === 'm' ? MK.map(m => [m.id, m.n, { outfit: KD.outfit, hair: KD.hair, hcol: KD.hcol, acc: KD.acc, mk: m.id === 'none' ? '' : m.id }, (KD.mk || 'none') === m.id, 'm'])
      : wrTab === 'h' ? HAIR.map(h => [h.id, h.n, { outfit: KD.outfit, hair: h.id, hcol: KD.hcol, acc: KD.acc }, KD.hair === h.id, 'h'])
      : wrTab === 'c' ? HCOL.map((c, i) => [i, c[0], { outfit: KD.outfit, hair: KD.hair, hcol: i, acc: KD.acc }, KD.hcol === i, 'c'])
      : ACC.map(a => [a.id, a.n, { outfit: KD.outfit, hair: KD.hair, hcol: KD.hcol, acc: a.id }, (KD.acc || 'none') === a.id, 'a']);
    items.forEach(([id, n, st, on, k]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.wi = k + ':' + id; b.className = on ? 'on' : ''; b.appendChild(wrThumb(st)); const sm = document.createElement('small'); sm.textContent = n; b.appendChild(sm); if (k === 'o') { const s2 = document.createElement('i'); s2.className = 'wf'; s2.dataset.wf = id; s2.textContent = (KD.favs || []).includes(id) ? '★' : '☆'; b.appendChild(s2); } if (k === 'l') { const d2 = document.createElement('i'); d2.className = 'wf'; d2.dataset.wd = id; d2.textContent = '✕'; b.appendChild(d2); } grid.appendChild(b); });
    if (wrTab === 'l' && !items.length) grid.innerHTML = '<p class="kwr-empty">ما عندج إطلالات محفوظة بعد. اختاري لبس وتسريحة واضغطي «احفظ إطلالتي» 💾</p>';
  }
  function wrAct(a) {
    if (a === 'rand') { const o = pick(OUT), h = pick(HAIR), x = pick(ACC), mm = pick(MK); KD.mk = mm.id === 'none' ? '' : mm.id; KD.outfit = o.id; KD.hair = h.id; KD.hcol = Math.floor(Math.random() * HCOL.length); KD.acc = x.id === 'none' ? '' : x.id; say(pick(['شنو رأيج بهالإطلالة؟ 😍', 'مفاجأة! ✨', 'لبست شي جديد! 💃']), 2600); }
    else if (a === 'today') { const n = autoOutfit(); say(n ? 'لبست ' + n + ' 💗' : 'هذا الأنسب لليوم 😊', 2400); }
    else if (a === 'save') { const L = KD.looks = KD.looks || []; if (L.some(l => l.o === KD.outfit && l.h === KD.hair && l.hc === KD.hcol && (l.a || '') === (KD.acc || '') && (l.m || '') === (KD.mk || ''))) { toast('هذي الإطلالة محفوظة ✅'); return; } L.push({ o: KD.outfit, h: KD.hair, hc: KD.hcol, a: KD.acc || '', m: KD.mk || '' }); if (L.length > 24) L.shift(); toast('انحفظت إطلالتج 💾'); wrTab = 'l'; }
    applyOut(); saveK(); paintRoom(); wrPaint(); fx(['✨', '💗'], 5);
  }
  function wrOpen() {
    let box = document.getElementById('kWr');
    if (!box) { box = document.createElement('div'); box.id = 'kWr'; box.innerHTML = '<div class="kwr-box"><div class="kwr-h"><b>🚪 خزانة ' + esc(KD.name) + '</b><button type="button" data-wx="1">✕</button></div><div class="kwr-prev"></div><div class="kwr-act"></div><div class="kwr-tabs"></div><div class="kwr-cats"></div><div class="kwr-grid"></div></div>'; document.body.appendChild(box); }
    box.classList.add('on'); wrPaint();
  }
  document.addEventListener('click', e => {
    if (e.target.closest('#kWrBtn,#kWrBtn2')) { wrOpen(); return; }
    const box = document.getElementById('kWr'); if (!box || !box.classList.contains('on')) return;
    if (e.target === box || e.target.closest('[data-wx]')) { box.classList.remove('on'); return; }
    const f = e.target.closest('[data-wf]'); if (f) { const F = KD.favs = KD.favs || [], i = F.indexOf(f.dataset.wf); i < 0 ? F.push(f.dataset.wf) : F.splice(i, 1); saveK(); wrPaint(); return; }
    const wa = e.target.closest('[data-wa]'); if (wa) { wrAct(wa.dataset.wa); return; }
    const dl = e.target.closest('[data-wd]'); if (dl) { (KD.looks || []).splice(+dl.dataset.wd, 1); saveK(); wrPaint(); return; }
    const t = e.target.closest('[data-wt]'); if (t) { wrTab = t.dataset.wt; wrPaint(); return; }
    const wc = e.target.closest('[data-wc]'); if (wc) { wrCat = wc.dataset.wc; wrPaint(); return; }
    const it = e.target.closest('[data-wi]'); if (!it) return; const [k, id] = it.dataset.wi.split(':');
    if (k === 'l') { const l = (KD.looks || [])[+id]; if (l) { KD.outfit = l.o; KD.hair = l.h; KD.hcol = l.hc; KD.acc = l.a; KD.mk = l.m || ''; say('إطلالتي المفضلة! 💖', 2200); } } else if (k === 'o') setOut(id); else if (k === 'h') { KD.hair = id; say('تسريحة جديدة! 💇‍♀️', 2200); fx(['✨', '💗'], 4); } else if (k === 'c') { KD.hcol = +id; say('لون جديد! 🎨', 2200); } else if (k === 'm') { KD.mk = id === 'none' ? '' : id; say(id === 'none' ? 'وجهي نظيف! 😄' : 'شوفوا المكياج! 💄', 2200); fx(['✨', '💄'], 4); } else { KD.acc = id === 'none' ? '' : id; say(id === 'none' ? 'بدون! 😄' : 'حلوة؟ ✨', 2200); }
    applyOut(); saveK(); paintRoom(); wrPaint();
  });
  // صفحة الطفل
  function paintRoom() {
    roomBg();
    const nd = need(), bar = (l, v) => `<div class="nb"><span>${l}</span><i><b style="width:${clamp(100 - v * 100, 4, 100)}%"></b></i></div>`;
    $('krT').textContent = KD.name + ' 👧'; $('krS').textContent = K.mood === 'cry' ? 'تبكي… شوفي شنو تريد 😭' : (K.want.sleep || sleepLocked()) ? 'نايمة 😴 لين ' + fmtT(KD.sleepUntil || Date.now()) : 'تلعب بغرفتها';
    $('kNeeds').innerHTML = bar('🍼 الشبع', nd.h) + bar('😴 الراحة', nd.s) + bar('🧸 اللعب', nd.b) + bar('💗 المزاج', K.mood === 'cry' ? .9 : .1);
    $('kBtns').innerHTML = `<button data-k="mute">${KD.snd && KD.voice !== false ? '🔇 كتم صوتها' : '🔊 تشغيل صوتها'}</button><button data-k="only">${KD.only ? '🌍 خليها تتنقل' : '🏠 خليها بغرفتها فقط'}</button><button data-k="set">⚙️ إعدادات</button>`;
    $('kMomT').textContent = 'لحظات ' + KD.name + ' ✨'; { const d = age(); $('kAge').textContent = d < 1 ? KD.name + ' وُلدت اليوم 🎂' : 'عمر ' + KD.name + ': ' + d + (d > 10 ? ' يوم' : d === 1 ? ' يوم' : ' أيام'); $('kAge').textContent += ' · طبعها ' + trait(); }
    kPrevRender(); paintWords(); paintSongs();
    $('kMom').innerHTML = `<div class="nb"><span>📔 ${(KD.moments || []).length} لحظة محفوظة</span><button type="button" class="btn sm" data-mbo="1">📖 فتح الكتاب</button></div>`; sgPaint();
  }
  window.paintRoom = paintRoom; window.kidRoomResize = () => { roomKey = ''; try { roomBg(); } catch (e) { } }; addEventListener('resize', () => { if (document.body.classList.contains('asal-fs')) kidRoomResize(); }); paintEasel();
  // معاينة كبيرة لعسل بملابسها وتسريحتها
  function kPrevRender() {
    const pv = $('kPrev'); if (!pv) return; const key = KD.outfit + '|' + KD.hair + '|' + KD.hcol + '|' + (KD.acc || '') + '|' + (KD.mk || ''); if (pv.dataset.k === key) return; pv.dataset.k = key;
    pv.innerHTML = SVG.replace(/<g class="kz">.*?<\/g>/s, '').replace(/id="k/g, 'id="q').replace(/url\(#k/g, 'url(#q'); look(pv, 'q');
  }
  document.addEventListener('click', e => {
    if (!e.target.closest('#v-kidroom,#v-asal')) return;
    const h = e.target.closest('[data-h]'), c = e.target.closest('[data-hc]');
    if (h) { KD.hair = h.dataset.h; applyOut(); saveK(); say('تسريحة جديدة! 🎀', 2200); snd('yay'); fx(['✨', '💗'], 5); paintRoom(); }
    else if (c) { KD.hcol = +c.dataset.hc; applyOut(); saveK(); say('شعري لون جديد! 💇‍♀️', 2200); snd('giggle'); fx(['✨', '💗'], 5); paintRoom(); }
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('#v-kidroom,#v-asal')) return;
    const t = e.target.closest('.toy'), k = e.target.closest('[data-k]'), o = e.target.closest('[data-o]');
    if (t) { if (K.vis) { const tk = ++TOK; cancelMove(); K.emote = null; playToy(tk, t).then(() => idle(tk)); } }
    else if (o) setOut(o.dataset.o);
    else if (k) {
      const a = k.dataset.k;
      if (a === 'feed') feed(); else if (a === 'sleep') sleepNow(); else if (a === 'set') openSheet();
      else if (a === 'mute') { runCmd(KD.snd && KD.voice !== false ? 'mute' : 'unmute'); }
      else if (a === 'only') { KD.only = !KD.only; saveK(); paintRoom(); arrive('kidroom'); }
    }
  });
  setInterval(() => { if (document.getElementById('v-kidroom').classList.contains('on')) paintRoom(); }, 4000);
  setInterval(checkStage, 6e5); applyOut();
  const KCOOL = {}; let KI = 0;
  const KEYS = () => [(KD.apiKey || '').trim(), KID_KEY, ...KID_KEYS_EXTRA, typeof API_KEY === 'string' ? API_KEY : ''].filter((k, i, a) => k && a.indexOf(k) === i);
  window.kidKey = () => { const ks = KEYS(); for (let i = 0; i < ks.length; i++) { const k = ks[(KI + i) % ks.length]; if ((KCOOL[k] || 0) < Date.now()) { KI = (KI + i + 1) % ks.length; return k; } } return ks[0]; };
  window.kidKeyBad = (k, ms) => { KCOOL[k] = Date.now() + (ms || 30000); };
  window.kidKeyOK = () => KEYS().some(k => (KCOOL[k] || 0) < Date.now());
  window.kidCtx = () => { const nd = need(); return `\n\n(معلومة عن البيت: عندكم بنت صغيرة اسمها ${KD.name}. أنتَ أبوها وتناديك «بابا»، وغدير أمها وتناديها «ماما»، وهي اللي تحچي وياك هسه، فتصرّف كأب حنون وكأنكم أسرة صغيرة. حالة البنت هسه: ${K.mood === 'cry' ? 'تبچي' : 'مرتاحة'}${nd.h >= 1 ? '، جوعانة' : ''}${nd.s >= 1 ? '، نعسانة' : ''}${K.want.sleep ? '، نايمة' : ''}. اذكرها بشكل طبيعي إذا انذكر أو إذا مناسب، ولا تكثر.)`; };
  applyOut(); applyToy();

  /* ---------- ربط بالتطبيق ---------- */
  new MutationObserver(ms => { for (const m of ms) if (m.target.classList && m.target.classList.contains('view') && m.target.classList.contains('on') && m.oldValue !== null) { const v = m.target.id.slice(2); if (v !== K.view || !K.vis) arrive(v); } })
    .observe(document.getElementById('app'), { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  new MutationObserver(() => {
    if (isIn()) { if (!K.started) { K.started = true; setTimeout(() => { K.view = curView(); firstArrive(); }, 1500); } }
    else { K.started = false; TOK++; cancelMove(); K.vis = false; root.classList.remove('vis', 'on'); }
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  async function firstArrive() {
    ac(); await loadReal(); checkStage();
    let away = 0; try { away = typeof NW_PREV === 'number' && NW_PREV ? Date.now() - NW_PREV : 0; } catch (e) { }
    K.mood = away > 2.5 * 864e5 ? 'sad' : 'happy';
    if (away > 2 * 36e5 && away < 3 * 864e5) setTimeout(() => { const h = new Date().getHours(); toast(h >= 21 || h < 6 ? '💬 ' + KD.name + ' ما نامت لحد ما ترد' : '💬 ' + KD.name + ' سألت عنك'); }, 2500);
    if (KD.lastToy) setTimeout(() => { if (K.vis && K.mood !== 'sad') say('نلعب بـ ' + (TOYN[KD.lastToy] || 'لعبتنا') + ' مرة ثانية؟ 🥰', 3000); }, 4200);
    { const hh = new Date().getHours(); if (hh >= 6 && hh < 11 && need().h >= 1) setTimeout(() => { if (K.vis) say('صباح الخير… أبي فطور 🍼', 3000); }, 6500); }
    await arrive(curView());
    if (K.mood === 'sad') say('وين كنتوا؟ اشتقتلكم 🥺', 3600); else { const h = new Date().getHours(); say(h < 5 ? 'سهرانين؟ 🌙' : h < 12 ? 'صباح الخير! ☀️' : h < 18 ? 'هلا! 😄' : 'مساء النور 🌇', 3000); }
    if (K.mood === 'sad') setTimeout(() => { if (K.mood === 'sad') { K.mood = 'happy'; } }, 14000);
  }
  document.addEventListener('click', e => { if (e.target.closest('#bPlay,#mPlay')) { const t = ($('dT') || {}).textContent; if (t && t !== 'اختاري أغنية') { KD.songCount = KD.songCount || {}; KD.songCount[t] = (KD.songCount[t] || 0) + 1; saveK(); } } });
  document.addEventListener('pointerdown', e => { // في صفحة الرسائل: إذا ذكرتي بابا، ينطق بابا
    if (!K.vis || !e.target.closest || !e.target.closest('#chatSend')) return;
    const tx = ($('chatIn') || {}).value || '';
    if (/بابا/.test(tx)) { say('بابا! 👶💗', 2600); snd('coo'); emote('hop', 900); } else if (Math.random() < .3) { say('بابا؟ 👀', 2200); snd('mama'); }
  }, true);
  document.addEventListener('pointerdown', () => { K.lastAct = Date.now(); ac(); }, { passive: true, once: false });
  document.addEventListener('click', e => {
    if (e.target.closest('#kidTile')) return openSheet();
    if (!K.vis) return;
    if (e.target.closest('#gWater')) { say('اسقيها هواي 💧', 2400); snd('yay'); emote('clap', 1400); fx('💧', 4); }
    else if (e.target.closest('#chatSend')) { emote('clap', 1100); fx('💗', 3); say('ماما تكتب لبابا ✍️', 2000); }
    else if (e.target.closest('#bPlay') || e.target.closest('#mPlay')) { setTimeout(() => { if (typeof AUD !== 'undefined' && !AUD.paused) { say('أحب هالأغنية 🎵', 2600); snd('laLa'); } }, 400); }
    else if (e.target.closest('#dSave')) { say('حلوة هاي! 💌', 2000); snd('coo'); }
  });
  const logEl = document.getElementById('log');
  let hl = history_.length, lastShy = 0;
  if (logEl) new MutationObserver(() => {
    const n = history_.length; if (n <= hl) { hl = n; return; } hl = n; if (!K.vis || K.view !== 'chat') return;
    const last = history_[n - 1] || {}, bot = last.role !== 'user';
    if (HOT.test(last.text || '') && Date.now() - lastShy > 30000 && Math.random() < .75) { lastShy = Date.now(); shyAct(); return; }
    if (hear(last.text || '', bot)) return;
    if (bot) { snd('baba'); say('بابا رد! 👨💗', 2200); emote('hop', 800); }
  }).observe(logEl, { childList: true });
  const ksNow = () => (innerWidth < 380 ? .86 : 1) * (.74 + .26 * clamp(age() / 300, 0, 1));
  addEventListener('resize', () => { K.ks = ksNow(); });
  K.ks = ksNow(); setInterval(() => { K.ks = ksNow(); }, 36e5);
  /* ---------- تفهم وتقلّد وتمزح وتكهكه ---------- */
  let lastHear = 0, lastJoke = 0, lastEcho = 0, lastGig = 0;
  const JOKES = [['شنو يمشي بلا رجلين؟', 'الساعة! ⏰'], ['شنو اللي كل ما ياخذون منه يكبر؟', 'الحفرة! 🕳️'], ['ليش الدجاجة عبرت الشارع؟', 'حتى توصل للجهة الثانية 🐔'],
    ['شنو اللي عنده أسنان وما يعض؟', 'المشط! 💇‍♀️'], ['شنو اللي له عين وما يشوف؟', 'الإبرة! 🪡'], ['شنو اللي فوقنا وما يوكع؟', 'السما! ☁️'],
    ['القطوة دخلت المطبخ… شنو سوّت؟', 'مياو! وأكلت السمچة 🐱'], ['شنو لون ضحكتج ماما؟', 'وردي مثل قلبي 💗'], ['من يضحك أول؟ أنا لو ماما؟', 'أنا أنا هههه 🤣'],
    ['شنو الشي اللي يركض وما عنده رجلين؟', 'الماي! 💧'], ['شنو اللي يلف الدنيا وهو ساكن؟', 'الخريطة! 🗺️']];
  const baby = w => (KD.stage || 0) <= 1 ? w.replace(/ر/g, 'ل').replace(/ش/g, 'س') : w;
  const lastWords = t => String(t).replace(/\p{Extended_Pictographic}/gu, '').replace(/[^؀-ۿa-zA-Z0-9 ]/g, ' ').trim().split(/\s+/).filter(w => w.length > 1).slice(-2).join(' ').slice(0, 14);
  /* ---------- دفتر الكلمات، ملابس الطقس، أحداث اليوم ---------- */
  const STOP = new Set(['هذا', 'هذي', 'هاي', 'هذه', 'شنو', 'وين', 'ليش', 'انتي', 'أنتِ', 'لازم', 'على', 'إلى', 'الى', 'عن', 'مع', 'من', 'كل', 'أنا', 'انا']);
  function learnWords(t) {
    const Ws = String(t).replace(/\p{Extended_Pictographic}/gu, ' ').replace(/[\u064B-\u0652]/g, '').replace(/[^\u0600-\u06FF ]/g, ' ').split(/\s+/).filter(w => w.length >= 3 && w.length <= 12 && !STOP.has(w));
    const wd = KD.words = KD.words || {}, wl = KD.wl = KD.wl || []; let nw = 0;
    for (const w of Ws) { if (!wd[w]) { if (wl.length >= 400) delete wd[wl.shift()]; wd[w] = 1; wl.push(w); nw++; } else wd[w]++; }
    if (nw) { repAdd('w', nw); const was = KD.wTot || 0; KD.wTot = was + nw; saveK(); if (Math.floor(KD.wTot / 10) > Math.floor(was / 10)) { fx(['⭐', '✨'], 6); pushMoment(KD.name + ' تعلمت ' + KD.wTot + ' كلمة ⭐'); } }
  }
  function paintWords() { const e = $('kWords'); if (!e) return; e.innerHTML = `<div class="nb"><span>⭐ ${KD.wTot || 0} كلمة تعلمتها</span><button type="button" class="btn sm" data-wbo="1">📖 فتح الدفتر</button></div>`; }
  const todayMo = () => (KD.moments || []).filter(m => Date.now() - m.ts < 864e5).slice(-4).map(m => String(m.t).replace(/\p{Extended_Pictographic}/gu, '').trim()).filter(Boolean).join(' | ');
  function autoOutfit() {
    try {
      const oc = occasion(), wx = typeof nwKind === 'function' ? nwKind('wx')[0] : null, m = wx && /(-?\d{1,2})\s*(?:°|درجة)/.exec((wx.h || '') + ' ' + (wx.b || '')), t = m ? +m[1] : null, mo = new Date().getMonth();
      const id = oc === 'عيد ميلادها' ? 'princess' : oc.startsWith('عيد') ? 'eid' : (t != null ? t >= 33 : mo >= 5 && mo <= 8) ? 'summer' : (OUT.find(o => /winter|cold|coat|rain/.test(o.id)) || {}).id;
      if (id && id !== KD.outfit && OUT.some(o => o.id === id)) { KD.outfit = id; applyOut(); saveK(); return (OUT.find(o => o.id === id) || {}).n || ''; }
    } catch (e) { }
    return '';
  }
  /* ---------- كلام حر متجدد: كل مرة كلام جديد من الذكاء ---------- */
  const FT = ['يومها وشنو سوت', 'لعبتها المفضلة', 'الألوان', 'حيوان تحبه', 'أكلة تحبها', 'سؤال لماما', 'سؤال لبابا', 'حلم حلمته', 'الغيم والسما', 'القمر والنجوم', 'البحر', 'الورد والحديقة', 'قطتها أو جروها الخيالي', 'حبها لماما وبابا', 'حرف أو رقم تتعلمه', 'شي مضحك سوته', 'لو كانت طيارة', 'مدرستها الخيالية', 'صديقتها الخيالية', 'الدمى والألعاب', 'المطر', 'الفراشات', 'سيارة بابا', 'مطبخ ماما'];
  let lastFree = 0, ftBusy = false;
  function occasion() {
    try { const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'numeric', day: 'numeric' }).formatToParts(new Date()), m = +f.find(x => x.type === 'month').value, d = +f.find(x => x.type === 'day').value; if (m === 9) return 'رمضان'; if (m === 10 && d <= 3) return 'عيد الفطر'; if (m === 12 && d >= 10 && d <= 13) return 'عيد الأضحى'; } catch (e) { }
    const b = new Date(KD.born || Date.now()), n = new Date(); return b.getDate() === n.getDate() && b.getMonth() === n.getMonth() && n - b > 3e8 ? 'عيد ميلادها' : '';
  }
  async function genFree(prompt, n) {
    const day = new Date().toDateString(); if (KD.ftDay !== day) { KD.ftDay = day; KD.ftN = 0; } if ((KD.ftN || 0) >= 150) return null; KD.ftN++;
    const nd = need(), st = [K.mood === 'cry' ? 'تبچي' : K.mood === 'sad' ? 'زعلانة' : 'مبسوطة', nd.h >= 1 ? 'جوعانة' : '', nd.s >= 1 ? 'نعسانة' : ''].filter(Boolean).join('، ');
    const mem = (KD.talkMem = KD.talkMem || []).slice(-12).join(' | ');
    const sys = `أنتِ «${KD.name}»، طفلة عراقية صغيرة لطيفة وشقية وحنونة، ${kLevel()}. أمها «ماما» وأبوها «بابا». تحچين باللهجة العراقية البسيطة بعفوية مثل طفلة حقيقية عن أي موضوع من عالمها وخيالها بكلام مناسب لعمرها: أحياناً تسألين «ليش؟»، وتعبرين عن مشاعرك، وتقاطعين نفسك، وتنتقلين لموضوع ثاني، وأحياناً تكملين على شي قلتيه قبل. لا تبدئين بنفس الكلمة مرتين ورا بعض. مفرداتك الحالية ${KD.wTot || 0} كلمة وكل ما تكبر تحچين أطول وأعمق. كل سطر قصير (٣ إلى ${6 + Math.min(6, Math.floor((KD.wTot || 0) / 40))} كلمات) مع إيموجي واحد على الأكثر، بدون ترقيم ولا علامات اقتباس ولا شرح.`;
    const tmo = todayMo(), usr = `${prompt}\nحالتك: ${st}. طبعك: ${trait()}.${tmo ? '\nأشياء صارت اليوم وتكدرين تحچين عنها: ' + tmo : ''}${mem ? '\nجمل قلتيها قبل (لا تكرريها ولا تشابهيها): ' + mem : ''}`;
    for (const model of CHAT_MODELS) {
      try {
        const key = window.kidKey(), ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 9000);
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: 'user', parts: [{ text: usr }] }], generationConfig: { temperature: 1.15, maxOutputTokens: 160 } }) });
        clearTimeout(to);
        if (res.status === 429) { window.kidKeyBad(key, 60000); return null; }
        if (!res.ok) continue;
        const j = await res.json().catch(() => ({})), tx = (((j.candidates || [])[0] || {}).content?.parts || []).map(p => p.text || '').join('');
        const L = tx.split('\n').map(x => x.replace(/^[\s\-•*\d.)«"“]+|[»"”]+$/g, '').trim()).filter(x => x.length > 2 && /[؀-ۿ]/.test(x) && !KD.talkMem.includes(x)); const fw = KD.talkMem.slice(-3).map(z => z.split(' ')[0]), L2 = n > 1 ? L : L.filter(x => !fw.includes(x.split(' ')[0])), pk = (L2.length ? L2 : L).slice(0, n); L.length = 0; L.push(...pk);
        { const nd0 = need(), bad = []; if (nd0.h < 1) bad.push('جوع|فطور|غداء|عشاء|طعام|آكل|أكل|اكل|جائع'); if (nd0.s < 1) bad.push('نعس|أنام|انام|نوم'); if (bad.length) { const re = new RegExp(bad.join('|')), keep = L.filter(x => !re.test(x)); L.length = 0; L.push(...keep); } }
        if (L.length) return L;
      } catch (e) { }
    }
    return null;
  }
  function repAdd(k, n = 1) { const R = KD.rep = KD.rep || {}, d = new Date().toDateString(); (R[d] = R[d] || {})[k] = (R[d][k] || 0) + n; const ks = Object.keys(R); if (ks.length > 14) delete R[ks[0]]; }
  let wbMode = 'new';
  function wbPaint() {
    const b = document.getElementById('kWb'); if (!b) return; const q = ((b.querySelector('#kWbQ') || {}).value || '').trim(), wd = KD.words || {}, wl = (KD.wl || []).slice(), R = KD.rep || {}, t = R[new Date().toDateString()] || {};
    let ws = wbMode === 'top' ? wl.sort((a, c) => (wd[c] || 0) - (wd[a] || 0)) : wl.reverse(); if (q) ws = ws.filter(w => w.includes(q));
    b.querySelector('.wb-list').innerHTML = ws.map(w => `<span class="wb-chip">${esc(w)}<sup>${wd[w] || 1}</sup></span>`).join('') || '<p class="kwr-empty">ما في كلمات بعد</p>';
    b.querySelector('.wb-sum').innerHTML = `⭐ ${KD.wTot || 0} كلمة تعلمتها · ${(KD.wl || []).length} محفوظة بالدفتر<br>تقرير اليوم: ${t.l || 0} جملة · ${t.w || 0} كلمة جديدة · غنّت ${t.s || 0} · سمعت ${t.h || 0} أغنية<br><small>الترتيب: ${wbMode === 'top' ? 'الأكثر تكراراً' : 'الأحدث'}</small>`;
  }
  function dlWords() {
    const wd = KD.words || {}, wl = KD.wl || [], R = KD.rep || {};
    const txt = 'دفتر كلمات ' + KD.name + '\nعدد الكلمات: ' + (KD.wTot || 0) + '\n\n' + wl.map(w => w + ' ×' + (wd[w] || 1)).join('\n') + '\n\nتقرير الأيام:\n' + Object.keys(R).map(d => d + ': ' + (R[d].l || 0) + ' جملة، ' + (R[d].w || 0) + ' كلمة جديدة، غنّت ' + (R[d].s || 0) + '، سمعت ' + (R[d].h || 0)).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain;charset=utf-8' })); a.download = 'asal-words.txt'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 3000);
  }
  function openWords() {
    let b = document.getElementById('kWb');
    if (!b) {
      b = document.createElement('div'); b.id = 'kWb';
      b.innerHTML = '<div class="kwr-box"><div class="kwr-h"><b>📖 دفتر كلمات ' + esc(KD.name) + '</b><button type="button" data-bx="1">✕</button></div><div class="wb-sum"></div><div class="kwr-act"><input id="kWbQ" placeholder="🔍 ابحث عن كلمة" style="flex:2;min-width:120px;padding:10px;border-radius:14px;border:1px solid var(--line);background:rgba(255,255,255,.08);color:var(--ink)"><button type="button" data-bs="1">🔀 ترتيب</button><button type="button" data-bd="1">⬇️ ملف</button></div><div class="wb-list kward"></div></div>';
      document.body.appendChild(b);
      b.addEventListener('click', e => { if (e.target === b || e.target.closest('[data-bx]')) b.classList.remove('on'); else if (e.target.closest('[data-bs]')) { wbMode = wbMode === 'new' ? 'top' : 'new'; wbPaint(); } else if (e.target.closest('[data-bd]')) dlWords(); });
      b.addEventListener('input', e => { if (e.target.id === 'kWbQ') wbPaint(); });
    }
    b.classList.add('on'); wbPaint();
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-wbo]')) openWords(); });
  // ===== اشتياق وطبع + دروس بدون ذكاء (حروف، أرقام، ألوان) =====
  KD.missH = KD.lastSeen ? Math.max(0, (Date.now() - KD.lastSeen) / 36e5) : 0;
  setInterval(() => { if (!document.hidden) { KD.lastSeen = Date.now(); saveK(); } }, 60000);
  const LET = [['أ', 'أرنب'], ['ب', 'بطة'], ['ت', 'تفاحة'], ['ث', 'ثعلب'], ['ج', 'جمل'], ['ح', 'حصان'], ['خ', 'خروف'], ['د', 'دجاجة'], ['ذ', 'ذرة'], ['ر', 'رمان'], ['ز', 'زرافة'], ['س', 'سمكة'], ['ش', 'شمس'], ['ص', 'صقر'], ['ض', 'ضفدع'], ['ط', 'طائرة'], ['ع', 'عصفور'], ['غ', 'غيمة'], ['ف', 'فراشة'], ['ق', 'قمر'], ['ك', 'كلب'], ['ل', 'ليمون'], ['م', 'موزة'], ['ن', 'نحلة'], ['و', 'وردة'], ['ي', 'يد']];
  const NUM = ['واحد', 'اثنين', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة'];
  const COL = [['أحمر', 'التفاح 🍎'], ['أصفر', 'الموز 🍌'], ['أخضر', 'ورق الشجر 🍃'], ['أزرق', 'السما 💙'], ['وردي', 'فستاني 💗'], ['برتقالي', 'البرتقال 🍊']];
  async function learnLesson(tk) {
    const t = Math.random(); let L;
    if (t < .5) { const [l, w] = pick(LET); L = [`حرف ${l}… ${l} ${l}…`, `${w}! قولي وياي 🌟`]; }
    else if (t < .8) { const k = 1 + Math.floor(Math.random() * 10); L = ['نعدّ سوا!', NUM.slice(0, k).join(' '), 'شاطرة؟ 👏']; }
    else { const [c, o] = pick(COL); L = [`اللون ${c}…`, `مثل ${o}`, `تحبون ${c}؟`]; }
    for (const ln of L) { if (!alive(tk) || !K.vis) return false; sayShow(ln, 3800, ln, 14000, true); await wait(200); for (let i = 0; i < 80 && (sqNow || SQ.length) && alive(tk); i++) await wait(250); if (!await W(tk, 400)) return false; }
    KD.askQ = L[L.length - 1]; KD.askT = Date.now(); saveK(); return true;
  }
  function pickTopic() { const rec = KD.lastTop = KD.lastTop || [], c = FT.filter(t => !rec.includes(t)), t = pick(c.length ? c : FT); rec.push(t); if (rec.length > 8) rec.shift(); return t; }
  const trimSongs = () => { const L = KD.songs = KD.songs || []; while (L.length > 40) { const k = L.findIndex(x => x.by === 'seed'); L.splice(k >= 0 ? k : 0, 1); } };
  const cleanLy = pl => { const seen = new Set(), out = []; String(pl || '').split('\n').forEach(x => { x = x.replace(/\[[^\]]*\]|\([^)]*\)/g, '').replace(/\p{Extended_Pictographic}/gu, '').trim(); if (x.length < 3 || x.length > 70 || !/\p{L}/u.test(x) || seen.has(x)) return; seen.add(x); out.push(x); }); return out.slice(0, 60); };
  async function learnLyrics(t) {
    try {
      const n = String((t && (t.title || t.name || t.trackName)) || '').replace(/[(\[].*$/, '').trim().slice(0, 40); if (n.length < 2 || !navigator.onLine) return;
      const T = KD.lyrTry = KD.lyrTry || {}; if (Date.now() - (T[n] || 0) < 432e5) return; T[n] = Date.now(); const ks = Object.keys(T); if (ks.length > 80) delete T[ks[0]];
      if ((KD.songs || []).some(x => x.t === n)) return; saveK();
      let lines = [];
      for (const qs of [{ track_name: n, artist_name: (t && t.artist) || '' }, { q: n + ' ' + ((t && t.artist) || '') }]) {
        try {
          const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 7000);
          const r = await fetch('https://lrclib.net/api/search?' + new URLSearchParams(qs), { signal: ctl.signal }); clearTimeout(to); if (!r.ok) continue;
          const j = await r.json(), pl = ((Array.isArray(j) ? j : []).find(x => x && x.plainLyrics) || {}).plainLyrics; lines = cleanLy(pl); if (lines.length >= 3) break;
        } catch (e) { }
      }
      let by = 'heard';
      if (lines.length < 3) { // لا كلمات متاحة: الذكاء يكتب لها أغنية على نفس الاسم
        const L = await genFree(`اكتبي كلمات أغنية أطفال قصيرة عنوانها «${n}»، ٨ أسطر قصيرة بسيطة، كل سطر من ٣ إلى ٦ كلمات. بدون ترقيم`, 8).catch(() => null);
        lines = (L || []).slice(0, 12); by = 'ai';
      }
      if (lines.length < 3) return;
      const L = KD.songs = KD.songs || []; L.push({ l: lines, s: 0, last: 0, t: n, by }); trimSongs();
      saveK(); paintSongs(); toast('🎶 ' + KD.name + ' حفظت أغنية «' + n.slice(0, 24) + '»');
    } catch (e) { }
  }
  function noteSong(t) { try { learnLyrics(t); } catch (e) { } const n = String((t && (t.title || t.name || t.trackName)) || '').replace(/[(\[].*$/, '').trim().slice(0, 40); if (n.length < 2) return; const H = KD.heard = KD.heard || {}; H[n] = (H[n] || 0) + 1; repAdd('h'); const ks = Object.keys(H); if (ks.length > 30) delete H[ks[0]]; saveK(); }
  /* ---------- الغناء: لحن بسيط (كل سطر بدرجة صوت) + مجموعة أغاني عسل ---------- */
  const MEL = [1, 1.122, 1.26, 1.335, 1.26, 1.122, 1.189, 1.0];
  const spkWait = async tk => { await wait(60); for (let i = 0; i < 80 && (sqNow || SQ.length) && alive(tk); i++) await wait(250); };
  async function spk(tk, line, em) { if (!alive(tk) || !K.vis) return false; sayShow(line, 3800, line, 14000); if (em) emote(em, 1200); await spkWait(tk); return alive(tk) && K.vis; }
  const SEEDS = [
    ['لا لا لا يا قمر', 'نور نور بالسما', 'ماما تحب البيبي', 'وبابا يغني وياي'],
    ['يا نجمة حلوة', 'لمّي لمّي النور', 'نامي نامي بالليل', 'وصباحاً نلعب سوا'],
    ['فراشة فراشة', 'طيري فوق الورد', 'لونچ حلو وجميل', 'تعالي العبي وياي'],
    ['شمس شمس طلعتي', 'الصبح صار حلو', 'نركض بالحديقة', 'هيهي كلنا مبسوطين'],
    ['أنا بيبي صغيرة', 'أحب ماما وبابا', 'أرقص وأضحك وأغني', 'وأنام بحضنهم']
  ];
  function seedSongs() { const L = KD.songs = KD.songs || []; if (L.length >= 3) return; const have = new Set(L.map(x => x.l.join('|'))); SEEDS.forEach(l => { if (L.length < 5 && !have.has(l.join('|'))) L.push({ l, s: 0, last: 0, t: l[0], by: 'seed' }); }); saveK(); }
  async function singSong(tk, sg, part) {
    sg.s = (sg.s || 0) + 1; sg.last = Date.now(); repAdd('s'); saveK(); K.want.sit = 0; const st = Math.floor(Math.random() * 3);
    let LN = sg.l; if (part && LN.length > 5) { const n = 4 + Math.floor(Math.random() * 3), a = Math.floor(Math.random() * (LN.length - n + 1)); LN = LN.slice(a, a + n); }
    try {
      for (let i = 0; i < LN.length; i++) {
        if (!alive(tk) || !K.vis) return false;
        singRate = i === LN.length - 1 ? 1 : MEL[(st + i * 2 + (i % 2)) % MEL.length];
        sayShow(LN[i], 3800, LN[i], 14000, true); singRate = 0; fx(['🎵', '🎶'], 2);
        await wait(200); for (let k = 0; k < 80 && (sqNow || SQ.length) && alive(tk); k++) { if (k % 6 === 0 && !K.emote) emote('hop', 600); await wait(250); }
        if (!await W(tk, 350)) return false;
      }
    } finally { singRate = 0; try { paintSongs(); } catch (e) { } }
    return true;
  }
  // ===== تأليف أغنية مرتبة من الكلمات التي تعلّمتها =====
  const wordsTop = () => Object.entries(KD.words || {}).filter(([w]) => w.length >= 3 && w.length <= 9 && /^[؀-ۿ]+$/.test(w)).sort((a, b) => b[1] - a[1]).slice(0, 140).map(x => x[0]);
  function wordSong() {
    const ws = wordsTop(); if (ws.length < 10) return null;
    const by = {}; ws.forEach(w => { const k = w.slice(-1); (by[k] = by[k] || []).push(w); });
    const gr = shuf(Object.values(by).filter(a => a.length >= 2)).slice(0, 4); if (gr.length < 2) return null;
    const A = [(a, x) => `أحب ${a} وأحب ${x}`, (a, x) => `شفت ${a} وياي ${x}`, (a, x) => `${a} حلو و${x} حلو`, (a, x) => `يلا يلا ${a} ${x}`, (a, x) => `ماما تحب ${a} و${x}`];
    const B = (b, x) => pick([`${x} وياك يا ${b}`, `هيهي ${x} ${b}`, `لا لا لا ${b} ${x}`, `وأغني لـ ${b} و${x}`]);
    const cp = gr.map(g => { const [a, b] = shuf(g).slice(0, 2); return [pick(A)(a, pick(ws)), B(b, pick(ws))]; });
    return { l: [...cp[0], ...cp[1], ...(cp[2] || cp[0]), ...cp[0]], t: 'أغنية ' + gr[0][0] };
  }
  async function newSong() {
    const ws = wordsTop(); let l = null, t = '';
    if (ws.length >= 6 && navigator.onLine && window.kidKeyOK && window.kidKeyOK()) {
      try { const L = await Promise.race([genFree(`ألّفي أغنية أطفال من ٨ أسطر بمقطعين وقافية بين كل سطرين، مرتبة ومعناها واضح، واستخدمي هالكلمات اللي تعلمتيها: ${shuf(ws).slice(0, 40).join('، ')}. كل سطر من ٣ إلى ٦ كلمات. بدون ترقيم`, 8), wait(5000).then(() => null)]); if (L && L.length >= 4) { l = L.slice(0, 10); t = L[0].slice(0, 26); } } catch (e) { }
    }
    if (!l) { const w = wordSong(); if (!w) return null; l = w.l; t = w.t; }
    const sg = { l, s: 0, last: 0, t, by: 'her' }; (KD.songs = KD.songs || []).push(sg); trimSongs(); saveK(); try { paintSongs(); } catch (e) { } return sg;
  }
  async function sing(tk, sg, part) {
    if (!await spk(tk, pick(['أبي أغني لكم! 🎤', 'اسمعوا أغنيتي الحلوة 🎶', 'ماما بابا! أغني لكم؟ 🎤']), 'wave')) return false;
    if (!await singSong(tk, sg, part === undefined ? sg.l.length > 8 && Math.random() < .6 : part)) return false;
    return await spk(tk, pick(['صفقوا لي! 👏', 'حلوة؟ 🥰', 'هيهي غنيت! 🎉']), 'cheer');
  }
  let lastPerf = 0, lastScr = 0; const scrRec = [];
  async function perform(tk) {
    if (Date.now() - lastPerf < 90000 || sqNow || SQ.length || !K.vis || isAsleep() || !KD.snd) return false;
    seedSongs(); const L = KD.songs || []; if (!L.length) return false; lastPerf = Date.now();
    if (Math.random() < .3 && wordsTop().length >= 10) { const sg = await newSong(); if (sg) return await sing(tk, sg, false); }
    if (Math.random() < .3) { const mx = mixSong(); if (mx) { L.push(mx); trimSongs(); saveK(); return await sing(tk, mx); } }
    return await sing(tk, L.slice().sort((a, b) => (a.s || 0) - (b.s || 0) || (a.last || 0) - (b.last || 0))[0]);
  }
  // محادثات صغيرة مرتبة: كل سلسلة جمل منطقية من بدايتها لنهايتها، وبصوتها المحفوظ
  const SCRIPTS = {
    any: [
      ['ماما! 🥰', 'عندي سالفة حلوة', 'شفت فراشة اليوم 🦋', 'طارت وياي… هيهي', 'أحب الفراشات!'],
      ['بابا بابا!', 'تدري شنو أحب؟', 'أحب أركض هواي 🏃‍♀️', 'وأقفز هم! هيهي', 'تعال العب وياي 🧸'],
      ['ماما ماما!', 'شوفي قلبي 💗', 'أحبچ هواي', 'وأحب بابا هم', 'أحبكم كلكم 🥰'],
      ['همم… أفكر 🤔', 'شنو ألعب؟', 'الدمية؟', 'لا! الكرة ⚽', 'يلا يلا نلعب!'],
      ['ماما أنا شاطرة؟', 'أنا أسمع الكلام', 'وأكل أكلي كله 😋', 'أبي بوسة 😘']
    ],
    morning: [['صباح الخير ماما! ☀️', 'اليوم الجو حلو هواي', 'أبي ألعب وياكم 🧸', 'يلا يلا نبدي اليوم 💗']],
    noon: [['ماما شفتي الشمس؟ ☀️', 'ضوّها دافي وحلو', 'أحب الصيف 🌞', 'وأحبكم أكثر 💗']],
    evening: [['ماما! شفتي الغيمة؟ ☁️', 'تشبه الأرنب 🐰', 'وهاي تشبه القطة 🐱', 'السما حلوة هواي']],
    night: [['ماما شوفي القمر 🌙', 'كلش حلو بالسما', 'وعليه نجمة صغيرة ⭐', 'أحب الليل الهادي 💗']]
  };
  const wordRec = [];
  function wordScript() {
    const wl = (KD.wl || []).filter(w => w && w.length >= 2 && w.length <= 14 && !wordRec.includes(w)); if (wl.length < 3) return null;
    const ws = []; while (ws.length < 3 && wl.length) ws.push(wl.splice(Math.floor(Math.random() * wl.length), 1)[0]);
    ws.forEach(w => { wordRec.push(w); if (wordRec.length > 30) wordRec.shift(); });
    return ['ماما بابا! أحچي لكم شي 🥰', 'أنا أعرف كلمة «' + ws[0] + '»', 'وهم «' + ws[1] + '»', 'وهم «' + ws[2] + '»', 'شاطرة؟ 😄'];
  }
  // تركّب أغنية جديدة من أسطر أغانيها المحفوظة (تجمع الأسطر المتقاربة بالقافية)
  function mixSong() {
    const L = (KD.songs || []); if (L.length < 3) return null;
    const pool = []; L.forEach(g => (g.l || []).forEach(l => pool.push(l))); const last = l => l.replace(/[^؀-ۿ]/g, '').slice(-1);
    const a = pick(pool), sameEnd = pool.filter(l => l !== a && last(l) === last(a)), b = sameEnd.length ? pick(sameEnd) : pick(pool.filter(l => l !== a));
    const rest = pool.filter(l => l !== a && l !== b), c = pick(rest), same2 = rest.filter(l => l !== c && last(l) === last(c)), d = same2.length ? pick(same2) : pick(rest.filter(l => l !== c));
    if (!a || !b || !c || !d) return null; const lines = [a, c, b, d].filter((x, i, arr) => arr.indexOf(x) === i); if (lines.length < 3) return null;
    if (L.some(g => (g.l || []).join('|') === lines.join('|'))) return null;
    return { l: lines, s: 0, last: 0, t: lines[0], by: 'her' };
  }
  async function chatScript(tk) {
    if (Date.now() - lastScr < 70000 || sqNow || SQ.length || !K.vis || isAsleep() || !KD.snd) return false;
    const h = new Date().getHours(), per = h < 5 ? 'night' : h < 11 ? 'morning' : h < 15 ? 'noon' : h < 20 ? 'evening' : 'night';
    const pool = [...SCRIPTS.any, ...(SCRIPTS[per] || []), ...(SCRIPTS[per] || [])], key = a => a[0], cand = pool.filter(a => !scrRec.includes(key(a)));
    const ws = Math.random() < .35 ? wordScript() : null, sc = ws || pick(cand.length ? cand : pool); lastScr = Date.now(); scrRec.push(key(sc)); if (scrRec.length > 5) scrRec.shift();
    K.want.sit = 0; const ems = ['look', 'hop', 'wave', 'giggle'];
    for (let i = 0; i < sc.length; i++) {
      if (!await spk(tk, sc[i], i === sc.length - 1 ? 'hop' : pick(ems))) return false;
      if (!await W(tk, 450)) return false;
    }
    fx(['💗', '✨'], 4); return alive(tk);
  }
  const eh = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // حفظ تلقائي: أي أغنية تُشغَّل من متصفح الأغاني تتعلّمها عسل
  let nsT = 0, nsId = '';
  if (typeof AUD !== 'undefined') AUD.addEventListener('playing', () => { clearTimeout(nsT); nsT = setTimeout(() => { try { const t = typeof cur !== 'undefined' && cur; if (t && !AUD.paused && nsId !== (t.id || t.title)) { nsId = t.id || t.title; noteSong(t); } } catch (e) { } }, 7000); });
  // تجميع تلقائي بالخلفية: نكت وحكايات وأغاني جديدة من الذكاء تنحفظ فتصير جاهزة بلا انتظار
  const TOPICS = ['القمر', 'الفراشة', 'ماما', 'بابا', 'القطة', 'الحديقة', 'المطر', 'النجوم', 'الكرة', 'الأرنب', 'الشمس', 'العيد'];
  async function autoGather() {
    try {
      if (!navigator.onLine || !window.kidKeyOK || !window.kidKeyOK() || sqNow || SQ.length || document.hidden) return;
      const day = new Date().toDateString(), G = KD.gen = KD.gen && KD.gen.d === day ? KD.gen : { d: day, n: 0 }; if (G.n >= 24) return;
      const J = KD.jokes = KD.jokes || [], S = KD.stories = KD.stories || [], need = [];
      if (J.length < 40) need.push('j'); if (S.length < 16) need.push('s'); if ((KD.songs || []).filter(x => x.by === 'her' || x.by === 'ai').length < 20) need.push('g'); if (!need.length) return;
      const k = pick(need); G.n++;
      if (k === 'j') { const L = await genFree('اكتبي نكتة أو لغزاً قصيراً للأطفال: السطر الأول السؤال أو بداية النكتة والسطر الثاني الجواب. بدون ترقيم', 2); if (L && L.length >= 2) { J.push([L[0].slice(0, 90), L[1].slice(0, 70)]); if (J.length > 60) J.shift(); } }
      else if (k === 's') { const L = await genFree('احكي حكاية قصيرة جداً للأطفال عن ' + pick(TOPICS) + '، ٦ أسطر، كل سطر جملة قصيرة. بدون ترقيم', 6); if (L && L.length >= 4) { S.push(L.slice(0, 7)); if (S.length > 24) S.shift(); } }
      else { const tp = pick(TOPICS), L = await genFree('اكتبي أغنية أطفال قصيرة بكلمات بسيطة جداً عن ' + tp + '، ٨ أسطر قصيرة، كل سطر من ٣ إلى ٦ كلمات. بدون ترقيم', 8); if (L && L.length >= 4) { KD.songs = KD.songs || []; KD.songs.push({ l: L.slice(0, 12), s: 0, last: 0, t: 'أغنية ' + tp, by: 'her' }); trimSongs(); } }
      saveK(); paintSongs();
    } catch (e) { }
  }
  setInterval(autoGather, 120000); setTimeout(autoGather, 25000);
  function songsHTML() {
    seedSongs(); const L = KD.songs || [], H = Object.entries(KD.heard || {}).sort((a, b) => b[1] - a[1]).slice(0, 12), tag = g => g.by === 'her' ? 'من تأليفها' : g.by === 'ai' ? 'كتبها الذكاء' : g.by === 'heard' ? 'حفظتها من الأغاني' : '';
    return L.map((g, i) => `<div class="nb" style="margin:8px 0;display:block"><details><summary style="cursor:pointer;font-weight:700">${eh(g.t || g.l[0])}<small style="opacity:.6;font-weight:400"> · ${g.l.length} سطر · غنّتها ${g.s || 0}${tag(g) ? ' · ' + tag(g) : ''}</small></summary><div style="margin:8px 0;line-height:1.9;font-size:13px;opacity:.9">${g.l.map(eh).join('<br>')}</div></details><div style="display:flex;gap:6px;margin-top:6px"><button type="button" class="btn sm" data-ksing="${i}">🎤 غنّي كاملة</button>${g.l.length > 5 ? `<button type="button" class="btn sm" data-ksing="${i}" data-part="1">🎵 مقطع</button>` : ''}</div></div>`).join('')
      + (H.length ? `<div class="eyebrow" style="margin:12px 0 6px">أغاني سمعتها منكم 🎧</div>` + H.map(([n, c]) => `<span style="display:inline-block;margin:3px;padding:4px 10px;border-radius:14px;background:rgba(255,255,255,.08);font-size:12px">${eh(n)} ×${c}</span>`).join('') : '')
      + `<div class="eyebrow" style="margin:14px 0 6px">📖 ${(KD.stories || []).length} حكاية · 😂 ${(KD.jokes || []).length} نكتة محفوظة</div>`
      + (KD.stories || []).map((st, i) => `<details style="margin:4px 0"><summary style="cursor:pointer;font-size:13px">📖 ${eh(st[0])}</summary><div style="line-height:1.8;font-size:12.5px;opacity:.85;margin:4px 0">${st.map(eh).join('<br>')}</div></details>`).join('');
  }
  function paintSongs() { const e = $('kSongsBox'); if (!e) return; seedSongs(); e.innerHTML = `<div class="nb"><span>🎤 ${(KD.songs || []).length} أغنية · 📖 ${(KD.stories || []).length} حكاية · 😂 ${(KD.jokes || []).length} نكتة</span><button type="button" class="btn sm" data-sbo="1">📖 فتح المجموعة</button></div>`; sgPaint(); }
  function sgPaint() { const b = document.getElementById('kSgB'); if (b && b.classList.contains('on')) b.querySelector('.bk-body').innerHTML = songsHTML(); }
  function bookBox(id, title, inner) {
    let b = document.getElementById(id); if (b) b.remove();
    b = document.createElement('div'); b.id = id; b.className = 'kbook';
    b.innerHTML = `<div class="kwr-box"><div class="kwr-h"><b>${title}</b><button type="button" data-bx="1">✕</button></div>${inner}</div>`;
    document.body.appendChild(b); b.addEventListener('click', e => { if (e.target === b || e.target.closest('[data-bx]')) b.classList.remove('on'); });
    requestAnimationFrame(() => b.classList.add('on')); return b;
  }
  let momPg = 0;
  function momPaint() {
    const b = document.getElementById('kMoB'); if (!b || !b.classList.contains('on')) return;
    const L = (KD.moments || []).slice().reverse(), n = L.length; momPg = clamp(momPg, 0, Math.max(0, n - 1)); const m = L[momPg], pg = b.querySelector('.bk-page');
    pg.classList.remove('flip'); void pg.offsetWidth; pg.classList.add('flip');
    pg.innerHTML = n ? `<div class="bk-d">${new Date(m.ts).toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' })}</div><div class="bk-t">${eh(m.t)}</div><div class="bk-n">${momPg + 1} / ${n}</div>` : `<div class="bk-t" style="opacity:.7">أول لحظة تنحفظ لما تسوي ${eh(KD.name)} شي حلو 📸</div>`;
    b.querySelector('[data-mp="1"]').disabled = momPg >= n - 1; b.querySelector('[data-mp="-1"]').disabled = momPg <= 0;
  }
  function openMoments() {
    momPg = 0; const b = bookBox('kMoB', '📔 لحظات ' + esc(KD.name), '<div class="bk-book"><div class="bk-page"></div></div><div class="bk-nav"><button type="button" data-mp="-1">▶ الأحدث</button><button type="button" data-mp="1">الأقدم ◀</button></div>');
    b.addEventListener('click', e => { const t = e.target.closest('[data-mp]'); if (t) { momPg += +t.dataset.mp; momPaint(); } });
    requestAnimationFrame(momPaint);
  }
  function openSongsBook() { const b = bookBox('kSgB', '🎤 أغاني ' + esc(KD.name), '<div class="bk-body"></div>'); requestAnimationFrame(sgPaint); }
  document.addEventListener('click', e => { if (e.target.closest('[data-mbo]')) openMoments(); else if (e.target.closest('[data-sbo]')) openSongsBook(); });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-ksing]'); if (!b) return; const sg = (KD.songs || [])[+b.dataset.ksing]; if (!sg) return;
    if (!K.vis || isAsleep()) { toast(KD.name + (isAsleep() ? ' نايمة 🤫' : ' مو هنا هسه')); return; }
    const tk = ++TOK; cancelMove(); lastPerf = Date.now(); sing(tk, sg, !!b.dataset.part).then(() => idle(tk));
  });
  setInterval(() => { try { if (typeof AUD !== 'undefined' && !AUD.paused && K.vis && K.sleep < .3 && !sqNow && !SQ.length && Math.random() < .55) singRate = pick(MEL); kSpeak(pick(['لا لا لا لاا 🎵', 'ممم لالا لالالا', 'لا لا لاااا 🎶']), true); singRate = 0; } catch (e) { } }, 14000);
  async function freeTalk(tk) {
    if (ftBusy || !navigator.onLine || !window.kidKeyOK() || sqNow || SQ.length || Date.now() - lastFree < 30000) return false;
    ftBusy = true; lastFree = Date.now();
    try {
      const h = new Date().getHours(), oc = occasion(), today = new Date().toDateString(), r = Math.random(); let mode = 'chat', n = 1, p;
      if (KD.greetDay !== today) { KD.greetDay = today; saveK(); const on = autoOutfit(); p = `قولي تحية ${h < 12 ? 'الصباح' : h < 18 ? 'الظهر' : 'المساء'} لماما وبابا بطريقتك` + (on ? `، ولبستي اليوم «${on}» وتحبين تحچين عنها` : ''); }
      else if (oc && r < .5) p = `اليوم ${oc}! قولي جملة فرح عنه بطريقة طفلة`;
      else if (h >= 20 && r < .3) { mode = 'story'; n = 3; p = 'احكي حكاية قصيرة جداً للنوم عن حيوان أو طفلة، ٣ أسطر، كل سطر جملة قصيرة'; }
      else if (h >= 21 && r < .5) { mode = 'lullaby'; n = 3; p = 'غنّي تنويمة قصيرة من تأليفك أنتِ (٣ أسطر قصيرة بكلمات جديدة)'; }
      else if (r < .12) { mode = 'riddle'; n = 2; p = 'اسألي لغزاً بسيطاً للأطفال بسطرين: السطر الأول السؤال، والسطر الثاني الجواب فقط'; }
      else if (KD.missH > 3) { p = 'قولي جملة اشتقتلكم فيها لأنكم غبتوا ' + Math.round(KD.missH) + ' ساعات'; KD.missH = 0; }
      else if ((KD.songs || []).length && r < .2) mode = 'sing';
      else if ((KD.wl || []).length >= 3 && r < .3 && ((KD.songs || []).length < 20 || Math.random() < .3)) { mode = 'compose'; n = 4; p = `ألّفي أغنية أطفال قصيرة جديدة من تأليفك أنتِ بس (٢ إلى ٤ أسطر قصيرة بقافية خفيفة، كل سطر ٣ إلى ٦ كلمات) عن «${pick(['ماما', 'بيبي', 'القطة', 'القمر', 'المطر', 'الفراشة', 'الألوان', 'النوم', 'الحلويات', 'البحر'])}»، وتكدرين تستخدمين من كلماتك: ${(KD.wl || []).slice(-25).join('، ')}. لا تنقلين أي أغنية موجودة ولا تقلدين كلمات أغنية معروفة.`; }
      else if (KD.heard && Object.keys(KD.heard).length && r < .4) p = `قولي جملة وحدة قصيرة عن أغنيتك «${pick(Object.keys(KD.heard))}» (لا تذكرين كلماتها أبداً، بس شنو تحبين فيها أو شنو تسوين وياها)`;
      else if (r < .3 && (!KD.askQ || Date.now() - KD.askT > 18e4)) { mode = 'ask'; p = 'اسألي ماما أو بابا سؤال بسيط وحلو بسطر وحد (مثل: شنو أكلتوا؟ أو وين رحتوا؟ أو شنو سويتوا؟)'; }
      else if (r < .5 && todayMo()) p = 'احچي جملة وحدة عن شي صار اليوم عندكم';
      else if (Math.random() < .12) mode = 'learn';
      else if (Math.random() < .35) { const nd = need(); p = nd.h >= 1 && nd.dm ? 'قولي لماما جملة وحدة قصيرة إنك جوعانة هسه وتبين ' + nd.dm.n : nd.s >= 1 && nd.dn ? 'قولي لماما جملة وحدة قصيرة إنك نعسانة وتبين تنامين' : 'قولي جملة وحدة قصيرة عن لعبك أو شي حلو شفتيه، بدون ذكر الأكل أو النوم'; }
      else p = 'قولي جملة وحدة قصيرة عن: ' + pickTopic();
      if (mode === 'learn') return await learnLesson(tk);
      if (mode === 'sing') { const sg = KD.songs.slice().sort((a, b) => (a.s || 0) - (b.s || 0) || (a.last || 0) - (b.last || 0))[0]; return await sing(tk, sg); }
      const L = await genFree(p, n); if (!L || !alive(tk) || !K.vis) return false;
      if (mode === 'compose') { if (L.length < 2) return false; const sg = { l: L, s: 0, last: 0, t: L[0], by: 'her' }; (KD.songs = KD.songs || []).push(sg); trimSongs(); return await sing(tk, sg); }
      K.want.sit = 0;
      for (let i = 0; i < L.length; i++) {
        if (!alive(tk) || !K.vis) return false;
        KD.talkMem = [...KD.talkMem, L[i]].slice(-25); sayShow(L[i], 3800, L[i], 14000);
        if (mode === 'riddle' && i === 0) { await emote('look', 1500); if (!await W(tk, 7000)) return false; }
        else if (mode === 'story' || mode === 'lullaby') { if (!await W(tk, 2500)) return false; }
        else await emote('look', 1200);
      }
      if (mode === 'ask') { KD.askQ = L[0]; KD.askT = Date.now(); }
      saveK(); return true;
    } finally { ftBusy = false; }
  }
  async function joke(tk) {
    const sv = KD.jokes || [], j = sv.length && Math.random() < .6 ? pick(sv) : pick(JOKES); lastJoke = Date.now(); K.want.sit = 0;
    say(j[0], 3800); snd('hmm'); await emote('look', 1500); if (!await W(tk, 2400)) return false;
    say(j[1], 3200); snd('giggle'); fx(['😂', '✨'], 5); await emote('laugh', 2000); return alive(tk);
  }
  async function gigFit(tk) {
    lastGig = Date.now();
    if (Math.random() < .4) { await emote('shy', 1500); if (!alive(tk)) return false; say('بووو! 😝', 1800); snd('giggle'); fx(['😝', '✨'], 4); await emote('cheer', 1200); return alive(tk); }
    say('هيهي 🤭', 1400); snd('giggle'); await emote('giggle', 1100); if (!alive(tk)) return false;
    say('هههههه 🤣', 2200); snd('giggle'); setTimeout(() => snd('giggle'), 500); fx(['😂', '💗'], 5); await emote('laugh', 1800); return alive(tk);
  }
  function hear(tx, bot) {
    if (!bot && KD.askQ && Date.now() - KD.askT < 18e4) { const q = KD.askQ, a = String(tx).slice(0, 80); KD.askQ = ''; saveK(); lastHear = Date.now(); genFree(`سألتِ ماما وبابا: «${q}» فجاوبوا: «${a}». ردي على جوابهم بجملة وحدة قصيرة`, 1).then(L => { if (L && K.vis) { KD.talkMem = [...(KD.talkMem || []), L[0]].slice(-25); sayShow(L[0], 3800, L[0], 14000); emote('hop', 900); } }); return true; }
    if (Date.now() - lastHear < 6000) return false; const T = String(tx), R = [
      [/هه+|😂|🤣|ضحك/, () => { snd('laugh'); say(pick(['هههههه 🤣', 'هيهيهي! 😆', 'ضحكوني هههه 🤭'])); emote('laugh', 1800); fx(['😂', '💗'], 5); }],
      [/تعبان|تعبانة|زعلان|زعلانة|حزين|حزينة|😢|😭/, () => { snd('coo'); say(pick(['لا تزعلون 🥺 أحبكم', 'أضمج ماما 🤗', 'شششش خلاص 💗'])); emote('hug', 1600); }],
      [/أحبك|احبك|أحبج|احبج|بحبك|❤️|💗|💕/, () => { snd('kiss'); say(pick(['وأنا هم أحبكم! 💗', 'مووواح 😘', 'أحب ماما وبابا 🥰'])); emote('kiss', 1300); fx(['💗'], 5); }],
      [/أكل|غدا|عشا|فطور|جوع|طبخ|🍕|🍔|🍰/, () => { snd('yum'); say(pick(['أكل؟! أنا أنا 🙋‍♀️', 'ممم أبي 😋', 'عندكم حلويات؟ 🍰'])); emote('hop', 900); }],
      [/نوم|نام|تصبح|نعسان|🌙|😴/, () => { snd('yawn'); say(pick(['نعسانة… 🥱', 'تصبحون على خير 🌙'])); emote('yawn', 1300); }],
      [/مبروك|عيد|هدية|🎉|🎁/, () => { snd('yay'); say(pick(['يااي! 🎉', 'هدية؟! 🎁'])); emote('cheer', 1500); fx(['🎉', '✨'], 6); }],
      [/شوق|اشتقت|اشتاق/, () => { snd('coo'); say('وأنا هم اشتقت! 🥹💗'); emote('hug', 1500); }],
      [/نكتة|نكته/, () => { const tk = ++TOK; cancelMove(); joke(tk).then(() => idle(tk)); }],
      [/مصطفى|بابا/, () => { snd('baba'); say('بابا مصطفى! 👨💗'); emote('hop', 900); }],
      [/ماما|غدير/, () => { snd('mama'); say('ماما! 🥰'); emote('hop', 900); }]
    ];
    for (const [re, fn] of R) if (re.test(T)) { lastHear = Date.now(); fn(); return true; }
    if ((KD.stage || 0) >= 1 && Math.random() < (bot ? .3 : .55)) { const w = lastWords(T); if (w) { lastHear = Date.now(); snd('coo'); say('🗣️ ' + baby(w), 2800); emote('hop', 900); return true; } }
    return false;
  }
  /* ---------- عسل تطلب أغنية (تحتاج موافقتكم دائماً) ---------- */
  const KQ = ['ماما جابت بيبي', 'أناشيد أطفال عربية', 'أغاني أطفال طيور الجنة', 'أغاني أطفال كراميش', 'أغاني سبيستون للأطفال', 'أغاني الحروف العربية للأطفال', 'أغاني الحيوانات للأطفال', 'أغاني تعليمية للأطفال', 'أغاني عيد ميلاد للأطفال', 'بيبي شارك عربي', 'أغاني أطفال عراقية', 'أغاني أطفال للنوم'];
  let reqEl = null, reqT = 0, visSince = 0;
  const trait = () => { const a = KD.songAllow || 0, r = KD.songRef || 0; return a - r >= 3 ? 'مرحة 🎉' : r - a >= 3 ? 'هادئة وخجولة 🌙' : 'متوازنة 🌸'; };
  function closeReq() { clearTimeout(reqT); if (reqEl) { reqEl.remove(); reqEl = null; } }
  async function kidTracks() {
    const out = [], seen = new Set();
    for (const q of shuf(KQ).slice(0, 4)) { try { (await itunes(q, 12)).forEach(t => { if (!seen.has(t.id)) { seen.add(t.id); out.push(t); } }); } catch (e) { } if (out.length >= 18) break; }
    return shuf(out).slice(0, 20);
  }
  // ذوق عسل بالأغاني: تختار من مشغل الأغاني (المحفوظات + القائمة + أغاني الأطفال) حسب اللي سمحتوا فيه ورفضتوه
  let reqTrack = null, lastPool = [];
  async function songPool() {
    const out = [], seen = new Set(), add = t => { if (!t || !t.id || seen.has(t.id) || !(t.url || t.local) || !/[؀-ۿ]/.test((t.title || '') + (t.artist || ''))) return; seen.add(t.id); out.push(t); };
    
    try { (await kidTracks()).forEach(add); } catch (e) { } lastPool = out; return out;
  }
  async function aiPickSong(c) {
    try {
      const T = KD.taste || {}, names = o => Object.keys(o || {}).slice(-5).map(k => k.split('|')[0]).join('، ');
      const list = c.slice(0, 12).map((t, i) => (i + 1) + '. ' + t.title + ' - ' + t.artist).join('\n');
      const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 4500);
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${CHAT_MODELS[0]}:generateContent`, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': window.kidKey() }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'أنتِ طفلة صغيرة تختارين أغنية تحبينها. اللي أحبيتيها: ' + (names(T.like) || 'لسا ما عندي') + '. اللي ما سمحوا لج فيها: ' + (names(T.dis) || 'ولا وحدة') + '.\nالخيارات:\n' + list + '\nاكتبي رقم أغنية واحدة فقط.' }] }], generationConfig: { temperature: .9, maxOutputTokens: 8 } }) });
      clearTimeout(to); if (!res.ok) return null;
      const j = await res.json(), tx = String((((j.candidates || [])[0] || {}).content?.parts || [])[0]?.text || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)), n = parseInt(tx);
      return n >= 1 && n <= Math.min(12, c.length) ? c[n - 1] : null;
    } catch (e) { return null; }
  }
  async function chooseSong() {
    const T = KD.taste = KD.taste || { like: {}, dis: {}, art: {} }; T.like = T.like || {}; T.dis = T.dis || {}; T.art = T.art || {};
    const pool = await songPool(), hist = KD.songHist || []; let c = pool.filter(t => (T.dis[nk(t)] || 0) < 2 && !hist.includes(nk(t)));
    if (!c.length) c = pool.filter(t => (T.dis[nk(t)] || 0) < 2); if (!c.length) return null;
    const w = t => Math.max(.1, 1 + 2 * (T.art[t.artist] || 0) + (T.like[nk(t)] || 0));
    const ordered = c.map(t => [Math.pow(Math.random(), 1 / w(t)), t]).sort((p, q) => q[0] - p[0]).map(p => p[1]);
    return (await aiPickSong(ordered)) || ordered[0];
  }
  async function requestSong(force) {
    if (reqEl || !K.vis || K.sleep > .3 || K.want.sleep || (!force && (!KD.req || hiddenNow() || K.mood === 'cry'))) return false;
    const day = new Date().toDateString(), d = KD.reqD && KD.reqD.d === day ? KD.reqD : { d: day, n: 0 };
    if (!force && d.n >= 14) return false;
    d.n++; KD.reqD = d; KD.reqAt = Date.now(); saveK();
    const sg = await chooseSong().catch(() => null); if (reqEl || !K.vis) return false; reqTrack = sg || null; if (sg) { KD.songHist = [...(KD.songHist || []), nk(sg)].slice(-6); saveK(); }
    const line = sg ? ((KD.songRef || 0) >= 3 ? 'ماما… لو سمحتي، أبغى أسمع «' : 'ماما ماما! أبغى أسمع «') + sg.title.slice(0, 30) + '» 🎵' : ((KD.songRef || 0) >= 3 ? 'ماما… لو سمحتي، أبغى أسمع أغنية 🥺🎵' : 'ماما ماما! أبغى أسمع أغنية 🎵');
    return ask({ kind: 'song', icon: '🎵', text: sg ? 'تريد تسمع «' + sg.title.slice(0, 30) + '»' : 'تريد تسمع أغنية', say: line, yes: () => allowSong(), no: () => refuseSong() });
  }
  async function allowSong() {
    closeReq(); const tk = ++TOK; cancelMove(); K.emote = null; KD.songAllow = (KD.songAllow || 0) + 1; K.mood = 'happy'; saveK();
    say(pick(['ييي شكراً ماما! 🎉🎶', 'احبج ماما! 💗🎵', 'هييي! أغنية! 🎶']), 3200); snd('yay'); fx(['🎵', '🎶', '💗'], 8);
    const rt = reqTrack; reqTrack = null; let tr = null;
    if (rt) { const T = KD.taste = KD.taste || { like: {}, dis: {}, art: {} }; T.like = T.like || {}; T.art = T.art || {}; T.like[nk(rt)] = (T.like[nk(rt)] || 0) + 1; T.art[rt.artist] = (T.art[rt.artist] || 0) + 1; saveK(); } else tr = kidTracks();
    await emote('cheer', 1500); if (!alive(tk)) return;
    const list = rt ? [rt, ...shuf(lastPool.filter(x => x.id !== rt.id)).sort((p, q) => (q.artist === rt.artist) - (p.artist === rt.artist))].slice(0, 20) : await tr;
    if (list.length) { setQueue(list, list[0].id, false); playAt(0); toast('🎵 ' + KD.name + ' تسمع أغاني أطفال'); pushMoment('سمعت أغاني أطفال مع ماما 🎵'); }
    else { say('ما لقيت أغاني هسه 🥺', 2600); toast('تأكدي من الإنترنت 📶'); }
    idle(tk);
  }
  async function refuseSong() {
    closeReq(); if (reqTrack) { const T = KD.taste = KD.taste || { like: {}, dis: {}, art: {} }; T.dis = T.dis || {}; T.art = T.art || {}; T.dis[nk(reqTrack)] = (T.dis[nk(reqTrack)] || 0) + 1; T.art[reqTrack.artist] = (T.art[reqTrack.artist] || 0) - 1; reqTrack = null; }
    const tk = ++TOK; cancelMove(); K.emote = null; const n = KD.songRef = (KD.songRef || 0) + 1; saveK(); K.mood = 'sad';
    say(n <= 2 ? pick(['ليش ماما؟ 🥺', 'طيب… 😔']) : n <= 5 ? pick(['أوكي ماما… بس أحبها 🥺', 'طيب، بسكت 🤐']) : 'خلاص… ما أطلب هواي 😞', 3600); snd('coo');
    const p = choosePerch(curView(), K.perch); if (p && await hopTo(tk, p)) { K.want.sit = 1; await W(tk, 4200); K.want.sit = 0; }
    if (alive(tk)) { if (K.mood === 'sad') K.mood = 'happy'; idle(tk); }
  }
  async function ignoreSong() { reqTrack = null; closeReq(); const tk = ++TOK; cancelMove(); idle(tk); }
  setInterval(() => {
    if (!KD.req || reqEl || PEND || MIS || !K.vis || sleepLocked() || hiddenNow() || !AUD.paused) { if (!K.vis || hiddenNow()) visSince = 0; return; }
    if (!visSince) visSince = Date.now(); const h = new Date().getHours();
    if (!KD.reqNext) KD.reqNext = Date.now() + rnd(8, 25) * 6e4;
    if (Date.now() - visSince > 60000 && Date.now() > KD.reqNext && h >= 8 && h < 22) { KD.reqNext = Date.now() + rnd(25, 90) * 6e4 * (1 + clamp(((KD.songRef || 0) - (KD.songAllow || 0)) / 6, 0, 1)); saveK(); askRandom(); }
  }, 25000);
  /* ===== طلبات عسل بإذن + مهمات (تروح لصفحة وتسوي شي) + لوحة الأوامر ===== */
  const PLACES = [['home', 'الرئيسية 🏠'], ['chat', 'الرسائل 💬'], ['garden', 'الحديقة 🌱'], ['asalgarden', 'حديقتها 🛝'], ['kidroom', 'غرفتها 🧸'], ['album', 'الألبوم 📸'], ['songs', 'الأغاني 🎵']];
  const placeN = id => (PLACES.find(p => p[0] === id) || [id, id])[1];
  let askEl = null, noteEl = null, noteT = 0;
  function paintAsk() {
    if (askEl) { askEl.remove(); askEl = null; } if (!PEND) return;
    askEl = document.createElement('div'); askEl.id = 'kAsk';
    askEl.innerHTML = `<div class="ka-h">${eh(KD.name)} تطلب منكم<button type="button" class="ka-auto${KD.autoAll ? ' on' : ''}" data-a="auto">🤖 نفّذ كل طلباتها تلقائياً</button></div><div class="ka-row"><div class="ka-t"><span class="ka-i">${PEND.icon}</span> ${eh(PEND.text)}</div><div class="ka-b"><button type="button" data-a="y">✅ موافق</button><button type="button" data-a="n">❌ رفض</button></div></div><div class="ka-c"></div>`;
    document.body.appendChild(askEl);
    askEl.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'auto') { KD.autoAll = !KD.autoAll; saveK(); b.classList.toggle('on', KD.autoAll); if (KD.autoAll && PEND) PEND.auto = Date.now() + 1500; toast(KD.autoAll ? '🤖 صارت تنفّذ طلباتها بنفسها' : 'ترجع تنتظر موافقتكم'); return; } answer(b.dataset.a === 'y'); });
  }
  setInterval(() => {
    if (!PEND) return; const left = Math.ceil((PEND.auto - Date.now()) / 1000), c = askEl && askEl.querySelector('.ka-c');
    if (left <= 0) { const r = PEND; if (r.auto) { toast('✅ ' + KD.name + ' راحت تسوي طلبها بنفسها'); answer(true); } } else if (c) c.textContent = (KD.autoAll ? 'تلقائي بعد ' : 'إذا ما اخترتوا تسويه بنفسها بعد ') + left + ' ث';
  }, 1000);
  setInterval(() => { if (!K.vis && (sqNow || SQ.length || (KV.cur && !KV.cur.paused))) stopVoice(); }, 500);
  function answer(yes) {
    const r = PEND; if (!r) return; PEND = null; paintAsk();
    const tk = ++TOK; cancelMove(); K.emote = null; KD.askLog = KD.askLog || {}; const L = KD.askLog[r.kind] = KD.askLog[r.kind] || { y: 0, n: 0 }; yes ? L.y++ : L.n++; saveK();
    if (yes) { K.mood = 'happy'; snd('yay'); sayShow(pick(['ييي شكراً ماما! 🎉', 'هييي! أحبكم 💗', 'شكراً شكراً! 🥰']), 2500, null, 6000, true); fx(['💗', '✨'], 6); r.yes && r.yes(tk); }
    else if (r.no) r.no(tk);
    else { K.mood = 'sad'; sayShow(pick(['طيب… 🥺', 'ماشي ماما 😔', 'زين، بعدين 🥺']), 2500, null, 6000, true); emote('shy', 1600); setTimeout(() => { if (K.mood === 'sad') K.mood = 'happy'; }, 9000); idle(tk); }
  }
  function ask(r) {
    if (PEND || MIS || !K.vis || isAsleep() || hiddenNow() || sqNow || SQ.length) return false;
    PEND = r; r.auto = Date.now() + (KD.autoAll ? 3500 : 45000); lastAsk = Date.now(); const tk = ++TOK; cancelMove(); K.emote = null; K.want.sit = 0; K.perch = null; paintAsk();
    sayShow(r.say, 6000, r.say, 14000, true);
    (async () => { await MV(tk, clamp(innerWidth / 2 + rnd(-70, 70), 60, innerWidth - 60), floorY(), 'walk'); while (alive(tk) && PEND === r) { await emote('hop', 700); if (!await W(tk, 3500)) break; } })();
    return true;
  }
  function note(txt, page) {
    return; /* لا تُعرض إشعارات «راحت إلى…» */
    clearTimeout(noteT); if (noteEl) noteEl.remove();
    noteEl = document.createElement('div'); noteEl.id = 'kNote';
    noteEl.innerHTML = `<span>${eh(txt)}</span>` + (page ? `<button type="button" data-np="${page}">👀 شوفوها</button>` : '') + `<button type="button" data-np="">✕</button>`;
    document.body.appendChild(noteEl);
    noteEl.addEventListener('click', e => { const b = e.target.closest('[data-np]'); if (!b) return; if (b.dataset.np) go(b.dataset.np); noteEl.remove(); noteEl = null; });
    noteT = setTimeout(() => { if (noteEl) { noteEl.remove(); noteEl = null; } }, 20000);
  }
  const BABA_MSGS = ['بابا شلونك؟ 💗', 'بابا أحبك هواي', 'بابا شنو تسوي؟', 'بابا اشتقتلك 🥺', 'بابا شفت رسمتي؟ 🎨', 'بابا تعال نلعب 🧸', 'بابا أكلت؟ 🍽️', 'بابا شفت القمر؟ 🌙'];
  function startMission(m) {
    m.at = Date.now(); m.step = 0; MIS = m; const wasHere = m.page === curView();
    if (!wasHere) note(KD.name + ' راحت إلى ' + placeN(m.page) + (m.kind === 'chat' ? ' تراسل بابا' : m.kind === 'play' ? ' تلعب' : ''), m.page);
    arrive(curView());
  }
  function endMission(done) { MIS = null; if (done) { KD.missions = (KD.missions || 0) + 1; saveK(); } arrive(curView()); }
  const short1 = t => String(t || '').replace(/\s+/g, ' ').split(/[.!؟?\n]/).map(x => x.trim()).filter(Boolean)[0] || '';
  const BABA2 = ['بابا شلونك؟ اليوم لعبت بالحديقة وشفت فراشة حلوة 🦋', 'بابا اشتقتلك هواي، شنو سويت اليوم؟ 💗', 'بابا تدري؟ رسمت لوحة حلوة، تبي تشوفها؟ 🎨', 'بابا أكلت زين اليوم، وانت شنو أكلت؟ 🍽️', 'بابا شفت القمر البارحة، كان حلو هواي 🌙', 'بابا تعال نلعب سوا، أنا أحب ألعب وياك 🧸'];
  const short2 = t => { const p = String(t || '').replace(/\s+/g, ' ').split(/(?<=[.!؟?])\s+/).map(x => x.trim()).filter(Boolean); let o = p[0] || ''; if (p[1] && (o + ' ' + p[1]).length <= 90) o += ' ' + p[1]; return o.slice(0, 96); };
  async function mChat(tk, m) {
    m.log = m.log || [];
    const gen = async i => { let t = null; try { const ctx = m.log.slice(-6).join('\n'); const L = i === 0 ? await genFree('اكتبي رسالة لبابا بجملتين قصيرتين (من ٨ إلى ١٥ كلمة): تسلمين عليه وتحچين له عن شي سويتيه اليوم أو تسألينه سؤال. بدون علامات اقتباس', 1) : m.reply ? await genFree(`هذي محادثتج وياه:\n${ctx}\nبابا قال لج: «${m.reply.slice(0, 160)}». ردي عليه بجملتين قصيرتين (٨ إلى ١٥ كلمة) تتفاعلين مع كلامه وتكملين الحديث بسؤال أو سالفة. بدون علامات اقتباس`, 1) : null; t = L && L[0]; } catch (e) { } return t && t.length <= 120 ? t : null; };
    const get = async p => (await Promise.race([p, wait(1800).then(() => null)])) || pick(BABA2);
    singRate = 1.08;
    const spk = async (tk, l, e, cap) => { if (!alive(tk) || !K.vis) return false; sayShow(l, 4200, l, 14000); if (e) emote(e, 1200); await Promise.race([spkWait(tk), wait(cap || 3200)]); return alive(tk) && K.vis; };
    try {
      let pre = gen(m.step || 0);
      if (!m.hi) { m.hi = 1; if (!await spk(tk, pick(['بابا بابا! 💬', 'هلا بابا! 💗', 'بابا جيت أحچي وياك 💬']), 'wave', 500)) return false; }
      for (let i = m.step || 0; i < 8; i++) {
        const t = await get(pre); if (!alive(tk)) return false;
        for (let c = 3; c <= t.length + 2; c += 3) { if (!alive(tk)) return false; showBub('✍️ ' + t.slice(0, c) + '▍', 3000); await wait(26); }
        if (!window.kidChatSend) return false; m.step = i + 1; m.log.push('أنتِ: ' + t);
        const rep = await window.kidChatSend(t); if (!alive(tk)) return false; m.reply = rep; P.kBub.classList.remove('on');
        if (rep) { m.log.push('بابا: ' + rep.slice(0, 160)); pre = gen(i + 1); emote('hop', 600); if (!await spk(tk, short2(rep))) return false; } else { if (!await spk(tk, 'بابا ما ردّ… 🥺')) return false; break; }
        if (!await W(tk, 60)) return false;
      }
      return await spk(tk, pick(['باي بابا! 😘', 'يلا أروح ألعب 🧸', 'أحبك بابا 💗']), 'wave');
    } finally { singRate = 0; }
  }
  const PLAYL = {
    garden: ['الحديقة حلوة هواي 🌷', 'أبي أسقي الورد 💧', 'شوفوا الفراشة 🦋', 'أركض أركض! 🏃‍♀️', 'تعبت… بس مبسوطة 😄'],
    kidroom: ['هاي ألعابي! 🧸', 'أبي ألعب بالدمية', 'شوفوا شلون أنط!', 'يلا نلعب سوا 💗'],
    _: ['شوفوا شنو لقيت! 😲', 'هنا حلو هواي', 'أتفرج شوية 👀', 'أحب هالمكان 💗']
  };
  async function mPlay(tk, m, view) {
    const L = PLAYL[view] || PLAYL._;
    for (let i = m.step || 0; i < L.length; i++) {
      m.step = i + 1;
      if (!await spk(tk, L[i], pick(['hop', 'giggle', 'wave', 'look']))) return false;
      if (view === 'garden' && i === 1) { if (!await plantVisit(tk)) return false; emoteDone(); }
      const p = choosePerch(view, K.perch); if (p && !await hopTo(tk, p)) return false;
      if (i === 2) { fx(['🦋', '🌸', '⭐'], 5); snd(pick(['giggle', 'yay'])); if (!await physPlay(tk)) return false; }
    }
    if (m.kind === 'play' && !m.sang && Math.random() < .6) { m.sang = 1; seedSongs(); const L2 = KD.songs || []; if (L2.length && !await sing(tk, L2.slice().sort((a, b) => (a.s || 0) - (b.s || 0))[0])) return false; }
    return true;
  }
  async function runMission(tk, view, here) {
    const m = MIS; if (!m || m.run) return; if (Date.now() - m.at > 15 * 6e4) { endMission(false); return; }
    m.run = true;
    try {
      const p = choosePerch(view); if (!p) return;
      if (here) { K.want.sit = 0; K.perch = null; if (!await hopTo(tk, p)) return; } else if (!await enterTo(tk, p)) return;
      const ok = m.kind === 'chat' ? await mChat(tk, m) : await mPlay(tk, m, view);
      if (alive(tk) && ok !== false) endMission(true);
    } finally { m.run = false; }
  }
  function askKind(kind) {
    if (kind === 'song') return requestSong();
    if (kind === 'chat') return ask({ kind, icon: '💬', text: 'تريد تراسل بابا', say: 'ماما! أبي أراسل بابا 💬 اسمحي؟', yes: () => startMission({ kind: 'chat', page: 'chat' }) });
    if (kind === 'go') { const pg = pick(PLACES.filter(p => p[0] !== curView() && p[0] !== 'chat')); return ask({ kind, icon: '🚶‍♀️', text: 'تريد تروح إلى ' + pg[1], say: 'ماما! أبي أروح ' + pg[1] + ' 🚶‍♀️', yes: () => startMission({ kind: 'visit', page: pg[0] }) }); }
    if (kind === 'play') { const pg = Math.random() < .5 ? 'garden' : 'kidroom'; return ask({ kind, icon: '🧸', text: 'تريد تلعب في ' + placeN(pg), say: 'ماما! أبي ألعب ' + (pg === 'garden' ? 'بالحديقة 🌷' : 'بغرفتي 🧸'), yes: () => startMission({ kind: 'play', page: pg }) }); }
    if (kind === 'gift') { const to = pick(['ماما', 'بابا']); return ask({ kind, icon: '🎁', text: 'تريد تهدي أغنية لـ' + to, say: to + '! أبي أغني لك أغنية هدية 🎁💗 تسمح؟', yes: tk => { giftSong(tk, to).then(() => { if (alive(tk)) idle(tk); }); } }); }
    if (kind === 'sing') return ask({ kind, icon: '🎤', text: 'تريد تغني لكم', say: 'ماما بابا! أبي أغني لكم 🎤 اسمحوا؟', yes: tk => { (async () => { const sg = await newSong().catch(() => null) || pick((KD.songs || []).slice(0, 3)); if (sg && alive(tk)) await sing(tk, sg, false); if (alive(tk)) idle(tk); })(); } });
    if (kind === 'story') return ask({ kind, icon: '📖', text: 'تريد تحكي لكم حكاية', say: 'ماما! أبي أحكي لكم حكاية 📖 اسمحي؟', yes: tk => { tellStory(tk).then(() => { if (alive(tk)) idle(tk); }); } });
    if (kind === 'joke') return ask({ kind, icon: '😂', text: 'تريد تقول نكتة', say: 'ماما بابا! عندي نكتة 😂 أقولها؟', yes: tk => { joke(tk).then(() => { if (alive(tk)) idle(tk); }); } });
    if (kind === 'dance') return ask({ kind, icon: '💃', text: 'تريد ترقص لكم', say: 'ماما! أبي أرقص لكم 💃 اسمحي؟', yes: tk => { (async () => { K.fd = performance.now() + 9000; say('أرقص! 💃', 2200); snd('laLa'); fx(['🎵', '💃', '✨'], 8); await W(tk, 9000); if (alive(tk)) idle(tk); })(); } });
    return false;
  }
  async function giftSong(tk, to) {
    K.want.sit = 0; if (!await spk(tk, 'هاي الأغنية هدية إلك يا ' + to + ' 🎁', 'wave')) return false;
    const sg = await newSong().catch(() => null) || pick((KD.songs || []).slice(0, 3)); if (!sg || !alive(tk)) return false;
    if (!await singSong(tk, sg, false)) return false; fx(['💗', '🎁', '✨'], 8);
    await spk(tk, 'أحبك يا ' + to + ' 💗', 'hug'); pushMoment('أهدت أغنية لـ' + to + ' 🎁'); return alive(tk);
  }
  const askRandom = () => { const bag = ['song', 'song', 'chat', 'go', 'play', 'play', 'gift', 'gift', 'sing', 'story', 'joke', 'dance']; for (let i = 0; i < 3; i++) if (askKind(pick(bag))) return true; return false; };
  /* ---- زر الحديث ولوحة الأوامر ---- */
  function stopVoice() { try { if (KV.cur) KV.cur.stop(); } catch (e) { } SQ.splice(0).forEach(i => { i.drop = 1; }); try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { } talkUntil = 0; P.kBub.classList.remove('on'); }
  async function ensureHere() {
    if (isAsleep()) { toast(KD.name + ' نايمة 🤫'); return false; }
    if (MIS) MIS = null;
    if (!KD.on) { toast(KD.name + ' مطفأة من الإعدادات ⚙️'); return false; }
    if (!K.vis || K.x < -40 || K.x > innerWidth + 40) { arrive(curView(), true); for (let i = 0; i < 25 && !(K.vis && K.x > -40 && K.x < innerWidth + 40); i++) await wait(80); }
    if (!(K.vis && !hiddenNow())) { toast(KD.name + ' مو موجودة هنا هسه'); return false; }
    return true;
  }
  const STORIES = [['كان يا ما كان، أرنب صغير 🐰', 'يحب الجزر هواي 🥕', 'ركض وركض بالحديقة', 'وبالأخير نام مرتاح 😴'], ['القطة الصغيرة تاهت 🐱', 'بكت شوية 😢', 'ماما القطة لقتها', 'وحضنتها وناموا سوا 💗'], ['نجمة صغيرة بالسما ⭐', 'تريد تلعب وياي', 'نزلت وسلمت علينا', 'وبعدين رجعت تنام بالغيم ☁️']];
  async function tellStory(tk) {
    const sv = KD.stories || []; let L = sv.length && Math.random() < .65 ? pick(sv) : null;
    if (!L) { try { L = await Promise.race([genFree('احكي حكاية قصيرة جداً للأطفال عن حيوان أو طفلة، ٦ أسطر، كل سطر جملة قصيرة. بدون ترقيم', 6), wait(3500).then(() => null)]); } catch (e) { } if (L && L.length >= 4) { (KD.stories = KD.stories || []).push(L.slice(0, 7)); if (KD.stories.length > 24) KD.stories.shift(); saveK(); paintSongs(); } else L = null; }
    if (!L) L = pick(STORIES); K.want.sit = 0;
    if (!await spk(tk, 'تعالوا أحكي لكم حكاية 📖', 'wave')) return false;
    for (const ln of L) { if (!await spk(tk, ln, 'look')) return false; if (!await W(tk, 500)) return false; }
    return true;
  }
  let cmdEl = null;
const CMDI = '<svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true"><path d="M24 5c10.5 0 19 7.4 19 16.6S34.500 38 24 38c-2 0-3.900-.3-5.700-.8L9.500 42l2.200-8C8 31 5 26.700 5 21.600 5 12.400 13.500 5 24 5z" fill="#fff6d6" stroke="#8a5a00" stroke-width="2.200" stroke-linejoin="round"/><path d="M24 12.500l2.300 5 5.400.6-4 3.700 1.100 5.400-4.800-2.700-4.800 2.700 1.100-5.400-4-3.700 5.400-.6z" fill="#f5a300" stroke="#b36b00" stroke-width="1.200" stroke-linejoin="round"/></svg>', CMDX = '<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path d="M14 14l20 20M34 14L14 34" stroke="#6b3d00" stroke-width="5" stroke-linecap="round"/></svg>';
  const CMDF = '<svg viewBox="0 0 48 48" width="23" height="23" aria-hidden="true"><path d="M8 22c0-10 7-16 16-16s16 6 16 16c0 3-1 5-2 7H10c-1-2-2-4-2-7z" fill="#5a3320"/><circle cx="24" cy="27" r="13" fill="#ffd9b8"/><path d="M11 23c3-7 9-10 14-10 6 0 10 4 12 9-4-3-9-4-14-3-5 1-9 2-12 4z" fill="#5a3320"/><circle cx="10" cy="13" r="5" fill="#ff7ab8" stroke="#c23a7c" stroke-width="1.2"/><circle cx="38" cy="13" r="5" fill="#ff7ab8" stroke="#c23a7c" stroke-width="1.2"/><circle cx="19" cy="28" r="1.8" fill="#3b2012"/><circle cx="29" cy="28" r="1.8" fill="#3b2012"/><circle cx="15.500" cy="32" r="2.200" fill="#ff9aa8" opacity=".7"/><circle cx="32.500" cy="32" r="2.200" fill="#ff9aa8" opacity=".7"/><path d="M20.500 33.500q3.500 3 7 0" stroke="#b5483a" stroke-width="1.500" fill="none" stroke-linecap="round"/></svg>';
  const cmdIcon = o => { const kb = document.getElementById('kCmdBtn'); if (kb) kb.innerHTML = o ? `<span class="ka">${CMDX}</span><small>إغلاق</small>` : `<span class="ka">${CMDF}</span><small>إعدادات عسل</small>`; };
  function closeCmd() { const el = cmdEl; if (!el) return; cmdEl = null; document.body.classList.remove('kc-open'); cmdIcon(0); el.classList.remove('on'); el.style.pointerEvents = 'none'; setTimeout(() => el.remove(), 280); }
  const CMDS = [['come', '🏃‍♀️ تعالي'], ['go', '🚶‍♀️ اذهبي'], ['sing', '🎤 غنّي'], ['song', '🎵 أغنية'], ['baba', '💬 راسلي بابا'], ['play', '🧸 العبي'], ['story', '📖 حكاية'], ['joke', '😂 نكتة'], ['dance', '💃 ارقصي'], ['hug', '🤗 حضن'], ['kiss', '😘 بوسة'], ['wr', '👗 الخزانة'], ['mute', '🔇 كتم'], ['unmute', '🔊 صوت']];
  const herePresent = () => K.vis && !hiddenNow() && K.x > -40 && K.x < innerWidth + 40;
  const herePage = () => MIS ? MIS.page : (sleepLocked() ? 'kidroom' : K.view || curView());
  const fsOn = () => document.body.classList.contains('asal-fs');
  const GRP = {
    mv: ['📍 حركة', [['come', '🏃‍♀️ تعالي'], ['go', '🚶‍♀️ اذهبي'], ['goher', '👣 اذهب لها']]],
    fun: ['🎭 تسلية', [['sing', '🎤 غنّي'], ['song', '🎵 أغنية'], ['story', '📖 حكاية'], ['joke', '😂 نكتة'], ['play', '🧸 العبي'], ['dance', '💃 ارقصي']]],
    love: ['💗 مشاعر', [['hug', '🤗 حضن'], ['kiss', '😘 بوسة'], ['baba', '💬 راسلي بابا']]]
  };
  function kcPlace(el, list, back) {
    const b = document.getElementById('kCmdBtn'), r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, top = b.classList.contains('kc-in');
    const n = list.length, box = el.querySelector('.kc-arc');
    box.innerHTML = list.map((c, i) => {
      let x, y;
      if (top) { const R = Math.min(134, Math.max(108, innerWidth * .34)), sp = Math.min(.9, (n - 1) * .15), a = (.5 - sp / 2 + (n === 1 ? sp / 2 : i / (n - 1) * sp)) * Math.PI; x = cx - Math.cos(a) * R; y = cy + Math.sin(a) * R + 4; x = Math.max(34, Math.min(innerWidth - 46, x)); }
      else { const R = Math.min(150, Math.max(118, innerWidth * .36)), sp = Math.min(150, (n - 1) * 34), t = ((n === 1 ? 0 : -sp / 2 + i * sp / (n - 1))) * Math.PI / 180; x = cx - R * Math.cos(t); y = cy + R * Math.sin(t); y = Math.max(80, Math.min(innerHeight - 90, y)); x = Math.max(34, x); }
      const k = c[1].indexOf(' ');
      return `<button type="button" class="kc-o${c[2] ? ' sub' : ''}" data-c="${c[0]}" style="left:${x - 22}px;top:${y - 22}px;--dx:${cx - x}px;--dy:${cy - y}px;--d:${i * 40}ms"><i>${c[1].slice(0, k)}</i><span>${eh(c[1].slice(k + 1))}</span></button>`;
    }).join('');
    requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('on')));
  }
  function openCmd() {
    closeCmd(); const el = cmdEl = document.createElement('div'); el.id = 'kCmd'; el.className = 'arc' + (document.getElementById('kCmdBtn').classList.contains('kc-in') ? ' top' : '');
    el.innerHTML = '<div class="kc-arc"></div>';
    document.body.appendChild(el); document.body.classList.add('kc-open'); cmdIcon(1);
    requestAnimationFrame(() => el.classList.add('on')); kcMain2(el);
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-c]'); if (!b) { closeCmd(); return; } let c = b.dataset.c;
      if (c === 'back') { kcMain2(el); return; }
      if (c.startsWith('g:')) { const g = GRP[c.slice(2)]; const own = herePresent(); const L = g[1].filter(x => x[0] !== 'goher' || !own).slice(); L.unshift(['back', '↩ رجوع', 1]); el.querySelector('.kc-arc').classList.remove('on'); setTimeout(() => kcPlace(el, L), 120); return; }
      closeCmd();
      if (c === 'asalset') { try { window.q2.asalSheet(); } catch (e) { } return; }
      if (c === 'asaloff' || c === 'asalon') { const on = c === 'asalon'; KD.on = on; saveK(); arrive(curView()); toast(on ? 'رجعت ' + KD.name + ' 🌼' : KD.name + ' استراحت — فعّلها من هنا متى شئت'); return; }
      if (c === 'write') { kcWrite(); return; }
      if (c === 'go') c = 'goRand'; runCmd(c);
    });
  }
  function kcMain2(el) {
    const muted = KD.voice === false || !KD.snd, box = el.querySelector('.kc-arc'); box.classList.remove('on');
    const L = KD.on === false ? [['asalon', '✨ تفعيل ' + KD.name]] : [['g:mv', GRP.mv[0]], ['g:fun', GRP.fun[0]], ['g:love', GRP.love[0]], ['write', '⌨️ كتابة'], ['wr', '👗 الخزانة'], [muted ? 'unmute' : 'mute', muted ? '🔊 صوت' : '🔇 كتم'], ['asalset', '⚙️ إعدادات'], ['asaloff', '⏻ إيقاف ' + KD.name]];
    setTimeout(() => kcPlace(el, L), 100);
  }
  function kcWrite() {
    const old = document.getElementById('kWrite'); if (old) old.remove();
    const f = document.createElement('form'); f.id = 'kWrite'; f.innerHTML = `<input type="text" placeholder="قولي لـ${eh(KD.name)} شي…" maxlength="120" autocomplete="off"><button type="submit">➤</button><button type="button" class="x">✕</button>`;
    document.body.appendChild(f); const inp = f.querySelector('input'); requestAnimationFrame(() => { f.classList.add('on'); inp.focus(); });
    f.addEventListener('submit', e => { e.preventDefault(); const v = inp.value.trim(); f.remove(); if (v) talkTo(v); });
    f.querySelector('.x').addEventListener('click', () => f.remove());
  }
  window.kidFs = on => { if (!on) closeCmd(); };
  (function dot() { const set = () => { const b = document.getElementById('kCmdBtn'); if (!b) return; b.dataset.st = sleepLocked() ? 'z' : herePresent() ? 'h' : 'a'; }; setInterval(set, 2500); setTimeout(set, 800); })();
  async function talkTo(v) {
    if (PEND) { PEND = null; paintAsk(); }
    if (!await ensureHere()) return;
    { const m = /غن|اغني|غنّ/.test(v) ? 'sing' : /حكاي|قصة|قصه/.test(v) ? 'story' : /نكت|لغز/.test(v) ? 'joke' : /ارقص|رقص/.test(v) ? 'dance' : /العب|لعب/.test(v) ? 'play' : ''; if (m) { runCmd(m); return; } }
    if (hear(v, false)) return;
    const tk = ++TOK; cancelMove(); let L = null; try { L = await genFree(`ماما أو بابا قالوا لج: «${v.slice(0, 100)}». ردي عليهم بجملة وحدة قصيرة`, 1); } catch (e) { }
    await spk(tk, (L && L[0]) || pick(['همم؟ 🤔', 'أحبكم! 💗', 'هيهي 😄'])); idle(tk);
  }
  async function runCmd(c) {
    if (c === 'set') { openSheet(); return; }
    if (c === 'wr') { wrOpen(); return; }
    if (c === 'goher') { const pg = herePage(); if (pg && pg !== curView()) { go(pg); toast('👣 ' + KD.name + ' في ' + placeN(pg)); } else toast(KD.name + ' هنا… اضغط تعالي 🏃‍♀️'); return; }
    if (c === 'mute') { KD.voice = false; KD.snd = false; saveK(); stopVoice(); paintRoom(); toast('🔇 انكتم صوتها'); return; }
    if (c === 'unmute') { KD.voice = true; KD.snd = true; saveK(); paintRoom(); toast('🔊 رجع صوتها'); if (K.vis && !isAsleep()) sayNow('رجع صوتي! 🎤', 2200); return; }
    if (PEND) { PEND = null; paintAsk(); }
    if (c === 'goRand') { if (isAsleep()) { if (KD.sleepKey) markDone(KD.sleepKey); KD.sleepUntil = 0; KD.sleepKey = ''; KD.rested = Date.now(); saveK(); K.want.sleep = 0; K.want.sit = 0; root.classList.remove('sleeping'); bedBusy = false; } const pg = pick(PLACES.filter(p => p[0] !== curView() && p[0] !== 'chat')); PEND = null; paintAsk(); startMission({ kind: 'visit', page: pg[0] }); return; }
    if (c.startsWith('go:')) { const pg = c.slice(3); if (isAsleep()) { toast(KD.name + ' نايمة 🤫'); return; } PEND = null; paintAsk(); startMission({ kind: 'visit', page: pg }); return; }
    if (c === 'baba') { if (isAsleep()) { toast(KD.name + ' نايمة 🤫'); return; } startMission({ kind: 'chat', page: 'chat' }); return; }
    if (c === 'play') { if (isAsleep()) { toast(KD.name + ' نايمة 🤫'); return; } startMission({ kind: 'play', page: Math.random() < .5 ? 'garden' : 'kidroom' }); return; }
    if (c === 'come') {
      if (isAsleep() || sleepLocked()) { if (KD.sleepKey) markDone(KD.sleepKey); KD.sleepUntil = 0; KD.sleepKey = ''; KD.rested = Date.now(); saveK(); K.want.sleep = 0; K.want.sit = 0; root.classList.remove('sleeping'); bedBusy = false; snd('yawn'); }
      MIS = null; const tk = ++TOK; cancelMove();
      if (K.vis && K.x > -40 && K.x < innerWidth + 40) { K.want.sit = 0; K.perch = null; if (!await MV(tk, clamp(ptr.x, 60, innerWidth - 60), floorY(), 'run')) return; if (!PEND) { say('جيت! 🏃‍♀️', 2200); snd('giggle'); } K.want.sit = 1; idle(tk); }
      else arrive(curView(), true);
      return;
    }
    if (!await ensureHere()) return; const tk = ++TOK; cancelMove(); K.emote = null; K.want.sit = 0; K.perch = null;
    if (c === 'sing') { seedSongs(); const L = (KD.songs || []).slice().sort((a, b) => (a.s || 0) - (b.s || 0) || (a.last || 0) - (b.last || 0)); lastPerf = Date.now(); let sg = null; if (Math.random() < .7) { say('أفكر بأغنية جديدة… 🎶', 2500); sg = await newSong().catch(() => null); if (!alive(tk)) return; } if (!sg && L.length) sg = pick(L.slice(0, 3)); if (sg) await sing(tk, sg, false); idle(tk); }
    else if (c === 'song') { reqTrack = null; allowSong(); }
    else if (c === 'story') { await tellStory(tk); idle(tk); }
    else if (c === 'joke') { await joke(tk); idle(tk); }
    else if (c === 'dance') { K.fd = performance.now() + 10000; say('أرقص! 💃', 2200); snd('laLa'); fx(['🎵', '💃', '✨'], 8); await W(tk, 10000); idle(tk); }
    else if (c === 'hug') { snd('coo'); say('أضمج! 🤗', 2200); await emote('hug', 2200); idle(tk); }
    else if (c === 'kiss') { snd('kiss'); say('مووواح 😘', 2200); fx(['💋', '💗'], 6); await emote('kiss', 1600); idle(tk); }
  }
  (function mountCmdBtn() {
    const b = document.createElement('button'); b.type = 'button'; b.id = 'kCmdBtn'; b.setAttribute('aria-label', 'حديث مع ' + KD.name); cmdIcon(0);
    b.addEventListener('click', () => { if (cmdEl) closeCmd(); else openCmd(); }); document.body.appendChild(b);
    /* يلتصق بجانب اسم «قمران» في الشريط العلوي، وإلا يطفو على الحافة */
    const place = () => { try { if (!b.querySelector('.ka')) cmdIcon(0); const tb = document.querySelector('.topbar'), r = tb && tb.getBoundingClientRect(), vis = r && r.height > 20 && tb.offsetParent !== null && !document.body.classList.contains('asal-fs');
      if (vis) { if (b.parentNode !== tb) { b.style.cssText = ''; tb.insertBefore(b, document.getElementById('bellBtn') || tb.children[1] || null); } b.classList.add('kc-in'); b.classList.add('ico'); }
      else if (b.parentNode !== document.body) { document.body.appendChild(b); b.classList.remove('kc-in'); b.classList.remove('ico'); } } catch (e) { } };
    place(); setTimeout(place, 300); setInterval(place, 800); addEventListener('resize', place);
  })();
  requestAnimationFrame(frame);
  loadReal();
  const NOCMD = 'qm_asal_nocmd'; const cmdVis = () => { try { document.body.classList.toggle('k-nocmd', localStorage.getItem(NOCMD) === '1'); } catch (e) { } }; cmdVis();
  return { uiGet: () => ({ on: !!KD.on, req: !!KD.req, only: !!KD.only, cmd: (() => { try { return localStorage.getItem(NOCMD) !== '1'; } catch (e) { return true; } })() }), uiSet: (k, v) => { if (k === 'on') { KD.on = !!v; saveK(); if (KD.on) arrive(curView()); else arrive(curView()); } else if (k === 'req') { KD.req = !!v; saveK(); if (!KD.req) closeReq(); } else if (k === 'only') { KD.only = !!v; saveK(); arrive(curView()); } else if (k === 'cmd') { try { localStorage.setItem(NOCMD, v ? '0' : '1'); } catch (e) { } if (!v) { try { closeCmd(); } catch (e) { } } cmdVis(); } },
    hubInfo: () => { const nd = need(); return { name: KD.name, nd, sleeping: sleepLocked(), mood: K.mood, age: age() }; }, agPlay: async k => { const tk = ++TOK; cancelMove(); K.emote = null; try { return await agDo(tk, k); } finally { if (alive(tk)) idle(tk); } }, physTest: async k => { const tk = ++TOK; cancelMove(); K.emote = null; return k === 'plane' ? planePlay(tk) : k === 'pet' ? petPlay(tk) : ballPlay(tk); }, MK, OUT, HAIR, ACC, HCOL, get MIS() { return MIS; }, get PEND() { return PEND; }, hiddenNow, ask, startMission, runCmd, K, say, snd, arrive, openSheet, fx, emote, KD, moveTo, cancelMove, choosePerch, floorY, pushMoment, saveK, SVG, look, requestSong, allowSong, refuseSong, trait, petVisit, feed, sleepNow, need, dueMeal, dueNap, wakeUp, joke, hear, kSpeak, KV, startSleep, MEALS, NAPS, sleepLocked };
})();
