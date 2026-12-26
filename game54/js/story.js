/* 月まで、みずきり ― 島での出来事と、はじまり・むすび（ネタバレを含む） */
(function (root) {
  'use strict';
  const MK = root.MK = root.MK || {};
  const M = MK.M, W = MK.World, S = MK.Sim, R = MK.R, Md = MK.Models, Sc = MK.Scene, Fx = MK.Fx, g = MK.Game;
  const A = () => MK.Audio, U = () => MK.UI, tween = g.tween;
  const GOLD = [1, .84, .48];

  /* who: 話し手 / say: ことば / gift: もらう石 / effect: 湖の変化 / after: もらった後のひとこと */
  const T = MK.Tale = {
    frog: { who: '개구리', say: ['개굴. 불이 켜졌네. ……달에서 떨어진 토끼가, 너구나.', '돌이 물에 닿는 바로 그 순간, 한 번 더 누르는 거야. 고리가 겹치는 순간에. 그러면 훨씬 높이 튀어.', '이 돌도 줄게. 돌이 두 개면, 물 위의 연잎에서 한 번 더 던질 수 있어.'], gift: 'flat' },
    sakura: { who: '너구리', say: ['오오, 꽃이 피었구나. 몇 년 만의 밤벚꽃인고.', '답례로 이걸 주지. 나는 동안 좌우로 움직이면, 확 휘어지는 돌이란다.', '섬 둘레에 뜬 등롱도, 빙 둘러 그려 볼 수 있을지 모르겠구나.'], gift: 'moon' },
    bamboo: { who: '두루미', say: ['대나무 잎이 울리기 시작했어요. 불이 있으면, 바람까지 보이는군요.', '돌을 하나 가져가세요. 먼 섬으로는, 이어 가는 법이니까요.'], gift: 'flat' },
    lotus: { who: '달팽이', say: ['안녕…… 빠르네……. 나는 여기까지 삼 년 걸렸어…….', '이 돌은 둥실둥실 날아. 하늘에 뜬 등롱에도…… 닿을지 몰라……. 연잎에 올리면, 더 높이…….'], gift: 'cloud' },
    wheel: { who: '수달', say: ['왔다, 왔다! 불이 켜지면 우리 것이라구. 물레방아, 돌릴게!', '봐, 호수에 물길이 생겼어. 돌을 올려 봐, 어디까지든 데려다줄 거야.'], effect: 'current' },
    nap: { who: '？？？', say: ['………………푸가.', '머리 위가 따뜻하네. ……아, 불이구나. 잘 잤다.'], effect: 'nap' },
    light: { who: '부엉이', say: ['호오. ……호오! 등대가 돌아가고 있구나!', '이제 북쪽 안개도 걷히겠구나. 음, 좋은 경치야. 달 곶도 보이겠지.'], effect: 'clear' },
    ice: { who: '여우', say: ['곤. 얼음 너머의 불도, 나쁘지 않지요.', '무거운 돌을 드릴게요. 곧장밖에 날지 않지만, 바위라면 부수고 나아가요.'], gift: 'black' },
    whirl: { who: '갓파', say: ['미지근해진 가마가 다시 끓었구나. 고맙다.', '소용돌이는 무섭지 않아. 올라타고, 돌고, 좋아하는 쪽으로 뛰어나오면 그만이지. 자, 돌이다.'], gift: 'flat' },
    chime: { who: '고양이', say: ['냥. 풍경이 일제히 울린 건, 네 짓이지. 좋은 소리야.', '아껴 둔 걸 줄게. 박자가 딱 맞으면, 언제까지든 튀는 돌.'], gift: 'star' },
    ura: { who: '고슴도치', say: ['앗. ……이쪽으로 오는 사람은 드물어요. 다들 달 쪽만 보니까.', '경단은 못 드려요. 그래도 돌이라면, 어서요.'], gift: 'cloud' }
  };
  const RESTS = { restTorii: '도리이 바위', restPine: '소나무 바위', restTwin: '쌍둥이 바위' };

  /* 会話：1枚ずつ。押すと次へ */
  function* talk(who, lines) {
    const m0 = g.mode; g.mode = 'talk'; U().mode('talk');
    for (const l of lines) { U().talk(who, l); A().talk(who); let t = 0, ok = false; g.onPress = () => { if (t > .25) { if (!U().talkDone()) ok = true; } }; yield dt => { t += dt; return ok; }; A().ui(0); }
    g.onPress = null; U().talk(null); g.mode = m0;
  }
  function* gift(k, line) { const s = S.STONES[k]; g.owned.push(k); A().gift(); U().gift(k, s.name, line || s.note, g.owned.filter(q => q === k).length); let ok = false, t = 0; g.onPress = () => { if (t > .45) ok = true; }; yield dt => { t += dt; return ok; }; g.onPress = null; U().gift(null); }

  /* 陸に着いた */
  g.reach = function* (L, F) {
    const st = g.st, h = g.hare, first = L.lamp && !st.lit[L.id], back = L.id === g.base; g.water = null; g.commitRoad(L); g.base = L.id;
    if (first) { yield* arrive(L); return; }
    const fresh = !st.touched[L.id]; st.touched[L.id] = true;
    if (fresh) { A().land(1); U().place(L.name, L.kind === 'rest' ? '돌이 손으로 돌아왔다' : ''); Fx.burst(h.x, 1.4, h.z, 18, 5, [GOLD, [.7, .9, 1]], { up: 2 }); }
    else { A().land(0); if (!back) U().pop(L.name, ''); }
    if (g.newGold) { U().pop('한 번에 건넜다 ― 황금 길', 'gold'); g.newGold = false; }
    g.refill(); g.save(); if (yield* g.checkFull()) { g.camFree = false; U().moon(); }
    if (L.id === 'cape') { yield* cape(); return; }
    yield .05; g.toAim(fresh && L.kind === 'rest' ? g.aimH : F.h);
  };

  function restCam(L, k, dt, sw) { // 灯籠ごしに月を見る構図
    const c = g.landC(L), l = Md.lantern(L), s = sw || 0; g.camTo([c.x + l[0] - 5.5 + s, 4.6, c.z + l[1] + 15], [c.x + l[0] + .5, 4.4, c.z + l[1] - 9], .86, k, dt);
  }
  /* はじめての島：灯をともす */
  function* arrive(L) {
    const h = g.hare, st = g.st, c = g.landC(L), l = Md.lantern(L), tale = T[L.id], full0 = W.litCount(st) >= W.FULL; g.mode = 'arrive'; U().mode('arrive'); g.camFree = true; let t = 0; const cam = (k) => { g.hook = dt => { t += dt; restCam(L, k, dt, Math.sin(t * .18) * 2.4); }; };
    U().place(L.name, ''); A().land(1); cam(4.5); if (W.litCount(st) > 0 && (g.seen.rush || 0) < 2) { g.seen.rush = (g.seen.rush || 0) + 1; U().hint('rush'); }
    // 灯籠まで、ぴょんぴょん
    const sx = h.x, sz = h.z, tx = c.x + l[0] - 1.9, tz = c.z + l[1] + 1.7, D = M.dist(sx, sz, tx, tz), n = Math.max(2, Math.round(D / 4)); const hh = M.heading(tx - sx, tz - sz);
    yield tween(Math.min(1.35, .3 + D * .055), (u, dt) => { const q = u * n, f = q - Math.floor(q), x = M.lerp(sx, tx, u), z = M.lerp(sz, tz, u); h.x = x; h.z = z; h.y = c.y + Math.max(.1, Md.ground(L, x - c.x, z - c.z)) + Math.sin((u >= 1 ? 0 : f) * Math.PI) * .9; h.h = M.dampAng(h.h, hh, 14, dt); h.pose = { lean: f < .5 ? -.25 : .2, ears: f < .5 ? .5 : -.2, foot: f < .5 ? -.5 : .4, wind: .8, sq: f > .88 ? .4 : 0 }; h.hold = null; });
    h.h = M.heading(l[0] + c.x - h.x, l[1] + c.z - h.z); h.pose = { arm: -1.6, armL: 1.2, lean: -.12 }; const br = W.litCount(st) < 2 ? 1 : .6; yield .22;
    // 点火
    const P = Sc.lanternWorld(L, st); st.lit[L.id] = true; Sc.wakeR[L.id] = 0; Sc.resT[L.id] = g.t + .5; A().lantern(W.litCount(st)); Fx.burst(P[0], P[1], P[2], 46, 9, [GOLD, [1, .6, .3], [1, .95, .8]], { up: 3, life: 1.4, size: .24 }); Fx.glint(P[0], P[1], P[2], 7, GOLD, .6); g.moonShow = W.litCount(st) - 1;
    yield .3; h.pose = { ears: .3, look: 0, sq: 0 }; yield 1.0 * br;
    // 光が月へのぼる
    const md = R.env.moonDir; Fx.beam(P[0], P[1], P[2], md, 2.3); A().beam();
    h.h = 0; const up = Math.max(13, (L.tall || 9) * .95), e0 = [c.x + l[0] + 1, up, c.z + l[1] + 27]; g.hook = dt => g.camTo(e0, [e0[0], up + 2.5, e0[2] - 60], .86, 2.4, dt);
    yield 1.35 * br; delete g.moonShow; R.env.pulse = 1; A().moon(Math.min(W.FULL, W.litCount(st))); U().moon(true); if (W.litCount(st) === W.FULL && !g.seen.full) U().pop('달이 가득 찼다', 'big'); yield 1.15 * br;
    // 話を聞く
    g.talker = L.id; const r = Md.residentAt(L), rx = c.x + r[0], rz = c.z + r[1]; h.h = M.heading(rx - h.x, rz - h.z); h.pose = {};
    const nx = (h.x + rx) / 2, nz = (h.z + rz) / 2; if (L.id !== 'nap') g.hook = dt => g.camTo([nx + 1.2, h.y + 2.6, nz + 9.2], [nx + .5, h.y + 1.1, nz - 2], .72, 3.4, dt); else g.hook = dt => g.camTo([c.x - 13, 5.2, c.z - 40], [c.x + 1, 3.6, c.z], .86, 2, dt);
    if (L.id === 'nap') { yield* wakeNap(L); return; }
    yield* talk(tale.who, tale.say); if (tale.effect === 'current') yield* startCurrent(); if (tale.effect === 'clear') yield* clearMist(); if (tale.gift) yield* gift(tale.gift);
    g.talker = null; g.hook = null; yield* afterLamp(L, full0);
  }
  function* afterLamp(L, full0) {
    const st = g.st, n = W.litCount(st); yield* g.checkFull();
    if (g.newGold) { U().pop('한 번에 건넜다 ― 황금 길', 'gold'); g.newGold = false; }
    g.camFree = false; g.refill(); g.save(); g.toAim(g.suggestH(g.landC(L)));
    if (n === 1) U().hint('good'); else if (n === 2 && !g.seen.map) { g.seen.map = 1; U().hint('map'); } else if (n === W.TOTAL) U().pop('호수의 불이 모두 켜졌다', 'gold');
  }
  function* startCurrent() { const st = g.st, o = W.byId.wheel; st.current = true; g.currentK = 0; A().whoosh(1); g.hook = dt => g.camTo([o.x - 22, 27, o.z + 36], [o.x + 10, 0, o.z - 40], .95, 1.8, dt); yield tween(2.6, u => { g.currentK = u; }); g.currentK = 1; U().pop('호수에 「흐름」이 생겼다', 'gold'); yield .9; }
  function* clearMist() { const st = g.st, o = W.byId.light; g.hook = dt => g.camTo([o.x + 30, 20, o.z + 46], [o.x + 60, 6, o.z - 80], .95, 1.6, dt); A().beam(); yield 1; st.clear = true; Sc.mistOut = 1; yield tween(2.4, u => { Sc.mistOut = 1 - u; }); Sc.mistOut = 0; U().pop('북쪽 안개가 걷혔다', 'gold'); yield .9; }

  /* 眠り島のひみつ */
  function* wakeNap(L) {
    const st = g.st, h = g.hare, c0 = g.landC(L); Sc.nap = { x: c0.x, y: 0, z: c0.z, h: 0 }; Sc.napFace = 0; yield .5;
    yield* talk(T.nap.who, [T.nap.say[0]]); A().rumble(); g.shake = 1.4;
    for (let i = 0; i < 8; i++) { const a = i / 8 * M.TAU; Fx.ripple(c0.x + Math.cos(a) * 25, c0.z + Math.sin(a) * 25, 16, [.8, .92, 1], 2.4, .6); Fx.splash(c0.x + Math.cos(a) * 25, c0.z + Math.sin(a) * 27, a + Math.PI / 2, 1.2); }
    yield tween(1.8, (u, dt) => { Sc.napFace = M.smooth(.2, .8, u); Sc.nap.y = M.easeIO(u) * 1.6; h.y = 1.6 * M.easeIO(u) + Md.ground(L, h.x - c0.x, h.z - c0.z); }); Sc.napFace = 1;
    yield* talk('큰메기', [T.nap.say[1], '달로 돌아가는 거니. 그럼 북쪽까지 태워 주마. 붙잡고 있어.']);
    st.napAwake = true; g.talker = null; g.hook = null; g.mode = 'ride'; U().mode('ride'); A().ride(true); const P = W.napS, N = P.length - 1, lx = 0, lz = -6; let hd = 0, wk = 0;
    yield tween(13.5, (u, dt) => {
      const q = M.easeIO(u) * .35 + u * .65, f = q * N, i = Math.min(N - 1, Math.floor(f)), k = f - i, a = P[i], b = P[i + 1], x = M.lerp(a.x, b.x, k), z = M.lerp(a.z, b.z, k), tgt = M.heading(b.x - a.x, b.z - a.z); hd = M.dampAng(hd, tgt * (1 - M.smooth(.9, 1, u)), 1.4, dt);
      const nap = Sc.nap; nap.x = x; nap.z = z; nap.h = hd; nap.y = 1.4 + Math.sin(g.t * 1.6) * .35 - M.smooth(.9, 1, u) * 1.4;
      const cs = Math.cos(hd), sn = Math.sin(hd); h.x = x + lx * cs - lz * sn; h.z = z + lx * sn + lz * cs; h.y = nap.y + Md.ground(L, lx, lz); h.h = hd; h.pose = { wind: 1, ears: -.5 + Math.sin(g.t * 5) * .08, lean: .1, sq: .1 };
      wk += dt; if (wk > .10) { wk = 0; for (const s of [-1, 1]) { const px = x + M.dirX(hd) * 16 + Math.cos(hd) * s * 21, pz = z + M.dirZ(hd) * 16 + Math.sin(hd) * s * 21; Fx.splash(px, pz, hd + s * 1.2, .9); Fx.ripple(px, pz, 11, [.75, .9, 1], 2.2, .4); } }
      const s1 = M.smooth(.0, .46, u), s2 = M.smooth(.84, 1, u), side = M.lerp(.5, 2.62, s1), ds = M.lerp(15, 58, s1), px = M.lerp(h.x, x, s1), pz = M.lerp(h.z, z, s1), ex = px - M.dirX(hd + side) * ds, ez = pz - M.dirZ(hd + side) * ds, ey = M.lerp(h.y + 4.2, 13, s1) - s2 * 3; const fx = M.dirX(hd), fz = M.dirZ(hd), kk = 10 * (1 - s1), rk = u < .04 ? 4 : 9; g.camTo([ex, ey, ez], [px + fx * kk, M.lerp(h.y + 2.2, 4.5, s1), pz + fz * kk], .88, rk, dt);
    });
    const home = W.pos(L, st); Sc.nap = null; A().ride(false); g.base = 'nap'; const p = g.standAt(L, 0); Object.assign(h, p, { h: 0 }); void home; g.mode = 'arrive';
    U().place('북쪽 호수', '큰메기의 등'); g.hook = null; Sc.wakeR.nap = 60; if (!st.clear) { U().pop('안개 너머로 섬 그림자가 몇 개 보인다', ''); }
    yield* gift('moon', '큰메기의 수염에 걸려 있던 돌'); yield* afterLamp(L, W.litCount(st) > W.FULL);
  }

  /* 満ちたら、次に足が止まったところで知らせる */
  g.checkFull = function* () { if (W.litCount(g.st) < W.FULL || g.seen.full) return false; const m = g.mode; yield* moonFull(); g.mode = m; g.save(); return true; };
  function* moonFull() {
    g.mode = 'arrive'; U().mode('arrive'); A().full(); const c = g.hare, up = g.water ? 6 : Math.max(8, ((W.byId[g.base] || {}).tall || 0) + 3); g.camFree = true; g.hook = dt => g.camTo([c.x + 2, up, c.z + 16], [c.x, up + 16, c.z - 90], .72, 1.6, dt); R.env.pulse = 1.6; yield 2.6; U().place('보름달', '달의 길이, 북쪽 곶에서 뻗어 있다'); yield 3.0; g.hook = null; g.seen.full = 1;
  }

  /* 月見の岬 */
  function* cape() {
    const n = W.litCount(g.st), L = W.byId.cape; if (n < W.FULL) { U().talk(null); g.mode = 'arrive'; g.camFree = true; g.hook = dt => restCam(L, 3, dt); yield 1.2; U().place('달맞이 곶', `달이 가득 차면, 여기서 돌아갈 수 있다 ― ${W.FULL - n} 남음`); yield 1.6; g.hook = null; g.camFree = false; g.toAim(M.wrap(g.suggestH())); return; }
    if (g.done) { g.toAim(0); if (!g.seen.again) { g.seen.again = 1; U().hint('again'); } return; }
    yield* readyMoon();
  }
  function* readyMoon() {
    const h = g.hare, o = W.byId.cape, c = g.landC(o); g.mode = 'arrive'; U().mode('arrive'); g.camFree = true; const tx = c.x, tz = c.z - 14.5; g.hook = dt => g.camTo([c.x - 2, 9.5, c.z + 9], [c.x, 9, c.z - 60], .84, 2.4, dt);
    const sx = h.x, sz = h.z; yield tween(1.8, (u, dt) => { const f = (u * 7) % 1, x = M.lerp(sx, tx, u), z = M.lerp(sz, tz, u); h.x = x; h.z = z; const st = z < c.z - 2.5 && Math.abs(x - c.x) < 5 ? Math.min(4.35, 2.8 + (c.z - 2.5 - z) * .3) : Math.max(.2, Md.ground(o, x - c.x, z - c.z)); h.y = st + Math.sin(f * Math.PI) * .8 * (u < 1 ? 1 : 0); h.h = M.dampAng(h.h, M.heading(tx - sx, tz - sz), 12, dt); h.pose = { ears: f < .5 ? .5 : -.2, foot: f < .5 ? -.5 : .4, wind: .8 }; });
    h.y = 4.35; h.h = 0; g.hook = null; g.camFree = false; U().place('달의 길', '가장 멀리 닿는, 마지막 한 번의 던지기'); g.finalAim();
  }
  g.finalAim = function () { const h = g.hare; g.mode = 'final'; U().mode('final'); h.hold = 'flat'; h.pose = {}; g.charging = false; g.chT = 0; g.power = 0; U().hint('final'); let armed = false; g.hook = dt => { const a = 0, c = g.charging ? g.power : 0; g.camTo([h.x + 1.3, h.y + 3 - c * .4, h.z + 7.4 + c], [h.x + 1, h.y + 3.4, h.z - 20], .84, 5, dt); const b = Math.sin(g.t * 2.2) * .5 + .5; h.pose = { sq: .06 * b + (g.charging ? .35 + c * .35 : 0), lean: g.charging ? .1 + c * .16 : 0, arm: g.charging ? 1 + c * 1.5 : 0, ears: .1 * b + c * .5, charge: c, armL: g.charging ? .6 : 0 }; void a; if (!g.inp.down) armed = true; if (g.charging) { g.chT += dt; g.power = 1 - Math.pow(1 - M.sat(g.chT / .9), 1.7); A().charge(g.power); U().power(g.power); if (!g.inp.down) { A().charge(-1); U().power(-1); g.play(finale()); } } else if (g.inp.press && armed && !g.paused) { g.charging = true; g.chT = 0; } }; };

  /* さいごの一投：水面を離れ、夜空を跳ねていく */
  const MOON = { d: 760, y: 150 };
  const moonAt = s => { R.env.moonSize = s; R.env.moonDir = M.norm([0, Math.tan(Math.max(.188, s * 1.02 + .035)), -1]); };      // 大きくなっても、水平線にかからない高さへ
  function* finale() {
    const h = g.hare; g.hook = null; g.camFree = true; g.charging = false; g.noSkip = true; g.calm = true; g.mode = 'finale'; U().mode('finale'); h.hold = null; h.throwT = 0; U().hintOff(['final']); A().finale(); A().throwStone(1, 'flat'); const z0 = h.z - 1.5, md = R.env.moonDir;
    // 26回。はじめは水の上、途中から空へ
    const N = 26, P = []; let z = z0, up = 0; for (let i = 0; i < N; i++) { const len = 24 + i * 1.5; z -= len; const u = Math.max(0, i - 9) / (N - 10); up = 150 * u * u; P.push({ x: Math.sin(i * .7) * .5, y: up, z, T: i < 10 ? .74 : .74 - (i - 9) * .014 }); }
    g.finalPts = P; g.finalHit = []; let a = { x: h.x, y: h.y + .8, z: z0 }, spin = 0, streak = 0; g.sky = true; const hits = g.finalHit;
    let pressed = -9, last = null; g.moonGrade = 0;      // 押さなくても月へは届く。ぴたりの数は、金の蓮と結びの記録に残る
    const good = q => { if (q.g) return; q.g = true; streak++; g.moonGrade++; U().grade(streak); Fx.glint(q.x, q.y + .7, q.z, 3 + Math.min(3, streak * .2), GOLD, .4); g.rings.push({ x: q.x, y: q.y, z: q.z, t: 0, s: 15 + q.i * .7, sky: true }); if (streak === S.STREAK) { A().aura(); U().pop('달빛을 둘렀다!', 'gold'); } };
    g.onPress = () => { if (last && g.t - last.t < .15 && !last.g) { good(last); A().late(last.i + 1, 2, streak); U().count(last.i + 1, 2); pressed = -9; return; } if (g.t - pressed > .2) pressed = g.t; };
    for (let i = 0; i < N; i++) {
      const b = P[i], Hh = 2.6 + i * .16, T = b.T; let used = false, early = false;
      yield tween(T, (u, dt) => {
        const x = M.lerp(a.x, b.x, u), zz = M.lerp(a.z, b.z, u), y = M.lerp(a.y, b.y, u) + Math.sin(u * Math.PI) * Hh; spin += dt * 24; Sc.finalStone = { x, y: y + .15, z: zz, spin }; Fx.trail.push({ x, y: y + .12, z: zz, t: 0, w: 1.6 + streak * .06, c: GOLD });
        if (i === 0) { const q = M.sat(u * 1.4); h.pose = { arm: M.lerp(2.2, -1.9, M.easeOut(q)), lean: M.lerp(.25, -.4, q), wind: 1, ears: -.3 }; }
        const lift = Math.max(0, i - 8) / (N - 8), bk = 9 + lift * 5; g.camTo([x * .5 + 1.2 * (1 - lift), y * .55 + b.y * .4 + 3 + lift * 3, zz + bk], [x * .6, y * .6 + b.y * .4 + 2.4 + lift * 7, zz - 26], .92 + lift * .06, i < 1 ? 5 : 11, dt); moonAt(M.lerp(.105, .26, M.easeIO(lift))); R.env.starI = 1 + lift * .8;
        const left = (1 - u) * T; if (pressed > g.t - .02 && !used) { if (left < .17) used = true; else if (left < T - .15 && !early) { early = true; U().early(); } }
        const rr = 1.9 + left * 7, nr = left < .11, cr = nr ? [1, .78, .25] : [1, .95, .82]; R.dec.add(b.x, b.y + .06, b.z, 2.3, cr[0], cr[1], cr[2], 1, 0, .82, .17); if (nr) R.dec.add(b.x, b.y + .055, b.z, 2.1, 1, .8, .35, .7, 1, .8); R.dec.add(b.x, b.y + .065, b.z, rr / .93, cr[0], cr[1], cr[2], .95 * M.smooth(.7, .45, left), 0, .9, .1);
      });
      const big = used ? 1 : .55, q0 = { i, t: g.t, g: false, x: b.x, y: b.y, z: b.z }; hits.push(q0); if (last && !last.g) streak = 0; if (used) good(q0); last = q0; g.stats.skips++;
      Fx.ripple(b.x, b.z, 9 + i * .5, GOLD, 2.2, b.y < 1 ? .9 : 0); g.rings.push({ x: b.x, y: b.y, z: b.z, t: 0, s: 8 + i * .7 + (used ? 6 : 0), sky: b.y > 1 }); Fx.burst(b.x, b.y + .3, b.z, 12 + big * 16, 7 + i * .2, [GOLD, [1, .97, .85], [.7, .88, 1]], { up: 2, g: b.y > 1 ? .4 : 4, size: .2, life: 1.2 }); if (b.y < 1) Fx.splash(b.x, b.z, 0, .8); A().finalSkip(i, used); U().count(i + 1, used ? 2 : 1); a = b; if (i === 10) U().place('하늘도, 수면이었다', '');
    }
    g.onPress = null; Sc.finalStone = null; g.stats.moon = Math.max(g.stats.moon || 0, g.moonGrade); R.env.pulse = 2; A().moonHit(); U().flash(); g.rings.push({ x: 0, y: a.y + 6, z: a.z - 40, t: 0, s: 90, sky: true }); yield 1.6;
    g.calm = false;
    // うさぎが、月への道を渡る
    const path = [{ x: h.x, y: h.y, z: h.z }].concat(P.map(p => ({ x: p.x, y: p.y + .4, z: p.z }))); U().count(-1);
    const c0 = R.cam.eye.slice(), c1 = [2.4, 8, h.z + 14]; yield tween(1.1, (u, dt) => { const q = M.easeIO(u); void dt; for (let i = 0; i < 3; i++) R.cam.eye[i] = M.lerp(c0[i], c1[i], q); g.camTo(R.cam.eye, [0, 8, h.z - 60], .9, 5, dt); moonAt(M.lerp(.26, .13, q)); });
    for (let i = 0; i < N; i++) {
      const p = path[i], q = path[i + 1], T = Math.max(.15, .30 - i * .006); yield tween(T, (u, dt) => {
        h.x = M.lerp(p.x, q.x, u); h.z = M.lerp(p.z, q.z, u); h.y = M.lerp(p.y, q.y, u) + Math.sin(u * Math.PI) * 4.4; h.h = 0; h.pose = { lean: u < .5 ? -.35 : .25, ears: u < .5 ? .7 : -.35, foot: u < .5 ? -.7 : .5, wind: 1, sq: u > .9 ? .5 : -.2, arm: -.6 };
        const l = (i + u) / N, by = M.lerp(p.y, q.y, u); g.camTo([h.x + 1.6 - l * .8, by + 6.6 - l * 2.2, h.z + 15 + l * 2], [h.x * .6, by + 2.6 + l * 3, h.z - 24], .84, M.lerp(6, 60, M.smooth(0, .12, l)), dt); moonAt(M.lerp(.13, .30, M.easeIO(l)));
      }); if (g.finalHit[i]) g.finalHit[i].b = 1; A().hop(i, N); if (q.y > 1) g.rings.push({ x: q.x, y: q.y - .3, z: q.z, t: 0, s: 9, sky: true });
    }
    // 月へ
    const s = Object.assign({}, h); yield tween(1.25, (u, dt) => { h.x = M.lerp(s.x, 0, u); h.y = s.y + u * 20 + Math.sin(u * Math.PI) * 9; h.z = s.z - u * 95; h.s = 1; h.pose = { ears: .7, lean: -.3, foot: -.6, arm: -2, armL: 2, wind: 1 }; g.camTo([0, s.y + 9, s.z + 20], [0, s.y + 26, s.z - 90], .86, 3, dt); }); g.hideHare = true; R.env.pulse = 2.4; A().moonHit(true); U().flash(); yield tween(2.0, u => { R.env.hare = M.smooth(.1, .9, u); }); yield 1.4;
    yield* ending();
  }
  g.rings = [];

  /* 月から見おろす、自分の道 */
  function* ending() {
    U().mode('ending'); yield tween(1.1, u => U().fade(u)); g.done = true; g.save(); g.finalPts && (g.finalKeep = true); g.lookDown = true; g.sky = false; g.roadK = 0; moonAt(.105); Fx.clear(); g.rings.length = 0; R.env.fogK = 1; A().endMusic(); let t = 0;
    R.cam.eye = [0, 560, -1050]; R.cam.at = [0, 0, -480]; g.endOn = false; let sh = 0; g.hook = dt => { t += dt; sh = M.damp(sh, g.endOn ? 235 : 0, .9, dt); const u = M.easeIO(M.sat(t / 26)); R.cam.eye = [Math.sin(t * .05) * 60 + sh, M.lerp(420, 610, u), M.lerp(-1120, -900, u)]; R.cam.at = [sh, 0, M.lerp(-560, -400, u)]; R.cam.fov = .92; R.cam.roll = 0; };
    const tot = g.roads.reduce((a, r) => a + r.p.length, 0) + 1, dur = M.clamp(tot * .05, 5, 11); let nx = 0; yield tween(1.4, u => U().fade(1 - u)); yield .5; const gh = g.hook; g.hook = dt => { gh(dt); if (g.roadK < tot) { g.roadK += dt * tot / dur; let a = 0; for (let i = 0; i < g.roads.length; i++) { if (i === nx && g.roadK >= a) { A().road(i, g.roads[i].g); nx++; } a += g.roads[i].p.length; } } }; yield* U().endRoll(g); g.roadK = 1e9; g.hook = gh;
  }

  /* はじまり */
  g.toTitle = function () {
    g.mode = 'title'; U().mode('title'); g.play(function* () { yield 0; }()); g.hideHare = false; g.lookDown = false; g.camFree = true; g.noSkip = false; g.calm = false; g.finalPts = null; g.finalHit = null; R.env.hare = 0; moonAt(.105); R.env.moonSize = .15; R.env.starI = 1; delete g.moonShow; Sc.sync(g.st); const o = W.byId.start, h = g.hare; g.base = 'start'; g.water = null; g.live.length = 0; g.cur = null; Object.assign(h, g.standAt(o, 0), { h: 0, hold: null, s: 1 }); g.envSnap = true; let t = 0; g.flight = null; Fx.clear();
    g.hook = dt => { t += dt; h.pose = { ears: .1 + Math.sin(t * .8) * .08, sq: Math.sin(t * 1.4) * .04, look: Math.sin(t * .21) * .25, nod: -.18, wind: .5 }; h.h = 0; const e = [h.x - 3.2 + Math.sin(t * .12) * .5, h.y + 2.7, h.z + 6.4], a = [h.x + .2, h.y + 3.6, h.z - 14]; if (t < .1) { R.cam.eye = e; R.cam.at = a; R.cam.fov = .86; } g.camTo(e, a, .86, 2, dt); };
    U().title(g.hasSave());
  };
  function* intro() {
    const h = g.hare, o = W.byId.start; g.mode = 'intro'; U().mode('intro'); A().bgm(true); R.env.moonSize = .15;
    const Q = g.standAt(o, 0); h.pose = {}; g.hideHare = true; g.hook = dt => g.camTo([1.8, 3.2, 12], [1.5, 17, -70], .62, 1.6, dt);
    yield .8; U().caption('달이 가늘어진 밤에.'); yield 2.2; U().caption('토끼 한 마리가, 발을 헛디뎠다.'); yield .7; g.hideHare = false; A().fall(); const md = R.env.moonDir, s = [md[0] * 300 - 18, md[1] * 300 + 26, md[2] * 300];
    g.hook = dt => g.camTo([1.9, 4.3, 8.2], [-.6, 4.4, -14], .84, 1.6, dt);
    yield tween(1.5, u => { const q = u * u * .55 + u * .45; h.x = M.lerp(s[0], Q.x, q); h.y = M.lerp(s[1], Q.y, q) + Math.sin(u * Math.PI) * 20; h.z = M.lerp(s[2], Q.z, q); h.h = u * 14; h.pose = { ears: .9, arm: -2.6, armL: 2.4, foot: .6 }; Fx.trail.push({ x: h.x, y: h.y + .6, z: h.z, t: 0, w: 5, c: GOLD }); if (Math.random() < .7) Fx.add({ x: h.x, y: h.y + .5, z: h.z, vx: 0, vy: 0, vz: 0, g: 1, life: 1.2, size: .3, col: GOLD, a: .9, k: 0, add: 0 }); });
    h.h = 0; h.pose = { sq: 1.6 }; A().thump(true); g.shake = .5; Fx.burst(h.x, h.y + .2, h.z, 40, 8, [GOLD, [.9, .9, 1]], { up: 4, g: 8, size: .2 }); Fx.ripple(0, 0, 26, GOLD, 2.4, .8); yield tween(.7, u => { h.pose = { sq: 1.6 * (1 - M.easeOut(u)), ears: .8 * (1 - u) }; }); yield .4; h.pose = { nod: -.2, ears: .2 };
    U().caption('달이 다시 가득 차면, 물 위에 돌아갈 길이 생긴다고 한다.'); yield 2.6; U().caption(null); R.env.moonSize = .105; g.hook = null; g.start();
  }
  g.start = function () { g.camFree = false; g.refill(); g.save(); g.toAim(M.heading(W.byId.frog.x, W.byId.frog.z)); U().hint('throw'); };
  g.newGame = function () { g.pref = null;
    Object.assign(g, { st: W.newState(), owned: ['flat'], roads: [], live: [], cur: null, base: 'start', water: null, seen: {}, done: false, finalKeep: false, finalPts: null, finalHit: null, hideHare: false, lookDown: false }); g.stats = { throws: 0, skips: 0, bestN: 0, bestD: 0, bestS: 0, back: 0, time: 0, one: 0 }; Sc.napFace = undefined; Sc.nap = null; Sc.rise = {}; Sc.sync(g.st); R.env.hare = 0; g.play(intro());
  };
  g.resume = function () { g.load(); Sc.nap = null; Sc.rise = {}; Sc.napFace = undefined; Sc.sync(g.st); R.env.hare = g.done ? 1 : 0; R.env.moonSize = .105; g.hook = null; g.camFree = false; g.water = null; g.camSnap = true; g.envSnap = true; Object.assign(g.hare, g.standAt(g.landOf(), g.aimH), { h: g.aimH, s: 1 }); g.hideHare = false; A().bgm(true); g.refill(); g.play(function* () { U().fade(1); yield .05; g.toAim(g.aimH); if (g.stats.throws === 0) U().hint('throw'); yield tween(.6, u => U().fade(1 - u)); if (g.base === 'cape' && W.litCount(g.st) >= W.FULL && !g.done) yield* readyMoon(); }()); };
  /* 結びのあと、湖にもどって続きを遊ぶ */
  g.afterEnd = function (again) { g.done = !again;  g.lookDown = false; moonAt(.105); g.finalPts = null; g.finalHit = null; g.noSkip = false; R.env.starI = 1; R.env.moonSize = .105; g.hook = null; g.base = 'cape'; g.save(); g.resume(); };
  /* 灯のともった場所へ、道づたいに戻る */
  g.travel = function (id) {
    if (g.mode !== 'aim' || g.busy() || id === g.base && !g.water) return; g.play(function* () { g.mode = 'back'; U().mode('back'); A().hopRun(); yield tween(.4, u => U().fade(u)); g.live.length = 0; g.cur = null; g.water = null; g.base = id; const o = g.landOf(), h = g.suggestH(g.landC(o)); Object.assign(g.hare, g.standAt(o, h), { h, pose: {} }); g.aimH = h; g.camSnap = true; g.envSnap = true; g.refill(); g.save(); g.toAim(h); U().place(o.name, ''); yield tween(.4, u => U().fade(1 - u)); if (id === 'cape') yield* cape(); }());
  };
  void RESTS; void MOON;

  /* 空の波紋など、台本用の飾りを描く */
  g.drawExtras = function (dt) {
    for (let i = g.rings.length - 1; i >= 0; i--) { const r = g.rings[i]; r.t += dt; const u = r.t / 2.2; if (u > 1) { g.rings.splice(i, 1); continue; } if (r.sky) { R.dec.add(r.x, r.y + .05, r.z, r.s * (.3 + .7 * M.easeOut(u)), 1, .88, .6, .85 * (1 - u), 3, .25 + u * .72, .05); } }
    if (g.finalPts && g.finalHit) { g.finalHit.forEach(q => { const p = g.finalPts[q.i], o = M.backOut(M.sat((g.t - q.t) / .5)); q.b = M.damp(q.b || 0, 0, 5, dt); R.lotus(p.x, p.y + .05, p.z, (p.y > 1 ? 2.3 : 1.7) * (1 + (q.b || 0) * .3), M.clamp(o, 0, 1.1), p.x + q.i, 1.1, 1, q.g ? .82 : .9, q.g ? .46 : .72); R.spr.add(p.x, p.y + .6, p.z, g.lookDown ? 11 : 5, 1, .84, .5, .55 * o, 0); }); }
    if (Sc.finalStone) { const s = Sc.finalStone; Sc.drawStone('flat', s.x, s.y, s.z, 0, s.spin, 1.5); R.spr.add(s.x, s.y, s.z, 3, 1, .85, .5, .8, 0); R.spr.add(s.x, s.y, s.z, 2.6, 1, .95, .8, .9, 3); }
  };
})(window);
