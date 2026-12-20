/*
 * 一手泥棒 ― 盤面の描画と演出
 * 盤の投影（ゆるい遠近）、予告と照準、怪盗の手のプレビュー、手番の再生アニメーション、効果（粒子）を受け持つ。
 */
(function (root) {
  'use strict';
  var R = root.ITTE.Rules, Art = root.ITTE.Art;
  var DX = R.DX, DY = R.DY;
  var V = {};
  var TAU = Math.PI * 2;

  // ---------------------------------------------------------------- 盤の投影
  var G = { CX: 640, Y0: 196, TW: 112, TD: 88 };
  V.G = G;
  function sAt(t) { return 0.86 + 0.028 * t; }
  function yAt(t) { return G.Y0 + G.TD * (0.86 * t + 0.014 * t * t); }
  function proj(fx, fy) {
    var s = sAt(fy);
    return { x: G.CX + (fx - 2.5) * G.TW * s, y: yAt(fy), s: s };
  }
  V.proj = proj;
  function cellC(gx, gy) { return proj(gx + 0.5, gy + 0.5); }
  function footC(gx, gy) { return proj(gx + 0.5, gy + 0.62); }
  V.cellC = cellC; V.footC = footC;
  function unitScale(gy) { return sAt(gy + 0.5) * 0.9; }
  function cellPoly(gx, gy) {
    var a = proj(gx, gy), b = proj(gx + 1, gy), c = proj(gx + 1, gy + 1), d = proj(gx, gy + 1);
    return [[a.x, a.y], [b.x, b.y], [c.x, c.y], [d.x, d.y]];
  }
  V.cellPoly = cellPoly;
  // 画面座標 → 盤の連続座標
  function unproj(mx, my) {
    var a = 0.014 * G.TD, b = 0.86 * G.TD, c = -(my - G.Y0);
    var t = (-b + Math.sqrt(Math.max(0, b * b - 4 * a * c))) / (2 * a);
    var s = sAt(t);
    return { fx: (mx - G.CX) / (G.TW * s) + 2.5, fy: t };
  }
  V.unproj = unproj;
  V.cellAt = function (mx, my) {
    var u = unproj(mx, my);
    var gx = Math.floor(u.fx), gy = Math.floor(u.fy);
    if (gx < 0 || gy < 0 || gx > 4 || gy > 4) return null;
    return [gx, gy];
  };
  // 頭上の高さ（印の位置）
  function headH(u) {
    if (u.k === 'boss') return 150;
    if (u.k === 'keg') return 52;
    if (u.k === 'thief') return 100;
    if (u.cap) return 118;
    if (u.k === 'mirror') return 112;
    return 100;
  }
  V.headH = headH;

  // 画面上のユニットの当たり判定（手前のものを優先）
  V.unitAt = function (units, mx, my) {
    var best = null, bestY = -1;
    for (var i = 0; i < units.length; i++) {
      var u = units[i];
      if (!u.alive) continue;
      var f = footC(u.x, u.y), s = unitScale(u.y);
      var hh = headH(u) * s;
      var w = (u.k === 'boss' ? 34 : u.k === 'keg' ? 22 : 26) * s;
      if (mx > f.x - w && mx < f.x + w && my > f.y - hh && my < f.y + 8) {
        if (f.y > bestY) { best = u; bestY = f.y; }
      }
    }
    return best;
  };

  // ---------------------------------------------------------------- 粒子と効果
  var fx = [];
  V.fx = fx;
  function addFx(o) { o.age = 0; fx.push(o); return o; }
  V.addFx = addFx;
  V.clearFx = function () { fx.length = 0; };
  V.popup = function (x, y, text, col, size, life) {
    addFx({ type: 'text', x: x, y: y, vy: -34, text: text, col: col || '#fff', size: size || 22, life: life || 1.0 });
  };
  V.sparks = function (x, y, col, n, spd) {
    for (var i = 0; i < (n || 10); i++) {
      var a = Math.random() * TAU, v = (spd || 160) * (0.4 + Math.random() * 0.8);
      addFx({ type: 'spark', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7 - 40, life: 0.35 + Math.random() * 0.35, col: col || '#ffd36b', size: 1.5 + Math.random() * 2 });
    }
  };
  V.gearBits = function (x, y, col) {
    for (var i = 0; i < 9; i++) {
      var a = Math.random() * TAU, v = 90 + Math.random() * 140;
      addFx({ type: 'gearbit', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - 120, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14, life: 0.8 + Math.random() * 0.4, col: col || '#c9a24a', size: 4 + Math.random() * 5 });
    }
  };
  V.boom = function (x, y, s, col) {
    addFx({ type: 'boom', x: x, y: y, s: s || 1, life: 0.5, col: col || '#ffb347' });
    V.sparks(x, y - 10, '#ffcf6a', 14, 220);
    for (var i = 0; i < 6; i++) addFx({ type: 'smoke', x: x + (Math.random() - 0.5) * 30, y: y - 10, vx: (Math.random() - 0.5) * 40, vy: -30 - Math.random() * 40, life: 0.9 + Math.random() * 0.5, size: 14 + Math.random() * 12 });
  };
  V.ring = function (x, y, col, r, asp) { addFx({ type: 'ring', x: x, y: y, col: col || '#ffd36b', r: r || 40, asp: asp || 0.5, life: asp ? 0.8 : 0.45 }); };
  V.flashScreen = function (col, life) { addFx({ type: 'flash', col: col || 'rgba(255,240,200,0.5)', life: life || 0.3 }); };

  V.updateFx = function (dt) {
    for (var i = fx.length - 1; i >= 0; i--) {
      var p = fx[i];
      p.age += dt;
      if (p.age >= p.life) { fx.splice(i, 1); continue; }
      if (p.vx != null) { p.x += p.vx * dt; p.y += p.vy * dt; }
      if (p.type === 'spark' || p.type === 'gearbit') p.vy += 420 * dt;
      if (p.type === 'gearbit') p.rot += p.vr * dt;
      if (p.type === 'text') p.vy *= 0.92;
      if (p.type === 'snow') { p.x += Math.sin(p.age * 1.3 + p.ph) * 12 * dt; }
    }
  };
  V.drawFx = function (ctx) {
    for (var i = 0; i < fx.length; i++) {
      var p = fx[i], k = p.age / p.life;
      ctx.save();
      if (p.type === 'spark') {
        ctx.globalAlpha = 1 - k;
        ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill();
      } else if (p.type === 'gearbit') {
        ctx.globalAlpha = 1 - k * k;
        Art.gear(ctx, p.x, p.y, p.size, 6, p.rot, p.col, null, false);
      } else if (p.type === 'smoke') {
        ctx.globalAlpha = 0.35 * (1 - k);
        ctx.fillStyle = '#5a5060';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1 + k), 0, TAU); ctx.fill();
      } else if (p.type === 'boom') {
        var r = 60 * p.s * (0.3 + k);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 1 - k;
        ctx.fillStyle = Art.rad(ctx, p.x, p.y - 10, 2, r, [0, 'rgba(255,250,210,1)', 0.35, 'rgba(255,180,70,0.9)', 1, 'rgba(200,60,20,0)']);
        ctx.beginPath(); ctx.arc(p.x, p.y - 10, r, 0, TAU); ctx.fill();
      } else if (p.type === 'ring') {
        ctx.globalAlpha = 1 - k;
        ctx.strokeStyle = p.col; ctx.lineWidth = 3 * (1 - k) + 1;
        Art.ellipse(ctx, p.x, p.y, p.r * (0.4 + k), p.r * p.asp * (0.4 + k)); ctx.stroke();
      } else if (p.type === 'text') {
        var a = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
        ctx.globalAlpha = a;
        ctx.font = 'bold ' + p.size + 'px "Malgun Gothic", "Noto Sans KR", "NanumGothic",sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(10,6,20,0.85)';
        var sc = k < 0.12 ? 0.6 + k / 0.12 * 0.5 : 1.1 - Math.min(0.1, (k - 0.12));
        ctx.translate(p.x, p.y); ctx.scale(sc, sc);
        ctx.strokeText(p.text, 0, 0);
        ctx.fillStyle = p.col; ctx.fillText(p.text, 0, 0);
      } else if (p.type === 'flash') {
        ctx.globalAlpha = 1 - k;
        ctx.fillStyle = p.col;
        ctx.fillRect(0, 0, 1280, 720);
      } else if (p.type === 'snow') {
        ctx.globalAlpha = 0.8 * Math.min(1, (p.life - p.age) * 2);
        ctx.fillStyle = '#f4f6ff';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill();
      } else if (p.type === 'ribbon') {
        // 盗みの帯：敵から怪盗へ印が飛ぶ
        var e = k < 1 ? k : 1;
        var ee = 1 - Math.pow(1 - e, 3);
        var x = p.x0 + (p.x1 - p.x0) * ee, y = p.y0 + (p.y1 - p.y0) * ee - Math.sin(e * Math.PI) * 60;
        ctx.globalCompositeOperation = 'lighter';
        for (var j = 0; j < 8; j++) {
          var e2 = Math.max(0, ee - j * 0.04);
          var x2 = p.x0 + (p.x1 - p.x0) * e2, y2 = p.y0 + (p.y1 - p.y0) * e2 - Math.sin(Math.max(0, e - j * 0.04) * Math.PI) * 60;
          ctx.globalAlpha = 0.5 * (1 - j / 8);
          ctx.fillStyle = '#ffd36b';
          ctx.beginPath(); ctx.arc(x2, y2, 9 - j, 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        Art.seal(ctx, x, y, 15, p.glyph, { gold: true });
      }
      ctx.restore();
    }
  };

  // ---------------------------------------------------------------- 狙いの計算
  // X: 状態（盤の位置は整数）。e: 敵。intent をもとに狙い先を返す
  function aimInfo(X, e, intent) {
    intent = intent || e.intent;
    if (!intent) return null;
    var d = intent.dir, tech = intent.tech;
    var info = { tech: tech, dir: d, from: [e.x, e.y], cells: [], hit: null, end: null, stop: null, cross: null, target: null };
    if (tech === 'thrust') {
      var tx = e.x + DX[d], ty = e.y + DY[d];
      info.end = [tx, ty];
      if (R.inB(tx, ty)) { info.cells = [[tx, ty]]; info.hit = R.unitAt(X, tx, ty); }
      else info.stop = 'edge';
    } else if (tech === 'bomb') {
      var cx = e.x + 2 * DX[d], cy = e.y + 2 * DY[d];
      if (R.inB(cx, cy)) {
        info.target = [cx, cy];
        info.cross = [[cx, cy]];
        for (var k = 0; k < 4; k++) if (R.inB(cx + DX[k], cy + DY[k])) info.cross.push([cx + DX[k], cy + DY[k]]);
        info.hits = [];
        for (var j = 0; j < info.cross.length; j++) {
          var v = R.unitAt(X, info.cross[j][0], info.cross[j][1]);
          if (v) info.hits.push(v);
        }
      } else info.stop = 'edge';
      info.end = [cx, cy];
    } else {
      var tr = R.trace(X, e.x, e.y, d);
      info.cells = tr.path; info.hit = tr.hit; info.end = tr.end; info.stop = tr.stop;
    }
    return info;
  }
  V.aimInfo = aimInfo;

  // ---------------------------------------------------------------- 盤の下地
  V.drawBoardBase = function (ctx, X, t, opts) {
    opts = opts || {};
    var tl = proj(-0.18, -0.2), tr = proj(5.18, -0.2), br = proj(5.18, 5.14), bl = proj(-0.18, 5.14);
    // 影
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath(); ctx.moveTo(tl.x - 6, tl.y + 10); ctx.lineTo(tr.x + 6, tr.y + 10); ctx.lineTo(br.x + 14, br.y + 40); ctx.lineTo(bl.x - 14, bl.y + 40); ctx.closePath(); ctx.fill();
    // 前面（厚み）
    ctx.fillStyle = Art.lin(ctx, 0, br.y, 0, br.y + 26, [0, '#5a3818', 1, '#24140a']);
    ctx.beginPath(); ctx.moveTo(bl.x, bl.y); ctx.lineTo(br.x, br.y); ctx.lineTo(br.x - 4, br.y + 26); ctx.lineTo(bl.x + 4, bl.y + 26); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(201,162,74,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(bl.x + 2, bl.y + 8); ctx.lineTo(br.x - 2, br.y + 8); ctx.stroke();
    // 枠
    ctx.fillStyle = Art.lin(ctx, 0, tl.y, 0, bl.y, [0, '#3a2412', 1, '#4e3016']);
    ctx.beginPath(); ctx.moveTo(tl.x, tl.y); ctx.lineTo(tr.x, tr.y); ctx.lineTo(br.x, br.y); ctx.lineTo(bl.x, bl.y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 2.5; ctx.stroke();
    // 四隅の飾り
    [tl, tr, br, bl].forEach(function (p, i) {
      Art.gear(ctx, p.x, p.y, 9 * p.s, 8, t * 0.3 * (i % 2 ? 1 : -1) * (opts.flow || 0), '#c9a24a', null, false);
    });
    // マス
    for (var y = 0; y < 5; y++) {
      for (var x = 0; x < 5; x++) {
        var c = X.map[y].charAt(x);
        var poly = cellPoly(x, y);
        if (c === 'o') Art.pit(ctx, poly, t, 1);
        else Art.tile(ctx, poly, x, y, t);
        if (c === '#') {
          // 柱の台座（マスいっぱいの石の床）。背の高い柱が、どのマスに立っているかを分かりやすくする
          polyPath(ctx, poly, 0.92);
          ctx.fillStyle = 'rgba(28,18,10,0.6)'; ctx.fill();
          ctx.strokeStyle = 'rgba(210,172,86,0.6)'; ctx.lineWidth = 1.6; ctx.stroke();
          polyPath(ctx, poly, 0.7);
          ctx.strokeStyle = 'rgba(210,172,86,0.25)'; ctx.lineWidth = 1; ctx.stroke();
        }
      }
    }
  };

  // ---------------------------------------------------------------- 床の印
  function polyPath(ctx, poly, shrink) {
    var c = Art.centroid(poly);
    ctx.beginPath();
    for (var i = 0; i < 4; i++) {
      var px = c[0] + (poly[i][0] - c[0]) * (shrink || 1), py = c[1] + (poly[i][1] - c[1]) * (shrink || 1);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
  V.tintCell = function (ctx, gx, gy, col, shrink) {
    if (!R.inB(gx, gy)) return;
    polyPath(ctx, cellPoly(gx, gy), shrink || 0.94);
    ctx.fillStyle = col; ctx.fill();
  };
  V.outlineCell = function (ctx, gx, gy, col, w, shrink, dash) {
    if (!R.inB(gx, gy)) return;
    polyPath(ctx, cellPoly(gx, gy), shrink || 0.9);
    ctx.strokeStyle = col; ctx.lineWidth = w || 2;
    if (dash) ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  };

  // 照準（狙われたマス）
  function reticle(ctx, gx, gy, col, t, nums, strong) {
    var c = cellC(gx, gy);
    var rx = G.TW * c.s * 0.3, ry = G.TD * c.s * 0.3;
    ctx.save();
    ctx.translate(c.x, c.y);
    var pul = 1 + Math.sin(t * 5) * 0.05;
    ctx.strokeStyle = col; ctx.lineWidth = strong ? 3 : 2;
    Art.ellipse(ctx, 0, 0, rx * pul, ry * pul); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-rx * 1.25, 0); ctx.lineTo(-rx * 0.6, 0); ctx.moveTo(rx * 0.6, 0); ctx.lineTo(rx * 1.25, 0);
    ctx.moveTo(0, -ry * 1.25); ctx.lineTo(0, -ry * 0.6); ctx.moveTo(0, ry * 0.6); ctx.lineTo(0, ry * 1.25);
    ctx.stroke();
    ctx.restore();
  }
  V.reticle = reticle;

  function badge(ctx, x, y, n, bg, fg) {
    ctx.fillStyle = bg || '#2a0c0a';
    ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU); ctx.fill();
    ctx.strokeStyle = fg || '#ffb0a0'; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.fillStyle = fg || '#ffe2da';
    ctx.font = 'bold 12px "Malgun Gothic", "Noto Sans KR", "NanumGothic",sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(n), x, y + 0.5);
  }
  V.badge = badge;

  function chevron(ctx, x, y, d, size, col, s) {
    ctx.save();
    ctx.translate(x, y);
    var ang = [-Math.PI / 2, 0, Math.PI / 2, Math.PI][d];
    ctx.scale(1, (d === 0 || d === 2) ? 0.72 : 1);
    ctx.rotate(ang);
    ctx.strokeStyle = col; ctx.lineWidth = 3 * (s || 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-size * 0.5, -size * 0.6); ctx.lineTo(size * 0.4, 0); ctx.lineTo(-size * 0.5, size * 0.6); ctx.stroke();
    ctx.restore();
  }
  V.chevron = chevron;

  // 線の終点（当たり・柱・盤端）
  function lineEnd(info) {
    var d = info.dir;
    if (info.hit) return cellC(info.hit.x, info.hit.y);
    return proj(info.end[0] + 0.5 - DX[d] * 0.5, info.end[1] + 0.5 - DY[d] * 0.5);
  }

  // 予告（または怪盗の手）の狙いを描く
  // o: {col, alpha, strong, t, num, gold}
  V.drawAim = function (ctx, info, o) {
    if (!info) return;
    var col = o.col, t = o.t || 0;
    var d = info.dir;
    ctx.save();
    ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
    var a = proj(info.from[0] + 0.5 + DX[d] * 0.32, info.from[1] + 0.5 + DY[d] * 0.32);
    var w = o.strong ? 4 : 2.6;
    if (info.tech === 'thrust') {
      var tc = proj(info.from[0] + 0.5 + DX[d] * 0.78, info.from[1] + 0.5 + DY[d] * 0.78);
      chevron(ctx, (a.x + tc.x) / 2, (a.y + tc.y) / 2, d, 14 * a.s, col, o.strong ? 1.3 : 1);
      if (R.inB(info.end[0], info.end[1])) {
        V.tintCell(ctx, info.end[0], info.end[1], o.gold ? 'rgba(255,211,107,0.18)' : 'rgba(255,90,74,0.16)');
        reticle(ctx, info.end[0], info.end[1], col, t, null, o.strong);
      }
    } else if (info.tech === 'bomb') {
      if (info.target) {
        var b = cellC(info.target[0], info.target[1]);
        for (var i = 0; i < info.cross.length; i++) {
          V.tintCell(ctx, info.cross[i][0], info.cross[i][1], o.gold ? 'rgba(255,211,107,0.26)' : 'rgba(255,90,74,0.24)');
          V.outlineCell(ctx, info.cross[i][0], info.cross[i][1], col, 1.5, 0.86, [5, 4]);
        }
        // 放物線
        ctx.strokeStyle = col; ctx.lineWidth = w * 0.8; ctx.setLineDash([3, 6]);
        ctx.beginPath();
        var p0 = cellC(info.from[0], info.from[1]);
        p0 = { x: p0.x, y: p0.y - 40 * p0.s };
        for (var k = 0; k <= 20; k++) {
          var q = k / 20;
          var x = p0.x + (b.x - p0.x) * q, y = p0.y + (b.y - p0.y) * q - Math.sin(q * Math.PI) * 70;
          if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke(); ctx.setLineDash([]);
        // 爆弾の印
        ctx.fillStyle = o.gold ? '#3a2a06' : '#1d0806';
        ctx.beginPath(); ctx.arc(b.x, b.y - 2, 9 * b.s, 0, TAU); ctx.fill();
        ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = '#ffcf6a'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(b.x + 5, b.y - 8); ctx.lineTo(b.x + 9, b.y - 13); ctx.stroke();
      } else {
        // 盤の外へ（不発）
        var e = proj(info.from[0] + 0.5 + DX[d] * 1.2, info.from[1] + 0.5 + DY[d] * 1.2);
        ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.setLineDash([3, 6]);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(e.x, e.y); ctx.stroke(); ctx.setLineDash([]);
      }
    } else {
      var bE = lineEnd(info);
      // 線
      if (info.tech === 'shot') {
        ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash([10, 7]);
        ctx.lineDashOffset = -t * 30;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(bE.x, bE.y); ctx.stroke();
        ctx.setLineDash([]);
      } else if (info.tech === 'hook') {
        var len = Math.hypot(bE.x - a.x, bE.y - a.y), n = Math.max(2, Math.floor(len / 11));
        ctx.strokeStyle = col; ctx.lineWidth = 1.8;
        for (var m = 0; m < n; m++) {
          var q2 = (m + 0.5) / n;
          var cx2 = a.x + (bE.x - a.x) * q2, cy2 = a.y + (bE.y - a.y) * q2;
          ctx.beginPath(); ctx.ellipse(cx2, cy2, 4, 2.6, Math.atan2(bE.y - a.y, bE.x - a.x) + (m % 2 ? 0 : Math.PI / 2) * 0.4, 0, TAU); ctx.stroke();
        }
      } else if (info.tech === 'swap') {
        var ang = Math.atan2(bE.y - a.y, bE.x - a.x), L = Math.hypot(bE.x - a.x, bE.y - a.y);
        ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(ang);
        ctx.strokeStyle = col; ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (var z = 0; z <= L; z += 4) { var yy = Math.sin(z / 9 - t * 6) * 4; if (z === 0) ctx.moveTo(z, yy); else ctx.lineTo(z, yy); }
        ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, 0); ctx.globalAlpha *= 0.5; ctx.stroke();
        ctx.restore();
      }
      // 通り道のしるし
      for (var pI = 0; pI < info.cells.length; pI++) {
        var pc = info.cells[pI];
        if (info.hit && pc[0] === info.hit.x && pc[1] === info.hit.y) continue;
        var cc = cellC(pc[0], pc[1]);
        chevron(ctx, cc.x, cc.y, d, 11 * cc.s, col, 0.8);
      }
      if (info.hit) {
        V.tintCell(ctx, info.hit.x, info.hit.y, o.gold ? 'rgba(255,211,107,0.2)' : 'rgba(255,90,74,0.18)');
        reticle(ctx, info.hit.x, info.hit.y, col, t, null, o.strong);
        var hc = cellC(info.hit.x, info.hit.y);
        if (info.tech === 'hook') {
          // 引き戻しの矢印
          var bd = (d + 2) % 4;
          chevron(ctx, hc.x + DX[bd] * 30 * hc.s, hc.y + DY[bd] * 22 * hc.s, bd, 12 * hc.s, col, 1.1);
        } else if (info.tech === 'swap') {
          ctx.fillStyle = col;
          ctx.font = 'bold ' + Math.round(18 * hc.s) + 'px "Malgun Gothic", "Noto Sans KR", "NanumGothic",sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('⇄', hc.x, hc.y + 1);
        }
      } else {
        // 空振り（盤端・柱）
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(bE.x, bE.y, 3.5, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
  };

  // ---------------------------------------------------------------- ユニット
  // drawUnits: units（x,y は実数でもよい）。opts: {t, hover, sel, ghost:bool, pose:{}}
  V.drawUnitsAndPillars = function (ctx, X, units, t, opts) {
    opts = opts || {};
    var list = [];
    for (var y = 0; y < 5; y++) for (var x = 0; x < 5; x++) if (X.map[y].charAt(x) === '#') list.push({ pillar: true, x: x, y: y });
    for (var i = 0; i < units.length; i++) {
      var u = units[i];
      if (!u.alive && !u.vis) continue;
      list.push(u);
    }
    list.sort(function (a, b) { return (a.y - b.y) || (a.x - b.x); });
    for (var j = 0; j < list.length; j++) {
      var o = list[j];
      if (o.pillar) {
        var f = footC(o.x, o.y);
        Art.pillar(ctx, f.x, f.y - 4, G.TW * f.s * 0.62, f.s);
        continue;
      }
      V.drawUnit(ctx, o, t, opts);
    }
  };

  V.drawUnit = function (ctx, u, t, opts) {
    opts = opts || {};
    var f = footC(u.x, u.y), s = unitScale(u.y);
    var sx = f.x, sy = f.y;
    if (u.shake) { sx += Math.sin(t * 80) * 4 * u.shake; }
    if (u.hop) sy -= u.hop * 18;
    var alpha = u.alpha == null ? 1 : u.alpha;
    if (u.sink) { sy += u.sink * 40; s *= 1 - u.sink * 0.5; alpha *= 1 - u.sink; }
    if (alpha <= 0.01) return;
    // 足元の光（選択・ホバー）
    if (opts.sel === u.id) {
      ctx.save();
      ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 3;
      ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t * 6);
      Art.ellipse(ctx, sx, sy, 34 * s, 12 * s); ctx.stroke();
      ctx.restore();
    } else if (opts.hover === u.id) {
      ctx.save();
      ctx.strokeStyle = u.k === 'thief' ? '#ffd36b' : '#ff8a7a'; ctx.lineWidth = 2;
      ctx.globalAlpha = 0.8;
      Art.ellipse(ctx, sx, sy, 32 * s, 11 * s); ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    if (u.flash) ctx.filter = 'brightness(' + (1 + u.flash * 2.2) + ')';
    if (u.k === 'thief') {
      Art.thief(ctx, sx, sy, s, { t: t, face: u.face == null ? 1 : u.face, pose: u.pose || (u.alive ? 'idle' : 'hurt') });
    } else if (u.k === 'keg') {
      Art.keg(ctx, sx, sy, s, { t: t });
    } else {
      Art.soldier(ctx, sx, sy, s, { kind: u.k, t: t, face: u.face, cap: u.cap, robbed: u.robbed, lunge: u.lunge || 0, seed: u.id * 1.7 });
    }
    ctx.restore();
  };

  // 頭上の印と体力
  // o: {t, robbedIds, hover, preview:bool, stealSel, acting, dim}
  V.drawOverheads = function (ctx, units, t, o) {
    o = o || {};
    for (var i = 0; i < units.length; i++) {
      var u = units[i];
      if (!u.alive) continue;
      var f = footC(u.x, u.y), s = unitScale(u.y);
      var hy = f.y - headH(u) * s;
      if (u.hop) hy -= u.hop * 18;
      var sx = f.x + 23 * s, sy = hy + 10;
      // 体力（怪盗は頭の上、敵は頭の左横。真上に置くと、うしろのマスの人形や樽を隠すため）
      if (u.k !== 'keg' && (u.mhp > 1 || u.k === 'thief')) {
        var n = u.mhp, w = 11 * Math.min(1, 8 / n);
        var x0 = f.x - (n - 1) * w / 2;
        var py = hy - 8;
        var per = n;
        if (u.k !== 'thief') {
          // 4以上は2段にして、盤の外へはみ出さないようにする
          per = n > 3 ? Math.ceil(n / 2) : n;
          w = 11;
          x0 = f.x - 24 * s - (per - 1) * w;
          py = sy - (n > per ? 5 : 0);
        }
        for (var k = 0; k < n; k++) {
          var px = x0 + (k % per) * w, py2 = py + Math.floor(k / per) * 10;
          ctx.fillStyle = 'rgba(10,6,16,0.85)';
          ctx.beginPath(); ctx.arc(px, py2, 4.6, 0, TAU); ctx.fill();
          ctx.fillStyle = k < u.hp ? (u.k === 'thief' ? '#ffd36b' : '#ff6a55') : '#3a3040';
          ctx.beginPath(); ctx.arc(px, py2, 3.3, 0, TAU); ctx.fill();
        }
      }
      if (u.k === 'thief' || u.k === 'keg') continue;
      if (!u.intent) continue;
      var struck = u.robbed || (o.robbedId === u.id);
      var acted = u.acted;
      var alpha = acted ? 0.35 : (o.dim && o.hover !== u.id ? 0.55 : 1);
      var pulse = (o.hover === u.id || o.stealSel === u.id) ? (0.5 + 0.5 * Math.sin(t * 6)) : 0;
      var glyph = R.TECH[u.intent.tech].glyph;
      Art.seal(ctx, sx, sy, 14, glyph, { dir: u.intent.dir, order: u.o, alpha: alpha, struck: struck, gold: o.stealSel === u.id, pulse: pulse });
    }
  };

  // ---------------------------------------------------------------- 再生（1手番のアニメーション）
  // 状態の見た目用コピー
  V.visual = function (S) {
    return S.units.map(function (u) {
      return { id: u.id, k: u.k, x: u.x, y: u.y, hp: u.hp, mhp: u.mhp, cap: u.cap, o: u.o, face: u.face, alive: u.alive,
        intent: u.intent ? { tech: u.intent.tech, dir: u.intent.dir } : null, robbed: u.robbed, alpha: 1, flash: 0, shake: 0, lunge: 0, sink: 0, hop: 0, acted: false, vis: false };
    });
  };

  function ease(p) { return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }
  function easeOut(p) { return 1 - Math.pow(1 - p, 3); }

  // pb: {units, ev, i, cur, done, onEvent}
  V.Player = function (S0, ev, hooks) {
    this.units = V.visual(S0);
    this.map = S0.map;
    this.ev = ev;
    this.i = 0;
    this.cur = null;
    this.done = false;
    this.hooks = hooks || {};
    this.phase = 'player';
    this.draws = []; // 一時的な描画（線・鎖など）
    this.ffCount = 0;
    this.capDmg = 0;
  };
  var PP = V.Player.prototype;
  PP.u = function (id) { for (var i = 0; i < this.units.length; i++) if (this.units[i].id === id) return this.units[i]; return null; };
  PP.update = function (dt, speed) {
    this.speed = speed;
    var guard = 0;
    while (!this.done && guard++ < 200) {
      if (!this.cur) {
        if (this.i >= this.ev.length) { this.done = true; break; }
        this.cur = this.make(this.ev[this.i++]);
        if (!this.cur) continue;
        this.cur.t = 0;
        if (this.cur.start) this.cur.start();
      }
      var c = this.cur;
      var d = (c.dur || 0) * speed;
      if (d <= 0) { if (c.tick) c.tick(1); if (c.end) c.end(); this.cur = null; continue; }
      c.t += dt;
      var p = Math.min(1, c.t / d);
      if (c.tick) c.tick(p);
      if (p >= 1) {
        if (c.end) c.end();
        dt = c.t - d;
        this.cur = null;
        if (dt <= 0) break;
        continue;
      }
      break;
    }
  };
  PP.draw = function (ctx, t) {
    if (this.cur && this.cur.draw) this.cur.draw(ctx, Math.min(1, this.cur.t / Math.max(0.0001, this.cur.dur * (this.speed || 1))), t);
  };

  function sfx(name) { if (root.ITTE.Audio) root.ITTE.Audio.play(name); }
  function unitPos(u) { var f = footC(u.x, u.y); return { x: f.x, y: f.y - headH(u) * unitScale(u.y) * 0.5 }; }

  PP.make = function (e) {
    var self = this, P = this;
    var hooks = this.hooks;
    if (hooks.onEvent) hooks.onEvent(e, this);
    switch (e.t) {
      case 'phase':
        if (e.name === 'enemy') {
          this.phase = 'enemy';
          return { dur: 0.22, start: function () { self.units.forEach(function (u) { if (u.k === 'thief' && u.pose === 'steal') u.pose = null; }); if (hooks.banner) hooks.banner("적의 차례"); } };
        }
        if (e.name === 'aim') {
          // 以降の move / aim をまとめて同時に
          this.phase = 'aim';
          var moves = [], aims = [];
          while (this.i < this.ev.length && (this.ev[this.i].t === 'move' || this.ev[this.i].t === 'aim')) {
            var x = this.ev[this.i++];
            if (x.t === 'move') moves.push(x); else aims.push(x);
          }
          return {
            dur: moves.length ? 0.3 : 0.16,
            start: function () {
              self.units.forEach(function (u) { u.acted = false; u.robbed = false; u.acting = false; });
              if (moves.length) sfx('step');
            },
            tick: function (p) {
              var q = ease(p);
              moves.forEach(function (m) { var u = self.u(m.u); u.x = m.from[0] + (m.to[0] - m.from[0]) * q; u.y = m.from[1] + (m.to[1] - m.from[1]) * q; u.face = m.dir; u.hop = Math.sin(p * Math.PI) * 0.4; });
            },
            end: function () {
              moves.forEach(function (m) { var u = self.u(m.u); u.x = m.to[0]; u.y = m.to[1]; u.hop = 0; });
              aims.forEach(function (a) { var u = self.u(a.u); if (u) { u.intent = { tech: a.tech, dir: a.dir }; u.face = a.dir; } });
              if (aims.length) sfx('tick');
            }
          };
        }
        return null;
      case 'move':
        return {
          dur: 0.2,
          start: function () { sfx('step'); var u = self.u(e.u); u.face = e.dir; },
          tick: function (p) { var u = self.u(e.u), q = ease(p); u.x = e.from[0] + (e.to[0] - e.from[0]) * q; u.y = e.from[1] + (e.to[1] - e.from[1]) * q; u.hop = Math.sin(p * Math.PI) * 0.5; },
          end: function () { var u = self.u(e.u); u.x = e.to[0]; u.y = e.to[1]; u.hop = 0; }
        };
      case 'wait':
        return { dur: 0.38, start: function () { sfx('wait'); var u = self.u(e.u); var pp = unitPos(u); V.popup(pp.x, pp.y - 50, "넘기기", '#e8e0ff', 18, 0.8); } };
      case 'steal':
        return {
          dur: 0.5,
          start: function () {
            sfx('steal');
            var th = self.u(e.u), en = self.u(e.from);
            var a = footC(en.x, en.y), b = footC(th.x, th.y);
            addFx({ type: 'ribbon', x0: a.x, y0: a.y - headH(en) * unitScale(en.y) - 22, x1: b.x, y1: b.y - 70, glyph: R.TECH[e.tech].glyph, life: 0.55 });
            th.pose = 'steal'; th.face = e.dir === 3 ? 3 : e.dir === 1 ? 1 : th.face;
            en.robbed = true;
            if (hooks.onSteal) hooks.onSteal(e);
          },
          end: function () { }
        };
      case 'act':
        return { dur: 0.12, start: function () { self.units.forEach(function (w) { w.acting = false; }); var u = self.u(e.u); if (u) { u.acting = true; u.face = e.dir; } if (hooks.onAct) hooks.onAct(e); } };
      case 'skip':
        return { dur: 0.3, start: function () { sfx('skip'); var u = self.u(e.u); if (!u) return; var pp = unitPos(u); V.popup(pp.x, pp.y - 46, "빼앗겼다!", '#ffd36b', 15, 0.7); u.acted = true; if (hooks.onAct) hooks.onAct(e); } };
      case 'thrust':
        return {
          dur: 0.24,
          start: function () { sfx('thrust'); },
          tick: function (p) { var u = self.u(e.u); u.lunge = Math.sin(p * Math.PI); if (u.k === 'thief') u.pose = 'steal'; },
          end: function () {
            var u = self.u(e.u); u.lunge = 0; u.acted = true;
            if (R.inB(e.cell[0], e.cell[1])) { var c = cellC(e.cell[0], e.cell[1]); V.sparks(c.x, c.y - 30, u.k === 'thief' ? '#ffd36b' : '#ffffff', 8, 140); }
          },
          draw: function (ctx, p) {
            var c = proj(e.cell[0] + 0.5, e.cell[1] + 0.5);
            ctx.save(); ctx.globalAlpha = Math.sin(p * Math.PI);
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
            ctx.beginPath();
            var ang = [-Math.PI / 2, 0, Math.PI / 2, Math.PI][e.dir];
            ctx.arc(c.x, c.y - 30, 26 * c.s, ang - 0.9, ang + 0.9); ctx.stroke();
            ctx.restore();
          }
        };
      case 'shot':
        var len = e.path.length + (e.hit ? 0 : 1);
        return {
          dur: 0.12 + 0.055 * len,
          start: function () { sfx('shot'); var u = self.u(e.u); var f = footC(u.x, u.y); V.sparks(f.x + DX[e.dir] * 20, f.y - 50, '#fff2c0', 6, 120); u.acted = true; },
          draw: function (ctx, p) {
            var u = self.u(e.u);
            var a = proj(u.x + 0.5, u.y + 0.5);
            var info = { dir: e.dir, hit: e.hit != null ? self.u(e.hit) : null, end: e.end };
            var b = lineEnd(info);
            var q = easeOut(p);
            var x = a.x + (b.x - a.x) * q, y = a.y + (b.y - a.y) * q - 44 * a.s;
            ctx.save();
            ctx.strokeStyle = 'rgba(255,220,150,0.7)'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(a.x + (b.x - a.x) * Math.max(0, q - 0.25), a.y + (b.y - a.y) * Math.max(0, q - 0.25) - 44 * a.s); ctx.lineTo(x, y); ctx.stroke();
            ctx.fillStyle = Art.rad(ctx, x, y, 1, 10, [0, '#fffbe0', 0.5, '#ffb347', 1, 'rgba(255,120,40,0)']);
            ctx.beginPath(); ctx.arc(x, y, 10, 0, TAU); ctx.fill();
            ctx.restore();
          },
          end: function () {
            var info = { dir: e.dir, hit: e.hit != null ? self.u(e.hit) : null, end: e.end };
            var b = lineEnd(info);
            V.sparks(b.x, b.y - 40, '#ffcf6a', 8, 150);
          }
        };
      case 'hook':
        var hlen = e.path.length + (e.hit ? 0 : 1);
        return {
          dur: 0.14 + 0.05 * hlen,
          start: function () { sfx('hook'); self.units.forEach(function () {}); var u = self.u(e.u); u.acted = true; },
          draw: function (ctx, p) { drawChain(ctx, self.u(e.u), e, easeOut(p), self); },
          end: function () { self.hookE = e; }
        };
      case 'pull':
        return {
          dur: 0.28,
          start: function () { sfx('pull'); },
          tick: function (p) {
            var u = self.u(e.u), q = ease(p) * (e.path.length - 1);
            var i0 = Math.floor(q), i1 = Math.min(e.path.length - 1, i0 + 1), fr = q - i0;
            u.x = e.path[i0][0] + (e.path[i1][0] - e.path[i0][0]) * fr;
            u.y = e.path[i0][1] + (e.path[i1][1] - e.path[i0][1]) * fr;
          },
          draw: function (ctx) {
            var by = self.u(e.by), tu = self.u(e.u);
            if (!by || !tu) return;
            var a = cellC(by.x, by.y), b = cellC(tu.x, tu.y);
            ctx.save(); ctx.strokeStyle = '#d8d3e2'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(a.x, a.y - 44 * a.s); ctx.lineTo(b.x, b.y - 44 * b.s); ctx.stroke(); ctx.restore();
          },
          end: function () { var u = self.u(e.u); var last = e.path[e.path.length - 1]; u.x = last[0]; u.y = last[1]; }
        };
      case 'bomb':
        return {
          dur: 0.46,
          start: function () { sfx('lob'); var u = self.u(e.u); u.acted = true; },
          draw: function (ctx, p) {
            var u = self.u(e.u);
            var a = cellC(u.x, u.y);
            var tgt = e.target ? cellC(e.target[0], e.target[1]) : proj(u.x + 0.5 + DX[e.dir] * 2, u.y + 0.5 + DY[e.dir] * 2);
            var x = a.x + (tgt.x - a.x) * p, y = a.y - 50 * a.s + (tgt.y - a.y + 50 * a.s) * p - Math.sin(p * Math.PI) * 90;
            ctx.save();
            ctx.fillStyle = '#16141c';
            ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.fill();
            ctx.fillStyle = 'rgba(255,200,80,' + (0.6 + 0.4 * Math.sin(p * 40)) + ')';
            ctx.beginPath(); ctx.arc(x + 4, y - 8, 3, 0, TAU); ctx.fill();
            ctx.restore();
          },
          end: function () {
            if (e.target) {
              sfx('boom');
              var c = cellC(e.target[0], e.target[1]);
              V.boom(c.x, c.y, 1.1);
              e.cells.forEach(function (cl) { var cc = cellC(cl[0], cl[1]); addFx({ type: 'boom', x: cc.x, y: cc.y, s: 0.55, life: 0.45 }); });
              if (hooks.shake) hooks.shake(6);
            } else {
              sfx('skip');
            }
          }
        };
      case 'swap':
        return {
          dur: 0.22,
          start: function () { sfx('swap'); var u = self.u(e.u); u.acted = true; },
          draw: function (ctx, p) {
            var u = self.u(e.u);
            var a = proj(u.x + 0.5, u.y + 0.5);
            var info = { dir: e.dir, hit: e.hit != null ? self.u(e.hit) : null, end: e.end };
            var b = lineEnd(info);
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = 'rgba(200,230,255,' + (1 - p * 0.5) + ')'; ctx.lineWidth = 5 * (1 - p) + 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y - 44 * a.s); ctx.lineTo(a.x + (b.x - a.x) * Math.min(1, p * 2), a.y - 44 * a.s + (b.y - a.y) * Math.min(1, p * 2)); ctx.stroke();
            ctx.restore();
          }
        };
      case 'swapped':
        return {
          dur: 0.34,
          tick: function (p) {
            var A = self.u(e.a), B = self.u(e.b);
            var al = p < 0.5 ? 1 - p * 2 : (p - 0.5) * 2;
            A.alpha = al; B.alpha = al;
            if (p >= 0.5 && !self._sw) {
              self._sw = true;
              A.x = e.pb[0]; A.y = e.pb[1]; B.x = e.pa[0]; B.y = e.pa[1];
              var ca = cellC(e.pa[0], e.pa[1]), cb = cellC(e.pb[0], e.pb[1]);
              V.sparks(ca.x, ca.y - 40, '#cfe6ff', 10, 120); V.sparks(cb.x, cb.y - 40, '#cfe6ff', 10, 120);
            }
          },
          end: function () { var A = self.u(e.a), B = self.u(e.b); A.alpha = 1; B.alpha = 1; A.x = e.pb[0]; A.y = e.pb[1]; B.x = e.pa[0]; B.y = e.pa[1]; self._sw = false; }
        };
      case 'dmg':
        return {
          dur: 0.22,
          start: function () {
            var u = self.u(e.u); if (!u) return;
            var src = e.by != null ? self.u(e.by) : null;
            var pp = unitPos(u);
            var ff = src && src.k !== 'thief' && u.k !== 'thief' && u.k !== 'keg';
            if (u.k === 'thief') { sfx('hurt'); V.popup(pp.x, pp.y - 40, '-' + e.n, '#ff7a6a', 26); if (hooks.shake) hooks.shake(7); u.pose = 'hurt'; }
            else if (u.cap || u.k === 'boss') { sfx('capHit'); sfx('hit'); V.popup(pp.x, pp.y - 46, '-' + e.n, '#ffd36b', 28); if (hooks.shake) hooks.shake(4); self.capDmg += e.n; }
            else { sfx('hit'); V.popup(pp.x, pp.y - 40, '-' + e.n, '#ffffff', 22); }
            if (ff) { sfx('ff'); self.ffCount++; V.popup(pp.x, pp.y - 74, "적끼리 명중", '#9fe3ff', 15, 0.9); V.ring(footC(u.x, u.y).x, footC(u.x, u.y).y, '#9fe3ff', 46); }
            u.hp = e.hp;
            if (hooks.onDmg) hooks.onDmg(e, u);
          },
          tick: function (p) { var u = self.u(e.u); if (u) { u.flash = 1 - p; u.shake = 1 - p; } },
          end: function () { var u = self.u(e.u); if (u) { u.flash = 0; u.shake = 0; if (u.k === 'thief' && u.alive) u.pose = null; } }
        };
      case 'die':
        if (e.how === 'fall') return { dur: 0, end: function () { var u = self.u(e.u); u.alive = false; } };
        return {
          dur: 0.34,
          start: function () {
            var u = self.u(e.u); if (!u) return;
            var pp = unitPos(u);
            if (u.k === 'thief') { u.pose = 'hurt'; u.vis = true; return; }
            if (u.k !== 'keg') { sfx('breakUnit'); V.gearBits(pp.x, pp.y, u.cap ? '#f3dc8a' : '#c9a24a'); }
            u.vis = true;
          },
          tick: function (p) { var u = self.u(e.u); if (u && u.k !== 'thief') u.alpha = 1 - p; },
          end: function () { var u = self.u(e.u); if (!u) return; u.alive = false; if (u.k === 'thief') { u.vis = true; u.alpha = 1; } else u.vis = false; }
        };
      case 'fall':
        return {
          dur: 0.55,
          start: function () { sfx('fall'); var u = self.u(e.u); u.vis = true; },
          tick: function (p) { var u = self.u(e.u); u.sink = p; },
          end: function () { var u = self.u(e.u); u.alive = false; u.vis = false; }
        };
      case 'push':
        return {
          dur: 0.17,
          tick: function (p) { var u = self.u(e.u), q = easeOut(p); u.x = e.from[0] + (e.to[0] - e.from[0]) * q; u.y = e.from[1] + (e.to[1] - e.from[1]) * q; },
          end: function () { var u = self.u(e.u); u.x = e.to[0]; u.y = e.to[1]; }
        };
      case 'bump':
        return {
          dur: 0.18,
          start: function () { sfx('bump'); var u = self.u(e.u); var c = proj(u.x + 0.5 + DX[e.dir] * 0.5, u.y + 0.5 + DY[e.dir] * 0.5); V.sparks(c.x, c.y - 30, '#ffffff', 10, 180); if (hooks.shake) hooks.shake(4); },
          tick: function (p) { var u = self.u(e.u); if (u.bx0 == null) { u.bx0 = u.x; u.by0 = u.y; } var k = Math.sin(p * Math.PI) * 0.18; u.x = u.bx0 + DX[e.dir] * k; u.y = u.by0 + DY[e.dir] * k; },
          end: function () { var u = self.u(e.u); if (u.bx0 != null) { u.x = u.bx0; u.y = u.by0; } u.bx0 = null; u.by0 = null; }
        };
      case 'keg':
        return {
          dur: 0.34,
          start: function () {
            sfx('keg');
            var c = cellC(e.at[0], e.at[1]);
            V.boom(c.x, c.y, 1.0);
            e.cells.forEach(function (cl) { var cc = cellC(cl[0], cl[1]); addFx({ type: 'boom', x: cc.x, y: cc.y, s: 0.5, life: 0.4 }); });
            if (hooks.shake) hooks.shake(5);
          }
        };
      case 'aim':
        return { dur: 0, end: function () { var u = self.u(e.u); if (u) { u.intent = { tech: e.tech, dir: e.dir }; u.face = e.dir; } } };
      case 'win': case 'lose':
        return { dur: 0.05 };
    }
    return null;
  };

  function drawChain(ctx, u, e, q, P) {
    var a = proj(u.x + 0.5, u.y + 0.5);
    var info = { dir: e.dir, hit: e.hit != null ? P.u(e.hit) : null, end: e.end };
    var b = lineEnd(info);
    var x = a.x + (b.x - a.x) * q, y = a.y + (b.y - a.y) * q;
    ctx.save();
    ctx.strokeStyle = '#d8d3e2'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(a.x, a.y - 44 * a.s); ctx.lineTo(x, y - 44 * a.s); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x, y - 44 * a.s, 5, 0, TAU); ctx.fill();
    ctx.restore();
  }

  root.ITTE.View = V;
})(window);
