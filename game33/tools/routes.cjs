// 検証用。通常画面は読み込まない。解法を含む。
const {stages,board,walk,score}=require('../js/rules.js').Starlit;
const assert=require('node:assert/strict');
function explore(s) {
  const b=board(s),all=[];
  const visit=path=>{
    if(path.at(-1)===b.goal.k){
      const ink=[null];
      if(s.index>=5)for(const k of path.slice(1,-1)){
        for(const id of s.index>=10?[0,3]:[0])if(id!==b.nodes[k].id)ink.push({k,id});
      }
      const list=ink.map(x=>{
        const r=score(s,b,path,x);
        assert.deepEqual(r.events.map(e=>e.k),path.slice(1,-1).reverse());
        assert.equal(r.events.reduce((v,e)=>v+e.power+e.meteor,r.bonus),r.total);
        return {path,ink:x,damage:r.total,letters:r.events.map(e=>e.id).join(''),stars:r.events.filter(e=>e.meteor).length};
      });
      all.push({plain:list[0],best:list.sort((a,b)=>b.damage-a.damage)[0],length:path.length-2});
      return;
    }
    for(const k of b.nodes[path.at(-1)].links) {
      if(path.includes(k))continue;
      const next=walk(b,s,path,k);
      if(Array.isArray(next))visit(next);
    }
  };
  visit([0]);return all;
}
const result=stages.map(s=>{
  const paths=explore(s),plain=paths.map(p=>p.plain),best=paths.map(p=>p.best).sort((a,b)=>b.damage-a.damage);
  const win=p=>p.damage>=s.hp;
  const long=paths.filter(p=>p.length===s.limit);
  const maxBase=Math.max(...plain.map(p=>p.damage));
  const most=plain.map(p=>[...p.letters].reduce((a,i)=>a+[8,10,12,0,0,14][i],0));
  const brute=plain.filter((_,i)=>most[i]===Math.max(...most));
  const groups=Map.groupBy(plain,p=>[...p.letters].sort().join(''));
  // 同じ個数・同じ内訳で、発動順だけが勝敗を変える組を探す。
  const flips=[...groups.values()].filter(g=>g.some(win)&&g.some(p=>!win(p))).length;
  assert.ok(flips>0 && maxBase>=s.hp);
  assert.ok(best.some(p=>p.damage>=s.par&&p.path.includes(s.shard)));
  assert.ok(paths.some(p=>p.length<s.limit&&win(p.best)));
  const line={flips,stage:s.index+1,hp:s.hp,total:paths.length,ok:plain.filter(win).length,ink:best.filter(win).length,short:paths.filter(p=>p.length<s.limit&&win(p.best)).length,long:long.filter(p=>win(p.plain)).length+'/'+long.length,brute:brute.filter(win).length+'/'+brute.length,maxBase,max:best[0].damage,p10:best[Math.floor(best.length*.1)].damage,p25:best[Math.floor(best.length*.25)].damage};
  return {line,win:best[0],lose:plain.sort((a,b)=>a.damage-b.damage)[0],plain:plain.at(-1),board:board(s)};
});
if(process.argv.includes('--json'))console.log(JSON.stringify(result));
else {
  console.table(result.map(d=>d.line));
  const total=key=>result.reduce((sum,r)=>sum+r.line[key],0);
  console.log('経路数',total('total'),'書き換えなしで成功',total('ok'),'最適な書き換えを含め成功',total('ink'),'順序で勝敗が変わる構成',total('flips'));
}
