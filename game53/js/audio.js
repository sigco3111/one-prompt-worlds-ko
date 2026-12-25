/* 夜光図譜 — 音。すべてその場で合成する（外部の音源は使わない） */
(function (root) {
  'use strict';
  const YZ = root.YZ = root.YZ || {};
  const U = YZ.U;
  const F = m => 440 * Math.pow(2, (m - 69) / 12);
  const BPM = 76, BEAT = 60 / BPM, BAR = BEAT * 4;
  const MAJ = [0, 2, 4, 5, 7, 9, 11], LYD = [0, 2, 4, 6, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], PM = [0, 2, 4, 7, 9], PN = [0, 3, 5, 7, 10];

  /* 海ごとの調と和音（2小節ごとに移る） */
  const SEA = [
    { root: 62, scale: MAJ, pent: PM, ch: [[50, 57, 62, 66, 69], [47, 54, 57, 62, 66], [43, 50, 59, 62, 66], [45, 52, 57, 62, 64]], cut: 1250 },
    { root: 67, scale: LYD, pent: PM, ch: [[43, 50, 55, 59, 66], [43, 52, 57, 61, 64], [40, 52, 55, 59, 62], [42, 50, 57, 62, 66]], cut: 1050 },
    { root: 59, scale: MIN, pent: PN, ch: [[47, 54, 59, 62, 66], [43, 50, 55, 59, 66], [40, 52, 55, 62, 67], [42, 49, 54, 59, 61]], cut: 860 },
    { root: 62, scale: MIN, pent: PN, ch: [[38, 50, 57, 60, 65], [34, 46, 53, 58, 62], [43, 50, 55, 58, 65], [33, 45, 52, 57, 62]], cut: 640 }
  ];
  /* ともしの主題（音階の何番目か, 拍）。どの海でも、その海の音階で歌われる */
  const THEME = [[[-3, 1.5], [-2, .5], [0, 2]], [[1, 1.5], [0, .5], [-2, 2]], [[-3, 1.5], [-2, .5], [2, 2]], [[1, 4]], [[3, 1.5], [2, .5], [0, 2]], [[1, 1.5], [2, .5], [-2, 2]], [[-3, 1], [0, 1], [1, 1], [2, 1]], [[0, 4]]];
  const RISE = [[38, 50, 57, 62, 65], [34, 46, 58, 62, 65], [41, 53, 57, 60, 65], [36, 48, 55, 60, 64], [43, 50, 58, 62, 67], [45, 52, 57, 62, 64], [45, 52, 57, 61, 64]];
  const SKYC = [[50, 57, 62, 66, 69, 74], [47, 54, 59, 62, 66, 74], [43, 50, 59, 62, 67, 71], [45, 52, 57, 61, 64, 69]];

  /* 生きものごとの音色：ratio, index, 減衰, 音の高さ(オクターブ), 大きさ */
  const TONE = {
    lily: [2, 1.4, .9, 0, .17], coral: [3, .9, .55, 0, .15], anem: [1, 1.1, .7, 0, .15], fan: [1.5, 1.2, 1.2, 0, .14], pen: [4, .7, .6, 0, .13],
    kelp: [3.01, 1.6, .5, 0, .15], comb: [5.02, .8, 1.3, 1, .11], nocti: [7.1, .5, .28, 2, .05], basket: [3.5, 1.9, 1.7, 1, .10], ascid: [1, 2.2, .6, 0, .15],
    salp: [2, .9, .4, 0, .12], port: [4.01, 1.2, 1.1, 1, .09], gorgon: [2.5, 1.5, 1.4, 0, .13], atolla: [1.41, 2.4, 1.9, 0, .12],
    tube: [1, .7, .8, 0, .16], harp: [2, 2.2, 2.0, 1, .11], osedax: [3, 1.1, .7, 1, .10], snail: [1.99, 2.8, .8, -1, .16],
    fish: [2, .8, .5, 1, .12], jelly: [1, 1.6, 1.6, 0, .15], squid: [6, 1.0, .9, 1, .11], gulper: [.5, 3, 1.4, -1, .2], lamp: [3.5, 1.4, 1.8, 1, .15]
  };

  class Sound {
    constructor() { this.vol = { music: .7, sfx: .8 }; this.mute = false; this.zone = 0; this.glow = 0; this.scene = 'title'; this.live = 0; this.tone = 0; this.bar = 0; }
    get on() { return !!this.ctx; }
    /** ユーザーの操作のあとで一度だけ呼ぶ */
    start(ctx) {
      if (this.ctx) return; const AC = root.AudioContext || root.webkitAudioContext; if (!ctx && !AC) return;
      const c = this.ctx = ctx || new AC({ latencyHint: 'interactive' }); const g = v => { const n = c.createGain(); n.gain.value = v; return n; };
      this.master = g(this.mute ? 0 : .9); const lim = c.createDynamicsCompressor(); lim.threshold.value = -14; lim.knee.value = 18; lim.ratio.value = 5; lim.attack.value = .004; lim.release.value = .22; this.master.connect(lim); lim.connect(c.destination);
      this.music = g(this.vol.music); this.sfx = g(this.vol.sfx); this.duck = g(1); this.music.connect(this.duck); this.duck.connect(this.master); this.sfx.connect(this.master);
      // 水のなかの残響
      const L = Math.floor(c.sampleRate * 3.4), ir = c.createBuffer(2, L, c.sampleRate), rnd = U.rng(77); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < L; i++) { const t = i / L, k = .55 * Math.pow(1 - t, 1.2) + .05; lp += ((rnd() * 2 - 1) - lp) * k; d[i] = lp * Math.pow(1 - t, 2.6) * (i < 300 ? i / 300 : 1); } }
      const cv = c.createConvolver(); cv.buffer = ir; this.rev = g(1); const rout = g(.62); this.rev.connect(cv); cv.connect(rout); rout.connect(this.master);
      const nb = this.noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), nd = nb.getChannelData(0); let b = 0; for (let i = 0; i < nd.length; i++) { b = (b + .02 * (rnd() * 2 - 1)) / 1.02; nd[i] = b * 3.4; }
      const wb = this.white = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), wd = wb.getChannelData(0); for (let i = 0; i < wd.length; i++) wd[i] = rnd() * 2 - 1;
      // 海のうなり
      const s = c.createBufferSource(); s.buffer = nb; s.loop = true; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 340; this.amb = g(.13); const lfo = c.createOscillator(), lg = g(.035); lfo.frequency.value = .07; lfo.connect(lg); lg.connect(this.amb.gain); s.connect(lp); lp.connect(this.amb); this.amb.connect(this.music); s.start(); lfo.start();
      this.next = c.currentTime + .15; this.bar = 0;
    }
    resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); }
    setVol(k, v) { this.vol[k] = v; if (this.ctx) this[k].gain.setTargetAtTime(v, this.ctx.currentTime, .05); }
    setMute(m) { this.mute = m; if (this.ctx) this.master.gain.setTargetAtTime(m ? 0 : .9, this.ctx.currentTime, .05); }
    now() { return this.ctx ? this.ctx.currentTime : 0; }

    /* ---------- 音の部品 ---------- */
    /** 二つの正弦波で鳴らす澄んだ音（鐘・木琴・硝子） */
    bell(t, f, o) {
      const c = this.ctx; if (!c || this.live > 64) return; const dec = o.dec || .8, g = o.g || .1, end = t + dec * 1.6 + .05; const car = c.createOscillator(), mod = c.createOscillator(), mg = c.createGain(), ag = c.createGain(); car.type = o.type || 'sine'; car.frequency.value = f; mod.frequency.value = f * (o.ratio || 2);
      mg.gain.setValueAtTime(f * (o.idx === undefined ? 1 : o.idx), t); mg.gain.exponentialRampToValueAtTime(Math.max(.01, f * .02), t + dec * .5); mod.connect(mg); mg.connect(car.frequency);
      ag.gain.setValueAtTime(0, t); ag.gain.linearRampToValueAtTime(g, t + (o.att || .004)); ag.gain.exponentialRampToValueAtTime(g * .001, end); car.connect(ag); let out = ag; if (o.pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = U.clamp(o.pan, -.8, .8); ag.connect(p); out = p; }
      out.connect(o.bus || this.sfx); if (o.rev !== 0) { const r = c.createGain(); r.gain.value = (o.rev === undefined ? .45 : o.rev) * (o.bus === this.music ? this.vol.music : this.vol.sfx); out.connect(r); r.connect(this.rev); }
      car.start(t); mod.start(t); car.stop(end); mod.stop(end); this.live++; car.onended = () => { this.live--; };
    }
    /** ゆっくりふくらむ和音 */
    pad(t, notes, len, g, cut, bus) {
      const c = this.ctx, lp = c.createBiquadFilter(), ag = c.createGain(); lp.type = 'lowpass'; lp.Q.value = .5; lp.frequency.setValueAtTime(cut * .6, t); lp.frequency.linearRampToValueAtTime(cut, t + len * .5); lp.frequency.linearRampToValueAtTime(cut * .55, t + len + 1.6);
      ag.gain.setValueAtTime(0, t); ag.gain.linearRampToValueAtTime(g, t + Math.min(2.2, len * .45)); ag.gain.setValueAtTime(g, t + len * .8); ag.gain.linearRampToValueAtTime(0, t + len + 2.2); lp.connect(ag); ag.connect(bus || this.music); const r = c.createGain(); r.gain.value = .5 * this.vol.music; ag.connect(r); r.connect(this.rev);
      notes.forEach((m, i) => { for (const d of [-5, 6]) { const o = c.createOscillator(), k = c.createGain(); o.type = i < 1 ? 'triangle' : 'sawtooth'; o.frequency.value = F(m); o.detune.value = d + i; k.gain.value = (i < 1 ? .30 : .21) / Math.sqrt(notes.length); o.connect(k); k.connect(lp); o.start(t); o.stop(t + len + 2.4); } });
    }
    /** 声のような持続音（合唱） */
    voice(t, m, len, g) { const c = this.ctx, ag = c.createGain(); ag.gain.setValueAtTime(0, t); ag.gain.linearRampToValueAtTime(g, t + Math.min(.7, len * .3)); ag.gain.setValueAtTime(g, t + len * .75); ag.gain.linearRampToValueAtTime(0, t + len + .5); for (const q of [[620, 7, 1], [1080, 9, .5], [2500, 9, .16]]) { const b = c.createBiquadFilter(), k = c.createGain(); b.type = 'bandpass'; b.frequency.value = q[0]; b.Q.value = q[1]; k.gain.value = q[2]; for (const d of [-9, 0, 8]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = F(m); o.detune.value = d; const v = c.createOscillator(), vg = c.createGain(); v.frequency.value = 5 + d * .03; vg.gain.value = 5; v.connect(vg); vg.connect(o.detune); o.connect(b); o.start(t); o.stop(t + len + .6); v.start(t); v.stop(t + len + .6); } b.connect(k); k.connect(ag); } ag.connect(this.music); const r = c.createGain(); r.gain.value = .8 * this.vol.music; ag.connect(r); r.connect(this.rev); }
    /** なめらかに高さの変わる声（巨きなものの声） */
    call(t, pts, g, o) { // pts: [[秒, Hz], ...]
      const c = this.ctx; if (!c) return; o = o || {}; const end = t + pts[pts.length - 1][0], ag = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = o.cut || 900; ag.gain.setValueAtTime(0, t); ag.gain.linearRampToValueAtTime(g, t + (end - t) * .22); ag.gain.setValueAtTime(g * .9, t + (end - t) * .7); ag.gain.linearRampToValueAtTime(0, end); lp.connect(ag); ag.connect(this.sfx); const r = c.createGain(); r.gain.value = 1.2 * this.vol.sfx; ag.connect(r); r.connect(this.rev);
      const v = c.createOscillator(), vg = c.createGain(); v.frequency.value = o.vib || 4.2; vg.gain.value = 14; v.connect(vg); v.start(t); v.stop(end); for (const h of [[1, 1], [2, .42], [3, .2], [.5, .5]]) { const s = c.createOscillator(), k = c.createGain(); s.type = 'sine'; k.gain.value = h[1]; vg.connect(s.detune); pts.forEach((p, i) => { if (i) s.frequency.exponentialRampToValueAtTime(p[1] * h[0], t + p[0]); else s.frequency.setValueAtTime(p[1] * h[0], t); }); s.connect(k); k.connect(lp); s.start(t); s.stop(end + .05); }
    }
    hush(t, o) { // 息・水しぶき
      const c = this.ctx; if (!c) return; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.white; s.loop = true; f.type = o.type || 'bandpass'; f.Q.value = o.q || .8; f.frequency.setValueAtTime(o.f0, t); f.frequency.exponentialRampToValueAtTime(o.f1, t + o.len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.g, t + (o.att || .02)); g.gain.exponentialRampToValueAtTime(.0004, t + o.len); s.connect(f); f.connect(g); g.connect(this.sfx); const r = c.createGain(); r.gain.value = (o.rev === undefined ? .4 : o.rev) * this.vol.sfx; g.connect(r); r.connect(this.rev); s.start(t, Math.random()); s.stop(t + o.len + .05);
    }
    thump(t, f0, f1, len, g, bus) { const c = this.ctx; if (!c) return; const o = c.createOscillator(), a = c.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len * .7); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .012); a.gain.exponentialRampToValueAtTime(.0005, t + len); o.connect(a); a.connect(bus || this.sfx); o.start(t); o.stop(t + len + .05); }

    /* ---------- 音楽：灯がふえるほど、音がかさなる ---------- */
    tick() { if (!this.ctx) return; const t = this.ctx.currentTime; if (this.next < t - .5) this.next = t + .1; while (this.next < t + .5) { this.schedule(this.next); } }
    schedule(t0) {
      const sc = this.scene, b = this.bar; let len = BAR;
      if (sc === 'rise') { // 終幕：昇っていく
        len = 60 / 90 * 4; const q = 60 / 90, n = Math.min(b, RISE.length - 1), C = RISE[n], k = Math.min(1, b / 5); this.pad(t0, C.slice(0, 5), len, .16 + .08 * k, 900 + 1500 * k); this.bell(t0, F(C[0] - 12 + (C[0] < 40 ? 12 : 0)), { ratio: 1, idx: .6, dec: 2.2, g: .3, bus: this.music, rev: .2 });
        for (let i = 0; i < 16; i++) { const m = C[1 + i % 4] + 12 * (1 + Math.floor((i % 8) / 4)) + (b > 2 ? 12 * (i % 2) : 0); this.bell(t0 + i * q / 4, F(m), { ratio: 3, idx: .8, dec: .5, g: .045 + .045 * k, bus: this.music, pan: Math.sin(i * .9) * .5 }); }
        for (let i = 0; i < 4; i++) this.thump(t0 + i * q, 96, 42, .5, (i % 2 ? .13 : .26) * (.5 + .5 * k), this.music); if (b >= 2) this.voice(t0, C[3] + 12, len, .05 + .05 * k); if (b >= 4) this.voice(t0, C[4] + 12, len, .07);
      } else if (sc === 'sky') { // 星空：主題をはじめから終わりまで
        len = 60 / 72 * 4; const q = 60 / 72, C = SKYC[(b >> 1) % 4], first = b < 8; if (b % 2 === 0) { this.pad(t0, C.slice(0, 5), len * 2, b < 2 ? .22 : .17, 1700); this.bell(t0, F(C[0] - 12), { ratio: 1, idx: .5, dec: 3.4, g: .26, bus: this.music, rev: .2 }); }
        this.theme(t0, b % 8, 74, MAJ, q, .15, first); for (let i = 0; i < 8; i++) if (i % 2 === 0 || b % 8 > 3) this.bell(t0 + i * q / 2, F(C[1 + (i * 2 + b) % 5] + 12), { ratio: 5, idx: .5, dec: 1.4, g: .035, bus: this.music, pan: Math.sin(i * 2.2 + b) * .6 });
      } else if (sc === 'hold') { len = BAR / 2; if (b % 4 === 0) this.pad(t0, [38, 45, 50, 57], BAR * 2, .16, 520); } // 息をのむ間
      else {
        const S = SEA[this.zone], C = S.ch[(b >> 1) % 4], gl = this.glow, ti = sc === 'title', rd = sc === 'ride';
        if (b % 2 === 0) this.pad(t0, C, BAR * 2, ti ? .19 : .14 + .06 * gl, S.cut * (1.5 + .7 * gl)); this.bell(t0, F(C[0] - (C[0] > 45 ? 12 : 0)), { ratio: 2, idx: .9, dec: 2.4, g: .12, bus: this.music, rev: .12 });
        const p = ti ? .3 : rd ? 1 : .10 + .62 * gl, st = rd ? .25 : .5, n = 4 / st, r = this.rnd = this.rnd || U.rng(4321); for (let i = 0; i < n; i++) if (r() < p * (i % 2 ? .75 : 1)) this.bell(t0 + i * st * BEAT, F(C[1 + Math.floor(r() * 4)] + (r() < .4 ? 24 : 12)), { ratio: rd ? 2 : 3, idx: .7, dec: rd ? .4 : .8, g: (rd ? .085 : .078) * (i % 4 === 0 ? 1.3 : 1), bus: this.music, pan: r() * 1.2 - .6 });
        if (rd) for (let i = 0; i < 8; i++) this.thump(t0 + i * BEAT / 2, i % 2 ? 130 : 88, 46, .24, i % 2 ? .06 : .15, this.music);
        // 主題は、海が灯ってくると聞こえはじめる
        const cyc = Math.floor(b / 8); if ((ti && cyc % 2 === 0) || (!ti && !rd && gl > .14 && cyc % 2 === 1)) this.theme(t0, b % 8, S.root + 12, S.scale, BEAT, ti ? .125 : .105 + .05 * gl, false);
        if (gl > .55 && !rd && b % 2 === 0) this.voice(t0, C[3] + 12, BAR * 2 - .4, .04);
      }
      this.next = t0 + len; this.bar++;
    }
    theme(t0, bar, rootM, scale, q, g, choir) { let t = t0; for (const n of THEME[bar]) { const d = n[0], o = Math.floor(d / 7), m = rootM + scale[((d % 7) + 7) % 7] + 12 * o; this.bell(t, F(m), { ratio: 4, idx: .9, dec: 1.7, g, bus: this.music, rev: .6 }); this.bell(t, F(m + 12), { ratio: 2, idx: .4, dec: 1.2, g: g * .32, bus: this.music, rev: .6 }); if (choir) this.voice(t, m, Math.max(.5, n[1] * q - .1), .06); t += n[1] * q; } }
    setScene(s, now) { if (this.scene === s) return; this.scene = s; this.bar = 0; if (this.ctx && now) this.next = this.ctx.currentTime + .03; }

    /* ---------- できごとの音 ---------- */
    grid(d) { const g = BEAT / 8, t = this.ctx.currentTime + (d || .012); return Math.ceil(t / g) * g; } // 細かい拍にそろえる
    deg(i) { const S = SEA[this.zone], P = S.pent, n = P.length; return S.root - 12 + (S.root > 64 ? -12 : 0) + 12 * Math.floor(i / n) + P[((i % n) + n) % n]; }
    event(e, V, sim) {
      if (!this.ctx || (this.ctx.state !== 'running' && !this.force)) return; const t = this.ctx.currentTime + .01, px = x => V ? U.clamp((x - V.cam.x) / (V.halfW || 900), -1, 1) * .7 : 0;
      switch (e.e) {
        case 'fire': this.thump(t, 190, 62, .34, .34); this.hush(t, { f0: 500, f1: 1700, len: .5, g: .085, q: .6 }); this.bell(t, F(this.deg(2)), { ratio: 1, idx: .9, dec: 1.1, g: .2 }); break;
        case 'puff': this.thump(t, 320, 520, .1, .07); this.thump(t + .07, 420, 640, .08, .05); break;
        case 'lit': this.onLit(e, px(e.n.x)); break;
        case 'radiate': if (e.mode === 'ring') { this.bell(t, F(this.deg(7)), { ratio: 1.5, idx: 2, dec: 1.8, g: .15, pan: px(e.n.x) }); this.hush(t, { f0: 700, f1: 2600, len: .8, g: .05 }); } else if (e.mode === 'beam') { this.bell(t, F(this.deg(12)), { ratio: 6, idx: 1.6, dec: .7, g: .10, pan: px(e.n.x) }); this.hush(t, { f0: 5200, f1: 900, len: .36, g: .055, q: 2 }); } break;
        case 'chain-end': if (e.chain.fresh >= 3) { const n = Math.min(4, 1 + Math.floor(e.chain.fresh / 8)); for (let i = 0; i <= n; i++) this.bell(t + i * .07, F(this.deg(5 + i * 2)), { ratio: 2, idx: .6, dec: 1.4, g: .07 }); } break;
        case 'crystal': { const q = e.crystal; if (q.i) this.bell(t, F(this.deg(10 + q.i % 10)), { ratio: 5.4, idx: .7, dec: 1.2, g: .075, pan: Math.sin(q.i * 1.3) * .5 }); else for (let i = 0; i < 6; i++) this.bell(t + i * .055, F(this.deg(10 + i)), { ratio: 5.4, idx: .8, dec: 1.5, g: .085, pan: i * .2 - .5 }); break; }
        case 'group-done': for (let i = 0; i < 5; i++) this.bell(t + i * .09, F(this.deg(5 + i * 2)), { ratio: 3.5, idx: 1.3, dec: 2.2, g: .14 }); this.thump(t, 80, 40, 1.2, .35); break;
        case 'bump': this.thump(t, 150, 58, .30, .30); this.thump(t + .13, 120, 50, .26, .18); this.bell(t + .16, F(this.deg(4)), { ratio: 1.5, idx: .8, dec: .9, g: .06 }); this.bell(t + .34, F(this.deg(7)), { ratio: 1.5, idx: .8, dec: 1.1, g: .06 }); break;
        case 'group-miss': this.bell(t, F(this.deg(6)), { ratio: 2, idx: .5, dec: .6, g: .07 }); this.bell(t + .16, F(this.deg(4)), { ratio: 2, idx: .5, dec: .8, g: .06 }); break;
        case 'fossil': // 石の花：花びらが順にひらく和音／石の矢：口から先へ、光が走りぬける
          if (e.f.key === 'flower') { [0, 2, 4, 5, 7, 9, 11].forEach((d, i) => this.bell(t + .35 + i * .13, F(this.deg(5 + d)), { ratio: 1.5, idx: 1.5, dec: 2.8, g: .085, pan: Math.sin(i * 1.26) * .5 })); this.call(t + 1.3, [[0, 98], [.9, 147], [2.1, 110]], .13, { cut: 760 }); }
          else { for (let i = 0; i < 16; i++) this.bell(t + .3 + i * .04, F(this.deg(3 + i)), { ratio: 6, idx: 1.1, dec: .9, g: .05, pan: -.6 + i * .08 }); this.hush(t + .3, { f0: 700, f1: 5200, len: .8, g: .07, q: 1.2 }); this.bell(t + 1.0, F(this.deg(15)), { ratio: 3.5, idx: 1, dec: 2.8, g: .09 }); } break;
        case 'fire-back': this.thump(t, 96, 48, .9, .26); [0, 2, 4, 7, 9].forEach((d, i) => this.bell(t + i * .1, F(this.deg(7 + d)), { ratio: 2, idx: .8, dec: 2.4, g: .10, pan: i * .2 - .4 })); break;
        case 'ate': this.call(t, [[0, 176], [.3, 118], [.75, 82]], .11, { cut: 520, vib: 7 }); break;
        case 'gate-open': this.hush(t, { f0: 260, f1: 90, len: 1.2, g: .16, type: 'lowpass', q: .4 }); break;
        case 'part': this.call(t, [[0, 58], [.9, 92], [2.2, 70], [3.4, 46]], .34, { cut: 700 }); break;
        case 'round': for (let i = 0; i < 5; i++) this.bell(t + .3 + i * .22, F(this.deg(2 + i * 2)), { ratio: 2, idx: 1, dec: 2.2, g: .08, pan: -.6 + i * .3 }); break;
        case 'round-done': for (let i = 0; i < 10; i++) this.bell(t + i * .07, F(this.deg(3 + i)), { ratio: 2, idx: 1, dec: 1.8, g: .075, pan: -.6 + i * .13 }); break;
        case 'beat': this.thump(t, 62, 38, .32, .34); this.thump(t + .24, 54, 36, .26, .22); break;
        case 'heart': for (let i = 0; i < 6; i++) { this.thump(t + i * .95, 62, 38, .4, .4); this.thump(t + i * .95 + .22, 54, 36, .34, .26); } break;
        case 'wake': this.wakeSound(e.giant.key, t); break;
        case 'grow': for (let i = 0; i < 8; i++) this.bell(t + i * .05, F(this.deg(3 + i)), { ratio: 2, idx: .8, dec: 1.0, g: .08, pan: i * .16 - .6 }); this.bell(t + .45, F(this.deg(12)), { ratio: 3.5, idx: 1, dec: 2.4, g: .12 }); break;
        case 'touch': this.bell(t, F(this.deg(5 + e.n.id * 7 % 9)), { ratio: 2, idx: .5, dec: .9, g: .035, pan: px(e.n.x), rev: .8 }); break;
        case 'ship': this.horn(t + .3, 3.4, .5); this.horn(t + 4.4, 1.5, .34); for (let i = 0; i < 10; i++) this.bell(t + i * .08, F(62 + PM[i % 5] + 12 * Math.floor(i / 5)), { ratio: 4, idx: 1, dec: 1.4, g: .07 }); break;
        case 'gulp-aim': this.call(t, [[0, 120], [.7, 210], [.95, 260]], .13, { cut: 700, vib: 11 }); break;
        case 'gulp-lunge': this.hush(t, { f0: 300, f1: 1300, len: .6, g: .2 }); break;
        case 'gulped': this.thump(t, 420, 130, .16, .16); break;
        case 'tickle': for (let i = 0; i < 9; i++) this.thump(t + .1 + i * .13, 300 + 80 * (i % 3), 520 + 60 * (i % 2), .11, .13); break;
        case 'spat': this.thump(t, 200, 620, .12, .13); break;
        case 'farewell': [7, 5, 4, 2].forEach((d, i) => this.bell(t + i * .26, F(this.deg(d + 5)), { ratio: 2, idx: .5, dec: 1.6, g: .09 })); break;
        case 'rejoin': this.bell(this.grid(), F(74 + PM[(this.rj = (this.rj || 0) + 1) % 5] + 12 * (this.rj % 2)), { ratio: 2, idx: .6, dec: .7, g: .07 }); break;
        case 'wave': for (let i = 0; i < Math.min(3, e.n); i++) if (Math.random() < .5) this.bell(t + i * .04, F(74 + PM[Math.floor(Math.random() * 5)] + 12 * Math.floor(Math.random() * 2)), { ratio: 4, idx: .7, dec: .9, g: .035, pan: Math.random() * 1.4 - .7 }); break;
        case 'splash': this.hush(t, { f0: e.small ? 1800 : 900, f1: e.small ? 700 : 260, len: e.small ? .3 : 1.0, g: e.small ? .03 : .18, type: 'lowpass' }); break;
        case 'ride': [0, 2, 4, 5, 7, 9].forEach((d, i) => this.bell(t + i * .06, F(this.deg(5 + d)), { ratio: 2, idx: .8, dec: 1.1, g: .1 })); this.setScene('ride', false); break;
        case 'ride-end': this.setScene('sea', false); break;
        case 'finale': if (e.phase === 0) { this.setScene('hold', true); this.call(t + .9, [[0, 70], [1.4, 118], [2.6, 96], [4.2, 52]], .30, { cut: 640 }); } if (e.phase === 1) { this.call(t + .2, [[0, 54], [1.1, 160], [2.4, 212], [3.6, 120], [4.6, 66]], .46, { cut: 1100 }); this.call(t + 2.4, [[0, 108], [1, 240], [2.4, 150]], .16, { cut: 1400 }); }
          if (e.phase === 2) this.setScene('rise', true); if (e.phase === 4 && sim.w.ships[0].awake) this.horn(t + 1.2, 2.6, .20); if (e.phase === 3) { this.setScene('sky', true); this.hush(t, { f0: 3400, f1: 240, len: 3.2, g: .34, type: 'lowpass', q: .3, att: .03 }); this.thump(t, 90, 32, 2.0, .6); this.call(t + .7, [[0, 90], [1, 220], [2.2, 300], [4, 110]], .3, { cut: 1500 }); } break;
      }
    }
    onLit(e, pan) {
      const n = e.n, c = e.chain, T = TONE[n.kind] || TONE.fish, t = this.grid(); if (n.hero) return;
      if (n.lamp) { const i = n.idx; this.bell(t, F(this.deg(5 + i)), { ratio: T[0], idx: T[1], dec: T[2], g: T[4], pan }); return; }
      c.slot = c.slot || { t: 0, n: 0, i: 0 }; const s = c.slot; if (t > s.t + .001) { s.t = t; s.n = 0; s.i++; } s.n++; if (s.n > 3) return;
      const k = s.i, base = k < 15 ? k : 8 + (k * 3) % 8; if (!e.fresh) { if (n.fol) this.bell(t, F(this.deg(base)), { ratio: 2, idx: .5, dec: .26, g: .055 / s.n, pan, rev: .25 }); return; }
      const oct = T[3] * 12, m = this.deg(base + (s.n - 1) * 2) + oct; this.bell(t, F(Math.min(m, 103)), { ratio: T[0], idx: T[1], dec: T[2], g: T[4] / Math.sqrt(s.n), pan });
      if (n.sleeper) this.bell(t + .09, F(Math.min(m + 7, 105)), { ratio: 2, idx: .4, dec: .5, g: .07, pan });
      if (n.kind === 'harp') for (let i = 0; i < 7; i++) this.bell(t + i * .045, F(this.deg(6 + i)), { ratio: 2, idx: 1.4, dec: 1.4, g: .05, pan });
      if (e.first) [0, 2, 4].forEach((d, i) => this.bell(t + .16 + i * .07, F(this.deg(9 + d)), { ratio: 3, idx: .8, dec: 1.7, g: .07 }));
    }
    wakeSound(k, t) {
      const lift = (ns, st, g) => ns.forEach((m, i) => this.bell(t + .1 + i * st, F(m), { ratio: 3, idx: 1.1, dec: 2.2, g, pan: Math.sin(i) * .5 }));
      if (k === 'turtle') { this.thump(t, 74, 32, 2.0, .42); lift([50, 57, 62, 66, 69, 74, 78, 81], .15, .13); this.call(t + 1.3, [[0, 62], [1.1, 96], [2.6, 74], [3.8, 50]], .42, { cut: 620 }); this.hush(t + 2.2, { f0: 180, f1: 420, len: 3, g: .16, type: 'lowpass', att: 1 }); }
      if (k === 'nautilus') { for (let i = 0; i < 40; i++) this.bell(t + .1 + i / 9, F(55 + PM[i % 5] + 12 * Math.floor(i / 10)), { ratio: 5, idx: .8, dec: 1.4, g: .055 + .03 * (i / 40), pan: Math.sin(i * .6) * .6 }); this.call(t + 3.1, [[0, 98], [.8, 147], [1.9, 131], [3, 73]], .3, { cut: 900 }); }
      if (k === 'ribbon') { for (let i = 0; i < 28; i++) this.bell(t + i * .08, F(47 + PN[i % 5] + 12 * Math.floor(i / 5) % 48), { ratio: 2, idx: 1, dec: 1.2, g: .06 }); this.call(t + 2.2, [[0, 210], [.8, 420], [1.8, 340], [3, 180]], .2, { cut: 1600, vib: 6 }); }
      if (k === 'whale') { this.thump(t, 60, 28, 2.4, .7); }
    }
    /** 船の汽笛 */
    horn(t, len, g) { const c = this.ctx, a = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(260, t); lp.frequency.linearRampToValueAtTime(820, t + .5); lp.frequency.linearRampToValueAtTime(420, t + len); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .35); a.gain.setValueAtTime(g * .9, t + len - .5); a.gain.linearRampToValueAtTime(0, t + len + .4); for (const m of [38, 45, 50, 50.08, 57]) { const o = c.createOscillator(), k = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(F(m) * .965, t); o.frequency.linearRampToValueAtTime(F(m), t + .4); k.gain.value = .16; o.connect(k); k.connect(lp); o.start(t); o.stop(t + len + .5); } lp.connect(a); a.connect(this.sfx); const r = c.createGain(); r.gain.value = 1.4 * this.vol.sfx; a.connect(r); r.connect(this.rev); }
    /** ひとつの海が、ぜんぶ灯ったとき */
    all() { if (!this.ctx || this.ctx.state !== 'running') return; const t = this.ctx.currentTime + .02; for (let i = 0; i < 12; i++) this.bell(t + i * .11, F(this.deg(4 + i)), { ratio: 3.5, idx: 1.1, dec: 2.2, g: .11, pan: Math.sin(i) * .5 }); }
    /** 糸が結ばれたときの、ごく小さな音 */
    /** 紋の灯のすべてに届いた合図 */
    ready() { if (!this.ctx || (this.ctx.state !== 'running' && !this.force)) return; const t = this.ctx.currentTime + .005; if (t - (this.rt || 0) < .8) return; this.rt = t; for (let i = 0; i < 2; i++) this.bell(t + i * .09, F(this.deg(9 + i * 3)), { ratio: 3, idx: .7, dec: .8, g: .06, rev: .5 }); }
    knot(n) { if (!this.ctx || this.ctx.state !== 'running') return; const t = this.ctx.currentTime; if (t - (this.kt || 0) < .11) return; this.kt = t; this.bell(t + .005, F(this.deg(4 + Math.min(14, n))), { ratio: 2, idx: .3, dec: .3, g: .024, rev: .3 }); }
    ui(k) { if (!this.ctx) return; this.resume(); const t = this.ctx.currentTime + .005; if (k === 'open') { this.hush(t, { f0: 900, f1: 2400, len: .28, g: .05 }); this.bell(t, F(74), { ratio: 3, idx: .5, dec: .6, g: .06 }); } else if (k === 'close') { this.hush(t, { f0: 2200, f1: 700, len: .24, g: .045 }); } else this.bell(t, F(81), { ratio: 4, idx: .4, dec: .3, g: .05 }); }
  }
  YZ.Sound = Sound; YZ.SEA_KEYS = SEA;
})(typeof window !== 'undefined' ? window : globalThis);
