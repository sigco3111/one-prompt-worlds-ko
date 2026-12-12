// 天下大洋 1565 ― 世界の組み立て（地理のグラフ、初期状態、補助関数、保存）
(function (G) {
  const TT = G.TT;
  const W = TT.W = {};

  // 文化：文化圏（文物の系統）、兵種名、施設名、船の名前、動員率（人口1万あたりの最大兵力・千人）
  // mob：人口のうち兵に取れる割合。どの文化もほぼ同じにし、差は施設（兵舎）・文物・特産品への投資でつける
  TT.CULTURES = {
    jp: { sp: 'wa', unit: 'jp', bld: 'jp', ship: 'wa', mob: 0.3 },
    ry: { sp: 'ka', unit: 'cn', bld: 'cn', ship: 'ka', mob: 0.2 },
    kr: { sp: 'ka', unit: 'kr', bld: 'kr', ship: 'kr', mob: 0.25 },
    cn: { sp: 'ka', unit: 'cn', bld: 'cn', ship: 'ka', mob: 0.3 },
    mn: { sp: 'so', unit: 'mn', bld: 'mn', ship: 'ka', mob: 0.55 },
    ca: { sp: 'is', unit: 'mn', bld: 'is', ship: 'is', mob: 0.32 },
    in: { sp: 'te', unit: 'in', bld: 'in', ship: 'is', mob: 0.26 },
    se: { sp: 'na', unit: 'se', bld: 'se', ship: 'na', mob: 0.26 },
    ml: { sp: 'na', unit: 'se', bld: 'is', ship: 'na', mob: 0.26 },
    is: { sp: 'is', unit: 'is', bld: 'is', ship: 'med', mob: 0.3 },
    eu: { sp: 'eu', unit: 'eu', bld: 'eu', ship: 'eu', mob: 0.27 },
    ru: { sp: 'eu', unit: 'ru', bld: 'ru', ship: 'eu', mob: 0.3 },
    af: { sp: 'is', unit: 'af', bld: 'af', ship: 'is', mob: 0.28 },
  };
  // 地中海の勢力はガレー船の名前
  const MED_SHIPS = { venice: 1, genoa: 1, malta: 1, florence: 1, papal: 1, savoy: 1 };
  TT.ELITES.longbow = { n: '장궁병', shot: 11, shock: 0, melee: 9, def: 10, siege: 1 };

  // 海峡（船なしで渡れる短い海）
  TT.STRAITS = [
    ['yamaguchi', 'moji'], ['shozui', 'sakai'], ['sogo', 'tenjinyama'], ['yuzuki', 'onomichi'], ['oura', 'matsumae'],
    ['palermo', 'naples'], ['copenhagen', 'aarhus'], ['granada', 'tangier'], ['cagliari', 'bastia'], ['kandy', 'madurai'],
  ];
  // 外洋扱いにしない海域（季節風で渡れる海）
  const NOT_OCEAN = { s_arabian: 1, s_indian: 1 };
  TT.SEA_SPEED = 12; // 1季に進む海上の距離
  TT.LAND_SPEED = 4; // 1季に進む陸上の距離

  W.SEASONS = ['봄', '여름', '가을', '겨울'];
  W.year = t => 1565 + Math.floor(t / 4);
  W.season = t => t % 4;
  W.dateStr = t => `${W.year(t)}년 ${W.SEASONS[W.season(t)]}`;

  // 乱数（状態に保存できる）
  W.rand = function (S) {
    let t = (S.rng = (S.rng + 0x6D2B79F5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  W.ri = (S, a, b) => a + Math.floor(W.rand(S) * (b - a + 1));
  W.pick = (S, arr) => arr[Math.floor(W.rand(S) * arr.length)];

  // ---------- 地理グラフ（状態とは別に一度だけ作る） ----------
  W.buildGraph = function () {
    if (TT.GRAPH) return TT.GRAPH;
    const GEO = TT.GEO;
    const rows = [];
    for (const r of TT.CITIES_JP) rows.push({ r, jp: !TT.CITIES_NOLENS[r[0]] });
    for (const r of TT.CITIES_ASIA) rows.push({ r, jp: false });
    for (const r of TT.CITIES_WEST) rows.push({ r, jp: false });
    const cityPts = rows.map(o => { const q = GEO.pt(o.r[2], o.r[3], o.jp); return { x: q[0], y: q[1] }; });
    const geo = GEO.build(cityPts);
    const NC = rows.length;
    const seas = TT.TERRAIN.SEAS, offs = TT.TERRAIN.OFFMAP;
    const NS = seas.length, NO = offs.length;
    const N = NC + NS + NO;
    const nx = new Float64Array(N), ny = new Float64Array(N);
    // 拡大する前の位置（移動の距離は実際の地理で測る。日本は拡大して描くが、行軍が3倍遅くなってはいけない）
    const rx = new Float64Array(N), ry = new Float64Array(N);
    const kind = new Array(N); // 'c' 都市, 's' 海, 'x' 地図の外
    const ids = new Array(N), names = new Array(N);
    const index = {};
    const real = (i, lon, lat) => { const q = GEO.pt(lon, lat, false); rx[i] = q[0]; ry[i] = q[1]; };
    for (let i = 0; i < NC; i++) { nx[i] = geo.pos[i].x; ny[i] = geo.pos[i].y; kind[i] = 'c'; ids[i] = rows[i].r[0]; names[i] = rows[i].r[1]; index[ids[i]] = i; real(i, rows[i].r[2], rows[i].r[3]); }
    for (let s = 0; s < NS; s++) {
      const o = seas[s], i = NC + s; const q = GEO.pt(o.lon, o.lat, o.jp);
      nx[i] = q[0]; ny[i] = q[1]; kind[i] = 's'; ids[i] = o.id; names[i] = o.n; index[o.id] = i; real(i, o.lon, o.lat);
    }
    for (let k = 0; k < NO; k++) {
      const o = offs[k], i = NC + NS + k; const q = GEO.pt(o.lon, o.lat, false);
      nx[i] = q[0]; ny[i] = q[1]; kind[i] = 'x'; ids[i] = o.id; names[i] = o.n; index[o.id] = i; real(i, o.lon, o.lat);
    }
    const adj = []; for (let i = 0; i < N; i++) adj.push([]);
    const seen = new Set();
    const add = (a, b, len, k) => {
      const key = a < b ? a + ':' + b : b + ':' + a;
      if (seen.has(key)) return;
      seen.add(key);
      // 拡大した日本の中では、描いた長さを実際の長さに縮める（山がちなぶん少し長めに）
      const dd = Math.hypot(nx[a] - nx[b], ny[a] - ny[b]);
      if (dd > 0.01 && k !== 'ocean') {
        const rr = Math.hypot(rx[a] - rx[b], ry[a] - ry[b]);
        if (rr < dd * 0.95) len *= Math.max(0.25, rr / dd) * 1.35;
      }
      adj[a].push({ to: b, len, k }); adj[b].push({ to: a, len, k });
    };
    const dist = (a, b) => Math.hypot(nx[a] - nx[b], ny[a] - ny[b]);
    for (const [a, b] of geo.edges) add(a, b, dist(a, b) * GEO.pathFactor(geo, nx[a], ny[a], nx[b], ny[b]), 'land');
    for (const [a, b] of TT.STRAITS) if (index[a] !== undefined && index[b] !== undefined) add(index[a], index[b], dist(index[a], index[b]) * 1.4 + 0.5, 'strait');
    for (let i = 0; i < NC; i++) {
      const sid = rows[i].r[10];
      if (sid && index[sid] !== undefined) add(i, index[sid], Math.max(0.6, dist(i, index[sid])), 'port');
    }
    const isOcean = s => { const o = seas[s - NC]; return !!(o && o.o && !NOT_OCEAN[o.id]); };
    for (const l of TT.TERRAIN.SEA_LINKS) {
      const a = index[l[0]], b = index[l[1]];
      if (a === undefined || b === undefined) continue;
      if (l[2]) add(a, b, l[2] * TT.SEA_SPEED, 'ocean');
      else add(a, b, dist(a, b), isOcean(a) || isOcean(b) ? 'ocean' : 'sea');
    }
    for (let k = 0; k < NO; k++) {
      const i = NC + NS + k;
      for (const [sid, c] of offs[k].link) if (index[sid] !== undefined) add(i, index[sid], c * TT.SEA_SPEED, 'ocean');
    }
    TT.GRAPH = { geo, NC, NS, NO, N, nx, ny, rx, ry, kind, ids, names, index, adj, rows, dist };
    return TT.GRAPH;
  };

  // ---------- 初期状態 ----------
  // 文化ごとの人口の掛け目（データの人口は都市どうしの比。地域の大きさをそろえるために掛ける）
  // 日本：都市が多いぶん、そのままだと統一日本が明を上回る。統一日本 ≒ オスマン帝国、明の半分ほどにする
  W.POP_SCALE = { jp: 0.82, cn: 1.2 };
  W.newGame = function (player, opts) {
    opts = opts || {};
    const GR = W.buildGraph();
    const S = {
      ver: 1, rng: (opts.seed || 1565) >>> 0, turn: 0, player, factions: {}, cities: [], people: {}, armies: {},
      routes: [], log: [], nextId: 1, done: {}, feats: {}, hist: [], over: false, won: false, settings: { history: true },
      reports: [], offers: [], ended: false,
    };
    // 勢力
    for (const fid in TT.FACTIONS) {
      const d = TT.FACTIONS[fid];
      S.factions[fid] = W.mkFaction(fid, { n: d[0], s: d[1], c: d[2], cap: d[3], cul: d[4], elite: d[5], diff: d[6], reg: d[7], gold: d[8], tech: d[9], ships: d[10], d: d[11] });
    }
    // 都市
    for (let i = 0; i < GR.NC; i++) {
      const r = GR.rows[i].r;
      const c = {
        i, id: r[0], n: r[1], owner: r[4], pop: Math.round(r[5] * (W.POP_SCALE[r[9]] || 1) * 10) / 10, wall: r[6], slots: [], goods: r[8] ? r[8].split(' ') : [], cul: r[9],
        sea: r[10] ? GR.index[r[10]] : -1, gov: null, loyal: 70, gar: 0, siege: null, build: null, auto: false, taken: -99, unrest: 0,
      };
      c.nslot = r[7];
      for (let k = 0; k < c.nslot; k++) c.slots.push(null);
      const pre = r[11] ? r[11].split(' ') : [];
      for (let k = 0; k < pre.length && k < c.nslot; k++) c.slots[k] = pre[k];
      c.popCap = Math.round(c.pop * 1.15 + 2); // 施設なしで伸びられる上限。あとは施設で上げる
      c.wallBase = Math.max(10, r[6] - W.countB(c, 'castle') * 20 - W.countB(c, 'citadel') * 50);
      c.pop0 = c.pop;
      S.cities.push(c);
    }
    // 独立勢力
    const IND = Object.assign({}, TT.INDEP_JP, TT.INDEP_ASIA, TT.INDEP_WEST);
    let ic = 0;
    for (const c of S.cities) {
      if (c.owner !== 'ind') continue;
      const fid = 'ind_' + c.id;
      const info = IND[c.id] || [c.n + '의 영주', c.n + '의 영주', 1520, 45, 45, 45, ''];
      const f = W.mkFaction(fid, { n: info[0], s: info[0].replace(/[(（].*$/, '').replace(/家$|王国$|王家$|가문$|왕국$|왕가$| 부$| 조$/, '').slice(0, 7), c: TT.INDEP_COLORS[ic++ % TT.INDEP_COLORS.length], cap: c.id, cul: c.cul, elite: c.cul === 'jp' ? 'samurai' : (c.cul === 'mn' ? 'horsearcher' : 'guard'), diff: 5, reg: '', gold: 40 + c.pop * 4, tech: '', ships: [c.sea >= 0 ? 2 : 0, 0, 0], d: '' });
      f.ind = true;
      // 地域（外交の一覧で「同じ地域の国衆」を見つけるため。難しさの計算には使わない）
      f.area = { jp: 'jp', ry: 'jp', cn: 'ea', kr: 'ea', mn: 'ea', ca: 'ea', in: 'sa', se: 'sa', ml: 'sa', is: 'wa', af: 'wa', eu: 'eu', ru: 'eu' }[c.cul] || '';
      S.factions[fid] = f;
      c.owner = fid;
      // 当主
      W.indexPeople();
      if (TT.PEOPLE_BY_ID[info[1]]) f._rulerId = info[1];
      else f._generic = { n: info[1], born: info[2], L: info[3], A: info[4], D: info[5], t: info[6] };
    }
    // 人物
    W.indexPeople();
    for (const row of TT.PEOPLE_JP.concat(TT.PEOPLE_WORLD)) {
      const p = W.mkPerson(S, row);
      S.people[p.id] = p;
    }
    // 独立勢力の当主と所属を直す
    for (const fid in S.factions) {
      const f = S.factions[fid];
      if (!f.ind) continue;
      if (f._rulerId) {
        const p = S.people[f._rulerId];
        p.fac = fid; p.role = 'R'; f.ruler = p.id;
      } else if (f._generic) {
        const g = f._generic;
        const p = W.addPerson(S, { n: g.n, fac: fid, born: g.born, L: g.L, A: g.A, D: g.D, t: g.t, style: W.styleOf(f.cul), role: 'R' });
        f.ruler = p.id;
      }
      delete f._rulerId; delete f._generic;
    }
    for (const pid in S.people) {
      const p = S.people[pid];
      if (p.fac && p.fac.startsWith('ind:')) p.fac = 'ind_' + p.fac.slice(4);
      const f = S.factions[p.fac];
      if (!f) { p.fac = null; continue; }
      if (p.role === 'R' && !f.ruler) f.ruler = p.id;
      if (p.role === 'G') f.regent = p.id;
      if (p.role === 'H' && !f.heir) f.heir = p.id;
    }
    // 本拠・資源・初期の軍
    for (const fid in S.factions) W.setupFaction(S, S.factions[fid]);
    // 初期の関係
    for (const [a, b, k] of TT.START_REL) {
      if (!S.factions[a] || !S.factions[b]) continue;
      if (k === 'vassal') { S.factions[a].over = b; W.setRel(S, a, b, 'peace', 0, 40); }
      else if (k === 'truce') W.setRel(S, a, b, 'truce', 6, -10);
      else W.setRel(S, a, b, k, 0, k === 'ally' ? 60 : -40);
    }
    // 明は海禁
    S.factions.ming.haikin = true;
    for (const c of S.cities) {
      c.wall = W.wallMax(S, c); c.gar = W.garMax(S, c);
      const fo = S.factions[c.owner];
      c.integ = W.sphereOf(c) === (TT.CULTURES[fo.cul] || {}).sp ? 1 : 0.7;
    }
    W.assignGovernors(S);
    // 軍に大将をつける（当主は本拠の軍を率いる）
    if (TT.E) for (const id in S.armies) { const ar = S.armies[id]; if (!ar.gen) TT.E.autoGeneral(S, ar); }
    W.updateStats(S);
    return S;
  };

  W.mkFaction = function (fid, o) {
    return {
      id: fid, n: o.n, s: o.s, c: o.c, capId: o.cap, cap: -1, cul: o.cul, elite: o.elite, diff: o.diff, reg: o.reg,
      gold: o.gold, food: 0, guns: 0, horses: 0, cannons: 0, elephants: 0, man: 0, techs: {}, xp: {}, ruler: null, regent: null, heir: null,
      rel: {}, over: null, alive: true, ind: false, prestige: 0, d: o.d, startTech: o.tech, startShips: o.ships,
      auto: { build: false, army: false }, ai: { targets: [], mood: 0 }, stat: {}, haikin: false, born: 0,
    };
  };

  W.indexPeople = function () {
    if (TT.PEOPLE_BY_ID) return;
    TT.PEOPLE_BY_ID = {};
    for (const row of TT.PEOPLE_JP.concat(TT.PEOPLE_WORLD)) TT.PEOPLE_BY_ID[row[0]] = row;
  };
  W.mkPerson = function (S, row) {
    const [id, n, fac, born, death, L, A, D, t, role, style, appear, flags] = row;
    return {
      id, n, fac, born, death, L, A, D, t: t || '', role: role || '', style, appear: appear || (born + 15), flags: flags || '',
      alive: true, at: null, army: null, gen: false, loy: 80, fem: (flags || '').indexOf('f') >= 0, hist: true,
    };
  };
  // 生まれた人物の名（文化ごと）。日本は家の苗字に、よくある通字を組み合わせる
  W.NAMES = {
    jp: '신의정경수승원청휘장충가고륭직강뢰종강씨중광광정'.split(''),
    cn: ['주익', '주상', '주유', '주재'], cnTail: '균락전순류린진현'.split(''),
    kr: ['이연', '이혼', '이진', '이우', '이경'],
    is: ['메흐메트', '아흐메트', '무스타파', '오스만', '이브라힘', '바야지트', '알리', '하산', '유수프'],
    in: ['다니얄', '무라드', '이브라힘', '알리', '라마', '벤카타', '하리하라'],
    mn: ['보쇼크트', '튀르케', '남다이', '부얀', '옴보', '다얀'],
    ca: ['압둘라', '이스칸다르', '피르 무함마드', '바키'],
    se: ['난다', '타빈', '손탐', '에카토사롯', '찬'],
    eu: ['카를', '필리프', '루이', '앙리', '페르디난트', '존', '에드워드', '프리드리히', '지기스문트'],
    ru: ['표도르', '드미트리', '보리스', '바실리', '미하일'],
    af: ['무함마드', '이스하크', '다우드', '아흐마드'],
  };
  W.genName = function (S, f) {
    const N = W.NAMES, cul = f.cul;
    if (cul === 'jp') {
      const a = W.pick(S, N.jp); let b = W.pick(S, N.jp); if (b === a) b = W.pick(S, N.jp);
      return f.s.replace(/家$|가문$/, '') + a + b;
    }
    if (cul === 'cn' || cul === 'ry') return W.pick(S, N.cn) + W.pick(S, N.cnTail);
    if (cul === 'kr') return W.pick(S, N.kr);
    const list = N[cul] || N[{ ml: 'se' }[cul]] || N.is;
    return W.pick(S, list);
  };
  W.addPerson = function (S, o) {
    const id = 'g' + (S.nextId++);
    const p = { id, n: o.n, fac: o.fac, born: o.born, death: o.death || (o.born + 55 + W.ri(S, 0, 15)), L: o.L, A: o.A, D: o.D, t: o.t || '', role: o.role || '', style: o.style || 'jp', appear: o.born + 15, flags: o.flags || '', alive: true, at: null, army: null, loy: 70, fem: false, hist: false };
    S.people[id] = p;
    return p;
  };
  W.styleOf = function (cul) {
    return { jp: 'jp', ry: 'ry', kr: 'kr', cn: 'cn', mn: 'mn', ca: 'st', in: 'inhi', se: 'th', ml: 'ms', is: 'ar', eu: 'eude', ru: 'euru', af: 'af' }[cul] || 'eude';
  };

  // 本拠・初期資源・初期の軍
  W.setupFaction = function (S, f) {
    const cities = S.cities.filter(c => c.owner === f.id);
    if (!cities.length) { f.alive = false; return; }
    const capC = cities.find(c => c.id === f.capId) || cities[0];
    f.cap = capC.i;
    for (const t of (f.startTech || '').split(' ')) if (t && TT.TECHS[t]) f.techs[t] = 1; // 値は覚えた季+1（0は使わない）
    // 文化圏の交流度：知っている文物の段階まで
    for (const t in f.techs) { const T = TT.TECHS[t]; f.xp[T.s] = Math.max(f.xp[T.s] || 0, TT.TECH_PTS[T.t - 1]); }
    const pop = cities.reduce((s, c) => s + c.pop, 0);
    const cul = TT.CULTURES[f.cul] || TT.CULTURES.eu;
    f.food = Math.round(pop * 2.5 + 20);
    f.guns = (f.techs.teppo || f.techs.huoqi || f.techs.cannon) ? Math.round(pop * 60) : 0;
    f.horses = Math.round(pop * (cul.sp === 'so' ? 400 : 60));
    f.cannons = f.techs.cannon || f.techs.huoqi ? Math.round(pop * 0.3) : 0;
    f.elephants = f.techs.elephants ? Math.round(pop * 0.5) : 0;
    f.man = Math.round(pop * cul.mob * 0.35 * 10) / 10;
    // 守備兵
    for (const c of cities) c.gar = W.garMax(S, c);
    // 主力の軍：本拠に置く
    const total = Math.max(1, pop * cul.mob * 0.5);
    const mix = W.startMix(f);
    const u = {};
    for (const k in mix) u[k] = Math.round(total * mix[k] * 10) / 10;
    u.art = (f.techs.cannon || f.techs.huoqi) ? Math.round(total * (mix.artPer || 0)) : 0;
    u.ele = f.techs.elephants ? Math.round(total * (mix.elePer || 0)) : 0;
    delete u.artPer; delete u.elePer;
    const sh = f.startShips || [0, 0, 0];
    const a = W.newArmy(S, f.id, capC.i, u, { light: sh[0], heavy: sh[1], galleon: sh[2] });
    a.q = f.ind ? 35 : 45;
    // 大国は2つ目の軍を別の都市に
    if (cities.length >= 6) {
      const far = cities.slice().sort((x, y) => W.cdist(y, capC) - W.cdist(x, capC))[0];
      const u2 = {}; for (const k in u) u2[k] = Math.round(u[k] * 0.5 * 10) / 10;
      const b = W.newArmy(S, f.id, far.i, u2, { light: 0, heavy: 0, galleon: 0 });
      b.q = 40;
    }
  };
  W.cdist = (a, b) => { const GR = TT.GRAPH; return Math.hypot(GR.nx[a.i] - GR.nx[b.i], GR.ny[a.i] - GR.ny[b.i]); };

  // 開始時の兵の構成（割合）
  W.startMix = function (f) {
    const c = f.cul;
    if (c === 'jp') return { inf: 0.62, gun: 0.14, cav: 0.1, elite: 0.14 };
    if (c === 'mn') return { inf: 0.05, gun: 0, cav: 0.75, elite: 0.2 };
    if (c === 'ca') return { inf: 0.25, gun: 0.05, cav: 0.55, elite: 0.15 };
    if (c === 'cn' || c === 'kr' || c === 'ry') return { inf: 0.6, gun: 0.15, cav: 0.15, elite: 0.1, artPer: 3 };
    if (c === 'in') return { inf: 0.45, gun: 0.08, cav: 0.35, elite: 0.12, artPer: 2, elePer: 6 };
    if (c === 'se' || c === 'ml') return { inf: 0.7, gun: 0.1, cav: 0.08, elite: 0.12, artPer: 1, elePer: 8 };
    if (c === 'is' || c === 'af') return { inf: 0.38, gun: 0.14, cav: 0.33, elite: 0.15, artPer: 4 };
    if (c === 'ru') return { inf: 0.35, gun: 0.15, cav: 0.38, elite: 0.12, artPer: 3 };
    return { inf: 0.45, gun: 0.25, cav: 0.17, elite: 0.13, artPer: 4 };
  };

  W.newArmy = function (S, fid, node, u, ships) {
    const id = 'a' + (S.nextId++);
    const a = { id, fac: fid, gen: null, u: Object.assign({ inf: 0, gun: 0, cav: 0, elite: 0, art: 0, ele: 0 }, u || {}), ships: Object.assign({ light: 0, heavy: 0, galleon: 0 }, ships || {}), q: 30, at: node, path: [], prog: 0, mode: 'hold', target: -1, auto: false, moved: 0, morale: 100, born: S.turn, hunger: 0 };
    S.armies[id] = a;
    return a;
  };

  // ---------- 関係 ----------
  W.rel = function (S, a, b) {
    const fa = S.factions[a];
    if (!fa) return null;
    let r = fa.rel[b];
    if (!r) { r = fa.rel[b] = { st: 'peace', t: 0, op: 0 }; const fb = S.factions[b]; if (fb) fb.rel[a] = r; }
    return r;
  };
  W.setRel = function (S, a, b, st, t, op) {
    const r = W.rel(S, a, b);
    r.st = st; r.t = t || 0;
    if (op !== undefined) r.op = op;
    S.factions[b].rel[a] = r;
    return r;
  };
  W.atWar = (S, a, b) => a !== b && W.rel(S, a, b).st === 'war';
  W.allied = (S, a, b) => a === b || W.rel(S, a, b).st === 'ally';
  // 宗主・臣従を含めた「同じ陣営」
  W.top = function (S, fid) { let f = S.factions[fid], k = 0; while (f && f.over && k++ < 5) f = S.factions[f.over]; return f ? f.id : fid; };
  W.sameBloc = (S, a, b) => a === b || W.top(S, a) === W.top(S, b);
  // 戦争相手か（宗主の戦争にも加わる）
  W.hostile = function (S, a, b) {
    if (W.sameBloc(S, a, b)) return false;
    if (W.atWar(S, a, b)) return true;
    const ta = W.top(S, a), tb = W.top(S, b);
    return ta !== a || tb !== b ? W.atWar(S, ta, tb) : false;
  };
  // 通過できるか（自分・同陣営・同盟・敵）
  W.passable = function (S, fid, owner) {
    return owner === fid || W.sameBloc(S, fid, owner) || W.allied(S, fid, owner) || W.hostile(S, fid, owner);
  };

  // ---------- 補助 ----------
  W.cityOf = (S, id) => S.cities[TT.GRAPH.index[id]];
  W.citiesOf = (S, fid) => S.cities.filter(c => c.owner === fid);
  W.armiesOf = (S, fid) => Object.values(S.armies).filter(a => a.fac === fid);
  W.armiesAt = (S, node) => Object.values(S.armies).filter(a => a.at === node && a.prog === 0);
  W.men = a => a.u.inf + a.u.gun + a.u.cav + a.u.elite; // 千人
  // 1つの軍が兵糧を続けられる大きさ（千人）。大将の統率が高いほど大軍を率いられる
  W.supplyCap = (S, a) => { const g = a.gen && S.people[a.gen]; return 50 + (g ? (g.L || 0) * 0.5 : 0); };
  W.cap = function (S, a, oceanOnly) {
    const f = S.factions[a.fac];
    let cap = 0;
    const plus = f && f.techs.suigun ? 100 : 0;
    const oceanHeavy = f && (f.techs.oceanic || f.techs.monsoon);
    const gen = a.gen && S.people[a.gen];
    const sail = gen && gen.t === 'sail';
    cap += a.ships.galleon * TT.SHIPS.galleon.cap;
    if (!oceanOnly || oceanHeavy || sail) cap += a.ships.heavy * (TT.SHIPS.heavy.cap + plus);
    if (!oceanOnly || sail) cap += a.ships.light * TT.SHIPS.light.cap;
    return cap / 1000;
  };
  W.shipCount = a => a.ships.light + a.ships.heavy + a.ships.galleon;
  W.canSail = (S, a) => W.shipCount(a) > 0 && W.cap(S, a) + 1e-9 >= W.men(a);
  W.canOcean = (S, a) => W.shipCount(a) > 0 && W.cap(S, a, true) + 1e-9 >= W.men(a) && W.cap(S, a, true) > 0;
  W.isCoastal = c => c.sea >= 0;
  W.hasB = (c, b) => c.slots.indexOf(b) >= 0;
  W.countB = (c, b) => c.slots.reduce((s, x) => s + (x === b ? 1 : 0), 0);
  W.sphereOf = c => (TT.CULTURES[c.cul] || TT.CULTURES.eu).sp;

  // 守備兵の上限（千人）
  W.garMax = function (S, c) {
    let g = c.pop * 0.09 + W.countB(c, 'castle') * 1.2 + W.countB(c, 'citadel') * 3;
    if (W.hasB(c, 'barracks')) g += 0.5;
    return Math.round(g * 10) / 10;
  };
  // 城防の上限
  W.wallMax = function (S, c) {
    const f = S.factions[c.owner];
    let w = c.wallBase + W.countB(c, 'castle') * 20 + W.countB(c, 'citadel') * 50;
    if (f && f.techs.starfort) w *= 1.25;
    const g = c.gov && S.people[c.gov];
    if (g && g.t === 'fort') w *= 1.4;
    return Math.round(w);
  };

  // 人の名前（勢力名・当主）
  W.rulerOf = (S, fid) => { const f = S.factions[fid]; return f && f.ruler ? S.people[f.ruler] : null; };
  // 実権者（幼い当主には後見）
  W.realOf = function (S, fid) {
    const f = S.factions[fid];
    if (!f) return null;
    const r = f.ruler && S.people[f.ruler];
    const g = f.regent && S.people[f.regent];
    if (g && g.alive && g.fac === fid && (!r || W.age(S, r) < 16 || r.flags.indexOf('c') >= 0 && W.age(S, r) < 18 || f.regentHold)) return g;
    return r;
  };
  W.age = (S, p) => W.year(S.turn) - p.born;

  // 統計（勢力ごと）
  W.updateStats = function (S) {
    for (const fid in S.factions) {
      const f = S.factions[fid];
      f.stat = { cities: 0, pop: 0, men: 0, gar: 0, ships: 0 };
    }
    for (const c of S.cities) {
      const st = S.factions[c.owner].stat;
      st.cities++; st.pop += c.pop; st.gar += c.gar;
    }
    for (const id in S.armies) {
      const a = S.armies[id];
      const st = S.factions[a.fac].stat;
      st.men += W.men(a); st.ships += W.shipCount(a);
    }
    for (const fid in S.factions) {
      const f = S.factions[fid];
      if (f.alive && f.stat.cities === 0) W.killFaction(S, f);
      f.stat.power = f.stat.men + f.stat.gar * 0.5;
    }
  };
  W.killFaction = function (S, f) {
    f.alive = false;
    for (const id in S.armies) if (S.armies[id].fac === f.id) delete S.armies[id];
    for (const fid in S.factions) { const g = S.factions[fid]; if (g.over === f.id) g.over = null; }
    S.routes = S.routes.filter(r => r.fac !== f.id);
  };

  // 城主の割り当て：城主のいない都市に、軍を率いていない家臣を置く
  W.assignGovernors = function (S) {
    for (const fid in S.factions) {
      const f = S.factions[fid];
      if (!f.alive) continue;
      const free = Object.values(S.people).filter(p => p.alive && p.fac === fid && W.year(S.turn) >= p.appear && !p.army && p.at === null);
      free.sort((a, b) => (b.A + b.L * 0.5) - (a.A + a.L * 0.5));
      const cs = W.citiesOf(S, fid).sort((a, b) => b.pop - a.pop);
      // 当主は本拠に
      const r = f.ruler && S.people[f.ruler];
      if (r && r.at === null && !r.army) { const cap = S.cities[f.cap]; if (cap && cap.owner === fid && !cap.gov) { cap.gov = r.id; r.at = cap.i; } }
      for (const c of cs) {
        if (c.gov) continue;
        const p = free.find(q => q.at === null && !q.army);
        if (!p) break;
        c.gov = p.id; p.at = c.i;
      }
    }
  };

  // ---------- 保存 ----------
  // 保存：一時的な控え（_で始まる項目）は捨て、関係は組ごとに一度だけ書く（ふつうの平和は書かない）
  W.save = function (S) {
    const rels = [];
    const seen = new Set();
    for (const a in S.factions) for (const b in S.factions[a].rel) {
      const r = S.factions[a].rel[b];
      if (seen.has(r)) continue;
      seen.add(r);
      if (r.st === 'peace' && !r.op && !r.t && !r.wt && r.ask === undefined) continue;
      rels.push([a, b, r]);
    }
    const txt = JSON.stringify(S, (k, v) => (k && k[0] === '_') || k === 'rel' || k === 'trail' ? undefined : v);
    const o = JSON.parse(txt);
    o.rels = rels;
    return JSON.stringify(o);
  };
  W.load = function (txt) {
    const S = JSON.parse(txt);
    W.buildGraph();
    for (const id in S.factions) S.factions[id].rel = S.factions[id].rel || {};
    if (S.rels) {
      for (const [a, b, r] of S.rels) { if (S.factions[a] && S.factions[b]) { S.factions[a].rel[b] = r; S.factions[b].rel[a] = r; } }
      delete S.rels;
    } else {
      // 古い形：関係は双方向で同じ物を指すように直す
      for (const a in S.factions) for (const b in S.factions[a].rel) S.factions[b] && (S.factions[b].rel[a] = S.factions[a].rel[b]);
    }
    return S;
  };

  // ログ
  W.log = function (S, txt, o) {
    S.log.push(Object.assign({ t: S.turn, txt }, o || {}));
    if (S.log.length > 400) S.log.splice(0, S.log.length - 400);
  };
})(typeof window !== 'undefined' ? window : globalThis);
