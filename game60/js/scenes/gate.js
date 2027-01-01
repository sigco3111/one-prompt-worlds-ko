/* 浮き桟橋と校門 */
(function () {
  'use strict';
  const KM = window.KM, P = KM.pen, B = KM.bg, I = P.INK, sin = Math.sin;
  KM.scenes.gate = {
    id: 'gate', name: '뜬 부두와 교문', bgm: () => KM.at('gate0') ? 'arrive' : KM.from('gorge') ? 'night' : 'school',
    spots: { noe: [420, 624, .95], kara: [320, 556, .95], don: [1240, 616, .95, -1], corne: [1118, 624, .95, -1] },
    who: () => KM.at('gate0') ? ['corne', 'don'] : [],
    bg(c, tod) {
      const lit = tod === 'day' ? '#cfe8f5' : '#ffd98a', r = KM.rng(3); B.sky(c, tod, 560); if (tod === 'dusk') B.sun(c, 210, 330, 44, '#ffcf8a'); if (tod === 'night') B.moon(c, 1180, 110, 34); if (tod === 'day') B.clouds(c, tod, 130, 5, 12, .8, .9); else B.clouds(c, tod, 170, 5, 12, .8, .5);
      const far = P.mix(B.SKY[tod][1], '#5a7a9a', .35); B.isle(c, 330, 300, 170, P.mix(B.GR[tod][1], B.SKY[tod][1], .5), far, 5, 3); B.isle(c, 1290, 250, 120, P.mix(B.GR[tod][1], B.SKY[tod][1], .55), far, 8, 2); B.sea(c, tod, 372, 9);
      // 学校の丘
      B.ground(c, tod, [[430, 470], [560, 372], [720, 318], [900, 330], [1080, 296], [1260, 340], [1420, 330]], 4); P.schoolFar(c, 860, 336, .92, P.mix('#d9b8a4', B.SKY[tod][1], .28), P.mix('#7a5a9c', B.SKY[tod][1], .22), lit); for (let i = 0; i < 9; i++) P.pine(c, 520 + i * 104 + r.r(-20, 20), 404 + r.r(-24, 24), r.r(66, 104), P.mix('#2f6a5a', B.SKY[tod][1], .22), P.mix('#3f8068', B.SKY[tod][1], .22));
      B.ground(c, tod, [[300, 720], [350, 556], [520, 506], [760, 490], [1000, 506], [1200, 494], [1420, 520]], 5);
      // 道
      P.shape(c, [[470, 740], [600, 620], [716, 520], [736, 470], [792, 470], [808, 520], [930, 620], [1060, 740]], P.lg(c, 0, 470, 0, 720, '#e9cfa8', '#c9a07c')); for (let i = 0; i < 34; i++) { const k = r(), y = 505 + k * 210, w = 30 + k * 200; P.ell(c, 764 + r.r(-w, w), y, 8 + k * 16, 3 + k * 6, r.pick(['#d9b78f', '#f3dfbe', '#b98d70'])); }
      // 門
      for (const [x, w] of [[588, 74], [866, 74]]) { P.cut(c, () => P.rr(c, x, 222, w, 300, 6, '#8d7fa6'), 20); P.stones(c, x, 226, w, 296, ['#c3b4cf', '#b3a3c2', '#cfc3d6', '#a897ba'], '#8a7a9f', r, 27); P.poly(c, [[x - 12, 226], [x + w + 12, 226], [x + w + 4, 200], [x - 4, 200]], '#d9cfe0'); P.shape(c, [[x + 6, 202], [x + w / 2, 150], [x + w - 6, 202]], '#7a5a9c', null, 0, true, .3); }
      c.save(); P.cut(c, () => { c.beginPath(); c.moveTo(640, 262); c.quadraticCurveTo(764, 160, 888, 262); c.lineTo(888, 222); c.quadraticCurveTo(764, 112, 640, 222); c.closePath(); c.fillStyle = P.lg(c, 0, 150, 0, 260, '#dfd5e6', '#a897ba'); c.fill(); }, 16); c.restore(); P.ell(c, 764, 196, 38, 38, '#5d4a88', '#e9c56a', 5); P.crest(c, 764, 197, 27, '#ffdf7e', '#8a5a2e', 2.4);
      for (const [a, b] of [[660, 1], [866, -1]]) for (let i = 0; i < 4; i++) P.seg(c, a + b * i * 13, 250 - i * 9, a + b * i * 13 + b * 4, 512, 'rgba(70,50,95,.55)', 4); // 開いた鉄の扉
      // 台座
      for (const x of [520, 1006]) { P.cut(c, () => P.rr(c, x - 62, 468, 124, 92, 8, '#a897ba'), 14); P.stones(c, x - 58, 484, 116, 72, ['#c9bdd4', '#b9abc7', '#d6cbdd'], '#94849f', r, 24); P.rr(c, x - 68, 462, 136, 22, 6, '#ded4e6'); }
      // 桟橋
      P.poly(c, [[-140, 566], [330, 540], [372, 590], [-140, 654]], '#6b4438'); P.planks(c, -140, 560, 440, 60, ['#b9825a', '#a87350', '#c79168'], '#7b4f3a', r, 40); P.poly(c, [[300, 548], [352, 552], [380, 596], [300, 612]], '#a87350'); for (const x of [-60, 120]) { P.rr(c, x, 600, 22, 130, 5, '#7b4f3a'); }
      P.rr(c, 238, 300, 15, 256, 5, P.lg(c, 238, 0, 253, 0, '#8d6047', '#5d3b30')); P.q(c, 246, 312, 268, 292, 292, 300, '#5d3b30', 8); P.rr(c, 226, 546, 40, 20, 5, '#7b4f3a');
      P.grass(c, 380, 1420, 560, 26, [B.GR[tod][0], B.GR[tod][1]], r, 130); for (let i = 0; i < 26; i++) { const x = r.r(600, 1400), y = r.r(560, 640); if (Math.abs(x - 764) > 150) P.flower(c, x, y, r.r(5, 9), r.pick(['#ffd3df', '#fff3c9', '#d3c6ff'])); }
    },
    back(c, t, tod) { if (KM.at('gate0')) B.ship(c, 60, 480, .92, t, { lit: true }); B.birds(c, t, 150, 3); },
    front(c, t, tod) { B.frontG = 0; },
    bgLit(c, tod) { if (tod !== 'day') { P.glow(c, 860, 250, 190, '#ffcf8a', .3); } }
  };
  KM.addThings({
    gateLamp: { scene: 'gate', name: '부두의 랜턴', pos: [294, 372], box: [-28, -66, 56, 72], mid: [0, -26], fixed: false, noShadow: true, base: { L: 2, H: 2 }, selfLit: true, lcol: '#ffcf6a', lift: 40, mat: 'metal',
      look: '배를 맞이하는 랜턴. 따뜻한 빛으로 빛나고 있다.', speak: '수고했어. 긴 하늘 여행이었지', draw(c, e) { P.seg(c, 0, -70, 0, -58, I, 3); if (e.glow > .05) P.glow(c, 0, -28, 60 + e.glow * 38, e.lcol, .5 + e.glow * .15); P.shape(c, [[-18, -52], [18, -52], [22, -8], [-22, -8]], e.L ? P.lg(c, 0, -52, 0, -8, '#fff6cf', e.lcol) : '#51486e', I, 3, true, .2); P.seg(c, 0, -52, 0, -8, 'rgba(70,45,80,.6)', 2.4); P.poly(c, [[-24, -52], [24, -52], [10, -66], [-10, -66]], '#7a5a9c', I, 3); P.rr(c, -24, -10, 48, 9, 3, '#7a5a9c', I, 3); } },
    gal: { scene: 'gate', name: '돌조각 가루', kind: 'talker', pos: [520, 464, .92], box: [-46, -140, 92, 142], base: { H: 1, W: 3 }, tag: { S: ['nushi'] }, ono: null, draw: (c, e) => KM.chars.gal(c, e), char: 'gal', mat: 'stone', z: 465, lift: 40 },
    gol: { scene: 'gate', name: '돌조각 고루', kind: 'talker', pos: [1006, 464, .92], box: [-46, -150, 92, 152], base: { H: 1, W: 3 }, draw: (c, e) => KM.chars.gol(c, e), char: 'gol', mat: 'stone', z: 465, lift: 40 },
    crate: { scene: 'gate', name: '무거운 나무 상자', pos: [140, 596], box: [-58, -92, 116, 94], base: { W: 3 }, lift: 96, mat: 'wood', z: 540, speak: '무겁다고 하지 마. 묵직하다고 해',
      react: { float: '나무 상자가 떠올라, 가려져 있던 틈이 보였다.' }, draw(c, e) { P.rr(c, -56, -88, 112, 86, 5, P.lg(c, -56, 0, 56, 0, '#d79a63', '#a8683f'), I, 3.2); P.seg(c, -56, -60, 56, -60, 'rgba(90,50,40,.6)', 2.6); P.seg(c, -56, -32, 56, -32, 'rgba(90,50,40,.6)', 2.6); for (const x of [-56, 40]) P.rr(c, x, -88, 16, 86, 3, '#b87848', I, 2.8); P.poly(c, [[-38, -76], [38, -20], [38, -8], [-38, -64]], '#b87848', I, 2.4); P.ell(c, 0, -46, 17, 17, '#fff2d2', I, 2.6); P.qIcon(c, 'W', 0, -46, 13, '#7a5a9c'); } },
    gateGap: { scene: 'gate', name: '나무 상자 아래 틈', pos: [140, 598], box: [-40, -30, 80, 34], ghost: true, noShadow: true, fixed: true, noTint: true, z: 500, show: () => KM.lv('crate', 'W') === 0 && !KM.F('shard1'), draw(c, e) { P.ell(c, 0, -4, 42, 10, '#5b3a30'); P.poly(c, [[-18, -8], [2, -26], [22, -10], [6, -2]], '#cbbbe0', I, 2.4); P.spark(c, 6, -22, 9 + sin(e.t * 5) * 3, '#fffbe0', .9); } },
    ship: { scene: 'gate', name: '하늘의 배', pos: [150, 420], box: [-124, -290, 270, 280], mid: [10, -60], base: { W: 2, L: 1 }, fixed: true, noShadow: true, noFx: true, hideLight: true, mat: 'wood', z: 20, back: 20, show: () => KM.at('gate0'), look: '노에를 태우고 온 하늘의 배. 돛의 다섯 뿔 표시는 이 학교의 교표.', speak: '바람은 왼쪽에서! ……계속 말하고 싶었어', react: { float: '배가 평소보다 조금 높이 떠올랐다.', dark: '배 창문의 불빛이 하나둘 꺼졌다.' }, draw() { } },
    crest: { scene: 'gate', name: '교문의 교표', pos: [742, 208], pipAt: [742, 226], box: [-36, -72, 72, 72], base: {}, fixed: true, noShadow: true, mat: 'metal', z: 80, look: '다섯 뿔의 교표. 무슨 모양인지는 아무도 모른다. 다들 「불가사리」라고 부른다.', speak: '불가사리는 아니다. ……그럼 뭘까', draw() { } },
    vane: { scene: 'gate', name: '풍향계', pos: [764, 154], box: [-46, -82, 92, 84], base: { H: 0, W: 1 }, noShadow: true, ownFrost: true, lift: 30, mat: 'metal', speak: '북쪽이다. 북쪽에서 텅 빈 바람이 온다', z: 90,
      look: () => KM.F('vane') ? '풍향계는 빙글빙글 돌다가 어쩐지 북쪽을 향해 멈춘다.' : ['풍향계가 얼음에 덮여 움직이지 않는다.', 'vane'], react: { melt: '얼음이 녹았다. 풍향계가 달그락달그락 돌기 시작한다.' },
      draw(c, e) { const r = KM.F('vane') ? sin(e.t * .9) * .9 + sin(e.t * 2.3) * .4 : .5; P.seg(c, 0, 0, 0, -36, I, 5); P.at(c, 0, -34, [Math.cos(r) || .1, 1], 0, () => { P.seg(c, -38, 0, 38, 0, '#7a5a9c', 5); P.poly(c, [[38, -8], [52, 0], [38, 8]], '#e2604f', I, 2.4); P.shape(c, [[-26, -8], [-34, -30], [-16, -24], [4, -14], [12, -34], [24, -30], [22, -14], [10, -2], [-12, 0]], '#e9b84c', I, 2.8, true, .8); P.shape(c, [[12, -34], [14, -42], [19, -36], [24, -40], [24, -30]], '#e2604f', I, 2); P.ell(c, 19, -27, 2, 2.4, I); }); if (e.H === 0 && !KM.F('vane')) { P.shape(c, [[-46, -8], [-40, -52], [-8, -46], [16, -80], [42, -46], [48, -8], [0, 4]], 'rgba(190,228,255,.62)', 'rgba(120,170,230,.9)', 2.6, true, .5); P.line(c, [[-24, -40], [-18, -20], [-26, -10]], 'rgba(255,255,255,.8)', 3); } } }
  });
})();
