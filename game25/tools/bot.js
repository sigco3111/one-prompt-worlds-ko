// 自動プレイ（進行とバランスの確認用）
// 使い方: node tools/bot.js [smart|dream|wish|simple|idle|all] [日数] [--seed=N] [-q]
// smart  : ルールを知った上で、次の目標に要る品を交易で集め、家を市場・礼拝堂のそばに建てる
// simple : 目についたものから建てる。交易は「最初に見つかった、ほしがられている品」で組む。家の場所は気にしない
// dream  : 「街の望み」の一番上に従うだけ（3日に一度）。交易は画面の初期選択のまま。畑と家は、ふだんの手入れとして自分でも足す
// wish   : dream から「ふだんの手入れ」を抜いたもの。畑も家も、望みの一覧に出たときだけ建てる
// idle   : 何もしない
// ブラウザでも読み込めるように、BOT3 をグローバルにも置く（ページの中で同じ判断を使う）
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const D = root.RF3_DATA || require('../js/data.js');
  const W = root.RF3_WORLD || require('../js/world.js');
  const Sim = root.RF3_SIM || require('../js/sim.js');

  function cells(S, type) {
    const B = D.B[type];
    const out = [];
    for (let i = W.GRID.i0; i <= W.GRID.i1; i++) for (let j = W.GRID.j0; j <= W.GRID.j1; j++) {
      if (Sim.footprintFree(S, i, j, B.w, B.h)) out.push({ i, j });
    }
    return out;
  }
  function d2(c, x, z) { return (c.i + 0.5 - x) ** 2 + (c.j + 0.5 - z) ** 2; }
  function centerOf(S, type) {
    const b = S.b.find((o) => o.type === type && o.done) || S.b.find((o) => o.type === type);
    return b ? { x: b.i + b.w / 2, z: b.j + b.h / 2 } : { x: 0.5, z: 0.5 };
  }

  // 置き場所を選ぶ
  function spot(S, type, pol) {
    const cs = cells(S, type);
    if (!cs.length) return null;
    const B = D.B[type];
    if (pol === 'simple') {
      // 広場にいちばん近い所
      cs.sort((a, b) => d2(a, 0.5, 0.5) - d2(b, 0.5, 0.5));
      if (type === 'woodcut') return cs.find((c) => W.treesNear(c.i, c.j, 1, 1, 2.5) >= 1) || null;
      return cs[0];
    }
    let best = null, bs = -1e9;
    for (const c of cs) {
      let s = 0;
      const pv = Sim.preview(S, type, c.i, c.j);
      if (type === 'field') s = (pv.rate || 0) * 100 - Math.sqrt(d2(c, 0.5, 0.5)) * 0.5;
      else if (type === 'woodcut') { if (W.treesNear(c.i, c.j, 1, 1, 2.5) < 4) continue; s = (pv.rate || 0) * 100 - Math.sqrt(d2(c, 0.5, 0.5)); }
      else if (type === 'house') {
        const m = Sim.has(S, 'market') || Sim.count(S, 'market') ? centerOf(S, 'market') : { x: 0.5, z: 0.5 };
        s = -Math.sqrt(d2(c, m.x, m.z)) * 2;
        if (Sim.count(S, 'chapel')) { const ch = centerOf(S, 'chapel'); s -= Math.sqrt(d2(c, ch.x, ch.z)); }
        if (Sim.count(S, 'garden')) { const g = centerOf(S, 'garden'); if (Math.sqrt(d2(c, g.x, g.z)) <= 5) s += 3; }
        if (W.riverAdj(c.i, c.j)) s -= 4; // 川べりは畑に取っておく
      } else if (B.radius && type !== 'windmill') {
        s = (pv.cover || 0) * 10 - Math.sqrt(d2({ i: c.i + B.w / 2 - 0.5, j: c.j + B.h / 2 - 0.5 }, 0.5, 0.5));
        if (type === 'chapel' && Sim.count(S, 'market')) {
          const m = centerOf(S, 'market');
          s -= Math.max(0, Math.sqrt(d2({ i: c.i + 0.5, j: c.j + 0.5 }, m.x, m.z)) - 4) * 3;
        }
      } else if (type === 'windmill') s = (pv.cover || 0) * 10;
      else s = -Math.sqrt(d2(c, 0.5, 0.5)) - (W.riverAdj(c.i, c.j) ? 3 : 0);
      if (s > bs) { bs = s; best = c; }
    }
    return best;
  }
  function tryBuild(S, type, pol, log) {
    const c = spot(S, type, pol);
    if (!c) return false;
    const r = Sim.place(S, type, c.i, c.j);
    if (r.ok && log) log(type, c);
    return r.ok;
  }

  // 次に集めたい品（受けとりたい品の順）
  function wantGoods(S) {
    const w = [];
    const need = {};
    const addCost = (c, k) => { for (const g in c) if (g !== 'gold') need[g] = (need[g] || 0) + c[g] * k; };
    if (!Sim.count(S, 'market')) addCost(D.B.market.cost, 1);
    const cn = Sim.castleNext(S);
    if (cn) addCost(cn.cost, 1);
    if (S.bridge === 'broken' && S.flags.market) addCost(D.BRIDGE.cost, 1);
    if (Sim.cardState(S, 'hall').known && S.knights < D.KNIGHT.max && S.castle.stage >= 1) addCost(D.KNIGHT.cost, 2);
    if (S.castle.stage >= 3 && S.castle.stage < 4) need.crystal = (need.crystal || 0) + 10;
    if (Sim.count(S, 'chapel') < 1 && S.flags.market) addCost(D.B.chapel.cost, 1);
    if (Sim.cardState(S, 'weaver').known) need.wool = (need.wool || 0) + 20 * Math.max(1, Sim.count(S, 'weaver'));
    if (Sim.cardState(S, 'smithy').known) need.iron = (need.iron || 0) + 25;
    const lv3 = S.b.filter((b) => b.type === 'house' && b.lvl >= 3).length;
    need.glass = (need.glass || 0) + 4 + lv3 * 2;
    need.stone = (need.stone || 0) + 15 + lv3 * 2;
    need.wood = (need.wood || 0) + 25;
    for (const g in need) {
      const have = S.stock[g] || 0;
      if (need[g] > have) w.push({ g, short: Math.min(40, (need[g] - have) * D.GOODS[g].base) + (g === 'horse' || g === 'crystal' ? 10 : 0) });
    }
    w.sort((a, b) => b.short - a.short);
    // 騎士に要る馬は先に（館を建てられる段階なら）
    const hi = w.findIndex((o) => o.g === 'horse');
    if (hi > 0 && S.castle.stage >= 1 && (S.stock.horse || 0) < 3) w.unshift(w.splice(hi, 1)[0]);
    return w;
  }
  // 出せる余り
  function surplus(S, g) {
    const have = S.stock[g] || 0;
    const keep = { grain: 10 + S.pop * 0.25, wood: 10, stone: 12, bread: 8, cloth: 6, tools: 0, iron: 8, wool: 6, glass: 6, horse: 99, crystal: 99 }[g] || 0;
    return have - keep;
  }

  function bestRoute(S, pol, wanted) {
    let best = null, bs = -1e9;
    const cities = D.CITIES.filter((c) => Sim.reachable(S, c.id));
    if (pol === 'simple') {
      // 見つけた順に、ほしがられている品で
      for (const c of cities) {
        if (S.routes.some((r) => r.city === c.id)) continue;
        const C = S.cities[c.id];
        const send = Sim.wantList(S, C).find((g) => (S.stock[g] || 0) >= 8);
        if (!send) continue;
        return { city: c.id, send, recv: Object.keys(C.rate)[0] };
      }
      return null;
    }
    for (const c of cities) {
      const C = S.cities[c.id];
      const recvs = Object.keys(C.rate);
      const sends = Sim.wantList(S, C).concat(['gold']);
      for (const recv of recvs) {
        const wi = wanted.findIndex((o) => o.g === recv);
        if (wi < 0) continue;
        const already = S.routes.filter((r) => r.recv === recv).length;
        for (const send of sends) {
          if (send === 'gold' && S.gold < 80) continue;
          if (send !== 'gold' && surplus(S, send) < 8) continue;
          const q = Sim.quote(S, c.id, send, recv);
          if (!q.ok || q.recvN <= 0) continue;
          let s = (40 - wi * 9) + q.recvN * D.GOODS[recv].base / q.days * 10 - already * 30;
          if (Sim.projLeft(S, C, send) > 0) s += 14;
          if (!C.met) s += 6;
          if (send === 'gold') s -= 12;
          if (s > bs) { bs = s; best = { city: c.id, send, recv }; }
        }
      }
    }
    return best;
  }

  function flowNet(S, g) { return (S.flow.made[g] || 0) - (S.flow.used[g] || 0); }

  // 1回の判断（1日ごとに呼ぶ）
  function decide(S, pol, log) {
    if (pol === 'idle') return;
    const L = log || null;
    if (pol === 'simple') return decideSimple(S, L);
    if (pol === 'dream') return decideDream(S, L);
    if (pol === 'wish') return decideDream(S, L, true);
    const food = S.flow.made.grain || 0, eat = S.flow.used.grain || 0;
    const houses = Sim.count(S, 'house');
    // 竜・脅威・贈り物
    if (S.dragon && S.dragon.st === 'awake' && Sim.canChallenge(S).ok) { Sim.challengeDragon(S); L && L('dragon'); }
    for (const tid of ['bandit', 'troll']) if (Sim.canDispatch(S, tid).ok) { Sim.dispatch(S, tid); L && L('dispatch ' + tid); }
    for (const bt in S.gifts) if (S.gifts[bt] === 'ready') tryBuild(S, bt, pol, L);
    // 食べもの
    if ((food < eat + 0.8 || (S.stock.grain || 0) < 12) && Sim.count(S, 'field') < 24) {
      if (S.free >= 1) tryBuild(S, 'field', pol, L); else tryBuild(S, 'house', pol, L);
    }
    // 店と仕事場
    const want = {
      market: 1, bakery: 0, weaver: 0, smithy: 0, tower: 0, inn: 0, chapel: 0, hall: 1
    };
    const lv2 = S.b.filter((b) => b.type === 'house' && b.lvl >= 2).length;
    want.bakery = Math.min(5, 1 + (flowNet(S, 'bread') < 0.1 && (S.stock.bread || 0) < 20 ? Sim.count(S, 'bakery') : Sim.count(S, 'bakery') - 1));
    if (!Sim.count(S, 'bakery')) want.bakery = 1;
    if (Sim.reachable(S, 'harden')) want.weaver = Math.min(3, Math.max(1, (flowNet(S, 'cloth') < 0.05 && (S.stock.wool || 0) > 6 ? Sim.count(S, 'weaver') + 1 : Sim.count(S, 'weaver'))));
    want.smithy = 1;
    want.tower = (S.threats.bandit && S.threats.bandit.on) || S.castle.stage >= 1 ? 2 : 0;
    want.inn = S.pop > 45 ? 2 : (S.pop > 25 ? 1 : 0);
    want.chapel = lv2 >= 4 ? (houses > 22 ? 2 : 1) : 0;
    const far = S.b.filter((b) => b.type === 'house' && !Sim.inRangeOf(S, b, 'market')).length;
    if (Sim.count(S, 'market') && far >= 5 && S.pop > 50) want.market = 2;
    for (const t of ['market', 'bakery', 'tower', 'weaver', 'smithy', 'chapel', 'hall', 'inn']) {
      const cs = Sim.cardState(S, t);
      if (!cs.known || !cs.open) continue;
      const B = D.B[t];
      if (Sim.count(S, t) >= Math.min(want[t], B.max || 99)) continue;
      if ((B.jobs || 0) > S.free) { tryBuild(S, 'house', pol, L); continue; }
      tryBuild(S, t, pol, L);
    }
    // 城・橋・騎士
    if (Sim.canBuildCastle(S).ok) { Sim.buildCastle(S); L && L('castle ' + S.castle.stage); }
    if (Sim.canRepairBridge(S).ok) { Sim.repairBridge(S); L && L('bridge'); }
    const kWant = S.dragon ? 6 : (S.threats.troll.on ? 2 : 3);
    if (Sim.canTrain(S).ok && S.knights < kWant) { Sim.trainKnight(S); L && L('knight'); }
    // 家
    if ((S.stock.grain || 0) > 10 && food >= eat && (S.free < 3 || (S.stock.wood || 0) > 24) && houses < 40) tryBuild(S, 'house', pol, L);
    if (Sim.count(S, 'woodcut') < 2 && S.pop > 20 && S.free >= 2) tryBuild(S, 'woodcut', pol, L);
    // 交易
    const wanted = wantGoods(S);
    if (S.routes.length < Sim.caravans(S)) {
      const r = bestRoute(S, pol, wanted);
      if (r) { const o = Sim.openRoute(S, r.city, r.send, r.recv); if (o.ok && L) L('route ' + r.city + ' ' + r.send + '>' + r.recv); }
    }
    // 荷を待っている隊商だけ見直す（運んでいる最中にはやめない）
    for (const r of S.routes.slice()) {
      if (r.st !== 'load') continue;
      const C = S.cities[r.city];
      const full = (S.stock[r.recv] || 0) >= 100;
      const stale = !wanted.some((o) => o.g === r.recv) && Math.floor(S.t) % 10 === 0;
      const bad = (r.send !== 'gold' && Sim.wantMul(S, C, r.send) <= 0) || r.wait > 12 || full || stale;
      if (bad) { Sim.closeRoute(S, r.id); L && L('close ' + r.city); }
    }
  }

  // 「街の望み」だけを頼りに遊ぶ人：数日に一度、いちばん上の望みに従う。交易は画面の初期選択のまま
  // （初めて遊ぶ人の手引きとして、望みの一覧だけで最後まで行けるかを見る）
  function uiTrade(S, C, recv) {
    const t = Sim.suggestTrade(S, C.id);
    if (recv && C.rate[recv] != null) t.recv = recv;
    if (t.send === t.recv) t.send = 'gold';
    return t;
  }
  function decideDream(S, L, pure) {
    const d = Math.floor(S.t);
    if (d % 3 !== 0) return;
    // 暮らしの手当て：麦が細ければ畑、木材があれば家（望みの一覧に出ない、ふだんの手入れ）
    const food = S.flow.made.grain || 0, eat = S.flow.used.grain || 0;
    if (pure) { /* 望みだけに従う */ }
    else if (food < eat + 0.3 && S.free >= 1) tryBuild(S, 'field', 'simple', L);
    else if (d % 6 === 0 && (S.stock.wood || 0) >= 8 && (S.stock.grain || 0) > 15 && Sim.count(S, 'house') < 45) tryBuild(S, 'house', 'smart', L);
    // 荷を待ちすぎている隊商はやめる
    for (const r of S.routes.slice()) if (r.st === 'load' && r.wait > 20) Sim.closeRoute(S, r.id);
    const list = Sim.dreams(S);
    for (const it of list) {
      const f = it.focus;
      if (f.card) {
        const B = D.B[f.card];
        if ((B.jobs || 0) > S.free) { if (tryBuild(S, 'house', 'smart', L)) return; continue; }
        if (tryBuild(S, f.card, f.card === 'house' ? 'smart' : 'simple', L)) return;
        continue;
      }
      if (f.city) {
        const C = S.cities[f.city];
        if (!Sim.canOpenRoute(S, f.city).ok) {
          if (!f.recv) continue;
          // 空きがなければ、足りている品を運んでいる隊商を「こちらへ回す」
          const nd = Sim.needs(S);
          const r = S.routes.find((o) => !nd.some((x) => x.g === o.recv) && (S.stock[o.recv] || 0) >= 20);
          if (r) {
            const t = uiTrade(S, C, f.recv);
            const q = Sim.quote(S, f.city, t.send, t.recv);
            if (q.ok && q.recvN > 0) { Sim.closeRoute(S, r.id); if (Sim.openRoute(S, f.city, t.send, t.recv).ok) return; }
          }
          continue;
        }
        const t = uiTrade(S, C, f.recv);
        const q = Sim.quote(S, f.city, t.send, t.recv);
        if (q.ok && q.recvN > 0 && Sim.openRoute(S, f.city, t.send, t.recv).ok) return;
        continue;
      }
      if (f.castle && Sim.canBuildCastle(S).ok) { Sim.buildCastle(S); return; }
      if (f.bridge && Sim.canRepairBridge(S).ok) { Sim.repairBridge(S); return; }
      if (f.threat && Sim.canDispatch(S, f.threat).ok) { Sim.dispatch(S, f.threat); return; }
      if (f.dragon && Sim.canChallenge(S).ok) { Sim.challengeDragon(S); return; }
      if (f.hall && Sim.canTrain(S).ok) { Sim.trainKnight(S); return; }
    }
  }

  // 気まぐれな遊び方：目についたものを、広場の近くから建てる
  function decideSimple(S, L) {
    const d = Math.floor(S.t);
    if (S.dragon && S.dragon.st === 'awake' && Sim.canChallenge(S).ok) Sim.challengeDragon(S);
    for (const tid of ['bandit', 'troll']) if (Sim.canDispatch(S, tid).ok) Sim.dispatch(S, tid);
    for (const bt in S.gifts) if (S.gifts[bt] === 'ready') tryBuild(S, bt, 'simple', L);
    if ((S.stock.grain || 0) < 10 && S.free >= 1) tryBuild(S, 'field', 'simple', L);
    if (d % 4 === 0 && (S.stock.grain || 0) > 5 && Sim.count(S, 'house') < 40) tryBuild(S, 'house', 'simple', L);
    if (!Sim.count(S, 'market')) tryBuild(S, 'market', 'simple', L);
    if (d % 6 === 0) {
      for (const t of ['market', 'bakery', 'weaver', 'smithy', 'tower', 'chapel', 'hall', 'inn']) {
        const cs = Sim.cardState(S, t);
        if (!cs.known || !cs.open || Sim.count(S, t) >= 1) continue;
        if ((D.B[t].jobs || 0) > S.free) continue;
        tryBuild(S, t, 'simple', L);
      }
    }
    if (Sim.canBuildCastle(S).ok) Sim.buildCastle(S);
    if (Sim.canRepairBridge(S).ok) Sim.repairBridge(S);
    if (Sim.canTrain(S).ok) Sim.trainKnight(S);
    if (S.routes.length < Sim.caravans(S)) {
      const r = bestRoute(S, 'simple', []);
      if (r) Sim.openRoute(S, r.city, r.send, r.recv);
    }
    for (const r of S.routes.slice()) if (r.st === 'load' && r.wait > 30) Sim.closeRoute(S, r.id);
  }

  function run(pol, days, seed, verbose) {
    const S = Sim.create(seed);
    const marks = {};
    const mark = (k) => { if (marks[k] == null) marks[k] = Math.round(S.t); };
    const pops = [];
    let lastDay = -1;
    const log = verbose ? (a, c) => console.log('  d' + Math.round(S.t), a, c ? c.i + ',' + c.j : '') : null;
    while (S.t < days) {
      const d = Math.floor(S.t);
      if (d !== lastDay) { lastDay = d; decide(S, pol, log); }
      Sim.tick(S, 0.25);
      for (const e of S.ev) {
        if (e.type === 'built') mark('b_' + e.bt);
        if (e.type === 'castle') mark('castle' + e.stage);
        if (e.type === 'proj') mark('proj_' + e.city + (S.cities[e.city].pk));
        if (e.type === 'rank') mark('rank' + e.rank);
        if (e.type === 'win') mark('win_' + e.tid);
        if (e.type === 'dragonWake') mark('dragonWake');
        if (e.type === 'victory') mark('victory');
        if (e.type === 'newGood') mark('g_' + e.g);
        if (e.type === 'gift') mark('gift_' + e.city);
        if (e.type === 'reveal') mark('reveal_' + e.ids.join('+'));
        if (e.type === 'threat') mark('threat_' + e.tid);
        if (e.type === 'down') marks.downs = (marks.downs || 0) + 1;
        if (e.type === 'leave') marks.leaves = (marks.leaves || 0) + 1;
      }
      S.ev.length = 0;
      if (Math.floor(S.t) % 100 === 0 && Math.abs(S.t - Math.round(S.t)) < 0.01) pops.push(Math.round(S.t) + ':' + S.pop);
      if (S.flags.victory && S.t > S.flags.victory + 20) break;
    }
    return { S, marks, pops };
  }

  const BOT3 = { decide, spot, bestRoute, wantGoods, run };
  root.BOT3 = BOT3;
  if (isNode) module.exports = BOT3;

  if (isNode && require.main === module) {
    const args = process.argv.slice(2);
    const pol = args[0] || 'smart';
    const days = +(args[1] || 1800);
    const seedArg = args.find((a) => a.startsWith('--seed='));
    const quiet = args.includes('-q');
    const verbose = args.includes('-v');
    const seeds = seedArg ? [+seedArg.split('=')[1]] : [1, 2, 3];
    const pols = pol === 'all' ? ['smart', 'dream', 'wish', 'simple', 'idle'] : [pol];
    for (const p of pols) for (const sd of seeds) {
      const { S, marks, pops } = run(p, days, sd, verbose);
      console.log('== ' + p + ' seed ' + sd + ' day ' + Math.round(S.t) + ' pop ' + S.pop + ' gold ' + Math.round(S.gold) + ' rank ' + D.RANKS[S.rank].name +
        ' knights ' + S.knights + ' castle ' + S.castle.stage + ' trips ' + S.st.trips + ' tolls ' + Math.round(S.st.tolls) + ' robbed ' + S.st.robbed);
      const ks = Object.keys(marks).filter((k) => typeof marks[k] === 'number').sort((a, b) => marks[a] - marks[b]);
      console.log('  ' + ks.map((k) => k + '@' + marks[k]).join('  '));
      if (!quiet) {
        console.log('  pop ' + pops.join(' '));
        const lv = [0, 0, 0, 0, 0]; for (const b of S.b) if (b.type === 'house') lv[b.lvl]++;
        console.log('  houses by lvl ' + lv.slice(1).join('/') + '  buildings ' + S.b.length + '  stock ' + Object.keys(S.stock).map((g) => g + ':' + Math.round(S.stock[g])).join(' '));
        console.log('  friends ' + Object.values(S.cities).map((c) => c.id + ':' + c.flv + '(' + Math.round(c.fr) + ') L' + c.lvl).join(' '));
        console.log('  forces', JSON.stringify(Sim.forces(S)));
      }
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
