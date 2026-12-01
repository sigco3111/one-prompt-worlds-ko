/*
 * 刃鳴 HANARI — 画面（HUD・アナウンス）。メニューは hn_menu.js
 */
(function (G) {
  'use strict';
  const HN = G.HN;
  const U = HN.UI = HN.UI || {};
  const $ = (s) => document.querySelector(s);

  U.init = function () {
    U.hudEl = $('#hud');
    U.hpShow = [1, 1]; U.hpDmg = [1, 1];
    if (U.menuInit) U.menuInit();
  };

  U.hud = function (on, b, o) {
    U.hudEl.classList.toggle('hidden', !on);
    if (!on) return;
    for (let i = 0; i < 2; i++) {
      const f = b.F[i];
      const info = HN.CHAR_INFO[f.def.id] || { name: f.def.id };
      $(`#hud .side.p${i + 1} .nm`).textContent = info.name;
      $(`#hud .side.p${i + 1} .wp`).textContent = (f.weapon && f.weapon.name) || info.weapon || '';
      U.hpShow[i] = 1; U.hpDmg[i] = 1;
    }
    $('#combo1').className = 'combo p1'; $('#combo2').className = 'combo p2';
    U.hudMode = o || {};
  };

  U.updateHud = function (b, dt) {
    for (let i = 0; i < 2; i++) {
      const f = b.F[i];
      const r = Math.max(0, f.hp / (f.maxHp || HN.RULES.hp));
      U.hpShow[i] = r;
      // 赤い残り（遅れて減る）
      if (U.hpDmg[i] > r) U.hpDmg[i] = Math.max(r, U.hpDmg[i] - dt * (b.hitstop > 0 ? 0 : 0.45));
      else U.hpDmg[i] = r;
      const side = document.querySelector(`#hud .side.p${i + 1}`);
      side.querySelector('.cur').style.transform = `scaleX(${r})`;
      side.querySelector('.dmg').style.transform = `scaleX(${U.hpDmg[i]})`;
      side.querySelector('.hpbar').classList.toggle('low', r < 0.25);
      const g = f.guard / HN.RULES.guardMax;
      side.querySelector('.gbar i').style.transform = `scaleX(${Math.max(0, g)})`;
      side.querySelector('.gbar').classList.toggle('low', g < 0.3);
      const ws = side.querySelectorAll('.wins b');
      ws.forEach((w, k) => w.classList.toggle('on', b.wins[i] > k));
      const m = document.querySelector(`#hud .meter.p${i + 1}`);
      m.querySelector('i').style.transform = `scaleX(${(f.meter || 0) / HN.RULES.meterMax})`;
      m.classList.toggle('full', (f.meter || 0) >= HN.RULES.meterMax);
    }
    const t = Math.ceil(Math.max(0, b.time) / 60);
    const te = $('#hud .timer span');
    const txt = b.rule && b.rule.noTimer ? '∞' : String(t);
    if (te.textContent !== txt) te.textContent = txt;
    $('#hud .timer').classList.toggle('low', t <= 10 && !(b.rule && b.rule.noTimer));
    // コンボ表示を消す
    for (let i = 0; i < 2; i++) {
      U.comboT = U.comboT || [0, 0];
      if (U.comboT[i] > 0) { U.comboT[i] -= dt; if (U.comboT[i] <= 0) $('#combo' + (i + 1)).classList.remove('on'); }
    }
  };

  U.combo = function (who, n) {
    if (n < 2) return;
    const el = $('#combo' + (who + 1));
    el.innerHTML = `<b>${n}</b><span>연격</span>`;
    el.classList.add('on');
    U.comboT = U.comboT || [0, 0];
    U.comboT[who] = 1.4;
  };

  U.pop = function (who, jp, en) {
    const d = document.createElement('div');
    d.className = 'pop ' + (who < 0 ? 'mid' : 'p' + (who + 1));
    d.innerHTML = `${jp}<small>${en}</small>`;
    U.hudEl.appendChild(d);
    setTimeout(() => d.remove(), 950);
  };

  U.announce = function (jp, en, cls) {
    const a = $('#announce');
    a.className = '';
    a.innerHTML = `<div class="big">${jp}</div><div class="en">${en}</div>`;
    void a.offsetWidth;
    a.className = 'show ' + (cls || '');
  };
  const KANJI = ['', '1', '2', '3', '4', '5'];
  U.roundStart = function (r, wins) {
    const last = wins && wins[0] === wins[1] && wins[0] >= 1 && r > 2;
    setTimeout(() => U.announce(last ? '결전' : `제${KANJI[r] || r}합`, last ? 'FINAL ROUND' : `ROUND ${r}`, ''), 300);
  };
  U.flash = function (col) {
    const f = $('#flash');
    f.style.background = col;
    f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
  };
  U.handleInput = function (s, scene) { return U.menuInput ? U.menuInput(s, scene) : false; };
})(typeof window !== 'undefined' ? window : globalThis);
