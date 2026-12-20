/*
 * 一手泥棒 ― 音（WebAudio で合成。外部の音源ファイルは使わない）
 */
(function (root) {
  'use strict';
  var A = { ctx: null, master: null, sfx: null, bgm: null, verb: null, muted: false, vol: 0.8, bgmVol: 0.55, track: null, nextT: 0, step: 0, timer: null };

  function init() {
    if (A.ctx) return true;
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return false;
    try { A.ctx = new AC(); } catch (e) { return false; }
    var c = A.ctx;
    A.master = c.createGain();
    A.master.gain.value = A.muted ? 0 : A.vol;
    A.master.connect(c.destination);
    A.sfx = c.createGain(); A.sfx.gain.value = 0.9; A.sfx.connect(A.master);
    A.bgm = c.createGain(); A.bgm.gain.value = A.bgmVol * 0.5; A.bgm.connect(A.master);
    // 簡易リバーブ（減衰するノイズのインパルス）
    A.verb = c.createConvolver();
    var len = Math.floor(c.sampleRate * 2.2);
    var buf = c.createBuffer(2, len, c.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var d = buf.getChannelData(ch);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    A.verb.buffer = buf;
    A.verbGain = c.createGain(); A.verbGain.gain.value = 0.35;
    A.verb.connect(A.verbGain); A.verbGain.connect(A.master);
    A.noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
    var nd = A.noiseBuf.getChannelData(0);
    for (var j = 0; j < nd.length; j++) nd[j] = Math.random() * 2 - 1;
    return true;
  }

  A.unlock = function () {
    if (!init()) return;
    if (A.ctx.state === 'suspended') A.ctx.resume();
  };

  A.setMuted = function (m) {
    A.muted = m;
    if (A.master) A.master.gain.setTargetAtTime(m ? 0 : A.vol, A.ctx.currentTime, 0.03);
  };
  A.setVolume = function (v) {
    A.vol = v;
    if (A.master && !A.muted) A.master.gain.setTargetAtTime(v, A.ctx.currentTime, 0.03);
  };

  function now() { return A.ctx.currentTime; }

  // 単音：type, 周波数, 長さ, 音量, アタック, 終わりの周波数（グライド）
  function tone(f, dur, o) {
    if (!A.ctx) return;
    o = o || {};
    var c = A.ctx, t = (o.at || now()) + (o.delay || 0);
    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + dur);
    if (o.detune) osc.detune.value = o.detune;
    var v = o.vol == null ? 0.3 : o.vol;
    var a = o.attack || 0.005;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(o.bus || A.sfx);
    if (o.verb) g.connect(A.verb);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  function noise(dur, o) {
    if (!A.ctx) return;
    o = o || {};
    var c = A.ctx, t = now() + (o.delay || 0);
    var src = c.createBufferSource();
    src.buffer = A.noiseBuf;
    src.loop = true;
    var f = c.createBiquadFilter();
    f.type = o.filter || 'lowpass';
    f.frequency.setValueAtTime(o.freq || 1200, t);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    f.Q.value = o.q || 0.8;
    var g = c.createGain();
    var v = o.vol == null ? 0.3 : o.vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + (o.attack || 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(o.bus || A.sfx);
    if (o.verb) g.connect(A.verb);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.05);
  }

  // FM の鐘
  function bell(f, dur, vol, delay, bus) {
    if (!A.ctx) return;
    var c = A.ctx, t = now() + (delay || 0);
    var car = c.createOscillator(), mod = c.createOscillator(), mg = c.createGain(), g = c.createGain();
    car.frequency.value = f;
    mod.frequency.value = f * 1.41;
    mg.gain.setValueAtTime(f * 2.2, t);
    mg.gain.exponentialRampToValueAtTime(f * 0.05, t + dur * 0.8);
    mod.connect(mg); mg.connect(car.frequency);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.3, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    car.connect(g); g.connect(bus || A.sfx); g.connect(A.verb);
    car.start(t); mod.start(t);
    car.stop(t + dur + 0.1); mod.stop(t + dur + 0.1);
  }

  // オルゴールの一音
  function pluck(midi, at, vol, bus) {
    var f = 440 * Math.pow(2, (midi - 69) / 12);
    tone(f, 1.1, { type: 'sine', vol: vol, at: at, bus: bus || A.bgm, attack: 0.003, verb: true });
    tone(f * 2, 0.35, { type: 'sine', vol: vol * 0.25, at: at, bus: bus || A.bgm, attack: 0.002 });
    tone(f * 3.01, 0.18, { type: 'triangle', vol: vol * 0.08, at: at, bus: bus || A.bgm, attack: 0.002 });
  }

  // ---------------------------------------------------------------- 効果音
  var S = {
    hover: function () { tone(1900, 0.04, { type: 'sine', vol: 0.04 }); },
    tick: function () { noise(0.03, { filter: 'highpass', freq: 3000, vol: 0.06 }); },
    ui: function () { tone(880, 0.07, { type: 'triangle', vol: 0.12 }); tone(1320, 0.09, { type: 'sine', vol: 0.06, delay: 0.03 }); },
    select: function () {
      tone(660, 0.08, { type: 'triangle', vol: 0.14 });
      tone(990, 0.12, { type: 'sine', vol: 0.1, delay: 0.05 });
    },
    cancel: function () { tone(520, 0.1, { type: 'triangle', vol: 0.1, to: 380 }); },
    aim: function () { tone(1400, 0.05, { type: 'sine', vol: 0.05 }); },
    steal: function () {
      noise(0.18, { filter: 'bandpass', freq: 2500, to: 7000, q: 1.2, vol: 0.18 });
      tone(880, 0.12, { type: 'triangle', vol: 0.12 });
      tone(1320, 0.14, { type: 'sine', vol: 0.12, delay: 0.06 });
      tone(1760, 0.22, { type: 'sine', vol: 0.09, delay: 0.12, verb: true });
    },
    step: function () { noise(0.05, { filter: 'lowpass', freq: 900, vol: 0.12 }); },
    wait: function () { tone(740, 0.12, { type: 'sine', vol: 0.08 }); tone(554, 0.16, { type: 'sine', vol: 0.06, delay: 0.08 }); },
    thrust: function () {
      noise(0.09, { filter: 'bandpass', freq: 1800, to: 600, vol: 0.2 });
      tone(180, 0.12, { type: 'square', vol: 0.06, to: 90 });
    },
    shot: function () {
      noise(0.35, { filter: 'lowpass', freq: 1600, to: 140, vol: 0.45 });
      tone(110, 0.3, { type: 'sine', vol: 0.4, to: 40 });
    },
    hook: function () {
      for (var i = 0; i < 6; i++) noise(0.03, { filter: 'highpass', freq: 3500, vol: 0.09, delay: i * 0.03 });
      tone(500, 0.18, { type: 'triangle', vol: 0.06, to: 900 });
    },
    pull: function () {
      for (var i = 0; i < 5; i++) noise(0.03, { filter: 'highpass', freq: 3000, vol: 0.08, delay: i * 0.035 });
      tone(900, 0.2, { type: 'triangle', vol: 0.05, to: 400 });
    },
    lob: function () { tone(500, 0.35, { type: 'sine', vol: 0.08, to: 1100 }); },
    boom: function () {
      noise(0.6, { filter: 'lowpass', freq: 1200, to: 80, vol: 0.55 });
      tone(70, 0.5, { type: 'sine', vol: 0.45, to: 30 });
    },
    swap: function () {
      tone(1318, 0.25, { type: 'sine', vol: 0.12, verb: true });
      tone(988, 0.25, { type: 'sine', vol: 0.12, delay: 0.08, verb: true });
      tone(1975, 0.3, { type: 'sine', vol: 0.05, delay: 0.04 });
    },
    bump: function () {
      noise(0.12, { filter: 'lowpass', freq: 600, vol: 0.4 });
      tone(90, 0.14, { type: 'square', vol: 0.1, to: 50 });
    },
    hit: function () {
      noise(0.08, { filter: 'bandpass', freq: 2200, vol: 0.22 });
      tone(240, 0.1, { type: 'square', vol: 0.06, to: 120 });
    },
    hurt: function () {
      tone(330, 0.25, { type: 'sawtooth', vol: 0.08, to: 160 });
      noise(0.12, { filter: 'bandpass', freq: 1500, vol: 0.2 });
    },
    ff: function () {
      // 同士討ち：きらりと響く
      tone(1568, 0.3, { type: 'sine', vol: 0.12, verb: true });
      tone(2093, 0.35, { type: 'sine', vol: 0.09, delay: 0.06, verb: true });
    },
    breakUnit: function () {
      for (var i = 0; i < 7; i++) tone(1800 + Math.random() * 1800, 0.08, { type: 'square', vol: 0.03, delay: i * 0.025 });
      noise(0.2, { filter: 'highpass', freq: 2000, vol: 0.12 });
    },
    fall: function () {
      tone(600, 0.7, { type: 'sine', vol: 0.12, to: 90 });
      noise(0.5, { filter: 'lowpass', freq: 500, to: 100, vol: 0.12, delay: 0.5 });
    },
    keg: function () {
      noise(0.45, { filter: 'lowpass', freq: 2200, to: 120, vol: 0.5 });
      tone(90, 0.35, { type: 'sine', vol: 0.35, to: 35 });
    },
    skip: function () { noise(0.15, { filter: 'bandpass', freq: 800, vol: 0.08 }); tone(300, 0.15, { type: 'sine', vol: 0.05, to: 200 }); },
    capHit: function () { bell(523, 0.6, 0.12); },
    win: function () {
      bell(392, 3.2, 0.32);
      bell(523.25, 3.0, 0.16, 0.02);
      var n = [784, 988, 1175, 1568];
      for (var i = 0; i < n.length; i++) tone(n[i], 0.5, { type: 'sine', vol: 0.08, delay: 0.25 + i * 0.09, verb: true });
    },
    clear: function () {
      var n = [72, 76, 79, 84, 79, 84, 88];
      for (var i = 0; i < n.length; i++) pluck(n[i], now() + 0.05 + i * 0.11, 0.16, A.sfx);
    },
    lose: function () {
      tone(392, 0.4, { type: 'triangle', vol: 0.12 });
      tone(311, 0.5, { type: 'triangle', vol: 0.12, delay: 0.25 });
      tone(233, 0.9, { type: 'triangle', vol: 0.12, delay: 0.5 });
    },
    undo: function () { tone(988, 0.08, { type: 'sine', vol: 0.08, to: 660 }); noise(0.06, { filter: 'highpass', freq: 3000, vol: 0.05 }); },
    numeral: function () {
      var n = [84, 88, 91, 96];
      for (var i = 0; i < n.length; i++) pluck(n[i], now() + i * 0.07, 0.14, A.sfx);
    },
    toll: function (k) { bell(196 + (k || 0) * 0, 4.5, 0.35); bell(392, 4.0, 0.12, 0.01); }
  };
  A.play = function (name, arg) {
    if (!A.ctx || A.muted) return;
    try { if (S[name]) S[name](arg); } catch (e) { /* 音の失敗はゲームを止めない */ }
  };

  // ---------------------------------------------------------------- BGM（オルゴール調のワルツ）
  // 1拍 = 8分音符2つ。小節は3拍(6つ)。null は休み
  var TRACKS = {
    tower: { bpm: 84, mel: [
      76, null, 69, null, 72, 71, 69, null, 72, null, 77, 76, 76, null, 79, null, 76, 72, 71, null, 68, null, 64, null,
      69, null, 72, null, 76, 81, 77, null, 76, null, 74, null, 76, 74, 72, null, 71, null, 69, null, null, null, null, null,
      72, null, 76, null, 79, 77, 77, null, 74, null, 69, null, 76, null, 72, null, 67, null, 71, null, 74, null, 76, null,
      81, null, 79, 77, 76, null, 77, null, 74, null, 71, null, 72, 71, 69, null, 68, null, 69, null, null, null, null, null],
      bass: [45, 41, 48, 40, 45, 50, 40, 45, 48, 50, 45, 43, 41, 38, 40, 45] },
    deep: { bpm: 76, mel: [
      69, null, null, 72, 71, null, 69, null, 64, null, null, null, 65, null, null, 69, 67, null, 64, null, 62, null, null, null,
      69, null, null, 72, 74, null, 76, null, 77, null, 76, null, 74, null, 72, null, 71, null, 68, null, 71, null, 69, null, null, null, null, null],
      bass: [45, 41, 38, 40, 45, 50, 40, 45] },
    boss: { bpm: 112, mel: [
      69, 72, 76, 72, 69, 72, 69, 72, 77, 72, 69, 72, 68, 71, 76, 71, 68, 71, 69, 72, 76, 81, 76, 72,
      74, 77, 81, 77, 74, 77, 72, 76, 79, 76, 72, 76, 71, 74, 76, 80, 76, 74, 69, null, 76, null, 81, null],
      bass: [45, 41, 40, 45, 50, 48, 40, 45] },
    dawn: { bpm: 80, mel: [
      79, null, 72, null, 76, 74, 72, null, 76, null, 81, 79, 79, null, 84, null, 79, 76, 74, null, 71, null, 67, null,
      72, null, 76, null, 79, 84, 81, null, 79, null, 77, null, 79, 77, 76, null, 74, null, 72, null, null, null, null, null],
      bass: [48, 45, 41, 43, 48, 41, 43, 48] }
  };

  function schedule() {
    if (!A.ctx || !A.track) return;
    var tr = TRACKS[A.track];
    var spb = 60 / tr.bpm / 2; // 8分音符
    while (A.nextT < A.ctx.currentTime + 0.25) {
      var i = A.step % tr.mel.length;
      var m = tr.mel[i];
      if (m != null && !A.muted) pluck(m, A.nextT, 0.13);
      // 小節頭にベース、拍に時計の刻み
      var bar = Math.floor(A.step / 6);
      if (A.step % 6 === 0 && !A.muted) {
        var b = tr.bass[bar % tr.bass.length];
        tone(440 * Math.pow(2, (b - 69) / 12), 1.6, { type: 'sine', vol: 0.11, at: A.nextT, bus: A.bgm, attack: 0.01 });
        tone(440 * Math.pow(2, (b + 12 - 69) / 12), 0.9, { type: 'triangle', vol: 0.025, at: A.nextT, bus: A.bgm, attack: 0.01 });
      }
      if (A.step % 2 === 0 && !A.muted) {
        tickAt(A.nextT, A.step % 6 === 0 ? 0.05 : 0.025);
      }
      A.nextT += spb;
      A.step++;
    }
  }
  function tickAt(t, v) {
    var c = A.ctx;
    var src = c.createBufferSource();
    src.buffer = A.noiseBuf;
    var f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 4200;
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    src.connect(f); f.connect(g); g.connect(A.bgm);
    src.start(t, Math.random() * 0.5); src.stop(t + 0.05);
  }

  A.music = function (name) {
    if (!init()) { A.track = name; return; }
    if (A.track === name && A.timer) return;
    A.track = name;
    if (A.timer) clearInterval(A.timer);
    A.timer = null;
    if (!name) return;
    A.nextT = A.ctx.currentTime + 0.1;
    A.step = 0;
    A.timer = setInterval(schedule, 60);
  };

  root.ITTE = root.ITTE || {};
  root.ITTE.Audio = A;
})(window);
