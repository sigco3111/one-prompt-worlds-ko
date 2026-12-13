// 一筆の道と、その道を逆に読む譜面。予告と復路は必ず同じ譜面を使う。
(function (root) {
  'use strict';
  const spells = [
    ["물방울",'#56eaff',"물 공격 8. 불꽃 다음이면 증기로 32."],
    ["번개",'#ffe365',"번개 공격 10. 물방울 다음이면 감전으로 34."],
    ["불꽃",'#ff805b',"불덩이 12. 번개 다음이면 폭염으로 36."],
    ["증폭",'#75f7ab',"다음 공격을 2배로. 겹칠 때마다 배율이 1씩 증가."],
    ["메아리",'#ef9cff',"마지막 공격을 같은 위력으로 반복. 속성은 유지."],
    ["달",'#bfb5ff',"앞뒤의 모든 속성과 공명. 첫 공격은 14, 공명 시 38."]
  ].map(([name,color,desc])=>({name,color,desc}));
  const names=["물거울 회랑","저녁 종의 시계탑","천구의 정원"];
  const beasts=["물거울 시엘","물거품 미라","불꽃 날개 알카","시계 사자 레오","하늘 용 녹스","꿈꾸는 루네"];
  // 各列を上から順に表記。隣り合う段の幅の差が枝分かれを作る。
  const stages = [
    ["물에 잠든 별", '10 010 01',4,40,0,'',"돌아올 땐 역순이에요. 물방울 다음에 번개가 오면 감전돼요."],
    ["등불 없는 부두",'21 102 20 010',5,78,1,'',"번개에서 불꽃으로, 불꽃에서 물방울로. 다른 음도 시험해 보세요."],
    ["비취 수문",'01 302 13 201',6,118,0,'',"초록색 증폭은 다음 공격을 두 배로 해 줘요. 어디에 넣을까요?"],
    ["메아리 예배당",'41 210 131 02 310',7,148,1,'',"메아리는 바로 앞 공격을 따라 해요. 증폭한 힘까지 그대로!"],
    ["호수 밑 대성당",'132 04 213 102 40',7,148,0,'shell',"약한 공격을 튕기는 비늘이에요. 음 하나의 힘을 키워 봐요."],
    ["노을빛 시계판",'124 22 1320 203 41',7,178,2,'ember',"아래 음표를 눌러 보세요. 하나를 물방울로 바꿀 수 있어요."],
    ["초저녁의 진자",'32 412 132 041 32 21',8,254,3,'rush',"정해진 시간 전에 돌아와요. 길이 짧을수록 남은 빛이 강해져요."],
    ["불새의 둥지",'10 32 241 2031 34 102',8,230,2,'',"공명을 이어 가요. 두 번 이어질 때마다 별이 내려요."],
    ["한밤의 공방",'140 21 421 301 213 42',8,200,3,'mirror',"메아리를 막는 거울이에요. 음을 이어서 별비를 내려요."],
    ["열세 번째 종",'31 4102 02 113 423 12',9,380,2,'pulse',"귀환할 때 짝수 번째에만 종이 울려요. 강한 음과 겹쳐 볼까요?"],
    ["달빛 복도",'41 251 33 0142 23 15',8,350,5,'',"달은 모든 색과 공명해요. 별펜에 증폭 잉크도 생겼어요."],
    ["별똥별 과수원",'25 312 401 215 402 31',9,358,4,'veil',"같은 속성이 이어지면 위력이 떨어져요. 메아리도 조심해요."],
    ["꿈을 엮는 가지",'431 52 403 120 542 13 21',9,356,5,'rush',"어디를 지나지 않을지 고르는 것도 중요해요."],
    ["거꾸로 선 천문대",'14 302 12 3051 23 542 31',10,380,4,'reverse',"거울 안에서는 공명 방향도 뒤집혀요. 달만 그대로예요."],
    ["별이 돌아가는 곳",'204 31 251 0341 32 451 02',10,740,4,'eclipse',"별이 숨어요. 강한 공격을 몇 번째에 놓을까요?"]
  ].map(([name,cols,limit,hp,beast,rule,hint],index)=>({
    shard:[2,1,5,4,3,3,9,3,12,6,15,7,14,3,3][index],
    par:[60,120,150,190,175,225,300,300,250,450,420,400,395,420,880][index],
    name,cols:cols.split(' '),limit,hp,beast,rule,hint,index,chapter:Math.floor(index/5)
  }));
  const laws={
    shell:"단단한 비늘 | 위력 20 미만인 공격 무효",
    ember:"불꽃 깃털 | 물방울의 위력이 2배",
    rush:"시간의 모래 | 남은 칸마다 +30",
    mirror:"봉인 거울 | 메아리의 위력이 0",
    pulse:"박자 종 | 짝수 번째 위력이 2배",
    veil:"얇은 옷 | 같은 속성이 이어지면 절반",
    reverse:"뒤집힌 하늘 | 공명 방향 반전",
    eclipse:"일식 | 3·6·9번째는 3배, 나머지는 절반"
  };
  function board(stage) {
    const nodes=[],edges=[];
    function add(x,y,id) {
      const n={x:Math.round(x),y:Math.round(y),id,k:nodes.length,links:[]};
      nodes.push(n);return n;
    }
    function link(a,b) {
      a.links.push(b.k); b.links.push(a.k);edges.push([a.k,b.k]);
    }
    const start=add(144,501,-1);
    let prev=[start];
    const {cols,index}=stage;
    cols.forEach((col,i)=>{
      const gap=col.length===4?119:col.length===3?147:191;
      const center=col.length===4?396:408+Math.sin(i*2.8+index*2.7)* (col.length===3?27:53);
      const row=[...col].map((id,j)=>{
        const x=340+(index===0?20:0)+(720-(index===0?40:0))*i/(cols.length-1);
        const y=center+gap*(j-(col.length-1)*.5);
        return add(x+Math.sin(i*1.67+j*3.2+index)*18,y,+id);
      });
      row.forEach((n,j)=>{
        if(j && (index<2||(i*7+j*5+index)%5!==0))link(row[j-1],n);
        prev.forEach((p,k)=>{
          const a=prev.length,b=row.length;
          if(j*a<(k+1)*b && (j+1)*a>k*b || (a===b && k===j+((index+i)%2?1:-1) && j===(a===2?((index+i)%2?0:1):1)))link(p,n);
        });
      });
      prev=row;
    });
    const goal=add(1267,474,-2);
    prev.forEach(n=>link(n,goal));
    return {nodes,edges,start,goal};
  }
  function walk(map,stage,path,k) {
    const last=path.at(-1),i=path.indexOf(k);
    if(i!==-1)return path.slice(0,i+1);
    if(last===map.goal.k||!map.nodes[last]?.links.includes(k))return "이어진 선 끝을 골라요";
    if(k!==map.goal.k && path.length>stage.limit)return "마법 칸이 꽉 찼어요. 한 칸 뒤로 돌아갈 수 있어요.";
    return [...path,k];
  }
  function score(stage,map,path,ink) {
    const ids=path.filter(k=>map.nodes[k].id>=0).reverse();
    let attribute=-1,amp=1,stored=0,chain=0,total=0;
    const rule=stage.rule;
    const events=ids.map((k,i)=>{
      const id=ink?.k===k?ink.id:map.nodes[k].id,repeat=id===4;
      let element=id,base=0,combo='',meteor=0,boost=amp;
      const prev=attribute;
      if(id===3) {
        element=-1;boost=++amp;
      } else {
        if(repeat) {
          element=prev;base=stored;
        } else {
          base=[8,10,12,0,0,14][id];
          if(prev>=0 && (id===5||prev===5||(prev+(rule==='reverse'?2:1))%3===id)){
            combo=id===5||prev===5?"달빛":["증기","감전","폭염"][id];
            base+=24;
            chain++;
            if(stage.index>=7&&chain%2===0)meteor=40;
          } else chain=0;
          attribute=id;
        }
        base*=amp;
        if(!repeat)stored=base;
        if(base)amp=1;
      }
      let power=base;
      const order=i+1;
      if(rule==='shell'&&power<20||rule==='mirror'&&repeat)power=0;
      if(rule==='ember'&&element===0||rule==='pulse'&&!(order%2))power*=2;
      if(rule==='veil'&&prev===element)power=Math.floor(power/2);
      if(rule==='eclipse')power=order%3?Math.floor(power/2):power*3;
      total+=power+meteor;
      return {k,id,element,combo,boost,repeat,meteor,power,base,order,chain,total};
    });
    const free=stage.limit-ids.length,bonus=free*(rule==='rush'?30:stage.index>=1?6:0);
    return {events,free,bonus,total:total+bonus};
  }
  root.Starlit={spells,stages,names,beasts,laws,board,walk,score};
})(typeof window==='undefined'?module.exports:window);
