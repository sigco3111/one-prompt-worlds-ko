// 空街ベーカリーの音楽と効果音。音素材はすべて Web Audio で合成する。
(() => {
  'use strict';

  // ニ長調、八分の六拍子。旋律の数字は音階、- は伸ばし、. は休み。
  const scale = [57, 62, 64, 66, 67, 69, 71, 73, 74, 76];
  const chords = {
    D: [50, 57, 62, 66, 69], F: [42, 57, 61, 66, 69],
    G: [43, 59, 62, 67, 71], A: [45, 57, 61, 64, 69],
    B: [47, 59, 62, 66, 71], E: [40, 59, 64, 67, 71],
    S: [45, 57, 62, 64, 69]
  };
  const tunes = [
    ['D3--.12', 'F5--32-', 'G1--.35', 'A2---..', 'B3-56-8', 'G6--5-4', 'A2-35-7', 'D8---..'],
    ['G..568-', 'D5--3--', 'E4-32-1', 'A2--.35', 'B6--.87', 'F5---32', 'G1--4-2', 'S2---..'],
    ['B8--.69', 'A7--5--', 'D3-58-9', 'G6---..', 'E4-6.54', 'B3--1-2', 'G4---31', 'A2---..'],
    ['D1-23--', 'G.46.85', 'F3--5-3', 'B6---..', 'E.21.24', 'A5-72--', 'D3--2-1', 'D1---..']
  ];
  // 島ごとに楽節の順序、テンポ、伴奏、旋律の音色を変える。
  const orders = ['0313', '013203', '130213', '203123', '021303', '302313'];
  const pulse = [.304, .276, .257, .281, .245, .308];
  const picking = [
    [0, 2, 3, 1, 3, 2], [0, 1, 2, 4, 3, 1],
    [0, 2, 4, 3, 1, 2], [0, 1, 3, 2, 4, 3]
  ];
  let ctx, out, music, space, waves, breath, timer;
  let muted = false, stage = 0, beat = 0, next = 0, hush = 0, chord = chords.D;
  const last = new Map();

  function init() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    out = ctx.createGain();
    out.gain.value = muted ? 0 : .8;
    out.connect(ctx.destination);

    // 短く柔らかい反射音。残響は一度だけ返す。
    space = ctx.createDelay();
    space.delayTime.value = .172;
    const damp = ctx.createBiquadFilter();
    damp.frequency.value = 1750;
    const wet = ctx.createGain();
    wet.gain.value = .16;
    space.connect(damp).connect(wet).connect(out);
    music = ctx.createGain();
    music.connect(out);
    music.connect(space);
    const wave = (...partials) => ctx.createPeriodicWave(new Float32Array(partials.length + 1), [0, ...partials]);
    waves = {
      string: wave(1, .38, .21, .085, .03, .038),
      flute: wave(1, .17, .065, .012, .016),
      wood: wave(1, .07, .06, .28, .03, 0, .025),
      glass: wave(1, .015, .2, .04, .03, .07)
    };
    breath = ctx.createBuffer(1, Math.floor(ctx.sampleRate * .4), ctx.sampleRate);
    const data = breath.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  function voice(source, t, length, level, attack, pan, bus) {
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(level, t + attack);
    amp.gain.exponentialRampToValueAtTime(level * .001, t + length);
    const side = ctx.createStereoPanner();
    side.pan.value = pan;
    source.connect(amp).connect(side).connect(bus);
    if (bus === out && length > .24) side.connect(space);
  }

  function note(type, key, t, length, level, pan = 0, bus = out, bend = 0) {
    const osc = ctx.createOscillator();
    osc.setPeriodicWave(waves[type]);
    const hz = 440 * Math.pow(2, (key - 69) / 12);
    osc.frequency.setValueAtTime(hz, t);
    if (bend) osc.frequency.exponentialRampToValueAtTime(hz * Math.pow(2, bend / 12), t + length * .62);
    const attack = type === 'flute' ? .087 : type === 'string' ? .009 : .004;
    voice(osc, t, length, level, attack, pan, bus);
    osc.start(t);
    osc.stop(t + length);
  }

  function puff(t, hz, length, level, bus = out) {
    const src = ctx.createBufferSource();
    src.buffer = breath;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = hz;
    src.connect(filter);
    voice(filter, t, length, level, length * .17, .12, bus);
    src.start(t, Math.random() * .08, length);
  }

  function score(step, t) {
    const order = orders[stage];
    const phrase = Math.floor(step / 48);
    const bar = Math.floor(step / 6) % 8;
    const i = step % 6;
    const line = tunes[order[phrase % order.length]][bar];
    chord = chords[line[0]];
    const turn = Math.floor(phrase / order.length);
    const rest = (phrase + turn) % 5 === 2;
    const arpeggio = picking[(bar + phrase + turn) % picking.length];
    const rich = stage >= 2 && stage < 5;
    const part = arpeggio[i];
    if (!i) {
      note('string', chord[0], t, 2.1, .082, -.1, music);
      if (stage >= 3) note('flute', chord[2], t, 2.7, .023, .25, music);
    } else if ((rich || i !== 5) && (stage || i % 2)) {
      note('string', chord[part], t + (i % 3 ? .016 : 0), 1.26, i === 3 ? .046 : .033, -.33, music);
    }
    if (rich && (i === 3 || (stage === 4 && i === 5))) puff(t, 2850, .125, .021, music);
    if (rest && i === 3) note('glass', chord[3] + 12, t, 1.6, .02, .38, music);
    const c = line[i + 1];
    if (c === '.' || c === '-' || rest || (stage === 0 && bar > 3)) return;
    let count = 1;
    while (line[i + 1 + count] === '-') count++;
    const flute = (phrase + stage + turn) % 3 === 0;
    const len = pulse[stage] * count + .62;
    note(flute ? 'flute' : 'wood', scale[c], t + .025, flute ? len * 1.5 : len, flute ? .046 : .052, .22, music);
    if (stage >= 4 && count >= 3) note('glass', scale[c] + 12, t + .042, len, .011, .45, music);
  }

  // 先読みは短く保ち、重いフレームの後に過去の音をまとめて鳴らさない。
  function pump() {
    if (muted || document.hidden || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    next = Math.max(now + .008, next);
    while (next < now + .145) {
      score(beat++, next);
      next += pulse[stage];
    }
  }

  function sync() {
    if (!ctx) return;
    clearInterval(timer);
    if (document.hidden) {
      ctx.suspend().catch(() => {});
      return;
    }
    out.gain.setTargetAtTime(muted ? 0 : .8, ctx.currentTime, .012);
    if (muted) return;
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    timer = setInterval(pump, 55);
    pump();
  }

  function unlock() {
    if (ctx && ctx.state === 'running') return;
    if (!ctx) {
      if (!(window.AudioContext || window.webkitAudioContext)) return;
      // 音声デバイスを開けない環境でも、同じ操作のゲーム処理は続ける。
      try {
        init();
      } catch {
        if (ctx) ctx.close().catch(() => {});
        ctx = null;
        return;
      }
      document.addEventListener('visibilitychange', sync);
    }
    sync();
  }

  function mute(value) {
    muted = !!value;
    sync();
  }

  function scene(index) {
    if (!Number.isInteger(index) || index < -1 || index > 4 || stage === index + 1) return;
    stage = index + 1;
    beat = 0;
    chord = chords.D;
    last.clear();
    if (ctx) {
      const t = ctx.currentTime;
      next = t + (stage === 5 ? 1.55 : .28);
      music.gain.cancelScheduledValues(t);
      music.gain.setTargetAtTime(.05, t, .065);
      music.gain.setTargetAtTime(1, next - .04, .14);
    }
  }

  // 自動配送の音は間引き、操作音と町の節目を優先する。
  const delay = {click:.045, select:.055, rotate:.05, invalid:.16, place:.085, undo:.1,
    send:1.7, bake:1.3, deliver:1, grow:.48, clear:1, finish:1};
  function play(name, variation = 0) {
    if (!ctx || muted || document.hidden || !(name in delay)) return;
    const t = ctx.currentTime + .008;
    if (t - (last.get(name) ?? -10) < delay[name]) return;
    if (t < hush && ['send','bake','deliver','grow'].includes(name)) return;
    last.set(name, t);
    const v = Math.abs(variation | 0) % 3;
    const hit = (kind, key, len, level, after = 0, bend = 0) =>
      note(kind, key, t + after, len, level, 0, out, bend);
    switch (name) {
      case 'click': hit('wood', 79, .086, .061, 0, -8); break;
      case 'select':
        hit('wood', 69, .21, .085);
        hit('wood', 76, .32, .074, .056);
        break;
      case 'rotate':
        hit('wood', 67 + v, .135, .088, 0, 6);
        hit('wood', 81, .105, .052, .059, -5);
        break;
      case 'invalid':
        hit('string', 55, .21, .103, 0, -4);
        hit('wood', 48, .22, .094, .083, -3);
        break;
      case 'place':
        puff(t, 490, .21, .13);
        hit('wood', 53, .31, .21, 0, -11);
        hit('string', 62, .57, .125, .036);
        hit('wood', 69, .65, .095, .088);
        break;
      case 'undo':
        hit('wood', 74, .24, .088, 0, -3);
        hit('wood', 62, .35, .095, .077);
        break;
      case 'send': puff(t, 1460, .19, .047); break;
      case 'bake': hit('glass', chord[2 + v] + 12, .81, .041); break;
      case 'deliver':
        hit('wood', chord[1 + v], .36, .067);
        hit('glass', chord[2 + v] + 12, .58, .039, .089);
        break;
      case 'grow':
        [62, 66, 69, 74].forEach((k, i) => hit('glass', k, .92, .072, i * .081));
        break;
      case 'clear':
      case 'finish': {
        const final = name === 'finish';
        const keys = final ? [50, 57, 62, 66, 69, 74, 78, 76, 81, 86] : [57, 62, 66, 69, 76, 74];
        hush = t + 2;
        keys.forEach((k, i) => hit(i < 4 ? 'string' : 'glass', k, 1.8, i < 5 ? .095 : .064, .115 * i));
        [50, 66, 69].forEach(k => hit('flute', k, 2.25, .048, final ? 1.03 : .58));
        break;
      }
    }
  }

  window.BakeryAudio = {unlock, mute, scene, play};
})();
