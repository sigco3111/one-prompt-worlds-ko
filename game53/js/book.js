/* 夜光図譜 — 図譜。出会ったものだけ色がつき、まだのものは線画のまま待っている */
(function (root) {
  'use strict';
  const YZ = root.YZ = root.YZ || {};
  const U = YZ.U, TAU = U.TAU, K = YZ.KINDS;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

  /** 線画の版（色の三成分に線の種類が入っている）を、見える絵に直す */
  function inkToLine(cv) {
    const x = cv.getContext('2d', { willReadFrequently: true }), d = x.getImageData(0, 0, cv.width, cv.height), p = d.data;
    for (let i = 0; i < p.length; i += 4) { const a = p[i + 3] / 255; if (!a) continue; const l = Math.min(1, p[i] / 255 * .8 + p[i + 1] / 255 * .45), b = p[i + 2] / 255; p[i] = 10 + l * 140 + b * 90; p[i + 1] = 26 + l * 160 + b * 110; p[i + 2] = 42 + l * 172 + b * 120; }
    x.putImageData(d, 0, 0); return cv;
  }
  const cut = (src, r, sc) => { const w = (r.u1 - r.u0) * src.width, h = (r.v1 - r.v0) * src.height, c = mk(w * sc, h * sc); c.getContext('2d').drawImage(src, r.u0 * src.width, r.v0 * src.height, w, h, 0, 0, c.width, c.height); return c; };

  YZ.makePictures = function (atlas) {
    const out = {};
    for (const k in K) {
      if (k === 'lamp' || k === 'gulper') continue; const r = atlas.rects[k + 0]; if (!r) continue; const sc = Math.min(1, 420 / Math.max((r.u1 - r.u0) * atlas.w, (r.v1 - r.v0) * atlas.h));
      const lit = cut(atlas.cv[1], r, sc), g = lit.getContext('2d'); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .7; g.drawImage(cut(atlas.cv[2], r, sc), 0, 0); g.globalCompositeOperation = 'destination-in'; g.globalAlpha = 1; g.drawImage(cut(atlas.cv[1], r, sc), 0, 0); g.drawImage(cut(atlas.cv[1], r, sc), 0, 0);
      out[k] = { lit, line: inkToLine(cut(atlas.cv[0], r, sc)) };
    }
    return out;
  };
  /** 巨きなものの一枚絵を、部品から組む */
  YZ.makeGiantPictures = function (big) {
    const R = big.rects, W = 880, H = 500;
    const draw = (m, cx, cy, s, list) => {
      const c = mk(W, H); let x = c.getContext('2d'); const put = (src, comp, al) => { x.globalCompositeOperation = comp; x.globalAlpha = al; for (const q of list) { const r = R[q[0]]; if (!r) continue; x.save(); x.translate(cx + q[1] * s, cy + q[2] * s); x.rotate(q[3] || 0); const z = s * (q[4] || 1); x.scale(z, z * (q[5] || 1)); const sx = r.u0 * src.width, sy = r.v0 * src.height, sw = (r.u1 - r.u0) * src.width, sh = (r.v1 - r.v0) * src.height; if (q[6]) { for (let i = 0; i < r.w; i += 8) x.drawImage(src, sx + i / r.w * sw, sy, 8 / r.w * sw + 1, sh, i, q[6](q[1] + i), 8.6, r.h); } else x.drawImage(src, sx, sy, sw, sh, -r.ax * r.w, -r.ay * r.h, r.w, r.h); x.restore(); } };
      if (m) { put(big.cv[1], 'source-over', 1); const base = mk(W, H); base.getContext('2d').drawImage(c, 0, 0); put(big.cv[2], 'lighter', .55); x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in'; x.drawImage(base, 0, 0); } else { put(big.cv[0], 'source-over', 1); inkToLine(c); } return c;
    };
    const wave = v => 46 * Math.sin(v / 330), P = {
      turtle: [410, 330, .66, e => [['tFlipB', -330, 6, .12], ['tHead' + e, 420, -44, -.1], ['tBody', 0, 0, 0], ['tFlipB', -352, 32, .1], ['tFlipF', 252, 34, .1]]],
      nautilus: [470, 245, .37, e => [['nHead' + e, -442, e ? 34 : -46, -1.5], ['nShell', 0, 0, 0]]],
      ribbon: [650, 250, .44, e => { const l = []; for (let i = 0; i < 3; i++) l.push(['rStrip', -190 - 512 * (3 - i), -138, 0, 1, 1, wave]); l.push(['rHead' + e, 0, wave(0) - 4, .1]); return l; }],
      whale: [430, 250, .222, e => [['wFluke', -1726, 36, 0], ['wBody', 0, 0, 0], ['wEye' + e, YZ.WHALE.eye[0], YZ.WHALE.eye[1], 0, 1.25], ['wFlip', 600, 280, .16]]]
    }, out = {}; P.ship = [445, 345, .52, () => [['ship', 0, 0, 0]]]; P.flower = [440, 250, .64, () => [['flower', 0, 0, -.157]]]; P.arrow = [96, 330, 1.02, () => [['arrow', 0, 0, -.16]]];
    for (const k in P) out[k] = { lit: draw(1, P[k][0], P[k][1], P[k][2], P[k][3](1)), line: draw(0, P[k][0], P[k][1], P[k][2], P[k][3](0)) };
    { const x = out.ship.lit.getContext('2d'); x.globalCompositeOperation = 'lighter'; x.globalAlpha = 1; for (const q of YZ.SHIP_PORTS) { const px = 445 + q[0] * .52, py = 345 + q[1] * .52, r = 15, a = x.createRadialGradient(px, py, 0, px, py, r); a.addColorStop(0, 'rgba(255,240,200,1)'); a.addColorStop(.35, 'rgba(255,206,120,.8)'); a.addColorStop(1, 'rgba(255,170,70,0)'); x.fillStyle = a; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); } }
    const g = [['gUp', 0, 0, -.12], ['gLow', 0, 0, .1]]; out.gulper = { lit: draw(1, 560, 200, 1.05, g), line: draw(0, 560, 200, 1.05, g) };
    return out;
  };

  /** 連鎖から生まれた結晶。種と、灯した生きものの色で、ひとつずつ形がちがう（放散虫の骨格にならう） */
  YZ.drawCrystal = function (x, cx, cy, R, c) {
    const r = U.rng(c.seed), k = r.pick([5, 6, 6, 8, 8, 10, 12]), L = 2 + Math.min(4, Math.floor(c.n / 8)), names = Object.keys(c.kinds || {}), cols = (names.length ? names : ['basket']).map(n => (K[n] || K.basket).rgb), off = r() * TAU;
    x.save(); x.translate(cx, cy); x.rotate(off); x.lineJoin = x.lineCap = 'round'; x.globalCompositeOperation = 'lighter';
    const g = x.createRadialGradient(0, 0, 0, 0, 0, R * 1.1); g.addColorStop(0, U.css(cols[0], .42)); g.addColorStop(.6, U.css(cols[cols.length - 1], .10)); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R * 1.1, 0, TAU); x.fill();
    const pt = (i, rad, h) => { const a = (i + (h ? .5 : 0)) / k * TAU; return [Math.cos(a) * rad, Math.sin(a) * rad]; }; let prev = 0;
    for (let l = 0; l < L; l++) {
      const rad = R * .80 * Math.pow((l + 1) / L, .86), col = U.mix3(cols[l % cols.length], [1, 1, .96], .38), t = r.int(0, 4), h = l % 2; x.strokeStyle = U.css(col, .95); x.fillStyle = U.css(col, .95); x.lineWidth = Math.max(.8, R * .020);
      x.beginPath(); if (t === 0 || t === 4) { for (let i = 0; i <= k; i++) { const p = pt(i, rad, h); x[i ? 'lineTo' : 'moveTo'](p[0], p[1]); } } else if (t === 1) { for (let i = 0; i <= k * 2; i++) { const p = pt(i / 2, i % 2 ? rad * .72 : rad, h); x[i ? 'lineTo' : 'moveTo'](p[0], p[1]); } } else if (t === 2) x.arc(0, 0, rad, 0, TAU); else for (let i = 0; i < k; i++) { const a = pt(i, rad, h), b = pt(i + 1, rad, h), m = pt(i + .5, rad * 1.18, h); x.moveTo(a[0], a[1]); x.quadraticCurveTo(m[0], m[1], b[0], b[1]); } x.stroke();
      x.lineWidth = Math.max(.6, R * .012); for (let i = 0; i < k; i++) { const a = pt(i, rad, h), b = pt(i, prev, !h && prev ? 0 : h); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); x.beginPath(); x.arc(a[0], a[1], R * (.022 + .018 * r()), 0, TAU); x.fill(); if (t === 2 || t === 4) { const q = pt(i, (rad + prev) / 2, h); x.beginPath(); x.arc(q[0], q[1], (rad - prev) * .24, 0, TAU); x.stroke(); } }
      prev = rad;
    }
    x.strokeStyle = 'rgba(255,250,235,.8)'; x.lineWidth = Math.max(.7, R * .014); const sp = r.range(.94, 1.06); for (let i = 0; i < k; i++) { const a = pt(i, prev, (L - 1) % 2), b = pt(i, R * sp, (L - 1) % 2); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); } x.restore();
  };

  const EX = ['flower', 'arrow', 'ship'].map(k => YZ.EXTRAS[k]), PLATES = YZ.GIANTS.concat(EX);

  class Book {
    constructor(pics, giants) {
      this.P = pics; this.GP = giants; this.P.gulper = giants.gulper; this.el = document.getElementById('book'); this.grid = this.el.querySelector('.grid'); this.side = this.el.querySelector('aside'); this.tab = 'life'; this.sel = {}; this.old = new Set(['anko']);
      this.el.querySelector('nav').addEventListener('click', e => { const t = e.target.dataset.t; if (t) { this.read(); this.tab = t; this.fill(); if (this.onSound) this.onSound('tap'); } });
      this.order = Object.keys(K).filter(k => k !== 'lamp').sort((a, b) => (K[a].fig || 99) - (K[b].fig || 99)); this.order = this.order.filter(k => k !== 'anko').concat(['anko']); this.order.splice(this.order.indexOf('gulper'), 1); this.order.splice(21, 0, 'gulper');
    }
    known(k) { return k === 'anko' || !!this.sim.known[k]; }
    count() { let a = 0, b = 0; for (const k of this.order) { b++; if (this.known(k)) a++; } for (const g of PLATES) { b++; if (this.sim.known[g.key]) a++; } return { a, b }; }
    open(sim, tab) { this.sim = sim; if (tab) this.tab = tab; else if (this.fresh('life')) this.tab = 'life'; else if (this.fresh('giant')) this.tab = 'giant'; this.el.hidden = false; this.fill(); }
    close() { this.read(); this.el.hidden = true; }
    /** 新しくのったもの（まだ見ていないもの）が、その頁にあるか */
    fresh(tab) { return tab === 'life' ? this.order.some(k => this.known(k) && !this.old.has(k)) : tab === 'giant' ? PLATES.some(g => this.sim.known[g.key] && !this.old.has(g.key)) : false; }
    /** いまの頁を見おえた */
    read() { for (const k of this.tab === 'life' ? this.order.filter(k => this.known(k)) : this.tab === 'giant' ? PLATES.map(g => g.key).filter(k => this.sim.known[k]) : []) this.old.add(k); }
    /** 記録から始めるとき：前に会ったものは、新しいものにしない */
    mark(sim) { this.sim = sim; this.old = new Set(['anko', ...Object.keys(sim.known).filter(k => sim.known[k])]); }
    cell(cls, label, pic, sel, fn) { const b = document.createElement('button'); b.type = 'button'; b.className = 'cell ' + cls + (sel ? ' sel' : ''); if (pic) b.appendChild(pic); const s = document.createElement('span'); s.textContent = label; b.appendChild(s); b.addEventListener('click', () => { this.grid.querySelectorAll('.sel').forEach(n => n.classList.remove('sel')); b.classList.add('sel'); fn(); if (this.onSound) this.onSound('tap'); }); this.grid.appendChild(b); return b; }
    copy(src, w, h, pad, al) { const c = mk(w, h), x = c.getContext('2d'), s = Math.min((w - pad * 2) / src.width, (h - pad * 2) / src.height, 1.6); x.globalAlpha = al === undefined ? 1 : al; x.drawImage(src, (w - src.width * s) / 2, (h - src.height * s) / 2, src.width * s, src.height * s); return c; }
    fill() {
      const S = this.sim, G = this.grid; G.innerHTML = ''; this.el.querySelectorAll('nav button').forEach(b => { b.classList.toggle('on', b.dataset.t === this.tab); b.classList.toggle('new', b.dataset.t !== this.tab && this.fresh(b.dataset.t)); }); G.className = 'grid' + (this.tab === 'giant' ? ' g2' : this.tab === 'cry' ? ' g3' : ''); let first = null;
      if (this.tab === 'life') {
        const n = {}, all = {}; for (const m of S.w.nodes) { all[m.kind] = (all[m.kind] || 0) + 1; if (m.lit) n[m.kind] = (n[m.kind] || 0) + 1; } for (const s of S.w.sleepers) { all[s.type] = (all[s.type] || 0) + 1; if (s.gone) n[s.type] = (n[s.type] || 0) + 1; } this.n = n; this.all = all;
        const cur = this.sel.life && this.known(this.sel.life) ? this.sel.life : this.order.find(k => this.known(k)); for (const k of this.order) { const ok = this.known(k), P = this.P[k]; this.cell((ok ? '' : 'no') + (ok && !this.old.has(k) ? ' nw' : '') + (ok && K[k].name.length > 8 ? ' long' : ''), ok ? K[k].name : '？', this.copy(ok ? P.lit : P.line, 220, 180, 16, ok ? 1 : .5), k === cur, () => { this.sel.life = k; this.detail(k); }); if (k === cur) first = () => this.detail(k); }
      } else if (this.tab === 'giant') { const cur = this.sel.giant || YZ.GIANTS[0].key; for (const g of PLATES) { const ok = S.known[g.key]; this.cell((ok ? '' : 'no') + (ok && !this.old.has(g.key) ? ' nw' : '') + (g.fig ? '' : ' ex'), (g.fig ? '도판 ' : '') + g.plate + '　' + (ok ? g.name : '？'), this.copy(ok ? this.GP[g.key].lit : this.GP[g.key].line, 640, 330, 12, ok ? 1 : .4), g.key === cur, () => { this.sel.giant = g.key; this.big(g); }); if (g.key === cur) first = () => this.big(g); } }
      else { const L = S.crystals; if (!L.length) { G.innerHTML = '<p class="dim" style="grid-column:1/-1;padding:2rem;line-height:2.2">아직 하나도 없습니다.<br>이어진 빛으로 새로운 불을 8개 이상 밝히면 생깁니다.<br>길게 이어질수록 많이 맺힙니다.<br>결정이 모이면, 줄의 불빛이 멀리까지 닿게 됩니다.</p>'; } const cur = Math.min(this.sel.cry === undefined ? L.length - 1 : this.sel.cry, L.length - 1); L.forEach((c, i) => { const cv = mk(150, 150); YZ.drawCrystal(cv.getContext('2d'), 75, 68, 54, c); this.cell('', c.n + (YZ.gemsFor(c.n) > 1 ? ' ×' + YZ.gemsFor(c.n) : ''), cv, i === cur, () => { this.sel.cry = i; this.cry(c, i); }); if (i === cur) first = () => this.cry(c, i); }); }
      if (first) first(); else this.text('', '', '', '', ''); this.head();
    }
    head() { const c = this.count(); this.el.querySelector('h2').textContent = '도감 ' + c.a + '／' + c.b; }
    text(no, nm, la, p, mt) { const s = this.side; s.querySelector('.no').textContent = no; s.querySelector('h3').textContent = nm; s.querySelector('.la').textContent = la; s.querySelector('p').textContent = p; s.querySelector('.mt').textContent = mt; const c = s.querySelector('canvas'); c.getContext('2d').clearRect(0, 0, c.width, c.height); return c; }
    pic(c, src, al) { const x = c.getContext('2d'), s = Math.min((c.width - 30) / src.width, (c.height - 30) / src.height, 1.5); x.globalAlpha = al; x.drawImage(src, (c.width - src.width * s) / 2, (c.height - src.height * s) / 2, src.width * s, src.height * s); x.globalAlpha = 1; }
    detail(k) { const D = K[k], ok = this.known(k), n = this.n[k] || 0, a = this.all[k] || 0, c = this.text(D.fig ? 'Fig. ' + D.fig : 'Fig. 0', ok ? D.name : '？', ok ? D.latin : '', ok ? D.note : YZ.ZONES[D.zone].name + ' 어딘가에.', k === 'anko' || k === 'gulper' ? '' : ok ? (D.grow === 'fish' ? '줄에 든 ' : '밝힌 ') + n + ' ／ ' + a : ''); this.pic(c, ok ? this.P[k].lit : this.P[k].line, ok ? 1 : .55); }
    big(g) { const ok = this.sim.known[g.key], c = this.text((g.fig ? '도판 ' : '') + g.plate, ok ? g.name : '？', ok ? g.latin : '', ok ? g.note : g.fig ? YZ.ZONES[g.fig - 23].name + '에 잠들어 있다.' : g.where, ''); this.pic(c, ok ? this.GP[g.key].lit : this.GP[g.key].line, ok ? 1 : .45); }
    cry(d, i) { const nm = Object.keys(d.kinds || {}).map(k => K[k].name), c = this.text('결정 ' + (i + 1), d.n + '의 불빛', YZ.ZONES[d.zone].en, nm.length ? nm.join('·') + '의 빛에서.' : '', YZ.ZONES[d.zone].name + '에서 ' + YZ.kazu(YZ.gemsFor(d.n)) + ' 생겨났다'); YZ.drawCrystal(c.getContext('2d'), c.width / 2, c.height / 2, Math.min(c.width, c.height) * .40, d); }
  }
  YZ.Book = Book;
})(typeof window !== 'undefined' ? window : globalThis);
