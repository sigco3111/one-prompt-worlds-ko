// ふみあと崖町 ― 保存と再開（DOMに依存しない。node でも試せる）
(function (G) {
  'use strict';
  const FM = G.FM;
  const D = FM.D, U = FM.U, Wd = FM.World;
  const W = D.W, H = D.H, N = W * H;
  const KEY = 'fumiato_gakemachi_save_v1';

  // 浮動小数の配列を「0 でない所だけ」にまとめる
  function packF(arr) {
    const out = [];
    for (let i = 0; i < arr.length; i++) {
      const v = arr[i];
      if (v > 0.05) out.push(i, Math.round(v * 10) / 10);
    }
    return out;
  }
  function unpackF(list, arr) {
    arr.fill(0);
    for (let k = 0; k + 1 < list.length; k += 2) arr[list[k]] = list[k + 1];
  }

  const AGENT_SKIP = { prof: 1, path: 1, act: 1, bubble: 1, muse: 1, greet: 1, moveM: 1, boatT: 1, idleUntil: 1 };
  function serialize(S) {
    const w = S.w;
    const structs = [];
    for (const s of w.structs.values()) {
      const o = {};
      for (const k in s) if (k !== 'cellKind' && k[0] !== '_') o[k] = s[k];
      structs.push(o);
    }
    const agents = S.agents.map(a => {
      const o = {};
      for (const k in a) if (!AGENT_SKIP[k]) o[k] = a[k];
      o.hidden = false; o.carry = null;
      return o;
    });
    const data = {
      v: 1, savedAt: Date.now(), seed: S.seed,
      time: S.time, speed: S.speed, res: S.res, resTotal: S.resTotal, nextAgent: S.nextAgent,
      met: S.met, unlocked: S.unlocked, unlockDone: S.unlockDone,
      markers: S.markers, book: S.book.map(e => Object.assign({}, e, { thumb: e.thumb && e.thumb.length < 16000 ? e.thumb : null })),
      discover: S.discover, lantern: S.lantern, stats: S.stats, market: S.market, flags: S.flags,
      beeKnown: S.beeKnown, beeSeen: S.beeSeen, markerId: S.markerId, hint: S.hint || null,
      rng: S.rng.state(),
      world: { ter: U.rleEncode(w.ter), bg: U.rleEncode(w.bg), nextId: w.nextId, longBridge: w.longBridge, structs },
      tr: { walk: packF(S.tr.walk), climb: packF(S.tr.climb), day: packF(S.tr.day), com: S.tr.com.map(packF) },
      agents,
    };
    return JSON.stringify(data);
  }

  function deserialize(str) {
    const d = JSON.parse(str);
    if (!d || d.v !== 1) throw new Error("지원하지 않는 저장 기록입니다.");
    const S = FM.Sim.newGame(d.seed);
    const w = S.w;
    // 地形と構造物を入れ替える
    w.ter.set(U.rleDecode(d.world.ter, N));
    w.bg.set(U.rleDecode(d.world.bg, N));
    w.structs.clear();
    w.bOcc.fill(-1); w.sOcc.fill(-1);
    for (const sp of d.world.structs) {
      w.nextId = sp.id;
      const spec = Object.assign({}, sp);
      if (spec.kind === 'dig') {
        // 掘った跡はすでに地形に入っている
        const s = Object.assign({}, spec);
        w.structs.set(s.id, s);
        w.nextId = s.id + 1;
        continue;
      }
      Wd.addStruct(w, spec, true);
    }
    w.nextId = d.world.nextId;
    w.longBridge = !!d.world.longBridge;
    Wd.recompute(w);
    Object.assign(S, {
      time: d.time, speed: d.speed || 1, res: d.res, resTotal: d.resTotal, nextAgent: d.nextAgent,
      met: d.met, unlocked: d.unlocked, unlockDone: d.unlockDone, markers: d.markers || [], book: d.book || [],
      discover: d.discover || {}, lantern: d.lantern, stats: d.stats, market: d.market, flags: d.flags || {},
      beeKnown: !!d.beeKnown, beeSeen: !!d.beeSeen, markerId: d.markerId || 0, hint: d.hint || null,
      feed: [], fx: [], trips: [], undo: [],
    });
    S.lastHour = Math.floor(S.time);
    S.rng.setState(d.rng);
    unpackF(d.tr.walk, S.tr.walk); unpackF(d.tr.climb, S.tr.climb); unpackF(d.tr.day, S.tr.day);
    d.tr.com.forEach((l, k) => unpackF(l, S.tr.com[k]));
    // 住民
    S.agents = [];
    for (const o of d.agents) {
      const a = Object.assign({}, o);
      a.prof = Wd.profFor(a.age, a.courage);
      a.act = null; a.path = null; a.bubble = null; a.wait = 0; a.hidden = false; a.moveM = -1;
      a.pain = a.pain || []; a.dreamsDone = a.dreamsDone || [];
      S.agents.push(a);
    }
    S.agentMap = new Map(S.agents.map(a => [a.id, a]));
    for (const a of S.agents) {
      if (a.cell < 0 || !(w.F[a.cell] & (Wd.STAND | Wd.LADDER | Wd.LIFT | Wd.STAIR | Wd.CLIMB))) FM.Sim.rescue(S, a);
      else FM.Sim.setCell(S, a, a.cell);
    }
    // 夜市が途中なら、いったん準備に戻す
    if (S.market.state === 'on') S.market.state = 'prep';
    S.jobDirty = true; S.lanternDirty = true;
    return S;
  }

  function store() { try { return G.localStorage || null; } catch (e) { return null; } }
  function save(S) {
    const st = store();
    if (!st) return false;
    try { st.setItem(KEY, serialize(S)); return true; } catch (e) { return false; }
  }
  function hasSave() { const st = store(); return !!(st && st.getItem(KEY)); }
  function load() {
    const st = store();
    if (!st) return null;
    const s = st.getItem(KEY);
    if (!s) return null;
    return deserialize(s);
  }
  function info() {
    const st = store();
    if (!st) return null;
    const s = st.getItem(KEY);
    if (!s) return null;
    try { const d = JSON.parse(s); return { day: Math.floor(d.time / 24) + 1, pop: d.agents.length, savedAt: d.savedAt, ending: !!(d.flags && d.flags.ending) }; } catch (e) { return null; }
  }
  function clear() { const st = store(); if (st) st.removeItem(KEY); }

  FM.Save = { serialize, deserialize, save, load, hasSave, info, clear, KEY };
})(typeof window !== 'undefined' ? window : globalThis);
