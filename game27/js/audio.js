// MAPPA MUNDI ― 1206 ユーラシア諸王記 ／ 音（すべてその場で合成する）
(function (root) {
  'use strict';
  const MM = root.MM;
  const A = MM.Audio = { on: true };
  let ac = null, master = null, musicGain = null, timer = null, sphere = 'steppe';
  try { A.on = localStorage.getItem('mappa_sound') !== '0'; } catch (e) { A.on = true; }

  A.init = function () {};
  A.unlock = function () {
    if (!A.on) return;
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      ac = new C();
      master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
      musicGain = ac.createGain(); musicGain.gain.value = 0.16; musicGain.connect(master);
      startMusic();
    }
    if (ac.state === 'suspended') ac.resume();
  };
  A.toggle = function () {
    A.on = !A.on;
    try { localStorage.setItem('mappa_sound', A.on ? '1' : '0'); } catch (e) { /* なし */ }
    if (master) master.gain.value = A.on ? 0.5 : 0;
    if (A.on) A.unlock();
  };

  function env(g, t, a, d, peak) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function tone(freq, t, dur, type, vol, dest) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    env(g, t, 0.008, dur, vol || 0.2);
    o.connect(g); g.connect(dest || master);
    o.start(t); o.stop(t + dur + 0.05);
    return o;
  }
  // 弦をはじく音（カープラス＝ストロングの代わりに、倍音を重ねて減衰）
  function pluck(freq, t, vol, dest) {
    [1, 2, 3, 4.2].forEach((h, i) => tone(freq * h, t, 1.6 / (i + 1), i ? 'sine' : 'triangle', (vol || 0.12) / (i * 1.6 + 1), dest));
  }
  function noise(t, dur, vol, fq) {
    const n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    const s = ac.createBufferSource(); s.buffer = b;
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = fq || 900; f.Q.value = 0.8;
    const g = ac.createGain(); g.gain.value = vol || 0.3;
    s.connect(f); f.connect(g); g.connect(master); s.start(t);
  }
  function drum(t, vol) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.25);
    env(g, t, 0.005, 0.35, vol || 0.5); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.5);
    noise(t, 0.08, 0.12, 300);
  }

  A.play = function (name) {
    if (!A.on || !ac) return;
    const t = ac.currentTime + 0.01;
    switch (name) {
      case 'click': tone(1200, t, 0.04, 'square', 0.03); break;
      case 'build': noise(t, 0.06, 0.25, 1800); noise(t + 0.16, 0.06, 0.22, 1600); tone(220, t, 0.12, 'triangle', 0.08); break;
      case 'coin': tone(1320, t, 0.12, 'triangle', 0.1); tone(1760, t + 0.07, 0.18, 'triangle', 0.08); break;
      case 'march': for (let q = 0; q < 4; q++) drum(t + q * 0.32, q % 2 ? 0.25 : 0.4); break;
      case 'horn': { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(196, t); o.frequency.linearRampToValueAtTime(220, t + 0.3); env(g, t, 0.08, 0.9, 0.09); const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + 1.1); break; }
      case 'battle': for (let q = 0; q < 6; q++) noise(t + q * 0.09 + Math.random() * 0.05, 0.08, 0.2, 2400 + Math.random() * 1500); drum(t, 0.5); drum(t + 0.3, 0.4); break;
      case 'turn': tone(392, t, 1.2, 'sine', 0.07); tone(587, t + 0.02, 1.4, 'sine', 0.05); break;
      case 'fanfare': [0, 4, 7, 12].forEach((s, i) => tone(330 * Math.pow(2, s / 12), t + i * 0.13, 0.5 + i * 0.15, 'triangle', 0.09)); break;
      case 'bad': tone(180, t, 0.5, 'sawtooth', 0.05); tone(170, t + 0.1, 0.6, 'sawtooth', 0.04); break;
    }
  };

  // ---- 小さな背景の調べ（文化圏ごとの音階） ----
  const SCALES = {
    wa: [0, 1, 5, 7, 8], han: [0, 2, 4, 7, 9], steppe: [0, 3, 5, 7, 10], islam: [0, 1, 4, 5, 7, 8, 11],
    india: [0, 1, 4, 5, 7, 8, 10], nankai: [0, 2, 4, 7, 9], europe: [0, 2, 3, 5, 7, 9, 10]
  };
  A.setSphere = function (sp) { sphere = sp; };
  function startMusic() {
    let step = 0, deg = 0;
    const base = 196;
    const tick = () => {
      if (ac && A.on && document.visibilityState === 'visible') {
        const sc = SCALES[sphere] || SCALES.han;
        const t = ac.currentTime + 0.05;
        deg = Math.max(0, Math.min(sc.length * 2 - 1, deg + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
        const semi = sc[deg % sc.length] + 12 * Math.floor(deg / sc.length);
        pluck(base * Math.pow(2, semi / 12), t, 0.09, musicGain);
        if (step % 8 === 0) tone(base / 2, t, 3.5, 'sine', 0.05, musicGain);
        if (Math.random() < 0.3) pluck(base * Math.pow(2, (semi + 7) / 12), t + 0.42, 0.05, musicGain);
        step++;
      }
      timer = setTimeout(tick, 900 + Math.random() * 1500);
    };
    tick();
  }
})(typeof window !== 'undefined' ? window : globalThis);
