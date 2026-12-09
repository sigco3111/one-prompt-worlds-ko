// REALMFORGE III — GROWTH / ルール(街·交易·まわりの都市·脅威)
// 画面に依存しない. node でもブラウザでも同じに動く. 状態はただの JSON. 
(function (root) {
  'use strict';
  const D = root.RF3_DATA || require('./data.js');
  const W = root.RF3_WORLD || require('./world.js');
  const G = D.GOODS, T = D.TRADE;

  // ---- 乱数(状態に保存する) ----
  function rand(S) {
    S.rs = (S.rs + 0x6D2B79F5) >>> 0;
    let t = S.rs;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function pick(S, arr) { return arr[Math.floor(rand(S) * arr.length)]; }

  function ev(S, type, o) { const e = Object.assign({ type, t: S.t }, o || {}); S.ev.push(e); return e; }
  function cityDef(id) { return D.CITIES.find((c) => c.id === id); }
  function fmt(n) { return Math.floor(n + 1e-6); }

  // ---- 作成 ----
  function create(seed) {
    seed = (seed | 0) || 1;
    const S = {
      v: 1, seed, rs: (seed * 2654435761) >>> 0, t: 0, nid: 1,
      gold: 30, stock: { grain: 20, wood: 16 }, ever: { grain: 1, wood: 1 },
      b: [], castle: { stage: 0, prog: null },
      routes: [], ai: [], exp: null,
      cities: {}, threats: {}, knights: 0, ktrain: null,
      bridge: 'broken', bridgeT: 0,
      flags: {}, rank: 0, gifts: {}, dragon: null,
      st: { trips: 0, inN: 0, outN: 0, tolls: 0, robbed: 0, built: 0, upgrades: 0, projHelp: 0, aiTrips: 0 },
      food: { lackT: 0, acc: 0 }, short: {},
      aiT: 14, evT: 90, flowT: 0, acc: { made: {}, used: {} }, flow: { made: {}, used: {} },
      pop: 0, free: 0, jobs: 0,
      ev: []
    };
    for (const c of D.CITIES) {
      const C = { id: c.id, rev: c.id === 'dormund', met: false, lvl: 0, pop: c.pop, stock: {}, rate: {}, cap: {},
        wants: c.wants.slice(), pk: 0, pgot: {}, fr: 0, flv: 0, contrib: 0, event: null, trade: 0, traffic: 0, toll: 0, gift: null };
      for (const g in c.offers) { const o = c.offers[g]; C.rate[g] = o[0]; C.stock[g] = o[1]; C.cap[g] = o[2]; }
      S.cities[c.id] = C;
    }
    S.threats.troll = { id: 'troll', on: true, road: 'NE', s: W.PASS_S };
    // はじめの村: 小屋3つ·畑3つ·きこり小屋
    const start = [['house', 2, -2], ['house', -2, 2], ['house', 2, 2]];
    for (const [ty, i, j] of start) addBuilding(S, ty, i, j, true);
    for (const h of S.b) { h.res = 2; }
    const fields = candidateCells(S, 1, 1).filter((c) => W.riverAdj(c.i, c.j))
      .sort((a, b) => dist2(a) - dist2(b)).slice(0, 3);
    for (const c of fields) addBuilding(S, 'field', c.i, c.j, true);
    const wc = candidateCells(S, 1, 1).map((c) => ({ c, n: W.treesNear(c.i, c.j, 1, 1, 2.5) }))
      .filter((o) => o.n >= 5).sort((a, b) => dist2(a.c) - dist2(b.c))[0];
    if (wc) addBuilding(S, 'woodcut', wc.c.i, wc.c.j, true);
    recount(S);
    return S;
  }
  // 旗には「起きた日」を入れる. 0日目でも「起きた」とわかるよう, 0 にはしない
  function stamp(S) { return Math.max(0.01, S.t); }
  function dist2(c) { const x = c.i + 0.5 - W.PLAZA.x, z = c.j + 0.5 - W.PLAZA.z; return x * x + z * z; }
  function candidateCells(S, w, h) {
    const out = [];
    for (let i = W.GRID.i0; i <= W.GRID.i1; i++) for (let j = W.GRID.j0; j <= W.GRID.j1; j++) {
      if (footprintFree(S, i, j, w, h)) out.push({ i, j });
    }
    return out;
  }

  // ---- 占有 ----
  function occ(S) {
    if (!S._occ) {
      Object.defineProperty(S, '_occ', { value: {}, enumerable: false, writable: true });
      for (const b of S.b) occAdd(S, b);
    }
    return S._occ;
  }
  function occAdd(S, b) { const o = occ(S); for (let a = 0; a < b.w; a++) for (let c = 0; c < b.h; c++) o[W.key(b.i + a, b.j + c)] = b.id; }
  function occDel(S, b) { const o = occ(S); for (let a = 0; a < b.w; a++) for (let c = 0; c < b.h; c++) delete o[W.key(b.i + a, b.j + c)]; }
  function footprintFree(S, i, j, w, h) {
    const o = occ(S);
    for (let a = 0; a < w; a++) for (let c = 0; c < h; c++) {
      if (W.cell(i + a, j + c) !== 'land') return false;
      if (o[W.key(i + a, j + c)]) return false;
    }
    return true;
  }
  // 置けない理由(はじめに見つかったもの)
  const CELL_WHY = { tree: '숲속', river: '강 위', street: '길 위', bridge: '길 위', plaza: '광장', hill: '성의 언덕', out: '거리 밖' };
  function placeWhy(S, i, j, w, h) {
    const o = occ(S);
    let why = '';
    for (let a = 0; a < w && !why; a++) for (let c = 0; c < h && !why; c++) {
      const k = W.cell(i + a, j + c);
      if (k !== 'land') why = (CELL_WHY[k] || '여기') + '에는 지을 수 없다';
      else if (o[W.key(i + a, j + c)]) why = '다른 건물이 있다';
    }
    if (!why) return '';
    return why + (w * h > 1 ? '(' + w + '×' + h + '칸의 빈 터가 필요)' : '');
  }
  function at(S, i, j) { const id = occ(S)[W.key(i, j)]; return id ? S.b.find((b) => b.id === id) : null; }

  function addBuilding(S, type, i, j, done) {
    const B = D.B[type];
    const b = { id: S.nid++, type, i, j, w: B.w, h: B.h, done: !!done, prog: done ? B.days : 0, staff: 0, eff: 0, why: '' };
    if (type === 'house') { b.lvl = 1; b.res = 0; b.acc = 0; b.upT = 0; b.lack = 0; }
    S.b.push(b); occAdd(S, b);
    return b;
  }

  // ---- 数え上げ ----
  function count(S, type, onlyDone) { let n = 0; for (const b of S.b) if (b.type === type && (!onlyDone || b.done)) n++; return n; }
  function has(S, type) { return S.b.some((b) => b.type === type && b.done); }
  function center(b) { return { x: b.i + b.w / 2, z: b.j + b.h / 2 }; }
  function inRangeOf(S, b, type) {
    const r = D.B[type].radius, c = center(b);
    for (const o of S.b) {
      if (o.type !== type || !o.done) continue;
      const oc = center(o);
      if (Math.hypot(oc.x - c.x, oc.z - c.z) <= r + 0.01) return true;
    }
    return false;
  }
  const DECO_CAP = { flowers: 1, fountain: 1, statue: 2 };
  function houseCap(S, b) {
    let cap = D.HOUSE[b.lvl].cap;
    if (S.b.some((o) => o.type === 'garden' && o.done) && inRangeOf(S, b, 'garden')) cap += 2;
    for (const t in DECO_CAP) if (has(S, t) && inRangeOf(S, b, t)) cap += DECO_CAP[t];
    return cap;
  }
  function caravans(S) {
    return 1 + (has(S, 'market') ? 1 : 0) + count(S, 'inn', true) + (has(S, 'guild') ? 1 : 0);
  }
  function recount(S) {
    let p = 0;
    for (const b of S.b) if (b.type === 'house') p += b.res;
    S.pop = p;
  }

  // ---- 費用 ----
  function cost(S, type) {
    const c = Object.assign({}, D.B[type].cost);
    return discount(S, c);
  }
  function discount(S, c) {
    c = Object.assign({}, c);
    if (c.stone && has(S, 'mason')) c.stone = Math.ceil(c.stone * 0.8);
    return c;
  }
  function canPay(S, c) {
    for (const g in c) {
      if (g === 'gold') { if (S.gold + 1e-6 < c[g]) return false; }
      else if ((S.stock[g] || 0) + 1e-6 < c[g]) return false;
    }
    return true;
  }
  function missing(S, c) {
    const m = {};
    for (const g in c) {
      const have = g === 'gold' ? S.gold : (S.stock[g] || 0);
      if (have + 1e-6 < c[g]) m[g] = Math.ceil(c[g] - have);
    }
    return m;
  }
  function pay(S, c) {
    for (const g in c) {
      if (g === 'gold') S.gold -= c[g];
      else { S.stock[g] -= c[g]; addFlow(S, 'used', g, c[g], 'build'); }
    }
  }
  function gain(S, g, n) {
    if (g === 'gold') { S.gold += n; return; }
    S.stock[g] = Math.min(D.STORE, (S.stock[g] || 0) + n);
    if (n > 0 && !S.ever[g]) { S.ever[g] = 1; ev(S, 'newGood', { g }); }
  }
  // cat: 何のためか(build 建てる·城/work 仕事場/live 暮らし/trade 交易). 上の帯の品の説明に出す
  function addFlow(S, kind, g, n, cat) {
    S.acc[kind][g] = (S.acc[kind][g] || 0) + n;
    if (!cat) return;
    const k = kind + 'C';
    const o = (S.acc[k] = S.acc[k] || {});
    const q = (o[g] = o[g] || {});
    q[cat] = (q[cat] || 0) + n;
  }

  // ---- 建物の札の状態 ----
  function cardState(S, type) {
    const B = D.B[type];
    const st = { known: true, open: true, why: '' };
    const mk = S.flags.market;
    if (B.gift) {
      st.known = !!S.gifts[type];
      st.open = st.known;
      return st;
    }
    switch (type) {
      case 'bakery': case 'weaver': case 'tower': case 'inn': case 'flowers':
        st.known = !!mk; break;
      case 'fountain':
        st.known = !!mk; st.open = S.rank >= 2;
        if (!st.open) st.why = '거리가 「읍」 단계가 되면 지을 수 있다';
        break;
      case 'statue':
        st.known = !!mk; st.open = S.rank >= 3;
        if (!st.open) st.why = '거리가 「도시」 단계가 되면 지을 수 있다';
        break;
      case 'smithy':
        st.known = !!mk; st.open = !!S.ever.iron;
        if (!st.open) st.why = '철이 필요(도르문드의 「깊은 갱도」가 생기면 철이 나온다)';
        break;
      case 'chapel':
        st.known = !!mk; st.open = !!S.ever.glass;
        if (!st.open) st.why = '유리가 필요(동쪽 협곡 너머, 바닷가 마을의 물건)';
        break;
      case 'hall':
        st.known = !!mk; st.open = S.castle.stage >= 1 && !!S.ever.horse;
        if (!st.open) {
          const a = [];
          if (S.castle.stage < 1) a.push('언덕 위의 「감시탑」');
          if (!S.ever.horse) a.push('말(하든의 「대목장」이 생기면 나온다)');
          st.why = '필요: ' + a.join(', ');
        }
        break;
    }
    return st;
  }

  // 置けるか
  function canPlace(S, type, i, j) {
    const B = D.B[type];
    const cs = cardState(S, type);
    if (!cs.known || !cs.open) return { ok: false, why: cs.why || '아직 지을 수 없다' };
    if (B.max && count(S, type) >= B.max) return { ok: false, why: '더는 지을 수 없다(최대 ' + B.max + '개)' };
    if (!footprintFree(S, i, j, B.w, B.h)) return { ok: false, why: placeWhy(S, i, j, B.w, B.h) || '여기에는 지을 수 없다', spot: true };
    if (type === 'woodcut' && W.treesNear(i, j, 1, 1, 2.5) < 1) return { ok: false, why: '근처에 나무가 없다', spot: true };
    const c = cost(S, type);
    if (!canPay(S, c)) return { ok: false, why: '부족: ' + costText(missing(S, c)), lack: missing(S, c) };
    return { ok: true };
  }
  function costText(c) {
    const a = [];
    for (const g in c) a.push(G[g].name + ' ' + c[g]);
    return a.join('·');
  }

  function place(S, type, i, j) {
    const chk = canPlace(S, type, i, j);
    if (!chk.ok) return chk;
    pay(S, cost(S, type));
    const b = addBuilding(S, type, i, j, false);
    if (D.B[type].gift) S.gifts[type] = 'placed';
    ev(S, 'place', { id: b.id, bt: type });
    return { ok: true, b };
  }
  function demolish(S, id) {
    const b = S.b.find((o) => o.id === id);
    if (!b) return false;
    if (S.b.filter((o) => o.type === 'house').length <= 1 && b.type === 'house') return false;
    occDel(S, b);
    S.b.splice(S.b.indexOf(b), 1);
    if (D.B[b.type].gift && S.gifts[b.type] === 'placed') S.gifts[b.type] = 'ready';
    // 建設中なら費用の半分を戻す
    if (!b.done) { const c = cost(S, b.type); for (const g in c) gain(S, g, Math.floor(c[g] / 2)); }
    recount(S);
    ev(S, 'demolish', { id, bt: b.type });
    return true;
  }

  // 置く前の見通し(画面に出す)
  function preview(S, type, i, j) {
    const B = D.B[type];
    const p = { lines: [] };
    const fake = { i, j, w: B.w, h: B.h, type, done: true, lvl: 1 };
    if (type === 'field') {
      let m = W.riverAdj(i, j) ? 1.5 : 1;
      if (has(S, 'windmill') && inRangeOf(S, fake, 'windmill')) m *= 1.4;
      p.rate = D.B.field.prod.grain * m;
      p.lines.push({ ok: m > 1, t: '밀 ' + p.rate.toFixed(2) + '/일' + (W.riverAdj(i, j) ? '(강가 ×1.5)' : '(강에서 멀다)') });
    } else if (type === 'woodcut') {
      const n = W.treesNear(i, j, 1, 1, 2.5);
      const f = Math.min(1.2, n / 7);
      p.rate = 0.55 * f;
      p.lines.push({ ok: f >= 0.8, t: '효율 ' + Math.round(f * 100) + '%(근처 나무 ' + n + '그루)' });
    } else if (type === 'house') {
      p.lines.push({ ok: inRangeOf(S, fake, 'market'), t: has(S, 'market') ? (inRangeOf(S, fake, 'market') ? '시장 근처' : '시장에서 멀다') : '시장이 아직 없다' });
      if (has(S, 'chapel')) p.lines.push({ ok: inRangeOf(S, fake, 'chapel'), t: inRangeOf(S, fake, 'chapel') ? '예배당 근처' : '예배당에서 멀다' });
      if (has(S, 'garden') && inRangeOf(S, fake, 'garden')) p.lines.push({ ok: true, t: '숲의 정원 근처(+2명)' });
      for (const t in DECO_CAP) if (has(S, t) && inRangeOf(S, fake, t)) p.lines.push({ ok: true, t: D.B[t].name + ' 근처(+' + DECO_CAP[t] + '명)' });
    } else if (B.radius) {
      // 範囲に入る家·畑を数える
      const c = { x: i + B.w / 2, z: j + B.h / 2 };
      let n = 0;
      const tgt = type === 'windmill' ? 'field' : 'house';
      for (const o of S.b) {
        if (o.type !== tgt) continue;
        const oc = center(o);
        if (Math.hypot(oc.x - c.x, oc.z - c.z) <= B.radius + 0.01) n++;
      }
      p.cover = n;
      p.lines.push({ ok: n > 0, t: '범위 안의 ' + (tgt === 'field' ? '밭' : '집') + ': ' + n });
    }
    return p;
  }

  // ---- 働き手 ----
  const PRIO = { field: 0, woodcut: 1, bakery: 2, weaver: 2, smithy: 2 };
  function assignStaff(S) {
    let free = S.pop, jobs = 0;
    const list = S.b.filter((b) => b.done && D.B[b.type].jobs);
    list.sort((a, b) => (PRIO[a.type] - PRIO[b.type]) || (a.id - b.id));
    for (const b of list) {
      const need = D.B[b.type].jobs;
      jobs += need;
      const got = Math.max(0, Math.min(need, free));
      b.staff = got / need;
      free -= got;
    }
    S.free = free; S.jobs = jobs;
  }

  // ---- 生産 ----
  function bonus(S, b) {
    if (b.type === 'field') {
      let m = W.riverAdj(b.i, b.j) ? 1.5 : 1;
      if (has(S, 'windmill') && inRangeOf(S, b, 'windmill')) m *= 1.4;
      return m;
    }
    if (b.type === 'woodcut') return Math.min(1.2, W.treesNear(b.i, b.j, 1, 1, 2.5) / 7);
    return 1;
  }
  function produce(S, dt) {
    for (const b of S.b) {
      if (!b.done) continue;
      const B = D.B[b.type];
      if (!B.prod) continue;
      b.why = '';
      if (b.fire > 0) { b.fire -= dt; b.eff = 0; b.why = '용에게 불탔다(앞으로 ' + Math.ceil(b.fire) + '일)'; continue; }
      let e = b.staff * bonus(S, b);
      if (b.staff < 1) b.why = b.staff <= 0 ? '일꾼이 없다' : '일꾼이 부족하다';
      for (const g in B.prod) if ((S.stock[g] || 0) >= D.STORE - 1e-6) e = 0;
      if (B.use && e > 0) {
        for (const g in B.use) {
          const want = B.use[g] * e * dt;
          let have = S.stock[g] || 0;
          if (b.type === 'bakery' && g === 'grain') have = Math.max(0, have - 6); // 食べる分は残す
          if (have < want) {
            const f = want > 0 ? have / want : 0;
            e *= f;
            b.why = G[g].name + ' 부족' + (b.type === 'bakery' && g === 'grain' ? '(먹을 몫은 남겨 둔다)' : '');
          }
        }
        for (const g in B.use) { const n = B.use[g] * e * dt; S.stock[g] -= n; addFlow(S, 'used', g, n, 'work'); }
      }
      for (const g in B.prod) if ((S.stock[g] || 0) >= D.STORE - 1e-6) { e = 0; b.why = '창고가 가득 참(' + G[g].name + ' ' + D.STORE + ')'; }
      b.eff = e;
      for (const g in B.prod) { const n = B.prod[g] * e * dt; gain(S, g, n); addFlow(S, 'made', g, n, 'work'); }
    }
  }
  function rateOf(S, b) {
    const B = D.B[b.type];
    if (!B.prod) return null;
    const o = {};
    for (const g in B.prod) o[g] = B.prod[g] * (b.eff || 0);
    return o;
  }

  // ---- 暮らし ----
  function live(S, dt) {
    // 建て替え·もどりは一軒ずつ(街じゅうが一度に変わって, 品の使い方が跳ねないように)
    S.upCd = Math.max(0, (S.upCd || 0) - dt);
    S.downCd = Math.max(0, (S.downCd || 0) - dt);
    const lv = [0, 0, 0, 0, 0];
    for (const b of S.b) if (b.type === 'house') lv[b.lvl] += b.res;
    const need = {
      grain: S.pop * D.EAT.grain,
      bread: (lv[2] + lv[3] + lv[4]) * D.EAT.bread,
      cloth: (lv[3] + lv[4]) * D.EAT.cloth,
      tools: lv[4] * D.EAT.tools
    };
    for (const g in need) {
      const n = need[g] * dt;
      if (n <= 0) { S.short[g] = false; continue; }
      const have = S.stock[g] || 0;
      if (have >= n) { S.stock[g] = have - n; S.short[g] = false; addFlow(S, 'used', g, n, 'live'); }
      else { S.stock[g] = 0; S.short[g] = true; addFlow(S, 'used', g, have, 'live'); }
    }
    // 食べもの
    if (S.short.grain) S.food.lackT += dt; else S.food.lackT = Math.max(0, S.food.lackT - dt * 2);
    const hungry = S.food.lackT > 0.5;
    if (S.food.lackT > 8) {
      S.food.acc += dt / 3;
      while (S.food.acc >= 1) {
        S.food.acc -= 1;
        const h = S.b.filter((b) => b.type === 'house' && b.res > 0).sort((a, b) => b.res - a.res)[0];
        if (h) { h.res--; ev(S, 'leave', { id: h.id }); }
      }
    } else S.food.acc = 0;
    const mk = has(S, 'market'), ch = has(S, 'chapel');
    let tax = 0;
    for (const b of S.b) {
      if (b.type !== 'house' || !b.done) continue;
      const cap = houseCap(S, b);
      // 移り住む
      if (b.res < cap && !hungry && (S.stock.grain || 0) > 1) {
        b.acc += dt / 2.5;
        if (b.acc >= 1) { b.acc -= 1; b.res++; ev(S, 'arrive', { id: b.id }); }
      } else b.acc = 0;
      if (b.res > cap) b.res = cap;
      // 暮らしの品が足りているか
      const H = D.HOUSE[b.lvl];
      let lacking = '';
      if (b.lvl >= 2) {
        for (const g of H.need) if (S.short[g] || (S.stock[g] || 0) <= 0) { lacking = G[g].name + ' 부족'; break; }
        if (!lacking) for (const r of H.range) if (!inRangeOf(S, b, r)) { lacking = D.B[r].name + ' 멀다'; break; }
        if (!lacking && H.castle && S.castle.stage < H.castle) lacking = '성벽이 없다';
      }
      b.why = lacking;
      if (lacking) {
        b.lack = Math.min(25, b.lack + dt);
        if (b.lack >= 25 && S.downCd <= 0) {
          S.downCd = 2;
          b.lvl--; b.lack = 0; b.upT = 0;
          if (b.res > houseCap(S, b)) b.res = houseCap(S, b);
          ev(S, 'down', { id: b.id, lvl: b.lvl });
        }
      } else b.lack = Math.max(0, b.lack - dt * 2);
      // 建て替え
      if (b.lvl < 4 && !lacking) {
        const N = D.HOUSE[b.lvl + 1];
        let ok = true, wait = '';
        for (const r of N.range) if (!inRangeOf(S, b, r)) { ok = false; wait = D.B[r].name + ' 근처라면'; break; }
        if (ok) for (const g of N.need) if ((S.stock[g] || 0) < 2) { ok = false; wait = G[g].name + ' 있으면'; break; }
        if (ok && N.castle && S.castle.stage < N.castle) { ok = false; wait = '성벽이 있으면'; }
        if (ok && b.res < D.HOUSE[b.lvl].cap) { ok = false; wait = '사람이 모이면'; }
        b.next = ok ? '' : wait;
        if (ok) {
          b.upT += dt;
          const c = discount(S, N.up);
          if (b.upT >= 4 && S.upCd <= 0) {
            if (canPay(S, c)) {
              S.upCd = 0.6;
              pay(S, c); b.lvl++; b.upT = 0; S.st.upgrades++;
              ev(S, 'upgrade', { id: b.id, lvl: b.lvl });
            } else b.next = costText(missing(S, c)) + ' 있으면';
          }
        } else b.upT = 0;
      } else b.next = '';
      tax += b.res * D.HOUSE[b.lvl].tax;
    }
    S.gold += tax * dt;
    S.taxRate = tax;
    // 家がどこも満員のまま何日たったか(望みの一覧で「家を建てよう」を強めるのに使う)
    let room = 0, hs = 0;
    for (const b of S.b) if (b.type === 'house' && b.done) { hs++; room += Math.max(0, houseCap(S, b) - b.res); }
    const rising = S.b.some((b) => b.type === 'house' && !b.done);
    S.fullT = hs && room <= 1 && !rising ? (S.fullT || 0) + dt : 0;
  }

  // ---- 交易 ----
  // 交易で送るときに, 街に残す量(暮らしとパン屋の数日分)
  function reserve(S, g) {
    const lv = [0, 0, 0, 0, 0];
    for (const b of S.b) if (b.type === 'house') lv[b.lvl] += b.res;
    if (g === 'grain') return 6 + S.pop * D.EAT.grain * 4 + count(S, 'bakery', true) * D.B.bakery.use.grain * 3;
    if (g === 'bread') return 3 + (lv[2] + lv[3] + lv[4]) * D.EAT.bread * 6;
    if (g === 'cloth') return lv[3] + lv[4] ? 3 + (lv[3] + lv[4]) * D.EAT.cloth * 8 : 0;
    if (g === 'tools') return lv[4] ? 3 + lv[4] * D.EAT.tools * 8 : 0;
    return 0;
  }
  function roadOf(cid) { return cityDef(cid).road; }
  function reachable(S, cid) {
    const c = S.cities[cid];
    if (!c.rev) return false;
    if (cid === 'celes' && S.bridge !== 'fixed') return false;
    if (cid === 'astra' && S.threats.troll.on) return false;
    return true;
  }
  function curProj(S, c) {
    const def = cityDef(c.id);
    return c.pk < def.proj.length ? def.proj[c.pk] : null;
  }
  function projLeft(S, c, g) {
    const p = curProj(S, c);
    if (!p || !p.need[g]) return 0;
    return Math.max(0, p.need[g] - (c.pgot[g] || 0));
  }
  function wantMul(S, c, g) {
    if (g === 'gold') return T.goldMul;
    let m = 0;
    if (projLeft(S, c, g) > 0) m = T.projMul;
    else if (c.wants.includes(g)) m = (c.stock[g] || 0) > T.fullAt ? T.fullMul : T.wantMul;
    if (m > 0 && c.event && c.event.type === 'rush' && c.event.g === g) m *= T.rushMul;
    return m;
  }
  function wantList(S, c) {
    const out = [];
    const p = curProj(S, c);
    if (p) for (const g in p.need) if (projLeft(S, c, g) > 0) out.push(g);
    for (const g of c.wants) if (!out.includes(g)) out.push(g);
    return out;
  }
  function sellMul(S, c, g) {
    let m = 1;
    if (c.flv >= 2) m *= 0.9;
    if (c.event && c.event.type === 'bounty' && c.event.g === g) m *= 0.7;
    if (has(S, 'guild')) m /= 1.2;
    return m;
  }
  // 1往復の見込み
  function quote(S, cid, send, recv, nOverride) {
    const c = S.cities[cid];
    const L = W.roadLen(roadOf(cid));
    const days = 2 * L / T.speed + T.tradeDays;
    const wm = wantMul(S, c, send);
    let n = nOverride != null ? nOverride : (send === 'gold' ? Math.min(T.goldCap, fmt(S.gold)) : Math.min(T.cap, fmt(S.stock[send] || 0)));
    const full = send === 'gold' ? T.goldCap : T.cap;
    if (nOverride == null && n < full) n = full; // 見込みは満載で出す
    if (wm <= 0) return { ok: false, why: '이 물품은 원하지 않는다', days };
    const valuePer = G[send].base * wm;
    const price = G[recv].base * sellMul(S, c, recv);
    let recvN = Math.floor(n * valuePer / price + 1e-6);
    const lim = Math.min(fmt(c.stock[recv] || 0), T.cap * T.recvCapMul);
    let used = n;
    if (recvN > lim) { recvN = lim; used = Math.min(n, Math.ceil(recvN * price / valuePer - 1e-6)); }
    return { ok: true, sendN: used, recvN, days, wm, stockLimited: lim < Math.floor(n * valuePer / price + 1e-6) };
  }
  function canOpenRoute(S, cid) {
    if (!reachable(S, cid)) return { ok: false, why: '아직 갈 수 없다' };
    if (S.routes.length >= caravans(S)) return { ok: false, why: '비어 있는 상단이 없다(시장·대상 여관으로 늘어난다)' };
    return { ok: true };
  }
  function openRoute(S, cid, send, recv) {
    const chk = canOpenRoute(S, cid);
    if (!chk.ok) return chk;
    const c = S.cities[cid];
    if (!(recv in c.rate)) return { ok: false, why: '그 물품은 내놓지 않는다' };
    if (send !== 'gold' && wantMul(S, c, send) <= 0) return { ok: false, why: '그 물품은 원하지 않는다' };
    const r = { id: S.nid++, city: cid, send, recv, st: 'load', s: 0, cargo: null, back: null, t: 0, wait: 0, note: '', trips: 0, robbed: false };
    S.routes.push(r);
    if (!c.met) {
      c.met = true; c.flv = 1;
      S.flags['met_' + cid] = stamp(S);
      ev(S, 'met', { city: cid });
    }
    if (!S.flags.routeOpened) S.flags.routeOpened = stamp(S);
    ev(S, 'routeOpen', { id: r.id, city: cid });
    return { ok: true, r };
  }
  function setRoute(S, id, send, recv) {
    const r = S.routes.find((o) => o.id === id);
    if (!r) return false;
    r.send = send; r.recv = recv;
    return true;
  }
  function closeRoute(S, id) {
    const r = S.routes.find((o) => o.id === id);
    if (!r) return false;
    // 荷はそのまま街に戻る(やめた時点で帰り道を歩く扱いにはしない)
    if (r.cargo && r.st !== 'load') gain(S, r.cargo.g, r.cargo.n);
    if (r.back) gain(S, r.back.g, r.back.n);
    S.routes.splice(S.routes.indexOf(r), 1);
    ev(S, 'routeClose', { id });
    return true;
  }

  function banditAt(S, road) {
    const b = S.threats.bandit;
    if (!b || !b.on || b.road !== road) return null;
    return b;
  }
  function tickRoutes(S, dt) {
    for (const r of S.routes) {
      const road = roadOf(r.city);
      const L = W.roadLen(road);
      const c = S.cities[r.city];
      if (r.st === 'load') {
        const full = r.send === 'gold' ? T.goldCap : T.cap;
        const keep = r.send === 'gold' ? 0 : reserve(S, r.send);
        const have = r.send === 'gold' ? fmt(S.gold) : fmt(Math.max(0, (S.stock[r.send] || 0) - keep));
        if (r.send !== 'gold' && wantMul(S, c, r.send) <= 0) { r.note = cityDef(c.id).name + ' 더는 ' + G[r.send].name + ' 원하지 않음'; r.wait += dt; continue; }
        const n = Math.min(full, have);
        if (n >= full || (r.wait > 5 && n >= 3)) {
          if (r.send === 'gold') S.gold -= n; else { S.stock[r.send] -= n; addFlow(S, 'used', r.send, n, 'trade'); }
          r.cargo = { g: r.send, n }; r.st = 'out'; r.s = 0; r.wait = 0; r.note = ''; r.robbed = false;
          S.st.outN += n;
          ev(S, 'depart', { id: r.id, city: r.city, g: r.send, n });
        } else {
          r.wait += dt;
          r.note = G[r.send].name + ' 쌓이기를 기다리는 중(' + have + '/' + full + (keep ? '·생활용 ' + Math.ceil(keep) + '은 남김' : '') + ')' +
            (n >= 3 ? '. 다 모이지 않아도, 조금 기다리면 있는 만큼만 들고 출발' : '. ' + G[r.send].name + ' 생산을 늘리거나, 다른 물품을 보내는 상단으로 바꾸자');
        }
      } else if (r.st === 'out') {
        const s0 = r.s;
        r.s += T.speed * dt;
        const bd = banditAt(S, road);
        if (bd && !r.robbed && s0 < bd.s && r.s >= bd.s && r.cargo) {
          const lost = Math.ceil(r.cargo.n / 2);
          r.cargo.n -= lost; r.robbed = true; S.st.robbed += lost;
          ev(S, 'robbed', { id: r.id, g: r.cargo.g, n: lost, road });
        }
        if (r.s >= L) { r.s = L; r.st = 'trade'; r.t = T.tradeDays; exchange(S, r); }
      } else if (r.st === 'trade') {
        r.t -= dt;
        if (r.t <= 0) { r.st = 'back'; r.robbed = false; }
      } else if (r.st === 'back') {
        const s0 = r.s;
        r.s -= T.speed * dt;
        const bd = banditAt(S, road);
        if (bd && !r.robbed && s0 > bd.s && r.s <= bd.s && r.back && r.back.n > 0) {
          const lost = Math.ceil(r.back.n / 2);
          r.back.n -= lost; r.robbed = true; S.st.robbed += lost;
          ev(S, 'robbed', { id: r.id, g: r.back.g, n: lost, road });
        }
        if (r.s <= 0) {
          r.s = 0; r.st = 'load';
          const got = r.back;
          if (got && got.n > 0) { gain(S, got.g, got.n); S.st.inN += got.n; if (got.g !== 'gold') addFlow(S, 'made', got.g, got.n, 'trade'); }
          if (got && got.left && got.left.n > 0) { gain(S, got.left.g, got.left.n); if (got.left.g !== 'gold') addFlow(S, 'made', got.left.g, got.left.n, 'trade'); }
          r.trips++; S.st.trips++;
          ev(S, 'arrive', { id: r.id, city: r.city, g: got ? got.g : null, n: got ? got.n : 0, home: true });
          r.back = null; r.cargo = null;
        }
      }
    }
  }
  function exchange(S, r) {
    const c = S.cities[r.city];
    const send = r.cargo.g, n = r.cargo.n;
    const q = quote(S, r.city, send, r.recv, n);
    if (!q.ok || q.recvN <= 0) {
      r.back = { g: send, n, left: null };
      r.note = !q.ok ? cityDef(c.id).name + ' ' + G[send].name + ' 원하지 않았다' : cityDef(c.id).name + ' ' + G[r.recv].name + ' 재고가 없었다';
      ev(S, 'tradeFail', { id: r.id, city: r.city, why: r.note });
      return;
    }
    const used = q.sendN;
    deliver(S, c, send, used, true);
    c.stock[r.recv] -= q.recvN;
    c.trade += used * G[send].base;
    r.back = { g: r.recv, n: q.recvN, left: { g: send, n: n - used } };
    r.cargo = null;
    ev(S, 'trade', { id: r.id, city: r.city, g: send, n: used, rg: r.recv, rn: q.recvN });
  }
  function addFriend(S, c, pts) {
    c.fr += pts;
    const before = c.flv;
    let lv = 1;
    for (let k = 1; k < D.FRIEND.length; k++) if (c.fr >= D.FRIEND[k].pts) lv = k;
    if (!c.met) return;
    c.flv = Math.max(c.flv, lv);
    if (c.flv > before) {
      ev(S, 'friend', { city: c.id, lv: c.flv });
      if (c.flv >= 2 && !S.gifts[cityDef(c.id).gift]) {
        S.gifts[cityDef(c.id).gift] = 'ready';
        ev(S, 'gift', { city: c.id, bt: cityDef(c.id).gift });
      }
    }
  }
  function deliver(S, c, g, n, mine) {
    if (g === 'gold') { if (mine) addFriend(S, c, 1); return; }
    const left = projLeft(S, c, g);
    const toP = Math.min(left, n);
    if (toP > 0) {
      c.pgot[g] = (c.pgot[g] || 0) + toP;
      if (mine) { c.contrib += toP; S.st.projHelp += toP; }
    }
    c.stock[g] = (c.stock[g] || 0) + (n - toP);
    if (mine) addFriend(S, c, toP * 0.25 + (c.wants.includes(g) || toP > 0 ? 2 : 1));
    checkProj(S, c, mine);
  }
  function checkProj(S, c, mine) {
    const p = curProj(S, c);
    if (!p) return;
    for (const g in p.need) if ((c.pgot[g] || 0) + 1e-6 < p.need[g]) return;
    const e = p.effect;
    if (e.addOffer) for (const g in e.addOffer) { const o = e.addOffer[g]; c.rate[g] = o[0]; c.stock[g] = (c.stock[g] || 0) + o[1]; c.cap[g] = o[2]; }
    if (e.mul) for (const g in e.mul) { c.rate[g] *= e.mul[g]; c.cap[g] = Math.round(c.cap[g] * 1.3); }
    if (e.wants) c.wants = e.wants.slice();
    if (e.traffic) c.traffic += e.traffic;
    if (e.toll) c.toll += e.toll;
    c.lvl++; c.pk++; c.pgot = {};
    const helped = c.contrib > 0;
    ev(S, 'proj', { city: c.id, name: p.name, gives: p.gives, helped });
    if (helped && c.met) addFriend(S, c, 8);
  }

  // ---- まわりの都市 ----
  function tickCities(S, dt) {
    for (const id in S.cities) {
      const c = S.cities[id];
      for (const g in c.rate) c.stock[g] = Math.min(c.cap[g], (c.stock[g] || 0) + c.rate[g] * dt);
      for (const g of c.wants) if (!(g in c.rate)) c.stock[g] = Math.max(0, (c.stock[g] || 0) - 0.12 * dt);
      // じぶんたちでも少しずつ普請を進める
      const p = curProj(S, c);
      if (p) {
        for (const g in p.need) c.pgot[g] = Math.min(p.need[g], (c.pgot[g] || 0) + 0.035 * dt);
        checkProj(S, c, false);
      }
      const def = cityDef(id);
      const target = def.pop + c.lvl * 22 + Math.min(30, c.trade * 0.02);
      c.pop += (target - c.pop) * Math.min(1, 0.03 * dt);
      if (c.event && S.t >= c.event.until) { ev(S, 'cityEventEnd', { city: id }); c.event = null; }
    }
    // 都市のできごと
    S.evT -= dt;
    if (S.evT <= 0) {
      S.evT = 65 + rand(S) * 40;
      const cands = Object.values(S.cities).filter((c) => c.met && reachable(S, c.id) && !c.event);
      if (cands.length) {
        const c = pick(S, cands);
        if (rand(S) < 0.6) {
          const ws = wantList(S, c).filter((g) => S.ever[g]);
          const g = ws.length ? pick(S, ws) : pick(S, wantList(S, c));
          c.event = { type: 'rush', g, until: S.t + 40 };
        } else {
          const gs = Object.keys(c.rate);
          const g = pick(S, gs);
          c.stock[g] = (c.stock[g] || 0) + 20;
          c.event = { type: 'bounty', g, until: S.t + 40 };
        }
        ev(S, 'cityEvent', { city: c.id, kind: c.event.type, g: c.event.g });
      }
    }
  }

  // ---- 旅の商人(都市どうしの隊商·街を通る) ----
  function aiInterval(S) {
    let lv = 0, tr = 0, n = 0;
    for (const id in S.cities) { const c = S.cities[id]; if (reachable(S, id)) { n++; lv += c.lvl; tr += c.traffic; } }
    return Math.max(5, 26 / (1 + 0.25 * Math.max(0, n - 1) + 0.15 * lv + 0.35 * tr));
  }
  function toll(S) {
    let t = 2 + count(S, 'market', true) - 1;
    for (const id in S.cities) t += S.cities[id].toll;
    return t;
  }
  function tickAI(S, dt) {
    if (!has(S, 'market')) return;
    S.aiT -= dt;
    if (S.aiT <= 0) {
      S.aiT = aiInterval(S);
      const ids = Object.keys(S.cities).filter((id) => reachable(S, id));
      const pairs = [];
      for (const a of ids) for (const bb of ids) {
        if (a === bb) continue;
        const A = S.cities[a], B = S.cities[bb];
        for (const g in A.rate) {
          if ((A.stock[g] || 0) < 8) continue;
          if (wantMul(S, B, g) > 0) pairs.push([a, bb, g]);
        }
      }
      if (pairs.length) {
        const [a, bb, g] = pick(S, pairs);
        S.cities[a].stock[g] -= 6;
        const LA = W.roadLen(roadOf(a)), LB = W.roadLen(roadOf(bb));
        S.ai.push({ id: S.nid++, from: a, to: bb, g, n: 6, s: 0, LA, L: LA + LB, paid: false, robbed: false });
      }
    }
    for (let k = S.ai.length - 1; k >= 0; k--) {
      const a = S.ai[k];
      const s0 = a.s;
      a.s += T.speed * 0.85 * dt;
      // 盗賊
      const ra = roadOf(a.from), rb = roadOf(a.to);
      for (const [road, back] of [[ra, true], [rb, false]]) {
        const bd = banditAt(S, road);
        if (!bd || a.robbed || a.n <= 0) continue;
        const pos = back ? a.LA - bd.s : a.LA + bd.s;
        if (s0 < pos && a.s >= pos) { a.robbed = true; a.n = 0; ev(S, 'aiRobbed', { id: a.id, road }); }
      }
      if (!a.paid && a.s >= a.LA) {
        a.paid = true;
        if (!a.robbed) { const g = toll(S); S.gold += g; S.st.tolls += g; ev(S, 'toll', { id: a.id, n: g }); }
      }
      if (a.s >= a.L) {
        if (a.n > 0) deliver(S, S.cities[a.to], a.g, a.n, false);
        S.st.aiTrips++;
        S.ai.splice(k, 1);
      }
    }
  }

  // ---- 城·橋·騎士 ----
  function castleNext(S) {
    if (S.castle.stage >= D.CASTLE.length || S.castle.prog) return null;
    return D.CASTLE[S.castle.stage];
  }
  function castleCost(S) { const n = castleNext(S); return n ? discount(S, n.cost) : null; }
  function canBuildCastle(S) {
    const n = castleNext(S);
    if (!n) return { ok: false, why: S.castle.prog ? '공사 중' : '이미 완성되어 있다' };
    if (!S.flags.market) return { ok: false, why: '시장이 생긴 뒤에' };
    const c = castleCost(S);
    if (!canPay(S, c)) return { ok: false, why: '부족: ' + costText(missing(S, c)), lack: missing(S, c) };
    return { ok: true };
  }
  function buildCastle(S) {
    const chk = canBuildCastle(S);
    if (!chk.ok) return chk;
    pay(S, castleCost(S));
    S.castle.prog = { k: S.castle.stage, t: 0, need: D.CASTLE[S.castle.stage].days };
    ev(S, 'castleStart', { k: S.castle.stage });
    return { ok: true };
  }
  function canRepairBridge(S) {
    if (S.bridge !== 'broken') return { ok: false, why: S.bridge === 'fixed' ? '이미 고쳐졌다' : '공사 중' };
    if (!S.flags.market) return { ok: false, why: '아직 보이지 않는다' };
    const c = discount(S, D.BRIDGE.cost);
    if (!canPay(S, c)) return { ok: false, why: '부족: ' + costText(missing(S, c)), lack: missing(S, c) };
    return { ok: true };
  }
  function repairBridge(S) {
    const chk = canRepairBridge(S);
    if (!chk.ok) return chk;
    pay(S, discount(S, D.BRIDGE.cost));
    S.bridge = 'building'; S.bridgeT = 0;
    ev(S, 'bridgeStart', {});
    return { ok: true };
  }
  function canTrain(S) {
    if (!has(S, 'hall')) return { ok: false, why: '기사단 저택이 필요' };
    if (S.knights >= D.KNIGHT.max) return { ok: false, why: '더는 맞이할 수 없다' };
    if (S.knights + (S.ktrain ? 1 : 0) + (S.kq || 0) + (S.kres || 0) >= D.KNIGHT.max) return { ok: false, why: '맞이할 인원이 가득 참(최대 ' + D.KNIGHT.max + '명' + (S.kres ? '·예약 포함' : '') + ')' };
    if (S.exp) return { ok: false, why: '출진 중' };
    if (!canPay(S, D.KNIGHT.cost)) return { ok: false, why: '부족: ' + costText(missing(S, D.KNIGHT.cost)), lack: missing(S, D.KNIGHT.cost) };
    return { ok: true };
  }
  function trainKnight(S) {
    const chk = canTrain(S);
    if (!chk.ok) return chk;
    pay(S, D.KNIGHT.cost);
    if (S.ktrain) S.kq = (S.kq || 0) + 1;
    else S.ktrain = { t: 0, need: D.KNIGHT.days };
    ev(S, 'trainStart', {});
    return { ok: true };
  }
  // 予約: 品が足りないうちに頼んでおくと, そろったところで迎える
  function canReserveKnight(S) {
    if (!has(S, 'hall')) return { ok: false, why: '기사단 저택이 필요' };
    if (S.knights + (S.ktrain ? 1 : 0) + (S.kq || 0) + (S.kres || 0) >= D.KNIGHT.max) return { ok: false, why: '맞이할 인원이 가득 참(최대 ' + D.KNIGHT.max + '명)' };
    return { ok: true };
  }
  function reserveKnight(S, cancel) {
    if (cancel) { S.kres = 0; return { ok: true }; }
    const chk = canReserveKnight(S);
    if (!chk.ok) return chk;
    S.kres = (S.kres || 0) + 1;
    return { ok: true };
  }
  function forces(S) {
    const f = { militia: count(S, 'tower', true) * D.MILITIA_STR, knights: S.knights * D.KNIGHT.str, castle: 0, allies: 0, star: 0, allyIds: [] };
    for (let k = 0; k < S.castle.stage; k++) f.castle += D.CASTLE[k].guard;
    for (const id in S.cities) if (S.cities[id].flv >= 3) { f.allies += D.ALLY_STR; f.allyIds.push(id); }
    if (has(S, 'star')) f.star = D.STAR_STR;
    f.field = f.militia + f.knights;
    f.guard = f.field + f.castle + f.allies + f.star;
    return f;
  }
  function canDispatch(S, tid) {
    const th = S.threats[tid];
    if (!th || !th.on) return { ok: false, why: '이미 없다' };
    if (tid === 'bandit' && !S.cities.harden.rev) return { ok: false, why: '아직 보이지 않는다' };
    if (tid === 'troll' && !S.flags.market) return { ok: false, why: '아직 보이지 않는다' };
    if (S.exp) return { ok: false, why: '다른 곳으로 출진 중' };
    const f = forces(S);
    const need = D.THREATS[tid].str;
    if (f.field <= 0) return { ok: false, why: '내보낼 병력이 없다(망루의 자경단·기사)', need, have: 0 };
    if (f.field < need) return { ok: false, why: '강함이 부족(' + f.field + '/' + need + ')', need, have: f.field };
    return { ok: true, need, have: f.field };
  }
  function dispatch(S, tid) {
    const chk = canDispatch(S, tid);
    if (!chk.ok) return chk;
    const th = S.threats[tid];
    S.exp = { tid, road: th.road, target: th.s, s: 0, st: 'out', t: 0, str: chk.have, militia: count(S, 'tower', true), knights: S.knights };
    ev(S, 'dispatch', { tid });
    return { ok: true };
  }
  function tickExp(S, dt) {
    const e = S.exp;
    if (!e) return;
    const sp = 10;
    if (e.st === 'out') {
      e.s += sp * dt;
      if (e.s >= e.target) { e.s = e.target; e.st = 'fight'; e.t = 2.5; ev(S, 'fight', { tid: e.tid }); }
    } else if (e.st === 'fight') {
      e.t -= dt;
      if (e.t <= 0) {
        const th = S.threats[e.tid];
        th.on = false;
        e.st = 'back';
        ev(S, 'win', { tid: e.tid });
        if (e.tid === 'bandit') { const h = S.cities.harden; if (h.met) addFriend(S, h, 15); else h.fr += 15; }
        if (e.tid === 'troll') {
          S.cities.astra.rev = true;
          ev(S, 'reveal', { ids: ['astra'] });
        }
      }
    } else if (e.st === 'back') {
      e.s -= sp * dt;
      if (e.s <= 0) { S.exp = null; ev(S, 'home', {}); }
    }
  }

  // ---- 竜 ----
  function canChallenge(S) {
    const d = S.dragon;
    if (!d || d.st !== 'awake') return { ok: false, why: '용이 없다' };
    if (S.exp) return { ok: false, why: '다른 곳으로 출진 중' };
    const f = forces(S);
    const need = D.THREATS.dragon.str;
    if (f.guard < need) return { ok: false, why: '수비가 부족(' + f.guard + '/' + need + ')', need, have: f.guard };
    return { ok: true, need, have: f.guard };
  }
  function challengeDragon(S) {
    const chk = canChallenge(S);
    if (!chk.ok) return chk;
    S.dragon.st = 'battle'; S.dragon.t = 9; S.dragon.allies = forces(S).allyIds;
    ev(S, 'dragonBattle', { allies: S.dragon.allies });
    return { ok: true };
  }
  function tickDragon(S, dt) {
    const d = S.dragon;
    if (!d) return;
    if (d.st === 'stir') {
      d.t -= dt;
      if (d.t <= 0) { d.st = 'awake'; d.harass = 24; ev(S, 'dragonWake', {}); }
    } else if (d.st === 'awake') {
      d.harass -= dt;
      if (d.harass <= 0) {
        d.harass = 42 + rand(S) * 12;
        const fields = S.b.filter((b) => b.type === 'field' && b.done && !(b.fire > 0));
        const cities = Object.values(S.cities).filter((c) => c.rev && curProj(S, c));
        if (fields.length && (rand(S) < 0.55 || !cities.length)) {
          const n = Math.min(fields.length, 2);
          const hit = [];
          for (let k = 0; k < n; k++) {
            const f = fields.splice(Math.floor(rand(S) * fields.length), 1)[0];
            f.fire = 18; hit.push(f.id);
          }
          ev(S, 'dragonFire', { kind: 'town', ids: hit });
        } else if (cities.length) {
          const c = pick(S, cities);
          for (const g in c.pgot) c.pgot[g] *= 0.7;
          ev(S, 'dragonFire', { kind: 'city', city: c.id });
        }
      }
    } else if (d.st === 'battle') {
      d.t -= dt;
      if (d.t <= 0) {
        d.st = 'down';
        S.rank = 4;
        S.flags.victory = stamp(S);
        ev(S, 'victory', {});
        ev(S, 'rank', { rank: 4 });
      }
    }
  }

  // ---- 普請の進み·格 ----
  function tickWorks(S, dt) {
    for (const b of S.b) {
      if (b.done) continue;
      b.prog += dt;
      if (b.prog >= D.B[b.type].days) {
        b.done = true; S.st.built++;
        if (b.type === 'house') { b.res = 1; b.acc = 0; }
        ev(S, 'built', { id: b.id, bt: b.type });
        if (b.type === 'house' && !S.flags.firstHouse) S.flags.firstHouse = stamp(S);
        if (b.type === 'market' && !S.flags.market) {
          S.flags.market = stamp(S);
          S.cities.liefel.rev = true; S.cities.harden.rev = true;
          ev(S, 'reveal', { ids: ['liefel', 'harden'], east: true, pass: true });
        }
      }
    }
    if (S.castle.prog) {
      S.castle.prog.t += dt;
      if (S.castle.prog.t >= S.castle.prog.need) {
        S.castle.stage++; S.castle.prog = null;
        ev(S, 'castle', { stage: S.castle.stage, name: D.CASTLE[S.castle.stage - 1].name });
        if (S.castle.stage === 3 && !S.dragon) { S.dragon = { st: 'stir', t: 6 }; }
      }
    }
    if (S.bridge === 'building') {
      S.bridgeT += dt;
      if (S.bridgeT >= D.BRIDGE.days) {
        S.bridge = 'fixed'; S.cities.celes.rev = true;
        ev(S, 'bridge', {});
        ev(S, 'reveal', { ids: ['celes'] });
      }
    }
    if (S.kres > 0 && !S.exp && has(S, 'hall') && canPay(S, D.KNIGHT.cost)) {
      S.kres--; pay(S, D.KNIGHT.cost);
      if (S.ktrain) S.kq = (S.kq || 0) + 1; else S.ktrain = { t: 0, need: D.KNIGHT.days };
      ev(S, 'trainStart', { auto: true });
    }
    if (S.ktrain) {
      S.ktrain.t += dt;
      if (S.ktrain.t >= S.ktrain.need) {
        S.knights++; ev(S, 'knight', { n: S.knights });
        if (S.kq > 0) { S.kq--; S.ktrain = { t: 0, need: D.KNIGHT.days }; } else S.ktrain = null;
      }
    }
    // 盗賊があらわれる
    if (!S.threats.bandit && S.flags.met_harden != null && S.t >= S.flags.met_harden + 30) {
      S.threats.bandit = { id: 'bandit', on: true, road: 'S', s: W.roadLen('S') * D.THREATS.bandit.at };
      ev(S, 'threat', { tid: 'bandit' });
    }
  }
  function tickRank(S) {
    if (S.rank >= 3) return;
    const R = D.RANKS[S.rank + 1];
    if (S.pop < R.pop) return;
    if (R.need) for (const t of R.need) if (!has(S, t)) return;
    if (R.castle && S.castle.stage < R.castle) return;
    S.rank++;
    ev(S, 'rank', { rank: S.rank });
  }

  // ---- 1ステップ ----
  function tick(S, dt) {
    while (dt > 1e-9) {
      const h = Math.min(0.25, dt);
      step(S, h);
      dt -= h;
    }
  }
  function step(S, dt) {
    S.t += dt;
    recount(S);
    assignStaff(S);
    tickWorks(S, dt);
    produce(S, dt);
    live(S, dt);
    recount(S);
    tickRoutes(S, dt);
    tickCities(S, dt);
    tickAI(S, dt);
    tickExp(S, dt);
    tickDragon(S, dt);
    tickRank(S);
    S.flowT += dt;
    if (S.flowT >= 10) {
      const f = { made: {}, used: {}, madeC: {}, usedC: {} };
      for (const k of ['made', 'used']) for (const g in S.acc[k]) f[k][g] = S.acc[k][g] / S.flowT;
      for (const k of ['madeC', 'usedC']) for (const g in (S.acc[k] || {})) { f[k][g] = {}; for (const c in S.acc[k][g]) f[k][g][c] = S.acc[k][g][c] / S.flowT; }
      S.flow = f; S.acc = { made: {}, used: {} }; S.flowT = 0;
    }
  }

  // ---- 暦 ----
  function calendar(S) {
    const d = Math.floor(S.t);
    const season = Math.floor(d / D.SEASON_DAYS) % 4;
    const year = Math.floor(d / (D.SEASON_DAYS * 4)) + 1;
    return { year, season, name: D.SEASONS[season], frac: (S.t / D.SEASON_DAYS) % 1 };
  }

  // ---- 街がいま要る品(望みと, 交易の初期選択に使う) ----
  function needs(S) {
    const need = {};
    const add = (c, k) => { if (c) for (const g in c) if (g !== 'gold') need[g] = (need[g] || 0) + c[g] * (k || 1); };
    if (!count(S, 'market')) add(D.B.market.cost);
    if (S.flags.market) {
      if (!S.castle.prog) add(castleCost(S));
      if (S.bridge === 'broken') add(discount(S, D.BRIDGE.cost));
      if (!count(S, 'chapel')) add(discount(S, D.B.chapel.cost));
      if (S.castle.stage >= 1 && S.knights + (S.ktrain ? 1 : 0) + (S.kq || 0) < D.KNIGHT.max) add(D.KNIGHT.cost, 2);
    }
    const lv = [0, 0, 0, 0, 0];
    for (const b of S.b) if (b.type === 'house' && b.done) lv[b.lvl]++;
    if (has(S, 'market')) need.bread = (need.bread || 0) + 10;
    if (lv[2] + lv[3] + lv[4] > 0 && S.flags.market) need.cloth = (need.cloth || 0) + 6;
    if (S.castle.stage >= 2) need.tools = (need.tools || 0) + 6;
    if (count(S, 'weaver')) need.wool = (need.wool || 0) + 12 * count(S, 'weaver');
    if (count(S, 'smithy')) need.iron = (need.iron || 0) + 10 * count(S, 'smithy');
    need.wood = (need.wood || 0) + 12;
    need.stone = (need.stone || 0) + (S.flags.market ? 12 : 0);
    const out = [];
    for (const g in need) {
      const left = need[g] - (S.stock[g] || 0);
      if (left > 0) out.push({ g, n: left, v: left * G[g].base });
    }
    out.sort((a, b) => b.v - a.v);
    return out;
  }
  // 交易路の初期選択: 送るのは相手がほしがる余りもの, 受けとるのは街がいま要る品
  function suggestTrade(S, cid) {
    const c = S.cities[cid];
    const nd = needs(S);
    const offers = Object.keys(c.rate);
    let recv = null, bi = 1e9;
    for (const g of offers) { const k = nd.findIndex((o) => o.g === g); if (k >= 0 && k < bi && (c.stock[g] || 0) >= 1) { bi = k; recv = g; } }
    if (!recv) recv = offers.find((g) => !S.ever[g] && (c.stock[g] || 0) >= 1) || offers.find((g) => (c.stock[g] || 0) >= 1) || offers[0];
    const keep = (g) => (g === 'grain' ? 10 + S.pop * 0.2 : 6) + (nd.find((o) => o.g === g) || { n: 0 }).n;
    let send = null, best = -1;
    for (const g of wantList(S, c)) {
      if (!S.ever[g] || g === recv) continue;
      const spare = (S.stock[g] || 0) - keep(g);
      if (spare < 4) continue;
      const v = Math.min(spare, D.TRADE.cap) * (projLeft(S, c, g) > 0 ? 2 : 1);
      if (v > best) { best = v; send = g; }
    }
    if (!send) {
      // 余りがなければ, いちばん多く持っている品(それもなければ金貨)
      for (const g of wantList(S, c)) { if (!S.ever[g] || g === recv) continue; const v = S.stock[g] || 0; if (v >= 4 && v > best) { best = v; send = g; } }
    }
    if (!send) send = 'gold';
    return { send, recv };
  }

  // ---- 街の望み(次にやれそうなこと) ----
  function dreams(S) {
    const out = [];
    const add = (pri, icon, text, focus) => out.push({ pri, icon, text, focus });
    const st = (g) => fmt(S.stock[g] || 0);
    // あぶない
    if (S.food.lackT > 0.5) add(200, 'grain', '밀이 부족하다! 밭을 늘리자(교역으로 너무 내보내지 않았는지도 확인)', { card: 'field' });
    if (!S.flags.firstHouse) add(100, 'house', '집을 지어 마을에 사람을 불러 모으자', { card: 'house' });
    if (!S.flags.routeOpened) add(95, 'trade', '북쪽 도르문드는 밀을 원한다. 교역로를 열어 석재를 받자', { city: 'dormund' });
    if (!S.flags.market && count(S, 'market') === 0) {
      const c = cost(S, 'market');
      add(90, 'market', '석재와 목재가 모이면 시장이 선다(석재 ' + st('stone') + '/' + c.stone + '·목재 ' + st('wood') + '/' + c.wood + ')', { card: 'market' });
    }
    if (!S.flags.market) { out.sort((a, b) => b.pri - a.pri); return out.slice(0, 3); }
    // あいている隊商
    const free = caravans(S) - S.routes.length;
    const ids = Object.keys(S.cities).filter((id) => reachable(S, id));
    const nd = needs(S);
    // 要る品を出している町
    let pickCity = null, pickG = null;
    for (const o of nd) {
      const id = ids.find((k) => S.cities[k].rate[o.g] != null && (S.cities[k].stock[o.g] || 0) >= 1 && !S.routes.some((r) => r.city === k && r.recv === o.g));
      if (id) { pickCity = id; pickG = o.g; break; }
    }
    if (free > 0) {
      const fresh = ids.filter((id) => !S.cities[id].met);
      if (fresh.length) add(70, 'trade', cityDef(fresh[0]).name + '(' + cityDef(fresh[0]).kind + ')와 아직 교역하지 않았다', { city: fresh[0] });
      else if (pickCity) add(60, pickG, '상단이 ' + free + '개 비어 있다. ' + cityDef(pickCity).name + '에서 ' + G[pickG].name + ' 운반하자', { city: pickCity, recv: pickG });
      else add(40, 'trade', '상단이 ' + free + '개 비어 있다. 어디로 무엇을 운반할까?', { city: ids[0] });
    } else if (pickCity && cardState(S, 'inn').known && count(S, 'inn') < D.B.inn.max) {
      add(58, 'caravan', '상단이 모두 나가 있다. 대상 여관을 지으면 ' + cityDef(pickCity).name + '의 ' + G[pickG].name + '도 운반할 수 있다', { card: 'inn' });
    } else if (pickCity) {
      // 足りている品を運んでいる隊商があれば, 回してもらう
      const spare = S.routes.find((r) => !nd.some((o) => o.g === r.recv) && (S.stock[r.recv] || 0) >= 20);
      if (spare) add(50, pickG, G[spare.recv].name + ' 충분하다. 「' + cityDef(spare.city).name + '에서 ' + G[spare.recv].name + '」 상단을 ' + cityDef(pickCity).name + '의 ' + G[pickG].name + ' 쪽으로 돌리자(마을 카드의 「이쪽으로 돌리기」)', { city: pickCity, recv: pickG });
    }
    // 新しく来た品で建てられるもの
    if (S.ever.iron && !count(S, 'smithy')) add(68, 'tools', '철이 도착했다. 대장간에서 도구를 만들자(숲과 목장 마을의 공사에 필요)', { card: 'smithy' });
    if (S.ever.wool && !count(S, 'weaver')) add(66, 'cloth', '양모가 도착했다. 직조 오두막에서 천을 짜자', { card: 'weaver' });
    if (S.ever.glass && !count(S, 'chapel')) add(74, 'house', '예배당을 지으면 옆 집이 「석조 가옥」으로 자란다(석재 ' + discount(S, D.B.chapel.cost).stone + '·유리 8)', { card: 'chapel' });
    // 騎士に要る馬·鉄
    if (S.castle.stage >= 1 && !S.ever.horse) {
      if (S.cities.harden.rate.horse != null) add(64, 'horse', '하든의 말이 있으면 기사단 저택을 지을 수 있다. 교역으로 말을 받자', { city: 'harden', recv: 'horse' });
    }
    if (has(S, 'hall') && S.knights < D.KNIGHT.max && !S.ktrain) {
      const lack = missing(S, D.KNIGHT.cost);
      if (lack.horse || lack.iron) {
        const g = lack.horse ? 'horse' : 'iron';
        const id = g === 'horse' ? 'harden' : 'dormund';
        if (S.cities[id].rate[g] != null) add(56, g, '기사를 맞이하려면 ' + G[g].name + ' 필요(' + cityDef(id).name + ')', { city: id, recv: g });
      }
    }
    // 城のいただきに要る魔晶
    if (S.castle.stage === 3 && !S.castle.prog && (S.stock.crystal || 0) < 10 && reachable(S, 'astra')) add(62, 'crystal', '아스트라의 마정석이 있으면 성에 「왕관의 등불」을 밝힐 수 있다', { city: 'astra', recv: 'crystal' });
    // 竜
    if (S.dragon && S.dragon.st === 'awake') {
      const f = forces(S), need = D.THREATS.dragon.str;
      const short = '용을 맞아 싸우기에는 수비가 부족하다(' + f.guard + '/' + need + '). ';
      const coming = S.knights + (S.ktrain ? 1 : 0) + (S.kq || 0) + (S.kres || 0);
      // 足りないときは, 守りを上げる手を指す(迎え撃つ札を開いても, 足りないとしか言えないので)
      if (f.guard >= need) add(150, 'dragon', '잿빛 용을 맞아 싸운다(수비 ' + f.guard + '/' + need + ')', { dragon: true });
      else if (!count(S, 'hall')) add(150, 'knight', short + '기사단 저택을 지어 기사를 맞이하자', { card: 'hall' });
      else if (!has(S, 'hall')) add(150, 'dragon', short + '기사단 저택이 완성되면 기사를 맞이하자', { dragon: true });
      else if (coming < D.KNIGHT.max) add(150, 'knight', short + '기사를 늘리자(1명당 +' + D.KNIGHT.str + '. 물품이 부족하면 예약할 수 있다)', { hall: true });
      else add(150, 'dragon', short + (S.ktrain || S.kres ? '기사가 모이기를 기다리자' : '주변 마을과 맹우가 되면 가세해 준다'), { dragon: true });
    }
    // 盗賊·トロル
    const bd = S.threats.bandit;
    if (bd && bd.on) add(85, 'bandit', '하든으로 가는 남쪽 가도에 도적(강함 ' + D.THREATS.bandit.str + '). 망루(거리 어디에 지어도 된다)의 자경단으로 쫓아낼 수 있다', count(S, 'tower', true) ? { threat: 'bandit' } : { card: 'tower' });
    if (S.threats.troll.on) {
      const f = forces(S);
      if (f.field >= D.THREATS.troll.str) add(80, 'troll', '고개의 바위 트롤을 쓰러뜨릴 수 있을 것 같다(강함 ' + f.field + '/' + D.THREATS.troll.str + ')', { threat: 'troll' });
      else if (S.castle.stage >= 1 || S.knights > 0) add(30, 'troll', '고개의 바위 트롤(강함 ' + D.THREATS.troll.str + ')을 쓰러뜨리면 고개 너머로 갈 수 있다', { threat: 'troll' });
    }
    // 贈り物
    for (const bt in S.gifts) if (S.gifts[bt] === 'ready') {
      add(88, 'gift', cityDef(D.B[bt].gift).name + '에서 「' + D.B[bt].name + '」을(를) 선물받았다. 원하는 곳에 놓자', { card: bt });
    }
    // 橋
    if (S.bridge === 'broken') {
      const c = discount(S, D.BRIDGE.cost);
      add(S.ever.cloth || S.castle.stage >= 2 ? 65 : 40, 'bridge', '동쪽 협곡의 다리를 고치면 바닷가 마을로 갈 수 있다(석재 ' + c.stone + '·목재 ' + c.wood + '·금화 ' + c.gold + ')', { bridge: true });
    }
    // 暮らしの品が切れている(家がもどってしまう)
    const lackN = (g) => S.b.filter((b) => b.type === 'house' && b.done && b.why && b.why.indexOf(G[g].name) === 0).length;
    const nb = lackN('bread'), nc = lackN('cloth'), nt = lackN('tools');
    if (nb) {
      const bk = S.b.filter((b) => b.type === 'bakery' && b.done);
      const noGrain = bk.some((b) => b.why && b.why.indexOf(G.grain.name + ' 부족') === 0);
      const noHands = bk.some((b) => b.why && b.why.indexOf('일꾼') === 0);
      const sendG = S.routes.some((r) => r.send === 'grain'), sendB = S.routes.some((r) => r.send === 'bread');
      const head = '빵이 떨어졌다(곤란한 집 ' + nb + '채). ';
      if (noGrain) add(93, 'bread', head + '빵집의 밀이 부족하다 → 밭을 늘리자' + (sendG ? '(밀을 교역으로 보내는 몫도 있다)' : ''), { card: 'field' });
      else if (noHands) add(93, 'bread', head + '빵집에 일꾼이 없다 → 집을 지어 사람을 부르자', { card: 'house' });
      else add(92, 'bread', head + '빵집을 늘리자(밀도 필요)' + (sendB ? '. 빵을 교역으로 보내는 몫도 있다' : ''), { card: 'bakery' });
    }
    // 麦がへりつづけている(切れる前に)
    const gm = (S.flow && S.flow.made && S.flow.made.grain) || 0, gu = (S.flow && S.flow.used && S.flow.used.grain) || 0;
    if (S.t > 20 && !S.short.grain && gu > gm + 0.1 && (S.stock.grain || 0) < 40) {
      add(86, 'grain', '밀이 줄고 있다(하루 생산 ' + gm.toFixed(1) + '·소비 ' + gu.toFixed(1) + '). 밭을 늘리자', { card: 'field' });
    }
    if (nc) add(90, 'cloth', '천이 떨어졌다(곤란한 집 ' + nc + '채). ' + ((S.stock.wool || 0) >= 3 ? '직조 오두막을 늘리자' : '하든에서 양모를 운반하자'), (S.stock.wool || 0) >= 3 ? { card: 'weaver' } : { city: 'harden', recv: 'wool' });
    if (nt) add(88, 'tools', '도구가 떨어졌다(곤란한 집 ' + nt + '채). ' + ((S.stock.iron || 0) >= 3 ? '대장간을 늘리자' : '도르문드에서 철을 운반하자'), (S.stock.iron || 0) >= 3 ? { card: 'smithy' } : { city: 'dormund', recv: 'iron' });
    // 家を育てる
    const houses = S.b.filter((b) => b.type === 'house' && b.done);
    if (!has(S, 'bakery') && houses.length) add(75, 'bread', '빵이 있으면 시장 옆 집이 「목조 가옥」으로 개축된다 → 빵집', { card: 'bakery' });
    else if (has(S, 'bakery') && !S.ever.cloth && houses.some((h) => h.lvl >= 2)) add(45, 'cloth', '천이 있으면 집이 더 근사해진다. 양모는 남쪽 하든에 있다', { card: 'weaver' });
    const nearMk = houses.filter((h) => h.lvl === 1 && !inRangeOf(S, h, 'market')).length;
    if (has(S, 'bakery') && nearMk >= 3) add(35, 'house', '시장에서 먼 오두막이 ' + nearMk + '채. 시장을 하나 더 짓거나 시장 근처에 집을 짓자', { card: 'market' });
    // 家がどこも満員なら, 家をふやす(人は空いた家にしか移り住まない)
    // 満員がしばらく続いたら上へ(ほかの望みを押しのけすぎないように)
    if (houses.length && !S.short.grain && (S.fullT || 0) > 0) {
      const short = S.jobs > S.pop, long = S.fullT >= 10;
      add(long ? (short ? 76 : 73) : (short ? 66 : 57), 'house', '집이 모두 만원' + (long ? '인 채로 한동안 지났다' : '') + '. ' + (short ? '일할 사람이 부족하다. ' : '') + '집을 지으면 사람이 이사 온다(목재 ' + cost(S, 'house').wood + ')', { card: 'house' });
    }
    // 都市の普請
    for (const id in S.cities) {
      const c = S.cities[id];
      if (!reachable(S, id)) continue;
      const p = curProj(S, c);
      if (!p) continue;
      const parts = [];
      let canHelp = false;
      for (const g in p.need) {
        const left = Math.ceil(projLeft(S, c, g));
        if (left > 0) { parts.push(G[g].name + ' ' + left); if (S.ever[g]) canHelp = true; }
      }
      if (!parts.length) continue;
      const pri = canHelp ? (id === 'dormund' && c.pk === 0 ? 72 : 50 + (p.gives.includes('말') || p.gives.includes('철') ? 12 : 0)) : 20;
      add(pri, 'proj', cityDef(id).name + '의 「' + p.name + '」에 앞으로 ' + parts.join('·') + ' → ' + p.gives, { city: id });
    }
    // 城
    const cn = castleNext(S);
    if (cn) {
      const c = discount(S, cn.cost);
      const ready = canPay(S, c);
      add(ready ? 78 : 42, 'castle', '언덕에 「' + cn.name + '」을(를) 쌓는다(' + costText(c) + ')', { castle: true });
    }
    // 騎士
    if (cardState(S, 'hall').open && !count(S, 'hall')) add(60, 'knight', '기사단 저택을 지어 기사를 맞이하자', { card: 'hall' });
    if (has(S, 'hall') && S.knights < D.KNIGHT.max && !S.ktrain && canPay(S, D.KNIGHT.cost)) add(S.knights < 3 || S.dragon ? 63 : 36, 'knight', '기사를 맞이할 수 있다(철 3·말 1·금화 15). 현재 ' + S.knights + '명', { hall: true });
    // 金貨がたまってきたら, 街を飾る
    if (S.gold >= 120) {
      const t = cardState(S, 'statue').open && !count(S, 'statue') && S.gold >= 160 ? 'statue' : cardState(S, 'fountain').open && count(S, 'fountain') < D.B.fountain.max ? 'fountain' : count(S, 'flowers') < D.B.flowers.max ? 'flowers' : null;
      if (t) add(S.gold >= 400 ? 46 : 33, 'gold', '금화가 쌓였다(' + fmt(S.gold) + '). ' + D.B[t].name + '(으)로 거리를 꾸미자(옆 집에 살 수 있는 사람이 늘어난다)', { card: t });
    }
    // 都市のできごと
    for (const id in S.cities) {
      const c = S.cities[id];
      if (!c.event || !reachable(S, id)) continue;
      if (c.event.type === 'rush') add(52, 'rush', cityDef(id).name + ' 급히 ' + G[c.event.g].name + ' 구함(가치 2배)', { city: id });
      else add(38, 'bounty', cityDef(id).name + ' ' + G[c.event.g].name + ' 저렴(지금만)', { city: id });
    }
    out.sort((a, b) => b.pri - a.pri);
    return out.slice(0, 3);
  }

  // ---- 保存 ----
  function save(S) {
    const o = Object.assign({}, S);
    o.ev = [];
    return JSON.stringify(o);
  }
  function load(str) {
    const S = JSON.parse(str);
    if (!S || S.v !== 1) throw new Error('저장 형식이 다르다');
    S.ev = [];
    occ(S);
    recount(S);
    return S;
  }

  const SIM = {
    create, tick, step, save, load, rand,
    canPlace, place, demolish, preview, cardState, cost, canPay, missing, costText,
    quote, canOpenRoute, openRoute, setRoute, closeRoute, wantMul, wantList, sellMul, curProj, projLeft, reachable,
    castleNext, castleCost, canBuildCastle, buildCastle, canRepairBridge, repairBridge, canTrain, trainKnight, canReserveKnight, reserveKnight,
    forces, canDispatch, dispatch, canChallenge, challengeDragon,
    dreams, needs, suggestTrade, calendar, caravans, count, has, at, inRangeOf, houseCap, rateOf, bonus, cityDef, footprintFree, discount, toll
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = SIM;
  root.RF3_SIM = SIM;
})(typeof window !== 'undefined' ? window : globalThis);
