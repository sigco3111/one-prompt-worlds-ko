// MAPPA MUNDI ― 1206 ユーラシア諸王記 ／ 地図を描く
// カメラ・地形タイル・領土の色・国境・道・畑・都市と施設・軍勢・隊商・文字・効果。
(function (root) {
  'use strict';
  const MM = root.MM, V = MM.Vox, Mo = MM.Models, T = MM.Terrain, D = MM.DATA;
  const R = MM.Render = {};
  let cv = null, ctx = null, dpr = 1, CW = 0, CH = 0, Wd = null, Sim = null;
  const cam = R.cam = { x: 90, y: -45, z: 10 };
  const goal = { x: 90, y: -45, z: 10, on: false };
  R.zMin = 6; R.zMax = 760;
  const VW = Mo.VW;
  const YAW = 0.42;
  const hexInt = h => parseInt(h.slice(1), 16);
  const rgbOf = h => [(hexInt(h) >> 16) & 255, (hexInt(h) >> 8) & 255, hexInt(h) & 255];
  R.colOf = f => (f === 'free' ? D.FREE.col : Sim.FD[f].col);
  const SERIF = '"Noto Serif KR", "Nanum Myeongjo", "나눔명조", "Yu Mincho", "YuMincho", "Hiragino Mincho ProN", "Noto Serif JP", "MS PMincho", serif';
  const SANS = '"Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", "Yu Gothic UI", "Meiryo", "Hiragino Kaku Gothic ProN", "Noto Sans JP", sans-serif';
  R.SERIF = SERIF; R.SANS = SANS;

  // ======================================================================
  //  準備
  // ======================================================================
  let nearCity = null, monPos = [], fieldsOf = [];
  R.init = function (canvas, world) {
    cv = canvas; ctx = cv.getContext('2d', { alpha: false });
    Wd = world; Sim = MM.Sim;
    T.init(world);
    T.onTile = decorateTile;
    // 都市の近くには木を描かない
    const GW = Wd.GW, GH = Wd.GH;
    nearCity = new Uint8Array(GW * GH);
    D.cities.forEach(c => {
      const i0 = Wd.ci(c.lon), j0 = Wd.cj(c.lat);
      for (let dj = -3; dj <= 3; dj++) for (let di = -3; di <= 3; di++) {
        const i = i0 + di, j = j0 + dj; if (i < 0 || j < 0 || i >= GW || j >= GH) continue;
        if (Math.hypot(di, dj * 1.1) <= 2.6) nearCity[j * GW + i] = 1;
      }
    });
    // 大建築の場所：区画のあいだのいちばん広いすきま
    monPos = D.cities.map((c, ci) => {
      const cp = Wd.cityPos[ci], P = Wd.plots[ci];
      const angs = P.slots.map(s => Math.atan2(s.y - cp.y, s.x - cp.x)).sort((a, b) => a - b);
      if (P.port) angs.push(Math.atan2(P.port.y - cp.y, P.port.x - cp.x));
      angs.sort((a, b) => a - b);
      let best = null;
      for (let q = 0; q < angs.length; q++) {
        const a0 = angs[q], a1 = q + 1 < angs.length ? angs[q + 1] : angs[0] + Math.PI * 2;
        const mid = (a0 + a1) / 2, gap = a1 - a0;
        const x = cp.x + Math.cos(mid) * 0.36, y = cp.y + Math.sin(mid) * 0.36;
        const land = Wd.isLandAt(x, -y / MM.KY);
        const sc = gap + (land ? 3 : 0) + (Math.sin(mid) > 0 ? 0.3 : 0);
        if (!best || sc > best.sc) best = { x, y, sc };
      }
      return best || { x: cp.x + 0.2, y: cp.y + 0.1 };
    });
    // 畑の候補（都市ごと、決まった並び）
    fieldsOf = D.cities.map((c, ci) => {
      const cp = Wd.cityPos[ci], out = [];
      for (let q = 0; q < 90 && out.length < 40; q++) {
        const a = MM.hash2(ci, q, 31) * Math.PI * 2, rr = 0.22 + Math.pow(MM.hash2(ci, q, 32), 0.8) * 0.66;
        const x = cp.x + Math.cos(a) * rr, y = cp.y + Math.sin(a) * rr * 0.92;
        if (!Wd.isLandAt(x, -y / MM.KY)) continue;
        if (Wd.plots[ci].slots.some(s => Math.hypot(s.x - x, s.y - y) < 0.13)) continue;
        if (Math.hypot(monPos[ci].x - x, monPos[ci].y - y) < 0.16) continue;
        out.push({ x, y, r: rr, a: MM.hash2(ci, q, 33) * Math.PI, w: 0.045 + MM.hash2(ci, q, 34) * 0.05, h: 0.032 + MM.hash2(ci, q, 35) * 0.035, k: (MM.hash2(ci, q, 36) * 3) | 0 });
      }
      out.sort((p, q) => p.r - q.r);
      return out;
    });
    buildStatic();
    R.resize();
  };
  R.resize = function () {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    CW = cv.clientWidth; CH = cv.clientHeight;
    cv.width = Math.round(CW * dpr); cv.height = Math.round(CH * dpr);
    R.zMin = Math.max(4, Math.max(CW / (MM.LON1 - MM.LON0), CH / (T.Y1 - T.Y0)) * 1.01);
  };
  R.size = () => ({ w: CW, h: CH });
  // 地形のいちばん粗い段を先に描いておく
  R.prerender = function () {
    for (let j = 0; j < T.tilesY(0); j++) for (let i = 0; i < T.tilesX(0); i++) T.want(0, i, j, 0);
    T.pump(1e9);
  };

  // ======================================================================
  //  カメラ
  // ======================================================================
  R.toScreen = (x, y) => ({ x: (x - cam.x) * cam.z + CW / 2, y: (y - cam.y) * cam.z + CH / 2 });
  R.toWorld = (sx, sy) => ({ x: (sx - CW / 2) / cam.z + cam.x, y: (sy - CH / 2) / cam.z + cam.y });
  function clampCam(c) {
    c.z = MM.clamp(c.z, R.zMin, R.zMax);
    const hw = CW / 2 / c.z, hh = CH / 2 / c.z;
    const x0 = MM.LON0, x1 = MM.LON1, y0 = T.Y0, y1 = T.Y1;
    c.x = (x1 - x0 < hw * 2) ? (x0 + x1) / 2 : MM.clamp(c.x, x0 + hw, x1 - hw);
    c.y = (y1 - y0 < hh * 2) ? (y0 + y1) / 2 : MM.clamp(c.y, y0 + hh, y1 - hh);
  }
  R.pan = function (dx, dy) { cam.x -= dx / cam.z; cam.y -= dy / cam.z; goal.on = false; clampCam(cam); };
  R.zoomAt = function (sx, sy, k) {
    const base = goal.on ? goal : cam;
    const w = { x: (sx - CW / 2) / base.z + base.x, y: (sy - CH / 2) / base.z + base.y };
    const z = MM.clamp(base.z * k, R.zMin, R.zMax);
    goal.z = z; goal.x = w.x - (sx - CW / 2) / z; goal.y = w.y - (sy - CH / 2) / z; goal.on = true;
    clampCam(goal);
  };
  R.flyTo = function (x, y, z) { goal.x = x; goal.y = y; goal.z = z || cam.z; goal.on = true; clampCam(goal); };
  R.jump = function (x, y, z) { cam.x = x; cam.y = y; if (z) cam.z = z; goal.on = false; clampCam(cam); };
  function stepCam(dt) {
    if (!goal.on) return;
    const k = 1 - Math.pow(0.0015, dt);
    const lz0 = Math.log(cam.z), lz1 = Math.log(goal.z);
    // ズームは対数でなめらかに
    const nz = Math.exp(lz0 + (lz1 - lz0) * k);
    cam.x += (goal.x - cam.x) * k; cam.y += (goal.y - cam.y) * k; cam.z = nz;
    if (Math.abs(lz1 - lz0) < 0.002 && Math.abs(goal.x - cam.x) * cam.z < 0.5 && Math.abs(goal.y - cam.y) * cam.z < 0.5) { cam.x = goal.x; cam.y = goal.y; cam.z = goal.z; goal.on = false; }
    clampCam(cam);
  }
  R.moving = () => goal.on;

  // ======================================================================
  //  地形タイルの飾り（木と山）：タイルに焼きこむ
  // ======================================================================
  const TREE_VW = 0.0052, PEAK_VW = 0.0125;
  const DENS = [0, 0, 0.07, 0.78, 0.82, 0.86, 0.025, 0.035, 0, 0.2, 0.12, 0.02];
  function decorateTile(tctx, L, wx0, wy0, ppd, span) {
    if (ppd < 96) return;
    const items = [];
    const KY = MM.KY, GW = Wd.GW;
    // 山
    const gp = ppd >= 192 ? 0.22 : 0.34;
    for (let gj = Math.floor((wy0 - 0.05) / gp); gj <= Math.floor((wy0 + span + 0.3) / gp); gj++) {
      for (let gi = Math.floor((wx0 - 0.2) / gp); gi <= Math.floor((wx0 + span + 0.2) / gp); gi++) {
        const x = (gi + 0.15 + MM.hash2(gi, gj, 51) * 0.7) * gp, y = (gj + 0.15 + MM.hash2(gi, gj, 52) * 0.7) * gp;
        const lon = x, lat = -y / KY;
        if (lon < MM.LON0 || lon > MM.LON1 || lat < MM.LAT0 || lat > MM.LAT1) continue;
        const k = Wd.cell(lon, lat); if (k < 0 || Wd.landC[k] < 0.3 || nearCity[k]) continue;
        const e = T.E(lon, lat);
        if (e < 0.46) continue;
        if (Wd.bio[k] === 11 && e < 0.74) continue;
        if (MM.hash2(gi, gj, 53) > MM.smooth(0.48, 0.76, e) * 0.72) continue;
        if (T.landV(lon, lat, true) < 0.62) continue;
        const v = (MM.hash2(gi, gj, 54) * 3) | 0;
        const snow = e > T.snowLine(lon, lat) - 0.05;
        items.push({ x, y, m: Mo.peak(v, snow), ppv: PEAK_VW * ppd * (0.62 + Math.min(1, e) * 0.55), yaw: v * 1.7 });
      }
    }
    // 木
    const g = ppd >= 384 ? 0.042 : ppd >= 192 ? 0.052 : 0.07;
    for (let gj = Math.floor((wy0 - 0.02) / g); gj <= Math.floor((wy0 + span + 0.1) / g); gj++) {
      for (let gi = Math.floor((wx0 - 0.05) / g); gi <= Math.floor((wx0 + span + 0.05) / g); gi++) {
        const h1 = MM.hash2(gi, gj, 61);
        const x = (gi + 0.1 + MM.hash2(gi, gj, 62) * 0.8) * g, y = (gj + 0.1 + MM.hash2(gi, gj, 63) * 0.8) * g;
        const lon = x, lat = -y / KY;
        if (lon < MM.LON0 || lon > MM.LON1 || lat < MM.LAT0 || lat > MM.LAT1) continue;
        const k = Wd.cell(lon, lat); if (k < 0 || Wd.landC[k] < 0.25 || nearCity[k] || Wd.riverC[k] > 0) continue;
        const bi = T.bioW(lon, lat);
        let dens = DENS[bi] || 0;
        if (!dens) continue;
        const cl = T.vn(lon * 2.3 + 7, lat * 2.3);
        dens *= MM.smooth(0.22, 0.62, cl) * 1.35;
        const e = T.E(lon, lat);
        if (e > 0.5) dens *= 0.25;
        if (h1 > dens) continue;
        if (T.landV(lon, lat, true) < 0.58 || T.lakeV(lon, lat) > 0.35) continue;
        const hv = MM.hash2(gi, gj, 64);
        let kind = 'broadleaf';
        if (bi === 4) kind = (lat > 54 || e > 0.42) ? 'snowpine' : 'conifer';
        else if (bi === 3) kind = (lat > 49 || e > 0.36) ? 'conifer' : (hv < 0.15 ? 'conifer' : 'broadleaf');
        else if (bi === 5) kind = hv < 0.2 ? 'palm' : 'jungle';
        else if (bi === 9) kind = hv < 0.45 ? 'cypress' : 'olive';
        else if (bi === 10) kind = 'acacia';
        else if (bi === 6 || bi === 7 || bi === 11) kind = 'shrub';
        items.push({ x, y, m: Mo.tree(kind, (hv * 30 | 0) % 3), ppv: TREE_VW * ppd * (0.85 + MM.hash2(gi, gj, 65) * 0.35), yaw: ((hv * 4) | 0) * 1.5708 });
      }
    }
    items.sort((a, b) => a.y - b.y);
    for (const it of items) V.draw(tctx, it.m, (it.x - wx0) * ppd, (it.y - wy0) * ppd, it.yaw, it.ppv);
  }

  // ======================================================================
  //  動かないもの：道・海路・国境の鎖
  // ======================================================================
  let roadPath = null, seaPath = null, regF = null, washW = null;
  function buildStatic() {
    roadPath = new Path2D(); seaPath = new Path2D();
    for (const e of Wd.edges) {
      const p = e.sea ? seaPath : roadPath;
      e.pts.forEach((q, i) => { if (i === 0) p.moveTo(q[0], q[1]); else p.lineTo(q[0], q[1]); });
    }
    // 粗い格子の領域を、海ぎわの空きマスにも広げる
    const GW = Wd.GW, GH = Wd.GH;
    regF = Int16Array.from(Wd.region);
    for (let pass = 0; pass < 3; pass++) {
      const nx = Int16Array.from(regF);
      for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
        const k = j * GW + i; if (regF[k] >= 0) continue;
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
          const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= GW || jj >= GH) continue;
          const q = regF[jj * GW + ii]; if (q >= 0) { nx[k] = q; break; }
        }
      }
      regF = nx;
    }
  }

  // ======================================================================
  //  領土の色（細かい格子の画像。持ち主が変わったら作りなおす）
  // ======================================================================
  let washCv = null, washKey = '', borderNat = null, borderWar = null, borderProv = null, natLabels = [];
  R.dirty = function () { washKey = ''; };
  function relColor(S, o) {
    const me = S.player;
    if (o === 'free') return [154, 148, 138, 0.34];
    if (o === me) return [236, 196, 72, 0.8];
    if (Sim.atWar(S, me, o)) return [214, 58, 50, 0.72];
    if (Sim.allied(S, me, o)) return [70, 176, 104, 0.7];
    if (S.lord[o] === me) return [140, 206, 104, 0.7];
    if (S.lord[me] === o) return [140, 120, 210, 0.7];
    if (S.truce[Sim.key(me, o)]) return [214, 150, 70, 0.6];
    const r = Sim.rel(S, me, o);
    if (r >= 30) return [150, 196, 160, 0.55];
    if (r <= -40) return [196, 120, 104, 0.55];
    return [178, 172, 160, 0.45];
  }
  function cityRGBA(S, ci, mode) {
    const o = S.cities[ci].o;
    if (mode === 'diplo') return relColor(S, o);
    if (o === 'free') return [150, 144, 132, 0.32];
    const c = rgbOf(R.colOf(o));
    return [c[0], c[1], c[2], 0.62];
  }
  function rebuildWash(S, mode) {
    const FW = Wd.FW, FH = Wd.FH, GW = Wd.GW, GH = Wd.GH;
    const n = D.cities.length;
    const cc = new Float32Array(n * 4);
    for (let ci = 0; ci < n; ci++) { const c = cityRGBA(S, ci, mode); cc[ci * 4] = c[0]; cc[ci * 4 + 1] = c[1]; cc[ci * 4 + 2] = c[2]; cc[ci * 4 + 3] = c[3]; }
    // 同じ色の都市をひとまとめにする
    const grp = new Int16Array(n), gcol = [];
    { const seen = new Map(); for (let ci = 0; ci < n; ci++) { const key = cc[ci * 4] + ',' + cc[ci * 4 + 1] + ',' + cc[ci * 4 + 2] + ',' + cc[ci * 4 + 3]; let g = seen.get(key); if (g === undefined) { g = gcol.length; seen.set(key, g); gcol.push([cc[ci * 4], cc[ci * 4 + 1], cc[ci * 4 + 2], cc[ci * 4 + 3], S.cities[ci].o === 'free' ? 0.72 : 0.42]); } grp[ci] = g; } }
    // 粗い格子の持ち主（グループ）
    const GG = new Int16Array(GW * GH).fill(-1);
    for (let k = 0; k < GW * GH; k++) { const r = regF[k]; if (r >= 0) GG[k] = grp[r]; }
    // 4×4マスのぼかし重み（細かい格子は粗い格子の1/4）
    if (!washW) {
      washW = [];
      for (let sy = 0; sy < 4; sy++) for (let sx = 0; sx < 4; sx++) {
        const fx = ((sx + 0.5) / 4 - 0.5) - Math.floor((sx + 0.5) / 4 - 0.5), fy = ((sy + 0.5) / 4 - 0.5) - Math.floor((sy + 0.5) / 4 - 0.5);
        const w = new Float32Array(16);
        for (let q = 0; q < 16; q++) { const dx = (q & 3) - 1 - fx, dy = (q >> 2) - 1 - fy; w[q] = Math.exp(-(dx * dx + dy * dy) / (2 * 0.95 * 0.95)); }
        washW.push(w);
      }
    }
    if (!washCv) { washCv = V.makeCanvas(FW, FH); }
    const wctx = washCv.getContext('2d');
    const img = wctx.createImageData(FW, FH), d = img.data;
    const LS = T.landS, KS = T.lakeS, LC = Wd.landC;
    const gk = new Int16Array(16), gw = new Float32Array(16);
    for (let j = 0; j < FH; j++) {
      const gy0 = Math.floor((j + 0.5) / 4 - 0.5) - 1, sy = j & 3;
      for (let i = 0; i < FW; i++) {
        const fk = j * FW + i;
        const land = LS[fk] * (1 - (KS ? KS[fk] : 0));
        if (land < 0.35) continue;
        const gx0 = Math.floor((i + 0.5) / 4 - 0.5) - 1, W16 = washW[sy * 4 + (i & 3)];
        let m = 0, tot = 0, none = 0;
        for (let q = 0; q < 16; q++) {
          const ii = gx0 + (q & 3), jj = gy0 + (q >> 2);
          if (ii < 0 || jj < 0 || ii >= GW || jj >= GH) continue;
          const g = GG[jj * GW + ii];
          if (g < 0) { if (LC[jj * GW + ii] >= 0.35) none += W16[q]; continue; }
          const w = W16[q]; tot += w;
          let t = 0; while (t < m && gk[t] !== g) t++;
          if (t === m) { gk[m] = g; gw[m] = w; m++; } else gw[t] += w;
        }
        if (!m) continue;
        let bt = 0; for (let t = 1; t < m; t++) if (gw[t] > gw[bt]) bt = t;
        const share = gw[bt] / tot, gc = gcol[gk[bt]];
        // 境目に近いほど濃く（となりの色が混じるほど share が下がる）
        const edge = Math.pow(MM.clamp((1 - share) * 2.4, 0, 1), 0.6);
        const cover = MM.smooth(0.3, 0.7, tot / (tot + none));
        if (cover <= 0) continue;
        const o = fk * 4;
        d[o] = gc[0]; d[o + 1] = gc[1]; d[o + 2] = gc[2];
        d[o + 3] = 255 * gc[3] * (gc[4] + (1 - gc[4]) * edge) * cover * MM.clamp((land - 0.35) / 0.3, 0, 1);
      }
    }
    wctx.putImageData(img, 0, 0);
    // 国境
    borderNat = new Path2D(); borderWar = new Path2D(); borderProv = new Path2D();
    for (const ch of Wd.borderChains) {
      if (ch.a < 0 || ch.b < 0) continue;
      const oa = S.cities[ch.a].o, ob = S.cities[ch.b].o;
      const p = oa === ob ? borderProv : borderNat;
      const P = ch.pts;
      p.moveTo(P[0], P[1]); for (let q = 2; q < P.length; q += 2) p.lineTo(P[q], P[q + 1]);
      if (oa !== ob && oa !== 'free' && ob !== 'free' && Sim.atWar(S, oa, ob) && (oa === S.player || ob === S.player)) {
        borderWar.moveTo(P[0], P[1]); for (let q = 2; q < P.length; q += 2) borderWar.lineTo(P[q], P[q + 1]);
      }
    }
    // 国の名前の位置：いちばん大きなまとまりの重心
    natLabels = [];
    const seen = new Uint8Array(n);
    const best = {};
    for (let ci = 0; ci < n; ci++) {
      const o = S.cities[ci].o; if (o === 'free' || seen[ci]) continue;
      const comp = []; const q = [ci]; seen[ci] = 1;
      while (q.length) { const u = q.pop(); comp.push(u); for (const l of Wd.adj[u]) { const e = Wd.edges[l.e]; if (!seen[l.to] && !e.sea && S.cities[l.to].o === o) { seen[l.to] = 1; q.push(l.to); } } }
      let area = 0; for (const u of comp) area += Wd.regionCells[u];
      if (!best[o] || area > best[o].area) best[o] = { comp, area };
    }
    for (const o in best) {
      const { comp } = best[o];
      let sx = 0, sy = 0, sw = 0;
      for (const u of comp) { const w = Wd.regionCells[u] + 1; sx += Wd.cityPos[u].x * w; sy += Wd.cityPos[u].y * w; sw += w; }
      let total = 0; S.cities.forEach((c, ci) => { if (c.o === o) total += Wd.regionCells[ci]; });
      natLabels.push({ f: o, x: sx / sw, y: sy / sw, area: total * Wd.CS * Wd.CS * MM.KY });
    }
  }
  function washSig(S, mode) {
    let s = mode + '|' + S.player + '|';
    for (const c of S.cities) s += c.o + ',';
    if (mode === 'diplo') s += JSON.stringify(S.wars) + JSON.stringify(S.allies) + JSON.stringify(S.lord) + S.turn;
    else for (const k in S.wars) s += k;
    return s;
  }

  // ======================================================================
  //  描く
  // ======================================================================
  let lastT = 0;
  R.hits = [];
  R.labelHits = [];
  R.fx = [];
  R.state = { sel: null, hover: null, mode: 'nation', preview: null, tradeFrom: null, tradeTargets: null, anim: null };

  R.draw = function (S, now) {
    const dt = lastT ? Math.min(0.1, (now - lastT) / 1000) : 0.016;
    lastT = now;
    stepCam(dt);
    const st = R.state;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#22486e';
    ctx.fillRect(0, 0, CW, CH);
    // R.prof に {} を入れると、段ごとの時間をはかる（確かめ用）
    const P = R.prof || null; let tp = P ? performance.now() : 0;
    const mark = k => { if (!P) return; ctx.getImageData(0, 0, 1, 1); const t = performance.now(); P[k] = (P[k] || 0) + t - tp; tp = t; };
    drawTerrain(); mark('terrain');
    if (!S) { T.pump(10); return; }
    const sig = washSig(S, st.mode);
    if (sig !== washKey) { rebuildWash(S, st.mode); washKey = sig; }
    drawWash(); mark('wash');
    drawLines(S, now); mark('lines');
    drawFields(S); mark('fields');
    drawTrade(S, now); mark('trade');
    R.hits = [];
    drawSprites(S, now); mark('sprites');
    drawOverlays(S, now);
    drawLabels(S); mark('labels');
    drawFx(now); mark('fx');
    T.pump(goal.on ? 5 : 10);
  };

  function view(m) {
    m = m || 0;
    return { x0: cam.x - (CW / 2 + m) / cam.z, x1: cam.x + (CW / 2 + m) / cam.z, y0: cam.y - (CH / 2 + m) / cam.z, y1: cam.y + (CH / 2 + m) / cam.z };
  }
  R.view = view;

  // ---- 地形 ----
  function drawTerrain() {
    const zdev = cam.z * dpr;
    let L = 0; while (L < T.LEVELS.length - 1 && T.LEVELS[L] < zdev * 0.78) L++;
    const v = view(0);
    const want = new Set();
    T.frame();
    for (let l = 0; l <= L; l++) {
      const span = T.span(l);
      const i0 = Math.max(0, Math.floor((v.x0 - MM.LON0) / span)), i1 = Math.min(T.tilesX(l) - 1, Math.floor((v.x1 - MM.LON0) / span));
      const j0 = Math.max(0, Math.floor((v.y0 - T.Y0) / span)), j1 = Math.min(T.tilesY(l) - 1, Math.floor((v.y1 - T.Y0) / span));
      if (l >= 2) T.ensureCap(l, (i1 - i0 + 3) * (j1 - j0 + 3) + 12);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const t = T.get(l, i, j);
        const wx = MM.LON0 + i * span, wy = T.Y0 + j * span;
        if (t) {
          const sx0 = Math.floor((wx - cam.x) * cam.z + CW / 2), sy0 = Math.floor((wy - cam.y) * cam.z + CH / 2);
          const sx1 = Math.ceil((wx + span - cam.x) * cam.z + CW / 2), sy1 = Math.ceil((wy + span - cam.y) * cam.z + CH / 2);
          ctx.drawImage(t, sx0, sy0, sx1 - sx0, sy1 - sy0);
        } else if (l >= L - 1 && l > 0) {
          const cx = (wx + span / 2 - cam.x) * cam.z, cy = (wy + span / 2 - cam.y) * cam.z;
          T.want(l, i, j, (l === L ? 1000 : 0) + Math.hypot(cx, cy) / 50);
          want.add(l + ':' + i + ':' + j);
        }
      }
    }
    T.dropQueue(q => want.has(q[0]));
  }

  function drawWash() {
    if (!washCv || R.state.noWash) return;
    const a = cam.z < 18 ? 0.92 : cam.z < 80 ? 0.92 - (cam.z - 18) / 62 * 0.37 : cam.z < 260 ? 0.55 - (cam.z - 80) / 180 * 0.25 : 0.3;
    const v = view(0);
    const FS = Wd.FS;
    const sx0 = MM.clamp((v.x0 - MM.LON0) / FS, 0, Wd.FW), sx1 = MM.clamp((v.x1 - MM.LON0) / FS, 0, Wd.FW);
    const sy0 = MM.clamp((v.y0 - T.Y0) / (FS * MM.KY), 0, Wd.FH), sy1 = MM.clamp((v.y1 - T.Y0) / (FS * MM.KY), 0, Wd.FH);
    if (sx1 - sx0 < 0.5 || sy1 - sy0 < 0.5) return;
    const dx0 = (MM.LON0 + sx0 * FS - cam.x) * cam.z + CW / 2, dy0 = (T.Y0 + sy0 * FS * MM.KY - cam.y) * cam.z + CH / 2;
    const dw = (sx1 - sx0) * FS * cam.z, dh = (sy1 - sy0) * FS * MM.KY * cam.z;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(washCv, sx0, sy0, sx1 - sx0, sy1 - sy0, dx0, dy0, dw, dh);
    ctx.restore();
  }

  function worldTx() { ctx.setTransform(dpr * cam.z, 0, 0, dpr * cam.z, dpr * (CW / 2 - cam.x * cam.z), dpr * (CH / 2 - cam.y * cam.z)); }
  function screenTx() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }

  // ---- 国境と道 ----
  function drawLines(S, now) {
    const z = cam.z;
    ctx.save();
    worldTx();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (z >= 30 && borderProv) {
      ctx.strokeStyle = 'rgba(52,40,26,' + MM.clamp((z - 30) / 60, 0, 0.28) + ')';
      ctx.lineWidth = 1 / z; ctx.setLineDash([3 / z, 3 / z]);
      ctx.stroke(borderProv);
      ctx.setLineDash([]);
    }
    if (borderNat) {
      const w = MM.clamp(z * 0.03, 1.3, 3.2);
      ctx.strokeStyle = 'rgba(255,248,230,0.35)'; ctx.lineWidth = (w + 2) / z; ctx.stroke(borderNat);
      ctx.strokeStyle = 'rgba(42,30,20,0.72)'; ctx.lineWidth = w / z; ctx.stroke(borderNat);
      if (borderWar) {
        ctx.strokeStyle = 'rgba(214,48,40,0.9)'; ctx.lineWidth = (w + 0.6) / z;
        ctx.setLineDash([6 / z, 5 / z]); ctx.lineDashOffset = -(now / 60) / z;
        ctx.stroke(borderWar); ctx.setLineDash([]);
      }
    }
    // 道
    if (z >= 11) {
      const a = MM.clamp((z - 11) / 25, 0, 1);
      ctx.strokeStyle = 'rgba(96,66,38,' + (0.5 * a) + ')';
      ctx.lineWidth = MM.clamp(z * 0.012, 0.8, 2.6) / z;
      ctx.stroke(roadPath);
      if (z >= 90) { ctx.strokeStyle = 'rgba(214,190,140,' + (0.35 * a) + ')'; ctx.lineWidth = MM.clamp(z * 0.004, 0.4, 1) / z; ctx.stroke(roadPath); }
      ctx.strokeStyle = 'rgba(232,242,250,' + (0.32 * a) + ')';
      ctx.lineWidth = 1 / z; ctx.setLineDash([4 / z, 5 / z]);
      ctx.stroke(seaPath);
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  // ---- 畑（人口と農地で広がる） ----
  const FIELDC = {
    wa: ['#6aae4e', '#86bc5c', '#5aa05a'], han: ['#7aae50', '#a8b860', '#c2b468'], nankai: ['#5eae56', '#78bc5c', '#4aa060'],
    islam: ['#c4b664', '#a8aa54', '#8ea64e'], india: ['#9ab454', '#c0b45c', '#a8b448'], europe: ['#d2c066', '#a3b058', '#c4a858'], steppe: ['#b0b474', '#c0bc80', '#9ea866']
  };
  function drawFields(S) {
    const z = cam.z;
    if (z < 32) return;
    const v = view(80);
    ctx.save();
    worldTx();
    const a = MM.clamp((z - 32) / 40, 0, 1);
    for (let ci = 0; ci < D.cities.length; ci++) {
      const p = Wd.cityPos[ci];
      if (p.x < v.x0 - 0.8 || p.x > v.x1 + 0.8 || p.y < v.y0 - 0.8 || p.y > v.y1 + 0.8) continue;
      const c = S.cities[ci], sp = D.cities[ci].sp;
      const farm = Sim.lvOf(c, 'farm'), pas = Sim.lvOf(c, 'pasture');
      let n = Math.round(3 + Math.sqrt(c.pop) * 2.2 + farm * 5 + pas * 2);
      if (sp === 'steppe' && !farm) n = Math.round(n * 0.5);
      const L = fieldsOf[ci];
      n = Math.min(n, L.length);
      const pal = FIELDC[sp];
      for (let q = 0; q < n; q++) {
        const f = L[q];
        ctx.save();
        ctx.translate(f.x, f.y); ctx.rotate(f.a); ctx.scale(1, 0.78);
        ctx.globalAlpha = 0.82 * a;
        ctx.fillStyle = pal[f.k];
        ctx.fillRect(-f.w, -f.h, f.w * 2, f.h * 2);
        if (z > 90) {
          ctx.globalAlpha = 0.28 * a; ctx.strokeStyle = '#3a2e14'; ctx.lineWidth = 0.8 / z;
          ctx.beginPath();
          for (let s = -f.w + 0.011; s < f.w; s += 0.011) { ctx.moveTo(s, -f.h); ctx.lineTo(s, f.h); }
          ctx.stroke();
          ctx.globalAlpha = 0.45 * a; ctx.strokeStyle = '#6a5430'; ctx.lineWidth = 1.2 / z; ctx.strokeRect(-f.w, -f.h, f.w * 2, f.h * 2);
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }

  // ---- 交易路と隊商 ----
  const routeCache = new Map();
  function routeGeom(r) {
    const k = r.path.join(',') + '|' + r.a;
    let g = routeCache.get(k);
    if (g) return g;
    const pts = [], sea = [];
    let cur = r.a;
    pts.push([Wd.cityPos[cur].x, Wd.cityPos[cur].y]); sea.push(false);
    const path = r.path[0] === r.a ? r.path.slice(1) : r.path;
    for (const nx of path) {
      const e = Wd.edgeBetween(cur, nx); if (!e) break;
      const P = e.a === cur ? e.pts : e.pts.slice().reverse();
      for (let q = 1; q < P.length; q++) { pts.push(P[q]); sea.push(e.sea); }
      cur = nx;
    }
    const acc = [0];
    for (let q = 1; q < pts.length; q++) acc.push(acc[q - 1] + Math.hypot(pts[q][0] - pts[q - 1][0], pts[q][1] - pts[q - 1][1]));
    g = { pts, sea, acc, len: acc[acc.length - 1] };
    routeCache.set(k, g);
    return g;
  }
  function along(g, t) {
    const L = t * g.len;
    let lo = 0, hi = g.acc.length - 1;
    while (lo < hi - 1) { const m = (lo + hi) >> 1; if (g.acc[m] <= L) lo = m; else hi = m; }
    const a = g.pts[lo], b = g.pts[hi], seg = g.acc[hi] - g.acc[lo];
    const u = seg > 0 ? (L - g.acc[lo]) / seg : 0;
    return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, ang: Math.atan2(b[1] - a[1], b[0] - a[0]), sea: g.sea[hi] };
  }
  R.routeGeom = routeGeom;
  let caravans = [];
  function drawTrade(S, now) {
    const z = cam.z;
    caravans = [];
    if (z < 9) return;
    const v = view(60);
    ctx.save();
    worldTx();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const r of S.trades) {
      const g = routeGeom(r);
      const mine = r.f === S.player;
      if (!mine && z < 16) continue;
      ctx.beginPath();
      g.pts.forEach((p, i) => { if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); });
      if (mine) {
        ctx.strokeStyle = 'rgba(255,214,96,0.85)'; ctx.lineWidth = MM.clamp(z * 0.02, 1.4, 3) / z;
        ctx.setLineDash([5 / z, 4 / z]); ctx.lineDashOffset = -(now / 90) / z;
        ctx.stroke(); ctx.setLineDash([]);
      } else {
        ctx.strokeStyle = 'rgba(250,226,160,0.28)'; ctx.lineWidth = 1.2 / z; ctx.stroke();
      }
      // 隊商
      const nC = MM.clamp(Math.round(g.len / 3), 1, 5);
      for (let k = 0; k < nC; k++) {
        let t = ((now / 1000) * 0.6 / Math.max(2, g.len) + k / nC + (r.a * 0.137)) % 1;
        const back = k % 2 === 1; if (back) t = 1 - t;
        const p = along(g, t);
        if (p.x < v.x0 || p.x > v.x1 || p.y < v.y0 || p.y > v.y1) continue;
        caravans.push({ x: p.x, y: p.y, ang: back ? p.ang + Math.PI : p.ang, sea: p.sea, mine });
      }
    }
    ctx.restore();
  }

  // ---- 立体のもの（都市・施設・軍勢・隊商）を奥から順に ----
  function stageOf(pop) { return pop < 4 ? 0 : pop < 9 ? 1 : pop < 18 ? 2 : pop < 35 ? 3 : 4; }
  R.stageOf = stageOf;
  function ppvCity() { const b = cam.z * VW; return b < 1.6 ? 0.6 + b * 0.625 : b; }
  R.ppvCity = ppvCity;
  const lookOf = a => { let best = 'infantry', k = -1; for (const u in a.u) if (a.u[u] > k) { k = a.u[u]; best = u; } return Sim.U[best] ? Sim.U[best].look : 'foot'; };
  R.lookOf = lookOf;
  const troops = a => { let s = 0; for (const u in a.u) s += a.u[u]; return s; };
  R.tstr = k => k >= 10 ? (Math.round(k) / 10).toFixed(1).replace(/\.0$/, '') + '만' : (Math.round(k * 10) / 10).toFixed(1).replace(/\.0$/, '') + '천';

  // 軍勢の置き場所（都市のまわりに並べる）
  function armySpots(S, list) {
    const out = new Map();
    const byCity = new Map();
    for (const a of list) {
      if (a.path && a.path.length && a.prog > 0) { out.set(a.id, Sim.armyPos(S, a)); continue; }
      const key = a.at + '|' + (a.att != null ? 's' + a.f : 'h');
      if (!byCity.has(key)) byCity.set(key, []);
      byCity.get(key).push(a);
    }
    const rr = Math.max(0.1, 40 / cam.z);
    for (const [key, arr] of byCity) {
      const ci = +key.split('|')[0], cp = Wd.cityPos[ci];
      const siege = key.split('|')[1] !== 'h';
      let base;
      if (siege) {
        const a0 = arr[0], fp = Wd.cityPos[a0.from != null && a0.from !== ci ? a0.from : ci];
        let ang = Math.atan2(fp.y - cp.y, fp.x - cp.x); if (a0.from == null || a0.from === ci) ang = Math.PI / 2;
        base = { ang, r: Math.max(0.16, 34 / cam.z) };
      } else base = { ang: Math.PI * 0.62, r: Math.max(0.12, rr) };
      // 画面上で44pxはなれるように並べる（数字の札が重ならないように）
      const step = Math.max(0.5, 52 / (base.r * cam.z));
      const per = Math.max(1, Math.floor(Math.PI * 1.7 / step) + 1);
      arr.forEach((a, q) => {
        const row = Math.floor(q / per), qi = q % per, cnt = Math.min(per, arr.length - row * per);
        const rad = base.r * (1 + row * 0.75);
        const ang = base.ang + (qi - (cnt - 1) / 2) * step / (1 + row * 0.75);
        out.set(a.id, { x: cp.x + Math.cos(ang) * rad, y: cp.y + Math.sin(ang) * rad * 0.8, ang: siege ? base.ang + Math.PI : (a.ang || 0), sea: false, siege });
      });
    }
    return out;
  }

  function drawSprites(S, now) {
    const z = cam.z;
    const v = view(140);
    const list = [];
    const pc = ppvCity();
    const st = R.state;
    const showB = z >= 100;
    // 都市
    for (let ci = 0; ci < D.cities.length; ci++) {
      const p = Wd.cityPos[ci];
      if (p.x < v.x0 - 0.6 || p.x > v.x1 + 0.6 || p.y < v.y0 - 0.6 || p.y > v.y1 + 0.8) continue;
      const c = S.cities[ci], d = D.cities[ci];
      list.push({ y: p.y, k: 'city', ci, x: p.x });
      if (showB) {
        const P = Wd.plots[ci];
        const j = c.job;
        c.bld.forEach((b, k) => {
          const s = P.slots[k]; if (!s) return;
          if (b) list.push({ y: s.y, x: s.x, k: 'bld', m: (j && j.t === b.t) ? Mo.scaffold() : Mo.building(b.t, b.lv, d.sp), ci, scaf: j && j.t === b.t });
        });
        if (j && j.t !== 'wall' && j.t !== 'port' && j.t !== 'monument' && !c.bld.some(b => b && b.t === j.t)) {
          const k = c.bld.findIndex(b => !b); const s = P.slots[k];
          if (s) list.push({ y: s.y, x: s.x, k: 'bld', m: Mo.scaffold(), ci, scaf: true });
        }
        if (P.port && (c.port > 0 || (j && j.t === 'port'))) list.push({ y: P.port.y, x: P.port.x, k: 'bld', m: (j && j.t === 'port') ? Mo.scaffold() : Mo.building('port', Math.max(1, c.port), d.sp), ci, port: true });
        if (c.mon || (j && j.t === 'monument')) { const mp = monPos[ci]; list.push({ y: mp.y, x: mp.x, k: 'bld', m: c.mon ? Mo.monument(c.mon) : Mo.scaffold(), ci, big: !c.mon }); }
        // 選んだ自分の都市：空いた区画を見せる
        if (st.sel && st.sel.type === 'city' && st.sel.id === ci && c.o === S.player) {
          const open = Sim.slotsOpen(c.pop);
          for (let k = 0; k < P.slots.length; k++) if (!c.bld[k] && k < open && !(j && c.bld.findIndex(b => !b) === k)) list.push({ y: P.slots[k].y - 1e-4, x: P.slots[k].x, k: 'plot' });
        }
      }
    }
    // 軍勢
    const anim = st.anim;
    let arms;
    if (anim) {
      const t = MM.clamp((now - anim.t0) / anim.dur, 0, 1);
      arms = [];
      for (const g of anim.ghost) {
        const mv = anim.moves.get(g.id);
        let pos;
        if (mv) {
          const n = mv.pts.length - 1, ft = t * n, q = Math.min(n - 1, Math.floor(ft)), u = ft - q;
          const a = mv.pts[q], b = mv.pts[q + 1] || a;
          pos = { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, ang: (Math.hypot(b.x - a.x, b.y - a.y) > 1e-6 ? Math.atan2(b.y - a.y, b.x - a.x) : a.ang), sea: b.sea };
        } else pos = g.pos;
        arms.push({ a: g, pos });
      }
    } else {
      const spots = armySpots(S, S.armies);
      arms = S.armies.map(a => ({ a, pos: spots.get(a.id) }));
    }
    for (const it of arms) {
      const p = it.pos; if (!p) continue;
      if (p.x < v.x0 || p.x > v.x1 || p.y < v.y0 || p.y > v.y1) continue;
      list.push({ y: p.y + 0.001, x: p.x, k: 'army', a: it.a, pos: p });
    }
    for (const cv0 of caravans) if (z >= 28) list.push({ y: cv0.y, x: cv0.x, k: 'car', c: cv0 });
    list.sort((a, b) => a.y - b.y);
    for (const it of list) {
      const sx = (it.x - cam.x) * z + CW / 2, sy = (it.y - cam.y) * z + CH / 2;
      if (it.k === 'city') drawCity(S, it.ci, sx, sy, pc, now);
      else if (it.k === 'bld') {
        const pv = z * VW * (it.big ? 1.6 : 1);
        V.shadow(ctx, it.m, sx, sy, pv, 0.16);
        V.draw(ctx, it.m, sx, sy, it.port ? 0 : YAW, pv, hexInt(R.colOf(S.cities[it.ci].o)));
      } else if (it.k === 'plot') {
        const r = 0.055 * z;
        ctx.save(); ctx.strokeStyle = 'rgba(255,240,190,0.75)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(sx, sy, r, r * V.YS, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      } else if (it.k === 'army') drawArmy(S, it.a, it.pos, sx, sy, now);
      else if (it.k === 'car') {
        const c = it.c;
        const terr = c.sea ? null : Wd.terrainAt(c.x, -c.y / MM.KY);
        const m = Mo.caravan(c.sea ? 'ship' : (terr === 'desert' || terr === 'steppe') ? 'camel' : 'cart');
        const pv = Math.max(0.45, z * VW * 1.25);
        const yaw = Math.round(c.ang / (Math.PI / 4)) * (Math.PI / 4);
        V.draw(ctx, m, sx, sy, yaw, pv);
      }
    }
  }

  function drawCity(S, ci, sx, sy, pc, now) {
    const c = S.cities[ci], d = D.cities[ci], z = cam.z;
    const col = R.colOf(c.o);
    const isCap = c.o !== 'free' && S.fac[c.o].cap === ci;
    const st = R.state;
    const sel = st.sel && st.sel.type === 'city' && st.sel.id === ci;
    const hov = st.hover && st.hover.type === 'city' && st.hover.id === ci;
    if (z < 15) {
      const r = (isCap ? 4.2 : 2.6) + Math.min(2.4, Math.sqrt(c.pop) * 0.3);
      ctx.fillStyle = col; ctx.strokeStyle = sel ? '#fff6c8' : 'rgba(20,14,8,0.85)'; ctx.lineWidth = sel ? 2.4 : 1.3;
      ctx.beginPath();
      if (isCap) star(ctx, sx, sy, r * 1.35, r * 0.6); else ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      R.hits.push({ type: 'city', id: ci, x: sx, y: sy, r: Math.max(8, r + 4) });
      return;
    }
    const stg = stageOf(c.pop);
    const m = Mo.city(d.sp, stg, c.wall);
    // 台座（持ち主の色）
    const R0 = (m.w / 2) * pc;
    ctx.save();
    ctx.globalAlpha = sel ? 0.75 : hov ? 0.6 : 0.42;
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(sx, sy + R0 * 0.05, R0 * 1.06, R0 * 1.06 * V.YS, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    if (sel) { ctx.strokeStyle = '#fff3c0'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.lineDashOffset = -now / 60; ctx.beginPath(); ctx.ellipse(sx, sy + R0 * 0.05, R0 * 1.2, R0 * 1.2 * V.YS, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
    V.shadow(ctx, m, sx, sy, pc, 0.2);
    const b = V.draw(ctx, m, sx, sy, YAW, pc, hexInt(col));
    const top = sy - (b.ay) * (pc / V.stepFor(pc));
    R.hits.push({ type: 'city', id: ci, x: sx, y: sy - R0 * 0.3, r: Math.max(12, R0 * 1.05), top });
    // 包囲
    if (c.sg) {
      const t = now / 1000;
      for (let q = 0; q < 4; q++) {
        const ph = (t * 0.5 + q / 4) % 1;
        ctx.globalAlpha = (1 - ph) * 0.5;
        ctx.fillStyle = q % 2 ? '#5a5048' : '#8a8078';
        ctx.beginPath(); ctx.arc(sx + Math.sin(q * 2.1 + t) * R0 * 0.5, top - ph * 26, 4 + ph * 10, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      swords(ctx, sx, top - 10, 9);
    }
  }
  function star(c, x, y, r1, r2) {
    for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, r = q % 2 ? r2 : r1; if (q === 0) c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); else c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    c.closePath();
  }
  function swords(c, x, y, s) {
    c.save(); c.strokeStyle = '#1a1410'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x + s, y + s); c.moveTo(x + s, y - s); c.lineTo(x - s, y + s); c.stroke();
    c.strokeStyle = '#f0e6d0'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x + s, y + s); c.moveTo(x + s, y - s); c.lineTo(x - s, y + s); c.stroke();
    c.restore();
  }
  R.swords = swords;

  function drawArmy(S, a, pos, sx, sy, now) {
    const z = cam.z, col = R.colOf(a.f);
    const k = troops(a);
    const st = R.state;
    const sel = st.sel && st.sel.type === 'army' && st.sel.id === a.id;
    const mine = a.f === S.player;
    if (z < 15) {
      // 旗じるし
      const h = 13;
      ctx.save();
      ctx.strokeStyle = '#2a1e14'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy - h); ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(sx, sy - h); ctx.lineTo(sx + 10, sy - h + 4); ctx.lineTo(sx, sy - h + 8); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (sel) { ctx.strokeStyle = '#fff3c0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx + 2, sy - 6, 11, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore();
      R.hits.push({ type: 'army', id: a.id, x: sx + 3, y: sy - 7, r: 10, f: a.f });
      return;
    }
    const look = lookOf(a);
    const n = MM.clamp(Math.round(1.5 + Math.sqrt(k) * 0.9), 3, 7);
    const m = Mo.army(look, n, pos.sea);
    const pv = Math.max(1.9, z * VW * 1.5);
    const yaw = Math.round((pos.ang || 0) / (Math.PI / 4)) * (Math.PI / 4);
    if (sel || mine) {
      ctx.save();
      ctx.globalAlpha = sel ? 0.9 : 0.35;
      ctx.strokeStyle = sel ? '#fff3c0' : col; ctx.lineWidth = sel ? 2.2 : 1.6;
      if (sel) { ctx.setLineDash([5, 3]); ctx.lineDashOffset = -now / 50; }
      const rr = m.w * 0.55 * pv;
      ctx.beginPath(); ctx.ellipse(sx, sy, rr, rr * V.YS, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    V.shadow(ctx, m, sx, sy, pv, 0.25);
    V.draw(ctx, m, sx, sy, yaw, pv, hexInt(col));
    // 兵の数
    const txt = R.tstr(k);
    ctx.save();
    ctx.font = '600 11px ' + SANS;
    const w = ctx.measureText(txt).width + 8;
    const ly = sy + m.d * 0.35 * pv * V.YS + 7;
    ctx.fillStyle = col; ctx.globalAlpha = 0.92;
    rrect(ctx, sx - w / 2, ly - 7, w, 14, 7); ctx.fill();
    ctx.globalAlpha = 1; ctx.strokeStyle = mine ? '#fff3c0' : 'rgba(20,14,8,0.7)'; ctx.lineWidth = mine ? 1.4 : 1; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, sx, ly + 0.5);
    ctx.restore();
    R.hits.push({ type: 'army', id: a.id, x: sx, y: sy - m.h * 0.3 * pv, r: Math.max(12, m.w * 0.5 * pv), f: a.f });
  }
  function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  R.rrect = rrect;

  // ---- 行き先の見通し・交易の候補 ----
  function polyAlongPath(from, path) {
    const pts = [[Wd.cityPos[from].x, Wd.cityPos[from].y]];
    let cur = from;
    for (const nx of path) {
      const e = Wd.edgeBetween(cur, nx); if (!e) break;
      const P = e.a === cur ? e.pts : e.pts.slice().reverse();
      for (let q = 1; q < P.length; q++) pts.push(P[q]);
      cur = nx;
    }
    return pts;
  }
  R.polyAlongPath = polyAlongPath;
  function drawOverlays(S, now) {
    const st = R.state, z = cam.z;
    // 動いている自分の軍勢の道
    if (!st.anim) {
      ctx.save();
      for (const a of S.armies) {
        if (a.f !== S.player || !a.path.length) continue;
        const pts = polyAlongPath(a.at, a.path);
        const sel = st.sel && st.sel.type === 'army' && st.sel.id === a.id;
        ctx.strokeStyle = sel ? 'rgba(255,243,192,0.95)' : 'rgba(255,243,192,0.5)';
        ctx.lineWidth = sel ? 2.4 : 1.6; ctx.setLineDash([7, 5]); ctx.lineDashOffset = -now / 40;
        ctx.beginPath();
        pts.forEach((p, i) => { const sx = (p[0] - cam.x) * z + CW / 2, sy = (p[1] - cam.y) * z + CH / 2; if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy); });
        ctx.stroke(); ctx.setLineDash([]);
        const last = pts[pts.length - 1]; arrowHead(ctx, pts, ctx.strokeStyle);
        void last;
      }
      ctx.restore();
    }
    // 行き先の見通し
    const pv = st.preview;
    if (pv && !pv.path && pv.at != null) {
      // 行けない都市：札だけ出す
      const p = Wd.cityPos[pv.at], sx = (p.x - cam.x) * z + CW / 2, sy = (p.y - cam.y) * z + CH / 2;
      pvLabel(pv, sx, sy, '#a89878');
    }
    if (pv && pv.path) {
      const pts = polyAlongPath(pv.from, pv.path);
      ctx.save();
      ctx.strokeStyle = pv.ok ? (pv.attack ? 'rgba(255,120,96,0.95)' : 'rgba(255,243,192,0.95)') : 'rgba(180,180,180,0.8)';
      ctx.lineWidth = 3; ctx.setLineDash([8, 5]); ctx.lineDashOffset = -now / 35;
      ctx.beginPath();
      pts.forEach((p, i) => { const sx = (p[0] - cam.x) * z + CW / 2, sy = (p[1] - cam.y) * z + CH / 2; if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy); });
      ctx.stroke(); ctx.setLineDash([]);
      arrowHead(ctx, pts, ctx.strokeStyle);
      const e = pts[pts.length - 1], sx = (e[0] - cam.x) * z + CW / 2, sy = (e[1] - cam.y) * z + CH / 2;
      ctx.restore();
      pvLabel(pv, sx, sy, pv.attack ? '#ff8a70' : '#f0d890');
    }
    // 交易の候補
    R.tradeHits = [];
    if (st.tradeTargets) {
      ctx.save();
      const from = st.tradeFrom;
      const fp = Wd.cityPos[from];
      for (const tg of st.tradeTargets) {
        const p = Wd.cityPos[tg.b];
        const sx = (p.x - cam.x) * z + CW / 2, sy = (p.y - cam.y) * z + CH / 2;
        if (sx < -50 || sy < -50 || sx > CW + 50 || sy > CH + 50) continue;
        const hov = st.hover && st.hover.type === 'city' && st.hover.id === tg.b;
        ctx.font = (hov ? '700 13px ' : '600 12px ') + SANS;
        const txt = '+' + tg.inc.toFixed(1) + (tg.isNew ? ' 신규 ' + tg.gn : '');
        const w = ctx.measureText(txt).width + 12;
        ctx.fillStyle = hov ? 'rgba(255,214,96,0.98)' : 'rgba(255,214,96,0.82)';
        rrect(ctx, sx - w / 2, sy - 30, w, 18, 9); ctx.fill();
        R.tradeHits.push({ b: tg.b, x0: sx - w / 2 - 4, x1: sx + w / 2 + 4, y0: sy - 34, y1: sy + 14, cx: sx, cy: sy });
        ctx.fillStyle = '#2a1c08'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, sx, sy - 20.5);
        if (hov) {
          const pts = polyAlongPath(from, tg.path[0] === from ? tg.path.slice(1) : tg.path);
          ctx.strokeStyle = 'rgba(255,214,96,0.95)'; ctx.lineWidth = 3; ctx.setLineDash([6, 4]); ctx.lineDashOffset = -now / 40;
          ctx.beginPath(); pts.forEach((q, i) => { const x = (q[0] - cam.x) * z + CW / 2, y = (q[1] - cam.y) * z + CH / 2; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }); ctx.stroke(); ctx.setLineDash([]);
        }
      }
      const sx = (fp.x - cam.x) * z + CW / 2, sy = (fp.y - cam.y) * z + CH / 2;
      ctx.strokeStyle = 'rgba(255,214,96,0.9)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(sx, sy, 18 + Math.sin(now / 200) * 3, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }
  // 見通しの札（右の札に隠れないよう、はみ出すときは左に出す）
  function pvLabel(pv, sx, sy, edge) {
    const lines = [], cols = [];
    if (pv.label1) { lines.push(pv.label1); cols.push('#fff6e0'); }
    if (pv.label2) { lines.push(pv.label2); cols.push(pv.oddsCol || '#f0d890'); }
    if (pv.label3) { lines.push(pv.label3); cols.push(pv.col3 || '#f0c060'); }
    if (!lines.length) return;
    ctx.save();
    ctx.font = '700 13px ' + SANS;
    const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 16, h = lines.length * 17 + 8;
    const side = document.getElementById('side');
    const lim = CW - (side && !side.classList.contains('hidden') ? side.offsetWidth + 18 : 6);
    let x = sx + 14;
    if (x + w > lim) x = Math.max(6, sx - 14 - w);
    const y = Math.max(60, sy - h - 8);
    ctx.fillStyle = 'rgba(28,22,16,0.9)'; rrect(ctx, x, y, w, h, 6); ctx.fill();
    ctx.strokeStyle = edge; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    lines.forEach((l, i) => { ctx.fillStyle = cols[i]; ctx.fillText(l, x + 8, y + 4 + i * 17); });
    ctx.restore();
  }
  function arrowHead(c, pts, col) {
    if (pts.length < 2) return;
    const z = cam.z;
    const b = pts[pts.length - 1];
    let a = pts[pts.length - 2];
    for (let q = pts.length - 2; q >= 0; q--) { a = pts[q]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) * z > 8) break; }
    const bx = (b[0] - cam.x) * z + CW / 2, by = (b[1] - cam.y) * z + CH / 2, ax = (a[0] - cam.x) * z + CW / 2, ay = (a[1] - cam.y) * z + CH / 2;
    const ang = Math.atan2(by - ay, bx - ax);
    c.save(); c.fillStyle = col; c.beginPath();
    c.moveTo(bx, by); c.lineTo(bx - Math.cos(ang - 0.45) * 12, by - Math.sin(ang - 0.45) * 12); c.lineTo(bx - Math.cos(ang + 0.45) * 12, by - Math.sin(ang + 0.45) * 12);
    c.closePath(); c.fill(); c.restore();
  }

  // ---- 文字 ----
  function drawLabels(S) {
    const z = cam.z;
    const st = R.state;
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    // 国の名前
    if (z < 75) {
      const fa = z < 40 ? 1 : 1 - (z - 40) / 35;
      for (const L of natLabels) {
        const sx = (L.x - cam.x) * z + CW / 2, sy = (L.y - cam.y) * z + CH / 2;
        if (sx < -200 || sx > CW + 200 || sy < -60 || sy > CH + 60) continue;
        let fs = Math.sqrt(L.area) * z * 0.16;
        if (fs < 10) continue;
        fs = Math.min(fs, 44);
        const name = Sim.FD[L.f].n;
        ctx.font = '700 ' + fs.toFixed(1) + 'px ' + SERIF;
        const sp = fs * 0.28;
        const chars = [...name];
        const tw = chars.reduce((s, ch) => s + ctx.measureText(ch).width, 0) + sp * (chars.length - 1);
        let x = sx - tw / 2;
        ctx.globalAlpha = fa * (L.f === S.player ? 0.95 : 0.78);
        ctx.lineWidth = Math.max(2, fs * 0.14); ctx.strokeStyle = 'rgba(255,248,232,0.55)';
        ctx.fillStyle = L.f === S.player ? '#5a2a08' : 'rgba(38,26,16,0.9)';
        for (const ch of chars) { const w = ctx.measureText(ch).width; ctx.strokeText(ch, x + w / 2, sy); ctx.fillText(ch, x + w / 2, sy); x += w + sp; }
      }
      ctx.globalAlpha = 1;
    }
    // 都市の名前（名前の札も、その都市のクリックの的にする）
    R.labelHits = [];
    if (z >= 15) {
      const pc = ppvCity();
      for (const h of R.hits) {
        if (h.type !== 'city') continue;
        const ci = h.id, c = S.cities[ci], d = D.cities[ci];
        const isCap = c.o !== 'free' && S.fac[c.o].cap === ci;
        const mine = c.o === S.player;
        const sel = st.sel && st.sel.type === 'city' && st.sel.id === ci;
        const show = sel || isCap || mine || (z >= 24 && d.pop >= 14) || (z >= 40 && d.pop >= 6) || z >= 62;
        if (!show) continue;
        const stg = stageOf(c.pop);
        const R0 = ([7, 10, 13, 16, 19][stg] + 3) * pc;
        const ly = h.y + R0 * 0.3 + R0 * V.YS + 9;
        const fs = MM.clamp(10 + z * 0.012 + (isCap ? 1.5 : 0), 10.5, 15);
        ctx.font = (mine || isCap ? '700 ' : '600 ') + fs.toFixed(1) + 'px ' + SERIF;
        const txt = d.n;
        const w = ctx.measureText(txt).width;
        ctx.lineWidth = 3.2; ctx.strokeStyle = 'rgba(24,16,10,0.82)'; ctx.fillStyle = mine ? '#fff0b8' : '#fbf6ea';
        ctx.strokeText(txt, h.x, ly); ctx.fillText(txt, h.x, ly);
        R.labelHits.push({ id: ci, x0: h.x - w / 2 - (isCap ? 16 : 4), x1: h.x + w / 2 + (st.mode === 'goods' || z >= 120 ? 18 : 4), y0: ly - fs * 0.75, y1: ly + fs * 0.75 });
        if (isCap) {
          ctx.fillStyle = R.colOf(c.o); ctx.strokeStyle = 'rgba(24,16,10,0.9)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); star(ctx, h.x - w / 2 - 9, ly, 6, 2.6); ctx.fill(); ctx.stroke();
        }
        // 品の目じるし
        if (st.mode === 'goods' || z >= 120) {
          const g = Sim.GOOD[d.g];
          if (g) {
            const gx = h.x + w / 2 + 10;
            ctx.fillStyle = g.c; ctx.strokeStyle = 'rgba(24,16,10,0.85)'; ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.arc(gx, ly, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.font = '700 9px ' + SANS; ctx.fillStyle = '#1a120a'; ctx.fillText(g.n[0], gx, ly + 0.5);
          }
        }
      }
    }
    // 品の地図：都市ごとに品
    if (st.mode === 'goods' && z < 15) {
      for (const h of R.hits) {
        if (h.type !== 'city') continue;
        const g = Sim.GOOD[D.cities[h.id].g]; if (!g) continue;
        ctx.fillStyle = g.c; ctx.strokeStyle = 'rgba(24,16,10,0.85)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(h.x, h.y - 9, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ---- 効果 ----
  R.addFx = function (fx) { fx.t0 = performance.now(); R.fx.push(fx); };
  function drawFx(now) {
    const z = cam.z;
    R.fx = R.fx.filter(f => now - f.t0 < f.dur);
    for (const f of R.fx) {
      const t = (now - f.t0) / f.dur;
      const sx = (f.x - cam.x) * z + CW / 2, sy = (f.y - cam.y) * z + CH / 2;
      ctx.save();
      if (f.k === 'clash') {
        for (let q = 0; q < 6; q++) {
          const a = q / 6 * Math.PI * 2 + t * 2, r = 8 + t * 26;
          ctx.globalAlpha = (1 - t) * 0.8; ctx.fillStyle = q % 2 ? '#ffd070' : '#ff7048';
          ctx.beginPath(); ctx.arc(sx + Math.cos(a) * r, sy - 10 + Math.sin(a) * r * 0.6, 3 + (1 - t) * 3, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1 - t; swords(ctx, sx, sy - 14, 10);
      } else if (f.k === 'ring') {
        ctx.globalAlpha = 1 - t; ctx.strokeStyle = f.col; ctx.lineWidth = 3 * (1 - t) + 1;
        ctx.beginPath(); ctx.ellipse(sx, sy, 10 + t * 60, (10 + t * 60) * V.YS, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (f.k === 'spark') {
        for (let q = 0; q < 8; q++) {
          const a = q / 8 * Math.PI * 2, r = 6 + t * 22;
          ctx.globalAlpha = 1 - t; ctx.fillStyle = '#fff2b0';
          ctx.beginPath(); ctx.arc(sx + Math.cos(a) * r, sy - 16 - t * 18 + Math.sin(a) * r * 0.5, 2.2, 0, Math.PI * 2); ctx.fill();
        }
      } else if (f.k === 'text') {
        ctx.globalAlpha = t < 0.8 ? 1 : (1 - t) / 0.2;
        ctx.font = '700 14px ' + SANS; ctx.textAlign = 'center';
        ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(20,14,8,0.85)'; ctx.fillStyle = f.col || '#fff3c0';
        ctx.strokeText(f.text, sx, sy - 30 - t * 24); ctx.fillText(f.text, sx, sy - 30 - t * 24);
      }
      ctx.restore();
    }
  }

  // ======================================================================
  //  さわる
  // ======================================================================
  // 交易えらび：札か都市の近く（いちばん近いもの）
  R.pickTrade = function (sx, sy) {
    let best = -1, bd = 1e9;
    for (const h of (R.tradeHits || [])) {
      if (sx >= h.x0 && sx <= h.x1 && sy >= h.y0 && sy <= h.y1) { const d = Math.hypot(sx - h.cx, sy - (h.cy - 10)); if (d < bd) { bd = d; best = h.b; } }
    }
    if (best >= 0) return best;
    for (const h of (R.tradeHits || [])) { const d = Math.hypot(sx - h.cx, sy - h.cy); if (d < 40 && d < bd) { bd = d; best = h.b; } }
    return best;
  };
  // 指した場所にあるもの（近い順）。都市の名前の札がいちばん先、つぎに軍勢を少し優先
  R.pickAll = function (sx, sy) {
    const out = [];
    for (const L of R.labelHits) if (sx >= L.x0 && sx <= L.x1 && sy >= L.y0 && sy <= L.y1) out.push({ type: 'city', id: L.id, score: -100 });
    for (const h of R.hits) {
      const d = Math.hypot(h.x - sx, h.y - sy);
      if (d > h.r) continue;
      if (out.some(o => o.type === h.type && o.id === h.id)) continue;
      out.push(Object.assign({}, h, { score: d - (h.type === 'army' ? 6 : 0) }));
    }
    return out.sort((a, b) => a.score - b.score);
  };
  R.pick = function (sx, sy) { return R.pickAll(sx, sy)[0] || null; };
  // 見えている範囲で、いちばん近い都市
  R.nearestCity = function (sx, sy, maxPx) {
    const w = R.toWorld(sx, sy);
    let best = -1, bd = 1e9;
    for (let ci = 0; ci < D.cities.length; ci++) { const p = Wd.cityPos[ci]; const d = Math.hypot(p.x - w.x, p.y - w.y) * cam.z; if (d < bd) { bd = d; best = ci; } }
    return bd <= (maxPx || 30) ? best : -1;
  };

  // ======================================================================
  //  季節の終わりの動き
  // ======================================================================
  R.snapshot = function (S) {
    const spots = armySpots(S, S.armies);
    return S.armies.map(a => ({ id: a.id, f: a.f, u: Object.assign({}, a.u), lead: a.lead, ang: a.ang, pos: spots.get(a.id) }));
  };
  R.playMoves = function (res, ghost, dur) {
    const moves = new Map();
    for (const m of res.moves) if (m.pts && m.pts.length > 1) moves.set(m.id, m);
    R.state.anim = { t0: performance.now(), dur, moves, ghost };
  };
  R.endAnim = function () { R.state.anim = null; };
  R.cityXY = ci => Wd.cityPos[ci];
})(typeof window !== 'undefined' ? window : globalThis);
