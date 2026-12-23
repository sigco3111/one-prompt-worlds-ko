// 技の性能。コマ数は 60fps 基準。act=[当たりの出る最初, 最後]、tot=全体、kind: h横 v縦 t突き k蹴り
// dmg 威力 / st 硬直を与える時間(命中) / gs 同(防御) / gd 守りのひび / kb 後退 / fx 命中時の結果 / cx 連携 {次:[ボタン,受付開始,受付終了]} / trk 相手を追う[1コマの角度, 追う最後のコマ]
export const MOVES = {
  luce: {
    h1: { name: "가로 베기", a: 'h1', kind: 'h', act: [10, 16], tot: 29, dmg: 7, st: 22, gs: 14, gd: 7, kb: 0.9, trk: [5, 11], stop: 5, cx: { h2: ['J', 14, 27], fk: ['K', 14, 27] } },
    h2: { name: "되베기", a: 'h2', kind: 'h', act: [9, 15], tot: 35, dmg: 8, st: 25, gs: 14, gd: 8, kb: 1.1, trk: [5, 10], stop: 6, cx: { v3: ['K', 14, 28] } },
    v3: { name: "뛰어 베기", a: 'v3', kind: 'v', act: [14, 19], tot: 43, dmg: 14, st: 30, gs: 17, gd: 16, kb: 2.6, fx: 'kd', trk: [2.4, 9], stop: 9, heavy: 1 },
    v1: { name: "세로 베기", a: 'v1', kind: 'v', act: [16, 21], tot: 39, dmg: 15, st: 28, gs: 17, gd: 15, kb: 1.4, trk: [1.6, 9], stop: 8, heavy: 1, cx: { v2: ['K', 22, 33] } },
    v2: { name: "올려 베기", a: 'v2', kind: 'v', act: [11, 18], tot: 41, dmg: 11, st: 28, gs: 16, gd: 13, kb: 2.2, trk: [2, 8], stop: 8, heavy: 1 },
    fh: { name: "내딛어 베기", a: 'fh', kind: 'h', act: [17, 23], tot: 41, dmg: 12, st: 28, gs: 15, gd: 12, kb: 2.0, trk: [5, 16], stop: 7, heavy: 1 },
    fk: { name: "등불 꿰기 (찌르기)", a: 'fk', kind: 't', spd: 0.84, act: [13, 20], tot: 44, dmg: 11, st: 27, gs: 13, gd: 9, kb: 2.0, trk: [2.0, 8], stop: 7, r: 0.04 },
    bh: { name: "물러 베기", a: 'bh', kind: 'h', act: [13, 19], tot: 34, dmg: 9, st: 24, gs: 14, gd: 7, kb: 1.3, trk: [5, 13], stop: 6 },
    bk: { name: "떠오르는 달", a: 'bk', kind: 'v', act: [17, 24], tot: 47, dmg: 10, st: 30, gs: 14, gd: 14, kb: 0.7, fx: 'air', trk: [2, 12], stop: 9, heavy: 1 },
    k1: { name: "앞차기", a: 'k1', kind: 'k', limb: 'L', act: [10, 16], tot: 31, dmg: 6, st: 21, gs: 16, gd: 16, kb: 1.7, trk: [4, 9], stop: 5 },
    fl: { name: "돌려차기", a: 'fl', kind: 'k', limb: 'R', act: [15, 22], tot: 43, dmg: 10, st: 30, gs: 18, gd: 20, kb: 3.0, fx: 'kd', trk: [3.4, 11], stop: 9, heavy: 1 },
    rip: { name: "받아치기", a: 'rip', kind: 'h', act: [7, 13], tot: 37, dmg: 18, st: 32, gs: 18, gd: 20, kb: 2.2, trk: [7, 10], stop: 11, heavy: 1 },
    sp1: { name: "비기 · 불씨 잇기", a: 'sp1', kind: 't', act: [14, 22], tot: 45, dmg: 8, st: 44, gs: 20, gd: 26, kb: 0.4, trk: [4, 15], stop: 11, heavy: 1, sp: 1, r: 0.10, next: 'sp2', inv: [3, 14] },
    sp2: { name: "비기 · 불씨 잇기", a: 'sp2', kind: 'v', act: [8, 12], act2: [32, 37], tot: 62, dmg: 8, dmg2: 22, st: 40, gs: 18, gd: 20, kb: 0.3, kb2: 3.8, fx2: 'kd', trk: [6, 31], stop: 8, stop2: 15, heavy: 1, sp: 1, inv: [0, 40] },
  },
  galan: {
    h1: { name: "쓸어치기", a: 'h1', kind: 'h', act: [23, 31], tot: 55, dmg: 13, st: 30, gs: 19, gd: 16, kb: 2.0, trk: [3.4, 23], stop: 8, heavy: 1, cx: { h2: ['J', 33, 48] } },
    h2: { name: "되쓸기", a: 'h2', kind: 'h', act: [19, 27], tot: 60, dmg: 14, st: 30, gs: 19, gd: 18, kb: 2.8, trk: [3.4, 20], stop: 9, heavy: 1, cx: { v1: ['K', 32, 46] } },
    v1: { name: "내려찍기", a: 'v1', kind: 'v', act: [31, 37], tot: 70, dmg: 22, st: 36, gs: 24, gd: 34, kb: 1.6, fx: 'kd', trk: [2.0, 24], stop: 11, heavy: 1, slam: 36, warp: 24 },
    t1: { name: "화로 찌르기", a: 't1', kind: 't', act: [18, 25], tot: 47, dmg: 14, st: 28, gs: 18, gd: 15, kb: 3.0, trk: [2.4, 15], stop: 8, heavy: 1, r: 0.06 },
    bt: { name: "자루 치기", a: 'bt', kind: 'h', butt: 1, act: [10, 17], tot: 34, dmg: 8, st: 24, gs: 15, gd: 10, kb: 1.8, trk: [4, 11], stop: 6 },
    k1: { name: "내딛어 차기", a: 'k1', kind: 'k', limb: 'R', act: [13, 20], tot: 42, dmg: 8, st: 26, gs: 20, gd: 24, kb: 3.6, trk: [3, 12], stop: 7 },
    big: { name: "필살기 · 배웅불", a: 'big', kind: 'v', act: [54, 61], tot: 106, dmg: 36, st: 40, gs: 30, gd: 100, kb: 4.2, fx: 'kd', trk: [2.2, 47], stop: 15, heavy: 1, sp: 1, slam: 60, armor: [18, 58] },
  },
};
export const STATS = {
  luce: { hp: 130, fwd: 0.036, back: 0.029, side: 0.027, dash: [17, 1.55], bstep: [19, 1.30], sstep: [19, 1.02], turn: 7.5, body: 0.30, hurt: { t: 0.145, h: 0.115, l: 0.075 }, wpn: [0.06, 0.85] },
  galan: { hp: 165, fwd: 0.026, back: 0.020, side: 0.019, dash: [22, 1.45], bstep: [24, 1.10], sstep: [23, 0.85], turn: 5.5, body: 0.40, hurt: { t: 0.215, h: 0.15, l: 0.10 }, wpn: [0.62, 1.52] },
};
