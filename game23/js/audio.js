// REALMFORGE I — TOWN ／ 音。効果音もBGMも、その場で合成する（音声ファイルは使わない）。
(function (root) {
  'use strict';
  const RF = root.RF;
  const AU = RF.Audio = { ok: false, muted: false };
  let ac = null, master, sfxG, musG, App = null, noiseBuf = null;
  const last = {};

  AU.init = function (app) {
    App = app;
    const wake = () => { AU.start(); };
    window.addEventListener('pointerdown', wake, { passive: true });
    window.addEventListener('keydown', wake, { passive: true });
  };
  AU.start = function () {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      ac = new C();
      master = ac.createGain(); master.connect(ac.destination);
      sfxG = ac.createGain(); sfxG.connect(master);
      musG = ac.createGain(); musG.connect(master);
      const n = ac.sampleRate * 0.5; noiseBuf = ac.createBuffer(1, n, ac.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      AU.ok = true; AU.applyVol();
      nextT = ac.currentTime + 0.3;
    } catch (e) { ac = null; }
  };
  AU.applyVol = function () {
    if (!ac) return;
    const o = App.opts;
    master.gain.value = AU.muted ? 0 : 1;
    sfxG.gain.value = o.sfx; musG.gain.value = o.music * 0.55;
  };
  AU.setMuted = function (v) { AU.muted = v; AU.applyVol(); };

  // 音ひとつ：波形・高さ・長さ・大きさ
  function tone(type, f, t0, dur, vol, dest, f2, att) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + (att || 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(dest || sfxG);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(t0, dur, vol, freq, q, dest) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q || 1;
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(dest || sfxG);
    s.start(t0, Math.random() * 0.2, dur + 0.02);
  }
  const N = n => 440 * Math.pow(2, (n - 69) / 12);

  AU.sfx = function (name, p) {
    if (!ac || AU.muted) return;
    const now = ac.currentTime;
    const gap = { road: 0.05, deliver: 0.25, arrive: 0.2, made: 0.4, place: 0.04, error: 0.15, click: 0.03, coin: 0.3 }[name] || 0;
    if (gap && last[name] && now - last[name] < gap) return;
    last[name] = now;
    const t = now + 0.005;
    switch (name) {
      case 'click': tone('triangle', 660, t, 0.05, 0.12); break;
      case 'select': tone('triangle', 520, t, 0.07, 0.14); tone('triangle', 780, t + 0.05, 0.09, 0.12); break;
      case 'error': tone('square', 150, t, 0.12, 0.07); tone('square', 110, t + 0.07, 0.14, 0.07); break;
      case 'road': noise(t, 0.05, 0.16, 1700 + Math.random() * 500, 1.2); tone('sine', 200 + Math.random() * 30, t, 0.05, 0.1); break;
      case 'place': noise(t, 0.12, 0.3, 500, 0.8); tone('sine', 150, t, 0.14, 0.3, null, 70); tone('triangle', 392, t + 0.03, 0.08, 0.08); break;
      case 'built': tone('triangle', N(72), t, 0.16, 0.16); tone('triangle', N(76), t + 0.08, 0.16, 0.16); tone('triangle', N(79), t + 0.16, 0.3, 0.16); noise(t, 0.06, 0.12, 3000, 1); break;
      case 'remove': noise(t, 0.3, 0.28, 320, 0.6); tone('sine', 110, t, 0.2, 0.2, null, 55); break;
      case 'evolve': [0, 4, 7, 12].forEach((s, i) => tone('triangle', N(67 + s), t + i * 0.07, 0.24, 0.17)); tone('sine', N(91), t + 0.3, 0.5, 0.06); break;
      case 'devolve': tone('triangle', N(64), t, 0.2, 0.14); tone('triangle', N(60), t + 0.12, 0.3, 0.14); break;
      case 'disc': [0, 7, 12, 16, 19, 24].forEach((s, i) => { tone('sine', N(72 + s), t + i * 0.06, 0.5, 0.12); tone('triangle', N(72 + s), t + i * 0.06, 0.2, 0.06); }); break;
      case 'goal': [[76, 0], [79, 0.1], [84, 0.2]].forEach(a => tone('triangle', N(a[0]), t + a[1], 0.3, 0.17)); tone('sine', N(60), t, 0.5, 0.12); break;
      case 'tier': [[60, 0], [64, 0], [67, 0], [72, 0.18], [76, 0.18], [79, 0.36], [84, 0.54]].forEach(a => { tone('triangle', N(a[0]), t + a[1], 0.9, 0.14); tone('sawtooth', N(a[0]), t + a[1], 0.5, 0.03); }); noise(t, 0.5, 0.1, 5000, 0.7); break;
      case 'win': [[60, 0], [67, 0], [72, 0.25], [76, 0.5], [79, 0.75], [84, 1.0], [88, 1.25], [91, 1.5]].forEach(a => { tone('triangle', N(a[0]), t + a[1], 1.6, 0.15); tone('sine', N(a[0] - 12), t + a[1], 1.6, 0.08); }); break;
      case 'firework': noise(t, 0.5, 0.2, 900 + Math.random() * 900, 0.5); tone('sine', 90, t, 0.3, 0.2, null, 40); break;
      case 'deliver': tone('sine', N(84 + (p || 0)), t, 0.09, 0.07); tone('sine', N(88 + (p || 0)), t + 0.04, 0.1, 0.05); break;
      case 'arrive': tone('sine', N(79), t, 0.08, 0.08); tone('sine', N(86), t + 0.06, 0.12, 0.08); break;
      case 'coin': tone('square', N(88), t, 0.05, 0.05); tone('square', N(93), t + 0.05, 0.12, 0.05); break;
      case 'warn': tone('triangle', N(57), t, 0.22, 0.2); tone('triangle', N(56), t + 0.24, 0.4, 0.2); break;
      case 'upstart': noise(t, 0.2, 0.2, 700, 0.7); tone('triangle', N(60), t, 0.2, 0.14); tone('triangle', N(67), t + 0.1, 0.3, 0.14); break;
      case 'photo': noise(t, 0.04, 0.3, 4000, 0.8); noise(t + 0.07, 0.06, 0.2, 2500, 0.8); break;
    }
  };

  AU.onEvent = function (S, e) {
    switch (e.t) {
      case 'place': AU.sfx('place'); break;
      case 'paint': AU.sfx('road'); break;
      case 'erase': AU.sfx('road'); break;
      case 'remove': AU.sfx('remove'); break;
      case 'built': AU.sfx('built'); break;
      case 'evolve': AU.sfx('evolve'); break;
      case 'devolve': AU.sfx('devolve'); break;
      case 'disc': AU.sfx('disc'); break;
      case 'goal': AU.sfx('goal'); break;
      case 'tier': AU.sfx('tier'); break;
      case 'stage': AU.sfx(S.won ? 'win' : 'tier'); break;
      case 'deliver': AU.sfx('deliver', (e.x * 3 + e.y) % 5); break;
      case 'arrive': AU.sfx('arrive'); break;
      case 'trade': AU.sfx('coin'); break;
      case 'warn': AU.sfx('warn'); break;
      case 'upstart': AU.sfx('upstart'); break;
    }
  };

  // ───────── BGM：ゆっくりした撥弦の曲。街が育つほど声部が増える ─────────
  // 和音（根音からの度数）と、その上で鳴らしてよい音
  const PROG = [
    { r: 48, ch: [0, 7, 12, 16, 19], sc: [0, 2, 4, 7, 9] },
    { r: 45, ch: [0, 7, 12, 15, 19], sc: [0, 3, 5, 7, 10] },
    { r: 41, ch: [0, 7, 12, 16, 19], sc: [0, 2, 4, 7, 9] },
    { r: 43, ch: [0, 7, 12, 16, 19], sc: [0, 2, 4, 7, 9] },
    { r: 48, ch: [0, 7, 12, 16, 19], sc: [0, 2, 4, 7, 9] },
    { r: 50, ch: [0, 7, 12, 15, 19], sc: [0, 3, 5, 7, 10] },
    { r: 41, ch: [0, 7, 12, 16, 19], sc: [0, 2, 4, 7, 9] },
    { r: 43, ch: [0, 7, 12, 14, 19], sc: [0, 2, 5, 7, 9] }
  ];
  let nextT = 0, step = 0, mel = 4, rnd = RF.rng(99), birdT = 3;
  function pluck(n, t, vol, dur) {
    tone('triangle', N(n), t, dur || 0.9, vol, musG, null, 0.006);
    tone('sine', N(n) * 2.003, t, (dur || 0.9) * 0.5, vol * 0.35, musG, null, 0.004);
  }
  AU.frame = function (dt, S, app) {
    if (!ac || AU.muted || ac.state !== 'running') return;
    const o = app.opts;
    if (o.music > 0.001) {
      const night = RF.Render.night.l > 0.5, tier = app.running ? S.tier : 2, beat = night ? 0.5 : 0.42;
      let guard = 0;
      while (nextT < ac.currentTime + 0.25 && guard++ < 8) {
        if (nextT < ac.currentTime - 0.5) nextT = ac.currentTime + 0.05;
        const bar = Math.floor(step / 8) % PROG.length, k = step % 8, P = PROG[bar], t = nextT;
        // 分散和音
        const pat = [0, 2, 3, 2, 4, 2, 3, 1];
        if (!(night && (k & 1)) && rnd() < (tier >= 1 ? 0.95 : 0.7)) pluck(P.r + 12 + P.ch[pat[k]], t, 0.085, 1.1);
        // 低音
        if (tier >= 1 && k === 0) tone('sine', N(P.r - 12), t, beat * 7, 0.11, musG, null, 0.05);
        if (tier >= 1 && k === 4 && !night) tone('sine', N(P.r - 12 + 7), t, beat * 3, 0.06, musG, null, 0.05);
        // 旋律（ゆっくり上下する）
        if (tier >= 2 && (k === 0 || k === 3 || k === 6 || (k === 5 && rnd() < 0.4)) && rnd() < (night ? 0.5 : 0.85)) {
          mel += rnd() < 0.5 ? -1 : 1; if (rnd() < 0.2) mel += rnd() < 0.5 ? -2 : 2;
          mel = Math.max(0, Math.min(9, mel));
          const n = P.r + 24 + P.sc[mel % 5] + 12 * Math.floor(mel / 5);
          tone('sine', N(n), t, beat * 2.6, 0.075, musG, null, 0.03);
          tone('triangle', N(n), t, beat * 1.2, 0.03, musG, null, 0.01);
        }
        // 和音のひびき
        if (tier >= 3 && k === 0) for (const c of [0, 2, 3]) tone('sine', N(P.r + 12 + P.ch[c]), t, beat * 8, 0.03, musG, null, 0.6);
        nextT += beat; step++;
      }
    }
    // 鳥の声（昼）と虫の声（夜）
    birdT -= dt;
    if (birdT <= 0 && o.sfx > 0.001 && app.running) {
      const night = RF.Render.night.l > 0.5, t = ac.currentTime + 0.02;
      if (night) { for (let i = 0; i < 4; i++) tone('sine', 4200, t + i * 0.07, 0.04, 0.012); birdT = 2 + Math.random() * 4; }
      else { const f = 2200 + Math.random() * 1400, n = 2 + ((Math.random() * 3) | 0); for (let i = 0; i < n; i++) tone('sine', f, t + i * 0.11, 0.09, 0.022, null, f * (1.15 + Math.random() * 0.2)); birdT = 4 + Math.random() * 9; }
    }
  };
})(window);
