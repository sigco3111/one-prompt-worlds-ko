/* LAST TRAIN　音楽と効果音。すべての音色を起動時または発音時に合成する。 */
window.Sound = (() => {
  'use strict';
  let ac, master, music, hall, breath, muted = false;
  let mode = 'title', prior = '', stage = 0, velocity = 0;
  let beatAt = 0, railAt = 0, windAt = 0, beat = 0, wheel = 0;
  let key = 62, chord = 0, chime = 0;
  const timbres = {}, recent = new Map();
  const hz = midi => 440 * 2 ** ((midi - 69) / 12);
  const major = [0, 2, 4, 5, 7, 9, 11];
  const pitch = n => hz(key + major[(n % 7 + 7) % 7] + 12 * Math.floor(n / 7));
  const vary = amount => 1 + (Math.random() - .5) * amount;

  function gain(to, volume) {
    const node = ac.createGain();
    node.gain.value = volume;
    node.connect(to);
    return node;
  }
  function filter(to, type, freq, q) {
    const f = ac.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    if (to) f.connect(to);
    return f;
  }
  function unlock() {
    if (!ac) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      try { ac = new Context(); } catch { return; }
      const limiter = ac.createDynamicsCompressor();
      limiter.threshold.value = -13;
      limiter.knee.value = 9;
      limiter.ratio.value = 6;
      limiter.attack.value = .004;
      limiter.release.value = .23;
      limiter.connect(ac.destination);
      master = gain(limiter, muted ? 0 : .82);

      // 左右で異なる反射。古い駅舎のような、奥に消えるこだま。
      hall = gain(master, 1);
      for (const side of [-1, 1]) {
        const sidePan = ac.createStereoPanner();
        sidePan.pan.value = side * .78;
        sidePan.connect(master);
        const tap = ac.createDelay(1);
        tap.delayTime.value = side > 0 ? .323 : .241;
        const dark = filter(tap, 'lowpass', 2900, .25);
        hall.connect(gain(dark, .18));
        tap.connect(gain(dark, .32));
        tap.connect(sidePan);
      }
      music = gain(hall, .68);
      const rate = ac.sampleRate;
      breath = ac.createBuffer(1, rate * 2, rate);
      const a = breath.getChannelData(0);
      for (let i = 0; i < a.length; ++i) a[i] = Math.random() * 2 - 1;
      for (const [name, harmonics] of Object.entries({
        reed: [1,.18,.23,.02,.045,.01,.017],
        horn: [1,.47,.155,.11,.056,.025,.012],
        strings: [1,.37,.24,.15,.08,.108,.062,.03,.04,.029,.018,.009],
        pluck: [1,.38,.13,.12,.18,.018,.035,.01],
        steam: [1,.135,.28,.07,.11,.018,.056,.014,.02]
      })) {
        timbres[name] = ac.createPeriodicWave(new Float32Array(harmonics.length + 1),
          new Float32Array([0,...harmonics]));
      }
      setInterval(schedule, 48);
      schedule();
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
  }

  // 音の立ち上がり、保持、余韻を個々の楽器に合わせる。時刻は音声クロック基準。
  function voice(src, mix, t, length, vol, attack, hold, pan, bus) {
    const env = ac.createGain(), a = env.gain;
    a.setValueAtTime(.00001, t);
    a.linearRampToValueAtTime(vol, t + attack);
    if (hold > attack) a.linearRampToValueAtTime(vol * .8, t + hold);
    a.exponentialRampToValueAtTime(.00001, t + length);
    mix.connect(env);
    if (pan) {
      const place = ac.createStereoPanner();
      place.pan.value = pan;
      env.connect(place);
      place.connect(bus);
    } else env.connect(bus);
    src.start(t);
    src.stop(t + length + .01);
  }
  function note(t, freq, length, vol, type = 'sine', attack = .006, hold = 0, pan = 0, bus = hall, to = 0) {
    const osc = ac.createOscillator();
    if (timbres[type]) osc.setPeriodicWave(timbres[type]);
    else osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t + length * .68);
    voice(osc, osc, t, length, vol, attack, hold, pan, bus);
    return osc;
  }
  function air(t, freq, length, vol, attack = .005, hold = 0, q = .77, pan = 0) {
    const src = ac.createBufferSource();
    src.buffer = breath;
    src.loop = true;
    src.playbackRate.value = vary(.16);
    const pass = filter(null, 'bandpass', freq, q);
    src.connect(pass);
    voice(src, pass, t, length, vol, attack, hold, pan, master);
  }
  function bell(t, f, vol, length = 1, pan = 0, bus = hall) {
    note(t, f, length, vol, 'sine', .005, .045, pan, bus);
    note(t, f * 2.015, length * .53, vol * .34, 'sine', .002, 0, pan, bus);
    note(t, f * 3.61, length * .32, vol * .105, 'sine', .001, 0, pan, bus);
  }

  // 6/8拍子。各小節の [和音の根音, 発音位置, 旋律の音階, …]。0 が主音。
  // 遠くの汽笛を追う主題と、低い音域で応える対旋律。
  const theme = [
    [0,0,4,3,7,5,8], [5,0,9,4,8,5,7], [3,0,5,3,7,4,9], [4,0,8,4,6],
    [2,0,4,3,6,5,7], [5,0,5,2,4,3,2], [1,0,1,3,3,4,5], [4,0,4]
  ];
  const answer = [
    [3,2,2,3,3,5,4], [0,0,7,3,4], [1,0,5,2,7,3,8,5,5], [5,0,4,4,2],
    [3,0,3,3,2,5,0], [1,0,1,2,2,3,3], [4,0,1,3,-1], [0,0,0]
  ];
  const sky = [
    [5,0,9,3,12,5,11], [2,0,9,3,6], [3,0,7,3,5,5,7], [0,0,9,4,7,5,4],
    [1,0,5,3,8,5,10], [0,0,9,3,7,5,4], [3,0,3,3,7], [4,0,6,4,4]
  ];
  const night = [
    [5,0,2,3,0,5,2], [3,0,3,3,2,5,0], [1,0,1,3,-2], [4,0,-3,4,-1],
    [5,0,0,3,2], [2,0,-1,3,2], [3,0,3,3,5,5,3], [4,0,4]
  ];
  const home = [
    [3,0,10,3,9,5,7], [4,0,8,3,6], [2,0,4,3,6,5,7], [5,0,9,3,7,5,4],
    [1,0,5,3,3,5,1], [4,0,4,3,6,5,8], [0,0,7], [0]
  ];
  const books = {
    title: [theme, answer, sky, home],
    station: [answer, theme, night, home, sky, answer],
    ride: [theme, sky, night, answer, theme, home],
    boss: [night, sky, night, theme], end: [home, theme, sky, home]
  };
  const tonics = [62,65,60,63,64,62,61,65,60,61,62];
  const tempos = [72,78,76,81,75,84,78,72,80,84];
  const contours = [[0,2,4,7,4,2],[0,4,7,9,7,4],[0,2,7,4,2,4],[0,4,2,7,4,9]];
  function score(t) {
    const fight = mode === 'boss', rolling = mode === 'ride' || fight;
    const bpm = fight ? 94 : rolling ? tempos[stage] || 78 : mode === 'end' ? 49 : 55;
    const u = 20 / bpm, bar = Math.floor(beat / 6), slot = beat % 6;
    const parts = books[mode] || books.title;
    const part = Math.floor(bar / 8) % parts.length;
    const phrase = parts[part], row = phrase[bar % 8];
    chord = row[0];
    const low = chord - 14, mid = chord - (chord > 3 ? 7 : 0);
    const pattern = contours[(Math.floor(bar / 4) + stage) % 4];
    const section = Math.floor(bar / 8);
    if (!slot) {
      note(t, pitch(low), u*8, .083, 'horn', .035, u*2, 0, music);
      // 柔らかい弦の層はごくわずかにずらして重ねる。
      for (const k of [0,2,4]) {
        const f = pitch(mid + k - 7);
        note(t, f*.998, u*10, .029, 'strings', u*1.7, u*5.2, -.47, music);
        note(t, f*1.002, u*10, .021, 'reed', u*2, u*4.8, .54, music);
      }
    }
    if (slot === 3 && rolling) {
      note(t, pitch(low+4), u*4, .056, 'pluck', .015, u*.8, 0, music);
    }
    if (rolling || slot < 4 || bar % 4 === 2) {
      const d = mid - 7 + pattern[slot] + (rolling ? 0 : 7);
      const v = (slot % 3 ? .034 : .055) * vary(.13);
      note(t + .008, pitch(d), 1.24, v, 'pluck', .009, .03, -.31, music);
    }
    if (fight || (rolling && slot % 3 === 0 && bar >= 4)) {
      note(t, 112, .46, slot === 0 ? .088 : .045, 'sine', .004, .034, 0, music, 48);
    }
    for (let i = 1; i < row.length; i += 2) {
      if (slot !== row[i]) continue;
      const span = ((row[i+2] ?? 6) - slot) * u;
      const f = pitch(row[i+1]);
      const pan = section % 2 ? -.1 : .12;
      if (mode === 'station' && (section + stage) % 3 === 0) {
        bell(t, f, .065, span + 1.65, pan, music);
      } else {
        const type = fight || phrase === night ? 'horn' : 'reed';
        note(t, f, span + .65, .067, type, .075, span*.75, pan, music);
        if (span > .65) {
          note(t+.09, f*1.003, span+.55, .025, 'sine', .14, span*.6, -pan, music);
        }
        if (phrase === home || (phrase === sky && !slot)) {
          bell(t, f*2, .029, span+1, .34, music);
        }
      }
    }
    // 返しのフレーズでは主旋律を休ませずに裏拍を縫う。
    if (slot === 4 && bar % 2 && (section % 2 || mode === 'end')) {
      note(t, pitch(mid+4), u*3, .041, 'reed', .08, u, .31, music);
      note(t+u, pitch(mid+2), u*3, .035, 'reed', .08, u, .31, music);
    }
    beat++;
    return u;
  }

  function rails(t) {
    const v = velocity, period = .45 / (.24 + v);
    const force = (.32 + .68*v) * (wheel++ % 4 === 0 ? 1.2 : .82);
    // レールの継ぎ目を二つの車軸が越える音と、蒸気の拍。
    for (const [delta, f, level] of [[0,164,.064],[period*.29,114,.049]]) {
      const at = t + delta;
      note(at, f * vary(.08), .155, level*force, 'triangle', .002, .012, 0, master, f*.68);
      air(at, 1130*vary(.16), .085, level*force*.8);
    }
    air(t, 705 * vary(.22), Math.min(.53,period), .037*force, .033, .071, .8, -.13);
    return period;
  }
  function schedule() {
    if (muted || mode === 'pause' || mode === 'fail' || document.hidden) return;
    const now = ac.currentTime;
    if (beatAt < now) beatAt = now + .012;
    while (beatAt < now + .18) beatAt += score(beatAt);
    if (velocity > .035 && railAt < now + .12) {
      railAt = Math.max(railAt, now + .008);
      railAt += rails(railAt);
    }
    if (windAt < now) {
      air(now, velocity > .05 ? 185 : 590, 3.6, .022 + velocity*.056, .8, 1.5, .65);
      windAt = now + 1.57;
    }
  }
  function scene(next, n = stage) {
    if (mode === next && n === stage) return;
    const resume = mode === 'pause' && next === prior && stage === n;
    if (next === 'pause') prior = mode;
    mode = next;
    stage = n;
    if (mode !== 'pause' && !resume) {
      beat = mode === 'station' ? (stage % 5)*48 : mode === 'ride' ? [0,48,48,0,96,0,96,48,0,96][stage] || 0 : 0;
      key = tonics[stage] || 62;
      chord = 0;
      beatAt = (ac?.currentTime || 0) + (mode === 'end' ? 2.7 : .26);
    }
    if (ac) music.gain.setTargetAtTime(mode === 'pause' || mode === 'fail' ? 0 : .68, ac.currentTime, .08);
  }

  function whistle(t, duration) {
    // 三本の笛。弁を開く瞬間の上ずりと、閉じ際の音程降下。
    const base = pitch(-3);
    air(t, 1800, duration+.65, .068, .065, duration*.72, .73, .2);
    air(t, 530, duration+1, .12, .085, duration*.68, .72);
    for (const [ratio,vol,pan] of [[1,.081,-.12],[1.194,.059,.08],[1.503,.067,.14],[2.01,.03,.1]]) {
      const f = base * ratio;
      const o = note(t, f*.88, duration+.47, vol, 'steam', .11, duration*.89, pan);
      o.frequency.exponentialRampToValueAtTime(f*1.013, t+.115);
      o.frequency.exponentialRampToValueAtTime(f, t+.21);
      o.frequency.linearRampToValueAtTime(f*.986, t+duration*.94);
      o.frequency.exponentialRampToValueAtTime(f*.81, t+duration+.26);
    }
  }
  function impact(t, f, level) {
    air(t, 1220, .21, .18*level);
    note(t, f, .33, .2*level, 'triangle', .002, .018, 0, master, f*.43);
    for (const r of [2.07, 5.64, 8.21]) note(t, f*r, .43, .052*level, 'sine', .002);
  }
  const limits = {fire:.115,pulse:.21,hurt:.32,kill:.15,mend:.43,guard:.37,reward:.2};
  function play(id, kind) {
    if (!ac || muted || document.hidden) return;
    const t = ac.currentTime + .006;
    if (t - (recent.get(id) ?? -1) < (limits[id] || .041)) return;
    recent.set(id,t);
    const f = pitch(chord);
    const run = (degrees, interval, level, duration) =>
      degrees.forEach((d,i) => bell(t + i*interval, pitch(d), level, duration, (i%3-1)*.18));
    switch (id) {
      case 'tap':
        note(t,586,.106,.073,'pluck',.002,0,0,master,338);
        air(t,2130,.045,.037); break;
      case 'select':
        impact(t,214,.3);
        run([4,9],.066,.065,.55); break;
      case 'flip':
        air(t,960,.32,.097,.037);
        impact(t,242,.29); impact(t+.103,322,.33); break;
      case 'link':
        impact(t,160,.82); impact(t+.102,101,1.17);
        air(t+.11,1600,.89,.111,.048,.14);
        [0,4,7].forEach((d,i)=>bell(t+.158+i*.067,pitch(d),.085,1.05)); break;
      case 'improve':
        impact(t,183,.59);
        run([0,4,7,9,11],.084,.081,1.23); break;
      case 'depart':
        air(t,720,1.65,.21,.08,.3);
        whistle(t+.084,1.03); whistle(t+1.32,.36); break;
      case 'arrive':
        air(t,1290,1.95,.17,.09,.44);
        run([11,7,8,4],.26,.09,2.17); break;
      case 'pulse':
        bell(t, kind === 'bell' ? f : f*1.5,.038,.65,-.36);
        note(t,f*.5,.32,.042,'sine',.02,0,.12,hall,f); break;
      case 'fire':
        if (kind === 'arc') {
          air(t,1910,.23,.126,.002); air(t+.076,3400,.15,.075);
          note(t,797,.175,.05,'triangle',.003,0,.25,master,152);
        } else if (kind === 'frost') {
          air(t,3200,.33,.049); bell(t,f*2,.041,.78,.25); bell(t+.062,f*3,.027,.61);
        } else if (kind === 'flare') {
          air(t,644,.59,.163,.028,.063);
          note(t,165,.46,.095,'triangle',.017,0,.2,master,48);
        } else if (kind === 'sun') {
          note(t,f*.5,.57,.076,'horn',.043,.089,.19,hall,f*2);
          bell(t+.14,f*2,.052,.75);
        } else {
          air(t,883,.25,.087,.011);
          note(t,kind === 'engine' ? 227 : 512,.218,.064,'pluck',.006,0,.13,master,84);
        }
        break;
      case 'kill':
        air(t,611,.33,.122);
        note(t,164,.29,.08,'sine',.005,0,0,master,58);
        bell(t+.022,pitch(chord + [4,7,9,7][chime++ % 4]),.039,.61,.24); break;
      case 'hurt':
        impact(t,111,.7); air(t,371,.53,.15);
        note(t,132,.45,.099,'strings',.003,0,0,master,53); break;
      case 'mend': run([chord,chord+4],.095,.047,.97); break;
      case 'guard': bell(t,f*.5,.078,1.21); air(t,1380,.51,.064,.058); break;
      case 'reward': run([7,11],.088,.064,1.04); break;
      case 'surge':
        whistle(t,.48);
        air(t,1000,1.1,.22,.106,.2);
        run([0,2,4,7,9,11,14],.063,.066,1.5); break;
      case 'boss':
        for (const d of [-16,-12]) note(t,pitch(d),2.74,.114,'strings',.13,1.07);
        air(t,223,2.1,.23,.33,.48); break;
      case 'win':
        run([0,4,7,8,9,11,14],.18,.098,2.82);
        for (const d of [-7,-3,0,2]) note(t+.71,pitch(d),3.51,.063,'horn',.34,1.86);
        break;
      case 'lose':
        air(t,400,2.1,.15,.092,.24);
        run([5,2,0,-2],.34,.09,2.46);
        note(t,pitch(-9),3.8,.1,'strings',.1,1.37); break;
    }
  }
  function mute(value) {
    muted = !!value;
    if (ac) master.gain.setTargetAtTime(muted ? 0 : .82, ac.currentTime, .009);
  }
  return {unlock, scene, play, mute, speed(v) { velocity = Math.min(1, Math.max(0,v)); }};
})();
