// REALMFORGE III — GROWTH ／ 音（効果音と音楽をその場で合成する）
(function (root) {
  'use strict';
  const A = { on: true, bgmVol: 0.5, seVol: 0.7, started: false, mode: 'calm' };
  let ctx = null, master, bgmBus, seBus, noiseBuf;

  A.start = function () {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = A.on ? 0.9 : 0; master.connect(ctx.destination);
    bgmBus = ctx.createGain(); bgmBus.gain.value = A.bgmVol * 0.35; bgmBus.connect(master);
    seBus = ctx.createGain(); seBus.gain.value = A.seVol; seBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1;
    A.started = true;
    nextBar = ctx.currentTime + 0.2;
  };
  A.setOn = function (on) { A.on = on; if (master) master.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.05); };
  A.setVol = function (bgm, se) {
    if (bgm != null) A.bgmVol = bgm; if (se != null) A.seVol = se;
    if (bgmBus) bgmBus.gain.setTargetAtTime(A.bgmVol * 0.35, ctx.currentTime, 0.05);
    if (seBus) seBus.gain.setTargetAtTime(A.seVol, ctx.currentTime, 0.05);
  };

  function tone(f, t, dur, type, vol, bus, opt) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (opt && opt.slide) o.frequency.exponentialRampToValueAtTime(opt.slide, t + dur);
    const a = (opt && opt.attack) || 0.005;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = o;
    if (opt && opt.lp) { const f2 = ctx.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = opt.lp; o.connect(f2); node = f2; }
    node.connect(g); g.connect(bus || seBus);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(t, dur, vol, lp, hp, bus) {
    if (!ctx) return;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp || 2000;
    let n = f;
    if (hp) { const h = ctx.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = hp; f.connect(h); n = h; }
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); n.connect(g); g.connect(bus || seBus);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  const N = (m) => 440 * Math.pow(2, (m - 69) / 12);

  const SE = {
    click(t) { tone(1400, t, 0.04, 'triangle', 0.08); },
    hover(t) { tone(1800, t, 0.025, 'sine', 0.025); },
    place(t) { noise(t, 0.12, 0.35, 900); tone(140, t, 0.15, 'sine', 0.35, null, { slide: 80 }); },
    built(t) { tone(N(76), t, 0.25, 'triangle', 0.12); tone(N(83), t + 0.08, 0.35, 'triangle', 0.12); },
    upgrade(t) { [79, 83, 86, 91].forEach((m, k) => tone(N(m), t + k * 0.05, 0.3, 'sine', 0.07)); },
    depart(t) { tone(N(81), t, 0.6, 'sine', 0.06); tone(N(88), t, 0.5, 'sine', 0.03); },
    coins(t) { for (let k = 0; k < 5; k++) tone(N(96 + (k % 3) * 2), t + k * 0.05, 0.12, 'square', 0.025, null, { lp: 6000 }); },
    coin(t) { tone(N(98), t, 0.09, 'square', 0.018, null, { lp: 5000 }); tone(N(103), t + 0.04, 0.1, 'square', 0.015, null, { lp: 5000 }); },
    reveal(t) { noise(t, 1.2, 0.08, 3000, 400); [60, 64, 67, 72, 76, 79, 84].forEach((m, k) => tone(N(m), t + k * 0.07, 0.8, 'triangle', 0.06)); },
    fanfare(t) { [[67, 0], [72, 0.12], [76, 0.24], [79, 0.36]].forEach(([m, d]) => { tone(N(m), t + d, 0.35, 'sawtooth', 0.05, null, { lp: 2400 }); }); tone(N(84), t + 0.48, 0.9, 'sawtooth', 0.06, null, { lp: 2600 }); tone(N(60), t + 0.48, 0.9, 'triangle', 0.08); },
    rank(t) { SE.fanfare(t); [72, 76, 79, 84].forEach((m) => tone(N(m), t + 0.6, 1.4, 'triangle', 0.05)); },
    gift(t) { [84, 88, 91, 88, 93].forEach((m, k) => tone(N(m), t + k * 0.11, 0.5, 'sine', 0.06)); },
    warn(t) { tone(N(57), t, 0.25, 'square', 0.05, null, { lp: 900 }); tone(N(56), t + 0.22, 0.35, 'square', 0.05, null, { lp: 900 }); },
    error(t) { tone(160, t, 0.14, 'square', 0.05, null, { lp: 700 }); },
    march(t) { for (let k = 0; k < 4; k++) { noise(t + k * 0.18, 0.1, 0.25, 300); } tone(N(67), t + 0.7, 0.3, 'sawtooth', 0.04, null, { lp: 1800 }); tone(N(72), t + 0.9, 0.5, 'sawtooth', 0.05, null, { lp: 1800 }); },
    clash(t) { noise(t, 0.2, 0.3, 6000, 1500); tone(N(90), t, 0.3, 'square', 0.03, null, { lp: 4000 }); },
    roar(t) { noise(t, 1.8, 0.5, 600); tone(110, t, 1.6, 'sawtooth', 0.1, null, { slide: 55, lp: 500, attack: 0.2 }); },
    win(t) { SE.fanfare(t); },
    victory(t) { [[60, 0], [64, 0.15], [67, 0.3], [72, 0.45], [76, 0.7], [79, 0.85], [84, 1.0]].forEach(([m, d]) => tone(N(m), t + d, 1.2, 'sawtooth', 0.045, null, { lp: 2600 })); tone(N(48), t + 1.0, 2.5, 'triangle', 0.1); },
    firework(t) { noise(t, 0.6, 0.15, 1200); tone(N(100), t, 0.4, 'sine', 0.02, null, { slide: N(88) }); }
  };
  A.se = function (name) {
    if (!ctx || !A.on) return;
    const f = SE[name];
    if (f) f(ctx.currentTime + 0.01);
  };

  // ---- 音楽：リュート風のつま弾きと低い持続音。短い2つのくり返し ----
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];
  const CALM = [
    { root: 50, mel: [4, 3, 2, 3, 4, -1, 3, -1, 2, 1, 0, 1, 2, -1, -1, -1] },
    { root: 55, mel: [2, 3, 4, 5, 4, 3, 2, -1, 1, 2, 3, 2, 1, -1, 0, -1] },
    { root: 53, mel: [4, -1, 5, 4, 3, -1, 2, 3, 4, 3, 2, 1, 2, -1, -1, -1] },
    { root: 50, mel: [3, 2, 1, 2, 3, 4, 3, -1, 2, 1, 0, -1, 0, -1, -1, -1] }
  ];
  const FEST = [
    { root: 55, mel: [0, 2, 4, 2, 5, 4, 2, 4, 3, 1, 3, 4, 5, -1, 7, -1] },
    { root: 60, mel: [4, 5, 4, 2, 3, 4, 3, 1, 2, 3, 2, 0, 1, -1, 0, -1] }
  ];
  const BATTLE = [
    { root: 45, mel: [0, -1, 0, 1, 2, -1, 1, 0, 3, -1, 2, 1, 0, -1, -1, -1] },
    { root: 43, mel: [0, -1, 0, 1, 2, -1, 3, 2, 4, -1, 3, 2, 1, -1, 0, -1] }
  ];
  let nextBar = 0, bar = 0;
  A.setMode = function (m) { A.mode = m; };
  A.tick = function () {
    if (!ctx || !A.on || A.bgmVol <= 0) return;
    const now = ctx.currentTime;
    if (nextBar < now - 1) nextBar = now + 0.1;
    while (nextBar < now + 0.6) {
      const set = A.mode === 'fest' ? FEST : A.mode === 'battle' ? BATTLE : CALM;
      const beat = A.mode === 'fest' ? 0.17 : A.mode === 'battle' ? 0.16 : 0.27;
      const p = set[bar % set.length];
      const t0 = nextBar;
      // 持続音
      tone(N(p.root - 12), t0, beat * 16, 'sine', 0.09, bgmBus, { attack: 0.4 });
      tone(N(p.root - 5), t0, beat * 16, 'sine', 0.04, bgmBus, { attack: 0.6 });
      if (A.mode === 'battle') for (let k = 0; k < 16; k += 2) noise(t0 + k * beat, 0.12, 0.12, 220, 0, bgmBus);
      if (A.mode === 'fest') for (let k = 0; k < 16; k += 4) noise(t0 + k * beat, 0.08, 0.06, 4000, 2000, bgmBus);
      for (let k = 0; k < 16; k++) {
        const m = p.mel[k];
        if (m < 0) continue;
        const note = p.root + 12 + SCALE[m % SCALE.length];
        const vol = A.mode === 'calm' ? 0.07 : 0.06;
        tone(N(note), t0 + k * beat, beat * 3.2, 'triangle', vol, bgmBus, { lp: 2200 });
        if (A.mode === 'calm' && k % 4 === 0) tone(N(note - 12), t0 + k * beat + 0.02, beat * 2.5, 'triangle', 0.035, bgmBus, { lp: 1400 });
      }
      nextBar += beat * 16;
      bar++;
    }
  };

  root.RF3_AUDIO = A;
})(window);
