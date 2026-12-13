// まちかけら：DOM の UI（市・目標・街のようす・情報・お知らせ・モーダル）
(function (root) {
  'use strict';
  const D = root.MKDATA, SIM = root.MKSIM, ART = root.MKART, AU = root.MKAUDIO;
  const { TYPES, GOODS, CONST, CHAPTERS, HOUSE, MEISHO, REGIONS, BELL_NEED } = D;
  const $ = id => document.getElementById(id);
  const MAKER = { wheat: 'field', flour: 'mill', bread: 'bakery', fish: 'fishery', log: 'lumber', plank: 'sawmill', stone: 'quarry', wool: 'pasture', cloth: 'weaver' };
  const UNLOCK_AT = { 1: 2, 2: 3, 3: 4, 4: 4 }; // 地域 → 何章のあとに開くか（1始まり）

  let G = null;
  const UI = {};

  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function gimg(g, px) { return '<img src="' + ART.goodURL(g, 32) + '" alt="' + GOODS[g].name + '" title="' + GOODS[g].name + '"' + (px ? ' style="width:' + px + 'px;height:' + px + 'px"' : '') + '>'; }
  function starsHTML(n, max) {
    let s = '<span class="stars">';
    for (let k = 1; k <= max; k++) s += k <= n ? (k === 4 ? '<span class="gold">★</span>' : '<span class="on">★</span>') : '<span class="off">☆</span>';
    return s + '</span>';
  }
  UI.starsHTML = starsHTML;
  function maxStars(t) { const ty = TYPES[t]; if (ty.kind === 'house') return 3; return 1 + ty.conds.length; }

  // ---------- 初期化 ----------
  UI.init = function (g) {
    G = g;
    // くじらのアイコン
    const wc = document.createElement('canvas'); wc.width = 120; wc.height = 60;
    drawWhale(wc.getContext('2d'), 60, 32, 50, 0, false);
    document.querySelector('.whale-ic').style.backgroundImage = 'url(' + wc.toDataURL() + ')';
    document.querySelectorAll('.speed button').forEach(b => b.addEventListener('click', () => { AU.SFX.click(); G.setSpeed(+b.dataset.speed); }));
    $('btn-reroll').addEventListener('click', () => G.reroll());
    $('btn-demolish').addEventListener('click', () => G.toggleDemolish());
    $('btn-undo').addEventListener('click', () => G.undo());
    $('btn-menu').addEventListener('click', () => UI.menu());
    $('btn-book').addEventListener('click', () => UI.book());
    $('vol-sfx').value = AU.st.sfx; $('vol-bgm').value = AU.st.bgm;
    $('vol-sfx').addEventListener('input', e => AU.setVol('sfx', +e.target.value));
    $('vol-bgm').addEventListener('input', e => AU.setVol('bgm', +e.target.value));
    $('btn-reroll').querySelector('#reroll-cost').textContent = CONST.REROLL;
  };

  // 空くじら（UI とマップの両方で使う）
  function drawWhale(ctx, x, y, s, t, shadow) {
    ctx.save();
    ctx.translate(x, y);
    if (shadow) {
      // 雲の影のように、ふちをぼかした薄い影
      ctx.scale(1, 0.3);
      const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, s);
      gr.addColorStop(0, 'rgba(30,50,70,0.09)');
      gr.addColorStop(1, 'rgba(30,50,70,0)');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(0, 0, s, 0, 6.28); ctx.fill();
      ctx.restore(); return;
    }
    const fl = Math.sin(t * 2) * 0.15;
    ctx.fillStyle = '#7fb3d8';
    ctx.beginPath();
    ctx.moveTo(-s * 0.9, 0);
    ctx.quadraticCurveTo(-s * 0.85, -s * 0.5, -s * 0.1, -s * 0.48);
    ctx.quadraticCurveTo(s * 0.6, -s * 0.45, s * 0.78, -s * 0.05);
    ctx.lineTo(s * 1.05, -s * 0.3 + fl * s);
    ctx.lineTo(s * 1.08, s * 0.12 + fl * s);
    ctx.lineTo(s * 0.8, s * 0.08);
    ctx.quadraticCurveTo(s * 0.4, s * 0.38, -s * 0.2, s * 0.34);
    ctx.quadraticCurveTo(-s * 0.85, s * 0.3, -s * 0.9, 0);
    ctx.fill();
    ctx.fillStyle = '#e9f3f8';
    ctx.beginPath(); ctx.moveTo(-s * 0.85, s * 0.08); ctx.quadraticCurveTo(-s * 0.4, s * 0.36, s * 0.3, s * 0.26); ctx.quadraticCurveTo(-s * 0.3, s * 0.18, -s * 0.85, s * 0.08); ctx.fill();
    ctx.fillStyle = '#5d93bd';
    ctx.beginPath(); ctx.ellipse(-s * 0.05, s * 0.18, s * 0.22, s * 0.07, 0.5 + fl, 0, 6.28); ctx.fill();
    ctx.fillStyle = '#28435a'; ctx.beginPath(); ctx.arc(-s * 0.55, -s * 0.05, s * 0.05, 0, 6.28); ctx.fill();
    // 背中の小さな荷
    ctx.fillStyle = '#c9915a'; ctx.fillRect(-s * 0.25, -s * 0.62, s * 0.22, s * 0.16); ctx.fillRect(s * 0.02, -s * 0.58, s * 0.18, s * 0.13);
    ctx.fillStyle = '#e8c070'; ctx.fillRect(-s * 0.25, -s * 0.62, s * 0.22, s * 0.04);
    ctx.restore();
  }
  UI.drawWhale = drawWhale;

  // ---------- 市のカード ----------
  UI.renderCards = function () {
    const S = G.S;
    const box = $('cards');
    box.innerHTML = '';
    const list = S.offers.map((o, k) => ({ o, k }));
    if (S.bellOffer) list.unshift({ o: { tpl: 'X', rot: 0, price: 0 }, k: 'bell' });
    // 空くじらのおすそわけ（家がなく、コインも尽きたときだけ）
    G.reliefShown = SIM.reliefAvail(S);
    if (G.reliefShown) list.unshift({ o: { tpl: SIM.RELIEF_TPL, rot: 0, price: 0 }, k: 'relief' });
    list.forEach(({ o, k }) => {
      if (!o) return;
      const tpl = SIM.TPL[o.tpl];
      const card = document.createElement('div');
      card.className = 'card' + (k === 'bell' || k === 'relief' ? ' special' : '') + (tpl.tier > 0 && tpl.tier === SIM.tierAvail(S) && G.newTier ? ' new' : '');
      card.dataset.k = k;
      const cells = SIM.shapeOf(tpl, o.rot);
      const xs = cells.map(c => c.dx), ys = cells.map(c => c.dy);
      const mx = Math.min(...xs), my = Math.min(...ys);
      const w = Math.max(...xs) - mx + 1, h = Math.max(...ys) - my + 1;
      const s = Math.min(36, Math.floor(84 / Math.max(w, h, 2)) + 6);
      const cv = document.createElement('canvas');
      const dpr = Math.min(2, root.devicePixelRatio || 1);
      cv.width = w * s * dpr; cv.height = h * s * dpr;
      cv.style.width = w * s + 'px'; cv.style.height = h * s + 'px';
      const cx = cv.getContext('2d');
      cx.scale(dpr, dpr);
      if (o.tpl === 'X') ART.facilityMini(cx, 'bell', 0, 0, s * 2, 0);
      else cells.forEach(c => ART.facilityMini(cx, c.k, (c.dx - mx) * s, (c.dy - my) * s, s, 0));
      card.appendChild(cv);
      const names = document.createElement('div');
      names.className = 'names';
      const cnt = {};
      cells.forEach(c => { cnt[c.k] = (cnt[c.k] || 0) + 1; });
      names.textContent = Object.keys(cnt).map(t => TYPES[t].name + (cnt[t] > 1 && t !== 'bell' ? '×' + cnt[t] : '')).join("·");
      card.appendChild(names);
      const pr = document.createElement('div');
      pr.className = 'price';
      pr.innerHTML = k === 'bell' ? "<small style=\"font-size:11px\">선물</small>"
        : k === 'relief' ? "<small style=\"font-size:11px\">나눔</small>"
          : '<span class="coin-ic s"></span>' + o.price;
      card.appendChild(pr);
      card.addEventListener('click', () => G.pickOffer(k));
      card.addEventListener('mouseenter', () => { if (!G.hold) UI.cardInfo(k); });
      card.addEventListener('mouseleave', () => { if (!G.hold) UI.hideInfo(); });
      box.appendChild(card);
    });
    UI.update(true);
  };

  UI.shakeCard = function (k) {
    const c = document.querySelector('.card[data-k="' + k + '"]');
    if (c) { c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); }
  };

  // ---------- 毎フレームではなく、ときどき更新 ----------
  let lastCoins = -1, alertT = 0;
  UI.update = function (force) {
    const S = G.S;
    if (!S) return;
    const coins = Math.floor(S.coins);
    if (coins !== lastCoins) {
      $('coins').textContent = coins;
      if (lastCoins >= 0 && coins > lastCoins) { $('coins').classList.remove('bump'); void $('coins').offsetWidth; $('coins').classList.add('bump'); }
      lastCoins = coins;
    }
    $('pop').textContent = S.pop;
    $('day').textContent = S.day;
    const ph = S.dayT / CONST.DAY;
    $('sun').classList.toggle('night', ph > 0.78);
    document.querySelectorAll('.speed button').forEach(b => b.classList.toggle('on', (+b.dataset.speed) === (G.paused ? 0 : G.speed)));
    document.querySelectorAll('.card').forEach(c => {
      const k = c.dataset.k;
      const o = k === 'bell' || k === 'relief' ? { price: 0 } : S.offers[+k];
      c.classList.toggle('poor', !!o && o.price > S.coins);
      c.classList.toggle('sel', !!G.hold && String(G.hold.k) === k);
    });
    $('btn-reroll').disabled = S.coins < CONST.REROLL;
    $('btn-reroll').style.opacity = S.coins < CONST.REROLL ? 0.5 : 1;
    $('btn-demolish').classList.toggle('on', G.mode === 'demolish');
    $('btn-undo').classList.toggle('hidden', !G.canUndo());
    if (G.canUndo()) $('btn-undo').textContent = "↶ 되돌리기 (남은 시간 " + G.undoLeft() + "초)";
    // 目標
    const ch = CHAPTERS[S.ch];
    if (ch) {
      $('goal-ch').textContent = "제" + (S.ch + 1) + "장";
      $('goal-title').textContent = ch.title;
      $('goal-text').textContent = ch.text;
      const pr = SIM.chapterProgress(S);
      $('goal-bar').style.width = (100 * pr.cur / pr.max) + '%';
      let txt = pr.cur + ' / ' + pr.max;
      if (ch.goal.type === 'pop') txt = "인구 " + pr.cur + ' / ' + pr.max + "명";
      if (ch.goal.type === 'house') txt = "이층집 " + pr.cur + ' / ' + pr.max + "채";
      if (ch.goal.type === 'bread') txt = pr.cur ? "도착했어요!" : "아직 도착하지 않았어요";
      if (ch.goal.type === 'bell') {
        const b = S.bs[S.bellId];
        if (!b) txt = "먼저 시장에서 선물로 온 종탑을 놓으세요";
        else txt = "돌 " + Math.min(BELL_NEED.stone, b.got.stone) + '/' + BELL_NEED.stone + " · 판자 " + Math.min(BELL_NEED.plank, b.got.plank) + '/' + BELL_NEED.plank + " · 천 " + Math.min(BELL_NEED.cloth, b.got.cloth) + '/' + BELL_NEED.cloth;
      }
      $('goal-num').textContent = txt;
    } else {
      $('goal-ch').textContent = "자유 건설";
      $('goal-title').textContent = "종이 울리는 골짜기";
      $('goal-text').textContent = "종탑을 지었어요. 이제 마음대로 마을을 키워 보세요. ★3인 집에 천과 돌을 보내 저택을 늘리면 인구도 더 늘어나요.";
      const found = Object.keys(S.found).length;
      $('goal-bar').style.width = (100 * found / 6) + '%';
      $('goal-num').textContent = "명소 " + found + " / 6 · 최대 인구 " + S.popPeak + "명";
    }
    alertT -= 1;
    if (force || alertT <= 0) { alertT = 6; UI.alerts(); }
  };

  // ---------- 街のようす ----------
  function hasSupplier(S, b, g) {
    for (const s of SIM.suppliers(S, b.id)) {
      const d = S.bs[s.from];
      if (!d) continue;
      if (TYPES[d.t].kind === 'market') {
        if ((d.stock[g] || 0) > 0) return true;
        for (const s2 of SIM.suppliers(S, d.id)) { const d2 = S.bs[s2.from]; if (d2 && TYPES[d2.t].out === g) return true; }
      } else if (TYPES[d.t].out === g) return true;
    }
    return false;
  }
  // その荷をつくる施設を、今の土地で手に入れられるか（建っている／市に並びうる）
  function makerAvail(S, g) {
    const t = MAKER[g];
    for (const id in S.bs) if (S.bs[id].t === t) return true;
    const ta = SIM.tierAvail(S);
    return D.TEMPLATES.some(tp => tp.tier <= ta && tp.rows.join('').split('').some(ch => D.KEY[ch] === t));
  }
  function nextNeeds(b) {
    const nxt = HOUSE.needs[b.lv + 1].slice();
    for (const g in HOUSE.build[b.lv + 1]) nxt.push(g);
    return nxt;
  }
  // 広場・市場（集めた荷を配る施設）から届くとき
  function mkText(m) {
    if (!m) return '';
    return " <span class=\"gain\">" + Object.keys(m).map(t => TYPES[t].name).join("·") + "에 모인 짐도 닿아요</span>";
  }
  UI.computeAlerts = function () {
    const S = G.S;
    const agg = {};
    const add = (key, pri, text, b, good) => {
      if (!agg[key]) agg[key] = { pri, text, list: [], good };
      agg[key].list.push(b.id);
    };
    for (const id in S.bs) {
      const b = S.bs[id];
      const ty = TYPES[b.t];
      if (S.time - b.born < 6) continue;
      if (ty.kind === 'prod' && b.stars === 0) add('cond' + b.t, 0, ty.name + ": " + ty.req.label + " 조건을 충족하지 못해 일을 멈췄어요", b, ty.out);
      if ((ty.kind === 'prod' || ty.kind === 'proc') && b.status === 'full' && (b.stuck || 0) > 6) {
        const ls = SIM.links(S, b.id).filter(l => SIM.capFor(S, S.bs[l.to], ty.out) > 0 || TYPES[S.bs[l.to].t].kind === 'proc');
        if (!ls.length) add('nodest' + b.t, 1, ty.name + ": " + GOODS[ty.out].name + " 배달처가 범위에 없어요", b, ty.out);
      }
      if (ty.kind === 'proc' && b.status === 'wait') {
        for (const g in ty.in) {
          if ((b.stock[g] || 0) >= ty.in[g] || (b.inc[g] || 0) > 0) continue;
          if (!hasSupplier(S, b, g)) add('noin' + b.t + g, 1, ty.name + ": " + GOODS[g].name + " 배달 안 됨 (배달 범위에 " + TYPES[MAKER[g]].name + " 없음)", b, g);
        }
      }
      if (ty.kind === 'house') {
        if (b.lv > b.maxLv) add('noisy', 2, "집: 주변이 바뀌어 살기 나빠졌어요. 집세가 줄어들고 있어요", b, null);
        else if (b.status === 'hungry') {
          const miss = HOUSE.needs[b.lv].filter(n => n === 'food' ? !((b.stock.bread || 0) + (b.stock.fish || 0)) : !(b.stock[n] > 0));
          for (const n of miss) {
            const gs = n === 'food' ? ['bread', 'fish'] : [n];
            if (!gs.some(g => hasSupplier(S, b, g))) add('hungry' + n, 1, "집: " + (n === 'food' ? "음식" : GOODS[n].name) + " 부족으로 집세가 줄고 있어요", b, n === 'food' ? 'bread' : n);
          }
        } else if (b.status === 'want') {
          const nxt = HOUSE.needs[b.lv + 1].slice();
          const bm = HOUSE.build[b.lv + 1];
          for (const g in bm) nxt.push(g);
          for (const n of nxt) {
            const gs = n === 'food' ? ['bread', 'fish'] : [n];
            if (gs.some(g => (b.stock[g] || 0) > 0 || (b.inc[g] || 0) > 0)) continue;
            if (!gs.some(g => hasSupplier(S, b, g))) {
              const name = n === 'food' ? "음식" : GOODS[n].name;
              if (!gs.some(g => makerAvail(S, g))) add('later' + b.lv + n, 4, "집: " + HOUSE.names[b.lv + 1] + " 단계에 필요한 짐: " + name + " 필요 (생산 시설은 아직 안개 너머에 있어요)", b, n === 'food' ? 'bread' : n);
              else add('want' + b.lv + n, 3, "집: " + HOUSE.names[b.lv + 1] + " 단계에 필요한 짐: " + name + " 필요 (배달 범위에 없어요)", b, n === 'food' ? 'bread' : n);
            }
          }
        }
      }
    }
    // 人口の目標なのに、どの家もこれ以上育たない
    const chg = CHAPTERS[S.ch];
    if (chg && chg.goal.type === 'pop') {
      const hs = Object.values(S.bs).filter(b => b.lv);
      const canGrow = hs.some(b => b.lv < Math.min(4, b.maxLv) && nextNeeds(b).every(n => (n === 'food' ? ['bread', 'fish'] : [n]).some(g => makerAvail(S, g))));
      if (hs.length >= 3 && !canGrow) add('popcap', 1, "집: 지금 땅에서는 더 커질 수 있는 집이 없어요. 집을 더 놓으세요", hs[hs.length - 1], null);
    }
    // 鐘楼
    const bell = S.bs[S.bellId];
    const bsup = SIM.bellSupply(S);
    if (bell && !bell.done && bsup) {
      for (const g in bsup) {
        const r = bsup[g];
        if (r.status === 'none') add('bell' + g, 0, "종탑: " + GOODS[g].name + " 배달 안 됨 (배달 범위에 " + TYPES[MAKER[g]].name + "도, 그 짐을 모으는 시장도 없어요)", bell, g);
        else if (r.status === 'stalled') {
          const d = S.bs[r.stalled[0]], dt = TYPES[d.t];
          const why = dt.kind === 'market' ? dt.name + "에 " + GOODS[g].name + " 부족"
            : dt.kind === 'proc' ? dt.name + "에 " + Object.keys(dt.in).map(x => GOODS[x].name).join("·") + " 배달 안 됨"
            : dt.name + " 작업 중단";
          add('bellst' + g, 0, "종탑: " + GOODS[g].name + " 배달 안 됨 (" + why + ")", bell, g);
          agg['bellst' + g].noCount = true;
          r.stalled.forEach(id => agg['bellst' + g].list.push(id));
        }
      }
    }
    const arr = Object.values(agg).sort((a, b) => a.pri - b.pri || b.list.length - a.list.length);
    return arr;
  };
  UI.alerts = function () {
    const S = G.S;
    const arr = UI.computeAlerts();
    const box = $('alerts-list');
    box.innerHTML = '';
    if (!arr.length) {
      const d = document.createElement('div');
      d.className = 'alert ok';
      d.textContent = Object.keys(S.bs).length > 1 ? "마을에 문제가 없어요." : "아직 아무것도 없는 골짜기예요. 조각을 놓아 보세요.";
      box.appendChild(d);
      return;
    }
    arr.slice(0, 5).forEach(a => {
      const d = document.createElement('div');
      d.className = 'alert';
      d.innerHTML = (a.good && GOODS[a.good] ? gimg(a.good) : '<span class="dot" style="background:#d65a4a"></span>') + '<span>' + esc(a.text) + (a.list.length > 1 && !a.noCount ? ' <b>×' + a.list.length + '</b>' : '') + '</span>';
      let idx = 0;
      d.addEventListener('click', () => { const id = a.list[idx++ % a.list.length]; G.focusBuilding(id); });
      box.appendChild(d);
    });
  };

  // ---------- 情報パネル ----------
  function condRows(t, ev) {
    const ty = TYPES[t];
    let h = '';
    if (ty.req) h += '<div class="cond req ' + (ev.req ? 'ok' : 'ng') + '"><span class="m">' + (ev.req ? '✓' : '✕') + "</span>필요: " + esc(ty.req.label) + '</div>';
    ty.conds.forEach((c, k) => { h += '<div class="cond ' + (ev.met[k] ? 'ok' : 'ng') + '"><span class="m">' + (ev.met[k] ? '★' : "·") + '</span>' + esc(c.label) + '</div>'; });
    if (ev.boost) h += "<div class=\"cond ok\"><span class=\"m\" style=\"color:#e0742c\">★</span>명소 「" + MEISHO[ev.boost].name + "」 근처</div>";
    return h;
  }
  function rateText(t, stars) {
    const ty = TYPES[t];
    if (!ty.time || !stars) return '';
    const sec = ty.time / CONST.SPEED[stars];
    return (Math.round(sec * 10) / 10) + "초마다 " + GOODS[ty.out].name + (ty.n > 1 ? ty.n + "개" : '');
  }

  UI.hideInfo = function () { $('info').classList.add('hidden'); };

  UI.cardInfo = function (k) {
    const S = G.S;
    const o = k === 'bell' ? { tpl: 'X', rot: 0, price: 0 } : k === 'relief' ? { tpl: SIM.RELIEF_TPL, rot: 0, price: 0 } : S.offers[+k];
    if (!o) return;
    const tpl = SIM.TPL[o.tpl];
    const cells = SIM.shapeOf(tpl, 0);
    const seen = {};
    let h = k === 'relief' ? "<div class=\"sub\"><b>하늘고래의 나눔</b>: 집이 한 채도 없고 돈도 다 떨어졌을 때만 오는 무료 조각.</div>" : '';
    h += "<div class=\"sub\">이 조각에 붙어 있는 시설 (분리할 수 없음)</div>";
    cells.forEach(c => {
      if (seen[c.k]) return; seen[c.k] = 1;
      const ty = TYPES[c.k];
      h += '<div class="pcell"><b>' + ty.name + "</b> <span class=\"sub\">" + esc(ty.desc) + '</span>';
      if (ty.conds) {
        h += '<div class="sub">' + (ty.kind === 'house' ? "★(살기 좋은 정도): " : "★: ") + ty.conds.map(c2 => esc(c2.label)).join(" / ") + (ty.req ? "<br><span style=\"color:#9a3b2c\">필요: " + esc(ty.req.label) + '</span>' : '') + '</div>';
      }
      h += '</div>';
    });
    $('info').innerHTML = h;
    $('info').classList.remove('hidden');
  };

  UI.previewInfo = function (pv) {
    const S = G.S;
    let h = '';
    if (!pv) return;
    const outBy = {}, inBy = {};
    for (const l of pv.links) {
      const fk = l.from.x + ',' + l.from.y, tk = l.to.x + ',' + l.to.y;
      if (l.dir !== 'in') (outBy[fk] = outBy[fk] || []).push(l);
      if (l.dir !== 'out') (inBy[tk] = inBy[tk] || []).push(l);
    }
    const shown = {};
    pv.cells.forEach(c => {
      const ty = TYPES[c.k];
      const ev = c.ev;
      const key = c.x + ',' + c.y;
      if (ty.kind === 'bell') {
        if (shown.bell) return;
        shown.bell = 1;
        const got = {};
        pv.links.forEach(l => { if (l.dir === 'in') { if (l.good) got[l.good] = 1; else (got._m = got._m || {})[l.fromT] = 1; } });
        h += "<div class=\"pcell\"><h3>종탑</h3><div class=\"sub\">" + esc(ty.desc) + '</div>';
        h += "<div class=\"row\">받는 짐: " + ['stone', 'plank', 'cloth'].map(g => gimg(g) + (got[g] ? '<span class="gain">○</span>' : '<span style="color:#b9a58a">×</span>')).join(' ') + mkText(got._m) + '</div>';
        h += "<div class=\"sub\">채석장·제재소·직조장 또는 그곳에서 짐을 받는 시장의 배달 범위에 놓으세요. 시설을 나중에 가까이 놓아도 됩니다.</div></div>";
        return;
      }
      h += '<div class="pcell"><h3>' + ty.name + ' ' + (ev && ev.stars !== null ? starsHTML(ev.stars, Math.max(ev.stars, maxStars(c.k))) : '') + '</h3>';
      if (ev && ty.conds) {
        h += '<div>' + condRows(c.k, ev) + '</div>';
        if (ty.kind === 'house') h += '<div class="sub">→ ' + HOUSE.names[ev.maxLv] + "까지 발전 가능</div>";
        else if (ev.stars > 0) h += '<div class="sub">' + rateText(c.k, ev.stars) + '</div>';
      }
      const ins = (inBy[key] || []);
      const outs = (outBy[key] || []);
      if (ty.kind === 'proc' || ty.kind === 'house') {
        const want = ty.kind === 'proc' ? Object.keys(ty.in) : ['bread', 'fish'];
        const got = {};
        ins.forEach(l => { if (l.good) got[l.good] = (got[l.good] || 0) + 1; else (got._m = got._m || {})[l.fromT] = 1; });
        h += "<div class=\"row\">받는 짐: " + want.map(g => gimg(g) + (got[g] ? '<span class="gain">○</span>' : '<span style="color:#b9a58a">×</span>')).join(' ') + mkText(got._m) + '</div>';
      }
      if (SIM.isDeliverer(c.k) && ty.kind !== 'market') {
        const tg = {};
        outs.forEach(l => { const n = TYPES[l.toT].name; tg[n] = (tg[n] || 0) + 1; });
        const names = Object.keys(tg);
        h += '<div class="row">' + gimg(ty.out) + " 배달처: " + (names.length ? '<span class="gain">' + names.map(n => n + (tg[n] > 1 ? '×' + tg[n] : '')).join("·") + '</span>' : "<span style=\"color:#9a3b2c\">배달 범위에 없음</span>") + '</div>';
      }
      if (ty.kind === 'market') {
        h += "<div class=\"row\">짐을 받는 곳 " + ins.length + " · 짐을 보내는 곳 " + outs.length + '</div>';
      }
      h += '</div>';
      shown[c.k] = 1;
    });
    if (pv.affected.length) {
      h += '<div class="warn">';
      pv.affected.forEach(a => {
        const up = a.after > a.before;
        h += '<div style="color:' + (up ? '#2f6b32' : '#9a3b2c') + "\">주변 " + TYPES[a.t].name + ": ★" + a.before + ' → ★' + a.after + '</div>';
      });
      h += '</div>';
    }
    if (!pv.ok) h = "<div class=\"st bad\">여기에 놓을 수 없어요</div>" + h;
    $('info').innerHTML = h;
    $('info').classList.remove('hidden');
  };

  UI.buildingInfo = function (b) {
    const S = G.S;
    const ty = TYPES[b.t];
    let h = '';
    if (ty.kind === 'house') {
      h += '<h3>' + HOUSE.names[b.lv] + ' ' + starsHTML(b.comfort, 3) + '</h3>';
      h += "<div class=\"sub\">주민 " + HOUSE.pop[b.lv] + "명 · 집세 " + (b.lv <= 1 || (b.happy && b.lv <= b.maxLv) ? HOUSE.rent[b.lv] : HOUSE.rentHungry[b.lv]) + " / 일</div>";
      h += condRows('house', { met: b.met, req: true, boost: b.boost });
      h += '<div class="sub">★' + b.comfort + ": " + HOUSE.names[b.maxLv] + "까지 발전 가능</div>";
      const need = HOUSE.needs[b.lv];
      if (need.length) h += "<div class=\"row\">생활에 필요한 짐: " + need.map(n => n === 'food' ? gimg('bread') + '/' + gimg('fish') : gimg(n)).join(' ') + '</div>';
      if (b.lv < Math.min(4, b.maxLv)) {
        const nx = HOUSE.needs[b.lv + 1];
        const bm = HOUSE.build[b.lv + 1];
        let row = '';
        nx.forEach(n => {
          const ok = n === 'food' ? (b.stock.bread || 0) + (b.stock.fish || 0) > 0 : (b.stock[n] || 0) > 0;
          row += (n === 'food' ? gimg('bread') + '/' + gimg('fish') : gimg(n)) + (ok ? '<span class="gain">✓</span>' : '') + ' ';
        });
        for (const g in bm) row += gimg(g) + (b.stock[g] || 0) + '/' + bm[g] + ' ';
        h += '<div class="row">' + HOUSE.names[b.lv + 1] + " 발전에 필요한 짐: " + row + '</div>';
        if (b.grow > 0) h += '<div class="pbar"><div style="width:' + Math.min(100, 100 * b.grow / HOUSE.growTime) + '%;background:#7cc6a4"></div></div>';
      }
      const st = { ok: ['good', "최대로 커졌어요"], want: ['', "짐을 기다리고 있어요"], hungry: ['bad', "생활 물자가 부족해 집세가 줄고 있어요"], noisy: ['bad', "주변이 바뀌어 살기 나빠졌어요 (★ 부족)"] }[b.status] || ['', ''];
      h += '<div class="st ' + st[0] + '">' + st[1] + '</div>';
    } else if (ty.kind === 'prod' || ty.kind === 'proc') {
      h += '<h3>' + ty.name + ' ' + starsHTML(b.stars, Math.max(b.stars, maxStars(b.t))) + '</h3>';
      h += '<div class="sub">' + esc(ty.desc) + '</div>';
      h += condRows(b.t, { met: b.met, req: b.req, boost: b.boost });
      if (b.stars > 0) h += '<div class="sub">' + rateText(b.t, b.stars) + "(★" + b.stars + ": 속도 ×" + CONST.SPEED[b.stars] + ")</div>";
      if (ty.in) h += "<div class=\"row\">재료: " + Object.keys(ty.in).map(g => gimg(g) + (b.stock[g] || 0) + '/' + CONST.IN_CAP).join(' ') + '</div>';
      h += "<div class=\"row\">생산품: " + gimg(ty.out) + b.out + '/' + CONST.OUT_CAP + '</div>';
      h += '<div class="pbar"><div style="width:' + Math.min(100, (b.prog || 0) * 100) + '%"></div></div>';
      const ls = SIM.links(S, b.id);
      const tg = {};
      ls.forEach(l => { const n = TYPES[S.bs[l.to].t].name; tg[n] = (tg[n] || 0) + 1; });
      h += "<div class=\"row\">배달처: " + (Object.keys(tg).length ? Object.keys(tg).map(n => n + (tg[n] > 1 ? '×' + tg[n] : '')).join("·") : "<span style=\"color:#9a3b2c\">없음</span>") + '</div>';
      const st = {
        work: ['good', "일하는 중"], wait: ['', "재료를 기다리는 중"], full: ['', "생산품을 옮겨 가기를 기다리는 중"], cond: ['bad', ty.req ? ty.req.label + " 조건이 맞지 않아 작업 중단" : "작업 중단"], idle: ['', ''],
      }[b.status] || ['', ''];
      h += '<div class="st ' + st[0] + '">' + st[1] + " <small>가동률 " + Math.round(b.util * 100) + '%</small></div>';
    } else if (ty.kind === 'market') {
      h += '<h3>' + ty.name + '</h3><div class="sub">' + esc(ty.desc) + '</div>';
      h += "<div class=\"sub\">배달 범위: 걸어서 " + ty.range + "칸 · 배달꾼 " + ty.carriers + "명</div>";
      const goods = D.GOOD_ORDER.filter(g => b.stock[g] > 0);
      h += '<div class="row">' + (goods.length ? goods.map(g => gimg(g) + b.stock[g]).join(' ') : "<span class=\"sub\">아직 짐이 없어요</span>") + '</div>';
      h += "<div class=\"row\">배달처: " + SIM.links(S, b.id).filter(l => !l.market).length + '</div>';
    } else if (ty.kind === 'bell') {
      h += "<h3>종탑</h3><div class=\"sub\">" + esc(ty.desc) + '</div>';
      const bs = SIM.bellSupply(S) || {};
      for (const g in BELL_NEED) {
        const r = bs[g];
        let st = '';
        if (r && r.status === 'ok') st = "<span class=\"gain\">배달 중</span>";
        else if (r && r.status === 'stalled') st = "<span class=\"warn\">짐을 보내는 " + TYPES[S.bs[r.stalled[0]].t].name + "의 작업 중단</span>";
        else if (r && r.status === 'none') st = "<span class=\"warn\">배달 범위에 " + TYPES[MAKER[g]].name + " 없음</span>";
        h += '<div class="row">' + gimg(g) + ' ' + Math.min(BELL_NEED[g], b.got[g]) + ' / ' + BELL_NEED[g] + " " + st + '</div>';
      }
      h += "<div class=\"sub\">채석장·제재소·직조장이나 시장의 배달 범위에 놓으면 짐을 받아요.</div>";
    } else {
      h += '<h3>' + ty.name + '</h3><div class="sub">' + esc(ty.desc) + '</div>';
    }
    if (ty.kind !== 'bell' && b.piece && S.pieces[b.piece]) {
      const p = S.pieces[b.piece];
      h += '<div class="sub" style="margin-top:4px">' + p.day + "일 차에 놓은 조각</div>";
    }
    $('info').innerHTML = h;
    $('info').classList.remove('hidden');
  };

  UI.terrainInfo = function (x, y) {
    const S = G.S;
    const ch = S.ter[y * D.CONST.W + x];
    if (MEISHO[ch]) {
      const m = MEISHO[ch];
      const f = S.found[ch];
      let h = "<h3>명소 「" + m.name + "」</h3>";
      h += "<div class=\"sub\">근처에 놓으면 ★가 하나 늘어요: " + m.boost.map(t => TYPES[t].name).join("·") + '</div>';
      h += '<div class="st ' + (f ? 'good' : '') + '">' + (f ? f + "일 차에 발견" : "근처에 어울리는 시설이 아직 없어요") + '</div>';
      $('info').innerHTML = h; $('info').classList.remove('hidden');
      return true;
    }
    return false;
  };

  // ---------- お知らせ ----------
  let bannerTimer = null;
  UI.banner = function (b1, b2, b3, ms) {
    const el = $('banner');
    el.innerHTML = '<div class="b1">' + esc(b1 || '') + '</div><div class="b2">' + esc(b2 || '') + '</div><div class="b3">' + esc(b3 || '') + '</div>';
    el.classList.remove('hidden');
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => el.classList.add('hidden'), ms || 3200);
  };
  let hintKey = null, hintTimer = 0;
  UI.hint = function (key, text) {
    if (G.hintsSeen[key]) return;
    if (G.ending && !G.ending.done) return; // 鐘が鳴っている間は出さない
    hintKey = key;
    const el = $('hint');
    el.innerHTML = '<span>' + text + "</span><button>알겠어요</button>";
    el.querySelector('button').addEventListener('click', () => UI.clearHint(key, true));
    el.classList.remove('hidden');
    clearTimeout(hintTimer);
    if (key !== 'start') hintTimer = setTimeout(() => UI.clearHint(key, true), 30000);
  };
  UI.clearHint = function (key, mark) {
    if (hintKey !== key) return;
    if (mark) { G.hintsSeen[key] = 1; G.saveHints(); }
    $('hint').classList.add('hidden');
    hintKey = null;
  };
  UI.hintKey = () => hintKey;
  UI.keysHelp = function (on) { $('keys').classList.toggle('show', !!on); };

  // ---------- モーダル ----------
  function modal(html, onclose) {
    $('modal-box').innerHTML = html;
    $('modal').classList.remove('hidden');
    G.modalOpen = true;
    const close = () => { $('modal').classList.add('hidden'); G.modalOpen = false; if (onclose) onclose(); };
    $('modal').onclick = e => { if (e.target === $('modal')) close(); };
    return close;
  }
  UI.closeModal = function () { $('modal').classList.add('hidden'); G.modalOpen = false; };

  UI.howto = function (onclose) {
    const tbl = [
      ['field', "밀밭", "밀 재배", "물 근처 / 옆에 밭"],
      ['mill', "풍차", "밀 → 밀가루", "바람이 잘 통하는 곳(주변 건물 2채 이하) / 밭 근처"],
      ['bakery', "빵집", "밀가루 → 빵 2개", "집 근처 / 집 3채 근처"],
      ['fishery', "어부 오두막", "생선 잡기", "물 근처 필수. 물이 많을수록 ★ 증가"],
      ['lumber', "나무꾼 오두막", "통나무 생산 (소음)", "숲 근처 필수. 숲이 많을수록 ★ 증가"],
      ['sawmill', "제재소", "통나무 → 판자 (소음)", "물 근처 / 나무꾼 오두막 근처"],
    ];
    let rows = tbl.map(r => '<tr><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td></tr>').join('');
    const close = modal(
      "<h2>게임 방법</h2>" +
      "<h3>1. 조각을 골라 돌려서 놓기</h3>" +
      "<p>아래 「하늘고래 시장」에서 동전을 내고 조각을 고르세요. 지도 위에서 움직이고 <b>R 키나 우클릭으로 돌린 뒤</b> 좌클릭해서 놓으세요. 조각에 붙은 시설은 떼어낼 수 없어요. 놓은 직후에는 「되돌리기」로 취소할 수 있어요.</p>" +
      "<h3>2. 좋은 자리에 놓으면 ★ 증가</h3>" +
      "<p>시설마다 「물 근처」, 「조용함」 같은 조건이 있어요(「근처」는 둘레 8칸, 「조용함」은 근처에 나무꾼 오두막·제재소·채석장이 없는 상태). 조건을 만족할 때마다 ★가 늘고, 많을수록 일을 잘해요. 조각을 움직이면 ★가 바로 달라지니 가장 좋은 자리를 찾아 보세요. 어울리는 명소 근처에서는 ★가 하나 더 늘어요.</p>" +
      "<h3>3. 짐은 사람이 걸어서 나르기</h3>" +
      "<p>생산한 짐은 <b>걸어서 6칸 이내</b>인 곳으로 배달해요(강·바위산·연못은 돌아가며 다리로 강을 건널 수 있어요). 밀밭→풍차→빵집→집처럼 이어 보세요. 조각을 놓을 때 나타나는 선은 짐이 닿는 곳을 뜻해요. <b>광장과 시장</b>은 주변에서 받은 짐을 모아 더 멀리(광장 7칸·시장 8칸) 있는 집과 작업장에도 배달해요.</p>" +
      "<h3>4. 집이 커지면 주민과 집세 증가</h3>" +
      "<p>집에 빵이나 생선이 도착하면 「집」으로, 판자와 빵, 생선이 모두 도착하면 「이층집」으로, 여기에 돌과 천이 더해지면 「저택」으로 커져요. 단, 집의 ★(조용함·녹지나 물 근처·옆집) 수만큼만 커질 수 있어요. 매일 아침 집세로 동전이 들어와요. 조각은 살 때마다 조금씩 비싸져요.</p>" +
      "<h3>주요 시설</h3><table class=\"tbl\">" + rows + '</table>' +
      "<p class=\"sub\" style=\"font-size:12px;color:#7a6650\">마을이 커지면 안개 너머의 땅이 열리고 시장에 새 시설이 나와요. 막히면 왼쪽 「마을 상황」을 보세요. 항목을 클릭하면 그곳으로 이동해요.</p>" +
      "<h3>조작</h3><p>좌클릭: 선택·배치 / R·우클릭: 회전(Q: 반대로 회전) / Esc: 취소 / 휠: 확대·축소 / 드래그·WASD: 이동 / F: 전체 보기 / 스페이스: 일시 정지 / 1·2·3: 속도 / M: 음소거</p>" +
      "<div class=\"modal-btns\"><button class=\"main\" id=\"m-ok\">알겠어요</button></div>", onclose);
    $('m-ok').onclick = () => { AU.SFX.click(); close(); };
  };

  UI.menu = function () {
    if (G.scene !== 'play') return;
    const prevPaused = G.paused;
    G.paused = true;
    const close = modal(
      "<h2>메뉴</h2>" +
      "<div class=\"vol-row\">효과음 <input type=\"range\" id=\"m-sfx\" min=\"0\" max=\"1\" step=\"0.05\" value=\"" + AU.st.sfx + "\"> 음악 <input type=\"range\" id=\"m-bgm\" min=\"0\" max=\"1\" step=\"0.05\" value=\"" + AU.st.bgm + '"></div>' +
      '<div class="vol-row"><label><input type="checkbox" id="m-mute"' + (AU.st.mute ? ' checked' : '') + "> 음소거 (M)</label></div>" +
      "<p class=\"sub\" style=\"font-size:12px;color:#7a6650\">매일 아침과 조각을 놓을 때 마을이 자동 저장돼요.</p>" +
      "<div class=\"modal-btns\"><button class=\"main\" id=\"m-back\">계속하기</button><button id=\"m-howto\">게임 방법</button><button id=\"m-title\">제목 화면</button></div>",
      () => { G.paused = prevPaused; });
    $('m-sfx').oninput = e => AU.setVol('sfx', +e.target.value);
    $('m-bgm').oninput = e => AU.setVol('bgm', +e.target.value);
    $('m-mute').onchange = () => AU.toggleMute();
    $('m-back').onclick = () => { AU.SFX.click(); close(); };
    $('m-howto').onclick = () => { AU.SFX.click(); UI.howto(() => { G.paused = prevPaused; }); };
    $('m-title').onclick = () => { AU.SFX.click(); G.save(); UI.closeModal(); G.toTitle(); };
  };

  UI.book = function () {
    const S = G.S;
    if (!S) return;
    let h = "<h2>명소 도감</h2><p style=\"font-size:12.5px;color:#7a6650\">골짜기 곳곳에 명소가 있어요. 어울리는 시설을 근처에 놓으면 그 시설의 ★가 하나 늘고 도감에 기록돼요.</p><div class=\"book\">";
    const where = { A: "첫 골짜기", B: "동쪽 숲", C: "남쪽 만", D: "북쪽 바위산", E: "서쪽 고원", F: "서쪽 고원" };
    for (const k in MEISHO) {
      const m = MEISHO[k];
      const f = S.found[k];
      const regIdx = { A: 0, B: 1, C: 2, D: 3, E: 4, F: 4 }[k];
      const open = S.unlocked[regIdx];
      h += '<div class="ent ' + (f ? 'found' : '') + '"><b>' + (open ? m.name : "???") + "</b> <span class=\"where\">" + where[k] + '</span><br>';
      if (f) h += esc(m.text) + '<br><span class="where">' + f + "일 차에 발견 / ★ 증가: " + m.boost.map(t => TYPES[t].name).join("·") + '</span>';
      else if (open) h += "<span class=\"where\">근처에 놓으면 ★ 증가: " + m.boost.map(t => TYPES[t].name).join("·") + '</span>';
      else h += "<span class=\"where\">아직 안개 너머에 있음</span>";
      h += '</div>';
    }
    h += "</div><div class=\"modal-btns\"><button class=\"main\" id=\"m-ok\">닫기</button></div>";
    const prevPaused = G.paused;
    G.paused = true;
    const close = modal(h, () => { G.paused = prevPaused; });
    $('m-ok').onclick = () => { AU.SFX.click(); close(); };
  };

  UI.confirmNew = function (yes) {
    const close = modal("<h2>처음부터</h2><p>저장한 마을이 사라져요. 처음부터 다시 할까요?</p><div class=\"modal-btns\"><button class=\"main\" id=\"m-yes\">처음부터</button><button id=\"m-no\">취소</button></div>");
    $('m-yes').onclick = () => { close(); yes(); };
    $('m-no').onclick = () => close();
  };

  UI.ending = function (stats, onContinue, onTitle) {
    const h = "<h2>골짜기에 종이 울렸어요</h2>" +
      "<p>종소리가 골짜기의 지붕을 넘어 구름 위까지 닿았어요.<br>하늘고래가 천천히 원을 그리며 내려옵니다.<br>이 골짜기는 고래가 꼭 들르는 마을이 되었어요.</p>" +
      '<div class="stats">' +
      "<span>걸린 날짜</span><b>" + stats.days + "일" +
      "<span>인구</span><b>" + stats.pop + "명" +
      "<span>놓은 조각</span><b>" + stats.pieces + "개" +
      "<span>시설 평균 ★</span><b>" + stats.star + '</b>' +
      "<span>발견한 명소</span><b>" + stats.meisho + ' / 6</b>' +
      '</div>' +
      "<p style=\"font-size:12.5px;color:#7a6650;text-align:center\">마을을 계속 키울 수 있어요. 저택을 늘리거나 아직 찾지 못한 명소를 찾아 보세요.</p>" +
      "<div class=\"modal-btns\"><button class=\"main\" id=\"m-cont\">마을 계속 키우기</button><button id=\"m-title\">제목 화면</button></div>";
    const close = modal(h);
    $('m-cont').onclick = () => { AU.SFX.click(); close(); onContinue(); };
    $('m-title').onclick = () => { AU.SFX.click(); close(); onTitle(); };
  };

  UI.$ = $;
  UI.gimg = gimg;
  UI.UNLOCK_AT = UNLOCK_AT;
  root.MKUI = UI;
})(window);
