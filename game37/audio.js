// 風渡りの王国 ― 島の成長に合わせて奏者の増える、八分の六拍子の小曲。
(() => {
  'use strict';

  // 左から低音、竪琴の三音。旋律はニ長調の音階、"-" は伸ばし、"." は休符。
  const chords = {
    D: [38, 57, 62, 66], A: [45, 57, 61, 64], B: [47, 54, 62, 66],
    G: [43, 55, 59, 62], E: [40, 55, 59, 64], F: [42, 57, 61, 66],
    K: [42, 57, 62, 66], S: [45, 57, 62, 64], C: [49, 57, 61, 64],
  };
  const scale = [0, 62, 64, 66, 67, 69, 71, 73, 74, 76, 78, 79, 81];
  const verses = [
    ['DABGKEAD', '3--5-6 5---32 1-356- 4---.1 3-5321 2--4-6 5---72 1---..'],
    ['GDKBGEAD', '6--8-6 5--32- 1-23-5 6---.. 4--6-8 9-86-4 5-275- 8---..'],
    ['BGDFGEAS', '3--.21 4-6-54 3---.2 5--7-- 6-56-8 4-2-12 2--37- 5---..'],
    ['DCEAGKGA', '8--a-8 7--9-5 6--42- 5--.75 6-86-4 3---.1 4-3164 5---..'],
    ['GBEGDKAS', '.126-- 3--.51 .246-- 8---.. 5-3512 3--1-5 7-9-75 8--.9-'],
    ['DKBGDEAD', 'a--9-8 5--3-2 1-36-5 4---.6 5--8-5 4-2642 5---72 1-----'],
  ];
  const form = [0, 1, 2, 3, 0, 4, 5, 1];
  const score = verses.map(([changes, tune]) => tune.split(' ').map((notes, i) => ({
    chord: chords[changes[i]], notes,
  })));
  const fingers = [[0, 1, 2, 3, 2, 1], [0, 2, 1, 3, 1, 2], [0, 3, 2, 1, 2, 3]];
  const tempos = [68, 69, 72, 76, 80, 82, 65];
  const steps = [62, 64, 66, 69, 71, 74, 76, 78];
  const freq = midi => 440 * Math.pow(2, (midi - 69) / 12);
  let ctx, master, hiss, interval, sleep, next = 0, tick = 0, phase = 0, muted = false;
  const playing = new Set(), bus = {}, waves = {};

  function setup() {
    master = ctx.createGain();
    master.gain.value = 0;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -13;
    limiter.knee.value = 9;
    limiter.ratio.value = 5;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.21;
    limiter.connect(master).connect(ctx.destination);

    // 左右で異なる反射音。直接音の輪郭を残すため、最初の約20msは空ける。
    const sr = ctx.sampleRate, room = ctx.createConvolver();
    const impulse = ctx.createBuffer(2, Math.floor(sr * 1.75), sr);
    hiss = ctx.createBuffer(1, Math.ceil(sr * 0.15), sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = impulse.getChannelData(ch);
      let low = 0;
      for (let i = Math.floor(sr * 0.02); i < d.length; i++) {
        low = 0.65 * low + Math.random() - 0.5;
        d[i] = low * Math.pow(1 - i / d.length, 4);
      }
    }
    const h = hiss.getChannelData(0);
    for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;
    room.buffer = impulse;
    room.connect(limiter);
    for (const [id, pan, send] of [
      ['harp', -0.32, 0.28], ['bass', 0, 0.12], ['flute', 0.17, 0.45],
      ['string', 0.42, 0.4], ['drum', -0.08, 0.1], ['fx', 0, 0.24],
    ]) {
      const track = bus[id] = ctx.createStereoPanner();
      const wet = ctx.createGain();
      wet.gain.value = send;
      track.pan.value = pan;
      track.connect(limiter);
      track.connect(wet).connect(room);
    }
    for (const [id, partials] of Object.entries({
      harp: [0, 1, 0.42, 0.22, 0.06, 0.09, 0.025],
      flute: [0, 1, 0.16, 0.09, 0.027, 0.009],
      string: [0, 1, 0.45, 0.29, 0.2, 0.12, 0.06, 0.035, 0.022, 0.014],
      bass: [0, 1, 0.56, 0.18, 0.09],
    })) waves[id] = ctx.createPeriodicWave(new Float32Array(partials.length), new Float32Array(partials));
  }

  function envelope(node, track, t, vol, attack, hold, decay) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + attack);
    if (hold > 0) gain.gain.linearRampToValueAtTime(vol * 0.84, t + attack + hold);
    gain.gain.exponentialRampToValueAtTime(0.00005, t + attack + hold + decay);
    node.connect(gain).connect(bus[track]);
    playing.add(node);
    node.onended = () => {
      node.disconnect();
      gain.disconnect();
      playing.delete(node);
    };
    node.start(t);
    node.stop(t + attack + hold + decay + 0.01);
  }
  function voice(track, t, hz, vol, decay, timbre, attack = 0.005, hold = 0, slide = 0) {
    const osc = ctx.createOscillator();
    if (timbre) osc.setPeriodicWave(waves[timbre]);
    osc.frequency.setValueAtTime(hz, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t + 0.07);
    if (track === 'flute') {
      osc.detune.setValueAtTime(-24, t);
      osc.detune.linearRampToValueAtTime(1, t + attack);
      for (let i = 0; i * 0.09 < hold; i++)
        osc.detune.linearRampToValueAtTime(i % 2 ? 9 : -7, t + attack + 0.09 * (i + 1));
    }
    envelope(osc, track, t, vol, attack, hold, decay);
  }
  function brush(track, t, vol, rate) {
    const source = ctx.createBufferSource();
    source.buffer = hiss;
    source.playbackRate.value = rate;
    envelope(source, track, t, vol, 0.006, 0, 0.14);
  }
  function pluck(t, note, vol, length, track = 'harp') {
    const f = freq(note);
    voice(track, t, f, vol, length, 'harp');
    voice(track, t, f * 2.008, vol * 0.24, length * 0.32);
  }
  function bell(t, note, vol, length) {
    const f = freq(note);
    voice('fx', t, f, vol, length);
    voice('fx', t, f * 2.003, vol * 0.44, length * 0.66);
    voice('fx', t, f * 2.982, vol * 0.17, length * 0.42);
    voice('fx', t, f * 4.18, vol * 0.11, length * 0.12);
  }

  function beat(t, dt) {
    const bar = Math.floor(tick / 6), k = tick % 6, part = Math.floor(bar / 8) % form.length;
    const { chord, notes } = score[form[part]][bar % 8];
    const live = phase >= 2 && phase <= 5;
    const reprise = bar % 64 >= 32, quiet = part === 2 || part === 5;
    const finger = fingers[(bar + Math.floor(bar / 64)) % 3][k];
    if (k === 0) {
      voice('bass', t, freq(chord[0]), 0.1, 2.6, 'bass', 0.024);
      if (phase >= 3 || phase === 0) {
        voice('string', t, freq(chord[1]), 0.034, 0.95, 'string', 0.39, dt * 3);
        if (phase >= 4) voice('string', t, freq(chord[2]) * 1.003, 0.022, 0.9, 'string', 0.46, dt * 3);
      }
    } else if (k !== 5 || (live && bar % 4 !== 3)) {
      if (live || k !== 4 || bar % 2)
        pluck(t + 0.008 * Math.sin(tick), chord[finger], k === 3 ? 0.068 : 0.046, 1.4);
    }

    // 笛の旋律に竪琴だけの応答を挟み、曲が繰り返すたびに担当を交代する。
    const note = scale[parseInt(notes[k], 16)];
    if (note) {
      let beats = 1;
      while (notes[k + beats] === '-') beats++;
      const solo = (part + Math.floor(bar / 64)) % 3 === 2 || (phase === 1 && bar % 8 < 4);
      if (solo || (quiet && !live)) pluck(t, note, 0.088, 1.05 + dt * beats);
      else {
        const lead = t + 0.016;
        voice('flute', lead, freq(note), beats > 1 ? 0.062 : 0.052, 0.24, 'flute', 0.055, dt * beats - 0.14);
        brush('flute', lead, 0.009, 0.48);
        if (phase >= 4 && reprise && !quiet && beats >= 2) pluck(t, note - 12, 0.058, 1.5);
      }
    }
    if (live && !quiet) {
      if (k === 0 || (k === 3 && phase >= 3))
        voice('drum', t, 132, k === 0 ? 0.085 : 0.05, 0.42, null, 0.005, 0, 66);
      if (phase >= 3 && (k === 3 || (k === 5 && bar % 2 === 0)))
        brush('drum', t, 0.023, 0.56);
      if (phase >= 4 && k === 3) voice('bass', t, freq(chord[1] - 12), 0.06, 1.05, 'bass');
    }
    tick++;
  }

  function schedule() {
    if (next < ctx.currentTime) next = ctx.currentTime + 0.025;
    while (next < ctx.currentTime + 0.18) {
      const dt = 20 / tempos[phase];
      beat(next, dt);
      next += dt;
    }
  }
  function sync() {
    if (!ctx) return;
    clearTimeout(sleep);
    const now = ctx.currentTime;
    if (muted || document.hidden) {
      clearInterval(interval);
      interval = null;
      master.gain.setTargetAtTime(0, now, 0.008);
      for (const node of playing) node.stop(now + 0.05);
      sleep = setTimeout(() => ctx.suspend().catch(() => {}), 80);
    } else {
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      if (!interval) {
        master.gain.setTargetAtTime(0.88, now, 0.018);
        next = now + 0.07;
        schedule();
        interval = setInterval(schedule, 70);
      }
    }
  }
  function start() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { ctx = new AC(); setup(); } catch { ctx = null; return; }
    }
    if (!interval || ctx.state !== 'running') sync();
  }
  function play(id, index = 0) {
    if (!ctx || muted || document.hidden) return;
    const t = ctx.currentTime + 0.008;
    const n = steps[Math.max(0, Math.min(steps.length - 1, index | 0))];
    const run = (notes, spacing, vol, length) =>
      notes.forEach((note, i) => pluck(t + i * spacing, note, vol, length, 'fx'));
    switch (id) {
      case 'tap': pluck(t, 74, 0.085, 0.19, 'fx'); break;
      case 'pick': pluck(t, n, 0.145, 0.65, 'fx'); break;
      case 'undo': run([69, 62], 0.045, 0.09, 0.28); break;
      case 'go': bell(t, 62, 0.14, 2.1); bell(t + 0.135, 69, 0.09, 1.6); break;
      case 'get': bell(t, n + 7, 0.088, 0.64); break;
      case 'combo': run([n, n + 7], 0.044, 0.105, 0.62); bell(t + 0.09, n + 12, 0.082, 0.9); break;
      case 'build':
        voice('fx', t, 228, 0.15, 0.27, 'harp', 0.003, 0, 105);
        brush('fx', t, 0.08, 0.23);
        run([50, 57, 62, 66, 69], 0.074, 0.128, 1.2);
        bell(t + 0.42, 74, 0.08, 1.3);
        break;
      case 'wish':
        run([55, 62, 71, 74, 78], 0.091, 0.12, 1.34);
        bell(t + 0.56, 81, 0.076, 1.9);
        break;
      case 'level':
        run([50, 57, 62, 66, 69, 74, 78, 81], 0.073, 0.13, 1.6);
        bell(t + 0.69, 62, 0.13, 2.3);
        bell(t + 0.72, 74, 0.086, 2.4);
        break;
      case 'end':
        tick = 0;
        next = t + 2.64;
        [55, 57, 62].forEach((root, i) => {
          const at = t + [0, 0.68, 1.36][i];
          bell(at, root, 0.13, 2.7);
          [0, 4, 7, 12].forEach((s, j) => voice('string', at + j * 0.03, freq(root + s), 0.05, 1.15, 'string', 0.16, i === 2 ? 1.05 : 0.29));
        });
        bell(t + 1.56, 74, 0.07, 3.2);
        break;
      case 'error': run([64, 59], 0.096, 0.095, 0.52); break;
    }
  }
  document.addEventListener('visibilitychange', sync);
  window.Music = {
    start, play,
    mute(value) { muted = !!value; sync(); },
    stage(value) { phase = Math.max(0, Math.min(6, value | 0)); },
  };
})();
