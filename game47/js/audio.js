/* 家系樹 ― 音（WebAudio で合成する。音源ファイルは使わない） */
(function (root) {
  'use strict';
  const KJ = root.KJ;
  const AU = KJ.AU = {};
  let ac = null, master = null, musicBus = null, sfxBus = null, ambBus = null;
  let muted = false, started = false;
  let mood = 'none', nextNote = 0, beat = 0, windNode = null, windGain = null;
  const PENTA = [0, 2, 4, 7, 9];

  AU.init = function () {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain(); master.gain.value = muted ? 0 : 0.9; master.connect(ac.destination);
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
    comp.connect(master);
    musicBus = ac.createGain(); musicBus.gain.value = 0.32; musicBus.connect(comp);
    sfxBus = ac.createGain(); sfxBus.gain.value = 0.7; sfxBus.connect(comp);
    ambBus = ac.createGain(); ambBus.gain.value = 0.0; ambBus.connect(comp);
    // 残響（短いノイズのたたみこみ）
    const verb = ac.createConvolver();
    const len = ac.sampleRate * 1.8, buf = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    verb.buffer = buf;
    AU.verb = ac.createGain(); AU.verb.gain.value = 0.35; AU.verb.connect(verb); verb.connect(comp);
    // 風
    const nb = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
    const nd = nb.getChannelData(0); let last = 0;
    for (let i = 0; i < nd.length; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; nd[i] = last * 3.5; }
    windNode = ac.createBufferSource(); windNode.buffer = nb; windNode.loop = true;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 500; bp.Q.value = 0.6;
    const lfo = ac.createOscillator(); lfo.frequency.value = 0.07; const lg = ac.createGain(); lg.gain.value = 260; lfo.connect(lg); lg.connect(bp.frequency); lfo.start();
    windGain = ac.createGain(); windGain.gain.value = 0.5;
    windNode.connect(bp); bp.connect(windGain); windGain.connect(ambBus); windNode.start();
    started = true;
    nextNote = ac.currentTime + 0.3;
  };
  AU.setMuted = function (m) {
    muted = !!m;
    if (master) master.gain.setTargetAtTime(muted ? 0 : 0.9, ac.currentTime, 0.05);
  };
  AU.isMuted = () => muted;

  function tone(o) {
    if (!ac || muted) return;
    const t0 = ac.currentTime + (o.at || 0);
    const osc = ac.createOscillator();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.f, t0);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t0 + (o.glide || o.d || 0.2));
    const g = ac.createGain();
    const a = o.a || 0.005, d = o.d || 0.3, v = o.v || 0.2;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d);
    let node = osc;
    if (o.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; osc.connect(f); node = f; }
    node.connect(g);
    g.connect(o.bus || sfxBus);
    if (o.verb) { const s = ac.createGain(); s.gain.value = o.verb; g.connect(s); s.connect(AU.verb); }
    osc.start(t0); osc.stop(t0 + a + d + 0.05);
  }
  function noise(o) {
    if (!ac || muted) return;
    const t0 = ac.currentTime + (o.at || 0);
    const len = Math.max(1, Math.floor(ac.sampleRate * (o.d || 0.1)));
    const b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, o.curve || 2);
    const s = ac.createBufferSource(); s.buffer = b;
    const f = ac.createBiquadFilter(); f.type = o.ft || 'bandpass'; f.frequency.value = o.f || 1200; f.Q.value = o.q || 1;
    const g = ac.createGain(); g.gain.value = o.v || 0.2;
    s.connect(f); f.connect(g); g.connect(o.bus || sfxBus);
    if (o.verb) { const sv = ac.createGain(); sv.gain.value = o.verb; g.connect(sv); sv.connect(AU.verb); }
    s.start(t0);
  }
  const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);

  const SFX = {
    click: () => tone({ f: 880, d: 0.06, v: 0.05, type: 'triangle' }),
    hover: () => tone({ f: 1320, d: 0.03, v: 0.015, type: 'sine' }),
    step: () => noise({ f: 900 + Math.random() * 500, d: 0.07, v: 0.1, q: 0.8 }),
    stepHard: () => { noise({ f: 700, d: 0.09, v: 0.12 }); tone({ f: 180, d: 0.08, v: 0.04, type: 'triangle' }); },
    jump: () => { tone({ f: 500, f2: 1100, d: 0.35, v: 0.08, type: 'sine', verb: 0.4 }); noise({ f: 2500, d: 0.3, v: 0.05, ft: 'highpass' }); },
    drop: () => { tone({ f: hz(84), f2: hz(91), d: 0.18, v: 0.12, glide: 0.06, verb: 0.5 }); tone({ f: hz(96), d: 0.3, v: 0.05, at: 0.07, verb: 0.6 }); },
    refill: () => { for (let i = 0; i < 5; i++) tone({ f: 300 + i * 90 + Math.random() * 40, f2: 600 + i * 120, d: 0.12, v: 0.06, at: i * 0.06, glide: 0.1 }); },
    abil: () => { [76, 79, 83, 88].forEach((n, i) => tone({ f: hz(n), d: 0.4, v: 0.05, at: i * 0.05, type: 'sine', verb: 0.6 })); },
    seed: () => { [72, 76, 79, 84, 88].forEach((n, i) => tone({ f: hz(n), d: 1.2, v: 0.07, at: i * 0.09, type: 'triangle', verb: 0.7 })); },
    tablet: () => { tone({ f: hz(45), d: 1.6, v: 0.12, type: 'sine', verb: 0.8 }); tone({ f: hz(57), d: 1.4, v: 0.06, at: 0.05, type: 'triangle', verb: 0.8 }); },
    discover: () => { tone({ f: hz(64), d: 0.4, v: 0.06, type: 'triangle' }); tone({ f: hz(62), d: 0.5, v: 0.05, at: 0.14, type: 'triangle' }); },
    blocked: () => { tone({ f: 140, d: 0.18, v: 0.1, type: 'triangle', lp: 600 }); },
    low: () => { tone({ f: hz(69), d: 0.3, v: 0.05, type: 'triangle' }); tone({ f: hz(65), d: 0.4, v: 0.05, at: 0.18, type: 'triangle' }); },
    plant: () => { tone({ f: 110, f2: 70, d: 0.25, v: 0.18, type: 'sine' }); noise({ f: 3000, d: 0.25, v: 0.05, ft: 'highpass', at: 0.05 }); },
    fruit: () => { tone({ f: hz(79), f2: hz(86), d: 0.15, v: 0.07, glide: 0.05 }); },
    sprout: () => { [67, 71, 74, 79, 83].forEach((n, i) => tone({ f: hz(n), d: 0.5, v: 0.07, at: i * 0.07, type: 'triangle', verb: 0.5 })); },
    root: () => { [48, 55, 60, 64].forEach((n, i) => tone({ f: hz(n), d: 2.2, v: 0.07, at: i * 0.12, type: 'sine', verb: 0.9 })); },
    wipe: () => { [57, 60, 64, 69].forEach((n, i) => tone({ f: hz(n), d: 2.4, v: 0.06, at: i * 0.2, type: 'sine', verb: 0.9 })); },
    home: () => { [67, 72, 76, 79, 84].forEach((n, i) => tone({ f: hz(n), d: 0.7, v: 0.07, at: i * 0.11, type: 'triangle', verb: 0.6 })); },
    spring: () => { for (let i = 0; i < 10; i++) tone({ f: 200 + Math.random() * 600, f2: 900 + Math.random() * 500, d: 0.15, v: 0.05, at: i * 0.05, glide: 0.12 }); [60, 64, 67, 72].forEach((n, i) => tone({ f: hz(n), d: 1.5, v: 0.06, at: 0.4 + i * 0.1, type: 'triangle', verb: 0.8 })); },
    depart: () => { [72, 74, 79].forEach((n, i) => tone({ f: hz(n), d: 0.35, v: 0.06, at: i * 0.1, type: 'triangle', verb: 0.4 })); },
    page: () => noise({ f: 2400, d: 0.12, v: 0.05, q: 0.5 }),
    deny: () => tone({ f: 200, f2: 150, d: 0.15, v: 0.07, type: 'triangle' }),
    born: () => { [79, 84, 88, 91].forEach((n, i) => tone({ f: hz(n), d: 0.6, v: 0.06, at: i * 0.08, verb: 0.6 })); },
    ending: () => { [48, 55, 60, 64, 67, 72, 76, 79].forEach((n, i) => tone({ f: hz(n), d: 3.5, v: 0.06, at: i * 0.25, type: 'sine', verb: 1 })); },
  };
  AU.sfx = function (name) {
    if (!started || muted) return;
    try { if (SFX[name]) SFX[name](); } catch (e) { /* 音が出せなくても遊べるように */ }
  };

  // ---- 曲（その場で生まれる五音音階の調べ）--------------------------------
  const MOODS = {
    title: { root: 62, tempo: 1.1, density: 0.55, oct: [0, 12], pad: [50, 57, 62], amb: 0.25 },
    hill: { root: 65, tempo: 0.62, density: 0.7, oct: [0, 12], pad: [53, 60, 65], amb: 0.12 },
    map: { root: 57, tempo: 0.9, density: 0.38, oct: [0, 12], pad: [45, 52], amb: 0.55 },
    ending: { root: 60, tempo: 0.5, density: 0.85, oct: [0, 12, 24], pad: [48, 55, 60, 64], amb: 0.1 },
    none: null,
  };
  let padNodes = [];
  AU.setMood = function (m) {
    if (m === mood) return;
    mood = m;
    if (!ac) return;
    const M = MOODS[m];
    // パッド（持続音）を入れかえる
    for (const p of padNodes) { try { p.g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.8); p.o.stop(ac.currentTime + 4); } catch (e) { /* */ } }
    padNodes = [];
    if (ambBus) ambBus.gain.setTargetAtTime(M ? M.amb : 0, ac.currentTime, 1.0);
    if (!M) return;
    for (const n of M.pad) {
      const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = hz(n);
      const o2 = ac.createOscillator(); o2.type = 'sine'; o2.frequency.value = hz(n) * 1.003;
      const g = ac.createGain(); g.gain.value = 0.0001;
      o.connect(g); o2.connect(g); g.connect(musicBus);
      g.gain.setTargetAtTime(0.035 / M.pad.length * 2, ac.currentTime, 1.5);
      o.start(); o2.start();
      padNodes.push({ o, g }); padNodes.push({ o: o2, g });
    }
    nextNote = ac.currentTime + 0.4;
  };
  // 音の準備ができたあと、いまの場面の曲をかけなおす
  AU.refresh = function () {
    if (!ac) return;
    const m = mood; mood = 'none'; AU.setMood(m);
  };
  AU.tick = function () {
    if (!ac || !started) return;
    const M = MOODS[mood];
    if (!M) return;
    while (nextNote < ac.currentTime + 0.25) {
      beat++;
      if (Math.random() < M.density) {
        const deg = PENTA[Math.floor(Math.random() * 5)];
        const oc = M.oct[Math.floor(Math.random() * M.oct.length)];
        const n = M.root + deg + oc;
        if (!muted) tone({ f: hz(n), d: 1.4 + Math.random(), v: 0.05 + Math.random() * 0.03, at: nextNote - ac.currentTime, type: 'triangle', bus: musicBus, verb: 0.7, lp: 2400 });
        if (Math.random() < 0.18 && !muted) tone({ f: hz(n + 7), d: 1.2, v: 0.03, at: nextNote - ac.currentTime + 0.12, type: 'sine', bus: musicBus, verb: 0.8 });
      }
      nextNote += M.tempo * (beat % 4 === 0 ? 1.5 : 1) * (0.85 + Math.random() * 0.3);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
