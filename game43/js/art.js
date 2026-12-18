/* しおまち便 ― コードで描く絵（海の深さ・島・本土・小物の絵）
 * 一日ごとにカメラが決まるので、動かない部分は画面の解像度で一度だけ描いておく。 */
(function (root) {
  'use strict';
  const SM = root.SM;
  const U = SM.U, W = SM.W;
  const Art = {};

  const C = {
    deep: [20, 82, 112], mid: [30, 116, 142], shallow: [64, 166, 174], shoal: [122, 202, 194], foam: [232, 250, 244],
    sand: [236, 221, 178], wet: [200, 182, 138], rock: [146, 136, 118], rockD: [98, 92, 82],
    grassL: [160, 198, 108], grass: [118, 166, 86], grassD: [86, 136, 70],
    forest: [54, 114, 74], forestD: [34, 82, 58], forestL: [92, 150, 92],
    roof: [78, 88, 104], roofL: [110, 122, 140], thatch: [176, 136, 84], thatchD: [142, 106, 66],
    wall: [242, 234, 216], shu: [206, 72, 52], mikan: [242, 152, 40], wood: [150, 108, 70], woodD: [110, 78, 50],
    salt: [236, 238, 232], saltD: [196, 204, 204], field: [176, 196, 112], fieldD: [150, 176, 92]
  };
  Art.C = C;
  const rgb = (c, a) => (a == null ? 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')' : U.rgba(c, a));

  // ───────── 形 ─────────
  Art.shapes = {};
  function blob(cx, cy, rx, ry, rot, seed, n, rough) {
    const r = U.rng(seed);
    const harm = [];
    for (let k = 2; k <= 7; k++) harm.push([k, (rough || 0.09) * r.range(0.3, 1) / Math.pow(k, 0.55), r.range(0, U.TAU)]);
    const pts = [];
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const th = (i / n) * U.TAU;
      let k = 1;
      for (const h of harm) k += h[1] * Math.sin(h[0] * th + h[2]);
      const x = Math.cos(th) * rx * k, y = Math.sin(th) * ry * k;
      pts.push([cx + x * cr - y * sr, cy + x * sr + y * cr, k]);
    }
    return pts;
  }
  // 形を外へ d だけふくらませる（中心から放射方向）
  function grow(pts, cx, cy, d) {
    return pts.map((p) => {
      const dx = p[0] - cx, dy = p[1] - cy, L = Math.hypot(dx, dy) || 1;
      return [p[0] + dx / L * d, p[1] + dy / L * d];
    });
  }
  Art.grow = grow;
  function pathPoly(ctx, pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }
  // なめらかな閉曲線
  function pathSmooth(ctx, pts) {
    const n = pts.length;
    ctx.beginPath();
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let m = mid(pts[n - 1], pts[0]);
    ctx.moveTo(m[0], m[1]);
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const m2 = mid(p, q);
      ctx.quadraticCurveTo(p[0], p[1], m2[0], m2[1]);
    }
    ctx.closePath();
  }
  Art.pathSmooth = pathSmooth;
  Art.pathPoly = pathPoly;
  function inPoly(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c;
    }
    return c;
  }
  Art.inPoly = inPoly;

  // 本土の海岸線を細かくして、ゆらぎを足す
  function roughen(pts, seed, amp, step) {
    const noise = U.makeNoise(seed);
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.max(1, Math.round(L / step));
      for (let j = 0; j < n; j++) {
        const t = j / n;
        let x = U.lerp(a[0], b[0], t), y = U.lerp(a[1], b[1], t);
        const onEdge = (x <= 0.5 || x >= W.width - 0.5 || y <= 0.5 || y >= W.height - 0.5);
        if (!onEdge) {
          const nx = -(b[1] - a[1]) / (L || 1), ny = (b[0] - a[0]) / (L || 1);
          const d = (noise.fbm(x * 0.018, y * 0.018, 3) - 0.5) * 2 * amp;
          x += nx * d; y += ny * d;
        }
        out.push([x, y]);
      }
    }
    return out;
  }

  Art.setup = function () {
    for (const id in W.islands) {
      const s = W.islands[id];
      s.pts = blob(s.cx, s.cy, s.rx, s.ry, s.rot, s.seed, 84, s.style === 'islet' ? 0.16 : 0.1);
      s.id = id;
    }
    for (const L of W.lands) L.poly = roughen(L.pts, L.seed, 9, 10);
    // 砂州（三日月形）
    const sb = W.nodes.suzu;
    const arc = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24, a = U.lerp(-0.95, 0.95, t);
      arc.push([sb.x + Math.sin(a) * 58, sb.y - 4 + Math.cos(a) * 16 - 12 + Math.abs(a) * 4]);
    }
    for (let i = 24; i >= 0; i--) {
      const t = i / 24, a = U.lerp(-0.95, 0.95, t);
      arc.push([sb.x + Math.sin(a) * 50, sb.y - 4 + Math.cos(a) * 6 - 4 + Math.abs(a) * 6]);
    }
    W.sandbar = arc;
    buildDepth();
  };

  // ───────── 海の深さ（陸からの距離）─────────
  const DS = 4; // 1セル＝海図4px
  const PAD = 480; // 地図の外側にも海を描く幅（海図px）
  Art.PAD = PAD;
  function buildDepth() {
    const gw = Math.ceil((W.width + PAD * 2) / DS), gh = Math.ceil((W.height + PAD * 2) / DS);
    const cv = mk(gw, gh), g = cv.getContext('2d');
    g.fillStyle = '#000'; g.fillRect(0, 0, gw, gh);
    g.fillStyle = '#fff';
    g.save(); g.scale(1 / DS, 1 / DS); g.translate(PAD, PAD);
    for (const L of W.lands) { pathPoly(g, L.poly); g.fill(); }
    for (const id in W.islands) { pathSmooth(g, W.islands[id].pts); g.fill(); }
    for (const r of W.rocks) { g.beginPath(); g.arc(r[0], r[1], r[2], 0, U.TAU); g.fill(); }
    // 砂州は浅瀬として扱う
    pathSmooth(g, W.sandbar); g.fill();
    g.restore();
    const id = g.getImageData(0, 0, gw, gh).data;
    const INF = 1e9;
    const d = new Float32Array(gw * gh);
    for (let i = 0; i < gw * gh; i++) d[i] = id[i * 4] > 127 ? 0 : INF;
    // 2パスの距離変換（斜め √2）
    const S2 = Math.SQRT2;
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
      const i = y * gw + x; let v = d[i];
      if (x > 0) v = Math.min(v, d[i - 1] + 1);
      if (y > 0) { v = Math.min(v, d[i - gw] + 1); if (x > 0) v = Math.min(v, d[i - gw - 1] + S2); if (x < gw - 1) v = Math.min(v, d[i - gw + 1] + S2); }
      d[i] = v;
    }
    for (let y = gh - 1; y >= 0; y--) for (let x = gw - 1; x >= 0; x--) {
      const i = y * gw + x; let v = d[i];
      if (x < gw - 1) v = Math.min(v, d[i + 1] + 1);
      if (y < gh - 1) { v = Math.min(v, d[i + gw] + 1); if (x < gw - 1) v = Math.min(v, d[i + gw + 1] + S2); if (x > 0) v = Math.min(v, d[i + gw - 1] + S2); }
      d[i] = v;
    }
    Art.dist = d; Art.gw = gw; Art.gh = gh;
    // 色
    const out = g.createImageData(gw, gh);
    const noise = U.makeNoise(7);
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
      const i = y * gw + x;
      const dd = d[i] * DS; // 海図px
      const n = noise.fbm(x * 0.05, y * 0.05, 3);
      let c;
      if (dd <= 0) c = C.shoal;
      else {
        const k = U.clamp(dd / 70 + (n - 0.5) * 0.35, 0, 1.4);
        if (k < 0.12) c = U.mix(C.shoal, C.shallow, k / 0.12);
        else if (k < 0.45) c = U.mix(C.shallow, C.mid, (k - 0.12) / 0.33);
        else c = U.mix(C.mid, C.deep, U.clamp((k - 0.45) / 0.7, 0, 1));
      }
      const o = i * 4;
      out.data[o] = c[0]; out.data[o + 1] = c[1]; out.data[o + 2] = c[2]; out.data[o + 3] = 255;
    }
    g.putImageData(out, 0, 0);
    Art.depthCanvas = cv;
  }
  Art.distAt = function (x, y) {
    const gx = U.clamp(Math.floor((x + PAD) / DS), 0, Art.gw - 1), gy = U.clamp(Math.floor((y + PAD) / DS), 0, Art.gh - 1);
    return Art.dist[gy * Art.gw + gx] * DS;
  };

  function mk(w, h) {
    const c = (typeof OffscreenCanvas !== 'undefined' && false) ? new OffscreenCanvas(w, h) : document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
    return c;
  }
  Art.mk = mk;

  // ───────── 小さな部品 ─────────
  function tree(g, x, y, r, col, colD, colL) {
    g.fillStyle = 'rgba(20,40,30,0.28)';
    g.beginPath(); g.ellipse(x + r * 0.45, y + r * 0.55, r * 1.02, r * 0.9, 0, 0, U.TAU); g.fill();
    g.fillStyle = rgb(colD || C.forestD);
    g.beginPath(); g.arc(x, y, r, 0, U.TAU); g.fill();
    g.fillStyle = rgb(col || C.forest);
    g.beginPath(); g.arc(x - r * 0.18, y - r * 0.2, r * 0.8, 0, U.TAU); g.fill();
    g.fillStyle = rgb(colL || C.forestL, 0.9);
    g.beginPath(); g.arc(x - r * 0.38, y - r * 0.42, r * 0.36, 0, U.TAU); g.fill();
  }
  function pine(g, x, y, r) {
    g.fillStyle = 'rgba(20,40,30,0.3)';
    g.beginPath(); g.ellipse(x + r * 0.5, y + r * 0.6, r, r * 0.8, 0, 0, U.TAU); g.fill();
    g.fillStyle = rgb([38, 88, 62]);
    g.beginPath();
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * U.TAU, rr = i % 2 ? r * 0.72 : r;
      g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    g.closePath(); g.fill();
    g.fillStyle = rgb([70, 128, 86]);
    g.beginPath(); g.arc(x - r * 0.25, y - r * 0.28, r * 0.45, 0, U.TAU); g.fill();
  }
  function house(g, x, y, w, h, rot, roof, roofL) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = 'rgba(20,30,30,0.3)';
    g.fillRect(-w / 2 + w * 0.18, -h / 2 + h * 0.3, w, h);
    g.fillStyle = rgb(C.wall);
    g.fillRect(-w / 2, -h / 2, w, h);
    // 切妻屋根：棟で明暗を分ける
    g.fillStyle = rgb(roofL || C.roofL);
    g.fillRect(-w / 2 - 0.6, -h / 2 - 0.6, w + 1.2, h / 2 + 0.6);
    g.fillStyle = rgb(roof || C.roof);
    g.fillRect(-w / 2 - 0.6, 0, w + 1.2, h / 2 + 0.6);
    g.strokeStyle = 'rgba(30,30,40,0.35)'; g.lineWidth = 0.5;
    g.beginPath(); g.moveTo(-w / 2 - 0.6, 0); g.lineTo(w / 2 + 0.6, 0); g.stroke();
    g.restore();
  }
  function torii(g, x, y, s, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    g.fillStyle = 'rgba(20,30,30,0.3)'; g.fillRect(-s * 0.55 + s * 0.15, -s * 0.12 + s * 0.2, s * 1.1, s * 0.24);
    g.fillStyle = rgb(C.shu);
    g.fillRect(-s * 0.6, -s * 0.13, s * 1.2, s * 0.22);
    g.fillStyle = rgb([60, 40, 36]);
    g.fillRect(-s * 0.66, -s * 0.2, s * 1.32, s * 0.1);
    g.fillStyle = rgb([150, 48, 36]);
    g.beginPath(); g.arc(-s * 0.4, s * 0.02, s * 0.11, 0, U.TAU); g.arc(s * 0.4, s * 0.02, s * 0.11, 0, U.TAU); g.fill();
    g.restore();
  }
  Art.torii = torii;
  function pier(g, x1, y1, x2, y2, w) {
    const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1);
    g.save(); g.translate(x1, y1); g.rotate(a);
    g.fillStyle = 'rgba(10,30,40,0.3)'; g.fillRect(1.2, -w / 2 + 1.6, L, w);
    g.fillStyle = rgb(C.wood); g.fillRect(0, -w / 2, L, w);
    g.strokeStyle = rgb(C.woodD); g.lineWidth = 0.45;
    for (let s = 1.5; s < L; s += 2.2) { g.beginPath(); g.moveTo(s, -w / 2); g.lineTo(s, w / 2); g.stroke(); }
    g.fillStyle = rgb(C.woodD);
    for (let s = 0; s <= L; s += L / 3) { g.beginPath(); g.arc(s, -w / 2, 0.8, 0, U.TAU); g.arc(s, w / 2, 0.8, 0, U.TAU); g.fill(); }
    g.restore();
  }
  function rockDot(g, x, y, r) {
    g.fillStyle = 'rgba(20,40,50,0.25)'; g.beginPath(); g.ellipse(x + r * 0.3, y + r * 0.4, r, r * 0.8, 0, 0, U.TAU); g.fill();
    g.fillStyle = rgb(C.rockD); g.beginPath(); g.arc(x, y, r, 0, U.TAU); g.fill();
    g.fillStyle = rgb(C.rock); g.beginPath(); g.arc(x - r * 0.22, y - r * 0.25, r * 0.7, 0, U.TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.arc(x - r * 0.4, y - r * 0.45, r * 0.3, 0, U.TAU); g.fill();
  }
  // 小舟（停泊している飾り）
  function mooredBoat(g, x, y, rot, s) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = 'rgba(10,30,40,0.3)'; g.beginPath(); g.ellipse(1, 1.4, s, s * 0.32, 0, 0, U.TAU); g.fill();
    g.fillStyle = rgb([120, 84, 54]);
    g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(-s * 0.4, -s * 0.36, s, 0); g.quadraticCurveTo(-s * 0.4, s * 0.36, -s, 0); g.fill();
    g.fillStyle = rgb([170, 128, 86]);
    g.beginPath(); g.ellipse(-s * 0.05, 0, s * 0.62, s * 0.16, 0, 0, U.TAU); g.fill();
    g.restore();
  }

  // 島の内側にランダムな点
  function scatter(r, pts, cx, cy, rx, ry, n, margin, avoid) {
    const out = [];
    for (let k = 0; k < n * 8 && out.length < n; k++) {
      const x = cx + r.range(-rx, rx), y = cy + r.range(-ry, ry);
      if (!inPoly(pts, x, y)) continue;
      let ok = true;
      // 縁からの距離
      for (const p of pts) { if (Math.hypot(p[0] - x, p[1] - y) < margin) { ok = false; break; } }
      if (!ok) continue;
      if (avoid && avoid(x, y)) continue;
      out.push([x, y]);
    }
    return out;
  }

  // ───────── 島ひとつを描く ─────────
  function drawIsland(g, s) {
    const r = U.rng(s.seed * 7 + 3);
    const pts = s.pts, cx = s.cx, cy = s.cy;
    // 岩の縁
    pathSmooth(g, grow(pts, cx, cy, 1.2));
    g.fillStyle = rgb(C.rockD); g.fill();
    pathSmooth(g, pts);
    const lg = g.createLinearGradient(cx - s.rx, cy - s.ry, cx + s.rx, cy + s.ry);
    lg.addColorStop(0, rgb([196, 186, 160])); lg.addColorStop(1, rgb([128, 118, 102]));
    g.fillStyle = lg; g.fill();
    // 草地（内側）
    const inner = grow(pts, cx, cy, -3.2);
    pathSmooth(g, inner);
    const rg = g.createRadialGradient(cx - s.rx * 0.35, cy - s.ry * 0.4, 2, cx, cy, Math.max(s.rx, s.ry) * 1.15);
    const sal = s.style === 'salt';
    rg.addColorStop(0, rgb(sal ? [196, 204, 150] : C.grassL));
    rg.addColorStop(0.6, rgb(sal ? [170, 184, 124] : C.grass));
    rg.addColorStop(1, rgb(sal ? [146, 160, 104] : C.grassD));
    g.fillStyle = rg; g.fill();
    g.save(); pathSmooth(g, inner); g.clip();
    // 草のまだら
    for (let i = 0; i < s.rx * s.ry * 0.05; i++) {
      const x = cx + r.range(-s.rx, s.rx), y = cy + r.range(-s.ry, s.ry);
      g.fillStyle = r() < 0.5 ? 'rgba(255,255,220,0.07)' : 'rgba(20,60,30,0.07)';
      g.beginPath(); g.arc(x, y, r.range(1.5, 4.5), 0, U.TAU); g.fill();
    }
    // 丘の陰影
    const hills = s.style === 'islet' ? 0 : (s.style === 'salt' ? 1 : 2);
    for (let i = 0; i < hills; i++) {
      const hx = cx + r.range(-0.35, 0.35) * s.rx, hy = cy + r.range(-0.3, 0.2) * s.ry, hr = Math.min(s.rx, s.ry) * r.range(0.45, 0.7);
      const hg = g.createRadialGradient(hx - hr * 0.3, hy - hr * 0.35, 1, hx, hy, hr);
      hg.addColorStop(0, 'rgba(255,255,210,0.22)'); hg.addColorStop(0.55, 'rgba(255,255,210,0.05)'); hg.addColorStop(1, 'rgba(30,60,30,0.16)');
      g.fillStyle = hg; g.beginPath(); g.arc(hx, hy, hr, 0, U.TAU); g.fill();
    }
    g.restore();
    const deco = STYLE[s.style];
    if (deco) deco(g, s, r, inner);
  }

  function forestPatch(g, r, inner, cx, cy, rx, ry, n, size, avoid) {
    const pts = scatter(r, inner, cx, cy, rx, ry, n, size * 0.9, avoid);
    pts.sort((a, b) => a[1] - b[1]);
    for (const p of pts) tree(g, p[0], p[1], size * r.range(0.75, 1.15));
  }

  const STYLE = {
    home: function (g, s, r, inner) {
      const cx = s.cx, cy = s.cy;
      // 北側の森と、丘の上の社
      forestPatch(g, r, inner, cx - 10, cy - 24, s.rx * 0.95, 24, 26, 5.2, (x, y) => y > cy - 2);
      for (let i = 0; i < 5; i++) pine(g, cx - 58 + i * 26 + r.range(-4, 4), cy - 36 + r.range(-6, 6), 4.6);
      torii(g, cx + 22, cy - 18, 7, -0.15);
      house(g, cx + 22, cy - 28, 8, 6, -0.15, [120, 60, 44], [160, 82, 60]);
      // 汐見の櫓（見張り台）
      g.fillStyle = 'rgba(20,30,30,0.3)'; g.fillRect(cx - 38, cy - 8, 10, 10);
      g.fillStyle = rgb(C.woodD); g.fillRect(cx - 41, cy - 12, 10, 10);
      g.fillStyle = rgb(C.wood); g.fillRect(cx - 40, cy - 11, 8, 8);
      g.strokeStyle = rgb(C.woodD); g.lineWidth = 0.6; g.beginPath(); g.moveTo(cx - 40, cy - 11); g.lineTo(cx - 32, cy - 3); g.moveTo(cx - 32, cy - 11); g.lineTo(cx - 40, cy - 3); g.stroke();
      g.fillStyle = rgb([200, 70, 50]); g.beginPath(); g.moveTo(cx - 36, cy - 22); g.lineTo(cx - 36, cy - 12); g.lineTo(cx - 28, cy - 18); g.fill();
      // 港の町並み（南）
      const homes = [[-30, 16, 0.1], [-16, 22, 0.05], [-2, 25, 0], [12, 22, -0.08], [26, 16, -0.15], [40, 8, -0.3], [-44, 6, 0.3], [-22, 6, 0.1], [4, 10, 0], [20, 4, -0.1], [-8, -4, 0.05], [36, -6, -0.2]];
      for (const h of homes) house(g, cx + h[0], cy + h[1], r.range(9, 11), r.range(6.5, 7.5), h[2], r() < 0.3 ? C.thatchD : C.roof, r() < 0.3 ? C.thatch : C.roofL);
      // じいちゃんの家（少し大きい）
      house(g, cx - 4, cy + 37, 13, 8.5, 0.02, [64, 72, 92], [98, 110, 132]);
      g.fillStyle = rgb([44, 72, 130]); g.fillRect(cx - 7, cy + 41.5, 6, 1.6);
      pier(g, cx - 8, cy + 46, W.nodes.shiomi.x - 6, W.nodes.shiomi.y - 5, 4);
      pier(g, cx + 20, cy + 38, cx + 30, cy + 58, 3);
      mooredBoat(g, cx + 37, cy + 54, 1.2, 7);
      mooredBoat(g, cx - 24, cy + 52, 1.9, 6);
    },
    islet: function (g, s, r, inner) {
      pine(g, s.cx - 3, s.cy - 3, 5); pine(g, s.cx + 6, s.cy + 2, 4.2); pine(g, s.cx - 8, s.cy + 5, 3.6);
      g.fillStyle = rgb([226, 220, 206]); g.beginPath(); g.arc(s.cx + 8, s.cy - 7, 1.6, 0, U.TAU); g.fill();
      torii(g, s.cx + 15, s.cy + 9, 4.5, 0.6);
    },
    lighthouse: function (g, s, r, inner) {
      const cx = s.cx, cy = s.cy;
      forestPatch(g, r, inner, cx + 8, cy + 4, s.rx * 0.6, s.ry * 0.6, 10, 4.4, (x, y) => x < cx - 8);
      house(g, cx + 6, cy - 10, 10, 7, 0.2, C.roof, C.roofL);
      house(g, cx + 18, cy - 2, 8, 6, 0.3, C.thatchD, C.thatch);
      // 灯台（西の岬）
      const lx = cx - 28, ly = cy - 4;
      g.fillStyle = 'rgba(20,30,40,0.35)'; g.beginPath(); g.ellipse(lx + 5, ly + 6, 9, 7, 0, 0, U.TAU); g.fill();
      g.fillStyle = rgb([226, 222, 212]); g.beginPath(); g.arc(lx, ly, 8, 0, U.TAU); g.fill();
      g.fillStyle = rgb([252, 250, 244]); g.beginPath(); g.arc(lx - 1, ly - 1, 6.6, 0, U.TAU); g.fill();
      g.fillStyle = rgb([196, 64, 48]); g.beginPath(); g.arc(lx - 1, ly - 1, 3.8, 0, U.TAU); g.fill();
      g.fillStyle = rgb([255, 226, 140]); g.beginPath(); g.arc(lx - 1.4, ly - 1.4, 1.6, 0, U.TAU); g.fill();
      pier(g, cx + 22, cy + 14, W.nodes.todai.x - 4, W.nodes.todai.y - 3, 3.4);
      mooredBoat(g, cx + 34, cy + 26, 0.5, 5.5);
    },
    mikan: function (g, s, r, inner) {
      const cx = s.cx, cy = s.cy;
      // 段々畑：等高線と蜜柑の木
      g.save(); pathSmooth(g, inner); g.clip();
      for (let k = 1; k <= 5; k++) {
        const ring = grow(s.pts, cx + 6, cy - 6, -k * 9 - 4);
        pathSmooth(g, ring);
        g.strokeStyle = 'rgba(90,70,40,0.35)'; g.lineWidth = 1.2; g.stroke();
        g.strokeStyle = 'rgba(255,250,210,0.25)'; g.lineWidth = 0.6;
        g.save(); g.translate(-0.8, -0.8); pathSmooth(g, ring); g.stroke(); g.restore();
        // 木
        for (let i = 0; i < ring.length; i += 3) {
          const p = ring[i];
          const x = p[0] + r.range(-1, 1), y = p[1] + 4.5;
          if (!inPoly(inner, x, y)) continue;
          tree(g, x, y, 3.1, [70, 132, 70], [44, 96, 52], [120, 170, 96]);
          if (r() < 0.8) { g.fillStyle = rgb(C.mikan); g.beginPath(); g.arc(x + r.range(-1.6, 1.6), y + r.range(-1.6, 1.4), 0.95, 0, U.TAU); g.fill(); }
          if (r() < 0.5) { g.fillStyle = rgb([255, 186, 70]); g.beginPath(); g.arc(x + r.range(-1.6, 1.6), y + r.range(-1.6, 1.4), 0.8, 0, U.TAU); g.fill(); }
        }
      }
      g.restore();
      // 頂の森
      for (let i = 0; i < 6; i++) tree(g, cx + 4 + r.range(-10, 10), cy - 12 + r.range(-7, 7), 4.4);
      // 紙すきの小屋と干し場（南東）
      const px = cx + 34, py = cy + 34;
      house(g, px, py, 12, 7, -0.4, C.thatchD, C.thatch);
      for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(30,30,30,0.2)'; g.fillRect(px - 26 + i * 5.2 + 1, py - 2 + 1, 4, 7); g.fillStyle = rgb([250, 248, 240]); g.fillRect(px - 26 + i * 5.2, py - 2, 4, 7); }
      house(g, cx - 30, cy + 30, 10, 7, 0.3, C.roof, C.roofL);
      house(g, cx - 14, cy + 40, 9, 6.5, 0.15, C.thatchD, C.thatch);
      pier(g, cx + 46, cy + 46, W.nodes.mikan.x - 4, W.nodes.mikan.y - 4, 3.4);
      mooredBoat(g, cx + 60, cy + 44, 2.4, 5.5);
    },
    salt: function (g, s, r, inner) {
      const cx = s.cx, cy = s.cy;
      // 塩田（格子）
      g.save(); pathSmooth(g, grow(inner, cx, cy, -4)); g.clip();
      const x0 = cx - 66, y0 = cy - 20;
      for (let i = 0; i < 11; i++) for (let j = 0; j < 4; j++) {
        const x = x0 + i * 10.5, y = y0 + j * 10;
        if ((i + j * 3) % 7 === 0) continue;
        g.fillStyle = rgb(C.saltD); g.fillRect(x, y, 9.6, 9);
        g.fillStyle = rgb((i + j) % 3 === 0 ? [248, 250, 246] : C.salt); g.fillRect(x + 0.5, y + 0.5, 8.6, 8);
        g.fillStyle = 'rgba(160,190,200,0.35)'; g.fillRect(x + 0.5, y + 6.5, 8.6, 2);
      }
      g.restore();
      // 塩焚き小屋（煙突）
      const huts = [[30, -26, 0.1], [44, -14, 0.2], [-40, -30, -0.1]];
      for (const h of huts) {
        house(g, cx + h[0], cy + h[1], 11, 7, h[2], C.thatchD, C.thatch);
        g.fillStyle = rgb([90, 84, 80]); g.fillRect(cx + h[0] + 2, cy + h[1] - 6, 2.4, 2.4);
      }
      // 防風の松並木
      for (let i = 0; i < 9; i++) pine(g, cx - 64 + i * 15 + r.range(-2, 2), cy - 37 + Math.sin(i * 0.6) * 3, 3.8);
      pier(g, cx + 48, cy - 26, W.nodes.shio.x - 3, W.nodes.shio.y + 3, 3.4);
      mooredBoat(g, cx + 70, cy - 30, 2.2, 5.5);
    },
    shipyard: function (g, s, r, inner) {
      const cx = s.cx, cy = s.cy;
      forestPatch(g, r, inner, cx - 8, cy - 16, s.rx * 0.85, 22, 16, 5, (x, y) => y > cy + 2);
      // 船台と骨組み
      const sx = cx + 8, sy = cy + 26;
      g.save(); g.translate(sx, sy); g.rotate(0.55);
      g.fillStyle = 'rgba(20,30,30,0.3)'; g.fillRect(-12, -5, 30, 12);
      g.fillStyle = rgb([186, 150, 106]); g.fillRect(-14, -6, 30, 12);
      g.strokeStyle = rgb(C.woodD); g.lineWidth = 0.8;
      for (let i = -10; i <= 10; i += 3.2) { g.beginPath(); g.moveTo(i, -4.5); g.quadraticCurveTo(i + 1, 0, i, 4.5); g.stroke(); }
      g.lineWidth = 1.2; g.beginPath(); g.moveTo(-12, 0); g.lineTo(12, 0); g.stroke();
      g.restore();
      // 材木置き場
      for (let i = 0; i < 4; i++) { g.fillStyle = rgb(i % 2 ? [168, 120, 76] : [190, 146, 98]); g.fillRect(cx - 30 + i * 1.5, cy + 14 + i * 3, 18, 2.4); }
      house(g, cx + 30, cy + 4, 14, 9, 0.2, C.thatchD, C.thatch);
      house(g, cx - 14, cy + 2, 10, 7, -0.1, C.roof, C.roofL);
      house(g, cx + 4, cy - 2, 9, 6.5, 0.05, C.roof, C.roofL);
      pier(g, cx + 14, cy + 40, W.nodes.funa.x - 1, W.nodes.funa.y - 5, 3.6);
      mooredBoat(g, cx + 30, cy + 48, 0.3, 6.5);
    },
    school: function (g, s, r, inner) {
      const cx = s.cx, cy = s.cy;
      forestPatch(g, r, inner, cx + 20, cy + 14, s.rx * 0.6, s.ry * 0.5, 14, 4.8, (x, y) => x < cx + 6 && y < cy + 10);
      // 校庭
      g.fillStyle = rgb([214, 196, 150]); g.beginPath(); g.ellipse(cx - 18, cy - 2, 18, 11, 0.1, 0, U.TAU); g.fill();
      g.fillStyle = 'rgba(120,90,50,0.15)'; g.beginPath(); g.ellipse(cx - 18, cy - 2, 13, 7, 0.1, 0, U.TAU); g.fill();
      // 学び舎（L字）
      house(g, cx + 6, cy - 20, 26, 9, 0.1, C.roof, C.roofL);
      house(g, cx + 22, cy - 6, 9, 16, 0.1, C.roof, C.roofL);
      // 大きな楠
      tree(g, cx - 40, cy - 16, 9, [62, 126, 76], [40, 92, 58], [112, 168, 108]);
      house(g, cx - 44, cy + 16, 9, 6.5, 0.3, C.thatchD, C.thatch);
      house(g, cx - 28, cy + 22, 9, 6.5, 0.1, C.roof, C.roofL);
      house(g, cx - 12, cy + 26, 9, 6.5, 0.0, C.thatchD, C.thatch);
      pier(g, cx - 40, cy - 34, W.nodes.manabi.x + 3, W.nodes.manabi.y + 3, 3.4);
      mooredBoat(g, cx - 64, cy - 36, 2.8, 5.5);
    },
    shrine: function (g, s, r, inner) {
      const cx = s.cx, cy = s.cy;
      forestPatch(g, r, inner, cx + 6, cy - 4, s.rx * 0.9, s.ry * 0.9, 30, 5.2, (x, y) => Math.abs(y - cy - 4) < 8 && x < cx + 20);
      // 参道と社殿
      g.fillStyle = rgb([222, 210, 182]); g.fillRect(cx - 40, cy + 1, 46, 6);
      for (let i = 0; i < 4; i++) { g.fillStyle = rgb([200, 196, 186]); g.beginPath(); g.arc(cx - 30 + i * 11, cy - 2, 1.4, 0, U.TAU); g.arc(cx - 30 + i * 11, cy + 10, 1.4, 0, U.TAU); g.fill(); }
      house(g, cx + 12, cy + 4, 16, 12, 0, [70, 60, 56], [108, 92, 84]);
      g.fillStyle = rgb(C.shu); g.fillRect(cx + 4, cy - 2.4, 16, 1.6); g.fillRect(cx + 4, cy + 8.8, 16, 1.6);
      torii(g, cx - 22, cy + 4, 7, Math.PI / 2);
    }
  };

  // 本土
  function drawLand(g, L) {
    const r = U.rng(L.seed);
    pathPoly(g, L.poly);
    g.fillStyle = rgb(C.rockD); g.fill();
    g.save();
    pathPoly(g, L.poly); g.clip();
    const inner = L.id === 'north' ? 1 : -1;
    // 草地の地色
    g.fillStyle = rgb([128, 170, 96]); g.fillRect(-600, -600, W.width + 1200, W.height + 1200);
    // 海岸の岩（内側に細く）
    g.lineJoin = 'round';
    pathPoly(g, L.poly); g.strokeStyle = rgb([176, 164, 140]); g.lineWidth = 7; g.stroke();
    pathPoly(g, L.poly); g.strokeStyle = rgb([210, 200, 172]); g.lineWidth = 3; g.stroke();
    // 田畑（海から離れた所）
    const noise = U.makeNoise(L.seed + 5);
    for (let i = 0; i < 1100; i++) {
      const x = r.range(-PAD, W.width + PAD), y = r.range(-PAD, W.height + PAD);
      if (!inPoly(L.poly, x, y)) continue;
      const dd = Art.distToPoly(L.poly, x, y);
      if (dd < 14) continue;
      const n = noise(x * 0.01, y * 0.01);
      if (n > 0.55) {
        const fw = r.range(10, 22), fh = r.range(7, 12);
        g.save(); g.translate(x, y); g.rotate(r.range(-0.2, 0.2));
        g.fillStyle = rgb(r() < 0.5 ? C.field : [196, 196, 120]); g.fillRect(-fw / 2, -fh / 2, fw, fh);
        g.strokeStyle = 'rgba(100,110,60,0.35)'; g.lineWidth = 0.6; g.strokeRect(-fw / 2, -fh / 2, fw, fh);
        g.restore();
      } else if (n < 0.45) {
        tree(g, x, y, r.range(4, 7));
      }
    }
    g.restore();
  }
  Art.distToPoly = function (pts, x, y) {
    let best = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
      const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
      const t = U.clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
      const d = Math.hypot(ax + dx * t - x, ay + dy * t - y);
      if (d < best) best = d;
    }
    return best;
  };

  // 北浦の村（本土の湾の奥）
  function drawKitaura(g) {
    const r = U.rng(909);
    const n = W.nodes.kitaura;
    const hs = [[-26, -38], [-12, -44], [4, -46], [20, -42], [34, -34], [-20, -26], [-4, -30], [12, -28], [26, -22], [-34, -22]];
    for (const h of hs) house(g, n.x + h[0], n.y + h[1], r.range(9, 11), r.range(6, 7.5), r.range(-0.2, 0.2), r() < 0.4 ? C.thatchD : C.roof, r() < 0.4 ? C.thatch : C.roofL);
    pier(g, n.x, n.y - 16, n.x, n.y - 2, 3.4);
    mooredBoat(g, n.x - 14, n.y - 8, 1.4, 5);
    mooredBoat(g, n.x + 14, n.y - 10, 1.8, 5);
    for (let i = 0; i < 6; i++) pine(g, n.x - 54 + i * 4, n.y - 60 + i * 9, 4);
  }

  // ───────── 一日の背景を画面の解像度で描く ─────────
  // cam: {cx, cy, z, ox, oy}（海図 → 論理px）、px: 論理px → 実ピクセルの倍率
  Art.renderLayers = function (cam, px) {
    const Wd = Math.round(1280 * px), Ht = Math.round(720 * px);
    const sea = mk(Wd, Ht), land = mk(Wd, Ht);
    const gs = sea.getContext('2d'), gl = land.getContext('2d');
    const T = (g) => g.setTransform(cam.z * px, 0, 0, cam.z * px, (cam.ox - cam.cx * cam.z) * px, (cam.oy - cam.cy * cam.z) * px);
    // 海：深さ
    T(gs);
    gs.imageSmoothingEnabled = true; gs.imageSmoothingQuality = 'high';
    // 外の海（さらに外は同じ色で）
    gs.fillStyle = rgb(C.deep);
    gs.fillRect(-3000, -3000, W.width + 6000, W.height + 6000);
    gs.drawImage(Art.depthCanvas, -PAD, -PAD, W.width + PAD * 2, W.height + PAD * 2);
    // 瀬戸は少し深く暗く
    for (const e of W.edges) {
      if (e.kind !== 'strait') continue;
      gs.save(); gs.filter = 'blur(' + Math.max(2, 10 * cam.z * px) + 'px)';
      gs.strokeStyle = 'rgba(10,50,80,0.35)'; gs.lineWidth = 26; gs.lineCap = 'round';
      gs.beginPath(); e.line.forEach((p, i) => (i ? gs.lineTo(p[0], p[1]) : gs.moveTo(p[0], p[1]))); gs.stroke();
      gs.restore();
    }
    // 島の影（水面に落ちる）
    gs.save(); gs.filter = 'blur(' + Math.max(1, 5 * cam.z * px) + 'px)';
    gs.fillStyle = 'rgba(8,40,60,0.38)';
    for (const id in W.islands) { const s = W.islands[id]; gs.save(); gs.translate(5, 7); pathSmooth(gs, s.pts); gs.fill(); gs.restore(); }
    for (const L of W.lands) { gs.save(); gs.translate(5, 7); pathPoly(gs, L.poly); gs.fill(); gs.restore(); }
    gs.restore();
    // 本土・島
    T(gl);
    for (const L of W.lands) drawLand(gl, L);
    drawKitaura(gl);
    for (const id in W.islands) drawIsland(gl, W.islands[id]);
    for (const rk of W.rocks) rockDot(gl, rk[0], rk[1], rk[2] * 0.75);
    return { sea, land };
  };

  // ───────── 水面のきらめき（タイル）─────────
  Art.makeWaveTex = function () {
    const S = 256, cv = mk(S, S), g = cv.getContext('2d');
    const r = U.rng(5);
    g.clearRect(0, 0, S, S);
    g.lineCap = 'round';
    for (let i = 0; i < 260; i++) {
      const x = r.range(0, S), y = r.range(0, S), L = r.range(4, 14), a = r.range(0.04, 0.16);
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
        g.strokeStyle = 'rgba(255,255,255,' + a + ')'; g.lineWidth = r() < 0.2 ? 1.6 : 1;
        g.beginPath(); g.moveTo(x + ox - L / 2, y + oy); g.quadraticCurveTo(x + ox, y + oy - 1.6, x + ox + L / 2, y + oy); g.stroke();
      }
    }
    for (let i = 0; i < 120; i++) {
      const x = r.range(0, S), y = r.range(0, S), L = r.range(6, 18);
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
        g.strokeStyle = 'rgba(0,30,50,0.10)'; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(x + ox - L / 2, y + oy + 1.5); g.quadraticCurveTo(x + ox, y + oy + 3, x + ox + L / 2, y + oy + 1.5); g.stroke();
      }
    }
    return cv;
  };

  // ───────── 荷の絵（札・吹き出し用）─────────
  const iconCache = {};
  Art.icon = function (name, size) {
    const k = name + '@' + size;
    if (iconCache[k]) return iconCache[k];
    const dpr = Math.min(3, (typeof window !== 'undefined' && window.devicePixelRatio) || 1) * 1.5;
    const cv = mk(size * dpr, size * dpr), g = cv.getContext('2d');
    g.scale(size * dpr / 32, size * dpr / 32);
    drawIcon(g, name);
    cv.style && (cv.style.width = size + 'px', cv.style.height = size + 'px');
    iconCache[k] = cv;
    return cv;
  };
  Art.iconURL = function (name, size) {
    const k = 'url:' + name + '@' + size;
    if (iconCache[k]) return iconCache[k];
    const u = Art.icon(name, size).toDataURL();
    iconCache[k] = u;
    return u;
  };
  function drawIcon(g, name) {
    g.lineJoin = 'round'; g.lineCap = 'round';
    const sh = (fn) => { g.save(); g.translate(1.2, 1.6); g.globalAlpha = 0.25; g.fillStyle = '#000'; g.strokeStyle = '#000'; fn(true); g.restore(); fn(false); };
    switch (name) {
      case 'letter':
        sh((s) => { g.fillStyle = s ? '#000' : '#fbf6ea'; g.fillRect(5, 9, 22, 15); if (!s) { g.strokeStyle = '#8a7a62'; g.lineWidth = 1.2; g.strokeRect(5, 9, 22, 15); g.beginPath(); g.moveTo(5, 9); g.lineTo(16, 18); g.lineTo(27, 9); g.stroke(); g.fillStyle = '#c8452f'; g.beginPath(); g.arc(16, 17.5, 2.4, 0, U.TAU); g.fill(); } });
        break;
      case 'jar': case 'oil':
        sh((s) => { g.fillStyle = s ? '#000' : (name === 'oil' ? '#7a5a3a' : '#9a6a44'); g.beginPath(); g.moveTo(11, 8); g.lineTo(21, 8); g.quadraticCurveTo(27, 14, 25, 22); g.quadraticCurveTo(23, 27, 16, 27); g.quadraticCurveTo(9, 27, 7, 22); g.quadraticCurveTo(5, 14, 11, 8); g.fill(); if (!s) { g.fillStyle = '#c99a6a'; g.fillRect(10, 5, 12, 4); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(12, 16, 2, 5, 0.2, 0, U.TAU); g.fill(); if (name === 'oil') { g.fillStyle = '#f3c95a'; g.beginPath(); g.arc(16, 19, 3, 0, U.TAU); g.fill(); } } });
        break;
      case 'yukata':
        sh((s) => { g.fillStyle = s ? '#000' : '#2b3f6b'; g.beginPath(); g.moveTo(8, 7); g.lineTo(24, 7); g.lineTo(28, 13); g.lineTo(23, 15); g.lineTo(23, 27); g.lineTo(9, 27); g.lineTo(9, 15); g.lineTo(4, 13); g.fill(); if (!s) { g.fillStyle = '#f3e7cf'; for (const p of [[12, 12], [19, 18], [13, 22], [20, 11]]) { g.beginPath(); g.arc(p[0], p[1], 1.6, 0, U.TAU); g.fill(); } g.fillStyle = '#e06a4c'; g.fillRect(9, 18, 14, 3); g.strokeStyle = '#f3e7cf'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(13, 7); g.lineTo(16, 14); g.lineTo(19, 7); g.stroke(); } });
        break;
      case 'mikan':
        sh((s) => { for (const p of [[11, 19, 6.5], [21, 19, 6.5], [16, 12, 6.5]]) { g.fillStyle = s ? '#000' : '#f2962a'; g.beginPath(); g.arc(p[0], p[1], p[2], 0, U.TAU); g.fill(); if (!s) { g.fillStyle = 'rgba(255,230,150,.6)'; g.beginPath(); g.arc(p[0] - 2, p[1] - 2, 1.8, 0, U.TAU); g.fill(); } } if (!s) { g.fillStyle = '#4a8a46'; g.beginPath(); g.ellipse(18.5, 6.5, 3.6, 1.8, -0.5, 0, U.TAU); g.fill(); } });
        break;
      case 'sail':
        sh((s) => { g.fillStyle = s ? '#000' : '#efe6d2'; g.beginPath(); g.moveTo(8, 6); g.quadraticCurveTo(18, 9, 26, 6); g.lineTo(25, 26); g.quadraticCurveTo(17, 23, 7, 26); g.fill(); if (!s) { g.strokeStyle = '#b8a888'; g.lineWidth = 1; for (const y of [12, 18]) { g.beginPath(); g.moveTo(7.5, y); g.quadraticCurveTo(17, y + 2, 25.5, y); g.stroke(); } g.fillStyle = '#9a6a44'; g.fillRect(6, 4, 21, 2.2); g.fillStyle = 'rgba(120,100,70,.3)'; g.beginPath(); g.arc(20, 20, 2.2, 0, U.TAU); g.fill(); } });
        break;
      case 'nails':
        sh((s) => { g.strokeStyle = s ? '#000' : '#6a6a70'; g.lineWidth = 2.6; for (const a of [[8, 8, 18, 26], [14, 6, 22, 25], [22, 7, 13, 26]]) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[2], a[3]); g.stroke(); } if (!s) { g.fillStyle = '#4a4a50'; for (const a of [[8, 8], [14, 6], [22, 7]]) { g.beginPath(); g.arc(a[0], a[1], 2.4, 0, U.TAU); g.fill(); } } });
        break;
      case 'paper':
        sh((s) => { g.fillStyle = s ? '#000' : '#fbf8f0'; g.fillRect(6, 8, 18, 18); if (!s) { g.fillStyle = '#efe8d8'; g.fillRect(9, 5, 18, 18); g.fillStyle = '#fbf8f0'; g.fillRect(8, 6.5, 18, 18); g.strokeStyle = '#c8b898'; g.lineWidth = 0.8; g.strokeRect(8, 6.5, 18, 18); g.fillStyle = 'rgba(200,170,120,.35)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(11 + i * 2.6, 12 + (i % 3) * 4, 0.9, 0, U.TAU); g.fill(); } } });
        break;
      case 'salt':
        sh((s) => { g.fillStyle = s ? '#000' : '#a7835a'; g.beginPath(); g.moveTo(6, 13); g.lineTo(26, 13); g.lineTo(24, 27); g.lineTo(8, 27); g.fill(); if (!s) { g.fillStyle = '#f7f7f2'; g.beginPath(); g.moveTo(5, 14); g.quadraticCurveTo(16, 3, 27, 14); g.fill(); g.strokeStyle = '#8a6a44'; g.lineWidth = 1; for (let y = 17; y < 27; y += 3) { g.beginPath(); g.moveTo(7.5, y); g.lineTo(24.5, y); g.stroke(); } } });
        break;
      case 'rope':
        sh((s) => { g.strokeStyle = s ? '#000' : '#c9a66a'; g.lineWidth = 3.4; g.beginPath(); g.ellipse(16, 17, 10, 8, 0, 0, U.TAU); g.stroke(); g.beginPath(); g.ellipse(16, 17, 5.5, 4, 0, 0, U.TAU); g.stroke(); if (!s) { g.strokeStyle = '#8a6a3a'; g.lineWidth = 0.8; for (let a = 0; a < U.TAU; a += 0.5) { const x = 16 + Math.cos(a) * 10, y = 17 + Math.sin(a) * 8; g.beginPath(); g.moveTo(x - 1, y - 1); g.lineTo(x + 1, y + 1); g.stroke(); } g.strokeStyle = '#d6453d'; g.lineWidth = 2; g.beginPath(); g.moveTo(24, 10); g.lineTo(28, 6); g.stroke(); } });
        break;
      case 'basket':
        sh((s) => { g.fillStyle = s ? '#000' : '#b88a50'; g.beginPath(); g.moveTo(5, 14); g.lineTo(27, 14); g.lineTo(23, 27); g.lineTo(9, 27); g.fill(); if (!s) { g.strokeStyle = '#8a6030'; g.lineWidth = 1; for (let x = 7; x < 27; x += 3) { g.beginPath(); g.moveTo(x, 14); g.lineTo(x + (16 - x) * 0.2, 27); g.stroke(); } g.strokeStyle = '#8a6030'; g.lineWidth = 2; g.beginPath(); g.arc(16, 14, 9, Math.PI, 0); g.stroke(); } });
        break;
      case 'drum':
        sh((s) => { g.fillStyle = s ? '#000' : '#8a3a2a'; g.beginPath(); g.ellipse(16, 17, 11, 9, 0, 0, U.TAU); g.fill(); if (!s) { g.fillStyle = '#efe3c8'; g.beginPath(); g.ellipse(16, 13, 10, 5.5, 0, 0, U.TAU); g.fill(); g.fillStyle = '#c8452f'; g.beginPath(); g.arc(16, 13, 2.6, 0, U.TAU); g.fill(); g.fillStyle = '#2a2622'; for (let a = 0.3; a < Math.PI; a += 0.5) { g.beginPath(); g.arc(16 - Math.cos(a) * 10.5, 19 + Math.sin(a) * 2, 0.9, 0, U.TAU); g.fill(); } g.strokeStyle = '#6a4a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(23, 6); g.lineTo(28, 2); g.stroke(); } });
        break;
      case 'medicine':
        sh((s) => { g.fillStyle = s ? '#000' : '#f4ecd8'; g.fillRect(7, 9, 18, 16); if (!s) { g.strokeStyle = '#8a7a62'; g.lineWidth = 1; g.strokeRect(7, 9, 18, 16); g.fillStyle = '#c8452f'; g.fillRect(14, 11, 4, 12); g.fillRect(10, 15, 12, 4); g.fillStyle = '#2b3f6b'; g.fillRect(6, 6, 20, 3); } });
        break;
      case 'lantern':
        sh((s) => { g.fillStyle = s ? '#000' : '#f2d28a'; g.beginPath(); g.ellipse(16, 17, 9, 10, 0, 0, U.TAU); g.fill(); if (!s) { g.fillStyle = 'rgba(255,240,190,.7)'; g.beginPath(); g.ellipse(14, 15, 4, 6, 0, 0, U.TAU); g.fill(); g.strokeStyle = 'rgba(160,110,50,.5)'; g.lineWidth = 0.8; for (const y of [11, 15, 19, 23]) { g.beginPath(); g.ellipse(16, y, 8.6 * Math.sqrt(Math.max(0, 1 - ((y - 17) / 10) ** 2)), 0.8, 0, 0, U.TAU); g.stroke(); } g.fillStyle = '#2a2622'; g.fillRect(11, 6, 10, 2.4); g.fillRect(11, 26, 10, 2.4); g.fillStyle = '#c8452f'; g.fillRect(15, 14, 2, 6); } });
        break;
      case 'bamboo':
        sh((s) => { g.strokeStyle = s ? '#000' : '#8aa850'; g.lineWidth = 2.4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(7 + i * 4, 27); g.lineTo(11 + i * 4, 6); g.stroke(); } if (!s) { g.strokeStyle = '#5a7a30'; g.lineWidth = 1; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(8.5 + i * 4 - 0.8, 18); g.lineTo(10 + i * 4, 18); g.stroke(); } g.strokeStyle = '#c8452f'; g.lineWidth = 2; g.beginPath(); g.moveTo(8, 17); g.lineTo(26, 17); g.stroke(); } });
        break;
      case 'fish':
        sh((s) => { g.fillStyle = s ? '#000' : '#9ab0b8'; g.beginPath(); g.ellipse(14, 16, 9, 5, 0, 0, U.TAU); g.fill(); g.beginPath(); g.moveTo(21, 16); g.lineTo(28, 10); g.lineTo(28, 22); g.fill(); if (!s) { g.fillStyle = '#2a2622'; g.beginPath(); g.arc(9, 15, 1.2, 0, U.TAU); g.fill(); g.strokeStyle = '#6a8088'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(12, 12); g.quadraticCurveTo(13.5, 16, 12, 20); g.stroke(); } });
        break;
      case 'sake':
        sh((s) => { g.fillStyle = s ? '#000' : '#f6f2e6'; g.beginPath(); g.moveTo(13, 5); g.lineTo(19, 5); g.lineTo(19, 10); g.quadraticCurveTo(25, 14, 24, 22); g.quadraticCurveTo(23, 27, 16, 27); g.quadraticCurveTo(9, 27, 8, 22); g.quadraticCurveTo(7, 14, 13, 10); g.fill(); if (!s) { g.fillStyle = '#c8452f'; g.fillRect(10, 15, 12, 6); g.fillStyle = '#f6f2e6'; g.font = 'bold 6px ' + SM.FONT_SERIF; g.textAlign = 'center'; g.fillText("축", 16, 20); } });
        break;
      default:
        g.fillStyle = '#c8452f'; g.fillRect(8, 8, 16, 16);
    }
  }

  // ───────── 潮のふしぎの絵（しおまち帳）─────────
  Art.wonderPic = function (id, size) {
    const cv = mk(size * 2, size * 2), g = cv.getContext('2d');
    g.scale(size * 2 / 64, size * 2 / 64);
    const bg = g.createLinearGradient(0, 0, 0, 64);
    bg.addColorStop(0, '#3a8ea3'); bg.addColorStop(1, '#1d5f7a');
    g.fillStyle = bg; g.beginPath(); g.arc(32, 32, 30, 0, U.TAU); g.fill();
    g.save(); g.beginPath(); g.arc(32, 32, 30, 0, U.TAU); g.clip();
    const r = U.rng(U.hashStr(id));
    switch (id) {
      case 'sakura':
        g.fillStyle = '#e8d6a6'; g.fillRect(0, 34, 64, 30);
        for (let i = 0; i < 6; i++) { const x = r.range(12, 52), y = r.range(38, 56); g.fillStyle = i % 2 ? '#f6b8c4' : '#f8ccd4'; g.beginPath(); g.ellipse(x, y, 5, 4, r.range(0, 3), 0, U.TAU); g.fill(); g.strokeStyle = 'rgba(200,110,130,.6)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + 3, y); g.stroke(); }
        break;
      case 'torii':
        g.fillStyle = '#f2c9a0'; g.fillRect(0, 0, 64, 30);
        g.fillStyle = '#c8452f'; g.fillRect(18, 18, 4, 30); g.fillRect(42, 18, 4, 30); g.fillRect(12, 14, 40, 4); g.fillRect(16, 22, 32, 3);
        g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 5; i++) g.fillRect(8, 48 + i * 3, 48, 1);
        break;
      case 'tai':
        for (let i = 0; i < 5; i++) { const x = 14 + i * 9, y = 24 + (i % 2) * 14; g.fillStyle = '#e66a5a'; g.beginPath(); g.ellipse(x, y, 7, 3.5, -0.2, 0, U.TAU); g.fill(); g.beginPath(); g.moveTo(x + 6, y); g.lineTo(x + 10, y - 3); g.lineTo(x + 10, y + 3); g.fill(); }
        g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(4, 10 + i * 9); g.lineTo(60, 14 + i * 9); g.stroke(); }
        break;
      case 'uzu':
        g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2;
        for (let k = 0; k < 3; k++) { g.beginPath(); for (let a = 0; a < 12; a += 0.1) { const rr = 2 + a * 2.2; g.lineTo(32 + Math.cos(a + k * 2.1) * rr, 32 + Math.sin(a + k * 2.1) * rr * 0.8); } g.stroke(); }
        g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(32, 32, 4, 0, U.TAU); g.fill();
        break;
      case 'yako':
        g.fillStyle = '#0b1d33'; g.fillRect(0, 0, 64, 64);
        for (let i = 0; i < 70; i++) { g.fillStyle = 'rgba(120,230,255,' + r.range(0.3, 0.9) + ')'; g.beginPath(); g.arc(r.range(4, 60), r.range(30, 62), r.range(0.6, 1.8), 0, U.TAU); g.fill(); }
        g.fillStyle = '#f6f0d8'; g.beginPath(); g.arc(46, 16, 6, 0, U.TAU); g.fill();
        break;
      case 'tako':
        g.fillStyle = '#9a9482'; g.beginPath(); g.ellipse(32, 50, 30, 14, 0, 0, U.TAU); g.fill();
        g.fillStyle = '#c45a3a'; g.beginPath(); g.ellipse(32, 30, 9, 10, 0, 0, U.TAU); g.fill();
        g.strokeStyle = '#c45a3a'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(26 + i * 2.4, 36); g.quadraticCurveTo(18 + i * 6, 46, 14 + i * 7, 44); g.stroke(); }
        g.fillStyle = '#fff'; g.beginPath(); g.arc(29, 28, 2, 0, U.TAU); g.arc(35, 28, 2, 0, U.TAU); g.fill();
        break;
      default:
        g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 8, 0, U.TAU); g.fill();
    }
    g.restore();
    g.strokeStyle = '#c8b892'; g.lineWidth = 2; g.beginPath(); g.arc(32, 32, 30, 0, U.TAU); g.stroke();
    return cv;
  };

  SM.Art = Art;
})(window);
