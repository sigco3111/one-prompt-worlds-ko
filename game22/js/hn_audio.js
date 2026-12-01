/*
 * 刃鳴 HANARI — 音（すべて Web Audio で合成）
 * 効果音：振り・命中・ガード（金属）・弾き（澄んだ高音）・鍔迫り・崩し・KO・鐘
 * 音楽：太鼓・低音・琴のつま弾き・笛。区間（A/B/C）を回し、短い繰り返しで疲れないようにする。
 */
(function (G) {
  'use strict';
  const HN = G.HN;
  const A = HN.Audio = {};
  let ctx = null, master, sfxBus, musBus, rev, revIn, noiseBuf, comp;
  A.vol = { bgm: 0.6, sfx: 0.8 };

  A.unlock = function () {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    master = ctx.createGain(); master.gain.value = 0.9;
    comp.connect(master); master.connect(ctx.destination);
    sfxBus = ctx.createGain(); musBus = ctx.createGain();
    sfxBus.connect(comp); musBus.connect(comp);
    // 残響
    rev = ctx.createConvolver();
    const len = ctx.sampleRate * 2.2;
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    rev.buffer = ir;
    revIn = ctx.createGain(); revIn.gain.value = 0.35;
    revIn.connect(rev); rev.connect(comp);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const s = HN.Menu && HN.Menu.save && HN.Menu.save.opt;
    A.setVolume(s ? s.bgm : 0.6, s ? s.sfx : 0.8);
    if (A.pendingMusic) { const m = A.pendingMusic; A.pendingMusic = null; A.music(m); }
  };
  A.setVolume = function (b, s) {
    A.vol.bgm = b; A.vol.sfx = s;
    if (!ctx) return;
    musBus.gain.setTargetAtTime(b * 0.5, ctx.currentTime, 0.05);
    sfxBus.gain.setTargetAtTime(s * 0.9, ctx.currentTime, 0.05);
  };
  window.addEventListener('keydown', () => A.unlock(), { once: false });
  window.addEventListener('pointerdown', () => A.unlock(), { once: false });

  // ---- 部品 ----
  function env(g, t, a, peak, d, sus) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0001, sus || 0.0001), t + a + d);
  }
  function noise(t, dur, type, f, q, peak, a, out, rate) {
    a = a || 0.003;
    const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.playbackRate.value = rate || 1;
    const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q || 1;
    const g = ctx.createGain();
    env(g, t, a || 0.003, peak, dur);
    src.connect(fl); fl.connect(g); g.connect(out || sfxBus);
    src.start(t, Math.random() * 1.5); src.stop(t + dur + a + 0.05);
    return { src, fl, g };
  }
  function tone(t, f0, f1, dur, type, peak, out, a) {
    const o = ctx.createOscillator(); o.type = type || 'sine';
    o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain();
    env(g, t, a || 0.002, peak, dur);
    o.connect(g); g.connect(out || sfxBus);
    o.start(t); o.stop(t + dur + (a || 0.002) + 0.05);
    return { o, g };
  }
  function send(node, amt) { const g = ctx.createGain(); g.gain.value = amt; node.connect(g); g.connect(revIn); }
  // 金属の響き（倍音が整数倍でない）
  function metal(t, f, dur, peak, ratios, out) {
    ratios = ratios || [1, 2.76, 5.4, 8.93];
    const bus = ctx.createGain(); bus.gain.value = 1; bus.connect(out || sfxBus); send(bus, 0.5);
    ratios.forEach((r, i) => tone(t, f * r, f * r * 0.998, dur * (1 - i * 0.18), 'sine', peak / (1 + i * 0.7), bus));
    return bus;
  }
  const rnd = (a, b) => a + Math.random() * (b - a);

  // ---- 効果音 ----
  A.swing = function (w, kind) {
    if (!ctx) return;
    const t = ctx.currentTime;
    const heavy = w === 'heavy', light = w === 'light';
    const dur = heavy ? 0.3 : light ? 0.11 : 0.18;
    const n = noise(t, dur, 'bandpass', heavy ? 900 : 2200, 1.6, heavy ? 0.5 : 0.35, 0.02);
    n.fl.frequency.setValueAtTime(heavy ? 1400 : 3800 * rnd(0.9, 1.1), t);
    n.fl.frequency.exponentialRampToValueAtTime(heavy ? 320 : 900, t + dur);
    if (heavy) noise(t, 0.35, 'lowpass', 300, 0.8, 0.5, 0.04);
    if (kind === 'X') tone(t, 220, 880, 0.3, 'triangle', 0.08);
  };
  A.hit = function (w, ch, kind) {
    if (!ctx) return;
    const t = ctx.currentTime;
    const heavy = w === 'heavy', light = w === 'light';
    noise(t, 0.04, 'highpass', 2500, 0.7, heavy ? 0.9 : 0.6);
    if (kind === 'K') { tone(t, 140, 55, 0.14, 'sine', 0.9); noise(t, 0.08, 'lowpass', 700, 1, 0.6); }
    else { noise(t, heavy ? 0.22 : 0.13, 'bandpass', 1300, 1.2, heavy ? 0.7 : 0.45, 0.005); tone(t, heavy ? 120 : 170, 55, heavy ? 0.16 : 0.09, 'sine', heavy ? 0.9 : 0.6); }
    if (heavy) { const b = tone(t, 78, 34, 0.45, 'sine', 1.0); send(b.g, 0.5); noise(t, 0.3, 'lowpass', 220, 0.7, 0.6, 0.01); }
    if (ch) { metal(t + 0.01, 1500, 0.35, 0.18, [1, 1.5, 2.3]); }
  };
  A.block = function (w, low) {
    if (!ctx) return;
    const t = ctx.currentTime;
    const heavy = w === 'heavy';
    noise(t, 0.03, 'highpass', 3000, 0.8, 0.7);
    metal(t, heavy ? rnd(380, 440) : rnd(560, 700), heavy ? 0.55 : 0.38, heavy ? 0.5 : 0.38);
    if (low) tone(t, 160, 120, 0.2, 'square', 0.06);
  };
  A.parry = function () {
    if (!ctx) return;
    const t = ctx.currentTime;
    noise(t, 0.05, 'highpass', 4000, 0.8, 0.8);
    metal(t, 1180, 1.2, 0.45, [1, 1.51, 2.02, 2.76, 3.5]);
    const s = tone(t + 0.02, 1800, 3600, 0.5, 'sine', 0.12); send(s.g, 0.8);
    const w = noise(t, 0.35, 'bandpass', 6000, 2, 0.3, 0.02); w.fl.frequency.exponentialRampToValueAtTime(2000, t + 0.35);
  };
  A.clash = function () {
    if (!ctx) return;
    const t = ctx.currentTime;
    metal(t, 640, 0.8, 0.45); metal(t + 0.015, 470, 0.9, 0.4);
    for (let i = 0; i < 6; i++) noise(t + i * 0.025, 0.03, 'highpass', 5000, 1, 0.3);
  };
  A.crush = function () {
    if (!ctx) return;
    const t = ctx.currentTime;
    metal(t, 300, 0.9, 0.5, [1, 2.3, 3.1]);
    const b = tone(t, 90, 30, 0.6, 'sine', 1.0); send(b.g, 0.5);
    const n = noise(t, 0.4, 'bandpass', 3000, 1, 0.6); n.fl.frequency.exponentialRampToValueAtTime(400, t + 0.4);
  };
  A.thud = function (big) {
    if (!ctx) return;
    const t = ctx.currentTime;
    tone(t, big ? 90 : 70, 40, big ? 0.3 : 0.15, 'sine', big ? 0.9 : 0.4);
    noise(t, big ? 0.25 : 0.1, 'lowpass', 400, 0.8, big ? 0.6 : 0.3);
  };
  A.step = function () { if (!ctx) return; noise(ctx.currentTime, 0.05, 'lowpass', 260, 0.7, 0.12); };
  A.grab = function () { if (!ctx) return; const t = ctx.currentTime; noise(t, 0.12, 'bandpass', 600, 1, 0.5); tone(t, 200, 120, 0.1, 'sine', 0.3); };
  A.ko = function () {
    if (!ctx) return;
    const t = ctx.currentTime;
    const b = tone(t, 70, 28, 1.2, 'sine', 1.0); send(b.g, 0.7);
    metal(t, 92, 3.0, 0.5, [1, 2.0, 2.71, 3.9]);
    noise(t, 0.6, 'lowpass', 500, 0.7, 0.6, 0.01);
  };
  A.superStart = function () {
    if (!ctx) return;
    const t = ctx.currentTime;
    const n = noise(t, 0.6, 'bandpass', 400, 2, 0.5, 0.2); n.fl.frequency.exponentialRampToValueAtTime(5000, t + 0.6);
    A.taiko(t + 0.55, 1.2);
    metal(t + 0.55, 880, 1.2, 0.2, [1, 1.5, 2]);
  };
  A.charge = function () {
    if (!ctx) return;
    const t = ctx.currentTime;
    const s = tone(t, 180, 720, 0.55, 'triangle', 0.12, null, 0.2); send(s.g, 0.5);
  };
  A.whoosh = function () { if (!ctx) return; const t = ctx.currentTime; const n = noise(t, 0.8, 'bandpass', 1500, 1, 0.5, 0.1); n.fl.frequency.exponentialRampToValueAtTime(200, t + 0.8); };
  A.taiko = function (t, v) {
    if (!ctx) return;
    t = t || ctx.currentTime; v = v || 1;
    const b = tone(t, 120, 46, 0.5, 'sine', v, sfxBus); send(b.g, 0.4);
    noise(t, 0.08, 'lowpass', 900, 0.7, 0.5 * v);
  };
  // 大きな鐘
  A.bell = function () {
    if (!ctx) return;
    const t = ctx.currentTime;
    const f = 110;
    const bus = ctx.createGain(); bus.connect(sfxBus); send(bus, 1.0);
    [[0.5, 0.7, 7], [1, 0.9, 6], [1.19, 0.4, 5], [1.5, 0.5, 4.5], [2.0, 0.35, 4], [2.74, 0.25, 3], [3.4, 0.2, 2.5], [4.2, 0.12, 2]].forEach(([r, a, d]) => {
      tone(t, f * r * 1.003, f * r, d, 'sine', a * 0.5, bus, 0.004);
      tone(t, f * r * 0.996, f * r * 0.997, d, 'sine', a * 0.3, bus, 0.004);
    });
    noise(t, 0.08, 'lowpass', 1200, 0.7, 0.6);
  };
  A.ui = function (n) {
    if (!ctx) return;
    const t = ctx.currentTime;
    if (n === 'move') tone(t, 1250, 1180, 0.05, 'sine', 0.06);
    else if (n === 'ok') { tone(t, 880, 880, 0.12, 'triangle', 0.1); tone(t + 0.06, 1320, 1320, 0.18, 'triangle', 0.08); }
    else if (n === 'back') tone(t, 660, 520, 0.12, 'triangle', 0.08);
  };

  // ---- 試合のできごと ----
  A.onEvent = function (e, b) {
    if (!ctx) return;
    switch (e.type) {
      case 'hit': if (e.throw) A.thud(true); A.hit(e.w, e.ch, e.kind); if (e.ko) A.ko(); break;
      case 'block': A.block(e.w, e.low); break;
      case 'parry': A.parry(); break;
      case 'clash': A.clash(); break;
      case 'crush': A.crush(); break;
      case 'armor': A.block('heavy'); break;
      case 'grab': A.grab(); break;
      case 'tech': A.block('light'); break;
      case 'land': A.thud(false); break;
      case 'ringout': A.whoosh(); break;
      case 'superStart': A.superStart(); break;
      case 'fight': A.taiko(null, 1.0); setTimeout(() => A.taiko(null, 0.8), 140); break;
      case 'roundStart': A.taiko(null, 0.7); break;
      case 'timeup': A.taiko(null, 1); break;
      case 'foot': if (Math.random() < 0.5) A.step(); break;
      case 'step': A.step(); break;
      case 'move': { const m = b.F[e.who].moves[e.id]; if (m && m.glow) A.charge(); break; }
      case 'swing': A.swing(e.w, e.kind); break;
      case 'quake': A.thud(true); break;
    }
  };

  // ================= 音楽 =================
  const SCALES = {
    in: [0, 1, 5, 7, 8],        // 都節（陰旋）
    min: [0, 3, 5, 7, 10],      // 短調の五音
    hij: [0, 1, 4, 5, 7, 8, 10], // ヒジャーズ風
    dor: [0, 2, 3, 5, 7, 9, 10],
    yo: [0, 2, 5, 7, 9],
  };
  const TRACKS = {
    title: { bpm: 72, root: 50, scale: 'in', drums: 0.3, prog: [0, 0, 3, 2], lead: 0.8, pad: 1, pluck: 0.3, calm: true },
    select: { bpm: 112, root: 50, scale: 'in', drums: 0.6, prog: [0, 3, 0, 4], lead: 0.4, pad: 0.4, pluck: 0.9 },
    map: { bpm: 84, root: 55, scale: 'yo', drums: 0.25, prog: [0, 2, 3, 0], lead: 0.7, pad: 0.8, pluck: 0.6, calm: true },
    fortress: { bpm: 142, root: 50, scale: 'in', drums: 1, prog: [0, 0, 3, 4], lead: 0.6, pad: 0.4, pluck: 0.9 },
    bamboo: { bpm: 118, root: 45, scale: 'min', drums: 0.75, prog: [0, 3, 2, 4], lead: 0.9, pad: 0.6, pluck: 0.8 },
    temple: { bpm: 134, root: 52, scale: 'hij', drums: 1, prog: [0, 1, 0, 4], lead: 0.7, pad: 0.4, pluck: 1 },
    harbor: { bpm: 152, root: 55, scale: 'dor', drums: 1, prog: [0, 3, 4, 0], lead: 0.7, pad: 0.3, pluck: 1 },
    summit: { bpm: 132, root: 50, scale: 'min', drums: 1, prog: [0, 4, 3, 1], lead: 0.8, pad: 1, pluck: 0.7, epic: true },
    win: { bpm: 100, root: 50, scale: 'yo', stinger: [0, 2, 4, 7], drums: 0.5 },
    lose: { bpm: 70, root: 45, scale: 'min', stinger: [4, 2, 1, 0], drums: 0 },
    ending: { bpm: 66, root: 50, scale: 'yo', drums: 0.0, prog: [0, 3, 4, 0], lead: 0.9, pad: 1, pluck: 0.4, calm: true },
  };
  const M = A.mus = { cur: null, timer: null, step: 0, next: 0, intensity: 0 };
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  function note(sc, root, deg, oct) {
    const s = SCALES[sc];
    const n = ((deg % s.length) + s.length) % s.length;
    const o = Math.floor(deg / s.length);
    return root + s[n] + 12 * (o + (oct || 0));
  }
  // 楽器
  function mDrumLo(t, v) { const b = tone(t, 110, 44, 0.32, 'sine', 0.9 * v, musBus); noise(t, 0.05, 'lowpass', 700, 0.7, 0.35 * v, 0.002, musBus); }
  function mKa(t, v) { noise(t, 0.035, 'bandpass', 2600, 2.5, 0.5 * v, 0.001, musBus); tone(t, 900, 700, 0.03, 'triangle', 0.08 * v, musBus); }
  function mHat(t, v) { noise(t, 0.025, 'highpass', 7000, 0.7, 0.18 * v, 0.001, musBus); }
  function mBass(t, m, d, v) {
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(240, t + d * 0.8); f.Q.value = 3;
    const g = ctx.createGain(); env(g, t, 0.008, 0.28 * v, d);
    o.connect(f); f.connect(g); g.connect(musBus); o.start(t); o.stop(t + d + 0.05);
  }
  function mPluck(t, m, d, v) {
    const f0 = mtof(m);
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f0;
    const o2 = ctx.createOscillator(); o2.type = 'square'; o2.frequency.value = f0 * 2.003;
    const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(f0 * 8, t); fl.frequency.exponentialRampToValueAtTime(f0 * 1.5, t + 0.25);
    const g = ctx.createGain(); env(g, t, 0.002, 0.16 * v, Math.min(1.2, d * 3));
    const g2 = ctx.createGain(); g2.gain.value = 0.15;
    o.connect(fl); o2.connect(g2); g2.connect(fl); fl.connect(g); g.connect(musBus); send(g, 0.25);
    o.start(t); o2.start(t); o.stop(t + d * 3 + 0.1); o2.stop(t + d * 3 + 0.1);
  }
  function mLead(t, m, d, v) {
    const f0 = mtof(m);
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f0;
    const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f0;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 5.2; const lg = ctx.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f0 * 0.012, t + d * 0.6);
    lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
    // しゃくり（音の入りで少し下から）
    o.frequency.setValueAtTime(f0 * 0.97, t); o.frequency.exponentialRampToValueAtTime(f0, t + 0.06);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.13 * v, t + 0.05); g.gain.setValueAtTime(0.12 * v, t + d * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.15);
    const g2 = ctx.createGain(); g2.gain.value = 0.3;
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(musBus); send(g, 0.45);
    const br = noise(t, d, 'bandpass', f0 * 2, 3, 0.03 * v, 0.04, musBus);
    for (const x of [o, o2, lfo]) { x.start(t); x.stop(t + d + 0.25); }
  }
  function mPad(t, m, d, v) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05 * v, t + d * 0.3); g.gain.setValueAtTime(0.05 * v, t + d * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.4);
    const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 1100;
    fl.connect(g); g.connect(musBus); send(g, 0.6);
    for (const dt of [-7, 0, 7]) for (const iv of [0, 7]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m + iv); o.detune.value = dt; o.connect(fl); o.start(t); o.stop(t + d + 0.5); }
  }

  // 1 小節ぶんの譜面を作る（種から決まる＝同じ曲は同じ）
  function makeSong(name) {
    const tr = TRACKS[name];
    const r = HN.RNG(name.length * 7919 + name.charCodeAt(0) * 131);
    const motifs = [0, 1, 2].map(() => {
      const mo = []; let d = r.int(2, 5);
      for (let i = 0; i < 8; i++) { d += r.pick([-2, -1, -1, 0, 1, 1, 2]); d = HN.clamp(d, 0, 9); mo.push(r() < 0.18 ? null : d); }
      return mo;
    });
    const rhythm = [0, 1, 2].map(() => Array.from({ length: 16 }, (_, i) => (i % 4 === 0 ? 1 : r() < 0.42 ? 1 : 0)));
    return { tr, motifs, rhythm, r };
  }
  A.music = function (name) {
    if (!ctx) { A.pendingMusic = name; return; }
    if (M.cur === name) return;
    M.cur = name;
    const tr = TRACKS[name];
    if (!tr) return;
    // 前の曲を消す
    musBus.gain.cancelScheduledValues(ctx.currentTime);
    musBus.gain.setValueAtTime(0.0001, ctx.currentTime + 0.05);
    musBus.gain.linearRampToValueAtTime(A.vol.bgm * 0.5, ctx.currentTime + 0.6);
    M.song = makeSong(name);
    M.step = 0; M.bar = 0;
    M.next = ctx.currentTime + 0.12;
    if (!M.timer) M.timer = setInterval(schedule, 30);
  };
  A.setIntensity = function (v) { M.intensity = v; };
  function schedule() {
    if (!ctx || !M.song) return;
    const S = M.song, tr = S.tr;
    const spb = 60 / tr.bpm / 4; // 16 分
    while (M.next < ctx.currentTime + 0.12) {
      const t = M.next, st = M.step % 16, bar = Math.floor(M.step / 16);
      if (tr.stinger) {
        if (M.step === 0) tr.stinger.forEach((d, i) => mLead(t + i * spb * 3, note(tr.scale, tr.root, d, 1), spb * (i === 3 ? 10 : 3), 1));
        if (M.step === 0 && tr.drums) mDrumLo(t, 0.8);
        if (M.step > 64) { M.song = null; return; }
      } else {
        const sec = Math.floor(bar / 8) % 3; // A, B, C
        const chordDeg = tr.prog[Math.floor(bar / 2) % tr.prog.length];
        const inten = M.intensity;
        // 太鼓
        if (tr.drums > 0) {
          const loPat = tr.calm ? [0, 8] : sec === 2 ? [0, 6, 10] : [0, 3, 6, 10, 12];
          const fill = bar % 8 === 7 && st >= 12;
          if (loPat.includes(st) || (fill && st % 1 === 0)) mDrumLo(t, tr.drums * (st === 0 ? 1 : 0.7));
          if (!tr.calm && (st === 4 || st === 12)) mKa(t, tr.drums);
          if (!tr.calm && st % 2 === 1 && (sec !== 2 || inten > 0.5)) mHat(t, tr.drums * (0.6 + inten * 0.5));
          if (inten > 0.6 && st % 4 === 2) mDrumLo(t, 0.5);
        }
        // 低音
        if (tr.pluck && !tr.calm && st % 4 === 0 && (sec !== 2 || st === 0)) mBass(t, note(tr.scale, tr.root, chordDeg, -1), spb * 3.5, 1);
        if (tr.calm && st === 0) mBass(t, note(tr.scale, tr.root, chordDeg, -1), spb * 14, 0.6);
        // つま弾き
        const rh = S.rhythm[sec];
        if (tr.pluck && rh[st] && (tr.calm ? st % 4 === 0 : true)) {
          const arp = [0, 2, 4, 2, 5, 4, 2, 1];
          mPluck(t, note(tr.scale, tr.root, chordDeg + arp[st % 8], 0), spb, tr.pluck * (st % 4 === 0 ? 1 : 0.7));
        }
        // 笛（B と C の区間だけ）
        if (tr.lead && (sec >= 1 || tr.calm) && st % 2 === 0) {
          const mo = S.motifs[(sec + Math.floor(bar / 2)) % 3];
          const k = (st / 2) | 0;
          const d = mo[k];
          if (d !== null && (k % 2 === 0 || S.r() < 0.6)) mLead(t, note(tr.scale, tr.root, d + chordDeg, sec === 2 ? 2 : 1), spb * (tr.calm ? 3.5 : 1.8), tr.lead);
        }
        // 和音のパッド
        if (tr.pad && st === 0 && bar % 2 === 0) mPad(t, note(tr.scale, tr.root, chordDeg, 0), spb * 30, tr.pad * (tr.epic ? 1.4 : 1));
      }
      M.next += spb;
      M.step++;
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
