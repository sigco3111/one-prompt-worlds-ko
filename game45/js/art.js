/*
 * 一手泥棒 ― 絵（Canvas 2D の手続き描画。画像素材は使わない）
 * 座標は各関数のローカル単位。キャラクターは足元中央が (0,0)、上が負。
 */
(function (root) {
  'use strict';
  var Art = {};
  var TAU = Math.PI * 2;

  var P = {
    night0: '#0b0d1f', night1: '#171a36', night2: '#232850',
    brass: '#c9a24a', brassL: '#f3dc8a', brassD: '#6b4f1d',
    gold: '#ffd36b', ivory: '#efe6d2', ivoryD: '#c9bda4',
    wood: '#7a4f2c', woodL: '#a26d40', woodD: '#3f2614',
    red: '#c8372d', redD: '#7a1c18', redL: '#e8655a',
    danger: '#ff5a4a', ink: '#1b1622'
  };
  Art.P = P;

  // 兵の種類ごとの漆の色
  var LACQ = {
    shield: { main: '#c8372d', dark: '#6e1a16', light: '#ef7a63', skirt: '#2a1a22' },
    cannon: { main: '#2f6f6a', dark: '#163a37', light: '#5fa49a', skirt: '#1c2326' },
    hook: { main: '#5b3f7a', dark: '#2c1d3d', light: '#8c6db0', skirt: '#1d1628' },
    bomber: { main: '#c9822b', dark: '#6a3e10', light: '#f0b35a', skirt: '#2b2016' },
    mirror: { main: '#aeb9c8', dark: '#5d6778', light: '#e8eef6', skirt: '#2a2f3c' },
    boss: { main: '#2a2550', dark: '#120f26', light: '#4d468a', skirt: '#0e0c1c' }
  };
  Art.LACQ = LACQ;

  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  Art.rr = rr;

  function lin(ctx, x0, y0, x1, y1, stops) {
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    for (var i = 0; i < stops.length; i += 2) g.addColorStop(stops[i], stops[i + 1]);
    return g;
  }
  function rad(ctx, x, y, r0, r1, stops, x1, y1) {
    var g = ctx.createRadialGradient(x, y, r0, x1 == null ? x : x1, y1 == null ? y : y1, r1);
    for (var i = 0; i < stops.length; i += 2) g.addColorStop(stops[i], stops[i + 1]);
    return g;
  }
  Art.lin = lin; Art.rad = rad;

  function ellipse(ctx, x, y, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU);
  }
  Art.ellipse = ellipse;

  function shadow(ctx, rx, ry, a) {
    ctx.fillStyle = 'rgba(5,3,12,' + (a == null ? 0.38 : a) + ')';
    ellipse(ctx, 0, 0, rx, ry);
    ctx.fill();
  }

  // ---------------------------------------------------------------- 歯車
  Art.gear = function (ctx, cx, cy, r, teeth, rot, fill, stroke, holes) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.beginPath();
    var tw = TAU / teeth;
    for (var i = 0; i < teeth; i++) {
      var a0 = i * tw, a1 = a0 + tw * 0.18, a2 = a0 + tw * 0.5, a3 = a0 + tw * 0.68;
      var ri = r * 0.86;
      ctx.lineTo(Math.cos(a0) * ri, Math.sin(a0) * ri);
      ctx.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
      ctx.lineTo(Math.cos(a2) * r, Math.sin(a2) * r);
      ctx.lineTo(Math.cos(a3) * ri, Math.sin(a3) * ri);
    }
    ctx.closePath();
    if (holes !== false) {
      // 輪と軸の穴（evenodd でくり抜く）
      ctx.moveTo(r * 0.62, 0);
      ctx.arc(0, 0, r * 0.62, 0, TAU, true);
      ctx.moveTo(r * 0.5, 0);
      ctx.arc(0, 0, r * 0.5, 0, TAU);
      for (var k = 0; k < 5; k++) {
        var a = k * TAU / 5;
        ctx.moveTo(Math.cos(a - 0.12) * r * 0.16, Math.sin(a - 0.12) * r * 0.16);
        ctx.lineTo(Math.cos(a - 0.08) * r * 0.5, Math.sin(a - 0.08) * r * 0.5);
        ctx.lineTo(Math.cos(a + 0.08) * r * 0.5, Math.sin(a + 0.08) * r * 0.5);
        ctx.lineTo(Math.cos(a + 0.12) * r * 0.16, Math.sin(a + 0.12) * r * 0.16);
        ctx.closePath();
      }
      ctx.moveTo(r * 0.16, 0);
      ctx.arc(0, 0, r * 0.16, 0, TAU);
      ctx.moveTo(r * 0.07, 0);
      ctx.arc(0, 0, r * 0.07, 0, TAU, true);
    }
    ctx.fillStyle = fill;
    ctx.fill('evenodd');
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
    ctx.restore();
  };

  // ---------------------------------------------------------------- 顔（からくり人形）
  function dollFace(ctx, x, y, r, o) {
    ctx.fillStyle = rad(ctx, x - r * 0.35, y - r * 0.4, 1, r * 1.3, [0, '#fffaf0', 0.6, P.ivory, 1, P.ivoryD]);
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,30,0.55)'; ctx.lineWidth = 1; ctx.stroke();
    // 頬
    ctx.fillStyle = 'rgba(230,110,110,0.22)';
    ctx.beginPath(); ctx.arc(x - r * 0.5, y + r * 0.28, r * 0.22, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(x + r * 0.5, y + r * 0.28, r * 0.22, 0, TAU); ctx.fill();
    // 目
    ctx.strokeStyle = '#1b1210'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    var ey = y + r * 0.02;
    if (o && o.dazed) {
      ctx.beginPath(); ctx.moveTo(x - r * 0.52, ey - 2); ctx.lineTo(x - r * 0.22, ey + 2); ctx.moveTo(x - r * 0.52, ey + 2); ctx.lineTo(x - r * 0.22, ey - 2);
      ctx.moveTo(x + r * 0.22, ey - 2); ctx.lineTo(x + r * 0.52, ey + 2); ctx.moveTo(x + r * 0.22, ey + 2); ctx.lineTo(x + r * 0.52, ey - 2); ctx.stroke();
    } else if (o && o.blink) {
      ctx.beginPath(); ctx.moveTo(x - r * 0.52, ey); ctx.lineTo(x - r * 0.22, ey); ctx.moveTo(x + r * 0.22, ey); ctx.lineTo(x + r * 0.52, ey); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(x - r * 0.37, ey + 1, r * 0.17, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + r * 0.37, ey + 1, r * 0.17, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    }
    // 口
    ctx.fillStyle = '#b8302a';
    ctx.beginPath(); ctx.ellipse(x, y + r * 0.5, r * 0.12, r * 0.07, 0, 0, TAU); ctx.fill();
  }

  // ねじ巻き鍵（回る）
  function windKey(ctx, x, y, t, s, stopped) {
    var w = stopped ? 0.35 : Math.abs(Math.cos(t * 3.2));
    ctx.fillStyle = P.brassD;
    ctx.fillRect(x, y - 1.5, 6 * s, 3);
    ctx.fillStyle = lin(ctx, x + 6 * s, y - 6 * s, x + 6 * s, y + 6 * s, [0, P.brassL, 1, P.brass]);
    ctx.beginPath(); ctx.ellipse(x + 9 * s, y, Math.max(1, 5 * s * w), 6 * s, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = P.brassD; ctx.lineWidth = 1; ctx.stroke();
  }

  function crown(ctx, x, y, w, t) {
    var h = w * 0.62;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = lin(ctx, 0, -h, 0, 0, [0, '#fff2b0', 0.5, '#f2c64a', 1, '#a8781a']);
    ctx.beginPath();
    ctx.moveTo(-w / 2, 0);
    ctx.lineTo(-w / 2, -h * 0.55);
    ctx.lineTo(-w * 0.3, -h * 0.25);
    ctx.lineTo(-w * 0.15, -h);
    ctx.lineTo(0, -h * 0.35);
    ctx.lineTo(w * 0.15, -h);
    ctx.lineTo(w * 0.3, -h * 0.25);
    ctx.lineTo(w / 2, -h * 0.55);
    ctx.lineTo(w / 2, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6b4a0e'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#d23a3a';
    ctx.beginPath(); ctx.arc(0, -h * 0.18, w * 0.08, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3a7bd5';
    ctx.beginPath(); ctx.arc(-w * 0.3, -h * 0.12, w * 0.055, 0, TAU); ctx.arc(w * 0.3, -h * 0.12, w * 0.055, 0, TAU); ctx.fill();
    var tw = 0.5 + 0.5 * Math.sin(t * 2.5);
    ctx.fillStyle = 'rgba(255,255,255,' + (0.5 * tw) + ')';
    ctx.beginPath(); ctx.arc(w * 0.15, -h, 1.6, 0, TAU); ctx.fill();
    ctx.restore();
  }
  Art.crown = crown;

  // ---------------------------------------------------------------- からくり兵
  // o: {kind, t, face, cap, robbed, alpha, lunge, seed, hurt, dazed}
  Art.soldier = function (ctx, x, y, s, o) {
    var kind = o.kind;
    if (kind === 'boss') return Art.boss(ctx, x, y, s, o);
    if (kind === 'keg') return Art.keg(ctx, x, y, s, o);
    var L = LACQ[kind] || LACQ.shield;
    var t = o.t || 0;
    var face = o.face == null ? 2 : o.face;
    var cs = o.cap ? 1.14 : 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * cs, s * cs);
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    shadow(ctx, 23, 7.5);
    var flip = face === 3 ? -1 : 1;
    var lx = 0, ly = 0;
    if (o.lunge) { lx = [0, 1, 0, -1][face] * o.lunge * 9; ly = [-1, 0, 1, 0][face] * o.lunge * 5; }
    var bob = Math.sin(t * 2.4 + (o.seed || 0)) * 1.2;
    if (o.robbed) bob = 0;
    ctx.translate(lx, ly);
    ctx.scale(flip, 1);

    // 隊長のマント
    if (o.cap) {
      ctx.fillStyle = lin(ctx, 0, -58, 0, -10, [0, '#9a1f2a', 1, '#4e0d16']);
      ctx.beginPath();
      ctx.moveTo(-13, -56 + bob);
      var wv = Math.sin(t * 2 + 1) * 2;
      ctx.quadraticCurveTo(-24 - wv, -30, -22, -10);
      ctx.lineTo(22, -10);
      ctx.quadraticCurveTo(24 + wv, -30, 13, -56 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = P.brass; ctx.lineWidth = 1.5; ctx.stroke();
    }

    // 台車と袴
    ctx.fillStyle = '#120c10';
    ctx.beginPath(); ctx.arc(-10, -3, 4, 0, TAU); ctx.arc(10, -3, 4, 0, TAU); ctx.fill();
    ctx.fillStyle = lin(ctx, -18, -34, 18, -5, [0, L.skirt, 0.5, shade(L.skirt, 1.4), 1, L.skirt]);
    ctx.beginPath();
    ctx.moveTo(-19, -5); ctx.lineTo(19, -5); ctx.lineTo(13, -34); ctx.lineTo(-13, -34); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-6, -33); ctx.lineTo(-9, -6); ctx.moveTo(0, -33); ctx.lineTo(0, -6); ctx.moveTo(6, -33); ctx.lineTo(9, -6); ctx.stroke();
    ctx.strokeStyle = P.brass; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-19, -6); ctx.lineTo(19, -6); ctx.stroke();

    ctx.translate(0, bob);
    // ねじ巻き鍵（背中）
    windKey(ctx, 13, -48, t * (o.robbed ? 0 : 1) + (o.seed || 0), 1, o.robbed);

    // 胴（漆）
    ctx.fillStyle = lin(ctx, -14, -60, 14, -32, [0, L.light, 0.45, L.main, 1, L.dark]);
    rr(ctx, -14, -60, 28, 28, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1; ctx.stroke();
    // 襟
    ctx.fillStyle = P.ivory;
    ctx.beginPath(); ctx.moveTo(-7, -60); ctx.lineTo(0, -49); ctx.lineTo(7, -60); ctx.lineTo(3, -60); ctx.lineTo(0, -54); ctx.lineTo(-3, -60); ctx.closePath(); ctx.fill();
    // 帯
    ctx.fillStyle = lin(ctx, 0, -43, 0, -37, [0, P.brassL, 1, P.brass]);
    ctx.fillRect(-14, -43, 28, 6);
    ctx.fillStyle = P.brassD; ctx.fillRect(-2, -44, 4, 8);

    // 種類ごとの道具（顔の前後）
    var hr = 11, hy = -71;
    weaponBack(ctx, kind, face, t, o);
    // 頭
    dollFace(ctx, 0, hy, hr, { dazed: o.robbed || o.dazed, blink: ((t + (o.seed || 0)) % 4.3) < 0.12 });
    headgear(ctx, kind, hr, hy, t, L);
    if (o.cap) crown(ctx, 0, hy - hr - (kind === 'mirror' ? 13 : kind === 'cannon' ? 5 : 3), 17, t);
    weaponFront(ctx, kind, face, t, o, L);
    ctx.restore();
  };

  function shade(hex, k) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.min(255, Math.round(((n >> 16) & 255) * k));
    var g = Math.min(255, Math.round(((n >> 8) & 255) * k));
    var b = Math.min(255, Math.round((n & 255) * k));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }
  Art.shade = shade;

  function headgear(ctx, kind, r, hy, t, L) {
    if (kind === 'shield') {
      // 陣笠
      ctx.fillStyle = lin(ctx, 0, hy - r - 6, 0, hy - r + 4, [0, '#2a2226', 1, '#0d0a0c']);
      ctx.beginPath();
      ctx.moveTo(-r - 8, hy - r + 4); ctx.quadraticCurveTo(0, hy - r - 12, r + 8, hy - r + 4);
      ctx.quadraticCurveTo(0, hy - r, -r - 8, hy - r + 4); ctx.fill();
      ctx.fillStyle = P.brass;
      ctx.beginPath(); ctx.arc(0, hy - r - 2, 2.4, 0, TAU); ctx.fill();
    } else if (kind === 'cannon') {
      // 兜と前立て
      ctx.fillStyle = lin(ctx, 0, hy - r - 4, 0, hy, [0, '#3c4a4a', 1, '#111818']);
      ctx.beginPath(); ctx.arc(0, hy - 2, r + 1.5, Math.PI, TAU); ctx.lineTo(r + 4, hy + 1); ctx.lineTo(-r - 4, hy + 1); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = P.brass; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-r - 4, hy + 1); ctx.lineTo(r + 4, hy + 1); ctx.stroke();
      ctx.strokeStyle = P.brassL; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, hy - r - 1, 6, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    } else if (kind === 'hook') {
      // 頭巾
      ctx.fillStyle = lin(ctx, -r, hy - r, r, hy + r, [0, '#4a3466', 1, '#1f1530']);
      ctx.beginPath(); ctx.arc(0, hy, r + 3, Math.PI * 0.85, Math.PI * 2.15); ctx.lineTo(r - 1, hy + 2); ctx.quadraticCurveTo(0, hy - r * 0.9, -r + 1, hy + 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1f1530';
      ctx.beginPath(); ctx.moveTo(-r - 2, hy + 4); ctx.quadraticCurveTo(0, hy + r + 6, r + 2, hy + 4); ctx.lineTo(r - 2, hy + 8); ctx.quadraticCurveTo(0, hy + r + 2, -r + 2, hy + 8); ctx.fill();
    } else if (kind === 'bomber') {
      // 鉢巻
      ctx.fillStyle = '#20160c';
      ctx.beginPath(); ctx.arc(0, hy - 1, r + 0.5, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
      ctx.fillStyle = '#f4f1ea';
      ctx.fillRect(-r - 0.5, hy - 6, (r + 0.5) * 2, 3.5);
      ctx.beginPath(); ctx.moveTo(-r, hy - 5); ctx.lineTo(-r - 9, hy - 9 + Math.sin(t * 4) * 2); ctx.lineTo(-r - 8, hy - 3 + Math.sin(t * 4 + 1) * 2); ctx.closePath(); ctx.fill();
    } else if (kind === 'mirror') {
      // 烏帽子
      ctx.fillStyle = lin(ctx, 0, hy - r - 18, 0, hy - r + 2, [0, '#2b2b35', 1, '#0b0b10']);
      ctx.beginPath(); ctx.moveTo(-r + 1, hy - r + 3); ctx.quadraticCurveTo(-r, hy - r - 12, 2, hy - r - 19); ctx.quadraticCurveTo(r + 2, hy - r - 10, r - 1, hy - r + 3); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-3, hy - r - 2); ctx.quadraticCurveTo(-2, hy - r - 12, 2, hy - r - 16); ctx.stroke();
    }
  }

  function weaponBack(ctx, kind, face, t, o) {
    if (kind === 'shield') {
      // 歯車の盾（左腕）
      var gx = -13, gy = -46;
      Art.gear(ctx, gx, gy, 13, 12, t * 0.2 * (o.robbed ? 0 : 1), lin(ctx, gx - 12, gy - 12, gx + 12, gy + 12, [0, P.brassL, 0.5, P.brass, 1, P.brassD]), 'rgba(40,25,5,0.8)', false);
      ctx.fillStyle = P.redD;
      ctx.beginPath(); ctx.arc(gx, gy, 6.5, 0, TAU); ctx.fill();
      ctx.fillStyle = P.brassL;
      ctx.beginPath(); ctx.arc(gx, gy, 2.4, 0, TAU); ctx.fill();
    }
  }

  function arm(ctx, x0, y0, x1, y1, col) {
    ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.fillStyle = P.ivory;
    ctx.beginPath(); ctx.arc(x1, y1, 3.2, 0, TAU); ctx.fill();
    ctx.fillStyle = P.brassD;
    ctx.beginPath(); ctx.arc(x0, y0, 2.6, 0, TAU); ctx.fill();
  }

  function weaponFront(ctx, kind, face, t, o, L) {
    var up = face === 0, down = face === 2;
    if (kind === 'shield') {
      // 短槍
      if (up) {
        arm(ctx, 11, -55, 16, -50, L.dark);
        spear(ctx, 17, -30, 17, -100);
      } else if (down) {
        arm(ctx, 11, -55, 15, -44, L.dark);
        spear(ctx, 16, -66, 18, -4);
      } else {
        arm(ctx, 11, -55, 18, -48, L.dark);
        spear(ctx, -2, -49, 44, -49);
      }
    } else if (kind === 'cannon') {
      if (up) {
        arm(ctx, 11, -55, 12, -60, L.dark);
        barrel(ctx, 4, -46, 16, -86, 7);
      } else if (down) {
        arm(ctx, 11, -55, 10, -44, L.dark);
        ctx.fillStyle = lin(ctx, -2, -56, 18, -34, [0, '#e0b066', 0.5, '#a5742c', 1, '#5e3c10']);
        ctx.beginPath(); ctx.arc(6, -44, 10, 0, TAU); ctx.fill();
        ctx.fillStyle = '#140c06';
        ctx.beginPath(); ctx.arc(6, -44, 5, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#f3d28a'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(6, -44, 9, 0, TAU); ctx.stroke();
      } else {
        arm(ctx, 11, -55, 14, -46, L.dark);
        barrel(ctx, -6, -48, 34, -48, 7);
      }
    } else if (kind === 'hook') {
      // 鎖と鉤
      var hx = up ? 15 : down ? 14 : 22, hy = up ? -86 : down ? -30 : -52;
      arm(ctx, 11, -55, up ? 15 : 17, up ? -62 : down ? -44 : -50, L.dark);
      ctx.strokeStyle = '#8f8a99'; ctx.lineWidth = 1.4;
      for (var i = 0; i < 7; i++) {
        var a = i / 6;
        var cx = -6 + (hx + 6) * a, cy = -36 + (hy + 36) * a + Math.sin(a * Math.PI) * (up ? -4 : 10);
        ctx.beginPath(); ctx.ellipse(cx, cy, 2.4, 1.5, a * 2, 0, TAU); ctx.stroke();
      }
      ctx.strokeStyle = '#d8d3e2'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath();
      if (up) { ctx.moveTo(hx, hy + 6); ctx.lineTo(hx, hy - 6); ctx.arc(hx - 5, hy - 6, 5, 0, Math.PI, true); }
      else if (down) { ctx.moveTo(hx, hy - 6); ctx.lineTo(hx, hy + 6); ctx.arc(hx - 5, hy + 6, 5, 0, Math.PI); }
      else { ctx.moveTo(hx - 6, hy); ctx.lineTo(hx + 6, hy); ctx.arc(hx + 6, hy - 5, 5, Math.PI / 2, -Math.PI / 2, true); }
      ctx.stroke();
    } else if (kind === 'bomber') {
      var bx = up ? 6 : down ? 12 : 18, by = up ? -96 : down ? -40 : -88;
      arm(ctx, 11, -55, bx - 2, by + 8, L.dark);
      ctx.fillStyle = rad(ctx, bx - 3, by - 3, 1, 10, [0, '#5a5a66', 0.4, '#1d1d24', 1, '#050508']);
      ctx.beginPath(); ctx.arc(bx, by, 8.5, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#a07a40'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(bx + 3, by - 7); ctx.quadraticCurveTo(bx + 7, by - 13, bx + 4, by - 16); ctx.stroke();
      if (!o.robbed) {
        var fl = 0.6 + 0.4 * Math.sin(t * 20 + (o.seed || 0));
        ctx.fillStyle = 'rgba(255,200,80,' + fl + ')';
        ctx.beginPath(); ctx.arc(bx + 4, by - 16, 2.5 + fl, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,220,0.9)';
        ctx.beginPath(); ctx.arc(bx + 4, by - 16, 1.2, 0, TAU); ctx.fill();
      }
    } else if (kind === 'mirror') {
      var mx = up ? 2 : down ? 0 : 20, my = up ? -100 : down ? -44 : -54;
      arm(ctx, 11, -55, up ? 6 : down ? 8 : 15, up ? -88 : down ? -46 : -54, L.dark);
      ctx.save();
      ctx.translate(mx, my);
      var rx = (face === 1 || face === 3) ? 4.5 : 12, ry = (face === 0) ? 5 : 12;
      ctx.fillStyle = P.brass;
      ellipse(ctx, 0, 0, rx + 2, ry + 2); ctx.fill();
      ctx.fillStyle = rad(ctx, -rx * 0.3, -ry * 0.3, 1, Math.max(rx, ry) * 1.2, [0, '#ffffff', 0.4, '#cfe0f0', 1, '#6c7e94']);
      ellipse(ctx, 0, 0, rx, ry); ctx.fill();
      var sh = (t * 0.7 + (o.seed || 0)) % 2;
      if (sh < 1) {
        ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-rx * 0.6 + rx * 1.2 * sh, -ry * 0.7); ctx.lineTo(-rx * 0.8 + rx * 1.2 * sh, ry * 0.2); ctx.stroke();
      }
      ctx.restore();
    }
  }

  function spear(ctx, x0, y0, x1, y1) {
    ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    var a = Math.atan2(y1 - y0, x1 - x0);
    ctx.save(); ctx.translate(x1, y1); ctx.rotate(a);
    ctx.fillStyle = lin(ctx, 0, -4, 0, 4, [0, '#ffffff', 0.5, '#c9ced6', 1, '#7d8592']);
    ctx.beginPath(); ctx.moveTo(-2, -3.5); ctx.lineTo(10, 0); ctx.lineTo(-2, 3.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.red; ctx.fillRect(-6, -2.5, 4, 5);
    ctx.restore();
  }

  function barrel(ctx, x0, y0, x1, y1, r) {
    var a = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0);
    ctx.save(); ctx.translate(x0, y0); ctx.rotate(a);
    ctx.fillStyle = lin(ctx, 0, -r, 0, r, [0, '#f0c87a', 0.35, '#b98a3c', 1, '#5a3a10']);
    rr(ctx, 0, -r * 0.8, len, r * 1.6, 3); ctx.fill();
    ctx.fillStyle = '#7a5418';
    ctx.fillRect(len - 5, -r, 5, r * 2);
    ctx.fillRect(len * 0.35, -r * 0.9, 3, r * 1.8);
    ctx.fillStyle = '#120a04';
    ctx.beginPath(); ctx.ellipse(len, 0, 2, r * 0.55, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // ---------------------------------------------------------------- 火薬樽
  Art.keg = function (ctx, x, y, s, o) {
    var t = o.t || 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    shadow(ctx, 18, 6);
    ctx.fillStyle = lin(ctx, -16, 0, 16, 0, [0, '#4a2a12', 0.3, '#9a6234', 0.55, '#b5794a', 1, '#4a2a12']);
    ctx.beginPath();
    ctx.moveTo(-12, -3); ctx.quadraticCurveTo(-18, -19, -12, -36); ctx.lineTo(12, -36); ctx.quadraticCurveTo(18, -19, 12, -3); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-15.5, -10); ctx.quadraticCurveTo(0, -7, 15.5, -10); ctx.moveTo(-15.5, -29); ctx.quadraticCurveTo(0, -26, 15.5, -29); ctx.stroke();
    ctx.fillStyle = lin(ctx, 0, -40, 0, -32, [0, '#c08a58', 1, '#8a5a30']);
    ellipse(ctx, 0, -36, 12, 4); ctx.fill();
    ctx.fillStyle = '#c42a22';
    ctx.font = 'bold 15px "Noto Serif KR", "Nanum Myeongjo", "AppleMyungjo",serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText("화", 0, -19);
    ctx.strokeStyle = '#d8c090'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(3, -37); ctx.quadraticCurveTo(7, -44, 4, -48); ctx.stroke();
    if (o.lit) {
      ctx.fillStyle = 'rgba(255,200,60,0.9)';
      ctx.beginPath(); ctx.arc(4, -48, 3 + Math.sin(t * 30), 0, TAU); ctx.fill();
    }
    ctx.restore();
  };

  // ---------------------------------------------------------------- 零時（ボス）
  Art.boss = function (ctx, x, y, s, o) {
    var t = o.t || 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    shadow(ctx, 26, 8, 0.45);
    var fl = Math.sin(t * 1.6) * 3 - 6;
    var lx = 0, ly = 0, face = o.face == null ? 2 : o.face;
    if (o.lunge) { lx = [0, 1, 0, -1][face] * o.lunge * 9; ly = [-1, 0, 1, 0][face] * o.lunge * 5; }
    ctx.translate(lx, fl + ly);
    // 背後の大歯車
    Art.gear(ctx, 0, -112, 40, 16, t * 0.15, 'rgba(201,162,74,0.22)', 'rgba(255,220,140,0.25)');
    // 外套
    ctx.fillStyle = lin(ctx, -26, -100, 26, -10, [0, '#3a3370', 0.5, '#211c45', 1, '#0d0b1e']);
    ctx.beginPath();
    ctx.moveTo(-16, -96); ctx.lineTo(16, -96);
    ctx.quadraticCurveTo(30, -50, 30 + Math.sin(t * 2) * 2, -8);
    ctx.lineTo(-30 + Math.sin(t * 2 + 1) * 2, -8);
    ctx.quadraticCurveTo(-30, -50, -16, -96); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = P.brass; ctx.lineWidth = 1.5; ctx.stroke();
    // 金の歯車刺繍
    for (var i = 0; i < 4; i++) Art.gear(ctx, -14 + (i % 2) * 24, -70 + Math.floor(i / 2) * 32, 6, 8, t * 0.5 * (i % 2 ? 1 : -1), 'rgba(243,220,138,0.55)', null, false);
    // 腕と針（剣）
    ctx.strokeStyle = '#120f26'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-15, -88); ctx.lineTo(-26, -58); ctx.moveTo(15, -88); ctx.lineTo(26, -58); ctx.stroke();
    clockHand(ctx, -26, -58, -40, -120, 3.2);
    clockHand(ctx, 26, -58, 50, -14, 2.4);
    // 時計の顔
    var hy = -118;
    ctx.fillStyle = rad(ctx, -6, hy - 8, 2, 26, [0, '#fffbe8', 0.7, '#efe2bf', 1, '#b39a62']);
    ctx.beginPath(); ctx.arc(0, hy, 22, 0, TAU); ctx.fill();
    ctx.strokeStyle = P.brass; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = '#3a2a14'; ctx.lineWidth = 1.2;
    for (var k = 0; k < 12; k++) {
      var a = k * TAU / 12;
      ctx.beginPath(); ctx.moveTo(Math.sin(a) * 17, hy - Math.cos(a) * 17); ctx.lineTo(Math.sin(a) * 20, hy - Math.cos(a) * 20); ctx.stroke();
    }
    // 針は零時を指したまま
    ctx.strokeStyle = '#1a1208'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, hy + 2); ctx.lineTo(0, hy - 15); ctx.stroke();
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, hy + 2); ctx.lineTo(Math.sin(t * 0.3) * 0.5, hy - 19); ctx.stroke();
    // 目
    var eg = o.robbed ? 0.3 : 0.75 + 0.25 * Math.sin(t * 3);
    ctx.fillStyle = 'rgba(255,70,60,' + eg + ')';
    ctx.beginPath(); ctx.arc(-8, hy + 3, 2.6, 0, TAU); ctx.arc(8, hy + 3, 2.6, 0, TAU); ctx.fill();
    crown(ctx, 0, hy - 21, 20, t);
    ctx.restore();
  };
  function clockHand(ctx, x0, y0, x1, y1, w) {
    var a = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0);
    ctx.save(); ctx.translate(x0, y0); ctx.rotate(a);
    ctx.fillStyle = lin(ctx, 0, -w, 0, w, [0, P.brassL, 1, P.brassD]);
    ctx.beginPath(); ctx.moveTo(0, -w); ctx.lineTo(len * 0.8, -w * 0.8); ctx.lineTo(len, 0); ctx.lineTo(len * 0.8, w * 0.8); ctx.lineTo(0, w); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(40,25,5,0.8)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.beginPath(); ctx.arc(len * 0.65, 0, w * 0.8, 0, TAU); ctx.stroke();
    ctx.restore();
  }

  // ---------------------------------------------------------------- 怪盗
  // o: {t, face, pose:'idle'|'steal'|'hurt'|'win'|'walk', reach:[dx,dy], alpha}
  Art.thief = function (ctx, x, y, s, o) {
    var t = o.t || 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    shadow(ctx, 18, 6.5);
    var face = o.face == null ? 2 : o.face;
    var flip = face === 3 ? -1 : 1;
    ctx.scale(flip, 1);
    var bob = Math.sin(t * 2.1) * 1.1;
    var hurt = o.pose === 'hurt';
    if (hurt) ctx.rotate(-0.12);
    // マント（後ろ）
    var wv = Math.sin(t * 2.3) * 3 + (o.pose === 'steal' ? 6 : 0);
    ctx.fillStyle = lin(ctx, 0, -70, 0, -12, [0, '#14111c', 1, '#07060b']);
    ctx.beginPath();
    ctx.moveTo(-11, -67 + bob);
    ctx.quadraticCurveTo(-26 - wv, -40, -22 - wv * 0.6, -12);
    ctx.quadraticCurveTo(-4, -16 - wv * 0.3, 4, -12);
    ctx.quadraticCurveTo(20 + wv, -18, 22 + wv * 0.8, -26);
    ctx.quadraticCurveTo(22, -50, 11, -67 + bob);
    ctx.closePath(); ctx.fill();
    // 裏地の赤
    ctx.fillStyle = lin(ctx, -20, -40, 20, -14, [0, '#c22a40', 1, '#6a0f1d']);
    ctx.beginPath();
    ctx.moveTo(-22 - wv * 0.6, -12);
    ctx.quadraticCurveTo(-4, -16 - wv * 0.3, 4, -12);
    ctx.quadraticCurveTo(20 + wv, -18, 22 + wv * 0.8, -26);
    ctx.quadraticCurveTo(10, -22, 4, -17);
    ctx.quadraticCurveTo(-8, -20, -22 - wv * 0.6, -12);
    ctx.closePath(); ctx.fill();
    // 脚
    ctx.fillStyle = '#0f0d18';
    ctx.beginPath(); ctx.moveTo(-7, -36); ctx.lineTo(-1, -36); ctx.lineTo(-3, -3); ctx.lineTo(-7, -3); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(1, -36); ctx.lineTo(7, -36); ctx.lineTo(7, -3); ctx.lineTo(3, -3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#05040a';
    ellipse(ctx, -5, -2, 5, 2.2); ctx.fill(); ellipse(ctx, 5.5, -2, 5, 2.2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ellipse(ctx, -6, -3, 2, 0.8); ctx.fill();
    ctx.translate(0, bob);
    // 燕尾服
    ctx.fillStyle = lin(ctx, -12, -68, 12, -30, [0, '#2c2a48', 0.6, '#16142a', 1, '#0a0914']);
    ctx.beginPath();
    ctx.moveTo(-11, -66); ctx.lineTo(11, -66); ctx.lineTo(12, -36); ctx.lineTo(8, -26); ctx.lineTo(4, -36); ctx.lineTo(-4, -36); ctx.lineTo(-8, -26); ctx.lineTo(-12, -36); ctx.closePath(); ctx.fill();
    // シャツと襟
    ctx.fillStyle = '#f2efe8';
    ctx.beginPath(); ctx.moveTo(-5, -66); ctx.lineTo(0, -48); ctx.lineTo(5, -66); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3c3960';
    ctx.beginPath(); ctx.moveTo(-5, -66); ctx.lineTo(-1, -50); ctx.lineTo(-8, -58); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(5, -66); ctx.lineTo(1, -50); ctx.lineTo(8, -58); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c22a40';
    ctx.beginPath(); ctx.moveTo(-4, -64); ctx.lineTo(0, -62); ctx.lineTo(4, -64); ctx.lineTo(4, -60); ctx.lineTo(0, -62); ctx.lineTo(-4, -60); ctx.closePath(); ctx.fill();
    // 懐中時計の鎖
    ctx.strokeStyle = P.brassL; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-9, -44); ctx.quadraticCurveTo(-3, -40, 3, -45); ctx.stroke();
    // 腕
    var reach = o.pose === 'steal';
    ctx.strokeStyle = '#16142a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-10, -62); ctx.lineTo(-14, -46); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-14, -44, 3.3, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(10, -62);
    var hx = reach ? 26 : o.pose === 'win' ? 12 : 14, hy = reach ? -64 : o.pose === 'win' ? -84 : -48;
    if (!reach && o.pose !== 'win') { hx = 15 + Math.sin(t * 1.3) * 0.8; hy = -47; }
    ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(hx, hy, 3.4, 0, TAU); ctx.fill();
    if (reach) {
      ctx.fillStyle = 'rgba(255,220,120,0.5)';
      ctx.beginPath(); ctx.arc(hx + 2, hy, 7, 0, TAU); ctx.fill();
    }
    // 顔
    var hy0 = -76;
    ctx.fillStyle = rad(ctx, -3, hy0 - 4, 1, 12, [0, '#fbe6d4', 1, '#d9b49a']);
    ctx.beginPath(); ctx.arc(0, hy0, 9.5, 0, TAU); ctx.fill();
    // 髪
    ctx.fillStyle = '#16121f';
    ctx.beginPath(); ctx.arc(0, hy0 - 2, 10, Math.PI * 1.05, Math.PI * 1.95); ctx.lineTo(9, hy0 - 3); ctx.quadraticCurveTo(2, hy0 - 6, -9, hy0 - 1); ctx.closePath(); ctx.fill();
    // 仮面
    ctx.fillStyle = '#fbfbff';
    ctx.beginPath();
    ctx.moveTo(-11, hy0 - 2); ctx.quadraticCurveTo(-6, hy0 - 6, 0, hy0 - 2); ctx.quadraticCurveTo(6, hy0 - 6, 11, hy0 - 2);
    ctx.quadraticCurveTo(9, hy0 + 4, 3, hy0 + 2); ctx.lineTo(0, hy0 + 0.5); ctx.lineTo(-3, hy0 + 2); ctx.quadraticCurveTo(-9, hy0 + 4, -11, hy0 - 2);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,60,90,0.6)'; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.fillStyle = '#1a1428';
    ellipse(ctx, -4.5, hy0 - 1, 2.2, 1.4); ctx.fill(); ellipse(ctx, 4.5, hy0 - 1, 2.2, 1.4); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.arc(-4, hy0 - 1.5, 0.7, 0, TAU); ctx.arc(5, hy0 - 1.5, 0.7, 0, TAU); ctx.fill();
    // 口元（にやり）
    ctx.strokeStyle = '#7a3a30'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-2.5, hy0 + 5); ctx.quadraticCurveTo(1, hy0 + 6.8, 3.5, hy0 + 4.2); ctx.stroke();
    // シルクハット
    var tilt = o.pose === 'win' ? -0.3 : -0.08 + Math.sin(t * 0.9) * 0.02;
    ctx.save();
    ctx.translate(1, hy0 - 8);
    ctx.rotate(tilt);
    ctx.fillStyle = '#0b0a12';
    ellipse(ctx, 0, 0, 14, 3.4); ctx.fill();
    ctx.fillStyle = lin(ctx, -9, -24, 9, -2, [0, '#2d2a40', 0.5, '#121020', 1, '#06050b']);
    ctx.beginPath(); ctx.moveTo(-8, -1); ctx.lineTo(-9, -23); ctx.quadraticCurveTo(0, -25, 9, -23); ctx.lineTo(8, -1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c22a40'; ctx.fillRect(-8.4, -6, 16.8, 3.2);
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(-6, -22, 2.5, 15);
    ctx.restore();
    ctx.restore();
  };

  // ---------------------------------------------------------------- 懐中時計の相棒「コチ」
  Art.kochi = function (ctx, x, y, r, t, mood) {
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 2) * 2);
    ctx.rotate(Math.sin(t * 1.3) * 0.06);
    ctx.fillStyle = lin(ctx, 0, -r - 8, 0, -r, [0, P.brassL, 1, P.brass]);
    rr(ctx, -4, -r - 9, 8, 7, 2); ctx.fill();
    ctx.strokeStyle = P.brass; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -r - 11, 4, 0, TAU); ctx.stroke();
    ctx.fillStyle = rad(ctx, -r * 0.3, -r * 0.3, 1, r * 1.3, [0, P.brassL, 0.6, P.brass, 1, P.brassD]);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.fillStyle = rad(ctx, -r * 0.2, -r * 0.3, 1, r, [0, '#fffdf2', 1, '#e8dcbc']);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(80,60,30,0.6)'; ctx.lineWidth = 1;
    for (var k = 0; k < 12; k++) {
      var a = k * TAU / 12;
      ctx.beginPath(); ctx.moveTo(Math.sin(a) * r * 0.66, -Math.cos(a) * r * 0.66); ctx.lineTo(Math.sin(a) * r * 0.74, -Math.cos(a) * r * 0.74); ctx.stroke();
    }
    // 秒針（ひとつ盗んだ秒を刻む）
    var sa = Math.floor(t) * TAU / 60;
    ctx.strokeStyle = '#b8302a'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(sa) * r * 0.62, -Math.cos(sa) * r * 0.62); ctx.stroke();
    // 顔
    var blink = (t % 3.7) < 0.12;
    ctx.fillStyle = '#2a1e10';
    if (blink) { ctx.fillRect(-r * 0.36 - 2, -r * 0.12, 4, 1.4); ctx.fillRect(r * 0.36 - 2, -r * 0.12, 4, 1.4); }
    else { ctx.beginPath(); ctx.arc(-r * 0.36, -r * 0.1, r * 0.09, 0, TAU); ctx.arc(r * 0.36, -r * 0.1, r * 0.09, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = '#2a1e10'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    if (mood === 'worry') ctx.arc(0, r * 0.38, r * 0.16, Math.PI * 1.15, Math.PI * 1.85);
    else ctx.arc(0, r * 0.16, r * 0.18, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.restore();
  };

  // ---------------------------------------------------------------- 技の印
  // o: {gold, dir, order, alpha, struck, pulse}
  Art.seal = function (ctx, x, y, r, glyph, o) {
    o = o || {};
    ctx.save();
    ctx.translate(x, y);
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    var col = o.gold ? '#d9a93a' : P.red, dark = o.gold ? '#7a5a12' : P.redD;
    if (o.pulse) {
      ctx.fillStyle = o.gold ? 'rgba(255,214,110,0.25)' : 'rgba(255,90,74,0.25)';
      ctx.beginPath(); ctx.arc(0, 0, r + 4 + o.pulse * 4, 0, TAU); ctx.fill();
    }
    if (o.dir != null) {
      var a = [-Math.PI / 2, 0, Math.PI / 2, Math.PI][o.dir];
      ctx.save(); ctx.rotate(a);
      ctx.fillStyle = dark;
      ctx.beginPath(); ctx.moveTo(r + 7, 0); ctx.lineTo(r - 2, -6); ctx.lineTo(r - 2, 6); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.arc(0, 0, r + 1.5, 0, TAU); ctx.fill();
    ctx.fillStyle = rad(ctx, -r * 0.3, -r * 0.35, 1, r * 1.2, [0, o.gold ? '#ffe9a6' : '#ef6f5f', 0.55, col, 1, dark]);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = o.gold ? '#fff1c4' : 'rgba(255,220,190,0.55)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(0, 0, r - 2.5, 0, TAU); ctx.stroke();
    ctx.fillStyle = o.gold ? '#3a2a06' : '#fff6ea';
    ctx.font = 'bold ' + Math.round(r * 1.22) + 'px "Noto Serif KR", "Nanum Myeongjo", "AppleMyungjo",serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(glyph, 0, 1);
    if (o.order) {
      ctx.fillStyle = '#1e1a2e';
      ctx.beginPath(); ctx.arc(-r * 0.85, -r * 0.85, 8, 0, TAU); ctx.fill();
      ctx.strokeStyle = P.brassL; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = P.brassL;
      ctx.font = 'bold 11px "Malgun Gothic", "Noto Sans KR", "NanumGothic",sans-serif';
      ctx.fillText(String(o.order), -r * 0.85, -r * 0.85 + 0.5);
    }
    if (o.struck) {
      ctx.strokeStyle = 'rgba(255,240,200,0.95)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-r - 2, r + 2); ctx.lineTo(r + 2, -r - 2); ctx.stroke();
    }
    ctx.restore();
  };

  // ---------------------------------------------------------------- 盤
  // poly: [[x,y]x4] (左上・右上・右下・左下)
  Art.tile = function (ctx, poly, gx, gy, t, o) {
    var alt = (gx + gy) % 2;
    ctx.beginPath();
    ctx.moveTo(poly[0][0], poly[0][1]);
    for (var i = 1; i < 4; i++) ctx.lineTo(poly[i][0], poly[i][1]);
    ctx.closePath();
    ctx.fillStyle = lin(ctx, poly[0][0], poly[0][1], poly[2][0], poly[2][1],
      alt ? [0, '#6e4828', 1, '#4f321b'] : [0, '#5f3d22', 1, '#432a16']);
    ctx.fill();
    // 寄木の筋
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 1;
    for (var k = 1; k < 4; k++) {
      var a = k / 4;
      var x0 = poly[0][0] + (poly[1][0] - poly[0][0]) * a, y0 = poly[0][1] + (poly[1][1] - poly[0][1]) * a;
      var x1 = poly[3][0] + (poly[2][0] - poly[3][0]) * a, y1 = poly[3][1] + (poly[2][1] - poly[3][1]) * a;
      ctx.beginPath();
      if (alt) { ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); }
      else {
        var lx0 = poly[0][0] + (poly[3][0] - poly[0][0]) * a, ly0 = poly[0][1] + (poly[3][1] - poly[0][1]) * a;
        var lx1 = poly[1][0] + (poly[2][0] - poly[1][0]) * a, ly1 = poly[1][1] + (poly[2][1] - poly[1][1]) * a;
        ctx.moveTo(lx0, ly0); ctx.lineTo(lx1, ly1);
      }
      ctx.stroke();
    }
    ctx.restore();
    // 真鍮の象嵌
    var c = centroid(poly);
    ctx.strokeStyle = 'rgba(201,162,74,0.35)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (var j = 0; j < 4; j++) {
      var px = c[0] + (poly[j][0] - c[0]) * 0.86, py = c[1] + (poly[j][1] - c[1]) * 0.84;
      if (j === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(poly[0][0], poly[0][1]);
    for (var m = 1; m < 4; m++) ctx.lineTo(poly[m][0], poly[m][1]);
    ctx.closePath(); ctx.stroke();
  };

  function centroid(poly) {
    return [(poly[0][0] + poly[1][0] + poly[2][0] + poly[3][0]) / 4, (poly[0][1] + poly[1][1] + poly[2][1] + poly[3][1]) / 4];
  }
  Art.centroid = centroid;

  // 穴（下に時計の機構が見える）
  Art.pit = function (ctx, poly, t, spin) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(poly[0][0], poly[0][1]);
    for (var i = 1; i < 4; i++) ctx.lineTo(poly[i][0], poly[i][1]);
    ctx.closePath();
    ctx.fillStyle = '#030208';
    ctx.fill();
    ctx.clip();
    var c = centroid(poly);
    var w = poly[1][0] - poly[0][0];
    ctx.fillStyle = rad(ctx, c[0], c[1] + w * 0.25, 2, w * 0.7, [0, 'rgba(255,170,70,0.28)', 1, 'rgba(0,0,0,0)']);
    ctx.fillRect(c[0] - w, c[1] - w, w * 2, w * 2);
    Art.gear(ctx, c[0] - w * 0.18, c[1] + w * 0.32, w * 0.34, 12, t * 0.4 * spin, 'rgba(150,110,50,0.45)', null);
    Art.gear(ctx, c[0] + w * 0.28, c[1] + w * 0.12, w * 0.22, 9, -t * 0.62 * spin, 'rgba(120,90,40,0.4)', null);
    // 縁の影
    ctx.fillStyle = lin(ctx, 0, poly[0][1], 0, poly[0][1] + 18, [0, 'rgba(0,0,0,0.9)', 1, 'rgba(0,0,0,0)']);
    ctx.fillRect(poly[0][0] - 5, poly[0][1], w + 10, 18);
    ctx.restore();
    ctx.strokeStyle = 'rgba(201,162,74,0.55)'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(poly[0][0], poly[0][1]);
    for (var k = 1; k < 4; k++) ctx.lineTo(poly[k][0], poly[k][1]);
    ctx.closePath(); ctx.stroke();
  };

  // 柱（足元中央 x,y、幅 w）
  Art.pillar = function (ctx, x, y, w, s) {
    var h = 118 * s;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ellipse(ctx, 0, 0, w * 0.55, w * 0.18); ctx.fill();
    ctx.fillStyle = lin(ctx, -w * 0.5, 0, w * 0.5, 0, [0, '#2a1a10', 0.35, '#6a4428', 0.6, '#7d5232', 1, '#24160c']);
    ctx.fillRect(-w * 0.36, -h, w * 0.72, h - 6);
    // 台座と柱頭
    ctx.fillStyle = lin(ctx, -w * 0.5, 0, w * 0.5, 0, [0, '#5a4010', 0.4, '#d2ac56', 0.6, '#e6c672', 1, '#4a3008']);
    ctx.fillRect(-w * 0.46, -14 * s, w * 0.92, 12 * s);
    ctx.fillRect(-w * 0.44, -h - 8 * s, w * 0.88, 12 * s);
    ctx.fillRect(-w * 0.38, -h * 0.55, w * 0.76, 4 * s);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(-w * 0.16, -h + 4, w * 0.08, h - 20);
    ctx.restore();
  };

  // ---------------------------------------------------------------- 文字盤（背景・扉絵用）
  var ROMAN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  Art.ROMAN = ROMAN;
  // o: {lit: [12 bool], hour (0-12), glow, back(裏側から見る), minute(0-1)}
  Art.dial = function (ctx, cx, cy, r, t, o) {
    o = o || {};
    ctx.save();
    ctx.translate(cx, cy);
    if (o.back) ctx.scale(-1, 1);
    var glow = o.glow == null ? 1 : o.glow;
    ctx.fillStyle = rad(ctx, 0, 0, r * 0.1, r * 1.15, [0, 'rgba(255,226,160,' + (0.55 * glow) + ')', 0.7, 'rgba(240,190,110,' + (0.35 * glow) + ')', 1, 'rgba(120,80,40,0)']);
    ctx.beginPath(); ctx.arc(0, 0, r * 1.15, 0, TAU); ctx.fill();
    ctx.fillStyle = rad(ctx, -r * 0.2, -r * 0.25, r * 0.1, r, [0, 'rgba(255,248,225,' + (0.9 * glow + 0.1) + ')', 1, 'rgba(220,195,150,' + (0.75 * glow + 0.15) + ')']);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#3a2a12'; ctx.lineWidth = r * 0.03;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.985, 0, TAU); ctx.stroke();
    ctx.lineWidth = r * 0.008;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.74, 0, TAU); ctx.stroke();
    // 目盛り
    for (var m = 0; m < 60; m++) {
      var a = m * TAU / 60;
      var big = m % 5 === 0;
      ctx.lineWidth = big ? r * 0.012 : r * 0.005;
      ctx.beginPath();
      ctx.moveTo(Math.sin(a) * r * 0.9, -Math.cos(a) * r * 0.9);
      ctx.lineTo(Math.sin(a) * r * (big ? 0.82 : 0.86), -Math.cos(a) * r * (big ? 0.82 : 0.86));
      ctx.stroke();
    }
    // 数字（取り返した刻だけ）
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold ' + Math.round(r * 0.12) + 'px "Noto Serif KR", "Nanum Myeongjo", "AppleMyungjo",serif';
    for (var k = 0; k < (o.noNum ? 0 : 12); k++) {
      var aa = k * TAU / 12;
      var nx = Math.sin(aa) * r * 0.64, ny = -Math.cos(aa) * r * 0.64;
      var lit = o.lit ? o.lit[k === 0 ? 12 : k] : true;
      ctx.save();
      ctx.translate(nx, ny);
      ctx.rotate(aa);
      if (lit) {
        ctx.fillStyle = '#2a1c0c';
        ctx.fillText(ROMAN[k], 0, 0);
      } else {
        ctx.strokeStyle = 'rgba(60,40,20,0.25)'; ctx.lineWidth = 1;
        ctx.setLineDash([3, 4]);
        ctx.strokeRect(-r * 0.07, -r * 0.05, r * 0.14, r * 0.1);
        ctx.setLineDash([]);
      }
      ctx.restore();
    }
    // 針
    var hour = o.hour || 0, minute = o.minute || 0;
    var ha = (hour % 12 + minute) * TAU / 12, ma = minute * TAU;
    ctx.fillStyle = '#20160a';
    ctx.save(); ctx.rotate(ha);
    ctx.beginPath(); ctx.moveTo(-r * 0.03, r * 0.08); ctx.lineTo(0, -r * 0.48); ctx.lineTo(r * 0.03, r * 0.08); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.rotate(ma);
    ctx.beginPath(); ctx.moveTo(-r * 0.018, r * 0.1); ctx.lineTo(0, -r * 0.72); ctx.lineTo(r * 0.018, r * 0.1); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.035, 0, TAU); ctx.fill();
    ctx.restore();
  };

  // ---------------------------------------------------------------- 背景（時計塔の内部）
  // restored: 取り返した刻の数 0..12
  Art.towerInterior = function (ctx, W, H, t, st) {
    var restored = st.restored || 0;
    var flow = restored / 12;
    ctx.fillStyle = lin(ctx, 0, 0, 0, H, [0, '#0a0c1d', 0.55, '#141733', 1, '#0b0a16']);
    ctx.fillRect(0, 0, W, H);
    // 大文字盤（裏から）
    var dcx = W / 2, dcy = 118, dr = 300;
    ctx.save();
    ctx.globalAlpha = 0.5;
    Art.dial(ctx, dcx, dcy, dr, t, { back: true, lit: st.lit, hour: st.hour || 0, minute: st.minute || 0, glow: 0.45 + flow * 0.35 });
    ctx.restore();
    // 窓枠（鉄の骨）
    ctx.strokeStyle = 'rgba(10,8,20,0.85)'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(dcx, dcy, dr * 1.02, 0, TAU); ctx.stroke();
    ctx.lineWidth = 4;
    for (var k = 0; k < 12; k++) {
      var a = k * TAU / 12 + TAU / 24;
      ctx.beginPath(); ctx.moveTo(dcx + Math.sin(a) * dr * 0.1, dcy - Math.cos(a) * dr * 0.1); ctx.lineTo(dcx + Math.sin(a) * dr, dcy - Math.cos(a) * dr); ctx.stroke();
    }
    // 光の筋
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var g = lin(ctx, dcx, dcy + 80, dcx, H, [0, 'rgba(255,210,140,0.10)', 1, 'rgba(255,210,140,0)']);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(dcx - 200, dcy + 120); ctx.lineTo(dcx + 200, dcy + 120); ctx.lineTo(dcx + 330, H); ctx.lineTo(dcx - 330, H); ctx.closePath(); ctx.fill();
    ctx.restore();
    // 左右の大歯車
    var spin = 0.02 + flow * 0.25;
    if (restored === 0) spin = 0;
    var rot = (st.gearRot || 0);
    Art.gear(ctx, 60, 520, 170, 28, rot * spin * 6, 'rgba(70,52,24,0.55)', 'rgba(150,115,50,0.3)');
    Art.gear(ctx, 215, 680, 95, 18, -rot * spin * 6 * 1.78 + 0.1, 'rgba(84,62,28,0.5)', 'rgba(150,115,50,0.3)');
    Art.gear(ctx, W - 70, 470, 150, 24, -rot * spin * 6, 'rgba(70,52,24,0.55)', 'rgba(150,115,50,0.3)');
    Art.gear(ctx, W - 230, 650, 80, 15, rot * spin * 6 * 1.6, 'rgba(84,62,28,0.5)', 'rgba(150,115,50,0.3)');
    // 振り子の影
    var sw = restored ? Math.sin(t * 1.1) * 0.18 * Math.min(1, flow * 2) : 0.12;
    ctx.save();
    ctx.translate(dcx, dcy + 40);
    ctx.rotate(sw);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 470); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.arc(0, 480, 34, 0, TAU); ctx.fill();
    ctx.restore();
    // 灯り
    lamp(ctx, 120, 150, t);
    lamp(ctx, W - 120, 150, t + 1.7);
  };

  function lamp(ctx, x, y, t) {
    var f = 0.85 + Math.sin(t * 7) * 0.04 + Math.sin(t * 13) * 0.03;
    ctx.fillStyle = rad(ctx, x, y, 2, 120, [0, 'rgba(255,190,100,' + (0.32 * f) + ')', 1, 'rgba(255,160,60,0)']);
    ctx.fillRect(x - 120, y - 120, 240, 240);
    ctx.strokeStyle = 'rgba(30,20,10,0.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y - 60); ctx.lineTo(x, y - 18); ctx.stroke();
    ctx.fillStyle = '#2a1c0e';
    ctx.beginPath(); ctx.moveTo(x - 11, y - 18); ctx.lineTo(x + 11, y - 18); ctx.lineTo(x + 8, y + 12); ctx.lineTo(x - 8, y + 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,214,140,' + f + ')';
    ctx.fillRect(x - 6, y - 13, 12, 21);
  }

  // ---------------------------------------------------------------- 外の景色（扉絵・結末）
  // o: {restored, snowFlow(0..1), lights(0..1), moon}
  Art.nightTown = function (ctx, W, H, t, o) {
    ctx.fillStyle = lin(ctx, 0, 0, 0, H, [0, '#070818', 0.5, '#151a3e', 1, '#2a2747']);
    ctx.fillRect(0, 0, W, H);
    // 星
    for (var i = 0; i < 90; i++) {
      var sx = (i * 137.5) % W, sy = (i * 71.3) % (H * 0.55);
      var tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.8 + i));
      ctx.fillStyle = 'rgba(255,250,230,' + (0.25 + 0.5 * tw) * (i % 3 ? 0.6 : 1) + ')';
      ctx.fillRect(sx, sy, i % 7 ? 1.2 : 2, i % 7 ? 1.2 : 2);
    }
    // 月
    var mx = W * 0.8, my = H * 0.18;
    ctx.fillStyle = rad(ctx, mx, my, 10, 140, [0, 'rgba(255,245,210,0.35)', 1, 'rgba(255,245,210,0)']);
    ctx.fillRect(mx - 140, my - 140, 280, 280);
    ctx.fillStyle = rad(ctx, mx - 10, my - 10, 5, 50, [0, '#fffbea', 1, '#e8dcb8']);
    ctx.beginPath(); ctx.arc(mx, my, 44, 0, TAU); ctx.fill();
  };

  // 時計塔の外観（中央）。dialO は文字盤の描画オプション
  Art.towerExterior = function (ctx, cx, base, t, dialO, s) {
    s = s || 1;
    ctx.save();
    ctx.translate(cx, base);
    ctx.scale(s, s);
    var w = 220, h = 560;
    ctx.fillStyle = lin(ctx, -w / 2, 0, w / 2, 0, [0, '#0d0c18', 0.4, '#232036', 0.7, '#1c1a2e', 1, '#0a0912']);
    ctx.fillRect(-w / 2, -h, w, h);
    // 屋根
    ctx.fillStyle = lin(ctx, 0, -h - 170, 0, -h, [0, '#3a2f3a', 1, '#14111c']);
    ctx.beginPath(); ctx.moveTo(-w / 2 - 18, -h); ctx.lineTo(0, -h - 190); ctx.lineTo(w / 2 + 18, -h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(201,162,74,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -h - 190); ctx.lineTo(0, -h - 228); ctx.stroke();
    ctx.fillStyle = P.brass;
    ctx.beginPath(); ctx.arc(0, -h - 232, 5, 0, TAU); ctx.fill();
    // 窓
    for (var r = 0; r < 6; r++) {
      for (var c = -1; c <= 1; c += 2) {
        var wy = -60 - r * 58;
        var lit = dialO && dialO.windows ? dialO.windows > r : false;
        ctx.fillStyle = lit ? 'rgba(255,200,120,0.75)' : 'rgba(30,30,55,0.9)';
        rr(ctx, c * 50 - 10, wy - 34, 20, 34, 9); ctx.fill();
      }
    }
    // 文字盤
    Art.dial(ctx, 0, -h + 70, 92, t, dialO || {});
    ctx.strokeStyle = '#0c0a14'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(0, -h + 70, 96, 0, TAU); ctx.stroke();
    ctx.restore();
  };

  // 町並み（下端）
  Art.townSilhouette = function (ctx, W, H, t, lights) {
    var base = H;
    ctx.fillStyle = '#07060e';
    ctx.beginPath();
    ctx.moveTo(0, base);
    var x = 0, i = 0;
    var hs = [70, 110, 90, 140, 80, 120, 100, 150, 85, 115, 95, 130, 75, 105, 125, 90];
    while (x < W) {
      var h = hs[i % hs.length];
      var w = 60 + (i * 37) % 50;
      ctx.lineTo(x, base - h);
      ctx.lineTo(x + w * 0.5, base - h - 26);
      ctx.lineTo(x + w, base - h);
      x += w; i++;
    }
    ctx.lineTo(W, base); ctx.closePath(); ctx.fill();
    // 窓の灯り
    for (var k = 0; k < 46; k++) {
      var wx = (k * 97.3) % W, wy = base - 20 - (k * 31) % 90;
      var on = ((k * 7) % 46) / 46 < lights;
      ctx.fillStyle = on ? 'rgba(255,196,110,' + (0.6 + 0.2 * Math.sin(t * 2 + k)) + ')' : 'rgba(40,40,70,0.6)';
      ctx.fillRect(wx, wy, 7, 9);
    }
  };

  root.ITTE = root.ITTE || {};
  root.ITTE.Art = Art;
})(window);
