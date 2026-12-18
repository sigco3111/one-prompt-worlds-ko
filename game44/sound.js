// 鈴狐夜行　音楽と効果音。発音の素材もすべて起動時に合成する。
(() => {
  'use strict';
  const tau = Math.PI * 2;
  const rate = 24000;
  let ac, master, music, sounds, muted = false, attempted = false;
  let mode = 'title', chapter = 1, pulse = 0, nextTime = 0;
  const positions = {}, samples = {}, last = {}, pending = [];
  const inPlay = () => !!ac && !muted && !document.hidden;
  const rand = () => Math.random() * 2 - 1;
  const env = (s, t) => Math.exp(-t / s);

  // 同じ素材を毎打作り直さず、音高・弦の曲げ・強弱を演奏時に変える。
  function sample(id, hz, seconds, f) {
    pending.push(() => {
      const data = new Float32Array(Math.round(rate * seconds));
      for (let i = 0; i < data.length; i++) {
        const t = i / rate;
        data[i] = f(t, tau * hz * t) * Math.min(1, i / 18, (data.length - i - 1) / 200);
      }
      samples[id] = { data, hz };
    });
  }

  function makeInstruments() {
    // 箏。爪が触れる雑音、立ち上がりの張力、倍音ごとに異なる減衰。
    sample('string', 330, 2.85, (t, p) => {
      const x = p + .52 * (1 - env(.022, t));
      return .47 * Math.sin(x) * env(.51, t)
        + .17 * Math.sin(x * 2.001) * env(.36, t)
        + .16 * Math.sin(x * 3.006) * env(.25, t)
        + .095 * Math.sin(x * 5.022) * env(.15, t)
        + .065 * Math.sin(x * 8.084) * env(.08, t)
        + .14 * rand() * env(.006, t);
    });
    // 低弦は弦の擦れる気配と少しうなる低音を残す。
    sample('low', 110, 3.2, (t, p) =>
      (.44 * Math.sin(p) + .18 * Math.sin(p * 1.005)) * env(.8, t)
      + (.15 * Math.sin(p * 2) + .1 * Math.sin(p * 3.007)) * env(.38, t)
      + (.045 * Math.sin(p * 6.04) + .04 * rand()) * env(.052, t));
    // 篠笛の息。ピッチと息継ぎの抑揚は音符に応じて後からつける。
    let air = 0;
    sample('flute', 480, 4, (t, p) => {
      const wind = rand() - air;
      air += wind * .32;
      return (.62 + .12 * Math.sin(t * 25) + air * .12) *
        (Math.sin(p) + .17 * Math.sin(2 * p) + .08 * Math.sin(3 * p))
        + air * (.036 + .17 * env(.09, t));
    });
    sample('bell', 880, 2.9, (t, p) =>
      (.36 * Math.sin(p) + .19 * Math.sin(p * 1.003)) * env(.54, t)
      + .17 * Math.sin(p * 2.65) * env(.23, t)
      + .12 * Math.sin(p * 4.19) * env(.14, t)
      + .07 * Math.sin(p * 6.38) * env(.07, t));
    sample('drum', 92, 1.3, (t, p) => {
      const x = p + 8 * (1 - env(.022, t));
      return .61 * Math.sin(x) * env(.21, t)
        + .24 * Math.sin(1.584 * x) * env(.085, t)
        + (.22 * rand() + .15 * Math.sin(4.1 * p)) * env(.012, t);
    });
    sample('wood', 550, .2, (t, p) =>
      (.5 * Math.sin(p) + .24 * Math.sin(p * 2.46) + .12 * Math.sin(4.07 * p)) *
      env(.025, t) + .28 * rand() * env(.004, t));
    sample('wind', 1, 1, () => {
      air += (rand() - air) * .16;
      return air;
    });
  }

  // タイトル表示中の空き時間に、一音色ずつ初回の計算を済ませておく。
  makeInstruments();
  function prepare() {
    if (!pending.length) return;
    pending.shift()();
    if (pending.length) window.requestIdleCallback(prepare);
  }
  if (window.requestIdleCallback) window.requestIdleCallback(prepare);

  function volume(output, value) {
    const g = ac.createGain();
    g.gain.value = value;
    g.connect(output);
    return g;
  }

  function setup() {
    master = volume(ac.destination, 0);
    const limiter = ac.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.ratio.value = 6;
    limiter.knee.value = 7;
    limiter.attack.value = .003;
    limiter.release.value = .16;
    limiter.connect(master);
    // 左右で異なる反射音を混ぜ、音の奥行きを作る。
    const room = ac.createConvolver();
    const ir = ac.createBuffer(2, Math.round(ac.sampleRate * 1.85), ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const data = ir.getChannelData(c);
      let y = 0, fade = 1;
      const decay = Math.exp(-1 / (.29 * ac.sampleRate));
      for (let i = 0; i < data.length; i++) {
        y += (rand() - y) * .38;
        fade *= decay;
        if (i > .023 * ac.sampleRate) data[i] = y * fade;
      }
    }
    room.buffer = ir;
    room.connect(volume(limiter, .52));
    sounds = volume(limiter, 1);
    sounds.connect(volume(room, .4));
    const band = volume(limiter, 1);
    band.connect(room);
    music = volume(band, 1);
    while (pending.length) pending.shift()();
    for (const s of Object.values(samples)) {
      s.buf = ac.createBuffer(1, s.data.length, rate);
      s.buf.copyToChannel(s.data, 0);
      delete s.data;
    }
    sync();
    setInterval(schedule, 48);
  }

  function sync() {
    if (!ac) return;
    master.gain.setTargetAtTime(inPlay() ? .86 : 0, ac.currentTime, .016);
    nextTime = ac.currentTime + .045;
  }
  document.addEventListener('visibilitychange', sync);

  function unlock() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    if (!ac && !attempted) {
      attempted = true;
      try {
        ac = new Context();
        setup();
      } catch {
        ac = null;
        return;
      }
    }
    if (ac && ac.state !== 'running') ac.resume().catch(() => {});
  }
  function mute(flag) {
    if (muted === !!flag) return;
    muted = !!flag;
    sync();
  }

  // 発音時刻はすべて AudioContext の時計で指定する。
  function voice(bus, instrument, t, hz, gain, duration, pan = 0, rise = .002, drop = 0) {
    const { buf, hz: base } = samples[instrument];
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.playbackRate.setValueAtTime(hz / base, t);
    if (drop) src.playbackRate.exponentialRampToValueAtTime(hz / base * drop, t + duration * .82);
    const g = ac.createGain(), a = g.gain;
    a.setValueAtTime(0, t);
    a.linearRampToValueAtTime(gain, t + rise);
    a.setValueAtTime(gain, t + duration * .66);
    a.linearRampToValueAtTime(0, t + duration);
    src.connect(g);
    if (pan) {
      const pos = ac.createStereoPanner();
      pos.pan.value = pan;
      g.connect(pos).connect(bus);
    } else g.connect(bus);
    src.start(t);
    src.stop(t + duration + .01);
    return src.detune;
  }

  // ひと桁が八分音符、5 が中央のレ。数字間の余白で笛の音を伸ばす。
  const scale = [[0, 3, 5, 7, 10], [0, 2, 5, 7, 10], [0, 1, 5, 7, 10]];
  const dawn = [0, 2, 4, 7, 9];
  const verse = [
    [0, '8--79-85'], [4, '7-5----7'], [2, '8-9-a-98'], [0, '5-----67'],
    [1, '8--79-8-'], [2, '7-569-7-'], [3, '8---7-6-'], [0, '5-------'],
    [4, 'a--98--7'], [2, '9-7----8'], [0, 'a-9-8-57'], [3, '8---5678'],
    [1, 'b--a8-9-'], [4, '7--59-7-'], [3, '8-769-8-'], [0, '5-------'],
    [2, '7----579'], [4, 'a---9--7'], [0, '8-7-5--6'], [1, '8------8'],
    [2, '9---7-9a'], [4, 'c--ba-9-'], [3, '8---7--6'], [3, '8-----79'],
    [0, 'a--98-57'], [4, '9--7---5'], [1, '6-8-b-a9'], [2, '7----789'],
    [0, 'a--8b-a-'], [4, '9-78a-9-'], [3, '8-7-6--7'], [0, '5-------']
  ];
  const storm = [
    [0, '58-58-9a'], [0, '8-5--578'], [4, '79-79-ac'], [3, 'a-98--78'],
    [1, '6--86-8b'], [2, '7--97-9c'], [3, 'a-98-76-'], [0, '5-----78'],
    [0, 'a--8a-bc'], [2, '9-7--789'], [4, 'c-9-a-97'], [3, '8------7'],
    [1, 'b-8-a-89'], [4, '7-5-9-7-'], [3, '876-7-86'], [0, '5---585-']
  ];
  function note(d) {
    const steps = mode === 'end' ? dawn : scale[chapter - 1];
    return 146.83238 * 2 ** (Math.floor(d / 5) + steps[(d + 50) % 5] / 12);
  }

  function score(t, beat) {
    const bar = Math.floor(pulse / 8), k = pulse % 8;
    const boss = mode === 'boss', soft = !boss && mode !== 'battle';
    const song = boss && bar % 24 < 16 ? storm : verse;
    const [bass, line] = song[bar % song.length];
    const fifth = [3, 4, 5, 5, 7][bass];
    const pluck = (d, v, p, dt = 0) =>
      voice(music, 'string', t + dt, note(d), v, 1.65, p);
    if (!k || (k === 4 && !soft)) {
      voice(music, 'low', t, note(!k ? bass - 5 : fifth - 5), !k ? .129 : .085, beat * 5);
    }
    // 箏の右手と左手。章と節で分散和音の流れを変える。
    const flip = (Math.floor(bar / 4) + chapter) % 2;
    if (k === 0 || (k === 3 && !soft)) pluck(k ? bass + 5 : bass, .08, -.3);
    if (k === 2 || k === 6) pluck(k === (flip ? 2 : 6) ? fifth : bass + 5, .063, .27);
    if (k === 5 && bar % 4 === 3) {
      [bass, fifth, bass + 5, fifth + 5].forEach((d, i) => pluck(d, .054, -.3 + i * .2, beat * i * .3));
    }
    if (!soft) {
      if (!k || k === 4 || (boss && [3, 6].includes(k)) || (k === 7 && bar % 2)) {
        voice(music, 'drum', t, k % 4 ? 139 : 90, (k % 4 ? .047 : .091) * (boss ? 1.34 : 1), .62);
      }
      if (k === 2 || k === 6 || (boss && k % 2)) {
        voice(music, 'wood', t, k % 2 ? 450 : 673, k % 2 ? .018 : .032, .15, .31);
      }
    }
    if (line[k] === '-') {
      if (k === 6 && bar % 8 === 7) voice(music, 'bell', t, note(10), .046, 2, -.35);
      return;
    }
    const d = parseInt(line[k], 16);
    let len = 1;
    while (line[k + len] === '-') len++;
    if (len === 1 || (Math.floor(bar / 4) + chapter) % 3 === 0 || mode === 'reward') {
      pluck(d, .099, -.11);
    } else {
      const dur = beat * len * .94;
      const bend = voice(music, 'flute', t, note(d), .074, dur, .12, .064);
      bend.setValueAtTime(-38, t);
      bend.linearRampToValueAtTime(0, t + .092);
      for (let i = 2; i * .094 < dur; i++) {
        bend.linearRampToValueAtTime(i % 2 ? -9 : 9, t + .094 * i);
      }
      if (boss || (k === 0 && bar % 4 === 0)) pluck(d - 5, .075, -.23);
    }
  }

  function schedule() {
    if (!inPlay() || mode === 'pause' || ac.state !== 'running') return;
    const bpm = ({ title: 76, battle: 97, boss: 125, reward: 81, end: 72 })[mode] || 90;
    const beat = 30 / (bpm + (chapter - 1) * 4);
    if (nextTime < ac.currentTime) nextTime = ac.currentTime + .015;
    while (nextTime < ac.currentTime + .17) {
      score(nextTime, beat);
      nextTime += beat;
      pulse++;
    }
  }

  function scene(name, part = 1) {
    part = Math.max(1, Math.min(3, part | 0));
    if (name === mode && part === chapter) return;
    // 楽章ごとに続きを記憶。短い戦いが続いても冒頭ばかりを繰り返さない。
    positions[mode + chapter] = pulse;
    mode = name;
    chapter = part;
    pulse = positions[mode + chapter] || (mode === 'reward' ? 64 : 0);
    if (ac) {
      music.gain.setTargetAtTime(mode === 'pause' ? .03 : 1, ac.currentTime, .08);
      nextTime = ac.currentTime + (mode === 'reward' || mode === 'end' ? .85 : .13);
    }
  }

  function play(name, n = 1) {
    if (!inPlay()) return;
    const now = ac.currentTime;
    const gap = ({ hover: .08, wall: .034, bell: .025, hit: .018 })[name] || .009;
    if (last[name] !== undefined && now - last[name] < gap) return;
    last[name] = now;
    const fx = (id, f, v, len, delay = 0, pan = 0, rise = .002, end = 0) =>
      voice(sounds, id, now + delay, f, v, len, pan, rise, end);
    const chime = (degrees, gap, v) => degrees.forEach((d, i) =>
      fx('bell', note(d), v * (1 - .06 * i), 1.45, gap * i, .16 * Math.sin(2 * i)));
    const roll = (degrees, gap, v) => degrees.forEach((d, i) =>
      fx('string', note(d), v, 1.5, gap * i, .22 * Math.sin(2 * i)));
    const index = Math.max(0, (n | 0) - 1);
    const d = 5 + (index < 9 ? index : 5 + (index - 9) % 5);
    switch (name) {
      case 'ui':
        fx('wood', 721, .15, .12);
        fx('string', note(8), .15, .38);
        break;
      case 'hover':
        fx('wood', 864, .083, .085);
        break;
      case 'start':
        fx('drum', 104, .26, .87);
        roll([0, 3, 5, 7, 8, 10], .064, .178);
        chime([8, 10], .315, .168);
        break;
      case 'launch':
        fx('wind', .42, .31, .21, 0, 0, .03, 3.75);
        fx('string', note(3), .245, .18, 0, 0, .003, 2.1);
        fx('bell', note(10), .119, .46, .038);
        break;
      case 'wall':
        fx('wood', 436 + 22 * rand(), .19, .104);
        break;
      case 'hit':
      case 'kill': {
        const kill = name === 'kill';
        fx('drum', kill ? 105 : 153, kill ? .31 : .19, .33);
        fx('wood', 612, .155, .098);
        fx('string', note(d), .275, .65, .003);
        if (kill) chime([d + 1, d + 3], .059, .176);
        else if (n >= 3) fx('bell', note(d), .104, .49, .014);
        break;
      }
      case 'bell':
        chime([10, 13], .054, .235);
        fx('wood', 735, .118, .13);
        break;
      case 'hurt':
        fx('wind', 1.5, .38, .31, 0, 0, .009, .19);
        fx('drum', 137, .43, .74, 0, 0, .002, .48);
        fx('string', note(4), .273, .36, 0, 0, .003, .56);
        break;
      case 'heal':
        chime([8, 10, 12], .096, .176);
        break;
      case 'equip':
        roll([5, 7, 10], .058, .21);
        fx('bell', note(13), .149, 1.15, .13);
        break;
      case 'power':
        fx('wind', .42, .37, .59, 0, 0, .15, 3.28);
        fx('drum', 86, .325, .96);
        roll([0, 3, 5, 7, 8, 10, 12, 13], .038, .174);
        chime([10, 13, 15], .13, .14);
        break;
      case 'win':
        fx('drum', 92, .245, .82);
        roll([3, 5, 7, 8, 10], .104, .196);
        chime([8, 10], .417, .193);
        break;
      case 'lose':
        fx('drum', 74, .265, .95);
        roll([8, 7, 5, 3, 0], .178, .176);
        break;
      case 'finish':
        fx('drum', 88, .28, .82);
        roll([0, 3, 5, 7, 8, 10, 8, 12, 10], .133, .212);
        chime([8, 10, 13, 10], .355, .195);
        break;
    }
  }

  window.Oto = { unlock, mute, scene, play };
})();
