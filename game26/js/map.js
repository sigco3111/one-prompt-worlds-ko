// REALMFORGE IV — REALMS ／ 地図：地形（一度だけ描いて画像にする）、勢力の色（キャンバス）、動くもの（SVG）
(function (G) {
  'use strict';
  const RF4 = G.RF4 = G.RF4 || {};
  const D = RF4.data, Art = RF4.Art;
  const { CITIES, CITY_IDS, EDGES, FACTIONS } = D;
  const INK = '#3b2f22';
  const EXT = { x: -160, y: -140, w: 1920, h: 1180 };   // 描く範囲（見える範囲より広い）

  // ---------------------------------------------------------------- 地形の形
  function smooth(pts, closed) {
    // Catmull-Rom → ベジェ
    const n = pts.length;
    let d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      const q0 = closed || i > 0 ? p0 : p1, q3 = closed || i < n - 2 ? p3 : p2;
      const c1 = [p1[0] + (p2[0] - q0[0]) / 6, p1[1] + (p2[1] - q0[1]) / 6];
      const c2 = [p2[0] - (q3[0] - p1[0]) / 6, p2[1] - (q3[1] - p1[1]) / 6];
      d += 'C' + c1[0].toFixed(1) + ' ' + c1[1].toFixed(1) + ' ' + c2[0].toFixed(1) + ' ' + c2[1].toFixed(1) + ' ' + p2[0] + ' ' + p2[1];
    }
    return d + (closed ? 'Z' : '');
  }
  const COAST = [[-170, 772], [-60, 788], [40, 806], [130, 796], [210, 774], [280, 760], [335, 752], [400, 770], [462, 792], [522, 782], [560, 750],
    [584, 706], [602, 668], [628, 648], [680, 650], [740, 640], [800, 628], [860, 634], [920, 622], [980, 630], [1040, 646], [1100, 652], [1150, 664],
    [1172, 690], [1168, 730], [1186, 770], [1232, 800], [1300, 814], [1380, 806], [1460, 820], [1540, 812], [1640, 824], [1780, 816]];
  const SEA_PATH = smooth(COAST, false) + 'L1780 1060L-170 1060Z';
  const ISLAND = [[836, 782], [848, 760], [878, 750], [912, 758], [930, 784], [908, 810], [872, 814], [846, 802]];
  const ISLAND_PATH = smooth(ISLAND, true);
  const ZONES = {
    mountain: [[250, 120], [300, 50], [520, 18], [760, 22], [950, 30], [1160, 36], [1460, 56], [1580, 130], [1520, 250], [1400, 280], [1260, 258], [1160, 226], [1070, 186], [990, 196], [890, 252], [790, 270], [660, 252], [530, 268], [400, 262], [300, 226]],
    forest: [[-60, 250], [80, 226], [220, 236], [370, 262], [480, 312], [520, 420], [490, 540], [440, 640], [380, 700], [270, 716], [140, 730], [10, 714], [-80, 560]],
    hills: [[930, 470], [1060, 430], [1200, 400], [1360, 370], [1520, 380], [1640, 450], [1620, 610], [1460, 690], [1300, 660], [1180, 610], [1060, 600], [960, 560]],
    waste: [[1170, 150], [1300, 120], [1460, 150], [1520, 260], [1420, 330], [1280, 340], [1180, 300], [1130, 220]],
    plains: [[540, 330], [700, 300], [880, 320], [960, 420], [930, 560], [800, 600], [660, 590], [560, 520], [520, 420]],
    tundra: [[930, 60], [1060, 50], [1110, 120], [1060, 170], [960, 160]]
  };
  const RIVERS = [
    { pts: [[780, 232], [760, 300], [742, 360], [742, 412], [726, 472], [700, 532], [672, 590], [654, 644]], w: [1.2, 4.2] },
    { pts: [[1296, 252], [1244, 330], [1186, 398], [1136, 470], [1104, 560], [1112, 650]], w: [1.2, 3.8] },
    { pts: [[452, 232], [400, 300], [330, 360], [300, 428], [312, 520], [300, 620], [302, 700], [300, 758]], w: [1, 3.6] }
  ];
  const LABELS = [
    { t: '옛　숲', x: 150, y: 560, s: 30, r: -8 }, { t: '재의　봉우리', x: 600, y: 64, s: 26, r: -3 }, { t: '흑철의 황야', x: 1300, y: 300, s: 22, r: 4 },
    { t: '양의　언덕', x: 1290, y: 585, s: 22, r: -4 }, { t: '취　완', x: 1000, y: 712, s: 34, r: 0, sea: true }, { t: '남쪽　바다', x: 360, y: 880, s: 30, r: 0, sea: true },
    { t: '밀의　벌판', x: 845, y: 470, s: 20, r: -2 }, { t: '별의 골짜기', x: 1010, y: 168, s: 15, r: 0 }
  ];
  // 疑似乱数（地形の飾り用。ゲームの乱数とは別）
  let ds = 7;
  const dr = () => { ds = (ds * 16807) % 2147483647; return ds / 2147483647; };
  function inPoly(x, y, poly) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c;
    }
    return c;
  }
  function coastY(x) {
    for (let i = 0; i < COAST.length - 1; i++) {
      const [x0, y0] = COAST[i], [x1, y1] = COAST[i + 1];
      if (x >= Math.min(x0, x1) && x <= Math.max(x0, x1) && x0 < x1) return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
    }
    return 800;
  }
  function isSea(x, y) {
    if (inPoly(x, y, ISLAND)) return false;
    // 湾の東の岸（x が戻る区間）を考えて、点と多角形で判定
    return inPoly(x, y, COAST.concat([[1780, 1060], [-170, 1060]]));
  }
  function nearCity(x, y, r) { return CITY_IDS.some(c => Math.hypot(CITIES[c].x - x, CITIES[c].y - y) < r); }
  function nearRoad(x, y, r) {
    for (const e of EDGES) { if (e.type === 'sea') continue; for (const p of e.pts) if (Math.hypot(p[0] - x, p[1] - y) < r) return true; }
    return false;
  }
  function nearRiver(x, y, r) { return RIVERS.some(rv => rv.pts.some(p => Math.hypot(p[0] - x, p[1] - y) < r)); }

  // ---------------------------------------------------------------- 地形の SVG（一度だけ画像にする）
  function mountainGlyph(x, y, s) {
    const w = 18 * s, h = 16 * s;
    const peak = x + (dr() - 0.5) * 4 * s;
    return `<path d="M${x - w} ${y}L${peak} ${y - h}L${x + w} ${y}z" fill="#cdbf9f" stroke="${INK}" stroke-width="${1.1}" stroke-linejoin="round"/>` +
      `<path d="M${peak} ${y - h}L${x + w} ${y}L${x + w * 0.2} ${y}z" fill="#9c8c6c" opacity=".75"/>` +
      `<path d="M${peak - 3 * s} ${y - h + 5 * s}l${3 * s} -${5 * s} ${3.5 * s} ${4 * s}" fill="#f4efe2" stroke="none"/>` +
      `<path d="M${x + w * 0.45} ${y - h * 0.35}l${-3 * s} ${3 * s}M${x + w * 0.6} ${y - h * 0.18}l${-3 * s} ${3 * s}M${x + w * 0.3} ${y - h * 0.55}l${-2.5 * s} ${2.5 * s}" stroke="${INK}" stroke-width=".6" opacity=".6"/>`;
  }
  function treeGlyph(x, y, s, pine) {
    if (pine) return `<path d="M${x} ${y - 15 * s}l${6 * s} ${14 * s}h${-12 * s}z" fill="#4f7d47" stroke="${INK}" stroke-width=".8" stroke-linejoin="round"/><path d="M${x} ${y - 1 * s}v${3 * s}" stroke="${INK}" stroke-width="1"/>`;
    return `<path d="M${x} ${y}v${-4 * s}" stroke="#6b4522" stroke-width="${1.3 * s}"/><circle cx="${x}" cy="${y - 8 * s}" r="${5.5 * s}" fill="#6f9a52" stroke="${INK}" stroke-width=".8"/><path d="M${x - 3 * s} ${y - 9 * s}a${3 * s} ${3 * s} 0 0 1 ${4 * s} -${2 * s}" fill="none" stroke="#9cc070" stroke-width="1.2"/>`;
  }
  function hillGlyph(x, y, s) {
    return `<path d="M${x - 16 * s} ${y}q${16 * s} -${16 * s} ${32 * s} 0" fill="#d8c891" stroke="${INK}" stroke-width=".9"/><path d="M${x + 4 * s} ${y - 9 * s}q${6 * s} ${3 * s} ${9 * s} ${8 * s}" fill="none" stroke="${INK}" stroke-width=".6" opacity=".6"/>`;
  }
  function fieldGlyph(x, y, s, rot) {
    let st = '';
    for (let k = 0; k < 5; k++) st += `<path d="M${-12 * s} ${(-6 + k * 3) * s}h${24 * s}" stroke="#b49a4c" stroke-width=".8" opacity=".75"/>`;
    return `<g transform="translate(${x} ${y}) rotate(${rot}) skewX(-20)"><rect x="${-12 * s}" y="${-7 * s}" width="${24 * s}" height="${15 * s}" fill="${dr() < 0.5 ? '#e3cf86' : '#cfd88e'}" stroke="#8a7a4a" stroke-width=".7"/>${st}</g>`;
  }
  function waves(x, y) { return `<path d="M${x} ${y}q5 -4 10 0t10 0" fill="none" stroke="#5f8a8f" stroke-width="1.1" opacity=".55"/>`; }
  function serpent(x, y) {
    return `<g transform="translate(${x} ${y})" opacity=".85"><path d="M-60 8c10-18 22-18 30 0s20 18 30 0 20-18 30 0" fill="none" stroke="#4f7d78" stroke-width="7" stroke-linecap="round"/><path d="M-60 8c10-18 22-18 30 0s20 18 30 0 20-18 30 0" fill="none" stroke="#86b5a8" stroke-width="2.5" stroke-linecap="round"/>` +
      `<path d="M30 8c6-10 14-14 22-10l6 6-8 2" fill="#4f7d78" stroke="${INK}" stroke-width="1"/><circle cx="48" cy="1" r="1.4" fill="#f0c860"/><path d="M-36 -6l4-8 4 8M-6 -6l4-8 4 8" fill="#c9a85a" stroke="${INK}" stroke-width=".7"/></g>`;
  }
  function compass(x, y, r) {
    let s = `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#f1e4c6" stroke="${INK}" stroke-width="1.4"/><circle r="${r * 0.82}" fill="none" stroke="${INK}" stroke-width=".7"/>`;
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4, L = k % 2 ? r * 0.55 : r * 0.95, w = k % 2 ? 5 : 8;
      const ax = Math.sin(a) * L, ay = -Math.cos(a) * L, bx = Math.cos(a) * w, by = Math.sin(a) * w;
      s += `<path d="M0 0L${bx} ${by}L${ax} ${ay}z" fill="${k % 2 ? '#c9a85a' : '#3b2f22'}"/><path d="M0 0L${-bx} ${-by}L${ax} ${ay}z" fill="${k % 2 ? '#e8d6a0' : '#8a6a44'}"/>`;
    }
    s += `<text y="${-r - 6}" text-anchor="middle" font-size="16" font-family="serif" font-weight="700" fill="${INK}">북</text></g>`;
    return s;
  }
  function cartouche(x, y) {
    return `<g transform="translate(${x} ${y})"><path d="M0 0h300c-10 14-10 50 0 64H0c10-14 10-50 0-64z" fill="#f4e8cc" stroke="${INK}" stroke-width="1.6"/><path d="M8 6h284c-8 12-8 40 0 52H8c8-12 8-40 0-52z" fill="none" stroke="#c9a85a" stroke-width="1"/>` +
      `<text x="150" y="30" text-anchor="middle" font-size="22" font-family="'Nanum Myeongjo','Noto Serif KR','BIZ UDPMincho',serif" font-weight="700" fill="${INK}" letter-spacing="6">취완 제후 지도</text>` +
      `<text x="150" y="50" text-anchor="middle" font-size="11" font-family="serif" fill="#6b5a40" letter-spacing="3">THE REALMS OF THE EMERALD BAY</text></g>`;
  }
  function terrainSVG() {
    ds = 7;
    const W = EXT.w, H = EXT.h;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${EXT.x} ${EXT.y} ${W} ${H}">`;
    s += `<defs>
      <filter id="paper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .55  0 0 0 0 .45  0 0 0 0 .3  0 0 0 -.9 .55"/></filter>
      <filter id="blotch" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".008" numOctaves="3" seed="11" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .5  0 0 0 0 .38  0 0 0 0 .2  0 0 0 1.4 -.55"/></filter>
      <filter id="rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="5" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="9"/></filter>
      <filter id="wash" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="14"/></filter>
      <filter id="soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5"/></filter>
      <radialGradient id="vign" cx="50%" cy="48%" r="70%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#3b2410" stop-opacity=".45"/></radialGradient>
      <linearGradient id="seaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b3cdc4"/><stop offset="1" stop-color="#7fa6a6"/></linearGradient>
      <clipPath id="landClip"><path d="M${EXT.x} ${EXT.y}H${EXT.x + W}V${EXT.y + H}H${EXT.x}Z ${SEA_PATH}" clip-rule="evenodd"/><path d="${ISLAND_PATH}"/></clipPath>
    </defs>`;
    // 紙
    s += `<rect x="${EXT.x}" y="${EXT.y}" width="${W}" height="${H}" fill="#eadbb5"/>`;
    s += `<rect x="${EXT.x}" y="${EXT.y}" width="${W}" height="${H}" filter="url(#blotch)" opacity=".55"/>`;
    // 地域の色
    s += `<g clip-path="url(#landClip)">`;
    s += `<path d="${smooth(ZONES.forest, true)}" fill="#7da35c" opacity=".42" filter="url(#wash)"/>`;
    s += `<path d="${smooth(ZONES.mountain, true)}" fill="#a39070" opacity=".42" filter="url(#wash)"/>`;
    s += `<path d="${smooth(ZONES.hills, true)}" fill="#c8b46a" opacity=".38" filter="url(#wash)"/>`;
    s += `<path d="${smooth(ZONES.waste, true)}" fill="#6b5f55" opacity=".32" filter="url(#wash)"/>`;
    s += `<path d="${smooth(ZONES.plains, true)}" fill="#d9c97c" opacity=".38" filter="url(#wash)"/>`;
    s += `<path d="${smooth(ZONES.tundra, true)}" fill="#a8c8cc" opacity=".45" filter="url(#wash)"/>`;
    s += `</g>`;
    // 海
    s += `<g filter="url(#rough)"><path d="${SEA_PATH}" fill="url(#seaG)"/></g>`;
    s += `<path d="${SEA_PATH}" fill="none" stroke="#e9f2ec" stroke-width="14" opacity=".35" filter="url(#soft)"/>`;
    s += `<g filter="url(#rough)"><path d="${SEA_PATH}" fill="none" stroke="${INK}" stroke-width="2"/><path d="${ISLAND_PATH}" fill="#e6d6ac" stroke="${INK}" stroke-width="2"/></g>`;
    s += `<g filter="url(#rough)" opacity=".5"><path d="${SEA_PATH}" fill="none" stroke="#5f8a8f" stroke-width="1" transform="translate(0 9)"/><path d="${ISLAND_PATH}" fill="none" stroke="#5f8a8f" stroke-width="1" transform="translate(880 790) scale(1.14) translate(-880 -790)"/></g>`;
    // 波
    for (let i = 0; i < 260; i++) {
      const x = EXT.x + dr() * W, y = 600 + dr() * 460;
      if (isSea(x, y) && Math.hypot(x - 880, y - 785) > 60 && !nearCity(x, y, 40)) s += waves(x, y);
    }
    s += serpent(470, 900) + compass(1520, 872, 46) + cartouche(-120, -110);
    // 川
    RIVERS.forEach(rv => {
      const d = smooth(rv.pts, false);
      s += `<path d="${d}" fill="none" stroke="#7ea5ab" stroke-width="${rv.w[1] + 2.5}" stroke-linecap="round" opacity=".55"/><path d="${d}" fill="none" stroke="#5b8590" stroke-width="${rv.w[1]}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#c9e0dc" stroke-width="1" stroke-linecap="round" opacity=".8"/>`;
    });
    // 飾り（山・森・丘・畑）— 都市と道のまわりはあける
    const glyphs = [];
    const place = (zone, n, fn, minGap) => {
      const poly = ZONES[zone];
      for (let i = 0; i < n; i++) {
        const x = -150 + dr() * 1900, y = -120 + dr() * 1100;
        if (!inPoly(x, y, poly) || isSea(x, y)) continue;
        if (nearCity(x, y, 62) || nearRoad(x, y, 16) || nearRiver(x, y, 12)) continue;
        if (y < 98 && x < 190) continue;
        if (glyphs.some(g => Math.abs(g.x - x) < minGap && Math.abs(g.y - y) < minGap * 0.7)) continue;
        glyphs.push({ x, y, fn });
      }
    };
    place('mountain', 1400, (x, y) => mountainGlyph(x, y, 0.85 + dr() * 0.6), 26);
    place('forest', 1800, (x, y) => treeGlyph(x, y, 0.75 + dr() * 0.45, dr() < 0.35), 14);
    place('hills', 500, (x, y) => hillGlyph(x, y, 0.7 + dr() * 0.5), 30);
    place('plains', 200, (x, y) => fieldGlyph(x, y, 0.9 + dr() * 0.4, -20 + dr() * 40), 34);
    place('waste', 160, (x, y) => (dr() < 0.5 ? mountainGlyph(x, y, 0.6 + dr() * 0.3) : `<circle cx="${x}" cy="${y}" r="${2 + dr() * 2}" fill="#5f554a" opacity=".5"/>`), 22);
    // 散らばる木
    for (let i = 0; i < 260; i++) {
      const x = -100 + dr() * 1800, y = 240 + dr() * 560;
      if (isSea(x, y) || nearCity(x, y, 55) || nearRoad(x, y, 14) || nearRiver(x, y, 10)) continue;
      if (inPoly(x, y, ZONES.forest) || inPoly(x, y, ZONES.mountain)) continue;
      if (glyphs.some(g => Math.abs(g.x - x) < 14 && Math.abs(g.y - y) < 10)) continue;
      glyphs.push({ x, y, fn: (a, b) => treeGlyph(a, b, 0.6 + dr() * 0.3, dr() < 0.3) });
    }
    glyphs.sort((a, b) => a.y - b.y);
    glyphs.forEach(g => { s += g.fn(g.x, g.y); });
    // 道
    EDGES.forEach(e => {
      const d = 'M' + e.pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
      if (e.type === 'sea') s += `<path d="${d}" fill="none" stroke="#4f7d84" stroke-width="1.6" stroke-dasharray="2 7" stroke-linecap="round" opacity=".75"/>`;
      else s += `<path d="${d}" fill="none" stroke="#f3e7c8" stroke-width="6" stroke-linecap="round" opacity=".55"/><path d="${d}" fill="none" stroke="#8a6a44" stroke-width="2" stroke-dasharray="7 5" stroke-linecap="round"/>`;
    });
    // 地名
    LABELS.forEach(l => {
      s += `<text x="${l.x}" y="${l.y}" transform="rotate(${l.r} ${l.x} ${l.y})" text-anchor="middle" font-size="${l.s}" font-family="'Nanum Myeongjo','Noto Serif KR','BIZ UDPMincho',serif" font-style="italic" fill="${l.sea ? '#2f5560' : '#5a4630'}" opacity="${l.sea ? 0.6 : 0.55}" letter-spacing="2">${l.t}</text>`;
    });
    // 紙のざらつきと縁
    s += `<rect x="${EXT.x}" y="${EXT.y}" width="${W}" height="${H}" filter="url(#paper)" opacity=".5"/>`;
    s += `<rect x="${EXT.x}" y="${EXT.y}" width="${W}" height="${H}" fill="url(#vign)"/>`;
    s += `</svg>`;
    return s;
  }
  // 画像にする
  function buildBase(scale) {
    return new Promise((resolve) => {
      const svg = terrainSVG();
      const img = new Image();
      const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
      img.onload = () => {
        const cv = document.createElement('canvas');
        cv.width = Math.round(EXT.w * scale); cv.height = Math.round(EXT.h * scale);
        const g = cv.getContext('2d');
        g.drawImage(img, 0, 0, cv.width, cv.height);
        URL.revokeObjectURL(url);
        resolve(cv);
      };
      img.onerror = () => {
        const cv = document.createElement('canvas');
        cv.width = EXT.w; cv.height = EXT.h;
        const g = cv.getContext('2d');
        g.fillStyle = '#eadbb5'; g.fillRect(0, 0, cv.width, cv.height);
        g.translate(-EXT.x, -EXT.y);
        g.fillStyle = '#9fbfba'; g.fill(new Path2D(SEA_PATH));
        resolve(cv);
      };
      img.src = url;
    });
  }

  // ---------------------------------------------------------------- 勢力の色（キャンバス）
  const TW = 480, TH = 270; // 1600x900 を 1/3.33 で
  let landMask = null;
  function makeLandMask() {
    const cv = document.createElement('canvas');
    cv.width = TW; cv.height = TH;
    const g = cv.getContext('2d');
    g.scale(TW / 1600, TH / 900);
    g.fillStyle = '#fff';
    g.fillRect(0, 0, 1600, 900);
    g.globalCompositeOperation = 'destination-out';
    g.fill(new Path2D(SEA_PATH));
    g.globalCompositeOperation = 'source-over';
    g.fill(new Path2D(ISLAND_PATH));
    landMask = g.getImageData(0, 0, TW, TH).data;
  }
  function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function territory(S) {
    if (!landMask) makeLandMask();
    const cv = document.createElement('canvas');
    cv.width = TW; cv.height = TH;
    const g = cv.getContext('2d');
    const im = g.createImageData(TW, TH);
    const own = new Int16Array(TW * TH).fill(-1);
    const fidx = {};
    D.FACTION_IDS.forEach((f, i) => { fidx[f] = i; });
    const cs = CITY_IDS.map(c => ({ x: CITIES[c].x * TW / 1600, y: CITIES[c].y * TH / 900, o: S.c[c].owner, r: (40 + S.c[c].L * 14) * TW / 1600 }));
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
      const i = y * TW + x;
      if (landMask[i * 4 + 3] < 128) continue;
      let best = -1, bd = 1e9;
      for (let k = 0; k < cs.length; k++) {
        const c = cs[k];
        const d = Math.hypot(c.x - x, c.y - y) - c.r;
        if (d < bd) { bd = d; best = k; }
      }
      if (bd > 95 * TW / 1600) continue;
      own[i] = fidx[cs[best].o];
    }
    const cols = D.FACTION_IDS.map(f => hexRgb(FACTIONS[f].color));
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
      const i = y * TW + x;
      const o = own[i];
      if (o < 0) continue;
      const c = cols[o];
      let edge = false;
      if (x > 0 && own[i - 1] !== o) edge = true; else if (x < TW - 1 && own[i + 1] !== o) edge = true;
      else if (y > 0 && own[i - TW] !== o) edge = true; else if (y < TH - 1 && own[i + TW] !== o) edge = true;
      im.data[i * 4] = c[0]; im.data[i * 4 + 1] = c[1]; im.data[i * 4 + 2] = c[2];
      im.data[i * 4 + 3] = edge ? 150 : 52;
    }
    g.putImageData(im, 0, 0);
    return cv;
  }

  // ---------------------------------------------------------------- 表示（キャンバス＋SVG）
  const NS = 'http://www.w3.org/2000/svg';
  const M = {
    base: null, terr: null, terrOld: null, terrFade: 1,
    view: { cx: 800, cy: 450, z: 1 }, W: 1280, H: 720, pad: { l: 0, r: 316, t: 52, b: 0 },
    svg: null, layers: {}, cityEls: {}, unitEls: {}, ready: false
  };
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  // 見えている区画（上の帯・右の帯を除く）
  function freeW() { return Math.max(200, M.W - M.pad.l - M.pad.r); }
  function freeH() { return Math.max(200, M.H - M.pad.t - M.pad.b); }
  // 都市のある範囲（x 170〜1530、y 20〜850）がちょうど入る拡大率
  function fitZoom() { return Math.min(freeW() / 1420, freeH() / 830); }
  function clampView() {
    const v = M.view, P = M.pad;
    const zf = fitZoom();
    v.z = Math.max(zf * 0.85, Math.min(zf * 2.8, v.z));
    const minX = -60 + (M.W / 2 - P.l) / v.z, maxX = 1660 - (M.W / 2 - P.r) / v.z;
    const minY = -50 + (M.H / 2 - P.t) / v.z, maxY = 950 - (M.H / 2 - P.b) / v.z;
    v.cx = minX > maxX ? (minX + maxX) / 2 : Math.max(minX, Math.min(maxX, v.cx));
    v.cy = minY > maxY ? (minY + maxY) / 2 : Math.max(minY, Math.min(maxY, v.cy));
  }
  // 世界の点 (x, y) を、見えている区画の真ん中に置くときの中心
  function centerFor(x, y, z, padL) {
    const P = M.pad, l = padL == null ? P.l : padL;
    return [x + (P.r - l) / 2 / z, y - (P.t - P.b) / 2 / z];
  }
  function resetView() { const z = fitZoom(); const [cx, cy] = centerFor(815, 435, z); M.view.z = z; M.view.cx = cx; M.view.cy = cy; clampView(); applyView(); }
  function applyView() {
    const v = M.view;
    const x0 = v.cx - M.W / 2 / v.z, y0 = v.cy - M.H / 2 / v.z;
    M.svg.setAttribute('viewBox', `${x0} ${y0} ${M.W / v.z} ${M.H / v.z}`);
    drawBg();
  }
  function drawBg() {
    const cv = M.cv, g = M.g;
    if (!g) return;
    const v = M.view;
    const dpr = M.dpr;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#d9c79f';
    g.fillRect(0, 0, cv.width, cv.height);
    g.setTransform(v.z * dpr, 0, 0, v.z * dpr, (M.W / 2 - v.cx * v.z) * dpr, (M.H / 2 - v.cy * v.z) * dpr);
    if (M.base) g.drawImage(M.base, EXT.x, EXT.y, EXT.w, EXT.h);
    g.imageSmoothingEnabled = true;
    if (M.terrOld && M.terrFade < 1) { g.globalAlpha = 1 - M.terrFade; g.drawImage(M.terrOld, 0, 0, 1600, 900); }
    if (M.terr) { g.globalAlpha = M.terrFade; g.drawImage(M.terr, 0, 0, 1600, 900); }
    g.globalAlpha = 1;
  }
  function screenToWorld(px, py) {
    const v = M.view;
    return [v.cx + (px - M.W / 2) / v.z, v.cy + (py - M.H / 2) / v.z];
  }
  function worldToScreen(x, y) {
    const v = M.view;
    return [M.W / 2 + (x - v.cx) * v.z, M.H / 2 + (y - v.cy) * v.z];
  }
  function resize() {
    const host = M.host;
    M.W = host.clientWidth; M.H = host.clientHeight;
    M.pad.r = (M.W <= 1100 ? 250 : 300) + 16;
    M.dpr = Math.min(2, window.devicePixelRatio || 1);
    M.cv.width = Math.round(M.W * M.dpr); M.cv.height = Math.round(M.H * M.dpr);
    M.cv.style.width = M.W + 'px'; M.cv.style.height = M.H + 'px';
    clampView();
    applyView();
  }
  function init(host) {
    M.host = host;
    M.cv = document.createElement('canvas');
    M.cv.id = 'bg';
    host.appendChild(M.cv);
    M.g = M.cv.getContext('2d');
    M.svg = el('svg', { id: 'live', xmlns: NS });
    host.appendChild(M.svg);
    const defs = el('defs', null, M.svg);
    defs.innerHTML = `<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
      <radialGradient id="smokeG"><stop offset="0" stop-color="#5a4a40" stop-opacity=".7"/><stop offset="1" stop-color="#5a4a40" stop-opacity="0"/></radialGradient>
      <radialGradient id="selG"><stop offset=".55" stop-color="#fff6d0" stop-opacity="0"/><stop offset=".8" stop-color="#fff6d0" stop-opacity=".55"/><stop offset="1" stop-color="#fff6d0" stop-opacity="0"/></radialGradient>`;
    ['routes', 'lines', 'sel', 'cities', 'units', 'labels', 'fx', 'target'].forEach(k => { M.layers[k] = el('g', { class: 'L-' + k }, M.svg); });
    window.addEventListener('resize', resize);
    resize();
    resetView();
  }
  async function loadBase() {
    const t0 = performance.now();
    M.base = await buildBase(1.6);
    M.baseMs = Math.round(performance.now() - t0);
    drawBg();
  }
  function setTerritory(S, fade) {
    M.terrOld = fade ? M.terr : null;
    M.terr = territory(S);
    M.terrFade = fade ? 0 : 1;
    drawBg();
  }

  RF4.Map = { M, init, loadBase, setTerritory, drawBg, applyView, resetView, clampView, fitZoom, centerFor, screenToWorld, worldToScreen, el, resize, terrainSVG, isSea, SEA_PATH, EXT };
})(typeof window !== 'undefined' ? window : globalThis);
