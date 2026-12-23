'use strict';
/* ほねおこし ― 音。すべてその場で合成する。骨の旋律は節ごとに決まっていて、転がる速さがそのまま演奏の速さになる。 */
(function (root) {
  const HO = root.HO, U = HO.U;
  const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
  /* 節ごとの旋律（1本＝1音）と、4音ごとの和音 [低音, 構成音…] */
  const SONG = HO.SONG = [
    { mel: [74, 78, 81, 78, 76, 78, 74, 69, 71, 74, 79, 78, 76, 73, 69, 73, 74, 78, 83, 81, 79, 78, 76, 81], ch: [[50, 62, 66, 69], [54, 62, 66, 69], [55, 62, 67, 71], [57, 61, 64, 69], [47, 62, 66, 71], [55, 62, 67, 71]] },
    { mel: [71, 74, 78, 74, 73, 76, 78, 81, 79, 78, 74, 71, 74, 76, 78, 74, 76, 79, 83, 79, 81, 78, 76, 73, 74, 78, 81, 86, 83, 81], ch: [[47, 62, 66, 71], [54, 61, 66, 69], [55, 62, 67, 71], [50, 62, 66, 69], [52, 64, 67, 71], [57, 61, 64, 69], [50, 62, 66, 69], [55, 62, 67, 71]] },
    { mel: [64, 71, 76, 71, 67, 74, 79, 74, 66, 74, 78, 81, 69, 73, 76, 81, 76, 79, 78, 76, 72, 76, 79, 84, 83, 81, 78], ch: [[52, 64, 67, 71], [55, 62, 67, 71], [50, 62, 66, 69], [57, 61, 64, 69], [52, 64, 67, 71], [48, 64, 67, 72], [50, 62, 66, 69]] },
    { mel: [79, 83, 86, 83, 81, 85, 88, 85, 78, 81, 85, 81, 83, 78, 74, 78, 79, 74, 71, 74, 78, 81, 86, 81, 85, 83, 81], ch: [[55, 62, 67, 71], [57, 61, 64, 69], [54, 61, 66, 69], [47, 62, 66, 71], [55, 62, 67, 71], [50, 62, 66, 69], [57, 61, 64, 69]] },
    { mel: [86, 81, 78, 81, 84, 79, 76, 79, 83, 79, 74, 79, 81, 85, 88, 90, 88], ch: [[50, 62, 66, 69], [48, 64, 67, 72], [55, 62, 67, 71], [57, 61, 64, 69], [57, 61, 64, 69]] },
    { mel: [71, 78, 83, 86, 79, 83, 86, 91, 90, 86, 81, 78, 81, 85, 88, 93, 90, 86, 83, 86, 88, 85, 81], ch: [[47, 62, 66, 71], [55, 62, 67, 71], [50, 62, 66, 69], [57, 61, 64, 69], [47, 62, 66, 71], [57, 61, 64, 69]] }
  ];
  const AMB = [ // 層ごとの、ゆっくりした伴奏
    { ch: [[50, 57, 62, 66], [55, 59, 62, 69], [47, 54, 62, 66], [57, 61, 64, 69]], sec: 9, bright: 900, plk: .55 },
    { ch: [[47, 54, 62, 66], [55, 62, 67, 71], [52, 59, 64, 67], [54, 57, 61, 66]], sec: 8, bright: 1000, plk: .6 },
    { ch: [[52, 59, 64, 67], [48, 55, 64, 67], [50, 57, 62, 66], [47, 54, 59, 62]], sec: 10, bright: 650, plk: .4 },
    { ch: [[55, 62, 66, 71], [57, 61, 64, 71], [54, 61, 66, 69], [47, 54, 61, 66]], sec: 9, bright: 1500, plk: .8 },
    { ch: [[50, 57, 64, 66], [48, 55, 62, 64], [55, 62, 69, 71], [57, 64, 69, 71]], sec: 11, bright: 1200, plk: .5 },
    { ch: [[47, 54, 59, 62], [55, 59, 62, 66], [52, 59, 64, 67], [54, 58, 61, 66]], sec: 8, bright: 620, plk: .45 },
    { ch: [[50, 57, 62, 69], [50, 55, 62, 67], [47, 54, 62, 66], [55, 59, 66, 69]], sec: 12, bright: 800, plk: .3 }
  ];
  class Audio {
    constructor() { this.ctx = null; this.vol = { music: .7, sfx: .8 }; this.layer = 0; this.mute = false; this.last = 0; this.gap = .16; this.comboT = 0; this.combo = 0; this.count = {}; }
    start(ctx) {
      if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
      const AC = root.AudioContext || root.webkitAudioContext; if (!AC && !ctx) return;
      const c = this.ctx = ctx || new AC(); this.master = c.createGain(); this.master.gain.value = this.mute ? 0 : .85;
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .22; this.master.connect(comp); comp.connect(c.destination);
      this.sfx = c.createGain(); this.sfx.gain.value = this.vol.sfx; this.sfx.connect(this.master); this.music = c.createGain(); this.music.gain.value = this.vol.music; this.music.connect(this.master); this.duck = c.createGain(); this.duck.connect(this.music);
      const len = 2.6 * c.sampleRate | 0, ir = c.createBuffer(2, len, c.sampleRate); const r = U.rng(5); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < len; i++) { const t = i / len; lp += ((r() * 2 - 1) - lp) * (.65 - .5 * t); d[i] = lp * Math.pow(1 - t, 2.8); } } this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .55; this.rev.connect(rg); rg.connect(this.master);
      const nl = c.sampleRate * 2, nb = this.noise = c.createBuffer(1, nl, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nl; i++) nd[i] = r() * 2 - 1;
      // 転がる音・風
      this.rollG = c.createGain(); this.rollG.gain.value = 0; this.rollF = c.createBiquadFilter(); this.rollF.type = 'bandpass'; this.rollF.frequency.value = 200; this.rollF.Q.value = .8; const n1 = c.createBufferSource(); n1.buffer = nb; n1.loop = true; n1.connect(this.rollF); this.rollF.connect(this.rollG); this.rollG.connect(this.sfx); n1.start();
      this.windG = c.createGain(); this.windG.gain.value = 0; this.windF = c.createBiquadFilter(); this.windF.type = 'bandpass'; this.windF.frequency.value = 500; this.windF.Q.value = 1.4; const n2 = c.createBufferSource(); n2.buffer = nb; n2.loop = true; n2.playbackRate.value = .7; n2.connect(this.windF); this.windF.connect(this.windG); this.windG.connect(this.sfx); n2.start();
      this.next = c.currentTime + .3; this.ci = 0; this.np = c.currentTime + 2;
    }
    set(k, v) { this.vol[k] = v; if (this.ctx) this[k === 'music' ? 'music' : 'sfx'].gain.setTargetAtTime(v, this.ctx.currentTime, .05); }
    setMute(m) { this.mute = m; if (this.ctx) this.master.gain.setTargetAtTime(m ? 0 : .85, this.ctx.currentTime, .05); }
    now() { return this.ctx.currentTime; }
    env(t, a, d, v, out, rev) { const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); g.connect(out || this.sfx); if (rev) { const s = this.ctx.createGain(); s.gain.value = rev; g.connect(s); s.connect(this.rev); } return g; }
    osc(type, f, t, d, g, det) { const o = this.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (det) o.detune.value = det; o.connect(g); o.start(t); o.stop(t + d + .05); return o; }
    nz(t, d, type, f, q, v, out, rev, f1) { const c = this.ctx, s = c.createBufferSource(); s.buffer = this.noise; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t + d); fl.Q.value = q; const g = this.env(t, .002, d, v, out, rev); s.connect(fl); fl.connect(g); s.start(t, Math.random() * 1.5); s.stop(t + d + .05); }
    pan(p, out) { if (!this.ctx.createStereoPanner) return out; const s = this.ctx.createStereoPanner(); s.pan.value = p; s.connect(out); return s; }

    /* ---- 楽器 ---- */
    marimba(m, v, t, out, rev) { const f = mf(m), d = U.clamp(1.25 - (m - 60) * .021, .32, 1.5); this.osc('sine', f, t, d, this.env(t, .003, d, v, out, rev === undefined ? .28 : rev)); this.osc('sine', f * 3.98, t, d * .28, this.env(t, .002, d * .26, v * .32, out)); this.osc('sine', f * 9.2, t, .06, this.env(t, .001, .05, v * .13, out)); this.nz(t, .018, 'bandpass', 1500 + f, 1.2, v * .28, out); }
    kalimba(m, v, t, out, rev) { const f = mf(m); this.osc('sine', f, t, 1.5, this.env(t, .004, 1.4, v, out, rev || .5)); this.osc('triangle', f * 2, t, .5, this.env(t, .002, .42, v * .22, out)); this.osc('sine', f * 5.4, t, .16, this.env(t, .001, .12, v * .10, out)); }
    bell(m, v, t, out, rev) { const f = mf(m);[[1, 1, 1.5], [2.01, .5, 1.0], [3.02, .26, .7], [5.43, .13, .35]].forEach((q) => this.osc('sine', f * q[0], t, q[2], this.env(t, .002, q[2], v * q[1], out, rev === undefined ? .4 : rev))); }
    flute(m, v, t, d, out) { const f = mf(m), c = this.ctx; const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .05); g.gain.setValueAtTime(v * .9, t + d * .7); g.gain.linearRampToValueAtTime(.0001, t + d + .12); g.connect(out); const s = c.createGain(); s.gain.value = .5; g.connect(s); s.connect(this.rev); const o = this.osc('sine', f, t, d + .2, g), o2c = c.createGain(); o2c.gain.value = .22; o2c.connect(g); const o2 = this.osc('triangle', f * 2, t, d + .2, o2c); const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .008, t + .25); l.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency); l.start(t); l.stop(t + d + .2); this.nz(t, .10, 'bandpass', f * 2, 2, v * .4, out); }
    cello(m, v, t, d, out) { const c = this.ctx, f = mf(m), fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = Math.min(1500, f * 5); fl.Q.value = .8; const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .09); g.gain.setValueAtTime(v * .85, t + d * .75); g.gain.linearRampToValueAtTime(.0001, t + d + .2); fl.connect(g); g.connect(out); const s = c.createGain(); s.gain.value = .35; g.connect(s); s.connect(this.rev); this.osc('sawtooth', f, t, d + .25, fl, -4); this.osc('sawtooth', f, t, d + .25, fl, 5); }
    drum(v, t, out, hi) { const o = this.osc('sine', hi ? 190 : 128, t, .3, this.env(t, .002, hi ? .16 : .28, v, out, .12)); o.frequency.exponentialRampToValueAtTime(hi ? 105 : 48, t + .11); this.nz(t, .03, 'lowpass', 900, .5, v * .4, out); }
    harp(m, v, t, out) { const f = mf(m); this.osc('triangle', f, t, 1.1, this.env(t, .003, 1.0, v, out, .5)); this.osc('sine', f * 2, t, .6, this.env(t, .002, .5, v * .35, out)); }
    shaker(v, t, out) { this.nz(t, .045, 'highpass', 6200, .6, v, out); }

    /* ---- 骨が鳴る ---- */
    note(sec, k, sp, pals, first, chain) {
      if (!this.ctx) return; const t = this.now(), S = SONG[sec]; const kk = U.clamp(k < 0 ? 0 : k, 0, S.mel.length - 1);
      const g = t - this.last; if (g < .6) this.gap = U.clamp(this.gap * .6 + g * .4, .07, .4); else this.gap = .17; this.last = t; const v = U.clamp(.15 + sp / 3400, .15, .36); const out = this.sfx; const m = S.mel[kk], ch = S.ch[Math.min(S.ch.length - 1, kk >> 2)], bar = kk % 4 === 0;
      this.marimba(m, v, t, this.pan(U.clamp((kk % 8 - 3.5) * .06, -.3, .3), out)); if (first) this.bell(m + 12, v * .20, t, out); if (kk % 2 === 0) this.marimba(m - 12, v * .42, t, out, .1);
      if (bar) this.marimba(ch[0], v * .7, t, out, .2); const span = this.gap * 4;
      if (pals[1] === 2) this.shaker(v * (kk % 2 ? .22 : .40), t, this.pan(.35, out));
      if (pals[2] === 2 && bar) { const top = ch[1 + ((kk >> 2) % 3)] + 12; this.flute(top, v * .34, t, U.clamp(span * .92, .25, 1.4), this.pan(-.3, out)); }
      if (pals[3] === 2) { if (bar) this.drum(v * 1.15, t, out); else if (kk % 4 === 2) this.drum(v * .5, t, out, true); }
      if (pals[4] === 2 && bar) this.cello(ch[0], v * .30, t, U.clamp(span, .3, 1.5), this.pan(.18, out));
      if (pals[5] === 2 && bar) [1, 2, 3, 1].forEach((q, i) => this.harp(ch[q] + (i === 3 ? 24 : 12), v * .30, t + i * Math.min(.045, this.gap * .25), this.pan(-.12, out)));
    }
    chord(ns, t, v, d) { ns.forEach((m, i) => { this.cello(m, v * .5, t + i * .02, d, this.sfx); this.bell(m + 12, v * .30, t + i * .045, this.sfx, .6); }); }

    /* ---- 出来事の音 ---- */
    on(e, sim) {
      if (!this.ctx) return; const t = this.now(), s = this.sfx, r = Math.random; const P = sim.palSt;
      switch (e.t) {
        case 'bite': { const h = [1, 1.1, 1.7, 1.6, 1.25, 1.35, 1][e.layer] || 1; const p = .88 + r() * .26; this.nz(t, .085, 'bandpass', 560 * h * p, .9, .42, s); this.nz(t, .035, 'highpass', 2600 * h, .4, .13, s); const o = this.osc('sine', 150 * p, t, .09, this.env(t, .002, .075, .30, s)); o.frequency.exponentialRampToValueAtTime(62, t + .07); break; }
        case 'swing': this.nz(t, .09, 'bandpass', 900, 1.2, .045, s, 0, 420); break;
        case 'clang': this.bell(88 + (r() * 3 | 0), .07, t, s, .2); this.nz(t, .04, 'highpass', 3200, 1, .14, s); break;
        case 'crumble': this.nz(t, .5, 'lowpass', 900, .5, .38, s, .2, 160); for (let i = 0; i < 6; i++) this.nz(t + .04 + r() * .3, .05, 'bandpass', 400 + r() * 900, 1.4, .16, s); this.kalimba(74, .10, t + .08, s); this.kalimba(81, .10, t + .16, s); break;
        case 'expose': { if (e.miss) { this.nz(t, .12, 'bandpass', 700, 1, .2, s); break; } const m = SONG[e.sec].mel[Math.max(0, e.k)]; if (!e.rolling) { this.marimba(m, .15, t + .02, s, .4); this.nz(t, .10, 'lowpass', 1300, .6, .30, s); const o = this.osc('sine', 320, t, .1, this.env(t, .002, .07, .2, s)); o.frequency.exponentialRampToValueAtTime(700, t + .06); } break; }
        case 'note': this.note(e.sec, e.k, e.v, P, e.first, e.chain); break;
        case 'amber': { if (t - this.comboT > 1.3) this.combo = 0; this.comboT = t; const sc = [81, 83, 86, 88, 90, 93, 95, 98]; this.bell(sc[Math.min(7, this.combo++)], e.big ? .13 : .085, t, s, .35); if (e.big) this.bell(74, .10, t + .05, s); break; }
        case 'level': [74, 78, 81, 86, 90].forEach((m, i) => this.bell(m, .13, t + i * .07, s)); break;
        case 'palout': this.nz(t, .6, 'lowpass', 1600, .5, .4, s, .2, 240); for (let i = 0; i < 9; i++) this.marimba(60 + i * 3, .07 + i * .008, t + .25 + i * .125 - i * i * .003, s); break;
        case 'pal': this.jingle(e.i, t); break;
        case 'loose': this.nz(t, .16, 'lowpass', 1300, .6, .3, s); [76, 83, 88].forEach((m, i) => this.kalimba(m, .15, t + i * .08, s)); this.nz(t + .1, 1.3, 'bandpass', 500, 2, .10, s, .2, 2200); break;
        case 'find': this.nz(t, .14, 'lowpass', 1300, .6, .26, s); [69, 74, 78, 81, 86].forEach((m, i) => { this.kalimba(m, .15 - i * .012, t + .04 + i * .085, s, .7); }); this.bell(90, .08, t + .5, s, .7); break;
        case 'placed': this.drum(.5, t, s); this.marimba(62, .3, t, s); this.marimba(74, .28, t + .07, s); this.bell(86, .12, t + .14, s); break;
        case 'rockhit': { const o = this.osc('sine', 120, t, .3, this.env(t, .002, .26, .6, s, .15)); o.frequency.exponentialRampToValueAtTime(46, t + .16); this.nz(t, .09, 'bandpass', 420, 1, .4, s); this.bell(57, .05, t, s); break; }
        case 'rockbreak': { const o = this.osc('sine', 150, t, .6, this.env(t, .002, .55, .8, s, .3)); o.frequency.exponentialRampToValueAtTime(34, t + .4); this.nz(t, .55, 'lowpass', 3400, .4, .55, s, .3, 180); for (let i = 0; i < 9; i++) this.nz(t + .05 + r() * .4, .06, 'bandpass', 500 + r() * 1500, 2, .16, s); if (e.kind === 'geode') [81, 86, 90, 93].forEach((m, i) => this.bell(m, .10, t + .1 + i * .06, s)); break; }
        case 'crystal': { const sc = [74, 78, 81, 83, 86, 90, 93, 95, 98, 102]; const m = sc[Math.min(sc.length - 1, e.step)]; this.bell(m, .13, t, this.pan((r() - .5) * .6, s), .55); this.nz(t, .12, 'highpass', 5200, .6, .10, s, .2); break; }
        case 'fuse': if (e.fuse > .1) this.nz(t, e.fuse, 'highpass', 3600, 1, .12, s, 0, 7000); break;
        case 'blast': { const o = this.osc('sine', 130, t, .7, this.env(t, .002, .6, .85, s, .25)); o.frequency.exponentialRampToValueAtTime(28, t + .45); this.nz(t, .6, 'lowpass', 2600, .4, .6, s, .3, 120); break; }
        case 'gatehit': this.gong(45, .30, t); break;
        case 'gongsoft': this.gong(50, .2, t); break;
        case 'wake': { this.gong(38, .55, t); this.nz(t, 1.8, 'lowpass', 1800, .4, .6, s, .4, 60); this.nz(t + .3, 2.6, 'bandpass', 300, 1.2, .16, s, .4, 1500); const K = [[50, 57, 62, 66, 69], [55, 59, 62, 67, 74], [52, 59, 64, 67, 71], [57, 61, 64, 69, 73], [48, 55, 64, 67, 72], [50, 57, 62, 66, 74]][e.sec]; this.chord(K, t + .05, .22, 2.6); break; }
        case 'breath': [74, 78, 81, 86, 90, 93, 98].forEach((m, i) => this.bell(m, .10, t + .1 + i * .05, s, .6)); break;
        case 'curl': this.marimba(62, .14, t, s); this.marimba(69, .14, t + .05, s); break;
        case 'uncurl': this.marimba(69, .10, t, s); this.marimba(62, .10, t + .05, s); break;
        case 'nocurl': this.marimba(50, .12, t, s); break;
        case 'jump': case 'hop': { const o = this.osc('sine', 240, t, .14, this.env(t, .004, .11, .13, s)); o.frequency.exponentialRampToValueAtTime(520, t + .1); break; }
        case 'land': { const v = U.clamp(e.v / 1500, .05, .4); const o = this.osc('sine', 110, t, .14, this.env(t, .002, .12, v, s)); o.frequency.exponentialRampToValueAtTime(50, t + .09); this.nz(t, .07, 'lowpass', 700, .5, v * .8, s); if (e.bone) this.marimba(57, v * .5, t, s); break; }
        case 'plow': if (t - (this.count.pl || 0) > .05) { this.count.pl = t; this.nz(t, .08, 'lowpass', 1100, .6, .20, s); } break;
        case 'warp': case 'carry': this.nz(t, .45, 'bandpass', 500, 1.6, .22, s, .3, 2600); [81, 86, 93].forEach((m, i) => this.kalimba(m, .08, t + .12 + i * .05, s)); break;
        case 'spark': { if (t - (this.spT || 0) > .7) this.spN = 0; this.spT = t; const sc = [81, 83, 86, 88, 90, 93, 95, 98]; this.bell(sc[Math.min(7, this.spN++)], .11, t, s, .5); break; }
        case 'accent': { const S = SONG[e.sec], kk = U.clamp(e.k < 0 ? 0 : e.k, 0, S.mel.length - 1), ch = S.ch[Math.min(S.ch.length - 1, kk >> 2)]; this.drum(.42, t, s); ch.slice(1).forEach((m, i) => { this.marimba(m + 12, .17, t + i * .022, s, .4); this.bell(m + 24, .045, t + i * .022, s, .6); }); this.marimba(ch[0], .24, t, s, .3); break; }
        case 'ui': this.marimba(74, .12, t, s, .1); break;
        case 'ripple': this.kalimba(86, .035, t, s, .9); this.kalimba(81, .03, t + .28, s, .9); break;
      }
    }
    gong(m, v, t) { const f = mf(m);[[1, 1, 3.6], [1.48, .5, 2.6], [2.02, .5, 2.2], [2.74, .3, 1.6], [4.1, .18, .9]].forEach((q) => this.osc('sine', f * q[0], t, q[2], this.env(t, .004, q[2], v * q[1] * .6, this.sfx, .5))); this.nz(t, .2, 'lowpass', 700, .6, v * .5, this.sfx); }
    jingle(i, t) { const s = this.sfx, ph = [74, 78, 81, 86]; if (i === 0) ph.forEach((m, j) => this.marimba(m, .26, t + j * .11, s)); if (i === 1) { for (let j = 0; j < 9; j++) this.shaker(j % 3 ? .12 : .26, t + j * .09, s); [74, 81, 86].forEach((m, j) => this.marimba(m, .18, t + j * .27, s)); } if (i === 2) [81, 86, 83, 90].forEach((m, j) => this.flute(m, .15, t + j * .2, j === 3 ? .7 : .18, s)); if (i === 3) { [0, .2, .3, .5, .6, .7].forEach((q, j) => this.drum(.55, t + q, s, j % 2 === 1)); this.marimba(62, .2, t + .8, s); this.drum(.7, t + .8, s); } if (i === 4) [50, 57, 62].forEach((m, j) => this.cello(m, .14, t + j * .34, j === 2 ? 1.2 : .36, s)); if (i === 5) [62, 66, 69, 74, 78, 81, 86, 90].forEach((m, j) => this.harp(m, .16, t + j * .06, s)); }

    /* 結末：六つの節の旋律を、ひとつづきに */
    fin() {
      if (!this.ctx) return; let t = this.now() + .1; const s = this.sfx, st = .19; this.last = t + 24;
      const seq = [[0, 0, 16], [1, 16, 8], [3, 0, 12], [5, 0, 20]]; for (const [k, a, n] of seq) for (let i = 0; i < n; i++) { const S = SONG[k], m = S.mel[a + i], ch = S.ch[Math.min(S.ch.length - 1, (a + i) >> 2)]; const v = .13 + .06 * (t - this.now()) / 11; this.marimba(m, v, t, s); if (i % 2 === 0) this.marimba(m - 12, v * .5, t, s, .1); if (i % 4 === 0) { this.cello(ch[0], .11, t, st * 4, s); this.flute(ch[2] + 12, .055, t, st * 3.6, s); this.drum(.22, t, s); [1, 2, 3].forEach((q, j) => this.harp(ch[q] + 12, .06, t + j * .05, s)); } this.shaker(i % 2 ? .03 : .055, t, s); t += st; }
      this.chord([50, 57, 62, 66, 69], t, .26, 4.5); [74, 78, 81, 86, 90, 93, 98].forEach((m, i) => this.bell(m, .10, t + i * .09, s, .7)); this.gong(38, .4, t);
    }

    /* ---- 流れつづける音 ---- */
    tick(sim, view, playing) {
      const c = this.ctx; if (!c) return; const t = c.currentTime, p = sim.p; const rolling = p.ball && playing; const on = rolling && p.ground; const rail = !!p.onRail;
      this.rollG.gain.setTargetAtTime(on ? U.clamp(p.spd / 900, 0, 1) * (rail ? .07 : .20) : 0, t, .05); this.rollF.frequency.setTargetAtTime((rail ? 420 : 150) + p.spd * (rail ? .8 : .35), t, .05);
      const air = playing && (p.glide || p.wind) ? .16 : rolling ? U.clamp((p.spd - 420) / 900, 0, 1) * .15 : 0; this.windG.gain.setTargetAtTime(air + (playing ? view.wind * .012 : 0), t, .12); this.windF.frequency.setTargetAtTime(420 + p.spd * .7 + (p.wind ? 300 : 0), t, .1);
      const near = t - this.last < .5; this.duck.gain.setTargetAtTime(near ? .12 : .75, t, near ? .12 : 1.2); this.ambient(t);
    }
    ambient(t) {
      const L = AMB[U.clamp(this.layer, 0, 6)]; if (this.silent) return; if (t < this.next - .25) { this.pluck(t, L); return; } if (this.next < t) this.next = t + .05; const T0 = this.next, ch = L.ch[this.ci % L.ch.length]; this.cur = ch; this.ci++; const d = L.sec; this.next = T0 + d; const c = this.ctx;
      ch.forEach((m, i) => { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(L.bright * .4, T0); f.frequency.linearRampToValueAtTime(L.bright, T0 + d * .45); f.frequency.linearRampToValueAtTime(L.bright * .4, T0 + d + 1); const g = c.createGain(); const v = i === 0 ? .055 : .036; g.gain.setValueAtTime(.0001, T0); g.gain.linearRampToValueAtTime(v, T0 + 2.2); g.gain.setValueAtTime(v, T0 + d - 1); g.gain.linearRampToValueAtTime(.0001, T0 + d + 2.2); f.connect(g); g.connect(this.duck); const s = c.createGain(); s.gain.value = .5; g.connect(s); s.connect(this.rev); this.osc('triangle', mf(m), T0, d + 2.3, f, -5); this.osc(i ? 'sine' : 'triangle', mf(m), T0, d + 2.3, f, 6); });
    }
    pluck(t, L) { // その層の骨の旋律を、かけらにして、ぽつぽつと
      if (t < this.np || !this.cur) return; const S = SONG[Math.min(5, this.layer)]; const T0 = t + .05; if (Math.random() < L.plk) { const a = ((Math.random() * (S.mel.length - 5)) | 0) & ~3, n = 3 + (Math.random() * 3 | 0), st = [.42, .5, .62][(Math.random() * 3) | 0]; for (let i = 0; i < n; i++) this.kalimba(S.mel[a + i] - 12, .045 * (1 - i * .08), T0 + i * st, this.duck, .7); this.np = T0 + n * st + 2 + Math.random() * 4; } else { const m = this.cur[1 + (Math.random() * 3 | 0)] + 12; this.kalimba(m, .04, T0, this.duck, .9); this.np = T0 + 1.6 + Math.random() * 2.5; } }
  }
  HO.Audio = Audio;
})(typeof window !== 'undefined' ? window : globalThis);
