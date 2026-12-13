// 星織りの魔女　音の織り機
// 音源、残響、楽譜はこのファイルの中で作る。時刻はすべて AudioContext の秒数。
(() => {
  'use strict';

  let ctx, master, music, sound, noise, waves;
  let mode = 'title', act = 0, muted = false, beatAt = 0;
  let bar = 0, step = 0, section = '', ensemble;
  const bookmark = new Map();
  const shift = () => [0, 3, -2, 2][act];
  const hz = midi => 440 * Math.pow(2, (midi + shift() - 69) / 12);
  const between = (a,b) => a + (b-a)*Math.random();

  function gain(dest, amount) {
    const node = ctx.createGain();
    node.gain.value = amount;
    if (dest) node.connect(dest);
    return node;
  }

  function pan(dest, x) {
    const p = ctx.createStereoPanner();
    p.pan.value = x;
    p.connect(dest);
    return p;
  }

  function voice(partials) {
    return ctx.createPeriodicWave(new Float32Array(partials.length+1),
      new Float32Array([0, ...partials]));
  }

  function init(Context) {
    ctx = new Context();
    master = gain(ctx.destination, 0);
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -12;
    limiter.knee.value = 8;
    limiter.ratio.value = 6;
    limiter.attack.value = .003;
    limiter.release.value = .17;
    limiter.connect(master);
    music = gain(limiter, .74);
    sound = gain(limiter, .94);
    // 少しずつ高域が落ちる、左右の異なる反射音。効果音の子音は前に残す。
    const sr = ctx.sampleRate;
    const room = ctx.createConvolver();
    const impulse = ctx.createBuffer(2, Math.round(sr * 1.95), sr);
    for (let ch = 0; ch < 2; ++ch) {
      const samples = impulse.getChannelData(ch);
      let z = 0;
      for (let i = Math.round(sr*.022); i < samples.length; ++i) {
        const x = i/samples.length;
        z += (between(-1,1)-z) * (.37-.27*x);
        samples[i] = z * Math.pow(1-x, 3.8);
      }
    }
    room.buffer = impulse;
    room.connect(limiter);
    music.connect(gain(room, .8));
    sound.connect(gain(room, .43));
    // 谷の左右から、時差をつけて薄く返す。
    for (const [time, pos, level] of [[.239,-.66,.125],[.372,.61,.073]]) {
      const echo = ctx.createDelay();
      echo.delayTime.value = time;
      music.connect(echo);
      echo.connect(pan(gain(limiter,level),pos));
      echo.connect(gain(room,level));
    }

    noise = ctx.createBuffer(1, sr*2, sr);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; ++i) samples[i] = between(-1,1);
    waves = {
      harp: voice([1,.38,.13,.075,.034,.012,.026,.01]),
      flute: voice([1,.27,.122,.04,.038,.007,.012]),
      bow: voice([1,.57,.41,.18,.24,.09,.04,.033,.023,.055,.03,.018]),
      bass: voice([1,.49,.21,.1,.052,.025]),
      glass: voice([1,.015,.11,.009,.044,.01,.026]),
    };
    setInterval(clock, 55);
    arrange();
    volume();
  }

  function volume() {
    if (master) master.gain.setTargetAtTime(muted || document.hidden ? 0 : .87, ctx.currentTime, .012);
  }
  document.addEventListener('visibilitychange', volume);

  function unlock() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    try {
      if (!ctx) init(Context);
      if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => {});
    } catch (_) { /* 音声が使えなくても操作は続けられる */ }
  }

  function envelope(dest, t, level, attack, hold, tail) {
    const env = gain(dest, 0), g = env.gain;
    g.setValueAtTime(0, t);
    g.linearRampToValueAtTime(level, t+attack);
    if (hold) g.linearRampToValueAtTime(level*.81, t+attack+hold);
    g.exponentialRampToValueAtTime(.00004, t+attack+hold+tail);
    return env;
  }

  // ビブラートの立ち上がりは息や弓のあとに置く。
  function tone(dest, wave, t, f, level, attack, hold, tail, endHz, vibrato = 0) {
    const o = ctx.createOscillator(), end = t + attack + hold + tail;
    if (waves[wave]) o.setPeriodicWave(waves[wave]);
    else o.type = wave;
    o.frequency.setValueAtTime(f, t);
    if (endHz) {
      const slide = wave==='flute' ? .076 : attack+hold+tail*.63;
      o.frequency.exponentialRampToValueAtTime(endHz, t+slide);
    }
    if (vibrato && hold > .15) {
      const lfo = ctx.createOscillator(), width = gain(o.detune, 0);
      width.gain.setValueAtTime(0, t+.1);
      width.gain.linearRampToValueAtTime(vibrato, t+.32);
      lfo.frequency.value = between(4.6,5.5);
      lfo.connect(width);
      lfo.start(t); lfo.stop(end);
    }
    o.connect(envelope(dest,t,level,attack,hold,tail));
    o.start(t); o.stop(end+.01);
  }

  function air(dest, t, from, to, level, attack, tail, q = 1) {
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    src.buffer = noise;
    filter.type = 'bandpass';
    filter.Q.value = q;
    filter.frequency.setValueAtTime(from, t);
    filter.frequency.exponentialRampToValueAtTime(to, t+attack+tail*.75);
    src.connect(filter);
    filter.connect(envelope(dest,t,level,attack,0,tail));
    src.start(t, Math.random()*.5);
    src.stop(t+attack+tail+.01);
  }

  function chime(dest, t, pitch, level, tail) {
    const f = hz(pitch);
    tone(dest,'glass',t,f,level,.005,0,tail);
    tone(dest,'sine',t,f*2.012,level*.34,.003,0,tail*.45);
    tone(dest,'sine',t,f*4.17,level*.12,.002,0,tail*.18);
  }

  // ニ短調を基準に、低弦、ハープの５弦、任意の色彩音。
  const voicing = {
    D:[38,50,57,62,65,69,76], B:[34,46,53,62,65,70,72],
    C:[36,48,55,60,64,67,74], F:[41,53,57,60,65,69,72],
    G:[31,43,50,58,62,67,69], A:[33,45,52,57,61,64,67],
    m:[33,45,52,60,64,69,72], s:[33,45,52,57,62,64,67],
    E:[40,52,55,58,62,67,74], I:[33,45,53,60,65,69,72],
  };
  // ６拍子。大文字は上のオクターブ、x は導音、数字は八分音符の個数。
  // 星の動機を、問いかけ、返歌、追走、夜明けの順に展開する。
  const notes = { d:62,e:64,f:65,g:67,a:69,b:70,c:72,x:73,D:74,E:76,F:77,G:79,A:81 };
  const score = {
    sky: [
      'D a2 D F2 E', 'B D3 . a b', 'F c2 a g f2', 'C e4 . g',
      'G b2 a g2 f', 'D a3 D2 E', 's E D c a2 g', 'A e3 .2 x',
    ],
    song: [
      'D D3 . a D', 'B F2 G F D2', 'C E3 c2 g', 'm a4 . e',
      'G f2 g b2 D', 'I c2 a g f2', 'C g2 a c2 e', 'D d5 .',
    ],
    air: [
      'F .2 c F2 G', 'C E3 c2 E', 'G D2 b a g2', 'D f4 . g',
      'B a2 b D2 F', 'G G3 F2 D', 's E2 D a2 c', 'A x4 . a',
    ],
    run: [
      'D d a D E F E', 'C c2 g e g a', 'B b f b D2 c', 'm a3 . e f',
      'G g b D G2 F', 'D E D a f a D', 'E b2 g e g b', 'A a2 g e2 x',
    ],
    hunt: [
      'G D2 b g b D', 'B F3 D c b', 'D a D E F2 A', 'C G2 E c g e',
      'G g b a g2 D', 'B b2 a f2 b', 's a e a D E F', 'A E2 x a2 x',
    ],
    light: [
      'F F3 . c a', 'C G2 E c3', 'D a2 D F E D', 'B f3 .2 g',
      'G b2 a D2 b', 'C E3 c2 g', 'F a c F c2 a', 'F f5 .',
    ],
    morning: [
      'F .3 c2 a', 'C g3 . E D', 'D a2 D F G A', 'B F3 D2 b',
      'G . g b D2 F', 'm E2 c a3', 'B D2 F2 c b', 'F a4 .2',
    ],
  };
  const phrases = {
    quiet:['sky','song','air','light','song','air'],
    field:['run','sky','hunt','song','air','run'],
    storm:['hunt','run','air','hunt','sky','run'],
    dawn:['morning','light','sky','song','air','light'],
    lost:['song','sky'],
  };

  function arrange() {
    const family = {fight:'field',boss:'storm',lose:'lost',end:'dawn'}[mode] || 'quiet';
    const key = family + act;
    if (key === section) return;
    if (section) bookmark.set(section, [bar,step]);
    section = key;
    const t = ctx.currentTime;
    if (ensemble) ensemble.out.gain.setTargetAtTime(0, t, .105);
    const out = gain(music,0);
    out.gain.setTargetAtTime(1, t, .09);
    ensemble = {
      family, out, flute:pan(out,.105), harp:pan(out,-.24),
      left:pan(out,-.46), right:pan(out,.48), bell:pan(out,.28),
    };
    [bar,step] = bookmark.get(key) || [family === 'field' ? [0,16,24,8][act] : 0,0];
    beatAt = t+.04;
  }

  function scene(next, region = 0) {
    if (next === mode && region === act) return;
    mode = next;
    act = Math.min(3, Math.max(0, region|0));
    if (!ctx) return;
    music.gain.setTargetAtTime(mode === 'pause' ? .13 : .74, ctx.currentTime, .1);
    if (mode !== 'pause') arrange();
  }

  function pluck(dest, t, pitch, level, tail) {
    const f = hz(pitch);
    tone(dest, 'sine', t, f, level*.73, .012, 0, tail);
    tone(dest, 'harp', t, f*1.002, level*.65, .004, 0, tail*.49);
  }

  function drum(out, t, strong) {
    const amp = strong ? 1 : .55;
    tone(out,'sine',t,144,.132*amp,.005,0,.31,52);
    tone(out,'bass',t,220,.052*amp,.003,0,.145,110);
    air(out,t,1020,210,.128*amp,.002,.21,.74);
  }

  function playBeat(t, unit) {
    const {family,out,flute,harp,left,right,bell} = ensemble;
    const storm = family === 'storm', fight = storm || family === 'field';
    const lost = family === 'lost', dawn = family === 'dawn';
    const list = phrases[family], part = Math.floor(bar/8);
    const [chord, ...melody] = score[list[part%list.length]][bar%8].split(' ');
    const chordNotes = voicing[chord];
    const drift = between(0,.011);
    const strength = step%3 ? between(.73,.92) : 1;
    const lift = bar%8 >= 4;
    const motif = (part + Math.floor(bar/4) + act)%4;
    if (!step) {
      const root = hz(chordNotes[0]);
      tone(out, 'bass', t, root, fight ? .079 : .061, .035, unit*(fight?1.8:3.6), 1.16);
      // 左右の弦がわずかに異なる音程で交わる。
      [1,2,3,4].forEach((n,i) => {
        if (i === 3 && (lost || !(fight || lift || dawn))) return;
        const f = hz(chordNotes[n]);
        tone(i%2?left:right,'bow',t+drift*i, f*between(.997,1.003),
          (fight ? .046 : .034) * (i===3 ? .73 : 1),unit*1.1,unit*3.8,unit*4.1, f, 6);
      });
      if (dawn || fight || lift || bar%8===0) {
        const f = hz(chordNotes[4]+12);
        tone(left,'bow',t,f*.996,.022,unit*1.7,unit*3.3,unit*5.1,f,8);
        tone(right,'flute',t,f*1.003,.019,unit*1.9,unit*3,unit*4.3,f*1.004,6);
      }
    }
    if (fight) {
      if (step===0 || step===3 || (step===5 && (storm || bar%4===3))) drum(out,t,step===0);
      if (step===3 || (storm && step===2)) {
        tone(out,'bass',t,hz(chordNotes[step===3?2:1]),.062,.009,unit*.49,.31);
      }
      if (step%3===2 || (storm && step%3===1)) {
        air(left,t+drift,5800,3160,.054,.003,.184);
      }
    }

    const patterns = [[1,2,3,5,4,3],[1,3,4,2,5,4],[1,2,5,4,3,6],[2,3,4,5,3,2]];
    const n = chordNotes[patterns[motif][step]];
    if (fight || (!lost && (step!==5 || lift) && (step!==2 || motif!==3)) || (lost && step%3===0)) {
      pluck(harp,t+drift,n,(fight ? .066 : .074)*strength, fight?1.42:2.04);
      if (!lost && step%3===0) tone(bell,'glass',t+drift,hz(n+12),.026,.007,0,1.24);
    }
    if (!lost && ((step===4 && bar%4===2) || (dawn && step===0 && bar%2===1))) {
      chime(bell,t,n+12,.037,1.92);
    }
    // 返歌の２小節だけ笛を休ませ、ハープの和音と細い鈴を聴かせる。
    const rest = !fight && part%3===1 && bar%8<2;
    let cursor = 0;
    for (const token of melody) {
      const beats = Number(token[1] || 1);
      if (cursor===step && token[0]!=='.' && !rest) {
        const pitch = notes[token[0]], f = hz(pitch);
        if (lost || (part%3===2 && bar%8<4 && !fight)) {
          pluck(right,t,pitch,lost ? .054 : .099,2.24);
        } else {
          const v = (fight ? .074 : .073) * strength * (pitch>=77 ? .8 : 1);
          const length = beats*unit;
          // 長音の一部に、隣の音を瞬間的に挟む装飾をつける。
          const grace = beats>=2 && (bar+step+part)%3===1 ? .055 : 0;
          if (grace) {
            const upper = pitch+([64,69,73,76,81].includes(pitch)?1:2);
            tone(flute,'flute',t,hz(upper),v*.75,.017,.023,.14);
          }
          const attack = beats>1 ? .053 : .029;
          tone(flute,'flute',t+grace,f*(grace?1.018:.982),v,attack,length*.86-attack-grace,.46,f,14);
          air(flute,t,f*3,f*1.9,.023,.029,length*.88,1.6);
          if (storm || (lift && dawn)) {
            tone(right,'bow',t+.014,f*.501,.048,.069,length*.64,.39,f*.5,8);
          }
        }
        break;
      }
      cursor += beats;
    }
  }

  function clock() {
    if (muted || mode === 'pause' || document.hidden || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    if (beatAt < now) beatAt = now+.016;
    const tempo = {quiet:65,field:91,storm:107,lost:52,dawn:59}[ensemble.family] + act*1.6;
    while (beatAt < now+.19) {
      const unit = 20/tempo;
      playBeat(beatAt,unit);
      beatAt += unit;
      if (++step === 6) { step = 0; ++bar; }
    }
  }

  // 同一フレームに多数の破片が衝突しても、一つの打音にまとめる。
  const gaps = { hover:.07,tap:.035,select:.044,cast:.045,hit:.056,kill:.073,boom:.13,
    hurt:.16,heal:.16,discover:.16,boss:.36,start:.36,win:.46,lose:.46,bookmark:.07 };
  const last = Object.create(null);
  let chain = 0;
  const elements = [62,69,77,65,74,60];

  function fx(name,element=0,big=false) {
    if (!ctx || muted || document.hidden) return;
    const t = ctx.currentTime+.004;
    const gap = t - (last[name] ?? -10);
    if (gap < gaps[name]) return;
    last[name] = t;
    const e = elements[element] === undefined ? 0 : element;
    const key = elements[e], pitch = hz(key), amp = big ? 1.28 : 1;
    const ring = (a, speed, level, tail) => a.forEach((p,i) =>
      chime(sound,t+i*speed,p,level,tail));
    switch (name) {
      case 'hover':
        tone(sound,'sine',t,hz(81),.037,.003,0,.142);
        break;
      case 'tap':
        pluck(sound,t,62,.093,.25);
        pluck(sound,t+.023,74,.078,.3);
        break;
      case 'select':
        pluck(sound,t,key,.11,.51);
        chime(sound,t+.044,key+12,.065,.68);
        break;
      case 'bookmark':
        air(sound,t,2400,640,.095,.022,.21);
        ring([69,74],.084,.088,.91);
        break;
      case 'discover':
        air(sound,t,450,3300,.119,.19,.58);
        tone(sound,'sine',t,hz(38),.14,.013,.131,1.34,hz(50));
        ring([62,69,74,77,81,86],.063,.098,1.86);
        chime(sound,t+.36,74,.121,1.77);
        break;
      case 'cast': {
        const high = [950,3600,5450,1870,2750,710][e];
        const tail = [.42,.38,.19,.51,.49,.46][e];
        air(sound,t,high*.58,high*1.62,(e===2?.134:.181)*amp,.035,tail,.78);
        tone(sound,'sine',t,pitch*.5,.069*amp,.008,0,tail,pitch*.76);
        if (e===0 || e===5) {
          tone(sound,'bass',t,156,.126*amp,.008,0,.35,e===0?64:42);
          air(sound,t+.024,1530,170,.217*amp,.017,.46,.52);
          if (e===5) {
            tone(sound,'flute',t+.02,334,.061,.072,0,.29,514);
            tone(sound,'bow',t+.099,514,.047,.019,0,.36,274);
          }
        } else if (e===2) {
          tone(sound,'harp',t,pitch*2,.07,.002,0,.14,pitch*.38);
          air(sound,t+.036,5900,1400,.152,.001,.135,.64);
          air(sound,t+.068,3300,660,.135,.002,.15,.65);
        } else if (e===3) {
          air(sound,t,637,2760,.194,.113,.32,1.8);
          tone(sound,'flute',t+.03,pitch,.045,.07,0,.43,pitch*1.5);
        } else {
          chime(sound,t,key+12,.066*amp,.55);
          tone(sound,'glass',t+.064,hz(key+(e===4?19:7)),.041*amp,.008,0,.56);
        }
        break;
      }
      case 'hit':
        tone(sound,'bass',t,between(220,285),.114*amp,.002,0,.167,77);
        air(sound,t,between(2350,3850),460,.197*amp,.002,.164,.74);
        tone(sound,'glass',t,pitch*between(1.98,2.02),.046*amp,.002,0,.276);
        if (big) chime(sound,t,key,.068,.42);
        break;
      case 'kill': {
        chain = gap < .49 ? (chain+1)%7 : 0;
        const n = [62,65,69,72,74,77,81][chain];
        chime(sound,t,n,.096*amp,.69);
        if (big || chain>=4) chime(sound,t+.041,n+12,.054,.72);
        tone(sound,'sine',t,173,.094,.004,0,.26,70);
        break;
      }
      case 'boom':
        tone(sound,'bass',t,148,.192*amp,.006,.022,.57,38);
        air(sound,t,1320,120,.29*amp,.006,.74,.71);
        air(sound,t+.052,510,116,.211,.075,.63,.5);
        break;
      case 'hurt':
        air(sound,t,1700,250,.21,.008,.45);
        tone(sound,'bow',t,319,.133,.005,.018,.37,121);
        tone(sound,'bass',t+.05,131,.15,.013,.047,.59,58);
        break;
      case 'heal':
        ring([65,69,72,77],.069,.089,1.33);
        break;
      case 'start':
        ring([50,57,65,69,74],.089,.101,1.62);
        air(sound,t,270,1670,.095,.23,.74);
        break;
      case 'boss':
        [38,45,50].forEach((n,i)=>tone(sound,'bow',t+i*.104,hz(n)*.91,.114,.189,.31,1.19,hz(n)));
        air(sound,t,130,870,.161,.57,.61);
        drum(sound,t+.49,true);
        break;
      case 'win':
        ring([53,60,65,69,72,77],.095,.108,2.15);
        [41,48,53,57].forEach((n,i)=>tone(sound,'bow',t+i*.073,hz(n),.071,.11,.45,1.46));
        chime(sound,t+.67,81,.109,2.25);
        break;
      case 'lose':
        [69,65,64,57,50].forEach((n,i)=>pluck(sound,t+i*.183,n,.121,1.84));
        air(sound,t,910,136,.153,.111,1.13);
        break;
    }
  }

  window.Music = { unlock, mute(on) { muted = !!on; volume(); }, scene, fx };
})();
