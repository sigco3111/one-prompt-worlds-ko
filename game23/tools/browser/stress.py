# -*- coding: utf-8 -*-
# 負荷試験：完成後の街の空き地を、道と家・飾り・工房でうめつくし、数百棟での1こまの描画時間をはかる。
# 使い方: python tools/browser/stress.py
import json
from drv import G, OUT, bot_saves
g = G(1600, 900, '?autostart')
g.load(bot_saves()['win'])
n = g.js('''
const S=RF.App.S, Sim=RF.Sim, N=RF.N, I=(x,y)=>y*N+x;
const rich=()=>{ for (const k of RF.GOOD_ORDER) S.stock[k]=Sim.cap(S); S.gold=1e6; };
const free=(x,y)=>x>1&&y>1&&x<N-2&&y<N-2&&!S.bld[I(x,y)]&&!S.road[I(x,y)]&&S.base[I(x,y)]!==1&&S.feat[I(x,y)]<2&&!S.field[I(x,y)];
const kinds=['house','house','house','house','garden','house','house','lamp','house','well','house','house','fountain','house'];
let k=0;
for (let y=3;y<N-3;y+=3) {
  for (let x=2;x<N-2;x++) if (free(x,y)) Sim.paint(S,'road',x,y);
  for (let x=2;x<N-2;x++) for (const yy of [y-1,y+1]) if (free(x,yy)) { rich(); const b=Sim.place(S,kinds[k++%kinds.length],x,yy,0); if (b) { b.built=1; if (b.type==='house') { b.lvl=1+(k%4); b.res=2; } } }
}
Sim.recalc(S);
for (let i=0;i<600;i++) Sim.step(S,0.05);
S.ev.length=0;
let h=0; for (const b of S.blds) if (b.type==='house') h++;
return {blds:S.blds.length, houses:h, pop:S.pop, walkers:S.walkers.length};''')
print('街の大きさ', json.dumps(n, ensure_ascii=False))
g.js('RF.Render.forceT=0.4'); g.look(28, 28, 0.9, 0.6); g.wait(1500); g.shot(OUT + 'stress_far.png')
g.look(28, 28, 2.0, 2.2); g.wait(1200); g.shot(OUT + 'stress_near.png')
res = g.js('''
const R=RF.Render, out=[];
RF.debug.hold(true);
for (const [s,th] of [[0.75,0.3],[1.2,1.1],[2.0,2.5],[3.5,4.0]]) {
  RF.debug.look(28,28,s,th);
  for (let i=0;i<40;i++) RF.debug.step(1,1/60);
  let sum=0, mx=0;
  for (let i=0;i<120;i++){ R.cam.tth += 0.025; R.cam.th = R.cam.tth; RF.debug.step(1,1/60); sum+=R.stats.ms; mx=Math.max(mx,R.stats.ms); }
  for (let i=0;i<40;i++) RF.debug.step(1,1/60);
  let sum2=0, mx2=0;
  for (let i=0;i<60;i++){ RF.debug.step(1,1/60); sum2+=R.stats.ms; mx2=Math.max(mx2,R.stats.ms); }
  out.push({zoom:s, rotating_avg_ms:+(sum/120).toFixed(2), rotating_max_ms:+mx.toFixed(1), still_avg_ms:+(sum2/60).toFixed(2), still_max_ms:+mx2.toFixed(1), items:R.stats.items});
}
RF.debug.hold(false);
return out;''')
for r in res: print(json.dumps(r))
print('ルールの計算（ゲーム内20秒ぶん＝400歩）にかかった時間 ms:', g.js('const S=RF.App.S; const t=performance.now(); for(let i=0;i<400;i++) RF.Sim.step(S,0.05); S.ev.length=0; return Math.round(performance.now()-t)'))
st = g.state(); print('状態', st['pop'], st['blds'], st['walkers'], 'err', st['err'])
g.close()
