/* 影縫いの少女　月夜のワルツと、針・糸・影の音 */
(() => {
  'use strict';

  let ctx, bus, gate, orchestra, effects, noise, waves;
  let mode = 'title', floor = 1, muted = false, primed = false;
  let next = 0, lastReady = -1, lastSelect = -1, tick = 0;
  let ticker = 0, pauseTimer = 0;
  const sounding = new Set();
  const cursor = {title: 0, play: 0, end: 0};
  const hz = note => 440 * 2 ** ((note - 69) / 12);
  const family = () => mode === 'title' || mode === 'end' ? mode : 'play';
  const silent = () => muted || document.hidden;

  function volume(node, value, time) {
    node.gain.setTargetAtTime(value, ctx.currentTime, time);
  }

  function init() {
    bus = ctx.createGain();
    const comp = ctx.createDynamicsCompressor();
    gate = ctx.createGain();
    gate.gain.value = silent() ? 0 : 1;
    comp.threshold.value = -14;
    comp.knee.value = 9;
    comp.ratio.value = 3;
    comp.attack.value = .004;
    comp.release.value = .2;
    bus.connect(comp).connect(gate).connect(ctx.destination);
    orchestra = ctx.createGain();
    orchestra.connect(bus);
    effects = ctx.createGain();
    effects.connect(bus);

    // 木の床と高い天井。最初の反射は左右でずらし、尾だけを柔らかく拡散する。
    const rate = ctx.sampleRate, room = ctx.createConvolver();
    const echo = ctx.createBuffer(2, Math.ceil(rate * 1.35), rate);
    noise = ctx.createBuffer(1, rate, rate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < rate; i++) samples[i] = 2 * Math.random() - 1;
    for (let side = 0; side < 2; side++) {
      const data = echo.getChannelData(side);
      let smooth = 0;
      for (let i = Math.floor(rate * .045); i < data.length; i++) {
        smooth += .35 * (Math.random() * 2 - 1 - smooth);
        data[i] = smooth * .013 * Math.sqrt(48000 / rate) * Math.exp(-5.5 * i / rate);
      }
      data[Math.floor(rate * (.021 + .011 * side))] = .13;
      data[Math.floor(rate * (.049 - .008 * side))] = -.085;
    }
    room.normalize = false;
    room.buffer = echo;
    const lowCut = ctx.createBiquadFilter();
    lowCut.type = 'highpass';
    lowCut.frequency.value = 210;
    orchestra.connect(lowCut);
    // 残響は楽曲だけ。中断後に部屋から古い打撃音が返るのを防ぐ。
    lowCut.connect(room).connect(bus);

    function timbre(...partials) {
      return ctx.createPeriodicWave(new Float32Array(partials.length + 1),
        Float32Array.of(0, ...partials));
    }
    waves = {
      bass: timbre(1, .52, .21, .12, .06, .02),
      pluck: timbre(1, .34, .15, .04, .08, .018),
      reed: timbre(1, .07, .22, .04, .055),
      silk: timbre(1, .43, .16, .04, .09, 0, .035, .006, .039),
      iron: timbre(.77, .045, .162, .012, .114, 0, .078, .063)
    };
    document.addEventListener('visibilitychange', () => syncOutput(.012));
  }

  function unlock() {
    primed = true;
    if (silent()) return;
    if (!ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      try { ctx = new Audio({latencyHint: 'interactive'}); }
      catch { return; }
      init();
    }
    // 定期処理は発音時刻の先読みだけ。拍を刻むのは AudioContext の時計。
    if (!ticker) ticker = window.setInterval(schedule, 50);
    if (ctx.state !== 'running') ctx.resume().then(schedule).catch(() => {});
    else schedule();
  }

  function mute(value) {
    muted = !!value;
    syncOutput(.009);
  }

  // 消音・非表示中は先読みを止める。余韻を絞ってから音声処理も曲の位置ごと休ませる。
  function syncOutput(fade) {
    clearTimeout(pauseTimer);
    if (ctx) volume(gate, silent() ? 0 : 1, fade);
    if (!silent()) {
      if (primed) unlock();
      return;
    }
    clearInterval(ticker);
    ticker = 0;
    cancel();
    if (!ctx) return;
    pauseTimer = setTimeout(() => {
      if (!silent() || ctx.state !== 'running') return;
      ctx.suspend().then(() => {
        // 停止要求から完了までの間に表示が戻った場合も、音が止まったままにならない。
        if (!silent()) unlock();
      }).catch(() => {});
    }, 120);
  }

  // 音を止めるときは効果音だけを数ミリ秒で絞り、未発音の音源も止める。
  // 次の操作音は新しいゲインへ。BGM の楽器や再生位置には触れない。
  function track(node) {
    sounding.add(node);
    node.onended = () => sounding.delete(node);
  }

  function cancel() {
    if (!sounding.size) return;
    const now = ctx.currentTime;
    volume(effects, 0, .002);
    for (const source of sounding) source.stop(now + .012);
    sounding.clear();
    effects = ctx.createGain();
    effects.connect(bus);
  }

  function scene(name, level = floor) {
    floor = level;
    if (name === mode) return;
    const old = family();
    mode = name;
    if (old !== family()) {
      if (mode === 'title' || mode === 'end') cursor[mode] = 0;
      next = ctx ? ctx.currentTime + (mode === 'end' ? 1.65 : .32) : 0;
    }
    if (ctx) volume(orchestra, mode === 'win' || mode === 'lose' ? .18 : 1, .13);
  }

  // 急な切断音を避け、金属音にも数ミリ秒の立ち上がりを取る。
  function envelope(bus, source, at, length, amp, attack, pan, hold = 0) {
    const env = ctx.createGain(), g = env.gain;
    g.setValueAtTime(0, at);
    g.linearRampToValueAtTime(amp, at + attack);
    if (hold) g.setValueAtTime(amp, at + attack + hold);
    g.exponentialRampToValueAtTime(amp * .002, at + length);
    g.linearRampToValueAtTime(0, at + length + .005);
    source.connect(env);
    if (pan && ctx.createStereoPanner) {
      const stereo = ctx.createStereoPanner();
      stereo.pan.value = pan;
      env.connect(stereo).connect(bus);
    } else env.connect(bus);
  }

  function tone(bus, type, f, at, length, amp, attack = .004, end = f, pan = 0, hold = 0) {
    const osc = ctx.createOscillator();
    if (waves[type]) osc.setPeriodicWave(waves[type]);
    else osc.type = type;
    osc.frequency.setValueAtTime(f, at);
    if (end !== f) osc.frequency.exponentialRampToValueAtTime(end, at + length * .72);
    envelope(bus, osc, at, length, amp, attack, pan, hold);
    osc.start(at);
    osc.stop(at + length + .006);
    if (bus === effects) track(osc);
  }

  function chime(bus, note, at, length, amp, pan = 0) {
    const f = hz(note);
    tone(bus, 'sine', f, at, length, amp, .005, f, pan);
    tone(bus, 'sine', f * 2.008, at, length * .58, amp * .19, .003, f * 2, pan);
    tone(bus, 'sine', f * 4.16, at, length * .16, amp * .064, .002, f * 4.1, pan);
  }

  // 最低音と内声。1小節を八分音符6つに分け、0か省略で次の打鍵を休む。
  const chords = {
    d: [38,53,57,64], dc: [36,53,57,62], da: [45,53,57,62],
    b: [46,53,57,62], g: [43,53,58,62], eb: [39,55,58,62],
    f: [41,52,57,60], fa: [45,53,60,64], c: [36,52,55,62], ce: [40,55,60,64],
    e: [40,55,58,62], db: [47,53,57,62], as: [45,52,55,62], a: [45,52,55,61],
    D: [38,54,57,64], G: [43,54,59,62], B: [47,54,57,62], E: [40,55,59,62]
  };
  const moon = [
    ['d',69,0,0,76,77,76], ['b',74,0,0,69,0,65], ['g',67,70,74,0,0,76], ['a',73,0,0,0,69],
    ['d',74,0,76,77,0,81], ['fa',79,0,76,0,72], ['e',70,0,74,72,70], ['as',69],
    ['d',0,69,74,0,81], ['dc',79,0,77,0,76,77], ['db',74,0,0,77,0,74], ['b',72,0,0,69,0,65],
    ['g',67,0,0,74,77,76], ['eb',74,0,70,0,67], ['a',69,0,70,0,73], ['d',74]
  ];
  const dance = [
    ['f',0,72,69,0,65], ['ce',64,67,72,0,0,74], ['d',77,0,77,76,74], ['dc',69],
    ['b',0,65,70,0,74], ['fa',69,0,72,0,77], ['g',76,74,0,70,0,67], ['c',67,0,0,0,70,72],
    ['f',69,0,0,76,77,81], ['e',79,0,74,0,70], ['a',0,69,73,0,76,79], ['d',77,0,0,0,69],
    ['g',70,0,74,77,0,76], ['a',73,0,0,76,73,69], ['d',74], ['a',0,0,0,0,69,73]
  ];
  const mist = [
    ['d',65,0,0,69], ['b',0,0,0,69,74], ['g',77], ['c',76,0,0,74,72],
    ['f',69], ['e',70,0,0,69,67], ['as',74], ['a',73],
    ['b',74,0,0,77], ['g',0,0,0,77,79], ['eb',82], ['c',79,0,0,76,72],
    ['da',69,0,0,74], ['e',67,0,70,0,74], ['as',76], ['a',0,0,0,73,0,76]
  ];
  const dawn = [
    ['D',69,0,0,76,78,76], ['G',74,0,0,71], ['E',67,71,74,0,0,76], ['a',73,0,0,0,69],
    ['B',74,0,76,78,0,81], ['G',79,0,78,0,74], ['E',71,0,74,0,76], ['a',73],
    ['G',0,71,74,0,79], ['D',78,0,76,0,74], ['E',67,0,0,71,74], ['a',76,0,0,73],
    ['B',74,0,0,78,81,78], ['G',79,0,74,0,71], ['a',69,0,76,0,73], ['D',74]
  ];
  const book = {title: [dance, moon], play: [moon, dance, moon, mist], end: [dawn]};

  function score(song, i, at, beat) {
    const bar = Math.floor(i / 6), step = i % 6, part = Math.floor(bar / 16) % book[song].length;
    const line = book[song][part][bar % 16], chord = chords[line[0]];
    const sparse = song === 'play' && part === 3;
    const strings = song === 'end' || (song === 'play' && (floor >= 9 || part === 2));
    const scale = sparse ? .78 : (bar % 8 === 7 ? .82 : 1);
    const pluck = (n, len, amp, pan) =>
      tone(orchestra, 'pluck', hz(n), at, len, amp * scale, .009, hz(n), pan);
    if (!step) {
      tone(orchestra, 'bass', hz(chord[0]), at, beat * 5.2, .099 * scale, .014);
      if (strings || sparse) {
        const f = hz(chord[3]);
        tone(orchestra, 'reed', f, at, beat * 8, .021, beat * 1.4, f * 1.002, .25, beat * 2);
      }
    } else if (step === 2 || step === 4) {
      pluck(chord[1], beat * 2.4, .029, -.32);
      if (!sparse) pluck(chord[step === 2 ? 3 : 2], beat * 2.1, .027, .18);
    } else if (!sparse && (part === 1 || (song === 'play' && floor >= 5)) && step === 5) {
      pluck(chord[bar % 2 ? 2 : 3] + 12, beat * 1.7, .016, .38);
    }
    const note = line[step + 1];
    if (!note) return;
    const level = (step % 2 ? .043 : .058) * scale;
    if (part === 2 || sparse) {
      const f = hz(note - 12);
      tone(orchestra, 'reed', f, at, beat * 4, level * .95, .045, f, -.16, beat * .5);
      if (step % 2 === 0) chime(orchestra, note, at, beat * 5, level * .55, .15);
    } else chime(orchestra, note, at, beat * (step % 2 ? 3.5 : 5.6), level, -.12);
  }

  function schedule() {
    if (!ctx || ctx.state !== 'running' || silent()) return;
    const now = ctx.currentTime, song = family();
    if (next < now) next = now + .012;
    const bpm = song === 'end' ? 88 : song === 'title' ? 104 : 108 + 4 * Math.floor((floor - 1) / 4);
    const beat = 30 / bpm;
    while (next < now + .16) {
      const i = cursor[song]++;
      score(song, i, next, beat);
      next += beat * (i % 2 ? .96 : 1.04);
    }
  }

  // 効果音は各合図の瞬間に鳴らし、調整するのは音の長さと強さだけ。
  // 打撃のアクセントは発射音に予約しない。倍率変更時も実際の着弾まで待つ。
  function voices(time = 1, level = 1, pan = 0) {
    const now = ctx.currentTime + .003;
    const ping = (note, delay, len, amp, pos = pan) =>
      chime(effects, note, now + delay * time, len * time, amp * level, pos);
    const run = (notes, gap, amp, len, delay = 0) =>
      notes.forEach((note, i) => ping(note, delay + i * gap, len, amp, i % 2 ? .23 : -.23));
    const slide = (type, from, to, len, amp, delay = 0, attack = .004, pos = pan) =>
      tone(effects, type, from, now + delay * time, len * time, amp * level, attack * time, to, pos);
    function brush(from, to, len, amp, delay = 0, attack = .003, pos = pan) {
      const air = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), at = now + delay * time;
      air.buffer = noise;
      air.connect(filter);
      filter.type = 'bandpass';
      filter.Q.value = .8;
      filter.frequency.setValueAtTime(from, at);
      filter.frequency.exponentialRampToValueAtTime(to, at + len * time);
      envelope(effects, filter, at, len * time, amp * level, attack * time, pos);
      air.start(at, Math.random() * .35);
      air.stop(at + len * time + .006);
      track(air);
    }
    return {ping, run, slide, brush};
  }

  // 盤の中央にいるときは両耳に。端でも片側に寄りすぎないようにする。
  const panOf = p => (p % 5 - 2) * .18;

  // 金の糸は硬く短いニとイの響き。足元の影は、弦の下からせり上がる低い息。
  function battle(cue, a, combo = 0, fast = false) {
    if (!ctx || silent()) return;
    if (cue === 'ready') {
      if (ctx.currentTime - lastReady < .055) return;
      lastReady = ctx.currentTime;
    }
    const hero = a?.actor === 0;
    const target = cue === 'impact' && a.hits[0];
    const pos = cue === 'bell' ? panOf(ClockRules.king(a.after).p) :
      a ? panOf(target && a.hits.length === 1 ? target.p : a.from) : 0;
    const quiet = a && !hero && !target && cue !== 'bell';
    const level = quiet ? (a.hits.length ? .76 : .42) : 1;
    const length = fast ? .6 : 1;
    const {ping, slide, brush} = voices(length, fast ? level * .84 : level, pos);

    if (cue === 'bell') {
      if (ClockRules.king(a.after).skin === 'moon') {
        // 絡んだ弦がほどける低音から、角の笛と水滴と鐘が一つの和音へ。
        slide('silk', 220, 294, .304, .083, 0, .028);
        slide('reed', 438, 440, .389, .058, 0, .039, -.28);
        ping(74, .047, .416, .073, .29);
        slide('sine', 881, 880, .477, .068, .111, .008);
        return;
      }
      // 解放されたシラベが鳴らす最初の一音。低いニと、少しずつずれた倍音。
      slide('sine', 294, 293.7, .59, .094, 0, .011);
      slide('sine', 590, 587, .485, .089);
      slide('sine', 1193, 1173, .274, .042);
      slide('sine', 1996, 1984, .126, .025);
      return;
    }
    if (cue === 'ready') {
      slide('silk', 885, 880, .215, .078);
      slide('sine', 2340, 2315, .073, .023);
      return;
    }
    if (cue === 'pluck') {
      const owner = ClockRules.provider(a.after, a.source);
      if (owner.loan) {
        // 盤の縁からリラに届く合図。角と鐘は同じ弦に別々の音色で応える。
        const horn = owner.kind === 'crown';
        slide('silk', 564, 590, .184, .083);
        slide(horn ? 'reed' : 'sine', horn ? 392 : 784, horn ? 440 : 880, .192, .086, .023, .024);
        ping(86, .063, .233, .057);
        return;
      }
      // 影の持ち主を技で動かす場合も、弦の響きは移動前の足元からリラへ。
      const origin = panOf(a.hits.find(h => h.id === a.source)?.p ?? owner.p);
      slide('silk', 564, 590, .215, .097, 0, .004, origin);
      slide('sine', 2192, 2210, .071, .031, 0, .004, origin);
      slide('silk', 879, 886, .227, .063, .041, .004, (origin + pos) / 2);
      return;
    }
    if (cue === 'pull') {
      // 移動の中間で初めて吸い込む音を鳴らす。直後に倍速にしても
      // 分身が立つ頃には音の山を越え、低音が「take」へつながる。
      brush(390, 3300, .168, .21, 0, .082);
      slide('sine', 114, 147, .17, .07, 0, .078);
      return;
    }
    if (cue === 'unravel') {
      // 撃破の余韻を優先し、空振りでも糸が一本残ってほどける音を返す。
      if (!a.hits.some(h => !a.after.units[h.id].hp)) brush(2150, 460, .135, .092, 0, .019);
      return;
    }
    if (cue === 'take' || cue === 'charge') {
      const holder = ClockRules.provider(a.after, a.source || a.actor);
      const echo = holder.kind === 'echo';
      if (echo && a.cells.length) {
        // 構えの中で完結する呼び声と返事。二音の間隔は波と同じ、尾だけを少し長く残す。
        const gap = Motion.reply(a) / ((fast ? 2000 : 1000) * length);
        if (holder.skin === 'moon') {
          // 影の王は鐘と同じ音程を一オクターブ低く返す。
          slide('silk', 294, 293.7, .168, .088);
          slide('sine', 588, 587, .119, .061);
          slide('reed', 441, 440, .171, .073, gap);
        } else if (holder.skin === 'shirabe' || holder.loan) {
          slide('sine', 589, 587, .145, .083);
          slide('sine', 1238, 1224, .067, .024);
          slide('sine', 882, 880, .165, .072, gap);
          slide('sine', 1850, 1835, .079, .019, gap);
        } else {
          slide('sine', 935, 1046, .074, .088, 0, .012);
          slide('sine', 1319, 1175, .106, .079, gap, .011);
        }
      }
      if (hero) {
        slide('bass', 162, 123, .198, .089);
        if (!echo) ping(86, 0, .31, .049);
      } else if (!a.hits.length) return;
      const prep = hero ? .16 : .093;
      switch (a.kind) {
        case 'push': brush(650, 2680, prep, .146, 0, prep * .51); break;
        case 'gun': brush(280, 2020, prep, .274, 0, prep * .73); break;
        case 'jump':
          // 耳をたわめて弦を短く張る。発射の前に収まる音。
          slide('pluck', 392, 587, hero ? .14 : .092, .080, 0, .032);
          break;
        case 'crown':
          // 枝をたわめる低い木管と、角先の高い一粒。
          slide('reed', 196, 294, prep, .109, 0, prep * .56);
          ping(81, 0, prep, .045);
          break;
        case 'hook': slide('silk', 439, 521, prep, .051); break;
        case 'swap': slide('sine', 547, 587, prep, .068, 0, prep * .73); break;
        case 'king': slide('iron', 132, 149, prep, .128, 0, prep * .64); break;
      }
      return;
    }
    if (cue === 'launch') {
      switch (a.kind) {
        case 'push':
          brush(3600, 880, .102, .207);
          slide('iron', 196, 87, .101, .103);
          break;
        case 'gun':
          brush(1660, 270, .249, .311, 0, .021);
          slide('bass', 156, 56, .207, .153);
          break;
        case 'jump':
          // 盤外・封晶なら不発。飛べる時だけ、上って下りる笛を着点側に渡す。
          if (!a.cells.length) break;
          slide('sine', 783, 1175, .078, .075);
          slide('sine', 1175, 881, .084, .049, .043, .009, panOf(a.cells[0]));
          brush(1620, 3920, .115, .108, 0, .031);
          break;
        case 'crown':
          if (!a.cells.length) break;
          // 森の笛を五度で重ね、左右に開く。一斉射出でも音量は一定。
          slide('reed', 392, 587, .12, .073, 0, .011, -.32);
          slide('sine', 587, 880, .12, .069, 0, .011, .32);
          brush(990, 3040, .14, .18, 0, .03);
          break;
        case 'hook':
          brush(790, 4730, .096, .118, 0, .017);
          slide('pluck', 1193, 728, .138, .068);
          break;
        case 'swap':
          slide('silk', 1177, 1080, .209, .055, 0, .016, -.42);
          slide('silk', 738, 881, .209, .051, 0, .016, .42);
          break;
        case 'king':
          brush(910, 3300, .151, .205, 0, .042);
          slide('bass', 150, 65, .19, .162);
          slide('reed', 294, 189, .135, .072);
          break;
      }
      return;
    }
    // 空の入口にも一粒、向こう岸にも一粒。打音と同じ拍に短い上行音で応える。
    if ((cue === 'impact' || cue === 'ripple') && a.other != null) {
      const [left, right] = a.after.pair;
      const entry = left === a.other ? right : left;
      slide('sine', 392, 784, .075, .086, 0, .012, panOf(entry));
      slide('sine', 588, 1175, .111, .083, 0, .019, panOf(a.other));
      ping(86, 0, .196, .040, panOf(a.other));
      if(a.after.loan){
        // 王城では開花の高音に水門の低い響きを添えて、対岸に渡す。
        slide('silk', 294, 440, .218, .058, 0, .024, panOf(entry));
        ping(81, .041, .240, .048, panOf(a.other));
      }
    }
    if (!target) return;

    // 糸の張りと鏡の対音。移動だけの技に打撃音や撃破音を重ねない。
    if (a.kind === 'hook') {
      slide('silk', 514, 674, .156, .085);
      if (target.to !== target.p) {
        slide('reed', 368, 285, .192, .064, .038);
        brush(1380, 360, .168, .125, .041, .043, panOf(target.to));
      }
      return;
    }
    if (a.kind === 'swap') {
      ping(74, 0, .312, .082, -.34);
      ping(81, .044, .247, .064, .34);
      brush(3670, 1160, .156, .096, 0, .025);
      return;
    }

    // 一斉攻撃でも衝撃は一回。被弾、同士討ち、解放は別の音域で重ねる。
    const hurt = a.hits.some(h => h.id === 0);
    const friendly = a.hits.some(h => ClockRules.friendly(a, h));
    const freed = a.hits.some(h => h.id && !a.after.units[h.id].hp);
    const win = a.after.out === 'win';
    slide('bass', 157, hurt ? 41 : 56, .178, .218);
    if (target.via) {
      // 刃や火球が直接触れず、紋だけで当たった場合は水面を打つ柔らかい音。
      brush(2460, 580, .096, .182);
      slide('pluck', 293, 147, .135, .092);
    } else if (a.kind === 'push') {
      brush(3680, 1160, .083, .26);
      const moved = target.p !== a.after.units[target.id].p;
      slide('sine', 1419, 1414, moved ? .267 : .113, .072);
      slide('sine', 2154, 2152, .141, .041);
      slide('sine', 620, 586, .202, .074);
    } else if (a.kind === 'gun') {
      brush(1670, 112, .212, .42);
      brush(2520, 530, .123, .241, .019);
      slide('triangle', 97, 52, .242, .142);
    } else if (a.kind === 'jump') {
      // 着地の一粒だけを澄ませる。同士討ちや解放の音が続くときは控えめに。
      brush(3820, 1210, .052, .205);
      slide('pluck', 443, 221, .145, .098);
      ping(86, 0, .247, friendly || freed ? .051 : .085);
    } else if (a.kind === 'crown') {
      brush(2930, 720, .079, .219);
      slide('pluck', 392, 147, .16, .123);
      ping(81, 0, .215, friendly || freed ? .048 : .071);
    } else {
      brush(3160, 520, .128, .256);
      slide('iron', 306, 144, .218, .124);
      if (a.hits.length > 1) ping(81, .018, .217, .059);
    }
    if (hurt) slide('reed', 278, 113, .268, .112, .018);
    if (friendly) {
      const chain = a.hits.some(h => ClockRules.friendly(a,h) && ClockRules.isLord(a.after.units[h.id])) ? combo : 1;
      const n = [74, 77, 81, 84, 86][Math.min(4, Math.max(0, chain - 1))];
      ping(n, .008, .343, .091);
      ping(n + 7, .062, .321, .062);
    }
    if (win) {
      slide('bass', 102, 42, .379, .114);
      if (!['shirabe', 'moon'].includes(ClockRules.king(a.after).skin)) {
        ping(69, .084, .412, .083);
        ping(86, .159, .355, .062);
      }
      brush(520, 5860, .344, .112, 0, .164);
    } else if (freed) {
      brush(630, 3570, .188, .132, 0, .093);
      ping(86, .105, .218, .043);
    }
  }

  function fx(name) {
    if (!ctx || silent()) return;
    const {ping, run, slide, brush} = voices();
    switch (name) {
      // 絵本の針と糸。袖を縫う夜と、針をしまう朝には同じ音を置く。
      case 'needle':
        brush(450, 3640, .26, .106, 0, .064);
        slide('silk', 1174, 1176, .32, .058, .086, .008);
        break;
      // 呼び声の二音を、600ms 後に反対側の柔らかな音でなぞる。
      // 二つを別の合図にし、送り・中断時は後ろの音を予約しない。
      case 'call':
      case 'answer': {
        const reply = name === 'answer';
        const side = reply ? .34 : -.34;
        const voice = reply ? 'sine' : 'pluck';
        slide(voice, 587, 587, .22, reply ? .047 : .063, 0, .012, side);
        slide(voice, 784, 784, .35, reply ? .041 : .056, .115, .018, side);
        break;
      }
      case 'seam':
        slide('silk', 1175, 1175, .48, .047);
        slide('sine', 1568, 1568, .39, .03, .095);
        break;
      case 'drawSilk':
        brush(3100, 580, .46, .088, 0, .05);
        break;
      case 'dusk':
        slide('reed', 294, 147, .69, .054, 0, .075);
        break;
      case 'darkMoon':
        slide('reed', 147, 110, .85, .073, 0, .11);
        brush(2700, 220, .63, .116, 0, .14);
        break;
      case 'tug':
        slide('silk', 330, 220, .21, .06);
        brush(340, 1700, .23, .1, .012, .08, .3);
        break;
      case 'loose':
        brush(3340, 490, .57, .15, 0, .08);
        slide('silk', 221, 294, .72, .066, 0, .103);
        break;
      case 'takeNeedle':
        run([74,81,86], .103, .067, .73);
        break;
      case 'paws':
        slide('pluck', 384, 235, .126, .063, 0, .006, -.19);
        slide('pluck', 463, 288, .162, .051, .123, .008, .14);
        break;
      case 'finch':
        slide('sine', 1750, 2650, .126, .034, 0, .018, .32);
        slide('sine', 2230, 1610, .142, .031, .151, .016, .34);
        break;
      // 章を渡る足音。舟歌は水滴の音を受けて木管に渡す。
      case 'splash':
        brush(640, 4100, .32, .155, 0, .04, -.18);
        slide('sine', 320, 880, .123, .067, .05);
        break;
      case 'water':
        slide('sine', 578, 940, .112, .061, 0, .01, -.28);
        slide('sine', 726, 1146, .091, .05, .169, .012, .28);
        break;
      case 'stairs':
        run([62,69,74], .179, .072, .42);
        break;
      case 'wind':
        brush(1600, 470, .63, .092, 0, .18);
        slide('reed', 437, 440, .86, .062, 0, .169);
        break;
      case 'tower':
        slide('sine', 294, 293.7, 1.59, .101, 0, .009);
        slide('sine', 590, 587, 1.19, .077);
        slide('sine', 1193, 1173, .52, .037);
        break;
      case 'stride':
        brush(1400, 320, .186, .132, 0, .014, -.25);
        slide('pluck', 285, 138, .158, .076, .014, .005, .25);
        break;
      case 'spring':
        brush(380, 2350, .28, .135, 0, .095);
        slide('sine', 294, 588, .236, .069, 0, .075);
        break;
      case 'streams':
        slide('sine', 588, 1175, .181, .069, 0, .018, -.31);
        slide('sine', 784, 1568, .179, .054, .026, .016, .31);
        break;
      case 'unite':
        slide('reed', 392, 440, .38, .058, 0, .033, -.34);
        ping(81, .06, .440, .063, .34);
        // 合流の瞬間も、二つの水滴が開く音は同じ。
      case 'bloom':
        ping(74, 0, .342, .067, -.23);
        ping(86, .024, .288, .057, .23);
        break;
      case 'select':
        if (ctx.currentTime - lastSelect < .062) return;
        lastSelect = ctx.currentTime;
        brush(4100, 900, .05, .09);
        run([69, 76], .054, .083, .38);
        break;
      case 'cancel': slide('pluck', 520, 330, .16, .068); break;
      case 'step':
        brush(1500, 540, .13, .17);
        slide('bass', 218, 119, .15, .108);
        slide('pluck', 313, 168, .12, .074, .094);
        break;
      case 'tick':
        brush(3700, 2400, .049, .117);
        slide('pluck', ++tick % 2 ? 1110 : 880, 760, .096, .075);
        break;
      case 'undo':
        brush(4500, 530, .25, .19, 0, .11);
        run([76, 69, 65, 62], .046, .061, .28);
        break;
      case 'start': run([57, 62, 65, 69], .084, .085, .8); break;
      case 'clear':
        ping(50, 0, 2, .14);
        run([62, 69, 76, 77, 81], .104, .104, 1.15);
        ping(74, .416, 1.62, .087);
        break;
      case 'fail':
        slide('pluck', 341, 205, .66, .108);
        slide('bass', 165, 110, .67, .116, .11);
        break;
      case 'final':
        [38, 50, 57, 62].forEach((v, i) => ping(v, i * .084, 3.1, .11));
        run([69, 76, 78, 81, 86], .145, .096, 1.65, .31);
        run([62, 69, 74], .039, .09, 2.35, 1.2);
        break;
    }
  }
  window.Music = {unlock, mute, scene, fx, battle, cancel};
})();
