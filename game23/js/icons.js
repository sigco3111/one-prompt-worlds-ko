// REALMFORGE I — TOWN ／ 小さなドット絵のしるし（資源・ほしいもの・道具）。10×10 を文字で描く。
(function (root) {
  'use strict';
  const RF = root.RF;
  const PAL = {
    k: 0x3a2a1e, w: 0xf6f2e8, g: 0xb5afa2, G: 0x7f7a72, b: 0x8a5f38, B: 0x5e3f24, l: 0xd9ad74, y: 0xf0cb52, Y: 0xc79b2c,
    r: 0xcf5348, o: 0xe08a3a, n: 0x62ad55, N: 0x3f7f3c, u: 0x5795d6, U: 0x3566a8, c: 0xa5e2ef, s: 0xf0c8a0, p: 0x9b6fc0,
    t: 0xd9c79a, a: 0xdba23a, e: 0xb8623a, i: 0xc9d3df
  };
  const D = {
    wood: ['..........', '..kkkkkk..', '.kbbbbbBk.', 'klbbbbbbBk', 'klbBbbbbBk', 'klbbbbBbBk', '.kbbbbbBk.', '..kkkkkk..', '..........', '..........'],
    plank: ['..........', '.kkkkkkkk.', 'kllllllllk', 'kkkkkkkkkk', 'klltlllllk', 'kkkkkkkkkk', 'kllllltllk', '.kkkkkkkk.', '..........', '..........'],
    stone: ['..........', '...kkkk...', '..kwggGk..', '.kwggggGk.', 'kwgggggGGk', 'kgggggGGGk', 'kggGGGGGGk', '.kkkkkkkk.', '..........', '..........'],
    tool: ['..........', '..kkkkkk..', '.kiiiiiGk.', '.kiiiiiGk.', '..kkbkkk..', '...kbk....', '...kbk....', '...kbk....', '...kbk....', '...kkk....'],
    fish: ['..........', '..........', '..kkkk..k.', '.kiiiik.kk', 'kikiiiikik', 'kiiiiiikik', '.kiiiik.kk', '..kkkk..k.', '..........', '..........'],
    wheat: ['....k.....', '...kyk....', '..kyYyk...', '.kykYkyk..', '..kyYyk...', '.kykYkyk..', '..kyYyk...', '...kNk....', '...kNk....', '...kkk....'],
    flour: ['...kkkk...', '..kttttk..', '..kkkkkk..', '.kwwwwwwk.', 'kwwwwwwwtk', 'kwwwkwwwtk', 'kwwwwwwttk', 'kwwwwwtttk', '.kkkkkkkk.', '..........'],
    bread: ['..........', '..........', '..kkkkkk..', '.kaoaoaak.', 'kaaoaoaaok', 'kaaaaaaaok', 'kooooooook', '.kkkkkkkk.', '..........', '..........'],
    ore: ['..........', '...kkkk...', '..kGGeGk..', '.kGeGGGGk.', 'kGGGGeeGGk', 'kGeGGGGGGk', 'kGGGeGGeGk', '.kkkkkkkk.', '..........', '..........'],
    wool: ['..........', '..kkk.kk..', '.kwwwkwwk.', 'kwwwwwwwwk', 'kwwtwwwwwk', 'kwwwwwtwwk', '.kwwwwwwk.', '..kkkkkk..', '..........', '..........'],
    cloth: ['..........', '.kkkkkkkk.', 'kuuuuuuuUk', 'kuuuuuuuUk', 'kkkkkkkkkk', 'kuuuuuuuUk', 'kUUUUUUUUk', '.kkkkkkkk.', '..........', '..........'],
    ale: ['..www.....', '.wwwwww...', '.kkkkkk...', '.kaaaakkk.', '.kaaaak.k.', '.kaaaak.k.', '.kaaaakkk.', '.kaaaak...', '.kkkkkk...', '..........'],
    gold: ['..........', '...kkkk...', '..kyyyyk..', '.kyyyYyyk.', '.kyyYYyYk.', '.kyyYYyYk.', '.kyyyYyYk.', '..kyYYYk..', '...kkkk...', '..........'],
    i_pop: ['...kkkk...', '..kssssk..', '..kssssk..', '...kkkk...', '..kuuuuk..', '.kuuuuuuk.', '.kuuuuuuk.', '.kuuuuuuk.', '..kkkkkk..', '..........'],
    i_staff: ['..........', '.kkkkkkk..', 'kiiiiiiik.', '.kkkbkkik.', '...kbk.k..', '...kbk....', '...kbk....', '...kbk....', '...kkk....', '..........'],
    i_warn: ['....kk....', '...kyyk...', '...kyyk...', '..kykkyk..', '..kykkyk..', '.kyykkyyk.', '.kyyyyyyk.', 'kyyykkyyyk', 'kyyyyyyyyk', '.kkkkkkkk.'],
    i_road: ['..........', '.kkkkkkkk.', 'kttttttttk', 'kttttttttk', 'ktwwttwwtk', 'kttttttttk', 'kttttttttk', '.kkkkkkkk.', '..........', '..........'],
    i_full: ['..........', '.kkkkkkkk.', 'kllllllllk', 'klkllllklk', 'kllkllkllk', 'klllkklllk', 'kllkllkllk', 'klkllllklk', 'kllllllllk', '.kkkkkkkk.'],
    i_up: ['....kk....', '...kyyk...', '..kyyyyk..', '.kyyyyyyk.', 'kyyyyyyyyk', 'kkkyyyykkk', '..kyyyyk..', '..kyyyyk..', '..kyyyyk..', '..kkkkkk..'],
    n_water: ['....kk....', '...kcck...', '...kcck...', '..kcuuck..', '..kcuuuk..', '.kcuuuuuk.', '.kcuuuuuk.', '.kuuuuuUk.', '..kuuUUk..', '...kkkk...'],
    n_food: ['..........', '...w..w...', '..w..w....', '..........', 'kkkkkkkkkk', 'kooooooook', '.koooooak.', '.kaaaaaak.', '..kkkkkk..', '..........'],
    n_market: ['kkkkkkkkkk', 'krwrwrwrwk', 'krwrwrwrwk', 'kkkkkkkkkk', '.k......k.', '.k.yro..k.', '.kkkkkkkk.', '.kllllllk.', '.kllllllk.', '.kkkkkkkk.'],
    n_faith: ['....kk....', '...kyyk...', '..kyyyyk..', '..kyyyyk..', '..kyyyyk..', '.kyyyyyyk.', '.kyyyyyyk.', 'kkkkkkkkkk', '...kYYk...', '....kk....'],
    n_appeal: ['..........', '...kk.kk..', '..krrkrrk.', '..krryrrk.', '...kyyyk..', '..krryrrk.', '..krrkrrk.', '...kknkk..', '....knk...', '....kkk...'],
    p_cobble: ['..........', '.kkkkkkkk.', 'kggkgggkgk', 'kggkgggkgk', 'kkkkkkkkkk', 'kgkgggkggk', 'kgkgggkggk', 'kkkkkkkkkk', 'kggkgggkgk', '.kkkkkkkk.'],
    p_field: ['..........', '....n.....', '...nNn....', '....N.....', 'kkkkkkkkkk', 'kbBbBbBbBk', 'kBbBbBbBbk', 'kbBbBbBbBk', 'kkkkkkkkkk', '..........'],
    p_tree: ['...kkkk...', '..knnnnk..', '.knnnNnnk.', 'knnNnnnnNk', 'knnnnnNnnk', '.knNnnnnk.', '..kkbBkk..', '...kbBk...', '...kbBk...', '...kkkk...'],
    i_cam: ['..........', '...kkk....', '.kkkGkkkk.', 'kGGGGGGGGk', 'kGGkkkkGGk', 'kGGkcukGGk', 'kGGkuUkGGk', 'kGGkkkkGGk', 'kGGGGGGGGk', '.kkkkkkkk.'],
    i_book: ['..........', '.kkkk.kkkk', 'kwwwwkwwwk', 'kwttwkwttk', 'kwwwwkwwwk', 'kwttwkwttk', 'kwwwwkwwwk', 'kwwwwkwwwk', '.kkkkkkkk.', '..........'],
    i_gear: ['...kkkk...', '.kkkGGkkk.', '.kGGGGGGk.', 'kkGGkkGGkk', 'kGGk..kGGk', 'kGGk..kGGk', 'kkGGkkGGkk', '.kGGGGGGk.', '.kkkGGkkk.', '...kkkk...'],
    i_crown: ['..........', 'k...kk...k', 'kk.kyyk.kk', 'kykkyykkyk', 'kyyyyyyyyk', 'kyyryyryyk', 'kyyyyyyyyk', 'kYYYYYYYYk', 'kkkkkkkkkk', '..........'],
    i_lock: ['...kkkk...', '..kGGGGk..', '.kGk..kGk.', '.kGk..kGk.', 'kkkkkkkkkk', 'kyyyyyyyyk', 'kyyykkyyyk', 'kyyykkyyyk', 'kyyyyyyyyk', 'kkkkkkkkkk'],
    i_star: ['....kk....', '...kyyk...', '...kyyk...', 'kkkkyykkkk', 'kyyyyyyyyk', '.kyyyyyyk.', '..kyyyyk..', '.kyykkyyk.', '.kykk.kyk.', '.kk....kk.'],
    i_ok: ['..........', '........kk', '.......knk', '......knk.', 'kk...knk..', 'knk.knk...', '.knknk....', '..knk.....', '...k......', '..........'],
    i_no: ['..........', '.kk....kk.', '.krk..krk.', '..krkkrk..', '...krrk...', '...krrk...', '..krkkrk..', '.krk..krk.', '.kk....kk.', '..........'],
    i_house: ['....kk....', '...krrk...', '..krrrrk..', '.krrrrrrk.', 'krrrrrrrrk', 'kkllllllkk', '.kllkkllk.', '.kllkBllk.', '.kllkBllk.', '.kkkkkkkk.'],
    p_erase: ['..........', '.kk....kk.', 'krrk..krrk', '.krrkkrrk.', '..krrrrk..', '..krrrrk..', '.krrkkrrk.', 'krrk..krrk', '.kk....kk.', '..........']
  };
  const ALIAS = { n_bread: 'bread', n_tavern: 'ale', n_cloth: 'cloth', n_road: 'i_road', p_road: 'i_road' };
  const cc = new Map(), cu = new Map();
  function canvas(name) {
    name = ALIAS[name] || name;
    let c = cc.get(name);
    if (c) return c;
    const d = D[name] || D.i_warn;
    c = document.createElement('canvas'); c.width = c.height = 10;
    const x = c.getContext('2d');
    for (let y = 0; y < 10; y++) for (let i = 0; i < 10; i++) { const ch = d[y][i]; if (ch === '.' || !PAL[ch]) continue; x.fillStyle = '#' + PAL[ch].toString(16).padStart(6, '0'); x.fillRect(i, y, 1, 1); }
    cc.set(name, c);
    return c;
  }
  function url(name) {
    name = ALIAS[name] || name;
    let u = cu.get(name);
    if (!u) { u = canvas(name).toDataURL(); cu.set(name, u); }
    return u;
  }
  RF.Icons = { canvas, url, img: (name, cls) => '<img class="ic ' + (cls || '') + '" src="' + url(name) + '" alt="">' };
})(typeof window !== 'undefined' ? window : globalThis);
