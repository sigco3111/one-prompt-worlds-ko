// REALMFORGE IV — REALMS ／ 音（WebAudio で合成する。音のファイルは使わない）
(function (G) {
  'use strict';
  const RF4 = G.RF4 = G.RF4 || {};
  const KEY = 'rf4.audio';
  const A = { ctx: null, master: null, sfx: null, mus: null, vol: 0.7, mute: false, music: true, mood: 'calm', next: 0, beat: 0, timer: null, last: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); if (o.vol != null) A.vol = o.vol; if (o.mute != null) A.mute = o.mute; if (o.music != null) A.music = o.music; } catch (e) { /* 保存なし */ }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify({ vol: A.vol, mute: A.mute, music: A.music })); } catch (e) { /* 保存できない */ } }

  function init() {
    if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
    const AC = G.AudioContext || G.webkitAudioContext;
    if (!AC) return;
    A.ctx = new AC();
    const comp = A.ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 4;
    A.master = A.ctx.createGain();
    A.master.connect(comp); comp.connect(A.ctx.destination);
    A.sfx = A.ctx.createGain(); A.sfx.gain.value = 0.9; A.sfx.connect(A.master);
    A.mus = A.ctx.createGain(); A.mus.gain.value = 0.32; A.mus.connect(A.master);
    applyVol();
    A.next = A.ctx.currentTime + 0.2;
    A.timer = setInterval(schedule, 120);
  }
  function applyVol() {
    if (!A.master) return;
    A.master.gain.setTargetAtTime(A.mute ? 0 : A.vol * 0.8, A.ctx.currentTime, 0.05);
    A.mus.gain.setTargetAtTime(A.music ? 0.32 : 0, A.ctx.currentTime, 0.2);
  }
  function setVol(v) { A.vol = Math.max(0, Math.min(1, v)); persist(); applyVol(); }
  function toggleMute() { A.mute = !A.mute; persist(); applyVol(); return A.mute; }
  function setMusic(on) { A.music = !!on; persist(); applyVol(); }

  // ---------------------------------------------------------------- 部品
  function tone(f, t, dur, o) {
    o = o || {};
    const c = A.ctx;
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = o.type || 'triangle';
    osc.frequency.setValueAtTime(f, t);
    if (o.glide) osc.frequency.exponentialRampToValueAtTime(o.glide, t + dur);
    const v = o.vol || 0.2, a = o.att || 0.005;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = osc;
    if (o.lp) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; osc.connect(fl); node = fl; }
    node.connect(g); g.connect(o.dest || A.sfx);
    osc.start(t); osc.stop(t + dur + 0.05);
  }
  let noiseBuf = null;
  function noise(t, dur, o) {
    o = o || {};
    const c = A.ctx;
    if (!noiseBuf) {
      noiseBuf = c.createBuffer(1, c.sampleRate * 1.5, c.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = c.createBufferSource(); s.buffer = noiseBuf;
    const f = c.createBiquadFilter(); f.type = o.hp ? 'highpass' : 'lowpass'; f.frequency.value = o.f || 1200;
    const g = c.createGain();
    g.gain.setValueAtTime(o.vol || 0.2, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(o.dest || A.sfx);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  const N = m => 440 * Math.pow(2, (m - 69) / 12);

  // ---------------------------------------------------------------- 効果音
  const SFX = {
    click(t) { tone(1300, t, 0.05, { type: 'square', vol: 0.05, lp: 3000 }); },
    open(t) { tone(660, t, 0.08, { vol: 0.08 }); tone(880, t + 0.05, 0.1, { vol: 0.07 }); },
    coin(t) { tone(1568, t, 0.09, { type: 'square', vol: 0.06, lp: 5000 }); tone(2093, t + 0.06, 0.22, { type: 'square', vol: 0.06, lp: 5000 }); },
    bigcoin(t) { [0, 0.07, 0.14, 0.21, 0.3].forEach((d, i) => tone(N(84 + [0, 4, 7, 12, 16][i]), t + d, 0.28, { type: 'square', vol: 0.06, lp: 6000 })); noise(t + 0.3, 0.5, { hp: true, f: 6000, vol: 0.05 }); },
    goods(t) { tone(392, t, 0.12, { vol: 0.09 }); tone(523, t + 0.08, 0.16, { vol: 0.08 }); },
    route(t) { tone(N(62), t, 0.35, { type: 'sawtooth', vol: 0.07, lp: 1400, att: 0.03 }); tone(N(69), t + 0.28, 0.5, { type: 'sawtooth', vol: 0.07, lp: 1600, att: 0.03 }); },
    build(t) { [0, 0.13, 0.26].forEach(d => { noise(t + d, 0.07, { f: 900, vol: 0.18 }); tone(180, t + d, 0.08, { type: 'sine', vol: 0.12 }); }); },
    upgrade(t) { [60, 64, 67, 72, 76, 79].forEach((m, i) => tone(N(m + 12), t + i * 0.09, 0.5, { type: 'triangle', vol: 0.11 })); tone(N(48), t, 1.2, { type: 'sawtooth', vol: 0.05, lp: 900, att: 0.05 }); },
    msg(t) { tone(N(88), t, 0.6, { type: 'sine', vol: 0.07 }); tone(N(95), t + 0.12, 0.7, { type: 'sine', vol: 0.05 }); },
    ally(t) { [67, 72, 76, 84].forEach((m, i) => tone(N(m), t + i * 0.12, 0.9, { type: 'sine', vol: 0.08 })); },
    war(t) { [0, 0.22, 0.44, 0.58].forEach(d => { tone(70, t + d, 0.3, { type: 'sine', vol: 0.3, glide: 40 }); noise(t + d, 0.12, { f: 500, vol: 0.12 }); }); tone(N(45), t + 0.6, 0.9, { type: 'sawtooth', vol: 0.06, lp: 700, att: 0.05 }); },
    march(t) { [0, 0.16, 0.32].forEach(d => { tone(95, t + d, 0.16, { type: 'sine', vol: 0.18, glide: 60 }); noise(t + d, 0.05, { f: 1800, vol: 0.05 }); }); },
    clash(t) { noise(t, 0.08, { hp: true, f: 2500, vol: 0.05 }); tone(1900 + Math.random() * 600, t, 0.07, { type: 'square', vol: 0.02, lp: 4000 }); },
    capture(t) { noise(t, 1.1, { f: 700, vol: 0.3 }); tone(90, t, 0.8, { type: 'sine', vol: 0.3, glide: 45 }); [57, 60, 64].forEach((m, i) => tone(N(m), t + 0.5 + i * 0.12, 0.7, { type: 'sawtooth', vol: 0.05, lp: 1200 })); },
    lost(t) { noise(t, 1.0, { f: 500, vol: 0.3 }); [64, 60, 57, 52].forEach((m, i) => tone(N(m), t + 0.3 + i * 0.22, 0.6, { type: 'triangle', vol: 0.09 })); },
    warn(t) { tone(220, t, 0.18, { type: 'square', vol: 0.06, lp: 1200 }); tone(196, t + 0.22, 0.25, { type: 'square', vol: 0.06, lp: 1200 }); },
    unlock(t) { [72, 76, 79, 84, 88].forEach((m, i) => tone(N(m), t + i * 0.07, 0.5, { type: 'sine', vol: 0.07 })); },
    win(t) { [60, 64, 67, 72, 67, 72, 76, 79, 84].forEach((m, i) => tone(N(m), t + i * 0.16, 0.6, { type: 'triangle', vol: 0.11 })); tone(N(36), t, 2.4, { type: 'sawtooth', vol: 0.05, lp: 700, att: 0.1 }); },
    lose(t) { [62, 61, 57, 50].forEach((m, i) => tone(N(m), t + i * 0.4, 0.9, { type: 'triangle', vol: 0.1 })); }
  };
  function play(name, gap) {
    if (!A.ctx || A.mute || !SFX[name]) return;
    const now = A.ctx.currentTime;
    if (A.last[name] && now - A.last[name] < (gap || 0.08)) return;
    A.last[name] = now;
    SFX[name](now + 0.01);
  }

  // ---------------------------------------------------------------- 曲（リュートのつまびき＋持続音）
  const PROG = {
    calm: [[50, 57, 62, 65, 69], [48, 55, 60, 64, 67], [43, 50, 55, 59, 62], [50, 57, 62, 65, 69], [46, 53, 58, 62, 65], [48, 55, 60, 64, 67], [45, 52, 57, 60, 64], [50, 57, 62, 65, 69]],
    war: [[50, 57, 62, 65, 69], [46, 53, 58, 62, 65], [48, 55, 60, 63, 67], [45, 52, 57, 61, 64]]
  };
  const PAT = [0, 2, 3, 4, 3, 2, 1, 2];
  function schedule() {
    if (!A.ctx || A.ctx.state !== 'running') return;
    const spb = A.mood === 'war' ? 0.3 : 0.36;
    while (A.next < A.ctx.currentTime + 0.4) {
      const t = A.next, b = A.beat;
      const prog = PROG[A.mood] || PROG.calm;
      const ch = prog[Math.floor(b / 8) % prog.length];
      if (A.music && !A.mute) {
        const i = PAT[b % 8];
        if (!(A.mood === 'calm' && b % 16 === 15)) tone(N(ch[i] + 12), t, spb * 2.2, { type: 'triangle', vol: 0.05 + (b % 4 === 0 ? 0.02 : 0), dest: A.mus });
        if (b % 8 === 0) { tone(N(ch[0]), t, spb * 8, { type: 'sine', vol: 0.06, att: 0.4, dest: A.mus }); tone(N(ch[2]), t, spb * 8, { type: 'sine', vol: 0.03, att: 0.6, dest: A.mus }); }
        if (A.mood === 'war') {
          if (b % 4 === 0) tone(80, t, 0.25, { type: 'sine', vol: 0.12, glide: 45, dest: A.mus });
          if (b % 4 === 3) noise(t, 0.06, { f: 1500, vol: 0.03, dest: A.mus });
        }
      }
      A.next += spb;
      A.beat++;
    }
  }
  function setMood(m) { if (A.mood !== m) { A.mood = m; } }

  // 出来事 → 音
  function onEvent(S, e) {
    const mine = f => f === 'player';
    switch (e.t) {
      case 'sale': if (mine(e.owner) && e.earned > 0) play(e.wantLv >= 3 && e.earned >= 80 ? 'bigcoin' : 'coin', 0.15); break;
      case 'deliver': if (mine(e.owner) && e.got && e.got.n > 0) play('goods', 0.2); break;
      case 'route': if (mine(e.owner)) play('route'); break;
      case 'build': play('build'); break;
      case 'upgrade': play('upgrade'); break;
      case 'req': play('msg', 0.5); break;
      case 'ally': case 'vassal': if (e.a === 'player' || e.b === 'player' || e.lord === 'player' || e.v === 'player') play('ally'); break;
      case 'war': if (e.a === 'player' || e.b === 'player') play('war'); else play('march', 0.5); break;
      case 'march': if (mine(e.f)) play('march'); break;
      case 'clash': if (Math.random() < 0.25) play('clash', 0.12); break;
      case 'capture': play(e.by === 'player' ? 'capture' : e.from === 'player' ? 'lost' : 'march', 0.3); break;
      case 'hunger': play('warn', 1); break;
      case 'routecut': play('warn', 1); break;
      case 'unlock': play('unlock'); break;
      case 'council': case 'councilReady': play('ally'); break;
      case 'end': play(e.phase === 'won' ? 'win' : 'lose'); break;
    }
  }
  RF4.Audio = { A, init, play, onEvent, setVol, toggleMute, setMusic, setMood };
})(typeof window !== 'undefined' ? window : globalThis);
