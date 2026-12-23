/* 表示番号は使わず、面ID・盤面の版・手順を保存する。v1・v2は読み取り専用。 */
(function(root){
 'use strict';
 const prefix='onePromptWorlds.beyond6.',key=prefix+'v3';
 // 旧版で開放されていた次の面を、現在の並びから逆算しない。
 const previous='O01 O02 O03 N04 N05 N06 O04 O05 N09 N10 O06 N12 O07 N14 O08 N16 O09 N18 O10 N20 O11 N22 O12 N24'.split(' ');
 const original=previous.filter(id=>id[0]==='O');
 const ensure=ok=>{if(!ok)throw Error("저장 기록을 확인할 수 없어요")};
 const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 function open(levels,rules){
  const boards=new Map(levels.map(l=>[l.id,l])),ids=[...boards.keys()];
  const revision=id=>boards.get(id).revision??1;
  const initial=()=>({id:ids[0],activeRevision:revision(ids[0]),record:{},archive:{},migrated:false,
    unlocked:[ids[0]],path:[],started:false,ended:false,sound:true,fast:false,ending:false,honors:{clear:[],gold:[]}});
  let data=initial();
  let writable=true,conflict=false,saved=null,snapshot;
  const sources=[];
  function update(list){
   const unlocked=new Set(data.unlocked);
   // 旧配置での通過も有効。収録面数ごとの達成は、その版の記録だけで判定する。
   const passed=id=>data.record[id]||data.archive[id]?.[1];
   list.forEach((id,i)=>{
    if(!i||passed(id)||passed(list[i-1]))unlocked.add(id)
   });
   unlocked.add(data.id);
   data.unlocked=[...unlocked];
   if(data.record[list.at(-1)]||data.ended)data.ending=true;
   for(const name of ['clear','gold']){
    if(list.every(id=>name==='clear'?data.record[id]:data.record[id]?.gold)&&
       !data.honors[name].includes(list.length))data.honors[name].push(list.length)
   }
  }
  function current(){
   if(!writable)return false;
   try{
    // 移行前は、v2が存在しなかった場合も含めて元の状態を照合。移行後はv3だけを見る。
    if(sources.every(([k,v])=>localStorage.getItem(k)===v)&&localStorage.getItem(key)===saved)return true;
    conflict=true
   }catch{}
   writable=false;return false
  }
  function persist(next,bookmarks=[]){
   if(!writable)return false;
   const prior=[];
   let value,written=false;
   try{
    value=JSON.stringify(next);
    for(const name of bookmarks){
     ensure(name.startsWith(prefix+'story.')||name.startsWith(prefix+'welcome.'));
     const mark=localStorage.getItem(name);
     if(mark!==null)prior.push([name,mark])
    }
    if(!current())return false;
    if(value===snapshot&&!prior.length)return true;
    localStorage.setItem(key,value);
    written=true;
    const actual=localStorage.getItem(key);
    if(actual!==value){conflict=actual!==saved;writable=false;return false}
    for(const [name,mark] of prior){
     if(localStorage.getItem(key)!==value||localStorage.getItem(name)!==mark){
      conflict=true;throw Error("초기화하는 중에 기록이 바뀌었어요")
     }
     localStorage.removeItem(name);
     ensure(localStorage.getItem(name)===null)
    }
    if(prior.length&&localStorage.getItem(key)!==value){conflict=true;writable=false;return false}
    sources.length=0;
    saved=snapshot=value;
    return true
   }catch{
    // 途中で保存を拒否された場合、他タブの更新を避けながら元に戻す。
    writable=false;
    try{
     if(written&&localStorage.getItem(key)===value){
      if(saved===null)localStorage.removeItem(key);else localStorage.setItem(key,saved);
      for(const [name,mark] of prior)if(localStorage.getItem(name)===null)localStorage.setItem(name,mark)
     }
    }catch{}
    return false
   }
  }
  function save(){
   update(ids);
   persist(data)
  }
  // 確認を終えるまで、現在地も既読のしおりも変更しない。
  function replace(next,bookmarks){
   if(!persist(next,bookmarks))return false;
   delete data.retold;
   Object.assign(data,next);
   return true
  }
  function restart(){
   return replace({...data,id:ids[0],activeRevision:revision(ids[0]),path:[],started:true,ended:false,retold:[]})
  }
  // 空のv3を残して、再起動時に旧記録が復活するのを防ぐ。
  const reset=bookmarks=>replace(initial(),bookmarks);
  function board(id,rev){
   ensure(boards.has(id));
   if(rev===revision(id))return boards.get(id);
   ensure(rev===1&&levels.legacy?.[id]);
   return levels.legacy[id]
  }
  function result(r,level){
   ensure(Number.isInteger(r?.steps)&&r.steps>0&&r.steps<=level.limit&&typeof r.gold==='boolean');
   ensure(!r.gold||r.steps<=level.par);
   return {steps:r.steps,gold:r.gold}
  }
  function restore(raw,version){
   const list=version===1?original:version===2?previous:ids;
   ensure(object(raw)&&object(raw.record)&&(version!==1||Number.isInteger(raw.index)));
   const id=version===1?original[raw.index]:raw.id;
   const activeRevision=version<3?1:raw.activeRevision;
   ensure(list.includes(id));
   // 同じ入力が両方の盤面で合法でも、技や結果が異なる。初手の前から版を固定する。
   const level=board(id,activeRevision);
   ensure(Array.isArray(raw.path)&&raw.path.length<=level.limit);
   let s=rules.start(level);
   for(const move of raw.path){
    ensure(Array.isArray(move)&&move.length===2&&move.every(Number.isInteger));
    s=rules.play(s,move[0],move[1],false).s
   }
   const candidate={...initial(),id,activeRevision,path:raw.path,migrated:version<3};
   for(const [k,r] of Object.entries(raw.record)){
    const dest=version===1?original[k]:k;
    ensure(list.includes(dest)&&boards.has(dest));
    const rev=version<3?1:revision(dest);
    if(version===3)ensure(r?.revision===rev);
    candidate.record[dest]={...result(r,board(dest,rev)),revision:rev}
   }
   if(version===3){
    ensure(typeof raw.migrated==='boolean'&&object(raw.archive));
    candidate.migrated=raw.migrated;
    for(const [dest,entries] of Object.entries(raw.archive)){
     ensure(boards.has(dest)&&levels.legacy?.[dest]&&object(entries)&&Object.keys(entries).length===1);
     candidate.archive[dest]={1:result(entries[1],board(dest,1))}
    }
   }
   for(const k of ['started','ended','fast','sound','ending']){
    if(raw[k]!==undefined){ensure(typeof raw[k]==='boolean');candidate[k]=raw[k]}
   }
   if(version!==1){
    const known=arr=>Array.isArray(arr)&&arr.every(id=>list.includes(id));
    ensure(known(raw.unlocked));
    for(const k of ['clear','gold']){
     const sizes=raw.honors?.[k];
     ensure(Array.isArray(sizes)&&sizes.every(n=>Number.isInteger(n)&&n>0&&n<=list.length));
     if(sizes.includes(list.length))ensure(list.every(id=>k==='clear'?candidate.record[id]:candidate.record[id]?.gold));
     candidate.honors[k]=sizes
    }
    candidate.unlocked=raw.unlocked;
    if(raw.retold!==undefined){
     ensure(known(raw.retold));
     candidate.retold=raw.retold
    }
   }
   data=candidate;
   if(version===3){
    snapshot=JSON.stringify(data); // 読み込みだけで保存時のキー順や空白を書き換えない。
    return
   }
   // 旧12面、旧24面の順で開放と全取得を確定し、改訂した面の旧記録だけを分ける。
   if(version===1)update(original);
   update(previous);
   for(const dest of Object.keys(levels.legacy||{})){
    const r=data.record[dest];
    if(r){
     data.archive[dest]={1:{steps:r.steps,gold:r.gold}};
     delete data.record[dest]
    }
   }
  }
  try{
   saved=localStorage.getItem(key);
   let raw=saved,version=3;
   while(raw===null&&version>1){
    const name=prefix+'v'+(--version);
    raw=localStorage.getItem(name);
    sources.unshift([name,raw])
   }
   if(raw!==null){restore(JSON.parse(raw),version);save()}
  }catch{writable=false;update(ids)}
  return {data,save,current,restart,reset,get writable(){return writable},get conflict(){return conflict}}
 }
 root.Progress={open};
})(globalThis);
