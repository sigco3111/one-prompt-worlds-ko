// REALMFORGE IV — REALMS ／ 絵（SVG）：品のアイコン、都市の細密画、隊商・船・軍勢、出来事の挿絵
(function (G) {
  'use strict';
  const RF4 = G.RF4 = G.RF4 || {};
  const INK = '#3b2f22';

  // ---------------------------------------------------------------- アイコン（<symbol>）
  const ICONS = {
    grain: `<g stroke="#7a5a1c" stroke-width="1.1" stroke-linecap="round"><path d="M12 22V9M12 22l-4-9M12 22l4-9" fill="none"/></g>
      <g fill="#e2b847" stroke="#8a6420" stroke-width=".8"><ellipse cx="12" cy="6" rx="2" ry="3.6"/><ellipse cx="7.6" cy="11" rx="1.8" ry="3.2" transform="rotate(-28 7.6 11)"/><ellipse cx="16.4" cy="11" rx="1.8" ry="3.2" transform="rotate(28 16.4 11)"/><ellipse cx="9.6" cy="7.4" rx="1.5" ry="2.8" transform="rotate(-14 9.6 7.4)"/><ellipse cx="14.4" cy="7.4" rx="1.5" ry="2.8" transform="rotate(14 14.4 7.4)"/></g>
      <path d="M8.5 17.5h7" stroke="#b5523b" stroke-width="2"/>`,
    timber: `<g stroke="#5a3a1c" stroke-width=".9"><rect x="3" y="12" width="18" height="5" rx="2.5" fill="#a8743f"/><rect x="5" y="7" width="15" height="5" rx="2.5" fill="#b9844c"/><rect x="3" y="17" width="18" height="5" rx="2.5" fill="#9a6835"/></g>
      <g fill="#e8c890" stroke="#6b4522" stroke-width=".7"><circle cx="5.6" cy="14.5" r="2.2"/><circle cx="7.4" cy="9.5" r="2.2"/><circle cx="5.6" cy="19.5" r="2.2"/></g>
      <g fill="none" stroke="#8a5a2e" stroke-width=".5"><circle cx="5.6" cy="14.5" r="1"/><circle cx="7.4" cy="9.5" r="1"/><circle cx="5.6" cy="19.5" r="1"/></g>`,
    iron: `<path d="M4 18l3-7h10l3 7z" fill="#8d99a6" stroke="#3e4650" stroke-width="1"/><path d="M7 11h10l-1.4-3H8.4z" fill="#b8c3cc" stroke="#3e4650" stroke-width="1"/><path d="M6.6 15h10" stroke="#e6edf2" stroke-width="1" opacity=".8"/>`,
    arms: `<path d="M5 19L17 5l2 0 0 2L7 21z" fill="#d7dde3" stroke="#3e4650" stroke-width=".9"/><path d="M4 16l4 4M3 21l2-2" stroke="#6b4522" stroke-width="2" stroke-linecap="round"/>
      <path d="M12 9c3.5 0 6 1 7 1.5 0 4.5-2.2 8-7 10.5C7.2 18.5 5 15 5 10.5 6 10 8.5 9 12 9z" fill="#b5463c" stroke="#5a1e19" stroke-width="1"/><path d="M12 11v8M8 13.5h8" stroke="#f0c860" stroke-width="1.3"/>`,
    wool: `<g fill="#f6f1e2" stroke="#8b826d" stroke-width=".9"><circle cx="9" cy="10" r="4"/><circle cx="15" cy="10" r="4"/><circle cx="7" cy="15" r="4"/><circle cx="12" cy="16" r="4.2"/><circle cx="17" cy="15" r="4"/></g><path d="M9 14c1.5 1.2 4.5 1.2 6 0" fill="none" stroke="#b7ad95" stroke-width=".8"/>`,
    cloth: `<path d="M3 8c3-2 6-2 9 0s6 2 9 0v11c-3 2-6 2-9 0s-6-2-9 0z" fill="#9b6bc2" stroke="#4a2a66" stroke-width="1"/><path d="M3 12c3-2 6-2 9 0s6 2 9 0" fill="none" stroke="#f0c860" stroke-width="1.2"/><path d="M3 15.5c3-2 6-2 9 0s6 2 9 0" fill="none" stroke="#d9c2ee" stroke-width=".8"/>`,
    crystal: `<g stroke="#1d6f80" stroke-width=".9"><path d="M12 2l4 7-4 13-4-13z" fill="#7fe3f2"/><path d="M6 8l3 4-1.5 8-3.5-7z" fill="#52c7dc"/><path d="M18 8l2.5 5-3.5 7-1.5-8z" fill="#52c7dc"/></g><path d="M12 3l1.6 6-1.6 9" fill="none" stroke="#e8fbff" stroke-width="1"/>`,
    gold: `<circle cx="12" cy="12" r="8.5" fill="#e8b93a" stroke="#7a5a14" stroke-width="1.2"/><circle cx="12" cy="12" r="5.8" fill="none" stroke="#b98a22" stroke-width="1"/><path d="M12 8.5v7M9.8 10.2c.5-1.3 4-1.4 4.2.1.2 1.6-4.3 1.2-4.3 3 0 1.6 3.9 1.5 4.4.2" fill="none" stroke="#7a5a14" stroke-width="1.1"/>`,
    troops: `<path d="M5 14c0-5 3-9 7-9s7 4 7 9z" fill="#b8c3cc" stroke="#3e4650" stroke-width="1"/><path d="M4 14h16v3H4z" fill="#8d99a6" stroke="#3e4650" stroke-width="1"/><path d="M12 5V2.5" stroke="#b5463c" stroke-width="2.2" stroke-linecap="round"/><path d="M10 10h4" stroke="#3e4650" stroke-width="1.2"/>`,
    heart: `<path d="M12 20S3.5 14.6 3.5 9A4.2 4.2 0 0112 7a4.2 4.2 0 018.5 2c0 5.6-8.5 11-8.5 11z" fill="#d9584a" stroke="#6e2019" stroke-width="1"/>`,
    crown: `<path d="M3 18l1.5-10 4.5 5 3-7 3 7 4.5-5L21 18z" fill="#e8b93a" stroke="#7a5a14" stroke-width="1.1"/><rect x="3" y="18" width="18" height="3" fill="#c9962a" stroke="#7a5a14" stroke-width="1"/><circle cx="12" cy="14" r="1.4" fill="#b5463c"/>`,
    swords: `<path d="M4 4l11 11M20 4L9 15" stroke="#d7dde3" stroke-width="2.4" stroke-linecap="round"/><path d="M4 4l11 11M20 4L9 15" stroke="#3e4650" stroke-width=".8" stroke-linecap="round"/><path d="M13 17l4 4M11 17l-4 4M15 13l4 0M9 13l-4 0" stroke="#6b4522" stroke-width="2" stroke-linecap="round"/>`,
    shield: `<path d="M12 3c4 0 7 1.4 8 2 0 7-3 12-8 16C7 17 4 12 4 5c1-.6 4-2 8-2z" fill="#2f62b8" stroke="#1a2f55" stroke-width="1.2"/><path d="M12 6v12M7 10h10" stroke="#f0c860" stroke-width="1.5"/>`,
    scroll: `<path d="M6 4h11a2 2 0 012 2v12a2 2 0 01-2 2H7a2 2 0 01-2-2V6" fill="#f1e4c6" stroke="#6b4522" stroke-width="1"/><path d="M5 6a2 2 0 104 0V4" fill="none" stroke="#6b4522" stroke-width="1"/><path d="M9 9h7M9 12h7M9 15h5" stroke="#8a6a44" stroke-width="1"/>`,
    caravan: `<path d="M3 15h13v-5c0-3-3-5-6.5-5S3 7 3 10z" fill="#e9dcc0" stroke="#5a3a1c" stroke-width="1"/><rect x="2" y="14" width="15" height="3" fill="#8a5a33"/><circle cx="6" cy="19" r="2.4" fill="#6b4522"/><circle cx="14" cy="19" r="2.4" fill="#6b4522"/><path d="M17 15l3-4 2 1-1 6" fill="#8a6a44" stroke="#5a3a1c" stroke-width=".8"/>`,
    alarm: `<path d="M12 3l10 18H2z" fill="#e8b93a" stroke="#6e2019" stroke-width="1.3"/><path d="M12 9v6" stroke="#6e2019" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="18" r="1.3" fill="#6e2019"/>`
  };
  function spriteSheet() {
    let s = '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>';
    for (const k in ICONS) s += `<symbol id="i-${k}" viewBox="0 0 24 24">${ICONS[k]}</symbol>`;
    s += '</defs></svg>';
    return s;
  }
  function icon(k, size, cls) {
    size = size || 18;
    return `<svg class="ico ${cls || ''}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${k}"/></svg>`;
  }

  // ---------------------------------------------------------------- 都市の細密画
  // 中心 (0,0)、地面 y≈+8。上へ伸びる。
  const P = {
    roof: ['#b5523b', '#a8462f', '#c4643f', '#9b4a35'], wall: '#efe3c8', wallS: '#d7c7a3', stone: '#cfc5af', stoneS: '#a99d86', stoneD: '#8a7f6b',
    wood: '#8a5a33', grass: '#9bb065'
  };
  const pick = (arr, i) => arr[i % arr.length];
  function house(x, y, w, h, roof, wall, i) {
    const rh = h * 0.75;
    return `<g><path d="M${x - w / 2} ${y}v${-h}h${w}v${h}z" fill="${wall || P.wall}" stroke="${INK}" stroke-width=".9"/>` +
      `<path d="M${x - w / 2 - 1.5} ${y - h}L${x} ${y - h - rh}L${x + w / 2 + 1.5} ${y - h}z" fill="${roof || pick(P.roof, i || 0)}" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/>` +
      `<rect x="${x - 1.2}" y="${y - h * 0.55}" width="2.4" height="${h * 0.55}" fill="${INK}" opacity=".55"/></g>`;
  }
  function tower(x, y, w, h, cap, col, colS) {
    const s = `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="${col || P.stone}" stroke="${INK}" stroke-width=".9"/>` +
      `<rect x="${x + w / 2 - w * 0.35}" y="${y - h}" width="${w * 0.35}" height="${h}" fill="${colS || P.stoneS}" opacity=".7"/>` +
      `<rect x="${x - 1}" y="${y - h * 0.7}" width="2" height="3.5" fill="${INK}" opacity=".7"/>`;
    if (cap === 'cone') return s + `<path d="M${x - w / 2 - 2} ${y - h}L${x} ${y - h - w * 1.4}L${x + w / 2 + 2} ${y - h}z" fill="${P.roof[0]}" stroke="${INK}" stroke-width=".9"/>`;
    if (cap === 'blue') return s + `<path d="M${x - w / 2 - 2} ${y - h}L${x} ${y - h - w * 1.5}L${x + w / 2 + 2} ${y - h}z" fill="#4a6fa5" stroke="${INK}" stroke-width=".9"/>`;
    // 狭間
    let m = '';
    const n = Math.max(2, Math.round(w / 4));
    for (let k = 0; k < n; k++) { const xx = x - w / 2 + (k + 0.5) * (w / n); m += `<rect x="${xx - w / n * 0.3}" y="${y - h - 3}" width="${w / n * 0.6}" height="3" fill="${col || P.stone}" stroke="${INK}" stroke-width=".7"/>`; }
    return s + m;
  }
  function wallArc(rx, y, h, col, gate, towers) {
    // 手前の城壁（弧）
    const left = -rx, right = rx;
    let s = `<path d="M${left} ${y}Q0 ${y + rx * 0.28} ${right} ${y}v${-h}Q0 ${y - h + rx * 0.28} ${left} ${y - h}z" fill="${col || P.stone}" stroke="${INK}" stroke-width="1"/>`;
    // 狭間
    for (let k = -rx + 4; k < rx - 2; k += 6) {
      const t = (k + rx) / (2 * rx);
      const yy = y - h + rx * 0.28 * 4 * t * (1 - t) * 0.5;
      s += `<rect x="${k}" y="${yy - 2.6}" width="3" height="2.8" fill="${col || P.stone}" stroke="${INK}" stroke-width=".6"/>`;
    }
    if (gate) s += `<path d="M-4 ${y + rx * 0.14}v-6a4 4 0 018 0v6z" fill="#4a3424" stroke="${INK}" stroke-width=".8"/>`;
    if (towers) { s += tower(left + 2, y + 1, 8, h + 7, 'flat', col) + tower(right - 2, y + 1, 8, h + 7, 'flat', col); }
    return s;
  }
  function palisade(rx, y) {
    let s = '';
    for (let k = -rx; k <= rx; k += 3.2) {
      const t = (k + rx) / (2 * rx);
      const yy = y + rx * 0.22 * 4 * t * (1 - t) * 0.5;
      s += `<path d="M${k - 1.3} ${yy}v-6l1.3-2 1.3 2v6z" fill="#a0703f" stroke="${INK}" stroke-width=".5"/>`;
    }
    return s;
  }
  function flag(x, y, color, size) {
    size = size || 1;
    return `<g class="flag"><path d="M${x} ${y}v${-16 * size}" stroke="${INK}" stroke-width="1.1"/><path class="pennant" d="M${x} ${y - 16 * size}l${12 * size} ${3 * size}l${-12 * size} ${4.5 * size}z" fill="${color}" stroke="${INK}" stroke-width=".7"/></g>`;
  }
  function ground(rx, col) { return `<ellipse cx="0" cy="8" rx="${rx}" ry="${rx * 0.22}" fill="${col || '#7f8f4f'}" opacity=".35"/>`; }
  function tree(x, y, s, c) { return `<path d="M${x} ${y}v${-3 * s}" stroke="${P.wood}" stroke-width="${1.2 * s}"/><circle cx="${x}" cy="${y - 6 * s}" r="${4 * s}" fill="${c || '#5f8f45'}" stroke="${INK}" stroke-width=".6"/>`; }
  function pine(x, y, s, c) { return `<path d="M${x} ${y}l${-4 * s} 0 ${4 * s} ${-13 * s} ${4 * s} ${13 * s}z" fill="${c || '#3f6f44'}" stroke="${INK}" stroke-width=".6"/>`; }

  function human(L, walls, color, seed) {
    let s = ground(28 + L * 7);
    if (L === 1) {
      s += `<path d="M14 6h16l-4-6H10z" fill="#d9c27a" stroke="${INK}" stroke-width=".6" opacity=".9"/>`;
      s += house(-12, 6, 12, 9, null, null, 0) + house(3, 8, 13, 10, null, null, 1) + house(-2, -2, 10, 8, null, null, 2);
      s += tree(18, 6, 1) + tree(-22, 7, 0.8);
      if (walls) s += palisade(26, 10);
      s += flag(-2, -16, color, 0.9);
    } else if (L === 2) {
      s += house(-16, 2, 11, 9, null, null, 0) + house(14, 3, 12, 9, null, null, 2) + house(-4, -6, 10, 8, null, null, 1);
      s += tower(6, -4, 7, 18, 'cone');
      s += house(-20, 10, 10, 8, null, null, 3) + house(0, 11, 13, 9, null, null, 0) + house(19, 11, 10, 8, null, null, 1);
      s += walls ? wallArc(32, 14, 7, null, true, false) : palisade(32, 14);
      s += flag(6, -34, color, 1);
    } else if (L === 3) {
      s += tower(0, -8, 14, 30, 'flat') + house(-14, -6, 11, 9, null, null, 1) + house(15, -5, 12, 9, null, null, 2);
      s += house(-22, 4, 11, 8, null, null, 0) + house(22, 5, 11, 8, null, null, 3) + house(-8, 4, 10, 8, null, null, 2) + house(8, 5, 10, 8, null, null, 0);
      s += wallArc(36, 16, 11, null, true, true);
      s += flag(0, -41, color, 1.1);
    } else if (L === 4) {
      s += tower(-9, -10, 9, 34, 'cone') + tower(9, -10, 9, 34, 'cone') + `<path d="M-9 -10h18v-20h-18z" fill="${P.stone}" stroke="${INK}" stroke-width=".9"/><path d="M-5 -30l5-9 5 9z" fill="#c4643f" stroke="${INK}" stroke-width=".8"/>`;
      s += house(-24, -4, 12, 10, null, null, 1) + house(24, -3, 12, 10, null, null, 2) + house(-30, 6, 11, 8, null, null, 0) + house(30, 7, 11, 8, null, null, 3);
      s += house(-14, 6, 11, 9, null, null, 2) + house(14, 7, 11, 9, null, null, 0);
      s += wallArc(42, 18, 12, null, true, true);
      s += flag(-9, -58, color, 1.15) + flag(9, -58, color, 1.15);
    } else {
      s += `<path d="M-20 -8h40v-26h-40z" fill="${P.stone}" stroke="${INK}" stroke-width="1"/><rect x="5" y="-34" width="15" height="26" fill="${P.stoneS}" opacity=".6"/>`;
      s += tower(-20, -6, 11, 44, 'blue') + tower(20, -6, 11, 44, 'blue') + tower(0, -30, 13, 26, 'blue');
      s += `<path d="M-6 -12a6 6 0 0112 0v4h-12z" fill="#e8b93a" stroke="${INK}" stroke-width=".8"/>`;
      s += house(-34, 2, 12, 10, null, null, 1) + house(34, 3, 12, 10, null, null, 2) + house(-22, 8, 11, 9, null, null, 0) + house(22, 9, 11, 9, null, null, 3) + house(0, 9, 13, 9, null, null, 1);
      s += wallArc(48, 20, 13, null, true, true);
      s += flag(-20, -66, color, 1.2) + flag(20, -66, color, 1.2) + flag(0, -80, '#e8b93a', 1.3);
    }
    return s;
  }
  function elf(L, walls, color) {
    const leaf = '#4f8f4a', leafD = '#3d7339', ivory = '#f3ecd8', teal = '#3e8f86';
    let s = ground(30 + L * 7, '#5f8f45');
    // 大樹
    const th = 22 + L * 9;
    s += `<path d="M-4 8c1-10 1-${th - 8} 4-${th}c3 ${th - 8 - 0} 3 ${th - 8} 4 ${th}z" fill="#8a6a44" stroke="${INK}" stroke-width=".9"/>`;
    s += `<ellipse cx="0" cy="${-th}" rx="${14 + L * 4}" ry="${10 + L * 2.5}" fill="${leaf}" stroke="${INK}" stroke-width=".9"/><ellipse cx="-${6 + L}" cy="${-th - 3}" rx="${8 + L * 2}" ry="${6 + L}" fill="#6aa65a" opacity=".8"/>`;
    // 塔（白い尖塔）
    const spire = (x, h, w) => `<path d="M${x - w / 2} 8v-${h}h${w}v${h}z" fill="${ivory}" stroke="${INK}" stroke-width=".8"/><path d="M${x - w / 2 - 1.5} ${8 - h}L${x} ${8 - h - w * 2.4}L${x + w / 2 + 1.5} ${8 - h}z" fill="${teal}" stroke="${INK}" stroke-width=".8"/><circle cx="${x}" cy="${8 - h * 0.6}" r="1.1" fill="#f0c860"/>`;
    if (L >= 2) s += spire(-18, 16 + L * 3, 6) + spire(18, 14 + L * 3, 6);
    if (L >= 3) s += spire(-30, 12 + L * 2, 5) + spire(30, 11 + L * 2, 5);
    s += `<path d="M-10 8v-8a10 10 0 0120 0v8z" fill="${ivory}" stroke="${INK}" stroke-width=".8"/><path d="M-3 8v-5a3 3 0 016 0v5z" fill="#6b4522"/>`;
    s += pine(-26, 10, 0.9, leafD) + pine(26, 10, 0.8, leafD);
    if (walls) s += `<path d="M-${34 + L * 3} 12Q0 22 ${34 + L * 3} 12" fill="none" stroke="#8a6a44" stroke-width="3"/><path d="M-${34 + L * 3} 12Q0 22 ${34 + L * 3} 12" fill="none" stroke="${leaf}" stroke-width="1.5" stroke-dasharray="3 3"/>`;
    s += flag(0, -th - 8 - L * 2, color, 1);
    return s;
  }
  function dwarf(L, walls, color) {
    const rock = '#8d8170', rockD = '#5f554a', rockL = '#ab9f8a';
    let s = ground(32 + L * 6, '#7a6f5f');
    const w = 30 + L * 7, h = 26 + L * 8;
    s += `<path d="M-${w} 10L-${w * 0.55} -${h * 0.7}L-${w * 0.2} -${h}L${w * 0.25} -${h * 0.82}L${w * 0.6} -${h * 0.55}L${w} 10z" fill="${rock}" stroke="${INK}" stroke-width="1"/>`;
    s += `<path d="M-${w * 0.2} -${h}L-${w * 0.05} -${h * 0.6}L${w * 0.25} -${h * 0.82}" fill="none" stroke="${rockL}" stroke-width="1.2"/><path d="M${w * 0.25} -${h * 0.82}L${w * 0.6} -${h * 0.55}L${w} 10L${w * 0.3} 10z" fill="${rockD}" opacity=".55"/>`;
    s += `<path d="M-${w * 0.2} -${h}l4 6 4-3 4 5 5-4" fill="none" stroke="#f3efe6" stroke-width="2.2" stroke-linejoin="round"/>`;
    // 門
    const gw = 10 + L * 2;
    s += `<path d="M-${gw} 10v-${gw * 1.2}h${gw * 2}v${gw * 1.2}z" fill="${rockD}" stroke="${INK}" stroke-width="1"/><path d="M-${gw * 0.6} 10v-${gw * 0.9}a${gw * 0.6} ${gw * 0.6} 0 01${gw * 1.2} 0v${gw * 0.9}z" fill="#c79a3b" stroke="${INK}" stroke-width=".9"/>`;
    s += `<path d="M0 10v-${gw * 1.4}" stroke="${INK}" stroke-width=".7"/><circle cx="0" cy="-${gw * 0.4}" r="1.6" fill="#7a5a14"/>`;
    s += `<rect x="-${gw + 2}" y="-${gw * 1.2 + 3}" width="${gw * 2 + 4}" height="3.5" fill="${rockL}" stroke="${INK}" stroke-width=".8"/>`;
    // 煙突と灯
    s += `<rect x="${w * 0.35}" y="-${h * 0.6}" width="4" height="9" fill="${rockD}" stroke="${INK}" stroke-width=".7"/><circle class="smoke" cx="${w * 0.35 + 2}" cy="-${h * 0.6 + 4}" r="3" fill="#cfc8bb" opacity=".6"/>`;
    if (L >= 2) s += `<rect x="-${w * 0.5}" y="-${h * 0.35}" width="3" height="4" fill="#f0a040"/><rect x="${w * 0.15}" y="-${h * 0.45}" width="3" height="4" fill="#f0a040"/>`;
    if (L >= 3) s += `<rect x="-${w * 0.32}" y="-${h * 0.62}" width="3" height="4" fill="#f0a040"/><rect x="${w * 0.45}" y="-${h * 0.25}" width="3" height="4" fill="#f0a040"/>`;
    if (walls) s += wallArc(w * 0.75, 18, 8 + walls * 2, '#a99d86', false, walls >= 2);
    s += flag(-w * 0.2, -h + 1, color, 1.05);
    return s;
  }
  function march(L, walls, color) {
    const st = '#6a6460', stS = '#4c4744', dark = '#2e2a28';
    let s = ground(30 + L * 7, '#6f6a50');
    const keepH = 22 + L * 8;
    s += `<rect x="-11" y="-${keepH}" width="22" height="${keepH + 6}" fill="${st}" stroke="${INK}" stroke-width="1"/><rect x="3" y="-${keepH}" width="8" height="${keepH + 6}" fill="${stS}" opacity=".8"/>`;
    for (let k = -11; k < 11; k += 5) s += `<rect x="${k}" y="-${keepH + 4}" width="3" height="4" fill="${st}" stroke="${INK}" stroke-width=".6"/>`;
    s += `<rect x="-3" y="-${keepH * 0.6}" width="2.5" height="5" fill="#e07a3a"/><rect x="3" y="-${keepH * 0.4}" width="2.5" height="5" fill="#e07a3a"/>`;
    if (L >= 2) s += tower(-20, 6, 9, 18 + L * 4, 'flat', st, stS) + tower(20, 6, 9, 18 + L * 4, 'flat', st, stS);
    if (L >= 3) s += tower(-32, 10, 8, 14 + L * 3, 'flat', st, stS) + tower(32, 10, 8, 14 + L * 3, 'flat', st, stS);
    s += `<path d="M-14 -${keepH * 0.3}h-4v6h4M14 -${keepH * 0.3}h4v6h-4" fill="${dark}"/>`;
    s += wallArc(30 + L * 4, 16, 9 + walls * 2, st, true, false);
    // 黒鉄の旗印
    s += `<path d="M-5 -${keepH * 0.85}h10v8l-5 3-5-3z" fill="${dark}" stroke="#9a2b2b" stroke-width="1"/>`;
    s += flag(0, -keepH - 4, color, 1.15);
    return s;
  }
  function republic(L, walls, color, id) {
    const white = '#f6f1e4', whiteS = '#ddd3bd', blue = '#4a6fa5', domeC = '#5d8fc4';
    let s = ground(30 + L * 7, '#8fa66a');
    const box = (x, y, w, h, roof) => `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="${white}" stroke="${INK}" stroke-width=".8"/><rect x="${x + w / 4}" y="${y - h}" width="${w / 4}" height="${h}" fill="${whiteS}" opacity=".7"/>` + (roof ? `<path d="M${x - w / 2 - 1} ${y - h}h${w + 2}l-${w / 2 + 1} -${w * 0.45}z" fill="${roof}" stroke="${INK}" stroke-width=".8"/>` : '');
    if (id === 'marea') {
      // 灯台の島
      s += box(-14, 8, 12, 10, '#c4643f') + box(14, 9, 12, 9, blue) + box(-2, 10, 10, 8, '#c4643f');
      s += `<path d="M-4 0l2-34h6l2 34z" fill="${white}" stroke="${INK}" stroke-width=".9"/><path d="M-2 -10h6M-2.6 -20h7.2" stroke="#b5463c" stroke-width="3"/><rect x="-3" y="-41" width="8" height="7" fill="#f0c860" stroke="${INK}" stroke-width=".8"/><path d="M-4 -41l5-6 5 6z" fill="${blue}" stroke="${INK}" stroke-width=".8"/>`;
      s += `<circle class="lamp" cx="1" cy="-37.5" r="7" fill="#fff4b0" opacity=".35"/>`;
      if (L >= 3) s += box(26, 12, 10, 8, '#c4643f') + box(-26, 12, 10, 8, blue);
      s += flag(1, -47, color, 0.95);
      return s;
    }
    s += box(-20, 2, 14, 12, '#c4643f') + box(20, 3, 14, 12, '#c4643f');
    s += `<rect x="-12" y="-14" width="24" height="18" fill="${white}" stroke="${INK}" stroke-width=".9"/><path d="M-12 -14a12 12 0 0124 0z" fill="${domeC}" stroke="${INK}" stroke-width=".9"/><path d="M0 -26v-6" stroke="${INK}" stroke-width="1"/><circle cx="0" cy="-33" r="1.8" fill="#e8b93a"/>`;
    for (let k = -9; k <= 9; k += 4.5) s += `<rect x="${k - 0.8}" y="-10" width="1.6" height="12" fill="${whiteS}"/>`;
    if (L >= 3) s += `<path d="M28 8v-30h5v30z" fill="${white}" stroke="${INK}" stroke-width=".8"/><path d="M27 -22l3.5-8 3.5 8z" fill="${blue}" stroke="${INK}" stroke-width=".8"/>` + box(-32, 9, 12, 9, blue);
    if (L >= 4) s += box(-8, 12, 12, 8, '#c4643f') + box(8, 12, 12, 8, blue) + `<path d="M-40 -2v-26h5v26z" fill="${white}" stroke="${INK}" stroke-width=".8"/><path d="M-41 -28l3.5-8 3.5 8z" fill="#c4643f" stroke="${INK}" stroke-width=".8"/>`;
    // 港の帆柱
    s += `<path d="M36 16v-18M42 17v-14" stroke="${P.wood}" stroke-width="1.2"/><path d="M36 -1l6 4-6 3z" fill="${white}" stroke="${INK}" stroke-width=".5"/>`;
    if (walls) s += wallArc(30 + L * 3, 18, 6 + walls * 2, white, true, false);
    s += flag(0, -34, color, 1.1);
    return s;
  }
  function crystalVillage(L, walls, color) {
    let s = ground(30 + L * 6, '#8aa0a8');
    s += `<path d="M-30 10l10-22 8 12 10-20 10 16 8-8 14 22z" fill="#9aa8b0" stroke="${INK}" stroke-width=".9"/>`;
    const cr = (x, y, h, r) => `<path d="M${x} ${y}l${-3 * r} ${-h * 0.4} ${3 * r} ${-h} ${3 * r} ${h}z" fill="#7fe3f2" stroke="#1d6f80" stroke-width=".8" transform="rotate(${(x % 7) * 3} ${x} ${y})"/>`;
    s += cr(-14, 2, 18, 1.1) + cr(-8, 4, 12, 0.8) + cr(16, 4, 16, 1) + cr(22, 6, 10, 0.7);
    s += `<circle class="glow" cx="-12" cy="-8" r="10" fill="#a8f2ff" opacity=".25"/>`;
    s += house(-2, 10, 11, 8, '#5b8fa0', null, 0) + house(10, 12, 10, 7, '#5b8fa0', null, 1) + house(-20, 13, 10, 7, '#5b8fa0', null, 2);
    if (walls) s += palisade(30, 16);
    s += flag(-2, -6, color, 0.9);
    return s;
  }
  // 都市の絵（owner の色の旗）
  function cityArt(id, style, L, walls, color) {
    switch (style) {
      case 'elf': return elf(L, walls, color);
      case 'dwarf': return dwarf(L, walls, color);
      case 'march': return march(L, walls, color);
      case 'republic': return republic(L, walls, color, id);
      case 'village': return crystalVillage(L, walls, color);
      default: return human(L, walls, color);
    }
  }

  // ---------------------------------------------------------------- 隊商・船・軍勢
  function wagon(color) {
    return `<g class="wagon"><ellipse cx="0" cy="6" rx="13" ry="3" fill="#000" opacity=".18"/>` +
      `<path d="M-11 1h15v-6c0-4-3.5-6-7.5-6S-11 -9-11 -5z" fill="#efe3c8" stroke="${INK}" stroke-width=".9"/>` +
      `<path d="M-11 -3h15" stroke="${color}" stroke-width="3"/>` +
      `<rect x="-12" y="0" width="17" height="3.2" fill="#8a5a33" stroke="${INK}" stroke-width=".6"/>` +
      `<circle cx="-8" cy="4.5" r="2.8" fill="#6b4522" stroke="${INK}" stroke-width=".6"/><circle cx="2" cy="4.5" r="2.8" fill="#6b4522" stroke="${INK}" stroke-width=".6"/>` +
      `<path d="M5 2l4 0M9 4c0-4 1-6 3-7l3 1-1 3-2 0 0 3z" fill="#8a6a44" stroke="${INK}" stroke-width=".7"/><path d="M10 4v3M13 4v3" stroke="${INK}" stroke-width="1"/></g>`;
  }
  function ship(color) {
    return `<g class="ship"><path d="M-13 1h26l-4 6h-18z" fill="#8a5a33" stroke="${INK}" stroke-width=".9"/><path d="M0 1v-20" stroke="${INK}" stroke-width="1.1"/>` +
      `<path d="M0.5 -18c7 3 8 11 1 16z" fill="#f4ead2" stroke="${INK}" stroke-width=".8"/><path d="M1 -12c4 1.5 5 5 .8 8" fill="none" stroke="${color}" stroke-width="2.4"/>` +
      `<path d="M0 -20l6 2-6 2z" fill="${color}"/><path d="M-16 7c4 2 8-1 12 1s8 2 12 0 6-1 8 0" fill="none" stroke="#f4fbff" stroke-width="1" opacity=".8"/></g>`;
  }
  function army(color, n) {
    const k = n >= 20 ? 3 : n >= 8 ? 2 : 1;
    const sol = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-2.4 0v-6h4.8v6z" fill="${color}" stroke="${INK}" stroke-width=".7"/><circle cx="0" cy="-8" r="2.4" fill="#cfd6dd" stroke="${INK}" stroke-width=".6"/><path d="M3 2v-14" stroke="${INK}" stroke-width=".9"/><path d="M3 -12l-1.4 2.6h2.8z" fill="#cfd6dd" stroke="${INK}" stroke-width=".5"/></g>`;
    let s = `<g class="army"><ellipse cx="0" cy="3" rx="${10 + k * 5}" ry="3.5" fill="#000" opacity=".2"/>`;
    const pos = k === 1 ? [[-4, 2], [4, 2]] : k === 2 ? [[-9, 2], [-1, 3], [7, 2], [-5, -2], [3, -2]] : [[-14, 2], [-6, 3], [2, 3], [10, 2], [-10, -2], [-2, -2], [6, -2], [14, -1]];
    pos.forEach(p => { s += sol(p[0], p[1]); });
    s += `<path d="M-${4 + k * 2} -2v-22" stroke="${INK}" stroke-width="1.2"/><path class="pennant" d="M-${4 + k * 2} -24h14l-3 4 3 4h-14z" fill="${color}" stroke="${INK}" stroke-width=".8"/>`;
    s += `</g>`;
    return s;
  }
  function aidWagon() { return wagon('#f4ead2') + `<path d="M-3 -16v-8" stroke="${INK}" stroke-width="1"/><path d="M-3 -24h8v5h-8z" fill="#fff" stroke="${INK}" stroke-width=".7"/><path d="M1 -22.8c.6-.9 2.2-.5 1.6.8L1 -20l-1.6-1.2c-.6-1.3 1-1.7 1.6-.8z" fill="#d9584a"/>`; }

  // ---------------------------------------------------------------- 出来事の挿絵（300×140）
  function sky(top, bottom) {
    const id = 'g' + Math.random().toString(36).slice(2, 8);
    return { id, defs: `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>` };
  }
  function frame(inner, defs) {
    return `<svg viewBox="0 0 300 140" class="vig" xmlns="http://www.w3.org/2000/svg"><defs>${defs || ''}</defs>${inner}<rect x="1.5" y="1.5" width="297" height="137" rx="6" fill="none" stroke="${INK}" stroke-width="2"/><rect x="6" y="6" width="288" height="128" rx="4" fill="none" stroke="#c9a85a" stroke-width="1"/></svg>`;
  }
  function hills(col, y) { return `<path d="M0 ${y}Q60 ${y - 26} 120 ${y - 6}T240 ${y - 10}T300 ${y - 4}V140H0z" fill="${col}"/>`; }
  function banner(x, y, color, h, tilt) {
    return `<g transform="translate(${x} ${y}) rotate(${tilt || 0})"><path d="M0 0v-${h}" stroke="${INK}" stroke-width="2"/><path d="M0 -${h}h26v30l-13 -7 -13 7z" fill="${color}" stroke="${INK}" stroke-width="1.2"/><circle cx="13" cy="-${h - 12}" r="5" fill="#f0c860" opacity=".85"/></g>`;
  }
  const VIG = {
    trade(a, b) {
      const s = sky('#f6dca0', '#f3ecd8');
      return frame(`<rect width="300" height="140" fill="url(#${s.id})"/><circle cx="240" cy="40" r="18" fill="#f8c860" opacity=".8"/>${hills('#b9c48a', 112)}${hills('#9bb065', 128)}
        <path d="M0 122Q150 100 300 118" fill="none" stroke="#c9a46a" stroke-width="8" opacity=".8"/>
        <g transform="translate(150 112) scale(2.4)">${wagon(a)}</g><g transform="translate(64 116) scale(1.5)">${wagon(b)}</g>
        <g transform="translate(110 70) scale(1.4)"><use href="#i-gold" width="24" height="24"/></g><g transform="translate(176 58) scale(1.1)"><use href="#i-gold" width="24" height="24"/></g>`, s.defs);
    },
    upgrade(color, style, L) {
      const s = sky('#7fb0d6', '#f3ecd8');
      let fw = '';
      [[70, 40, '#f0c860'], [230, 34, '#d9584a'], [150, 22, '#7fe3f2']].forEach(([x, y, c]) => { for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; fw += `<path d="M${x} ${y}l${Math.cos(a) * 16} ${Math.sin(a) * 16}" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`; } });
      return frame(`<rect width="300" height="140" fill="url(#${s.id})"/>${fw}${hills('#9bb065', 126)}<g transform="translate(150 112) scale(1.55)">${cityArt('x', style, L, 1, color)}</g>`, s.defs);
    },
    war(a, b) {
      const s = sky('#5a2a22', '#d98a52');
      return frame(`<rect width="300" height="140" fill="url(#${s.id})"/><circle cx="150" cy="96" r="60" fill="#f0a040" opacity=".25"/>${hills('#3b2f22', 120)}
        ${banner(70, 128, a, 90, -12)}${banner(230, 128, b, 90, 12)}
        <g transform="translate(150 70) scale(3.2) translate(-12 -12)"><use href="#i-swords" width="24" height="24"/></g>`, s.defs);
    },
    capture(color, style, L) {
      const s = sky('#6b3a2a', '#e0a060');
      let smoke = '';
      for (let k = 0; k < 6; k++) smoke += `<circle cx="${100 + k * 22}" cy="${40 - (k % 3) * 8}" r="${12 + k % 3 * 5}" fill="#5a4a40" opacity=".35"/>`;
      return frame(`<rect width="300" height="140" fill="url(#${s.id})"/>${smoke}${hills('#4a3b2e', 126)}<g transform="translate(150 114) scale(1.5)">${cityArt('x', style, L, 1, color)}</g>
        <g transform="translate(232 70) rotate(-14)"><rect x="-38" y="-16" width="76" height="32" rx="3" fill="none" stroke="#b5463c" stroke-width="3"/><text x="0" y="8" text-anchor="middle" font-size="22" font-weight="700" fill="#b5463c" font-family="serif">함락</text></g>`, s.defs);
    },
    ally(a, b) {
      const s = sky('#a8c8e0', '#f3ecd8');
      let chain = '';
      for (let k = 0; k < 5; k++) chain += `<ellipse cx="${118 + k * 16}" cy="70" rx="9" ry="5.5" fill="none" stroke="#c9962a" stroke-width="3.2"/>`;
      return frame(`<rect width="300" height="140" fill="url(#${s.id})"/>${hills('#9bb065', 126)}
        <g transform="translate(78 72) scale(3) translate(-12 -12)"><use href="#i-shield" width="24" height="24"/></g>
        <g transform="translate(222 72) scale(3) translate(-12 -12)"><path d="M12 3c4 0 7 1.4 8 2 0 7-3 12-8 16C7 17 4 12 4 5c1-.6 4-2 8-2z" fill="${b}" stroke="#1a1a1a" stroke-width="1.2"/><path d="M12 6v12M7 10h10" stroke="#f0c860" stroke-width="1.5"/></g>${chain}`, s.defs).replace('#2f62b8', a);
    },
    vassal(lord, v) {
      const s = sky('#c8b6e0', '#f3ecd8');
      return frame(`<rect width="300" height="140" fill="url(#${s.id})"/>${hills('#9bb065', 126)}
        ${banner(110, 130, lord, 100, 0)}${banner(190, 130, v, 64, 8)}
        <g transform="translate(150 34) scale(2) translate(-12 -12)"><use href="#i-crown" width="24" height="24"/></g>`, s.defs);
    },
    peace(a, b) {
      const s = sky('#cfe3d0', '#f3ecd8');
      return frame(`<rect width="300" height="140" fill="url(#${s.id})"/>${hills('#9bb065', 126)}${banner(80, 128, a, 76, -6)}${banner(220, 128, b, 76, 6)}
        <path d="M128 70c10-14 34-14 44 0-8 10-36 10-44 0z" fill="#f6f1e4" stroke="${INK}" stroke-width="1.2"/><path d="M150 64l6-12 4 2-6 11" fill="#f6f1e4" stroke="${INK}" stroke-width="1"/><path d="M168 74l14 6" stroke="#5f8f45" stroke-width="2.4"/><circle cx="178" cy="77" r="2.4" fill="#5f8f45"/><circle cx="184" cy="81" r="2.2" fill="#5f8f45"/>`, s.defs);
    },
    intent(color) {
      const s = sky('#3a3040', '#8a6a6a');
      return frame(`<rect width="300" height="140" fill="url(#${s.id})"/>${hills('#2e2a28', 120)}
        <g opacity=".9">${banner(150, 130, color, 96, 0)}</g><path d="M40 110Q150 40 260 108" fill="none" stroke="#d9584a" stroke-width="3" stroke-dasharray="8 6"/><path d="M252 98l10 10-14 2" fill="none" stroke="#d9584a" stroke-width="3"/>
        <circle cx="70" cy="40" r="3" fill="#ffd27a"/><circle cx="230" cy="30" r="2" fill="#ffd27a"/>`, s.defs);
    },
    world(k, g) {
      const s = sky(k === 'harvest' || k === 'mine' || k === 'sheep' ? '#b9a27a' : '#f6dca0', '#f3ecd8');
      const big = `<g transform="translate(150 76) scale(3.4) translate(-12 -12)"><use href="#i-${g}" width="24" height="24"/></g>`;
      const mark = k === 'harvest' || k === 'mine' || k === 'sheep' ? `<path d="M110 36l80 80M190 36l-80 80" stroke="#b5463c" stroke-width="6" opacity=".7" stroke-linecap="round"/>` : `<path d="M90 30l8 14M210 30l-8 14M150 14v14" stroke="#e8b93a" stroke-width="4" stroke-linecap="round"/>`;
      return frame(`<rect width="300" height="140" fill="url(#${s.id})"/>${hills('#b9c48a', 128)}${big}${mark}`, s.defs);
    },
    council(color) {
      const s = sky('#2f3a5a', '#c9a46a');
      let ban = '';
      ['#2e8048', '#6c4aa3', '#bd7424', '#a3873c', '#5f7d8f'].forEach((c, i) => { ban += banner(40 + i * 54, 132, c, 70 + (i % 2) * 10, 0); });
      return frame(`<rect width="300" height="140" fill="url(#${s.id})"/><path d="M0 140V60l40-30 40 30 40-30 40 30 40-30 40 30 60-30v110z" fill="#5a4a3a" opacity=".5"/>${ban}
        <g transform="translate(150 40) scale(2.4) translate(-12 -12)"><use href="#i-crown" width="24" height="24"/></g>`, s.defs);
    },
    routecut() {
      const s = sky('#b9a27a', '#f3ecd8');
      return frame(`<rect width="300" height="140" fill="url(#${s.id})"/>${hills('#9bb065', 126)}<path d="M20 110Q150 70 280 110" fill="none" stroke="#8a6a44" stroke-width="6" stroke-dasharray="14 8"/><path d="M134 72l32 32M166 72l-32 32" stroke="#b5463c" stroke-width="7" stroke-linecap="round"/><g transform="translate(70 104) scale(1.6)">${wagon('#888')}</g>`, s.defs);
    },
    hunger() {
      const s = sky('#b9a27a', '#efe3c8');
      return frame(`<rect width="300" height="140" fill="url(#${s.id})"/>${hills('#a89a70', 126)}<path d="M110 120v-50l40-24 40 24v50z" fill="#c9a46a" stroke="${INK}" stroke-width="1.5"/><path d="M136 120v-26h28v26z" fill="#4a3424"/><path d="M190 40l20 20M210 40l-20 20" stroke="#b5463c" stroke-width="5" stroke-linecap="round"/>`, s.defs);
    }
  };

  RF4.Art = { ICONS, spriteSheet, icon, cityArt, wagon, ship, army, aidWagon, VIG, INK };
})(typeof window !== 'undefined' ? window : globalThis);
