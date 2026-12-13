// 6/8 拍子の伴奏の上に、プレイヤーが選んだ音を重ねる。
(() => {
  'use strict';
  const notes = [62, 64, 66, 69, 71, 74, 76, 78];
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  const chords = [
    [38,45,54,61,64,69], [37,45,52,59,64,69], [35,42,50,57,61,66],
    [31,43,54,59,62,69], [42,45,52,57,62,66], [40,47,55,62,66,71],
    [33,45,52,59,62,64], [30,42,52,57,61,69]
  ];
  const journey = [
    0,1,2,3,4,5,6,6, 2,7,3,0,5,4,3,6,
    3,4,5,2,3,4,5,6, 2,0,5,3,7,2,5,6
  ];
  const chase = [2,3,5,7,2,4,3,6];
  // 前半は星を呼ぶ上行形、後半はその応答。空の小節では水音のような分散和音だけを残す。
  const melody = [
    [69,0,74,76], [73,0,0,0,71,69], [66,0,0,64,62], [],
    [69,0,74,78], [76,0,0,71,0,67], [69], [],
    [78,0,0,76,74], [73,0,0,69], [71,0,0,74,76], [69],
    [67,0,69,71,0,76], [74,0,0,69], [66,0,67,71], [],
    [], [0,0,69,74,0,76], [79,0,0,78,76], [74],
    [71,0,74,78], [76,0,0,74,0,69], [67,0,66,64], [],
    [66,0,0,69,71], [74,0,0,0,76,78], [76,0,0,71], [],
    [69,0,76,73], [74,0,0,71], [67,0,66,64], [0,0,0,0,62,64]
  ];
  const picking = [
    [0,1,3,2,4,3], [0,2,4,1,3,5], [0,1,2,3,5,4], [0,2,3,5,4,2]
  ];
  let ctx, volume, mix, band, waves, noise, nextBar, bar;
  let mode = 'title', chapter = 0, silent = false, unavailable = false;
  const bookmark = [0,8,16,24];
  const last = {};

  // 各音色の倍音と、濡れた石の広間をイメージした残響を起動時に合成する。
  function setup() {
    volume = ctx.createGain();
    volume.gain.value = silent ? 0 : 0.76;
    volume.connect(ctx.destination);
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -12;
    limiter.knee.value = 12;
    limiter.ratio.value = 6;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.16;
    limiter.connect(volume);
    mix = ctx.createGain();
    mix.connect(limiter);

    function wave(harmonics) {
      return ctx.createPeriodicWave(new Float32Array(harmonics.length), new Float32Array(harmonics));
    }
    waves = {
      pluck: wave([0,1,.32,.14,.04,.08,.025]),
      glass: wave([0,1,.19,.022,.03]),
      bow: wave([0,1,.43,.21,.18,.04,.04,.05,.025,.022]),
      pipe: wave([0,1,.095,.085,.014,.009])
    };
    const rate = ctx.sampleRate;
    noise = ctx.createBuffer(1, rate, rate);
    const white = noise.getChannelData(0);
    for (let i=0; i<rate; i++) white[i] = Math.random()*2-1;
    const room = ctx.createConvolver();
    const ir = ctx.createBuffer(2, Math.floor(rate*2.6), rate);
    for (let side=0; side<2; side++) {
      const data = ir.getChannelData(side);
      let rolloff = 0;
      for (let i=Math.floor(.026*rate); i<data.length; i++) {
        rolloff = rolloff*.8 + Math.random()*.4-.2;
        data[i] = rolloff * Math.pow(1-i/data.length, 4);
      }
    }
    room.buffer = ir;
    const wet = ctx.createGain();
    wet.gain.value = .34;
    mix.connect(room).connect(wet).connect(limiter);
  }

  function voice(out, t, freq, kind, level, life, attack, pan=0, to=0) {
    let source, pitch, node;
    if (kind === 'air') {
      source = ctx.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      node = ctx.createBiquadFilter();
      node.type = 'bandpass';
      node.Q.value = .85;
      source.connect(node);
      pitch = node.frequency;
    } else {
      node = source = ctx.createOscillator();
      if (waves[kind]) source.setPeriodicWave(waves[kind]);
      pitch = source.frequency;
    }
    pitch.setValueAtTime(freq, t);
    if (to) pitch.exponentialRampToValueAtTime(to, t+life*.8);
    const envelope = ctx.createGain();
    const amp = envelope.gain;
    amp.setValueAtTime(0,t);
    amp.linearRampToValueAtTime(level,t+attack);
    amp.exponentialRampToValueAtTime(level*.001,t+life);
    node.connect(envelope);
    if (pan && ctx.createStereoPanner) {
      const space = ctx.createStereoPanner();
      space.pan.value = pan;
      envelope.connect(space).connect(out);
    } else {
      envelope.connect(out);
    }
    source.start(t);
    source.stop(t+life+.012);
  }

  function chime(out, t, n, level, pan, life=1.45) {
    const f = hz(n);
    voice(out,t,f,'glass',level,life,.009,pan);
    voice(out,t,f*2.012,'sine',level*.23,life*.56,.004,pan);
    voice(out,t,f*4.18,'sine',level*.064,.19,.002,pan);
  }

  function measure(t) {
    const battle = mode === 'battle', ending = mode === 'ending';
    const beat = battle ? .235 : ending ? .53 : .445-chapter*.018;
    const i = bar%32, phrase = Math.floor(bar/8);
    const c = chords[battle ? chase[bar%8] : journey[i]];
    const pattern = picking[(phrase+chapter)%4];
    const bloom = mode !== 'plan' || phrase%3 !== 1;
    const soft = battle ? .65 : 1;
    // 小節ごとの弦のうねり。同じ和音でも発音を少しずらす。
    for (let j=0; j<4; j++) {
      const f = hz(c[j]);
      const side = (j%2 ? 1 : -1)*.38;
      const v = (j===0 ? .065 : .028)*soft;
      voice(band,t+j*.034,f,'bow',v,beat*11,beat*1.45,side);
      voice(band,t+j*.027,f*1.003,'pipe',v*.7,beat*10,beat*2,-side);
    }
    for (let k=0; k<6; k++) {
      const at = t+k*beat+Math.random()*.016;
      const n = c[pattern[k]];
      const accent = k%3===0;
      if (battle && accent) {
        voice(band,at,103,'sine',.14,.55,.008,0,42);
        voice(band,at,310,'air',.13,.39,.007,0,80);
      }
      if ((accent || battle || Math.random()<.77) && (i%8!==7 || k<4 || battle)) {
        const v = (accent ? .084 : .046)*(.9+Math.random()*.2);
        voice(band,at,hz(n),'pluck',v,beat*4,.009,(k-2.5)*.17);
        if (bloom && !battle && k>3 && Math.random()<.33) {
          chime(band,at,n>64?n+12:n+24,.02,-.5,1.35);
        }
      }
      const lead = melody[i][k];
      if (lead && !battle && bloom) {
        if (ending || (phrase+chapter)%2===1) {
          voice(band,at,hz(lead),'pipe',.07,beat*4.6,.12,.15);
          voice(band,at,hz(lead)*.998,'pipe',.025,beat*4.9,.15,-.2);
        } else {
          chime(band,at,lead,.065,.15,beat*5);
        }
      }
    }
    bar++;
    if (mode === 'plan') bookmark[chapter] = bar;
    return beat*6;
  }

  function schedule() {
    if (silent || ctx.state!=='running' || document.hidden) return;
    if (nextBar < ctx.currentTime) nextBar = ctx.currentTime+.02;
    if (nextBar < ctx.currentTime+.24) nextBar += measure(nextBar);
  }
  function startBand() {
    const t = ctx.currentTime;
    if (band) {
      const old = band;
      old.gain.cancelScheduledValues(t);
      old.gain.setTargetAtTime(0,t,.095);
      setTimeout(() => old.disconnect(), 700);
    }
    band = ctx.createGain();
    band.connect(mix);
    band.gain.setValueAtTime(0,t);
    band.gain.linearRampToValueAtTime(1,t+.25);
    bar = mode==='plan' ? bookmark[chapter] : 0;
    nextBar = t+({win:1.28, ending:.56, battle:.24}[mode] || .036);
    schedule();
  }
  function sync() {
    if (!ctx || unavailable || ctx.state==='closed') return;
    if (document.hidden) ctx.suspend().catch(()=>{});
    else if (ctx.state!=='running') ctx.resume().catch(()=>{});
  }
  function unlock() {
    if (unavailable) return;
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        setup();
        startBand();
        setInterval(schedule,90);
        document.addEventListener('visibilitychange',sync);
      } catch {
        unavailable = true;
        return;
      }
    }
    sync();
  }
  function mute(value) {
    silent = Boolean(value);
    if (volume) volume.gain.setTargetAtTime(silent ? 0 : .76,ctx.currentTime,.012);
  }
  function scene(name, area=0) {
    if (mode===name && chapter===area) return;
    mode = name;
    chapter = Math.max(0,Math.min(3,area|0));
    if (ctx && !unavailable) startBand();
  }

  function play(name, index=0, strength=0) {
    if (silent || unavailable || !ctx || document.hidden) return;
    let t = ctx.currentTime+.006;
    // 連続ドラッグでも音の頭が重ならず、往路の音列が残るようにする。
    if (name==='link') {
      if (last.link > t+.25) return;
      t = Math.max(t, (last.link ?? -1)+.036);
    } else if (t-last[name] < (name==='hover' ? .105 : .024)) return;
    last[name] = t;
    const id = (index&7), n = notes[id], pan = (id-3.5)*.115;
    const s = Math.min(3,Math.max(0,strength|0));
    const phrase = (pitches, step, level) => pitches.forEach((m,j) =>
      chime(mix,t+j*step,m,level,j%2?-.3:.3));
    switch (name) {
      case 'hover': voice(mix,t,880,'glass',.037,.26,.009); break;
      case 'click': voice(mix,t,587,'pluck',.10,.32,.005,0,485); break;
      case 'link':
        chime(mix,t,n,.17,pan,1.32);
        voice(mix,t,hz(n-12),'pluck',.075,.6,.006,-pan);
        break;
      case 'undo':
        voice(mix,t,520,'glass',.11,.31,.007,0,233);
        break;
      case 'invalid':
        voice(mix,t,180,'pluck',.11,.23,.005,0,124);
        voice(mix,t+.088,150,'pluck',.10,.22,.005,0,104);
        break;
      case 'ready': phrase([69,74,78,81],.069,.112); break;
      case 'awaken':
        voice(mix,t,184,'air',.35,1.55,.5,0,3600);
        voice(mix,t,104,'bow',.125,1.89,.16,0,48);
        voice(mix,t+.33,115,'sine',.24,1.45,.016,0,39);
        break;
      case 'cast':
        chime(mix,t,n,.21,pan);
        voice(mix,t,hz(n-12),'pluck',.105,.88,.009,-pan);
        voice(mix,t,460,'air',.095+s*.03,.44,.117,pan,4200);
        if (s>0) chime(mix,t+.054,n+12,.086,-pan);
        break;
      case 'hit':
        voice(mix,t,161+s*18,'sine',.21+s*.044,.48+s*.095,.005,0,38);
        voice(mix,t,1500+id*400,'air',.18+s*.05,.34+s*.1,.006,pan,116);
        if (s>0) phrase([n+7,n+12,n+19,n+24].slice(0,s+1),.049,.09);
        break;
      case 'break':
        voice(mix,t,310,'air',.58,.78,.01,0,122);
        voice(mix,t,114,'bow',.14,.81,.008,0,34);
        phrase([88,83,90,78,81],.039,.102);
        break;
      case 'win': phrase([62,69,74,78,76,81,86],.109,.146); break;
      case 'lose': phrase([69,66,62,59],.164,.113); break;
      case 'grow': phrase([66,71,74,81,83,90],.084,.12); break;
    }
  }
  window.Music = {unlock,mute,scene,play};
})();
