/* 場面：登場するもの・見せるやりとり・めあて */
(function () {
  'use strict';
  const Wd = window.World, A = window.Art, Gi = window.Giant;
  const { lerp, clamp, E, css, hex, blob } = A;
  const pic = (sp, mods, d) => { const e = Wd.make('p', sp, 0, 0); Object.assign(e.a, mods || {}); e.size += d || 0; return Wd.snap(e); };
  const X = {};

  // ---------------------------------------------------------------- 表紙
  X.title = {
    bg: 'morning', music: 'title', giant: { y: 296 }, get asleep() { return !window.G.cleared; },
    world: g => ({ exitX: 9999, ents: [g.make('me', 'me', 250, 498, { keepFace: true }), g.make('sheep', 'sheep', 470, 548, { sy: 150 })] }),
    async intro(g) { if (g.cleared) { g.giant.mouth = 'smile'; } },
  };

  // ---------------------------------------------------------------- 一
  X.s1 = {
    title: '하나　조용한 골짜기', bg: 'morning', music: 'morning', asleep: true,
    world: g => ({ exitX: 1215, ents: [g.make('me', 'me', -40, 494), g.make('cloud', 'cloud', 215, 478, { sy: 118 }), g.make('kid', 'kid', 800, 490), g.make('rockA', 'rock', 925, 486)] }),
    async intro(g) {
      const kid = g.ent('kid'); g.walk('me', 150); await g.wait(0.6); if (!g.seen.letter) { g.narr('할머니가 남긴 뿔피리와 편지.', 3.4); await g.wait(2.6); g.narr(''); await UI.letter(true); g.seen.letter = 1; await g.wait(0.5); g.narr('……한 마디도 알아듣지 못한다. 그래서 이 골짜기에 왔다.', 4.2); await g.wait(1.6); } else g.narr('할머니의 뿔피리와 읽을 수 없는 편지. 그것만 들고 골짜기로 내려갔다.', 5.4);
      for (let i = 0; i < 2; i++) { kid.x = 822; g.arms('kid', 0.9); await g.wait(0.35); g.puff(864, 470, 2, [214, 200, 170]); kid.x = 806; await g.wait(0.4); } g.arms('kid', 0); g.mood('kid', 'sad', 1.4); await g.wait(0.9);
      kid.x = 780; kid.look = -1; kid.lookT = g.t + 4; await g.wait(0.5); g.arms('kid', 1); await g.say('kid', ['bo', 'tam']); g.arms('kid', 0); g.narr('산이 눈을 떴다……! 「보 탐」. 편지의 첫 번째 말이다.', 5.5); await g.wait(1.9);
      g.arms('kid', 1); await g.say('kid', ['gat', 'ra', 'tio']); g.arms('kid', 0); g.hop('kid', 3); await g.wait(1.1); await g.walk('kid', 1340, 190); g.remove('kid');
      g.auto = true; g.stopX = 300; await g.wait(0.9); g.shake(3, 0.5); g.spawn('rockB', 'rock', 470, 492, { road: true }); const r = g.ent('rockB'); r.vy = -140; r.fall = true; r.fr = 5; await g.wait(1.5); g.mood('me', 'o', 1.4); g.hop('me');
      g.stopX = Infinity; g.goal('큰 바위 너머로 가고 싶다'); g.narr('말은 모르겠다. 하지만 따라 하는 건 될 것 같다.', 5); g.unlock(); UI.coach('first');
    },
    tick(g) {
      const me = g.ent('me'); if (g.timers.a || !me) { if (g.timers.b && me.x > 1200) g.arrive('다음 ▸', () => g.walkOut('s2')); return; }
      if (me.x > 575 && g.control) { g.timers.a = 1; g.lock(); g.stopX = 610; g.run(async () => {
        await g.until(() => !g.busy); g.goal(''); const sh = g.spawn('sheep', 'sheep', 1360, 492, { road: true, faceL: true }); g.spawn('girl', 'girl', 1430, 496); g.walk('girl', 985, 150); await g.walk('sheep', 860, 150); sh.moved = 1; await g.wait(0.5); g.puff(860, 488, 5, [214, 200, 170]); await g.wait(0.4);
        const gl = g.ent('girl'); for (let i = 0; i < 2; i++) { g.arms('girl', 0.8); gl.x = 958; await g.wait(0.3); gl.x = 978; await g.wait(0.35); } g.arms('girl', 0); g.mood('girl', 'sad', 1.6); await g.wait(0.5); await g.say('girl', ['mur']); g.narr('이번엔 양이 길을 막고 움직이지 않는다. 여자아이도 곤란해하고 있다.', 5); g.goal('양 너머로 가고 싶다'); g.stopX = Infinity; g.timers.b = 1; g.hintN = 0; g.unlock(); UI.coach('swap');
      }); }
    },
    async after(g) { const s = g.ent('sheep'); if (s && !g.timers.joy && !Wd.blocks(g.w, s, g.ent('me'))) { g.timers.joy = 1; g.hop('girl', 4); g.arms('girl', 1); g.mood('girl', 'o', 1); UI.coach('done'); await g.wait(0.3); g.ent('girl') && (g.ent('girl').armsT = 0); } },
    hints: g => g.timers.b ? ['방금 그 말은 돌에만 통하는 것 같다. 여자아이는 양을 보며 뭐라고 했더라.', '앞 문장의 말 하나를 눌러서 다른 말로 바꿔 봐.'] : ['그 아이는 산을 향해 소리쳤지. 우선 그대로 따라 해 봐.', '바위가 들렸을 때의 세 마디 말. 순서도 그대로 불어 봐.'],
  };

  // ---------------------------------------------------------------- 二
  X.s2 = {
    title: '둘　잠 못 드는 할머니', bg: 'night', music: 'night', dark: 0.5, pause: 0.9, pace: 126,
    world: g => ({ exitX: 1215, dark: [420, 800], ents: [g.make('me', 'me', -40, 494), g.make('moon', 'moon', 250, 482, { sy: 128 }), g.make('rock', 'rock', 520, 464), g.make('sheep', 'sheep', 640, 480, {}), g.make('lantern', 'lantern', 925, 470), g.make('granny', 'granny', 1015, 474)] }),
    async intro(g) {
      const w = g.w, gr = g.ent('granny'); w.dark = null; g.walk('me', 170); g.narr('밤이 되었다. 숲 너머에 누군가 있다.', 4); await g.wait(1.6);
      gr.a.living = false; await g.wait(1.5); gr.a.living = true; g.mood('granny', 'sad', 2.4); gr.look = -1; gr.lookT = g.t + 2; await g.wait(0.8); g.puff(1015, 400, 4); await g.wait(0.6); gr.a.living = false; await g.wait(1.1); gr.a.living = true; g.mood('granny', 'sad', 2); g.arms('granny', 1); await g.wait(0.5);
      await g.say('granny', ['luk', 'ra', 'nu', 'luk']); g.light(0.9); g.arms('granny', 0); await g.wait(0.7); gr.a.living = false; await g.wait(0.6);
      w.dark = [420, 800]; g.auto = true; await g.wait(1.9); g.mood('me', 'sad', 2); g.goal('어두워서 발밑이 보이지 않는다. 숲을 빠져나가고 싶다'); g.narr('……새까맣다.', 3); g.unlock();
    },
    tick(g, dt) {
      const gr = g.ent('granny'), me = g.ent('me'), w = g.w; if (!w.dark || !gr) return; const l = w.ents.some(e => e.a.light && !e.ghost); g.light(l ? 0.84 : 0.9);
      if (me.x > 1200) g.arrive('다음 ▸', () => g.walkOut('s3'));
      if (g.speaking || g.busy || g.timers.end) return; const near = Wd.lit(w, gr.x, gr.y - 20, -10) && !gr.a.stone; if (near && gr.a.living && me.x < w.dark[1]) { g.meWait = g.t + 0.5; }
      if (near) { g.timers.w = (g.timers.w || 0) + dt; if (g.timers.w > 0.25 && !gr.a.living) { gr.a.living = true; g.hop('granny', 1); g.mood('granny', 'o', 1.2); } if (g.timers.w > 0.9) { g.timers.w = 0; g.busy = true; UI.sync(); g.run(async () => { if (me.x < w.dark[1]) { g.meWait = g.t + 8; g.mood('me', 'o', 1.6); } g.arms('granny', 1); await g.say('granny', ['luk', 'ra', 'nu', 'luk']); g.arms('granny', 0); g.meWait = 0; gr.a.living = false; if (me.x > w.dark[0] + 12 && me.x < w.dark[1] && !Wd.lit(w, me.x, me.y, 0) && !me.a.light) { g.auto = false; await g.walk('me', w.dark[0] - 24, 230); g.mood('me', 'sad', 1.6); g.auto = true; } g.busy = false; UI.sync(); if (!g.timers.n) { g.timers.n = 1; g.narr('눈이 부셔서 할머니가 깨어나 버렸다.', 4); } }); } } else g.timers.w = 0;
    },
    async after(g) { const me = g.ent('me'); if (Wd.reach(g.w) > 900 && !g.timers.joy) { g.timers.joy = 1; g.goal(''); g.hop('me', 2); } },
    hints: () => ['할머니가 말하자 불빛이 한꺼번에 꺼졌지. 달도, 등롱도.', '《누》가 있을 때와 없을 때 무엇이 달라질까. 근처에 있는 건……양과 바위.', '누군가 불빛이 되어 주면 좋겠다. 할머니 바로 옆은 밝게 하지 않도록.'],
  };

  // ---------------------------------------------------------------- 三
  X.s3 = {
    title: '셋　비를 부르는 사람', bg: 'rain', music: 'rain',
    world: g => ({ exitX: 1215, ents: [g.make('me', 'me', -40, 494), g.make('sheep', 'sheep', 300, 470), g.make('river', 'river', 640, 478, { road: true, flood: 0 }), g.make('steps', 'steps', 640, 494, { sub: 0 }), g.make('cloud', 'cloud', 1010, 480, { sy: 128 }), g.make('farmer', 'farmer', 960, 490), g.make('spr1', 'flower', 1060, 474, { droop: 1 }), g.make('spr2', 'flower', 1140, 484, { droop: 1 })] }),
    async intro(g) {
      g.narr('날이 밝아 강가에 나왔다. 징검다리를 디디고 건널 수 있을 것 같다.', 4.6); await g.walk('me', 330); g.mood('farmer', 'sad', 5); g.ent('farmer').look = 1; g.ent('farmer').lookT = g.t + 2.2; await g.wait(1.3); g.arms('farmer', 1); await g.wait(0.4);
      await g.say('farmer', ['mur', 'tio', 'ra', 'lil']); g.arms('farmer', 0); g.hop('farmer', 3); await g.wait(1.5); g.auto = true; await g.wait(0.8); g.goal('물이 불어난 강을 건너고 싶다'); g.narr('밭은 기뻐했다. 하지만 징검다리가 물에 잠겨 버렸다.', 5); g.unlock();
    },
    tick(g, dt) {
      const w = g.w, rv = g.ent('river'), st = g.ent('steps'), fm = g.ent('farmer'), me = g.ent('me'), sm = (a, b, k) => a + (b - a) * (1 - Math.exp(-dt * k)), rain = Wd.raining(w);
      if (rain && !rv.a.water) { g.timers.f = (g.timers.f || 0) + dt; if (g.timers.f > 3.4) { rv.a.water = true; g.timers.f = 0; window.Sound.play('water'); } } else g.timers.f = 0;
      rv.flood = sm(rv.flood || 0, rain ? 1 : 0, 1.6); const up = st.size > st.base || st.a.fluffy || st.a.living || st.a.sky; st.sub = sm(st.sub || 0, rain && !up && rv.a.water && !rv.a.sky && !rv.a.stone ? 1 : 0, 3);
      ['spr1', 'spr2'].forEach(k => { const s = g.ent(k); if (s) s.droop = sm(s.droop, rain || s.a.water ? 0 : 1, 1.2); });
      if (me.x > 1200) g.arrive('다음 ▸', () => g.walkOut('s4'));
      if (me.x > 860 && !g.timers.joy) { g.timers.joy = 1; g.goal(''); g.hop('farmer', 2); }
      if (g.speaking || g.busy || !g.control || g.timers.end) return;
      if (!rain && fm.a.living && !fm.a.stone && (g.timers.giveup || 0) < 2) { g.timers.d = (g.timers.d || 0) + dt; if (g.timers.d > 0.9) { fm.mood = 'sad'; fm.moodT = g.t + 1; } if (g.timers.d > 4.2) { g.timers.d = 0; g.busy = true; UI.sync(); g.run(async () => { g.arms('farmer', 1); const r = await g.say('farmer', ['mur', 'tio', 'ra', 'lil']); g.arms('farmer', 0); if (r.kind !== 'act' || !Wd.raining(w)) { g.timers.giveup = (g.timers.giveup || 0) + 1; g.mood('farmer', 'sad', 3); } g.busy = false; UI.sync(); }); } } else if (rain) { g.timers.d = 0; }
    },
    async after(g) { g.timers.giveup = 0; },
    hints: () => ['비가 내린 건 구름뿐. 양은 젖지 않았지. 말이 하나 많았기 때문일까.', '강을 어떻게 할까? 돌을 어떻게 할까? 내가 건널 수 있게 될까? 방법은 하나가 아니야.', '징검다리가 더 높이 솟아 있으면 좋겠네. ……「보 탐」이 정말 그냥 이름일까.'],
  };

  // ---------------------------------------------------------------- 四
  X.s4 = {
    title: '넷　벼랑 위의 길', bg: 'gold', music: 'gold',
    world: g => ({ exitX: 1215, ents: [g.make('me', 'me', -40, 494), g.make('rock', 'rock', 285, 466), g.make('cloud', 'cloud', 200, 480, { sy: 120 }), g.make('kid', 'kid', 470, 490), g.make('hut', 'hut', 720, 478), g.make('cliff', 'cliff', 1075, 490, { road: true })] }),
    groundAt(g, x) { const c = g.ent('cliff'); if (!c || c.vis.sky > 0.4) return 494; const s = c.scl, ed = c.x - 205 * s; if (x < ed) return 494; return 494 - 200 * s * (c.a.stone ? 1 : 0.92); },
    async intro(g) {
      g.narr('길이 벼랑 위로 이어진다. 그 아이구나.', 4.4); await g.walk('me', 160); g.hop('kid', 2); await g.wait(0.7); g.arms('kid', 1); await g.say('kid', ['hol', 'ra', 'io']); g.arms('kid', 0); await g.wait(0.9);
      const hut = g.ent('hut'), kid = g.ent('kid'); await g.walk('kid', hut.x, 110); kid.ghost = true; g.puff(hut.x, 470, 6); window.Sound.play('house'); await g.wait(0.7); kid.vx = kid.x = hut.x; kid.vy = 440; await g.say('kid', ['hol', 'ra', 'tio']); await g.wait(0.3);
      hut.owner = null; hut.dest = 1010; hut.spd = 230; hut.sy = 110; await g.until(() => hut.dest === undefined); hut.a.sky = false; hut.y = 294; window.Sound.play('land'); await g.wait(0.9); kid.ghost = false; kid.y = 296; kid.vy = 296; kid.x = kid.vx = 1010; g.hop('kid', 2); g.arms('kid', 1); await g.wait(0.9); g.arms('kid', 0);
      hut.dest = 1400; hut.spd = 170; await g.walk('kid', 1370, 180); g.remove('kid'); g.remove('hut'); g.auto = true; g.goal('벼랑 위로 가고 싶다'); g.narr('집째로 가 버렸다. 자, 나는 어떻게 하지.', 5); g.unlock();
    },
    tick(g) {
      const me = g.ent('me'), c = g.ent('cliff'); if (!me || !c || g.timers.end) return;
      if (c.a.house && !me.a.sky && me.size < 1) { me.alpha = clamp(Math.abs(me.x - 948) / 26 - 0.6, 0, 1); } else me.alpha = 1;
      if (me.a.sky && me.x > 985 && !c.a.sky && g.control && !g.busy) { me.a.sky = false; window.Sound.play('land'); g.hop('me', 1); g.goal(''); }
      if (me.x > 1200) g.arrive('다음 ▸', () => { me.alpha = 1; return g.walkOut('s5'); }, true);
    },
    async after(g) { if (Wd.reach(g.w) > 1200 && !g.timers.joy) { g.timers.joy = 1; g.goal(''); } const l = g.log.filter(q => q.who === 'me').pop(); if (l && l.tokens.join(' ') === 'io ra tio' && !g.seen.line2) { g.seen.line2 = 1; g.narr('……「이오 라 티오」. 이 말은 할머니 편지에도 있었다.', 6); } },
    hints: () => ['그 아이가 「호로 라 이오」라고 하자 집이 그 아이에게 갔다. 네가 말하면 누구에게 갈까.', '《이오》는 《라》 앞에 두어도 돼. 돌이나 양의 말과 똑같이.', '네가 하늘에 있는 집이 되어도 되고, 벼랑 쪽으로 바뀌어도 돼.'],
  };

  // ---------------------------------------------------------------- 五　広場
  const PEOPLE5 = [['baker', 175], ['gardener', 452], ['kid', 838], ['ringer', 1062]];
  function plaza(g, ph) {
    const s = ph > 0 && g.plaza && g.plaza[ph]; const base = [['me', 'me', 78, 496], ['baker', 'baker', 175, 492], ['bread', 'bread', 278, 494], ['bird', 'bird', 318, 486, { sy: 158 }], ['gardener', 'gardener', 452, 494], ['scare', 'scare', 545, 478], ['flower', 'flower', 628, 496], ['girl', 'girl', 742, 494], ['kid', 'kid', 838, 494], ['tree', 'tree', 952, 474], ['cloud', 'cloud', 1010, 482, { sy: 82 }], ['ringer', 'ringer', 1062, 494], ['bell', 'bell', 1136, 490, { sy: 222 }], ['moon', 'moon', 385, 482, { sy: 116 }]];
    const ents = base.filter(b => (b[0] !== 'girl' || ph >= 1) && (b[0] !== 'moon' || ph >= 2)).map(b => { const e = Wd.make(b[0], b[1], b[2], b[3], b[4] || {}), q = s && s.find(q => q.id === b[0]); if (q) { Object.assign(e.a, q.a); e.size = q.size; e.x = q.x; e.owner = q.owner || null; if (e.id === 'me') { e.a = Wd.make('me', 'me', 0, 0).a; e.size = 0; } } if (b[0] === 'bell' && ph === 0) e.a.sound = true; if (b[0] === 'me' && ph > 0) e.x = b[2]; return g.dressed(e); });
    return { exitX: 78, ents };
  }
  const keep = (g, ph) => { g.plaza = g.plaza || []; g.plaza[ph] = g.w.ents.filter(e => e.sp !== 'giant').map(e => ({ id: e.id, a: Object.assign({}, e.a), size: e.size, x: e.x, owner: e.owner })); g.save(); };
  const W5 = {
    bread: g => ({ id: 'bread', by: 'baker', dx: 62, dy: -70, pic: pic('bread', { fluffy: true, stone: false }), test: () => { const b = g.ent('bread'); return b.a.fluffy || !b.a.stone; }, why: () => '빵이 또 딱딱해져 버렸다.' }),
    bell: g => ({ id: 'bell', by: 'ringer', dx: -46, pic: pic('bell', { sound: true, sky: false }), test: () => { const b = g.ent('bell'); return b.a.sound && b.a.stone && !b.a.fluffy; }, why: () => (g.ent('bell').a.sound ? '종소리가 먹먹해져 버렸다.' : '종이 또 입을 다물어 버렸다.') }),
    tree: g => ({ id: 'tree', by: 'kid', pic: pic('tree', { light: true }), test: () => { const b = g.ent('tree'); return b.a.light && !b.a.living; }, why: () => (g.ent('tree').a.living ? '나무까지 깨어났다. 그 아이는 걷지 않는 나무가 좋은 모양이다.' : '나무가 또 어두워져 버렸다.') }),
    scare: g => ({ id: 'scare', by: 'gardener', dx: -30, pic: pic('scare', { living: true }), test: () => g.ent('scare').a.living, why: () => '허수아비가 또 움직이지 않게 되었다.' }),
    moon: g => ({ id: 'moon', by: 'kid', pic: pic('moon', { sky: false }), test: () => { const m = g.ent('moon'); return !m.a.sky && m.a.light; }, why: () => (g.ent('moon').a.sky ? '달이 하늘로 돌아가 버렸다.' : '달빛이 사라져 버렸다.') }),
  };
  X.s5 = {
    title: '다섯　축제 준비', bg: ['plaza', 'dusk', 'feast'], music: ['plaza', 'dusk', 'feast'], dark: [0, 0.12, 0.42], world: plaza,
    async intro(g, ph) {
      if (ph === 0) {
        g.syncSingers(); g.narr('광장에서는 축제를 준비하고 있다.', 4); await g.wait(1); g.arms('gardener', 1); await g.say('gardener', ['yom', 'ra', 'lil']); g.arms('gardener', 0); g.hop('gardener', 2); await g.wait(1.6);
        ['scare', 'flower', 'tree'].forEach(k => { const e = g.ent(k); e.a.water = false; e.pop = 0.5; }); await g.wait(0.3); const bk = g.ent('baker'); bk.look = 1; bk.lookT = g.t + 6; g.mood('baker', 'sad', 6); for (let i = 0; i < 2; i++) { g.arms('baker', 1); g.hop('baker'); await g.wait(0.45); g.arms('baker', 0.3); await g.wait(0.3); }
        await g.say('baker', ['pin', 'ra', 'nu', 'pin']); await g.wait(0.7); g.arms('baker', 0); g.mood('ringer', 'sad', 5); g.hop('ringer', 1); await g.wait(0.9); g.wishes = [W5.bread(g), W5.bell(g)]; g.goal('모두의 소원을 이루어 주자'); g.narr('새가 조용해지더니 종까지 입을 다물어 버렸다.', 5);
      } else if (ph === 1) {
        g.narr('해가 기울어 간다.', 3.4); g.hop('girl', 1); await g.wait(1.2); g.wishes = [W5.tree(g), W5.scare(g)]; window.Sound.play('wish'); g.goal('모두의 소원을 이루어 주자'); await g.wait(0.4);
      } else {
        g.narr('밤. 모두가 같은 것을 올려다보고 있다.', 4); const m = g.ent('moon'); m.vy = 520; ['kid', 'girl', 'baker', 'ringer', 'gardener'].forEach(k => g.arms(k, 0.5)); await g.wait(2.2); ['kid', 'girl', 'baker', 'ringer', 'gardener'].forEach(k => g.arms(k, 0)); g.wishes = [W5.moon(g)]; window.Sound.play('wish'); g.goal('모두의 소원을 이루어 주자');
      }
      if (!g.plaza || !g.plaza[ph]) keep(g, ph); g.unlock();
    },
    tick(g, dt) {
      if (g.speaking || g.timers.end || !g.wishes.length) return; const bk = g.ent('baker');
      if (g.phase === 0 && !g.busy && g.control) { // パン屋は そばの音が にがて
        const noisy = g.w.ents.find(e => e.a.sound && !e.ghost && e.sp !== 'giant' && e.id !== 'baker' && Math.abs(e.x - bk.x) < 240); if (noisy && bk.a.living && !bk.a.stone) { bk.mood = 'sad'; bk.moodT = g.t + 0.4; bk.armsT = 1; bk.look = Math.sign(noisy.x - bk.x); bk.lookT = g.t + 1; g.timers.n = (g.timers.n || 0) + dt; if (g.timers.n > 2.3) { g.timers.n = 0; g.busy = true; UI.sync(); if (!g.timers.nb) { g.timers.nb = 1; g.narr('빵집 주인은 바로 옆에서 울리는 소리를 싫어하는 모양이다.', 4); } g.run(async () => { await g.say('baker', ['pin', 'ra', 'nu', 'pin']); bk.armsT = 0; g.busy = false; UI.sync(); }); } return; } if (g.timers.n) { g.timers.n = 0; bk.armsT = 0; }
      }
      if (g.phase === 0) { const b = g.ent('bell'), r = g.ent('ringer'); if (b.a.sound && (b.a.fluffy || !b.a.stone) && r.a.living) { r.look = 1; r.lookT = g.t + 0.3; r.mood = 'sad'; r.moodT = g.t + 0.3; if (!g.timers.muf) { g.timers.muf = 1; g.narr('종은 울렸다. ……하지만 어쩐지 먹먹하다. 종지기는 난처한 얼굴.', 5); } } else g.timers.muf = 0; }
      g.wishes.forEach(q => { const ok = q.test(); if (ok && !q.ok) { q.ok = true; g.hop(q.by, 4); g.arms(q.by, 1); window.Sound.play('wish'); const h = g.headOf(g.ent(q.by)); g.fx.push({ k: 'heart', x: h[0], y: h[1] - 20, t: 0, d: 1.6 }); q.t = g.t; } else if (!ok && q.ok) { q.ok = false; g.mood(q.by, 'sad', 2); g.arms(q.by, 0); window.Sound.play('broke'); g.narr(q.why(), 5); } if (q.ok && g.t - q.t > 1.4) g.arms(q.by, 0); });
      if (g.wishes.every(q => q.ok)) { g.timers.ok = (g.timers.ok || 0) + dt; if (g.timers.ok > 1.2 && !g.busy && !g.timers.arr) g.arrive(['저녁으로 ▸', '밤으로 ▸', '축제로 ▸'][g.phase], () => this.done(g), true); } else { g.timers.ok = 0; if (g.timers.arr) { g.timers.arr = 0; UI.go(null); g.goal('모두의 소원을 이루어 주자'); } }
    },
    async done(g) {
      g.goal(''); window.Sound.play('clear'); g.w.ents.forEach(e => { if (A.P[e.sp].person) g.hop(e.id, 3); }); await g.wait(1.3);
      if (g.phase < 2) { const n = g.phase + 1; keep(g, n); g.keepLook(); const bg = this.bg[n]; g.setBG(bg, 2.4); g.darkT = this.dark[n]; window.Sound.theme(this.music[n]); await g.wait(2.3); g.start('s5', n); }
      else { keep(g, 3); window.Sound.play('cheer'); g.w.ents.forEach(e => { if (A.P[e.sp].person && e.a.living) e.dance = 1; }); g.narr('달빛 아래에서 축제가 시작되었다.', 3.6); await g.wait(4); window.Sound.play('rumble'); g.shake(10, 2); g.w.ents.forEach(e => { e.dance = 0; if (A.P[e.sp].person) e.mood = 'o'; }); const G0 = g.giant; G0.mouth = 'strain'; G0.strainT = 1; G0.look = [980, 10]; for (let i = 0; i < 30; i++) g.fx.push({ k: 'peb', x: 330 + Math.random() * 620, y: -20 - Math.random() * 200, vx: 0, vy: 60, t: 0, d: 2.2, r: 3 + Math.random() * 7 }); await g.wait(2.4); await g.walkOut('s6'); }
    },
    hints(g) {
      const no = id => g.wishes.some(q => q.id === id && !q.ok), b = g.ent('bell'), t = g.ent('tree'), h = [];
      if (g.phase === 0) {
        if (no('bread')) h.push('말풍선 그림이 그 사람의 소원. 빵집 주인은 돌 같은 빵 때문에 곤란해하고 있어.');
        if (no('bell')) {
          if (b.a.sound) h.push('종은 울리는데 소리가 먹먹하지. 말풍선 속 종과 잘 견주어 봐.', '필요 없는 게 붙어 버렸다면……《누》의 차례일까.');
          else h.push('종지기가 원하는 건 울리는 종. 방금 빵집 주인이 종을 입 다물게 했을 때 뭐라고 했더라.');
        }
        h.push('한 마디로 여러 가지에 통한다면, 말을 늘려서 좁혀 봐. 종은 높은 곳에 있지.', '「돌이고, 하늘에 있는 것」「돌이고, 하늘에 없는 것」. 그렇게 말할 수 있으면 따로따로 부탁할 수 있겠네.');
      } else if (g.phase === 1) {
        if (no('scare')) h.push('정원사는 허수아비와 함께 서 있고 싶은 모양이다. 양이나 새에게 있고 허수아비에게 없는 것은 뭘까.');
        if (no('tree')) h.push(t.a.living ? '나무까지 깨워 버렸다. 그 아이가 보고 싶은 건 걷지 않는 나무인 것 같아.' : '그 아이는 나무를 계속 올려다보고 있어. 말풍선 속 나무는 반짝반짝하지.');
        h.push('나무도 허수아비도 꽃도 같은 말의 무리. 하나만 부탁하려면 다른 점이 뭘까. 크기?');
      } else h.push('하늘에 있고 밝은 것. ……이제 말할 수 있지.', '《누》는 《라》 뒤의 말에도 붙일 수 있어.');
      return h;
    },
  };

  // ---------------------------------------------------------------- 六　せなか
  X.s6 = {
    title: '여섯　산 사람의 등', zoom: 0.62, bg: 'wide', music: 'wide', dark: 0.36, oneHand: true, giant: { x: 560, y: 262, scale: 0.5, noRest: true },
    world: g => { const L = -0.62, w = { zoom: 0.62, exitX: 150, ents: [g.make('me', 'me', 150, 514), g.make('baker', 'baker', 62, 508), g.make('kid', 'kid', 215, 512), g.make('girl', 'girl', 272, 516), g.make('moon', 'moon', 345, 508, { sy: 120 }), g.make('peak', 'peak', 905, 512, { lean: L, z: 0.98 }), g.dressed(Wd.make('giant', 'giant', 560, 420))] }, m = w.ents.find(e => e.id === 'moon'), old = g.plaza && g.plaza[3]; if (old) w.ents.forEach(e => { const q = old.find(z => z.id === e.id); if (q && e.id !== 'me') { Object.assign(e.a, q.a, { sky: false }); e.size = Math.max(-1, Math.min(1, q.size)); } }); m.a.sky = false; m.a.light = true; return w; },
    glow(g, hole) { hole(700, 320, 420, 0.4); },
    drawBehind(g, ctx) {
      const p = g.ent('peak'), G0 = g.giant, free = g.timers.free, z = p.z, c = b => Gi.pal(G0, b), v = G0.vis;
      const drawPeak = () => { ctx.save(); ctx.translate(p.vx, p.vy + Math.sin(g.t * 1.2) * 6 * p.vis.sky + (G0.strain > 0.1 ? Math.sin(g.t * 41) * 2 * G0.strain : 0)); ctx.rotate(p.lean); const q = p.pop > 0 ? Math.sin(p.pop * 9.4) * p.pop * 0.1 : 0; ctx.scale(p.scl * z * (1 + q), p.scl * z * (1 - q)); A.draw(ctx, 'peak', p.vis, g.t, { ground: p.vis.sky > 0.4 ? 120 : 0, seed: 1, blink: p.blink }); ctx.restore(); };
      drawPeak();
      // からだ
      const sk = c(Gi.SK), sit = G0.sit || 0, bx = 640 - sit * 40; A.solid(ctx, x => blob(x, [[bx - 150, 500], [bx - 168, 400], [bx - 120, 318], [bx - 20, 286], [bx + 90, 300 - sit * 10], [bx + 160, 380], [bx + 176, 500]]), sk, [bx - 170, 286, 346, 220], { lo: 0.4, inner(x) { x.fillStyle = css(c(Gi.MOSS)); for (let i = 0; i < 12; i++) { E(x, bx - 110 + i * 24, 316 - Math.sin(i / 11 * 3.1) * 28 + (i % 2) * 6, 26, 15); x.fill(); } x.fillStyle = css(c(Gi.MOSSD), 0.6); for (let i = 0; i < 22; i++) { E(x, bx - 140 + A.hash(i) * 290, 350 + A.hash(i + 9) * 120, 12 + A.hash(i + 4) * 14, 6); x.fill(); } } });
      if (!free) { const a = [bx + 96, 350], h = [798 + p.lean * -4, 236]; Gi.limb(ctx, G0, a, [868, 332], 58, 50, sk); Gi.limb(ctx, G0, [868, 332], h, 50, 36, sk); ctx.save(); ctx.translate(h[0], h[1] - 10); ctx.rotate(2.5); ctx.scale(0.66, 0.66); Gi.hand(ctx, G0, { side: 1, curl: 0.15, point: 0, press: 0 }); ctx.restore(); }
      else if (!G0.hands[1].reach || G0.hands[1].reach < 0.05) { const a = [bx + 110, 360]; Gi.limb(ctx, G0, a, [bx + 170, 440], 56, 46, sk); }
      if (G0.hands[0].reach < 0.3) Gi.limb(ctx, G0, [bx - 106, 370], [bx - 168, 452], 56, 44, sk);
    },
    async intro(g) {
      g.giant.strainT = 0.55; g.giant.mouth = 'strain'; g.ent('girl').mood = 'o'; g.ent('kid').mood = 'o'; await g.wait(1.4); g.narr('……계속 이러고 있었구나.', 3.6); await g.wait(3.6); g.narr('무너져 내리는 바위산을 혼자 짊어지고.', 4.2); await g.wait(1.8); g.goal('보탐을 편하게 해 주고 싶다'); g.unlock();
    },
    tick(g, dt) {
      const p = g.ent('peak'), G0 = g.giant, sm = (a, b, k) => a + (b - a) * (1 - Math.exp(-dt * k)), free = Wd.peakFree(g.w); p.lean = sm(p.lean, g.timers.free ? (p.a.stone && !p.a.fluffy ? 0 : -0.1) : -0.62 - (p.size > p.base ? 0.1 : 0) - (p.a.water ? 0.05 : 0), g.timers.free ? 2.4 : 5); if (g.timers.free) { p.x = sm(p.x, 985, 1.4); G0.sit = sm(G0.sit || 0, 1, 2); } else if (!g.speaking) { G0.strainT = p.size > p.base || p.a.water ? 1 : 0.5; G0.mouth = 'strain'; }
      if (g.speaking || g.busy) return;
      if (free && !g.timers.free) { g.timers.free = 1; g.lock(); g.oneHand = false; g.run(async () => {
        g.goal(''); G0.strainT = 0; G0.mouth = 'o'; G0.browT = 1; window.Sound.play('thud'); g.shake(6, 0.6); await g.wait(1); G0.look = g.midOf(p); await g.wait(0.9); G0.look = [560, 300]; await g.wait(0.6); G0.mouth = 'laugh'; window.Sound.play('joy'); G0.shiftT = -26; g.handTo(0, 420, 120, {}); g.handTo(1, 720, 120, {}); await g.wait(0.7); g.w.ents.forEach(e => { if (A.P[e.sp].person && e.a.living) { g.hop(e.id, 4); e.armsT = 1; } }); window.Sound.play('cheer'); g.spark(560, 200, 22, null, 260); await g.wait(1.4); G0.shiftT = 0; g.handsDown(); G0.mouth = 'smile'; g.narr('보탐이 크게 기지개를 켰다. 분명 몇백 년 만에.', 4.6); g.w.ents.forEach(e => (e.armsT = 0)); await g.wait(2.6); g.unlock(); g.arrive('축제로 ▸', () => { g.peakState = Wd.snap(p); return g.walkOut('s7'); }, true);
      }); } else if (!free && !g.timers.free && (p.size > p.base || p.a.water) && g.control) { g.timers.bad = (g.timers.bad || 0) + dt; if (!g.timers.r && g.timers.bad > 0.2) { g.timers.r = 1; g.shake(8, 1.4); window.Sound.play('rumble'); } if (g.timers.bad > 1.9) { g.timers.bad = 0; g.timers.r = 0; if (p.size > p.base) p.size = p.base; p.a.water = false; p.pop = 1; window.Sound.play('puzz'); g.puff(p.vx - 90, 260, 14); g.narr('보탐이 황급히 고개를 저었다. 더 무거워져 버린다.', 4); } }
    },
    hints: () => ['저 바위산은 크고 단단한 돌. ……어떻게 되면 짊어지지 않아도 될까.', '지금까지 익힌 말을 하나씩 바위산에 맞춰 봐. 분명 여러 길이 있을 거야.'],
  };

  // ---------------------------------------------------------------- 七　さそい
  const farPeak = (g, ctx) => { const s = g.peakState || pic('peak'), v = A.visOf(s); ctx.save(); ctx.translate(1062, 436 - (v.sky ? 60 + Math.sin(g.t) * 5 : 0)); const k = 0.46 * A.scaleOf(s); ctx.scale(k, k); A.draw(ctx, 'peak', v, g.t, { ground: v.sky ? 160 : 0 }); ctx.restore(); };
  X.s7 = {
    title: '일곱　축제의 밤', bg: 'feast', music: 'feast', dark: 0.36, free: true, giant: { mouth: 'smile' },
    world(g) { const w = plaza(g, 3); const m = w.ents.find(e => e.id === 'moon'); if (m) { m.a.sky = false; m.a.light = true; g.dressed(m); } return w; },
    drawBehind: farPeak,
    drawMid(g, ctx) { const b = g.giants; if (!b) return; b.forEach(q => { ctx.save(); ctx.translate(q.x, q.y + (1 - q.k) * 420 - (g.dance ? Math.abs(Math.sin(g.t * 3.66 + q.x)) * 26 : 0)); ctx.scale(q.s, q.s); if (g.dance) ctx.rotate(Math.sin(g.t * 3.66 + q.x) * 0.09); A.draw(ctx, q.sp, q.v, g.t, { blink: q.blink || 0, arms: g.dance ? 0.7 : q.arms || 0, look: q.look || 0, mood: q.mood, noFx: true, horn: 0, mineCol: '#8fb35c' }); ctx.restore(); }); },
    drawFront(g, ctx) { const s = g.small; if (s) { ctx.fillStyle = 'rgba(40,36,60,.26)'; E(ctx, s.x, 496, 60 * s.s, 8); ctx.fill(); Gi.small(ctx, g.giant, s.x, s.y - s.h, s.s, g.t, { dance: s.dance || 0, walk: s.walk, arms: s.arms || 0 }); } if (g.paper) { const q = g.paper; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(-0.08); ctx.scale(q.s || 1, q.s || 1); ctx.fillStyle = '#fff6df'; ctx.shadowColor = 'rgba(30,20,40,.4)'; ctx.shadowBlur = 8; ctx.fillRect(-15, -19, 30, 38); ctx.shadowBlur = 0; ctx.strokeStyle = '#a5806a'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let j = 0; j < 8; j++) ctx.lineTo(-10 + j * (i === 0 ? 1.5 : 2.8), -9 + i * 10 + Math.sin(j * 1.9 + i) * 2); ctx.stroke(); } ctx.restore(); } },
    async intro(g) {
      g.small = null; g.giants = null; g.paper = null; g.w.ents.forEach(e => { if (A.P[e.sp].person && e.a.living && e.id !== 'me') e.dance = 1; if (e.id === 'scare' && e.a.living) e.dance = 1; }); g.giant.tap = 1; g.narr('노래와 웃음소리. 보탐은 언덕 너머에서 기쁘게 바라보고 있다.', 5); await g.wait(4.4); g.arms('kid', 1); await g.say('kid', ['bo', 'tam'], {}); g.arms('kid', 0); await g.wait(0.6); g.handTo(1, 960, 210, {}); for (let i = 0; i < 3; i++) { g.giant.hands[1].tx = 930; await g.wait(0.2); g.giant.hands[1].tx = 990; await g.wait(0.2); } g.handsDown(); g.giant.look = [640, 470]; await g.wait(0.6); g.giant.mouth = 'rest'; g.narr('……하지만 너무 커서 여기에는 올 수 없다.', 4.4); await g.wait(1); g.goal('함께 춤추고 싶다'); g.unlock();
    },
    async after(g, r) {
      const G = g.ent('giant'), me = g.ent('me'); if (r.kind !== 'act' || g.ending) return; const c = (r.changes || []).find(q => q.id === 'me');
      if (G.size === 0) { g.ending = 'a'; g.lock(); await endA(g); } else if (c && c.after.size > c.before.size) { g.ending = 'b'; g.lock(); await endB(g, r); }
      else if (G.a.sky) { g.lock(); await g.wait(0.5); g.giant.mouth = 'laugh'; window.Sound.play('joy'); await g.wait(1.8); G.a.sky = false; window.Sound.play('thud'); g.shake(8, 0.6); g.puff(640, 410, 14, [120, 130, 160], 240); await g.wait(0.5); g.unlock(); }
      else if (G.size > 3) { g.lock(); await g.wait(1.6); G.size = 3; window.Sound.play('small'); g.giant.mouth = 'puzz'; await g.wait(0.7); g.unlock(); }
    },
    tick(g) { if (g.giants) { g.giant.tiltT = g.dance ? Math.sin(g.t * 3.66) * 2.2 : 0; g.giant.bob = g.dance ? -Math.abs(Math.sin(g.t * 3.66)) * 20 : 0; } if (!g.speaking && !g.ending) { const G = g.ent('giant'); if (!G.a.living) { g.timers.z = (g.timers.z || 0) + 1 / 60; if (g.timers.z > 4) { G.a.living = true; g.timers.z = 0; } } } },
    hints: () => ['보탐은 너무 커서 광장에 들어갈 수 없다. ……그렇다면?', '「보 탐」. 너는 이제 이 이름의 뜻을 알고 있을 거야.', '《누》를 붙이면 말이 뒤집혀. 보탐을 부르는 말 뒤에 《라》를 이어 봐.'],
  };
  const tween = async (g, d, f) => { const t0 = g.t; while (g.t - t0 < d) { f((g.t - t0) / d); await g.wait(0.001); } f(1); };
  async function letterScene(g, who) {
    const S = window.Sound; S.theme('letter'); g.dance = 0; g.w.ents.forEach(e => (e.dance = 0)); g.giant.tap = 0; await g.wait(1.2); g.narr('가방 속, 할머니의 편지.', 4); g.arms('me', 0.6); await who.give(); await g.wait(0.9);
    await who.read(); await g.wait(1.2); await UI.letter(); await g.wait(0.7); await who.speak(); await g.wait(1.6);
    g.cleared = true; g.ends[g.ending] = 1; g.saved = { scene: 's7', phase: 0 }; g.save(); S.theme('dance'); g.w.ents.forEach(e => { if (A.P[e.sp].person && e.a.living && !e.ghost) e.dance = 1; }); g.dance = 1; if (g.small) g.small.dance = 1; await g.wait(6); UI.ending(g.ending);
  }
  async function endA(g) {
    const S = window.Sound, G0 = g.giant, s0 = G0.scale, y0 = G0.y; g.goal(''); g.giant.tap = 0; g.w.ents.forEach(e => { e.dance = 0; if (A.P[e.sp].person) e.mood = 'o'; }); G0.mouth = 'o'; G0.browT = 1; await g.wait(0.5); S.play('small'); await tween(g, 1.5, k => { const q = k * k * (3 - 2 * k); G0.scale = lerp(s0, 0.16, q); G0.y = lerp(y0, 438, q); }); G0.hidden = true; g.puff(640, 420, 22, [255, 246, 220], 180); S.play('light'); await g.wait(1);
    g.small = { x: 640, y: 492, h: 74, s: 0.74, arms: 0.3 }; G0.mouth = 'o'; G0.awake = 1; await tween(g, 0.5, k => { g.small.h = 74 * (1 - k) + Math.sin(k * 3.14) * 60; }); S.play('thud'); g.puff(640, 492, 8); await g.wait(0.9); G0.look = [0, 480]; await g.wait(0.5); G0.look = [1280, 480]; await g.wait(0.5); G0.mouth = 'laugh'; G0.growT = 0; g.small.arms = 1; S.play('joy'); S.play('cheer'); g.w.ents.forEach(e => { e.mood = ''; if (A.P[e.sp].person && e.a.living) { g.hop(e.id, 5); e.armsT = 1; } }); g.walk('me', 540, 190); await g.wait(1.5);
    g.w.ents.forEach(e => (e.armsT = 0)); S.theme('dance'); g.dance = 1; g.small.dance = 1; g.w.ents.forEach(e => { if ((A.P[e.sp].person || e.id === 'scare') && e.a.living) e.dance = 1; }); for (let i = 0; i < 9; i++) { g.fx.push({ k: 'heart', x: 540 + Math.random() * 220, y: 330 + Math.random() * 60, t: 0, d: 1.7 }); g.spark(300 + Math.random() * 700, 250 + Math.random() * 120, 6); await g.wait(0.85); } g.small.dance = 0; g.small.arms = 0; G0.mouth = 'smile';
    await letterScene(g, {
      give: async () => { g.paper = { x: 565, y: 440 }; await tween(g, 0.8, k => { g.paper.x = lerp(565, 592, k); g.paper.y = 440 - Math.sin(k * 3.1) * 20; }); g.arms('me', 0); g.small.arms = 0.35; },
      read: async () => { G0.look = [592, 700]; G0.mouth = 'rest'; await g.wait(1.6); }, speak: async () => { G0.look = [700, -200]; await g.wait(2.2); G0.look = [380, 520]; G0.mouth = 'smile'; const e = g.ent('giant'); e.vx = 640; g.sayPos = [640, 330]; await g.utter('giant', ['io', 'nu', 'bo', 'tam'], { noReact: true }); g.paper = null; const me = g.ent('me'); me.owner = 'giant'; S.play('mine'); g.spark(me.vx, me.vy - 80, 9, [200, 226, 140]); g.fx.push({ k: 'heart', x: 590, y: 380, t: 0, d: 2 }); g.hop('me', 2); await g.wait(1.7); /* 手紙のことばを、こんどは この子に */ me.a.sky = true; me.sy = 286; me.x = 640; g.small.arms = 1.1; g.small.lift = 1; G0.mouth = 'laugh'; S.play('sky'); S.play('joy'); g.arms('me', 1); await g.wait(1.5); g.arms('me', 0); },
    });
  }
  async function endB(g, r) {
    const S = window.Sound, G0 = g.giant, me = g.ent('me'), all = r.changes.filter(c => A.P[c.id] && A.P[c.id].person && c.id !== 'me' && c.after.size > c.before.size).map(c => c.id); g.goal(''); G0.tap = 0; G0.mouth = 'o'; await g.wait(0.5); g.w.ents.forEach(e => { if (e.owner === 'me') { e.owner = null; e.x = e.homeX; e.size = Math.min(e.size, e.base); } }); const list = [['me', 238, 6.2]].concat(all.includes('kid') ? [['kid', 1046, 6]] : [], all.includes('girl') ? [['girl', 66, 5.2]] : [], all.includes('ringer') ? [['ringer', 1214, 5.4]] : []); g.giants = []; const gone = list.map(l => l[0]);
    gone.forEach(id => { const e = g.ent(id); g.puff(e.vx, e.vy - 40, 14); e.ghost = true; }); if (all.length) g.w.ents.forEach(e => { if (all.includes(e.id)) { e.ghost = true; g.puff(e.vx, e.vy - 40, 8); } }); S.play('big'); g.shake(6, 1.4);
    g.giants = list.map(l => { const v = Object.assign({}, g.ent(l[0]).vis, { sky: 0 }); return { sp: l[0], x: l[1], y: 684, s: l[2], k: 0, v, arms: 0, look: l[1] < 640 ? 1 : -1 }; }); G0.look = [238, 330]; await tween(g, 1.8, k => { const q = k * k * (3 - 2 * k); g.giants.forEach(b => (b.k = q)); }); S.play('thud'); await g.wait(0.9); G0.browT = 1; await g.wait(0.6); G0.mouth = 'laugh'; S.play('joy'); S.play('cheer'); g.giants.forEach(b => (b.arms = 1)); await g.wait(1.6);
    S.theme('dance'); g.dance = 1; for (let i = 0; i < 9; i++) { g.spark(300 + Math.random() * 700, 160 + Math.random() * 160, 7); g.fx.push({ k: 'heart', x: 380 + Math.random() * 120, y: 200 + Math.random() * 80, t: 0, d: 1.7 }); await g.wait(0.85); }
    await letterScene(g, {
      give: async () => { G0.bob = 0; g.paper = { x: 330, y: 400, s: 1.5 }; g.handTo(0, 450, 330, { curl: 0.8 }); await tween(g, 1, k => { g.paper.x = lerp(330, 470, k); g.paper.y = lerp(400, 398, k); }); g.handsDown(); }, read: async () => { G0.look = [500, 470]; G0.mouth = 'rest'; await g.wait(1.6); },
      speak: async () => { G0.look = [760, -200]; await g.wait(2.2); G0.look = [238, 330]; G0.mouth = 'smile'; await g.utter('giant', ['io', 'nu', 'bo', 'tam'], { noReact: true }); g.paper = null; S.play('mine'); const b = g.giants[0]; await tween(g, 0.5, k => (b.v.mine = k)); g.fx.push({ k: 'heart', x: 420, y: 240, t: 0, d: 2 }); G0.mouth = 'laugh'; S.play('joy'); b.arms = 1; g.handsDown(); await g.wait(1.4); },
    });
  }

  // ---------------------------------------------------------------- 놀이 들판
  X.field = {
    title: '놀이 들판', bg: 'plaza', music: 'plaza', free: true, sandbox: true,
    world: g => ({ exitX: 80, ents: [g.make('me', 'me', 80, 498), g.make('sheep', 'sheep', 205, 478), g.make('rock', 'rock', 345, 470), g.make('hut', 'hut', 480, 474), g.make('flower', 'flower', 575, 496), g.make('girl', 'girl', 660, 496), g.make('snail', 'snail', 762, 494), g.make('tree', 'tree', 905, 472), g.make('kid', 'kid', 1012, 498), g.make('lantern', 'lantern', 1080, 474), g.make('boat', 'boat', 1190, 500), g.make('cloud', 'cloud', 250, 462, { sy: 110 }), g.make('bird', 'bird', 1010, 480, { sy: 120 }), g.make('moon', 'moon', 1150, 480, { sy: 128 })] }),
    async intro(g) { g.giant.mouth = 'smile'; g.known = Object.keys(window.Lang.WORDS); UI.tiles(); g.narr('여기서는 무슨 말을 해도 된다. 아이들의 부탁을 들어줘도, 안 들어줘도.', 6); g.goal('마음껏 놀자' + (g.gwish ? `　이룬 부탁 ${g.gwish}` : '')); g.unlock(); await g.wait(2); this.ask(g, 'kid'); },
    ask(g, by) {
      const pool = g.w.ents.filter(e => !A.P[e.sp].person && e.sp !== 'giant'), n = Math.min(3, 1 + ((g.gwish || 0) / 3 | 0)); for (let tr = 0; tr < 60; tr++) { const e = pool[(Math.random() * pool.length) | 0], ks = Wd.ATTRS.concat(['big']).sort(() => Math.random() - 0.5).slice(0, 1 + ((Math.random() * n) | 0)), want = {}; let d = 0; ks.forEach(k => { if (k === 'big') d = Math.random() < 0.5 ? 1 : -1; else if (!Wd.nat(e, k)) want[k] = true; else if (['sky', 'light', 'living'].includes(k)) want[k] = false; }); const id = e.id, test = () => { const q = g.ent(id); return Object.keys(want).every(k => q.a[k] === want[k]) && (!d || Math.sign(q.size - q.base) === d); }; if (test() || (!Object.keys(want).length && !d)) continue; g.wishes = g.wishes.filter(q => q.by !== by); g.wishes.push({ by, id, pic: pic(e.sp, want, d), test }); return; }
    },
    tick(g) { if (g.speaking) return; g.wishes.forEach(q => { if (!q.ok && q.test()) { q.ok = true; q.t = g.t; g.gwish = (g.gwish || 0) + 1; g.hop(q.by, 4); g.arms(q.by, 1); window.Sound.play('wish'); const h = g.headOf(g.ent(q.by)); g.fx.push({ k: 'heart', x: h[0], y: h[1] - 20, t: 0, d: 1.6 }); g.goal(`마음껏 놀자　이룬 부탁 ${g.gwish}`); g.save(); g.run(async () => { await g.wait(2.6); g.arms(q.by, 0); this.ask(g, q.by === 'kid' ? 'girl' : 'kid'); g.wishes = g.wishes.filter(z => z !== q); }); } }); },
    hints: () => ['부탁 그림과 지금 모습을 견주어 봐. 다른 점이 그대로 말이 돼.', '말 하나를 《누》로 뒤집어 봤어?', '《라》 앞에 아무것도 두지 않으면……?', '같은 말이라도 《라》 앞과 뒤에서는 하는 일이 다르네.'],
  };
  window.Scenes = X;
})();
