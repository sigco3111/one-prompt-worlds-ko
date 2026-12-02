// 研究資料用の折れ線グラフ（静的な SVG）。点にカーソルを合わせると値が出る（<title>）。
// 色は「方策・案」ごとに固定の順番（並べ替えても色は変わらない）。明るい背景と暗い背景の両方に対応。
'use strict';
const LIGHT = ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300', '#6250d6', '#e34948'];
const DARK = ['#3987e5', '#d95926', '#199e70', '#c98500', '#d55181', '#0ca30c', '#9085e9', '#e66767'];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// opts = { title, sub, x: [ラベル], series: [{ name, values: [数 or null], slot: 0〜7, dash }], log, yMin, yMax, yFmt, yLabel, w, h, bands: [{from,to,label}] }
function lineChart(o) {
  const longNames = o.series.some(s => s.name.length > 7);
  const endLabels = o.series.length <= 4 && !longNames;
  const legendRows = Math.ceil(o.series.reduce((a, s) => a + 26 + s.name.length * 12, 0) / 640);
  const W = o.w || 760, ml = 64, mr = endLabels ? 110 : 24, mt = o.bands ? 70 : 58, mb = 50 + legendRows * 20;
  const H = (o.h || 380) + (legendRows - 1) * 20;
  const pw = W - ml - mr, ph = H - mt - mb;
  const all = [].concat(...o.series.map(s => s.values)).filter(v => v != null && isFinite(v));
  let lo = o.yMin != null ? o.yMin : Math.min(...all), hi = o.yMax != null ? o.yMax : Math.max(...all);
  if (o.log) { lo = Math.max(lo, 1); lo = Math.pow(10, Math.floor(Math.log10(lo))); hi = Math.pow(10, Math.ceil(Math.log10(hi))); }
  else if (o.yMax == null) { const step = niceStep((hi - lo) / 5); hi = Math.ceil(hi / step) * step; if (o.yMin == null) lo = Math.min(0, Math.floor(lo / step) * step); }
  const fy = v => o.log ? mt + ph - (Math.log10(Math.max(v, lo)) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo)) * ph : mt + ph - (v - lo) / (hi - lo) * ph;
  const n = o.x.length, fx = i => ml + (n === 1 ? pw / 2 : i * pw / (n - 1));
  const fmt = o.yFmt || (v => Math.abs(v) >= 1000 ? (v / 1000).toFixed(v >= 10000 ? 0 : 1) + 'k' : String(Math.round(v * 10) / 10));
  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="'Segoe UI','Hiragino Sans','Yu Gothic UI','Noto Sans JP',sans-serif" role="img" aria-label="${esc(o.title)}">`);
  const css = [':root{--s:#fcfcfb;--t1:#0b0b0b;--t2:#52514e;--g:#e4e2dd;--b:#c9c6bf;' + LIGHT.map((c, i) => `--c${i}:${c}`).join(';') + '}',
    '@media (prefers-color-scheme: dark){:root{--s:#1a1a19;--t1:#f0efec;--t2:#c3c2b7;--g:#33322f;--b:#4a4945;' + DARK.map((c, i) => `--c${i}:${c}`).join(';') + '}}',
    'text{fill:var(--t2);font-size:12px}.t{fill:var(--t1);font-size:16px;font-weight:700}.st{font-size:12px}.ax{stroke:var(--b);stroke-width:1}.gr{stroke:var(--g);stroke-width:1}.lb{fill:var(--t1);font-size:12px;font-weight:600}.hit{fill:transparent}.hit:hover{fill:var(--t2);fill-opacity:.25}'];
  out.push(`<style>${css.join('')}</style>`);
  out.push(`<rect width="${W}" height="${H}" fill="var(--s)"/>`);
  out.push(`<text class="t" x="${ml}" y="24">${esc(o.title)}</text>`);
  if (o.sub) out.push(`<text class="st" x="${ml}" y="42">${esc(o.sub)}</text>`);
  // 帯（章など）
  for (const b of (o.bands || [])) {
    const x0 = fx(b.from) - (b.from > 0 ? pw / (n - 1) / 2 : 0), x1 = fx(b.to) + (b.to < n - 1 ? pw / (n - 1) / 2 : 0);
    out.push(`<rect x="${x0.toFixed(1)}" y="${mt}" width="${(x1 - x0).toFixed(1)}" height="${ph}" fill="var(--g)" fill-opacity="${b.k % 2 ? 0.45 : 0}"/>`);
    out.push(`<text x="${((x0 + x1) / 2).toFixed(1)}" y="${mt - 4}" text-anchor="middle" style="font-size:11px">${esc(b.label)}</text>`);
  }
  // 目盛り
  const ticks = o.log ? (() => { const t = []; for (let e = Math.log10(lo); e <= Math.log10(hi) + 1e-9; e++) t.push(Math.pow(10, e)); return t; })() : (() => { const t = [], st = niceStep((hi - lo) / 5); for (let v = lo; v <= hi + 1e-9; v += st) t.push(v); return t; })();
  for (const v of ticks) { const y = fy(v); out.push(`<line class="gr" x1="${ml}" x2="${ml + pw}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}"/><text x="${ml - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end">${esc(fmt(v))}</text>`); }
  out.push(`<line class="ax" x1="${ml}" x2="${ml + pw}" y1="${mt + ph}" y2="${mt + ph}"/>`);
  const every = n > 12 ? 1 : 1;
  for (let i = 0; i < n; i += every) out.push(`<text x="${fx(i).toFixed(1)}" y="${mt + ph + 18}" text-anchor="middle">${esc(o.x[i])}</text>`);
  if (o.xLabel) out.push(`<text x="${ml + pw + 4}" y="${mt + ph + 18}" text-anchor="start">${esc(o.xLabel)}</text>`);
  if (o.yLabel) out.push(`<text transform="translate(16 ${mt + ph / 2}) rotate(-90)" text-anchor="middle">${esc(o.yLabel)}</text>`);
  // 線
  const ends = [];
  o.series.forEach((s, k) => {
    const slot = s.slot != null ? s.slot : k, col = `var(--c${slot})`;
    let d = '', pen = false;
    s.values.forEach((v, i) => { if (v == null || !isFinite(v)) { pen = false; return; } d += (pen ? 'L' : 'M') + fx(i).toFixed(1) + ' ' + fy(v).toFixed(1); pen = true; });
    out.push(`<path d="${d}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"${s.dash ? ' stroke-dasharray="6 4"' : ''}/>`);
    s.values.forEach((v, i) => { if (v == null || !isFinite(v)) return; out.push(`<circle class="hit" cx="${fx(i).toFixed(1)}" cy="${fy(v).toFixed(1)}" r="7"><title>${esc(s.name)}・${esc(o.x[i])}：${esc(fmt(v))}</title></circle>`); });
    const li = s.values.map((v, i) => v != null && isFinite(v) ? i : -1).filter(i => i >= 0).pop();
    if (li != null) ends.push({ y: fy(s.values[li]), x: fx(li), name: s.name, col: col });
  });
  // 線の端の名前（4 本以下のとき）。重ならないように少しずらす
  if (endLabels) {
    ends.sort((a, b) => a.y - b.y);
    for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 15) ends[i].y = ends[i - 1].y + 15;
    for (const e of ends) out.push(`<circle cx="${(e.x + 10).toFixed(1)}" cy="${(e.y - 4).toFixed(1)}" r="4" fill="${e.col}"/><text class="lb" x="${(e.x + 18).toFixed(1)}" y="${e.y.toFixed(1)}">${esc(e.name)}</text>`);
  }
  // 凡例（2 本以上のとき、いつも）
  if (o.series.length >= 2) {
    let lx = ml, ly = mt + ph + 42;
    o.series.forEach((s, k) => {
      const slot = s.slot != null ? s.slot : k, w = 26 + s.name.length * 12;
      if (lx + w > W - 10) { lx = ml; ly += 20; }
      out.push(`<line x1="${lx}" x2="${lx + 16}" y1="${ly - 4}" y2="${ly - 4}" stroke="var(--c${slot})" stroke-width="3"${s.dash ? ' stroke-dasharray="5 3"' : ''}/><text x="${lx + 22}" y="${ly}">${esc(s.name)}</text>`);
      lx += w;
    });
  }
  out.push('</svg>');
  return out.join('\n');
}
function niceStep(x) { const e = Math.pow(10, Math.floor(Math.log10(x || 1))), f = x / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; }
module.exports = { lineChart: lineChart };
