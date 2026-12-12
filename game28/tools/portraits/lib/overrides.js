// 重点人物などの個別調整
// 乱数で作った遺伝子（genome.js）を、肖像画の記録や伝記の記述に合わせて上書きする。
// 出典と調整の理由は portraits/SOURCES_portraits.md にまとめている。
'use strict';
const U = require('./util');
const { clamp, mix, shade, hsl } = U;

// 顔の輪郭（最終値で指定）から、あごの幅・頭の大きさなど従属する値を計算し直す
function reshape(g, f) {
  const nl0 = g.nose.len, mv0 = g.mouth.v, eb0 = g.earBot;
  if (f.fat !== undefined) g.fat = f.fat;
  if (f.thin !== undefined) g.thin = f.thin;
  if (f.W !== undefined) g.W = f.W;
  const jwK = f.jwK !== undefined ? f.jwK : (g.jw - g.fat * 2.5) / g.W;
  if (f.cw !== undefined) g.cw = f.cw;
  if (f.chinY !== undefined) g.chinY = f.chinY;
  g.jw = g.W * jwK + g.fat * 2.5;
  g.jy = g.chinY * 0.63;
  g.sk = g.W * 1.04 + 1.6 + (g.child ? 2.5 : 0);
  g.crown = -58 - (g.W - 33) * 0.35 - (g.child ? 6 : 0);
  return { nl0, mv0, eb0 };
}
// 鼻の長さを変えたら口と耳の位置をずらす
function follow(g, r) {
  const dn = g.nose.len - r.nl0;
  g.mouth.v = r.mv0 + dn + (g._dmv || 0);
  if (g.mouth.v > g.chinY - 9) g.mouth.v = g.chinY - 9;
  g.earBot = r.eb0 + dn;
}
// 髪の色と白髪の割合から、髪・髭・眉の色を作り直す
function recolor(g, base, grey) {
  if (base) g.hairBase = base;
  if (grey !== undefined) g.grey = grey;
  const hc = g.hairBase;
  g.hairC = mix(hc, '#d6d1c7', clamp(g.grey * 0.9, 0, 0.92));
  const beardBase = g.isEU ? mix(hc, '#8a5a30', 0.15) : hc;
  g.fh.color = mix(beardBase, '#e2ddd4', clamp(g.grey * 1.05 + 0.05, 0, 0.95));
  g.brow.color = mix(g.isEU ? shade(hc, 0.1) : hc, '#cfcac0', clamp(g.grey * 0.7, 0, 0.8));
  if (g.female) g.brow.color = mix(g.brow.color, g.skin, 0.2);
}
function skin(g, H, S, L) {
  g.skin = hsl(H, S, L);
  g.lip = mix(g.skin, g.female ? '#b8485a' : '#a24c44', g.female ? 0.55 : 0.38);
}

const O = {
  // ---- 日本 ----
  // 織田信長（31歳）：狩野宗秀筆の肖像（長興寺）に拠る。面長で細面、細い口髭と顎の小さな髭、鋭い目。烏帽子と肩衣（木瓜紋）。
  nobunaga(g) {
    const r = reshape(g, { W: 31.4, jwK: 0.78, cw: 9.4, chinY: 56.5, fat: 0, thin: 0.55 });
    g.yaw = -0.15;
    Object.assign(g.eye, { lid: 'mono', w: 6.2, h: 2.35, tilt: 1.9, sep: 14.2 });
    g.socket = 0.35;
    Object.assign(g.brow, { th: 2.1, ang: 2.4, arch: 0.7, h: 9.2 });
    Object.assign(g.nose, { bridge: 'straight', len: 23.5, w: 7.0, proj: 9 });
    Object.assign(g.mouth, { w: 8.6, ul: 1.4, ll: 2.0 });
    follow(g, r);
    g.expr = 'stern';
    g.cheekbone = 0.7;
    Object.assign(g.fh, { mus: 'thin', beard: 'tuft', len: 4.5, density: 0.55, droop: 0.6, curl: 0 });
    skin(g, 31, 38, 78);
    recolor(g, '#1d1612', 0);
    g.stubble = 0.03;
    g.ctx = { forceVariant: 'kataginu' };
    g.cos = { eboshi: true, ebType: 'ori', ebLean: -3, outer: '#cfc5ae', mon: 'mokko', pat: null };
  },
  // 武田信玄（44歳）：永禄2年（1559）に出家した入道の姿。剃髪、濃い髭、恰幅のよい体。
  shingen(g) {
    const r = reshape(g, { W: 36.6, jwK: 0.9, cw: 14, chinY: 49, fat: 0.85, thin: 0 });
    g.yaw = -0.12;
    Object.assign(g.eye, { lid: 'mono', w: 6.6, h: 2.45, tilt: 1.1, sep: 15.4 });
    Object.assign(g.brow, { th: 3.6, ang: 0.8, arch: 1.4, h: 9.6 });
    Object.assign(g.nose, { bridge: 'straight', len: 20.5, w: 8.8, proj: 8.5 });
    Object.assign(g.mouth, { w: 10.4, ul: 2.0, ll: 3.0 });
    follow(g, r);
    g.expr = 'stern';
    Object.assign(g.fh, { mus: 'full', beard: 'full', len: 7, density: 0.95, droop: 0.4, curl: 0 });
    skin(g, 27, 44, 72);
    recolor(g, '#1d1612', 0.12);
    g.cos = { hood: null, robe: '#2a2624', kesa: '#a8823e' };
  },
  // 上杉謙信（35歳、当時は輝虎）：白い行人包の僧形。細面で鋭い眼差し。存命中の肖像は残らないので後世の像と伝記に拠る創作。
  kenshin(g) {
    const r = reshape(g, { W: 31.8, jwK: 0.8, cw: 9.8, chinY: 54, fat: 0, thin: 0.5 });
    g.yaw = 0.14;
    Object.assign(g.eye, { lid: 'mono', w: 6.3, h: 2.3, tilt: 1.7 });
    Object.assign(g.brow, { th: 2.4, ang: 2.0, arch: 0.9, h: 9.4 });
    Object.assign(g.nose, { bridge: 'straight', len: 22.5, w: 7.2, proj: 9 });
    Object.assign(g.mouth, { w: 9, ul: 1.5, ll: 2.3 });
    follow(g, r);
    g.expr = 'stern';
    Object.assign(g.fh, { mus: 'thin', beard: 'tuft', len: 3, density: 0.45, droop: 0.4, curl: 0 });
    skin(g, 30, 36, 77);
    recolor(g, '#1d1612', 0.05);
    g.cos = { hood: 'gyonin', robe: '#2a2624', kesa: '#7a4a2a' };
  },
  // 毛利元就（68歳）：毛利博物館の肖像に拠る。細面、口髭と顎髭（白髪まじり）、烏帽子と直垂。
  motonari(g) {
    const r = reshape(g, { W: 32.2, jwK: 0.8, cw: 9.8, chinY: 54.5, fat: 0, thin: 0.45 });
    g.yaw = -0.1;
    Object.assign(g.eye, { lid: 'hooded', w: 6, h: 2.35, tilt: 0.9 });
    Object.assign(g.brow, { th: 2.0, ang: 0.4, arch: 1.0, h: 9.4 });
    Object.assign(g.nose, { bridge: 'straight', len: 22.5, w: 7.6, proj: 9 });
    Object.assign(g.mouth, { w: 9.2, ul: 1.4, ll: 2.2 });
    follow(g, r);
    g.expr = 'calm';
    g.wr = 0.95; g.sag = 0.75;
    Object.assign(g.fh, { mus: 'thin', beard: 'goatee', len: 8, density: 0.6, droop: 1.2, curl: 0 });
    recolor(g, '#1d1612', 0.85);
    g.ctx = { forceVariant: 'hitatare' };
    g.cos = { ebType: 'tate' };
  },
  // 松平家康（22歳）：青年期の肖像はないので創作。若い丸顔、葵紋。
  ieyasu(g) {
    const r = reshape(g, { W: 35.6, jwK: 0.87, cw: 12.8, chinY: 47.5, fat: 0.4, thin: 0 });
    g.yaw = 0.12;
    Object.assign(g.eye, { lid: 'mono', w: 6.1, h: 2.75, tilt: 0.9 });
    Object.assign(g.brow, { th: 2.7, ang: 0.6, arch: 1.1, h: 9.6 });
    Object.assign(g.nose, { bridge: 'low', len: 19.5, w: 8.4, proj: 7 });
    Object.assign(g.mouth, { w: 9.6, ul: 2.0, ll: 3.0 });
    follow(g, r);
    g.expr = 'calm';
    Object.assign(g.fh, { mus: 'none', beard: 'none', len: 0 });
    g.stubble = 0.03;
    skin(g, 31, 40, 77);
    recolor(g, '#1d1612', 0);
    g.ctx = { forceVariant: 'kataginu' };
    g.cos = { mon: 'aoi', eboshi: false };
  },

  // ---- 東アジア・内陸 ----
  // 嘉靖帝（58歳）：國立故宮博物院「明世宗坐像」に拠る。細面、細く長い口髭と三筋の顎髭、翼善冠、黄色の龍袍。
  jiajing(g) {
    const r = reshape(g, { W: 31.8, jwK: 0.8, cw: 9.6, chinY: 55, fat: 0, thin: 0.45 });
    g.yaw = 0.08;
    Object.assign(g.eye, { lid: 'mono', w: 6, h: 2.4, tilt: 1.2 });
    Object.assign(g.brow, { th: 2.0, ang: 1.4, arch: 0.8, h: 9.6 });
    Object.assign(g.nose, { bridge: 'straight', len: 22.5, w: 7.4, proj: 8.5 });
    Object.assign(g.mouth, { w: 9, ul: 1.5, ll: 2.2 });
    follow(g, r);
    g.expr = 'calm';
    Object.assign(g.fh, { mus: 'long', beard: 'thinlong', len: 16, density: 0.6, droop: 0.8, curl: 0 });
    recolor(g, '#1d1612', 0.12);
    g.cos = { emblem: 'sunmoon' };
  },
  // アルタン・ハーン（58歳）：同時代の肖像はなく創作。日焼けした肌、まばらな髭、広い頬骨、毛皮の帽子。
  altan(g) {
    const r = reshape(g, { W: 35.6, jwK: 0.9, cw: 12.6, chinY: 50, fat: 0.25, thin: 0 });
    g.yaw = -0.1;
    g.cheekbone = 1;
    Object.assign(g.eye, { lid: 'mono', w: 6.2, h: 2.3, tilt: 1.8 });
    Object.assign(g.brow, { th: 2.4, ang: 1.6, arch: 0.6, h: 9.8 });
    Object.assign(g.nose, { bridge: 'low', len: 20.5, w: 8.6, proj: 7.5 });
    Object.assign(g.mouth, { w: 10, ul: 1.8, ll: 2.6 });
    follow(g, r);
    g.expr = 'stern';
    g.wr = 0.85; g.sag = 0.45;
    Object.assign(g.fh, { mus: 'droop', beard: 'sparse', len: 8, density: 0.5, droop: 2, curl: 0 });
    skin(g, 24, 46, 55);
    recolor(g, '#1d1612', 0.55);
    g.cos = { fur: '#4a3424', crown: '#8a2a22' };
  },
  // バインナウン（49歳）：同時代の肖像はなく創作。がっしりした顔、ビルマの王冠。
  bayinnaung(g) {
    const r = reshape(g, { W: 35.4, jwK: 0.92, cw: 13.4, chinY: 49.5, fat: 0.2, thin: 0 });
    g.yaw = 0.1;
    Object.assign(g.eye, { lid: 'double', w: 6.3, h: 2.8, tilt: 0.6 });
    Object.assign(g.brow, { th: 2.8, ang: 1.0, arch: 1.0, h: 9.2 });
    Object.assign(g.nose, { bridge: 'low', len: 20.5, w: 9, proj: 8 });
    Object.assign(g.mouth, { w: 10.4, ul: 2.2, ll: 3.0 });
    follow(g, r);
    g.expr = 'stern';
    Object.assign(g.fh, { mus: 'thin', beard: 'none', len: 0, density: 0.5, droop: 0.6 });
    recolor(g, '#1d1612', 0.1);
  },

  // ---- イスラーム世界・インド ----
  // スレイマン1世（71歳）：メルヒオール・ロルク（1559年写生）の版画とナッカーシュ・オスマンの細密画に拠る。
  // 痩せた顔、鷲鼻、白い口髭と短い顎髭、羽根飾りのついた大きな白いターバン、毛皮の長衣。
  suleiman(g) {
    const r = reshape(g, { W: 31.6, jwK: 0.78, cw: 9.4, chinY: 54, fat: 0, thin: 0.9 });
    g.yaw = -0.18;
    Object.assign(g.eye, { lid: 'hooded', w: 6.1, h: 2.7, tilt: 0.2 });
    g.socket = 1;
    Object.assign(g.brow, { th: 2.4, ang: 0.4, arch: 1.4, h: 8.6 });
    Object.assign(g.nose, { bridge: 'aquiline', len: 24, w: 7, proj: 14.5, hump: 3.4 });
    Object.assign(g.mouth, { w: 9.2, ul: 1.3, ll: 2.0 });
    follow(g, r);
    g.expr = 'calm';
    g.wr = 1; g.sag = 0.8;
    Object.assign(g.fh, { mus: 'droop', beard: 'short', len: 6, density: 0.7, droop: 1.6, curl: 0 });
    recolor(g, '#33231a', 0.97);
    g.cos = { outer: '#7a1e22', fur: true };
  },
  // アクバル（23歳）：ジャハーンギールの回想録の記述（小麦色の肌、黒い目と眉、鼻の左のほくろ）と『アクバル・ナーマ』の挿絵に拠る。
  // 口髭だけで顎髭はない。宝石の羽根飾りのついたムガルのターバン。
  akbar(g) {
    const r = reshape(g, { W: 34.2, jwK: 0.86, cw: 11.6, chinY: 49.5, fat: 0.25, thin: 0 });
    g.yaw = -0.14;
    Object.assign(g.eye, { lid: 'double', w: 6.4, h: 3.0, tilt: 0.4 });
    Object.assign(g.brow, { th: 3.0, ang: 0.8, arch: 1.2, h: 8.6 });
    Object.assign(g.nose, { bridge: 'straight', len: 21.5, w: 7.6, proj: 11 });
    Object.assign(g.mouth, { w: 9.8, ul: 1.9, ll: 2.8 });
    follow(g, r);
    g.expr = 'calm';
    g.iris = '#2e1c10';
    Object.assign(g.fh, { mus: 'full', beard: 'none', len: 0, density: 0.8, droop: 0.8, curl: 0 });
    g.stubble = 0.05;
    skin(g, 30, 42, 60);
    recolor(g, '#1d1612', 0);
    // 本人から見て鼻の左（見る側から右）にほくろ
    g.marks = [[4.6, g.nose.len - 3.2, 1.05, 3.5]];
    g.cos = { turbanC: '#e8d8b0', robe: '#ece6d6', sheer: true, royal: true, neck2: 40 };
  },

  // ---- ヨーロッパ ----
  // エリザベス1世（32歳）：ハンプデンの肖像（1563〜67年頃）とクロプトンの肖像に拠る。
  // 赤みの金髪、白い肌、黒っぽい目、細く弓なりの眉、やや鉤鼻。フレンチフード、真珠、小さめの襞襟、深紅の衣装。
  elizabeth(g) {
    const r = reshape(g, { W: 31.6, jwK: 0.74, cw: 8.4, chinY: 53.5, fat: 0, thin: 0.2 });
    g.yaw = 0.16;
    Object.assign(g.eye, { lid: 'double', w: 6.0, h: 3.0, tilt: 0.3, crease: 2.2 });
    g.iris = '#3a2416';
    Object.assign(g.brow, { th: 0.9, ang: 1.0, arch: 2.4, h: 10.4 });
    Object.assign(g.nose, { bridge: 'aquiline', len: 21.5, w: 5.8, proj: 12, hump: 1.8 });
    Object.assign(g.mouth, { w: 7.4, ul: 1.5, ll: 2.3 });
    follow(g, r);
    g.expr = 'calm';
    skin(g, 22, 40, 87);
    g.blushK = 0.3;
    recolor(g, '#b0602c', 0);
    g.brow.color = '#b8885a';
    g.cos = { dress: '#7a1a22', hoodBand: '#1c1a18', pendant: '#a8281e', pat: null };
  },
  // フェリペ2世（38歳）：ソフォニスバ・アングイッソラの肖像（プラド美術館）に拠る。
  // 黒い服に金羊毛騎士団の頸飾、短い金色の顎髭、ハプスブルク家の突き出た顎と下唇、明るい色の目。
  philip2(g) {
    const r = reshape(g, { W: 32.4, jwK: 0.84, cw: 12.2, chinY: 55, fat: 0, thin: 0.2 });
    g.yaw = -0.18;
    Object.assign(g.eye, { lid: 'double', w: 6.2, h: 3.0, tilt: -0.3 });
    g.iris = '#5d7890';
    Object.assign(g.brow, { th: 1.9, ang: 0.2, arch: 1.0, h: 7.6 });
    Object.assign(g.nose, { bridge: 'straight', len: 22.5, w: 6.4, proj: 12 });
    Object.assign(g.mouth, { w: 9.0, ul: 1.6, ll: 3.8 });
    g._dmv = 0.6;
    follow(g, r);
    g.expr = 'calm';
    Object.assign(g.fh, { mus: 'thin', beard: 'short', len: 3.5, density: 0.4, droop: 0.4, curl: 0, cheek: 0.2 });
    skin(g, 24, 40, 80);
    recolor(g, '#a8864f', 0);
    g.recede = 0.25;
    g.ctx = { hairOpt: { hl: -36, th: 2.6, puff: 0.5, flow: 'back', ragged: 1, recede: 0.25 } };
    g.cos = { color: '#1c1a18', gown: null, furC: null, chain: false, hat: null, ruff: true, ruffSize: 4.5, armor: false, guards: null, btn: '#c9a24a', order: 'fleece' };
  },
  // メアリー・ステュアート（23歳）：クルーエの白い喪服の肖像（1559〜61年頃）とハードウィック・ホールの肖像（1565年頃）に拠る。
  // とび色の髪、切れ長の目、長めの鼻。白い縁取りの頭飾り（アティフェ）と小さな襞襟。
  mary(g) {
    const r = reshape(g, { W: 31.4, jwK: 0.74, cw: 8.2, chinY: 53, fat: 0, thin: 0.1 });
    g.yaw = 0.08;
    Object.assign(g.eye, { lid: 'hooded', w: 6.7, h: 2.7, tilt: 0.5, crease: 1.8 });
    g.iris = '#5a4026';
    Object.assign(g.brow, { th: 1.0, ang: 1.0, arch: 1.8, h: 10 });
    Object.assign(g.nose, { bridge: 'straight', len: 22.8, w: 5.8, proj: 12.5 });
    Object.assign(g.mouth, { w: 7.6, ul: 1.6, ll: 2.4 });
    follow(g, r);
    g.expr = 'calm';
    skin(g, 22, 40, 86);
    recolor(g, '#7b3c20', 0);
    g.cos = { dress: '#1c1a18', capC: '#1c1a18', edgePearls: true, pendant: '#2a5a8a', pat: null };
  },
  // イヴァン4世（35歳）：確かな生前の肖像はほぼない。同時代の記述（鷲鼻、赤みがかった長い顎髭、小さく鋭い目）に拠る創作。モノマフの帽子。
  ivan4(g) {
    const r = reshape(g, { W: 32.4, jwK: 0.8, cw: 10, chinY: 54, fat: 0, thin: 0.4 });
    g.yaw = 0.16;
    Object.assign(g.eye, { lid: 'double', w: 5.5, h: 2.5, tilt: 0.2 });
    g.socket = 1.1;
    g.iris = '#5a4630';
    Object.assign(g.brow, { th: 2.8, ang: -0.6, arch: 1.4, h: 7.6 });
    Object.assign(g.nose, { bridge: 'aquiline', len: 23.5, w: 6.8, proj: 14, hump: 3.0 });
    Object.assign(g.mouth, { w: 9, ul: 1.5, ll: 2.4 });
    follow(g, r);
    g.expr = 'stern';
    Object.assign(g.fh, { mus: 'full', beard: 'long', len: 22, density: 0.85, droop: 1.4, curl: 0.6 });
    recolor(g, '#7a3e22', 0.05);
  },

  // ---- その他（記録にある特徴） ----
  // カモンイス：セウタでの戦いで右目を失った。
  camoes(g) { g.closedEye = -1; Object.assign(g.fh, { mus: 'full', beard: 'short', len: 6 }); },
  // ボッロメーオ：大きな鷲鼻と細い顔で知られる。
  borromeo(g) {
    const r = reshape(g, { W: 31.6, jwK: 0.78, cw: 9.4, chinY: 55, thin: 0.7 });
    Object.assign(g.nose, { bridge: 'aquiline', len: 25, w: 7.6, proj: 16, hump: 3.6 });
    follow(g, r);
    Object.assign(g.fh, { mus: 'none', beard: 'none', len: 0 });
  },
  // ギスリエーリ（のちのピウス5世）：細面に長い白い顎髭。
  ghislieri(g) {
    const r = reshape(g, { W: 31.8, jwK: 0.78, cw: 9.4, chinY: 54, thin: 0.8 });
    follow(g, r);
    Object.assign(g.fh, { mus: 'full', beard: 'long', len: 18, density: 0.75, droop: 1.2 });
    recolor(g, null, 0.98);
  },
  // ピウス4世：白い顎髭。
  pius4(g) { Object.assign(g.fh, { mus: 'full', beard: 'full', len: 9, density: 0.7 }); recolor(g, null, 0.92); },
  // アルバ公：長い顎髭（白髪まじり）。
  alba(g) {
    const r = reshape(g, { W: 31.8, jwK: 0.78, cw: 9.6, chinY: 55, thin: 0.6 });
    follow(g, r);
    Object.assign(g.fh, { mus: 'full', beard: 'long', len: 20, density: 0.8, droop: 1.2 });
    recolor(g, '#33231a', 0.7);
  },
  // セバスティアン1世（11歳）：金髪の少年王。
  sebastian(g) { recolor(g, '#b09058', 0); g.iris = '#4f6e8c'; },
};

function applyOverride(g) {
  const f = O[g.id];
  if (f) f(g);
  return g;
}

module.exports = { applyOverride, reshape, recolor, OVERRIDES: O };
