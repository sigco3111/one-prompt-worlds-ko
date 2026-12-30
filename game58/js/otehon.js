/* ことばの お手本：見たやりとり・自分の できたこと・さっきの できごとを、文と絵で 手もとに置く。
   ここの しごとは「起きたことの記録を見せる」だけ。世界・ことば・めあての判定には、いっさい書きこまない。 */
(function () {
  'use strict';
  const A = window.Art, Wd = window.World, Gi = window.Giant, L = window.Lang, { clamp, lerp, E } = A;
  const O = {}, R = 2.5, PW = 146, PH = 70, CW = 128, CH = 50;
  const ORDER = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 'field'], TAG = { s1: '1장', s2: '2장', s3: '3장', s4: '4장', s5: '5장', s6: '6장', s7: '7장', field: '놀이 들판' };
  // 置き場所：基本は右上。右上に、話しかける相手になるもの（雲・鐘・月）がいる場面だけ左上へよける。 [側, 上端, 段の数]
  const POS = { s1: ['R', 56, 3], s2: ['R', 56, 3], s3: ['L', 61, 3], s4: ['R', 56, 2], s5: ['L', 61, 3], s6: ['R', 56, 3], s7: ['L', 61, 3], field: ['L', 158, 2] };
  // 右上に主役が来たら、あいている左へうつる（四章：がけの上に立ったとき／六章：岩山が まっすぐ立ったあと）
  const posNow = () => { const T = g.timers || {}; return g.scene === 's4' && T.arr ? ['L', 172, 2] : g.scene === 's6' && T.free ? ['L', 61, 3] : POS[g.scene]; };
  const WIDTH = 280, el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
  const FLOWER = '<svg class="fl" viewBox="0 0 20 20"><g fill="#e0705f"><circle cx="10" cy="4.6" r="3.6"/><circle cx="15.2" cy="8.4" r="3.6"/><circle cx="13.2" cy="14.6" r="3.6"/><circle cx="6.8" cy="14.6" r="3.6"/><circle cx="4.8" cy="8.4" r="3.6"/></g><circle cx="10" cy="10" r="3" fill="#ffd98a"/></svg>';
  let g, box, tab, S = {}, folded = false, shown = false, side = 'R', topY = 56, rows = 3, src = 'demo', view = {}, last = [], undone = false, base = null, rb = 0, cand = null, lastOwn = null, okd = {}, focusL = [], focusT = 0, slow = 0, goalS = '', backS = '', play = null, hand = false;

  // ---- 記録 ----
  const enc = s => `${s.sp}.${Wd.ATTRS.reduce((n, k, i) => n + (s.a[k] ? 1 << i : 0), 0)}.${s.size}.${s.base}.${s.mine ? 1 : 0}`;
  const dec = q => { const [sp, n, z, b, m] = String(q).split('.'); if (!Wd.SPECIES[sp]) return null; const a = {}; Wd.ATTRS.forEach((k, i) => (a[k] = !!(+n & (1 << i)))); return { sp, a, size: +z || 0, base: +b || 0, mine: m === '1' }; };
  O.enc = enc; O.dec = dec;
  O.fresh = () => ({ v: 1, n: 0, demo: [], mine: [] });
  /* ひとつの記録： i 通し番号／w だれが／t 文／s 場面／k act・look／n あてはまった数／m かわった数／c [前,後]…（言った瞬間の写し）／o めあてが進んだ */
  const good = q => q && typeof q.t === 'string' && q.t && q.t.split(' ').every(x => L.WORDS[x]) && Array.isArray(q.c) && q.c.length && q.c.every(p => Array.isArray(p) && p.every(z => dec(z)));
  const make = (who, tokens, sc, k, n, list) => ({ i: ++g.ex.n, w: who, t: tokens.join(' '), s: sc, k, n, m: list.filter(z => z.ch).length, c: list.slice(0, 8).map(z => [enc(z.b), enc(z.s)]) });
  // 見せたい順：かわったもの → 自分 → ほか → 山のひと
  const rank = z => (z.ch ? 0 : 10) + (z.s.sp === 'me' ? 0 : z.s.sp === 'giant' ? 5 : 1), tidy = list => list.map((z, i) => [z, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(z => z[0]);
  function addDemo(q) { const old = g.ex.demo.find(z => z.w === q.w && z.t === q.t && z.s === q.s); if (old) { if (!old.m && q.m) Object.assign(old, q, { i: old.i }); return false; } g.ex.demo.push(q); return true; }
  function addMine(q) {
    const M = g.ex.mine, k = M.findIndex(z => z.t === q.t && z.s === q.s); if (k >= 0) { if (M[k].o) return M[k]; q.i = M[k].i; M.splice(k, 1); } M.push(q);
    while (M.length > 48) { const f = [z => !z.o && z.k === 'look', z => !z.o, () => true].map(fn => M.findIndex(fn)).find(j => j >= 0); M.splice(f, 1); } return q;
  }
  // v1.0 の記録（できごとの一覧）しか無いとき：実際に見た・言ったものだけを、そこから写す
  const DEMO = { 'girl mur': 's1', 'kid gat ra tio': 's1', 'granny luk ra nu luk': 's2', 'farmer mur tio ra lil': 's3', 'kid hol ra io': 's4', 'kid hol ra tio': 's4', 'gardener yom ra lil': 's5', 'baker pin ra nu pin': 's5' };
  O.restore = d => {
    g = window.G; const x = d.ex; g.ex = O.fresh(); if (x && x.v === 1 && Array.isArray(x.demo) && Array.isArray(x.mine)) { g.ex.demo = x.demo.filter(good); g.ex.mine = x.mine.filter(good); g.ex.n = Math.max(+x.n || 0, 0, ...g.ex.demo.concat(g.ex.mine).map(q => +q.i || 0)); return; }
    (Array.isArray(d.log) ? d.log : []).forEach(q => { try {
      if (!q || !q.tokens || !q.pics || !q.pics.length || (q.kind !== 'act' && q.kind !== 'look')) return; const list = tidy(q.pics.map(p => ({ b: p.b || p.s, s: p.s, ch: !!p.ch }))), sc = q.who === 'me' ? null : DEMO[q.who + ' ' + q.tokens.join(' ')] || null, r = make(q.who, q.tokens, sc, q.kind, q.n || list.length, list); if (!good(r)) return;
      if (q.who !== 'me') addDemo(r); else if (r.k === 'look' || r.m) addMine(r);
    } catch (e) { /* 読めない古い記録は とばす */ } });
  };

  // 話しはじめる直前（道のようすを覚えておき、あとで「この文で進めた」と分かるようにする）
  const road = () => (/^s[1-4]$/.test(g.scene) && g.ent('me') ? Wd.reach(g.w) : 0);
  O.before = () => { rb = road(); rebase(); };
  const rebase = () => { base = {}; g.w.ents.forEach(e => (base[e.id] = enc(Wd.snap(e)))); };
  O.record = (entry, r) => {
    const who = entry.who, k = entry.kind, live = g.control && last.length; let list = [];
    if (k === 'act') list = (r.done || []).map(d => ({ id: d.e.id, b: d.c.before, s: d.c.after, ch: d.c.changed, cant: d.c.cant })); else if (k === 'look' || k === 'noPred') list = (r.snaps || []).map(s => ({ b: s, s, ch: false }));
    list = tidy(list); const n = list.length, m = list.filter(z => z.ch).length, ev = { w: who, t: entry.tokens.slice(), k, n, m, list: list.map(z => ({ b: enc(z.b), s: enc(z.s), ch: z.ch })), cant: !m && list.some(z => z.cant), miss: missOf(k, r), s: g.scene };
    if (live && who !== 'me') silent(list.map(z => z.id)); rebase();
    if (who === 'me') {
      last = [ev]; undone = false; if (n && (k === 'look' || (k === 'act' && m))) { const q = addMine(make(who, entry.tokens, g.scene, k, n, list)); if (k === 'act') { lastOwn = q.i; if (road() > rb + 40) cand = { i: q.i, x: rb }; } flash('mine'); }
    } else {
      if (n && (k === 'look' || k === 'act') && addDemo(make(who, entry.tokens, g.scene, k, n, list))) view.demo = null; if (live && m) chain(ev);
    }
    draw();
  };
  function missOf(k, r) { if (k !== 'none') return null; const i = r.near.findIndex(q => !q.length); if (i < 0) return ''; const c = r.parse.np[i]; return (c.neg ? '누 ' : '') + Object.values(L.WORDS).find(q => q.attr === c.attr).kana; }
  function chain(ev) { last.push(ev); if (last.length > 4) last.splice(1, last.length - 4); }
  // だれも話していないのに変わったもの（雨で水がもどる、など）も、別のできごととして残す
  function silent(skip) {
    if (!base || !last.length || undone) return false; const list = []; g.w.ents.forEach(e => {
      const b = base[e.id], s = enc(Wd.snap(e)); if (!b || b === s || (skip && skip.includes(e.id))) return; const p = dec(b), q = dec(s); if (e.id === 'me' || (A.P[e.sp].person && p.size === q.size && p.mine === q.mine && Wd.ATTRS.every(k => k === 'living' || p.a[k] === q.a[k]))) return; list.push({ b, s, ch: true });
    }); if (!list.length) return false;
    const by = g.scene === 's3' && list.some(z => z.b.startsWith('river')) ? ['cloud', '비 때문에'] : /^s[67]$/.test(g.scene) ? ['giant', '되돌렸다'] : [null, '저절로']; chain({ w: by[0], say: by[1], t: [], k: 'act', n: list.length, m: list.length, list, s: g.scene }); return true;
  }
  O.undone = () => { rebase(); if (last.length) { undone = true; cand = null; draw(); } };
  O.focus = list => { focusL = list || []; focusT = g.t + 1.2; };
  function star(i) { const q = g.ex.mine.find(z => z.i === i); if (q && !q.o) { q.o = 1; g.save(); draw(); } }

  // ---- 何を見せるか ----
  const known = q => q.t.split(' ').every(x => g.known.includes(x)), so = s => ORDER.indexOf(s);
  const demos = () => { const D = g.ex.demo.filter(known); return D.filter(q => q.s === g.scene).concat(D.filter(q => q.s !== g.scene).sort((a, b) => so(b.s) - so(a.s) || a.i - b.i)); };
  const mines = () => { const M = g.ex.mine.filter(known).sort((a, b) => b.i - a.i), c = q => q.s === g.scene, a = q => q.k === 'act'; return [q => c(q) && q.o, q => c(q) && !q.o && a(q), q => c(q) && !a(q), q => !c(q) && q.o, q => !c(q) && !q.o && a(q), q => !c(q) && !a(q)].reduce((o, f) => o.concat(M.filter(f)), []).slice(0, 16); };
  // はじめに開くお手本：この場面で最後に話した人の、最初の「かわった」文（なければ最後のひとこと）
  function firstDemo(D) { const c = D.filter(q => q.s === g.scene); if (!c.length) return D[0]; const w = c[c.length - 1].w; return c.find(q => q.w === w && q.k === 'act') || c[c.length - 1]; }
  const listOf = k => (k === 'demo' ? demos() : mines());
  function pick(k, list) { let q = list.find(z => z.i === view[k]); if (!q) { q = k === 'demo' ? firstDemo(list) : list[0]; view[k] = q ? q.i : null; } return q; }
  O.lists = () => ({ demo: demos(), mine: mines(), last, view, undone }); // 検証用

  // ---- 絵 ----
  const ctxOf = (c, w, h) => { if (c.width !== w * R) { c.width = w * R; c.height = h * R; } const x = c.getContext('2d'); x.setTransform(R, 0, 0, R, 0, 0); x.clearRect(0, 0, w, h); return x; };
  let dk = null;
  function shade(c, x, y, w, h, a, lights) { // 夜の絵：明かりのまわりだけ抜く
    dk = dk || document.createElement('canvas'); dk.width = w * R; dk.height = h * R; const d = dk.getContext('2d'); d.scale(R, R); d.fillStyle = `rgba(15,17,54,${a})`; d.fillRect(0, 0, w, h); d.globalCompositeOperation = 'destination-out';
    lights.forEach(([lx, ly, r, k]) => { const q = d.createRadialGradient(lx - x, ly - y, 1, lx - x, ly - y, r); q.addColorStop(0, `rgba(0,0,0,${k})`); q.addColorStop(0.55, `rgba(0,0,0,${0.8 * k})`); q.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = q; d.fillRect(0, 0, w, h); }); c.drawImage(dk, x, y, w, h);
  }
  const mixS = (b, s, q) => { const vb = A.visOf(b), vs = A.visOf(s), v = {}; Object.keys(vs).forEach(k => (v[k] = lerp(vb[k], vs[k], q))); return { sp: s.sp, v, k: lerp(A.scaleOf(b), A.scaleOf(s), q), snap: q < 0.5 ? b : s }; };
  const fitOf = (p, w, h) => { const B = A.P[p.b.sp].bb, k = Math.max(1, A.scaleOf(p.b), A.scaleOf(p.s)); return Math.min(w * 1.04 / (Math.max(B[2] + 12, 84) * k), h * 0.56 / (Math.max(B[3], 80) * k)); };
  /* 小さな舞台をひとつ描く。st … mixS の並び、owner … もらい手のすがた（イオのとき、となりに立つ） */
  function stage(c, st, fits, x, y, w, h, o) {
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, 8); c.clip(); const night = o.night, G = c.createLinearGradient(0, y, 0, y + h); G.addColorStop(0, night ? '#7f86b8' : '#bcdbe2'); G.addColorStop(0.8, night ? '#a9a8c6' : '#eef0da'); c.fillStyle = G; c.fillRect(x, y, w, h);
    c.fillStyle = night ? '#7d8f78' : '#a9bd7d'; c.beginPath(); c.ellipse(x + w / 2, y + h * 1.06, w * 0.86, h * 0.27, 0, 0, 7); c.fill();
    const own = o.owner && st.some(p => p.v.mine > 0.5) && !st.some(p => p.sp === o.owner), n = st.length + (own ? 0.62 : 0), sl = w / n, lights = [], gy = y + h * 0.9;
    if (own) { const k = Math.min(sl * 0.5 / 46, h * 0.42 / 80); c.save(); c.translate(x + sl * 0.34, gy); c.scale(k, k); A.draw(c, o.owner, A.visOf(Wd.snap(Wd.make('q', o.owner, 0, 0))), 1, { noFx: true }); c.restore(); }
    st.forEach((p, i) => {
      const cx = x + sl * (i + 0.5 + (own ? 0.62 : 0)); if (p.sp === 'giant') { Gi.thumb(c, p.snap, x + sl * (i + (own ? 0.62 : 0)), y + h * (0.04 - 0.2 * p.v.sky), sl, h, 1); if (p.v.light > 0.4) lights.push([cx, y + h / 2, h, p.v.light]); return; }
      const B = A.P[p.sp].bb, z = Math.min(fits[i], own ? sl / (B[2] + 10) : 9) * p.k, by = lerp(gy + (o.hand ? 3 : 0), y + h * (o.hand ? 0.86 : 0.6), p.v.sky), off = B[1] + B[3] > 4 ? -(B[1] + B[3]) * z : 0; c.fillStyle = `rgba(40,36,60,${0.26 - 0.12 * p.v.sky})`; E(c, cx, gy, Math.min(B[2] * z * 0.44, sl * 0.44), 2.2); c.fill();
      c.save(); c.translate(cx - (B[0] + B[2] / 2) * z, by + off); c.scale(z, z); A.draw(c, p.sp, p.v, o.t || 1.3, { ground: p.v.sky > 0.5 ? (gy - by) / z : 0, flood: 1, mineCol: g.SPK[o.owner] || '#d8574a' }); c.restore();
      if (p.v.sound > 0.05) (st.length > 1 ? [[-0.2, 0.06, 0]] : [[-0.32, 0.2, 0], [0.26, 0.1, 1]]).forEach(([nx, ny, two]) => { const px = Math.max(x + 6, cx + sl * nx), py = y + h * (ny + 0.14) + Math.sin((o.t || 1.3) * 5 + nx * 9) * 1.5; [['#fff8e6', 0.62], ['#b3482f', 0.5]].forEach(([col, z]) => { if (z > 0.6) { c.save(); c.globalAlpha = 0.85 * p.v.sound; c.fillStyle = col; E(c, px + 2, py - 5, 9, 10); c.fill(); c.restore(); } else A.note(c, px, py, z, p.v.sound, col, !!two); }); });
      if (p.v.light > 0.02) lights.push([cx, by + off + (B[1] + B[3] / 2) * z, Math.max(B[2], B[3]) * z * 0.95 + 9, p.v.light]);
      if (o.hand) { const a = 0.25; c.save(); c.translate(cx, y + 7 + (o.poke || 0)); c.scale(a, a); Gi.hand(c, hero(), { side: i % 2 ? -1 : 1, curl: 1, point: 1, press: 0 }); c.restore(); }
    });
    if (night) shade(c, x, y, w, h, 0.5, lights); c.restore();
  }
  let hr = null; const hero = () => { if (!hr) { hr = Gi.make(); hr.vis = A.visOf(Wd.snap(Wd.make('g', 'giant', 0, 0))); } return hr; };
  const say = (c, s, x, y, px, col, al) => { c.font = `${px}px ${g.FONT}`; c.fillStyle = col || '#6d5046'; c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
  const more = (c, n, x, y) => { c.font = `11px ${g.FONT}`; const s = `외 ${n}`, w = c.measureText(s).width + 8; c.fillStyle = 'rgba(255,248,230,.92)'; c.beginPath(); c.roundRect(x - w, y, w, 14, 7); c.fill(); say(c, s, x - w / 2, y + 7.5, 11, '#7a5240', 'center'); };
  // できごと一つの絵。q … 後ろの絵の進みぐあい（1で完成。見なおしのとき 0→1）
  function paint(cv, ev, W, H, q, t) {
    const c = ctxOf(cv, W, H); q = q === undefined ? 1 : q; const all = ev.list.map(z => ({ b: dec(z.b), s: dec(z.s), ch: z.ch })).filter(z => z.b && z.s), night = ev.s === 's2' || all.some(z => z.b.a.light !== z.s.a.light);
    if (ev.k === 'look' || ev.k === 'noPred') { const use = all.slice(0, W > 140 ? 4 : 3), st = use.map(z => mixS(z.b, z.s, 1)), sl = W / use.length; stage(c, st, use.map(z => fitOf(z, Math.min(sl, W * 0.6), H * 0.8)), 0, 0, W, H, { night: ev.s === 's2', hand: true, t, poke: q < 1 ? -5 * Math.abs(Math.sin(q * 9.4)) : 0 }); if (ev.n > use.length) more(c, ev.n - use.length, W - 3, 3); return; }
    if (ev.k !== 'act') { // 通じなかったとき：山のひとの顔と、ひとこと
      c.fillStyle = '#efe3c4'; c.beginPath(); c.roundRect(0, 0, W, H, 8); c.fill(); Gi.thumb(c, dec(enc(Wd.snap(Wd.make('g', 'giant', 0, 0)))), -3, 4, 50, H - 8, 1); const T = ev.k === 'none' ? (ev.miss ? ['？', `《${ev.miss}》가`, '없어 보인다'] : ['？', '모두에 맞는', '것이 없다']) : ev.k === 'twice' ? ['＠', '말이', '엉켰다'] : ['…', '이어질 말을', '기다린다']; say(c, T[0], 46, 14, 18, '#a5725a'); say(c, T[1], 52, H * 0.52, 12.5); say(c, T[2], 52, H * 0.52 + 17, 12.5); return;
    }
    const ch = all.filter(z => z.ch), use = (ch.length ? ch : all).slice(0, 3), bw = (W - 15) / 2, fits = use.map(z => fitOf(z, bw / use.length * (use.length > 1 ? 1.25 : 1), H)), o = { night, owner: ev.w && A.P[ev.w] ? ev.w : 'me', t };
    stage(c, use.map(z => mixS(z.b, z.s, 0)), fits, 0, 0, bw, H, o); stage(c, use.map(z => mixS(z.b, z.s, q)), fits, bw + 15, 0, bw, H, o); if (ch.length && W !== PW) { c.fillStyle = '#c0764c'; c.beginPath(); c.moveTo(bw + 4, H / 2 - 7); c.lineTo(bw + 12, H / 2); c.lineTo(bw + 4, H / 2 + 7); c.closePath(); c.fill(); } else if (!ch.length) say(c, '＝', bw + 7.5, H / 2, 14, '#a5806a', 'center');
    const rest = (ch.length || ev.n) - use.length; if (rest > 0) more(c, rest, W - 3, 3);
  }
  O.paint = paint;
  function face(cv, w) { const c = ctxOf(cv, 24, 28); if (!w) { say(c, '…', 12, 14, 18, '#8a6a58', 'center'); return; } if (w === 'giant' || !A.P[w] || !A.P[w].person) { A.thumb(c, Wd.snap(Wd.make('q', w, 0, 0)), 0, 0, 24, 28, 1, { noFx: true }); return; } c.translate(12, 27); c.scale(0.31, 0.31); A.draw(c, w, A.visOf(Wd.snap(Wd.make('q', w, 0, 0))), 1, { noFx: true }); }

  // ---- 画面 ----
  const evOf = q => ({ w: q.w, t: q.t.split(' '), k: q.k, n: q.n, m: q.m, s: q.s, list: q.c.map(p => ({ b: p[0], s: p[1], ch: p[0] !== p[1] })) });
  const words = (box, t) => { box.innerHTML = ''; box.className = 'tx' + (t.length > 5 ? ' sm' : ''); t.forEach(id => box.appendChild(el('span', '', L.WORDS[id].kana))); };
  function slot(k, name) {
    const s = el('div', 'os'), bar = el('div', 'ob'), card = el('div', 'oc'), w = el('button', 'ow'), p = el('button', 'op'), cv = el('canvas'), f = el('canvas', 'of'), tx = el('div', 'tx'), put = el('b', 'pu', '늘어놓기'); s.dataset.k = k;
    const nm = el('b', 'nm', name), tag = el('span', 'tg'), pg = el('span', 'pg'), a = el('button', '', '‹'), num = el('em', '', ''), z = el('button', '', '›'); pg.append(a, num, z); bar.append(nm, tag, pg); const ft = el('div', 'ft'); ft.append(f, put); w.append(tx, ft); p.append(cv, el('i', 'rp', '')); card.append(w, p); s.append(bar, card); box.appendChild(s);
    const q = S[k] = { s, bar, card, w, p, cv, f, tx, put, nm, tag, pg, a, z, num, ev: null, id: null }; a.title = '앞의 예'; z.title = '다음 예'; p.title = '다시 보기'; w.title = '이 문장 늘어놓기(불지 않음)';
    a.onclick = () => page(k, -1); z.onclick = () => page(k, 1); p.onclick = () => replay(q, cv, PW, PH, q.ev); w.onclick = () => { if (!q.ev || !q.ev.t.length) return; Sound.init(); if (q.back) UI.back(); else UI.place(q.ev.t, q.key); }; return q;
  }
  const kindOf = k => (k === 'demo' && rows < 3 ? src : k);
  function page(k, d) { const kk = kindOf(k), L0 = listOf(kk), i = L0.findIndex(q => q.i === S[k].cur), n = L0[(i + d + L0.length) % L0.length]; if (!n) return; view[kk] = n.i; if (kk === 'mine') hand = true; Sound.init(); Sound.play('page'); stop(); draw(); }
  function flash(k) { const q = S[k === 'mine' && rows < 3 ? 'demo' : k]; if (!q) return; const t = k === 'mine' && rows < 3 ? q.tabs[1] : q.pg; t.classList.remove('add'); void t.offsetWidth; t.classList.add('add'); }
  O.init = G => {
    g = G; if (!g.ex) g.ex = O.fresh(); box = document.querySelector('#oth'); tab = document.querySelector('#othTab'); slot('demo', '본보기'); slot('mine', '해낸 것'); slot('last', '방금');
    const D = S.demo, x = el('button', 'fo', '접기'); x.title = '본보기 접기(O)'; x.onclick = () => O.fold(true); D.bar.appendChild(x); D.tabs = ['본보기', '해낸 것'].map((n, i) => { const b = el('button', 'sw', n); b.onclick = () => { src = i ? 'mine' : 'demo'; Sound.init(); Sound.play('pick'); stop(); draw(); }; D.bar.insertBefore(b, D.tag); return b; });
    const C = S.last; C.pg.remove(); C.pin = el('span', 'pin'); C.bar.appendChild(C.pin); C.two = el('div', 'ot'); C.s.appendChild(C.two); O.back = el('button', 'beh off'); O.back.title = '본보기를 접고 뒤를 본다'; O.back.onclick = () => O.fold(true); box.appendChild(O.back); tab.onclick = () => O.fold(false);
  };
  O.scene = id => { const p = POS[id]; last = []; undone = false; cand = null; lastOwn = null; okd = {}; base = null; focusL = []; view.mine = null; view.demo = null; hand = false; src = 'demo'; stop(); if (O.sc !== id) folded = false; O.sc = id; if (p) place(p); shown = false; apply(); };
  function place(p) { side = p[0]; topY = p[1]; rows = p[2]; box.classList.toggle('two', rows < 3); [box, tab].forEach(e => { e.style.top = topY + 'px'; e.classList.toggle('L', side === 'L'); }); const r = document.getElementById('root'); r.classList.toggle('othR', side === 'R'); r.classList.toggle('othL', side === 'L'); r.classList.toggle('bird', g.scene === 's5' || g.scene === 's7'); }
  O.fold = f => { folded = f; Sound.init(); Sound.play('page'); stop(); apply(); if (!f) draw(); };
  O.toggle = () => { if (shown) O.fold(!folded); };
  function apply() { box.classList.toggle('off', !shown || folded); tab.classList.toggle('off', !shown || !folded); }
  // パネルが舞台のどこを占めているか（ふきだしが、よけるために使う）
  O.rect = () => (shown && !folded ? [side === 'R' ? 1280 - 8 - WIDTH : 2, topY, WIDTH, box.offsetHeight] : null);
  O.avoid = (x, y, w, h) => { const r = O.rect(); if (!r || x + w <= r[0] || x >= r[0] + r[2] || y + h <= r[1] || y >= r[1] + r[3]) return [x, y]; const d = r[1] + r[3] - y; return d <= 22 ? [x, y + d + 1] : [side === 'R' ? r[0] - w - 8 : r[0] + r[2] + 8, y]; };

  function fill(q, ev, key) { q.ev = ev; q.key = key; q.tx.className = 'tx'; words(q.tx, ev.t); face(q.f, ev.w); q.p.classList.toggle('mid', ev.k === 'act' && ev.m > 0); paint(q.cv, ev, PW, PH); }
  const NOTHING = { demo: '이 장면의 본보기는 아직 없다.', mine: '말해서 무언가 바뀌면 여기에 남는다.' };
  function draw() {
    if (!g || !box || !g.w) return; const two = rows < 3; S.demo.tabs.forEach((b, i) => { b.style.display = two ? '' : 'none'; b.classList.toggle('on', (src === 'mine') === !!i); }); S.demo.nm.style.display = two ? 'none' : ''; const pl = UI.placed();
    const same = z => last.length && z.s === g.scene && z.t === last[0].t.join(' ');
    ['demo', 'mine'].forEach(k => {
      const q = S[k], kk = kindOf(k), list = listOf(kk); let it = pick(kk, list); if (k === 'mine' && it && !hand && same(it)) it = list.find(z => !same(z)) || it; q.cur = it && it.i; // 「さっき」と同じ文なら、つぎの候補を見せる（自分でめくったあとは動かさない）
      q.s.style.display = k === 'mine' && (two || !list.length || (list.length === 1 && last.length === 1 && it.s === g.scene && it.t === last[0].t.join(' '))) ? 'none' : ''; q.card.classList.toggle('no', !it); if (!it) { q.ev = null; q.sig = ''; q.tx.textContent = NOTHING[kk]; q.tx.className = 'tx msg'; q.pg.style.visibility = 'hidden'; q.tag.innerHTML = ''; return; }
      q.pg.style.visibility = list.length > 1 ? '' : 'hidden'; q.num.textContent = `${list.indexOf(it) + 1}／${list.length}`; q.tag.innerHTML = (it.o ? FLOWER : '') + (it.s === g.scene ? '' : TAG[it.s] || '이전'); q.tag.title = it.o ? '이 문장으로 목표가 나아갔다' : '';
      const sig = kk + it.i + it.t + it.c.join(); if (q.sig !== sig) { q.sig = sig; fill(q, evOf(it), kk + it.i); } q.back = pl.back && pl.key === q.key; q.put.textContent = q.back ? '원래 문장으로' : '늘어놓기'; q.w.classList.toggle('bk', !!q.back);
    });
    drawLast(pl);
  }
  const tsu = n => n + (n < 10 ? '개' : '개');
  const count = ev => (ev.k === 'look' || ev.k === 'noPred' ? `${tsu(ev.n)} 가리켰다` : ev.k !== 'act' ? '바뀌지 않았다' : ev.m ? `${tsu(ev.m)} 바뀌었다` + (ev.n > ev.m ? `（${tsu(ev.n - ev.m)} 그대로）` : '') : ev.cant ? '움직일 수 없는 모양' : '이미 그렇게 되어 있다');
  function drawLast(pl) {
    const q = S.last; q.s.style.display = last.length ? '' : 'none'; if (!last.length) return; const ev = last[0], ch = last.length > 1; q.tag.textContent = undone ? '「되돌리기」로 되돌렸다' : ch ? '이어서 일어난 일' : count(ev); q.s.classList.toggle('ud', undone); q.pin.innerHTML = goalS ? `<u></u>${goalS}` : ''; q.pin.className = 'pin' + (/けた|きた/.test(goalS) ? ' ok' : ''); q.pin.title = '지금 목표'; q.card.style.display = ch ? 'none' : ''; q.two.style.display = ch ? '' : 'none';
    if (!ch) { if (q.ev !== ev) fill(q, ev, 'last'); q.back = pl.back && pl.key === 'last'; q.put.textContent = q.back ? '원래 문장으로' : '늘어놓기'; q.w.classList.toggle('bk', !!q.back); return; }
    const sig = last.map(e => e.w + e.t + e.list.map(z => z.s)).join('|'); if (q.tsig === sig) return; q.tsig = sig; q.two.innerHTML = ''; [last[0], last[last.length - 1]].forEach((e, i) => { const b = el('button', 'oh'), h = el('div', 'hh'), f = el('canvas', 'of'), cv = el('canvas'), t = el('span', '', e.t.length ? e.t.map(id => L.WORDS[id].kana).join(' ') : e.say); h.append(el('b', '', i ? '②' : '①'), f, t); b.append(h, cv); b.title = '다시 보기'; b.onclick = () => replay({ tx: t, ev: e, half: true }, cv, CW, CH, e); q.two.appendChild(b); face(f, e.w); paint(cv, e, CW, CH); });
  }
  O.refresh = () => { if (shown) draw(); };

  // ---- その場で見なおす（パネルの中だけ。舞台は動かない） ----
  function stop() { if (!play) return; const p = play; play = null; cancelAnimationFrame(p.raf); [...p.q.tx.children].forEach(e => e.classList.remove('now')); if (p.q.half) p.q.tx.classList.remove('now'); paint(p.cv, p.ev, p.W, p.H); }
  function replay(q, cv, W, H, ev) {
    if (!ev) return; const again = play && play.cv === cv; stop(); if (again) return; Sound.init(); const t0 = performance.now(), D = 330, n = ev.t.length; play = { q, cv, W, H, ev, raf: 0, i: -1 }; const me = play;
    const f = now => { if (play !== me) return; const t = now - t0, i = Math.min(n, Math.floor(t / D)); if (i !== me.i) { me.i = i; if (q.half) q.tx.classList.toggle('now', i < n); else [...q.tx.children].forEach((e, k) => e.classList.toggle('now', k === i)); if (i < n && !g.speaking) Sound.voice(ev.t[i], ev.w || 'me', 0.29, { v: 0.6, x: side === 'R' ? 1100 : 180 }); } const u = (t - n * D - 120) / 700; paint(cv, ev, W, H, clamp(u, 0, 1), 1.3 + t / 1000); if (u > 2.2) { stop(); return; } me.raf = requestAnimationFrame(f); }; me.raf = requestAnimationFrame(f);
  }
  O.replaying = () => !!play;

  // ---- 毎コマ ----
  const over = (e, r) => { if (!e || e.ghost || e.sp === 'giant' || !g.w.ents.includes(e)) return 0; const m = g.midOf(e), z = g.zf(e) * e.scl, B = A.P[e.sp].bb, w = Math.min(B[2], 330) * z, h = Math.min(B[3], 240) * z, ix = Math.min(m[0] + w / 2, r[0] + r[2]) - Math.max(m[0] - w / 2, r[0]), iy = Math.min(m[1] + h / 2, r[1] + r[3]) - Math.max(m[1] - h / 2, r[1]); return ix > 0 && iy > 0 ? ix * iy / (w * h) : 0; };
  function goalNow() { const T = g.timers || {}; if (g.scene === 'field' || !g.sc || g.title) return ''; if (T.arr) return '해냈다'; const gr = g.ent('granny'); if (g.wishes && g.wishes.length) return `${g.wishes.filter(q => q.ok).length}／${g.wishes.length}`; if (/^s[1-4]$/.test(g.scene)) return (Wd.reach(g.w) >= 1200 || (g.scene === 's1' && !T.a && Wd.reach(g.w) > 575)) && !(gr && !gr.a.stone && Wd.lit(g.w, gr.x, gr.y - 20, -10)) ? '열렸다' : '아직'; if (g.scene === 's6') return Wd.peakFree(g.w) ? '해냈다' : '아직'; return '아직'; }
  O.tick = () => {
    if (!g || !g.w || !box) return; if (g.ending && lastOwn && !okd.end) { okd.end = 1; star(lastOwn); } const vis = !g.title && g.control && !g.ending && !!POS[g.scene]; if (vis !== shown) { shown = vis; if (vis) { goalS = goalNow(); draw(); } else stop(); apply(); } if (!vis) return; const ps = posNow(); if (ps[0] !== side || ps[1] !== topY) { place(ps); draw(); }
    const r = O.rect(), me = g.ent('me'); let thin = false; if (r && (g.speaking || g.t < focusT)) thin = focusL.concat(g.halos.map(h => h.e), g.speaking && g.bubble ? [g.ent(g.bubble.who)] : []).some(e => over(e, r) > 0.12); if (r && !thin && me && me.walking) thin = over(me, r) > 0.12; if (box.classList.contains('thin') !== thin) box.classList.toggle('thin', thin);
    if (cand && !g.speaking && me && me.x > cand.x + 70) { const i = cand.i; cand = null; star(i); }
    if (g.wishes) g.wishes.forEach(q => { const k = q.id + (g.scene === 'field' ? q.by + q.pic.sp : ''); if (q.ok && !okd[k] && lastOwn && !undone) star(lastOwn); okd[k] = !!q.ok; }); if (g.scene === 's6' && g.timers.free && !okd.free) { okd.free = 1; if (lastOwn) star(lastOwn); }
    if (g.t < slow && slow - g.t < 1) return; slow = g.t + 0.2; let ch = false; if (!g.speaking && !g.busy && silent()) { rebase(); ch = true; } const s = goalNow(); if (s !== goalS) { goalS = s; ch = true; } if (ch) draw();
    // パネルのかげに かくれたものがあれば、ふちに小さく知らせる
    const hid = r && !g.speaking ? g.w.ents.filter(e => !Wd.SPECIES[e.sp].fixed && over(e, r) > 0.55).slice(0, 4) : [], bs = hid.map(e => e.id).join(); if (bs !== backS) { backS = bs; O.back.innerHTML = ''; O.back.classList.toggle('off', !bs); if (bs) { O.back.appendChild(el('span', '', '뒤에')); hid.forEach(e => { const cv = el('canvas'), c = ctxOf(cv, 34, 30); A.thumb(c, Wd.snap(e), 0, 0, 34, 30, 1.2, { noFx: true }); O.back.appendChild(cv); }); } }
  };
  window.Otehon = O;
})();
