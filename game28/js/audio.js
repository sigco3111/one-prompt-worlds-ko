// 天下大洋 1565 ― 音（WebAudio で合成。音源ファイルは使わない）
(function (G) {
  const TT = G.TT;
  const AU = TT.AU = {};
  let ctx = null, master = null, musicGain = null, musicOn = false, musicTimer = null;
  function ac() {
    if (ctx) return ctx;
    const C = G.AudioContext || G.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = 0.16; musicGain.connect(master);
    return ctx;
  }
  const on = () => !TT.UI || TT.UI.settings.sound;
  // 撥弦（琴・リュートのような音）
  function pluck(freq, t, dur, vol, dest) {
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
    o.type = 'triangle'; o2.type = 'sawtooth';
    o.frequency.value = freq; o2.frequency.value = freq * 1.002;
    f.type = 'lowpass'; f.frequency.setValueAtTime(freq * 6, t); f.frequency.exponentialRampToValueAtTime(freq * 1.2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const g2 = c.createGain(); g2.gain.value = 0.25;
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(f); f.connect(dest || master);
    o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  }
  // 太鼓
  function drum(t, vol, low) {
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(low ? 70 : 110, t); o.frequency.exponentialRampToValueAtTime(low ? 40 : 55, t + 0.25);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.45);
    // 皮の音
    const n = c.createBufferSource(), b = c.createBuffer(1, c.sampleRate * 0.08, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    n.buffer = b; const ng = c.createGain(); ng.gain.value = vol * 0.25; const nf = c.createBiquadFilter(); nf.type = 'lowpass'; nf.frequency.value = 900;
    n.connect(nf); nf.connect(ng); ng.connect(master); n.start(t);
  }
  // 鐘・銅鑼
  function bell(freq, t, dur, vol) {
    const c = ac(); if (!c) return;
    for (const [m, v] of [[1, 1], [2.76, 0.4], [5.4, 0.2], [8.9, 0.08]]) {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = freq * m;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur / m ** 0.3);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur);
    }
  }
  const PENTA = [0, 2, 5, 7, 9]; // 陽音階風
  const note = (base, deg) => base * Math.pow(2, (Math.floor(deg / 5) * 12 + PENTA[((deg % 5) + 5) % 5]) / 12);
  AU.sfx = function (k) {
    if (!on()) return;
    const c = ac(); if (!c) return;
    if (c.state === 'suspended') c.resume();
    const t = c.currentTime + 0.01;
    switch (k) {
      case 'click': pluck(660, t, 0.12, 0.08); break;
      case 'no': pluck(220, t, 0.18, 0.12); pluck(207, t + 0.07, 0.2, 0.1); break;
      case 'build': drum(t, 0.25); drum(t + 0.16, 0.2); pluck(392, t + 0.1, 0.4, 0.1); break;
      case 'coin': pluck(1046, t, 0.2, 0.08); pluck(1318, t + 0.07, 0.3, 0.08); break;
      case 'drum': drum(t, 0.4, true); drum(t + 0.22, 0.3, true); break;
      case 'march': drum(t, 0.3); drum(t + 0.15, 0.25); break;
      case 'season': bell(196, t, 2.4, 0.12); break;
      case 'gong': bell(110, t, 4, 0.25); break;
      case 'chime': [0, 2, 4].forEach((d, i) => pluck(note(523, d), t + i * 0.12, 0.8, 0.09)); break;
      case 'win': [0, 1, 2, 4].forEach((d, i) => pluck(note(392, d), t + i * 0.1, 0.7, 0.1)); drum(t, 0.3, true); break;
      case 'lose': [4, 2, 1, 0].forEach((d, i) => pluck(note(262, d), t + i * 0.16, 0.9, 0.09)); break;
      case 'fanfare': [0, 2, 4, 5, 7].forEach((d, i) => pluck(note(392, d), t + i * 0.13, 1.1, 0.11)); drum(t, 0.4, true); drum(t + 0.4, 0.35, true); bell(196, t + 0.65, 3, 0.12); break;
    }
  };
  // 音楽：ゆっくりした五音音階の即興
  AU.music = function (want) {
    if (want === false || (TT.UI && !TT.UI.settings.music)) { musicOn = false; if (musicTimer) clearTimeout(musicTimer); musicTimer = null; return; }
    if (musicOn) return;
    const c = ac(); if (!c) return;
    musicOn = true;
    let deg = 5, bar = 0;
    const tick = () => {
      if (!musicOn) return;
      if (c.state === 'suspended') { musicTimer = setTimeout(tick, 800); return; }
      const t = c.currentTime + 0.05;
      const base = [146.8, 130.8, 164.8, 146.8][Math.floor(bar / 4) % 4];
      pluck(base / 2, t, 3.2, 0.12, musicGain);
      for (let i = 0; i < 4; i++) {
        if (Math.random() < 0.72) {
          deg += [-2, -1, -1, 1, 1, 2, 0][Math.floor(Math.random() * 7)];
          deg = Math.max(2, Math.min(11, deg));
          pluck(note(base, deg), t + i * 0.62 + (Math.random() < 0.3 ? 0.31 : 0), 1.6, 0.07, musicGain);
        }
      }
      bar++;
      musicTimer = setTimeout(tick, 2480);
    };
    tick();
  };
  // 最初の操作で音を許可する
  if (typeof window !== 'undefined') window.addEventListener('pointerdown', () => { const c = ac(); if (c && c.state === 'suspended') c.resume(); }, { once: false, passive: true });
})(typeof window !== 'undefined' ? window : globalThis);
