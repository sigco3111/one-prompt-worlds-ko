// REALMFORGE IV — REALMS ／ 地図の上で動くもの：都市·札·交易路·隊商·船·軍勢·包囲·演出
(function (G) {
  'use strict';
  const RF4 = G.RF4 = G.RF4 || {};
  const D = RF4.data, Art = RF4.Art, Map = RF4.Map, Sim = RF4.Sim;
  const { CITIES, CITY_IDS, FACTIONS, GOODS, LEVELS } = D;
  const INK = '#3b2f22';
  const el = (...a) => Map.el(...a);
  const V = { cities: {}, units: {}, fx: [], sel: null, hover: null, target: null, routeEls: {}, lineKey: '', t: 0 };

  function mainGood(cid) {
    const C = CITIES[cid];
    if (C.conv) return C.conv.to;
    let best = null, bv = 0;
    for (const g in C.prod) if (C.prod[g] * GOODS[g].base > bv) { bv = C.prod[g] * GOODS[g].base; best = g; }
    return best;
  }

  // ---------------------------------------------------------------- 都市
  function buildCities(S) {
    const L = Map.M.layers;
    CITY_IDS.forEach(id => {
      const C = CITIES[id];
      const g = el('g', { class: 'city', transform: `translate(${C.x} ${C.y})` }, L.cities);
      const art = el('g', { class: 'art' }, g);
      const badge = el('g', { class: 'badge' }, g);
      const lab = el('g', { class: 'clabel', transform: `translate(${C.x} ${C.y + 30}) scale(${V.ls || 1})` }, L.labels);
      V.cities[id] = { g, art, badge, lab, key: '', lkey: '', pop: 0 };
    });
  }
  function artScale(S, id) { return 0.78 + S.c[id].L * 0.04; }
  function renderCity(S, id, force) {
    const c = S.c[id], V0 = V.cities[id];
    const color = FACTIONS[c.owner].color;
    const key = c.owner + c.L + '/' + c.walls;
    if (key !== V0.key || force) {
      V0.key = key;
      V0.art.innerHTML = Art.cityArt(id, CITIES[id].style, c.L, c.walls, color);
      V0.art.setAttribute('transform', `scale(${artScale(S, id)})`);
    }
    // 札
    const known = S.known[id] || c.owner === 'player';
    const isP = c.owner === 'player';
    let wants = [];
    if (known && !isP) {
      const nd = Sim.needs(S, c.owner);
      D.GOOD_IDS.forEach(g => { const w = Sim.want(S, c.owner, g, nd); if (w >= 2) wants.push({ g, w, s: Sim.targetStock(S, c.owner, g, nd) - S.f[c.owner].stock[g] }); });
      wants.sort((a, b) => b.w - a.w || b.s - a.s);
      wants = wants.slice(0, 2);
    }
    const st = isP ? null : Sim.stage(S, 'player', c.owner);
    const lkey = [known, c.owner, c.L, wants.map(w => w.g + w.w).join(','), st && st.k, V.sel === id, Math.round(c.gar)].join('|');
    if (lkey === V0.lkey) return;
    V0.lkey = lkey;
    const name = known ? CITIES[id].name : '???';
    const w = name.length * 13.5 + 36 + wants.length * 17;
    const mg = mainGood(id);
    let h = `<path d="M${-w / 2} -9h${w}l-6 9 6 9h${-w}l6-9z" fill="${isP ? '#f6e7b8' : '#f4ead2'}" stroke="${INK}" stroke-width="1.1"/>`;
    h += `<rect x="${-w / 2 + 6}" y="-7" width="4" height="14" fill="${FACTIONS[c.owner].color}"/>`;
    if (known && mg) h += `<use href="#i-${mg}" x="${-w / 2 + 12}" y="-8" width="16" height="16"/>`;
    h += `<text x="${-w / 2 + 31}" y="5" font-size="13.5" font-weight="700" fill="${INK}">${name}</text>`;
    wants.forEach((x, i) => {
      const xx = w / 2 - 20 - (wants.length - 1 - i) * 17;
      h += `<g class="want w${x.w}"><circle cx="${xx + 8}" cy="0" r="8.5" fill="${x.w >= 3 ? '#f3c9b8' : '#f6e2b2'}" stroke="${x.w >= 3 ? '#b5463c' : '#a8843a'}" stroke-width="${x.w >= 3 ? 1.6 : 1}"/><use href="#i-${x.g}" x="${xx + 1}" y="-7" width="14" height="14"/></g>`;
    });
    // 関係の小さな印
    if (st && known) {
      const mark = { war: ['#b5463c', '전'], ally: ['#c9962a', '맹'], vassal: ['#2f62b8', '신'], lord: ['#962b2b', '주'], close: ['#3f8f5a', '친'], hostile: ['#7a2a22', '적'] }[st.k];
      if (mark) h += `<g transform="translate(${-w / 2 - 4} -12)"><circle r="8" fill="${mark[0]}" stroke="${INK}" stroke-width=".8"/><text y="4" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${mark[1]}</text></g>`;
    }
    if (isP) h += `<g transform="translate(${w / 2 + 2} -12)"><circle r="9" fill="#2f62b8" stroke="${INK}" stroke-width=".8"/><text y="4" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${Math.round(c.gar)}</text></g>`;
    V0.lab.innerHTML = h;
  }
  function setSelected(id) {
    V.sel = id;
    const L = Map.M.layers.sel;
    L.innerHTML = '';
    if (!id) return;
    const C = CITIES[id];
    el('circle', { cx: C.x, cy: C.y - 6, r: 58, fill: 'url(#selG)' }, L);
    el('circle', { class: 'selring', cx: C.x, cy: C.y - 6, r: 50, fill: 'none', stroke: '#f6e7b8', 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }, L);
  }

  // ---------------------------------------------------------------- 交易路·外交の線
  function pathD(path) {
    let d = '';
    for (let i = 0; i < path.length - 1; i++) {
      const e = Sim.edgeOf(path[i], path[i + 1]);
      let pts = e.pts;
      if (e.a !== path[i]) pts = pts.slice().reverse();
      pts.forEach((p, k) => { d += (i === 0 && k === 0 ? 'M' : 'L') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); });
    }
    return d;
  }
  function renderLines(S) {
    // プレイヤーの交易路(光る線)·選んだ都市の勢力の交易路·同盟の鎖·辺境伯の狙い
    const sel = V.sel ? S.c[V.sel].owner : null;
    const mi = S.f.march.ai.intent;
    const key = S.routes.map(r => r.id + (r.path || []).join('') + r.blocked).join(',') + '|' + sel + '|' + Object.keys(S.ally).join(',') + '|' + (mi ? mi.city + mi.target : '') + '|' + Object.keys(S.war).join(',');
    if (key === V.lineKey) return;
    V.lineKey = key;
    const R = Map.M.layers.routes, L = Map.M.layers.lines;
    R.innerHTML = ''; L.innerHTML = '';
    S.routes.forEach(r => {
      if (!r.path) return;
      const mine = r.owner === 'player' || S.c[r.to].owner === 'player';
      const show = mine || (sel && (r.owner === sel || S.c[r.to].owner === sel));
      if (!show) return;
      const col = FACTIONS[r.owner].color;
      const d = pathD(r.path);
      if (mine) {
        el('path', { d, class: 'rglow', stroke: '#fff3c4', 'stroke-width': 9, fill: 'none', opacity: 0.55 }, R);
        el('path', { d, class: 'rflow' + (r.blocked ? ' blocked' : ''), stroke: r.blocked ? '#b5463c' : col, 'stroke-width': 3, fill: 'none', 'stroke-dasharray': '10 8' }, R);
      } else {
        el('path', { d, class: 'rflow other', stroke: col, 'stroke-width': 2.2, fill: 'none', 'stroke-dasharray': '6 8', opacity: 0.85 }, R);
      }
    });
    // 同盟(プレイヤーのは常に·ほかは選んだとき)
    for (const k in S.ally) {
      const [a, b] = k.split('|');
      if (!(a === 'player' || b === 'player' || a === sel || b === sel)) continue;
      const ca = Sim.capitalOf(S, a), cb = Sim.capitalOf(S, b);
      if (!ca || !cb) continue;
      const A = CITIES[ca], B = CITIES[cb];
      const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2 - Math.hypot(B.x - A.x, B.y - A.y) * 0.18;
      el('path', { d: `M${A.x} ${A.y - 20}Q${mx} ${my} ${B.x} ${B.y - 20}`, fill: 'none', stroke: '#c9962a', 'stroke-width': 3, 'stroke-dasharray': '2 6', 'stroke-linecap': 'round', opacity: 0.9, class: 'chain' }, L);
    }
    // 辺境伯の狙い
    if (mi && S.f.march.alive) {
      const tgt = CITIES[mi.city];
      let src = null, bd = 1e9;
      Sim.citiesOf(S, 'march').forEach(c => { const d = Math.hypot(CITIES[c].x - tgt.x, CITIES[c].y - tgt.y); if (d < bd) { bd = d; src = CITIES[c]; } });
      if (src) {
        const mx = (src.x + tgt.x) / 2, my = (src.y + tgt.y) / 2 - bd * 0.25;
        el('path', { d: `M${src.x} ${src.y - 10}Q${mx} ${my} ${tgt.x} ${tgt.y - 30}`, fill: 'none', stroke: '#b5463c', 'stroke-width': 4, 'stroke-dasharray': '12 8', class: 'intent' }, L);
        const ang = Math.atan2(tgt.y - 30 - my, tgt.x - mx) * 180 / Math.PI;
        el('path', { d: 'M0 0l-14 -8v16z', fill: '#b5463c', transform: `translate(${tgt.x} ${tgt.y - 30}) rotate(${ang})` }, L);
        const t = el('g', { transform: `translate(${mx} ${my + bd * 0.12})` }, L);
        t.innerHTML = `<rect x="-58" y="-13" width="116" height="24" rx="12" fill="#f4ead2" stroke="#b5463c" stroke-width="1.5"/><text y="4" text-anchor="middle" font-size="12.5" font-weight="700" fill="#7a2a22">변경백의 노림</text>`;
      }
    }
  }

  // ---------------------------------------------------------------- 隊商·軍勢
  function unitEl(key, html, cls) {
    let u = V.units[key];
    if (!u) {
      const g = el('g', { class: 'unit ' + (cls || '') }, Map.M.layers.units);
      const inner = el('g', null, g);
      inner.innerHTML = html;
      u = V.units[key] = { g, inner, html, seen: true, x: null, y: null, flip: 1 };
    } else if (u.html !== html) { u.inner.innerHTML = html; u.html = html; }
    u.seen = true;
    return u;
  }
  function place(u, x, y, ang, sc) {
    // 左へ進むときは絵を反転
    let flip = u.flip;
    if (ang != null) { const cx = Math.cos(ang); if (cx < -0.2) flip = -1; else if (cx > 0.2) flip = 1; }
    u.flip = flip;
    u.g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(sc || 1) * flip} ${sc || 1})`);
    u.x = x; u.y = y;
  }
  // 1日ぶんの動きをなめらかにつなぐ(step の前に位置を覚えておく)
  function snap(S) {
    const P = {};
    S.routes.forEach(r => { const p = Sim.routePos(S, r); if (p) P['r' + r.id] = [p.x, p.y]; });
    S.armies.forEach(a => { if (a.mode === 'march' || a.aid) { const p = Sim.armyPos(S, a); P['a' + a.id] = [p.x, p.y]; } });
    V.prev = P;
  }
  function lerpPos(key, p, frac) {
    const q = V.prev && V.prev[key];
    if (!q) return p;
    const dx = p.x - q[0], dy = p.y - q[1];
    if (dx * dx + dy * dy > 90 * 90) return p;
    return { x: q[0] + dx * frac, y: q[1] + dy * frac, ang: (dx * dx + dy * dy > 0.01) ? Math.atan2(dy, dx) : p.ang, sea: p.sea };
  }
  function renderUnits(S, now, frac) {
    for (const k in V.units) V.units[k].seen = false;
    S.routes.forEach(r => {
      let p = Sim.routePos(S, r);
      if (!p) return;
      p = lerpPos('r' + r.id, p, frac);
      const col = FACTIONS[r.owner].color;
      const mine = r.owner === 'player' || S.c[r.to].owner === 'player';
      const u = unitEl('r' + r.id + (p.sea ? 's' : 'l'), p.sea ? Art.ship(col) : Art.wagon(col), (mine ? 'mine' : 'other') + (p.sea ? ' sea' : ''));
      const bob = p.sea ? Math.sin(now / 400 + r.id) * 1.5 : Math.abs(Math.sin(now / 160 + r.id)) * -1.2;
      place(u, p.x, p.y + bob, p.ang, mine ? 0.95 : 0.78);
    });
    // 軍勢：同じ都市にいるものはまとめて置く
    const atCity = {};
    S.armies.forEach(a => {
      if (a.aid) {
        const p = lerpPos('a' + a.id, Sim.armyPos(S, a), frac);
        const u = unitEl('a' + a.id, Art.aidWagon(), 'aid');
        place(u, p.x, p.y, p.ang, 0.95);
        return;
      }
      const p = a.mode === 'march' ? lerpPos('a' + a.id, Sim.armyPos(S, a), frac) : Sim.armyPos(S, a);
      const col = FACTIONS[a.owner].color;
      const n = Math.max(1, Math.round(a.troops));
      const html = Art.army(col, n) + `<g class="cnt" transform="translate(0 -36)"><rect x="-15" y="-10" width="30" height="18" rx="9" fill="${col}" stroke="${INK}" stroke-width="1"/><text y="4" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${n}</text></g>`;
      const u = unitEl('a' + a.id, html, 'army' + (a.owner === 'player' ? ' mine' : ''));
      u.g.setAttribute('data-army', a.id);
      if (a.at && a.mode !== 'march') {
        const ck = a.at + (a.mode === 'siege' ? ':s' : ':d');
        const list = atCity[ck] = atCity[ck] || [];
        list.push(a.id);
        const C = CITIES[a.at];
        const k = list.length - 1;
        // 包囲は町の上と右·駐留·待機は町の左に2段で並べる(下の名札に重ならず·数の札どうしも重ならない)
        const shake = a.mode === 'siege' ? Math.sin(now / 90 + a.id) * 1.2 : 0;
        if (a.mode === 'siege') { const ang = -1.9 + k * 0.85; place(u, C.x + Math.cos(ang) * 62 + shake, C.y + Math.sin(ang) * 37 + 14, null, 0.95); }
        else place(u, C.x - 50 - Math.floor(k / 2) * 36, C.y + (k % 2 ? -20 : 16), null, 0.95);
      } else {
        const bob = Math.abs(Math.sin(now / 140 + a.id)) * -1.5;
        place(u, p.x, p.y + bob, p.ang, 1);
      }
    });
    for (const k in V.units) if (!V.units[k].seen) { V.units[k].g.remove(); delete V.units[k]; }
  }
  // 包囲の輪
  function renderSieges(S, now) {
    CITY_IDS.forEach(id => {
      const V0 = V.cities[id];
      const att = S.armies.filter(a => a.mode === 'siege' && a.at === id);
      const c = S.c[id];
      const k = att.length ? att[0].owner + Math.round(c.gar * 2) : '';
      if (k !== V0.siegeKey) {
        V0.siegeKey = k;
        V0.badge.innerHTML = '';
        if (att.length) {
          const col = FACTIONS[att[0].owner].color;
          const frac = Math.max(0, Math.min(1, c.gar / Math.max(0.5, c.siegeD0 || c.gar || 1)));
          const r = 50;
          const a1 = -Math.PI / 2, a2 = a1 + frac * Math.PI * 2;
          const large = frac > 0.5 ? 1 : 0;
          V0.badge.innerHTML = `<circle class="siegering" r="${r}" cy="-6" fill="none" stroke="${col}" stroke-width="3" stroke-dasharray="8 6"/>` +
            (frac > 0.01 ? `<path d="M${Math.cos(a1) * (r + 6)} ${Math.sin(a1) * (r + 6) - 6}A${r + 6} ${r + 6} 0 ${large} 1 ${Math.cos(a2) * (r + 6)} ${Math.sin(a2) * (r + 6) - 6}" fill="none" stroke="${FACTIONS[c.owner].color}" stroke-width="5" stroke-linecap="round"/>` : '') +
            `<g transform="translate(${r - 4} ${-r})"><circle r="11" fill="#f4ead2" stroke="#b5463c" stroke-width="1.5"/><use href="#i-swords" x="-8" y="-8" width="16" height="16"/></g>`;
        }
      }
      if (att.length && Math.random() < 0.06) smoke(CITIES[id].x + (Math.random() - 0.5) * 50, CITIES[id].y - 10 - Math.random() * 30);
    });
  }

  // ---------------------------------------------------------------- 演出
  function addFx(node, dur, upd) { V.fx.push({ node, t0: performance.now(), dur, upd }); }
  function popup(x, y, html, opt) {
    opt = opt || {};
    const g = el('g', { class: 'pop' + (opt.big ? ' big' : '') }, Map.M.layers.fx);
    g.innerHTML = html;
    const rise = opt.rise || 34;
    addFx(g, opt.dur || 1700, (t) => {
      const e = 1 - Math.pow(1 - t, 3);
      const sc = opt.big ? (t < 0.15 ? 0.6 + t / 0.15 * 0.7 : 1.3 - Math.min(0.3, (t - 0.15) * 0.6)) : 1;
      g.setAttribute('transform', `translate(${x} ${y - e * rise}) scale(${sc})`);
      g.setAttribute('opacity', t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3);
    });
  }
  function coinPop(x, y, n, big) {
    const txt = (n >= 0 ? '+' : '') + n;
    popup(x, y, `<use href="#i-gold" x="-${big ? 34 : 26}" y="-12" width="${big ? 26 : 20}" height="${big ? 26 : 20}"/><text x="${big ? -4 : -3}" y="${big ? 9 : 5}" font-size="${big ? 22 : 16}" font-weight="800" fill="#7a5a14" stroke="#fff6d8" stroke-width="3.5" paint-order="stroke">${txt}</text>` + (big ? `<text x="0" y="-18" text-anchor="middle" font-size="14" font-weight="800" fill="#b5463c" stroke="#fff6d8" stroke-width="3" paint-order="stroke">큰 거래!</text>` : ''), { big, dur: big ? 2400 : 1700 });
    if (big) burst(x, y, '#f0c860', 46);
  }
  function goodPop(x, y, g, n) {
    popup(x, y, `<use href="#i-${g}" x="-24" y="-12" width="20" height="20"/><text x="-1" y="5" font-size="15" font-weight="800" fill="#3b2f22" stroke="#fff6d8" stroke-width="3.5" paint-order="stroke">+${n}</text>`, { dur: 1700 });
  }
  function textPop(x, y, txt, col, size) {
    popup(x, y, `<text text-anchor="middle" font-size="${size || 15}" font-weight="800" fill="${col || INK}" stroke="#fff6d8" stroke-width="3.5" paint-order="stroke">${txt}</text>`, { dur: 2000, rise: 26 });
  }
  function burst(x, y, col, r) {
    const g = el('g', { transform: `translate(${x} ${y})` }, Map.M.layers.fx);
    const c = el('circle', { r: 4, fill: 'none', stroke: col, 'stroke-width': 4 }, g);
    let rays = '';
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; rays += `<path d="M${Math.cos(a) * 8} ${Math.sin(a) * 8}L${Math.cos(a) * 16} ${Math.sin(a) * 16}" stroke="${col}" stroke-width="2.5" stroke-linecap="round"/>`; }
    const rg = el('g', null, g); rg.innerHTML = rays;
    addFx(g, 900, (t) => {
      const e = 1 - Math.pow(1 - t, 2);
      c.setAttribute('r', 4 + e * r); c.setAttribute('opacity', 1 - t);
      rg.setAttribute('transform', `scale(${1 + e * r / 14})`); rg.setAttribute('opacity', 1 - t);
    });
  }
  function ringWave(x, y, col) {
    const g = el('circle', { cx: x, cy: y, r: 10, fill: col, opacity: 0.4 }, Map.M.layers.fx);
    addFx(g, 1600, (t) => { g.setAttribute('r', 10 + t * 150); g.setAttribute('opacity', 0.45 * (1 - t)); });
  }
  function smoke(x, y) {
    const g = el('circle', { cx: x, cy: y, r: 6, fill: 'url(#smokeG)' }, Map.M.layers.fx);
    const dx = (Math.random() - 0.5) * 14;
    addFx(g, 1800, (t) => { g.setAttribute('cx', x + dx * t); g.setAttribute('cy', y - t * 34); g.setAttribute('r', 6 + t * 16); g.setAttribute('opacity', 1 - t); });
  }
  function sparks(x, y) {
    for (let k = 0; k < 6; k++) {
      const a = Math.random() * Math.PI * 2, d = 10 + Math.random() * 18;
      const g = el('path', { d: 'M0 0l3 0', stroke: '#ffd27a', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, Map.M.layers.fx);
      addFx(g, 500, (t) => { g.setAttribute('transform', `translate(${x + Math.cos(a) * d * t} ${y + Math.sin(a) * d * t}) rotate(${a * 57.3})`); g.setAttribute('opacity', 1 - t); });
    }
  }
  function stamp(x, y, txt, col) {
    const g = el('g', { class: 'stamp' }, Map.M.layers.fx);
    const w = txt.length * 26 + 30;
    g.innerHTML = `<rect x="${-w / 2}" y="-22" width="${w}" height="44" rx="5" fill="#f4ead2" fill-opacity=".85" stroke="${col}" stroke-width="4"/><text y="11" text-anchor="middle" font-size="28" font-weight="800" fill="${col}" letter-spacing="4">${txt}</text>`;
    addFx(g, 2600, (t) => {
      const sc = t < 0.12 ? 2.4 - t / 0.12 * 1.4 : 1;
      g.setAttribute('transform', `translate(${x} ${y}) rotate(-8) scale(${sc})`);
      g.setAttribute('opacity', t < 0.8 ? 1 : 1 - (t - 0.8) / 0.2);
    });
  }
  function fireworks(x, y) {
    const cols = ['#f0c860', '#d9584a', '#7fe3f2', '#a6dcb2'];
    for (let k = 0; k < 4; k++) {
      setTimeout(() => {
        const cx = x + (Math.random() - 0.5) * 120, cy = y - 50 - Math.random() * 60;
        burst(cx, cy, cols[k % cols.length], 40);
      }, k * 220);
    }
  }
  function bounceCity(id) {
    const V0 = V.cities[id];
    const C = CITIES[id];
    const base = V0.art.getAttribute('transform');
    const sc0 = parseFloat((base.match(/scale\(([\d.]+)/) || [0, 1])[1]);
    addFx(V0.art, 900, (t) => {
      const s = sc0 * (1 + Math.sin(t * Math.PI) * 0.22 * (1 - t));
      V0.art.setAttribute('transform', `scale(${s})`);
      if (t >= 1) V0.art.setAttribute('transform', `scale(${sc0})`);
    });
    void C;
  }
  function stepFx(now) {
    for (let i = V.fx.length - 1; i >= 0; i--) {
      const f = V.fx[i];
      const t = Math.min(1, (now - f.t0) / f.dur);
      f.upd(t);
      if (t >= 1) {
        if (f.node && f.node.parentNode && !f.node.classList.contains('art')) f.node.remove();
        V.fx.splice(i, 1);
      }
    }
  }
  // 出来事 → 地図の演出
  function onEvent(S, e) {
    const C = id => CITIES[id];
    switch (e.t) {
      case 'sale':
        if (e.owner === 'player' && e.earned > 0) { const c = C(e.city); coinPop(c.x, c.y - 50, e.earned, e.wantLv >= 3 && e.earned >= 80); sparks(c.x, c.y - 40); }
        else if (e.partner === 'player') { const c = C(e.city); if (e.spent > 0) coinPop(c.x, c.y - 50, e.spent, false); }
        break;
      case 'deliver':
        if (e.owner === 'player' && e.got && e.got.n > 0) { const c = C(e.city); goodPop(c.x + 12, c.y - 56, e.got.g, Math.round(e.got.n)); }
        break;
      case 'capture': {
        const c = C(e.city);
        ringWave(c.x, c.y, FACTIONS[e.by].color);
        stamp(c.x, c.y - 70, '함락', '#b5463c');
        for (let k = 0; k < 6; k++) smoke(c.x + (Math.random() - 0.5) * 60, c.y - 20 - Math.random() * 30);
        break;
      }
      case 'upgrade': { const c = C(e.city); fireworks(c.x, c.y); bounceCity(e.city); ringWave(c.x, c.y, '#f0c860'); break; }
      case 'grow': { const c = C(e.city); bounceCity(e.city); if (S.known[e.city]) textPop(c.x, c.y - 70, '「' + LEVELS[e.L].name + '」 성장', '#3f6f3a', 13); break; }
      case 'build': { const c = C(e.city); burst(c.x, c.y - 20, '#c9a46a', 30); bounceCity(e.city); break; }
      case 'recruit': if (e.f === 'player') { const c = C(e.city); textPop(c.x, c.y - 62, '병사 +' + e.n, '#2f62b8', 15); } break;
      case 'gift': { const c = C(e.city); popup(c.x, c.y - 56, `<use href="#i-heart" x="-24" y="-12" width="20" height="20"/><text x="-1" y="5" font-size="15" font-weight="800" fill="#b5463c" stroke="#fff6d8" stroke-width="3.5" paint-order="stroke">+${Math.round(e.v)}</text>`); break; }
      case 'aiddone': case 'taskdone': { const c = C(e.city); popup(c.x, c.y - 56, `<use href="#i-heart" x="-24" y="-12" width="20" height="20"/><text x="-1" y="5" font-size="15" font-weight="800" fill="#b5463c" stroke="#fff6d8" stroke-width="3.5" paint-order="stroke">+${e.rel}</text>`); if (e.gold) coinPop(CITIES.rievel.x, CITIES.rievel.y - 50, e.gold); break; }
      case 'siege': { const c = C(e.city); burst(c.x, c.y - 10, '#b5463c', 40); break; }
      case 'clash': { const c = C(e.city); if (Math.random() < 0.7) sparks(c.x + (Math.random() - 0.5) * 70, c.y + (Math.random() - 0.5) * 30); break; }
      case 'wiped': case 'retreat': { const c = C(e.city); textPop(c.x, c.y - 76, e.t === 'wiped' ? '전멸' : '후퇴', '#7a2a22', 15); break; }
      case 'ally': case 'vassal': {
        const a = e.a || e.lord, b = e.b || e.v;
        [a, b].forEach(f => { const cc = Sim.capitalOf(S, f); if (cc) ringWave(C(cc).x, C(cc).y, '#f0c860'); });
        break;
      }
      case 'war': { [e.a, e.b].forEach(f => { const cc = Sim.capitalOf(S, f); if (cc) burst(C(cc).x, C(cc).y - 20, '#b5463c', 50); }); break; }
      case 'routecut': { const c = C(e.to); textPop(c.x, c.y - 70, '교역로가 끊어졌다', '#7a2a22', 13); break; }
      case 'route': if (e.owner === 'player') { const c = C(e.to); burst(c.x, c.y - 20, '#2f62b8', 34); } break;
    }
  }

  function init(S) {
    Map.M.layers.cities.innerHTML = ''; Map.M.layers.labels.innerHTML = '';
    Map.M.layers.units.innerHTML = ''; Map.M.layers.fx.innerHTML = '';
    V.cities = {}; V.units = {}; V.fx = []; V.lineKey = ''; V.ls = 0;
    buildCities(S);
    CITY_IDS.forEach(id => renderCity(S, id, true));
  }
  // 縮めたときも札の字が小さくなりすぎないように
  function labelScale() {
    const z = Map.M.view.z;
    const s = Math.max(0.9, Math.min(1.5, 0.85 / z));
    if (Math.abs(s - (V.ls || 0)) < 0.01) return;
    V.ls = s;
    CITY_IDS.forEach(id => { const C = CITIES[id], V0 = V.cities[id]; if (V0) V0.lab.setAttribute('transform', `translate(${C.x} ${C.y + 30 * Math.min(1.2, s)}) scale(${s})`); });
  }
  let lastLabel = 0;
  function sync(S, now, frac) {
    labelScale();
    if (now - lastLabel > 250) {
      lastLabel = now;
      CITY_IDS.forEach(id => renderCity(S, id));
      renderLines(S);
    }
    renderUnits(S, now, frac == null ? 1 : frac);
    renderSieges(S, now);
    stepFx(now);
  }
  // 行き先えらび(軍勢)
  function showTargets(list) {
    const L = Map.M.layers.target;
    L.innerHTML = '';
    if (!list) return;
    list.forEach(t => {
      const C = CITIES[t.c];
      const col = t.kind === 'attack' ? '#b5463c' : '#2f62b8';
      el('circle', { class: 'tring', cx: C.x, cy: C.y - 6, r: 54, fill: col, 'fill-opacity': 0.12, stroke: col, 'stroke-width': 3, 'stroke-dasharray': '10 6' }, L);
    });
  }
  RF4.View = { V, init, sync, snap, onEvent, setSelected, showTargets, popup, textPop, coinPop, burst, ringWave, stamp, fireworks, mainGood, renderCity };
})(typeof window !== 'undefined' ? window : globalThis);
