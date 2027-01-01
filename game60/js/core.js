/* かりもの魔法と、星のない空 ── 共通の土台（名前空間・小道具・保存） */
(function (root) {
  'use strict';
  const KM = root.KM = root.KM || {};
  KM.VERSION = '1.0.0';
  KM.SAVE_KEY = 'opw_game60_karimono_mahou_v1';
  KM.OPT_KEY = 'opw_game60_karimono_mahou_opts';

  // ---- 数の小道具 ----
  KM.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  KM.lerp = (a, b, k) => a + (b - a) * k;
  KM.smooth = k => { k = KM.clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  KM.easeOut = k => 1 - Math.pow(1 - KM.clamp(k, 0, 1), 3);
  KM.easeBack = k => { k = KM.clamp(k, 0, 1); const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  // 種つき乱数（背景の描き込みを毎回同じにする）
  KM.rng = seed => {
    let s = (seed * 2654435761) >>> 0 || 1;
    const f = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    f.r = (a, b) => a + f() * (b - a);
    f.i = (a, b) => Math.floor(f.r(a, b + 1));
    f.pick = a => a[Math.floor(f() * a.length)];
    return f;
  };
  KM.pick = a => a[Math.floor(Math.random() * a.length)];
  KM.wait = ms => new Promise(r => setTimeout(r, KM.fast ? Math.min(ms, 12) : ms));

  // ---- 物語の段階（順番に意味がある） ----
  KM.PHASES = ['gate0', 'hall0', 'lesson1', 'tower', 'heat', 'mud', 'fest', 'gorge', 'ruin', 'light', 'end'];
  KM.ph = p => KM.PHASES.indexOf(p);
  KM.at = p => KM.S.phase === p;
  KM.past = p => KM.ph(KM.S.phase) > KM.ph(p);      // p を終えた
  KM.from = p => KM.ph(KM.S.phase) >= KM.ph(p);     // p 以降
  KM.F = k => !!KM.S.flags[k];

  // ---- 定義の置き場 ----
  KM.things = {};   // もの・ひと（id → 定義）
  KM.scenes = {};   // 場面（id → 定義）
  KM.addThings = o => { for (const k in o) { o[k].id = k; KM.things[k] = o[k]; } };

  // ---- 新しい冒険 ----
  KM.newState = () => ({
    v: 1, phase: 'gate0', place: 'gate', flags: {}, words: [], spell: { q: [], v: null },
    d: {}, curios: {}, found: {}, hint: {}, visited: {}, log: [], casts: 0, time: 0, gift: null
  });
  // ものの定義をもとに、まだ無い「しずく」を満たす（あとから物を足しても古い記録が壊れない）
  KM.fillDrops = S => {
    for (const id in KM.things) {
      if (S.d[id]) continue;
      const b = KM.things[id].base || {}, tag = KM.things[id].tag || {}, d = {};
      for (const q of KM.QS) {
        const n = b[q] === undefined ? (q === 'H' || q === 'W' ? 1 : 0) : b[q];
        d[q] = [];
        for (let i = 0; i < n; i++) d[q].push([id, 0]);
      }
      for (const q in tag) for (const o of tag[q]) d[q].push([o, 1]); // 金の札つき＝だれかの借りもの
      const st = KM.things[id].start; if (st) for (const q in st) d[q] = st[q].map(x => x.slice()); // はじめから入れかわっている場合
      S.d[id] = d;
    }
    return S;
  };

  // ---- 操作の鍵 ----
  // できごと（KM.busy = true/false）が 魔法や移動の途中で終わっても、外側の処理が終わるまでは操作を受けつけない
  let flag = false, lock = 0;
  Object.defineProperty(KM, 'busy', { get: () => flag || lock > 0, set: v => { flag = !!v; } });
  KM.locked = async f => { lock++; try { return await f(); } finally { lock--; } };

  // ---- 保存 ----
  const store = { get(k) { try { return root.localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { root.localStorage.setItem(k, v); return true; } catch (e) { return false; } }, del(k) { try { root.localStorage.removeItem(k); } catch (e) { } } };
  // できごとの途中では書きこまず、終わったときにまとめて残す（途中で閉じても、できごとの前から やり直せる）
  KM.save = () => { if (KM.busy) { KM.dirty = 1; return; } KM.dirty = 0; if (KM.S && !KM.noSave) store.set(KM.SAVE_KEY, JSON.stringify(KM.S)); };
  KM.loadSave = () => {
    const t = store.get(KM.SAVE_KEY); if (!t) return null;
    try {
      const s = JSON.parse(t);
      if (!s || s.v !== 1 || KM.ph(s.phase) < 0) return null;
      const base = KM.newState();
      for (const k in base) if (s[k] === undefined) s[k] = base[k];
      const keep = KM.S; KM.S = s; KM.fillDrops(s); KM.S = keep; return s; // 性質の初期値が進行で変わる者がいるので、読みこんだ記録を見て満たす
    } catch (e) { return null; }
  };
  KM.clearSave = () => store.del(KM.SAVE_KEY);
  KM.opts = { bgm: 0.7, se: 0.8, fastText: false, calm: false, seenClear: false };
  KM.loadOpts = () => { try { Object.assign(KM.opts, JSON.parse(store.get(KM.OPT_KEY) || '{}')); } catch (e) { } };
  KM.saveOpts = () => store.set(KM.OPT_KEY, JSON.stringify(KM.opts));

  if (typeof module !== 'undefined') module.exports = KM;
})(typeof window !== 'undefined' ? window : globalThis);
