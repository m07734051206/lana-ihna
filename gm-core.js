/* محرك ألعاب قمران المشترك — نفس القواعد في المتصفح والخادم */
window.GM = (function () {
  /* ===== إكس أو ===== */
  const xoLines = (n, k) => { const L = []; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { const er = r + dr * (k - 1), ec = c + dc * (k - 1); if (er < 0 || er >= n || ec < 0 || ec >= n) continue; const l = []; for (let i = 0; i < k; i++) l.push((r + dr * i) * n + c + dc * i); L.push(l); } return L; };
  const XL = { 3: xoLines(3, 3), 5: xoLines(5, 4) };
  const xo = {
    init(n) { n = n === 5 ? 5 : 3; return { game: 'xo', n, k: n === 3 ? 3 : 4, b: Array(n * n).fill(''), turn: 0, first: 0, win: null, over: false, w: [0, 0], d: 0, round: 1, last: -1, v: 0 }; },
    check(st) { for (const l of XL[st.n]) { const m = st.b[l[0]]; if (m && l.every(i => st.b[i] === m)) return l; } return null; },
    move(st, pi, c) {
      if (st.over) return 'over'; if (pi !== st.turn) return 'turn'; if (!(c >= 0 && c < st.b.length) || st.b[c]) return 'cell';
      st.b[c] = pi === 0 ? 'X' : 'O'; st.last = c; const w = xo.check(st);
      if (w) { st.win = w; st.over = true; st.w[pi]++; } else if (st.b.every(Boolean)) { st.over = true; st.d++; } else st.turn = 1 - st.turn;
      st.v++; return '';
    },
    next(st) { if (!st.over) return 'busy'; st.b = Array(st.b.length).fill(''); st.over = false; st.win = null; st.first = 1 - st.first; st.turn = st.first; st.round++; st.last = -1; st.v++; return ''; },
    ai(st, level) {
      const b = st.b, n = st.n, mark = st.turn === 0 ? 'X' : 'O', opp = mark === 'X' ? 'O' : 'X', E = b.map((v, i) => v ? -1 : i).filter(i => i >= 0);
      const rnd = a => a[Math.floor(Math.random() * a.length)];
      const find = m => { for (const i of E) { b[i] = m; const w = xo.check({ n, b }); b[i] = ''; if (w) return i; } return -1; };
      if (level === 'easy') { if (Math.random() < .35) { const w = find(mark); if (w >= 0) return w; } return rnd(E); }
      if (level === 'mid') { let w = find(mark); if (w >= 0) return w; w = find(opp); if (w >= 0 && Math.random() < .85) return w; return rnd(E); }
      if (n === 3) {
        const mm = (bd, turnMark, depth, a, bt) => {
          const w = xo.check({ n: 3, b: bd }); if (w) return bd[w[0]] === mark ? 10 - depth : depth - 10;
          const em = bd.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (!em.length) return 0;
          let best = turnMark === mark ? -99 : 99;
          for (const i of em) { bd[i] = turnMark; const s = mm(bd, turnMark === 'X' ? 'O' : 'X', depth + 1, a, bt); bd[i] = ''; if (turnMark === mark) { if (s > best) best = s; a = Math.max(a, s); } else { if (s < best) best = s; bt = Math.min(bt, s); } if (bt <= a) break; }
          return best;
        };
        let bs = -99, pick = []; for (const i of E) { b[i] = mark; const s = mm(b, opp, 1, -99, 99); b[i] = ''; if (s > bs) { bs = s; pick = [i]; } else if (s === bs) pick.push(i); }
        return rnd(pick);
      }
      /* 5×5: تقييم الخطوط */
      let bs = -1, pick = [];
      for (const i of E) {
        let s = 0; for (const l of XL[5]) { if (!l.includes(i)) continue; let c = 0, o = 0; for (const j of l) { if (b[j] === mark) c++; else if (b[j] === opp) o++; } if (o === 0) s += Math.pow(9, c + 1); if (c === 0) s += Math.pow(9, o) * .9; }
        const r = Math.floor(i / n), cc = i % n; s += 4 - (Math.abs(r - 2) + Math.abs(cc - 2));
        if (s > bs) { bs = s; pick = [i]; } else if (s === bs) pick.push(i);
      }
      return rnd(pick);
    }
  };
  /* ===== لودو ===== */
  const PATH = []; (() => {
    const seg = [[6, 1, 0, 1, 5], [5, 6, -1, 0, 6], [0, 7, 0, 1, 2], [1, 8, 1, 0, 5], [6, 9, 0, 1, 6], [7, 14, 1, 0, 2], [8, 13, 0, -1, 5], [9, 8, 1, 0, 6], [14, 7, 0, -1, 2], [13, 6, -1, 0, 5], [8, 5, 0, -1, 6], [7, 0, -1, 0, 2]];
    for (const [r, c, dr, dc, n] of seg) for (let i = 0; i < n; i++) PATH.push([r + dr * i, c + dc * i]);
  })();
  const HOME = [[1, 2, 3, 4, 5].map(i => [7, i]), [1, 2, 3, 4, 5].map(i => [i, 7]), [13, 12, 11, 10, 9].map(i => [7, i]), [13, 12, 11, 10, 9].map(i => [i, 7])];
  const YARD = [[1.5, 1.5], [1.5, 3.5], [3.5, 1.5], [3.5, 3.5]];
  const YO = [[0, 0], [0, 9], [9, 9], [9, 0]];
  const abs = (seat, p) => (seat * 13 + p) % 52;
  const safe = a => a % 13 === 0 || a % 13 === 8;
  const cellOf = (seat, ti, p) => {
    if (p < 0) { const y = YARD[ti], o = YO[seat]; return [o[0] + y[0], o[1] + y[1]]; }
    if (p <= 50) return PATH[abs(seat, p)];
    if (p <= 55) return HOME[seat][p - 51];
    return [7 + [0, -.6, 0, .6][seat] * 1, 7 + [-.6, 0, .6, 0][seat] * 1];
  };
  const ludo = {
    PATH, HOME, abs, safe, cellOf,
    init(seats, nd) { const tok = {}; seats.forEach(s => tok[s] = [-1, -1, -1, -1]); return { game: 'ludo', seats, tok, nd: nd === 2 ? 2 : 1, turn: 0, die: 0, dv: [], used: [], si: 0, bonus: 0, dseat: -1, sixes: 0, owe: 0, rc: 0, phase: 'roll', win: null, last: null, v: 0 }; },
    seat(st) { return st.seats[st.turn]; },
    moves(st) { if (st.phase !== 'move') return []; const s = ludo.seat(st), d = st.die, l = []; st.tok[s].forEach((p, i) => { if (p === -1) { if (d === 6) l.push(i); } else if (p + d <= 56) l.push(i); }); return l; },
    can(st, ti, d) { const s = ludo.seat(st), p = st.tok[s][ti]; return p === -1 ? d === 6 : p + d <= 56; },
    anyMoves(st) { if (st.phase !== 'move') return []; const s = ludo.seat(st), l = []; st.tok[s].forEach((p, i) => { if (st.dv.some((d, k) => !st.used[k] && ludo.can(st, i, d))) l.push(i); }); return l; },
    diceFor(st, ti) { const r = []; st.dv.forEach((d, k) => { if (!st.used[k] && ludo.can(st, ti, d) && !r.some(x => st.dv[x] === d)) r.push(k); }); return r; },
    pass(st) { st.sixes = 0; st.bonus = 0; st.owe = 0; st.dv = []; st.used = []; st.turn = (st.turn + 1) % st.seats.length; st.phase = 'roll'; },
    fix(st) { const n = st.dv.length; for (let k = 0; k < n; k++) { const i = (st.si + k) % n; if (st.used[i]) continue; st.si = i; st.die = st.dv[i]; if (ludo.moves(st).length) return true; } return false; },
    endTurn(st) { if (st.owe) { st.phase = 'roll'; return; } if (st.bonus) { st.bonus = 0; st.phase = 'roll'; st.dv = []; st.used = []; st.sixes = 0; } else ludo.pass(st); },
    roll(st, rnd, rnd2) {
      if (st.win !== null || !(st.phase === 'roll' || (st.phase === 'move' && st.owe))) return 'phase';
      const a = 1 + Math.floor(rnd * 6); st.rc = (st.rc || 0) + 1; const wasOwe = st.phase === 'move';
      if (!wasOwe && (!st.dv.length || st.used.every(x => x))) { st.dv = []; st.used = []; st.sixes = 0; }
      st.dseat = ludo.seat(st); st.last = null; st.v++; st.die = a; st.owe = 0; if (!wasOwe) st.bonus = 0;
      if (a === 6) {
        st.sixes++;
        if (st.sixes >= 3) { st.last = { seat: st.dseat, pass: 1, why: 'six3', dv: st.dv.concat([6]) }; ludo.pass(st); return ''; }
        st.dv.push(6); st.used.push(0); st.owe = 1; st.phase = 'move'; st.si = st.dv.length - 1; if (!ludo.fix(st)) st.phase = 'roll'; return '';
      }
      st.dv.push(a); st.used.push(0); st.phase = 'move'; st.si = st.dv.length - 1;
      if (!ludo.fix(st)) { st.last = { seat: st.dseat, pass: 1 }; ludo.pass(st); }
      return '';
    },
    sel(st, i) { if (st.phase !== 'move' || !(i >= 0 && i < st.dv.length) || st.used[i]) return 'bad'; const o = st.si; st.si = i; st.die = st.dv[i]; if (!ludo.moves(st).length) { st.si = o; st.die = st.dv[o]; return 'bad'; } st.v++; return ''; },
    move(st, ti, di) {
      if (st.win !== null || st.phase !== 'move') return 'phase'; if (di != null && di !== st.si) { const e = ludo.sel(st, di); if (e) return e; } const l = ludo.moves(st); if (!l.includes(ti)) return 'bad';
      const s = ludo.seat(st), d = st.die, p = st.tok[s][ti], np = p === -1 ? 0 : p + d; st.tok[s][ti] = np; let cap = 0;
      if (np <= 50) { const a = abs(s, np); if (!safe(a)) for (const o of st.seats) { if (o === s) continue; st.tok[o].forEach((q, j) => { if (q >= 0 && q <= 50 && abs(o, q) === a) { st.tok[o][j] = -1; cap++; } }); } }
      const fin = np === 56; st.last = { seat: s, ti, from: p, to: np, cap, fin, die: d }; st.v++; st.used[st.si] = 1;
      if (st.tok[s].every(x => x === 56)) { st.win = s; st.phase = 'over'; return ''; }
      if (cap || fin) st.bonus = 1;
      const nx = st.used.findIndex(u => !u);
      if (nx >= 0) { st.si = nx; st.die = st.dv[nx]; if (!ludo.fix(st)) ludo.endTurn(st); } else ludo.endTurn(st);
      return '';
    },
    ai(st) {
      const s = ludo.seat(st), d = st.die, l = ludo.moves(st); let best = -1e9, pick = l[0];
      for (const ti of l) {
        const p = st.tok[s][ti], np = p === -1 ? 0 : p + d; let sc = np / 10 + Math.random();
        if (p === -1) sc += 50; if (np === 56) sc += 100; if (np > 50 && p <= 50) sc += 40;
        if (np <= 50) {
          const a = abs(s, np); if (safe(a)) sc += 25;
          for (const o of st.seats) { if (o === s) continue; st.tok[o].forEach((q, j) => { if (q < 0 || q > 50) return; const oa = abs(o, q); if (oa === a && !safe(a)) sc += 80; const gap = (a - oa + 52) % 52; if (!safe(a) && gap >= 1 && gap <= 6) sc -= 18; }); }
        }
        if (p >= 0 && p <= 50) { const a0 = abs(s, p); for (const o of st.seats) { if (o === s) continue; st.tok[o].forEach(q => { if (q < 0 || q > 50) return; const gap = (a0 - abs(o, q) + 52) % 52; if (!safe(a0) && gap >= 1 && gap <= 6) sc += 30; }); } }
        if (sc > best) { best = sc; pick = ti; }
      }
      return pick;
    }
  };
  return { xo, ludo };
})();
