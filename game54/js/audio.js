/* 月まで、みずきり ― 音（すべて Web Audio で合成。音声素材は使わない）
   ト長調のヨナ抜き音階で統一し、跳ねる音と曲がいつでも重なるようにしている。 */
(function (root) {
  'use strict';
  const MK = root.MK = root.MK || {};
  const M = MK.M;
  const Au = MK.Audio = { ready: false, layers: 0 };
  let ac = null, master, bgmBus, sfxBus, nearBus, rev, duck, noiseB, chOsc = null, wh = null, rd = null, amb = null;
  const PENT = [0, 2, 4, 7, 9], G4 = 67, hz = m => 440 * Math.pow(2, (m - 69) / 12), deg = n => G4 + PENT[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5);
  /* n回目の跳ねの音：三オクターブ登ったら、上の一オクターブで踊る */
  const skipNote = n => { const i = n - 1; return deg(i < 14 ? i : 9 + [0, 2, 1, 3, 2, 4, 3, 5][(i - 14) % 8]); };
  const rnd = Math.random;

  Au.attach = function (ctx) {
    ac = ctx; master = ac.createGain(); const cmp = ac.createDynamicsCompressor(); cmp.threshold.value = -14; cmp.ratio.value = 5; cmp.attack.value = .004; cmp.release.value = .22; const out = ac.createGain(); out.gain.value = .84; master.connect(cmp); cmp.connect(out); out.connect(ac.destination);
    bgmBus = ac.createGain(); duck = ac.createGain(); sfxBus = ac.createGain(); duck.connect(bgmBus); bgmBus.connect(master); sfxBus.connect(master); nearBus = ac.createGain(); nearBus.gain.value = 2.1; nearBus.connect(sfxBus);
    const L = Math.floor(ac.sampleRate * 2.6), ir = ac.createBuffer(2, L, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < L; i++) { const t = i / L; y += ((rnd() * 2 - 1) - y) * (.55 - .42 * t); d[i] = y * Math.pow(1 - t, 2.8) * (i < 400 ? i / 400 : 1); } }
    rev = ac.createConvolver(); rev.buffer = ir; const rg = ac.createGain(); rg.gain.value = .9; rev.connect(rg); rg.connect(master);
    noiseB = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const n = noiseB.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = rnd() * 2 - 1;
    Au.ready = true; Au.vol(true); ambience();
  };
  Au.resume = function () {
    if (!ac) { const C = root.AudioContext || root.webkitAudioContext; if (!C) return; try { Au.attach(new C()); } catch (e) { return; } if (Au.wantBgm) startBgm(); }
    if (ac.state === 'suspended' && !Au.hid) ac.resume();
  };
  Au.vol = function (now) { if (!ac) return; const o = MK.Game ? MK.Game.opt : { bgm: .7, sfx: .8 }, t = ac.currentTime, k = now ? .001 : .06; master.gain.setTargetAtTime(o.mute ? 0 : .9, t, k); bgmBus.gain.setTargetAtTime(o.bgm * .62, t, k); sfxBus.gain.setTargetAtTime(o.sfx, t, k); };
  Au.hidden = h => { Au.hid = h; if (!ac) return; if (h) ac.suspend(); else ac.resume(); };

  /* ---- 音の部品 ---- */
  function env(v, t, a, d, bus, send) { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(bus || sfxBus); if (send) { const s = ac.createGain(); s.gain.value = send; g.connect(s); s.connect(rev); } return g; }
  function osc(type, f, t, dur, out, f2, ft) { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + (ft || dur)); o.connect(out); o.start(t); o.stop(t + dur + .05); return o; }
  function noise(t, dur, v, type, f, q, f2, bus, send, a) { const s = ac.createBufferSource(); s.buffer = noiseB; s.loop = true; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); fl.Q.value = q || .7; const g = env(v, t, a || .004, dur, bus, send); s.connect(fl); fl.connect(g); s.start(t, rnd() * 1.5); s.stop(t + dur + (a || 0) + .1); }
  /* 木琴のような音 */
  function mari(m, t, v, bus, send) { while (m > 101) m -= 12; const f = hz(m); osc('sine', f, t, .5, env(v, t, .003, .42, bus, send)); osc('sine', f * 3.98, t, .12, env(v * .28, t, .002, .09, bus, 0)); osc('triangle', f * .5, t, .2, env(v * .22, t, .004, .16, bus, 0)); }
  /* 鈴・ガラスの音 */
  function bell(m, t, v, d, bus, send) { while (m > 101) m -= 12; const f = hz(m), c = ac.createOscillator(), md = ac.createOscillator(), mg = ac.createGain(), g = env(v, t, .003, d || 1.4, bus, send === undefined ? .5 : send); c.frequency.value = f; md.frequency.value = f * 3.507; mg.gain.setValueAtTime(f * 1.5, t); mg.gain.exponentialRampToValueAtTime(f * .02, t + (d || 1.4) * .5); md.connect(mg); mg.connect(c.frequency); c.connect(g); c.start(t); md.start(t); c.stop(t + (d || 1.4) + .1); md.stop(t + (d || 1.4) + .1); osc('sine', f * 2.003, t, (d || 1.4) * .6, env(v * .3, t, .003, (d || 1.4) * .5, bus, .3)); }
  /* 琴のようにはじく音 */
  function pluck(m, t, v, d, bus, send) { const f = hz(m), fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.Q.value = 1.2; fl.frequency.setValueAtTime(Math.min(9000, f * 9), t); fl.frequency.exponentialRampToValueAtTime(f * 1.4, t + (d || 1.2) * .6); fl.connect(env(v, t, .003, d || 1.2, bus, send === undefined ? .35 : send)); osc('triangle', f, t, d || 1.2, fl); osc('sawtooth', f * 1.002, t, d || 1.2, (() => { const g = ac.createGain(); g.gain.value = .22; g.connect(fl); return g; })()); }
  /* 笛 */
  function flute(m, t, dur, v, bus) { const f = hz(m), o = ac.createOscillator(), o2 = ac.createOscillator(), vb = ac.createOscillator(), vg = ac.createGain(), g = ac.createGain(), s = ac.createGain(); o.type = 'sine'; o2.type = 'triangle'; o.frequency.setValueAtTime(f * .985, t); o.frequency.linearRampToValueAtTime(f, t + .07); o2.frequency.value = f; vb.frequency.value = 5.1; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .007, t + Math.min(.5, dur * .7)); vb.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .07); g.gain.setValueAtTime(v * .9, t + Math.max(.08, dur - .08)); g.gain.linearRampToValueAtTime(.0001, t + dur + .12); const q = ac.createGain(); q.gain.value = .25; o.connect(g); o2.connect(q); q.connect(g); g.connect(bus); s.gain.value = .5; g.connect(s); s.connect(rev); [o, o2, vb].forEach(x => { x.start(t); x.stop(t + dur + .2); }); noise(t, dur * .8, v * .07, 'bandpass', f * 2, 3, 0, bus, 0, .05); }
  function pad(notes, t, dur, v, bus) { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(500, t); fl.frequency.linearRampToValueAtTime(1050, t + dur * .5); fl.frequency.linearRampToValueAtTime(480, t + dur); const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + dur * .35); g.gain.setValueAtTime(v, t + dur * .7); g.gain.linearRampToValueAtTime(.0001, t + dur * 1.18); fl.connect(g); g.connect(bus); const s = ac.createGain(); s.gain.value = .4; g.connect(s); s.connect(rev); notes.forEach((m, i) => { for (const d of [-4, 5]) { const o = ac.createOscillator(); o.type = i ? 'triangle' : 'sine'; o.frequency.value = hz(m); o.detune.value = d; const q = ac.createGain(); q.gain.value = i ? .3 : .55; o.connect(q); q.connect(fl); o.start(t); o.stop(t + dur * 1.2 + .05); } }); }
  const now = () => ac.currentTime + .004, ok = () => ac && ac.state !== 'closed';
  /* 手もとの音（跳ね・足音・投げる音など）は、曲に埋もれないように少し大きくする */
  const NEAR = 'ui throwStone skip late run rock ice reed sink landStone hop step float drop road talk lily hopRun'.split(' ');
  const def = (k, f) => { const near = NEAR.includes(k); Au[k] = function () { if (!ok()) return; const b = sfxBus; if (near) sfxBus = nearBus; try { f.apply(null, arguments); } catch (e) { /* 音の失敗で遊びを止めない */ } finally { sfxBus = b; } }; };

  /* ---- 効果音 ---- */
  function plop(t, v, f) { osc('sine', f || 420, t, .13, env(v, t, .003, .11), (f || 420) * 2.1, .09); noise(t, .16, v * .55, 'bandpass', 1500, .8, 500, sfxBus, .12); }
  def('ui', k => { const t = now(); mari(k ? 79 : 74, t, .10); });
  def('charge', p => { if (p < 0) { if (chOsc) { const t = now(); chOsc.g.gain.setTargetAtTime(0, t, .03); chOsc.o.stop(t + .2); chOsc.n.stop(t + .2); chOsc = null; } return; } if (!chOsc) { const t = now(), o = ac.createOscillator(), g = ac.createGain(), n = ac.createBufferSource(), f = ac.createBiquadFilter(); o.type = 'triangle'; n.buffer = noiseB; n.loop = true; f.type = 'bandpass'; f.Q.value = 2.5; g.gain.value = 0; const q = ac.createGain(); q.gain.value = .35; o.connect(q); q.connect(g); n.connect(f); f.connect(g); g.connect(sfxBus); o.start(t); n.start(t); chOsc = { o, g, n, f }; } const t = now(); chOsc.o.frequency.setTargetAtTime(110 + 110 * p, t, .02); chOsc.f.frequency.setTargetAtTime(300 + 1500 * p, t, .02); chOsc.g.gain.setTargetAtTime(.02 + .06 * p, t, .02); });
  def('throwStone', (p, k) => { const t = now(); noise(t, .3, .32 + p * .2, 'bandpass', 700, 1.1, k === 'black' ? 260 : 2600, sfxBus, .15, .02); osc('triangle', 180, t, .14, env(.16, t, .004, .12), 380); });
  def('skip', (n, gr, streak, kind) => { const t = now(), m = skipNote(n); plop(t, .20 + (gr === 0 ? .05 : 0), 320 + Math.min(n, 14) * 22); if (kind === 'black') { osc('sine', 120, t, .22, env(.42, t, .003, .2), 52); noise(t, .22, .16, 'lowpass', 900, .7, 260); } mari(m, t, gr === 0 ? .16 : .24, sfxBus, .2); if (gr >= 1) bell(m + 12, t, .07, .9); if (gr === 2) { bell(m + 12, t, .11, 1.7); bell(m + 19, t + .035, .05, 1.2); if (streak >= 5) { mari(m + 7, t + .02, .13, sfxBus, .3); bell(m + 24, t + .07, .045, 1.5); } } });
  def('late', (n, gr, streak) => { const t = now(), m = skipNote(n); bell(m + 12, t, gr === 2 ? .15 : .08, gr === 2 ? 1.7 : .9); if (gr === 2) { bell(m + 19, t + .03, .05, 1.2); if (streak >= 5) mari(m + 7, t, .12, sfxBus, .3); } });
  def('aura', () => { const t = now(); [0, 2, 4, 5, 7, 9].forEach((d, i) => bell(deg(5 + d), t + i * .045, .085, 1.8)); noise(t, .9, .07, 'highpass', 4500, .7, 9000, sfxBus, .6, .15); });
  def('runout', () => { const t = now(); osc('sine', 500, t, .3, env(.07, t, .01, .26), 320); });
  def('run', (n, i) => { const t = now(); plop(t, .13, 460 + i * 60); mari(skipNote(Math.min(n, 13)), t, .11 - i * .008, sfxBus, .2); });
  def('drop', c => { const t = now(); bell(deg(10 + (c % 5)), t, .075, .7); });
  def('gate', () => { const t = now(); [0, 4, 7, 12, 16].forEach((d, i) => { pluck(67 + d, t + i * .05, .2, 1.4); bell(79 + d, t + i * .05, .06, 1.6); }); osc('sine', 98, t, .5, env(.4, t, .004, .5, sfxBus, .3), 70); });
  def('lily', n => { const t = now(); osc('sine', 190, t, .34, env(.34, t, .006, .32, sfxBus, .15), 620, .2); mari(skipNote(n), t + .04, .2, sfxBus, .3); mari(skipNote(n) + 7, t + .12, .13, sfxBus, .3); });
  def('float', n => { const t = now(); noise(t, .35, .1, 'lowpass', 700, .7, 3000, sfxBus, .3, .04); bell(deg(4 + n * 2), t, .11, 1.8); pluck(deg(4 + n * 2) - 12, t, .16, 1.4); });
  def('group', () => { const t = now(); [0, 2, 4, 5, 7, 9, 10, 12, 14].forEach((d, i) => { bell(deg(d), t + .1 + i * .085, .075, 2.6); pluck(deg(d) - 12, t + .1 + i * .085, .12, 1.8); }); pad([43, 55, 59, 62, 69], t, 4.5, .22, sfxBus); });
  def('reed', () => noise(now(), .4, .22, 'bandpass', 3400, .9, 1900, sfxBus, .1, .02));
  def('rock', () => { const t = now(); osc('triangle', 900, t, .1, env(.3, t, .002, .09, sfxBus, .3), 320); noise(t, .1, .35, 'bandpass', 2100, 1.4, 800); });
  def('smash', () => { const t = now(); noise(t, .5, .55, 'lowpass', 2600, .8, 160, sfxBus, .25); osc('sine', 140, t, .4, env(.6, t, .003, .36), 42); for (let i = 0; i < 6; i++) noise(t + .05 + rnd() * .3, .06, .12, 'bandpass', 1200 + rnd() * 2500, 4); [7, 9, 12].forEach((d, i) => bell(deg(d), t + .05 + i * .05, .06, 1)); });
  def('whirl', on => { const t = now(); if (on) { if (wh) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); s.buffer = noiseB; s.loop = true; f.type = 'bandpass'; f.Q.value = 2; f.frequency.value = 700; l.frequency.value = .74; lg.gain.value = 380; l.connect(lg); lg.connect(f.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3, t + .2); s.connect(f); f.connect(g); g.connect(sfxBus); s.start(t); l.start(t); wh = { s, l, g }; } else if (wh) { wh.g.gain.setTargetAtTime(0, t, .06); wh.s.stop(t + .5); wh.l.stop(t + .5); wh = null; } });
  def('whoosh', v => noise(now(), .55, .3 * v, 'bandpass', 500, .8, 2400, sfxBus, .3, .12));
  def('ice', n => { const t = now(); noise(t, .22, .12, 'highpass', 3800, .8, 6500, sfxBus, .3); bell(skipNote(n) + 12, t, .08, .8); });
  def('sink', () => { const t = now(); osc('sine', 300, t, .36, env(.32, t, .005, .34, sfxBus, .3), 92); noise(t, .3, .14, 'lowpass', 900, .7, 240, sfxBus, .2); for (let i = 0; i < 4; i++) { const q = t + .2 + i * .09 + rnd() * .03; osc('sine', 420 + i * 120, q, .06, env(.07, q, .003, .05), 760 + i * 130); } });
  def('landStone', () => { const t = now(); [0, .07, .13, .175, .21].forEach((d, i) => { osc('triangle', 1250 - i * 80, t + d, .05, env(.17 / (1 + i * .5), t + d, .001, .045, sfxBus, .2), 700); noise(t + d, .05, .14 / (1 + i * .5), 'bandpass', 2600, 2); }); });
  def('land', k => { const t = now(); (k ? [0, 2, 4, 7] : [0, 4]).forEach((d, i) => pluck(deg(d), t + i * .075, .17, 1.2)); });
  def('close', () => { const t = now(); [7, 5, 4, 2].forEach((d, i) => mari(deg(d) - 12, t + i * .06, .08, sfxBus, .4)); });
  def('hop', (i, n) => { const t = now(); mari(skipNote(i + 1), t, .15, sfxBus, .3); osc('sine', 240, t, .07, env(.16, t, .003, .06), 140); if (i === n - 1) bell(skipNote(i + 1) + 12, t, .05, 1); });
  def('hopRun', () => { const t = now(); for (let i = 0; i < 7; i++) mari(deg(i), t + i * .055, .1, sfxBus, .4); });
  def('step', () => { const t = now(); osc('sine', 170, t, .05, env(.07, t, .002, .045), 110); });
  def('thump', b => { const t = now(); osc('sine', b ? 130 : 190, t, b ? .4 : .12, env(b ? .55 : .2, t, .003, b ? .36 : .1, sfxBus, b ? .4 : 0), b ? 42 : 100); if (b) noise(t, .5, .3, 'lowpass', 1200, .7, 150, sfxBus, .4); });
  def('lantern', n => { const t = now(); noise(t, .8, .16, 'lowpass', 500, .7, 3200, sfxBus, .3, .12); [0, 2, 3, 5, 7, 8, 10].forEach((d, i) => { pluck(deg(d), t + .12 + i * .07, .16, 2); bell(deg(d + 5), t + .16 + i * .07, .055, 2.2); }); pad([43, 55, 59, 62, 66], t + .1, 3.4, .20, sfxBus); void n; });
  def('beam', () => { const t = now(); osc('sine', 260, t, 2, env(.07, t, .8, 1.3, sfxBus, .7), 1560); noise(t, 1.9, .055, 'bandpass', 900, 2, 6000, sfxBus, .8, .8); });
  def('moon', n => { const t = now(); [0, 4, 7, 11, 14].slice(0, 3 + Math.floor(n / 6)).forEach((d, i) => bell(67 + d, t + i * .06, .09, 3)); osc('sine', 98, t, 1.6, env(.25, t, .05, 1.5, sfxBus, .4)); });
  def('talk', who => { const b = { '개구리': 58, '너구리': 50, '두루미': 70, '달팽이': 60, '수달': 68, '부엉이': 48, '여우': 72, '갓파': 57, '고양이': 74, '고슴도치': 77 }[who] || 38, t = now(); for (let i = 0; i < 4; i++) { const q = t + i * .085, f = hz(b + PENT[Math.floor(rnd() * 5)]); osc('triangle', f, q, .07, env(.11, q, .006, .06, sfxBus, .15), f * (.9 + rnd() * .25)); } });
  def('gift', () => { const t = now(); [[0, 0], [2, .1], [4, .2], [7, .34], [9, .34], [12, .34]].forEach(q => { pluck(deg(q[0]), t + q[1], .16, 1.8); bell(deg(q[0] + 5), t + q[1], .06, 2); }); });
  def('rumble', () => { const t = now(); noise(t, 2.6, .5, 'lowpass', 130, .8, 70, sfxBus, .3, .5); osc('sawtooth', 48, t, 2.4, (() => { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 160; f.connect(env(.25, t, .5, 1.9)); return f; })(), 62); });
  def('ride', on => { const t = now(); if (on) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseB; s.loop = true; f.type = 'lowpass'; f.frequency.value = 850; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.26, t + 1); s.connect(f); f.connect(g); g.connect(sfxBus); s.start(t); rd = { s, g }; osc('sine', 98, t, 1.8, env(.3, t, .3, 1.4, sfxBus, .5), 65); } else if (rd) { rd.g.gain.setTargetAtTime(0, t, .4); rd.s.stop(t + 2); rd = null; } });
  def('full', () => { const t = now(); [0, 4, 7, 12, 14, 16, 19, 24].forEach((d, i) => { bell(67 + d, t + i * .13, .085, 3.4); pluck(55 + d, t + i * .13, .13, 2.4); }); pad([43, 50, 55, 59, 62, 69], t, 6, .24, sfxBus); });
  def('fall', () => { const t = now(); osc('sine', 1900, t, 1.4, env(.09, t, .1, 1.3, sfxBus, .6), 420); for (let i = 0; i < 9; i++) bell(deg(15 - i), t + i * .14, .04, 1); });
  def('road', (i, gold) => { const t = now(), m = deg([0, 2, 4, 3, 5, 7, 6, 4][i % 8]); pluck(m, t, .14, 1.8, sfxBus, .6); if (gold) bell(m + 12, t + .05, .05, 2); });
  def('finale', () => { const t = now(); duckTo(.32, .5); pad([43, 50, 55, 59, 62], t, 7, .2, sfxBus); });
  def('finalSkip', (i, used) => { const t = now(), m = deg(Math.min(i, 17)); if (i < 10) plop(t, .2, 360 + i * 20); mari(m, t, .2, sfxBus, .4); bell(m + 12, t, used ? .12 : .07, 2.2); if (used) { bell(m + 19, t + .03, .05, 2); mari(m + 7, t, .12, sfxBus, .4); } if (i % 4 === 0) { const c = [[43, 55, 59, 62], [40, 52, 59, 64], [48, 55, 60, 64], [50, 57, 62, 66], [48, 55, 62, 67], [43, 59, 62, 71], [43, 55, 62, 71]][Math.floor(i / 4)]; pad(c, t, 2.6, .15 + i * .005, sfxBus); osc('sine', hz(c[0]), t, .9, env(.3, t, .01, .85, sfxBus, .2)); } });
  def('moonHit', l => { const t = now(); osc('sine', 98, t, 3, env(.55, t, .01, 2.8, sfxBus, .6), 49); [0, 7, 12, 16, 19, 24, 28].forEach((d, i) => bell(67 + d, t + i * .05, .1, 4.5)); pad([43, 50, 55, 59, 62, 67], t, l ? 7 : 4, .26, sfxBus); });
  def('endMusic', () => { duckTo(1, 1.2); Au.layers = 9; bar = 0; });

  function duckTo(v, k) { duck.gain.setTargetAtTime(v, ac.currentTime, k || .3); }

  /* ---- 水辺の環境音 ---- */
  function ambience() { if (amb) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); s.buffer = noiseB; s.loop = true; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = .045; l.frequency.value = .13; lg.gain.value = .02; l.connect(lg); lg.connect(g.gain); s.connect(f); f.connect(g); g.connect(bgmBus); s.start(); l.start(); amb = s; }

  /* ---- 曲 ---- */
  const BPM = 82, BEAT = 60 / BPM, CH = { G: [43, 55, 59, 62], Em: [40, 55, 59, 64], C: [48, 55, 60, 64], D: [50, 57, 62, 66], Am: [45, 57, 60, 64], Gb: [47, 55, 62, 67] };
  const PROG = ['G', 'Em', 'C', 'D', 'G', 'Em', 'C', 'G', 'C', 'Gb', 'Am', 'D', 'C', 'Gb', 'Am', 'G'];
  const TUNE = [[[74, 1.5], [76, .5], [79, 2]], [[76, 1.5], [74, .5], [71, 2]], [[69, 1], [71, 1], [74, 1], [76, 1]], [[74, 3], [0, 1]], [[79, 1.5], [81, .5], [83, 2]], [[81, 1.5], [79, .5], [76, 2]], [[74, 1], [76, 1], [69, 1], [71, 1]], [[67, 3], [0, 1]], [[76, 1], [79, 1], [81, 2]], [[83, 1.5], [81, .5], [79, 2]], [[76, 1], [74, 1], [69, 2]], [[71, 1], [74, 1], [69, 2]], [[76, 1], [79, 1], [81, 2]], [[83, 1], [86, 1], [83, 2]], [[81, 1], [79, 1], [76, 1], [74, 1]], [[79, 4]]];
  let bar = 0, next = 0, playing = false;
  function startBgm() { if (!ac) return; if (!playing) { playing = true; next = ac.currentTime + .15; bar = 0; } }
  Au.bgm = on => { Au.wantBgm = on; if (on) startBgm(); else playing = false; };
  /* 1小節ぶんを並べる。灯の数(L)で楽器が増える */
  function layBar(b, t, L) {
    const i = b % 16, cyc = Math.floor(b / 16), c = CH[PROG[i]], up = cyc % 2 === 1, bus = duck, R = M.rng(b * 31 + 7);
    pad([c[0], c[1], c[2], c[3]], t, BEAT * 4, .10 + Math.min(L, 8) * .004, bus);
    if (L >= 1 || cyc % 2 === 0) { const pat = up ? [0, 1, 2, 3, 2, 1, 2, 3] : [0, 2, 1, 3, 0, 3, 2, 1]; pat.forEach((k, q) => { if (L < 2 && q % 2) return; if (R() < .16) return; pluck(c[k] + (k ? 12 : 12), t + q * BEAT * .5 + R() * .012, (q % 4 === 0 ? .075 : .05) * (L < 1 ? .8 : 1), 1.3, bus, .4); }); }
    if (L >= 3) { osc('sine', hz(c[0]), t, BEAT * 1.8, env(.17, t, .02, BEAT * 1.8, bus)); osc('sine', hz(c[0]), t + BEAT * 2.5, BEAT, env(.10, t + BEAT * 2.5, .02, BEAT, bus)); }
    if (L >= 2 && up || L >= 9) { let q = 0; TUNE[i].forEach(n => { if (n[0]) { if (L >= 5) flute(n[0], t + q * BEAT, n[1] * BEAT * .94, .055, bus); else bell(n[0], t + q * BEAT, .042, 1.6, bus, .5); if (L >= 7) pluck(n[0] - 12, t + q * BEAT, .05, 1.2, bus); } q += n[1]; }); }
    else if (L >= 4 && !up && i % 2 === 1) { for (let k = 0; k < 3; k++) bell(deg(10 + Math.floor(R() * 5)), t + (1 + k * .5) * BEAT, .024, 1.6, bus, .7); }
    if (L >= 6) { [0, 2, 3.5].forEach((q, k) => osc('sine', k ? 170 : 105, t + q * BEAT, .16, env(k ? .05 : .11, t + q * BEAT, .003, .15, bus, .1), k ? 120 : 58)); for (let q = 0; q < 4; q++) noise(t + (q + .5) * BEAT, .05, .012, 'highpass', 7000, .7, 0, bus, .1); }
    // 虫とかえる
    if (L >= 1) for (let k = 0; k < 3; k++) if (R() < .45) { const q = t + R() * BEAT * 4, f = 4100 + R() * 500; for (let j = 0; j < 5; j++) osc('sine', f, q + j * .042, .03, env(.006, q + j * .042, .004, .026, bus, .1)); }
    if (L >= 1 && R() < .22) { const q = t + R() * BEAT * 3; for (let j = 0; j < 2; j++) osc('triangle', 210, q + j * .2, .11, env(.02, q + j * .2, .02, .09, bus, .3), 165); }
  }
  Au.layBar = layBar; Au.BEAT = BEAT;
  Au.frame = function (dt, g) {
    if (!ac || ac.state !== 'running') return; if (g.mode !== 'ending' && g.mode !== 'finale') Au.layers = g.mode === 'title' || g.mode === 'intro' ? 0 : Math.ceil(MK.World.litCount(g.st) * 8 / MK.World.FULL);
    const f = g.mode === 'flight'; if (f !== Au.f) { Au.f = f; duckTo(f ? .62 : 1, .25); } if (g.mode !== 'flight' && wh) Au.whirl(false);
    if (playing) { if (next < ac.currentTime - .5) next = ac.currentTime + .1; while (next < ac.currentTime + .35) { layBar(bar++, next, Au.layers); next += BEAT * 4; } }
  };
})(typeof window !== 'undefined' ? window : globalThis);
