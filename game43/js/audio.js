/* しおまち便 ― 音（WebAudio で合成：波の音・琴の調べ・効果音） */
(function (root) {
  'use strict';
  const SM = root.SM;
  const A = {
    ctx: null, master: null, bgmBus: null, seBus: null, ambBus: null, rev: null,
    muted: false, vol: 0.8, bgmVol: 0.6, seVol: 0.85,
    mood: 'title', sea: 0.4, started: false
  };

  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  // 陽音階（D）
  const YO = [62, 64, 67, 69, 71, 74, 76, 79, 81, 83, 86];

  A.init = function () {
    if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const c = A.ctx = new AC();
    A.master = c.createGain();
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.25;
    A.master.connect(comp); comp.connect(c.destination);
    A.bgmBus = c.createGain(); A.seBus = c.createGain(); A.ambBus = c.createGain();
    A.bgmBus.connect(A.master); A.seBus.connect(A.master); A.ambBus.connect(A.master);
    // 残響
    A.rev = c.createConvolver();
    A.rev.buffer = impulse(c, 2.6, 2.4);
    const rg = c.createGain(); rg.gain.value = 0.34;
    A.rev.connect(rg); rg.connect(A.master);
    A.noise = noiseBuf(c, 3);
    A.apply();
    startAmbience();
    startMusic();
    A.started = true;
  };

  function impulse(c, sec, decay) {
    const len = Math.floor(c.sampleRate * sec), b = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return b;
  }
  function noiseBuf(c, sec) {
    const len = Math.floor(c.sampleRate * sec), b = c.createBuffer(1, len, c.sampleRate);
    const d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5 + w * 0.15; }
    return b;
  }

  A.apply = function () {
    if (!A.ctx) return;
    const t = A.ctx.currentTime;
    A.master.gain.setTargetAtTime(A.muted ? 0 : A.vol, t, 0.05);
    A.bgmBus.gain.setTargetAtTime(A.bgmVol * 0.55, t, 0.1);
    A.seBus.gain.setTargetAtTime(A.seVol, t, 0.05);
    A.ambBus.gain.setTargetAtTime(A.bgmVol * 0.9 + 0.1, t, 0.2);
  };
  A.setMuted = function (m) { A.muted = m; A.apply(); };
  A.setVol = function (k, v) { A[k] = v; A.apply(); };

  // ───────── 波の音 ─────────
  let ambF = null, ambG = null, ambLfo = null;
  function startAmbience() {
    const c = A.ctx;
    const src = c.createBufferSource(); src.buffer = A.noise; src.loop = true;
    ambF = c.createBiquadFilter(); ambF.type = 'lowpass'; ambF.frequency.value = 520; ambF.Q.value = 0.4;
    ambG = c.createGain(); ambG.gain.value = 0.16;
    // うねり
    ambLfo = c.createOscillator(); ambLfo.frequency.value = 0.11;
    const lg = c.createGain(); lg.gain.value = 0.07;
    ambLfo.connect(lg); lg.connect(ambG.gain);
    src.connect(ambF); ambF.connect(ambG); ambG.connect(A.ambBus);
    src.start(); ambLfo.start();
    // 打ち寄せる波（ときどき）
    setInterval(() => {
      if (!A.ctx || A.muted) return;
      if (Math.random() < 0.55) splash(0.05 + Math.random() * 0.05, 0.6 + Math.random() * 0.8);
    }, 2600);
  }
  function splash(vol, dur) {
    const c = A.ctx, t = c.currentTime;
    const src = c.createBufferSource(); src.buffer = A.noise; src.playbackRate.value = 1.4;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(400, t); f.frequency.linearRampToValueAtTime(1400, t + dur * 0.4); f.frequency.linearRampToValueAtTime(600, t + dur); f.Q.value = 0.6;
    const gg = c.createGain(); gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(vol, t + dur * 0.35); gg.gain.linearRampToValueAtTime(0, t + dur);
    src.connect(f); f.connect(gg); gg.connect(A.ambBus);
    src.start(t, Math.random() * 2); src.stop(t + dur + 0.05);
  }
  // 潮の強さ（0〜1）で波の音を変える
  A.setSea = function (k) {
    if (!A.ctx || !ambF) return;
    A.sea = k;
    const t = A.ctx.currentTime;
    ambF.frequency.setTargetAtTime(380 + k * 900, t, 0.6);
    ambG.gain.setTargetAtTime(0.11 + k * 0.12, t, 0.6);
  };

  // ───────── 音の部品 ─────────
  function env(gain, t, a, peak, d) {
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(peak, t + a);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  // 琴のような撥弦
  function pluck(m, t, vol, dur, bus, bright) {
    const c = A.ctx;
    const f = mtof(m);
    const o1 = c.createOscillator(), o2 = c.createOscillator(), o3 = c.createOscillator();
    o1.type = 'triangle'; o1.frequency.value = f;
    o2.type = 'sine'; o2.frequency.value = f * 2.003;
    o3.type = 'sine'; o3.frequency.value = f * 3.01;
    const g1 = c.createGain(), g2 = c.createGain(), g3 = c.createGain();
    g2.gain.value = 0.35; g3.gain.value = 0.12 * (bright || 1);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(f * 6 * (bright || 1), t); lp.frequency.exponentialRampToValueAtTime(f * 1.5, t + dur);
    o1.connect(g1); o2.connect(g2); o3.connect(g3);
    const mix = c.createGain();
    g1.connect(mix); g2.connect(mix); g3.connect(mix);
    mix.connect(lp);
    const out = c.createGain(); env(out, t, 0.004, vol, dur);
    lp.connect(out); out.connect(bus || A.bgmBus); out.connect(A.rev);
    for (const o of [o1, o2, o3]) { o.start(t); o.stop(t + dur + 0.1); }
  }
  // 笛
  function flute(m, t, vol, dur, bus) {
    const c = A.ctx;
    const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = mtof(m);
    const vib = c.createOscillator(); vib.frequency.value = 5.2;
    const vg = c.createGain(); vg.gain.value = mtof(m) * 0.008;
    vib.connect(vg); vg.connect(o.frequency);
    const gg = c.createGain();
    gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(vol, t + 0.08);
    gg.gain.setValueAtTime(vol, t + dur * 0.7); gg.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    // 息の音
    const n = c.createBufferSource(); n.buffer = A.noise;
    const nf = c.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = mtof(m) * 2; nf.Q.value = 3;
    const ng = c.createGain(); ng.gain.value = vol * 0.25;
    n.connect(nf); nf.connect(ng); ng.connect(gg);
    o.connect(gg); gg.connect(bus || A.bgmBus); gg.connect(A.rev);
    o.start(t); vib.start(t); n.start(t, Math.random()); o.stop(t + dur + 0.05); vib.stop(t + dur + 0.05); n.stop(t + dur + 0.05);
  }
  // 太鼓
  function taiko(t, vol, pitch, bus) {
    const c = A.ctx;
    const o = c.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(pitch || 95, t); o.frequency.exponentialRampToValueAtTime((pitch || 95) * 0.55, t + 0.35);
    const gg = c.createGain(); env(gg, t, 0.005, vol, 0.5);
    const n = c.createBufferSource(); n.buffer = A.noise;
    const nf = c.createBiquadFilter(); nf.type = 'lowpass'; nf.frequency.value = 900;
    const ng = c.createGain(); env(ng, t, 0.002, vol * 0.5, 0.09);
    o.connect(gg); n.connect(nf); nf.connect(ng);
    gg.connect(bus || A.seBus); ng.connect(bus || A.seBus); gg.connect(A.rev);
    o.start(t); o.stop(t + 0.6); n.start(t, Math.random()); n.stop(t + 0.15);
  }
  // 鈴・鐘
  function bell(m, t, vol, dur, bus) {
    const c = A.ctx;
    const f = mtof(m);
    for (const [k, a, d] of [[1, 1, 1], [2.76, 0.45, 0.55], [5.4, 0.22, 0.3], [8.93, 0.1, 0.18]]) {
      const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f * k;
      const gg = c.createGain(); env(gg, t, 0.003, vol * a, dur * d);
      o.connect(gg); gg.connect(bus || A.seBus); gg.connect(A.rev);
      o.start(t); o.stop(t + dur * d + 0.05);
    }
  }
  function noiseHit(t, vol, f0, f1, dur, type, bus) {
    const c = A.ctx;
    const n = c.createBufferSource(); n.buffer = A.noise;
    const f = c.createBiquadFilter(); f.type = type || 'bandpass'; f.Q.value = 0.8;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const gg = c.createGain();
    gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3); gg.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(f); f.connect(gg); gg.connect(bus || A.seBus);
    n.start(t, Math.random() * 2); n.stop(t + dur + 0.05);
  }
  function wood(t, vol, f) {
    const c = A.ctx;
    const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f || 900, t); o.frequency.exponentialRampToValueAtTime((f || 900) * 0.8, t + 0.08);
    const gg = c.createGain(); env(gg, t, 0.002, vol, 0.09);
    o.connect(gg); gg.connect(A.seBus); o.start(t); o.stop(t + 0.15);
  }

  // ───────── 効果音 ─────────
  A.play = function (name, opt) {
    if (!A.ctx || A.muted) return;
    const t = A.ctx.currentTime + 0.01;
    switch (name) {
      case 'tick': wood(t, 0.05, 1500); break;
      case 'hover': pluck(86, t, 0.035, 0.25, A.seBus, 0.6); break;
      case 'select': pluck(74, t, 0.13, 0.7, A.seBus); pluck(81, t + 0.07, 0.1, 0.8, A.seBus); break;
      case 'deselect': pluck(67, t, 0.08, 0.5, A.seBus, 0.6); break;
      case 'click': wood(t, 0.12, 1100); break;
      case 'slot': wood(t, 0.07, 1300); break;
      case 'sail':
        noiseHit(t, 0.22, 300, 1800, 0.7, 'bandpass');
        pluck(69, t + 0.05, 0.12, 0.8, A.seBus); pluck(74, t + 0.16, 0.12, 0.9, A.seBus); pluck(81, t + 0.27, 0.12, 1.1, A.seBus);
        break;
      case 'wait': pluck(62, t, 0.1, 1.2, A.seBus, 0.5); pluck(57, t + 0.18, 0.09, 1.4, A.seBus, 0.5); break;
      case 'arrive': bell(86, t, 0.08, 1.6); wood(t, 0.08, 520); break;
      case 'pickup': wood(t, 0.16, 760); wood(t + 0.09, 0.12, 980); pluck(79, t + 0.05, 0.1, 0.6, A.seBus); break;
      case 'deliver':
        taiko(t, 0.25, 140);
        bell(81, t + 0.08, 0.1, 1.8); bell(88, t + 0.2, 0.08, 1.8);
        break;
      case 'main':
        taiko(t, 0.3, 120);
        pluck(74, t + 0.05, 0.14, 1.2, A.seBus); pluck(78, t + 0.14, 0.13, 1.2, A.seBus); pluck(81, t + 0.23, 0.14, 1.4, A.seBus); pluck(86, t + 0.34, 0.14, 1.8, A.seBus);
        break;
      case 'treasure':
        for (let i = 0; i < 7; i++) bell(86 + [0, 2, 5, 7, 9, 12, 14][i], t + i * 0.07, 0.05, 1.4);
        break;
      case 'gong': bell(45, t, 0.09, 3.2); bell(52, t + 0.01, 0.04, 2.6); break;
      case 'undo': pluck(76, t, 0.09, 0.4, A.seBus); pluck(69, t + 0.08, 0.09, 0.5, A.seBus); noiseHit(t, 0.06, 1800, 300, 0.35); break;
      case 'blocked': taiko(t, 0.14, 70); pluck(58, t + 0.02, 0.08, 0.6, A.seBus, 0.4); break;
      case 'whirl': noiseHit(t, 0.17, 260, 1100, 1.2, 'bandpass'); noiseHit(t + 0.3, 0.12, 1100, 260, 1.0, 'bandpass'); break;
      case 'late': taiko(t, 0.12, 60); break;
      case 'page': noiseHit(t, 0.08, 2500, 900, 0.18, 'highpass'); break;
      case 'fanfare':
        taiko(t, 0.3, 110); taiko(t + 0.25, 0.22, 110); taiko(t + 0.5, 0.32, 95);
        [62, 66, 69, 74, 78, 81].forEach((m, i) => pluck(m, t + 0.5 + i * 0.09, 0.12, 1.6, A.seBus));
        break;
      case 'firework':
        noiseHit(t, 0.2, 520, 90, 0.7, 'lowpass');
        for (let i = 0; i < 9; i++) noiseHit(t + 0.35 + Math.random() * 0.55, 0.07, 2600, 5200, 0.09, 'highpass');
        break;
      case 'taiko': taiko(t, (opt && opt.vol) || 0.3, (opt && opt.pitch) || 95); break;
      case 'chime': bell(81, t, 0.06, 1.2); break;
    }
  };

  // ───────── 音楽（その場で生まれる琴の調べ）─────────
  let nextNote = 0, step = 0, deg = 3, musicOn = true;
  const BASS = [[50, 57], [47, 54], [43, 50], [45, 52]]; // D, B, G, A
  function startMusic() {
    nextNote = A.ctx.currentTime + 0.3;
    setInterval(schedule, 60);
  }
  A.setMood = function (m) { A.mood = m; };
  A.setMusic = function (on) { musicOn = on; };
  function schedule() {
    if (!A.ctx || A.muted || !musicOn) { if (A.ctx) nextNote = Math.max(nextNote, A.ctx.currentTime + 0.1); return; }
    const c = A.ctx;
    const mood = A.mood;
    const bpm = mood === 'festival' ? 104 : mood === 'night' ? 66 : mood === 'title' ? 72 : 80;
    const eighth = 60 / bpm / 2;
    while (nextNote < c.currentTime + 0.25) {
      const t = nextNote;
      const bar = Math.floor(step / 8), pos = step % 8;
      // 低音
      if (pos === 0) {
        const b = BASS[bar % 4];
        pluck(b[0], t, mood === 'night' ? 0.09 : 0.12, 2.6, A.bgmBus, 0.5);
        if (mood !== 'night') pluck(b[1], t + eighth * 2, 0.07, 1.8, A.bgmBus, 0.5);
      }
      if (pos === 4 && mood !== 'night') pluck(BASS[bar % 4][0] + 12, t, 0.05, 1.2, A.bgmBus, 0.5);
      // 旋律
      const dens = mood === 'festival' ? 0.75 : mood === 'night' ? 0.32 : mood === 'title' ? 0.42 : 0.5;
      const phraseRest = bar % 4 === 3 && pos >= 4;
      if (!phraseRest && Math.random() < dens && !(pos % 2 === 1 && Math.random() < 0.4)) {
        const r = Math.random();
        deg += r < 0.3 ? -1 : r < 0.6 ? 1 : r < 0.75 ? -2 : r < 0.9 ? 2 : 0;
        if (deg < 1) deg = 2; if (deg > YO.length - 2) deg = YO.length - 3;
        let m = YO[deg];
        if (mood === 'night') m -= 0;
        if (mood === 'festival' && Math.random() < 0.35) flute(m + 12, t, 0.05, eighth * 2.5);
        else pluck(m, t, 0.1 + Math.random() * 0.04, 1.6, A.bgmBus);
        if (Math.random() < 0.12) pluck(m + 12, t + eighth * 0.5, 0.05, 1.0, A.bgmBus);
      }
      // 祭りの太鼓
      if (mood === 'festival') {
        if (pos === 0 || pos === 3 || pos === 6) taiko(t, pos === 0 ? 0.2 : 0.12, pos === 0 ? 90 : 120, A.bgmBus);
        if (pos === 7 && Math.random() < 0.5) taiko(t, 0.08, 150, A.bgmBus);
      }
      nextNote += eighth;
      step++;
    }
  }

  SM.Audio = A;
})(window);
