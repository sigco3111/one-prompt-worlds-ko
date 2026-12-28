/* 音。すべてその場で合成する（琴に似た撥弦、拍子木、太鼓、笛、灯の音）。
 * 音声ファイルは使わない。 */
(function (root) {
  'use strict';
  const Sound = {};
  let ac = null, master, bgmBus, seBus, revSend, timer = 0, song = null, step = 0, nextT = 0, tension = 0, vol = { bgm: .7, se: .8 };
  const bufs = {};
  /* 音階（半音）。場面ごとに調子を変える */
  const SONGS = {
    title: { root: 146.8, sc: [0, 2, 5, 7, 9], bpm: 66, motif: [[4, 0], [3, 2], [2, 4], [4, 7], [5, 8], [3, 10], [2, 12]], alt: [[2, 0], [3, 3], [5, 6], [4, 8], [2, 11], [1, 13]], flute: .5, drone: .5 },
    town: { root: 146.8, sc: [0, 2, 5, 7, 9], bpm: 72, motif: [[2, 0], [4, 3], [5, 4], [4, 8], [3, 10], [2, 12]], alt: [[0, 0], [2, 2], [3, 4], [5, 8], [4, 11], [2, 14]], flute: .35, drone: .4 },
    toro: { root: 164.8, sc: [0, 2, 5, 7, 9], bpm: 92, motif: [[0, 0], [2, 2], [3, 3], [4, 4], [3, 6], [2, 8], [3, 10], [0, 12]], alt: [[5, 0], [4, 2], [3, 4], [4, 6], [2, 8], [3, 11], [2, 12]], flute: .15, drone: .3, perc: .4 },
    osumi: { root: 155.6, sc: [0, 1, 5, 7, 8], bpm: 78, motif: [[4, 0], [5, 3], [4, 4], [2, 6], [1, 8], [2, 11], [0, 12]], alt: [[2, 0], [4, 2], [7, 4], [6, 7], [5, 8], [4, 12]], flute: .4, drone: .45, perc: .15 },
    tetsu: { root: 130.8, sc: [0, 3, 5, 6, 7, 10], bpm: 104, motif: [[0, 0], [0, 2], [3, 3], [2, 5], [0, 6], [4, 8], [3, 10], [2, 11], [0, 12]], alt: [[5, 0], [4, 1], [5, 3], [3, 4], [2, 8], [0, 9], [2, 11], [0, 14]], flute: .1, drone: .4, perc: .8 },
    ookage: { root: 110, sc: [0, 1, 5, 6, 10], bpm: 58, motif: [[0, 0], [2, 6], [3, 8], [1, 13]], alt: [[5, 0], [3, 5], [2, 8], [0, 14]], flute: .5, drone: 1, perc: .5 },
    dawn: { root: 174.6, sc: [0, 2, 4, 7, 9], bpm: 70, motif: [[0, 0], [2, 2], [4, 4], [5, 8], [4, 10], [3, 12], [4, 14]], alt: [[5, 0], [7, 4], [6, 6], [5, 8], [3, 10], [4, 12]], flute: .6, drone: .5 }
  };
  function build(ctx) {
    ac = ctx; master = ac.createDynamicsCompressor(); master.threshold.value = -14; master.ratio.value = 5; const out = ac.createGain(); out.gain.value = 1.25; master.connect(out); out.connect(ac.destination);
    bgmBus = ac.createGain(); seBus = ac.createGain(); bgmBus.gain.value = vol.bgm * .5; seBus.gain.value = vol.se; bgmBus.connect(master); seBus.connect(master);
    const len = ac.sampleRate * 1.9, ir = ac.createBuffer(2, len, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < len; i++) { lp += ((Math.random() * 2 - 1) - lp) * .35; d[i] = lp * Math.pow(1 - i / len, 2.6); } }
    const cv = ac.createConvolver(); cv.buffer = ir; revSend = ac.createGain(); revSend.gain.value = .5; revSend.connect(cv); cv.connect(master);
    for (const k in bufs) delete bufs[k];
  }
  function noise() { if (bufs.noise) return bufs.noise; const b = ac.createBuffer(1, ac.sampleRate * 1.5, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return (bufs.noise = b); }
  function string(f, dark) { /* 弦をはじく音（遅延と平均の繰り返し） */
    const k = 's' + Math.round(f * 4) + (dark ? 'd' : ''); if (bufs[k]) return bufs[k];
    const sr = ac.sampleRate, n = Math.floor(sr * 2.2), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0), p = Math.max(2, Math.round(sr / f)), r = new Float32Array(p); let lp = 0;
    for (let i = 0; i < p; i++) { lp += ((Math.random() * 2 - 1) - lp) * (dark ? .3 : .62); r[i] = lp; } let j = 0, pk = 0; for (let i = 0; i < n; i++) { const a = r[j], c = r[(j + 1) % p]; d[i] = a; r[j] = (a * .52 + c * .48) * (dark ? .9945 : .9965); j = (j + 1) % p; pk = Math.max(pk, Math.abs(a)); }
    for (let i = 0; i < n; i++) d[i] = d[i] / pk * Math.min(1, (n - i) / 4000); return (bufs[k] = b);
  }
  function play(buf, t, g, bus, o) { o = o || {}; const s = ac.createBufferSource(), a = ac.createGain(); s.buffer = buf; s.playbackRate.value = o.rate || 1; a.gain.setValueAtTime(g, t); if (o.dur) { a.gain.setValueAtTime(g, t + o.dur * .3); a.gain.exponentialRampToValueAtTime(.0008, t + o.dur); } let n = s; if (o.type) { const f = ac.createBiquadFilter(); f.type = o.type; f.frequency.setValueAtTime(o.f0, t); if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t + o.dur); f.Q.value = o.q || 1; s.connect(f); n = f; } n.connect(a); a.connect(bus); if (o.rev) { const r = ac.createGain(); r.gain.value = o.rev; a.connect(r); r.connect(revSend); } s.start(t, o.off || 0); s.stop(t + (o.dur || 2.2)); }
  function tone(f, t, d, g, bus, o) { o = o || {}; const s = ac.createOscillator(), a = ac.createGain(); s.type = o.w || 'sine'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + d * (o.sw || 1)); a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + (o.at || .004)); a.gain.exponentialRampToValueAtTime(.0006, t + d); s.connect(a); a.connect(bus); if (o.rev) { const r = ac.createGain(); r.gain.value = o.rev; a.connect(r); r.connect(revSend); } if (o.vib) { const l = ac.createOscillator(), m = ac.createGain(); l.frequency.value = 5.1; m.gain.setValueAtTime(0, t); m.gain.linearRampToValueAtTime(f * .009, t + d * .5); l.connect(m); m.connect(s.frequency); l.start(t); l.stop(t + d); } s.start(t); s.stop(t + d + .05); }
  const koto = (f, t, g, bus, dark) => play(string(f, dark), t, g, bus, { rev: .35 });
  const wood = (t, g, p) => { p = p || 1; tone(1480 * p, t, .09, g, seBus, { w: 'triangle', rev: .5 }); tone(2370 * p, t, .05, g * .5, seBus, { rev: .3 }); play(noise(), t, g * .5, seBus, { dur: .03, type: 'bandpass', f0: 2600 * p, q: 2 }); };
  const drum = (t, g, bus, p) => { p = p || 1; tone(128 * p, t, .55, g, bus, { to: 52 * p, sw: .3, rev: .3 }); play(noise(), t, g * .28, bus, { dur: .09, type: 'lowpass', f0: 900 }); };
  const flute = (f, t, d, g) => { tone(f, t, d, g, bgmBus, { w: 'sine', at: d * .28, vib: 1, rev: .8 }); tone(f * 2, t, d, g * .16, bgmBus, { at: d * .3, vib: 1, rev: .6 }); play(noise(), t, g * .1, bgmBus, { dur: d * .8, type: 'bandpass', f0: f * 2, q: 3 }); };
  const deg = (s, d, oct) => { const n = s.sc.length, o = Math.floor(d / n); return s.root * Math.pow(2, (s.sc[((d % n) + n) % n] + 12 * (o + (oct || 0))) / 12); };

  function bar16(s, i, t, sp) { /* 十六分ひとつぶん。A A' B A の四小節で一巡 */
    const b = Math.floor(i / 16) % 8, q = i % 16, use = b % 4 === 2 ? s.alt : s.motif, rest = b === 7;
    if (!rest) for (const [d, at] of use) if (at === q) { const o = b % 4 === 1 && at >= 8 ? 1 : 0; koto(deg(s, d + o, 1), t + Math.random() * .012, .34, bgmBus); if (at % 8 === 0) koto(deg(s, d, 0), t + .02, .2, bgmBus, true); }
    if (q === 0) { koto(deg(s, b % 4 === 2 ? 3 : 0, 0), t, .36, bgmBus, true); if (b % 2 === 0) { tone(s.root / 2, t, sp * 34, .05 * s.drone, bgmBus, { w: 'triangle', at: sp * 6, rev: .3 }); tone(s.root * .75, t, sp * 34, .03 * s.drone, bgmBus, { at: sp * 8, rev: .3 }); } }
    if (q === 8 && (b % 2 === 1 || tension > 0)) koto(deg(s, b % 4 === 3 ? 1 : 2, 0), t, .24, bgmBus, true);
    if (s.flute && (b === 3 || b === 6) && q === 0) { const ds = b === 3 ? [4, 3, 2] : [2, 4, 5]; ds.forEach((d, k) => flute(deg(s, d, 1), t + k * sp * 5, sp * (k === 2 ? 7 : 5.4), .1 * s.flute)); }
    if (s.perc && (q === 0 || q === 10 || (tension > 0 && q === 6))) drum(t, .2 * s.perc, bgmBus, q === 0 ? 1 : 1.4);
    if (tension > 0 && q % 4 === 0) drum(t, .1 * tension, bgmBus, 1.1); if (tension > 1 && q % 4 === 2) drum(t, .09, bgmBus, 1.7);
  }
  function tick() { if (!song || !ac) return; const s = SONGS[song], sp = 60 / s.bpm / 4; if (nextT < ac.currentTime) nextT = ac.currentTime + .06; while (nextT < ac.currentTime + .28) { bar16(s, step, nextT, sp); step++; nextT += sp; } }

  Sound.unlock = () => { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; build(new C()); timer = setInterval(tick, 90); } if (ac.state === 'suspended') ac.resume(); };
  Sound.bgm = n => { if (song === n) return; song = n; step = 0; if (ac) { nextT = ac.currentTime + .25; } };
  Sound.tension = n => { tension = n; };
  Sound.volume = (b, s) => { vol = { bgm: b, se: s }; if (ac) { bgmBus.gain.setTargetAtTime(b * .5, ac.currentTime, .05); seBus.gain.setTargetAtTime(s, ac.currentTime, .02); } };
  Sound.hush = on => { if (ac) on ? ac.suspend() : ac.resume(); };
  const SE = {
    hover: t => tone(1240, t, .05, .06, seBus), card: t => { play(noise(), t, .16, seBus, { dur: .09, type: 'bandpass', f0: 2400, f1: 900, q: 1.2 }); tone(330, t, .08, .06, seBus, { w: 'triangle' }); },
    set: t => { wood(t, .16, .62); play(noise(), t, .1, seBus, { dur: .16, type: 'bandpass', f0: 1300, f1: 500, q: 1 }); },
    lamp: t => { play(noise(), t, .24, seBus, { dur: .5, type: 'bandpass', f0: 260, f1: 1500, q: .9 }); tone(196, t, .5, .13, seBus, { to: 392, w: 'triangle', at: .1, rev: .4 }); koto(392, t + .16, .2, seBus); koto(587, t + .24, .2, seBus); },
    lamp2: t => { SE.lamp(t); drum(t, .5, seBus); koto(784, t + .32, .22, seBus); }, foe: t => { play(noise(), t, .2, seBus, { dur: .45, type: 'bandpass', f0: 200, f1: 900, q: .9 }); drum(t, .42, seBus, .9); koto(233, t + .1, .2, seBus, true); },
    stay: t => { koto(293, t, .18, seBus, true); }, fold: t => { play(noise(), t, .2, seBus, { dur: .4, type: 'lowpass', f0: 1600, f1: 220 }); tone(220, t, .35, .08, seBus, { to: 146, w: 'triangle' }); },
    clap: t => { wood(t, .34); wood(t + .22, .3, 1.02); wood(t + .36, .26, 1.03); wood(t + .46, .22, 1.04); }, reveal: t => { wood(t, .42); play(noise(), t, .2, seBus, { dur: .25, type: 'highpass', f0: 1200 }); drum(t, .42, seBus); },
    show: t => { play(noise(), t, .2, seBus, { dur: .5, type: 'bandpass', f0: 2600, f1: 500, q: .8 }); [440, 554, 659].forEach((f, i) => koto(f, t + i * .07, .22, seBus)); }, hide: t => { play(noise(), t, .24, seBus, { dur: .5, type: 'lowpass', f0: 700, f1: 160 }); koto(174, t + .05, .22, seBus, true); },
    lose: t => { koto(220, t, .2, seBus, true); koto(207, t + .14, .2, seBus, true); drum(t, .24, seBus, .8); }, note: t => { play(noise(), t, .07, seBus, { dur: .12, type: 'bandpass', f0: 3400, q: 2 }); koto(523, t + .04, .12, seBus); },
    page: t => play(noise(), t, .1, seBus, { dur: .16, type: 'bandpass', f0: 1900, f1: 3000, q: 1 }), talk: t => tone(420 + Math.random() * 60, t, .05, .09, seBus, { w: 'triangle' }),
    bite: t => { drum(t, .6, seBus); [392, 587, 784, 1175].forEach((f, i) => koto(f, t + .05 + i * .055, .28, seBus)); wood(t, .3); }, big: t => { drum(t, .7, seBus); drum(t + .16, .5, seBus, 1.2); [293, 440, 587, 880, 1175].forEach((f, i) => koto(f, t + i * .05, .26, seBus)); },
    win: t => [293, 392, 440, 587, 659, 880].forEach((f, i) => { koto(f, t + i * .13, .28, seBus); if (i > 3) tone(f * 2, t + i * .13, .9, .05, seBus, { rev: .8 }); }), town: t => [587, 659, 880, 987, 1175, 1318].forEach((f, i) => tone(f, t + i * .16, 1.1, .07, seBus, { rev: .9, w: 'sine' }))
  };
  Sound.se = (n, p) => { if (!ac || !vol.se) return; const t = ac.currentTime + .005; if (n === 'plink') { const f = 587 * Math.pow(2, [0, 2, 5, 7, 9, 12, 14, 17, 19, 21, 24, 26][Math.min(11, p || 0)] / 12); tone(f, t, .7, .13, seBus, { rev: .7 }); tone(f * 2.01, t, .3, .05, seBus); return; } if (n === 'plunk') { const f = 392 * Math.pow(2, -(p || 0) * 2 / 12); tone(f, t, .4, .1, seBus, { w: 'triangle', rev: .3 }); return; } if (SE[n]) SE[n](t); };
  /* 検査用：実時間を待たずに書き出して、音量や割れを数値で調べる */
  Sound.render = async (name, sec, isSE) => { const keep = [ac, master, bgmBus, seBus, revSend, song, step, tension], C = new OfflineAudioContext(2, 44100 * sec, 44100); build(C); if (isSE) SE[name](.02); else { const s = SONGS[name], sp = 60 / s.bpm / 4; tension = 1; for (let i = 0, t = .05; t < sec; i++, t += sp) bar16(s, i, t, sp); } const b = await C.startRendering(); [ac, master, bgmBus, seBus, revSend, song, step, tension] = keep; for (const k in bufs) delete bufs[k]; const d = b.getChannelData(0); let pk = 0, sq = 0; for (const x of d) { pk = Math.max(pk, Math.abs(x)); sq += x * x; } return { peak: +pk.toFixed(3), rms: +Math.sqrt(sq / d.length).toFixed(4) }; };
  Sound.names = { songs: Object.keys(SONGS), se: Object.keys(SE) };
  root.Sound = Sound;
})(window);
