/* ことば、島の状態、手紙。見本の再生も本編と同じ規則を通る。 */
(() => {
  'use strict';
  const names = {r:'루카',b:'넴',y:'피노',s:'세라',m:'모아',l:'파크',a:'리',c:'투토',w:'파르',g:'라라',e:'요르'};
  const people = 'rby', signs = 'sml', verbs = 'acw';
  const colors = {r:'빨강',b:'파랑',y:'노랑',rb:'보라',ry:'주황',by:'초록',rby:'흰색'};
  const item = {a:'꽃',c:'종',w:'풍차'};
  const action = {a:'비',c:'노래',w:'바람'};
  const mark = {s:'별',m:'달',l:'잎'};
  const cover = {a:'불꽃',w:'구름',c:'잠'};
  const list = s => [...s];
  const tokens = s => list(s).map(k=>names[k]).join('　');
  // 島は「しるし・仕掛け・必要な色・障害」の順。最後の障害から外れる。
  function island(spec){
    const [s,d,t,h='']=spec.split('');
    const duo = people.includes(h);
    return {s,d,target:duo?t+h:t, block:spec.slice(duo?4:3), ink:''};
  }
  function fresh(level) {
    const ids=people.slice(0,level.start.length);
    const birds={};
    list(ids).forEach((id,i)=>birds[id]={at:level.start[i],last:level.memory?.[i]||''});
    return {birds, focus:'r', isles:level.map.split(' ').map(island), done:false, sync:!!level.sync};
  }
  function parse(state,phrase){
    const ids=Object.keys(state.birds);
    const who=ids.filter(id=>phrase.includes(id)||phrase.includes('g')).join('')||state.focus;
    const where=list(signs).find(id=>phrase.includes(id));
    const how=list(verbs+'e').find(id=>phrase.includes(id));
    return {who,where,how};
  }
  function speak(old,phrase){
    const state=JSON.parse(JSON.stringify(old));
    const {who,where,how}=parse(old,phrase);
    const groups={}, effects=[], results=[];
    state.focus=who;
    state.hits=[];
    if(where&&!state.isles.some(o=>o.s===where)){
      return {state,who,where,how,effects,results,hit:0,absent:true};
    }
    for (const id of who) {
      const bird=state.birds[id];
      if(where) bird.at=where;
      if(!how) continue;
      const act=how==='e'?bird.last:how;
      if(act) bird.last=act;
      const key=bird.at+(act||'-');
      groups[key]=(groups[key]||'')+id;
    }
    let hit=0;
    for(const is of state.isles){
      const shots=Object.entries(groups).filter(([k])=>k[0]===is.s);
      if(!shots.length) continue;
      let outcome='miss';
      const wanted=is.block.slice(-1)||is.d;
      for(const [[,a],ids] of shots){
        effects.push({a,ids,s:is.s});
        if(a==='-'){if(outcome==='miss')outcome='empty';continue;}
        if(a!==wanted) continue;
        if(is.block){
          is.block=is.block.slice(0,-1);
          outcome='clear';
        } else {
          is.ink=ids;
          outcome=state.free||ids===is.target?'hit':'dye';
          if(outcome==='hit'){hit++;state.hits.push(is.s)}
        }
      }
      results.push({s:is.s,outcome});
    }
    const score=state.isles.filter(i=>i.target===i.ink).length;
    state.done=!state.free&&(state.sync?hit:score)===state.isles.length;
    return {state,who,where,how,effects,results,hit,score};
  }
  function toggle(phrase,k,duo) {
    if(phrase.includes(k)) return phrase.replace(k,'');
    if(people.includes(k)){
      phrase=phrase.replace('g','');
      const cast=list(phrase).filter(x=>people.includes(x));
      if(cast.length>=(duo?2:1)) return phrase.replace(cast[0],k);
      return phrase.replace(/^[rby]*/,m=>m+k);
    }
    if(k==='g') return 'g'+phrase.replace(/[rby]/g,'');
    if(signs.includes(k)) return phrase.replace(/[sml]/g,'').replace(/^[rbyg]*/,m=>m+k);
    return phrase.replace(/[acwe]/g,'')+k;
  }
  window.Letters={names,people,signs,verbs,colors,item,action,mark,cover,tokens,fresh,parse,speak,toggle};
})();
