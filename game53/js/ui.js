/* 夜光図譜 — 画面の文字（案内・手元の数・図版名・記録）。ゲームの状態を読んで見せるだけで、進行には触れない */
(function (root) {
  'use strict';
  const YZ = root.YZ = root.YZ || {};
  const U = YZ.U, $ = id => document.getElementById(id);
  YZ.kazu = n => ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'][n] || n + '개';

  class UI {
    constructor(sim, V, snd, book) { UI.call0(this, sim, V, snd, book); }
    static call0(o, sim, V, snd, book) { o.init(sim, V, snd, book); }
    init(sim, V, snd, book) {
      this.fired = 0; this.live = false; this.chainT = 0; this.talkGap = 0; this.lt = 0; this.saw = 0; this.eaten = 0; this.glow = 0; this.plateIn = null; this.fn = 0;
      this.s = sim; this.V = V; this.snd = snd; this.book = book; this.t = 0; this.step = 0; this.walk = 0; this.hintT = 0; this.hintId = null; this.done = {}; this.cool = {}; this.dwell = {}; this.reachN = 0; this.stall = 0; this.talkQ = []; this.talkT = 0; this.last = {}; this.plateT = 0; this.capN = 0; this.shown = {}; this.tip = null; this.missT = 0; this.missN = 0; this.full = {}; this.litAll = 0; this.door = null; this.chapT = 0; this.chapIn = null; this.extraIn = null; this.held = 0; this.capL = []; this.stayT = 0; this.backN = 0; this.rsh = 0; this.wasReady = false;
      this.zoneNodes = [0, 1, 2, 3].map(z => sim.w.nodes.filter(n => n.zone === z));
    }
    reset() { const s = this.s, V = this.V, snd = this.snd, b = this.book, end = this.onEnd; for (const id of ['hint', 'talk', 'chain', 'plate', 'reach', 'arrow', 'chap']) $(id).classList.remove('on'); $('caps').innerHTML = ''; document.body.classList.remove('cinema'); UI.call0(this, s, V, snd, b); this.onEnd = end; }
    set(el, k, v) { if (k === 'text') { if (el.textContent !== v) el.textContent = v; } else el.classList.toggle(k, !!v); } // いまの画面と くらべて、ちがうときだけ書きかえる

    /* ---------- できごと ---------- */
    event(e) {
      const s = this.s;
      if (e.e === 'fire') { this.fired = (this.fired || 0) + 1; this.stall = Math.max(0, this.stall - 1); }
      else if (e.e === 'lit') { if (e.first) this.cap(e.n.kind); if (e.fresh) { this.stall = 0; this.count(e.chain); } }
      else if (e.e === 'chain-end') {
        const c = e.chain; if (c.fresh >= 3 && s.mode === 'play') { const el = $('chain'); if (this.cur && this.cur !== c && !this.cur.over && this.cur.fresh > c.fresh) return; c.over = true; this.cur = c; this.pips($('pips'), YZ.gemsFor(c.fresh)); el.querySelector('.n').textContent = c.fresh; el.querySelector('.t').textContent = e.gems ? '이어진 불빛에서 결정이 ' + YZ.kazu(e.gems) + ' 생겼다' : '이어진 불빛'; this.cr = null; el.classList.add('on'); this.chainT = e.gems ? 3.2 : 2.2; }
      } else if (e.e === 'crystal') { this.pop('cCry'); if (s.gems === 1) this.talk('결정이 4개 모이면, 줄의 불빛이 멀리까지 닿는다', 4.6); else if (s.gems === 2) this.talk('이어진 불빛이 길수록, 결정이 많이 맺힌다', 4.6); }
      else if (e.e === 'zone') { if (s.mode === 'play' && this.live) { this.zoneCard(e.zone, e.first); this.stall = 0; if (e.first && e.zone === 1 && !this.full[0]) this.say('불을 밝히지 못한 목숨은, 나중이라도 <b>돌아와 밝힐 수 있다</b>', 5.5, true); } }
      else if (e.e === 'farewell') { const t = e.n + '마리는 ' + ['거북 곁에서', '조개 곁에서', '띠의 등에서'][e.zone] + ' 기다리고 있다. ' + (e.gems ? '헤어질 때, 불을 나누어 주었다' : '나중에, 또'); if (this.chapT > 0) { $('chap').children[3].textContent = t; this.kr = null; this.chapT = 6; } else this.talk(t, 6); this.pop('cFish'); this.fn = s.fol.length; }
      else if (e.e === 'group') { if (e.on < e.total && !e.group.done) { this.grpT = 1; this.stall = Math.max(0, this.stall - 6); } }
      else if (e.e === 'group-done') { this.stall = 0; this.missT = 0; this.tip = null; const D = e.group.gate; if (D && e.group.type === 'gate' && this.live) { this.door = { x: (D.x1 + D.x2) / 2, y: (D.y1 + D.y2) / 2, t: 16 }; if (!e.group.by) this.talk('빗장이 열린다', 3, true); } }
      else if (e.e === 'group-miss' && !e.group.free) { this.missT = 3; this.missG = e.group; this.pop('rlamp'); this.missN = (this.missN || 0) + 1; if (this.missN <= 2 || this.missN % 5 === 0 || (e.group.name === 'w-back' && !this.backN)) { if (e.group.name === 'w-back') this.backN = 1; this.say('<b>금빛</b> 불꽃은 주위의 알갱이가 사라질 때까지 타고 있다. 그 사이에, 은빛 불꽃으로', 6); } }
      else if (e.e === 'bump') { this.say(s.w.groups[e.gate.group].type === 'gate' ? '빗장이 걸려 있다. <b>은빛 선</b> 너머의 불꽃 표식이 모두 동시에 타면 열린다' : '빗장이 걸려 있다. 잠든 것이 <b>깨어나면</b> 열린다', 6.5); }
      else if (e.e === 'wake') { if (e.giant.key !== 'whale') this.plateIn = { t: e.giant.key === 'nautilus' ? 3.6 : 2.4, g: e.giant }; this.door = null; $('bBook').classList.add('new'); }
      else if (e.e === 'grow') this.talk(e.lv < YZ.TUNE.grow.length ? '결정의 힘으로, 줄의 불빛이 멀리까지 닿게 되었다' : '줄의 불빛은 가장 멀리까지 닿는다. 이 앞의 결정은, 마지막 하늘에서 별이 된다', 5);
      else if (e.e === 'ship') { this.talk('기적이 길게 울렸다', 4.5, true); this.extraIn = { t: 6, x: YZ.EXTRAS.ship }; $('bBook').classList.add('new'); }
      else if (e.e === 'fossil') { this.talk(e.f.key === 'flower' ? '돌꽃이 피어나고, 빗장도 열린다' : '돌화살이 빛을 통과시키고, 빗장이 열린다', 3.8, true); this.extraIn = { t: 4.4, x: YZ.EXTRAS[e.f.key] }; $('bBook').classList.add('new'); }
      else if (e.e === 'part') { const N = ['꼬리', '등', '지느러미', '목']; this.talk(e.left ? N[e.i] + '에 불이 돌아왔다. 남은 곳은 ' + N.filter((q, i) => !e.giant.parts[i].done).join('·') : '고동이 들린다. 온몸에, 도는 불빛이 나타났다', e.left ? 4.4 : 6, true); }
      else if (e.e === 'round-done') { this.tip = null; this.stall = 0; this.talk('불빛이 몸을 한 바퀴 돌았다', 2.6, true); }
      else if (e.e === 'round') { this.say('다섯이 모두 타는 동안에 잇는다. <b>어디서부터, 어떤 순서로</b> 돌까', 9, true); this.stall = 0; this.chainT = Math.min(this.chainT || 0, .8); }
      else if (e.e === 'round-miss') { this.stall = 0; this.say(e.tries % 2 ? '도는 순서를 바꿔 본다. 줄에서 <b>불의 실</b>이 닿는 등불은, 다시 밝히면 처음부터 탄다' : '더 긴 줄이라면, 먼 등불에도 불의 실이 닿는다. 골짜기에 <b>동료</b>가 아직 있다', 7); }
      else if (e.e === 'heart') { this.talk('고래의 눈에, 마지막 무늬가 나타났다', 6, true); const l = e.giant.group.lamps[0]; this.door = { x: l.x, y: l.y, t: 24 }; }
      else if (e.e === 'tickle') { if (this.tip && /のみこまれた/.test(this.tip.t)) this.tip = null; this.talk(e.n ? '큰입 물고기가 간지러워서, 삼킨 동료를 모두 토해 냈다' : '큰입 물고기가 간지러운 듯 웃고 있다', 4.2, true); }
      else if (e.e === 'ate') { this.eaten = (this.eaten || 0) + 1; this.fn = s.fol.length; this.pop('cFish'); $('cFish').classList.add('lost'); this.lostT = 1.6; if (this.eaten <= 3) this.say('큰입 물고기에게 ' + YZ.kazu(e.n) + ' 삼켜졌다. <b>배 곁에서 밝히면</b> 토해 낸다', 6); }
      else if (e.e === 'ride') this.talk('띠의 등에, 다 같이 올라탔다', 3.4, true);
      else if (e.e === 'ride-end') { if (this.chapLater) { this.chapLater = false; this.chapter(3); } this.say('띠는 여기까지. 여기서부터는, <b>스스로 헤엄친다</b>', 4.5); }
      else if (e.e === 'finale') this.finale(e.phase);
      else if (e.e === 'fire-back') this.talk('고래의 불빛이, 토모시에게 돌아왔다', 4.2);
    }
    /** 今したことへの返事（場所ごとの案内より先に出す） */
    say(t, sec, after) { // after：まんなかの文が消えてから出す。急ぎの手がかりのときは、まんなかの文のほうを あとへまわす（読みかけなら、もう一度はじめから）
      this.tip = { t, sec: sec || 5, after }; const c = this.cur; if (after || !(this.talkT > 0) || !c || c[2]) return; if (c[1] - this.talkT < 2.8) this.talkQ.unshift([c[0], c[1], false, this.t + 16]); this.talkT = 1e-4;
    }
    /** 光が走っているあいだ、ひと続きの数をその場で数えあげる */
    count(c) { if (c.fresh < 3 || this.s.mode !== 'play' || (this.cur && this.cur !== c && !this.cur.over && this.cur.fresh > c.fresh)) return; const el = $('chain'); if (this.cur !== c) { this.cur = c; this.cr = null; el.querySelector('.t').textContent = '이어진 불빛'; } el.firstElementChild.textContent = c.fresh; el.classList.add('on'); this.chainT = 2.2; const k = YZ.gemsFor(c.fresh); this.cp = k > YZ.gemsFor(c.fresh - 1) ? 1.6 : 1; this.pips($('pips'), k); }
    /** 結末のあと、海の灯が みな もどったとき */
    allLit() { const s = this.s; for (let z = 0; z < 4; z++) this.full[z] = true; this.talk('바다의 불빛이 모두 돌아왔다. 다시 한 번, 하늘을 올려다보자', 5.4, true); this.snd.all(); this.V.zoneFull(Math.max(0, s.zone), s.head.x, s.head.y); }
    /** 生まれる結晶の数を、六角の粒でならべる */
    pips(el, k) { if (this.last['p' + el.id] === k) return; this.last['p' + el.id] = k; while (el.children.length > k) el.lastChild.remove(); while (el.children.length < k) el.appendChild(document.createElement('i')); }
    finale(p) { const T = ['마지막 불이, 고래의 눈으로 건너간다', '바다의 불빛은, 이 이의 심장이었다', '', '고래가 떠오른다', '밝힌 바다가, 그대로 하늘에 비친다']; if (T[p]) this.talk(T[p], [4.2, 4.4, 0, 3.4, 5.6][p], true); if (p === 5 && this.onEnd) this.onEnd(); }
    pop(id) { const el = $(id); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
    /** 遊びの外の大事な知らせ：順番待ちの先頭に入れる */
    notice(t, sec) { this.talkQ.unshift([t, sec, true, this.t + 60]); }
    talk(t, sec, now) { if (now) { this.talkQ = []; this.talkT = 0; } if (this.talkQ.length > 3) this.talkQ.shift(); this.talkQ.push([t, sec || 4, now, this.t + 10]); }
    cap(k, X) { const K = X || YZ.KINDS[k]; if (!K || k === 'lamp') return; const b = $('caps'), d = document.createElement('div'); d.className = X ? 'cap ex' : 'cap'; d.innerHTML = '<span class="f">' + (X ? K.plate : K.fig) + '</span><span class="n">' + K.name + '</span><span class="l">' + K.latin + '</span>'; b.appendChild(d); this.capL.push({ d, t: X ? 5.6 : 3.8 }); while (this.capL.length > 3) this.capL.shift().d.remove(); $('bBook').classList.add('new'); }
    /** 文字のある範囲（上・下・中心からの半幅）。余白はのぞく */
    box(e) { const r = e.getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(e); const q = g.getBoundingClientRect(); return { t: r.top, b: r.bottom, w: Math.min(r.width, q.width) / 2 }; }
    /** 新しい海に入ったときの、大きな題字 */
    chapter(z) { const Z = YZ.ZONES[z], p = $('chap'); p.children[0].textContent = ['첫째', '둘째', '셋째', '넷째'][z] + ' 바다'; p.children[1].textContent = Z.name; p.children[2].textContent = Z.en; p.children[3].textContent = ''; this.kr = null; this.talkQ = []; this.talkT = 0; $('talk').classList.remove('on'); p.classList.add('on'); this.chapT = 4.2; this.plateT = Math.min(this.plateT, .01); }
    zoneCard(z, first) { const Z = YZ.ZONES[z], p = $('place'); p.querySelector('.nm').textContent = Z.name; p.querySelector('.en').textContent = Z.en; if (first && z > 0) { if (this.s.ride) this.chapLater = true; else this.chapter(z); } }
    plate(g) { const G = YZ.GIANTS[g.idx], p = $('plate'); p.querySelector('.no').textContent = '도판 ' + G.plate; p.querySelector('.nm').textContent = G.name; p.querySelector('.la').textContent = G.latin; p.querySelector('.nt').textContent = '토모시의 불빛이, 전보다 멀리까지 닿는다'; p.classList.add('on'); this.plateT = 5; }

    /* ---------- 案内：動きを覚えるまでの数行と、その場の手がかり ---------- */
    lesson(dt) {
      const s = this.s, h = s.head, P = s.preview; this.walk += h.sp * dt; this.lt = (this.lt || 0) + dt;
      const go = n => { this.step = n; this.lt = 0; this.w0 = this.walk; };
      switch (this.step) {
        case 0: if (this.fired) go(2); else if (this.walk > 260) go(1); return this.lt > .8 ? '마우스 쪽으로, <b>헤엄친다</b>' : null;
        case 1: if (this.fired) go(2); return '<b>클릭</b>(또는 Space)으로 밝힌다';
        case 2: if (s.fol.length && this.lt > 1.4) go(3); else if (this.lt > 16) go(3); return this.lt > 4 && !s.fol.length ? '꽃 곁에서 <b>밝히면</b>, 빛이 옆으로 옮겨 붙는다' : null;
        case 3: if (this.lt > 5 && this.walk - this.w0 > 500) go(4); return '물고기들은 <b>헤엄친 자취</b>에 줄을 선다. 그 줄은 빛의 길이 된다';
        case 5: if (s.input.stay || document.body.classList.contains('touch') || this.stayT > 7 || !(s.input.has || s.input.stay)) { if (s.input.stay || this.stayT > 7 || this.lt > 60 || document.body.classList.contains('touch')) go(6); } return null;
        case 4: this.f4 = P.fresh > 0 ? 2.4 : (this.f4 || 0) - dt; if (this.f4 > 0) this.saw = (this.saw || 0) + dt; if (this.saw > 5 || this.lt > 40) go(5); return this.f4 > 0 ? '<b>금실</b>은 지금 밝히면 닿는 목숨. 수가 늘면, 밝힐 때' : null;
        default: return null;
      }
    }
    hint(dt) {
      // 文は、いちどに ひとつ：まんなかに文や題字が出ているあいだ、下の案内は待つ（いちばん はじめの操作の案内だけは、すぐに出す）
      const mid = this.talkT > 0 || this.chapT > 0, hold = mid && this.step > 2; let txt = this.lesson(hold ? 0 : dt); const s = this.s, h = s.head; if (hold) txt = null;
      if (this.tip) { if (mid || (this.tip.after && this.talkQ.length)) { txt = null; if (this.tip.sec < 1.8) this.tip = null; } else { txt = this.tip.t; if ((this.tip.sec -= dt) <= 0) this.tip = null; } }
      if (!txt && this.step >= 3) {
        for (const q of s.w.hints) {
          if (q.id === 'stay' && document.body.classList.contains('touch')) continue; const inR = Math.abs(h.x - q.x) < q.r * 1.3 && Math.abs(h.y - q.y) < q.r; if (!inR && !mid && this.last.hint === q.text && this.hs < 2.8 && q.need(s)) { txt = q.text; break; } if (!inR || !q.need(s)) { this.dwell[q.id] = Math.max(0, (this.dwell[q.id] || 0) - dt * .5); continue; }
          if (mid) continue;
          const w = this.dwell[q.id] = (this.dwell[q.id] || 0) + dt, c = this.cool[q.id] || 0; if (c > 0) { this.cool[q.id] = c - dt; continue; } if (w < (q.wait || 1.6)) continue;
          // 同じ案内は2回まで。そのあとは、しばらく何も灯せずにいるときだけ もう一度だす
          const n = this.shown[q.id] || 0; if (n >= 2 && this.stall < 22) continue;
          const on = this.done[q.id] = (this.done[q.id] || 0) + dt; if (on > 7.5) { this.done[q.id] = 0; this.cool[q.id] = 24; this.dwell[q.id] = 0; this.shown[q.id] = n + 1; continue; } txt = q.text; break;
        }
      }
      if (!txt && this.step === 5 && this.lt > .8 && s.input.has && !(this.talkT > 0 || this.chapT > 0)) { this.stayT = (this.stayT || 0) + dt; txt = '그 자리에 머물려면, 포인터를 <b>토모시에 겹친다</b>'; }
      this.hs = txt && this.last.hint === txt ? (this.hs || 0) + dt : 0;
      const el = $('hint'); if (txt) { if (this.last.hint !== txt) { this.last.hint = txt; el.innerHTML = txt; this.hr = this.box(el); } el.classList.add('on'); } else { el.classList.remove('on'); if (this.last.hint) this.last.hint = null; }
    }

    /** しばらく何も灯していないとき、次に向かう方をそっと示す */
    goal() {
      const s = this.s, G = s.G, W = s.w, z = s.zone; if (s.ended) { let b = null, d = 1e9; for (const n of W.nodes) if (!n.lit) { const q = U.dist(n.x, n.y, s.head.x, s.head.y) + (n.zone === z ? 0 : 6000); if (q < d) { d = q; b = n; } } if (b) return b; }
      const grp = n => W.groups.find(g => g.name === n), lp = g => { let b = null, d = 1e9; for (const l of g.lamps) { const q = U.dist(l.x, l.y, s.head.x, s.head.y); if (l.litUntil < s.t && q < d) { d = q; b = l; } } return b; };
      if (z === 0) { const g1 = grp('g1'); if (!g1.done) return lp(g1); if (G.turtle.state === 'sleep') { const f = s.fol.length < 12 && W.sleepers.filter(q => !q.gone && q.zone === 0 && q.x > 1600).sort((a, b) => U.dist(a.x, a.y, s.head.x, s.head.y) - U.dist(b.x, b.y, s.head.x, s.head.y))[0]; return f || { x: G.turtle.hx, y: G.turtle.hy - 420 }; } return { x: 3150, y: 2800 }; }
      if (z === 1) { const g3 = grp('g3'), fl = grp('flower'); if (!g3.done) return lp(g3); if (!fl.done) return { x: fl.cx, y: fl.cy }; if (G.nautilus.state === 'sleep') return { x: 2480, y: 5080 }; return { x: 2400, y: 5980 }; }
      if (z === 2) { const ar = grp('arrow'); if (!ar.done) return { x: ar.cx, y: ar.cy }; if (G.ribbon.state === 'sleep') return lp(G.ribbon.group); if (G.ribbon.state === 'wait' || G.ribbon.state === 'go') return { x: 2300, y: 8800 }; return { x: 1100, y: 10480 }; }
      const W4 = G.whale; let b = null, d = 1e9; for (const p of W4.parts.concat(W4.round)) if (!p.done && !p.locked) { const l = lp(p); if (l) { const q = U.dist(l.x, l.y, s.head.x, s.head.y); if (q < d) { d = q; b = l; } } } return b || (W4.state === 'sleep' ? W4.group.lamps[0] : null);
    }

    /* ---------- 毎フレーム ---------- */
    update(dt) {
      this.t += dt; const s = this.s, V = this.V, h = s.head, P = s.preview, play = s.mode === 'play' && this.live;
      document.body.classList.toggle('cinema', !!s.finale);
      // 話しことば
      if (this.talkT > 0) { this.talkT -= dt; if (this.talkT <= 0) $('talk').classList.remove('on'); } else if (this.talkQ.length && (this.talkGap = (this.talkGap || 0) - dt) <= 0 && !(this.chapT > 0) && (this.talkQ[0][2] || (!(this.chainT > .5) && !(this.last.hint && this.step > 1)) || (this.held += dt) > (this.tip ? 7 : this.last.hint ? 4.5 : 3))) { this.held = 0; let q = this.talkQ.shift(); while (this.talkQ.length && q[3] < this.t) q = this.talkQ.shift(); this.cur = q; $('talk').textContent = q[0]; $('talk').classList.add('on'); this.tr = this.box($('talk')); this.talkT = q[1]; this.talkGap = .7; }
      if (this.cp > .004) { this.cp *= Math.exp(-9 * dt); $('chain').firstElementChild.style.transform = 'scale(' + (1 + .32 * this.cp).toFixed(3) + ')'; }
      if (this.chainT > 0) { this.chainT -= dt; if (this.chainT <= 0) $('chain').classList.remove('on'); }
      if (this.plateIn) { this.plateIn.t -= dt; if (this.plateIn.t <= 0) { this.plate(this.plateIn.g); this.plateIn = null; } } if (this.extraIn && (this.extraIn.t -= dt) <= 0) { this.cap(null, this.extraIn.x); this.extraIn = null; } if (this.chapT > 0 && (this.chapT -= dt) <= 0) $('chap').classList.remove('on'); for (const c of this.capL) if ((c.t -= dt) < .5) c.d.classList.add('off'); while (this.capL.length && this.capL[0].t <= 0) this.capL.shift().d.remove(); if (this.plateT > 0) { this.plateT -= dt; if (this.plateT <= 0) $('plate').classList.remove('on'); }
      if (!play) { $('reach').classList.remove('on'); $('arrow').classList.remove('on'); $('hint').classList.remove('on'); return; }
      this.hint(dt);
      // 手元の数：いま灯すと、あたらしく灯るいのちの数
      const el = $('reach'), n = P.show || 0, Q = P.grp, rdy = !!Q && Q.on === Q.all; this.set(el, 'on', n > 0 || !!Q); this.set(el, 'mon', !!Q); this.set(el, 'ready', rdy); if (this.missT > 0) this.missT -= dt; if (this.lostT > 0 && (this.lostT -= dt) <= 0) $('cFish').classList.remove('lost'); if (Q) { let bn = 0; for (const l of Q.g.lamps) if (l.litUntil > s.t) bn++; this.set($('rlamp'), 'text', (Q.on > bn ? '밝히면 ' : '') + Q.on + '／' + Q.all + (this.missT > 0 && this.missG === Q.g && Q.on <= bn && !rdy ? ' ' + YZ.kazu(Q.all - Q.on) + ' 남음' : '')); } /* 「灯せば」＝いま灯したときの数。つかないときは、いま燃えている数 */ if (rdy && !this.wasReady && h.cool <= 0) this.snd.ready(); this.wasReady = rdy && h.cool <= 0;
      { const p = V.toScreen(h.x, h.y), R = this.rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16; this.set($('caps'), 'dim', p.x < R * 21);
        // 字幕が、ともしや めあての灯に かぶるときは、薄くして見えるようにする
        const c = V.cv.clientWidth / 2, F = V.frm, G = F && F.k > .5 && F.id && F.id.lamps && !F.id.done ? F.id.lamps : [], hid = B => !!B && [[p, 34]].concat(G.map(l => [V.toScreen(l.x, l.y), 14])).some(([q, m]) => Math.abs(q.x - c) < B.w + m && q.y > B.t - m && q.y < B.b + m); this.set($('talk'), 'dim', this.talkT > 0 && hid(this.tr)); this.set($('hint'), 'dim', !!this.last.hint && hid(this.hr)); this.set($('chap'), 'dim', this.chapT > 0 && Math.abs(p.x - c) < R * 15 && p.y > R * 3 && p.y < R * 19); this.set($('plate'), 'dim', !!Q || p.x > V.cv.clientWidth - R * 15); }
      if (n > 0 || Q) { const p = V.toScreen(V.lan.x, V.lan.y), R = this.rem, cw = V.cv.clientWidth, sd = h.face > 0 ? 34 : -34, fx = p.x + sd < 3.4 * R ? Math.max(34, 3.4 * R - p.x) : p.x + sd > cw - 3.4 * R ? Math.min(-34, cw - 3.4 * R - p.x) : sd, X = Math.abs(p.x + fx - cw / 2), y0 = p.y - 26 - 2.5 * R, y1 = p.y - 26 + 1.9 * R, side = 5.4 * R; let sh = 0; // 上の文・ひと続きの数・海の題字に重なる所では、その下まで ずらす
        for (const B of [this.chainT > 0 && (this.cr || (this.cr = this.box($('chain')))), this.talkT > 0 && this.tr, this.chapT > 0 && (this.kr || (this.kr = this.box($('chap'))))]) if (B && X < B.w + side && y0 + sh < B.b && y1 + sh > B.t) sh = B.b + 6 - y0;
        this.rsh = YZ.U.damp(this.rsh || 0, sh, 9, dt); el.style.transform = 'translate(' + (p.x + fx).toFixed(1) + 'px,' + (p.y - 26 + this.rsh).toFixed(1) + 'px)'; this.set(el.firstElementChild, 'text', n ? '+' + n : ''); { const k = YZ.gemsFor(n), T = YZ.TUNE, r = $('rpips'), nx = n > 0 && T.crystalAt + k * T.crystalStep - n <= 3; this.pips(r, k + (nx ? 1 : 0)); if (this.last.nx !== k + (nx ? .5 : 0)) { this.last.nx = k + (nx ? .5 : 0); for (const i of r.children) i.className = ''; if (nx) r.lastElementChild.className = 'next'; } } this.set(el, 'big', n >= YZ.TUNE.crystalAt); this.set(el, 'wait', h.cool > .1); }
      if (n > this.reachN && h.cool <= 0) this.snd.knot(n); this.reachN = n;
      { const N = { fish: 0, jelly: 0, squid: 0 }; for (const f of s.fol) N[f.type]++; this.set($('cFish').lastElementChild, 'text', '' + N.fish); for (const [id, k] of [['cJel', 'jelly'], ['cSqu', 'squid']]) { this.set($(id), 'has', N[k] > 0); this.set($(id).lastElementChild, 'text', '' + N[k]); } } this.set($('cCry').querySelector('b'), 'text', '' + s.gems); if (s.fol.length > (this.fn || 0)) this.pop('cFish'); this.fn = s.fol.length;
      if ((this.pt = (this.pt || 0) - dt) <= 0) { this.pt = .3; const z = Math.max(0, s.zone), L = this.zoneNodes[z]; let a = 0; for (const m of L) if (m.lit) a++; const p = $('place'); p.querySelector('.bar i').style.width = (a / L.length * 100).toFixed(1) + '%'; const tx = '불 ' + a + ' ／ ' + L.length; if (this.last.ct !== tx) { this.last.ct = tx; p.querySelector('.ct').textContent = tx; } this.glow = a / L.length; const all = a === L.length; if (this.full[z] === undefined) this.full[z] = all; else if (all && !this.full[z]) { this.full[z] = true; this.talk(YZ.ZONES[z].name + '의 불빛이 모두 돌아왔다', 4.6); this.snd.all(); V.zoneFull(z, h.x, h.y); } p.classList.toggle('full', all);
        const G = YZ.TUNE.grow, c = s.gems, q = G.findIndex(v => c < v), t = q < 0 ? '' : '／' + G[q]; this.set($('cNext'), 'text', t); }
      // 道しるべ
      this.stall += dt; const A = $('arrow'); let on = false; if (this.door && ((this.door.t -= dt) <= 0 || U.dist(this.door.x, this.door.y, h.x, h.y) < 260)) this.door = null; if ((this.door || this.stall > (s.ended || !(s.G.whale.round.done || s.G.whale.round.locked) ? 9 : 22)) && !s.ride) { const g = this.door || this.goal(); if (g) { const p = V.toScreen(g.x, g.y), w = V.cv.clientWidth, hh = V.cv.clientHeight, m = 74; if (p.x < m || p.x > w - m || p.y < m || p.y > hh - m) { on = true; const a = Math.atan2(p.y - hh / 2, p.x - w / 2), k = Math.min((w / 2 - m) / Math.max(1e-3, Math.abs(Math.cos(a))), (hh / 2 - m) / Math.max(1e-3, Math.abs(Math.sin(a)))); A.style.transform = 'translate(' + (w / 2 + Math.cos(a) * k).toFixed(1) + 'px,' + (hh / 2 + Math.sin(a) * k).toFixed(1) + 'px) rotate(' + (a + Math.PI / 2).toFixed(3) + 'rad)'; } } } this.set(A, 'on', on);
    }
    record() {
      const s = this.s, p = s.progress(), c = this.book.sim ? this.book.count() : (this.book.sim = s, this.book.count()), m = Math.floor(s.playTime / 60), q = Math.floor(s.playTime % 60), D = [['밝힌 목숨', p.lit + '<small> ／ ' + p.all + '</small>'], ['도감', c.a + '<small> ／ ' + c.b + '</small>'], ['결정', s.gems + ''], ['가장 긴 이어진 불빛', s.best + ''], ['여행 시간', m + '<small>분</small>' + (q < 10 ? '0' : '') + q + '<small>초</small>']];
      document.querySelector('#end .ln').textContent = p.lit === p.all ? '바다의 불빛이 모두 돌아왔다' : '토모시가 밝힌 바다의 성도'; document.querySelector('#end dl').innerHTML = D.map(d => '<div><dt>' + d[0] + '</dt><dd>' + d[1] + '</dd></div>').join('');
      document.querySelector('#end .wish').textContent = p.lit === p.all ? '성도 한가운데에, 토모시의 별자리가 떠올랐다' : '남은 불빛이 모두 돌아오면, 성도에 별자리가 하나 더 떠오른다';
      // 四つの海の のこりの灯。押すと、その海へもどる
      $('seas').innerHTML = '<span>바다를 골라 돌아간다</span>' + YZ.ZONES.map((Z, z) => { const g = s.progress(z), n = g.all - g.lit; return '<button type="button" data-z="' + z + '"' + (n ? '' : ' class="full"') + '><b>' + Z.name + '</b><small>' + (n ? '남은 ' + n : '가득 참') + '</small></button>'; }).join('');
    }
  }
  YZ.UI = UI;
})(typeof window !== 'undefined' ? window : globalThis);
