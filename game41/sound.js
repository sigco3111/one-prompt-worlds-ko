// 蒼閃機 レイヴァル　劇伴・機体音響
// 音源は最初の操作で合成。音楽は描画フレームと独立したオーディオ時間で進める。
(() => {
  'use strict';

  const hz = note => 440 * Math.pow(2, (note - 69) / 12);
  const tau = 2 * Math.PI;
  let ctx, master, mix, accompaniment, effects, room, motor, turbine, engine, track;
  let muted = false, paused = false, selection = 'off', timer = 0, power = -1;
  const samples = {}, waves = {}, recent = {};

  // 低音と上声の配置。旋律は C=中央ド、小文字はその上、数字は十六分音符の数。
  const chords = {
    Dm: [38,50,57,60,65], Bf: [34,50,53,57,60], C: [36,48,55,62,64],
    Am: [33,48,52,55,60], Gm: [31,50,53,57,58], A7: [33,49,52,55,58],
    F: [41,48,53,57,64], Fe: [40,48,53,57,64], D: [38,50,54,57,64],
    Em: [40,52,55,59,62], Bm: [35,50,54,57,59], B7: [35,51,54,57,59],
    G: [31,50,55,59,62], A: [33,49,52,57,59], As: [33,50,52,55,59],
    Fs: [30,49,52,57,61], Cs: [37,49,53,56,59], E: [40,52,56,59,64],
    Ds: [39,51,55,58,62], Cm: [36,48,51,55,62],
    Bb: [34,46,53,56,62], Ab: [32,48,51,55,58], G7: [31,50,53,56,59]
  };
  function score(lines) {
    return lines.map(line => {
      const [name, ...notes] = line.split(' ');
      const melody = [];
      let tick = 0;
      for (const token of notes) {
        const [,key,alter,len] = token.match(/^([a-gA-G-])([#b]?)(\d+)$/);
        const note = 'C D EF G A Bc d ef g a b'.indexOf(key) + 60 +
          (alter === '#' ? 1 : alter === 'b' ? -1 : 0);
        if (key !== '-') melody[tick] = [note,+len];
        tick += +len;
      }
      return { chord: chords[name], melody };
    });
  }

  // 先導音 A から上へ跳ぶ四度が自機の動機。帰還では同じ形を長調に置き直す。
  const launch = score([
    'Dm -6 A2 d6 A2', 'Bf c4 d4 e8'
  ]);
  const flight = score([
    'Dm A3 d5 -1 c2 A1 G2 A2', 'Bf F6 G2 A3 c1 A4',
    'C G3 c3 d2 e4 d2 c2', 'Am A6 -2 G2 A2 c2 e2',
    'Dm f5 e1 d2 A3 d5', 'Gm Bb4 A2 G2 F4 G2 A2',
    'As d6 c2 A2 d2 e4', 'A7 c#6 -2 E2 A2 B2 c#2',
    'Bf d3 e1 f6 A2 c2 d2', 'C e6 g2 e4 d2 c2',
    'Am A4 e4 g3 e1 c2 A2', 'Dm f10 e2 d4',
    'Gm Bb3 d3 g2 f4 d4', 'Am e4 c2 A2 G4 A2 c2',
    'Bf d10 c2 d2 f2', 'A7 e8 -2 E2 G2 A2'
  ]);
  const bridge = score([
    'Gm -4 D2 F2 Bb6 A2', 'C G6 F2 E8',
    'F -2 A2 c2 e2 f4 e2 c2', 'Fe A10 -2 c2 A2',
    'Gm Bb4 A2 G2 d6 c2', 'Dm A6 F2 E4 D4',
    'Bf -2 F2 Bb2 c2 d4 e2 f2', 'A7 e6 c#2 A4 -4'
  ]);
  const fleet = score([
    'Em E3 B1 -2 B2 -2 d2 B4', 'Em -4 G2 A2 B4 d4',
    'C e6 d2 c4 G2 E2', 'D A6 F#2 D8',
    'Em E3 B1 -2 B2 e4 d2 B2', 'Bm F#6 A2 B4 d4',
    'C c4 B2 A2 G4 A4', 'B7 F#8 -2 B2 d#4',
    'Am e4 c4 B3 A1 G4', 'G B8 -2 G2 B2 d2',
    'D a6 f#2 d6 e2', 'Em g6 f#2 e8',
    'C -2 c2 e2 g2 b4 g4', 'Am a3 g1 e2 d2 c4 B2 A2',
    'As B4 d4 e8', 'B7 d#6 B2 F#4 -4'
  ]);
  const ring = score([
    'G -4 d6 B2 A4', 'A c#6 e2 B4 A4',
    'Fs G#4 A2 c#2 e6 c#2', 'Bm d12 -2 F#2',
    'Em G4 B4 d4 e2 f#2', 'A e8 c#4 B4',
    'D A2 d6 e2 f#6', 'D e6 A2 -8',
    'G B3 d3 g2 f#4 d4', 'Fs e6 c#2 A4 c#4',
    'Bm d4 B2 d2 f#4 e2 d2', 'A c#8 A4 -4',
    'Em B2 d2 e6 f#2 g4', 'Fs a6 e2 c#6 B2',
    'G B8 d4 e4', 'As e8 -8'
  ]);
  // ライバルの動機は半音下行。3・3・2 のアクセントで主人公と対にする。
  const rival = score([
    'Fs -4 c#6 c2 A4', 'G -4 B6 Bb2 G4',
    'Fs F#3 A3 c#2 c4 A4', 'Cs G#8 -8',
    'Fs c#3 c3 A2 F#4 A2 c#2', 'E B3 A3 G#2 E4 G#4',
    'D A3 G#3 F#2 e4 d4', 'Cs c#6 G#2 F4 -4',
    'Bm B4 d4 f#3 e3 d2', 'Fs c#4 A4 F#6 G#2',
    'G B6 d2 g4 f#2 e2', 'Cs f6 c#2 G#4 B4',
    'D a3 g#3 f#2 e4 d4', 'E g#3 f#3 e2 d4 B4',
    'Fs c#6 c2 A4 F#4', 'Cs G#6 -2 F2 G#2 B2 c#2'
  ]);
  const fort = score([
    'Cm C3 C1 G6 F2 Eb4', 'Ab C3 C1 G6 Ab2 G4',
    'Ds Bb3 Eb1 G4 Bb3 d1 Eb4', 'G7 D6 F2 G6 B2',
    'Cm c3 c1 g6 f2 eb4', 'Ab c3 c1 g6 ab2 g4',
    'Bb d6 f2 ab4 f4', 'G7 d8 B6 -2',
    'Cm Eb3 G3 c2 eb4 f4', 'Ds g6 f2 d8',
    'Ab c3 eb3 g2 bb4 g4', 'Bb ab6 f2 d4 Bb4',
    'Gm Bb3 d3 f2 a4 g4', 'A7 e6 d2 c#4 A4',
    'Bf d4 f4 a8', 'C g6 e2 c4 -4'
  ]);
  const home = score([
    'D A3 d7 c#2 B4', 'G A6 F#2 G4 B4',
    'As d4 c#2 B2 A4 E4', 'D F#14 -2'
  ]);
  const result = score([
    'G -4 B3 d1 f#4 e4', 'A c#6 B2 A6 E2',
    'Fs A3 c#5 -2 e2 f#4', 'Bm d10 B2 A2 F#2',
    'G G4 B4 d4 e2 f#2', 'A e6 A2 c#4 B4',
    'D A3 d7 c#2 B4', 'D A8 -8'
  ]);
  const lost = score(['Dm d6 A2 F6 E2', 'Bf D12 -4', 'Gm -4 Bb6 A2 F4', 'As E12 -4']);

  const tracks = {
    launch: [96, launch], orbit: [151, flight.concat(bridge,flight.slice(8))],
    fleet: [143, fleet], ring: [132, ring], ace: [172, rival],
    fort: [160, fort.concat(flight)], home: [80, home],
    result: [92, result.concat(home)], lost: [68, lost]
  };

  function gain(dest, v) {
    const node = ctx.createGain();
    node.gain.value = v;
    node.connect(dest);
    return node;
  }

  function filter(dest, type, freq, q = .55) {
    const node = ctx.createBiquadFilter();
    node.type = type;
    node.frequency.value = freq;
    node.Q.value = q;
    node.connect(dest);
    return node;
  }

  function pan(dest, x) {
    if (!ctx.createStereoPanner) return dest;
    const node = ctx.createStereoPanner();
    node.pan.value = x;
    node.connect(dest);
    return node;
  }

  // 短い打楽器は起動時に一度だけ波形を作り、各拍で再利用する。
  function kit() {
    for (const [name,partial] of Object.entries({
      horn: [0,1,.67,.32,.27,.18,.06,.08,.05,.04,.03],
      reed: [0,1,.23,.42,.08,.18,.09,.12,.05,.04,.02,.03],
      pad:  [0,1,.48,.31,.25,.21,.17,.13,.1,.08,.09,.07,.06,.05,.04,.03],
      bell: [0,1,.28,.05,.13,.06,.02,.08],
      bass: [0,1,.65,.49,.27,.31,.1,.13,.06,.09,.02,.04],
      saw:  [0,1,.8,.5,.39,.26,.24,.2,.14,.12,.13,.15,.14,.09,.04,.02]
    })) waves[name] = ctx.createPeriodicWave(new Float32Array(partial.length),new Float32Array(partial));

    const rate = ctx.sampleRate;
    let seed = 41;
    function pcm(name, seconds, shape) {
      const b = samples[name] = ctx.createBuffer(1,Math.ceil(rate * seconds),rate);
      const data = b.getChannelData(0);
      let prev = 0, low = 0;
      for (let i=0; i<data.length; i++) {
        seed = Math.imul(seed,1664525) + 1013904223 | 0;
        const n = seed / 2147483648;
        low += (n - low) * .28;
        data[i] = shape(i/rate,n,prev,low);
        prev = n;
      }
    }
    const {sin,exp} = Math;
    pcm('noise',2,(_,n) => n);
    pcm('kick',.44,(t,n) => sin(tau*(48*t+2.9*(1-exp(-52*t)))) * exp(-13*t) + .55*n*exp(-430*t));
    pcm('snare',.36,(t,n,p,l) => (.76*n+.45*l)*exp(-16*t) +
      .65*sin(tau*(171*t+.42*(1-exp(-150*t))))*exp(-33*t));
    pcm('tom',.48,(t,n,p,l) => .43*l*exp(-22*t) +
      sin(tau*(103*t+.72*(1-exp(-65*t))))*exp(-11*t));
    pcm('hat',.2,(t,n,p) => (n-p)*exp(-43*t)*.62);
    pcm('wash',1.68,(t,n,p,l) => (.7*n-.43*p-.38*l)*exp(-3.85*t));
  }

  function unlock() {
    if (!ctx) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      try { ctx = new Context(); } catch (_) { return; }
      master = gain(ctx.destination, muted ? 0 : .82);
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -13;
      limiter.knee.value = 12;
      limiter.ratio.value = 5;
      limiter.attack.value = .003;
      limiter.release.value = .15;
      limiter.connect(master);
      mix = gain(limiter,1);
      accompaniment = gain(mix,1);
      effects = gain(mix,.83);
      room = ctx.createGain();
      // 左右で異なる初期反射。低域を削り連射中の音の重なりを抑える。
      for (const side of [-1,1]) {
        const delay = ctx.createDelay(.35);
        delay.delayTime.value = side < 0 ? .172 : .254;
        const tap = filter(pan(mix,side*.73),'lowpass',3400);
        room.connect(filter(delay,'highpass',360));
        delay.connect(tap);
        tap.connect(gain(delay,.27));
      }
      effects.connect(gain(room,.053));
      kit();
      engine = gain(mix,0);
      turbine = filter(engine,'bandpass',188,.72);
      motor = ctx.createBufferSource();
      motor.buffer = samples.noise;
      motor.loop = true;
      motor.connect(turbine);
      motor.start();
      const start = selection;
      selection = 'off';
      music(start);
    }
    if (!paused && ctx.state !== 'running') ctx.resume().catch(() => {});
  }

  function mute(on) {
    muted = !!on;
    if (ctx) master.gain.setTargetAtTime(muted ? 0 : .82,ctx.currentTime,.009);
  }
  function pause(on) {
    paused = !!on;
    if (!ctx) return;
    if (paused) ctx.suspend().catch(() => {});
    else ctx.resume().catch(() => {});
  }

  function thrust(amount) {
    if (!ctx || (Math.abs(amount-power) < .016 && amount !== 0) || amount === power) return;
    power = Math.min(1,Math.max(0,amount));
    const now = ctx.currentTime;
    engine.gain.setTargetAtTime(.18*power,now,.07);
    turbine.frequency.setTargetAtTime(110+440*power,now,.08);
    motor.playbackRate.setTargetAtTime(.63+power*.6,now,.09);
  }

  function sample(dest,t,key,volume,rate=1) {
    const source = ctx.createBufferSource();
    source.buffer = samples[key];
    source.playbackRate.value = rate;
    source.connect(gain(dest,volume));
    source.start(t);
  }

  // アタックと持続時間を分け、短音の粒立ちと長音の揺れを同じ楽器で表現する。
  function voice(dest,t,type,freq,end,volume,duration,attack=.004,hold=0,glide=duration,vibrato=0) {
    const osc = ctx.createOscillator();
    if (waves[type]) osc.setPeriodicWave(waves[type]);
    else osc.type = type;
    osc.frequency.setValueAtTime(freq,t);
    if (freq !== end) osc.frequency.exponentialRampToValueAtTime(end,t+glide);
    if (vibrato && hold > .25) {
      osc.detune.setValueAtTime(0,t+.16);
      for (let a=.21; a<hold; a+=.09) {
        osc.detune.linearRampToValueAtTime(vibrato,t+a);
        vibrato *= -1;
      }
    }
    const envelope = gain(dest,0);
    const env = envelope.gain;
    env.setValueAtTime(0,t);
    env.linearRampToValueAtTime(volume,t+attack);
    if (hold > attack) env.linearRampToValueAtTime(volume*.78,t+hold);
    env.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(envelope);
    osc.start(t);
    osc.stop(t+duration+.01);
  }

  function noise(dest,t,from,to,v,duration,attack=.003,q=.78) {
    const source = ctx.createBufferSource();
    source.buffer = samples.noise;
    source.loop = true;
    const envelope = gain(dest,0);
    envelope.gain.setValueAtTime(0,t);
    envelope.gain.linearRampToValueAtTime(v,t+attack);
    envelope.gain.exponentialRampToValueAtTime(.0001,t+duration);
    const bp = filter(envelope,'bandpass',from,q);
    bp.frequency.setValueAtTime(from,t);
    bp.frequency.exponentialRampToValueAtTime(to,t+duration*.83);
    source.connect(bp);
    source.start(t,Math.random());
    source.stop(t+duration+.01);
  }

  function music(name) {
    if (!tracks[name]) name = 'off';
    if (selection === name) return;
    selection = name;
    if (!ctx) return;
    clearInterval(timer);
    if (track) {
      const tail = track.bus;
      tail.gain.setTargetAtTime(0,ctx.currentTime,.054);
      setTimeout(() => tail.disconnect(),600);
      track = null;
    }
    if (name === 'off') return;
    const [bpm,bars] = tracks[name];
    const quiet = ['lost','home','result'].includes(name);
    const bus = gain(accompaniment, .93);
    bus.connect(gain(room,quiet ? .21 : .116));
    const pad = filter(bus,'lowpass',quiet ? 1650 : 2120);
    track = {
      name,bars,bus,quiet,step:15/bpm,tick:0,time:ctx.currentTime+.015,
      pad:[pan(pad,-.62),pan(pad,.62)], main:pan(bus,-.09), pair:pan(bus,.24),
      arp:pan(bus,-.44), hat:pan(bus,.37), bass:filter(bus,'lowpass',1120)
    };
    schedule();
    timer = setInterval(schedule,42);
  }

  function schedule() {
    if (paused || !track) return;
    const now = ctx.currentTime;
    // 復帰・負荷時に遅れた音符をまとめて鳴らさない。
    if (track.time < now) track.time = now+.008;
    while (track.time < now+.23) {
      if (!muted) arrange(track);
      track.time += track.step;
      track.tick++;
    }
  }

  function melody(s,f,n) {
    const {main,pair,name,step,quiet,time:t} = s;
    const duration = step*n;
    if (quiet || name === 'ring') {
      voice(main,t,'bell',f,f,.179,duration+1.4,.004,.039);
      voice(pair,t,'sine',f*2.007,f*2.007,.05,.43);
      voice(pair,t,'sine',f*4.015,f*4.015,.047,.189);
      voice(pair,t,'horn',f*.993,f*.999,.061,duration+.32,.075,duration*.83,.1,7);
      return;
    }
    const hard = name === 'ace' || name === 'fort';
    const type = hard ? 'saw' : 'horn';
    const attack = name === 'fleet' ? .024 : .011;
    voice(main,t,type,f*(n>=3 ? .969 : .996),f,.159,duration+.109,attack,duration*.79,.046,10);
    voice(pair,t+.008,'reed',f*1.006,f*1.006,.069,duration+.12,.023,duration*.75);
    if (hard || name === 'launch') {
      voice(pair,t,'horn',f*.5,f*.5,.096,duration+.18,.015,duration*.88);
    }
  }

  function percussion(s,b,k,light) {
    const {name,bus,hat,time:t,step} = s;
    const ace = name === 'ace';
    const drive = name === 'fort' || ace;
    const fill = b%8 === 7 && k >= 10;
    if (!k && !(b%8)) sample(bus,t,'wash',light ? .135 : .26,.9);
    if (fill) {
      sample(k < 12 ? s.arp : hat,t,'tom',k%2 ? .16 : .29,1.73-(k-10)*.2);
      if (k === 12 || k === 15) sample(bus,t,'snare',.26);
      return;
    }
    const kick = ace ? [0,3,6,8,11,14] : drive ? [0,2,6,8,10,14] : [0,6,8,11];
    if ((light ? k === 0 || k === 7 : kick.includes(k))) sample(bus,t,'kick',light ? .34 : .51);
    if (light ? k === 8 : k%8 === 4) {
      sample(bus,t,'snare',light ? .22 : .34,.96);
      sample(bus,t+.009,'snare',.13,1.22);
    }
    if (k%2 === 0 || (drive && k%4 === 3)) {
      sample(hat,t,'hat',k%4 === 2 ? .12 : .066,k%4 === 2 ? .83 : 1.16);
    }
    if (k === 14 && b%4 === 3) {
      sample(bus,t,'snare',.24,1.1);
      sample(bus,t+step,'snare',.29);
    }
  }

  function arrange(s) {
    const {name,bus,time:t,step,tick,bars,quiet} = s;
    const k = tick%16, bar = Math.floor(tick/16), b = bar%bars.length;
    const {chord,melody:line} = bars[b];
    const second = Math.floor(bar/bars.length)%2 === 1;
    const start = name === 'launch';
    const airy = quiet || name === 'ring';
    const breakdown = (name === 'orbit' && b>=16 && b<20) ||
      (name === 'ace' && b<4) || (name === 'ring' && b<8);
    // 再現部は全音上へ。艦隊戦では後半から対旋律を前へ出す。
    const shift = (name === 'fort' && b>=16) || (name === 'orbit' && second) ? 2 : 0;
    const root = chord[0]+shift;
    if (line[k]) {
      const [note,n] = line[k];
      melody(s,hz(note+shift),n);
      if (!quiet && !start && (second || b%16>=12) && n>=3) {
        const harmony = Math.max(...chord.slice(1).map(v=>v+12*Math.floor((note-3-v)/12)));
        const f = hz(harmony+shift);
        voice(s.arp,t+.017,'reed',f,f,.058,step*n+.16,.026,step*n*.79);
      }
    }
    if (!k) {
      const length = 16*step;
      for (let i=1; i<=4; i++) {
        const f = hz(chord[i]+shift);
        const level = name === 'lost' ? .029 : airy ? .041 : .048;
        voice(s.pad[i%2],t,'pad',f,f,level,length+.42,.122,length*.92);
        voice(s.pad[1-i%2],t,'horn',f*1.005,f*1.003,level*.64,length+.52,.195,length*.96);
      }
    }
    if (quiet || start) {
      if (!k || (k === 8 && name === 'result')) {
        const f = hz(root + (k ? 7 : 0));
        voice(s.bass,t,'horn',f,f,.168,step*17,.065,step*7);
      }
      if (name === 'lost') return;
      if (name === 'result' && b>=4 && b<8) percussion(s,b,k,true);
    } else {
      const staccato = name === 'ace' || name === 'fleet' || name === 'fort';
      if (!((name === 'ring' && b<4 && !second) || (name === 'ace' && bar<2))) {
        percussion(s,b,k,breakdown);
      } else if (!k) {
        sample(bus,t,'kick',.45,.75);
        noise(bus,t,2300,340,.14,step*16);
      }
      if (staccato && [0,3,6,10,14].includes(k)) {
        for (const degree of [1,2,3]) {
          const f = hz(chord[degree]+shift);
          voice(s.pad[degree%2],t,'saw',f,f,.083,step*3,.009,step*.79);
        }
      }
      const bassPattern = breakdown ? [0,6,10,14] : staccato ? [0,3,6,8,11,14] : [0,2,4,6,8,10,12,14];
      if (bassPattern.includes(k)) {
        const jump = k === 6 || (!staccato && k === 10) ? 12 : k === 14 && b%2 === 1 ? 7 : 0;
        const f = hz(root+jump);
        const length = step*(breakdown ? 3.9 : staccato ? 2.2 : 1.67);
        voice(s.bass,t,'bass',f*1.035,f,k%4 ? .209 : .244,length+.11,.004,length*.65,.022);
      }
      if (k === 8 && b%8 === 7) noise(s.arp,t,640,9900,.158,step*10,step*7.8);
    }
    if ((airy || start || second || b%8>3) && k%2 === 0) {
      const index = (b%2 ? [1,3,2,4,3,4,2,3] : [1,2,3,4,2,3,4,3])[k/2];
      const f = hz(chord[index]+12+shift);
      voice(s.arp,t,'bell',f,f,airy ? .079 : .059,airy ? .79 : .34,.007);
    }
  }

  function explosion(t,size,level) {
    const bus = effects;
    sample(bus,t,'kick',level,.83/size);
    noise(bus,t,3800,440,level*.72,.24*size);
    noise(bus,t+.013,560,63,level*1.48,1.28*size,.023,.52);
    voice(bus,t,'horn',112/size,38,level*.46,.61*size);
  }

  const gaps = { fire:.055, enemy:.106, hit:.047, burst:.026, lock:.062, alarm:.37, hurt:.14 };
  // 斬撃の短い金属音が劇伴に埋もれないよう、衝撃と同時に伴奏だけを少し引く。
  const accents = { special:.21, slash:.092, hurt:.13, ace:.47, launch:.31, finish:1.28 };
  function fx(name,n=0) {
    if (!ctx || paused || muted) return;
    const t = ctx.currentTime;
    if (t-recent[name] < (gaps[name] || .014)) return;
    recent[name] = t;
    if (accents[name]) {
      const volume = accompaniment.gain;
      volume.cancelScheduledValues(t);
      volume.setTargetAtTime(.61,t,.014);
      volume.setTargetAtTime(1,t+accents[name],.097);
    }
    const bus = effects;
    const pitch = 1 + (Math.random()-.5)*.12;
    const tone = (when,f,v,len) => voice(bus,t+when,'bell',f,f,v,len);
    switch (name) {
      case 'ui':
        tone(0,740,.155,.082);
        tone(.041,1108,.087,.165);
        break;
      case 'boot':
        for (const a of [0,.069,.227]) {
          noise(bus,t+a,4500,340,.28,.097);
          voice(bus,t+a,'bass',215,63,.18,.084);
        }
        voice(bus,t+.12,'saw',47,298,.19,1.51,.26,.76,.97);
        noise(bus,t+.19,480,3900,.25,1.17,.77,2);
        [62,69,74,76].forEach((note,i) => tone(.68+i*.083,hz(note),.17,i===3 ? 1.47 : .39));
        break;
      case 'launch':
        sample(bus,t,'snare',.31,.57);
        sample(bus,t+.06,'kick',.72,.67);
        voice(bus,t,'bass',88,44,.31,1.59,.037,.21);
        voice(bus,t,'saw',120,1650,.18,1.72,.094,.33,1.03);
        noise(bus,t,170,4500,.72,2.56,.31,.47);
        noise(bus,t+.19,6200,90,.55,1.83,.18);
        break;
      case 'fire':
        // 自動射撃はアタックを短く、音程と発射音の質感をわずかに揺らす。
        noise(bus,t,5600,560,.118,.061);
        voice(bus,t,'horn',480*pitch,96,.126,.128,.002,0,.066);
        voice(bus,t,'sine',1020*pitch,320,.062,.117,.002);
        break;
      case 'enemy':
        voice(bus,t,'reed',284*pitch,458,.062,.14);
        break;
      case 'hit':
        noise(bus,t,3700*pitch,880,.154,.108);
        voice(bus,t,'triangle',295*pitch,145,.097,.088);
        break;
      case 'burst': {
        explosion(t,.81*pitch,.39);
        if (n>1) {
          const f = hz([69,72,74,77,81,84,86][Math.min(6,Math.max(0,Math.floor(n)-2))]);
          tone(.028,f,.114,.37);
          if (n>=4) tone(.072,f*1.5,.053,.43);
        }
        break;
      }
      case 'boost':
        noise(bus,t,170,4200,.5,.64,.064,.61);
        noise(bus,t+.062,1530,110,.41,.65);
        voice(bus,t,'bass',95,305,.24,.47,.018,.075,.26);
        break;
      case 'lock':
        tone(0,1174,.091,.095);
        tone(.052,1760,.068,.126);
        break;
      case 'slash': {
        const f = hz([69,74,77,81,86][Math.min(4,Math.max(0,Math.floor(n)-1))]);
        noise(bus,t,330,8800,.67,.162,.041);
        noise(bus,t+.044,6800,350,.38,.34,.002);
        voice(bus,t,'saw',710*pitch,84,.22,.176,.019,.044,.119);
        sample(bus,t+.033,'kick',.62);
        tone(.042,f,.273,.56);
        voice(bus,t+.046,'sine',f*2.756,f*2.646,.087,.43);
        break;
      }
      case 'special':
        sample(bus,t,'kick',.78,.64);
        noise(bus,t,360,7000,.44,1.13,.251);
        voice(bus,t,'saw',73,880,.177,.77,.07,.26,.41);
        [62,69,74,76,81,86].forEach((note,i) => tone(.043*i,hz(note),.128,.81));
        break;
      case 'hurt':
        noise(bus,t,3200,157,.59,.44);
        voice(bus,t,'saw',174,65,.43,.48,.005,.083,.23);
        for (const f of [389,415]) voice(bus,t+.061,'reed',f,f*.71,.124,.35);
        break;
      case 'alarm':
        for (const a of [0,.217]) voice(bus,t+a,'reed',702,562,.16,.2,.008,.092);
        break;
      case 'ace':
        // 二重の半音下降と逆向きの噴射音。劇伴の嬰ヘ短調に接続する。
        for (const f of [554,1109]) {
          voice(bus,t,'bell',f,f,.178,.63,.013,.204);
          voice(bus,t+.34,'bell',f*.944,f*.944,.152,1.28,.008,.26);
        }
        noise(bus,t,195,6800,.32,.83,.34,1.93);
        voice(bus,t+.31,'saw',196,47,.224,1.48,.027,.44,.74);
        break;
      case 'charge':
        for (const f of [116,175]) voice(bus,t,'horn',f,f*5.5,.141,1.38,.79,.96,1.06);
        noise(bus,t,490,4900,.41,1.37,.94,2);
        break;
      case 'beam':
        sample(bus,t,'kick',.58,.64);
        noise(bus,t,2900,160,.64,1.68,.032,.37);
        voice(bus,t,'saw',365,67,.26,1.11,.011,.43,.51);
        break;
      case 'break':
      case 'finish':
        explosion(t,1.22,.62);
        explosion(t+.15,.91,.36);
        explosion(t+.36,1.53,.47);
        if (name === 'finish') {
          explosion(t+.79,1.94,.79);
          noise(bus,t+.91,5100,120,.35,2.82,.17);
          [62,69,74,76,81].forEach((note,i) => tone(1.31+.105*i,hz(note),.098,2.56));
        }
        break;
      case 'repair':
        [74,78,81,86].forEach((note,i) => tone(.079*i,hz(note),.128,.71));
        break;
    }
  }

  window.Sound = { unlock, music, fx, mute, pause, thrust };
})();
