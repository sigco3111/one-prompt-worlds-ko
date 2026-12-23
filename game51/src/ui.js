// 画面の文字と計器。値が変わったときだけ DOM を触る
const $ = s => document.querySelector(s);
export class UI {
  constructor() {
    this.hud = $('#hud'); this.sd = [...document.querySelectorAll('.side')].map(e => ({ e, hp: e.querySelector('.hp'), s: e.querySelector('.hp s'), u: e.querySelector('.hp u'), fire: e.querySelector('.fire'), f: e.querySelector('.fire s'), crack: e.querySelector('.crack'), c: e.querySelector('.crack s'), wins: e.querySelector('.wins'), lag: 1, v: {} })); this.tm = $('#tm b'); this.rd = $('#tm i'); this.ann = $('#ann'); this.ln = $('#line'); this.br = $('#bars'); this.sk = $('#skip'); this.menuE = $('#menu'); this.pr = $('#prac'); this.cb = [...document.querySelectorAll('.combo')]; this.cl = [...document.querySelectorAll('.call')]; this.c = {}; this.m = null; this.on = () => {};
  }
  set(k, v, f) { if (this.c[k] !== v) { this.c[k] = v; f(v); } }
  show(e, v) { e.classList.toggle('off', !v); }
  portrait(i, url) { this.sd[i].e.querySelector('img').src = url; }
  
  hudUpdate(S, dt) {
    S.f.forEach((F, i) => { const D = this.sd[i], h = F.hp / F.S.hp; if (F.lastHitT > 26 || h > D.lag) D.lag += (h - D.lag) * Math.min(1, dt * 6); const q = v => Math.round(v * 500) / 500; this.set('h' + i, q(h), v => { D.s.style.transform = `scaleX(${v})`; D.hp.classList.toggle('low', v < 0.28 && v > 0); }); this.set('l' + i, q(Math.max(D.lag, h)), v => { D.u.style.transform = `scaleX(${v})`; }); this.set('f' + i, q(F.fire / 100), v => { D.f.style.transform = `scaleX(${v})`; D.fire.classList.toggle('full', v >= 1); }); this.set('c' + i, q(F.crack / 100), v => { D.c.style.transform = `scaleX(${v})`; D.crack.classList.toggle('hot', v > 0.66); }); this.set('w' + i, F.wins + '/' + S.need, () => { D.wins.innerHTML = S.practice ? '' : Array.from({ length: S.need }, (_, k) => `<span class="${k < F.wins ? 'on' : ''}"></span>`).join(''); }); });
    const s = S.practice ? '∞' : String(Math.max(0, Math.ceil(S.time / 60))); this.set('t', s, v => { this.tm.textContent = v; this.tm.className = +v <= 10 ? 'warn' : ''; }); this.set('r', S.practice ? "연습" : ["첫째", "둘째", "셋째", "넷째", "다섯째"][S.round - 1] + " 불꽃", v => { this.rd.textContent = v; });
  }
  announce(a, b = '', t = 1.3, cls = '') { const e = this.ann; e.className = ''; void e.offsetWidth; e.innerHTML = `<b>${a}</b><i>${b}</i>`; e.style.setProperty('--t', t + 's'); e.className = 'on ' + cls; }
  clearAnn() { this.ann.className = ''; }
  line(who, t) { if (!t) return this.ln.classList.remove('on'); this.ln.innerHTML = `<small>${who}</small>${t}`; this.ln.classList.add('on'); }
  bars(v) { this.br.classList.toggle('on', !!v); } skip(v, t) { if (t) this.sk.textContent = t; this.show(this.sk, v); }
  call(i, t, cls) { const e = this.cl[i]; e.className = `call ${i ? 'r' : 'l'}`; void e.offsetWidth; e.textContent = t; e.className += ` on ${cls}`; }
  combo(i, n, d) { const e = this.cb[i]; if (n < 2) { e.classList.remove('on'); return; } e.innerHTML = `<b>${n}</b> 연계<small>${Math.round(d)}</small>`; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), 1300); }
  // メニュー：items = [{t, s, v(), ok(), adj(±1)}]
  menu(o) {
    this.m = o; const E = this.menuE; if (!o) { this.show(E, false); return; } E.className = o.cls || 'mid'; o.i ??= 0; E.innerHTML = `<div class="box">${o.html || ''}${o.title ? `<h2>${o.title}</h2>` : ''}${o.body || ''}<div class="list"></div></div>${o.hint === '' ? '' : `<div class="hint">${o.hint || "<kbd>↑</kbd> <kbd>↓</kbd> 선택 · <kbd>Enter</kbd> / <kbd>J</kbd> 결정 · <kbd>Esc</kbd> 뒤로"}</div>`}`; const L = E.querySelector('.list'); o.el = o.items.map((it, i) => { const b = document.createElement('button'); b.className = 'it'; b.type = 'button'; b.tabIndex = -1; b.innerHTML = `<span>${it.t}</span>${it.s ? `<small>${it.s}</small>` : ''}${it.v ? '<span class="v"></span>' : ''}`; b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') this.sel(i); }); b.addEventListener('click', e => { this.sel(i); if (it.adj) { const r = b.getBoundingClientRect(); it.adj(e.clientX < r.left + r.width * 0.5 ? -1 : 1); this.refresh(); } this.fire(it); }); L.appendChild(b); return b; }); o.t0 = performance.now(); this.refresh();
  }
  sel(i) { const o = this.m; if (!o || o.i === i) return; o.i = i; this.on('move'); this.refresh(); }
  refresh() { const o = this.m; if (!o) return; o.items.forEach((it, i) => { o.el[i].classList.toggle('sel', i === o.i); if (it.v) o.el[i].querySelector('.v').textContent = it.v(); }); if (o.onsel) o.onsel(o.items[o.i], o.i); }
  fire(it) { if (!it.ok || performance.now() - this.m.t0 < (this.m.guard || 0)) return; this.on('ok'); it.ok(); }
  nav(k) { const o = this.m; if (!o) return; const n = o.items.length; if (k === 'up') this.sel((o.i + n - 1) % n); else if (k === 'down') this.sel((o.i + 1) % n); else if (k === 'left' || k === 'right') { const it = o.items[o.i]; if (it.adj) { it.adj(k === 'left' ? -1 : 1); this.on('move'); this.refresh(); } } else if (k === 'ok') this.fire(o.items[o.i]); else if ((k === 'back' || k === 'pause') && o.back) { this.on('back'); o.back(); } }
}
const K = s => s.split(' ').map(x => `<kbd>${x}</kbd>`).join(' ');
export const MOVELIST = `<table>
<tr><td>${K('A')} ${K('D')}</td><td>물러서기 / 다가가기 (두 번 누르거나 ${K('Shift')}: 뛰어 물러서기 / 돌진)</td></tr>
<tr><td>${K('W')} ${K('S')}</td><td>옆으로 피하기. 세로 공격과 찌르기는 피하지만 가로 공격에는 맞는다.</td></tr>
<tr><td>${K('Space')}</td><td>방어. 공격이 닿기 직전에 누르면 <b>튕겨내기</b>. 그 직후 ${K('J')}로 강한 반격. 발차기는 튕겨낼 수 없다.</td></tr>
<tr><td>${K('J')} → ${K('J')} → ${K('K')}</td><td>가로 베기 → 되베기 → 뛰어 베기 (옆으로 피하는 상대)</td></tr>
<tr><td>${K('J')} → ${K('K')}</td><td>가로 베기 → 등불 꿰기 (찌르기)</td></tr>
<tr><td>${K('K')} → ${K('K')}</td><td>세로 베기 → 올려 베기 (공격을 준비하는 상대를 노린다)</td></tr>
<tr><td>${K('D')}+${K('J')}　${K('D')}+${K('K')}</td><td>내딛어 베기 · 등불 꿰기 (먼 상대)</td></tr>
<tr><td>${K('A')}+${K('J')}　${K('A')}+${K('K')}</td><td>물러 베기 · 떠오르는 달 (띄우고 ${K('J')}로 잇기)</td></tr>
<tr><td>${K('L')}　${K('D')}+${K('L')}</td><td>앞차기 (방어에 금을 낸다) · 돌려차기 (가장자리에서 떨어뜨린다)</td></tr>
<tr><td>${K('U')}</td><td><b>비기 · 불씨 잇기</b> (불꽃이 가득 찼을 때, ${K('J')}${K('K')} 동시 입력 가능)</td></tr></table>`;
export const PADTEXT = "게임패드: 왼쪽 스틱 이동 · X 가로 · Y 세로 · B 발차기 · A / RB 방어 · LB / RT 비기 · LT 돌진 · START 일시정지";
