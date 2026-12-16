// 描画を切り離した挙動比較。時間以外を知らない入力と、画面の照準を見て撃つ入力。
const fs=require('fs'),vm=require('vm');
const src=fs.readFileSync(__dirname+'/../battle.js','utf8');
function simulate(script,test){
  let env={window:{}};vm.runInNewContext(script,env);
  const B=env.window.Battle,g=B.start();
  let down=0,stage=0,active=0,lock=0,res=[],frame=0;
  for(;frame<60*660&&!g.done;frame++){
    const t=frame/60;
    if(g.en.some(e=>e.x>100&&e.x<1080))active++;
    if(g.targets.length>=3&&!g.p.cool)lock++;
    const dx=Math.cos(t*1.8)*.74,dy=Math.sin(t*1.6);
    const data=[{x:0,y:0},{x:dx,y:dy},{x:dx,y:dy,cut:frame%29===0,boost:frame%147===0},
      {x:dx,y:dy,cut:g.targets.length>=(g.stage<3?3:1)&&frame%7===0,boost:frame%170===0},
      {x:t%3.6<1.3?1:t%3.6>2.23?-1:0,y:t<5?0:(t-5)%3.94>1.97?-1:1,cut:frame%31===0,boost:frame%152===0}][test];
    B.update(g,1/60,data);g.events.length=0;
    if(stage!==g.stage||g.dead||g.done){
      res.push([stage,g.p.hp,Math.floor(t),g.stat.kills,g.stat.cuts].join('/'));stage=g.stage;
    }
    if(g.dead){if(++down>=4)break;B.retry(g)}
  }
  console.log(test, res.join(' '),'max',g.stat.chain,'3+ lock',Math.round(lock/60),'on-screen',Math.round(100*active/frame)+'%',g.done?'DONE':'LOST');
}
for(let i=0;i<5;i++)simulate(src,i);
// 同じ編隊に対して、押さない、早めに押す、一機倒れてから押す、だけを変える。
for (const when of [0,116,199]){
  const root={window:{}};vm.runInNewContext(src,root);
  const B=root.window.Battle,g=B.start();
  let frames=0;
  for(let i=1;i<=258;i++){
    if(g.targets.length===3&&!g.p.cool)frames++;
    B.update(g,1/60,{x:0,y:0,cut:i===when});
  }
  console.log('連閃入力フレーム',when,'3機照準',frames,'撃破',g.stat.kills,'最大連閃',g.stat.chain,'得点',g.stat.score);
}
