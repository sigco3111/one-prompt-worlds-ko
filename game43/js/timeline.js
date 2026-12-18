/* しおまち便 ― 潮の暦（画面下の時間割：潮位・流れ・出航時刻ごとの所要時間） */
(function (root) {
  'use strict';
  const SM = root.SM;
  const U = SM.U, Sim = SM.Sim;
  const TL = {};

  TL.R = { x: 14, y: 574, w: 1046, h: 136 };
  TL.lay = function () {
    const r = TL.R;
    return { x0: r.x + 66, x1: r.x + r.w - 18, yH: r.y + 13, yT0: r.y + 24, yT1: r.y + 80, yS0: r.y + 84, yS1: r.y + 122, yB: r.y + r.h - 6 };
  };
  TL.t2x = function (t, day) { const L = TL.lay(); return L.x0 + (t - day.start) / (day.end - day.start) * (L.x1 - L.x0); };
  TL.x2t = function (x, day) { const L = TL.lay(); return day.start + (x - L.x0) / (L.x1 - L.x0) * (day.end - day.start); };
  TL.inside = (x, y) => x >= TL.R.x && x <= TL.R.x + TL.R.w && y >= TL.R.y && y <= TL.R.y + TL.R.h;
  TL.inAxis = function (x, y) { const L = TL.lay(); return TL.inside(x, y) && x >= L.x0 - 10 && x <= L.x1 + 10; };

  const SANS = () => SM.FONT_SANS, SERIF = () => SM.FONT_SERIF;
  const A_REF = 1.25; // 潮位グラフの目盛り（大潮がはみ出さない大きさ）
  const FLOOD = [58, 132, 166], EBB = [206, 150, 76];

  function rr(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  TL.rr = rr;
  function curveY(ctx, t) {
    const L = TL.lay();
    const mid = (L.yT0 + L.yT1) / 2 + 5, amp = (L.yT1 - L.yT0) / 2 - 9;
    return mid - Sim.heightF(ctx, t) / A_REF * amp;
  }
  TL.curveY = curveY;
  function heightY(h) {
    const L = TL.lay();
    const mid = (L.yT0 + L.yT1) / 2 + 5, amp = (L.yT1 - L.yT0) / 2 - 9;
    return mid - h / A_REF * amp;
  }

  // ───────── 動かない部分（日ごとに一度だけ描く）─────────
  let cache = null;
  // 潮止まりの文字の置き場（帯の文字がよけるため）
  function slackRects(g, ctx, day) {
    const out = [];
    g.save(); g.font = '800 10.5px ' + SANS();
    for (const sl of Sim.slacks(ctx, day.start, day.end)) {
      const x = TL.t2x(sl.t, day), y = curveY(ctx, sl.t);
      const w = g.measureText((sl.type === 'high' ? "만조 " : "간조 ") + U.fmt(sl.t)).width + 6;
      const ty = sl.type === 'high' ? y + 11 : y - 10;
      const L = TL.lay();
      const tx = U.clamp(x, L.x0 + w / 2 + 6, L.x1 - w / 2 - 2);
      out.push([tx - w / 2, ty - 8, w, 13]);
    }
    g.restore();
    return out;
  }

  function buildStatic(s, px) {
    const day = s.day, ctx = s.ctx, r = TL.R, L = TL.lay();
    const key = day.id + '|' + px + '|' + (s.bands || '');
    if (cache && cache.key === key) return cache.cv;
    const cv = SM.Art.mk(Math.ceil(r.w * px) + 4, Math.ceil(r.h * px) + 4);
    const g = cv.getContext('2d');
    g.setTransform(px, 0, 0, px, -r.x * px, -r.y * px);
    const X = (t) => TL.t2x(t, day);
    // 流れの帯（満ち潮・引き潮）
    for (let x = L.x0; x < L.x1; x += 2) {
      const t = TL.x2t(x + 1, day);
      const f = Sim.flowF(ctx, t) / ctx.S;
      const c = f >= 0 ? FLOOD : EBB;
      g.fillStyle = U.rgba(c, 0.07 + 0.26 * Math.abs(f));
      g.fillRect(x, L.yT0, 2.2, L.yT1 - L.yT0);
    }
    // 時刻の目盛り
    g.font = '700 11px ' + SANS(); g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let h = Math.ceil(day.start / 60); h * 60 <= day.end; h++) {
      const x = X(h * 60);
      g.strokeStyle = 'rgba(90,80,70,0.18)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(x, L.yT0); g.lineTo(x, L.yS1); g.stroke();
      g.fillStyle = '#5a5148';
      if (h * 60 < day.end && x > L.x0 + 14) g.fillText(h + "시", x, L.yH);
      if ((h + 0.5) * 60 < day.end) {
        const xh = X(h * 60 + 30);
        g.strokeStyle = 'rgba(90,80,70,0.25)';
        g.beginPath(); g.moveTo(xh, L.yH + 4); g.lineTo(xh, L.yH + 8); g.stroke();
      }
    }
    // 満ち潮・引き潮の文字
    g.font = '800 11px ' + SANS();
    const P = ctx.P;
    for (let k = -2; k < 6; k++) {
      for (const [tp, name, col] of [[ctx.phi + k * P, "밀물", '#1f5f7e'], [ctx.phi + P / 2 + k * P, "썰물", '#8a5a1a']]) {
        const x = X(tp);
        if (x < L.x0 + 26 || x > L.x1 - 26) continue;
        g.fillStyle = col; g.globalAlpha = 0.85;
        g.fillText(name, x, L.yT0 + 8);
        g.globalAlpha = 1;
      }
    }
    // 潮位の条件の帯（干上がり・砂州）
    if (s.bands) {
      const defs = [];
      if (s.bands.indexOf('shio') >= 0) defs.push({ test: (h) => h < SM.W.nodes.shio.dry, col: 'rgba(150,104,60,0.55)', label: "시오하마 물 마름" });
      if (s.bands.indexOf('suzu') >= 0) {
        defs.push({ test: (h) => h <= SM.W.nodes.suzu.land, col: 'rgba(214,186,120,0.85)', label: "모래톱에 배를 댈 수 있음" });
        defs.push({ test: (h) => h >= SM.W.nodes.suzu.pass, col: 'rgba(90,150,190,0.55)', label: "모래톱 위로 통과 가능" });
      }
      const rows = [];
      defs.forEach((d, i) => {
        const y = L.yT1 - 6 - i * 7;
        const runs = [];
        let runStart = null;
        for (let x = L.x0; x <= L.x1; x += 1) {
          const t = TL.x2t(x, day);
          const on = x < L.x1 && d.test(Sim.heightF(ctx, t));
          if (on && runStart == null) runStart = x;
          if (!on && runStart != null) {
            g.fillStyle = d.col; g.fillRect(runStart, y, x - runStart, 5);
            runs.push([runStart, x]);
            runStart = null;
          }
        }
        rows.push({ d: d, y: y, runs: runs });
      });
      // 文字は、潮止まりの文字やほかの帯の文字と重ならない所に一つずつ
      g.font = '800 10.5px ' + SANS(); g.textAlign = 'left';
      const taken = slackRects(g, ctx, day);
      const hit = (r) => taken.some((q) => r[0] < q[0] + q[2] && q[0] < r[0] + r[2] && r[1] < q[1] + q[3] && q[1] < r[1] + r[3]);
      for (const row of rows) {
        const w = g.measureText(row.d.label).width + 6;
        const cands = [];
        for (const [a, b] of row.runs.slice().sort((p, q) => (q[1] - q[0]) - (p[1] - p[0]))) {
          if (b - a < w * 0.6) continue;
          for (const x of [a + 3, (a + b) / 2 - w / 2, b - w - 3, a + 40, b - w - 40]) if (x >= L.x0 && x + w <= L.x1 && x + w > a && x < b) cands.push(x);
        }
        for (const x of cands) {
          const r = [x - 3, row.y - 12, w, 12];
          if (hit(r)) continue;
          taken.push(r);
          g.fillStyle = 'rgba(250,244,230,0.92)'; g.fillRect(r[0], r[1], r[2], r[3]);
          g.fillStyle = '#4a3a2a'; g.fillText(row.d.label, x, row.y - 5.5);
          break;
        }
      }
      g.textAlign = 'center';
    }
    // 潮位の曲線
    g.beginPath();
    for (let x = L.x0; x <= L.x1; x += 2) { const y = curveY(ctx, TL.x2t(x, day)); x === L.x0 ? g.moveTo(x, y) : g.lineTo(x, y); }
    g.lineTo(L.x1, L.yT1); g.lineTo(L.x0, L.yT1); g.closePath();
    const gr = g.createLinearGradient(0, L.yT0, 0, L.yT1);
    gr.addColorStop(0, 'rgba(43,95,140,0.38)'); gr.addColorStop(1, 'rgba(43,95,140,0.10)');
    g.fillStyle = gr; g.fill();
    g.beginPath();
    for (let x = L.x0; x <= L.x1; x += 2) { const y = curveY(ctx, TL.x2t(x, day)); x === L.x0 ? g.moveTo(x, y) : g.lineTo(x, y); }
    g.strokeStyle = '#2b5f8c'; g.lineWidth = 2; g.stroke();
    // 潮止まり
    for (const sl of Sim.slacks(ctx, day.start, day.end)) {
      const x = X(sl.t), y = curveY(ctx, sl.t);
      g.fillStyle = '#fffaf0'; g.strokeStyle = '#2b3f6b'; g.lineWidth = 1.6;
      g.beginPath(); g.arc(x, y, 3.6, 0, U.TAU); g.fill(); g.stroke();
      const txt = (sl.type === 'high' ? "만조 " : "간조 ") + U.fmt(sl.t);
      g.font = '800 10.5px ' + SANS();
      const ty = sl.type === 'high' ? y + 11 : y - 10;
      const hw = g.measureText(txt).width / 2 + 3;
      const tx = U.clamp(x, L.x0 + hw + 6, L.x1 - hw - 2); // 端では内側へずらす
      g.lineWidth = 3; g.strokeStyle = 'rgba(244,236,216,0.9)'; g.strokeText(txt, tx, ty);
      g.fillStyle = '#2b3f6b'; g.fillText(txt, tx, ty);
    }
    // 終わりの印
    const xe = X(day.end);
    g.strokeStyle = 'rgba(200,69,47,0.6)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(xe, L.yT0); g.lineTo(xe, L.yS1); g.stroke();
    // 左の見出し
    g.textAlign = 'left';
    g.fillStyle = '#c8452f'; g.font = '800 15px ' + SERIF();
    g.fillText("물때표", r.x + 10, r.y + 13);
    g.fillStyle = '#5a5148'; g.font = '700 11px ' + SANS();
    g.fillText("조위와", r.x + 12, (L.yT0 + L.yT1) / 2 - 2);
    g.fillText("물살", r.x + 12, (L.yT0 + L.yT1) / 2 + 12);
    cache = { key: key, cv: cv };
    return cv;
  }
  TL.invalidate = function () { cache = null; };

  // ───────── 毎フレーム ─────────
  // s: {day, ctx, now, tView, dep, arrive, ok, late, sched, best, hoverT, selName, track, readies, endLabel, bands, anim, px}
  TL.draw = function (g, s, time) {
    const day = s.day, ctx = s.ctx, r = TL.R, L = TL.lay();
    const X = (t) => TL.t2x(t, day);
    g.save();
    // 台紙
    g.shadowColor = 'rgba(0,0,0,0.3)'; g.shadowBlur = 16; g.shadowOffsetY = 4;
    g.fillStyle = '#f4ecd8'; rr(g, r.x, r.y, r.w, r.h, 8); g.fill();
    g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0;
    // 動かない部分
    const st = buildStatic(s, s.px);
    g.drawImage(st, r.x, r.y, st.width / s.px, st.height / s.px);
    g.textBaseline = 'middle';
    // 終わりの文字
    g.font = '800 10.5px ' + SANS(); g.textAlign = 'right'; g.fillStyle = '#a2401f';
    g.fillText(s.endLabel + ' ' + U.fmt(day.end), L.x1 + 12, L.yB);
    // 所要時間の行の見出し
    g.textAlign = 'left'; g.fillStyle = '#5a5148'; g.font = '700 11px ' + SANS();
    const ym = (L.yS0 + L.yS1) / 2;
    if (s.selName) {
      g.fillStyle = '#2a2622'; g.font = '800 11px ' + SANS();
      fitText(g, s.selName + " 방면", r.x + 10, ym - 7, 54);
      g.fillStyle = '#5a5148'; g.font = '700 10.5px ' + SANS();
      g.fillText("소요 시간", r.x + 10, ym + 8);
    } else {
      g.fillText("소요 시간", r.x + 10, ym);
    }
    const now = s.now;
    const xn = X(now);
    // 過ぎた時間
    g.fillStyle = 'rgba(70,58,46,0.14)';
    g.fillRect(L.x0, L.yT0, Math.max(0, xn - L.x0), L.yS1 - L.yT0);
    // 航海の記録（過ぎた分）
    if (s.track) {
      for (const tr of s.track) {
        const a = X(tr.t0), b = X(Math.min(tr.t1, now));
        if (b <= a) continue;
        if (tr.wait) {
          g.strokeStyle = 'rgba(90,80,70,0.7)'; g.lineWidth = 1.2; g.setLineDash([3, 3]);
          rr(g, a, ym - 4, b - a, 8, 3); g.stroke(); g.setLineDash([]);
          if (b - a > 34) { g.fillStyle = '#5a5148'; g.font = '700 10px ' + SANS(); g.textAlign = 'center'; g.fillText("대기", (a + b) / 2, ym + 13); }
        } else {
          g.fillStyle = 'rgba(154,106,68,0.85)'; rr(g, a, ym - 4, Math.max(2, b - a), 8, 3); g.fill();
        }
      }
    }
    // 出航時刻ごとの所要時間
    if (s.sched && s.sched.length) {
      let maxDur = 1;
      for (const e of s.sched) if (e.arrive >= 0 && e.arrive <= day.end) maxDur = Math.max(maxDur, e.dur);
      const H = L.yS1 - L.yS0 - 12;
      const barH = (dur) => Math.max(4, H * Math.pow(dur / maxDur, 0.9));
      for (let i = 0; i < s.sched.length; i++) {
        const e = s.sched[i];
        const nx = i + 1 < s.sched.length ? s.sched[i + 1].dep : Math.min(day.end, e.dep + Sim.SLOT);
        const a = X(e.dep) + 1, w = Math.max(2, X(nx) - X(e.dep) - 2);
        if (e.arrive >= 0 && e.arrive <= day.end) {
          const k = U.clamp((e.ratio - 0.7) / 0.9, 0, 1);
          const hgt = barH(e.dur);
          const hov = s.hoverInfo && s.hoverInfo.dep === e.dep;
          g.fillStyle = U.rgba(U.mix([118, 138, 168], [226, 150, 40], k), e.dep === s.dep || hov ? 1 : 0.78);
          rr(g, a, L.yS1 - hgt, w, hgt, Math.min(2, w / 2)); g.fill();
        } else {
          g.strokeStyle = 'rgba(200,69,47,0.45)'; g.lineWidth = 1.3;
          const cx = a + w / 2, cy = L.yS1 - 4;
          g.beginPath(); g.moveTo(cx - 2.5, cy - 2.5); g.lineTo(cx + 2.5, cy + 2.5); g.moveTo(cx + 2.5, cy - 2.5); g.lineTo(cx - 2.5, cy + 2.5); g.stroke();
        }
      }
      if (s.best) {
        const b = s.best;
        const i = s.sched.indexOf(b);
        const nx = i + 1 < s.sched.length ? s.sched[i + 1].dep : b.dep + Sim.SLOT;
        const cx = (X(b.dep) + X(nx)) / 2;
        const hgt = barH(b.dur);
        g.font = '800 14px ' + SANS(); g.textAlign = 'center';
        g.lineWidth = 3; g.strokeStyle = 'rgba(60,40,20,0.7)'; g.strokeText('★', cx, L.yS1 - hgt - 7);
        g.fillStyle = '#ffd34e'; g.fillText('★', cx, L.yS1 - hgt - 7);
      }
    } else if (!s.anim) {
      g.fillStyle = 'rgba(90,81,72,0.85)'; g.font = '700 12px ' + SANS(); g.textAlign = 'center';
      const txt = s.noSelText || "목적지 섬을 클릭하면 출항 시각별 소요 시간이 여기에 표시돼요";
      const room = L.x1 - Math.max(L.x0, xn);
      if (room > g.measureText(txt).width + 24) g.fillText(txt, (Math.max(L.x0, xn) + L.x1) / 2, ym);
      else if (room > 160) { g.font = '700 11px ' + SANS(); g.fillText("목적지를 클릭하세요", (Math.max(L.x0, xn) + L.x1) / 2, ym); }
    }
    // 荷のできあがり時刻
    if (s.readies) {
      for (const rd of s.readies) {
        if (rd.t <= now || rd.t >= day.end) continue;
        const x = X(rd.t);
        g.strokeStyle = 'rgba(90,60,30,0.5)'; g.setLineDash([2, 3]); g.lineWidth = 1;
        g.beginPath(); g.moveTo(x, L.yS0); g.lineTo(x, L.yS1); g.stroke(); g.setLineDash([]);
        g.drawImage(SM.Art.icon(rd.item, 14), x - 7, L.yS0 - 6, 14, 14);
      }
    }
    // 出航と到着の印
    if (s.dep != null && !s.anim) {
      const xd = X(s.dep);
      if (s.arrive != null && s.ok) {
        const xa = X(Math.min(s.arrive, day.end + 30));
        g.fillStyle = s.late ? 'rgba(160,150,140,0.18)' : 'rgba(43,63,107,0.12)';
        g.fillRect(xd, L.yT0, xa - xd, L.yS1 - L.yT0);
        g.strokeStyle = s.late ? 'rgba(140,130,120,0.8)' : 'rgba(43,63,107,0.85)'; g.lineWidth = 1.6; g.setLineDash([4, 3]);
        g.beginPath(); g.moveTo(xa, L.yT0); g.lineTo(xa, L.yS1 + 2); g.stroke(); g.setLineDash([]);
      }
      if (s.dep > now + 0.5) {
        g.strokeStyle = '#c8452f'; g.lineWidth = 2.2;
        g.beginPath(); g.moveTo(xd, L.yT0 - 1); g.lineTo(xd, L.yS1 + 2); g.stroke();
        // 曲線の上の印
        g.fillStyle = '#c8452f'; g.beginPath(); g.arc(xd, curveY(ctx, s.dep), 4, 0, U.TAU); g.fill();
      }
    }
    // いま
    g.strokeStyle = '#2a2622'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(xn, L.yT0 - 2); g.lineTo(xn, L.yS1 + 2); g.stroke();
    g.fillStyle = '#2a2622';
    g.beginPath(); g.moveTo(xn - 5, L.yS1 + 8); g.lineTo(xn + 5, L.yS1 + 8); g.lineTo(xn, L.yS1 + 2); g.fill();
    g.fillStyle = '#fffaf0'; g.strokeStyle = '#2a2622'; g.lineWidth = 2;
    g.beginPath(); g.arc(xn, curveY(ctx, now), 4.6, 0, U.TAU); g.fill(); g.stroke();
    // 見ている時刻（地図の潮）
    if (s.tView != null && Math.abs(s.tView - now) > 2 && Math.abs(s.tView - (s.dep || -99)) > 2 && !s.anim) {
      const xv = X(s.tView);
      g.strokeStyle = 'rgba(200,140,30,0.9)'; g.lineWidth = 1.4; g.setLineDash([3, 3]);
      g.beginPath(); g.moveTo(xv, L.yT0); g.lineTo(xv, L.yS1); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#e9b44c'; g.beginPath(); g.arc(xv, curveY(ctx, s.tView), 3.4, 0, U.TAU); g.fill();
    }
    // 上の札（出航・到着・見ている時刻）
    const tags = [];
    if (s.dep != null && !s.anim) {
      tags.push({ x: X(s.dep), text: (s.dep > now + 0.5 ? U.fmt(s.dep) + " 출발" : "지금 출발"), bg: '#c8452f', fg: '#fff8ec', pri: 3 });
      if (s.arrive != null && s.ok) tags.push({ x: X(Math.min(s.arrive, day.end)), text: s.late ? "일몰 후" : U.fmt(s.arrive) + " 도착", bg: s.late ? '#8e8476' : '#2b3f6b', fg: '#fff8ec', pri: 2 });
      else if (s.selName) tags.push({ x: X(s.dep) + 30, text: "갈 수 없음", bg: '#fff1ea', fg: '#c8452f', pri: 1, left: true });
    }
    if (s.hoverT != null && !s.anim) { const ht = s.hoverInfo ? s.hoverInfo.dep : s.hoverT; tags.push({ x: X(ht), text: U.fmt(ht), bg: '#fffaf0', fg: '#2a2622', pri: 0, line: true }); }
    drawTags(g, tags, L);
    if (s.hoverInfo && !s.anim) {
      const hi = s.hoverInfo;
      const txt = hi.arrive >= 0 ? U.fmt(hi.dep) + "에 출발하면 " + U.fmt(hi.arrive) + " 도착 (" + U.fmtDur(hi.arrive - hi.dep) + ")" : U.fmt(hi.dep) + "에는 갈 수 없음: " + hi.why;
      g.font = '800 12px ' + SANS();
      const w = g.measureText(txt).width + 14;
      const x = U.clamp(X(hi.dep) - w / 2, L.x0, L.x1 - w), y = L.yS0 - 2;
      g.fillStyle = hi.arrive >= 0 ? 'rgba(43,63,107,0.95)' : 'rgba(200,69,47,0.95)';
      rr(g, x, y, w, 19, 4); g.fill();
      g.fillStyle = '#fff8ec'; g.textAlign = 'left'; g.fillText(txt, x + 7, y + 10);
    }
    // 下の手引き
    g.textAlign = 'right'; g.font = '700 11px ' + SANS(); g.fillStyle = 'rgba(90,81,72,0.9)';
    g.fillText(s.anim ? "클릭 또는 Space로 빨리 감기" : "출항 시각 바꾸기: 물때표를 클릭·드래그 / 휠 / 좌우 키   ★에 맞추기: S", L.x1 - 86, L.yB);
    g.restore();
  };

  function fitText(g, text, x, y, maxW) {
    let t = text;
    while (g.measureText(t).width > maxW && t.length > 2) t = t.slice(0, -2) + '…';
    g.fillText(t, x, y);
  }

  function drawTags(g, tags, L) {
    tags.sort((a, b) => b.pri - a.pri);
    const placed = [];
    g.font = '800 11px ' + SANS(); g.textBaseline = 'middle';
    for (const t of tags) {
      const w = g.measureText(t.text).width + 12, h = 17;
      let x = U.clamp(t.left ? t.x : t.x - w / 2, L.x0 - 6, L.x1 + 10 - w);
      const y = L.yH - h / 2;
      let bad = false;
      for (const p of placed) if (x < p.x + p.w + 2 && x + w > p.x - 2) bad = true;
      if (bad && t.pri === 0) continue;
      if (bad) {
        // ずらす
        const p = placed[placed.length - 1];
        x = x < p.x ? p.x - w - 3 : p.x + p.w + 3;
      }
      placed.push({ x, w });
      if (t.line) { g.strokeStyle = 'rgba(42,38,34,0.35)'; g.setLineDash([2, 2]); g.lineWidth = 1; g.beginPath(); g.moveTo(t.x, L.yT0); g.lineTo(t.x, L.yS1); g.stroke(); g.setLineDash([]); }
      g.fillStyle = t.bg; rr(g, x, y, w, h, 4); g.fill();
      if (t.bg === '#fffaf0' || t.bg === '#fff1ea') { g.strokeStyle = 'rgba(42,38,34,0.35)'; g.lineWidth = 1; g.stroke(); }
      g.fillStyle = t.fg; g.textAlign = 'center'; g.fillText(t.text, x + w / 2, y + h / 2 + 0.5);
    }
  }

  SM.TL = TL;
})(window);
