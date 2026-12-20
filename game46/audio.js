/* 一手泥棒　月夜のワルツと、真鍮のからくりの音 */
(() => {
  'use strict';

  let ctx, gate, orchestra, effects, noise, waves;
  let mode = 'title', floor = 1, muted = false, primed = false;
  let next = 0, lastHover = -1, tick = 0;
  const cursor = {title: 0, play: 0, end: 0};
  const hz = note => 440 * 2 ** ((note - 69) / 12);
  const family = () => mode === 'title' || mode === 'end' ? mode : 'play';
  const silent = () => muted || document.hidden;

  function volume(node, value, time) {
    node.gain.setTargetAtTime(value, ctx.currentTime, time);
  }

  function init() {
    const bus = ctx.createGain(), comp = ctx.createDynamicsCompressor();
    gate = ctx.createGain();
    gate.gain.value = silent() ? 0 : 1;
    comp.threshold.value = -14;
    comp.knee.value = 9;
    comp.ratio.value = 3;
    comp.attack.value = .004;
    comp.release.value = .2;
    bus.connect(comp).connect(gate).connect(ctx.destination);
    orchestra = ctx.createGain();
    orchestra.connect(bus);
    effects = ctx.createGain();
    effects.connect(bus);

    // 木の床と高い天井。最初の反射は左右でずらし、尾だけを柔らかく拡散する。
    const rate = ctx.sampleRate, room = ctx.createConvolver();
    const echo = ctx.createBuffer(2, Math.ceil(rate * 1.35), rate);
    noise = ctx.createBuffer(1, rate, rate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < rate; i++) samples[i] = 2 * Math.random() - 1;
    for (let side = 0; side < 2; side++) {
      const data = echo.getChannelData(side);
      let smooth = 0;
      for (let i = Math.floor(rate * .045); i < data.length; i++) {
        smooth += .35 * (Math.random() * 2 - 1 - smooth);
        data[i] = smooth * .013 * Math.sqrt(48000 / rate) * Math.exp(-5.5 * i / rate);
      }
      data[Math.floor(rate * (.021 + .011 * side))] = .13;
      data[Math.floor(rate * (.049 - .008 * side))] = -.085;
    }
    room.normalize = false;
    room.buffer = echo;
    const lowCut = ctx.createBiquadFilter();
    lowCut.type = 'highpass';
    lowCut.frequency.value = 210;
    orchestra.connect(lowCut);
    effects.connect(lowCut);
    lowCut.connect(room).connect(bus);

    function timbre(...partials) {
      return ctx.createPeriodicWave(new Float32Array(partials.length + 1),
        Float32Array.of(0, ...partials));
    }
    waves = {
      bass: timbre(1, .52, .21, .12, .06, .02),
      pluck: timbre(1, .34, .15, .04, .08, .018),
      reed: timbre(1, .07, .22, .04, .055)
    };
    document.addEventListener('visibilitychange', () => {
      volume(gate, silent() ? 0 : 1, .012);
      if (!silent()) unlock();
    });
    // 定期処理は発音時刻の先読みだけ。拍を刻むのは AudioContext の時計。
    window.setInterval(schedule, 50);
  }

  function unlock() {
    primed = true;
    if (!ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio || muted) return;
      try { ctx = new Audio({latencyHint: 'interactive'}); }
      catch { return; }
      init();
    }
    if (ctx.state !== 'running') ctx.resume().then(schedule).catch(() => {});
    else schedule();
  }

  function mute(value) {
    muted = !!value;
    if (ctx) volume(gate, silent() ? 0 : 1, .009);
    if (!muted && primed) unlock();
  }

  function scene(name, level = floor) {
    floor = level;
    if (name === mode) return;
    const old = family();
    mode = name;
    if (old !== family()) {
      if (mode === 'title' || mode === 'end') cursor[mode] = 0;
      next = ctx ? ctx.currentTime + (mode === 'end' ? 1.65 : .32) : 0;
    }
    if (ctx) volume(orchestra, mode === 'win' || mode === 'lose' ? .18 : 1, .13);
  }

  // 急な切断音を避け、金属音にも数ミリ秒の立ち上がりを取る。
  function envelope(bus, source, at, length, amp, attack, pan, hold = 0) {
    const env = ctx.createGain(), g = env.gain;
    g.setValueAtTime(0, at);
    g.linearRampToValueAtTime(amp, at + attack);
    if (hold) g.setValueAtTime(amp, at + attack + hold);
    g.exponentialRampToValueAtTime(amp * .002, at + length);
    g.linearRampToValueAtTime(0, at + length + .005);
    source.connect(env);
    if (pan && ctx.createStereoPanner) {
      const stereo = ctx.createStereoPanner();
      stereo.pan.value = pan;
      env.connect(stereo).connect(bus);
    } else env.connect(bus);
  }

  function tone(bus, type, f, at, length, amp, attack = .004, end = f, pan = 0, hold = 0) {
    const osc = ctx.createOscillator();
    if (waves[type]) osc.setPeriodicWave(waves[type]);
    else osc.type = type;
    osc.frequency.setValueAtTime(f, at);
    if (end !== f) osc.frequency.exponentialRampToValueAtTime(end, at + length * .72);
    envelope(bus, osc, at, length, amp, attack, pan, hold);
    osc.start(at);
    osc.stop(at + length + .006);
  }

  function chime(bus, note, at, length, amp, pan = 0) {
    const f = hz(note);
    tone(bus, 'sine', f, at, length, amp, .005, f, pan);
    tone(bus, 'sine', f * 2.008, at, length * .58, amp * .19, .003, f * 2, pan);
    tone(bus, 'sine', f * 4.16, at, length * .16, amp * .064, .002, f * 4.1, pan);
  }

  // 最低音と内声。1小節を八分音符6つに分け、0か省略で次の打鍵を休む。
  const chords = {
    d: [38,53,57,64], dc: [36,53,57,62], da: [45,53,57,62],
    b: [46,53,57,62], g: [43,53,58,62], eb: [39,55,58,62],
    f: [41,52,57,60], fa: [45,53,60,64], c: [36,52,55,62], ce: [40,55,60,64],
    e: [40,55,58,62], db: [47,53,57,62], as: [45,52,55,62], a: [45,52,55,61],
    D: [38,54,57,64], G: [43,54,59,62], B: [47,54,57,62], E: [40,55,59,62]
  };
  const moon = [
    ['d',69,0,0,76,77,76], ['b',74,0,0,69,0,65], ['g',67,70,74,0,0,76], ['a',73,0,0,0,69],
    ['d',74,0,76,77,0,81], ['fa',79,0,76,0,72], ['e',70,0,74,72,70], ['as',69],
    ['d',0,69,74,0,81], ['dc',79,0,77,0,76,77], ['db',74,0,0,77,0,74], ['b',72,0,0,69,0,65],
    ['g',67,0,0,74,77,76], ['eb',74,0,70,0,67], ['a',69,0,70,0,73], ['d',74]
  ];
  const dance = [
    ['f',0,72,69,0,65], ['ce',64,67,72,0,0,74], ['d',77,0,77,76,74], ['dc',69],
    ['b',0,65,70,0,74], ['fa',69,0,72,0,77], ['g',76,74,0,70,0,67], ['c',67,0,0,0,70,72],
    ['f',69,0,0,76,77,81], ['e',79,0,74,0,70], ['a',0,69,73,0,76,79], ['d',77,0,0,0,69],
    ['g',70,0,74,77,0,76], ['a',73,0,0,76,73,69], ['d',74], ['a',0,0,0,0,69,73]
  ];
  const mist = [
    ['d',65,0,0,69], ['b',0,0,0,69,74], ['g',77], ['c',76,0,0,74,72],
    ['f',69], ['e',70,0,0,69,67], ['as',74], ['a',73],
    ['b',74,0,0,77], ['g',0,0,0,77,79], ['eb',82], ['c',79,0,0,76,72],
    ['da',69,0,0,74], ['e',67,0,70,0,74], ['as',76], ['a',0,0,0,73,0,76]
  ];
  const dawn = [
    ['D',69,0,0,76,78,76], ['G',74,0,0,71], ['E',67,71,74,0,0,76], ['a',73,0,0,0,69],
    ['B',74,0,76,78,0,81], ['G',79,0,78,0,74], ['E',71,0,74,0,76], ['a',73],
    ['G',0,71,74,0,79], ['D',78,0,76,0,74], ['E',67,0,0,71,74], ['a',76,0,0,73],
    ['B',74,0,0,78,81,78], ['G',79,0,74,0,71], ['a',69,0,76,0,73], ['D',74]
  ];
  const book = {title: [dance, moon], play: [moon, dance, moon, mist], end: [dawn]};

  function score(song, i, at, beat) {
    const bar = Math.floor(i / 6), step = i % 6, part = Math.floor(bar / 16) % book[song].length;
    const line = book[song][part][bar % 16], chord = chords[line[0]];
    const sparse = song === 'play' && part === 3;
    const strings = song === 'end' || (song === 'play' && (floor >= 9 || part === 2));
    const scale = sparse ? .78 : (bar % 8 === 7 ? .82 : 1);
    const pluck = (n, len, amp, pan) =>
      tone(orchestra, 'pluck', hz(n), at, len, amp * scale, .009, hz(n), pan);
    if (!step) {
      tone(orchestra, 'bass', hz(chord[0]), at, beat * 5.2, .099 * scale, .014);
      if (strings || sparse) {
        const f = hz(chord[3]);
        tone(orchestra, 'reed', f, at, beat * 8, .021, beat * 1.4, f * 1.002, .25, beat * 2);
      }
    } else if (step === 2 || step === 4) {
      pluck(chord[1], beat * 2.4, .029, -.32);
      if (!sparse) pluck(chord[step === 2 ? 3 : 2], beat * 2.1, .027, .18);
    } else if (!sparse && (part === 1 || (song === 'play' && floor >= 5)) && step === 5) {
      pluck(chord[bar % 2 ? 2 : 3] + 12, beat * 1.7, .016, .38);
    }
    const note = line[step + 1];
    if (!note) return;
    const level = (step % 2 ? .043 : .058) * scale;
    if (part === 2 || sparse) {
      const f = hz(note - 12);
      tone(orchestra, 'reed', f, at, beat * 4, level * .95, .045, f, -.16, beat * .5);
      if (step % 2 === 0) chime(orchestra, note, at, beat * 5, level * .55, .15);
    } else chime(orchestra, note, at, beat * (step % 2 ? 3.5 : 5.6), level, -.12);
  }

  function schedule() {
    if (!ctx || ctx.state !== 'running' || silent()) return;
    const now = ctx.currentTime, song = family();
    if (next < now) next = now + .012;
    const bpm = song === 'end' ? 88 : song === 'title' ? 104 : 108 + 4 * Math.floor((floor - 1) / 4);
    const beat = 30 / bpm;
    while (next < now + .16) {
      const i = cursor[song]++;
      score(song, i, next, beat);
      next += beat * (i % 2 ? .96 : 1.04);
    }
  }

  function fx(name, n = 1) {
    if (!ctx || silent()) return;
    const now = ctx.currentTime + .003;
    const ping = (note, delay, len, amp, pan = 0) => chime(effects, note, now + delay, len, amp, pan);
    const run = (notes, gap, amp, len, delay = 0) =>
      notes.forEach((note, i) => ping(note, delay + i * gap, len, amp, i % 2 ? .23 : -.23));
    const slide = (type, from, to, len, amp, delay = 0, attack = .004, pan = 0) =>
      tone(effects, type, from, now + delay, len, amp, attack, to, pan);
    function brush(from, to, len, amp, delay = 0, attack = .003) {
      const air = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), at = now + delay;
      air.buffer = noise;
      air.connect(filter);
      filter.type = 'bandpass';
      filter.Q.value = .8;
      filter.frequency.setValueAtTime(from, at);
      filter.frequency.exponentialRampToValueAtTime(to, at + len);
      envelope(effects, filter, at, len, amp, attack, 0);
      air.start(at, Math.random() * .35);
      air.stop(at + len + .006);
    }
    switch (name) {
      case 'hover':
        if (now - lastHover < .085) return;
        lastHover = now;
        slide('pluck', 740, 690, .084, .029);
        break;
      case 'select':
        brush(4100, 900, .05, .09);
        run([69, 76], .054, .083, .38);
        break;
      case 'cancel': slide('pluck', 520, 330, .16, .068); break;
      case 'step':
        brush(1500, 540, .13, .17);
        slide('bass', 218, 119, .15, .108);
        slide('pluck', 313, 168, .12, .074, .094);
        break;
      case 'steal':
        brush(370, 5400, .25, .135, 0, .134);
        slide('sine', 280, 960, .24, .059, 0, .12);
        run([62, 65, 69, 76], .047, .095, .55);
        break;
      case 'gun':
        brush(2200, 120, .41, .48);
        slide('bass', 186, 43, .37, .27);
        slide('triangle', 620, 85, .12, .098);
        break;
      case 'push':
        brush(800, 4200, .14, .23, 0, .056);
        slide('pluck', 285, 102, .14, .138, .045);
        break;
      case 'hook':
        brush(3900, 510, .24, .135);
        for (let i = 0; i < 4; i++) slide('pluck', 1450 - i * 190, 470, .093, .075, i * .044);
        break;
      case 'swap':
        slide('sine', 330, 990, .31, .082, 0, .097, -.55);
        slide('sine', 990, 330, .31, .082, 0, .097, .55);
        run([74, 81], .048, .072, .42, .126);
        break;
      case 'king':
        brush(750, 4300, .26, .24, 0, .11);
        slide('reed', 405, 95, .31, .123);
        slide('bass', 270, 76, .3, .14, .062);
        break;
      case 'hit':
        brush(3100, 1350, .087, .33);
        slide('bass', 230, 70, .19, .196);
        slide('sine', 1160, 1090, .26, .063);
        break;
      case 'hurt':
        brush(950, 115, .25, .27);
        slide('bass', 255, 87, .4, .19);
        slide('reed', 339, 111, .34, .14, .039);
        break;
      case 'chain': {
        const i = Math.max(0, Math.min(4, Math.round(n) - 1));
        run([69, 74, 77, 81, 84, 86].slice(i, i + 2), .079, .119, .71);
        ping(62, .08, .48, .069);
        break;
      }
      case 'break':
        brush(5300, 800, .35, .26);
        slide('bass', 141, 46, .55, .2);
        run([81, 74, 86, 77, 69], .063, .081, .51);
        break;
      case 'tick':
        brush(3700, 2400, .049, .117);
        slide('pluck', ++tick % 2 ? 1110 : 880, 760, .096, .075);
        break;
      case 'undo':
        brush(4500, 530, .25, .19, 0, .11);
        run([76, 69, 65, 62], .046, .061, .28);
        break;
      case 'start': run([57, 62, 65, 69], .084, .085, .8); break;
      case 'clear':
        ping(50, 0, 2, .14);
        run([62, 69, 76, 77, 81], .104, .104, 1.15);
        ping(74, .416, 1.62, .087);
        break;
      case 'fail':
        slide('pluck', 341, 205, .66, .108);
        slide('bass', 165, 110, .67, .116, .11);
        break;
      case 'final':
        [38, 50, 57, 62].forEach((v, i) => ping(v, i * .084, 3.1, .11));
        run([69, 76, 78, 81, 86], .145, .096, 1.65, .31);
        run([62, 69, 74], .039, .09, 2.35, 1.2);
        break;
    }
  }
  window.Music = {unlock, mute, scene, fx};
})();
