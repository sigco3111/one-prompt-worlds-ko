/* 遊びの流れ：場面の移動、呪文を唱えて結果が出るまで、鈴、鳴き声 */
(function () {
  'use strict';
  const KM = window.KM, ST = KM.stage, PL = KM.play = {}, W = KM.wait;
  PL.music = () => { if (KM.au && ST.scene && ST.scene.bgm) KM.au.play(ST.scene.bgm()); };
  PL.go = (p, o = {}) => KM.locked(() => go(p, o)).finally(() => { KM.ui.refresh(); });
  const go = async (p, o) => {
    KM.ui.closeAll(); KM.ui.clearBubbles(); ST.away = o.tmp && KM.S && p !== KM.S.place ? p : null; if (!o.tmp) { KM.S.place = p; KM.S.visited[p] = 1; } KM.sfx && KM.sfx.page(); ST.show(p); KM.ui.place(KM.scenes[p].name, o.tmp || ['home', 'voyage', 'sky'].includes(p)); if (!o.tmp || p === 'town') PL.music(); KM.ui.refresh(); await W(820); if (!o.tmp) KM.save();
    if (!o.quiet) { await KM.story.enter(p); KM.busy = false; }
  };
  const PRI = ['star', 'rainbow', 'flame', 'spark', 'rumble', 'melt', 'hot', 'dazzle', 'crush', 'float', 'freeze', 'mute', 'dark', 'speak', 'chorus', 'othervoice', 'warm', 'heavy', 'glow', 'skysong'];
  const MOOD = { glow: 'surprise', dazzle: 'surprise', warm: 'relax', hot: 'pain', freeze: 'cold', float: 'surprise', heavy: 'doubt', crush: 'pain', mute: 'surprise', othervoice: 'surprise', chorus: 'happy', star: 'happy', melt: 'happy', flame: 'surprise', rainbow: 'surprise' };
  const MORE = { L: n => `${n}의 빛이 더 밝아졌다.`, H: n => `${n}의 온기가 더 따뜻해졌다.`, W: n => `${n}의 무게가 더 늘었다.`, S: n => `${n}의 목소리가 더 커졌다.` };
  const LESS = { L: n => `${n}의 빛이 조금 줄었다.`, H: n => `${n}의 온기가 조금 식었다.`, W: n => `${n}의 무게가 조금 가벼워졌다.`, S: n => `${n}의 목소리가 조금 작아졌다.` };
  // 起きた現象を、せりふ・地の文にする
  // 増えて起きること・減って起きること。残りの量だけで見ると、減ったのに「光りだした」と言ってしまう
  const UP = { glow: 'L', dazzle: 'L', warm: 'H', hot: 'H', melt: 'H', heavy: 'W', crush: 'W', speak: 'S', othervoice: 'S', chorus: 'S' }, DOWN = { dark: 'L', freeze: 'H', float: 'W', mute: 'S' };
  // かけあわせの現象は、きっかけになる性質を 自分で動かしたときだけ「おきた」とみなす
  const MIX = { star: ['L', 'W'], rainbow: ['L', 'H'], flame: ['L', 'H'], spark: ['L', 'S'], skysong: ['S'], rumble: ['S', 'W'] };
  const newly = PL.newly = (id, was, lv0) => KM.phenomena(id).filter(p => !was.includes(p) && !(UP[p] && KM.lv(id, UP[p]) < lv0[id + UP[p]]) && !(DOWN[p] && KM.lv(id, DOWN[p]) > lv0[id + DOWN[p]]) && !(MIX[p] && !MIX[p].some(q => KM.lv(id, q) !== lv0[id + q])));
  const BACK = { L: n => `${n}에 빛이 돌아왔다.`, H: n => `${n}에 온기가 돌아왔다.`, W: n => `${n}에 무게가 돌아왔다. 툭.`, S: n => `${n}에 목소리가 돌아왔다.` };
  const react = (id, added, m, gain, from0) => {
    const d = KM.things[id]; let text, ph = null;
    for (const p of added.sort((a, b) => PRI.indexOf(a) - PRI.indexOf(b))) { let t = d.react && d.react[p]; if (typeof t === 'function') t = t(); if (t === null) continue; if (t === undefined && p === 'speak') t = typeof d.speak === 'function' ? d.speak() : d.speak; if (t === undefined) t = d.person && !['dark', 'melt'].includes(p) ? undefined : KM.GEN[p] && '@' + KM.GEN[p](KM.nm(id)); if (t === undefined && d.person) t = '@' + (KM.GEN[p] ? KM.GEN[p](KM.nm(id)) : ''); if (t) { text = t; ph = p; break; } }
    if (!text) { if (added.length) return null; text = '@' + (gain ? from0 && KM.baseLv(id, m.q) > 0 ? BACK : MORE : LESS)[m.q](KM.nm(id)); }
    const nar = text[0] === '@'; if (nar) text = text.slice(1); if (id === 'kara' && !KM.F('kara')) text = text.replace(/카라/g, '생물'); const speech = !nar && (d.person || d.kind === 'talker' || ph === 'speak'); if (speech && ph !== 'mute') { text = KM.flavor(id, text); ST.talk(id, 1.5); KM.sfx && KM.sfx.blab(KM.tone(id), 7); }
    if (d.person || d.creature || d.kind === 'talker') ST.mood(id, id === 'don' && ph === 'float' ? 'happy' : id === 'kara' && gain ? 'happy' : MOOD[ph] || 'smile', 3); KM.ui.bubble(id, text, { speech }); return ph;
  };
  PL.react = react;
  const WHY = {
    spell: () => ['noe', '(주문이 아직 없다. 말을 늘어놓자)'], empty: (s, d, q) => [s, `${KM.nm(s)}에서는 옮길 ${KM.Q[q].name}을 찾을 수 없다.`], tagged: (s, d, q) => [s, `금 패가 붙은 ${KM.Q[q].name}. 수라에게는 꿈쩍도 하지 않는다. 남에게 빌린 것은 다시 빌려줄 수 없는 모양이다.`], full: (s, d, q) => [d, `이미 ${KM.Q[q].name}으로 가득한 ${KM.nm(d)}.`], nodst: () => ['noe', '(옮길 곳이 없다. 물방울은 살며시 돌아갔다)'], same: () => ['noe', '(같은 것에는 옮길 수 없다)'], own: (s, d, q) => [s, `이 ${KM.Q[q].name}은 원래 ${KM.nm(s)}의 것이다.`], nosrc: () => ['noe', '(아무것도 잡지 못했다)'], novoice: () => ['noe', '…………！(목소리가 없으면 주문을 외울 수 없다! 종이라면 울릴 수 있다)']
  };
  PL.fail = (r, s, d) => { const f = WHY[r.why] || WHY.empty, [id, t] = f(s, d, r.q || (KM.S.spell.q[0])); KM.sfx && KM.sfx.fail(); KM.ui.bubble(ST.find(id) ? id : 'noe', t); ST.mood('noe', r.why === 'novoice' ? 'surprise' : 'think', 1.6); if (r.why === 'novoice') KM.ui.pulseBell(); if (KM.S.spell.v === 'nosta') KM.ui.nostaHelp(); if (r.why === 'tagged') KM.S.flags.knowTag = 1; };

  // 呪文を唱える。src → dst。npc があれば、その人の実演
  PL.cast = (src, dst, o = {}) => KM.locked(() => cast(src, dst, o)).finally(() => { if (!o.npc) KM.ui.refresh(); });
  const cast = async (src, dst, o) => {
    const S = KM.S, sp = o.sp || S.spell, npc = o.npc, keep = JSON.stringify(S.d);
    if (!npc) { const v = KM.canChant() && KM.spellReady(sp) && KM.story.veto(sp, src); if (v) { KM.sfx && KM.sfx.fail(); KM.ui.bubble(v[0], v[1], { speech: 1 }); return null; } }
    const before = {}, near = [...new Set([src, dst].filter(Boolean))]; for (const id in KM.things) if (S.d[id]) before[id] = KM.phenomena(id);
    const lv0 = {}; for (const id in S.d) for (const q of KM.QS) lv0[id + q] = KM.lv(id, q);
    const r = KM.cast(sp, src, dst, !!npc); if (!r.ok) { S.d = JSON.parse(keep); PL.fail(r, src, dst); return r; }
    const mine = !npc; KM.ui.refresh(); KM.save();
    const who = npc || 'noe'; ST.anim(who).wandT = .7; ST.talk(who, .6); KM.ui.incant(KM.incant(sp), sp); KM.sfx && KM.sfx.spell(sp);
    // 届く先の見た目は、しずくが届くまで前のまま
    r.moves.forEach(m => { ST.hold[m.to + m.q] = lv0[m.to + m.q]; }); if (sp.v === 'kurura') r.moves.forEach(m => { ST.hold[m.from + m.q] = lv0[m.from + m.q]; }); await W(mine ? 130 : 420);
    const seen = {}; const fl = r.moves.map((m, i) => { const a = ST.find(m.from), b = ST.find(m.to), ca = a ? ST.center(a) : [640, 400], cb = b ? ST.center(b) : m.to === 'earth' ? [ca[0], 780] : m.to === 'kara' ? [ca[0], -60] : [ca[0] + (ca[0] < 640 ? -900 : 900), -80]; const k = seen[m.to] = (seen[m.to] || 0) + 1; return ST.fly(m.q, ca, cb, { delay: (k - 1) * .09 + (sp.v === 'kurura' && m.from === dst ? 0 : 0), col: KM.dropCol(m.q, m.drop[0]), h: sp.v === 'kurura' ? (m.from === src ? -110 : 90) : undefined, dur: b ? undefined : .9 }); });
    if (src === 'gui' && r.home) { fl.length = 0; ST.flights = []; } await Promise.all(fl); r.moves.forEach(m => { delete ST.hold[m.to + m.q]; delete ST.hold[m.from + m.q]; });
    const heavy = r.moves.length > 2 ? 1.6 : 1; for (const id of [...new Set(r.moves.map(m => m.to))]) { const o2 = ST.find(id); if (!o2) continue; const m = r.moves.find(x => x.to === id), [x, y] = ST.center(o2); ST.bump(id, heavy); ST.burst(x, y, KM.dropCol(m.q, m.drop[0]), 12 + r.moves.length * 3, 150 * heavy); KM.sfx && KM.sfx.land(m.q); }
    // 反応
    const touched = [...new Set([...r.moves.map(m => m.to), ...r.moves.map(m => m.from)])].filter(id => ST.find(id) && !(id === 'gui')); let newPh = [], quiet = npc || S.place === 'sky' || src === 'eternal' && r.home, n = 0;
    for (const id of touched) { const add = newly(id, before[id], lv0), gain = r.moves.some(m => m.to === id), m = r.moves.find(x => gain ? x.to === id : x.from === id); newPh.push(...add); if (quiet) { if (add.length) { const t = KM.things[id].react; for (const p of add) if (t && typeof t[p] === 'function') t[p](); } continue; } if (add.length || (gain && n === 0) || (!gain && KM.lv(id, m.q) < KM.baseLv(id, m.q) && n === 0)) { react(id, add, m, gain, lv0[id + m.q] === 0); n++; } }
    if (mine) {
      const fresh = [...new Set(newPh)].filter(p => KM.PHENO[p] && !S.found[p]); fresh.forEach(p => { S.found[p] = 1; }); if (fresh.length) { if (!quiet) KM.ui.found(fresh); const p = fresh.sort((a, b) => PRI.indexOf(a) - PRI.indexOf(b)).find(x => KM.NOTICE[x] && KM.NOTICE[x].some(l => KM.present(l[0]) && !touched.includes(l[0]) && KM.lv(l[0], 'S') > 0)); if (p) { const l = KM.NOTICE[p].find(z => KM.present(z[0]) && !touched.includes(z[0]) && KM.lv(z[0], 'S') > 0); setTimeout(() => { if (KM.S === S && KM.present(l[0])) { KM.ui.bubble(l[0], KM.flavor(l[0], l[1]), { speech: 1 }); ST.talk(l[0], 1.4); ST.mood(l[0], 'surprise', 2.4); } }, KM.fast ? 0 : 1250); } }
      if (dst === 'noe' || src === 'noe') { if (!KM.canChant()) KM.ui.pulseBell(); } await W(120); await KM.story.after(r, src, dst); KM.busy = false; KM.save();
    } return r;
  };
  PL.bell = () => KM.busy ? null : KM.locked(bell).finally(() => { KM.ui.refresh(); });
  const bell = async () => {
    KM.sfx && KM.sfx.bell(); KM.ui.ringBell(); const lv0 = {}; for (const id in KM.S.d) for (const q of KM.QS) lv0[id + q] = KM.lv(id, q); const mv = KM.returnAll(), c = {}; mv.forEach(m => { ST.hold[m.to + m.q] = lv0[m.to + m.q]; });
    await Promise.all(mv.map((m, i) => { const a = ST.find(m.from), b = ST.find(m.to); if (!a && !b) return null; const ca = a ? ST.center(a) : [-200, 200], cb = b ? ST.center(b) : [640 + (i % 2 ? 900 : -900), -60]; return ST.fly(m.q, ca, cb, { delay: Math.min(.5, i * .05), col: KM.dropCol(m.q, m.drop[0]), h: -90 }); })); mv.forEach(m => { delete ST.hold[m.to + m.q]; }); [...new Set(mv.map(m => m.to))].forEach(id => ST.bump(id, .7));
    if (!mv.length) KM.ui.bubble('noe', '(딸랑. ……지금은 아무것도 빌리지 않았다)'); else KM.ui.toast('빌렸던 물방울이 주인에게 돌아갔다'); await KM.story.afterBell(); KM.busy = false; KM.save();
  };
  PL.cry = id => { const v = KM.voiceOf(id); if (v && KM.sfx) KM.sfx.cry(v, (KM.things[v] || {}).pitch || 400); ST.talk(id, .8); };
  PL.tap = async id => { if (KM.busy) return; KM.S.visited['t_' + id] = 1; KM.sfx && KM.sfx.tap(); ST.bump(id, .35); await KM.story.tap(id); KM.save(); };
})();
