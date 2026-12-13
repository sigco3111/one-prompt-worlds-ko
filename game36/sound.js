// 灯竜と地底の空　洞窟の残響、楽器、環境音をすべて起動時に合成する。
(() => {
  'use strict';

  // 一文字が八分音符。数字は音階上の位置、- は前の音を延ばす。
  // 各地で拍のまとまり、旋法、低音の道筋、竜の呼び声とその答えを変える。
  const major = [0, 2, 4, 5, 7, 9, 11], lydian = [0, 2, 4, 6, 7, 9, 11];
  const themes = [
    { key:50, bpm:74, scale:major, bass:[0,-2,3,-3,0,2,3,4],
      song:['4--57---','--985---','7--4-12-','4-------','--457-9-','8--4-2--','5-4-2-1-','0-------'] },
    { key:48, bpm:83, scale:[0,2,3,5,7,9,10], bass:[0,-1,3,0,-2,-1,3,0],
      song:['4--57-','--8-5-','7-4-3-','2-----','--457-','8-5-4-','3--1-3','0-----'] },
    { key:45, bpm:104, scale:[0,2,4,5,7,9,10], bass:[0,3,-1,0,3,0,-1,4],
      song:['4-57--9-','a--95--4','3--5-6-8','7-----2-','3--75-43','2-4--79-','8-6-3--5','4-------'] },
    { key:50, bpm:66, scale:lydian, bass:[0,1,5,4,2,1,4,0],
      song:['7-----34','5----8--','9--7--4-','1-------','---4-79-','a--8--5-','4-1---34','7-------'] },
    { key:52, bpm:96, scale:[0,2,3,5,7,8,10], bass:[0,0,-2,-1,0,-4,-2,-3],
      song:['4--52-','0---1-','2--07-','6---3-','4-0-12','3--02-','0--5-4','1-----'] },
    { key:53, bpm:79, scale:lydian, bass:[0,4,1,0,-2,4,1,3],
      song:['4--57---','8--4---7','a---85--','7-------','9-5-279-','b---84--','a--987-5','7-------'] },
    { key:50, bpm:71, scale:major, bass:[0,-2,3,4,0,-2,3,0],
      song:['4--57---','--985---','7--4-12-','4-----5-','7--9-b--','9---5-4-','5-4-2-1-','0-------'] }
  ];

  const hz = midi => 440 * 2 ** ((midi - 69) / 12);
  const pitch = degree => hz(theme.key + theme.scale[(degree % 7 + 7) % 7] + Math.floor(degree / 7) * 12);
  const random = () => Math.random() * 2 - 1;
  let ctx, master, stage, fx, music, air, waves;
  let muted = false, paused = false, zone = -1, light = 0, fight = false;
  let theme = themes[0], beat = 0, next = 0;
  const last = Object.create(null);

  function bus(out, amount) {
    const gain = ctx.createGain();
    gain.gain.value = amount;
    gain.connect(out);
    return gain;
  }
  function fade(node, to, time = .016) {
    node.gain.setTargetAtTime(to, ctx.currentTime, time);
  }
  function setup() {
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -15;
    compressor.knee.value = 12;
    compressor.ratio.value = 5;
    compressor.attack.value = .003;
    compressor.release.value = .22;
    compressor.connect(ctx.destination);
    master = bus(compressor, muted ? 0 : .69);
    stage = bus(master, paused ? 0 : 1);
    fx = bus(stage, 1);
    music = bus(stage, .69);

    // 岩壁からのはっきりした初期反射と、左右で異なる拡散尾を作る。
    const rate = ctx.sampleRate;
    const room = ctx.createConvolver();
    const impulse = ctx.createBuffer(2, Math.ceil(rate * 2.7), rate);
    for (let ch = 0; ch < 2; ++ch) {
      const data = impulse.getChannelData(ch);
      let low = 0;
      for (let i = Math.floor(rate * .064); i < data.length; ++i) {
        low += .27 * (random() - low);
        data[i] = low * (1 - i / data.length) ** 3;
      }
      for (const ms of [43, 84, 117, 198, 313]) {
        data[Math.floor(rate * (ms + ch * 9) / 1000)] = (ch ? -1 : 1) * 170 / ms;
      }
    }
    room.buffer = impulse;
    room.connect(stage);
    music.connect(bus(room, .58));
    fx.connect(bus(room, .24));
    air = ctx.createBuffer(1, Math.ceil(rate * 3), rate);
    const samples = air.getChannelData(0);
    for (let i = 0; i < samples.length; ++i) samples[i] = random();

    const timbre = partials => ctx.createPeriodicWave(new Float32Array(partials.length + 1), [0,...partials]);
    waves = {
      harp:  timbre([1,.42,.15,.17,.07,.04,.01,.03]),
      pipe:  timbre([1,.14,.09,.031,.034,.011]),
      felt:  timbre([1,.46,.42,.1,.18,.09,.06]),
      wood:  timbre([1,.09,.44,.13,.13,.08]),
      bow:   timbre([1,.4,.21,.11,.075,.05,.039,.018]),
      throat:timbre([.6,.8,.26,.46,1,.4,.15,.28,.45,.1,.08,.1,.2,.16,.05])
    };
  }

  // アタック、保音、余韻を分離して、弦を弾く音と息の長い音を同じ経路で扱う。
  function ring(source, end, out, at, volume, attack, hold, decay, pan) {
    const env = bus(out, 0);
    const amp = env.gain;
    const release = at + attack + hold;
    amp.setValueAtTime(0, at);
    amp.linearRampToValueAtTime(volume, at + attack);
    amp.linearRampToValueAtTime(volume * (hold ? .85 : 1), release);
    amp.exponentialRampToValueAtTime(.0001, release + decay);
    amp.linearRampToValueAtTime(0, release + decay + .01);
    if (pan) {
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      end.connect(p).connect(env);
    } else end.connect(env);
    if (source.buffer) source.start(at, Math.random() * 2.8);
    else source.start(at);
    source.stop(release + decay + .02);
  }
  function tone(out, at, type, f, volume, attack, hold, decay, pan=0, from=1, vibrato=0) {
    const osc = ctx.createOscillator();
    if (waves[type]) osc.setPeriodicWave(waves[type]);
    else osc.type = type;
    osc.frequency.setValueAtTime(f * from, at);
    if (from !== 1) osc.frequency.exponentialRampToValueAtTime(f, at + attack + hold * .65 + decay * .18);
    if (vibrato) {
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 4.7 + random() * .4;
      lfo.connect(bus(osc.detune, vibrato));
      lfo.start(at);
      lfo.stop(at + attack + hold + decay);
    }
    ring(osc, osc, out, at, volume, attack, hold, decay, pan);
  }
  function wind(out, at, f, target, width, volume, attack, hold, decay, pan=0) {
    const noise = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    noise.buffer = air;
    noise.loop = true;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(f, at);
    filter.frequency.exponentialRampToValueAtTime(target, at + attack + hold + decay * .54);
    filter.Q.value = width;
    noise.connect(filter);
    ring(noise, filter, out, at, volume, attack, hold, decay, pan);
  }

  function pluck(out, t, f, volume, pan, duration=1.7, kind='harp') {
    tone(out,t,kind,f,volume,.006,0,duration,pan,1.006);
    tone(out,t,'sine',f * 2.008,volume * .28,.002,0,duration * .38,pan);
  }
  function drum(out, t, vol) {
    tone(out,t,'felt',66,vol,.004,0,.61,0,2.32);
    wind(out,t,740,100,.7,vol * 1.3,.004,0,.23);
  }

  // 曲を小節単位で組む。主題の合間に独奏を休ませ、伴奏と余韻を聴かせる。
  function score(t) {
    const steps = theme.song[0].length;
    const dt = 30 / (theme.bpm + (fight ? 27 : 0));
    const bar = Math.floor(beat / steps), i = beat % steps, n = bar % 8;
    const verse = Math.floor(bar / 8);
    const root = theme.bass[n];
    const glow = zone === 5 ? 1 : light;
    const deep = zone === 3 || fight;
    const pan = n % 2 ? .45 : -.45;
    const solo = verse % 4;
    const voice = deep ? 'bow' : 'pipe';
    const span = steps * dt;
    if (i === 0) {
      const bass = pitch(root - (root > 3 ? 14 : 7));
      tone(music,t,deep ? 'bow' : 'felt',bass,.102,.15,span * .68,1.48);
      const body = [0,4,9,2];
      const count = 2 + (glow > .32 || zone < 0 ? 1 : 0) + (glow > .72 ? 1 : 0);
      for (let j = 0; j < count; ++j) {
        const note = pitch(root + body[j]) * (j % 2 ? 1.0024 : .997);
        tone(music,t + j * .064,voice,note,.042 - j * .005,.59,span * .48,2.28,j % 2 ? .62 : -.62,1,2.5);
      }
      if (n % 4 === 0) wind(music,t,180,zone === 2 ? 1540 : 510,1.5,.14,span,span,span * 2,pan);
    }

    // 各層で木の拍子、さざ波、火口の鼓動を入れ替える。
    if (deep || zone === 1 || (glow > .48 && zone !== 2)) {
      if (!i || (i === steps / 2 && (fight || n % 2))) drum(music,t,deep ? .115 : .07);
      if (i === steps - 2 || (fight && i % 2)) {
        tone(music,t,'wood',i === steps - 2 ? 384 : 282,.044,.002,0,.21,pan,1.27);
        wind(music,t,3100,920,1,.066,.003,0,.19,pan);
      }
    }
    const pattern = [
      [0,4,7,9,11,9,7,4], [7,4,9,7,2,4,9,11], [0,7,4,2,7,11,9,7], [9,7,4,11,7,4,9,2]
    ][(verse + Math.floor(n / 2)) % 4];
    if (i === 0 || i === steps - 2 || fight || (Math.random() < .31 + glow * .32)) {
      const harp = zone === 1 ? 'wood' : zone === 2 ? 'sine' : 'harp';
      const f = pitch(root + pattern[i]);
      pluck(music,t + .009,f,(i ? .045 : .079) * (1 + random() * .18),i % 2 ? pan : -pan,zone === 2 ? 3 : 1.9,harp);
      if (glow > .6 && i === 2) pluck(music,t + dt * .68,f * 2,.024,-pan,2.2,'sine');
    }

    const answer = solo === 1 || solo === 3;
    const line = theme.song[answer ? (n + 4) % 8 : n];
    const note = parseInt(line[i], 12);
    if (Number.isFinite(note) && (fight || solo === 0 || (solo === 1 && n >= 4) || (solo === 2 && n <= 3))) {
      let len = 1;
      while (line[i + len] === '-') ++len;
      const f = pitch(note + (solo === 2 ? 0 : 7));
      const volume = .061 * (1 + random() * .16);
      if (answer || zone === 2) {
        pluck(music,t,f,volume,.12,2.4,'sine');
        pluck(music,t + dt * 1.5,f,volume * .27,-.53,2.4,'sine');
      } else {
        tone(music,t,voice,f,volume,.068,dt * len * .76,.56,.1,.978,6.6);
        wind(music,t,f * 3,f * 2.08,2,.056,.043,dt * len * .48,.45,.12);
      }
    }
    ++beat;
    return dt;
  }
  function schedule() {
    if (!ctx || ctx.state !== 'running' || muted || paused) return;
    const now = ctx.currentTime;
    if (next + 2 < now) beat -= beat % theme.song[0].length;
    if (next < now) next = now + .018;
    while (next < now + .19) next += score(next);
  }
  function unlock() {
    if (!ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      try {
        ctx = new Audio({latencyHint:'interactive'});
        setup();
        setInterval(schedule, 52);
      } catch {
        ctx?.close();
        ctx = null;
        return;
      }
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }
  function mute(state) {
    muted = !!state;
    if (ctx) fade(master, muted ? 0 : .69);
  }
  function pause(state) {
    paused = !!state;
    if (ctx) fade(stage, paused ? 0 : 1, paused ? .018 : .08);
  }
  function scene(biome, amount=0, battle=false) {
    light = amount;
    fight = battle;
    if (zone === biome || !themes[biome + 1]) return;
    zone = biome;
    theme = themes[zone + 1];
    beat = 0;
    if (ctx) next = ctx.currentTime + .28;
  }

  // 一突きで多数壊したときは細かい打音をまとめ、旋律をつぶさない。
  const spacing = {dash:.09, crack:.054, seed:.048, burst:.18, kill:.075, hurt:.15, select:.055};
  function play(id, n=0) {
    if (!ctx || muted || (paused && id !== 'select')) return;
    const t = ctx.currentTime + .003;
    const repeat = t - (last[id] ?? -1);
    if (repeat < spacing[id]) return;
    last[id] = t;
    const side = random() * .34;
    const chimes = (notes, step, volume, start=t, lookup=pitch) => {
      notes.forEach((d,i) => {
        const f = lookup(d);
        pluck(fx,start + step * i,f,volume,i % 2 ? .32 : -.32,2.38,'sine');
        tone(fx,start + step * i,'sine',f * 3.014,volume * .14,.006,0,.88);
      });
    };
    const duck = duration => {
      music.gain.cancelScheduledValues(t);
      music.gain.setTargetAtTime(.29, t, .024);
      music.gain.setTargetAtTime(.69, t + duration, .39);
    };
    switch (id) {
      case 'select':
        pluck(master,t,pitch(9),.127,0,.59,'sine');
        pluck(master,t + .045,pitch(11),.084,0,.71,'sine');
        break;
      case 'dash':
        wind(fx,t,470,2330 + random() * 470,1.3,.26,.074,0,.41,side);
        wind(fx,t + .04,1180,190,.62,.27,.055,0,.42,-side);
        tone(fx,t,'sine',104,.108,.011,0,.28,0,2.55);
        tone(fx,t,'sine',pitch(4),.034,.085,0,.51,side,.53);
        break;
      case 'crack':
      case 'kill': {
        const heavy = id === 'kill';
        if (heavy || repeat > .21) drum(fx,t,heavy ? .27 : .156);
        wind(fx,t,heavy ? 1030 : 1650 + random() * 620,270,.54,.43,.002,0,.24,side);
        for (let i = 0; i < 3; ++i) {
          const f = (heavy ? 235 : 590) + random() * 159;
          const when = t + i * (.043 + random() * .027);
          tone(fx,when,'wood',f * (1 + i * .71),.092 / (i + 1),.001,0,.142,side,1.11);
          wind(fx,when,1200 + i * 800,710,1,.21,.001,0,.149,random() * .65);
        }
        if (heavy) chimes([2,7],.067,.084);
        break;
      }
      case 'seed': {
        const step = Math.max(0,n - 1) % 10;
        const f = pitch([4,7,8,9,11,12,14,15,16,18][step]);
        pluck(fx,t,f,.121,side,.85,'sine');
        tone(fx,t,'sine',f * 2.97,.024,.003,0,.45,side);
        break;
      }
      case 'burst':
        duck(.27);
        drum(fx,t,.37);
        wind(fx,t,2450,88,.7,.67,.016,0,1.23);
        tone(fx,t,'bow',51,.22,.022,0,1.19,0,2.82);
        chimes([0,4,7,11,14],.046,.083);
        break;
      case 'hurt':
        duck(.36);
        wind(fx,t,3100,225,.6,.49,.003,0,.45);
        for (const f of [91,97]) tone(fx,t,'throat',f,.22,.006,.049,.54,0,1.95);
        break;
      case 'heal':
        chimes([4,9,11],.09,.129);
        break;
      case 'bloom':
        duck(1.48);
        wind(fx,t,180,2040,.86,.26,.55,.15,2.42);
        for (const d of [-7,0,4,7,9,11]) tone(fx,t,'pipe',pitch(d),.082,.45,1.26,2.47,side,.982,4);
        chimes([0,2,4,7,11,14],.103,.116);
        chimes([12,11,14],.235,.095,t + .84);
        break;
      case 'find':
        duck(.77);
        chimes([7,11,9,14,16],.131,.15);
        break;
      case 'gift':
        duck(.51);
        chimes([0,4,7,9,11,9,14],.073,.124);
        break;
      case 'gate':
        duck(.83);
        wind(fx,t,2410,122,.7,.45,.31,.12,1.31);
        chimes([14,11,7,4,0,-7],.099,.105);
        break;
      case 'roar':
        duck(1.37);
        wind(fx,t,770,112,1.15,.33,.17,.61,1.83);
        for (const f of [39,42,63]) tone(fx,t,'throat',f,.195,.125,.68,1.91,side,1.84,75);
        tone(fx,t + .22,'bow',81,.134,.063,.43,2.4,-side,1.52,126);
        break;
      case 'end':
        duck(2.1);
        for (const m of [38,50,57,64,66,74]) tone(fx,t,'pipe',hz(m),.072,.68,2.05,3.77,side,.997,3);
        chimes([57,62,66,69,71,76,78,81],.115,.12,t,hz);
        chimes([78,76,74],.34,.132,t + 1.36,hz);
        break;
    }
  }
  window.EchoSound = {unlock, mute, pause, scene, play};
})();
