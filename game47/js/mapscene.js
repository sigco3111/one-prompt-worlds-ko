/* 家系樹 ― 荒野の旅の場面 */
(function (root) {
  'use strict';
  const KJ = root.KJ;
  const U = KJ.U, D = KJ.D, E = KJ.E, A = KJ.A, W = KJ.W, UI = KJ.UI, AU = KJ.AU;
  const M = E.M;
  const SC = KJ.SC = KJ.SC || {};
  const MS = SC.map = {};
  const TAU = Math.PI * 2;
  const FX = W.FX;

  let side = null;
  let hover = -1, preview = null;
  let anim = null, queue = [], waitModal = false, returning = false;
  let fading = [];
  let safe = null, needArr = null;
  let token = null, face = 1;
  let once = {}; // この旅で一度だけ出すもの
  let growAnim = {};
  let endTimer = null;
  let afterAnim = [];

  const G = () => KJ.G;
  const S = () => KJ.G.S;

  // =========================================================================
  MS.enter = function (arg) {
    const s = S();
    W.layout(250, 4, 1026, 712);
    W.setScale(G().pr);
    W.dirty = true; W.fogDirty = true;
    FX.clear(); UI.clearBubbles();
    hover = -1; preview = null; anim = null; queue = []; waitModal = false; returning = false; mq = [];
    fading = []; once = {}; growAnim = {}; afterAnim = []; endTimer = null;
    token = W.center(s.exp.pos);
    cur = { p: token, hop: 0, alpha: 1 };
    buildSide();
    computeSafe();
    renderSide();
    AU.setMood('map');
    // 出発の演出
    const ev = (arg && arg.events) || [];
    handleEvents(ev, true);
    setTimeout(() => {
      if (!S() || !S().exp) return;
      const m = S().exp.members;
      const k = S().kids[m[0]];
      if (k) UI.say(() => partyHead(0), pickLine(D.LINES.depart, k), { key: 'p0' });
      firstHints();
    }, 450);
    if (arg && arg.changes && arg.changes.length) {
      setTimeout(() => UI.toast("<b>지난 여행과 달라진 점</b><br>" + arg.changes.join('<br>'), { ms: 5200, cls: 'changes' }), 900);
    }
  };
  MS.exit = function () {
    UI.hideTip();
    if (endTimer) { clearTimeout(endTimer); endTimer = null; }
  };

  function firstHints() {
    const s = S();
    if (s.journeyNo === 1) {
      UI.hint('map1', "<b>황야 여행</b><br>옆 칸을 클릭하면 한 걸음 나아갑니다. 먼 칸을 클릭하면 거기까지 걸어갑니다.<br>걸음마다 <b>물</b>을 씁니다. 초록 땅에서는 물을 쓰지 않습니다.<br>점선 안쪽에서는 아직 언덕으로 돌아갈 수 있습니다.", { x: 430, y: 150, w: 340 });
    }
  }

  function pickLine(tbl, k) {
    const arr = tbl[k.pers] || tbl.nonbiri;
    return arr[Math.floor(Math.random() * arr.length)];
  }

  // ---- 帰れる範囲 -------------------------------------------------------------
  function computeSafe() {
    const s = S(), ex = s.exp;
    if (!ex) return;
    const ab = E.abilities(s, ex.members);
    needArr = E.needMap(s, ab, ex.cap, ex.used);
    const n = M.cells.length;
    const fw = new Float64Array(n).fill(Infinity);
    const done = new Uint8Array(n);
    fw[ex.pos] = 0;
    for (;;) {
      let h = -1, bv = Infinity;
      for (let i = 0; i < n; i++) if (!done[i] && fw[i] < bv) { bv = fw[i]; h = i; }
      if (h < 0) break;
      done[h] = 1;
      if (h === M.home && h !== ex.pos) continue;
      for (const m of E.moves(s, h, ab, true)) {
        const v = fw[h] + m.cost;
        if (v < fw[m.to]) fw[m.to] = v;
      }
    }
    safe = new Int8Array(n);
    for (let i = 0; i < n; i++) {
      if (fw[i] === Infinity || fw[i] > ex.water) { safe[i] = 0; continue; }
      safe[i] = ex.water - fw[i] >= needArr[i] ? 1 : -1;
    }
    safe[M.home] = 1;
  }

  // =========================================================================
  //  左の帳面
  // =========================================================================
  function buildSide() {
    const ui = G().ui;
    ui.innerHTML = '';
    side = UI.el('div', 'side');
    side.innerHTML = `
      <div class="side-gen" id="sg-gen"></div>
      <div class="water" id="sg-water"></div>
      <div class="party" id="sg-party"></div>
      <div class="carry" id="sg-carry"></div>
      <div class="goal" id="sg-goal"></div>
      <div class="actions" id="sg-actions"></div>
      <div class="tools" id="sg-tools"></div>`;
    ui.appendChild(side);
    const tools = side.querySelector('#sg-tools');
    tools.appendChild(UI.btn(UI.icon('tree', 18) + "가계 기록", 'small', () => UI.book(S())));
    tools.appendChild(G().muteButton());
    tools.appendChild(UI.btn('≡', 'small', () => G().menu(), { title: "메뉴" }));
  }

  function renderSide() {
    const s = S(), ex = s.exp;
    if (!ex || !side) return;
    side.querySelector('#sg-gen').innerHTML = `<span class="g-n">제${s.gen}세대의 여행</span><span class="g-sub">${s.journeyNo}번째 여행 · ${ex.steps}걸음</span>`;
    renderWater();
    // 仲間
    const party = side.querySelector('#sg-party');
    party.innerHTML = '';
    for (const id of ex.start) {
      const k = s.kids[id];
      const rooted = ex.members.indexOf(id) < 0;
      const c = UI.kidCard(s, k, {
        size: 50, asKid: !rooted, cls: rooted ? 'rooted' : '',
        sub: rooted ? "뿌리내림" : '',
        extra: rooted ? '' : `<div class="kcap">${UI.icon('water', 14)}×${E.kidCap(k)}</div>`,
        onClick: (kk) => UI.showKid(s, kk),
      });
      party.appendChild(c);
    }
    // 持ち物
    const c = ex.carry;
    let ch = `<div class="sec-t">가져가는 물건</div><div class="carry-row"><span class="cdrop">${UI.icon('drop', 20)}물방울 <b>${c.drops}</b></span>`;
    for (const t of c.seeds) ch += `<span class="cseed" title="옛 ${UI.traitName(t)} 씨앗">${UI.icon('seed', 20)}${UI.icon(t, 16)}</span>`;
    for (const t of c.keeps) ch += `<span class="ckeep" title="${UI.esc(s.kids[t].name)}의 유품 열매">${UI.icon('keep', 20)}</span>`;
    ch += '</div>';
    const bonus = ex.start.length === 3 && ex.members.length === 3;
    ch += `<div class="carry-note">물방울 1개로 열매에서 아이 한 명이 태어납니다.${bonus ? " 세 아이가 함께 돌아오면 <b>+1</b>." : ''}</div>`;
    side.querySelector('#sg-carry').innerHTML = ch;
    renderGoal();
    renderActions();
  }

  function renderWater(spend, gain, bad) {
    const s = S(), ex = s.exp;
    if (!ex || !side) return;
    const need = needArr ? needArr[ex.pos] : 0;
    const el = side.querySelector('#sg-water');
    let segs = '';
    for (let i = 0; i < ex.cap; i++) {
      let cls = i < ex.water ? 'full' : 'empty';
      if (spend && i < ex.water && i >= ex.water - spend) cls += ' spend';
      if (i < need) cls += ' need';
      segs += `<i class="seg ${cls}"></i>`;
    }
    const needTxt = need === Infinity ? "<span class=\"warn\">돌아갈 길이 없습니다</span>" : need === 0 ? "<span class=\"ok\">언덕 바로 옆입니다</span>" : `귀환에 필요한 물 <b>${need}</b>`;
    let prev = '';
    if (spend !== undefined && spend !== null) {
      prev = `<div class="w-prev ${bad ? 'bad' : ''}">${spend ? '−' + spend : '±0'}${gain ? " +" + gain : ''}</div>`;
    }
    el.innerHTML = `<div class="w-top"><span>${UI.icon('water', 18)}물</span><span class="w-num"><b>${ex.water}</b> / ${ex.cap}</span>${prev}</div>
      <div class="segs">${segs}</div><div class="w-need">${needTxt}</div>`;
  }

  function renderGoal() {
    const s = S(), ex = s.exp;
    const ab = E.abilities(s, ex.members);
    const known = UI.knownCombos(s);
    let h = "<div class=\"sec-t\">목적지</div>";
    h += `<div class="gl">${UI.icon('spring', 16)}북쪽 끝의 샘${s.tablets.indexOf(1) >= 0 ? "<span class=\"gsub\">샘뿌리 아이 필요</span>" : ''}</div>`;
    const glints = E.seedGlints(s).length;
    if (glints) h += `<div class="gl">${UI.icon('seed', 16)}안개 너머 빛나는 씨앗 ×${glints}</div>`;
    const BN = { cliff: "절벽", thorn: "가시덤불", chasm: "갈라진 틈", dark: "어두운 동굴", rift: "큰 협곡", shaft: "수직 동굴", dspring: "마른 샘" };
    const rows = [];
    for (const b of s.blocks) {
      if (b === 'spring') continue;
      const can = E.canHandle(s, b, ab);
      const need = E.BLOCK_NEED[b];
      const kn = D.TRAITS[need] || known[need];
      rows.push(`<div class="gl ${can ? 'can' : 'cant'}">${UI.icon(kn ? need : 'seed', 16)}${BN[b]}<span class="gsub">${can ? "지금 동료들로 건널 수 있음" : kn ? UI.traitName(need) + " 특징을 가진 아이 필요" : "아직 건너는 법을 모름"}</span></div>`);
    }
    h += rows.slice(0, 5).join('');
    side.querySelector('#sg-goal').innerHTML = h;
  }

  function renderActions() {
    const s = S(), ex = s.exp;
    const box = side.querySelector('#sg-actions');
    box.innerHTML = '';
    if (!ex) return;
    const need = needArr ? needArr[ex.pos] : Infinity;
    const atHome = ex.pos === M.home;
    const canRet = need !== Infinity && need <= ex.water && !atHome;
    const busy = !!anim || queue.length > 0;
    const ret = UI.btn(atHome ? `${UI.icon('home', 18)}언덕으로 돌아가기<small>아직 막 출발했음</small>` : canRet ? `${UI.icon('home', 18)}언덕으로 돌아가기<small>물 ${need}</small>` : (need === Infinity ? `${UI.icon('home', 18)}돌아갈 수 없음<small>길이 없음 (건널 수 없는 장소)</small>` : `${UI.icon('home', 18)}돌아갈 수 없음<small>물 ${need - ex.water} 부족</small>`),
      'big home' + (canRet && !busy ? '' : ' off'), () => startReturn(), {
        onOff: () => {
          if (atHome) UI.toast("황야의 칸을 클릭해 여행을 시작하세요.");
          else if (!canRet) UI.toast(cantText(need), { cls: 'warn', ms: 5200 });
        },
      });
    box.appendChild(ret);
    if (E.canRevive(s)) {
      box.appendChild(UI.btn(`${UI.icon('spring', 18)}샘에 뿌리내리기…`, 'big spring', () => reviveDialog()));
    }
    const rootB = UI.btn(`${UI.icon('tree', 18)}뿌리내리기…`, 'root' + (E.canRoot(s) && !busy ? '' : ' off'), () => rootDialog(), {
      onOff: () => { if (ex.pos === M.home) UI.toast("언덕 위에서는 뿌리내릴 수 없습니다."); },
    });
    box.appendChild(rootB);
    const ab = E.abilities(s, ex.members);
    // 縦穴の口・底に立っているとき：つるでくだる／のぼる
    const shm = E.moves(s, ex.pos, ab, true).find((m) => m.kind === 'shaft');
    if (shm) {
      const pair = M.shaft[ex.pos].pair;
      const top = E.idOf(D.SHAFTS[pair][0][0], D.SHAFTS[pair][0][1]);
      const label = ex.pos === top ? "수직 동굴 내려가기" : "수직 동굴 오르기";
      box.appendChild(UI.btn(`${UI.icon('vine', 18)}${label}<small>물 ${shm.cost}</small>`, 'pulse' + (!busy && ex.water >= shm.cost ? '' : ' off'), () => {
        if (anim || queue.length) return;
        queue = [shm];
        nextStep();
      }, { onOff: () => UI.toast("물이 부족합니다.") }));
    }
    // 動けない
    const any = E.moves(s, ex.pos, ab, true).some((m) => m.cost <= ex.water);
    if (!any && !canRet) {
      rootB.classList.add('pulse');
      if (!once.stuck) { once.stuck = 1; UI.toast("한 걸음도 더 갈 수 없습니다. 아이 하나가 뿌리내리면 물을 물려줄 수 있습니다.", { cls: 'warn', ms: 5000 }); }
    }
  }

  // =========================================================================
  //  入力
  // =========================================================================
  MS.mousemove = function (x, y) {
    if (UI.anyModal()) { UI.hideTip(); return; }
    const id = W.pick(x, y);
    if (id !== hover) {
      hover = id;
      computePreview();
      if (preview) renderWater(preview.spend, preview.gain, !preview.ok); else renderWater();
    }
    if (hover >= 0) UI.tip(x, y, tipHTML(hover)); else UI.hideTip();
  };
  MS.mouseleave = function () { hover = -1; preview = null; UI.hideTip(); renderWater(); };

  MS.click = function (x, y) {
    const s = S();
    if (!s.exp || UI.anyModal()) return;
    const id = W.pick(x, y);
    if (anim || queue.length) {
      // 歩いている途中のクリック：いまの一歩のあと、行き先を変える
      queue = []; returning = false;
      redirect = id >= 0 && id !== s.exp.pos ? id : -1;
      return;
    }
    if (id < 0) return;
    goTo(id);
  };
  let redirect = -1;
  function goTo(id) {
    const s = S();
    if (!s.exp) return;
    if (id === s.exp.pos) {
      const tr = E.treesAt(s, id);
      if (tr.length) UI.showKid(s, tr[0]);
      return;
    }
    if (id === M.home) { startReturn(); return; }
    const cc = M.cells[id];
    if ((cc.ch === '~' || cc.ch === '=') && s.map.rev[id] && chasmClick(id)) return;
    computePreviewFor(id);
    const pv = previewFor;
    if (!pv || !pv.path) {
      AU.sfx('deny');
      const why = blockedWhy(id);
      if (why) UI.say(() => partyHead(0), why, { key: 'p0' });
      return;
    }
    if (pv.fail >= 0 && pv.fail === 0) { AU.sfx('deny'); UI.toast("물이 부족합니다."); return; }
    queue = pv.path.slice(0, pv.fail >= 0 ? pv.fail : pv.path.length);
    UI.hintDone('map1');
    nextStep();
  }
  // 裂け目・大裂け目そのものをクリックしたとき：向こう岸へ飛べる道があればそこへ、なければ、ふちまで歩く
  function chasmClick(id) {
    const s = S(), ex = s.exp;
    const ab = E.abilities(s, ex.members);
    const cell = M.cells[id];
    if (!E.canHandle(s, cell.ch === '~' ? 'chasm' : 'rift', ab)) return false;
    const costOf = (p) => p.reduce((n, x) => n + x.cost, 0);
    let best = -1, bc = Infinity;
    for (const c of M.cells) {
      if (!s.map.rev[c.id] || U.axDist(c.q, c.ar, cell.q, cell.ar) > 3) continue;
      for (const m of E.moves(s, c.id, ab, true)) {
        if ((m.kind !== 'jump' && m.kind !== 'fly') || !m.over || m.over.indexOf(id) < 0) continue;
        const p = c.id === ex.pos ? [] : E.findPath(s, ex.pos, c.id, ab);
        if (!p || p.some((x) => x.to === m.to)) continue;
        const v = costOf(p) + m.cost;
        if (v < bc) { bc = v; best = m.to; }
      }
    }
    if (best >= 0) { goTo(best); return true; }
    let edge = -1, ec = Infinity;
    for (const n of cell.nb) {
      if (n < 0 || !s.map.rev[n] || !E.canEnter(s, n, ab)) continue;
      const p = n === ex.pos ? [] : E.findPath(s, ex.pos, n, ab);
      if (!p) continue;
      if (costOf(p) < ec) { ec = costOf(p); edge = n; }
    }
    if (edge < 0) return false;
    if (edge === ex.pos) { UI.say(() => partyHead(0), "안개 때문에 건너편이 보이지 않습니다. 가장자리를 따라 조금 걸어 보세요.", { key: 'p0' }); return true; }
    UI.say(() => partyHead(0), "가장자리까지 가세요. 건너편이 보이면 그쪽 칸을 클릭하세요!", { key: 'p0', life: 4.5 });
    goTo(edge);
    return true;
  }
  MS.key = function (e) {
    if (e.key === 'b' || e.key === 'B') UI.book(S());
    if (e.key === 'Escape') { if (UI.anyModal()) UI.topModal().close(); else { queue = []; } }
  };

  function blockedWhy(id) {
    const s = S();
    const cell = M.cells[id];
    if (!s.map.rev[id]) return "아직 안개 너머가 보이지 않습니다.";
    const kind = E.blockKind(s, id);
    if (cell.ch === 'M') return "산줄기는 넘을 수 없습니다.";
    if (kind && D.BLOCK_LINES[kind]) {
      const ab = E.abilities(s, s.exp.members);
      if (!E.canHandle(s, kind, ab)) return D.BLOCK_LINES[kind];
    }
    return "그곳까지 갈 길이 없습니다.";
  }

  let previewFor = null;
  function computePreviewFor(id) {
    const s = S(), ex = s.exp;
    previewFor = null;
    if (!ex || id < 0 || !s.map.rev[id] || id === ex.pos) return null;
    const ab = E.abilities(s, ex.members);
    if (!E.canEnter(s, id, ab) && id !== M.home) return null;
    const path = E.findPath(s, ex.pos, id, ab);
    if (!path) { previewFor = { path: null }; return previewFor; }
    const sim = E.simulate(s, path);
    let spent = 0, gain = 0;
    for (const st of sim.steps) { spent += st.cost; gain += st.gain; }
    let needAfter = 0;
    if (sim.fail < 0 && id !== M.home) {
      const nm = E.needMap(s, ab, ex.cap, sim.used);
      needAfter = nm[id];
    }
    const ok = sim.fail < 0 && (id === M.home || sim.water >= needAfter);
    previewFor = { id, path, sim, fail: sim.fail, spend: Math.min(ex.water, spent), gain, water: sim.water, needAfter, ok };
    return previewFor;
  }
  function computePreview() {
    preview = hover >= 0 ? computePreviewFor(hover) : null;
    if (preview && !preview.path) preview = null;
  }

  function tipHTML(id) {
    const s = S(), ex = s.exp;
    const cell = M.cells[id];
    if (!s.map.rev[id]) {
      const gl = E.seedGlints(s).find((g) => g.id === id);
      if (gl) return "<b>안개 너머</b><br>무언가 빛납니다. 옛 씨앗일까요?";
      if (id === M.spring) return "<b>샘의 근원</b><br>북쪽 끝. 일족이 향하는 곳입니다.";
      return "<b>안개 너머</b><br>가까이 가면 보입니다.";
    }
    const ab = ex ? E.abilities(s, ex.members) : {};
    let h = `<b>${cell.t.name}</b>`;
    if (cell.ch === 'M') return h + "<br>건널 수 없습니다.";
    if (id === M.home) return h + "<br>일족이 사는 언덕. 돌아오면 여행이 끝나고 돌아온 아이는 나무가 됩니다.";
    const green = E.isGreen(s, id);
    if (!E.canEnter(s, id, ab)) {
      const kind = E.blockKind(s, id);
      const need = cell.t.need || (cell.ch === '~' ? 'fluff' : cell.ch === '=' ? 'firefly' : null);
      const jumpable = cell.ch === '~' || cell.ch === '=';
      if (jumpable && ex && E.canHandle(s, cell.ch === '~' ? 'chasm' : 'rift', ab)) h += `<br><span class="ok">${UI.icon(need, 14)}${UI.traitName(need)}로 건널 수 있음<br>클릭해 건너편으로</span>`;
      else if (need) h += `<br><span class="warn">${UI.icon(need, 14)}${UI.traitName(need)} 특징이 있으면 ${jumpable ? "뛰어넘을 수 있음" : "지나갈 수 있음"}</span>`;
      else if (kind && D.BLOCK_LINES[kind]) h += '<br>' + D.BLOCK_LINES[kind];
    } else {
      const c = E.stepCost(s, id, ab);
      h += ` <span class="cost">한 걸음에 물 ${c}</span>`;
      if (green) h += "<br><span class=\"ok\">초록 땅: 물을 쓰지 않음</span>";
      else if (cell.t.rootFree) h += `<br>${ab.root ? "<span class=\"ok\">긴 뿌리로 물을 쓰지 않고 걸을 수 있음</span>" : "긴 뿌리 아이는 물을 쓰지 않음"}`;
      if (cell.ch === 'V') h += `<br>${(ab.vine || s.map.vines[M.shaft[id].pair]) ? "<span class=\"ok\">수직 동굴로 내려가 건너갈 수 있음 (물 2)</span>" : "깊은 수직 동굴. 빛을 내고 덩굴을 타는 아이가 있다면…"}`;
      if (cell.ch === 'U' && !s.map.opened[id]) h += `<br>${ab.spring ? "<span class=\"ok\">샘뿌리로 열 수 있음</span>" : "마른 샘. 샘뿌리 아이는 열 수 있음"}`;
      if (E.isOasis(s, id)) h += "<br><span class=\"ok\">물가: 몇 번이고 물을 가득 채울 수 있음</span>";
    }
    for (const oi of cell.objs) {
      if (s.map.taken[oi]) continue;
      const o = D.OBJECTS[oi];
      if (o[2] === 'drop') h += `<br>${UI.icon('drop', 14)}물방울 ×${o[3]}`;
      if (o[2] === 'seed') h += `<br>${UI.icon('seed', 14)}옛 「${UI.traitName(o[3])}」 씨앗`;
      if (o[2] === 'tablet') h += `<br>${UI.icon('tablet', 14)}옛 비석`;
    }
    if (s.map.stash[id]) h += `<br>${UI.icon('drop', 14)}쓰러진 동료의 짐 (물방울 ×${s.map.stash[id].drops})`;
    for (const t of E.treesAt(s, id)) {
      const used = ex && ex.used['t' + t.id];
      const rel = ex ? ex.members.map((m) => E.kin(s, m, t.id)).find(Boolean) : null;
      h += `<br>${UI.icon('tree', 14)}<b>${UI.esc(t.name)}</b>의 나무${rel ? " (" + rel + ")" : ''}: ${used ? "이번 여행에서 이미 쉼" : "쉬면 물 +" + E.treeGain(s, t)}`;
      if (!t.keepTaken && E.treeAge(s, t) >= 1) h += ` · ${UI.icon('keep', 14)}유품 열매`;
    }
    const pv = previewFor && previewFor.id === id ? previewFor : null;
    if (pv && pv.path && ex) {
      if (pv.fail >= 0) h += `<div class="tline bad">물이 부족해 닿을 수 없음</div>`;
      else if (id === M.home) h += `<div class="tline ok">언덕으로 돌아가기: 물 ${pv.spend}</div>`;
      else {
        h += `<div class="tline ${pv.ok ? 'ok' : 'bad'}">여기까지 물 ${pv.spend}${pv.gain ? " (+" + pv.gain + " 회복)" : ''} → 남은 물 ${pv.water}<br>`;
        h += pv.ok ? `귀환에 필요한 물 ${pv.needAfter}: 아직 돌아갈 수 있음` : (pv.needAfter === Infinity ? "돌아갈 길이 없음" : `귀환에 필요한 물 ${pv.needAfter}: <b>돌아갈 수 없게 됨</b>`);
        h += '</div>';
      }
    }
    return h;
  }

  // =========================================================================
  //  歩く
  // =========================================================================
  function nextStep() {
    const s = S(), ex = s.exp;
    if (!ex || anim || waitModal) return;
    if (!queue.length) { returning = false; renderSide(); return; }
    const mv = queue.shift();
    const v = E.validMove(s, mv.to, mv.kind);
    if (!v || v.cost > ex.water) { queue = []; returning = false; AU.sfx('deny'); renderSide(); return; }
    const from = ex.pos;
    const ev = E.doMove(s, v);
    if (ev[0] && (ev[0].type === 'invalid' || ev[0].type === 'nowater')) { queue = []; AU.sfx('deny'); return; }
    const a = W.center(from), b = W.center(v.to);
    if (b.x !== a.x) face = b.x > a.x ? 1 : -1;
    const dur = v.kind === 'walk' ? (queue.length ? 0.16 : 0.2) : v.kind === 'shaft' ? 0.7 : v.kind === 'fly' ? 0.7 : 0.5;
    anim = { from: a, to: b, t: 0, dur, kind: v.kind, ev };
    if (v.kind === 'walk') AU.sfx(v.cost >= 2 ? 'stepHard' : 'step');
    else if (v.kind === 'shaft') AU.sfx('abil');
    else AU.sfx('jump');
    renderSide();
  }

  function finishAnim() {
    const a = anim;
    anim = null;
    token = { x: a.to.x, y: a.to.y };
    handleEvents(a.ev.slice(1), false);
    const s = S();
    if (!s.exp) return;
    computeSafe();
    computePreview();
    renderSide();
    checkWater();
    if (redirect >= 0 && !waitModal && !queue.length) {
      const id = redirect; redirect = -1;
      if (id === M.home) startReturn(); else goTo(id);
      return;
    }
    if (!waitModal) nextStep();
  }

  function checkWater() {
    const s = S(), ex = s.exp;
    if (!ex || !needArr) return;
    const need = needArr[ex.pos];
    if (need !== Infinity && ex.water - need <= 1 && ex.pos !== M.home) {
      if (!once.low) {
        once.low = 1;
        const i = Math.floor(Math.random() * ex.members.length);
        UI.say(() => partyHead(i), pickLine(D.LINES.low, s.kids[ex.members[i]]), { key: 'p' + i });
        AU.sfx('low');
        if (s.journeyNo <= 2) UI.hint('low', "<b>물이 얼마 없습니다</b><br>왼쪽의 「귀환에 필요한 물」은 언덕까지 돌아가려면 필요한 양입니다.<br>그보다 적어지면 귀환할 수 없습니다.", { x: 262, y: 70, arrow: 'left', w: 300 });
      }
    } else if (need !== Infinity && ex.water - need >= 3) once.low = 0;
    if (need === Infinity || need > ex.water) {
      if (!once.cant) { once.cant = 1; UI.toast(cantText(need), { cls: 'warn', ms: 5600 }); }
    } else once.cant = 0;
  }

  // 帰れない理由（水か、道か）
  function cantText(need) {
    if (need === Infinity) return "이대로라면 언덕에 돌아갈 수 없습니다. <b>돌아갈 길 없음</b>: 지금 동료로는 건너지 못하는 곳이 귀환로를 막았습니다.";
    return "이대로라면 언덕에 돌아갈 수 없습니다. <b>물이 부족합니다</b>. 나무 그늘이나 물가에서 물을 채우거나, 아이가 뿌리내려 물을 물려줄 수 있습니다.";
  }
  function startReturn() {
    const s = S(), ex = s.exp;
    if (!ex || anim || queue.length) return;
    const need = needArr[ex.pos];
    if (need === Infinity || need > ex.water) { AU.sfx('deny'); UI.toast(cantText(need), { cls: 'warn' }); return; }
    const path = E.returnPath(s);
    if (!path) { AU.sfx('deny'); return; }
    queue = path; returning = true;
    nextStep();
  }

  // =========================================================================
  //  できごと
  // =========================================================================
  function memberPos(i) {
    const s = S(), ex = s.exp;
    const n = ex ? ex.members.length : 1;
    const off = n === 1 ? [[0, 0]] : n === 2 ? [[-8, 0], [8, 1]] : [[-11, 2], [11, 2], [0, -5]];
    const p = (cur && cur.p) || token || { x: 0, y: 0 };
    const o = off[Math.min(i, off.length - 1)] || [0, 0];
    return { x: p.x + o[0], y: p.y + 6 + o[1] };
  }
  function partyHead(i) {
    const p = memberPos(i || 0);
    return { x: p.x, y: p.y - 30 };
  }
  function kidIndex(id) {
    const ex = S().exp;
    return ex ? Math.max(0, ex.members.indexOf(id)) : 0;
  }
  function hexPos(id) { const p = W.center(id); return { x: p.x, y: p.y }; }

  function handleEvents(evs, initial) {
    const s = S();
    let stop = false;
    for (const e of evs) {
      switch (e.type) {
        case 'greener':
          W.dirty = true;
          setTimeout(() => UI.toast(`${UI.icon('tree', 18)}언덕에 나무가 늘어나 <b>초록 땅</b>이 넓어졌습니다. 초록 땅에서는 물을 쓰지 않습니다.`, { ms: 4200 }), 300);
          break;
        case 'reveal':
          for (const id of e.ids) fading.push({ id, t0: G().t });
          W.fogDirty = true;
          break;
        case 'discover': {
          const line = e.can ? D.CAN_LINES[e.kind] : D.BLOCK_LINES[e.kind];
          if (line) {
            const i = Math.floor(Math.random() * Math.max(1, s.exp ? s.exp.members.length : 1));
            UI.say(() => partyHead(i), line, { key: 'p' + i, life: 3.6 });
          }
          AU.sfx('discover');
          if (!initial) stop = true;
          break;
        }
        case 'abil': {
          const key = 'abil_' + e.abil;
          const p = hexPos(s.exp.pos);
          FX.burst(p.x, p.y - 10, 14, '#fff6b0', { kind: 'star', speed: 50, life: 0.9, g: -10 });
          if (!once[key]) {
            once[key] = 1;
            const lines = D.ABIL_LINES[e.abil === 'climb' ? 'climb' : e.abil];
            if (lines && e.kid) UI.say(() => partyHead(kidIndex(e.kid)), lines[Math.floor(Math.random() * lines.length)], { key: 'p' + kidIndex(e.kid) });
          }
          break;
        }
        case 'rootfree':
          if (!once.rootfree) { once.rootfree = 1; if (e.kid) UI.say(() => partyHead(kidIndex(e.kid)), D.ABIL_LINES.rootfree[0], { key: 'p' + kidIndex(e.kid) }); }
          break;
        case 'harsh':
          if (!once.harsh) { once.harsh = 1; UI.say(() => partyHead(0), D.ABIL_LINES.salt[0], { key: 'p0' }); }
          break;
        case 'refill': {
          const p = hexPos(e.at);
          FX.burst(p.x, p.y - 6, 18, '#7fd3f0', { speed: 70, life: 0.9 });
          FX.text(p.x, p.y - 26, "물을 가득 채웠다! +" + e.gain, '#bfefff');
          AU.sfx('refill');
          break;
        }
        case 'sip': {
          const p = hexPos(e.at);
          FX.text(p.x, p.y - 26, "한숨 돌리기 +" + e.gain, '#cdf3ff', { size: 13 });
          AU.sfx('refill');
          break;
        }
        case 'rest': {
          const p = hexPos(e.at);
          const t = s.kids[e.tree];
          FX.burst(p.x, p.y - 20, 16, '#9fe0a0', { kind: 'leaf', speed: 50, life: 1.1, g: 20 });
          FX.text(p.x, p.y - 34, t.name + "의 나무 그늘 · 물 +" + e.gain, '#d6ffd0');
          AU.sfx('refill');
          treeGreeting(t);
          break;
        }
        case 'visit': {
          if (!once['visit' + e.tree]) { once['visit' + e.tree] = 1; treeGreeting(s.kids[e.tree]); }
          break;
        }
        case 'keep': {
          const t = s.kids[e.tree];
          const p = hexPos(s.exp.pos);
          FX.burst(p.x, p.y - 30, 16, '#ffb38f', { speed: 60, life: 1 });
          FX.text(p.x, p.y - 44, "유품 열매", '#ffd6c4');
          UI.toast(`${UI.icon('keep', 20)}<b>${UI.esc(t.name)}</b>의 나무에 유품 열매가 맺혔다. 언덕에 가져가면 ${UI.esc(t.name)}의 모습을 이은 아이가 태어난다.`, { ms: 5200 });
          AU.sfx('seed');
          break;
        }
        case 'stash':
          UI.toast(`쓰러진 동료의 짐을 찾았다 (물방울 ×${e.drops}${e.seeds.length ? " · 옛 씨앗 " : ''})`, { ms: 4200 });
          AU.sfx('drop');
          break;
        case 'drop': {
          const p = hexPos(e.at);
          FX.burst(p.x, p.y - 10, 10 + e.n * 4, '#9fe4ff', { speed: 70, life: 0.8 });
          FX.text(p.x, p.y - 30, "물방울 +" + e.n, '#c8f2ff');
          AU.sfx('drop');
          once.drops = (once.drops || 0) + 1;
          if (once.drops <= 2 && e.kid) UI.say(() => partyHead(kidIndex(e.kid)), pickLine(D.LINES.drop, s.kids[e.kid]), { key: 'p' + kidIndex(e.kid) });
          break;
        }
        case 'seed':
          stop = true;
          showSeed(e);
          break;
        case 'tablet':
          stop = true;
          showTablet(e.id);
          break;
        case 'springopen': {
          const p = hexPos(e.at);
          W.dirty = true;
          FX.burst(p.x, p.y - 6, 40, '#8fe0ff', { speed: 110, life: 1.3 });
          FX.text(p.x, p.y - 40, "마른 샘이 열렸다!", '#dff8ff', { size: 17, life: 2.2 });
          AU.sfx('spring');
          if (e.kid) UI.say(() => partyHead(kidIndex(e.kid)), D.ABIL_LINES.spring[0], { key: 'p' + kidIndex(e.kid) });
          if (!s.flags.springToast) { s.flags.springToast = 1; UI.toast(`${UI.icon('spring', 20)}다시 열린 샘은 다음 여행에도 계속 물을 채울 수 있는 곳이 됩니다.`, { ms: 4500 }); }
          break;
        }
        case 'vineplaced': {
          const p = hexPos(s.exp.pos);
          FX.burst(p.x, p.y - 10, 26, '#f0ffa0', { kind: 'star', speed: 80, life: 1.2, g: 0 });
          UI.toast(`${UI.icon('vine', 20)}수직 동굴에 <b>빛덩굴</b>이 남았습니다. 이제 누구든 이 동굴을 지날 수 있습니다.`, { ms: 4800 });
          break;
        }
        case 'spring':
          stop = true;
          if (e.can) setTimeout(() => reviveDialog(), 500);
          else { UI.say(() => partyHead(0), "샘의 근원이야…! 하지만 샘을 여는 힘(샘뿌리)이 있는 아이가 없으면 바닥까지 뿌리가 닿지 않아.", { key: 'p0', life: 4 }); AU.sfx('discover'); }
          break;
        case 'home':
          arriveHome();
          return;
        case 'rooted':
          break;
        default:
          break;
      }
    }
    // 帰り道の途中は、見つけたものがあっても丘まで歩きつづける（知らせは出す）
    if (stop && !returning) {
      if (queue.length && (s.flags.stopTip || 0) < 3) {
        s.flags.stopTip = (s.flags.stopTip || 0) + 1;
        UI.toast("새로운 것이 보여 멈췄습니다. 다시 클릭하면 걸어갑니다.", { ms: 2600 });
      }
      queue = [];
    }
  }

  function treeGreeting(t) {
    const s = S(), ex = s.exp;
    if (!ex || !t) return;
    let who = 0, rel = null;
    ex.members.forEach((m, i) => { const r = E.kin(s, m, t.id); if (r && !rel) { rel = r; who = i; } });
    const k = s.kids[ex.members[who]];
    if (!k) return;
    let line;
    if (rel === "부모 나무") line = t.name + "…! 여기서 기다려 줬구나.";
    else if (rel === "조부모 나무" || rel === "조상") line = "조상 " + t.name + "의 나무야. 여기까지 왔구나.";
    else if (rel === "형제자매") line = t.name + "! 나무가 되어도 바로 알아봤어.";
    else line = t.name + "의 나무야." + (t.words ? "「" + t.words + "」라고 말했었지." : "잠깐 쉬고 갈게.");
    UI.say(() => partyHead(who), line, { key: 'p' + who, life: 3.8 });
  }

  // 同じマスで種と碑が重なったときは、ひとつずつ順に見せる
  let mq = [];
  function pushModal(fn) { waitModal = true; mq.push(fn); if (mq.length === 1) fn(); }
  function modalDone() {
    mq.shift();
    if (mq.length) { mq[0](); return; }
    waitModal = false; renderSide(); nextStep();
  }
  function showSeed(e) { pushModal(() => seedModal(e)); }
  function showTablet(id) { pushModal(() => tabletModal(id)); }
  function seedModal(e) {
    AU.sfx('seed');
    const T = D.TRAITS[e.trait];
    const box = UI.el('div', 'seedbox');
    box.innerHTML = `<div class="seed-art">${UI.icon('seed', 64)}${UI.icon(e.trait, 40)}</div>
      <div class="seed-t">옛 「${T.name}」 씨앗을 찾았다!</div>
      <div class="seed-x">${T.name}: ${T.verb}.<br>언덕에 가져가 심으면 이웃 나무와 <b>열매</b>를 맺고 ${T.name} 특징을 가진 아이가 태어납니다.</div>`;
    const m = UI.modal(box, { cls: 'seed-modal', onClose: () => modalDone() });
    box.appendChild(UI.btn("가져가기", 'big', () => m.close()));
  }
  function tabletModal(id) {
    AU.sfx('tablet');
    const T = D.TABLETS[id];
    const box = UI.el('div', 'tablet');
    box.innerHTML = `<div class="tab-t">${T.title}</div><div class="tab-x">${UI.esc(T.text).replace(/\n/g, '<br>')}</div><div class="tab-n">가계 기록의 「비석에 새긴 말」에 적었습니다.</div>`;
    const m = UI.modal(box, { cls: 'tablet-modal', onClose: () => modalDone() });
    box.appendChild(UI.btn("닫기", 'small', () => m.close()));
  }

  function arriveHome() {
    const s = S();
    if (!s.exp) return;
    queue = []; returning = false;
    const members = s.exp.members.slice();
    AU.sfx('home');
    members.forEach((id, i) => setTimeout(() => UI.say(() => partyHead(i), pickLine(D.LINES.ret, s.kids[id]), { key: 'p' + i }), i * 250));
    const ev = E.endExpedition(s, true);
    const sum = ev[0].sum;
    G().save();
    renderSide();
    waitModal = true;
    endTimer = setTimeout(() => G().setScene('hill', { summary: sum }), 1300);
  }

  // ---- 根を張る ---------------------------------------------------------------
  function rootDialog() {
    const s = S(), ex = s.exp;
    if (!ex || !E.canRoot(s)) return;
    UI.hintDone('root');
    const box = UI.el('div', 'rootbox');
    const last = ex.members.length === 1;
    const cell = M.cells[ex.pos];
    box.innerHTML = `<div class="rb-t">이곳 (${cell.t.name})에 뿌리내릴 아이를 고르세요</div>
      <div class="rb-x">뿌리내린 아이는 이곳에서 <b>황야의 나무</b>가 됩니다.<br>
      · 지금 동료에게 물 <b>+${D.NUM.rootGift}</b>를 물려줍니다 (나를 수 있는 물의 상한은 그 아이 몫만큼 줄어듭니다).<br>
      · 다음 여행부터 이 나무 아래에서 쉴 수 있습니다 (물 +${D.NUM.treeRefill[0]}, 자란 뒤 +${D.NUM.treeRefill[1]}).<br>
      · 다음 세대에는 <b>유품 열매</b>가 열려 그 아이의 모습을 이은 아이가 태어납니다.</div>
      ${last ? `<div class="rb-warn">마지막 한 명입니다. 뿌리내리면 이번 여행이 끝납니다. 짐 (물방울 ×${ex.carry.drops}${ex.carry.seeds.length ? " · 씨앗 " : ''})은 이 나무 밑에 남아 다음 여행에 가져갈 수 있습니다.</div>` : ''}
      <div class="rb-kids"></div>`;
    const kidsEl = box.querySelector('.rb-kids');
    const m = UI.modal(box, { cls: 'root-modal' });
    for (const id of ex.members) {
      const k = s.kids[id];
      const rp = E.rootPreview(s, id);
      let info = '';
      if (rp && !rp.last) {
        info += rp.lost.length
          ? `<div class="rp bad">잃는 능력: ${rp.lost.map((t) => UI.icon(t, 14) + UI.traitName(t)).join(" · ")}</div>`
          : "<div class=\"rp\">잃는 능력 없음</div>";
        info += rp.canReturn
          ? `<div class="rp ok">남은 동료와 돌아갈 수 있음 (물 ${rp.water} / 필요 ${rp.need})</div>`
          : rp.why === 'path' ? "<div class=\"rp bad\">돌아갈 수 없게 됨: 건널 수 없는 곳이 있음</div>"
          : `<div class="rp bad">돌아갈 수 없게 됨: 물 ${rp.need - rp.water} 부족</div>`;
      }
      const card = UI.kidCard(s, k, { size: 64, asKid: true, extra: `<div class="kcap">${D.PERS[k.pers].name}</div>${info}`, onClick: () => { m.close(); doRoot(id); } });
      kidsEl.appendChild(card);
    }
    box.appendChild(UI.btn("그만두기", 'small', () => m.close()));
  }
  function doRoot(id) {
    const s = S(), ex = s.exp;
    const k = s.kids[id];
    const at = ex.pos;
    const ev = E.rootKid(s, id);
    if (!ev.length || ev[0].type === 'invalid') return;
    AU.sfx('root');
    growAnim[id] = G().t;
    const p = hexPos(at);
    FX.burst(p.x, p.y - 10, 30, '#b6e28a', { kind: 'leaf', speed: 70, life: 1.4, g: 10 });
    UI.say({ x: p.x, y: p.y - 50 }, k.words, { key: 'tree' + id, life: 4.5, col: 'rgba(240,255,230,0.97)' });
    if (ev[0].gain > 0) FX.text(p.x, p.y - 20, "물 +" + ev[0].gain, '#bfefff', { life: 2 });
    const end = ev.find((e) => e.type === 'end');
    G().save();
    if (end) {
      AU.sfx('wipe');
      waitModal = true;
      renderSide();
      endTimer = setTimeout(() => G().setScene('hill', { summary: end.sum }), 2800);
      return;
    }
    computeSafe();
    renderSide();
    checkWater();
  }

  // ---- 源泉 -----------------------------------------------------------------------
  function reviveDialog() {
    const s = S(), ex = s.exp;
    if (!ex || !E.canRevive(s)) return;
    const box = UI.el('div', 'rootbox revive');
    box.innerHTML = `<div class="rb-t">샘 바닥에 뿌리를 내리기</div>
      <div class="rb-x">샘을 여는 힘이 있는 아이가 바닥에 뿌리내리면 잠들었던 물이 되살아납니다.</div>
      <div class="rb-warn"><b>뿌리내리면 이야기가 끝납니다</b> (이번 여행에서 게임 종료).${restText(s)}</div>
      <div class="rb-x">누가 뿌리내릴까요?</div><div class="rb-kids"></div>`;
    const kidsEl = box.querySelector('.rb-kids');
    const m = UI.modal(box, { cls: 'root-modal' });
    for (const id of ex.members) {
      const k = s.kids[id];
      if (E.combo(k) !== 'spring') continue;
      kidsEl.appendChild(UI.kidCard(s, k, { size: 64, asKid: true, onClick: () => { m.close(); doRevive(id); } }));
    }
    box.appendChild(UI.btn("아직은 아니야", 'small', () => m.close()));
  }
  function restText(s) {
    const pg = E.progress(s);
    const left = [];
    if (pg.tablets < pg.tabletsAll) left.push(`옛 비석 ${pg.tabletsAll - pg.tablets}개`);
    if (pg.seeds < pg.seedsAll) left.push(`옛 씨앗 ${pg.seedsAll - pg.seeds}개`);
    if (!left.length) return '';
    return `<br>아직 발견하지 못한 것: ${left.join(" · ")}. 황야를 더 걷고 싶다면 먼저 언덕에 돌아갈 수도 있습니다.`;
  }
  function doRevive(id) {
    const s = S();
    if (!E.revive(s, id)) return;
    G().save();
    AU.sfx('ending');
    G().setScene('ending', { spring: true });
  }

  // =========================================================================
  //  更新と描画
  // =========================================================================
  MS.update = function (dt) {
    FX.update(dt);
    if (anim) {
      anim.t += dt;
      if (anim.t >= anim.dur) finishAnim();
    }
    updateCur();
    fading = fading.filter((f) => G().t - f.t0 < 0.8);
  };

  MS.draw = function (ctx) {
    const s = S();
    const t = G().t;
    if (!s.exp && !endTimer) return;
    W.drawTerrain(ctx, s, 1280, 720);
    W.drawTrails(ctx, s);
    drawSafe(ctx);
    // 地図の上のもの（奥から順に）
    const spr = [];
    D.OBJECTS.forEach((o, i) => {
      if (s.map.taken[i] || o[2] === 'seed') return;
      const id = o[1] * D.W + o[0];
      if (!s.map.rev[id]) return;
      const p = W.center(id);
      if (o[2] === 'drop') spr.push({ y: p.y + 1, f: () => W.drawDrop(ctx, p.x + (o[0] % 2 ? 6 : -6), p.y + 6, o[3], t, i) });
      else if (o[2] === 'tablet') spr.push({ y: p.y, f: () => W.drawTablet(ctx, p.x - 10, p.y + 8, false) });
    });
    for (const k in s.map.stash) {
      const id = +k; const p = W.center(id);
      if (s.map.rev[id]) spr.push({ y: p.y + 2, f: () => W.drawStash(ctx, p.x, p.y + 8, t) });
    }
    const wild = E.wildTrees(s);
    const perHex = {};
    for (const k of wild) {
      const n = perHex[k.hex] = (perHex[k.hex] || 0) + 1;
      const p = W.center(k.hex);
      const OFF = [[0, 0], [13, -3], [-13, -3], [7, 5], [-7, 5], [0, -7]];
      const o = OFF[(n - 1) % OFF.length];
      spr.push({ y: p.y + 3 + o[1] * 0.1 + (n - 1) * 0.01, f: () => drawWild(ctx, s, k, p.x + o[0], p.y + 9 + o[1], t) });
    }
    for (const pair in s.map.vines) {
      const sh = D.SHAFTS[pair];
      for (const c of sh) { const id = c[1] * D.W + c[0]; const p = W.center(id); spr.push({ y: p.y - 1, f: () => drawVine(ctx, p.x, p.y, t) }); }
    }
    // 丘
    const hp = W.center(M.home);
    spr.push({ y: hp.y - 20, f: () => W.drawHomeHill(ctx, s, t) });
    // 仲間
    if (s.exp) spr.push({ y: (anim ? Math.max(anim.from.y, anim.to.y) : token.y) + 5, f: () => drawParty(ctx, t) });
    spr.sort((a, b) => a.y - b.y);
    for (const sp of spr) sp.f();
    W.drawFog(ctx, s, 1280, 720, t, fading);
    // 霧の上：種の光・源泉のしるし
    for (const g of E.seedGlints(s)) {
      const p = W.center(g.id);
      W.drawSeedGlint(ctx, p.x, p.y + 4, g.trait, t, !s.map.rev[g.id]);
    }
    drawSpringBeacon(ctx, t);
    drawHover(ctx, t);
    FX.draw(ctx);
    UI.drawBubbles(ctx, G().dt);
  };

  function drawSafe(ctx) {
    const s = S();
    if (!safe || !s.exp) return;
    const R = W.R;
    ctx.save();
    for (const cell of M.cells) {
      const id = cell.id;
      if (!s.map.rev[id] || cell.ch === 'M') continue;
      if (safe[id] === 1) continue;
      const ab = E.abilities(s, s.exp.members);
      if (!E.canEnter(s, id, ab)) continue;
      const p = W.center(id);
      W.hexPath(ctx, p.x, p.y, R, W.K);
      ctx.fillStyle = safe[id] === -1 ? 'rgba(120,55,25,0.13)' : 'rgba(70,35,25,0.2)';
      ctx.fill();
    }
    // 帰れる範囲のふち（点線）
    ctx.strokeStyle = 'rgba(255,248,225,0.85)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 5]);
    ctx.lineDashOffset = -G().t * 6;
    ctx.beginPath();
    for (const cell of M.cells) {
      if (safe[cell.id] !== 1 || !s.map.rev[cell.id]) continue;
      const p = W.center(cell.id);
      for (let d = 0; d < 6; d++) {
        const n = cell.nb[d];
        if (n < 0) continue;
        if (safe[n] === 1 || !s.map.rev[n]) continue;
        const ab = E.abilities(s, s.exp.members);
        if (!E.canEnter(s, n, ab)) continue;
        // 方向 d の辺
        const ang = [0, -60, -120, 180, 120, 60][d] * Math.PI / 180;
        const c1 = ang - Math.PI / 6, c2 = ang + Math.PI / 6;
        ctx.moveTo(p.x + R * Math.cos(c1), p.y + R * W.K * Math.sin(c1));
        ctx.lineTo(p.x + R * Math.cos(c2), p.y + R * W.K * Math.sin(c2));
      }
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawWild(ctx, s, k, x, y, t) {
    let g = A.treeGrowth(E.treeAge(s, k), true);
    const ga = growAnim[k.id];
    if (ga !== undefined) {
      const q = (G().t - ga) / 1.4;
      if (q < 1) g = g * Math.max(0.05, U.easeOutBack(q));
      else delete growAnim[k.id];
    }
    A.tree(ctx, k, x, y, 0.4, { growth: Math.max(0.05, Math.round(g * 20) / 20), t });
    if (!k.keepTaken && E.treeAge(s, k) >= 1) {
      // 形見の実
      const bob = Math.sin(t * 2 + k.id.length) * 1.5;
      ctx.save();
      ctx.shadowColor = 'rgba(255,190,150,0.9)'; ctx.shadowBlur = 8;
      A.drawIcon(ctx, 'keep', x + 9, y - 30 * g - 8 + bob, 14);
      ctx.restore();
    }
  }
  function drawVine(ctx, x, y, t) {
    ctx.save();
    ctx.strokeStyle = '#d8f07a'; ctx.lineWidth = 2.4;
    ctx.shadowColor = '#f4ffb0'; ctx.shadowBlur = 8 + Math.sin(t * 2) * 3;
    ctx.beginPath(); ctx.moveTo(x - 14, y - 4); ctx.quadraticCurveTo(x - 6, y - 12, x, y - 2); ctx.quadraticCurveTo(x + 3, y + 4, x + 1, y + 8); ctx.stroke();
    ctx.fillStyle = '#fffbd0';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x - 10 + i * 6, y - 8 + Math.sin(i * 2) * 3, 1.8, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  function drawSpringBeacon(ctx, t) {
    const s = S();
    const p = W.center(M.spring);
    const rev = !!s.map.rev[M.spring];
    const pulse = 0.7 + Math.sin(t * 1.6) * 0.2;
    ctx.save();
    const bh = rev ? 50 : 64;
    ctx.save();
    const g = ctx.createLinearGradient(0, p.y - bh, 0, p.y);
    g.addColorStop(0, 'rgba(80,170,235,0)'); g.addColorStop(1, `rgba(80,170,235,${0.6 * pulse})`);
    ctx.fillStyle = g; ctx.fillRect(p.x - 7, p.y - bh, 14, bh);
    const rg = ctx.createRadialGradient(p.x, p.y - 4, 2, p.x, p.y - 4, 34);
    rg.addColorStop(0, `rgba(215,245,255,${0.95 * pulse})`); rg.addColorStop(0.35, `rgba(110,195,245,${0.6 * pulse})`); rg.addColorStop(1, 'rgba(110,195,245,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(p.x, p.y - 4, 34, 0, TAU); ctx.fill();
    // 涸れた源泉のまわりを、ゆっくり回る光の粒
    for (let i = 0; i < 5; i++) {
      const a = t * 0.6 + i * TAU / 5;
      ctx.fillStyle = `rgba(200,240,255,${0.6 * pulse})`;
      ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * 20, p.y - 6 + Math.sin(a) * 8, 1.8, 0, TAU); ctx.fill();
    }
    ctx.restore();
    if (!rev) {
      ctx.font = 'bold 13px "Noto Serif KR", "Nanum Myeongjo", "AppleMyungjo",serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.strokeText("샘", p.x, p.y - bh - 4);
      ctx.fillStyle = '#3d6f86'; ctx.fillText("샘", p.x, p.y - bh - 4);
    }
    ctx.restore();
  }

  // いま描く位置（歩くあいだは補間する）
  let cur = { p: { x: 0, y: 0 }, hop: 0, alpha: 1 };
  function updateCur() {
    if (!anim) { cur = { p: token, hop: 0, alpha: 1 }; return; }
    const q = U.clamp(anim.t / anim.dur, 0, 1);
    if (anim.kind === 'shaft') {
      cur = { p: q < 0.5 ? anim.from : anim.to, hop: 0, alpha: q < 0.5 ? 1 - q * 2 : (q - 0.5) * 2 };
      return;
    }
    const e = anim.kind === 'walk' ? q : U.ease(q);
    const p = { x: U.lerp(anim.from.x, anim.to.x, e), y: U.lerp(anim.from.y, anim.to.y, e) };
    const hgt = anim.kind === 'walk' ? 4 : anim.kind === 'fly' ? 46 : 30;
    p.y -= Math.sin(q * Math.PI) * hgt;
    cur = { p, hop: anim.kind === 'walk' ? 0 : 0.5, alpha: 1 };
  }
  function drawParty(ctx, t) {
    const s = S(), ex = s.exp;
    if (!ex) return;
    const p = cur.p, alpha = cur.alpha;
    // 足もとの輪
    if (!anim) {
      ctx.save();
      ctx.globalAlpha = 0.45 + Math.sin(t * 3) * 0.1;
      ctx.strokeStyle = '#fff8e0'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 6, 21, 8.5, 0, 0, TAU); ctx.stroke();
      ctx.restore();
    }
    const order = ex.members.map((id, i) => ({ id, i, pos: memberPos(i) })).sort((a, b) => a.pos.y - b.pos.y);
    for (const o of order) {
      const k = s.kids[o.id];
      A.kid(ctx, k, o.pos.x, o.pos.y, 0.56, { t, phase: o.i * 1.7, face, hop: cur.hop, alpha, walk: anim && anim.kind === 'walk' ? anim.t * 3 : 0 });
    }
  }

  function drawHover(ctx, t) {
    const s = S(), ex = s.exp;
    if (!ex || hover < 0 || UI.anyModal()) return;
    const p = W.center(hover);
    ctx.save();
    W.hexPath(ctx, p.x, p.y, W.R - 1, W.K);
    ctx.strokeStyle = 'rgba(255,255,240,0.9)'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.restore();
    const pv = preview;
    if (!pv || !pv.path || anim || queue.length) return;
    ctx.save();
    let prev = W.center(ex.pos);
    const ok = pv.ok && pv.fail < 0;
    ctx.lineCap = 'round';
    for (let i = 0; i < pv.path.length; i++) {
      const m = pv.path[i];
      const q = W.center(m.to);
      const bad = pv.fail >= 0 && i >= pv.fail;
      ctx.strokeStyle = bad ? 'rgba(160,60,40,0.8)' : ok ? 'rgba(70,150,200,0.9)' : 'rgba(210,120,50,0.95)';
      ctx.lineWidth = 3;
      ctx.setLineDash(m.kind === 'walk' ? [] : [5, 5]);
      ctx.beginPath(); ctx.moveTo(prev.x, prev.y + 2);
      if (m.kind === 'walk') ctx.lineTo(q.x, q.y + 2);
      else ctx.quadraticCurveTo((prev.x + q.x) / 2, Math.min(prev.y, q.y) - 30, q.x, q.y + 2);
      ctx.stroke();
      ctx.setLineDash([]);
      const st = pv.sim.steps[i];
      ctx.fillStyle = m.cost === 0 ? 'rgba(150,220,120,0.95)' : m.cost >= 2 ? 'rgba(230,140,60,0.95)' : 'rgba(110,190,235,0.95)';
      ctx.beginPath(); ctx.arc(q.x, q.y + 2, m.cost >= 2 ? 5 : 4, 0, TAU); ctx.fill();
      if (st && st.gain > 0) {
        ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#e8fbff';
        ctx.strokeStyle = 'rgba(30,70,100,0.8)'; ctx.lineWidth = 3;
        ctx.strokeText('+' + st.gain, q.x + 10, q.y - 8); ctx.fillText('+' + st.gain, q.x + 10, q.y - 8);
      }
      prev = q;
    }
    // 着いたときの水
    if (pv.fail < 0) {
      const q = W.center(pv.id);
      const label = hover === M.home ? "귀환" : "남은 물" + pv.water;
      ctx.font = 'bold 13px "Malgun Gothic", "Noto Sans KR", "NanumGothic",sans-serif'; ctx.textAlign = 'center';
      const w = ctx.measureText(label).width + 14;
      ctx.fillStyle = ok ? 'rgba(40,95,130,0.92)' : 'rgba(150,70,30,0.95)';
      UI.roundRect(ctx, q.x - w / 2, q.y - 40, w, 20, 8); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillText(label, q.x, q.y - 25);
      if (!ok) {
        ctx.font = 'bold 11px "Malgun Gothic", "Noto Sans KR", "NanumGothic",sans-serif';
        ctx.fillStyle = '#ffe6c8'; ctx.strokeStyle = 'rgba(90,40,20,0.9)'; ctx.lineWidth = 3;
        ctx.strokeText("돌아갈 수 없음", q.x, q.y - 46); ctx.fillText("돌아갈 수 없음", q.x, q.y - 46);
      }
    }
    ctx.restore();
  }

  // テスト用：いまの地図の状態
  MS.debug = function () {
    return { hover, preview: preview && { id: preview.id, ok: preview.ok, water: preview.water, needAfter: preview.needAfter }, anim: !!anim, queue: queue.length, waitModal, safeCount: safe ? Array.from(safe).filter((x) => x === 1).length : 0 };
  };
  MS.busy = () => !!anim || queue.length > 0 || waitModal;
})(typeof window !== 'undefined' ? window : globalThis);
