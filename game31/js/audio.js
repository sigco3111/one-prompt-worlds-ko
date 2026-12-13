// まちかけら：音（WebAudio で合成。外部の音声ファイルは使わない）
(function (root) {
  'use strict';
  let ac = null, master = null, sfxG = null, bgmG = null;
  const st = { sfx: 0.8, bgm: 0.5, mute: false, started: false };
  try {
    const sv = JSON.parse(localStorage.getItem('mk31_audio') || 'null');
    if (sv) Object.assign(st, { sfx: sv.sfx, bgm: sv.bgm, mute: sv.mute });
  } catch (e) { /* 保存なし */ }

  function saveSettings() { try { localStorage.setItem('mk31_audio', JSON.stringify({ sfx: st.sfx, bgm: st.bgm, mute: st.mute })); } catch (e) { /* 無視 */ } }

  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain();
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    master.connect(comp); comp.connect(ac.destination);
    sfxG = ac.createGain(); sfxG.connect(master);
    bgmG = ac.createGain(); bgmG.connect(master);
    apply();
    startBgm();
  }
  function apply() {
    if (!ac) return;
    master.gain.value = st.mute ? 0 : 0.9;
    sfxG.gain.value = st.sfx;
    bgmG.gain.value = st.bgm * 0.55;
  }

  function tone(freq, t0, dur, opts) {
    if (!ac) return;
    opts = opts || {};
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = opts.type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (opts.glide) o.frequency.exponentialRampToValueAtTime(opts.glide, t0 + dur);
    const v = opts.vol === undefined ? 0.2 : opts.vol;
    const a = opts.attack || 0.005;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(opts.dest || sfxG);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function noise(t0, dur, freq, q, vol, dest) {
    if (!ac) return;
    const len = Math.max(1, (ac.sampleRate * dur) | 0);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = ac.createBufferSource(); s.buffer = buf;
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    const g = ac.createGain(); g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(dest || sfxG);
    s.start(t0);
  }
  const PENTA = [0, 2, 4, 7, 9];
  function note(n) { // n: ペンタトニックの段（0 = C5）
    const oct = Math.floor(n / 5), k = ((n % 5) + 5) % 5;
    return 523.25 * Math.pow(2, oct + PENTA[k] / 12);
  }

  let lastDeliver = 0, deliverCount = 0;
  const SFX = {
    pick() { if (!ac) return; const t = ac.currentTime; tone(660, t, 0.08, { type: 'triangle', vol: 0.12 }); tone(990, t + 0.04, 0.1, { type: 'triangle', vol: 0.08 }); },
    rotate() { if (!ac) return; const t = ac.currentTime; noise(t, 0.04, 2400, 6, 0.25); tone(1200, t, 0.04, { type: 'square', vol: 0.03 }); },
    place(quality) {
      if (!ac) return;
      const t = ac.currentTime;
      noise(t, 0.06, 900, 3, 0.7);
      tone(140, t, 0.12, { type: 'sine', vol: 0.35, glide: 70 });
      // ★が多いほど明るい和音
      const q = Math.max(0, Math.min(4, quality));
      const base = q >= 3 ? 5 : (q >= 2 ? 3 : 0);
      [0, 2, 4].forEach((d, k) => tone(note(base + d), t + 0.07 + k * 0.06, 0.5, { type: 'triangle', vol: 0.07 + q * 0.012 }));
    },
    cancel() { if (!ac) return; const t = ac.currentTime; tone(440, t, 0.1, { type: 'triangle', vol: 0.08, glide: 300 }); },
    error() { if (!ac) return; const t = ac.currentTime; tone(160, t, 0.16, { type: 'square', vol: 0.06 }); tone(120, t + 0.08, 0.16, { type: 'square', vol: 0.05 }); },
    deliver(gi) {
      if (!ac) return;
      const now = ac.currentTime;
      if (now - lastDeliver < 0.07) return;
      if (now - lastDeliver > 1) deliverCount = 0;
      deliverCount = Math.min(deliverCount + 1, 6);
      lastDeliver = now;
      tone(note(5 + (gi % 7)), now, 0.12, { type: 'sine', vol: 0.05 + 0.01 * (1 - deliverCount / 6) });
    },
    link() { if (!ac) return; const t = ac.currentTime; tone(note(7), t, 0.3, { type: 'triangle', vol: 0.08 }); tone(note(9), t + 0.08, 0.4, { type: 'triangle', vol: 0.08 }); },
    grow(lv) {
      if (!ac) return;
      const t = ac.currentTime;
      const b = 2 + lv * 2;
      [0, 1, 2, 4].forEach((d, k) => tone(note(b + d), t + k * 0.07, 0.35, { type: 'triangle', vol: 0.1 }));
      noise(t + 0.02, 0.25, 4000, 1, 0.12);
    },
    coin(n) {
      if (!ac) return;
      const t = ac.currentTime;
      const k = Math.min(6, 2 + Math.floor(Math.log2(1 + n)));
      for (let i = 0; i < k; i++) { tone(1760 + (i % 3) * 330, t + i * 0.06, 0.22, { type: 'sine', vol: 0.07 }); tone(2637, t + i * 0.06 + 0.01, 0.12, { type: 'sine', vol: 0.03 }); }
    },
    chapter() {
      if (!ac) return;
      const t = ac.currentTime;
      [0, 2, 4, 5, 7].forEach((d, k) => tone(note(d), t + k * 0.11, 0.6, { type: 'triangle', vol: 0.13 }));
      [0, 4, 7].forEach(d => tone(note(d + 5) / 2, t + 0.55, 1.2, { type: 'sine', vol: 0.1 }));
    },
    meisho() {
      if (!ac) return;
      const t = ac.currentTime;
      for (let i = 0; i < 8; i++) tone(note(4 + i), t + i * 0.045, 0.4, { type: 'sine', vol: 0.06 });
    },
    whale() {
      if (!ac) return;
      const t = ac.currentTime;
      tone(130, t, 2.4, { type: 'sine', vol: 0.16, attack: 0.5, glide: 98, dest: bgmG });
      tone(196, t + 0.6, 2.0, { type: 'sine', vol: 0.08, attack: 0.5, glide: 147, dest: bgmG });
    },
    bell() {
      if (!ac) return;
      const t = ac.currentTime;
      const f = 196;
      [[1, 0.3], [2, 0.16], [2.4, 0.12], [3, 0.08], [4.2, 0.06], [5.4, 0.03]].forEach(([m, v]) => tone(f * m, t, 4.5, { type: 'sine', vol: v, attack: 0.004 }));
      noise(t, 0.05, 3000, 2, 0.4);
    },
    demolish() { if (!ac) return; const t = ac.currentTime; noise(t, 0.2, 300, 1, 0.8); tone(90, t, 0.2, { vol: 0.3, glide: 50 }); },
    click() { if (!ac) return; const t = ac.currentTime; tone(880, t, 0.05, { type: 'triangle', vol: 0.06 }); },
  };

  // ---------- BGM：オルゴール風のゆっくりした繰り返し ----------
  let bgmTimer = null, nextT = 0, stepI = 0, night = false;
  const BAR = 16;
  // 8小節の旋律（-1 は休み）。ペンタトニックの段で書く
  const MEL = [
    4, -1, 5, -1, 7, -1, -1, 6, 5, -1, 4, -1, 2, -1, -1, -1,
    3, -1, 4, -1, 5, -1, 7, -1, 6, -1, -1, -1, -1, -1, -1, -1,
    4, -1, 5, -1, 7, -1, 9, -1, 8, -1, 7, -1, 5, -1, -1, -1,
    6, -1, 5, -1, 4, -1, 2, -1, 3, -1, -1, -1, -1, -1, -1, -1,
    7, -1, -1, 8, 9, -1, 7, -1, 5, -1, -1, 6, 7, -1, -1, -1,
    5, -1, 4, -1, 2, -1, 4, -1, 5, -1, -1, -1, -1, -1, -1, -1,
    2, -1, 4, -1, 5, -1, 4, -1, 7, -1, 6, -1, 5, -1, -1, -1,
    4, -1, 3, -1, 2, -1, 1, -1, 0, -1, -1, -1, -1, -1, -1, -1,
  ];
  const BASS = [0, 3, 1, 2, 0, 3, 1, 0];
  function startBgm() {
    if (bgmTimer || !ac) return;
    nextT = ac.currentTime + 0.2;
    bgmTimer = setInterval(sched, 90);
  }
  function sched() {
    if (!ac) return;
    const spb = 60 / 76 / 2; // 8分音符
    while (nextT < ac.currentTime + 0.4) {
      const i = stepI % MEL.length;
      const n = MEL[i];
      if (n >= 0) {
        const nn = night ? n - 5 : n;
        tone(note(nn), nextT, 1.1, { type: 'triangle', vol: 0.05, dest: bgmG });
        tone(note(nn) * 2, nextT, 0.5, { type: 'sine', vol: 0.012, dest: bgmG });
      }
      if (i % BAR === 0) {
        const b = BASS[(i / BAR) | 0];
        tone(note(b - 10), nextT, spb * 14, { type: 'sine', vol: 0.06, attack: 0.08, dest: bgmG });
        tone(note(b - 8), nextT + spb * 4, spb * 10, { type: 'sine', vol: 0.025, attack: 0.1, dest: bgmG });
      }
      nextT += spb;
      stepI++;
    }
  }

  root.MKAUDIO = {
    init, SFX, st,
    setNight(v) { night = !!v; },
    setVol(kind, v) { st[kind] = v; apply(); saveSettings(); },
    toggleMute() { st.mute = !st.mute; apply(); saveSettings(); return st.mute; },
    ready() { return !!ac; },
  };
})(window);
