/* 『ねずみ、虎に見ゆ』対戦ルールと相手の読み。画面を持たない純粋なロジック。
 *
 * 状態は三つに分かれる。
 *   pub … 場に見えているもの（灯、見せた人形、打ち方の履歴、相手の見立ての根拠）
 *   pp  … プレイヤーだけが知るもの（手もと、箱、いま幕の裏に置いた人形）
 *   op  … 相手だけが知るもの（同上）
 * 相手の判断関数は pub と op しか受け取らない。pp を渡す経路はない。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Rules = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const RANKS = 9;
  const LEVELS = [1, 3, 6];
  const START_LIGHTS = 12;
  const NAMES = ['', '쥐', '개구리', '토끼', '여우', '사슴', '늑대', '곰', '호랑이', '용'];
  const CLASS_NAMES = ['작은 것', '보통', '큰 것'];
  const cls = r => (r <= 3 ? 0 : r <= 6 ? 1 : 2);

  /* ---- 乱数（保存・再現できるように状態を数値ひとつで持つ） ---- */
  function rnd(s) {
    s.rng = (s.rng + 0x6D2B79F5) | 0;
    let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function gauss(s) {
    const u = Math.max(1e-9, rnd(s)), v = rnd(s);
    return Math.max(-2, Math.min(2, Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)));
  }

  /* ---- 対戦相手 ----
   * pages : 見立て帳に書いている項目。R=灯を寄せたとき Q=寄せないとき F=迫られたとき
   * prior : 初対面の思いこみ（小物・並・大物の重み）
   * seenW : 正体を見たときの重み  decay : 新しい根拠が一つ増えるごとの古い根拠の薄れ方
   * hide  : 伏せられたとき、何だったと思うか（重みつき）
   */
  const OPP = {
    toro: {
      acts: 6, lights: 10, max: 1, pages: ['R'],
      prior: { R: [0.06, 0.26, 0.75], Q: [1, 1, 1], F: 0.35 },
      seenW: 2.3, decay: 0.6, hide: [0, 0.05, 0.5], hideTired: [0.8, 0.4, 0.1],
      courage: -0.12, aggr: -0.9, noise: 0.22, showWin: 1.0, pick: 'honest'
    },
    osumi: {
      acts: 7, pages: ['R', 'Q'],
      prior: { R: [0.22, 0.32, 0.65], Q: [0.6, 0.5, 0.3], F: 0.35 },
      seenW: 2.0, decay: 0.75, hide: [0.38, 0.14, 0.05], hideTired: [0.5, 0.18, 0.05],
      courage: -0.08, aggr: -0.4, noise: 0.25, showWin: 0.0, pick: 'sly'
    },
    tetsu: {
      acts: 7, pages: ['R', 'Q', 'F'],
      prior: { R: [0.2, 0.32, 0.65], Q: [0.5, 0.5, 0.35], F: 0.42 },
      seenW: 2.1, decay: 0.5, hide: [0, 0, 0], hideTired: [0, 0, 0],
      courage: -0.05, aggr: -0.3, noise: 0.32, showWin: 0.7, pick: 'hunter'
    },
    ookage: {
      acts: 8, pages: ['R', 'Q', 'F'],
      prior: { R: [0.15, 0.17, 0.25], Q: [0.22, 0.2, 0.17], F: 0.4 },
      seenW: 2.0, decay: 0.75, hide: [0.12, 0.12, 0.12], hideTired: [0.3, 0.2, 0.1],
      courage: -0.08, aggr: -0.3, noise: 0.22, showWin: 0.0, pick: 'mixed'
    }
  };
  const ORDER = ['toro', 'osumi', 'tetsu', 'ookage'];

  /* ================= 見立て（相手の読み） ================= */

  /* 項目ごとの重み [小物, 並, 大物] */
  function weights(pub, page) {
    const o = OPP[pub.opp];
    const w = o.prior[page].slice();
    if (!o.pages.includes(page)) return w;
    const ev = pub.evid.filter(e => e.page === page);
    let n = 0; /* 新しく「見えた」ものだけが、古い根拠を薄れさせる。伏せられても、見た記憶は消えない */
    for (let i = ev.length - 1; i >= 0; i--) {
      const k = Math.pow(o.decay, n);
      for (let c = 0; c < 3; c++) w[c] += ev[i].v[c] * k;
      if (ev[i].kind !== 'hidden') n++;
    }
    return w;
  }
  /* いま幕の裏にあるのがどの人形か。見て知っている人形は候補から外れる */
  function belief(pub, page, tilt) {
    const w = weights(pub, page);
    const b = new Array(RANKS + 1).fill(0), left = [0, 0, 0];
    let sum = 0;
    for (let r = 1; r <= RANKS; r++) if (!pub.seenP.includes(r)) left[cls(r)]++;
    for (let r = 1; r <= RANKS; r++) {
      if (pub.seenP.includes(r)) continue;
      b[r] = (w[cls(r)] + 0.02) * (tilt ? tilt[cls(r)] : 1) / Math.sqrt(left[cls(r)] * 3);
      sum += b[r];
    }
    for (let r = 1; r <= RANKS; r++) b[r] = sum ? b[r] / sum : 1 / RANKS;
    return b;
  }
  function share(pub, page) {
    const b = belief(pub, page), s = [0, 0, 0];
    for (let r = 1; r <= RANKS; r++) s[cls(r)] += b[r];
    return s;
  }
  /* 迫られたら退く、とどれくらい思っているか（0〜1） */
  function foldRead(pub) {
    const o = OPP[pub.opp];
    if (!o.pages.includes('F')) return o.prior.F;
    const ev = pub.evid.filter(e => e.page === 'F');
    let a = o.prior.F * 1.3, b = 1.3;
    for (let i = 0; i < ev.length; i++) {
      const k = Math.pow(o.decay, ev.length - 1 - i) * ev[i].w;
      a += ev[i].fold * k; b += k;
    }
    return a / b;
  }
  const winP = (b, c) => {
    let p = 0;
    for (let r = 1; r <= RANKS; r++) p += b[r] * (c > r ? 1 : c === r ? 0.5 : 0);
    return p;
  };

  /* ================= 相手の判断（pub と op だけを見る） ================= */
  const TILT = [0.55, 0.85, 1.15];

  /* 灯を寄せられたとき：降りる／受ける／寄せ返す */
  function decideFacing(pub, card, noise) {
    const o = OPP[pub.opp], a = pub.base;
    const L = LEVELS[pub.lv] * a, mine = LEVELS[pub.put.o] * a;
    const b = belief(pub, 'R');
    const p = winP(b, card);
    const ev = {
      fold: -mine,
      call: L * (2 * p - 1) + o.courage * L + noise[0] * o.noise * L * 0.8
    };
    if (pub.lv < pub.max) {
      const T = LEVELS[pub.lv + 1] * a, f = foldRead(pub) * 0.7;
      const pt = winP(belief(pub, 'R', TILT), card);
      ev.raise = f * L + (1 - f) * T * (2 * pt - 1) + o.aggr * a + (noise[0] * 0.5 + noise[1]) * o.noise * L * 0.6;
    }
    let act = 'fold';
    if (ev.call > ev.fold) act = 'call';
    if (ev.raise !== undefined && ev.raise > Math.max(ev.call, ev.fold)) act = 'raise';
    return { act, ev, p };
  }
  /* 自分から動ける番：そのまま／灯を寄せる */
  function decideOpen(pub, card, noise) {
    const o = OPP[pub.opp], a = pub.base;
    const quiet = pub.stayed.p;
    const b = quiet ? belief(pub, 'Q') : belief(flat(pub), 'flat');
    const bt = quiet ? belief(pub, 'Q', TILT) : belief(flat(pub), 'flat', TILT);
    const p = winP(b, card), pt = winP(bt, card), f = foldRead(pub);
    const T = LEVELS[1] * a;
    const ev = {
      stay: a * (2 * p - 1),
      raise: f * a + (1 - f) * T * (2 * pt - 1) + o.aggr * a + noise[0] * o.noise * a * 1.6
    };
    return { act: ev.raise > ev.stay ? 'raise' : 'stay', ev, p };
  }
  function flat(pub) { return { opp: '_flat', evid: [], seenP: pub.seenP }; }
  OPP._flat = { pages: [], prior: { flat: [1, 1, 1] }, decay: 1 };

  /* 幕の裏に置く人形を選ぶ。プレイヤーの札より先に決める */
  function choosePuppet(pub, hand, u) {
    const o = OPP[pub.opp], last = pub.act === pub.acts;
    const s = hand.slice().sort((x, y) => x - y), n = s.length;
    const w = s.map((r, i) => {
      const t = n > 1 ? i / (n - 1) : 1;
      if (last) return n > 2 && !i ? 0 : 0.15 + 3 * t * t; /* 結びに、わざわざいちばん弱い人形は出さない */
      switch (o.pick) {
        case 'honest': return 0.55 + 1.0 * t;
        case 'sly': return 0.5 + 1.1 * Math.abs(t - 0.45) * 2 * (t > 0.5 ? 1 : 0.9);
        case 'hunter': { const f = foldRead(pub); return 0.35 + (f > 0.55 ? 1.5 * (1 - t) + 0.45 * t : 1.4 * t + 0.35 * (1 - t)); }
        default: return 0.7 + 0.5 * t;
      }
    });
    let x = u * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < n; i++) { x -= w[i]; if (x <= 0) return s[i]; }
    return s[n - 1];
  }

  /* 「いま寄せたら降りるか」を、場に見えていることだけで見積もる（画面の一言に使う） */
  function predictFold(pub) {
    const q = Object.assign({}, pub, { lv: 1, put: { p: 1, o: 0 }, stayed: { p: false, o: false } });
    let f = 0, n = 0;
    for (let c = 1; c <= RANKS; c++) {
      if (pub.seenO.includes(c)) continue;
      for (const z of [-1, 0, 1]) { n++; if (decideFacing(q, c, [z, 0]).act === 'fold') f++; }
    }
    return n ? f / n : 0;
  }
  /* 「いま静かにしていたら寄せてくるか」 */
  function predictPush(pub, quiet) {
    const q = Object.assign({}, pub, { lv: 0, put: { p: 0, o: 0 }, stayed: { p: !!quiet, o: false } });
    let f = 0, n = 0;
    for (let c = 1; c <= RANKS; c++) {
      if (pub.seenO.includes(c)) continue;
      const k = 1 + 0.6 * (c - 5) / 5; /* 相手はやや強めの人形を置きがち。そのぶんだけ重く数える */
      for (const z of [-1, 0, 1]) { n += k; if (decideOpen(q, c, [z, 0]).act === 'raise') f += k; }
    }
    return n ? f / n : 0;
  }

  /* ================= 進行 ================= */
  function deal(s) {
    for (;;) {
      const d = [1, 2, 3, 4, 5, 6, 7, 8, 9];
      for (let i = 8; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
      const h = d.slice(0, 4);
      /* 最初の手もとには小物と大物を必ず一体ずつ。企む材料が初手からある */
      if (h.some(r => cls(r) === 0) && h.some(r => cls(r) === 2)) return { hand: h, box: d.slice(4) };
    }
  }
  function newMatch(opp, seed, opts) {
    opts = opts || {};
    const o = OPP[opp];
    const s = {
      v: 1, rng: seed | 0, phase: 'ready',
      pub: {
        opp, acts: o.acts, max: o.max || 2, act: 0, base: 1, lead: 'p',
        lights: { p: START_LIGHTS + (opts.lent || 0), o: o.lights || START_LIGHTS },
        lv: 0, put: { p: 0, o: 0 }, stayed: { p: false, o: false }, raised: { p: false, o: false }, last: null,
        toAct: null, seenP: [], seenO: [],
        m: opts.m || 1, evid: (opts.evid || []).map(e => Object.assign({}, e)),
        log: []
      },
      pp: null, op: null, dec: [], evNo: opts.evNo || 0, hidStreak: 0, truth: []
    };
    s.pp = deal(s); s.op = deal(s);
    return s;
  }
  function startAct(s) {
    const p = s.pub;
    p.act++;
    p.base = p.act === p.acts ? 2 : 1;
    p.lead = p.act % 2 === 1 ? 'p' : 'o';
    p.lv = 0; p.put = { p: 0, o: 0 }; p.stayed = { p: false, o: false }; p.raised = { p: false, o: false };
    p.last = null; p.toAct = null; p.pushed = false;
    s.dec = []; s.result = null;
    if (p.act > 1) for (const q of [s.pp, s.op]) if (q.box.length) q.hand.push(q.box.shift());
    s.pp.hand.sort((a, b) => a - b);
    s.pp.card = null;
    s.op.card = choosePuppet(p, s.op.hand, rnd(s));
    s.open = s.fast ? null : snapshot(p); /* 幕のはじめに帳面へ出ている読み。変化を告げるときの「前」 */
    s.phase = 'pick';
    return s;
  }
  function pick(s, rank) {
    if (s.phase !== 'pick' || !s.pp.hand.includes(rank)) return false;
    s.pp.card = rank;
    s.pp.hand = s.pp.hand.filter(r => r !== rank);
    s.op.hand = s.op.hand.filter(r => r !== s.op.card);
    s.pub.toAct = s.pub.lead;
    s.phase = s.pub.toAct === 'p' ? 'player' : 'opp';
    return true;
  }
  const other = x => (x === 'p' ? 'o' : 'p');
  function legal(s) {
    if (s.phase !== 'player') return [];
    const p = s.pub;
    if (p.put.p < p.lv) return p.lv < p.max ? ['fold', 'call', 'raise'] : ['fold', 'call'];
    return ['stay', 'raise'];
  }
  function apply(s, who, act) {
    const p = s.pub, foe = other(who);
    if (act === 'stay') {
      p.stayed[who] = true;
      if (p.stayed[foe]) return finish(s, null);
      turn(s, foe);
    } else if (act === 'raise') {
      p.lv++; p.put[who] = p.lv; p.raised[who] = true; p.last = who;
      if (who === 'o') p.pushed = true;
      turn(s, foe);
    } else if (act === 'call') {
      p.put[who] = p.lv;
      if (who === 'p') s.stood = true;
      finish(s, null);
    } else if (act === 'fold') finish(s, who);
  }
  function turn(s, who) { s.pub.toAct = who; s.phase = who === 'p' ? 'player' : 'opp'; }

  function playerAct(s, act) {
    if (!legal(s).includes(act)) return false;
    apply(s, 'p', act);
    return true;
  }
  function oppAct(s) {
    if (s.phase !== 'opp') return null;
    const p = s.pub, noise = [gauss(s), gauss(s)];
    const facing = p.put.o < p.lv;
    const d = facing ? decideFacing(p, s.op.card, noise) : decideOpen(p, s.op.card, noise);
    s.dec.push({ facing, noise, card: s.op.card, act: d.act, pub: JSON.parse(JSON.stringify(Object.assign({}, p, { log: [] }))) });
    apply(s, 'o', d.act);
    return d.act;
  }

  function finish(s, folder) {
    const p = s.pub, res = { folder, base: p.base, lv: p.lv };
    if (folder) {
      const L = LEVELS[p.put[folder]] * p.base;
      res.win = other(folder); res.stake = L;
    } else {
      const L = LEVELS[p.lv] * p.base, a = s.pp.card, b = s.op.card;
      res.win = a > b ? 'p' : a < b ? 'o' : null; res.stake = L;
      p.seenP.push(a); p.seenO.push(b);
    }
    if (res.win) {
      const lose = other(res.win), n = Math.min(res.stake, p.lights[lose]);
      p.lights[lose] -= n; p.lights[res.win] += n; res.moved = n;
    } else res.moved = 0;
    s.result = res;
    p.toAct = null;
    s.phase = folder === 'o' ? 'choose' : 'learn';
    if (folder === 'p') { /* 相手も、見せるか伏せるかを選ぶ */
      const o = OPP[p.opp], bluff = cls(s.op.card) === 0;
      const q = o.showWin >= 1 ? 1 : bluff ? o.showWin : o.showWin * 0.15;
      res.oShow = rnd(s) < q;
      if (res.oShow) p.seenO.push(s.op.card);
    }
    return res;
  }
  /* 相手が降りたあと、人形を見せる(true)か伏せる(false)か */
  function choose(s, show) {
    if (s.phase !== 'choose') return false;
    s.result.pShow = !!show;
    if (show) s.pub.seenP.push(s.pp.card);
    s.phase = 'learn';
    return true;
  }

  /* 一幕が終わり、相手が見立て帳を書きかえる */
  function learn(s) {
    if (s.phase !== 'learn') return null;
    const p = s.pub, o = OPP[p.opp], r = s.result;
    const before = s.open || snapshot(p, s.fast), added = [];
    const page = p.raised.p ? 'R' : 'Q';
    const seen = p.seenP.includes(s.pp.card);
    if (o.pages.includes(page)) {
      if (seen) {
        const v = [0, 0, 0]; v[cls(s.pp.card)] = o.seenW;
        added.push({ page, kind: 'seen', rank: s.pp.card, v, how: r.folder ? 'show' : 'duel' });
        if (page === 'R') s.hidStreak = 0;
      } else if (page === 'R' && r.folder === 'o') {
        s.hidStreak++;
        added.push({ page, kind: 'hidden', v: (s.hidStreak >= 3 ? o.hideTired : o.hide).slice() });
      }
    }
    if (o.pages.includes('F') && p.pushed) {
      const fold = r.folder === 'p' ? 1 : 0;
      added.push({ page: 'F', kind: fold ? 'fold' : 'stand', fold, w: 1.1, v: [0, 0, 0] });
    }
    for (const e of added) { e.id = ++s.evNo; e.act = p.act; e.opp = p.opp; e.m = p.m; p.evid.push(e); }
    r.credit = credit(s);
    p.log.push({
      act: p.act, base: p.base, raisedP: p.raised.p, raisedO: p.raised.o, lv: p.lv, folder: r.folder, win: r.win, moved: r.moved,
      p: seen ? s.pp.card : null, o: p.seenO.includes(s.op.card) ? s.op.card : null
    });
    s.truth.push({ act: p.act, p: s.pp.card, o: s.op.card, win: r.win, moved: r.moved, folder: r.folder, shown: !!r.pShow, credit: !!r.credit });
    r.before = before; r.after = snapshot(p, s.fast); r.added = added;
    s.phase = p.act >= p.acts || p.lights.p <= 0 || p.lights.o <= 0 ? 'over' : 'next';
    if (s.phase === 'over') s.won = p.lights.p >= p.lights.o;
    return r;
  }
  function snapshot(pub, light) {
    const o = OPP[pub.opp], x = {};
    if (o.pages.includes('R')) x.R = share(pub, 'R');
    if (o.pages.includes('Q')) x.Q = share(pub, 'Q');
    if (o.pages.includes('F')) x.F = foldRead(pub);
    if (!light) { x.fold = predictFold(pub); x.push = predictPush(pub, true); }
    return x;
  }

  /* 仕込みが効いたかの判定。
   * 相手の決断を、根拠を一つだけ抜いて同じ揺らぎでやり直す。
   * 決断が変わり、かつその幕でこちらが得をしていれば「その根拠が効いた」と言える。 */
  function credit(s) {
    const r = s.result, p = s.pub;
    if (r.win !== 'p') return null;
    const lie = r.folder === 'o' ? s.pp.card <= s.op.card : true;
    if (!lie) return null;
    let best = null;
    for (const d of s.dec) {
      const good = r.folder === 'o' ? d.act === 'fold' : d.act === 'call' || d.act === 'raise';
      if (!good) continue;
      for (const e of d.pub.evid) {
        const q = Object.assign({}, d.pub, { evid: d.pub.evid.filter(x => x.id !== e.id) });
        if (e.kind === 'seen' && e.m === p.m && e.how === 'show') q.seenP = q.seenP.filter(x => x !== e.rank);
        const alt = d.facing ? decideFacing(q, d.card, d.noise) : decideOpen(q, d.card, d.noise);
        if (alt.act === d.act) continue;
        if (r.folder !== 'o' && alt.act !== 'fold' && alt.act !== 'stay' && !(d.act === 'raise' && alt.act === 'call')) continue;
        const score = (e.how === 'show' ? 3 : 0) + (e.kind === 'rumor' ? 2 : 0) + (e.kind === 'hidden' ? 2 : 0) + e.id * 0.001;
        if (!best || score > best.score) best = { score, id: e.id, did: d.act, would: alt.act, e };
      }
    }
    return best;
  }

  /* 坂をのぼる噂：前の相手が最後に抱いていた見立てを、頂の相手への根拠にする */
  function rumorsFrom(list) {
    const ev = []; let id = 0;
    for (const m of list) {
      const snap = m.snap;
      if (snap.R) ev.push({ id: ++id, page: 'R', kind: 'rumor', from: m.opp, v: snap.R.map(x => x * 1.0) });
      if (snap.Q) ev.push({ id: ++id, page: 'Q', kind: 'rumor', from: m.opp, v: snap.Q.map(x => x * 0.9) });
      if (snap.F !== undefined) ev.push({ id: ++id, page: 'F', kind: 'rumor', from: m.opp, fold: snap.F, w: 1.2, v: [0, 0, 0] });
    }
    return { evid: ev, evNo: id };
  }

  return {
    RANKS, LEVELS, START_LIGHTS, NAMES, CLASS_NAMES, OPP, ORDER, cls,
    newMatch, startAct, pick, legal, playerAct, oppAct, choose, learn,
    weights, belief, share, foldRead, snapshot, predictFold, predictPush,
    decideFacing, decideOpen, choosePuppet, rumorsFrom, rnd, winP
  };
});
