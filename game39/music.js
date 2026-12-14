// 「ひかりの届く深さ」　六拍のうねり。魚を呼ぶ鈴と同じ三音で始まる。
(() => {
  'use strict';

  let ac, master, room, score, noise;
  let sea = 0, quiet = false, next = 0, tick = 0;
  const recent = Object.create(null);
  const hz = note => 440 * 2 ** ((note - 69) / 12);
  const depth = [0, -2, -5, -7, -12];
  const pulse = [.348, .38, .413, .365, .46];
  const gain = (v, out) => {
    const x = ac.createGain();
    x.gain.value = v;
    x.connect(out);
    return x;
  };

  // 深さの違う反射を一つの残響にまとめ、拍やシャッター音は手前に残す。
  function hall() {
    const ir = ac.createBuffer(2, Math.floor(ac.sampleRate * 2.35), ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      for (let i = 0; i < ir.length; i++) {
        const t = i / ac.sampleRate;
        data[i] = (Math.random() * 2 - 1) * Math.min(t * 30, 1) * Math.exp(-t * 3);
      }
    }
    const reverb = ac.createConvolver();
    reverb.buffer = ir;
    const tone = ac.createBiquadFilter();
    tone.frequency.value = 2900;
    reverb.connect(tone).connect(gain(.75, master));
    return reverb;
  }

  function volume() {
    if (!ac) return;
    master.gain.setTargetAtTime(quiet || document.hidden ? 0 : .84, ac.currentTime, .012);
  }

  function start() {
    if (!ac) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context || quiet) return;
      try { ac = new Context(); } catch { return; }
      const limit = ac.createDynamicsCompressor();
      limit.threshold.value = -11;
      limit.knee.value = 9;
      limit.ratio.value = 5;
      limit.attack.value = .005;
      limit.release.value = .18;
      limit.connect(ac.destination);
      master = gain(document.hidden ? 0 : .84, limit);
      room = hall();
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      changeScore();
      document.addEventListener('visibilitychange', volume);
      volume();
      setInterval(schedule, 75);
    }
    if (ac.state === 'suspended' && !document.hidden) ac.resume().catch(() => {});
  }

  function mute(b) {
    const wasQuiet = quiet;
    quiet = !!b;
    // 設定の読込時には鳴らさず、ユーザーが消音を解除した時だけ音源を起こす。
    if (wasQuiet && !quiet) start();
    volume();
  }

  function zone(z) {
    if (z === sea || !(z in pulse)) return;
    sea = z;
    if (ac) changeScore();
  }

  function changeScore() {
    // 旧海域で弾いた音は浅く残し、調の切り替えで音を切らない。
    if (score) score.gain.setTargetAtTime(0, ac.currentTime, .11);
    score = gain(1, master);
    score.connect(gain(.58, room));
    tick = 0;
    next = ac.currentTime + .36;
  }

  function envelope(t, len, amp, attack, pan, out, wet) {
    const env = ac.createGain();
    const peak = t + attack;
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(amp, peak);
    env.gain.exponentialRampToValueAtTime(.00003, t + len);
    let route = env;
    if (pan && ac.createStereoPanner) {
      route = ac.createStereoPanner();
      route.pan.value = pan;
      env.connect(route);
    }
    route.connect(out);
    if (wet) route.connect(gain(wet, room));
    return env;
  }

  function tone(t, from, to, len, amp, attack, pan, out = master, wet = 0, type = 'sine') {
    const wave = ac.createOscillator();
    wave.type = type;
    wave.frequency.setValueAtTime(from, t);
    if (to !== from) wave.frequency.exponentialRampToValueAtTime(to, t + len * .84);
    wave.connect(envelope(t, len, amp, attack, pan, out, wet));
    wave.start(t);
    wave.stop(t + len + .006);
    return wave;
  }

  function air(t, from, to, len, amp, attack, pan, out = master) {
    const w = ac.createBufferSource();
    w.buffer = noise;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(from, t);
    filter.frequency.exponentialRampToValueAtTime(to, t + len * .78);
    filter.Q.value = .85;
    w.connect(filter).connect(envelope(t, len, amp, attack, pan, out, 0));
    w.start(t, Math.random() * .1);
    w.stop(t + len);
  }

  // ガラスの浮き玉を鳴らす。少しずれた倍音が基音より先に消える。
  function glass(t, note, amp, len, pan, out = master) {
    const f = hz(note + depth[sea]);
    const wet = out === master ? .38 : 0;
    tone(t, f, f, len, amp, .008, pan, out, wet);
    tone(t, f * 2.003, f * 2, len * .65, amp * .29, .004, pan, out, wet);
    tone(t, f * 4.09, f * 4, len * .23, amp * .11, .002, pan, out);
  }

  // 左手の低音と四声の和音、右手の主題。休符のある小節では水音が顔を出す。
  const chords = {
    D: [38, 54, 57, 62, 76], B: [35, 54, 57, 62, 73],
    G: [43, 55, 59, 62, 69], A: [45, 52, 57, 61, 71],
    F: [42, 54, 57, 61, 76], E: [40, 55, 59, 62, 78],
    S: [45, 52, 57, 62, 76], C: [36, 52, 55, 59, 74]
  };
  const phrases = [
    ['D',74,76,81,0,78,0], ['B',0,0,76,74,0,71],
    ['G',69,0,71,74,0,0],  ['S',76,0,0,0,0,69],
    ['D',74,76,81,0,83,0], ['F',81,0,0,78,76,0],
    ['G',71,0,74,0,69,0],  ['A',0,0,0,0,0,0],

    ['G',0,0,0,71,74,0],   ['F',76,0,0,69,0,0],
    ['E',0,0,0,0,0,0],     ['B',0,0,0,0,0,0],
    ['G',0,0,0,78,79,0],   ['D',81,0,78,76,0,74],
    ['E',71,0,0,0,0,69],   ['S',0,0,0,0,0,0],

    ['B',78,0,81,83,0,0],  ['F',0,0,81,76,0,0],
    ['G',74,0,0,71,0,74],  ['D',69,0,66,0,0,0],
    ['E',67,0,71,76,0,0],  ['F',78,0,0,81,0,0],
    ['G',83,81,79,78,0,0], ['S',76,0,0,0,0,0],

    ['C',0,0,0,0,0,0],     ['G',0,0,0,0,0,0],
    ['D',0,0,0,0,0,0],     ['D',0,0,0,0,0,0],
    ['C',67,0,0,71,0,0],   ['G',74,0,0,0,0,0],
    ['E',0,0,0,0,0,0],     ['S',0,0,0,0,0,0],

    ['D',74,76,81,0,0,0],  ['A',0,0,76,81,0,85],
    ['B',86,0,0,83,81,0],  ['F',78,0,76,73,0,0],
    ['G',71,0,0,74,76,0],  ['S',81,0,76,0,74,0],
    ['D',0,0,0,0,0,0],     ['D',0,0,0,0,0,0]
  ];

  function beat(i, t) {
    const n = i % 6;
    const bar = Math.floor(i / 6);
    const line = phrases[(bar + [0, 8, 16, 24, 32][sea]) % phrases.length];
    const c = chords[line[0]];
    const distance = depth[sea], p = pulse[sea];
    if (n === 0) {
      const f = hz(c[0] + distance + (sea >= 3 ? 12 : 0));
      tone(t, f, f, p * 10, .084, .11, 0, score, 0, 'triangle');
      // 浅瀬では二小節ごとに広がる柔らかな弦。深海では低い声を重ねる。
      if (bar % 2 === 0 || sea >= 2) {
        for (let j = 1; j <= 3; j++) {
          const g = hz(c[j] + distance);
          const side = (j - 2) * .52;
          tone(t, g, g * 1.001, 5, .032, .64, side, score);
          tone(t, g * 1.004, g, 4.4, .014, .84, -side, score);
        }
      }
      if (bar % 4 === 2) air(t, 310, 630, 1.86, .065, .52, -.4, score);
    }
    // 旋律の裏側で潮が寄せ返す。二巡目は別の音域で応える。
    const harp = [[0,2,3,0,4,0], [0,1,0,3,0,2], [0,0,3,2,0,0], [0,3,4,0,2,4], [0,0,2,0,0,4]][sea][n];
    if (harp && (bar % 8 < 6 || bar % 3 === 0)) {
      glass(t + .023, c[harp] + (bar % 3 === 2 && harp < 3 ? 12 : 0), .033, 1.72, n < 3 ? -.41 : .48, score);
    }
    const note = line[1 + n];
    if (note) {
      const f = hz(note + distance);
      const pan = .16 * Math.sin(.3 * bar);
      if (sea === 0 || sea === 3 || Math.floor(bar / 40) % 2) {
        glass(t, note, .07, 2.12, pan, score);
      } else {
        const flute = tone(t, f * .993, f, 1.89, .061, .106, pan, score, 0, 'triangle');
        flute.frequency.setTargetAtTime(f, t + .13, .04);
        tone(t, f * 2, f * 1.998, 1.42, .013, .081, -pan, score);
      }
      if (n === 0 && (bar % 8 < 3 || sea === 4)) {
        glass(t + p * 1.5, note - 12, .025, 2.85, -.57, score);
      }
    }
  }

  function schedule() {
    if (quiet || document.hidden || ac.state !== 'running') return;
    const now = ac.currentTime;
    if (next < now) next = now + .018;
    while (next < now + .19) {
      beat(tick++, next);
      next += pulse[sea];
    }
  }

  function play(name, n = 1) {
    if (!ac || quiet || document.hidden) return;
    const t = ac.currentTime + .004;
    if (t - recent[name] < (name === 'gather' ? .15 : .065)) return;
    recent[name] = t;
    const chime = (notes, step, amp, len, offset) => notes.forEach((note, i) =>
      glass(t + offset + step * i, note, amp, len, (i % 2 ? .2 : -.2)));
    switch (name) {
      case 'click':
        tone(t, 680, 490, .11, .124, .003, 0);
        break;
      case 'shutter':
        // 幕が落ち、少し遅れてばねが戻る。
        air(t, 4600, 580, .075, .49, .002, -.09);
        tone(t, 490, 106, .073, .24, .002, 0, master, 0, 'triangle');
        air(t + .051, 1250, 5100, .128, .29, .009, .15);
        tone(t + .063, 880, 200, .047, .094, .002, .09);
        break;
      case 'call':
        chime([74, 76, 81], .085, .127, 1.56, 0);
        chime([86, 88, 93], .085, .025, 1.17, .31);
        break;
      case 'gather': {
        const f = hz(69 + [0, 2, 5, 9, 12][Math.abs(n | 0) % 5] + depth[sea]);
        tone(t, f * .77, f * 1.6, .18, .108, .009, .16, master, .23);
        tone(t + .09, f, f * 2.2, .14, .072, .008, -.13);
        break;
      }
      case 'miss':
        tone(t + .11, 270, 163, .325, .092, .015, 0);
        break;
      case 'new':
        chime(n > 1 ? [74, 81, 83, 86] : [74, 81, 86], .086, .115, 1.35, .13);
        break;
      case 'success':
        // 写真の星に応じて高い弦を一本ずつ加える。
        chime([62, 69, 74, 78, 81, 88].slice(0, 3 + n), .081, .13, 2, .12);
        chime([86, 90, 93].slice(0, n), .028, .074, 2.15, .43 + .1 * n);
        break;
      case 'whale':
        // 遠くから返る鳴き声。うなりを伴う上昇から、わずかに身を翻して沈む。
        for (const [h, a] of [[1,.155], [2,.073], [3,.032], [4.01,.021]]) {
          const w = tone(t, 99 * h, 99 * h, 4.6, a, .88, -.21, master, .81);
          w.frequency.exponentialRampToValueAtTime(172 * h, t + .72);
          w.frequency.exponentialRampToValueAtTime(177 * h, t + 1.02);
          w.frequency.exponentialRampToValueAtTime(145 * h, t + 1.7);
          w.frequency.exponentialRampToValueAtTime(79 * h, t + 3.82);
        }
        tone(t + 1.2, 235, 130, 2.7, .088, .41, .41, master, .72);
        break;
      case 'dive':
        air(t, 1000, 107, 1.82, .28, .24, 0);
        tone(t, 220, 52, 1.8, .136, .13, 0, master, .75);
        for (let j = 0; j < 7; j++) {
          const f = 240 + Math.random() * 560;
          tone(t + .11 * j, f, f * 1.8, .17, .062, .008, Math.sin(j) * .58, master, .46);
        }
        break;
      case 'finish':
        chime([74, 76, 81, 86], .18, .138, 3.4, .2);
        chime([83, 81, 78, 76, 74], .225, .14, 2.68, 1.46);
        chime([50, 57, 66, 74, 81, 88, 93, 98], .105, .107, 4.56, 2.39);
        break;
      case 'page':
        air(t, 1200, 3400, .23, .18, .046, -.26);
        air(t + .088, 2100, 560, .19, .147, .033, .36);
        break;
      case 'zoom':
        tone(t, 350, n < 0 ? 213 : 582, .093, .078, .008, 0, master, 0, 'triangle');
        break;
    }
  }

  window.Music = { start, zone, mute, play };
})();
