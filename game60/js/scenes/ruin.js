/* しずんだ観測所 */
(function () {
  'use strict';
  const KM = window.KM, P = KM.pen, B = KM.bg, I = P.INK, sin = Math.sin;
  const fight = () => KM.at('ruin') && !KM.F('guiDone');
  const G = KM.gui = { x: 1010, y: 610, tx: 1010, look: 0, eat: 0, full: 1 };
  KM.scenes.ruin = {
    id: 'ruin', name: '가라앉은 관측소', bgm: () => fight() ? 'gui' : 'tower', spots: { noe: [270, 616, .95], kara: [390, 548, .95], don: [90, 612, .95], corne: [1180, 618, .95, -1] }, spotsNow: () => fight() ? { corne: [166, 622, .92] , don: [50, 606, .95], noe: [284, 618, .95] } : {},
    tod: () => 'night', grade: () => null, dark: () => fight() ? .66 : .42, darkCol: '16,9,48', lamps: () => fight() ? [[G.x, 470, 330, .3 + .45 * KM.clamp(KM.lv('gui', 'L') / 6, 0, 1)]] : [[640, 60, 520, .6]], bgKey: () => KM.F('starUp') ? '*' : '',
    bg(c, tod) {
      const r = KM.rng(131); P.stones(c, -140, 0, 1560, 600, ['#756fa8', '#6b659c', '#817ab4', '#615b90'], '#4a4478', r, 46); c.fillStyle = P.rg(c, 640, 100, 100, 900, 'rgba(160,170,255,.18)', 'rgba(20,10,60,.6)'); c.fillRect(-140, 0, 1560, 600);
      // こわれたドームの空
      P.cut(c, () => P.shape(c, [[400, -40], [430, 70], [520, 120], [610, 104], [700, 146], [790, 110], [880, 70], [900, -40]], '#4a4478', null, 0, true, .3), 14); c.save(); P.path(c, [[420, -40], [448, 58], [528, 104], [612, 90], [700, 130], [780, 98], [862, 58], [880, -40]], true, .3); c.clip(); B.sky(c, 'night', 300); if (KM.F('starUp')) { P.glow(c, 660, 44, 60, KM.starCol(), 1); P.spark(c, 660, 44, 18, '#fff'); } c.restore();
      for (const x of [-60, 300, 940, 1290]) { P.cut(c, () => P.rr(c, x, 120, 50, 450, 4, '#8f88c0'), 14); c.fillStyle = P.lg(c, x, 0, x + 50, 0, '#a59ed0', '#7a73ac', '#4f4982'); c.fillRect(x, 120, 50, 450); for (let i = 1; i < 4; i++) P.seg(c, x + i * 12, 130, x + i * 12, 560, 'rgba(50,40,100,.35)', 2.4); P.rr(c, x - 10, 104, 70, 24, 4, '#a59ed0'); P.rr(c, x - 10, 548, 70, 26, 4, '#8f88c0'); }
      // 崩れた つつ
      P.at(c, 470, 520, 1.2, 1.3, () => { P.rr(c, -26, -150, 52, 190, 6, P.lg(c, -26, 0, 26, 0, '#c9b07a', '#8f7044', '#4a3a4a')); P.rr(c, -32, -166, 64, 22, 5, '#a8844a'); P.rr(c, -30, -10, 60, 14, 3, '#a8844a'); });
      c.fillStyle = P.lg(c, 0, 560, 0, 720, '#6b6498', '#38305f'); c.fillRect(-140, 568, 1560, 160); c.save(); c.translate(690, 640); c.scale(1, .28); P.ell(c, 0, 0, 420, 420, 'rgba(150,140,200,.35)', '#4a4478', 8); P.crest(c, 0, 0, 380, 'rgba(201,176,122,.35)', '#4a4478', 6); c.restore(); for (let i = 0; i < 18; i++) { const x = r.r(-120, 1400), y = r.r(580, 710), s = r.r(8, 26); P.shape(c, [[x - s, y], [x - s * .6, y - s * .8], [x + s * .4, y - s], [x + s, y - s * .2], [x + s * .6, y + s * .2]], r.pick(['#7a73ac', '#8f88c0', '#615b90']), null, 0, true, .3); } P.leaves(c, -140, 120, 200, 380, ['#4a7a78', '#3f6a70'], r, 60); P.leaves(c, 1260, 100, 160, 300, ['#4a7a78', '#3f6a70'], r, 60);
    },
    back(c, t, tod, dt) { G.x += (G.tx - G.x) * Math.min(1, dt * 1.6); G.eat = Math.max(0, G.eat - dt); if (KM.S) { const n = KM.lv('gui', 'L') / 9 * .5 + KM.lv('gui', 'W') / 4 * .32 + KM.lv('gui', 'S') / 3 * .18; G.full += (n - G.full) * Math.min(1, dt * 1.4); } P.at(c, 0, 0, 1, 0, () => B.beam(c, [[500, 40], [820, 40], [980, 640], [360, 640]], .12, '170,190,255')); },
    front(c, t) { B.motes(c, t, 16, 200, 100, 900, 460, 'rgba(180,190,255,.9)', 2.2); }
  };
  // 壁画：三つの絵。二つめで知っている言葉、三つめで知らない言葉
  const drop = (c, x, y, r, on) => { P.ell(c, x, y, r, r, on ? '#ffe27a' : '#cfc6e8'); };
  KM.addThings({
    gui: { scene: 'ruin', name: '빛먹보', kind: 'talker', pos: () => [G.x, G.y], box: [-150, -270, 300, 270], mid: [0, -140], base: { H: 0, W: 0, S: 0 }, cap: { L: 99, S: 9, W: 9 }, creature: true, floats: false, fixed: true, noTint: true, noFx: true, hideLight: true, z: 560, back: 34, lcol: '#ffd98a', show: fight, noShadow: false, hush: true,
      tag: { L: ['far', 'far', 'far'], W: ['earth', 'earth', 'earth'], S: ['far', 'far'] }, draw(c, e) { const a = KM.stage.anim('gui'); KM.chars.gui(c, Object.assign(e, { full: G.full, lights: Math.round(e.L / 8 * 26), look: G.look, eat: G.eat > 0, mood: a.mood || (e.L ? null : 'sad') })); if (!KM.F('karaFree') && KM.F('karaGone')) { const s = .5 + G.full * .5; P.at(c, 0, -88 * s, s * .8, sin(e.t) * .1, () => { c.globalAlpha = .85; KM.chars.kara(c, { t: e.t, L: 1, glow: .8, H: 1, W: 0, S: 0, mood: 'sad', look: -1 }); c.globalAlpha = 1; }); } } },
    mural: { scene: 'ruin', name: '낡은 벽화', pos: [1090, 528], box: [-130, -330, 260, 300], mid: [0, -180], base: { W: 3 }, fixed: true, mat: 'stone', z: 100, noShadow: true, back: 8, pickable: () => !fight() || Math.abs(G.x - 1010) > 190 || KM.F('mural'), speak: '빌린 것은 혼자서 외로워한다. 얼른 집으로', look: () => null,
      draw(c, e) { P.rr(c, -130, -330, 260, 304, 8, P.lg(c, 0, -330, 0, -26, '#8a80b8', '#6a6298'), I, 3.4); P.rr(c, -118, -318, 236, 280, 5, e.L || KM.F('mural') ? '#cfc3dc' : '#756da6', 'rgba(50,40,90,.5)', 2.4); const on = e.L || KM.F('mural'); c.globalAlpha = on ? 1 : .22; const k = '#4a3a66', w = (s, x, y) => { c.font = `bold 21px ${KM.FONT}`; c.textAlign = 'center'; c.fillStyle = '#8a3f5a'; c.fillText(s, x, y); };
        // 上：うつれ
        P.ell(c, -70, -262, 22, 22, '#fff', k, 3); P.ell(c, 70, -262, 22, 22, '#fff', k, 3); drop(c, -70, -262, 8, 0); drop(c, 70, -262, 8, 1); P.line(c, [[-40, -272], [0, -290], [40, -272]], k, 4); P.line(c, [[28, -286], [42, -271], [24, -268]], k, 4, .1); w('티카・수라', 0, -222); P.seg(c, -104, -206, 104, -206, 'rgba(74,58,102,.4)', 2.4);
        // 下：もとの かたちへ もどる絵
        P.crest(c, -70, -138, 30, '#fff', k, 3); drop(c, -70, -138, 9, 1); P.ell(c, 70, -138, 24, 24, '#fff', k, 3); drop(c, 70, -138, 8, 0); P.line(c, [[42, -150], [4, -178], [-34, -158]], k, 4); P.line(c, [[-22, -174], [-36, -157], [-16, -152]], k, 4, .1); P.crest(c, 70, -138, 9, null, '#b9a9c9', 2); w('티카・노스타', 0, -84); P.ell(c, 0, -58, 5, 5, k); c.globalAlpha = 1; if (on) P.glow(c, 0, -180, 150, '#ffe9b0', .16); } },
    sconce: { scene: 'ruin', name: '낡은 촛대', pos: [560, 566], box: [-34, -150, 68, 152], mid: [0, -128], base: {}, mat: 'metal', z: 540, look: '불이 꺼진 촛대. 뭔가를 올려놓을 수 있을 것 같다.', speak: '아직, 임무는 끝나지 않았다', draw(c, e) { P.shape(c, [[-26, 0], [-8, -12], [-5, -100], [5, -100], [8, -12], [26, 0]], '#b9a06a', I, 3, true, .3); P.shape(c, [[-28, -118], [28, -118], [16, -98], [-16, -98]], '#c9b07a', I, 3, true, .4); if (e.glow > .03) { P.glow(c, 0, -132, 60 + e.glow * 30, e.lcol, .7); P.ell(c, 0, -132, 14, 14, P.rg(c, 0, -132, 1, 15, '#fff', e.lcol), I, 2); } } },
    rshroomA: KM.shroom(320, 676, 'ruin', 'rshroomA', .95, 650), rshroomB: KM.shroom(860, 684, 'ruin', 'rshroomB', .9, 650), rshroomC: KM.shroom(1210, 566, 'ruin', 'rshroomC', .85, 548),
    mycel: { scene: '-', name: '흙 밑의 버섯들', base: { L: 12 }, cap: { L: 99 } },
    egg: { scene: 'ruin', name: '작은 텅 빔', pos: [690, 610], box: [-50, -100, 100, 100], base: { H: 0, W: 0 }, creature: true, ghost: true, z: 600, show: () => KM.F('guiDone') && KM.at('ruin'), draw(c, e) { c.scale(1.12, 1.12); KM.chars.kara(c, { t: e.t * .5, L: 0, H: 0, W: 1, S: 0, glow: 0, mood: 'relax' }); } }
  });
})();
