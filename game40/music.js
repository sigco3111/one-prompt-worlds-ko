// 星灯りのリーヴェ　「川風にきいた歌」　ニ長調、八分の六拍子
(() => {
  'use strict';
  let ctx, master, score, effects, room, noise, waves;
  let scene = 'day', muted = false, enabled = null, bar = 0, festivalBar = 0;
  let nextBar = 0, brush = 0, sleep, queue = [];
  const recent = {};
  const rand = () => Math.random() - .5;
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const gain = (to, value) => {
    const node = ctx.createGain();
    node.gain.value = value;
    node.connect(to);
    return node;
  };

  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    ctx = new Audio();
    master = gain(ctx.destination, 0);
    score = gain(master, 1);
    effects = gain(master, 1.18);

    // 石造りの小さな回廊の反射。打音にも同じ空間をうっすら重ねる。
    room = ctx.createConvolver();
    const rate = ctx.sampleRate;
    const ir = ctx.createBuffer(2, Math.ceil(rate * 2.15), rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      let v = 0;
      for (let i = Math.round(.026 * rate); i < data.length; i++) {
        v = .66 * v + rand();
        data[i] = v * (1 - i / data.length) ** 2.48;
      }
    }
    room.buffer = ir;
    room.connect(gain(master, .68));
    score.connect(room);
    effects.connect(room);
    noise = ctx.createBuffer(1, rate, rate);
    const white = noise.getChannelData(0);
    for (let i = 0; i < rate; i++) white[i] = rand() * 2;
    const wave = (...partials) => ctx.createPeriodicWave(
      new Float32Array(partials.length + 1), new Float32Array([0, ...partials]));
    waves = {
      harp: wave(1, .32, .19, .03, .035),
      reed: wave(1, .13, .085, .021, .01),
      gut: wave(1, .5, .08, .21, .11, .01, .045),
      bow: wave(1, .38, .27, .095, .035, .032, .01)
    };
    document.addEventListener('visibilitychange', update);
    setInterval(tick, 85);
  }

  function update() {
    if (!ctx) return;
    const play = !document.hidden && !muted;
    if (play && ctx.state !== 'running') ctx.resume().catch(() => {});
    if (enabled === play) return;
    clearTimeout(sleep);
    enabled = play;
    master.gain.setTargetAtTime(play ? .8 : 0, ctx.currentTime, .018);
    if (play) {
      tick();
    } else {
      // フェードの後で再生位置ごと眠らせる。
      sleep = setTimeout(() => ctx.suspend().catch(() => {}), 190);
    }
  }

  // 一音の振幅包絡。撥弦は減衰、吹奏は息を保ち、語尾だけ細くする。
  function voice(to, pan, at, volume, attack, length, hold = 0) {
    const pos = ctx.createStereoPanner();
    pos.pan.value = pan;
    pos.connect(to);
    const amp = gain(pos, 0);
    const env = amp.gain;
    env.setValueAtTime(0, at);
    env.linearRampToValueAtTime(volume, at + attack);
    if (hold > attack) env.linearRampToValueAtTime(volume * .69, at + hold);
    env.exponentialRampToValueAtTime(.00002, at + length);
    return amp;
  }

  function tone(to, at, length, freq, timbre = null, start = freq, glide = .04) {
    const osc = ctx.createOscillator();
    if (timbre) osc.setPeriodicWave(waves[timbre]);
    osc.frequency.setValueAtTime(start, at);
    if (start !== freq) osc.frequency.exponentialRampToValueAtTime(freq, at + glide);
    osc.connect(to);
    osc.start(at);
    osc.stop(at + length);
    return osc;
  }

  function air(to, at, freq, volume, length, pan = 0, attack = .004, q = .85) {
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    src.buffer = noise;
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = q;
    src.connect(filter);
    filter.connect(voice(to, pan, at, volume, attack, length));
    src.start(at, (.98 - length) * Math.random());
    src.stop(at + length);
  }

  function pluck(to, at, n, volume, pan = 0, length = 1.4, timbre = 'harp') {
    const f = hz(n);
    const amp = voice(to, pan, at, volume, .006, length);
    tone(amp, at, length, f, timbre, f * 1.012, .024);
    if (length > 1.25) {
      // 複弦をわずかにずらして調弦する。
      tone(voice(to, pan, at, volume * .28, .012, length * .84), at, length * .84, f * 1.004, 'reed');
    }
    // 撥のあたる瞬間の高域だけ、先に消える。
    air(to, at, 870 + f, volume * .27, .067, pan);
    tone(voice(to, pan, at, volume * .21, .002, .098), at, .098, f * 3.004, 'reed');
  }

  function bell(to, at, n, volume, pan = 0) {
    const f = hz(n);
    for (const [ratio, power, length] of [[1, 1, 2.25], [2.01, .2, 1.04], [4.15, .095, .34]]) {
      tone(voice(to, pan, at, volume * power, .009, length), at, length, f * ratio);
    }
  }

  function breath(at, n, volume, duration, pan, bow = false) {
    const f = hz(n), length = duration + (bow ? .88 : .36);
    const amp = voice(score, pan, at, volume, bow ? .27 : .053, length, duration * .91);
    if (bow) {
      tone(amp, at, length, f * .997, 'bow');
      tone(amp, at, length, f * 1.003, 'reed');
      return;
    }
    const osc = tone(amp, at, length, f, 'reed', f * .984, .049);
    // 長音の後半だけごく浅いビブラート。
    if (duration > .38) {
      const depth = gain(osc.detune, 0);
      depth.gain.setTargetAtTime(10, at + .19, .13);
      tone(depth, at, length, 4.94 + rand() * .33);
    }
    air(score, at, 1800, volume * .12, .22, pan, .019);
  }

  // 低音・内声・高音の順。F は D/F♯、C は A/C♯、M は F♯m。
  const chords = {
    D: [50, 57, 62, 66, 69, 76], C: [49, 57, 61, 64, 69, 71],
    B: [47, 54, 59, 62, 66, 69], G: [43, 50, 59, 62, 67, 69],
    F: [42, 50, 57, 62, 66, 69], E: [40, 52, 59, 62, 67, 71],
    A: [45, 52, 57, 61, 64, 69], M: [42, 54, 57, 61, 66, 69]
  };
  // 一文字は十六分音符。小文字は上のオクターブ。伸ばしは - 、休符は . 。
  const pitch = { D: 62, E: 64, F: 66, G: 67, A: 69, B: 71, C: 73, d: 74, e: 76, f: 78, g: 79, a: 81 };
  const book = {
    a: ['DCFGBEAD', [
      'F---EA d--CBA', 'E----- ..EF--', 'A---FE F---A-', 'B----- G---..',
      'F---EF B---A-', 'G--FED E---G-', 'A---BC e--dC-', 'd----- --....'
    ]],
    b: ['GAMBEFGA', [
      '..AB-- d---B-', 'C--BAC e-----', '..AC-- f---e-', 'd--CBA B-----',
      'G---AB e---d-', 'A---FE F---A-', 'B--ABA G---D-', 'E----- --....'
    ]],
    c: ['BMGDEBGA', [
      'd---CB F---..', 'A--F-- E---F-', 'D---G- B---A-', 'F----- ....A-',
      'B--dB- e-----', 'f---ed B---F-', 'G---D- G--AB-', 'A----- ..E---'
    ]],
    d: ['GFEBGDAD', [
      'B---Ad g--fed', 'f----- ..e-d-', 'e---dB G---A-', 'F----- --..F-',
      'D---EG B---A-', 'F---EA d--CBA', 'E---F- E---C-', 'd----- --....'
    ]]
  };
  const order = { day: 'ab_acd_a_cbda_', night: 'c_a_db_c_d_a', festival: 'adbcabd' };
  const patterns = ['0.1.3.4.3.2.', '0.2.3.1.4.3.', '0.1.4..32.3.', '0.2.1.3...4.'];

  function compose(start) {
    const night = scene === 'night', feast = scene === 'festival';
    const count = feast ? festivalBar++ : bar++, i = count % 8;
    const section = Math.floor(count / 8);
    const sequence = order[scene];
    const piece = sequence[section % sequence.length];
    const quiet = piece === '_';
    const [roots, lines] = book[quiet ? 'a' : piece];
    const chord = chords[roots[i]];
    const beat = (feast ? .114 : night ? .184 : .141) * (i === 7 ? 1.055 : 1);
    const add = (step, fn) => queue.push({ time: start + step * beat + rand() * .014, fn });
    const turn = (section + Math.floor(section / sequence.length)) % 4;

    // 交互に近く、遠く。八小節のあいだ風だけになる箇所も挟む。
    if (!quiet || i < 4) {
      const pattern = quiet ? '0...3...2...' : night ? '0...2.3...4.' : patterns[(i + turn) % 4];
      for (let j = 0; j < 12; j++) {
        if (pattern[j] === '.') continue;
        const n = chord[+pattern[j]];
        const level = (j === 0 ? .1 : .055) * (quiet ? .53 : night ? .74 : 1) * (1 + rand() * .14);
        add(j, t => pluck(score, t, n, level, -.28, night ? 2.74 : j ? 1.44 : 2.1, night || turn % 2 ? 'harp' : 'gut'));
      }
      if (!quiet && (turn === 1 || turn === 2 || night || feast)) {
        for (const k of [1, 3]) add(0, t => breath(t, chord[k], night ? .009 : .014, 11 * beat, .29, true));
      }
    }

    if (!quiet) {
      const line = lines[i].replace(' ', '');
      for (let j = 0; j < 12; j++) {
        const n = pitch[line[j]];
        if (!n) continue;
        let len = 1;
        while (line[j + len] === '-') len++;
        const level = (len > 1 ? .086 : .061) * (1 + rand() * .1) * (n > 75 ? .82 : 1);
        add(j, t => {
          if (night && turn !== 3) {
            if (len > 1) bell(score, t, n, level * .52, .1);
            else pluck(score, t, n, level * .5, .08, 1.5);
          } else if (!feast && turn === 1) {
            pluck(score, t, n, level * 1.24, .16, 1.8, 'gut');
          } else {
            breath(t, n, level * (night ? .56 : 1), beat * len * .9, .08);
          }
        });
      }
      if ((feast || (turn === 2 && !night)) && i % 2 === 0) {
        add(0, t => bell(score, t, chord[3] + 12, .032, -.4));
      }
    }
    if (feast) {
      for (const j of [0, 6]) add(j, t => {
        tone(voice(score, 0, t, j ? .062 : .094, .004, .42), t, .42, 88, 'reed', 169, .071);
        air(score, t, 520, .08, .23);
      });
      for (const j of [4, 8, 10]) add(j, t => air(score, t, 5800, j === 8 ? .019 : .037, .17, .38));
      for (const k of [2, 3, 4]) add(6 + .13 * k, t => pluck(score, t, chord[k], .047, .32, .89, 'gut'));
    } else if (!night && (quiet || section % 3 === 0) && (i === 2 || i === 5)) {
      const side = rand() * 1.4;
      for (const j of [0, 1, 3]) add(j * 1.6, t => {
        tone(voice(score, side, t, .009, .022, .18), t, .18, 2410 - j * 90, null, 1510, .067);
      });
    }
    return 12 * beat;
  }

  function tick() {
    if (!enabled) return;
    const now = ctx.currentTime;
    if (now > nextBar) {
      // 端末の休止後に取りこぼした音を一度に鳴らさない。
      queue = [];
      nextBar = now + .035;
    }
    if (nextBar < now + .22) nextBar += compose(nextBar);
    queue = queue.filter(note => {
      if (note.time > now + .22) return true;
      if (note.time > now - .04) note.fn(Math.max(note.time, now + .002));
      return false;
    });
  }

  function fx(name) {
    if (!enabled) return;
    const t = ctx.currentTime + .004;
    if (t - recent[name] < (name === 'spark' ? .107 : .059)) return;
    recent[name] = t;
    const hit = (after, n, v, len = .53) => pluck(effects, t + after, n, v, 0, len, 'gut');
    const chime = (after, n, v) => bell(effects, t + after, n, v, rand() * .29);
    const knock = (after, f, v) => {
      tone(voice(effects, 0, t + after, v, .004, .18), t + after, .18, f, 'harp', f * 1.61, .049);
      air(effects, t + after, f * 4, v * .89, .094);
    };
    switch (name) {
      case 'select': hit(0, 74, .092, .19); break;
      case 'undo':
        air(effects, t, 1180, .075, .209, .04, .083);
        hit(0, 69, .12);
        hit(.073, 62, .096);
        break;
      case 'talk':
        tone(voice(effects, 0, t, .115, .012, .21), t, .21, hz(66), 'reed', hz(63), .042);
        tone(voice(effects, 0, t + .085, .127, .016, .29), t + .085, .29, hz(73), 'reed', hz(68), .058);
        break;
      case 'paint':
        air(effects, t, 1850, .097, .162);
        hit(0, [62, 66, 69, 71, 74, 69, 66][brush++ % 7], .113, .29);
        break;
      case 'build':
        knock(0, 114, .27);
        air(effects, t, 850, .19, .31, -.15, .027);
        air(effects, t + .1, 2300, .085, .25, .15, .022);
        knock(.084, 232, .174);
        hit(.128, 62, .141, .81);
        chime(.185, 74, .092);
        break;
      case 'spark':
        knock(0, 92, .11);
        air(effects, t, 460, .185, .87, rand());
        for (let i = 0; i < 6; i++) air(effects, t + .074 + Math.random() * .29, 3600, .043, .27, rand() * 1.6);
        chime(.11, [81, 83, 86, 90][Math.floor(Math.random() * 4)], .042);
        break;
      case 'ready': chime(0, 76, .091); chime(.121, 81, .095); break;
      case 'wish':
      case 'arrival':
      case 'festival': {
        // 願いを叶えた瞬間に新しい仲間も現れたなら、二つの曲を一続きにする。
        if (name === 'arrival' && t - recent.wish < .5) {
          chime(.79, 83, .09);
          chime(.99, 86, .079);
          break;
        }
        const run = {
          wish: [62, 69, 74, 76, 78, 81],
          arrival: [57, 62, 66, 71, 69],
          festival: [50, 57, 62, 66, 69, 74, 76, 78, 81, 86]
        }[name];
        score.gain.cancelScheduledValues(t);
        score.gain.setTargetAtTime(.49, t, .036);
        score.gain.setTargetAtTime(1, t + .102 * run.length, .42);
        run.forEach((n, i) => {
          const when = .096 * i + (i === run.length - 1 ? .102 : 0);
          if (i < 3) hit(when, n, .152, 1.28);
          else chime(when, n, .105);
        });
        break;
      }
    }
  }

  window.Music = {
    start() {
      if (!ctx) {
        try { init(); } catch { return; }
      }
      update();
    },
    mute(value) {
      muted = !!value;
      update();
    },
    scene(value) {
      if (scene === value || !Object.hasOwn(order, value)) return;
      const restart = value === 'festival' || scene === 'festival';
      scene = value;
      if (restart) {
        queue = [];
        nextBar = 0;
        festivalBar = 0;
      }
    },
    fx
  };
})();
