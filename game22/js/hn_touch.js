/*
 * 刃鳴 HANARI — タッチ操作（スマートフォン・タブレット）
 * 左：スティック（8 方向）、右：横・縦・蹴り・ガード、上に投げ・奥義。タッチ端末のときだけ出す。
 */
(function (G) {
  'use strict';
  const HN = G.HN;
  const IN = HN.Input;
  function init() {
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (!coarse && !/touch=1/.test(location.search)) return;
    const root = document.getElementById('touch');
    root.classList.remove('hidden');
    root.innerHTML = `<div class="pad"><i></i></div><div class="btns">
      <div class="tb" data-b="H" style="left:0;top:40%">가로</div>
      <div class="tb" data-b="V" style="left:30%;top:8%">세로</div>
      <div class="tb" data-b="K" style="left:60%;top:40%">차기</div>
      <div class="tb" data-b="G" style="left:30%;top:66%">막기</div>
      <div class="tb" data-b="T" style="left:-38%;top:-14%;width:11vmin;height:11vmin;font-size:3.2vmin">잡기</div>
      <div class="tb" data-b="S" style="left:72%;top:-14%;width:11vmin;height:11vmin;font-size:3.2vmin">오의</div></div>
      <div class="tb" data-b="P" style="position:fixed;left:50%;top:1.5vh;transform:translateX(-50%);width:9vmin;height:9vmin;font-size:2.6vmin;pointer-events:auto">||</div>`;
    const pad = root.querySelector('.pad'), knob = pad.querySelector('i');
    let pid = null;
    const setPad = (e) => {
      const r = pad.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2), dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      const x = Math.abs(dx) > 0.35 ? Math.sign(dx) : 0, y = Math.abs(dy) > 0.35 ? -Math.sign(dy) : 0;
      if (y > 0 && IN.touch.y <= 0) IN.touch.pressedDir = 'up';
      if (y < 0 && IN.touch.y >= 0) IN.touch.pressedDir = 'down';
      IN.touch.x = x; IN.touch.y = y;
      knob.style.transform = `translate(${HN.clamp(dx, -1, 1) * 30}%, ${HN.clamp(dy, -1, 1) * 30}%)`;
    };
    pad.addEventListener('pointerdown', (e) => { pid = e.pointerId; pad.setPointerCapture(pid); setPad(e); e.preventDefault(); });
    pad.addEventListener('pointermove', (e) => { if (e.pointerId === pid) setPad(e); });
    const end = (e) => { if (e.pointerId !== pid) return; pid = null; IN.touch.x = 0; IN.touch.y = 0; knob.style.transform = ''; };
    pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
    root.querySelectorAll('.tb').forEach((el) => {
      const b = el.dataset.b;
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault(); el.classList.add('on');
        if (b === 'P') { window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' })); setTimeout(() => window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Escape' })), 50); return; }
        IN.touch[b] = 2;
        // メニューでは決定・もどる
        const sc = HN.Menu && HN.Menu.cur ? HN.Menu.cur.name : '';
        if (sc !== 'battle' && (b === 'H' || b === 'V')) { const code = b === 'H' ? 'Enter' : 'Escape'; window.dispatchEvent(new KeyboardEvent('keydown', { code })); setTimeout(() => window.dispatchEvent(new KeyboardEvent('keyup', { code })), 40); }
      });
      const up = () => { el.classList.remove('on'); if (b !== 'P') IN.touch[b] = 0; };
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', up);
    });
    // メニューの方向（スティックの上下左右を矢印キーとして）
    let last = '';
    setInterval(() => {
      const sc = HN.Menu && HN.Menu.cur ? HN.Menu.cur.name : '';
      if (sc === 'battle') { last = ''; return; }
      const d = IN.touch.x > 0 ? 'ArrowRight' : IN.touch.x < 0 ? 'ArrowLeft' : IN.touch.y > 0 ? 'ArrowUp' : IN.touch.y < 0 ? 'ArrowDown' : '';
      if (d && d !== last) { window.dispatchEvent(new KeyboardEvent('keydown', { code: d })); setTimeout(() => window.dispatchEvent(new KeyboardEvent('keyup', { code: d })), 40); }
      last = d;
    }, 60);
  }
  window.addEventListener('load', init);
})(typeof window !== 'undefined' ? window : globalThis);
