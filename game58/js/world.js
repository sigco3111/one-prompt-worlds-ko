/* 世界の規則：ものの性質・文の適用・通れるか・明るさ（純粋な部分。node からも読める） */
(function (root) {
  'use strict';
  const ATTRS = ['sky', 'light', 'fluffy', 'living', 'water', 'stone', 'house', 'plant', 'sound'];

  // 生まれつきの性質。big は base（もとの大きさ段階）で表す
  const SPECIES = {
    me:     { a: 'living', w: 46, h: 78, person: true },
    kid:    { a: 'living', w: 42, h: 64, person: true },
    girl:   { a: 'living', w: 44, h: 70, person: true },
    granny: { a: 'living', w: 50, h: 66, person: true },
    farmer: { a: 'living', w: 48, h: 80, person: true },
    baker:  { a: 'living', w: 54, h: 80, person: true },
    gardener:{ a: 'living', w: 46, h: 78, person: true },
    ringer: { a: 'living', w: 46, h: 80, person: true },
    sheep:  { a: 'fluffy living', w: 116, h: 84 },
    cloud:  { a: 'fluffy sky', w: 176, h: 78 },
    rock:   { a: 'stone', w: 136, h: 104 },
    moon:   { a: 'sky light', w: 116, h: 116 },
    lantern:{ a: 'stone light', w: 70, h: 122 },
    river:  { a: 'water', w: 300, h: 40, fixed: true },
    steps:  { a: 'stone', w: 250, h: 26, fixed: true },
    cliff:  { a: 'stone', w: 430, h: 206, base: 1, fixed: true },
    hut:    { a: 'house', w: 138, h: 128 },
    flower: { a: 'plant', w: 62, h: 88 },
    tree:   { a: 'plant', w: 176, h: 208, base: 1 },
    scare:  { a: 'plant', w: 92, h: 128 },
    bread:  { a: 'stone', w: 96, h: 52 },
    bell:   { a: 'stone sky', w: 74, h: 80 },
    bird:   { a: 'sky living sound', w: 66, h: 46 },
    boat:   { a: 'water house', w: 150, h: 96 },
    snail:  { a: 'living house', w: 116, h: 84 },
    fish:   { a: 'water living', w: 96, h: 54 },
    peak:   { a: 'stone', w: 420, h: 420, base: 1, fixed: true },
    giant:  { a: 'living', w: 440, h: 330, base: 3 },
  };

  function make(id, sp, x, y, extra) {
    const S = SPECIES[sp], a = {};
    ATTRS.forEach(k => (a[k] = false));
    S.a.split(' ').forEach(k => k && (a[k] = true));
    const base = S.base || 0;
    const e = { id, sp, x, y, homeX: x, homeY: y, a, size: base, base, owner: null, road: false };
    return Object.assign(e, extra || {});
  }
  const nat = (e, k) => (' ' + SPECIES[e.sp].a + ' ').indexOf(' ' + k + ' ') >= 0;

  function has(e, attr, speaker) {
    if (attr === 'big') return e.size >= 1;
    if (attr === 'mine') return e.id === speaker || e.owner === speaker;
    return !!e.a[attr];
  }
  function match(w, conds, speaker) {
    return w.ents.filter(e => !e.ghost && conds.every(c => has(e, c.attr, speaker) !== c.neg));
  }
  const get = (w, id) => w.ents.find(e => e.id === id);

  // x0 から minD 以上はなれた、ほかのものと重なりにくい一番近い場所
  function freeX(w, self, x0, minD) {
    const half = SPECIES[self.sp].w / 2, taken = w.ents.filter(e => e !== self && !e.ghost && !SPECIES[e.sp].fixed && !e.a.sky && e.sp !== 'giant');
    let best = null, bs = Infinity;
    for (let d = minD; d <= 1160; d += 24) for (const s of d ? [1, -1] : [1]) {
      const x = x0 + s * d; if (x < 60 || x > 1220) continue;
      const over = taken.reduce((q, e) => q + Math.max(0, (SPECIES[e.sp].w / 2 + half) * 0.74 - Math.abs(e.x - x)), 0);
      const score = over * 30 + d; if (score < bs) { bs = score; best = x; }
      if (!over) return x;
    }
    return best === null ? Math.max(70, Math.min(1210, x0)) : best;
  }

  const snap = e => ({ sp: e.sp, a: Object.assign({}, e.a), size: e.size, base: e.base, mine: !!e.owner });

  /* 一つのものに述部を適用。戻り値：{id, before, after, changed, cant} */
  function apply(w, e, pred, speaker) {
    const before = snap(e), S = SPECIES[e.sp];
    let changed = false, cant = false;
    const did = [];
    for (const p of pred) {
      const want = !p.neg;
      if (p.attr === 'big') {
        const lim = w.cap && w.cap[e.id] !== undefined ? w.cap[e.id] : 2;
        if (e.sp === 'giant') {
          if (want) { if (e.size < 4) { e.size = 4; changed = true; did.push(p); } }
          else if (e.size > 3) { e.size = 3; changed = true; did.push(p); }
          else if (e.size > 0) { e.size = 0; changed = true; did.push(p); }
        } else if (want && e.size < lim) { e.size++; changed = true; did.push(p); }
        else if (!want && e.size > -1) { e.size--; changed = true; did.push(p); }
      } else if (p.attr === 'mine') {
        const sp = get(w, speaker);
        const mine = has(e, 'mine', speaker);
        if (want === mine && !(e.id === speaker)) continue;
        if (e.sp === 'giant' && w.giantOk) { e.owner = want ? speaker : null; changed = true; did.push(p); continue; }
        if (S.fixed || e.sp === 'giant' || e.id === speaker) { if (!(want && e.id === speaker)) cant = true; continue; }
        if (want) { e.owner = speaker; e.x = freeX(w, e, sp.x, 84); e.off = e.x - sp.x; e.y = sp.y - 4; }
        else {
          e.owner = null;
          let x = e.homeX;
          if (Math.abs(x - sp.x) < 200) x = sp.x + (sp.x < 640 ? 300 : -300);
          e.x = Math.max(60, Math.min(1220, x));
        }
        changed = true; did.push(p);
      } else if (e.a[p.attr] !== want) {
        e.a[p.attr] = want; changed = true; did.push(p);
        if (p.attr === 'sky' && !want && !S.fixed && !e.road && !S.person && e.sp !== 'giant') e.x = freeX(w, e, e.x, 0);
      }
    }
    return { id: e.id, before, after: snap(e), changed, cant, did };
  }

  /* 文を世界に適用する（演出なし）。ゲーム本体は resolve → 演出 → apply の順に呼ぶ */
  function resolve(w, tokens, speaker, Lang) {
    const p = Lang.parse(tokens);
    const r = { parse: p, kind: null, targets: [] };
    if (p.err === 'empty' || p.err === 'dangling' || p.err === 'twice' || p.err === 'raOnly') { r.kind = p.err; return r; }
    r.targets = match(w, p.np, speaker);
    if (!r.targets.length) { r.kind = 'none'; r.near = p.np.map(c => match(w, [c], speaker)); return r; }
    r.kind = p.err === 'noPred' ? 'noPred' : p.hasRa ? 'act' : 'look';
    return r;
  }
  function run(w, tokens, speaker, Lang) {
    const r = resolve(w, tokens, speaker, Lang);
    if (r.kind === 'act') r.changes = r.targets.map(e => apply(w, e, r.parse.pred, speaker));
    return r;
  }

  // ---- 体の具合 ----
  const canWalk = e => !e.a.stone && !e.a.plant && e.a.living;
  const raining = w => w.ents.some(e => e.a.water && e.a.sky && !e.ghost);

  function lightR(e) {
    if (!e.a.light || e.ghost) return 0;
    const d = e.size - e.base;
    return ({ '-2': 80, '-1': 120, '0': 240, '1': 350, '2': 520 })[d] || 240;
  }
  // 地面の上の点 (x,y) が照らされているか。空の明かりは広く届く
  function lit(w, x, y, pad) {
    return w.ents.some(e => {
      let r = lightR(e); if (!r) return false;
      if (e.sp === 'giant') return true;
      if (e.a.sky) r *= 3.6;
      const ey = e.a.sky ? 170 : e.y;
      return Math.hypot(e.x - x, (ey - y) * (e.a.sky ? 0.25 : 1)) < r + (pad || 0);
    });
  }

  /* 道をふさいでいるか */
  function blocks(w, e, me) {
    if (!e.road || e.ghost) return false;
    const a = e.a;
    if (e.sp === 'river') {
      if (!a.water || a.sky || a.stone || a.fluffy || a.house || a.living || e.size < 0 || a.plant) return false;
      const st = w.ents.find(q => q.sp === 'steps');
      if (st && !st.a.sky) {
        if (st.size > st.base || st.a.fluffy || st.a.living) return false;
        if (!raining(w)) return false;
      }
      return !(me.a.sky || me.size >= 1 || me.a.water || me.a.fluffy);
    }
    if (a.sky || e.size < e.base || a.house) return false;
    if (a.living && !nat(e, 'living')) return false;
    if (a.fluffy && !nat(e, 'fluffy')) return false;
    if (nat(e, 'stone') && !a.stone) return false;
    if (nat(e, 'fluffy') && !a.fluffy) return false;
    if (e.sp === 'cliff') return !(a.plant || me.a.sky || me.size >= 1);
    return !(me.a.sky || me.size >= 1 || me.size <= -1);
  }

  /* 歩いていける一番遠い x */
  function reach(w) {
    const me = get(w, 'me');
    if (!me) return 0;
    if (!me.a.sky && !canWalk(me)) return me.x;
    if (me.a.sky && !me.a.living) return me.x;
    let far = w.exitX;
    const obs = w.ents.filter(e => blocks(w, e, me)).sort((p, q) => p.x - q.x);
    for (const o of obs) {
      const edge = o.x - SPECIES[o.sp].w / 2 * (o.size > o.base ? 1.5 : 1) - 34;
      if (me.x <= edge + 30) { far = Math.min(far, edge); break; }
    }
    if (w.dark && !me.a.light) {
      for (let x = Math.max(me.x, w.dark[0]); x < Math.min(far, w.dark[1]); x += 8) {
        if (!lit(w, x, me.y, 0)) { far = Math.min(far, x < w.dark[0] + 1 ? w.dark[0] : Math.max(x - 14, w.dark[0])); break; }
      }
    }
    return Math.max(far, me.x > far && me.x - far < 60 ? me.x : far);
  }

  const peakFree = w => {
    const p = get(w, 'peak'), g = get(w, 'giant');
    if (!p) return true;
    return p.a.sky || p.size < p.base || p.a.living || p.a.fluffy || !p.a.stone || p.a.plant || p.a.house || (g && g.size > 3);
  };

  root.World = { ATTRS, SPECIES, make, nat, has, match, get, snap, apply, resolve, run, canWalk, raining, lightR, lit, blocks, reach, peakFree };
})(typeof window !== 'undefined' ? window : module.exports);
