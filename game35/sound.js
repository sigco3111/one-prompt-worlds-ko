// 星鯨鉄道の音楽と汽車の音。音源はすべてブラウザ内で合成する。
window.RailSound = (() => {
  'use strict';
  let ac, master, bus, room, noise;
  let muted = false, world = 0, mode = 'title', speed = 0;
  let pulse = 0, nextBeat = 0, nextWheel = 0, wheel = 0, harmony = 1;
  const last = {}, waves = {};
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const choose = a => a[Math.floor(Math.random() * a.length)];
  const vary = () => 0.87 + Math.random() * 0.23;

  // 舞台ごとの小曲。6/8拍子。数字は音階、A〜Cは上の10〜12度、- は伸ばす音。
  // 前半と後半で計16小節。二巡目は伴奏と旋律を受け持つ楽器を替える。
  const songs = [
    // ひこうき雲
    [62, 132, '1645235163452465', 'pipe',
      '5-- 35|9--8-6|5--3-4|2---  |4-65-4|3--2-3|5---78|8---  |' +
      'A--9-8|6-- 56|8-6568|9---  |6-5 42|3-5 86|5--4-3|2-- 34'],
    // 西へ回る羽根
    [60, 116, '4365245136452415', 'reed',
      '8-- A8|7-5 3-|6-86-5|2---  |4--6-8|A--8-6|5--7-9|8---  |' +
      'B--A-9|8--6--|6--8-9|7---  |4-2 4-|6-5 6-|3--5-8|9---  '],
    // 夜の胞子灯
    [63, 105, '6243612361424365', 'celesta',
      '6--- 9|8--6-4|3-4 6-|5---  |3--6-8|9--8-6|4-2 4-|3---  |' +
      'A-- 98|5---  |6-89-A|9---  |6--4-3|5-3 5-|6--- 8|7---  '],
    // 氷の窓
    [65, 110, '1425635143612465', 'glass',
      '3---5-|6-- 8-|9--8-6|5---  |3-5 6-|7--5-3|2-3 5-|8---  |' +
      'A--- 8|B--A-9|8-6 5-|3---  |2--4-6|8-6 4-|3--- 5|2---  '],
    // 環を渡る
    [59, 126, '6345251643612455', 'pipe',
      '3--6-8|B--A-9|8--- 6|5---  |6-4 6-|7-9 7-|8-5 3-|6---  |' +
      '6--8-A|B--- 9|A-9 6-|5---  |4--6-9|8-6 8-|9--- 7|5---  '],
    // 星鯨の海。最初の旋律が空に届く
    [64, 125, '1645235145632411', 'reed',
      '5-- 35|9--8-6|5--3-4|2---  |4-65-4|3--5-7|9--7-9|8---  |' +
      'A-- 8A|B--- 9|A--8-6|5---  |6--4-2|3-4 6-|5--3-5|8---  ']
  ];
  const scale = [0, 2, 4, 5, 7, 9, 11];
  const note = d => songs[world][0] + Math.floor((d-1)/7)*12 + scale[((d-1)%7+7)%7];
  function gain(to, amount) {
    const g = ac.createGain();
    g.gain.value = amount;
    g.connect(to);
    return g;
  }
  function makeWave(id, spectrum) {
    const imag = Float32Array.of(0, ...spectrum);
    waves[id] = ac.createPeriodicWave(new Float32Array(imag.length), imag);
  }
  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    ac = new Audio({latencyHint:'interactive'});
    master = gain(ac.destination, muted ? 0 : 0.83);
    const limiter = ac.createDynamicsCompressor();
    limiter.threshold.value = -12;
    limiter.ratio.value = 5;
    limiter.knee.value = 6;
    limiter.attack.value = 0.004;
    limiter.release.value = 0.15;
    limiter.connect(master);
    bus = gain(limiter, 1);
    // 丘を越えて戻る反響。左右に違う初期反射を散らす。
    const ir = ac.createBuffer(2, Math.ceil(ac.sampleRate * 1.85), ac.sampleRate);
    for (let ch=0; ch<2; ch++) {
      const data = ir.getChannelData(ch);
      let prev = 0;
      for (let i=0; i<data.length; i++) {
        const t = i / ac.sampleRate;
        if (t < 0.035 + ch * 0.007) continue;
        prev = prev * 0.57 + (Math.random() - 0.5) * 0.43;
        data[i] = prev * Math.exp(-t * 3.7);
      }
    }
    room = ac.createConvolver();
    room.buffer = ir;
    room.connect(gain(bus, 0.34));
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const air = noise.getChannelData(0);
    for (let i=0; i<air.length; i++) air[i] = Math.random()*2 - 1;
    makeWave('pipe', [1,.15,.18,.04,.018,.013]);
    makeWave('reed', [1,.33,.32,.15,.04,.048,.021,.012]);
    makeWave('string', [1,.47,.23,.18,.11,.08,.044,.027,.023,.012]);
    makeWave('bass', [1,.53,.22,.095,.042]);
    makeWave('pluck', [1,.39,.17,.12,.046,.04,.023]);
    makeWave('celesta', [1,.23,.018,.043,.11,.035]);
    makeWave('glass', [1,.046,.036,.13,.016]);
    makeWave('whistle', [1,.17,.31,.037,.08,.035,.026]);
    makeWave('wood', [1,.12,.08,.065,.025]);
    setInterval(tick, 40);
    document.addEventListener('visibilitychange', volume);
    tick();
  }
  function volume() {
    if (!ac) return;
    const when = ac.currentTime;
    master.gain.cancelScheduledValues(when);
    master.gain.setTargetAtTime(muted || document.hidden ? 0 : 0.83, when, 0.012);
  }
  function unlock() {
    if (!ac) {
      try { init(); }
      catch { ac = null; return; }
    }
    if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
  }

  function envelope(src, t, dur, vol, attack, hold, pan, wet) {
    const g = ac.createGain();
    const v = g.gain;
    v.setValueAtTime(0, t);
    v.linearRampToValueAtTime(vol, t + attack);
    if (hold > 0) {
      v.linearRampToValueAtTime(vol * 0.74, t + attack + hold);
      v.linearRampToValueAtTime(0, t + dur);
    } else {
      v.exponentialRampToValueAtTime(.00004, t + dur);
    }
    src.connect(g);
    let out = g;
    if (pan) {
      out = ac.createStereoPanner();
      out.pan.value = pan;
      g.connect(out);
    }
    out.connect(bus);
    if (wet) out.connect(room);
  }
  // 滑音と息を備えた持続音。余韻を引く打鍵は hold=0。
  function tone(id, freq, t, dur, vol, pan=0, attack=.006, hold=0, from=1) {
    const o = ac.createOscillator();
    if (waves[id]) o.setPeriodicWave(waves[id]);
    else o.type = id;
    o.frequency.setValueAtTime(freq * from, t);
    if (from !== 1) o.frequency.exponentialRampToValueAtTime(freq, t+Math.min(dur*.42,.22));
    if (hold > .24) {
      const rate = 4.9 + 0.45*Math.random();
      for (let s=.2; s<dur; s+=1/(2*rate)) {
        o.frequency.linearRampToValueAtTime(freq * (1+.0038*Math.cos((s-.2)*rate*2*Math.PI)), t+s);
      }
    }
    envelope(o,t,dur,vol,attack,hold,pan,dur>.18);
    o.start(t);
    o.stop(t+dur+.006);
    return o.frequency;
  }
  function puff(t, freq, vol, dur, attack=.005, end=freq, pan=0) {
    const src = ac.createBufferSource();
    const filt = ac.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(freq, t);
    filt.frequency.exponentialRampToValueAtTime(end, t+dur);
    filt.Q.value = 0.7;
    src.buffer = noise;
    src.connect(filt);
    envelope(filt,t,dur,vol,attack,0,pan,dur>.24);
    src.start(t, Math.random()*.5);
    src.stop(t+dur+.01);
  }
  function chime(midi,t,vol,dur=1.2,pan=0) {
    const f = hz(midi);
    tone('celesta',f,t,dur,vol,pan);
    tone('sine',f*2.013,t,dur*.55,vol*.3,pan);
    tone('sine',f*4.12,t,dur*.16,vol*(f>920?.042:.103),pan);
  }

  function music(t) {
    const [,tempo,chords,lead,melody] = songs[world];
    const stop = mode === 'stop', end = mode === 'end';
    const beat = 30 / tempo * (stop ? 1.14 : end ? 1.2 : 1);
    const bar = Math.floor(pulse/6), m = bar%16, i = pulse%6;
    const turn = Math.floor(bar/16)%4;
    const quiet = stop || world===2 || world===3;
    const vol = vary() * (stop ? .82 : end ? 1.12 : 1);
    const root = harmony = +chords[m];
    const base = root >= 4 ? root-7 : root;
    // 弦とコントラバス。低音に幅を持たせ、属和音はサスを残す。
    if (!i) {
      tone('bass',hz(note(base-7)),t,beat*7,.069*vol,-.06,.038);
      if (!stop && (m>=8 || turn===1 || end)) {
        for (const d of [base,base+4]) {
          tone('string',hz(note(d))*(d===base?.998:1.002),t,beat*6.5,.017*vol,
            d===base?-.46:.44,beat*1.43,beat*2.2);
        }
      }
    }
    if (i===3 && !quiet) tone('bass',hz(note(base-3)),t,beat*3.4,.036*vol,.06,.025);
    // 羽ばたきのように軽い分散和音。駅では小さなオルゴールになる。
    const fig = [[0,4,7,9,7,4],[0,2,4,7,4,2],[0,4,7,11,9,7],[0,7,4,9,4,7]][(world+turn+(m>>2))%4];
    if (!(quiet && (i===2 || i===5)) && !(m%4===3 && i>3)) {
      const d = base - 7 + fig[i] + (stop || world===3 ? 7 : 0);
      const a = (i%3 ? .033 : .044) * vol;
      tone(quiet?'glass':'pluck',hz(note(d)),t+Math.random()*.01,beat*5,a,i%2?.29:-.29);
    }
    const idx = m*7 + i, degree = parseInt(melody[idx],16);
    if (degree && !(turn===2 && m<4)) {
      let len = 1;
      while (melody[idx+len]==='-') len++;
      const f = hz(note(degree));
      if (stop || turn===1 || lead==='glass' || lead==='celesta') {
        chime(note(degree),t,vol*.064,beat*(len+5),.09);
      } else {
        tone(lead,f,t,beat*(len+.42),.048*vol,.08,.042,beat*(len-.6),.988);
        puff(t,1200,.009,beat*len,.045,750,.08);
      }
      if (end || (turn===3 && m>7)) {
        tone('reed',f/2,t+.02,beat*(len+.52),.027*vol,-.23,.06,beat*(len-.45),1.006);
      }
    } else if ((i===4 || i===5) && m%4===3 && !stop) {
      chime(note(base+7+(i===4?2:4)),t,.026,1.6,-.32);
    }
    pulse++;
    return beat;
  }
  function tracks(t) {
    const r = Math.min(1,speed/125), side = wheel%2, p = side?.14:-.14;
    const v = (.39+.61*r)*vary()*(mode==='play'?1:.76);
    // 車輪が継ぎ目を渡る音と排気の音を別の周期で重ねる。
    if (wheel%4<2) {
      tone('wood',side?122:155,t,.095,.042*v,p,.003,0,1.75);
      puff(t,940,.063*v,.106,.003,490,p);
    }
    if (!side) {
      puff(t+.026,410,.048*v,.32,.029,830,-.21);
      puff(t+.04,140,.068*v,.4,.026,74,.12);
    }
    wheel++;
    return .109 + (1-r)*.228;
  }
  function tick() {
    if (!ac || muted || document.hidden) return;
    const now = ac.currentTime;
    nextBeat = Math.max(nextBeat,now+.008);
    while (nextBeat<now+.16) nextBeat += music(nextBeat);
    if (speed>5) {
      nextWheel = Math.max(nextWheel, now+.008);
      while (nextWheel<now+.10) nextWheel += tracks(nextWheel);
    }
  }

  function fx(id,n=0) {
    if (!ac || muted || document.hidden) return;
    const t = ac.currentTime+.002;
    if (t-(last[id]??-10) < ({hover:.09,car:.09,fall:.1,boom:.09,whistle:.6}[id] || .04)) return;
    last[id] = t;
    const arp = (degrees, step, v, dur=1.4) => {
      degrees.forEach((d,i) => chime(note(d), t+i*step, v, dur, i%2?.24:-.24));
    };
    switch (id) {
      case 'hover':
        tone('sine',hz(note(harmony+4)),t,.072,.028,0,.005,0,.9);
        break;
      case 'click':
        tone('wood',hz(note(harmony+7)),t,.14,.065,0,.003,0,1.2);
        puff(t,1850,.045,.046,.002);
        break;
      case 'deny':
        tone('wood',147,t,.24,.071,0,.005,0,1.52);
        tone('wood',110,t+.067,.24,.064);
        break;
      case 'pop': {
        const size = Math.min(1, n/12), pan = .56*(Math.random()-.5);
        const deg = harmony + choose(n>=6?[2,4]:[0,2]);
        tone('wood',hz(note(deg-7)),t,.235,.085+.044*size,pan,.006,0,1.88);
        puff(t,1340,.065,.105,.005,365,pan);
        const count = n<4?1:n<6?2:n<9?3:n<13?4:5;
        for (let i=0;i<count;i++) {
          const d = Math.min(16, deg+[0,2,5,7,9][i]);
          chime(note(d),t+.012+.061*i,.087-i*.008,.63+.54*size,pan*(i%2?-1:1));
        }
        if (n>=6) puff(t+.04,450,.084,.54,.048,2250);
        break;
      }
      case 'fall':
        for (let i=0; i<3; i++) {
          tone('wood',choose([262,329,392,440]),t+i*.031,.089,.038-i*.006,i*.3-.3,.003,0,1.44);
        }
        break;
      case 'boom':
        tone('sine',61,t,.62,.19,0,.012,0,3.2);
        puff(t,460,.26,.64,.012,108);
        puff(t+.065,780,.12,.59,.065,2460);
        arp([5,8,10,12],.042,.06,.91);
        break;
      case 'car':
        arp([harmony+4,harmony+7],.085,.081);
        break;
      case 'boost':
        puff(t,500,.22,.94,.106,2600);
        tone('pipe',hz(note(5)),t,.52,.082,0,.05,.20,.55);
        arp([3,5,6,8,10,12],.057,.068);
        break;
      case 'whistle':
        puff(t,800,.17,1.2,.064,1500);
        for (const d of [1,5,8]) {
          const f = hz(note(d));
          const pitch = tone('whistle',f,t,.99,d===1?.07:.045,.09,.086,.49,.86);
          pitch.exponentialRampToValueAtTime(f*.934,t+.96);
        }
        break;
      case 'arrive':
        puff(t,1250,.145,1.38,.12,400);
        arp([5,8,10,9,12],.144,.091,2.1);
        break;
      case 'attach':
        for (const dt of [0,.11]) {
          tone('bass',dt?91:76,t+dt,.28,.122,0,.003,0,1.61);
          puff(t+dt,780,.162,.16,.004,355);
        }
        chime(note(8),t+.21,.08);
        break;
      case 'upgrade':
        arp([1,5,8,10,12,15],.094,.091,1.96);
        puff(t,390,.18,.9,.133,1890);
        break;
      case 'fail':
        puff(t,950,.133,1.39,.11,216);
        [5,3,-1].forEach((d,i)=>tone('reed',hz(note(d)),t+i*.22,.87,.074,0,.021,.13));
        break;
      case 'finish':
        arp([1,3,5,8,10,12,15],.116,.085,2.62);
        [1,3,5].forEach(d=>tone('reed',hz(note(d)),t+.7,2.14,.05,0,.11,.9));
        break;
      case 'whale':
        // 遠くから応える二声。鳴き始めを素早くしゃくり、ゆっくりと潜る。
        for (const echo of [false,true]) {
          const start = t + (echo?1.06:0);
          const f = hz(note(echo?5:1));
          const pitch = tone('pipe',f,start,3.21,echo?.038:.074,echo?.42:-.22,.29,1,.79);
          pitch.cancelScheduledValues(start+.21);
          pitch.exponentialRampToValueAtTime(f*1.016,start+.34);
          pitch.exponentialRampToValueAtTime(f*.96,start+.56);
          pitch.exponentialRampToValueAtTime(f*.999,start+.91);
          pitch.exponentialRampToValueAtTime(f*.75,start+1.69);
          pitch.exponentialRampToValueAtTime(f*.48,start+2.64);
          puff(start,435,.081,1.68,.46,740);
        }
        break;
    }
  }
  function scene(id, phase) {
    id = Math.max(0, Math.min(songs.length-1, id|0));
    if (id!==world || (phase==='end' && mode!=='end')) {
      world = id;
      pulse = 0;
      harmony = +songs[world][2][0];
    }
    mode = phase;
  }
  return { unlock, scene, fx, mute(value) { muted = value; volume(); }, speed(v) { speed = v; } };
})();
