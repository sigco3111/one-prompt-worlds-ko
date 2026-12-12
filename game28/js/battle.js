// 天下大洋 1565 ― 合戦・攻城・海戦の計算
// 合戦は「射撃 → 突撃 → 白兵」の3段。最後に双方の残った力を比べて勝敗と追撃を決める。
(function (G) {
  const TT = G.TT;
  const W = TT.W;
  const B = TT.B = {};
  const K = { shot: 0.013, shock: 0.017, melee: 0.012 };

  // 兵の1単位あたりの能力（精鋭は勢力ごと）
  B.unitStats = function (S, fid, k) {
    const f = S.factions[fid];
    if (k === 'elite') {
      const e = TT.ELITES[f && f.elite] || TT.ELITES.guard;
      return { shot: e.shot || 0, shock: e.shock || 0, melee: e.melee || 0, def: e.def || 0, siege: e.siege || 1 };
    }
    const u = TT.UNITS[k];
    const s = { shot: u.shot, shock: u.shock, melee: u.melee, def: u.def, siege: u.siege };
    if (k === 'cav' && f && f.techs.kisha) s.shot += 6;
    return s;
  };

  // 軍の能力の合計。armies：軍の配列、extra：守備兵（千人, 練度）
  B.side = function (S, armies, extra, opt) {
    opt = opt || {};
    const t = { shot: 0, shock: 0, melee: 0, def: 0, siege: 0, men: 0, defW: 0, art: 0, ele: 0, parts: [] };
    const addPart = (fid, u, q, gen, ref) => {
      const p = gen ? S.people[gen] : null;
      const gm = p ? 0.75 + 0.5 * p.L / 100 : (opt.govL ? 0.75 + 0.4 * opt.govL / 100 : 0.8);
      const qm = 0.7 + 0.6 * (q || 30) / 100;
      const tr = p ? p.t : (opt.govT || '');
      let men = 0, w = 0;
      for (const k of ['inf', 'gun', 'cav', 'elite', 'art', 'ele']) {
        const n = u[k] || 0;
        if (n <= 0) continue;
        const st = B.unitStats(S, fid, k);
        let mul = gm * qm;
        let shot = st.shot, shock = st.shock, melee = st.melee, def = st.def, siege = st.siege;
        if (k === 'art') { shot *= 1; if (tr === 'cannon') { shot *= 1.4; siege *= 1.4; } }
        if (k === 'gun' && tr === 'gun') shot *= 1.3;
        if (k === 'cav' && tr === 'cav') shock *= 1.3;
        if (k === 'ele' && tr === 'ele') { shock *= 1.3; melee *= 1.3; }
        if (tr === 'brave') melee *= 1.2;
        if (tr === 'siege') siege *= 1.6;
        if (tr === 'cannon') siege *= 1.2;
        if (opt.defending && tr === 'fort') def *= 1.15;
        t.shot += n * shot * mul; t.shock += n * shock * mul; t.melee += n * melee * mul; t.def += n * def * mul; t.siege += n * siege * mul;
        if (k === 'art') { t.art += n; w += n * 0.05; }
        else if (k === 'ele') { t.ele += n; w += n * 0.03; }
        else { men += n; w += n; t.defW += n * def; }
      }
      t.men += men;
      t.parts.push({ ref, w, men });
    };
    for (const a of armies) addPart(a.fac, a.u, a.q, a.gen, a);
    if (extra && extra.men > 0) addPart(extra.fac, { inf: extra.men }, extra.q || 30, null, 'gar');
    t.defAvg = t.men > 0 ? t.defW / t.men : 8;
    t.power = t.shot * 0.9 + t.shock * 0.8 + t.melee + t.def * 0.6;
    return t;
  };

  // 戦の見積もり（攻め手の力 / 守り手の力）
  B.estimate = function (S, att, def, wall) {
    const wm = 1 + (wall || 0) / 60;
    return att.power / Math.max(1, def.power * wm);
  };

  // 損害を軍に配る（千人）
  function applyLoss(S, side, lossMen, artRate) {
    if (side.men <= 0) return;
    const rate = Math.min(0.95, lossMen / side.men);
    for (const p of side.parts) {
      if (p.ref === 'gar') { side.garLoss = (side.garLoss || 0) + p.men * rate; continue; }
      const a = p.ref;
      for (const k of ['inf', 'gun', 'cav', 'elite']) a.u[k] = Math.max(0, Math.round(a.u[k] * (1 - rate) * 100) / 100);
      a.u.art = Math.max(0, Math.round(a.u.art * (1 - rate * (artRate || 0.4))));
      a.u.ele = Math.max(0, Math.round(a.u.ele * (1 - rate * 0.8)));
    }
  }

  // 合戦。atts / defs：軍の配列。opt：{ wall, gar:{fac,men,q}, city }
  B.fight = function (S, atts, defs, opt) {
    opt = opt || {};
    const wall = opt.wall || 0;
    const A = B.side(S, atts, null, {});
    const D = B.side(S, defs, opt.gar, { defending: true, govL: opt.govL, govT: opt.govT });
    const r = () => 0.85 + W.rand(S) * 0.3;
    const wDef = 1 + wall / 60, wAtt = 1 + wall / 110;
    const res = { phases: [], att: { men0: A.men, art0: A.art, ele0: A.ele }, def: { men0: D.men, art0: D.art, ele0: D.ele }, wall };
    let lossA = 0, lossD = 0;
    // 1. 射撃
    {
      const dD = A.shot * K.shot * r() / (1 + D.defAvg / 25) / wDef;
      const dA = D.shot * K.shot * r() / (1 + A.defAvg / 25) * wAtt * (wall > 0 ? 1.25 : 1);
      lossA += dA; lossD += dD;
      res.phases.push({ k: 'shot', n: '사격', a: dA, d: dD, pa: A.shot, pd: D.shot });
    }
    // 2. 突撃（騎兵・戦象。槍衾や堅陣に弱い。城攻めでは使いにくい）
    {
      const wallCut = wall > 0 ? 0.35 : 1;
      const dD = A.shock * K.shock * r() * (1 - Math.min(0.6, D.defAvg / 35)) * wallCut / wDef;
      const dA = D.shock * K.shock * r() * (1 - Math.min(0.6, A.defAvg / 35)) * (wall > 0 ? 0.5 : 1);
      lossA += dA; lossD += dD;
      res.phases.push({ k: 'shock', n: '돌격', a: dA, d: dD, pa: A.shock, pd: D.shock });
    }
    // 3. 白兵
    {
      const remA = Math.max(0.05, 1 - lossA / Math.max(0.1, A.men)), remD = Math.max(0.05, 1 - lossD / Math.max(0.1, D.men));
      const dD = A.melee * remA * K.melee * r() / (1 + D.defAvg / 22) / wDef;
      const dA = D.melee * remD * K.melee * r() / (1 + A.defAvg / 22) * wAtt;
      lossA += dA; lossD += dD;
      res.phases.push({ k: 'melee', n: '백병전', a: dA, d: dD, pa: A.melee, pd: D.melee });
    }
    lossA = Math.min(lossA, A.men * 0.9); lossD = Math.min(lossD, D.men * 0.9);
    // 勝敗：残った力と士気
    const remA = A.men > 0 ? 1 - lossA / A.men : 0, remD = D.men > 0 ? 1 - lossD / D.men : 0;
    const pA = A.power * remA * r(), pD = D.power * remD * r() * (1 + wall / 60);
    const R = pA / Math.max(0.01, pD);
    res.ratio = R;
    let win;
    if (D.men <= 0.01 && D.art + D.ele === 0) win = 'att';
    else if (A.men <= 0.01) win = 'def';
    else if (R >= 1.12) win = 'att';
    else if (R <= 1 / 1.12 || wall > 0) win = 'def';
    else win = 'draw';
    res.win = win;
    // 追撃：負けた側は散り散りになる
    if (win === 'att') {
      const chase = Math.min(0.35, 0.08 + 0.12 * Math.min(2, R - 1) + (A.shock > A.melee * 0.4 ? 0.05 : 0));
      lossD += (D.men - lossD) * (wall > 0 ? 0.5 : chase);
    } else if (win === 'def') {
      const chase = Math.min(0.3, 0.06 + 0.1 * Math.min(2, 1 / Math.max(0.2, R) - 1));
      lossA += (A.men - lossA) * chase;
    }
    applyLoss(S, A, lossA);
    applyLoss(S, D, lossD);
    res.att.loss = lossA; res.def.loss = lossD; res.garLoss = D.garLoss || 0;
    // 経験
    for (const a of atts) a.q = Math.min(90, a.q + (win === 'att' ? 6 : 3));
    for (const a of defs) a.q = Math.min(90, a.q + (win === 'def' ? 6 : 3));
    // 将の討死
    const kill = (arr, ch) => {
      for (const a of arr) if (a.gen && W.rand(S) < ch) {
        const p = S.people[a.gen];
        if (p) { res.slain = res.slain || []; res.slain.push(p.id); }
      }
    };
    if (win === 'att') { kill(defs, 0.06); kill(atts, 0.01); }
    else if (win === 'def') { kill(atts, 0.05); kill(defs, 0.01); }
    return res;
  };

  // 海戦（船団どうし）
  B.naval = function (S, atts, defs) {
    const pow = arr => {
      let p = 0;
      for (const a of arr) {
        const f = S.factions[a.fac];
        const g = a.gen && S.people[a.gen];
        let m = (g ? 0.75 + 0.5 * g.L / 100 : 0.8) * (f && f.techs.suigun ? 1.3 : 1) * (g && g.t === 'navy' ? 1.4 : 1);
        p += (a.ships.light * TT.SHIPS.light.atk + a.ships.heavy * TT.SHIPS.heavy.atk + a.ships.galleon * TT.SHIPS.galleon.atk) * m + W.men(a) * 0.6;
      }
      return p;
    };
    const pa = pow(atts) * (0.85 + W.rand(S) * 0.3), pd = pow(defs) * (0.85 + W.rand(S) * 0.3);
    const R = pa / Math.max(0.01, pd);
    const win = R >= 1 ? 'att' : 'def';
    const hit = (arr, rate) => {
      let sunk = 0;
      for (const a of arr) {
        const before = W.cap(S, a);
        for (const k of ['light', 'heavy', 'galleon']) { const l = Math.round(a.ships[k] * rate); a.ships[k] -= l; sunk += l; }
        const after = W.cap(S, a);
        const men = W.men(a);
        if (men > after && before > 0) {
          const keep = after / men;
          for (const k of ['inf', 'gun', 'cav', 'elite']) a.u[k] = Math.round(a.u[k] * keep * 100) / 100;
          a.u.art = Math.round(a.u.art * keep); a.u.ele = Math.round(a.u.ele * keep);
        }
      }
      return sunk;
    };
    const big = Math.min(0.6, 0.25 + 0.15 * Math.abs(Math.log(Math.max(0.1, R)))), small = 0.08;
    const sunkA = hit(atts, win === 'att' ? small : big), sunkD = hit(defs, win === 'def' ? small : big);
    return { win, ratio: R, sunkA, sunkD, naval: true };
  };
})(typeof window !== 'undefined' ? window : globalThis);
