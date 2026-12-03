// 原版 game4 のページ（sim.js / audio.js / render.js / main.js）を、node の上でそのまま動かすための土台。
// canvas・document・localStorage を空の実装に差し替え、原版の main.js が持つ開発用フック window.__lr を取り出す。
// 回帰テスト（tools/regress.js）で「原版のふるまい」の正解として使う。
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function makeCtx2d() {
  const store = {};
  const grad = { addColorStop() {} };
  return new Proxy(store, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'measureText') return (s) => ({ width: String(s).length * 9 });
      if (typeof k === 'string' && k.startsWith('create')) return () => grad;
      if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
      return () => {};
    },
    set(t, k, v) { t[k] = v; return true; },
  });
}

function loadGame4(rootDir) {
  const handlers = {};
  const canvasHandlers = {};
  const ls = new Map();
  const canvas = {
    width: 1280, height: 720, style: {},
    getContext: () => makeCtx2d(),
    addEventListener: (k, f) => { (canvasHandlers[k] = canvasHandlers[k] || []).push(f); },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 720 }),
  };
  const sandbox = {
    console, Math, JSON, Date, Object, Array, Number, String, Boolean, Set, Map, Proxy, Uint8ClampedArray, parseInt, parseFloat, isNaN,
    innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1,
    addEventListener: (k, f) => { (handlers[k] = handlers[k] || []).push(f); },
    requestAnimationFrame: () => 0,
    setTimeout: () => 0, clearTimeout: () => {},
    document: { getElementById: () => canvas },
    localStorage: {
      getItem: (k) => (ls.has(k) ? ls.get(k) : null),
      setItem: (k, v) => { ls.set(k, String(v)); },
      removeItem: (k) => { ls.delete(k); },
    },
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  for (const f of ['sim.js', 'audio.js', 'render.js', 'main.js']) {
    const code = fs.readFileSync(path.join(rootDir, 'game4', 'js', f), 'utf8');
    vm.runInContext(code, sandbox, { filename: 'game4/js/' + f });
  }
  return {
    D: sandbox.__lr, LR: sandbox.LR, ls: ls,
    key: (key) => { for (const f of handlers.keydown || []) f({ key: key, repeat: false, preventDefault() {} }); },
  };
}

module.exports = { loadGame4, makeCtx2d };
