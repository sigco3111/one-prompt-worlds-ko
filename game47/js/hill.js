/* 家系樹 ― ふちの丘の場面（植える・芽吹く・旅支度） */
(function (root) {
  'use strict';
  const KJ = root.KJ;
  const U = KJ.U, D = KJ.D, E = KJ.E, A = KJ.A, W = KJ.W, UI = KJ.UI, AU = KJ.AU;
  const SC = KJ.SC = KJ.SC || {};
  const HS = SC.hill = {};
  const TAU = Math.PI * 2, SQ3 = Math.sqrt(3);
  const FX = W.FX;
  const HG = { cx: 468, cy: 388, R: 46, K: 0.56 };
  const ROW_Y = 650;

  const G = () => KJ.G;
  const S = () => KJ.G.S;

  let panel = null, head = null;
  let sel = 0, hoverPlot = -1, hoverFruit = null, hoverKid = null, hoverTree = null;
  let party = [];
  let growAnim = {}, births = [], fallen = [];
  let birthCard = null, birthTimer = null;
  let ambient = [];
  let kidPos = {};

  HS.plotPos = function (i) {
    const p = E.HILL.plots[i];
    return { x: HG.cx + HG.R * SQ3 * (p.q + p.r / 2), y: HG.cy + HG.R * 1.5 * HG.K * p.r };
  };
  function fruitPos(f) {
    if (f.kind === 'pair') {
      const a = HS.plotPos(f.pa), b = HS.plotPos(f.pb);
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 62 };
    }
    // 面影の実・古い木が落とした実は、その木の上に
    if ((f.kind === 'self' || f.kind === 'elder') && f.pa !== null && f.pa !== undefined) {
      const p = HS.plotPos(f.pa);
      return { x: p.x + (f.kind === 'elder' ? 16 : 0), y: p.y - 92 };
    }
    // 形見の実（とふもとの木の実）は、丘の左のふちに並ぶ
    const side = S().fruits.filter((x) => x.kind === 'keep' || ((x.kind === 'self' || x.kind === 'elder') && (x.pa === null || x.pa === undefined)));
    const i = side.indexOf(f);
    return { x: 92 + (i % 3) * 44, y: 300 + Math.floor(i / 3) * 52 };
  }

  // =========================================================================
  HS.enter = function (arg) {
    const s = S();
    FX.clear(); UI.clearBubbles();
    sel = 0; hoverPlot = -1; hoverFruit = null; hoverKid = null; hoverTree = null;
    party = []; growAnim = {}; births = []; fallen = [];
    ambient = [];
    for (let i = 0; i < 18; i++) ambient.push({ x: Math.random() * 930, y: 120 + Math.random() * 480, ph: Math.random() * TAU, sp: 0.3 + Math.random() * 0.5 });
    AU.setMood('hill');
    build();
    if (s.step === 'party' && arg && arg.autoParty !== false) suggestParty();
    render();
    if (arg && arg.summary) showSummary(arg.summary);
    else stepHints();
  };
  HS.exit = function () { UI.hideTip(); if (birthTimer) clearTimeout(birthTimer); };

  function build() {
    const ui = G().ui;
    ui.innerHTML = '';
    head = UI.el('div', 'hhead');
    ui.appendChild(head);
    panel = UI.el('div', 'hpanel');
    ui.appendChild(panel);
    birthCard = UI.el('div', 'birth');
    ui.appendChild(birthCard);
  }

  function render() {
    renderHead();
    renderPanel();
  }
  function renderHead() {
    const s = S();
    const planted = E.hillCount(s), total = E.hillTotal(s);
    const toGreen = s.map.greenR >= D.NUM.greenMax ? '' : ` (다음까지 ${D.NUM.greenStep - (planted % D.NUM.greenStep)}그루)`;
    head.innerHTML = `<div class="hh-gen">제${s.gen}세대<span>끝자락 언덕</span></div>
      <div class="hh-stat" title="물방울 1개로 열매에서 아이 한 명이 태어납니다">${UI.icon('drop', 22)}<b>${s.drops}</b></div>
      <div class="hh-stat" title="언덕의 나무 ${total}그루 (일족이 심은 나무 ${planted}그루). 심은 나무가 ${D.NUM.greenStep}그루 늘 때마다 초록 땅이 넓어집니다${toGreen}.${D.NUM.dewStep}그루마다 아침 이슬 물방울도 늘어납니다.">${UI.icon('tree', 22)}<b>${total}</b><small>그루</small></div>
      <div class="hh-stat" title="여행할 수 있는 아이">${UI.icon('home', 22)}<b>${s.roster.length}</b><small>명</small></div>`;
    const tools = UI.el('div', 'hh-tools');
    tools.appendChild(UI.btn(UI.icon('tree', 18) + "가계 기록", 'small', () => UI.book(s)));
    tools.appendChild(G().muteButton());
    tools.appendChild(UI.btn('≡', 'small', () => G().menu(), { title: "메뉴" }));
    head.appendChild(tools);
  }

  function steps() {
    const s = S();
    const st = s.step;
    const idx = st === 'plant' ? 0 : st === 'sprout' ? 1 : 2;
    return `<div class="steps">${["심기", "싹 틔우기", "여행 준비"].map((n, i) => `<span class="${i === idx ? 'on' : i < idx ? 'done' : ''}">${n}</span>`).join('<i>›</i>')}</div>`;
  }

  function renderPanel() {
    const s = S();
    panel.innerHTML = steps();
    if (s.step === 'plant') plantPanel();
    else if (s.step === 'sprout') sproutPanel();
    else partyPanel();
  }

  // ---- 植える ----------------------------------------------------------------
  function plantPanel() {
    const s = S();
    if (sel >= s.pend.length) sel = 0;
    const box = UI.el('div', 'pbody');
    box.innerHTML = `<h2>심기</h2><p class="lead">여행에서 돌아온 아이는 언덕에 뿌리내려 <b>나무</b>가 됩니다. 이웃한 나무와 <b>열매</b>를 하나씩 맺습니다.</p>${UI.wantStrip(s)}`;
    if (s.pend.length) {
      box.appendChild(UI.el('div', 'sec-t', "심을 것 (고른 뒤 언덕의 빈 곳 클릭)"));
      const list = UI.el('div', 'pend-list');
      s.pend.forEach((it, i) => {
        let c;
        if (it.kind === 'kid') {
          const k = s.kids[it.id];
          c = UI.kidCard(s, k, { size: 46, asKid: true, sub: "돌아온 아이", onClick: () => { sel = i; renderPanel(); } });
        } else {
          c = UI.el('div', 'kcard click', `<div class="kpic">${UI.icon('seed', 40)}</div><div class="kinfo"><div class="kname">옛 씨앗</div><div class="ktraits">${UI.icon(it.trait, 18)}${UI.traitName(it.trait)}</div></div>`);
          c.addEventListener('click', () => { AU.sfx('click'); sel = i; renderPanel(); });
        }
        if (i === sel) c.classList.add('sel');
        list.appendChild(c);
      });
      box.appendChild(list);
      const pv = UI.el('div', 'plant-prev');
      pv.id = 'plant-prev';
      box.appendChild(pv);
      if (E.freePlots(s) === 0) {
        box.appendChild(UI.btn("기슭에 심기 (언덕에 빈자리가 없음)", 'small', () => { E.plantFoot(s, sel); AU.sfx('plant'); G().save(); render(); }));
      }
    } else {
      box.appendChild(UI.el('p', 'done-note', "모두 심었습니다."));
    }
    if (s.planted.length) {
      box.appendChild(UI.el('div', 'sec-t', "이번 세대에 심은 나무 (싹을 틔우기 전에는 다시 심을 수 있음)"));
      const pl = UI.el('div', 'planted-list');
      for (const p of s.planted) {
        const k = s.kids[p.id];
        const row = UI.el('div', 'prow', `${UI.icon('tree', 18)}<b>${UI.esc(k.name)}</b><span>열매 ${p.fruits.length}개</span>`);
        row.appendChild(UI.btn("다시 심기", 'tiny', () => { E.unplant(s, p.id); AU.sfx('click'); sel = s.pend.length - 1; G().save(); render(); }));
        pl.appendChild(row);
      }
      box.appendChild(pl);
    }
    panel.appendChild(box);
    const foot = UI.el('div', 'pfoot');
    const n = s.fruits.length;
    foot.appendChild(UI.btn(`열매 보기<small>열매 ${n}개</small>`, 'big next' + (s.pend.length ? ' off' : ''), () => {
      E.finishPlanting(s);
      AU.sfx('fruit');
      G().save();
      if (s.last && s.last.dew) UI.toast(`${UI.icon('drop', 18)}언덕의 나무가 아침 이슬을 맺었다 (물방울 +${s.last.dew})`, { ms: 3600 });
      render();
      stepHints();
    }, { onOff: () => UI.toast("아직 심지 않은 아이가 있습니다.") }));
    panel.appendChild(foot);
    updatePlantPreview();
  }

  function updatePlantPreview() {
    const s = S();
    const el = panel && panel.querySelector('#plant-prev');
    if (!el) return;
    const it = s.pend[sel];
    if (!it) { el.innerHTML = ''; return; }
    if (hoverPlot < 0 || s.plots[hoverPlot] || !E.plotOpen(s, hoverPlot)) {
      el.innerHTML = "<div class=\"pp-empty\">빈자리에 마우스를 올리면 그곳에서 맺을 열매를 볼 수 있습니다.</div>";
      return;
    }
    const pv = E.previewPlant(s, it, hoverPlot);
    if (!pv || !pv.length) { el.innerHTML = ''; return; }
    const myName = it.kind === 'kid' ? s.kids[it.id].name : D.ANCIENT[it.trait].name;
    const row = (f, withTxt, src) => {
      const res = f.traits.map((t) => UI.icon(t, 18, UI.traitName(t))).join('') + (f.combo ? "<span class=\"plus\">=</span>" + UI.icon(f.combo, 20) + '<b class="cmb">' + UI.traitName(f.combo) + '</b>' : '<span class="pp-tn">' + f.traits.map(UI.traitName).join(" · ") + '</span>');
      return `<div class="pp-row"><div class="pp-l1"><span class="pp-with">${withTxt}</span>${res}${UI.fruitWanted(s, f) ? "<em class=\"wmark\" title=\"여행을 기다리는 아이에게 없는 능력\">필요한 능력</em>" : ''}</div><div class="pp-src">${src}</div></div>`;
    };
    if (pv[0].self) {
      const f = pv[0];
      el.innerHTML = `<div class="pp-t">이웃 나무 없음: <b>모습을 닮은 열매</b> 하나</div>${row(f, "홀로", UI.srcText(myName, '', f.traits, 'self'))}`;
      return;
    }
    let h = `<div class="pp-t">여기에 심으면 열매 <b>${pv.length}</b>개<span class="pp-rule"> (부모는 특징을 하나씩 물려줍니다. 어떤 특징인지는 나무 조합에 따라 달라집니다)</span></div>`;
    for (const f of pv) {
      const T = s.kids[f.with];
      h += row(f, UI.esc(T.name) + "와 ", UI.srcText(myName, T.name, f.traits, 'pair'));
    }
    el.innerHTML = h;
  }

  function doPlant(plot) {
    const s = S();
    const it = s.pend[sel];
    if (!it) return;
    const r = E.plant(s, sel, plot);
    if (!r) { AU.sfx('deny'); return; }
    AU.sfx('plant');
    UI.hintDone('plant');
    growAnim[r.kid] = G().t;
    const p = HS.plotPos(plot);
    FX.burst(p.x, p.y - 10, 22, '#bfe58f', { kind: 'leaf', speed: 60, life: 1.1, g: 30 });
    r.fruits.forEach((f, i) => setTimeout(() => { AU.sfx('fruit'); const q = fruitPos(f); FX.burst(q.x, q.y, 10, '#ffe7a0', { kind: 'star', speed: 40, life: 0.7, g: 0 }); }, 500 + i * 160));
    if (r.expanded) setTimeout(() => UI.toast(`${UI.icon('tree', 18)}언덕에 나무가 가득 차 <b>기슭까지 심을 자리가 넓어졌습니다</b>.`, { ms: 4200 }), 700);
    const k = s.kids[r.kid];
    if (!k.ancient) UI.say({ x: p.x, y: p.y - 60 }, plantLine(k, r.fruits), { key: 'plant', life: 2.6, col: 'rgba(240,255,230,0.97)' });
    sel = 0;
    G().save();
    render();
    if (!s.pend.length) stepHints();
  }
  function plantLine(k, fruits) {
    if (!fruits.length || fruits[0].kind === 'self') return "홀로 여기에 뿌리를 내릴게.";
    const s = S();
    const names = fruits.map((f) => s.kids[f.b].name);
    return names.slice(0, 2).join("와 ") + " 곁에 뿌리를 내릴게.";
  }

  // ---- 芽吹き ------------------------------------------------------------------
  function sproutPanel() {
    const s = S();
    const box = UI.el('div', 'pbody');
    box.innerHTML = `<h2>싹 틔우기</h2><p class="lead"><b>물방울 1개</b>로 열매에서 아이 한 명이 태어납니다. 아이는 부모 나무의 특징을 하나씩 이어받습니다.</p>
      <div class="sp-stat"><span>${UI.icon('drop', 22)}물방울 <b>${s.drops}</b></span><span>${UI.icon('home', 20)}여행할 수 있는 아이 <b>${s.roster.length}</b>/${D.NUM.rosterMax}</span></div>${UI.wantStrip(s)}`;
    const list = UI.el('div', 'fruit-list');
    if (!s.fruits.length) list.innerHTML = "<div class=\"pp-empty\">이번 세대에 맺은 열매가 없습니다.</div>";
    const known = UI.knownCombos(s);
    for (const f of s.fruits) {
      const a = s.kids[f.a], b = f.b ? s.kids[f.b] : null;
      const who = f.kind === 'keep' ? `${UI.esc(a.name)}의 유품` : f.kind === 'self' ? `${UI.esc(a.name)}의 모습` : f.kind === 'elder' ? `${UI.esc(a.name)}가 떨어뜨린 열매` : `${UI.esc(a.name)}와 ${UI.esc(b.name)}`;
      const isNew = f.combo && s.combosSeen.indexOf(f.combo) < 0;
      const row = UI.el('div', 'frow' + (f.combo ? ' combo' : '') + (f.kind !== 'pair' ? ' ' + f.kind : ''));
      if (f.kind === 'elder') row.title = "일족의 아이들에게서 「" + UI.traitName(f.combo || f.traits[0]) + "」 특징이 사라질 뻔해 오래된 나무가 열매를 떨어뜨렸습니다.";
      if (f.kind === 'self') row.title = "이웃 나무가 없는 곳에 뿌리내린 나무는 자신의 특징을 닮은 열매를 맺습니다.";
      row.innerHTML = `<div class="fr-who">${who}${UI.fruitWanted(s, f) ? "<em class=\"wmark\" title=\"여행을 기다리는 아이에게 없는 능력\">필요한 능력</em>" : ''}</div><div class="fr-src">${UI.fruitSrc(s, f)}</div><div class="fr-t">${f.traits.map((t) => UI.icon(t, 20, UI.traitName(t))).join('')}${f.combo ? "<span class=\"plus\">=</span>" + UI.icon(f.combo, 22) + '<b class="cmb">' + UI.traitName(f.combo) + (isNew ? "<em>새 능력!</em>" : '') + '</b>' : '<span class="fr-tn">' + f.traits.map(UI.traitName).join(" · ") + '</span>'}</div>`;
      if (f.combo && !known[f.combo]) row.title = UI.traitVerb(f.combo);
      const can = E.canSprout(s);
      row.appendChild(UI.btn("싹 틔우기", 'tiny' + (can ? '' : ' off'), () => doSprout(f.id), { onOff: () => UI.toast(s.drops <= 0 ? "물방울이 부족합니다. 여행에서 물방울을 모으세요." : "여행할 수 있는 아이는 최대 " + D.NUM.rosterMax + "명입니다.") }));
      row.addEventListener('mouseenter', () => { hoverFruit = f.id; });
      row.addEventListener('mouseleave', () => { if (hoverFruit === f.id) hoverFruit = null; });
      list.appendChild(row);
    }
    box.appendChild(list);
    if (s.fruits.length) box.appendChild(UI.el('p', 'note', "싹 틔우지 않은 열매는 출발할 때 떨어집니다. 물방울은 남습니다."));
    panel.appendChild(box);
    const foot = UI.el('div', 'pfoot');
    foot.appendChild(UI.btn("여행 준비로", 'big next', () => toPartyStep()));
    panel.appendChild(foot);
  }

  function toPartyStep() {
    const s = S();
    if (s.fruits.length && E.canSprout(s) && !s.flags.warnFruit) {
      s.flags.warnFruit = 1;
      UI.toast("아직 싹 틔울 열매가 있습니다. 한 번 더 누르면 여행 준비로 넘어갑니다.", { cls: 'warn', ms: 3600 });
      return;
    }
    // 落ちる実
    for (const f of s.fruits) fallen.push({ f, p: fruitPos(f), t0: G().t });
    const added = E.toParty(s);
    if (added.length) {
      UI.toast(`일족이 끊기지 않도록 시작의 나무가 열매를 떨어뜨렸습니다 (${added.length}명 탄생).`, { ms: 4200 });
      added.forEach((id) => births.push({ id, t0: G().t, from: HS.plotPos(E.HILL.byAx['0,0']) }));
      AU.sfx('sprout');
    }
    party = [];
    suggestParty();
    if (birthCard) birthCard.classList.remove('in');
    G().save();
    render();
    stepHints();
  }

  function doSprout(fid) {
    const s = S();
    const f = s.fruits.find((x) => x.id === fid);
    if (!f) return;
    const from = fruitPos(f);
    const wantBefore = UI.wanted(s).map((w) => w.b);
    const r = E.sprout(s, fid);
    if (!r) { AU.sfx('deny'); return; }
    // 生まれた子で、越えられるようになった場所
    const wantAfter = UI.wanted(s).map((w) => w.b);
    const solved = wantBefore.filter((b) => wantAfter.indexOf(b) < 0);
    if (solved.length) setTimeout(() => UI.toast(`<b>${UI.esc(s.kids[r.kid].name)}</b>가 태어나 ${solved.map((b) => UI.BN[b] + " 능력을 " + UI.BV[b]).join(" · ")}가진 아이가 모두 모였습니다 (「필요한 능력」 표시가 사라집니다).`, { ms: 4200 }), 900);
    hoverFruit = null;
    AU.sfx('sprout');
    setTimeout(() => AU.sfx('born'), 380);
    births.push({ id: r.kid, t0: G().t, from });
    FX.burst(from.x, from.y, 20, '#fff2b0', { kind: 'star', speed: 70, life: 1, g: 20 });
    UI.hintDone('sprout');
    const k = s.kids[r.kid];
    setTimeout(() => {
      const p = kidPos[k.id];
      if (p) UI.say(() => ({ x: kidPos[k.id].x, y: kidPos[k.id].y - 46 }), pickLine(D.LINES.born, k), { key: 'born' + k.id });
    }, 900);
    showBirthCard(k, r.newCombo);
    G().save();
    render();
  }
  function pickLine(tbl, k) {
    const arr = tbl[k.pers] || tbl.nonbiri;
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function showBirthCard(k, newCombo) {
    const s = S();
    const rows = k.traits.map((t) => {
      const src = E.traitSource(s, k, t).map((p) => s.kids[p].name);
      const from = k.keepOf ? s.kids[k.keepOf].name + "의 모습" : src.length ? src.join(" · ") + "에게서 물려받음" : '';
      return `<div class="bc-tr">${UI.icon(t, 18)}<b>${UI.traitName(t)}</b><span>${UI.esc(from)}</span></div>`;
    }).join('');
    const c = E.combo(k);
    const L = k.looks;
    let look = '';
    if (L.src && k.parents.length) {
      const nm = (id) => (s.kids[id] ? s.kids[id].name : '');
      look = `${A.flower(L.flower).name}: ${UI.esc(nm(L.src.flower))} 물려줌, ${D.LEAF_NAMES[L.leaf]}: ${UI.esc(nm(L.src.leaf))} 물려줌`;
    }
    birthCard.innerHTML = `<div class="bc-pic">${UI.portrait(k, 84)}</div><div class="bc-body">
      <div class="bc-name"><b>${UI.esc(k.name)}</b> 탄생</div>${rows}
      ${c ? `<div class="bc-combo">${UI.icon(c, 22)}<b>${UI.traitName(c)}</b>${newCombo ? "<em>첫 등장 능력!</em>" : ''}<div>${UI.traitVerb(c)}</div></div>` : ''}
      ${look ? '<div class="bc-look">' + look + '</div>' : ''}</div>`;
    birthCard.classList.remove('in'); void birthCard.offsetWidth; birthCard.classList.add('in');
    if (birthTimer) clearTimeout(birthTimer);
    birthTimer = setTimeout(() => birthCard.classList.remove('in'), newCombo ? 7000 : 5200);
  }

  // ---- 旅支度 ------------------------------------------------------------------
  function suggestParty() {
    const s = S();
    party = party.filter((id) => s.roster.indexOf(id) >= 0);
  }
  // おまかせ：見つけた場所を越えられる力と、運べる水の多さで3人を選ぶ（選びなおしは自由）
  function autoParty() {
    const s = S();
    const ids = s.roster.slice();
    const sets = [];
    for (let a = 0; a < ids.length; a++) for (let b = a + 1; b < ids.length; b++) for (let c = b + 1; c < ids.length; c++) sets.push([ids[a], ids[b], ids[c]]);
    if (ids.length < 3) sets.push(ids.slice());
    let best = null, bv = -Infinity;
    for (const set of sets) {
      const ab = E.abilities(s, set);
      let v = 0;
      for (const b of s.blocks) if (b !== 'spring' && E.canHandle(s, b, ab)) v += 3;
      if (ab.spring) v += 2;
      v += set.reduce((n, id) => n + E.kidCap(s.kids[id]), 0) * 0.3;
      v += Object.keys(ab).filter((k) => ab[k]).length * 0.5;
      if (v > bv) { bv = v; best = set; }
    }
    party = (best || []).slice(0, 3);
  }
  function partyPanel() {
    const s = S();
    const box = UI.el('div', 'pbody');
    box.innerHTML = `<h2>여행 준비</h2><p class="lead">황야로 여행할 아이를 <b>최대 3명</b> 고르세요. 언덕 앞의 아이를 클릭합니다.</p>`;
    const slots = UI.el('div', 'slots');
    for (let i = 0; i < 3; i++) {
      const id = party[i];
      if (id) {
        const k = s.kids[id];
        slots.appendChild(UI.kidCard(s, k, { size: 46, asKid: true, extra: `<div class="kcap">${UI.icon('water', 14)}×${E.kidCap(k)}</div>`, onClick: () => toggle(id) }));
      } else slots.appendChild(UI.el('div', 'slot-empty', "빈자리"));
    }
    box.appendChild(slots);
    // おまかせは2回目の旅から（最初の旅は、子の特徴を見て自分で選んでもらう）
    if (s.roster.length > 3 && s.stats.exps >= 1) {
      const row = UI.el('div', 'auto-row');
      row.appendChild(UI.btn("자동 선택", 'tiny', () => { AU.sfx('click'); autoParty(); render(); }));
      if (party.length) row.appendChild(UI.btn("다시 선택", 'tiny', () => { AU.sfx('click'); party = []; render(); }));
      box.appendChild(row);
    }
    const ab = E.abilities(s, party);
    const cap = party.reduce((n, id) => n + E.kidCap(s.kids[id]), 0);
    let pw = `<div class="sec-t">이 동료들과 함께</div><div class="pw-line">${UI.icon('water', 18)}나를 수 있는 물 <b>${cap}</b></div><div class="pw-icons">`;
    const shown = [];
    for (const t of D.TRAIT_IDS.concat(Object.keys(D.COMBOS))) if (ab[t]) shown.push(`<span class="chip ${D.COMBOS[t] ? 'combo' : ''}" title="${UI.esc(UI.traitVerb(t))}">${UI.icon(t, 16)}<span>${UI.traitName(t)}</span></span>`);
    pw += shown.join('') || "<span class=\"dim\">아직 아무도 고르지 않았습니다</span>";
    pw += '</div>';
    box.insertAdjacentHTML('beforeend', pw);
    // 見つけた場所と、越えられるか
    const BN = { cliff: "절벽", thorn: "가시덤불", chasm: "갈라진 틈", dark: "어두운 동굴", rift: "큰 협곡", shaft: "수직 동굴", dspring: "마른 샘", spring: "샘의 근원" };
    if (s.blocks.length) {
      let g = "<div class=\"sec-t\">찾은 장소</div><div class=\"goal-list\">";
      const known = UI.knownCombos(s);
      for (const b of s.blocks) {
        const can = b === 'spring' ? !!ab.spring : E.canHandle(s, b, ab);
        const need = E.BLOCK_NEED[b];
        const kn = D.TRAITS[need] || known[need];
        g += `<span class="gb ${can ? 'can' : 'cant'}" title="${UI.esc(kn ? UI.traitName(need) + " 특성 필요" : "아직 건너는 법을 모름")}">${UI.icon(kn ? need : 'seed', 16)}${BN[b]}${can ? '○' : '×'}</span>`;
      }
      box.insertAdjacentHTML('beforeend', g + '</div>');
    }
    box.insertAdjacentHTML('beforeend', `<p class="note">돌아온 아이는 언덕의 나무가 됩니다. 여행 도중에 <b>뿌리내린</b> 아이는 황야의 나무가 되어 뒤따르는 이의 쉼터가 됩니다. 고르지 않은 아이는 언덕에서 다음 여행을 기다립니다.</p>`);
    panel.appendChild(box);
    const foot = UI.el('div', 'pfoot');
    foot.appendChild(UI.btn(`출발<small>${party.length}명</small>`, 'big next go' + (party.length ? '' : ' off'), () => depart(), { onOff: () => UI.toast("언덕 앞의 아이를 클릭해 여행할 동료를 고르세요.") }));
    panel.appendChild(foot);
  }
  function toggle(id) {
    const i = party.indexOf(id);
    if (i >= 0) party.splice(i, 1);
    else if (party.length < 3) { party.push(id); const k = S().kids[id]; UI.say(() => ({ x: kidPos[id].x, y: kidPos[id].y - 48 }), pickLine(D.LINES.depart, k), { key: 'pick' + id, life: 1.8 }); }
    else { AU.sfx('deny'); UI.toast("여행에 나설 수 있는 아이는 최대 3명입니다."); return; }
    UI.hintDone('party');
    renderPanel();
  }

  function depart() {
    const s = S();
    if (!party.length) return;
    // 前の旅から変わったこと
    const changes = [];
    const newR = E.greenR(s);
    if (newR > s.map.greenR) changes.push("언덕의 나무가 " + E.hillCount(s) + "그루가 되어 초록 땅이 넓어졌습니다.");
    for (const k of E.wildTrees(s)) {
      const age = E.treeAge(s, k);
      if (age === D.NUM.treeGrowGens) changes.push(k.name + "의 나무가 자랐습니다 (쉬면 물 +" + D.NUM.treeRefill[1] + ")");
      if (age === 1 && !k.keepTaken) changes.push(k.name + "의 나무가 유품 열매를 맺었습니다.");
    }
    const ev = E.startExpedition(s, party.slice());
    AU.sfx('depart');
    G().save();
    G().setScene('map', { events: ev, changes });
  }

  // ---- 旅の記録 ------------------------------------------------------------------
  function showSummary(sum) {
    const s = S();
    const box = UI.el('div', 'summary');
    const names = (ids) => ids.map((id) => s.kids[id]);
    const ret = names(sum.returned), rooted = names(sum.rooted);
    let h = `<div class="sm-t">제${sum.gen}세대의 여행 기록</div>`;
    if (ret.length) {
      h += `<div class="sm-sec"><div class="sm-h">언덕으로 돌아옴</div><div class="sm-kids">${ret.map((k) => `<div class="sm-k">${UI.portrait(k, 64)}<span>${UI.esc(k.name)}</span></div>`).join('')}</div><div class="sm-n">돌아온 아이는 언덕에 심어 나무로 키웁니다.</div></div>`;
    } else {
      h += `<div class="sm-sec wipe"><div class="sm-h">아무도 언덕에 돌아오지 못했습니다</div><div class="sm-n">짐은 마지막으로 뿌리내린 나무 밑에 남았습니다. 다음 여행에서 찾아갈 수 있습니다.</div></div>`;
    }
    if (rooted.length) {
      h += `<div class="sm-sec"><div class="sm-h">황야에 뿌리내림</div><div class="sm-kids">${rooted.map((k) => `<div class="sm-k">${UI.treePic(s, k, 64)}<span>${UI.esc(k.name)}</span><q>${UI.esc(k.words || '')}</q></div>`).join('')}</div><div class="sm-n">황야의 나무는 뒤따르는 이의 쉼터가 됩니다. 다음 세대에는 유품 열매를 맺습니다.</div></div>`;
    }
    const got = [];
    if (ret.length) got.push(`${UI.icon('drop', 20)}물방울 <b>${sum.drops}</b>${sum.bonus ? `<span class="bonus">+${sum.bonus} · 세 아이 모두 돌아옴</span>` : ''}`);
    else if (sum.lostDrops) got.push(`${UI.icon('drop', 20)}물방울 ${sum.lostDrops} (황야에 남음)`);
    for (const t of sum.seeds) got.push(`${UI.icon('seed', 20)}옛 「${UI.traitName(t)}」 씨앗`);
    for (const t of sum.keeps) got.push(`${UI.icon('keep', 20)}${UI.esc(s.kids[t].name)}의 유품 열매`);
    for (const t of sum.tablets) got.push(`${UI.icon('tablet', 20)}${D.TABLETS[t].title}`);
    if (sum.springs.length) got.push(`${UI.icon('spring', 20)}마른 샘을 열었습니다.`);
    if (sum.vines.length) got.push(`${UI.icon('vine', 20)}수직 동굴에 빛덩굴을 남겼습니다.`);
    got.push(`${UI.icon('home', 20)}새로 발견한 땅 ${sum.newHexes}칸 · ${sum.steps}걸음`);
    h += `<div class="sm-sec"><div class="sm-h">여행에서 얻은 것</div><div class="sm-got">${got.map((x) => '<div>' + x + '</div>').join('')}</div></div>`;
    box.innerHTML = h;
    const m = UI.modal(box, { cls: 'sum-modal', closable: false, onClose: () => stepHints() });
    box.appendChild(UI.btn("언덕으로", 'big', () => m.close()));
  }

  function stepHints() {
    const s = S();
    if (UI.anyModal()) return;
    if (s.step === 'party' && s.journeyNo === 0) {
      UI.hint('party', "<b>여행 준비</b><br>언덕 앞의 아이를 클릭해 여행할 동료를 고르세요 (최대 3명).<br>아이의 특징(덩굴손·긴 뿌리 등)은 황야에서 쓸 능력이 됩니다.", { x: 470, y: 128, w: 360 });
    } else if (s.step === 'plant' && s.journeyNo === 1) {
      UI.hint('plant', "<b>심기</b><br>돌아온 아이는 언덕의 나무가 됩니다.<br>빈 곳에 마우스를 올리면 <b>이웃 나무와 맺을 열매</b>가 보입니다. 열매에서 태어난 아이는 두 나무의 특징을 이어받습니다.", { x: 470, y: 128, w: 380 });
    } else if (s.step === 'sprout' && !s.flags.hint_sprout && s.fruits.length) {
      UI.hint('sprout', "<b>싹 틔우기</b><br>열매나 오른쪽의 「싹 틔우기」를 클릭하면 물방울을 써서 아이를 태어나게 할 수 있습니다.<br>어떤 특징의 아이를 늘리느냐에 따라 다음에 갈 곳이 달라집니다.", { x: 470, y: 128, w: 380 });
    }
  }

  // =========================================================================
  //  入力
  // =========================================================================
  HS.mousemove = function (x, y) {
    const s = S();
    if (UI.anyModal()) { UI.hideTip(); return; }
    hoverPlot = -1; hoverFruit = hoverFruit && panelHover() ? hoverFruit : null; hoverKid = null; hoverTree = null;
    // 子
    for (const id in kidPos) {
      const p = kidPos[id];
      if (Math.abs(x - p.x) < 20 && y > p.y - 50 && y < p.y + 6) { hoverKid = id; break; }
    }
    // 実
    if (!hoverKid && s.step === 'sprout') {
      for (const f of s.fruits) { const p = fruitPos(f); if ((x - p.x) ** 2 + (y - p.y) ** 2 < 18 * 18) { hoverFruit = f.id; break; } }
    }
    // 区画
    if (!hoverKid && !hoverFruit) {
      let best = -1, bd = HG.R * HG.R * 0.8;
      for (const p of E.HILL.plots) {
        if (!E.plotOpen(s, p.i)) continue;
        const q = HS.plotPos(p.i);
        const d = (x - q.x) ** 2 + ((y - q.y) / HG.K) ** 2;
        if (d < bd) { bd = d; best = p.i; }
      }
      hoverPlot = best;
      // 木のこずえ（区画の少し上）も木として拾う
      if (best < 0) {
        for (const p of E.HILL.plots) {
          if (!s.plots[p.i]) continue;
          const q = HS.plotPos(p.i);
          if (Math.abs(x - q.x) < 24 && y < q.y && y > q.y - 90) { best = p.i; }
        }
        if (best >= 0) hoverTree = s.plots[best];
      } else if (s.plots[best]) hoverTree = s.plots[best];
    }
    if (s.step === 'plant') updatePlantPreview();
    tip(x, y);
  };
  function panelHover() { return false; }
  function tip(x, y) {
    const s = S();
    if (hoverKid) {
      const k = s.kids[hoverKid];
      const act = s.step === 'party' ? (party.indexOf(k.id) >= 0 ? "클릭해 동료에서 빼기" : party.length >= 3 ? "동료는 최대 3명 (한 명을 빼면 고를 수 있음)" : "클릭해 여행 동료에 넣기") : "클릭해 자세히 보기";
      UI.tip(x, y, `<b>${UI.esc(k.name)}</b> <span class="dim">제${k.gen}세대 · ${D.PERS[k.pers].name} · 나를 수 있는 물 ${E.kidCap(k)}</span>${UI.abilityLines(k)}<span class="dim">${act}</span>`);
      return;
    }
    if (hoverFruit) {
      const f = s.fruits.find((q) => q.id === hoverFruit);
      if (f) {
        const a = s.kids[f.a], b = f.b ? s.kids[f.b] : null;
        const nm = f.kind === 'pair' ? UI.esc(a.name) + "와 " + UI.esc(b.name) + "의 열매" : f.kind === 'keep' ? UI.esc(a.name) + "의 유품 열매" : f.kind === 'self' ? UI.esc(a.name) + "의 모습을 닮은 열매" : UI.esc(a.name) + "가 떨어뜨린 열매";
        UI.tip(x, y, `<b>${nm}</b><br>${f.traits.map((t) => UI.chip(t, { size: 14 })).join('')}${f.combo ? UI.chip(f.combo, { size: 14 }) : ''}<div class="dim">${UI.fruitSrc(s, f)}</div><span class="dim">클릭해 싹 틔우기 (물방울 1개)</span>`);
        return;
      }
    }
    if (hoverTree) {
      const k = s.kids[hoverTree];
      const ps = k.parents.map((p) => s.kids[p] && s.kids[p].name).filter(Boolean);
      UI.tip(x, y, `<b>${UI.esc(UI.treeName(k))}</b> <span class="dim">${k.gen ? "제" + k.gen + "세대" : "옛"}</span><br>${UI.kidChips(k, { size: 14 })}${ps.length ? "<br><span class=\"dim\">부모 나무: " + ps.map(UI.esc).join("와 ") + '</span>' : ''}<br><span class="dim">클릭해 자세히 보기</span>`);
      return;
    }
    if (hoverPlot >= 0 && s.step === 'plant' && !s.plots[hoverPlot] && s.pend[sel]) {
      UI.tip(x, y, "클릭해 여기에 심기", { above: true });
      return;
    }
    UI.hideTip();
  }
  HS.mouseleave = function () { hoverPlot = -1; hoverKid = null; hoverTree = null; UI.hideTip(); };

  HS.click = function (x, y) {
    clickAt(x, y);
    // クリックで変わった状態に合わせて、説明を出しなおす
    if (!UI.anyModal()) HS.mousemove(x, y);
  };
  function clickAt(x, y) {
    const s = S();
    if (UI.anyModal()) return;
    HS.mousemove(x, y);
    if (hoverKid) {
      if (s.step === 'party' && s.roster.indexOf(hoverKid) >= 0) { AU.sfx('click'); toggle(hoverKid); }
      else UI.showKid(s, s.kids[hoverKid]);
      return;
    }
    if (hoverFruit && s.step === 'sprout') {
      if (!E.canSprout(s)) { AU.sfx('deny'); UI.toast(s.drops <= 0 ? "물방울이 부족합니다." : "여행할 수 있는 아이는 최대 " + D.NUM.rosterMax + "명입니다."); return; }
      doSprout(hoverFruit);
      return;
    }
    if (hoverPlot >= 0) {
      if (s.step === 'plant' && !s.plots[hoverPlot] && s.pend[sel]) { doPlant(hoverPlot); return; }
      if (s.plots[hoverPlot]) {
        const k = s.kids[s.plots[hoverPlot]];
        const pl = s.planted.find((p) => p.id === k.id);
        if (s.step === 'plant' && pl) { E.unplant(s, k.id); AU.sfx('click'); sel = s.pend.length - 1; G().save(); render(); return; }
        AU.sfx('click');
        UI.showKid(s, k);
        return;
      }
    }
    if (hoverTree) { AU.sfx('click'); UI.showKid(s, s.kids[hoverTree]); }
  };
  HS.key = function (e) {
    if (e.key === 'b' || e.key === 'B') UI.book(S());
    if (e.key === 'Escape' && UI.anyModal()) UI.topModal().close();
  };

  // =========================================================================
  //  描画
  // =========================================================================
  HS.update = function (dt) { FX.update(dt); };

  HS.draw = function (ctx) {
    const s = S();
    const t = G().t;
    drawBackdrop(ctx, s, t);
    drawMound(ctx, s, t);
    // 区画
    for (const p of E.HILL.plots) {
      if (!E.plotOpen(s, p.i)) continue;
      drawPlot(ctx, s, p.i, t);
    }
    // 木と子（奥から）
    const spr = [];
    const occ = s.step === 'plant' && s.pend[sel] && hoverPlot >= 0 && !s.plots[hoverPlot] ? HS.plotPos(hoverPlot) : null;
    for (let i = 0; i < s.plots.length; i++) {
      const id = s.plots[i];
      if (!id) continue;
      const k = s.kids[id];
      const p = HS.plotPos(i);
      const fade = occ && Math.abs(occ.x - p.x) < 46 && occ.y < p.y && occ.y > p.y - 120;
      spr.push({ y: p.y, f: () => drawHillTree(ctx, s, k, p, t, fade ? 0.28 : 1) });
    }
    // ふもとの木
    (s.foot || []).forEach((id, i) => {
      const k = s.kids[id];
      const x = 40 + (i % 8) * 26, y = 560 + Math.floor(i / 8) * 18;
      spr.push({ y, f: () => A.tree(ctx, k, x, y, 0.26, { growth: 0.8, t }) });
    });
    spr.sort((a, b) => a.y - b.y);
    for (const sp of spr) sp.f();
    // 植える前の予告（木の上に重ねて見せる）
    if (s.step === 'plant' && hoverPlot >= 0 && !s.plots[hoverPlot] && s.pend[sel]) drawPlantPreview(ctx, s, t);
    // 実
    if (s.step === 'sprout') for (const f of s.fruits) drawFruit(ctx, s, f, fruitPos(f), t, hoverFruit === f.id);
    if (s.step === 'plant') for (const f of s.fruits) drawFruit(ctx, s, f, fruitPos(f), t, false, 0.85);
    drawFallen(ctx, s, t);
    drawKids(ctx, s, t);
    drawAmbient(ctx, t);
    FX.draw(ctx);
    UI.drawBubbles(ctx, G().dt);
  };

  function drawBackdrop(ctx, s, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, 300);
    sky.addColorStop(0, '#a9cfe0'); sky.addColorStop(0.55, '#e9e2c6'); sky.addColorStop(1, '#f5d9a8');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 720);
    // 雲
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 5; i++) {
      const x = ((i * 260 + t * 6) % 1400) - 120, y = 40 + (i % 3) * 34;
      ctx.beginPath(); ctx.ellipse(x, y, 70, 14, 0, 0, TAU); ctx.ellipse(x + 40, y - 8, 40, 12, 0, 0, TAU); ctx.fill();
    }
    // 遠くの荒野と山並み
    ctx.fillStyle = '#c99c7c';
    ctx.beginPath(); ctx.moveTo(0, 214);
    for (let x = 0; x <= 1280; x += 40) ctx.lineTo(x, 196 - Math.abs(Math.sin(x * 0.011) * 34) - Math.abs(Math.sin(x * 0.031 + 1) * 14));
    ctx.lineTo(1280, 240); ctx.lineTo(0, 240); ctx.closePath(); ctx.fill();
    const land = ctx.createLinearGradient(0, 205, 0, 320);
    land.addColorStop(0, '#dfc092'); land.addColorStop(1, '#d1ad7b');
    ctx.fillStyle = land; ctx.fillRect(0, 214, 1280, 506);
    // 緑のひろがり（丘のまわり）
    const gr = s.map.greenR;
    const gw = 260 + gr * 110;
    const gg = ctx.createRadialGradient(HG.cx, 400, 40, HG.cx, 400, gw);
    gg.addColorStop(0, 'rgba(140,185,90,0.75)'); gg.addColorStop(0.7, 'rgba(150,190,95,0.35)'); gg.addColorStop(1, 'rgba(150,190,95,0)');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(HG.cx, 330, gw, 70 + gr * 14, 0, 0, TAU); ctx.fill();
    // 荒野の木々（遠景の点）
    const wild = E.wildTrees(s);
    wild.forEach((k, i) => {
      const r = U.hrand('far', k.id);
      const x = 40 + r() * 1200, y = 222 + r() * 30;
      ctx.fillStyle = A.body(k.looks.hue, -10);
      ctx.beginPath(); ctx.arc(x, y - 6, 5, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 3); ctx.stroke();
    });
  }

  function drawMound(ctx, s, t) {
    const R = HG.R;
    const rx = R * SQ3 * (s.hillR + 1.15), ry = R * 1.5 * HG.K * (s.hillR + 1.2);
    // 丘の側面
    ctx.fillStyle = '#5f8d40';
    ctx.beginPath(); ctx.ellipse(HG.cx, HG.cy + 34, rx + 10, ry + 26, 0, 0, TAU); ctx.fill();
    const g = ctx.createRadialGradient(HG.cx - 60, HG.cy - 60, 40, HG.cx, HG.cy, rx);
    g.addColorStop(0, '#b6d987'); g.addColorStop(0.7, '#93c066'); g.addColorStop(1, '#79a851');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(HG.cx, HG.cy + 6, rx, ry, 0, 0, TAU); ctx.fill();
    // 草の筋
    const rr = U.hrand('mound', s.hillR);
    ctx.strokeStyle = 'rgba(70,120,40,0.35)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 90; i++) {
      const a = rr() * TAU, d = Math.sqrt(rr());
      const x = HG.cx + Math.cos(a) * rx * d * 0.96, y = HG.cy + 6 + Math.sin(a) * ry * d * 0.96;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 1.5, y - 5); ctx.stroke();
    }
    const fl = ['#fff6e6', '#ffd85a', '#f4a3bd', '#c9b5ff'];
    for (let i = 0; i < 40; i++) {
      const a = rr() * TAU, d = Math.sqrt(rr());
      ctx.fillStyle = fl[i % 4];
      ctx.beginPath(); ctx.arc(HG.cx + Math.cos(a) * rx * d * 0.95, HG.cy + 6 + Math.sin(a) * ry * d * 0.95, 1.8, 0, TAU); ctx.fill();
    }
    // 旅立ちの広場（手前）
    ctx.fillStyle = 'rgba(214,196,140,0.55)';
    ctx.beginPath(); ctx.ellipse(HG.cx, ROW_Y + 4, 400, 34, 0, 0, TAU); ctx.fill();
  }

  function drawPlot(ctx, s, i, t) {
    const p = HS.plotPos(i);
    const occupied = !!s.plots[i];
    const canPlant = s.step === 'plant' && !occupied && s.pend[sel];
    W.hexPath(ctx, p.x, p.y, HG.R * 0.9, HG.K);
    if (occupied) {
      ctx.fillStyle = 'rgba(110,80,45,0.18)'; ctx.fill();
    } else {
      ctx.fillStyle = canPlant ? 'rgba(255,250,215,' + (0.22 + Math.sin(t * 2.4 + i) * 0.06) + ')' : 'rgba(255,255,230,0.12)';
      ctx.fill();
      ctx.strokeStyle = canPlant ? 'rgba(255,250,220,0.75)' : 'rgba(255,255,240,0.28)';
      ctx.lineWidth = canPlant ? 1.6 : 1;
      ctx.setLineDash(canPlant ? [] : [3, 4]); ctx.stroke(); ctx.setLineDash([]);
    }
    if (hoverPlot === i) {
      W.hexPath(ctx, p.x, p.y, HG.R * 0.9, HG.K);
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2.4; ctx.stroke();
    }
  }

  function drawHillTree(ctx, s, k, p, t, alpha) {
    let g = A.treeGrowth(s.gen - (k.plantedGen || 0), false);
    if (k.origin) g = 1.25;
    else if (k.elder) g = 1.12;
    const ga = growAnim[k.id];
    let scale = 1;
    if (ga !== undefined) {
      const q = (G().t - ga) / 0.9;
      if (q < 1) scale = Math.max(0.05, U.easeOutBack(q)); else delete growAnim[k.id];
    }
    const sc = (k.origin ? 0.74 : 0.6) * scale;
    // 実のもとになる木は光る
    const hl = (hoverFruit && (() => { const f = s.fruits.find((x) => x.id === hoverFruit); return f && (f.a === k.id || f.b === k.id); })()) || hoverTree === k.id;
    if (hl) {
      ctx.save();
      const gl = ctx.createRadialGradient(p.x, p.y - 40, 4, p.x, p.y - 40, 60);
      gl.addColorStop(0, 'rgba(255,250,200,0.55)'); gl.addColorStop(1, 'rgba(255,250,200,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(p.x, p.y - 40, 60, 0, TAU); ctx.fill();
      ctx.restore();
    }
    A.tree(ctx, k, p.x, p.y + 4, sc, { growth: g, t, alpha: alpha === undefined ? 1 : alpha });
    if (hl || (s.step === 'plant' && s.planted.some((x) => x.id === k.id))) {
      ctx.save();
      ctx.font = 'bold 12px "Malgun Gothic", "Noto Sans KR", "NanumGothic",sans-serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,245,0.9)'; ctx.strokeText(k.name, p.x, p.y + 20);
      ctx.fillStyle = '#3f2f1f'; ctx.fillText(k.name, p.x, p.y + 20);
      ctx.restore();
    }
  }

  function fruitColors(f) {
    const c1 = D.TRAITS[f.traits[0]] ? D.TRAITS[f.traits[0]].col : '#ddd';
    const c2 = f.traits[1] && D.TRAITS[f.traits[1]] ? D.TRAITS[f.traits[1]].col : c1;
    return [c1, c2];
  }
  function drawFruit(ctx, s, f, p, t, hl, alpha) {
    const bob = Math.sin(t * 2 + p.x * 0.05) * 2;
    const r = hl ? 14 : 11;
    const [c1, c2] = fruitColors(f);
    ctx.save();
    if (alpha) ctx.globalAlpha = alpha;
    // 枝からぶらさがる
    ctx.strokeStyle = 'rgba(90,70,40,0.6)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(p.x, p.y - 22 + bob); ctx.lineTo(p.x, p.y - r + bob); ctx.stroke();
    if (f.combo) {
      const gl = ctx.createRadialGradient(p.x, p.y + bob, 2, p.x, p.y + bob, r * 2.6);
      gl.addColorStop(0, 'rgba(255,250,190,0.8)'); gl.addColorStop(1, 'rgba(255,250,190,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(p.x, p.y + bob, r * 2.6, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = c1;
    ctx.beginPath(); ctx.arc(p.x, p.y + bob, r, Math.PI / 2, Math.PI * 1.5); ctx.fill();
    ctx.fillStyle = c2;
    ctx.beginPath(); ctx.arc(p.x, p.y + bob, r, -Math.PI / 2, Math.PI / 2); ctx.fill();
    ctx.strokeStyle = f.combo ? '#f1c540' : 'rgba(80,60,40,0.55)'; ctx.lineWidth = f.combo ? 2.2 : 1.2;
    ctx.beginPath(); ctx.arc(p.x, p.y + bob, r, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(p.x - r * 0.35, p.y + bob - r * 0.35, r * 0.25, r * 0.4, -0.5, 0, TAU); ctx.fill();
    // 特徴のしるし
    const icons = f.combo ? [f.combo] : f.traits;
    icons.forEach((ic, i) => A.drawIcon(ctx, ic, p.x + (icons.length === 1 ? 0 : (i ? 9 : -9)), p.y + bob - r - 13, hl ? 18 : 15));
    if (f.kind === 'keep' || ((f.kind === 'self' || f.kind === 'elder') && (f.pa === null || f.pa === undefined))) {
      ctx.font = '11px "Malgun Gothic", "Noto Sans KR", "NanumGothic",sans-serif'; ctx.textAlign = 'center';
      const ak = s.kids[f.a];
      if (ak) { ctx.fillStyle = '#5a3a28'; ctx.fillText(ak.name, p.x, p.y + bob + r + 13); }
    }
    ctx.restore();
  }

  function drawPlantPreview(ctx, s, t) {
    const it = s.pend[sel];
    const pv = E.previewPlant(s, it, hoverPlot);
    const p = HS.plotPos(hoverPlot);
    // 植える子の影
    const probe = it.kind === 'kid' ? s.kids[it.id] : { id: 'anc_' + it.trait, traits: [it.trait], looks: D.ANCIENT[it.trait].looks, ancient: true, name: '' };
    A.tree(ctx, probe, p.x, p.y + 4, 0.6, { growth: 0.55, t, alpha: 0.55 });
    if (!pv) return;
    if (pv.length && pv[0].self) {
      drawFruit(ctx, s, { traits: pv[0].traits, combo: pv[0].combo, kind: 'self', pa: hoverPlot }, { x: p.x, y: p.y - 92 }, t, true, 0.95);
      return;
    }
    for (const f of pv) {
      const q = HS.plotPos(f.plot);
      ctx.save();
      ctx.strokeStyle = 'rgba(255,240,170,0.85)'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
      ctx.lineDashOffset = -t * 10;
      ctx.beginPath(); ctx.moveTo(p.x, p.y - 30); ctx.lineTo(q.x, q.y - 30); ctx.stroke();
      ctx.restore();
      drawFruit(ctx, s, { traits: f.traits, combo: f.combo, kind: 'pair' }, { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 - 62 }, t, true, 0.95);
    }
  }

  function drawFallen(ctx, s, t) {
    fallen = fallen.filter((x) => t - x.t0 < 1.2);
    for (const x of fallen) {
      const q = (t - x.t0) / 1.2;
      drawFruit(ctx, s, x.f, { x: x.p.x, y: x.p.y + q * q * 160 }, t, false, 1 - q);
    }
  }

  function drawKids(ctx, s, t) {
    kidPos = {};
    const ids = s.roster.slice();
    // 帰ってきて、まだ植えていない子
    const pend = s.pend.filter((p) => p.kind === 'kid').map((p) => p.id);
    const all = ids.concat(pend);
    const n = all.length;
    const gap = Math.min(92, 720 / Math.max(1, n));
    const x0 = HG.cx - gap * (n - 1) / 2;
    all.forEach((id, i) => {
      const k = s.kids[id];
      let x = x0 + i * gap, y = ROW_Y;
      const picked = party.indexOf(id) >= 0;
      const isPend = pend.indexOf(id) >= 0;
      if (picked) y -= 10;
      // 生まれたばかり
      const b = births.find((q) => q.id === id);
      let sc = 0.8, alpha = 1, hop = 0;
      if (b) {
        const q = (t - b.t0) / 0.9;
        if (q < 1) {
          const e = U.ease(q);
          x = U.lerp(b.from.x, x, e); y = U.lerp(b.from.y, y, e) - Math.sin(q * Math.PI) * 60;
          sc = 0.8 * Math.max(0.2, q); hop = 0.5;
        } else births.splice(births.indexOf(b), 1);
      }
      kidPos[id] = { x, y };
      if (picked) {
        ctx.save();
        ctx.fillStyle = 'rgba(255,245,200,0.6)';
        ctx.beginPath(); ctx.ellipse(x, y + 2, 24, 8, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(240,190,80,0.95)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(x, y + 2, 24, 8, 0, 0, TAU); ctx.stroke();
        ctx.restore();
      }
      if (isPend) alpha = 0.92;
      A.kid(ctx, k, x, y, sc, { t, phase: i * 1.3, hop, alpha, face: x < HG.cx ? 1 : -1 });
      const showName = true;
      if (showName) {
        ctx.save();
        ctx.font = (picked ? 'bold ' : '') + '12px "Malgun Gothic", "Noto Sans KR", "NanumGothic",sans-serif'; ctx.textAlign = 'center';
        ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,253,240,0.92)';
        ctx.strokeText(k.name, x, y + 18); ctx.fillStyle = picked ? '#7a4a10' : '#3f2f1f'; ctx.fillText(k.name, x, y + 18);
        // 特徴のしるし
        const ic = k.traits.slice(); const c = E.combo(k); if (c) ic.push(c);
        ic.forEach((tr, j) => A.drawIcon(ctx, tr, x + (j - (ic.length - 1) / 2) * 15, y + 32, 13));
        ctx.restore();
      }
    });
  }

  function drawAmbient(ctx, t) {
    for (const a of ambient) {
      const x = a.x + Math.sin(t * a.sp + a.ph) * 30, y = a.y + Math.cos(t * a.sp * 0.7 + a.ph) * 14;
      ctx.fillStyle = 'rgba(255,250,215,' + (0.35 + Math.sin(t * 2 + a.ph) * 0.25) + ')';
      ctx.beginPath(); ctx.arc(x, y, 1.6, 0, TAU); ctx.fill();
    }
  }

  // テスト用
  HS.debug = function () {
    return { sel, hoverPlot, hoverFruit, hoverKid, party: party.slice(), kidPos: JSON.parse(JSON.stringify(kidPos)) };
  };
  HS.fruitPos = fruitPos;
  HS.setParty = function (ids) { party = ids.slice(0, 3); renderPanel(); };
})(typeof window !== 'undefined' ? window : globalThis);
