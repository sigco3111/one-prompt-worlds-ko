// ふみあと崖町 ― 出来事・想像（目線モード）・発見・夜市の灯（DOMに依存しない）
(function (G) {
  'use strict';
  const FM = G.FM;
  const D = FM.D, U = FM.U, Wd = FM.World;
  const { idx } = Wd;
  const W = D.W, N = D.W * D.H;
  const CN = (c) => D.COMS[c].name;
  const xy = (i) => [i % W, (i / W) | 0];
  const SIM = () => FM.Sim;

  // ---------------- 出来事（思い出帳・知らせ） ----------------
  let evId = 1;
  function event(S, text, kind, cell, o) {
    o = o || {};
    const e = { id: S.book.length + 1, day: SIM().dayOf(S), hour: SIM().hourOf(S), text, kind, cell: cell === undefined ? -1 : cell, big: !!o.big, who: o.who, title: o.title || '', thumb: null };
    if (!o.noBook) S.book.push(e);
    S.feed.push({ id: evId++, text, kind, cell: e.cell, big: !!o.big, title: o.title || '', who: o.who, t: 0 });
    if (S.feed.length > 40) S.feed.splice(0, S.feed.length - 40);
    return e;
  }
  function note(S, text, kind, cell, o) { return event(S, text, kind || 'note', cell, Object.assign({ noBook: true }, o || {})); }

  // ---------------- 発見（施設の相互作用） ----------------
  const DISC = {
    warmrack: { name: "따뜻한 건조장", text: "불의 연기와 열이 건조장에 닿았습니다. 벤 덩굴이 보송보송하게 빨리 마릅니다! (건조장 작업 2배)" },
    grill: { name: "숯불구이", text: "어시장 곁에 불이 피었습니다. 저녁에는 숯불구이 냄새에 모두 모여듭니다!" },
    cozyhouse: { name: "따뜻한 집", text: "연기가 지나는 길의 집. 불지기에게는 더없이 따스한 곳이라네요." },
    smokyhouse: { name: "연기 찬 집", text: "연기 바로 위의 집에서 주민이 콜록거립니다. 불지기라면 괜찮을 텐데요." },
    calmbee: { name: "얌전한 벌", text: "연기를 쐰 벌이 얌전해졌습니다. 꿀이 많이 나옵니다!" },
    flour: { name: "밀가루와 빵", text: "풍차에서 빻은 밀가루가 곁의 빵 가마로 향합니다. 갓 구운 빵 냄새가 절벽을 타고 올라갑니다." },
    honeyflower: { name: "꽃과 꿀", text: "꽃밭 곁의 공방. 벌들이 꽃을 돌며 꿀이 늘었습니다." },
    viewbench: { name: "전망 좋은 벤치", text: "바다가 보이는 가장자리의 벤치. 어르신들이 앉아 한참 수평선을 바라봅니다." },
    hammerkids: { name: "망치 소리 구경", text: "깡, 깡. 망치 소리에 이끌려 아이들이 구경 왔습니다." },
    lampway: { name: "등불 켜진 밤길", text: "가로등이 비추는 길을 밤에도 사람들이 다닙니다." },
    flags: { name: "알록달록 깃발", text: "직조 공방과 염색장이 갖춰져 마을에 알록달록한 깃발을 달았습니다!" },
    tavernsong: { name: "선술집 노래", text: "세 일족이 선술집에 모였습니다. 누군가 노래를 시작하고 모두 춤추기 시작합니다." },
  };
  function discover(S, key, cell, a) {
    if (S.discover[key]) return false;
    S.discover[key] = { day: SIM().dayOf(S), by: a ? a.id : null };
    const d = DISC[key];
    event(S, d.text, 'disc', cell, { big: true, title: "발견: " + d.name, who: a ? a.id : undefined });
    SIM().gain(S, 5, cell, 'disc');
    return true;
  }
  function checkTavern(S, b) {
    const coms = new Set();
    for (const a of S.agents) if (a.act && a.act.bld === b.id && a.act.phase === 'do') coms.add(a.com);
    if (coms.size >= 3) discover(S, 'tavernsong', SIM().bSpot(b));
  }

  // ---------------- 出会い ----------------
  const UNLOCK_BY_PAIR = { fire_fish: 'fish_fire', fire_vine: 'fire_vine', fish_vine: 'fish_vine' };
  function unlock(S, uid) {
    if (S.unlockDone[uid]) return;
    S.unlockDone[uid] = SIM().dayOf(S);
    const u = D.UNLOCKS[uid];
    const names = [];
    for (const it of u.items) {
      if (it === 'longbridge') { S.w.longBridge = true; names.push("긴 현수교"); continue; }
      S.unlocked[it] = true;
      names.push((D.B[it] || D.R[it]).name);
    }
    event(S, u.text, 'unlock', -1, { big: true, title: "새 건설 방법: " + names.join(" · ") });
  }
  function onMeet(S, a, b) {
    const key = a.com < b.com ? a.com + '_' + b.com : b.com + '_' + a.com;
    if (!S.met[key]) {
      S.met[key] = { day: SIM().dayOf(S), a: a.id, b: b.id };
      event(S, a.name + " (" + CN(a.com) + ")와 " + b.name + " (" + CN(b.com) + ")가 처음으로 이야기를 나눴습니다.", 'firstmeet', a.cell, { big: true, title: "첫 만남: " + CN(a.com) + ' × ' + CN(b.com), who: a.id });
      SIM().gain(S, 6, a.cell, 'meet');
      if (a.com === 'fire' || b.com === 'fire') unlock(S, 'dig');
      if (UNLOCK_BY_PAIR[key]) unlock(S, UNLOCK_BY_PAIR[key]);
      if (a.com === 'bee' || b.com === 'bee') { S.beeKnown = true; unlock(S, 'bee'); }
      let pairs = 0;
      for (const k of ['fire_fish', 'fire_vine', 'fish_vine']) if (S.met[k]) pairs++;
      if (pairs >= 2) unlock(S, 'tavern');
      S.lanternDirty = true;
      if (!S.flags.hintLantern) { S.flags.hintLantern = 1; setHint(S, 'lantern'); }
    } else {
      if ((a.acq[b.id] || 0) === 1) note(S, a.name + "와 " + b.name + "가 만났습니다.", 'meet', a.cell, { who: a.id });
      if ((a.acq[b.id] || 0) === 3) event(S, a.name + "와 " + b.name + "는 아주 친해졌습니다.", 'friend', a.cell, { who: a.id });
    }
  }

  function onNewZone(S, a, z) {
    const key = 'zone_' + a.com + '_' + z;
    if (S.flags[key]) return;
    S.flags[key] = 1;
    const own = { fish: "해변", fire: "갱도", vine: "덩굴 직조공의 숲", bee: "갈라진 골짜기" };
    if (z === "바람개비 광장" && a.com !== 'vine') event(S, a.name + "가 " + CN(a.com) + " 일족으로서는 처음으로 절벽 위 광장에 섰습니다.", 'zone', a.cell, { who: a.id, big: true, title: "절벽 위로" });
    else if (Object.values(own).includes(z) && own[a.com] !== z) event(S, a.name + "가 처음으로 " + z + "에 왔습니다.", 'zone', a.cell, { who: a.id });
  }
  function onVisit(S, a, com) { a.visited = a.visited || {}; a.visited[com] = 1; }

  function onTrade(S, a, g, b, hub) {
    const key = 'trade_' + g + '_' + a.com;
    if (S.flags[key]) return;
    S.flags[key] = 1;
    const place = b ? D.B[b.type].name : (hub ? (S.w.spots.find(s => s.id === hub) || {}).label : '');
    event(S, a.name + "가 " + place + "에서 " + D.GOODS[g].name + " 물건을 얻었습니다." + CN(a.com) + "와 " + CN(D.GOODS[g].needCom || a.com) + "의 첫 거래.", 'trade', a.cell, { who: a.id });
  }

  function onArrive(S, a, act) {
    if (act.type === 'play' && act.label === "골짜기 너머를 보다" && !S.beeSeen && a.com === 'vine' && S.time >= 30) {
      S.beeSeen = true;
      event(S, a.name + "가 갈라진 골짜기 끝에서 건너편을 보고 있습니다. 골짜기 건너 바위에 누군가 사는 모양입니다.", 'zone', a.cell, { big: true, title: "골짜기 너머", who: a.id });
    }
  }

  function firstCraft(S, b, a) {
    const t = { forge: "깡, 깡. 대장간에 불이 들어왔습니다." + a.name + "가 망치를 휘두릅니다.", kiln: "유리 가마에 불이 들어왔습니다." + a.name + "가 붉은 유리를 불고 있습니다.", market: "어시장이 문을 열었습니다." + a.name + "가 아침에 잡은 물고기를 늘어놓습니다.", smoke: "훈제 오두막에서 좋은 냄새가 나는 연기가 오릅니다.", loom: "직조 공방에서 " + a.name + "가 첫 천을 짰습니다.", dye: "염색장 천이 바닷바람에 색을 날립니다.", wax: "밀랍 공방에 달콤한 냄새가 퍼집니다.", mill: "풍차 날개가 천천히 돌기 시작합니다.", bakery: "빵 가마에서 갓 구운 냄새가 납니다!", rack: "건조장에 갓 벤 덩굴이 줄줄이 늘어섰습니다.", tavern: "선술집에 불이 켜졌습니다." };
    if (t[b.type]) event(S, t[b.type], 'craft', SIM().bSpot(b), { who: a.id, big: !!D.B[b.type].special, title: D.B[b.type].special ? CN(D.B[b.type].special) + "의 자랑스러운 가게" : '' });
    if (b.type === 'mill') unlock(S, 'mill');
    S.lanternDirty = true;
  }
  function onJob(S, a, s) {
    note(S, a.name + "가 " + D.B[s.type].name + "에서 일하기 시작했습니다.", 'job', SIM().bSpot(s), { who: a.id });
  }

  function onBuild(S, s, moved) {
    if (moved) return;
    if (!S.flags.built) {
      S.flags.built = 1;
      event(S, "바람의 목수가 절벽마을에서 처음으로 " + structName(s) + " 건설을 마쳤습니다.", 'build', structCell(s), { title: "첫 건설" });
    }
    if (s.kind !== 'building' && s.kind !== 'dig' && S.hint && S.hint.id === 'build') setHint(S, 'watch');
    if (s.kind === 'building' && s.type === 'house' && !s.com) note(S, "아직 어느 일족도 이 집까지 올 수 없는 것 같습니다.", 'warn', structCell(s));
  }
  function structName(s) {
    if (s.kind === 'building') return D.B[s.type].name;
    if (s.kind === 'dig') return "터널";
    if (s.kind === 'plat') return s.span === 'bridge' ? "다리" : "테라스";
    return D.R[s.kind].name;
  }
  function structCell(s) {
    if (s.kind === 'building') return idx(s.x + (s.w >> 1), s.y + s.h - 1);
    const c = s.cells[Math.floor(s.cells.length / 2)];
    return idx(c[0], c[1]);
  }
  function onWorldChange(S) { S.lanternDirty = true; S.dreamCheckAll = true; }

  // ---------------- 夜市の灯 ----------------
  function specialOf(c) { return Object.keys(D.B).filter(k => D.B[k].special === c); }
  function updateLanterns(S) {
    const w = S.w;
    const plaza = idx(D.PLAZA[0], D.PLAZA[1]);
    for (const c of SIM().COM_KEYS) {
      const L = S.lantern[c];
      if (c === 'bee' && !S.beeKnown) continue;
      const r = Wd.search(w, SIM().comHub(c), Wd.PROF.elder, { goal: plaza, noPath: true });
      L.road = !!r;
      L.roadCost = r ? r.cost : null;
      const others = (c === 'bee') ? ['fish', 'fire', 'vine'] : D.MAIN_COMS.filter(o => o !== c);
      const metN = others.filter(o => SIM().metComs(S, c, o)).length;
      L.metN = metN;
      // 縁：ほかの一族それぞれに「仲よし」（3回以上会った相手）がいる
      const fr = {};
      for (const a of S.agents) {
        if (a.com !== c) continue;
        for (const id in a.acq) { if (a.acq[id] < 3) continue; const b = SIM().agentById(S, id); if (b && b.com !== c) fr[b.com] = 1; }
      }
      L.friends = others.filter(o => fr[o]);
      L.bond = c === 'bee' ? L.friends.length >= 1 : L.friends.length >= others.length;
      // 品：自慢の工房の品が、ほかの一族に売れた
      const sp = SIM().buildings(S, s => D.B[s.type].special === c);
      L.hasShop = sp.length > 0;
      L.sales = sp.reduce((n, s) => n + (s.sales || 0), 0);
      L.goods = sp.some(s => s.cycles > 0) && L.sales >= 2;
      const lit = L.road && L.bond && L.goods;
      if (lit && !L.lit) {
        L.lit = true;
        event(S, CN(c) + "의 불이 켜졌습니다." + { fish: "어르신을 포함한 어부들도 절벽 위로 올라올 수 있습니다.", fire: "불지기들이 하늘 아래 광장까지 걸어올 수 있습니다.", vine: "직조공의 자랑스러운 물건이 야시장을 기다립니다.", bee: "양봉가들도 야시장에 꿀을 가져올 수 있습니다." }[c], 'lantern', idx(D.PLAZA[0], D.PLAZA[1]), { big: true, title: "야시장의 불빛: " + CN(c) });
        SIM().gain(S, 12, idx(D.PLAZA[0], 24), 'lantern');
        unlock(S, 'stall');
      } else if (!lit && L.lit && S.market.state === 'none') {
        L.lit = false;
        note(S, CN(c) + "의 불이 꺼졌습니다." + (!L.road ? "광장으로 가는 길이 끊긴 모양입니다." : ''), 'warn', -1);
      }
    }
    const allLit = D.MAIN_COMS.every(c => S.lantern[c].lit);
    if (allLit && S.market.state === 'none') {
      const h = SIM().hourOf(S), d = SIM().dayOf(S);
      S.market = { state: 'prep', day: h < 15 ? d : d + 1, bees: !!S.lantern.bee.lit };
      event(S, "세 일족의 불빛이 모두 켜졌습니다! " + (S.market.day === d ? "오늘" : "내일") + " 저녁에 절벽 위 바람개비 광장에서 첫 야시장이 열립니다.", 'market', idx(D.PLAZA[0], D.PLAZA[1]), { big: true, title: "야시장 준비를 마쳤습니다." });
    }
  }

  function marketTick(S) {
    const mk = S.market;
    const h = SIM().hourOf(S), d = SIM().dayOf(S);
    if (mk.state === 'prep' && d >= mk.day && h >= 18 && h < 23) {
      mk.state = 'on'; mk.start = S.time; mk.count = (mk.count || 0) + 1;
      mk.bees = !!S.lantern.bee.lit;
      for (const a of S.agents) { if (a.act && a.act.type !== 'market') { a.act = null; a.path = null; a.hidden = false; a.carry = null; } }
      event(S, mk.count === 1 ? "절벽 위에 불이 켜집니다. 첫 야시장이 시작됩니다!" : "오늘 밤에도 야시장이 열렸습니다.", 'market', idx(D.PLAZA[0], D.PLAZA[1]), { big: true, title: mk.count === 1 ? "첫 야시장" : "야시장" });
    }
    if (mk.state === 'on' && (h >= 23.4 || h < 6)) {
      mk.state = 'done';
      mk.next = d + 3;
      if (mk.count === 1) S.flags.ending = 1;
      for (const a of S.agents) { if (a.act && a.act.type === 'market') { a.act = null; a.path = null; } }
    }
    if (mk.state === 'done' && d >= mk.next && h < 15) {
      mk.state = 'prep'; mk.day = d;
      note(S, "오늘 저녁에도 절벽 위에서 야시장이 열립니다.", 'market', idx(D.PLAZA[0], D.PLAZA[1]));
    }
  }

  // ---------------- ふみあとの札 ----------------
  function dawnMarkers(S) {
    const tr = S.tr, w = S.w;
    const seen = new Uint8Array(N);
    const found = [];
    for (let i = 0; i < N; i++) {
      if (seen[i] || tr.day[i] < 2) continue;
      // 塊を集める
      const q = [i]; seen[i] = 1;
      const cells = [];
      let sum = 0;
      while (q.length) {
        const c = q.pop();
        cells.push(c); sum += tr.day[c];
        const x = c % W, y = (c / W) | 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= D.H) continue;
          const n = idx(nx, ny);
          if (!seen[n] && tr.day[n] >= 2) { seen[n] = 1; q.push(n); }
        }
      }
      if (cells.length >= 5 && sum >= 14) found.push({ cells, sum });
    }
    found.sort((a, b) => b.sum - a.sum);
    // 既存の札の更新・解消
    for (const m of S.markers) {
      if (m.done) continue;
      let avg = 0;
      for (const c of m.cells) avg += tr.climb[c];
      avg /= m.cells.length;
      let today = 0;
      for (const c of m.cells) today += tr.day[c];
      m.today = today;
      if (SIM().dayOf(S) - m.day >= 1 && today < 2) {
        m.done = SIM().dayOf(S);
        event(S, "어제는 아무도 저 절벽을 오르지 않았습니다. 발자국이 조금씩 사라집니다." + (m.byText ? " (" + m.byText + ")" : ''), 'trailgone', m.cell, { title: "발자국이 사라지는 중" });
      }
    }
    S.markers = S.markers.filter(m => !m.done || SIM().dayOf(S) - m.done < 2);
    let made = 0;
    for (const f of found) {
      if (made >= 3) break;
      const overlap = S.markers.find(m => !m.done && m.cells.some(c => f.cells.includes(c)));
      // 目的の集計
      const pc = {};
      for (const c of f.cells) {
        const o = S.purpose.get(c);
        if (!o) continue;
        for (const k in o) pc[k] = (pc[k] || 0) + o[k];
      }
      const keys = Object.keys(pc).sort((a, b) => pc[b] - pc[a]);
      const coms = {};
      for (const k of keys) { const [c] = k.split('|'); coms[c] = (coms[c] || 0) + pc[k]; }
      const comTop = Object.keys(coms).sort((a, b) => coms[b] - coms[a]);
      const purposes = keys.slice(0, 3).map(k => ({ com: k.split('|')[0], p: k.split('|')[1], n: pc[k] }));
      let top = f.cells[0];
      for (const c of f.cells) if (((c / W) | 0) < ((top / W) | 0)) top = c;
      const cnt = Math.round(f.sum / Math.max(4, f.cells.length * 0.6));
      if (overlap) { overlap.purposes = purposes; overlap.count = cnt; overlap.day2 = SIM().dayOf(S); continue; }
      const m = { id: 'm' + (S.markerId = (S.markerId || 0) + 1), cell: top, cells: f.cells, day: SIM().dayOf(S), purposes, coms: comTop, count: cnt, byText: comTop.map(CN).join("와 ") + " 쪽 주민들" };
      S.markers.push(m);
      made++;
      const p0 = purposes[0];
      event(S, "새 발자국: " + (p0 ? CN(p0.com) + " 쪽 사람들이 「" + p0.p + "」 하며 " : '') + "어제 이곳을 여러 번 올랐습니다.", 'trail', top, { big: !S.flags.firstTrail, title: "새 발자국" });
      if (!S.flags.firstTrail) { S.flags.firstTrail = 1; setHint(S, 'trail', top); }
    }
  }

  // ---------------- 新しい住民 ----------------
  const ENTRY = { fish: [5, 98], fire: [130, 81], vine: [110, 24], bee: [198, 25] };
  function dawnNewcomers(S) {
    if (SIM().dayOf(S) < 2) return;
    if (S.agents.length >= 44) return;
    const order = U.shuffle(S.rng, ['fish', 'fire', 'vine', 'bee']);
    let made = 0;
    for (const c of order) {
      if (c === 'bee' && !S.beeKnown) continue;
      if (made >= 2) break;
      const hs = SIM().buildings(S, s => s.type === 'house' && s.com === c && !s.nature && s.residents.length < D.B.house.cap);
      if (!hs.length) continue;
      const mates = S.agents.filter(a => a.com === c);
      const mood = mates.reduce((s, a) => s + a.mood, 0) / Math.max(1, mates.length);
      if (mood < 48) continue;
      const h = hs[0];
      const r = S.rng();
      const kids = h.residents.map(id => SIM().agentById(S, id)).filter(Boolean);
      const age = r < 0.62 ? 'adult' : r < 0.88 ? 'child' : 'elder';
      const sex = S.rng() < 0.5 ? 'm' : 'f';
      const pool = D.NAMES[c][sex].filter(n => !S.agents.some(a => a.name === n));
      if (!pool.length) continue;
      const name = U.pick(S.rng, pool);
      const a = SIM().spawnAgent(S, { name, com: c, age, sex, traits: [U.pick(S.rng, D.TRAITS)], courage: age === 'child' ? 12 + Math.floor(S.rng() * 6) : undefined, look: { skin: Math.floor(S.rng() * 4), hair: Math.floor(S.rng() * 7), beard: sex === 'm' && age !== 'child' && S.rng() < 0.4 ? 1 : 0, hat: S.rng() < 0.5 ? 1 : 0 }, newcomer: true }, h.id);
      h.residents.push(a.id);
      const e = ENTRY[c];
      SIM().setCell(S, a, idx(e[0], e[1]));
      a.bubble = { icon: 'star', t: 0, dur: 3 };
      const how = { fish: "배를 타고", fire: "갱도 안쪽 마을에서", vine: "바람을 타고", bee: "동쪽 들판을 건너" }[c];
      event(S, how + ", " + CN(c) + "의 " + name + "가 이사 왔습니다. 새집에서 사는 모양입니다.", 'arrive', idx(e[0], e[1]), { who: a.id, title: "새 주민" });
      S.stats.arrivals++;
      SIM().gain(S, 4, idx(e[0], e[1]), 'arrive');
      made++;
    }
  }

  function dawn(S) {
    const d = SIM().dayOf(S);
    note(S, d + "일째 아침.", 'day', -1);
    dawnMarkers(S);
    for (const s of SIM().buildings(S, s => s.type === 'house' && !s.nature && !s.residents.length)) SIM().assignHouse(S, s);
    dawnNewcomers(S);
    for (const a of S.agents) { if (!a.dream || a.dream.done) a.dream = null; }
    S.wantSave = true;
  }

  // ---------------- 想像（目線モード） ----------------
  // sketch: 描く絵の部品。test: 叶ったかどうかの判定
  const P = (x, y) => idx(x, y);
  const SCRIPT = {
    piko: [
      (S, a) => ({ key: 'piko_up', kind: 'connect', text: "저 위에 반짝이는 건 뭘까? 누가 사는 집일까? 올라가 보고 싶지만 여기부터는 무서워서 못 올라가겠어.", sketch: [{ t: 'stairs', from: [56, 86], to: [58, 70] }, { t: 'glow', at: [63, 69] }, { t: 'people', at: [61, 70], com: 'fire', n: 1 }], focus: [58, 80], test: { t: 'reach', from: P(56, 86), to: P(59, 70) } }),
      (S, a) => SIM().metComs(S, 'fish', 'fire') ? ({ key: 'piko_top', kind: 'connect', text: "절벽 꼭대기에서는 바다가 어디까지 보일까! 언젠가 가장 높은 곳까지 올라가고 싶어.", sketch: [{ t: 'stairs', from: [61, 70], to: [75, 46] }, { t: 'ladder', x: 74, y0: 26, y1: 45 }, { t: 'star', at: [80, 22] }], focus: [70, 50], test: { t: 'reach', from: P(30, 98), to: P(86, 25) } }) : null,
    ],
    ru: [
      (S, a) => ({ key: 'ru_altar', kind: 'build', text: "하늘이 보이는 이 바위턱에서 화로의 불을 기리고 싶어. 불의 제단이 있으면 다 함께 올 수 있을 텐데.", sketch: [{ t: 'bld', b: 'altar', site: siteNear(S, 'altar', 64, 56, 4) }], focus: [64, 54], test: { t: 'bld', types: ['altar'] } }),
      (S, a) => hasB(S, 'altar') ? ({ key: 'ru_forge', kind: 'build', text: "저 위 바위턱에 굴뚝 달린 대장간이 있다면…. 망치 소리는 바다까지 닿고, 밤에는 불티가 절벽을 비출 거야.", sketch: [{ t: 'bld', b: 'forge', site: siteNear(S, 'forge', 71, 46, 4) }, { t: 'sparks', at: [73, 42] }], focus: [70, 48], test: { t: 'bld', types: ['forge', 'kiln'] } }) : null,
      (S, a) => SIM().metComs(S, 'fish', 'fire') ? ({ key: 'ru_beach', kind: 'meet', text: "해변 아이가 말한 「조개 아치」를 보고 싶어. 해변까지 내려가는 길이 있으면 좋겠다.", sketch: [{ t: 'path', from: [59, 70], to: [48, 98] }, { t: 'shell', at: [48, 96] }], focus: [52, 86], test: { t: 'reach', from: P(79, 70), to: P(48, 98) } }) : null,
    ],
    gram: [
      (S, a) => ({ key: 'gram_forge', kind: 'build', text: "화로를 그냥 피워 두기만 하기엔 아까워. 여기 대장간이 있으면 도구도 낚싯바늘도 만들 텐데.", sketch: [{ t: 'bld', b: 'forge', site: siteNear(S, 'forge', 79, 70, 10) }], focus: [79, 66], test: { t: 'bld', types: ['forge', 'kiln'] } }),
    ],
    ilsa: [
      (S, a) => S.unlocked.dig ? ({ key: 'ilsa_tunnel', kind: 'connect', text: "무너진 옛 갱도를 다시 파면 절벽 위로 나갈 수 있을 거야. 수직 통로에 도르래를 달면 오벤 어르신도 밖으로 나오실 수 있지.", sketch: [{ t: 'lift', x: 85, y0: 25, y1: 62 }, { t: 'star', at: [85, 23] }], focus: [85, 45], test: { t: 'reach', from: P(79, 70), to: P(86, 25) } }) : null,
    ],
    thomas: [
      (S, a) => ({ key: 'thomas_market', kind: 'build', text: "해변에서 잡은 물고기를 더 많은 이에게 맛보여 주고 싶어. 어시장이 있으면 멀리서도 찾아올 텐데.", sketch: [{ t: 'bld', b: 'market', site: siteNear(S, 'market', 43, 98, 8) }], focus: [43, 95], test: { t: 'bld', types: ['market', 'smoke'] } }),
      (S, a) => {
        const f = SIM().buildings(S, s => s.type === 'forge')[0];
        if (!f || !SIM().metComs(S, 'fish', 'fire')) return null;
        return { key: 'thomas_hooks', kind: 'connect', text: "낚싯바늘을 사러 갈 때마다 이 절벽을 오르려니 힘들구나…." + (S.unlocked.lift ? "도르래라도 있으면 좋겠어." : "편하게 오를 길이 있으면 좋으련만."), sketch: [{ t: S.unlocked.lift ? 'lift' : 'stairs', x: 53, y0: 72, y1: 97, from: [44, 98], to: [57, 71] }, { t: 'hook', at: [f.x + 1, f.y] }], focus: [55, 80], test: { t: 'reach', from: P(30, 98), to: SIM().bSpot(f), maxClimb: 2 } };
      },
    ],
    nelly: [
      (S, a) => S.unlocked.tavern ? ({ key: 'nelly_tavern', kind: 'build', text: "저녁에 일족과 상관없이 모두 함께 노래할 곳이 있으면 좋겠어.", sketch: [{ t: 'bld', b: 'tavern', site: siteNear(S, 'tavern', 40, 98, 14) }, { t: 'note', at: [40, 93] }], focus: [40, 95], test: { t: 'bld', types: ['tavern'] } })
        : ({ key: 'nelly_lamp', kind: 'place', text: "해변의 밤은 캄캄해. 아이들이 돌아오는 길에 등불 하나 있으면 안심인데.", sketch: [{ t: 'bld', b: 'lamp', site: siteNear(S, 'lamp', 50, 98, 6) }], focus: [50, 95], test: { t: 'near', types: ['lamp'], at: P(50, 98), r: 14 } }),
    ],
    bobbin: [
      (S, a) => ({ key: 'bobbin_top', kind: 'connect', text: "나도 이제 다리가 약해 바위를 못 오른다네. 그래도 죽기 전에 딱 한 번, 절벽 꼭대기에서 바다를 보고 싶구나.", sketch: [{ t: 'stairs', from: [40, 98], to: [57, 71] }, { t: 'stairs', from: [62, 70], to: [74, 47] }, { t: 'stairs', from: [66, 45], to: [75, 26] }, { t: 'star', at: [80, 22] }], focus: [62, 62], test: { t: 'reach', from: P(30, 98), to: P(86, 25), elder: 1 } }),
    ],
    oben: [
      (S, a) => ({ key: 'oben_sky', kind: 'connect', text: "하늘 아래서 다시 한 번 불을 둘러싸고 싶구나. 이 다리로는 사다리도 바위도 못 오르지만 말이야.", sketch: [{ t: 'stairs', from: [62, 70], to: [67, 56] }, { t: 'star', at: [66, 52] }], focus: [64, 60], test: { t: 'reach', from: P(79, 70), to: P(64, 56), elder: 1 } }),
      (S, a) => ({ key: 'oben_plaza', kind: 'connect', text: "절벽 위 광장에서 야시장을 연다고? 나도 걸어갈 수 있으면 좋겠구나.", sketch: [{ t: 'stairs', from: [64, 56], to: [74, 46] }, { t: 'stairs', from: [66, 45], to: [75, 26] }, { t: 'stalls', x0: 80, x1: 92, y: 25 }], focus: [72, 40], test: { t: 'reach', from: P(79, 70), to: P(86, 25), elder: 1 } }),
    ],
    silva: [
      (S, a) => ({ key: 'silva_market', kind: 'market', text: "언젠가 이 광장에서 야시장을 열 수 있다면…. 해변 사람도, 땅 밑 사람도 모두 걸어올 길만 있다면 말이야.", sketch: [{ t: 'stalls', x0: 79, x1: 93, y: 25 }], focus: [86, 22], test: { t: 'market' } }),
    ],
    jorun: [
      (S, a) => hasWarmTop(S) ? ({ key: 'jorun_warm', kind: 'synergy', text: "아래에서 올라오는 이 따뜻한 연기…. 여기에 건조장을 두면 덩굴이 금세 마르겠어.", sketch: [{ t: 'bld', b: 'rack', site: warmSite(S) }, { t: 'steam', at: warmSiteXY(S) }], focus: warmSiteXY(S), test: { t: 'disc', key: 'warmrack' } }) :
        ({ key: 'jorun_rack', kind: 'build', text: "절벽에서 벤 덩굴을 바로 말릴 곳이 필요해. 바닷바람이 잘 통하면 좋겠어.", sketch: [{ t: 'bld', b: 'rack', site: siteNear(S, 'rack', 79, 25, 6) }], focus: [79, 23], test: { t: 'bld', types: ['rack'] } }),
      (S, a) => hasWarmTop(S) && !S.discover.warmrack ? ({ key: 'jorun_warm2', kind: 'synergy', text: "아래에서 올라오는 이 따뜻한 연기…. 연기가 지나는 곳에 건조장을 두면 덩굴이 금방 마를 거야.", sketch: [{ t: 'bld', b: 'rack', site: warmSite(S) }, { t: 'steam', at: warmSiteXY(S) }], focus: warmSiteXY(S), test: { t: 'disc', key: 'warmrack' } }) : null,
    ],
    elda: [
      (S, a) => ({ key: 'elda_bench', kind: 'place', text: "광장 가장자리에 벤치가 있으면 하루 종일 바다를 바라볼 수 있을 텐데.", sketch: [{ t: 'bld', b: 'bench', site: siteNear(S, 'bench', 77, 25, 3) }], focus: [77, 23], test: { t: 'disc', key: 'viewbench' } }),
    ],
    finn: [
      (S, a) => ({ key: 'finn_bees', kind: 'connect', text: "골짜기 건너에서 윙윙 나는 건 뭘까? 다리가 있으면 단숨에 건널 텐데!", sketch: [{ t: 'bridge', x0: 158, x1: 165, y: 25 }, { t: 'bee', at: [170, 36] }], focus: [162, 28], test: { t: 'reach', from: P(150, 25), to: P(170, 40) } }),
    ],
    hanika: [
      (S, a) => ({ key: 'hanika_flowers', kind: 'place', text: "벌통 주변에 꽃이 더 많으면 좋겠다. 벌들이 마음에 들어 할 거야.", sketch: [{ t: 'bld', b: 'flower', site: siteNear(S, 'flower', 184, 25, 6) }], focus: [184, 23], test: { t: 'near', types: ['flower'], at: P(184, 25), r: 10 } }),
      (S, a) => S.unlocked.mill ? ({ key: 'hanika_mill', kind: 'build', text: "저 오래된 풍차가 다시 돌면…. 밀을 빻아 꿀빵을 구울 수 있을 텐데.", sketch: [{ t: 'bld', b: 'mill', site: siteNear(S, 'mill', 186, 25, 6) }], focus: [186, 22], test: { t: 'bld', types: ['mill'] } }) : null,
    ],
    bald: [
      (S, a) => ({ key: 'bald_up', kind: 'connect', text: "나도 다시 들판의 꽃을 보고 싶어…. 하지만 이제 이 사다리는 못 올라가겠구나.", sketch: [{ t: 'stairs', from: [166, 52], to: [159, 26] }, { t: 'flower', at: [180, 24] }], focus: [164, 40], test: { t: 'reach', from: P(170, 52), to: P(180, 25), elder: 1 } }),
    ],
    pom: [
      (S, a) => ({ key: 'pom_bridge', kind: 'connect', text: "골짜기 건너 숲에 내 또래가 있어! 같이 놀고 싶다.", sketch: [{ t: 'bridge', x0: 158, x1: 165, y: 25 }, { t: 'people', at: [150, 25], com: 'vine', n: 1 }], focus: [160, 26], test: { t: 'reach', from: P(170, 40), to: P(140, 25) } }),
    ],
  };

  function siteNear(S, type, cx, cy, rad) {
    const s = Wd.findSite(S.w, type, cx, cy, rad);
    if (s) return { x: s.x, y: s.y };
    const def = D.B[type];
    return { x: cx - (def.w >> 1), y: cy - def.h + 1, guess: 1 };
  }
  function hasB(S, t) { return SIM().buildings(S, s => s.type === t).length > 0; }
  function hasWarmTop(S) {
    for (const p of S.w.plumes) if (p.src !== 'vent' && p.cells.length > 6) return true;
    return false;
  }
  function warmSiteXY(S) {
    for (const p of S.w.plumes) {
      if (p.src === 'vent') continue;
      // 煙の通り道のうち、建てられる場所
      for (const [x, y] of p.cells) {
        const s = Wd.findSite(S.w, 'rack', x, y, 2);
        if (s) return [s.x + 1, s.y + 1];
      }
      const last = p.cells[p.cells.length - 1];
      if (last) return last;
    }
    return [80, 24];
  }
  function warmSite(S) { const [x, y] = warmSiteXY(S); return { x: x - 1, y: y - 1 }; }

  // 誰にでも起きる想像
  function genericDream(S, a) {
    // 1. 毎日のよじ登り
    const recent = a.pain.filter(p => S.time - p.t < 48 && p.cells && p.cells.length >= 6);
    if (recent.length >= 2) {
      const p = recent[recent.length - 1];
      let top = p.cells[0], bot = p.cells[0];
      for (const c of p.cells) { if (((c / W) | 0) < ((top / W) | 0)) top = c; if (((c / W) | 0) > ((bot / W) | 0)) bot = c; }
      const [tx, ty] = xy(top), [bx, by] = xy(bot);
      const purpose = p.purpose || "여기를 지나감";
      const texts = [
        "「" + purpose + "」 갈 때마다 이 바위를 오르기 힘들어. 계단이나 뭐라도 있으면 좋겠다.",
        "이 바위를 몇 번이나 올랐더라? 손이 미끄러질까 봐 조금 무서워.",
        "매일 이 절벽을 오르내려…. 짐까지 들면 더 힘들어.",
      ];
      return { key: 'pain_' + top, kind: 'connect', text: U.pick(S.rng, texts), sketch: [{ t: Math.abs(tx - bx) < 3 ? 'ladder' : 'stairs', x: tx, y0: ty, y1: by, from: [bx, by], to: [tx, ty] }], focus: [(tx + bx) >> 1, (ty + by) >> 1], test: { t: 'reach', from: bot, to: top, maxClimb: 2 } };
    }
    // 2. 行きたいのに行けない
    if (a.longing && S.time - a.longing.t < 48) {
      const L = a.longing;
      const [x, y] = xy(L.cell);
      const hc = SIM().homeCell(S, a);
      const [hx, hy] = xy(hc);
      return { key: 'long_' + L.g, kind: 'connect', text: L.label + " 물건이 필요하지만 파는 곳은 너무 멀거나 길이 없어….", sketch: [{ t: 'path', from: [hx, hy], to: [x, y] }, { t: 'good', g: L.g, at: [x, y - 2] }], focus: [(hx + x) >> 1, (hy + y) >> 1], test: { t: 'reach', from: hc, to: L.cell, maxCost: 80 } };
    }
    // 3. 一族の自慢の工房
    const spec = { fish: 'market', fire: 'forge', vine: 'loom', bee: 'wax' }[a.com];
    if (spec && S.unlocked[spec] && !SIM().buildings(S, s => D.B[s.type].special === a.com).length && a.age === 'adult') {
      const hub = D.COMS[a.com].hub;
      return { key: 'spec_' + a.com, kind: 'build', text: { fish: "어시장이 있으면 잡은 물고기를 다른 일족에도 전할 수 있을 텐데.", fire: "대장간이 있으면 화로 불로 도구를 만들 수 있을 텐데.", vine: "직조 공방이 있으면 밧줄도 천도 더 많이 짤 수 있을 텐데.", bee: "밀랍 공방이 있으면 꿀과 양초를 모두에게 나눠 줄 수 있을 텐데." }[a.com], sketch: [{ t: 'bld', b: spec, site: siteNear(S, spec, hub[0] + 6, hub[1], 10) }], focus: hub, test: { t: 'bld', types: specialOf(a.com) } };
    }
    // 4. 居心地
    const hc = SIM().homeCell(S, a);
    const [hx, hy] = xy(hc);
    if (a.age === 'child' && !SIM().buildings(S, s => s.type === 'swing').some(s => Math.abs(s.x - hx) < 20 && Math.abs(s.y - hy) < 8)) {
      return { key: 'swing_' + a.id, kind: 'place', text: "이 근처에 그네가 있으면 매일 탈 텐데!", sketch: [{ t: 'bld', b: 'swing', site: siteNear(S, 'swing', hx + 4, hy, 8) }], focus: [hx + 4, hy - 1], test: { t: 'near', types: ['swing'], at: hc, r: 20 } };
    }
    if (a.age === 'elder' && !S.discover.viewbench) {
      return { key: 'bench_' + a.id, kind: 'place', text: "바다가 보이는 곳에 앉아 느긋하게 쉬고 싶구나.", sketch: [{ t: 'bld', b: 'bench', site: siteNear(S, 'bench', hx - 3, hy, 8) }], focus: [hx - 3, hy - 1], test: { t: 'near', types: ['bench'], at: hc, r: 16 } };
    }
    // 5. 友だちに会いに
    for (const id in a.acq) {
      const b = SIM().agentById(S, id);
      if (!b || b.com === a.com || a.acq[id] < 2) continue;
      if (a.visited && a.visited[b.com]) continue;
      const bh = SIM().homeCell(S, b);
      const [bx, by] = xy(bh);
      return { key: 'visit_' + b.com, kind: 'meet', text: b.name + " 일족이 사는 곳을 한 번 찾아가 보고 싶어.", sketch: [{ t: 'path', from: [hx, hy], to: [bx, by] }, { t: 'people', at: [bx, by], com: b.com, n: 1 }], focus: [(hx + bx) >> 1, (hy + by) >> 1], test: { t: 'visit', com: b.com } };
    }
    return null;
  }

  // 何も望みがない時の、ちょっとした空想（依頼ではない）
  function musing(S, a) {
    const m = {
      fish: ["오늘 밤에는 큰 물고기를 잡을 것 같아.", "먼바다 너머에는 어떤 섬이 있을까."],
      fire: ["화로의 불이 오늘따라 아름다워.", "바위 속에서 뭔가 빛나는 걸 본 것 같아."],
      vine: ["바람 냄새가 바뀌었어. 내일은 맑으려나.", "이 덩굴로 무엇을 짤까?"],
      bee: ["벌 날갯소리를 들으면 마음이 편해져.", "꽃 냄새가 나."],
    };
    const kid = ["구름이 고래 같아!", "누구 같이 놀 사람!"];
    const arr = a.age === 'child' ? kid : m[a.com];
    const art = a.age === 'child' ? 'cloud' : { fish: 'fish', fire: 'flame', vine: 'leaf', bee: 'bee' }[a.com];
    const [x, y] = xy(a.cell >= 0 ? a.cell : SIM().homeCell(S, a));
    return { key: 'muse', kind: 'muse', text: U.pick(S.rng, arr), sketch: [{ t: art, at: [x + 3 * a.facing, y - 3] }], focus: [x, y - 1], test: null, muse: 1 };
  }

  function genDream(S, a) {
    const list = SCRIPT[a.id] || [];
    for (const f of list) {
      const d = f(S, a);
      if (!d) continue;
      if (a.dreamsDone.includes(d.key)) continue;
      if (testDream(S, a, d)) { a.dreamsDone.push(d.key); continue; }
      return d;
    }
    const g = genericDream(S, a);
    if (g && !a.dreamsDone.includes(g.key) && !testDream(S, a, g)) return g;
    return null;
  }

  function dreamFor(S, a) {
    if (a.dream && !a.dream.done) return a.dream;
    const d = genDream(S, a);
    if (d) { d.created = S.time; d.who = a.id; a.dream = d; return d; }
    if (!a.muse || S.time - a.muse.created > 6) { a.muse = musing(S, a); a.muse.created = S.time; }
    return a.muse;
  }

  function testDream(S, a, d) {
    const t = d.test;
    if (!t) return false;
    const w = S.w;
    if (t.t === 'reach') {
      const prof = t.elder ? Wd.PROF.elder : a.prof;
      const r = Wd.findPath(w, t.from, t.to, prof);
      if (!r) return false;
      if (t.maxCost && r.cost > t.maxCost) return false;
      if (t.maxClimb !== undefined) {
        let n = 0;
        for (const m of r.moves) if (Wd.CLIMBISH[m]) n++;
        if (n > t.maxClimb) return false;
      }
      return true;
    }
    if (t.t === 'bld') return SIM().buildings(S, s => t.types.includes(s.type)).length > 0;
    if (t.t === 'near') {
      const [x, y] = xy(t.at);
      return SIM().buildings(S, s => t.types.includes(s.type) && Math.abs(s.x - x) <= t.r && Math.abs(s.y - y) <= 6).length > 0;
    }
    if (t.t === 'disc') return !!S.discover[t.key];
    if (t.t === 'market') return S.market.state === 'on' || (S.market.count || 0) > 0;
    if (t.t === 'visit') return !!(a.visited && a.visited[t.com]);
    if (t.t === 'met') return SIM().metComs(S, a.com, t.com);
    return false;
  }

  function fulfill(S, a, d) {
    d.done = S.time;
    a.dreamsDone.push(d.key);
    a.mood = Math.min(100, a.mood + 22);
    a.bubble = { icon: 'heart', t: 0, dur: 3 };
    S.stats.dreams++;
    // 想像どおりの場所か
    let exact = false;
    const bs = (d.sketch || []).find(p => p.t === 'bld' && p.site);
    if (bs) {
      for (const s of SIM().buildings(S, s => s.type === bs.b || (d.test && d.test.types && d.test.types.includes(s.type)))) {
        if (Math.abs(s.x - bs.site.x) <= 3 && Math.abs(s.y - bs.site.y) <= 2) exact = true;
      }
    }
    const what = { connect: "꿈꾸던 길", build: "꿈꾸던 건물", place: "꿈꾸던 쉼터", meet: "만나고 싶던 마음", synergy: "떠오른 생각", market: "꿈" }[d.kind] || "상상";
    const tail = d.kind === 'build' || d.kind === 'place' ? (exact ? "상상하던 바로 그 자리에!" : "생각한 자리와 다르지만 이것도 좋아.") : '';
    event(S, a.name + "의 " + what + " 꿈이 이루어졌습니다." + tail, 'dream', a.cell, { who: a.id, big: true, title: a.name + "의 상상" });
    SIM().gain(S, exact ? 10 : 7, a.cell, 'dream');
    a.dream = null;
  }

  function checkDreams(S) {
    const list = S.agents;
    if (!list.length) return;
    const n = S.dreamCheckAll ? list.length : 3;
    S.dreamCheckAll = false;
    for (let k = 0; k < n; k++) {
      S.dreamIdx = ((S.dreamIdx || 0) + 1) % list.length;
      const a = list[S.dreamIdx];
      if (a.dream && !a.dream.done && testDream(S, a, a.dream)) fulfill(S, a, a.dream);
    }
  }

  // ---------------- ヒント ----------------
  const HINTS = {
    start: { text: "바다에 면한 큰 절벽. 해변에는 어부, 갱도에는 불지기, 절벽 위에는 덩굴 직조공이 살고 있습니다.\n드래그로 둘러보고 휠로 확대하거나 축소할 수 있습니다." },
    piko: { text: "해변 아이 피코가 매일 바위를 오릅니다. 바위의 흰 자국이 발자국입니다.\n피코를 클릭해 어떤 것을 보고 있는지 들여다보세요.", agent: 'piko' },
    build: { text: "아래 「길」에서 계단이나 사다리를 고르고 드래그해 놓아 보세요.\n주민이 꿈꾸던 곳이나 직접 고른 곳 모두 괜찮습니다." },
    watch: { text: "지은 것을 주민이 이용하는지 지켜보세요.\n왼쪽 위 속도 버튼이나 숫자 키로 시간을 빠르게 할 수 있습니다." },
    lantern: { text: "첫 만남! 만남은 새 건설 방법으로 이어집니다.\n오른쪽 위 「야시장의 불빛」에 야시장까지 남은 준비가 표시됩니다." },
    trail: { text: "아침이 되면 어제 여러 번 오른 장소에 발자국 표지가 섭니다.\n누가 무엇 때문에 올랐는지 표지를 클릭해 보세요." },
  };
  function setHint(S, id, cell) {
    if (S.flags['hint_' + id]) return;
    S.flags['hint_' + id] = 1;
    S.hint = Object.assign({ id, cell, t: 0 }, HINTS[id]);
  }

  // ---------------- 定期処理 ----------------
  function periodic(S) {
    if (S.lanternDirty || (S.lanternT = (S.lanternT || 0) + 1) > 6) { S.lanternDirty = false; S.lanternT = 0; updateLanterns(S); }
    marketTick(S);
    checkDreams(S);
    // 煙の家
    for (const [bid, info] of S.w.warm) {
      const b = S.w.structs.get(bid);
      if (!b || b.kind !== 'building') continue;
      if (b.type === 'house' && b.residents.length) {
        const fire = b.residents.some(id => { const a = SIM().agentById(S, id); return a && a.com === 'fire'; });
        const other = b.residents.some(id => { const a = SIM().agentById(S, id); return a && a.com !== 'fire'; });
        if (fire) discover(S, 'cozyhouse', SIM().bSpot(b));
        if (other) {
          discover(S, 'smokyhouse', SIM().bSpot(b));
          for (const id of b.residents) { const a = SIM().agentById(S, id); if (a && a.com !== 'fire') { a.mood = Math.max(20, a.mood - 0.08); if (!a.hidden && S.rng() < 0.01) a.bubble = { icon: 'cough', t: 0, dur: 1.5 }; } }
        }
      }
      if (b.type === 'wax') { /* 仕事の時に判定 */ }
    }
    const bs = SIM().buildings(S, s => !s.nature);
    const loom = bs.filter(s => s.type === 'loom'), dye = bs.filter(s => s.type === 'dye');
    if (loom.some(l => dye.some(d => Math.abs(l.x - d.x) < 10 && Math.abs(l.y - d.y) < 5))) discover(S, 'flags', SIM().bSpot(dye[0]));
    const mill = bs.filter(s => s.type === 'mill'), bak = bs.filter(s => s.type === 'bakery');
    if (mill.some(m => bak.some(b => Math.abs(m.x - b.x) < 12 && Math.abs(m.y - b.y) < 6)) && bak.some(b => b.cycles > 0)) discover(S, 'flour', SIM().bSpot(bak[0]));
    if (SIM().isNight(S) && !S.discover.lampway) {
      const lamps = bs.filter(s => s.type === 'lamp');
      if (lamps.length) {
        for (const a of S.agents) {
          if (a.hidden || !a.path || !a.act || a.act.phase !== 'go') continue;
          const [x, y] = xy(a.cell);
          if (lamps.some(l => Math.abs(l.x - x) <= 3 && Math.abs(l.y + 1 - y) <= 2)) { discover(S, 'lampway', a.cell, a); break; }
        }
      }
    }
    // 想像がない人に（目線モード以外でも頭の上に出すため）
    S.dreamGenIdx = ((S.dreamGenIdx || 0) + 1) % Math.max(1, S.agents.length);
    const a = S.agents[S.dreamGenIdx];
    if (a && !a.dream && (!a.nextDreamT || S.time > a.nextDreamT)) {
      const d = genDream(S, a);
      if (d) { d.created = S.time; d.who = a.id; a.dream = d; }
      else a.nextDreamT = S.time + 3;
    }
    // ヒントの進行
    if (S.hint) S.hint.t += 1;
    if (S.hint && S.hint.id === 'watch' && (S.flags.firstUse || S.hint.t > 45)) S.hint = null;
  }

  FM.Story = {
    event, note, discover, checkTavern, onMeet, onNewZone, onVisit, onTrade, onArrive, firstCraft, onJob, onBuild,
    onWorldChange, periodic, dawn, dreamFor, testDream, setHint, unlock, updateLanterns, structName, structCell, DISC, HINTS,
  };
})(typeof window !== 'undefined' ? window : globalThis);
