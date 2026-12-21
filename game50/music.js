// ふみあと崖町　笛、撥弦、手太鼓、鐘のための「潮風のジグ」
(() => {
  'use strict';
  let ac, master, music, surf, fx, noise;
  let muted = false, paused = false, dark = false, fair = false;
  let score = '', bar = 0, nextBar = 0, nextWave = 0, duckUntil = 0;
  const sectionFrom = {day:0, night:0};
  const clips = new Map(), last = Object.create(null);
  const rand = (a, b) => a + Math.random() * (b - a);
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const rate = 24000, tau = Math.PI * 2;

  function gain(out, level = 1) {
    const node = ac.createGain();
    node.gain.value = level;
    node.connect(out);
    return node;
  }

  // 崖の短い反射と、少し遅れて戻る左右の残響。各楽器で共有する。
  function room(out) {
    const ir = ac.createBuffer(2, Math.ceil(ac.sampleRate * 1.3), ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const p = ir.getChannelData(c);
      let tail = 0;
      for (let i = 0; i < p.length; i++) {
        const t = i / ac.sampleRate - .032;
        if (t < 0) continue;
        tail = tail * .72 + rand(-.28, .28);
        p[i] = tail * Math.exp(-4.4 * t);
      }
      p[Math.floor((.059 + c * .028) * ac.sampleRate)] += 3;
    }
    const echo = ac.createConvolver();
    echo.buffer = ir;
    echo.connect(gain(out, .24));
    return echo;
  }

  // 弦の倍音は高い順に消す。鐘はうなりを伴う非整数倍の共鳴。
  // 鳴らした音だけを合成し、同じ高さの音は次回からそのまま使う。
  const colours = {
    lute: [[1,.65,1.5],[2.001,.32,2.8],[3.004,.17,3.7],[4.01,.09,6],
      [5.023,.05,10],[7.05,.05,13],[9.1,.04,25],[12.22,.025,34]],
    glass: [[1,.58,1.6],[2.006,.13,2.3],[3.99,.082,4.5],[6.112,.05,10]],
    tower: [[.5,.32,.84],[1,.53,.83],[1.004,.14,.97],[1.198,.11,1.42],
      [1.505,.12,1.2],[2.009,.17,1.3],[2.71,.07,1.7],[3.93,.03,4],[5.49,.035,8]]
  };
  const tube = Float32Array.from({length:2048}, (_, i) => {
    const a = tau * i / 2048;
    return .68 * Math.sin(a) + .125 * Math.sin(2*a) + .063 * Math.sin(3*a);
  });
  function sample(kind, n) {
    const id = kind + n;
    if (clips.has(id)) return clips.get(id);
    const f = hz(n), step = tau * f / rate;
    const buf = ac.createBuffer(1, rate * (kind === 'tower' ? 6 : kind === 'pipe' ? 1.7 : 3), rate);
    const p = buf.getChannelData(0);
    if (kind === 'pipe') {
      let a = 0, breath = 0, attack = .025;
      const increment = 2048 * f / rate, decay = Math.exp(-55/rate);
      for (let i = 0; i < p.length; i++) {
        const t = i / rate;
        const sway = Math.sin(32 * t + Math.sin(4 * t)) * Math.min(t * 3, 1);
        a += increment * (1 - attack + .0038 * sway);
        attack *= decay;
        breath = .64 * breath + rand(-.035, .035);
        p[i] = (tube[a & 2047] + breath) * (1 + .06 * sway);
      }
    } else {
      for (const [mul, amount, damping] of colours[kind]) {
        if (f * mul >= rate * .45) continue;
        const w = step * mul, fade = Math.exp(-damping / rate);
        // 減衰する正弦波を二つ前の振幅から作る。
        const c = 2 * Math.cos(w) * fade, d = fade * fade;
        const end = Math.min(p.length, rate * Math.log(amount / .00002) / damping);
        let a = 0, b = Math.sin(w) * fade * amount;
        for (let i = 1; i < end; i++) {
          p[i] += b;
          const next = c * b - d * a;
          a = b;
          b = next;
        }
      }
    }
    clips.set(id, buf);
    return buf;
  }

  function send(src, bus, t, len, v, pan, attack, release) {
    const pos = ac.createStereoPanner();
    pos.pan.value = Math.max(-1, Math.min(1, pan));
    pos.connect(bus);
    const amp = gain(pos, 0);
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(v, t + attack);
    amp.gain.setValueAtTime(v, t + Math.max(attack, len - release));
    amp.gain.exponentialRampToValueAtTime(.00001, t + len);
    src.connect(amp);
  }
  function note(bus, kind, n, t, len, v, pan, cents = 0) {
    const s = ac.createBufferSource();
    s.buffer = sample(kind, n);
    s.detune.value = cents;
    const flute = kind === 'pipe';
    send(s, bus, t, len, v, pan, flute ? .049 : .004,
      flute ? Math.min(.225, len * .55) : Math.min(.85, len * .72));
    s.start(t);
    s.stop(t + len);
  }

  function hit(bus, t, from, to, len, v, pan) {
    const s = ac.createOscillator();
    s.frequency.setValueAtTime(from, t);
    s.frequency.exponentialRampToValueAtTime(to, t + len * .56);
    send(s, bus, t, len, v, pan, .002, len);
    s.start(t);
    s.stop(t + len);
  }
  function rush(bus, t, center, len, v, pan, attack = .004, q = .64) {
    const s = ac.createBufferSource(), band = ac.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = center;
    band.Q.value = q;
    s.buffer = noise;
    s.connect(band);
    send(band, bus, t, len, v, pan, attack, len - attack);
    s.start(t, rand(0, noise.duration - len));
    s.stop(t + len);
  }

  // 各小節は八分音符六つ。数字はニ長調の音度、a は上のファ♯。
  // 横棒で音をつなぎ、点で息を継ぐ。最後の一拍で折り返す主題。
  const pitches = {1:62, 2:64, 3:66, 4:67, 5:69, 6:71, 7:73, 8:74, 9:76, a:78, b:79};
  const chord = {
    D:[38,50,57,62,66,69], G:[43,50,55,59,62,69], A:[45,52,57,61,64,69],
    B:[47,54,57,62,66,71], F:[42,49,57,61,66,69], E:[40,52,55,59,62,64]
  };
  const airs = {
    quay: ['DGBADGAD', '5-68-- 6--4-3 2-35-3 2---.3 5-6889 a-86-- 5-327- 8---..'],
    cliff:['BEGABGAD', 'a--989 6--4-5 6-8543 2---.5 6-58-9 a-8643 2-32-7 8---..'],
    reed: ['GFBEGDAD', '4--6-8 5--3-- 2-35-3 4---.. 4-6689 a--8-5 7-69-7 8---..'],
    moon: ['BGDEBGAD', '3---.5 4--3-- 1--..2 4---.. 3--5-6 8--6-- 5--2-- 1---..'],
    mist: ['EGDFBGAD', '6---.. 4--2-- 3--5-- ...... 6-58-- 4---.3 2--7-- 8---..'],
    dance:['DGBADGAD', '5358-5 6468-6 235653 2-5323 5-6889 a98654 532767 8--8..'],
    turn: ['GBEAGDAD', 'b-a989 a-9865 4646-8 7957-5 6-8643 5358-9 765927 8--8..'],
    tide: ['DGADEGAD', '...... ...... ...... ...... ...... ...... ...... ......']
  };
  const parts = {
    day:   ['quay','reed','tide','cliff','quay','tide','reed','moon','breeze'],
    night: ['moon','tide','mist','quay','tide','moon','mist','breeze'],
    fair:  ['dance','turn','quay','cliff','dance','reed','turn','dance']
  };

  function measure(t) {
    const state = fair ? 'fair' : dark ? 'night' : 'day';
    if (state !== score) {
      // 翌朝は次の節から。短い日が続いても同じ出だしを繰り返さない。
      if (score && score !== 'fair') sectionFrom[score] = Math.ceil(bar / 8);
      score = state;
      bar = (sectionFrom[state] || 0) * 8;
    }
    const night = score === 'night', fest = score === 'fair';
    const unit = 20 / (fest ? 111 : night ? 58 : 73);
    const section = Math.floor(bar / 8), i = bar % 8;
    const air = parts[score][section % parts[score].length];
    if (air === 'breeze') {
      if (i === 2 || i === 7)
        note(music, 'glass', i === 2 ? 81 : 74, t, 2.8, .042, i === 2 ? -.65 : .48);
      nextBar = t + unit * 6;
      bar++;
      return;
    }
    const [changes, tune] = airs[air], notes = tune.split(' ')[i];
    const harmony = chord[changes[i]], interlude = air === 'tide';
    const pattern = fest ? [0,3,4,1,4,3] : night ? [0,-1,2,4,-1,-1] :
      [[0,2,4,3,-1,2],[0,-1,3,2,4,-1],[0,3,-1,1,4,3]][(section + i) % 3];
    for (let k = 0; k < 6; k++) {
      const at = t + k * unit + rand(.001, .009), p = pattern[k];
      if (p >= 0 && !(interlude && (i === 6 || i === 7 && k < 3))) {
        note(music, 'lute', harmony[p], at, p < 2 ? 1.8 : 1.2,
          (p === 0 ? .17 : .091) * rand(.84,1.1), p < 2 ? -.09 : -.36);
      }
      if (interlude && ((i % 2 && i < 6 && (k === 0 || k === 3)) || i === 7 && k === 5))
        note(music, 'glass', harmony[k ? 4 : 3] + 12, at, 2.3, .053, .52);

      if (fest) {
        if (k % 3 === 0)
          hit(music, at, 166, 73, .39, k ? .115 : .18, -.13);
        if (k % 3 === 1 || i % 2 && k === 5) {
          rush(music, at, 6200, .14, .041, .34);
          for (let j = 2; j <= 4; j++)
            note(music, 'lute', harmony[j] + 12, at + (j-2) * .012, .21, .049, .38, 5);
        }
      }

      const pitch = pitches[notes[k]];
      if (pitch) {
        let beats = 1;
        while (notes[k + beats] === '-') beats++;
        const glass = night || !fest && section % 4 === 1;
        if (glass) {
          note(music, 'glass', pitch, at, 1 + beats * unit, .104, .24);
        } else {
          if (beats >= 3 && i % 3 === 1)
            note(music, 'pipe', pitch + 2, at - .054, .08, .051, .15);
          note(music, 'pipe', pitch, at, unit * beats + .095, fest ? .11 : .089,
            .15, rand(-4,4));
        }
        if (fest || beats > 2 && !night)
          note(music, 'lute', pitch - 12, at + .017, unit * beats + .66, .075, .31, -5);
      }
    }
    bar++;
    nextBar = t + unit * 6;
  }

  // 音響時計で一小節ずつ先読み。ゲーム速度や描画の揺れに影響されない。
  function tick() {
    if (ac.state !== 'running' || document.hidden || muted) return;
    const t = ac.currentTime;
    if (nextBar < t + .24) measure(Math.max(nextBar, t + .067));
    if (nextWave < t + .2) {
      const pan = rand(-.75,.3), at = Math.max(nextWave, t + .03);
      rush(surf, at, rand(220,440), 7.5, .117, pan, 2.9);
      rush(surf, at + 1.3, rand(1000,1700), 5.9, .031, -pan, 1.6);
      nextWave = at + rand(2.8,4.6);
    }
  }

  function mix() {
    if (!ac) return;
    const t = ac.currentTime;
    master.gain.setTargetAtTime(muted ? 0 : .89, t, .021);
    music.gain.setTargetAtTime(paused ? .23 : fair ? .78 : 1, t, .24);
    surf.gain.setTargetAtTime(paused ? .25 : fair ? .32 : 1, t, .55);
  }
  function visibility() {
    if (document.hidden) ac.suspend().catch(() => {});
    else ac.resume().catch(() => {});
  }
  function start() {
    if (!ac) {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Audio) return;
      try { ac = new Audio(); } catch { return; }
      const limit = ac.createDynamicsCompressor();
      limit.threshold.value = -14;
      limit.knee.value = 10;
      limit.ratio.value = 8;
      limit.attack.value = .004;
      limit.release.value = .23;
      limit.connect(ac.destination);
      master = gain(limit, 0);
      const reverb = room(master);
      music = gain(master);
      fx = gain(master);
      surf = gain(master);
      music.connect(reverb);
      fx.connect(reverb);
      noise = ac.createBuffer(1, 9 * rate, rate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = rand(-1, 1);
      mix();
      document.addEventListener('visibilitychange', visibility);
      setInterval(tick, 95);
    }
    if (ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {});
  }
  function mute(value) {
    muted = !!value;
    mix();
  }
  function scene(night, festival, pause) {
    if (night > .62) dark = true;
    if (night < .38) dark = false;
    if (paused !== !!pause || fair !== !!festival) {
      paused = !!pause;
      fair = !!festival;
      mix();
    }
  }

  // 木を打つ音から鐘の響きまで、旋律と同じ調にそろえる。
  const gap = {hammer:.46, wave:1.5, firework:.31, meet:.74, discover:.88, bell:1.5, end:4};
  function play(key, pan = 0) {
    if (!ac || document.hidden || muted) return;
    const t = ac.currentTime + .008;
    if (t - last[key] < (gap[key] || .066)) return;
    if (t < duckUntil && ['hammer','meet','wave','discover'].includes(key)) return;
    last[key] = t;
    const ping = (n, dt, len, v, kind = 'glass') => note(fx, kind, n, t + dt, len, v, pan);
    const wood = (dt, h) => {
      rush(fx, t + dt, h * 4, .095, .17, pan);
      hit(fx, t + dt, h * 1.2, h, .165, .236, pan);
      hit(fx, t + dt, h * 2.62, h * 2.47, .092, .092, pan);
    };
    switch (key) {
      case 'select': ping(74, 0, .22, .18, 'lute'); break;
      case 'cancel': ping(62, 0, .21, .15, 'lute'); break;
      case 'road':
      case 'build':
        wood(0, rand(165,190));
        wood(.099, rand(265,293));
        if (key === 'build') {
          wood(.21, 370);
          rush(fx, t, 675, .5, .09, pan, .14);
          ping(69, .23, .66, .15);
          ping(74, .32, 1, .19);
        } else ping(69, .15, .52, .16);
        break;
      case 'undo':
        rush(fx, t, 760, .34, .14, pan, .075);
        ping(69, 0, .24, .16, 'lute');
        ping(62, .094, .39, .19, 'lute');
        break;
      case 'meet': ping(76, 0, .42, .104); ping(78, .106, .66, .113); break;
      case 'discover':
        [69,71,74,81].forEach((n,i) => ping(n, i * .108, 1.45, .15));
        break;
      case 'bell':
        duckUntil = t + 3;
        ping(50, 0, 5.8, .28, 'tower');
        ping(57, .81, 5, .19, 'tower');
        ping(62, 1.61, 4.2, .17, 'tower');
        break;
      case 'firework':
        hit(fx, t, 152, 54, .85, .225, pan);
        rush(fx, t, 350, 1.2, .33, pan);
        for (let i = 0; i < 8; i++)
          rush(fx, t + rand(.078,.56), rand(1800,5700), .17, rand(.024,.078), pan + rand(-.35,.35));
        break;
      case 'hammer':
        rush(fx, t, 2700, .11, .082, pan);
        ping(81, 0, .47, .093, 'tower');
        break;
      case 'wave': rush(fx, t, 1110, 2.4, .091, pan, .46); break;
      case 'error': hit(fx, t, 196, 104, .31, .182, pan); break;
      case 'book':
        rush(fx, t, 1900, .28, .147, pan, .072);
        wood(.13, 135);
        break;
      case 'end':
        duckUntil = t + 4;
        ping(50, 0, 5.7, .245, 'tower');
        [62,69,71,74,78,76,74].forEach((n,i) =>
          ping(n, [0,.19,.38,.58,.96,1.18,1.41][i], 2.57, .18));
        break;
    }
  }
  globalThis.Bard = {start, mute, scene, play};
})();
