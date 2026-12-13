// node game35/tools/check.cjs [試行数]　通常手の遷移だけで全線を試走する。
const assert=require('node:assert/strict'),R=require('../core.js');
function choose(s,plan){
  const opts=[],full=s.horn>=R.cap(s),a=R.legs[s.stage];
  for(let i=0;i<R.N;i++){
    const r=R.inspect(s,i);
    if(r&&s.left>0)opts.push(r);
    const h=full&&R.inspect(s,i,true);
    if(h)opts.push(h);
  }
  let best=-Infinity,choice;
  for(const r of opts){
    let score=r.hits.length+Number(r.horn)*(plan===0?-50:10);
    if(plan===2){
      score=r.km+6*r.extra+Number(r.horn)*8+r.mail*40+(r.make===5?5:r.make?13:0)+r.thaw.length*0.7;
      for(const i of r.hits){
        for(let j=i-R.W;j>=0;j-=R.W)if(s.cells[j]===7)score+=4+(s.km>=a.goal?20:0);
      }
      if(r.make&&r.index%9>0&&r.index%9<8)score++;
    }
    if(score>best){choice=r;best=score}
  }
  return choice;
}
for(let plan=0;plan<3;plan++){
  const n=+(process.argv[2]||30),result=R.legs.map(()=>[0,0,0,0,0]);
  for(let trial=1;trial<=n;trial++){
    const s=R.create(trial);
    let tries=0;
    while(s.mode!=='end'){
      const a=R.legs[s.stage],row=result[s.stage];
      assert.equal(s.cells.length,45);
      assert.equal(s.cells.filter(v=>v===7).length,a.mail-s.mail);
      assert.ok(!s.cells.slice(36).includes(7));
      if(s.mode==='fail'){
        row[2]++;if(s.mail<a.mail)row[3]++;
        assert.ok(++tries<150);
        R.start(s,true);continue;
      }
      if(s.mode==='station'){
        const id=s.offers[0];
        assert.ok(R.take(s,id));assert.ok(R.depart(s));continue;
      }
      const q=choose(s,plan);
      assert.ok(q);
      const km=s.km, r=R.move(s,q.index,q.horn);
      assert.equal(s.km,km+q.km);
      if(q.make)assert.equal(s.cells[r.landing],q.make);
      if(!s.tries&&s.mode!=='play'){
        row[0]+=+(s.mode!=='fail');row[1]+=s.used;row[4]+=+(s.left>=5);
      }
    }
  }
  console.log(['最多・汽笛温存','最多・汽笛優先','配達と星釜'][plan]+' 各駅の初回達成率／初回平均操作数／再挑戦数／うち未配達／特急印');
  console.log(result.map((r,i)=>(i+1)+' '+Math.round(r[0]*100/n)+'% '+(r[1]/n).toFixed(1)+' '+r[2]+' '+r[3]+' '+r[4]).join('\n'));
  console.log('全駅合計',result.reduce((a,row)=>a.map((v,k)=>v+row[k]),[0,0,0,0,0]));
}
