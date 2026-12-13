/* 弦、笛、太鼓、鈴を発音ごとに合成する。録音素材は使わない。 */
(() => {
  'use strict';
  let ac, master, score, fx, air, timer;
  let enabled = false, act = 1, bar = 0, next = 0, lastTap = -1;
  const hz = n => 146.8324 * 2 ** (n / 12);
  const random = (a, b) => a + (b - a) * Math.random();
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function gain(target, volume) {
    const node = ac.createGain();
    node.gain.value = volume;
    node.connect(target);
    return node;
  }
  function init() {
    const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Context) return false;
    ac = new Context();
    const limiter = ac.createDynamicsCompressor();
    limiter.threshold.value = -12;
    limiter.knee.value = 9;
    limiter.ratio.value = 5;
    limiter.attack.value = .004;
    limiter.release.value = .2;
    limiter.connect(ac.destination);
    master = gain(limiter, 0);
    const room = gain(master, .9);
    for (const [time, level, cutoff, pan] of [[.181, .19, 3100, -.5], [.312, .14, 2200, .45]]) {
      const echo = ac.createDelay(1);
      echo.delayTime.value = time;
      const wall = ac.createBiquadFilter();
      wall.type = 'lowpass';
      wall.frequency.value = cutoff;
      const spread = ac.createStereoPanner();
      spread.pan.value = pan;
      room.connect(echo);
      echo.connect(wall);
      wall.connect(gain(echo, .26));
      wall.connect(spread);
      spread.connect(gain(master, level));
    }
    fx = gain(room, .73);
    score = gain(room, .32);
    air = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
    const samples = air.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = random(-1, 1);
    return true;
  }
  function envelope(target, t, length, volume, attack) {
    const g = gain(target, 0);
    const a = g.gain;
    a.setValueAtTime(0, t);
    a.linearRampToValueAtTime(volume, t + attack);
    a.exponentialRampToValueAtTime(.00001, t + length);
    return g;
  }
  function tone(bus, t, frequency, length, volume, ratio = 1, attack = .007) {
    const osc = ac.createOscillator();
    osc.frequency.setValueAtTime(frequency * ratio, t);
    if (ratio !== 1) osc.frequency.exponentialRampToValueAtTime(frequency, t + Math.min(.096, length / 2));
    osc.connect(envelope(bus, t, length, volume, attack));
    osc.start(t);
    osc.stop(t + length + .01);
  }
  function breath(bus, t, frequency, length, volume, attack) {
    const noise = ac.createBufferSource();
    noise.buffer = air;
    noise.loop = true;
    const shell = ac.createBiquadFilter();
    shell.type = 'bandpass';
    shell.frequency.value = frequency;
    shell.Q.value = 1.9;
    noise.connect(shell);
    shell.connect(envelope(bus, t, length, volume, attack));
    noise.start(t, random(0, 1));
    noise.stop(t + length + .02);
  }

  // 撥弦の短い初期振動を、端数周期も補間しながらローパス帰還させる。
  function string(bus, t, n, volume, length = 2, pan = 0) {
    const f = hz(n) * random(.997, 1.003), rate = ac.sampleRate;
    const period = rate / f;
    const total = Math.floor(length * rate);
    const buffer = ac.createBuffer(1, total, rate);
    const wave = buffer.getChannelData(0);
    const cycle = Math.floor(period), frac = period - cycle;
    const fall = Math.exp(-5.2 / (length * f));
    const finger = random(.16, .27);
    for (let i = 0; i <= cycle + 1; i++) {
      const u = i / period;
      const displacement = u < finger ? u / finger : (1 - u) / (1 - finger);
      wave[i] = (displacement - .5) * 1.7 + random(-.091, .091);
    }
    for (let i = cycle + 2; i < total; i++) {
      const j = i - cycle;
      const middle = wave[j] * (1 - frac) + wave[j - 1] * frac;
      const sides = (wave[j - 1] + wave[j + 1]) * (1 - frac) + (wave[j - 2] + wave[j]) * frac;
      wave[i] = (.66 * middle + .17 * sides) * fall;
    }
    const source = ac.createBufferSource();
    source.buffer = buffer;
    const spread = ac.createStereoPanner();
    spread.pan.value = pan;
    spread.connect(bus);
    const level = gain(spread, 0);
    level.gain.setValueAtTime(0, t);
    level.gain.linearRampToValueAtTime(volume, t + .003);
    level.gain.setValueAtTime(volume, t + length * .72);
    level.gain.linearRampToValueAtTime(0, t + length);
    source.connect(level);
    source.start(t);
    tone(spread, t, f * 1.002, length, volume * .29, 1.04);
    tone(spread, t, 240, .085, volume * .22, 1.26);
  }
  function flute(bus, t, n, volume, length) {
    const f = hz(n);
    const bend = ac.createOscillator();
    bend.frequency.value = random(4.1, 5.1);
    const wind = gain(bus, 0);
    wind.gain.setValueAtTime(0, t);
    wind.gain.linearRampToValueAtTime(volume, t + .18);
    wind.gain.linearRampToValueAtTime(volume * .54, t + length * .66);
    wind.gain.exponentialRampToValueAtTime(.00001, t + length);
    for (const [overtone, amount] of [[1, 1], [2.001, .12], [3.002, .032]]) {
      const osc = ac.createOscillator();
      osc.frequency.setValueAtTime(f * overtone * .962, t);
      osc.frequency.linearRampToValueAtTime(f * overtone, t + .119);
      const wobble = gain(osc.detune, 0);
      wobble.gain.setValueAtTime(0, t);
      wobble.gain.linearRampToValueAtTime(9, t + length * .56);
      bend.connect(wobble);
      osc.connect(gain(wind, amount));
      osc.start(t);
      osc.stop(t + length);
    }
    bend.start(t);
    bend.stop(t + length);
    breath(bus, t, f * 2.7, length, volume * .64, .116);
  }
  function drum(t, f, vol) {
    tone(fx, t, f, .68, vol, 1.92, .004);
    tone(fx, t, f * 1.48, .37, vol * .46, 1.58, .003);
    breath(fx, t, 900, .168, vol * .37, .005);
  }
  function bell(bus, t, n, volume, length) {
    const f = hz(n);
    for (const [ratio, level, sustain] of [[1, 1, 1], [1.003, .32, .83], [2.02, .16, .74], [2.78, .08, .45], [4.19, .04, .36]]) {
      tone(bus, t, ratio * f, length * sustain, volume * level, 1, .012);
    }
  }
  function click(t, f, vol) {
    tone(fx, t, f, .117, vol, 1.097, .002);
    tone(fx, t, f * 1.63, .093, vol * .71, 1.18, .001);
    breath(fx, t, 2200, .086, vol * .43, .001);
  }
  function play(id) {
    if (!enabled || !ac) return;
    const t = ac.currentTime + .012;
    const run = (notes, beat, level) => {
      notes.forEach((n, i) => string(fx, t + beat * i, n, level, 1.3, .06 * i - .1));
    };
    switch (id) {
      case 'tap':
        if (t - lastTap > .04) click(t, random(562, 618), .118);
        lastTap = t;
        break;
      case 'build':
        click(t, 394, .18);
        click(t + .078, 487, .16);
        string(fx, t + .121, 12, .241);
        bell(fx, t + .209, 19, .063, 1.22);
        break;
      case 'recruit':
        drum(t, 96, .254);
        drum(t + .138, 126, .232);
        string(fx, t + .18, 7, .2);
        break;
      case 'march':
        drum(t, 81, .205);
        click(t + .095, 274, .13);
        click(t + .15, 312, .16);
        breath(fx, t, 1280, .57, .118, .129);
        break;
      case 'turn':
        click(t, 408, .095);
        breath(fx, t + .017, 1800, .32, .109, .07);
        string(fx, t + .084, pick([7, 12, 14]), .104, .87);
        break;
      case 'loss':
        drum(t, 66, .297);
        run([5, 2, -5], .145, .16);
        break;
      case 'trade':
        run([12, 16, 19], .073, .134);
        bell(fx, t + .214, 28, .06, 1.35);
        break;
      case 'capture':
        drum(t, 90, .3);
        run([0, 7, 12, 19], .084, .209);
        bell(fx, t + .34, 24, .082, 1.87);
        break;
      case 'united':
      case 'won': {
        const final = id === 'won';
        bell(fx, t, -5, .176, 5);
        drum(t, 73, .27);
        drum(t + .184, 98, .239);
        run(final ? [0, 7, 11, 14, 19, 24] : [0, 5, 7, 12, 14, 19], .128, .228);
        flute(fx, t + .617, 19, .109, 1.84);
        flute(fx, t + 1.68, final ? 24 : 14, .105, 2.32);
        if (final) bell(fx, t + 1.72, 12, .107, 4);
        break;
      }
    }
  }

  // 間を残す六拍の箏。章ごとに音階と低音の流れを変え、数小節おきに笛が応じる。
  const motifs = [
    [[0, 2, 3, 5], [4, 3, 2, 0], [5, 4, 3, 1], [0, 1, 2, 3], [3, 5, 6, 5], [2, 1, 0, -2]],
    [[0, 1, 3, 4], [3, 2, 1, 0], [3, 4, 5, 7], [0, 2, 4, 5], [6, 5, 4, 2], [5, 3, 1, 0]]
  ];
  const figures = [[0, 1.5, 2, 4.5], [0, .74, 3, 3.51], [.25, 2, 3.75, 4.5], [0, 2, 2.52, 4]];
  function compose(t) {
    const abroad = act === 2;
    const scale = abroad ? [0, 2, 4, 7, 9] : [0, 2, 5, 7, 9];
    const note = d => scale[(d + 15) % 5] + 12 * Math.floor(d / 5);
    const beat = (abroad ? .84 : .95) * random(.975, 1.025);
    const bass = [0, 3, 4, 0, 2, 1, 3, 0][bar % 8];
    const phrase = pick(motifs[act - 1]);
    const rhythm = pick(figures);
    const base = note(bass - 5);
    if (bar % 4 !== 3) {
      string(score, t, base, .148, 3.8, -.22);
      tone(score, t, hz(base), 5.21, .042, 1, 1.04);
      tone(score, t, hz(base) * 1.504, 5.46, .021, 1, 1.33);
    }
    if (bar % 8 !== 7) {
      const n = pick([0, 0, 1, 3]);
      phrase.forEach((d, i) => {
        if (i && Math.random() < .18) return;
        const at = t + rhythm[i] * beat + random(.005, .058);
        string(score, at, note(d + n), random(.079, .131), random(1.84, 3.1), random(-.32, .32));
      });
    }
    if (bar % 4 === 2) {
      flute(score, t + beat, note(phrase[1] + 5), .069, beat * 2.45);
      flute(score, t + beat * 3.08, note(phrase[2] + 5), .06, beat * 3.3);
    }
    if (abroad && bar % 3 === 1) bell(score, t + 2.57, note(phrase[3] + 5), .044, 3.1);
    if (abroad) breath(score, t, 524, 5.08, .056, 1.56);
    bar++;
    next = t + beat * 6;
  }
  function update() {
    if (!enabled || !ac || document.hidden || ac.state !== 'running') return;
    if (next < ac.currentTime + .3) compose(Math.max(ac.currentTime + .033, next));
  }
  function chapter(n) {
    if (n === act) return;
    act = n === 2 ? 2 : 1;
    bar = 0;
    next = ac ? ac.currentTime + 1.85 : 0;
  }
  function enable(on) {
    if (on && !ac) {
      try {
        if (!init()) return;
      } catch {
        ac = null;
        return;
      }
    }
    if (!ac) return;
    if (on && ac.state !== 'running') ac.resume().catch(() => {});
    if (!!on === enabled) return;
    enabled = !!on;
    master.gain.setTargetAtTime(enabled ? .85 : 0, ac.currentTime, .016);
    if (enabled) {
      next = ac.currentTime + .26;
      timer = setInterval(update, 230);
    } else {
      clearInterval(timer);
    }
  }
  globalThis.Sound = {enable, play, chapter};
})();
