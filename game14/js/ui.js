/* ui.js — DOM rendering helpers for 天下賽配 (panels, cards, popups). Game flow lives in main.js. */
(function () {
  'use strict';
  const GD = window.GAME_DATA;
  const $ = s => document.querySelector(s);
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const E = () => window.Engine;
  const D = GD.DAIMYO, P = GD.PROVINCES;
  const STAT = { econ: '경제', mil: '군사', def: '수비' };

  function pips(n, max) {
    let s = '<span class="pips5">';
    for (let i = 1; i <= (max || 5); i++) s += i <= n ? '●' : '<span class="off">●</span>';
    return s + '</span>';
  }
  function flagStyle(d) { const c = D[d].color; return `background:${c};color:${window.MapView.lum(c) > 0.62 ? '#2a1a0a' : '#fffaf0'}`; }
  function clanName(d) { return D[d].short || D[d].clan; }

  const UI = {
    pips, flagStyle, clanName, STAT,

    // ---------------------------------------------------------------- header
    renderHeader(st, me) {
      const d = D[me];
      $('.ch-banner').setAttribute('style', flagStyle(me));
      $('.ch-mon').textContent = d.mon;
      $('.ch-clan').textContent = clanName(me) + (d.short ? '' : '가');
      $('.ch-lord').textContent = d.name + ' (' + P[me].name + ')';
      const pw = E().power(st, me);
      const rk = E().rankings(st).find(r => r.id === me);
      this.setStat('#st-prov', E().countOwned(st, me));
      this.setStat('#st-troops', pw.troops);
      document.querySelector('#st-cap').textContent = '/' + E().troopCap(st, me);
      const dm = st.dmy[me];
      const left = dm.dice.filter(x => !x.used);
      const planning = st.phase === 'orders' && left.length > 0;
      const planned = planning ? Math.min(E().RULES.sonaeMax, Math.max(...left.map(x => x.v))) : dm.sonae;
      const sb = document.querySelector('#st-sonae');
      sb.textContent = planned ? planned : '—';
      sb.parentElement.classList.toggle('on', planned > 0);
      sb.parentElement.title = (planning ? '방비(예정): 계절을 끝냈을 때 남아 있는 가장 큰 눈(최대 5). ' : '방비: ') + '다음 내 차례까지 힘공격을 받았을 때 수비 주사위가 이 눈보다 작아지지 않는다(쓸 때마다 1 줄어든다. 기습·모략에는 효과 없음).';
      this.setStat('#st-gold', st.dmy[me].gold);
      const inc = E().income(st, me);
      $('#st-income').textContent = '+' + inc;
      this.setStat('#st-rank', rk.rank + '위');
      this.renderPowerbar(st, me);
    },
    setStat(sel, v) {
      const el = $(sel); const s = String(v);
      if (el.textContent !== s) { el.textContent = s; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    },
    renderPowerbar(st, me) {
      const bar = $('#powerbar'); bar.innerHTML = '';
      const rk = E().rankings(st).filter(r => r.provinces > 0);
      rk.forEach(r => {
        const s = h('span', r.id === me ? 'me' : '');
        s.style.flexGrow = r.provinces; s.style.background = D[r.id].color;
        s.title = clanName(r.id) + ' ' + r.provinces + '개국';
        bar.appendChild(s);
      });
    },

    // ---------------------------------------------------------------- season badge
    renderSeason(st) {
      const dl = E().dateLabel(st);
      $('.sb-era').textContent = dl.era + ' (' + dl.year + ')';
      const icon = ['🌸', '🌿', '🍁', '❄'][dl.s];
      const note = (E().RULES.truceFirst && st.turn === 0) ? '합전 없음' : dl.s === 2 ? '수확: 수입 2배' : dl.s === 3 ? '설국은 출진 불가' : '';
      $('.sb-season').innerHTML = dl.season + `<small>${icon} ${note}</small>`;
      const left = E().RULES.turns - st.turn;
      $('.sb-turn').textContent = `제${st.turn + 1}계절 / 총 ${E().RULES.turns}계절　남은 ${left}계절`;
      const tr = $('.sb-track'); tr.innerHTML = '';
      for (let t = 0; t < E().RULES.turns; t++) {
        const i = h('i', t < st.turn ? 'done' : t === st.turn ? 'now' : '');
        if (t > 0 && (E().RULES.startSeason + t) % 4 === 0) i.classList.add('yr');
        tr.appendChild(i);
      }
    },

    // ---------------------------------------------------------------- mini log
    renderMiniLog(st, me) {
      const box = $('#minilog'); box.innerHTML = '';
      const items = st.log.slice(-5);
      items.forEach(e => {
        const mine = e.d === me || e.defender === me || (e.type === 'fall' && e.d === me);
        const bad = (e.defender === me && e.type === 'conquest') || (e.type === 'fall' && e.d === me);
        const dl = E().dateLabel(st, e.t);
        const div = h('div', bad ? 'bad' : mine ? 'me' : '', `<span class="t">${dl.season}</span>${e.text}`);
        box.appendChild(div);
      });
    },

    // ---------------------------------------------------------------- tooltip
    tooltip(st, pid, x, y, me, extra) {
      const tt = $('#tooltip');
      if (pid < 0) { tt.classList.add('hidden'); return; }
      const p = st.provs[pid], o = p.owner;
      const home = o === pid;
      tt.innerHTML = `<div class="tt-name">${P[pid].name}${home ? '<span class="tag home">본성</span>' : ''}${P[pid].snow ? '<span class="tag snow">설국</span>' : ''}</div>
        <div class="tt-owner"><span class="mini-flag" style="${flagStyle(o)}">${D[o].mon}</span>${D[o].name}${o === me ? '(아군)' : ''}</div>
        <div class="tt-row"><span>병</span><b>${p.troops}</b></div>${o !== me && st.dmy[o].sonae ? `<div class="tt-row"><span>방비</span><b style="color:#8fe3ff">${st.dmy[o].sonae}</b></div>` : ''}
        <div class="tt-row"><span>경제</span>${pips(p.econ)}</div>
        <div class="tt-row"><span>군사</span>${pips(p.mil)}</div>
        <div class="tt-row"><span>수비</span>${pips(p.def)}</div>${extra ? `<div class="tt-hint">${extra}</div>` : ''}`;
      tt.classList.remove('hidden');
      const w = 200, hgt = tt.offsetHeight || 150;
      let tx = x + 18, ty = y + 14;
      if (tx + w > 1050) tx = x - w - 14;
      if (ty + hgt > 890) ty = y - hgt - 10;
      tt.style.left = tx + 'px'; tt.style.top = ty + 'px';
    },

    // ---------------------------------------------------------------- center message
    center(text, sub, long) {
      const c = $('#center-msg');
      c.innerHTML = text + (sub ? `<small>${sub}</small>` : '');
      c.classList.remove('hidden', 'show', 'long'); void c.offsetWidth;
      c.classList.add('show'); if (long) c.classList.add('long');
    },

    // ---------------------------------------------------------------- rank table
    rankTable(st, me, limit) {
      const rk = E().rankings(st);
      let html = '<table class="rtable"><tr><th>순위</th><th style="text-align:left">다이묘</th><th>영국</th><th>경제</th><th>군사</th><th>수비</th><th>총병</th><th>상태</th></tr>';
      rk.slice(0, limit || 20).forEach(r => {
        const cls = (r.id === me ? 'me ' : '') + (r.alive ? '' : 'dead');
        const status = r.alive ? '' : (E().dateLabel(st, r.diedTurn).era + E().dateLabel(st, r.diedTurn).season + ' 멸망');
        html += `<tr class="${cls}"><td>${r.rank}</td><td class="nm"><span class="mini-flag" style="${flagStyle(r.id)}">${D[r.id].mon}</span>${D[r.id].name}</td><td><b>${r.provinces}</b></td><td>${r.econ}</td><td>${r.mil}</td><td>${r.def}</td><td>${r.troops}</td><td style="font-size:12px">${status}</td></tr>`;
      });
      return html + '</table>';
    },

    // ---------------------------------------------------------------- result chart (province counts over time)
    chart(st, me) {
      const H = st.history, T = E().RULES.turns;
      const final = E().rankings(st);
      const ids = new Set(final.slice(0, 6).map(r => r.id)); ids.add(me);
      const W = 520, HH = 320, L = 34, B = 26, R = 10, TOP = 12;
      const maxP = Math.max(4, ...H.map(row => Math.max(...row)));
      const x = t => L + (W - L - R) * t / T, y = v => TOP + (HH - TOP - B) * (1 - v / maxP);
      let s = `<svg viewBox="0 0 ${W} ${HH}" xmlns="http://www.w3.org/2000/svg">`;
      for (let v = 0; v <= maxP; v += Math.max(1, Math.round(maxP / 5))) s += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(90,65,40,.18)"/><text x="${L - 6}" y="${y(v) + 4}" font-size="11" text-anchor="end" fill="#5a4128">${v}</text>`;
      for (let t = 0; t <= T; t += 4) { const dl = E().dateLabel(st, t); s += `<text x="${x(t)}" y="${HH - 8}" font-size="11" text-anchor="middle" fill="#5a4128">${dl.year}</text>`; }
      [...ids].sort((a, b) => (a === me) - (b === me)).forEach(id => {
        const pts = H.map((row, t) => `${x(t).toFixed(1)},${y(row[id]).toFixed(1)}`).join(' ');
        const c = D[id].color;
        s += `<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="${id === me ? 4.5 : 2.4}" stroke-linejoin="round" ${id === me ? '' : 'opacity=".85"'}/>`;
        const last = H[H.length - 1][id];
        s += `<text x="${x(H.length - 1) + 4}" y="${y(last) + 4}" font-size="12" font-weight="800" fill="${window.MapView.shade(c, -0.25)}">${D[id].mon}</text>`;
      });
      return s + '</svg>';
    },

    // ---------------------------------------------------------------- how to play
    howtoHTML() {
      const R = E().RULES;
      return [
        ['목적', '', `<b>에이로쿠 3년 가을~8년 여름, ${R.turns}계절</b> 동안 가장 많은 나라를 지배한 다이묘가 승리. 도중에 20개국을 통일하면 <b>천하통일</b>. 내 나라를 모두 빼앗기면 패배.`],
        ['지휘 주사위', '', `계절마다 <b>주사위를 굴려</b> 주사위를 하나씩 나라에 배정해 명령한다. <b>눈(앞면)은 공격력, 뒷면 눈(7−눈)은 내정력</b>. 6은 공격에 강하고 내정에 약하며, 1은 공격에 약하고 내정에 강하다. 주사위는 ${R.diceBase}개로 시작해 <b>영국 ${R.diceSteps.join('·')}개국</b>이 되면 하나씩 늘어난다(최대 ${R.diceMax}개).`],
        ['공', 'attack', `<b>힘공격</b>: 출진하는 병사＋눈이 적의 병사＋성(수비력)＋적의 주사위를 넘으면 승리. 이기면 그 나라는 내 것이 된다. 5 이상 차이가 나면 <b>압승</b>으로 지방 호족이 합류한다.`],
        ['기', 'raid', `<b>기습(눈 1·2)</b>: 최대 6병(같은 눈 9병)으로 병사＋눈이 <b>적 병사＋성</b>을 넘으면 <b>확실히 빼앗고 피해 없음</b>(적의 주사위와 방비는 무시). 허술한 나라를 노려라. 다이묘의 <b>본성</b>(첫 나라)에는 통하지 않는다. 본성의 성은 수비×2＋4.`],
        ['모', 'plot', `<b>모략(눈 1~${R.plotMax}·금 ${R.plotCost})</b>: 이웃 적국의 병사를 배신시켜 아군에 더한다. 뒷면 눈의 절반, 단 적병의 3분의 1까지(최대 ${R.plotCap}, 같은 눈 ${R.plotCap + 1}). 같은 나라에는 한 계절에 1번. 대군일수록 표적이 되기 쉽다.`],
        ['징', 'recruit', `<b>징병</b>: <b>뒷면 눈</b>의 수만큼 병사를 모은다(군사력에 따라 증감, 병사 1명당 금 ${R.recruitCostMul}, 병력 상한까지). 징병한 나라는 그 계절에 출진할 수 없다(힘공격에 진 나라도 마찬가지).`],
        ['개', 'develop', `<b>개발</b>: <b>뒷면 눈</b>만큼 경제·군사·수비 중 하나가 자란다. 경제→수입, 군사→병력 회복과 징병, 수비→성의 방어.`],
        ['이', 'move', `<b>이동</b>: 내 영토를 따라 어느 내 나라로든 병사를 보낸다(어떤 눈이든 가능).`],
        ['방', '', `<b>방비</b>: 계절을 끝냈을 때 남은 <b>가장 큰 눈</b>(최대 5)이 방비가 되어, 다음 차례까지 힘공격을 받았을 때 수비 주사위가 그 눈보다 작아지지 않는다(쓸 때마다 1 줄어든다). 나머지 주사위는 금 1이 된다.`],
        ['기술', '', `<b>같은 눈</b>은 겹쳐서 하나의 명령으로(하나 겹칠 때마다 +${R.zoromeBonus}, ${R.stackMax}개까지). 계절마다 <b>1회 무료로 1개 다시 굴리기</b>, <b>금 2로 눈 ±1</b>(2회까지), <b>군자금으로 주사위 1개 추가</b>(6개까지). 첫 계절은 합전 없음. 가을은 수입 2배, 겨울은 설국(호쿠리쿠·고신·히다)에서/으로 출진할 수 없다.병사 상한은 나라마다 ${R.capBase}+군사력.`],
      ].map(([t, ic, body]) => `<div class="hw"><h4>${ic ? `<span class="ico ${ic}">${t}</span>` : ''}${ic ? ({ attack: '힘공격', raid: '기습', plot: '모략', recruit: '징병', develop: '개발', move: '이동' })[ic] : t}</h4><p>${body}</p></div>`).join('');
    },
  };
  window.UI = UI;
})();
