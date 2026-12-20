/* 家系樹 ― 画面の部品（DOM の札・窓・吹き出し・家系の書） */
(function (root) {
  'use strict';
  const KJ = root.KJ;
  const U = KJ.U, D = KJ.D, E = KJ.E, A = KJ.A;
  const UI = KJ.UI = {};
  const TAU = Math.PI * 2;

  UI.$ = (sel, rootEl) => (rootEl || document).querySelector(sel);
  UI.el = function (tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  };
  UI.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  UI.btn = function (label, cls, onClick, o) {
    o = o || {};
    const b = UI.el('button', 'btn ' + (cls || ''), label);
    b.type = 'button';
    if (o.title) b.title = o.title;
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      if (b.classList.contains('off') && !o.allowOff) { KJ.AU.sfx('deny'); if (o.onOff) o.onOff(); return; }
      KJ.AU.sfx(o.sound || 'click');
      onClick(e);
    });
    return b;
  };

  // ---- 特徴の表示 -----------------------------------------------------------
  UI.traitName = (t) => (D.TRAITS[t] ? D.TRAITS[t].name : D.COMBOS[t] ? D.COMBOS[t].name : t);
  UI.traitVerb = (t) => (D.TRAITS[t] ? D.TRAITS[t].verb : D.COMBOS[t] ? D.COMBOS[t].verb : '');
  UI.icon = (id, size, title) => A.iconHTML(id, size || 20, title || '');
  UI.chip = function (t, o) {
    o = o || {};
    const combo = !!D.COMBOS[t];
    return `<span class="chip ${combo ? 'combo' : ''} ${o.cls || ''}" title="${UI.esc(UI.traitName(t) + ": " + UI.traitVerb(t))}">${UI.icon(t, o.size || 18)}<span>${UI.traitName(t)}</span></span>`;
  };
  UI.kidChips = function (k, o) {
    let h = k.traits.map((t) => UI.chip(t, o)).join('');
    const c = E.combo(k);
    if (c) h += UI.chip(c, Object.assign({}, o, { cls: 'combo' }));
    return h;
  };
  // 「○○の木」（名前がすでに「木」でおわるときは、そのまま）
  UI.treeName = function (k) { return /木$/.test(k.name) ? k.name : k.name + "의 나무"; };
  // 特徴と力を「アイコン 名前：できること」の行で
  UI.abilityLines = function (k) {
    const ts = k.traits.slice();
    const c = E.combo(k);
    if (c) ts.push(c);
    return ts.map((t) => `<div class="tl-ab">${UI.icon(t, 14)}<b>${UI.traitName(t)}</b>: ${UI.esc(UI.traitVerb(t))}</div>`).join('');
  };
  // 実の特徴が、どの親から来るか（植える前の予告・実の一覧で使う）
  UI.srcText = function (nameA, nameB, traits, kind) {
    const tn = (t) => UI.traitName(t);
    if (kind === 'self') return `${UI.esc(nameA)}의 특징을 그대로 이어받음`;
    if (kind === 'keep') return `${UI.esc(nameA)}의 특징을 그대로 이어받음 (유품)`;
    if (kind === 'elder') return `${UI.esc(nameA)}에게서 ${traits.map(tn).join(" · ")}`;
    if (traits.length < 2) return `두 부모 모두 ${tn(traits[0])} 특징을 물려줌`;
    return `${UI.esc(nameA)}에게서 ${tn(traits[0])}, ${UI.esc(nameB)}에게서 ${tn(traits[1])}`;
  };
  UI.fruitSrc = function (S, f) {
    const a = S.kids[f.a], b = f.b ? S.kids[f.b] : null;
    return UI.srcText(a ? a.name : '', b ? b.name : '', f.traits, f.kind === 'pair' ? 'pair' : f.kind);
  };
  UI.kidIcons = function (k, size) {
    let h = k.traits.map((t) => UI.icon(t, size || 18, UI.traitName(t))).join('');
    const c = E.combo(k);
    if (c) h += "<span class=\"plus\">=</span>" + UI.icon(c, size || 18, UI.traitName(c));
    return h;
  };

  // ---- 肖像 -------------------------------------------------------------------
  const pcache = {};
  UI.portrait = function (k, size, o) {
    const key = k.id + '@' + size + (o && o.sad ? 's' : '') + (k.looks.hue);
    if (!pcache[key]) pcache[key] = A.portraitURL(k, size, Object.assign({ bg: false }, o || {}));
    return `<img class="pt" src="${pcache[key]}" width="${size}" height="${size}" alt="${UI.esc(k.name)}">`;
  };
  UI.clearPortraits = function () { for (const k in pcache) delete pcache[k]; };
  // 木の小さな絵
  const tcache = {};
  UI.treePic = function (S, k, size) {
    const g = k.status === 'wild' ? A.treeGrowth(E.treeAge(S, k), true) : A.treeGrowth(S.gen - (k.plantedGen || 0), false);
    const key = k.id + '@' + size + '@' + g;
    if (!tcache[key]) {
      const c = A.mkCanvas(size * 2, size * 2);
      const ctx = c.getContext('2d');
      A.tree(ctx, k, size, size * 1.9, size / 105, { growth: g, still: true });
      tcache[key] = c.toDataURL();
    }
    return `<img class="pt" src="${tcache[key]}" width="${size}" height="${size}" alt="">`;
  };

  UI.where = function (S, k) {
    switch (k.status) {
      case 'home': return "언덕에서 출발을 기다리는 중";
      case 'exp': return "여행 중";
      case 'returned': return "여행에서 돌아옴";
      case 'hill': return k.ancient && !k.origin ? "언덕에 심은 옛 나무" : "언덕의 나무";
      case 'wild': return "황야의 나무 (" + E.cell(k.hex).t.name + ")";
      case 'spring': return "샘 바닥에 뿌리를 내림";
      case 'hill-home': return "언덕에 돌아옴";
      default: return '';
    }
  };

  // ---- 窓（モーダル）----------------------------------------------------------
  let modalStack = [];
  UI.modal = function (content, o) {
    o = o || {};
    const layer = UI.$('#modal');
    const back = UI.el('div', 'mback' + (o.dim === false ? ' nodim' : ''));
    const box = UI.el('div', 'mbox ' + (o.cls || ''));
    if (typeof content === 'string') box.innerHTML = content; else box.appendChild(content);
    back.appendChild(box);
    layer.appendChild(back);
    const m = {
      back, box,
      close() {
        if (m.closed) return;
        m.closed = true;
        back.classList.add('out');
        setTimeout(() => back.remove(), 160);
        modalStack = modalStack.filter((x) => x !== m);
        if (o.onClose) o.onClose();
      },
    };
    if (o.closable !== false) {
      back.addEventListener('click', (e) => { if (e.target === back) { KJ.AU.sfx('click'); m.close(); } });
    }
    modalStack.push(m);
    requestAnimationFrame(() => back.classList.add('in'));
    return m;
  };
  UI.anyModal = () => modalStack.length > 0;
  UI.topModal = () => modalStack[modalStack.length - 1];
  UI.closeAll = function () { for (const m of modalStack.slice()) m.close(); };

  // ---- ツールチップ ----------------------------------------------------------------
  UI.tip = function (x, y, html, o) {
    const tip = UI.$('#tip');
    if (!html) { tip.style.display = 'none'; return; }
    tip.innerHTML = html;
    tip.style.display = 'block';
    const w = tip.offsetWidth, h = tip.offsetHeight;
    let tx = x + 18, ty = y + 14;
    if (tx + w > 1270) tx = x - w - 14;
    if (ty + h > 712) ty = y - h - 10;
    if (o && o.above) ty = y - h - 16;
    tip.style.left = Math.max(6, tx) + 'px';
    tip.style.top = Math.max(6, ty) + 'px';
  };
  UI.hideTip = () => UI.tip(0, 0, null);

  // ---- 知らせ（上に出て消える）-------------------------------------------------
  UI.toast = function (html, o) {
    o = o || {};
    const box = UI.$('#toasts');
    const t = UI.el('div', 'toast ' + (o.cls || ''), html);
    box.appendChild(t);
    requestAnimationFrame(() => t.classList.add('in'));
    setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 400); }, o.ms || 3200);
    while (box.children.length > 4) box.firstChild.remove();
    return t;
  };

  // ---- 手引き（一度だけ出る小さな案内）------------------------------------------
  UI.hint = function (key, html, o) {
    const G = KJ.G;
    o = o || {};
    if (!G.S || G.S.flags['hint_' + key]) return null;
    UI.hintDone(null);
    const h = UI.el('div', 'hint ' + (o.cls || ''), '<div class="hint-body">' + html + '</div>');
    const ok = UI.btn("확인", 'small', () => UI.hintDone(key));
    h.appendChild(ok);
    h.style.left = (o.x || 640) + 'px';
    h.style.top = (o.y || 80) + 'px';
    if (o.w) h.style.width = o.w + 'px';
    if (o.arrow) h.classList.add('arrow-' + o.arrow);
    h.dataset.key = key;
    UI.$('#hints').appendChild(h);
    requestAnimationFrame(() => h.classList.add('in'));
    UI.curHint = key;
    return h;
  };
  UI.hintDone = function (key) {
    const G = KJ.G;
    const box = UI.$('#hints');
    if (!box) return;
    for (const h of Array.from(box.children)) {
      if (key === null || h.dataset.key === key) {
        if (key && G.S) G.S.flags['hint_' + key] = 1;
        h.remove();
      }
    }
    if (key && UI.curHint === key) UI.curHint = null;
  };
  UI.hintOpen = (key) => UI.curHint === key;

  // ---- 吹き出し（キャンバスに描く）---------------------------------------------
  const bubbles = [];
  UI.say = function (pos, text, o) {
    o = o || {};
    // 同じ相手の古い吹き出しは消す
    for (let i = bubbles.length - 1; i >= 0; i--) if (bubbles[i].key && bubbles[i].key === o.key) bubbles.splice(i, 1);
    bubbles.push({ pos, text, t: 0, life: o.life || Math.min(4.2, 1.6 + text.length * 0.07), key: o.key || null, col: o.col || null });
    while (bubbles.length > 3) bubbles.shift();
  };
  UI.clearBubbles = () => { bubbles.length = 0; };
  UI.drawBubbles = function (ctx, dt) {
    for (const b of bubbles) b.t += dt;
    for (let i = bubbles.length - 1; i >= 0; i--) if (bubbles[i].t > bubbles[i].life) bubbles.splice(i, 1);
    ctx.save();
    ctx.font = '13px "Malgun Gothic", "Noto Sans KR", "NanumGothic",sans-serif';
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    const placed = [];
    for (const b of bubbles) {
      const p = typeof b.pos === 'function' ? b.pos() : b.pos;
      if (!p) continue;
      const lines = wrap(ctx, b.text, 190);
      const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 18;
      const h = lines.length * 17 + 10;
      const a = b.t < 0.15 ? b.t / 0.15 : b.t > b.life - 0.3 ? (b.life - b.t) / 0.3 : 1;
      let x = U.clamp(p.x - w / 2, 4, 1276 - w), y = p.y - h - 14;
      // ほかのふきだしと重なるときは、上へずらす（しっぽは細い線でつなぐ）
      for (let it = 0; it < 4; it++) {
        const hit = placed.find((r) => x < r.x + r.w + 4 && x + w + 4 > r.x && y < r.y + r.h + 6 && y + h + 6 > r.y);
        if (!hit) break;
        y = hit.y - h - 8;
      }
      if (y < 4) y = 4;
      placed.push({ x, y, w, h });
      const lifted = y + h + 8 < p.y - 16;
      ctx.globalAlpha = U.clamp(a, 0, 1);
      ctx.fillStyle = b.col || 'rgba(255,252,242,0.97)';
      ctx.strokeStyle = 'rgba(110,80,50,0.55)'; ctx.lineWidth = 1.2;
      roundRect(ctx, x, y, w, h, 9); ctx.fill(); ctx.stroke();
      const tx = U.clamp(p.x, x + 12, x + w - 12);
      ctx.beginPath(); ctx.moveTo(tx - 6, y + h - 0.5); ctx.lineTo(tx, y + h + 8); ctx.lineTo(tx + 5, y + h - 0.5); ctx.closePath();
      ctx.fill(); ctx.beginPath(); ctx.moveTo(tx - 6, y + h); ctx.lineTo(tx, y + h + 8); ctx.lineTo(tx + 5, y + h); ctx.stroke();
      if (lifted) {
        ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(tx, y + h + 8); ctx.lineTo(p.x, p.y - 12); ctx.stroke(); ctx.setLineDash([]);
      }
      ctx.fillStyle = '#4a3624';
      lines.forEach((l, i) => ctx.fillText(l, x + 9, y + 6 + i * 17));
    }
    ctx.restore();
  };
  function wrap(ctx, text, maxW) {
    const out = [];
    for (const para of String(text).split('\n')) {
      let cur = '';
      for (const ch of para) {
        if (ctx.measureText(cur + ch).width > maxW && cur) {
          // 行頭に句読点が来ないように
          if (",.?!…」)".indexOf(ch) >= 0) { cur += ch; out.push(cur); cur = ''; continue; }
          out.push(cur); cur = ch;
        } else cur += ch;
      }
      if (cur) out.push(cur);
    }
    return out;
  }
  UI.wrap = wrap;
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  UI.roundRect = roundRect;

  // ---- 子の札 ---------------------------------------------------------------------
  UI.kidCard = function (S, k, o) {
    o = o || {};
    const c = UI.el('div', 'kcard ' + (o.cls || ''));
    const pic = (k.status === 'hill' || k.status === 'wild') && !o.asKid ? UI.treePic(S, k, o.size || 52) : UI.portrait(k, o.size || 52);
    c.innerHTML = `<div class="kpic">${pic}</div><div class="kinfo"><div class="kname">${UI.esc(k.name)}${o.sub ? '<span class="ksub">' + o.sub + '</span>' : ''}</div><div class="ktraits">${UI.kidIcons(k, 18)}</div>${o.extra || ''}</div>`;
    c.dataset.kid = k.id;
    if (o.onClick) { c.classList.add('click'); c.addEventListener('click', (e) => { e.stopPropagation(); KJ.AU.sfx('click'); o.onClick(k, e); }); }
    if (o.onHover) { c.addEventListener('mouseenter', () => o.onHover(k, true)); c.addEventListener('mouseleave', () => o.onHover(k, false)); }
    return c;
  };

  // 子のくわしい説明（家系の書・ほかからも使う）
  UI.kidDetailHTML = function (S, k) {
    const ps = k.parents.map((p) => S.kids[p]).filter(Boolean);
    const kidsOf = Object.values(S.kids).filter((x) => x.parents.indexOf(k.id) >= 0);
    const traitRows = k.traits.map((t) => {
      const src = E.traitSource(S, k, t).map((p) => S.kids[p].name);
      const from = k.keepOf ? S.kids[k.keepOf].name + "의 유품" : src.length ? src.join(" · ") + "에게서 물려받음" : '';
      return `<div class="trow">${UI.chip(t)}<span class="tverb">${UI.traitVerb(t)}</span>${from ? '<span class="tfrom">' + UI.esc(from) + '</span>' : ''}</div>`;
    }).join('');
    const c = E.combo(k);
    const comboRow = c ? `<div class="trow combo-row">${UI.chip(c)}<span class="tverb">${UI.traitVerb(c)}</span><span class="tfrom">두 특징이 합쳐진 능력</span></div>` : '';
    const looks = [];
    const L = k.looks;
    if (L.src && ps.length) {
      const nm = (id) => (S.kids[id] ? S.kids[id].name : '');
      if (L.src.flower) looks.push(A.flower(L.flower).name + " (" + nm(L.src.flower) + "에게서 물려받음)");
      if (L.src.leaf) looks.push(D.LEAF_NAMES[L.leaf] + " (" + nm(L.src.leaf) + "에게서 물려받음)");
      if (L.src.hue) looks.push("몸 빛깔 (" + nm(L.src.hue) + "와 닮음)");
    } else {
      looks.push(A.flower(L.flower).name, D.LEAF_NAMES[L.leaf]);
    }
    if (L.rare) looks.push("드문 무늬");
    const mem = k.mem.slice().reverse().map((m) => `<li><span class="mg">제${m.gen}세대</span>${UI.esc(m.text)}</li>`).join('');
    const pnames = ps.map((p) => `<a class="klink" data-kid="${p.id}">${UI.esc(p.name)}</a>`).join("와 ");
    const cnames = kidsOf.map((p) => `<a class="klink" data-kid="${p.id}">${UI.esc(p.name)}</a>`).join(" · ");
    return `
      <div class="kd-head">
        <div class="kd-pics">${UI.portrait(k, 96)}${(k.status === 'hill' || k.status === 'wild' || k.status === 'spring') ? UI.treePic(S, k, 96) : ''}</div>
        <div class="kd-title">
          <div class="kd-name">${UI.esc(k.name)}</div>
          <div class="kd-meta">${k.gen ? "제" + k.gen + "세대" : "옛"} · ${D.PERS[k.pers] ? D.PERS[k.pers].name : ''} · ${UI.where(S, k)}</div>
          ${pnames ? "<div class=\"kd-meta\">부모 나무: " + pnames + '</div>' : ''}
          ${cnames ? "<div class=\"kd-meta\">자녀: " + cnames + '</div>' : ''}
        </div>
      </div>
      <div class="kd-traits">${traitRows}${comboRow}</div>
      <div class="kd-looks">생김새: ${looks.map(UI.esc).join(", ")}</div>
      ${k.words ? "<div class=\"kd-words\">「" + UI.esc(k.words) + "」</div>" : ''}
      <ul class="kd-mem">${mem}</ul>`;
  };
  UI.showKid = function (S, k) {
    const box = UI.el('div', 'kdetail');
    box.innerHTML = UI.kidDetailHTML(S, k);
    const m = UI.modal(box, { cls: 'kid-modal' });
    const close = UI.btn("닫기", 'small', () => m.close());
    box.appendChild(close);
    box.addEventListener('click', (e) => {
      const a = e.target.closest('.klink');
      if (a) { m.close(); UI.showKid(S, S.kids[a.dataset.kid]); }
    });
    return m;
  };

  // =========================================================================
  //  家系の書
  // =========================================================================
  UI.book = function (S, tab, focusKid) {
    const box = UI.el('div', 'book');
    box.innerHTML = `<div class="book-tabs"></div><div class="book-body"></div>`;
    const tabs = [['kids', "아이와 나무"], ['tree', "가계도"], ['power', "능력과 황야"], ['tab', "비석에 새긴 말"], ['chron', "연대기"]];
    const tabBar = box.querySelector('.book-tabs'), body = box.querySelector('.book-body');
    const m = UI.modal(box, { cls: 'book-modal' });
    const close = UI.btn("닫기", 'small book-close', () => m.close());
    box.appendChild(close);
    let cur = tab || 'kids';
    function show(t, arg) {
      cur = t;
      tabBar.querySelectorAll('.btab').forEach((b) => b.classList.toggle('on', b.dataset.t === t));
      body.innerHTML = '';
      if (t === 'kids') kidsTab(arg);
      if (t === 'tree') treeTab();
      if (t === 'power') powerTab();
      if (t === 'tab') tabletTab();
      if (t === 'chron') chronTab();
    }
    for (const [id, name] of tabs) {
      const b = UI.el('button', 'btab', name); b.dataset.t = id; b.type = 'button';
      b.addEventListener('click', () => { KJ.AU.sfx('page'); show(id); });
      tabBar.appendChild(b);
    }
    function kidsTab(focus) {
      const wrapEl = UI.el('div', 'kids-wrap');
      const list = UI.el('div', 'kids-list');
      const detail = UI.el('div', 'kids-detail');
      wrapEl.appendChild(list); wrapEl.appendChild(detail);
      body.appendChild(wrapEl);
      const groups = [
        ["여행할 수 있는 아이", (k) => k.status === 'home' || k.status === 'returned' || k.status === 'exp' || k.status === 'hill-home'],
        ["언덕의 나무", (k) => k.status === 'hill'],
        ["황야의 나무", (k) => k.status === 'wild' || k.status === 'spring'],
      ];
      const all = Object.values(S.kids);
      let first = null;
      for (const [title, f] of groups) {
        const ks = all.filter(f).sort((a, b) => a.gen - b.gen);
        if (!ks.length) continue;
        list.appendChild(UI.el('div', 'kl-title', title + " (" + ks.length + ")"));
        const grid = UI.el('div', 'kl-grid');
        for (const k of ks) {
          const c = UI.kidCard(S, k, { size: 40, sub: k.gen ? "제" + k.gen + "세대" : '', onClick: (kk) => pick(kk) });
          grid.appendChild(c);
          if (!first) first = k;
        }
        list.appendChild(grid);
      }
      function pick(k) {
        list.querySelectorAll('.kcard').forEach((c) => c.classList.toggle('sel', c.dataset.kid === k.id));
        detail.innerHTML = UI.kidDetailHTML(S, k);
      }
      detail.addEventListener('click', (e) => { const a = e.target.closest('.klink'); if (a) pick(S.kids[a.dataset.kid]); });
      const f = focus ? S.kids[focus] : first;
      if (f) pick(f);
    }
    function treeTab() {
      const cv = A.mkCanvas(2, 2);
      cv.className = 'famcv';
      body.appendChild(cv);
      body.appendChild(UI.el('div', 'fam-note', "아이를 클릭하면 정보를 볼 수 있습니다. 선은 부모 나무와의 관계를 나타냅니다."));
      UI.drawFamily(S, cv, 1080, 520, (id) => show('kids', id));
    }
    function powerTab() {
      const known = UI.knownCombos(S);
      let h = '<div class="pw-grid">';
      for (const t of D.TRAIT_IDS) {
        const have = Object.values(S.kids).some((k) => k.traits.indexOf(t) >= 0);
        h += `<div class="pw ${have ? '' : 'unknown'}">${UI.icon(t, 30)}<div><b>${have ? D.TRAITS[t].name : "???"}</b><div class="pv">${have ? D.TRAITS[t].verb : "아직 일족에 없는 특징입니다. 옛 씨앗이 어딘가에 잠들어 있습니다."}</div></div></div>`;
      }
      h += "</div><div class=\"pw-sub\">조합 능력 (한 아이가 특징 두 가지를 갖추면 생깁니다)</div><div class=\"pw-grid\">";
      for (const c in D.COMBOS) {
        const C = D.COMBOS[c];
        const k = known[c];
        h += `<div class="pw combo ${k ? '' : 'unknown'}">${k ? UI.icon(c, 30) : "<span class=\"qq\">?</span>"}<div><b>${k ? C.name : "???"}</b><div class="pv">${k ? D.TRAITS[C.a].name + " + " + D.TRAITS[C.b].name + ": " + C.verb : "아직 모르는 능력입니다. 비석에 적혀 있을지도 모릅니다."}</div></div></div>`;
      }
      h += "</div><div class=\"pw-sub\">황야에서 찾은 것</div><div class=\"pw-grid\">";
      const BN = { cliff: "절벽", thorn: "가시덤불", chasm: "갈라진 틈", dark: "어두운 동굴", rift: "큰 협곡", shaft: "수직 동굴", dspring: "마른 샘", spring: "샘의 근원" };
      for (const b of S.blocks) {
        const need = E.BLOCK_NEED[b];
        const kn = D.TRAITS[need] || known[need];
        h += `<div class="pw">${UI.icon(kn ? need : 'seed', 26)}<div><b>${BN[b]}</b><div class="pv">${UI.esc(kn ? "필요한 능력: " + UI.traitName(need) : D.BLOCK_LINES[b])}</div></div></div>`;
      }
      if (!S.blocks.length) h += "<div class=\"pv\">아직 아무것도 찾지 못했습니다.</div>";
      h += '</div>';
      body.innerHTML = h;
    }
    function tabletTab() {
      let h = '<div class="tb-list">';
      for (let i = 1; i <= 9; i++) {
        const read = S.tablets.indexOf(i) >= 0;
        const T = D.TABLETS[i];
        h += `<div class="tb ${read ? '' : 'unread'}"><div class="tb-t">${read ? T.title : "아직 읽지 않은 비석"}</div>${read ? '<div class="tb-x">' + UI.esc(T.text).replace(/\n/g, '<br>') + '</div>' : ''}</div>`;
      }
      body.innerHTML = h + '</div>';
    }
    function chronTab() {
      let h = '<ol class="chron">';
      for (const c of S.chron) h += `<li><span class="mg">제${c.gen}세대</span>${UI.esc(c.text)}</li>`;
      body.innerHTML = h + '</ol>';
    }
    show(cur, focusKid);
    return m;
  };
  // 知っている掛け合わせ（生まれた・碑で読んだ）
  UI.BN = { cliff: "절벽", thorn: "가시덤불", chasm: "갈라진 틈", dark: "어두운 동굴", rift: "큰 협곡", shaft: "수직 동굴", dspring: "마른 샘", spring: "샘의 근원" };
  // 「○○を越えられる」の言いかえ（場所ごと）
  UI.BV = { cliff: "오를 수 있음", thorn: "헤쳐 갈 수 있음", chasm: "뛰어넘을 수 있음", dark: "밝혀서 지날 수 있음", rift: "건널 수 있음", shaft: "내려갈 수 있음", dspring: "열 수 있음", spring: "뿌리내릴 수 있음" };
  // 見つけたのに、丘で旅を待つ子では越えられない場所（植える・芽吹かせるときの目安）
  UI.wanted = function (S) {
    const ab = E.abilities(S, S.roster);
    const known = UI.knownCombos(S);
    const out = [];
    for (const b of S.blocks) {
      if (b === 'spring' || E.canHandle(S, b, ab)) continue;
      const need = E.BLOCK_NEED[b];
      out.push({ b, need, kn: !!(D.TRAITS[need] || known[need]) });
    }
    return out;
  };
  UI.wantStrip = function (S) {
    const w = UI.wanted(S);
    if (!w.length) return '';
    return `<div class="want" title="장소는 찾았지만 지금 언덕에서 기다리는 아이들로는 갈 수 없습니다. 그 능력을 가진 아이가 태어날 열매에는 「필요한 능력」 표시가 붙습니다."><span class="want-t">지금 기다리는 아이들로는 건널 수 없음</span>${w.map((x) => `<span class="gb cant" title="${UI.esc(x.kn ? UI.traitName(x.need) + " 특징을 가진 아이 필요" : "아직 건너는 법을 모름")}">${UI.icon(x.kn ? x.need : 'seed', 16)}${UI.BN[x.b]}${x.kn ? '<i>' + UI.traitName(x.need) + '</i>' : "<i>?</i>"}</span>`).join('')}</div>`;
  };
  // その実が「欲しい力」をもっているか
  UI.fruitWanted = function (S, f) {
    const w = UI.wanted(S).filter((x) => x.kn).map((x) => x.need);
    if (!w.length) return false;
    if (f.combo && w.indexOf(f.combo) >= 0) return true;
    return f.traits.some((t) => w.indexOf(t) >= 0);
  };
  UI.knownCombos = function (S) {
    const k = {};
    for (const c of S.combosSeen) k[c] = true;
    if (S.tablets.indexOf(1) >= 0) k.spring = true;
    if (S.tablets.indexOf(5) >= 0) k.vine = true;
    if (S.tablets.indexOf(6) >= 0) k.firefly = true;
    for (const id in S.kids) { const c = E.combo(S.kids[id]); if (c) k[c] = true; }
    return k;
  };

  // ---- 家系図 ---------------------------------------------------------------------
  UI.familyLayout = function (S, w, h) {
    const kids = Object.values(S.kids);
    const gens = {};
    for (const k of kids) { const g = k.ancient ? (k.origin ? 0 : -1) : k.gen; (gens[g] = gens[g] || []).push(k); }
    // いにしえの種の木は、植えられた世代の列に置く
    if (gens[-1]) {
      for (const k of gens[-1]) { const g = Math.max(1, (k.plantedGen || 1) - 1); (gens[g] = gens[g] || []).push(k); }
      delete gens[-1];
    }
    const keys = Object.keys(gens).map(Number).sort((a, b) => a - b);
    const pos = {};
    const rowH = Math.min(92, (h - 40) / Math.max(1, keys.length));
    keys.forEach((g, gi) => {
      const row = gens[g];
      // 親の位置の平均でならべる（線の交差を減らす）
      row.forEach((k) => {
        const px = k.parents.map((p) => pos[p] && pos[p].x).filter((x) => x !== undefined);
        k._bx = px.length ? px.reduce((a, b) => a + b, 0) / px.length : (k.origin ? w / 2 : 0);
      });
      row.sort((a, b) => a._bx - b._bx);
      const n = row.length;
      const gap = Math.min(110, (w - 80) / Math.max(1, n));
      const x0 = w / 2 - gap * (n - 1) / 2;
      row.forEach((k, i) => { pos[k.id] = { x: x0 + i * gap, y: 34 + gi * rowH + rowH * 0.62, k }; delete k._bx; });
    });
    return { pos, keys, rowH };
  };
  UI.drawFamily = function (S, cv, w, h, onPick) {
    const pr = Math.min(2, (root.devicePixelRatio || 1) * (KJ.G ? KJ.G.fit : 1));
    cv.width = w * pr; cv.height = h * pr; cv.style.width = w + 'px'; cv.style.height = h + 'px';
    const ctx = cv.getContext('2d');
    ctx.setTransform(pr, 0, 0, pr, 0, 0);
    const L = UI.familyLayout(S, w, h);
    const { pos, keys, rowH } = L;
    ctx.clearRect(0, 0, w, h);
    keys.forEach((g, gi) => {
      ctx.fillStyle = gi % 2 ? 'rgba(120,90,50,0.05)' : 'rgba(120,90,50,0.0)';
      ctx.fillRect(0, 34 + gi * rowH, w, rowH);
      ctx.fillStyle = 'rgba(90,65,40,0.6)'; ctx.font = '12px "Malgun Gothic", "Noto Sans KR", "NanumGothic",sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(g === 0 ? "옛" : "제" + g + "세대", 8, 34 + gi * rowH + 16);
    });
    ctx.lineWidth = 1.4;
    for (const id in pos) {
      const p = pos[id];
      for (const par of p.k.parents) {
        const q = pos[par]; if (!q) continue;
        ctx.strokeStyle = p.k.keepOf ? 'rgba(200,110,80,0.7)' : 'rgba(110,85,55,0.45)';
        ctx.setLineDash(p.k.keepOf ? [4, 3] : []);
        ctx.beginPath(); ctx.moveTo(q.x, q.y + 20); ctx.bezierCurveTo(q.x, q.y + rowH * 0.55, p.x, p.y - rowH * 0.65, p.x, p.y - 36); ctx.stroke();
      }
    }
    ctx.setLineDash([]);
    for (const id in pos) {
      const p = pos[id];
      const k = p.k;
      A.kid(ctx, k, p.x, p.y, 0.62, { still: true, shadow: true });
      ctx.font = '11px "Malgun Gothic", "Noto Sans KR", "NanumGothic",sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#4a3624';
      ctx.fillText(k.name, p.x, p.y + 14, 100);
      const mark = k.status === 'hill' ? 'tree' : k.status === 'wild' ? 'keep' : k.status === 'spring' ? 'spring' : null;
      if (mark) A.drawIcon(ctx, mark === 'keep' ? 'tree' : mark, p.x + 20, p.y - 6, 12);
      if (k.status === 'wild') { ctx.fillStyle = 'rgba(190,120,70,0.9)'; ctx.beginPath(); ctx.arc(p.x + 26, p.y - 12, 3, 0, TAU); ctx.fill(); }
    }
    if (onPick) {
      cv.onclick = (e) => {
        const r = cv.getBoundingClientRect();
        const sx = w / r.width;
        const x = (e.clientX - r.left) * sx, y = (e.clientY - r.top) * sx;
        let best = null, bd = 900;
        for (const id in pos) { const p = pos[id]; const d = (p.x - x) ** 2 + (p.y - 20 - y) ** 2; if (d < bd) { bd = d; best = id; } }
        if (best) { KJ.AU.sfx('click'); onPick(best); }
      };
    }
    return L;
  };
})(typeof window !== 'undefined' ? window : globalThis);
