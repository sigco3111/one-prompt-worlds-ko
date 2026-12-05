// LUMEN REEL Beyond — 光学実験室（試し照射と、組み替えの前後の比較）
// 本番の状態（G.S）からリールの「写し」を作り、写しだけを動かす。
//   ・光の計算は sim.js の LR.compute / LR.windowOf / LR.spin をそのまま使う（試験専用の計算はしない）
//   ・乱数は実験用の rs を持つ（本番の S.rs は読みも書きもしない）
//   ・種火が育つのも写しだけ。貨幣・ゼンマイ・舟・カモメ・記録・保存には触れない
//   ・鏡の回転（Phase 3F-2）も本番と同じ決まりで試せる。実験室では無料。光を放つと元の向きに戻る
// ブラウザでは window.LRLAB、node では module.exports として使う。
(function (root) {
  'use strict';
  const LR = root.LR || (typeof require !== 'undefined' ? require('./sim.js') : null);
  const LAB = {};
  const mod = (a, n) => ((a % n) + n) % n;
  const clone = o => JSON.parse(JSON.stringify(o));

  // 本番のリールの写し（カモメは連れてこない。停止位置は keep があればそれを使う）
  function copyReels(reels, keep) {
    return reels.map((r, c) => {
      const strip = r.strip.map(cell => { const x = clone(cell); delete x.gull; return x; });
      const p = keep && keep[c] != null ? keep[c] : r.pos;
      return { strip: strip, pos: mod(p, strip.length) };
    });
  }
  // 組み立ての中身（停止位置を除く）が同じか
  LAB.sameBuild = function (a, b) {
    if (!a || !b || a.src !== b.src || a.reels.length !== b.reels.length) return false;
    for (let c = 0; c < a.reels.length; c++) {
      const x = a.reels[c].strip, y = b.reels[c].strip;
      if (x.length !== y.length) return false;
      for (let i = 0; i < x.length; i++) if (x[i].t !== y[i].t || x[i].lv !== y[i].lv || (x[i].n || 0) !== (y[i].n || 0)) return false;
    }
    return true;
  };
  LAB.buildOf = function (S) { return { src: S.src, reels: copyReels(S.reels).map(r => ({ strip: r.strip })) }; };

  // 実験室を作る。seed は実験用の乱数の種（本番の乱数とは別）
  LAB.create = function (S, seed) {
    const lab = { S: null, holds: [], flips: [], phase: 'aim', base: null, baseLabel: 'entry', last: null, shots: 0, grown: false, seed: seed | 0 };
    LAB.sync(lab, S, true);
    return lab;
  };
  // 工房の最新の組み立てを写しに反映する（停止位置はなるべく保つ。実験で育てた種火は本番の値に戻る）
  LAB.sync = function (lab, S, first) {
    const keep = lab.S ? lab.S.reels.map(r => r.pos) : null;
    lab.S = { reels: copyReels(S.reels, first ? null : keep), src: S.src, rs: lab.S ? lab.S.rs : (lab.seed || 1), tokens: 1e9 };
    lab.holds = lab.S.reels.map((r, c) => !!lab.holds[c]);
    lab.flips = [];   // 組み立てが変わるので、回転の予約は外す
    lab.grown = false;
    lab.last = null;
    return lab;
  };
  LAB.window = lab => LR.windowOf(lab.S);
  // 鏡の回転の予約（本番の G.flips と同じく、リールの番号と帯の中の位置）を、いまの窓のビットに直す
  LAB.flipBits = function (lab) {
    let bits = 0;
    for (const f of lab.flips || []) {
      const r = lab.S.reels[f.c]; if (!r) continue;
      const row = mod(f.i - r.pos, r.strip.length);
      if (row < 3) bits |= LR.flipBit(f.c, row);
    }
    return bits;
  };
  // 窓の外へ出た部品の予約を外す。外した数を返す
  function keepFlips(lab) {
    const n0 = (lab.flips || []).length;
    lab.flips = (lab.flips || []).filter(f => { const r = lab.S.reels[f.c]; return r && mod(f.i - r.pos, r.strip.length) < 3; });
    return n0 - lab.flips.length;
  }
  LAB.preview = lab => LR.compute(LAB.window(lab), lab.S.src, LAB.flipBits(lab));
  // 鏡を回す・戻す（実験室では無料）。返り値：'on'・'off'、回せないコマなら null
  LAB.toggleFlip = function (lab, c, row) {
    const r = lab.S.reels[c];
    if (!r || row < 0 || row > 2 || !LR.canFlip(LR.cellAt(r, row, 0))) return null;
    const i = mod(r.pos + row, r.strip.length), k = lab.flips.findIndex(f => f.c === c && f.i === i);
    lab.last = null;
    if (k >= 0) { lab.flips.splice(k, 1); return 'off'; }
    lab.flips.push({ c: c, i: i });
    return 'on';
  };

  // 回す（固定したリールは回らない。ゼンマイは使わない）
  LAB.spin = function (lab) {
    const holds = lab.holds.slice(), old = lab.S.reels.map(r => r.pos);
    lab.S.tokens = 1e9;
    LR.spin(lab.S, holds);
    lab.S.tokens = 1e9;
    lab.flips = [];
    lab.last = null;
    return { holds: holds, old: old };
  };
  // ずらす（何コマでも、無料で。すぐに停止位置へ反映する）
  LAB.nudge = function (lab, c, d) {
    const r = lab.S.reels[c]; if (!r) return null;
    r.pos = mod(r.pos + d, r.strip.length);
    lab.dropped = keepFlips(lab);   // 回した鏡が窓の外へ出たら、予約は外れる（本番と同じ）
    lab.last = null;
    return r.pos;
  };
  LAB.toggleHold = function (lab, c) { if (c >= lab.holds.length) return null; lab.holds[c] = !lab.holds[c]; return lab.holds[c]; };
  // 光を放つ：本番と同じ計算。種火は写しの中だけで育つ
  LAB.shine = function (lab) {
    const win = LAB.window(lab), bits = LAB.flipBits(lab);
    const res = LR.compute(win, lab.S.src, bits);
    lab.flips = [];   // 光を放つと、回した鏡は元の向きに戻る（本番と同じ）
    const grewFrom = [];
    for (const q of res.grow) { grewFrom.push({ c: q.c, r: q.r, n: win[q.c][q.r].n }); win[q.c][q.r].n++; }
    if (res.grow.length) lab.grown = true;
    lab.shots++;
    lab.last = { res: res, pos: lab.S.reels.map(r => r.pos), grew: grewFrom, flips: bits };
    return lab.last;
  };

  // ---------- 比べる ----------
  // 変更前（基準）の組み立てを覚える。label：'entry'（工房に入ったとき）／'mark'（記録した構成）
  LAB.setBase = function (lab, S, label) { lab.base = LAB.buildOf(S); lab.baseLabel = label || 'mark'; return lab.base; };
  // 基準の組み立てを、いまの写しと「同じ停止位置」で計算する。
  // リールの長さが違うときは、同じ番号のコマ（長さで割った余り）で比べ、その旨を notes に入れる。
  // 組み替えの効果を見るためのものなので、鏡の回転は入れずに比べる（回転の予約があっても、前・後ともに回転なし）。
  LAB.compare = function (lab, cur) {
    if (!lab.base) return null;
    const nowS = lab.S;
    const notes = [];
    const baseS = { reels: lab.base.reels.map((r, c) => {
      const p = nowS.reels[c] ? nowS.reels[c].pos : 0;
      if (nowS.reels[c] && nowS.reels[c].strip.length !== r.strip.length) notes.push({ kind: 'length', c: c, from: r.strip.length, to: nowS.reels[c].strip.length });
      return { strip: r.strip, pos: mod(p, r.strip.length) };
    }), src: lab.base.src };
    if (lab.base.reels.length !== nowS.reels.length) notes.push({ kind: 'reels', from: lab.base.reels.length, to: nowS.reels.length });
    if (lab.base.src !== nowS.src) notes.push({ kind: 'src', from: lab.base.src, to: nowS.src });
    if (lab.grown) notes.push({ kind: 'grown' });
    const n = Math.min(baseS.reels.length, nowS.reels.length);
    const before = LR.compute(LR.windowOf({ reels: baseS.reels.slice(0, n) }), baseS.src);
    const after = cur && !(lab.flips && lab.flips.length) ? cur : LR.compute(LAB.window(lab), lab.S.src);
    const same = LAB.sameBuild(lab.base, { src: nowS.src, reels: nowS.reels });
    return { before: before, after: after, same: same, notes: notes, exact: !notes.some(x => x.kind === 'length' || x.kind === 'reels') };
  };

  // ---------- 種火に入る光 ----------
  // 窓の中の種火それぞれに、入ってくる光（p）と、照射で育つかどうか
  LAB.emberInfo = function (win, res) {
    const out = [];
    for (let c = 0; c < win.length; c++) for (let r = 0; r < 3; r++) {
      const cell = win[c][r];
      if (cell.t !== 'ember' || cell.gull) continue;
      const p = res.cols[c].links[r].p;
      out.push({ c: c, r: r, p: p, n: cell.n, grow: p >= cell.n && cell.n < LR.EMBER_MAX });
    }
    return out;
  };

  // ---------- リールの中身 ----------
  // 部品の数と、窓（続いた三コマ）にその部品が入る停止位置の数
  LAB.density = function (strip) {
    const len = strip.length, count = {}, seen = {};
    for (const cell of strip) count[cell.t] = (count[cell.t] || 0) + 1;
    for (let p = 0; p < len; p++) {
      const here = {};
      for (let r = 0; r < 3; r++) here[strip[mod(p + r, len)].t] = 1;
      for (const t in here) seen[t] = (seen[t] || 0) + 1;
    }
    return { len: len, count: count, window: seen };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = LAB;
  else root.LRLAB = LAB;
})(typeof window !== 'undefined' ? window : globalThis);
