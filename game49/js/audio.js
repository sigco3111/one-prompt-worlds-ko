// ふみあと崖町 ― 音（すべてその場で合成。外部の音源は使わない）
(function (G) {
  'use strict';
  const FM = G.FM;
  const A = {
    ctx: null, master: null, bgmGain: null, sfxGain: null, ambGain: null,
    vol: { bgm: 0.5, sfx: 0.7 }, muted: false, started: false,
    amb: {}, music: { next: 0, step: 0, mode: 'day', bar: 0 }, lastHit: {},
  };

  function start() {
    if (A.started) { if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume(); return; }
    const AC = G.AudioContext || G.webkitAudioContext;
    if (!AC) return;
    A.ctx = new AC();
    A.master = A.ctx.createGain(); A.master.connect(A.ctx.destination);
    A.bgmGain = A.ctx.createGain(); A.bgmGain.connect(A.master);
    A.sfxGain = A.ctx.createGain(); A.sfxGain.connect(A.master);
    A.ambGain = A.ctx.createGain(); A.ambGain.connect(A.master);
    A.started = true;
    applyVol();
    makeAmbience();
  }
  function applyVol() {
    if (!A.ctx) return;
    const m = A.muted ? 0 : 1;
    A.master.gain.value = m;
    A.bgmGain.gain.value = A.vol.bgm * 0.32;
    A.sfxGain.gain.value = A.vol.sfx * 0.6;
    A.ambGain.gain.value = Math.max(A.vol.bgm, A.vol.sfx) * 0.55;
  }
  function setVol(k, v) { A.vol[k] = v; applyVol(); }
  function setMute(m) { A.muted = m; applyVol(); }

  // ---------------- 環境音 ----------------
  function noiseBuf(sec) {
    const b = A.ctx.createBuffer(1, A.ctx.sampleRate * sec, A.ctx.sampleRate);
    const d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
    return b;
  }
  function loopNoise(filterType, freq, q) {
    const src = A.ctx.createBufferSource(); src.buffer = A.noise || (A.noise = noiseBuf(4)); src.loop = true;
    const f = A.ctx.createBiquadFilter(); f.type = filterType; f.frequency.value = freq; f.Q.value = q || 0.7;
    const g = A.ctx.createGain(); g.gain.value = 0;
    src.connect(f); f.connect(g); g.connect(A.ambGain);
    src.start();
    return { src, f, g };
  }
  function makeAmbience() {
    A.amb.sea = loopNoise('lowpass', 600, 0.5);
    A.amb.wind = loopNoise('bandpass', 900, 0.6);
    A.amb.mine = loopNoise('lowpass', 160, 1.2);
  }
  // カメラの位置で、海・風・坑道の音の大きさを変える
  function updateAmbience(S, camCx, camCy, dt) {
    if (!A.ctx) return;
    const t = A.ctx.currentTime;
    const seaNear = Math.max(0, 1 - Math.hypot((camCx - 25) / 45, (camCy - 98) / 30));
    const swell = 0.55 + 0.45 * Math.sin(t * 0.6) * Math.sin(t * 0.23 + 1);
    A.amb.sea.g.gain.setTargetAtTime(0.5 * seaNear * swell + 0.03, t, 0.3);
    A.amb.sea.f.frequency.setTargetAtTime(380 + 500 * swell, t, 0.3);
    const high = Math.max(0, Math.min(1, (60 - camCy) / 40));
    const inMine = camCx > 64 && camCx < 134 && camCy > 58 && camCy < 90 ? 1 : 0;
    A.amb.wind.g.gain.setTargetAtTime((0.05 + 0.22 * high) * (1 - inMine * 0.8) * (0.7 + 0.3 * Math.sin(t * 0.4)), t, 0.5);
    A.amb.wind.f.frequency.setTargetAtTime(700 + 500 * Math.sin(t * 0.17), t, 0.5);
    A.amb.mine.g.gain.setTargetAtTime(0.28 * inMine, t, 0.6);
    if (inMine && Math.random() < dt * 0.5) drip();
    // 夜の虫の声（崖の上）
    const h = FM.Sim.hourOf(S);
    if ((h > 20 || h < 4.5) && high > 0.3 && Math.random() < dt * 1.5) cricket();
    if (h > 5 && h < 8 && high > 0.2 && Math.random() < dt * 0.6) birdSong();
    if (seaNear > 0.3 && h > 7 && h < 18 && Math.random() < dt * 0.08) gull();
  }

  // ---------------- 小さな音 ----------------
  function env(g, t, a, peak, d) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  function tone(freq, dur, type, peak, dest, when, detune) {
    if (!A.ctx) return;
    const t = (when || A.ctx.currentTime);
    const o = A.ctx.createOscillator(); o.type = type || 'triangle'; o.frequency.value = freq;
    if (detune) o.detune.value = detune;
    const g = A.ctx.createGain();
    env(g, t, 0.006, peak || 0.2, dur);
    o.connect(g); g.connect(dest || A.sfxGain);
    o.start(t); o.stop(t + dur + 0.05);
    return o;
  }
  function noiseHit(dur, freq, peak, type, dest, when) {
    if (!A.ctx) return;
    const t = when || A.ctx.currentTime;
    const src = A.ctx.createBufferSource(); src.buffer = A.noise || (A.noise = noiseBuf(4));
    const f = A.ctx.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2;
    const g = A.ctx.createGain(); env(g, t, 0.004, peak, dur);
    src.connect(f); f.connect(g); g.connect(dest || A.sfxGain);
    src.start(t, Math.random() * 3); src.stop(t + dur + 0.05);
  }
  function drip() { const f = 900 + Math.random() * 700; const o = tone(f, 0.12, 'sine', 0.05); if (o) o.frequency.exponentialRampToValueAtTime(f * 1.8, A.ctx.currentTime + 0.1); }
  function cricket() { const t = A.ctx.currentTime; for (let k = 0; k < 3; k++) tone(4200 + Math.random() * 300, 0.03, 'sine', 0.02, A.ambGain, t + k * 0.06); }
  function birdSong() { const t = A.ctx.currentTime; const b = 2200 + Math.random() * 800; for (let k = 0; k < 4; k++) { const o = tone(b + k * 120, 0.07, 'sine', 0.03, A.ambGain, t + k * 0.09); } }
  function gull() { const t = A.ctx.currentTime; const o = tone(1400, 0.35, 'sawtooth', 0.015, A.ambGain, t); if (o) o.frequency.exponentialRampToValueAtTime(900, t + 0.3); }

  const SFX = {
    click() { tone(1200, 0.05, 'square', 0.05); },
    hover() { tone(1800, 0.025, 'sine', 0.02); },
    build() { noiseHit(0.12, 500, 0.3, 'lowpass'); tone(160, 0.12, 'triangle', 0.2); setTimeout(() => { noiseHit(0.08, 900, 0.2); tone(220, 0.08, 'triangle', 0.12); }, 110); },
    demolish() { noiseHit(0.4, 300, 0.35, 'lowpass'); tone(110, 0.25, 'sawtooth', 0.08); },
    fail() { tone(220, 0.12, 'square', 0.06); setTimeout(() => tone(165, 0.16, 'square', 0.06), 90); },
    undo() { tone(700, 0.06, 'triangle', 0.08); setTimeout(() => tone(520, 0.08, 'triangle', 0.08), 60); },
    meet() { const t = A.ctx.currentTime; tone(880, 0.25, 'triangle', 0.12, null, t); tone(1320, 0.3, 'triangle', 0.1, null, t + 0.09); },
    firstmeet() { const t = A.ctx.currentTime; [523, 659, 784, 1047].forEach((f, k) => tone(f, 0.5, 'triangle', 0.12, null, t + k * 0.08)); },
    lantern() { const t = A.ctx.currentTime; [392, 494, 587, 784].forEach((f, k) => { tone(f, 1.6, 'sine', 0.1, null, t + k * 0.12); tone(f * 2, 0.8, 'triangle', 0.03, null, t + k * 0.12); }); },
    disc() { const t = A.ctx.currentTime; [1047, 1319, 1568, 2093].forEach((f, k) => tone(f, 0.3, 'sine', 0.07, null, t + k * 0.06)); },
    dream() { const t = A.ctx.currentTime; [587, 740, 880].forEach((f, k) => tone(f, 1.0, 'triangle', 0.09, null, t + k * 0.1)); },
    trail() { noiseHit(0.15, 3000, 0.06, 'highpass'); setTimeout(() => noiseHit(0.12, 3500, 0.05, 'highpass'), 140); },
    chalk() { for (let k = 0; k < 4; k++) setTimeout(() => noiseHit(0.07, 3800 + Math.random() * 1500, 0.035, 'highpass'), k * 90); },
    use() { tone(1046, 0.12, 'triangle', 0.08); setTimeout(() => tone(1568, 0.18, 'triangle', 0.07), 80); },
    arrive() { const t = A.ctx.currentTime; [659, 784, 988].forEach((f, k) => tone(f, 0.4, 'triangle', 0.08, null, t + k * 0.1)); },
    pop() { noiseHit(0.5, 700, 0.12, 'lowpass'); tone(90, 0.3, 'sine', 0.12); },
    page() { noiseHit(0.18, 2500, 0.06, 'bandpass'); },
  };
  function sfx(name) { if (!A.ctx || !SFX[name]) return; try { SFX[name](); } catch (e) { } }

  // 位置のある音（鍛冶の槌など）：カメラから近いほど大きい
  function hit(kind, wx, wy) {
    if (!A.ctx || !FM.Render) return;
    const R = FM.Render.R;
    const cx = R.cam.x + R.vw / R.zd / 2, cy = R.cam.y + R.vh / R.zd / 2;
    const d = Math.hypot(wx - cx, wy - cy) / (R.vw / R.zd);
    const vol = Math.max(0, 1 - d * 1.2);
    if (vol < 0.05) return;
    const now = A.ctx.currentTime;
    if (A.lastHit[kind] && now - A.lastHit[kind] < 0.12) return;
    A.lastHit[kind] = now;
    if (kind === 'hammer') { tone(1660 + Math.random() * 60, 0.25, 'square', 0.05 * vol); tone(2490, 0.18, 'sine', 0.05 * vol); noiseHit(0.05, 4000, 0.06 * vol, 'highpass'); }
    else if (kind === 'pick') { noiseHit(0.08, 1200, 0.1 * vol, 'bandpass'); tone(400, 0.06, 'triangle', 0.04 * vol); }
  }

  // ---------------- 音楽（その場で作る素朴な民謡風） ----------------
  // D ドリア／ミクソリディア系の音階で、昼はリュート、夜はやわらかい和音、夜市は舞曲
  const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12);
  const PROG_DAY = [[62, 65, 69], [60, 64, 67], [58, 62, 65], [60, 64, 67]]; // Dm C B♭ C
  const PROG_NIGHT = [[62, 65, 69], [58, 62, 65], [55, 58, 62], [57, 61, 64]];
  const PROG_MARKET = [[62, 66, 69], [60, 64, 67], [62, 66, 69], [57, 61, 64]]; // D C D A
  const SCALE_DAY = [62, 64, 65, 67, 69, 71, 72, 74, 76, 77];
  const SCALE_MK = [62, 64, 66, 67, 69, 71, 72, 74, 76, 78];
  function pluck(freq, t, dur, peak) {
    const o = A.ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = freq;
    const o2 = A.ctx.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = freq * 1.002;
    const f = A.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(2800, t); f.frequency.exponentialRampToValueAtTime(500, t + dur);
    const g = A.ctx.createGain(); env(g, t, 0.004, peak, dur);
    const g2 = A.ctx.createGain(); g2.gain.value = 0.25;
    o.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); g.connect(A.bgmGain);
    o.start(t); o2.start(t); o.stop(t + dur + 0.1); o2.stop(t + dur + 0.1);
  }
  function pad(freqs, t, dur, peak) {
    for (const fr of freqs) {
      const o = A.ctx.createOscillator(); o.type = 'sine'; o.frequency.value = fr;
      const g = A.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + dur * 0.4); g.gain.linearRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(A.bgmGain); o.start(t); o.stop(t + dur + 0.1);
    }
  }
  function fiddle(freq, t, dur, peak) {
    const o = A.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = freq;
    const lfo = A.ctx.createOscillator(); lfo.frequency.value = 5.5; const lg = A.ctx.createGain(); lg.gain.value = freq * 0.006; lfo.connect(lg); lg.connect(o.frequency);
    const f = A.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq * 2; f.Q.value = 0.8;
    const g = A.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + 0.04); g.gain.linearRampToValueAtTime(peak * 0.7, t + dur * 0.8); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(A.bgmGain);
    o.start(t); lfo.start(t); o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
  }
  function drum(t, low) { noiseHit(low ? 0.12 : 0.05, low ? 180 : 2400, low ? 0.18 : 0.06, low ? 'lowpass' : 'highpass', A.bgmGain, t); if (low) { const o = tone(90, 0.12, 'sine', 0.2, A.bgmGain, t); if (o) o.frequency.exponentialRampToValueAtTime(50, t + 0.12); } }

  let melRng = 1;
  const rnd = () => { melRng = (melRng * 16807) % 2147483647; return melRng / 2147483647; };
  function updateMusic(S, title) {
    if (!A.ctx || A.vol.bgm <= 0 || A.muted) return;
    const now = A.ctx.currentTime;
    const h = FM.Sim.hourOf(S);
    const mode = S.market && S.market.state === 'on' ? 'market' : (h >= 20 || h < 5.5) ? 'night' : 'day';
    const m = A.music;
    if (m.next < now) m.next = now + 0.1;
    while (m.next < now + 0.4) {
      const t = m.next;
      if (mode === 'market') {
        // 6/8 の舞曲
        const beat = 0.19;
        const st = m.step % 24, bar = Math.floor(m.step / 6) % 4;
        const ch = PROG_MARKET[bar];
        if (st % 6 === 0) { drum(t, true); pluck(NOTE(ch[0] - 12), t, 0.5, 0.16); }
        if (st % 6 === 3) { drum(t, false); pluck(NOTE(ch[1]), t, 0.25, 0.08); pluck(NOTE(ch[2]), t, 0.25, 0.07); }
        if (st % 3 !== 2 || rnd() < 0.4) {
          const deg = Math.floor(rnd() * 6) + (st % 6 === 0 ? 0 : 2);
          const n = SCALE_MK[Math.min(SCALE_MK.length - 1, deg)] + (rnd() < 0.2 ? 12 : 0);
          fiddle(NOTE(st % 6 === 0 ? ch[Math.floor(rnd() * 3)] + 12 : n), t, beat * 0.95, 0.045);
        }
        m.next += beat; m.step++;
      } else if (mode === 'night') {
        const beat = 0.62;
        const st = m.step % 16, bar = Math.floor(m.step / 4) % 4;
        const ch = PROG_NIGHT[bar];
        if (st % 4 === 0) pad(ch.map(n => NOTE(n - 12)), t, beat * 4.2, 0.03);
        if (rnd() < 0.45) pluck(NOTE(SCALE_DAY[Math.floor(rnd() * 7)] + (rnd() < 0.3 ? 12 : 0)), t, 1.6, 0.05);
        m.next += beat; m.step++;
      } else {
        const beat = title ? 0.36 : 0.32;
        const st = m.step % 32, bar = Math.floor(m.step / 8) % 4;
        const ch = PROG_DAY[bar];
        if (st % 8 === 0) pluck(NOTE(ch[0] - 12), t, 1.4, 0.13);
        if (st % 2 === 0) pluck(NOTE(ch[(st >> 1) % 3]), t, 0.7, 0.06);
        if (st % 8 === 4) pluck(NOTE(ch[0] - 5), t, 0.9, 0.07);
        // 旋律：ゆっくり上下する
        if (st % 2 === 1 || rnd() < 0.3) {
          m.mel = U2.clamp((m.mel || 4) + Math.floor(rnd() * 5) - 2, 0, SCALE_DAY.length - 1);
          if (rnd() < 0.78) pluck(NOTE(SCALE_DAY[m.mel] + 12), t, 0.9, 0.06);
        }
        m.next += beat; m.step++;
      }
    }
    m.mode = mode;
  }
  const U2 = { clamp: (v, a, b) => v < a ? a : v > b ? b : v };

  FM.Audio = { A, start, setVol, setMute, sfx, hit, updateAmbience, updateMusic };
})(window);
