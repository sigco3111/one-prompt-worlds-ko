/* 音：ことばの歌声・手しごとの音・場面の音楽。すべて WebAudio で合成 */
(function (root) {
  'use strict';
  const VOW = { a: [780, 1250], i: [300, 2300], u: [340, 950], e: [500, 1850], o: [440, 860] };
  const WHO = {
    me: { m: 62, f: 1.06, g: 0.5, type: 'sawtooth', horn: 1 }, kid: { m: 74, f: 1.28, g: 0.34, type: 'triangle' }, girl: { m: 74, f: 1.2, g: 0.32, type: 'sawtooth' }, granny: { m: 62, f: 0.98, g: 0.36, type: 'sawtooth', vib: 9 },
    farmer: { m: 50, f: 0.92, g: 0.5, type: 'sawtooth' }, baker: { m: 62, f: 0.9, g: 0.36, type: 'square' }, gardener: { m: 62, f: 1.12, g: 0.36, type: 'triangle' }, ringer: { m: 50, f: 0.86, g: 0.46, type: 'sawtooth' }, giant: { m: 38, f: 0.66, g: 0.8, type: 'sawtooth' },
  };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  let ac = null, out, bgm, sfx, rev, noiseBuf;
  const st = { bgm: 0.6, sfx: 0.8, mute: false, theme: null, singers: [], step: 0, next: 0, on: false, feast: 0, song: 0 };

  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); out = ac.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 4; const mk = ac.createGain(); mk.gain.value = 1.5; out.connect(mk); mk.connect(ac.destination);
    bgm = ac.createGain(); sfx = ac.createGain(); bgm.connect(out); sfx.connect(out);
    const len = ac.sampleRate * 2.2, ir = ac.createBuffer(2, len, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    rev = ac.createConvolver(); rev.buffer = ir; const rg = ac.createGain(); rg.gain.value = 0.34; rev.connect(rg); rg.connect(out);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    vol(); st.next = ac.currentTime + 0.15; setInterval(tick, 60);
    document.addEventListener('visibilitychange', () => { if (document.hidden) ac.suspend(); else ac.resume(); });
  }
  function vol() { if (!ac) return; const k = st.mute ? 0 : 1; bgm.gain.setTargetAtTime(st.bgm * 1.15 * k, ac.currentTime, 0.06); sfx.gain.setTargetAtTime(st.sfx * k, ac.currentTime, 0.03); }

  // ---- 部品 ----
  function env(g, t, a, peak, d, sus) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d + (sus || 0)); }
  function tone(f, t, d, o) {
    o = o || {}; const os = ac.createOscillator(), g = ac.createGain(); os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + (o.gl || d)); env(g, t, o.a || 0.006, o.v || 0.2, d);
    let last = os; if (o.lp) { const l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = o.lp; os.connect(l); last = l; }
    last.connect(g); g.connect(o.bus || sfx); if (o.rev !== 0) { const s = ac.createGain(); s.gain.value = o.rev || 0.4; g.connect(s); s.connect(rev); } os.start(t); os.stop(t + d + 0.3);
  }
  function noise(t, d, o) {
    o = o || {}; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 900, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + d); f.Q.value = o.q || 0.9; env(g, t, o.a || 0.01, o.v || 0.2, d); s.connect(f); f.connect(g); g.connect(o.bus || sfx); if (o.rev) { const r = ac.createGain(); r.gain.value = o.rev; g.connect(r); r.connect(rev); } s.start(t, Math.random()); s.stop(t + d + 0.2);
  }
  function pan(x) { return Math.max(-0.7, Math.min(0.7, (x - 640) / 760)); }

  /* ことばを歌う。音の高さの形が、画面の「声の帯」の形と同じになる */
  function voice(id, who, dur, o) {
    if (!ac || st.ff) return; o = o || {}; const w = root.Lang.WORDS[id], P = WHO[who] || WHO.me, t0 = ac.currentTime + 0.01; const tot = w.tune.reduce((a, n) => a + n[1], 0); let t = t0;
    const os = ac.createOscillator(), os2 = ac.createOscillator(), g = ac.createGain(), mixg = ac.createGain(), pn = ac.createStereoPanner(); os.type = P.type; os2.type = 'triangle'; pn.pan.value = pan(o.x || 640);
    const f1 = ac.createBiquadFilter(), f2 = ac.createBiquadFilter(), lp = ac.createBiquadFilter(); f1.type = f2.type = 'bandpass'; f1.Q.value = 3.6; f2.Q.value = 6; lp.type = 'lowpass'; lp.frequency.value = P.horn ? 1100 : 700; const lg = ac.createGain(); lg.gain.value = P.horn ? 0.4 : 0.26;
    g.gain.setValueAtTime(0.0001, t0); const peak = P.g * (o.v || 1) * 0.62;
    w.tune.forEach((n, i) => {
      const d = n[1] / tot * dur, f = hz(P.m + n[0]), V = VOW[w.vow[i] || 'a'];
      if (!i) { os.frequency.setValueAtTime(f * 0.94, t); os2.frequency.setValueAtTime(f * 0.94, t); f1.frequency.setValueAtTime(V[0] * P.f, t); f2.frequency.setValueAtTime(V[1] * P.f, t); }
      os.frequency.setTargetAtTime(f, t, 0.022); os2.frequency.setTargetAtTime(f, t, 0.022); f1.frequency.setTargetAtTime(V[0] * P.f, t, 0.03); f2.frequency.setTargetAtTime(V[1] * P.f, t, 0.03);
      g.gain.setTargetAtTime(peak, t, 0.018); g.gain.setTargetAtTime(peak * 0.32, t + d * 0.66, 0.05); t += d;
    });
    g.gain.setTargetAtTime(0.0001, t0 + dur * 0.9, 0.06);
    const vib = ac.createOscillator(), vg = ac.createGain(); vib.frequency.value = 5.4; vg.gain.value = (P.vib || 3.5) * (who === 'giant' ? 0.3 : 1); vib.connect(vg); vg.connect(os.detune); vg.connect(os2.detune); vib.start(t0); vib.stop(t0 + dur + 0.5);
    os.connect(f1); os.connect(f2); os.connect(lp); os2.connect(lp); f1.connect(mixg); f2.connect(mixg); lp.connect(lg); lg.connect(mixg); mixg.connect(g); g.connect(pn); pn.connect(sfx); const rs = ac.createGain(); rs.gain.value = 0.5; g.connect(rs); rs.connect(rev); os.start(t0); os2.start(t0); os.stop(t0 + dur + 0.6); os2.stop(t0 + dur + 0.6);
  }

  // 手しごと・世界の音
  const FX = {
    pick() { tone(hz(86), T(), 0.07, { v: 0.05, type: 'triangle', rev: 0.1 }); },
    unpick() { tone(hz(79), T(), 0.08, { v: 0.05, type: 'triangle', to: hz(74), rev: 0.1 }); },
    page() { noise(T(), 0.16, { f: 2600, to: 1200, v: 0.09 }); },
    learn() { const t = T(); [74, 78, 81, 86].forEach((m, i) => tone(hz(m), t + i * 0.07, 0.5, { v: 0.07, type: 'triangle' })); },
    hand() { noise(T(), 0.32, { f: 260, to: 640, v: 0.14, q: 0.7 }); },
    pat() { const t = T(); tone(150, t, 0.13, { v: 0.36, to: 82, rev: 0.1 }); noise(t, 0.08, { f: 700, v: 0.12 }); },
    clap() { const t = T(); noise(t, 0.2, { f: 900, v: 0.4, rev: 0.6, q: 0.5 }); tone(98, t, 0.4, { v: 0.4, to: 60 }); },
    big() { const t = T(); tone(110, t, 0.5, { type: 'triangle', to: 220, v: 0.26 }); tone(165, t + 0.04, 0.5, { to: 330, v: 0.16 }); tone(73, t, 0.6, { v: 0.3 }); },
    small() { const t = T(); tone(880, t, 0.3, { type: 'triangle', to: 1760, v: 0.13 }); tone(660, t + 0.05, 0.22, { to: 1320, v: 0.08 }); },
    sky() { const t = T(); [62, 69, 74, 78, 81, 86].forEach((m, i) => tone(hz(m), t + i * 0.06, 0.55, { v: 0.09, type: 'triangle' })); noise(t, 0.6, { f: 500, to: 2600, v: 0.07 }); },
    land() { const t = T(); [81, 78, 74, 69, 62].forEach((m, i) => tone(hz(m), t + i * 0.055, 0.35, { v: 0.09, type: 'triangle' })); tone(92, t + 0.42, 0.24, { v: 0.36, to: 55 }); },
    light() { const t = T(); [86, 90, 93, 98].forEach((m, i) => tone(hz(m), t + i * 0.045, 1.1, { v: 0.05 })); tone(hz(74), t, 1.2, { v: 0.09 }); },
    dark() { const t = T(); tone(hz(81), t, 0.5, { v: 0.1, to: hz(62) }); noise(t, 0.3, { f: 1600, to: 220, v: 0.1 }); },
    fluffy() { const t = T(); for (let i = 0; i < 5; i++) noise(t + i * 0.05, 0.12, { f: 700 + i * 260, v: 0.13, q: 1.4 }); tone(hz(69), t, 0.24, { v: 0.09, to: hz(76) }); },
    shear() { const t = T(); for (let i = 0; i < 4; i++) noise(t + i * 0.08, 0.05, { f: 4200, v: 0.12 }); },
    water() { const t = T(); for (let i = 0; i < 7; i++) { const f = 500 + Math.random() * 1100; tone(f, t + i * 0.06, 0.09, { to: f * 1.9, v: 0.08 }); } noise(t, 0.4, { f: 900, to: 400, v: 0.08 }); },
    dry() { noise(T(), 0.5, { f: 600, to: 3800, v: 0.12 }); },
    stone() { const t = T(); tone(130, t, 0.18, { v: 0.4, to: 70, rev: 0.2 }); noise(t, 0.12, { f: 1900, v: 0.2 }); noise(t + 0.1, 0.1, { f: 1300, v: 0.12 }); },
    soft() { const t = T(); [0, 0.13, 0.26].forEach((d, i) => tone(190 + i * 26, t + d, 0.13, { to: 330 + i * 40, v: 0.17, rev: 0.1 })); },
    house() { const t = T(); [0, 0.13, 0.26].forEach(d => { noise(t + d, 0.05, { f: 700, v: 0.3, q: 3 }); tone(230, t + d, 0.06, { v: 0.22, rev: 0.1 }); }); tone(hz(81), t + 0.4, 0.5, { v: 0.07, type: 'triangle' }); },
    plant() { const t = T(); [0, 1, 2, 3, 4].forEach(i => tone(hz(66 + i * 4), t + i * 0.055, 0.12, { v: 0.1, to: hz(69 + i * 4), type: 'triangle' })); noise(t + 0.2, 0.3, { f: 3000, v: 0.05 }); },
    sound() { const t = T(); [74, 78, 81, 78, 86].forEach((m, i) => tone(hz(m), t + i * 0.085, 0.2, { v: 0.12, type: 'square', lp: 1800 })); },
    hush() { noise(T(), 0.45, { f: 5200, to: 2400, v: 0.1, a: 0.1 }); },
    living() { const t = T(); tone(240, t, 0.13, { to: 520, v: 0.2 }); tone(300, t + 0.17, 0.16, { to: 720, v: 0.2 }); tone(hz(86), t + 0.36, 0.25, { v: 0.08 }); },
    sleep() { const t = T(); tone(hz(69), t, 0.7, { v: 0.12, to: hz(57) }); },
    mine() { const t = T(); for (let i = 0; i < 4; i++) tone(260 + i * 30, t + i * 0.1, 0.07, { v: 0.16, to: 180, rev: 0.1 }); tone(hz(81), t + 0.42, 0.3, { v: 0.08, type: 'triangle' }); },
    nod() { const t = T(); tone(hz(50), t, 0.18, { v: 0.24, type: 'triangle' }); tone(hz(50), t + 0.2, 0.24, { v: 0.2, type: 'triangle' }); },
    puzz() { const t = T(); tone(hz(43), t, 0.3, { type: 'sawtooth', lp: 420, v: 0.4, to: hz(45) }); tone(hz(46), t + 0.3, 0.42, { type: 'sawtooth', lp: 480, v: 0.4, to: hz(52) }); },
    hm() { const t = T(); tone(hz(43), t, 0.34, { type: 'sawtooth', lp: 460, v: 0.42, to: hz(50) }); },
    joy() { const t = T(); [45, 50, 54].forEach((m, i) => tone(hz(m), t + i * 0.13, 0.3, { type: 'sawtooth', lp: 620, v: 0.36 })); },
    rumble() { const t = T(); noise(t, 1.7, { type: 'lowpass', f: 130, v: 0.9, a: 0.2, q: 0.4 }); tone(44, t, 1.6, { v: 0.4, a: 0.2, to: 36 }); },
    thud() { const t = T(); tone(96, t, 0.35, { v: 0.6, to: 42, rev: 0.3 }); noise(t, 0.2, { type: 'lowpass', f: 420, v: 0.5 }); },
    wake() { const t = T(); noise(t, 1.2, { type: 'lowpass', f: 180, v: 0.6, a: 0.3 }); [38, 50, 57, 62, 66, 69].forEach((m, i) => tone(hz(m), t + 0.5 + i * 0.09, 1.7, { v: 0.12, type: 'triangle' })); },
    wish() { const t = T(); [74, 78, 81, 86, 90].forEach((m, i) => tone(hz(m), t + i * 0.08, 0.7, { v: 0.1, type: 'triangle' })); },
    broke() { const t = T(); tone(hz(66), t, 0.2, { v: 0.12, type: 'triangle' }); tone(hz(61), t + 0.18, 0.35, { v: 0.12, type: 'triangle' }); },
    clear() { const t = T(); [62, 66, 69, 74, 78, 81, 86].forEach((m, i) => tone(hz(m), t + i * 0.1, 1.2, { v: 0.1, type: 'triangle' })); },
    sketch() { const t = T(); for (let i = 0; i < 3; i++) noise(t + i * 0.09, 0.07, { f: 3400 + i * 400, v: 0.06 }); },
    cheer() { const t = T(); for (let i = 0; i < 9; i++) { const f = hz(74 + [0, 4, 7, 12][i % 4]); tone(f, t + Math.random() * 0.4, 0.3, { v: 0.05, to: f * 1.12, type: 'triangle' }); } },
    drop() { const t = T(); [0, 0.5, 0.8].forEach((d, i) => { tone(110 - i * 12, t + d, 0.25, { v: 0.5 - i * 0.12, to: 48 }); noise(t + d, 0.14, { type: 'lowpass', f: 600, v: 0.4 - i * 0.1 }); }); },
  };
  const T = () => ac.currentTime + 0.005;
  function play(n) { if (ac && FX[n] && !(st.ff && n !== 'pick')) FX[n](); }

  // ---- 音楽 ----
  const CH = { D: [50, 57, 62, 66, 69, 74], Bm: [47, 54, 59, 62, 66, 71], G: [43, 50, 59, 62, 67, 71], A: [45, 52, 57, 61, 64, 69], Fm: [42, 54, 57, 61, 66, 69], Em: [40, 52, 55, 59, 64, 67] };
  const PROG = { day: ['D', 'D', 'G', 'D', 'Bm', 'G', 'A', 'A'], dark: ['Bm', 'Bm', 'G', 'D', 'Em', 'Bm', 'G', 'A'], rain: ['Bm', 'G', 'D', 'A', 'Bm', 'G', 'Em', 'A'], feast: ['D', 'G', 'D', 'A', 'Bm', 'G', 'A', 'D'], hush: ['Em', 'Em', 'Bm', 'Bm', 'G', 'G', 'A', 'A'] };
  const TH = {
    title: { p: 'day', den: 0.42, pad: 0.7, br: 1, mel: 0.6 }, morning: { p: 'day', den: 0.5, pad: 0.45, br: 1, mel: 0 }, night: { p: 'dark', den: 0.26, pad: 0.9, br: 0.55, mel: 0 }, rain: { p: 'rain', den: 0.4, pad: 0.6, br: 0.7, mel: 0 }, gold: { p: 'day', den: 0.52, pad: 0.5, br: 0.9, mel: 0.25 },
    plaza: { p: 'feast', den: 0.55, pad: 0.35, br: 1, mel: 0.2, bass: 1 }, dusk: { p: 'feast', den: 0.55, pad: 0.45, br: 0.85, mel: 0.35, bass: 1 }, feast: { p: 'feast', den: 0.6, pad: 0.4, br: 1, mel: 0.75, bass: 1, drum: 0.6 }, wide: { p: 'hush', den: 0.2, pad: 1, br: 0.5, mel: 0 }, dance: { p: 'feast', den: 0.7, pad: 0.4, br: 1, mel: 1, bass: 1, drum: 1 }, letter: { p: 'day', den: 0.2, pad: 0.8, br: 0.7, mel: 1 },
  };
  // 祭りの旋律は、おばあちゃんの手紙をそのまま歌ったもの（八分音符・8小節）
  const SONG = [64, 0, 57, 0, 57, 0, 0, 0, 69, 0, 62, 0, 0, 0, 0, 0, 69, 74, 64, 0, 64, 0, 71, 0, 62, 0, 69, 0, 76, 0, 0, 0, 69, 74, 64, 0, 69, 0, 57, 0, 64, 0, 57, 0, 69, 0, 62, 0, 64, 0, 71, 0, 76, 0, 64, 0, 71, 0, 0, 0, 74, 0, 0, 0];
  const S16 = 60 / 70 / 4;
  let rnd = root.Art ? root.Art.rng(5) : Math.random, prev = 3;
  function pluck(m, t, v, br) { const f = hz(m); tone(f, t, 0.95, { v: v, type: 'triangle', bus: bgm, lp: 900 + 2200 * br, rev: 0.6 }); tone(f * 2.01, t, 0.22, { v: v * 0.3, bus: bgm, rev: 0.2 }); }
  function flute(m, t, d, v) {
    const f = hz(m + 12), o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), vb = ac.createOscillator(), vg = ac.createGain(); o.type = 'sine'; o2.type = 'triangle'; o.frequency.setValueAtTime(f * 0.985, t); o.frequency.setTargetAtTime(f, t, 0.02); o2.frequency.value = f; vb.frequency.value = 5; vg.gain.value = 7; vb.connect(vg); vg.connect(o.detune); vg.connect(o2.detune);
    g.gain.setValueAtTime(0.0001, t); g.gain.setTargetAtTime(v, t, 0.04); g.gain.setTargetAtTime(0.0001, t + d * 0.86, 0.09); const g2 = ac.createGain(); g2.gain.value = 0.35; o.connect(g); o2.connect(g2); g2.connect(g); g.connect(bgm); const r = ac.createGain(); r.gain.value = 0.8; g.connect(r); r.connect(rev); [o, o2, vb].forEach(x => { x.start(t); x.stop(t + d + 0.6); });
  }
  function pad(ns, t, d, v) { ns.forEach((m, i) => { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter(); o.type = 'triangle'; o.frequency.value = hz(m) * (1 + (i % 2 ? 0.002 : -0.002)); l.type = 'lowpass'; l.frequency.value = 620; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + d * 0.35); g.gain.linearRampToValueAtTime(0.0001, t + d * 1.12); o.connect(l); l.connect(g); g.connect(bgm); const r = ac.createGain(); r.gain.value = 0.5; g.connect(r); r.connect(rev); o.start(t); o.stop(t + d * 1.2); }); }
  function singer(sp, i, s16, t, ch) { // 歌いだしたものは、音楽に加わる
    const h = (sp.length * 7 + sp.charCodeAt(0) * 3) % 5, bar = s16 % 16;
    if (sp === 'bell') { if (bar === 0 || bar === 8) { const f = hz(ch[3] + 12); [1, 2.76, 5.4].forEach((k, j) => tone(f * k, t, 1.9 / (j + 1), { v: 0.075 / (j + 1), bus: bgm, rev: 0.7 })); } return; }
    if (sp === 'bird') { if (bar % 8 === 2 || bar % 8 === 3 || bar === 14) { const f = hz(ch[4] + 24 + (bar % 3) * 2); tone(f, t, 0.1, { v: 0.05, to: f * 1.3, bus: bgm }); } return; }
    if (sp === 'giant') { if (bar === 0) tone(hz(ch[0] - 12), t, 1.6, { v: 0.3, type: 'sawtooth', lp: 340, a: 0.12, bus: bgm }); return; }
    if (sp === 'rock' || sp === 'bread' || sp === 'peak' || sp === 'steps' || sp === 'cliff') { if (bar === 0 || bar === 6 || bar === 10) tone(hz(ch[1]), t, 0.3, { v: 0.17, to: hz(ch[1]) * 0.94, type: 'square', lp: 520, bus: bgm }); return; }
    if (h === 0 && bar % 4 === 2) tone(hz(ch[2 + ((s16 / 4) | 0) % 3] + 12), t, 0.2, { v: 0.09, type: 'square', lp: 1300, bus: bgm });
    if (h === 1 && bar % 8 === 4) tone(hz(ch[3]), t, 0.7, { v: 0.12, type: 'sawtooth', lp: 900, a: 0.07, bus: bgm });
    if (h === 2 && (bar === 4 || bar === 12 || bar === 14)) tone(hz(ch[4]), t, 0.28, { v: 0.1, type: 'triangle', bus: bgm });
    if (h === 3 && bar % 8 === 0) tone(hz(ch[4] + 12), t, 1.2, { v: 0.06, a: 0.05, bus: bgm });
    if (h === 4 && bar % 4 === 0) tone(hz(ch[2 + (bar / 4) % 3]), t, 0.34, { v: 0.1, type: 'sawtooth', lp: 1000, a: 0.03, bus: bgm });
  }
  function tick() {
    if (!ac || !st.theme || ac.state !== 'running') return; if (st.next < ac.currentTime - 0.4) st.next = ac.currentTime + 0.05;
    while (st.next < ac.currentTime + 0.22) {
      const th = TH[st.theme] || TH.morning, s = st.step, t = st.next, bar = Math.floor(s / 16) % 8, ch = CH[PROG[th.p][bar]], q = s % 16, pass = Math.floor(s / 128);
      if (q === 0) pad([ch[1], ch[2], ch[3]], t, S16 * 16, 0.05 * th.pad);
      if (th.bass && (q === 0 || q === 10)) tone(hz(ch[0]), t, 0.5, { v: 0.2, type: 'triangle', lp: 420, bus: bgm, rev: 0.1 });
      if (s % 2 === 0) { const strong = q % 8 === 0; if (rnd() < th.den * (strong ? 1.6 : q % 4 === 0 ? 1.1 : 0.62) * (pass % 3 === 2 ? 0.7 : 1)) { prev = Math.max(2, Math.min(5, prev + ((rnd() * 3) | 0) - 1)); pluck(ch[prev] + (rnd() < 0.3 ? 12 : 0), t + rnd() * 0.012, (strong ? 0.1 : 0.066), th.br); } }
      if (th.mel) { const i = Math.floor(s / 2) % 64, on = th.mel >= 1 || pass % 4 >= Math.round(4 - th.mel * 4); if (s % 2 === 0 && on && SONG[i]) { let l = 1; while (l < 6 && !SONG[(i + l) % 64]) l++; flute(SONG[i], t, S16 * 2 * l * 0.96, 0.07 * (0.6 + th.mel * 0.4)); } }
      if (th.drum) { if (q === 0 || q === 6 || q === 8) tone(104, t, 0.24, { v: 0.32 * th.drum, to: 60, bus: bgm, rev: 0.15 }); if (q === 4 || q === 12 || q === 14) noise(t, 0.06, { f: 2600, v: 0.09 * th.drum, bus: bgm }); if (th.drum >= 1 && q % 2 === 1) noise(t, 0.03, { f: 6000, v: 0.03, bus: bgm }); }
      st.singers.slice(0, 9).forEach((sp, i) => singer(sp, i, s, t, ch));
      st.step++; st.next += S16;
    }
  }
  root.Sound = { init, voice, play, st, vol, theme(n) { if (st.theme !== n) { st.theme = n; } }, setSingers(a) { st.singers = a; }, get ready() { return !!ac; } };
})(window);
