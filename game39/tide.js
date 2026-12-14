// 海の生活と取材のお題。座標はすべて海域の左上が原点。
'use strict';
const Tide = (() => {
  const W=3840,H=1440, frameWidths=[660,408,246];
  const clip=(a,l,h)=>Math.min(h,Math.max(l,a)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const names=[
    ["귤무늬 물고기","꽃복어","레몬나비고기","딸기소라게","리본가오리","노을거북"],
    ["푸른도미","꽃해마","잎사귀고기","솔방울문어","숲의 주인","꽃듀공"],
    ["불꽃정어리","꽃쏠배감펭","도깨비오징어","항아리곰치","호박동갈치","오르간상어"],
    ["별송사리","종해파리","물제비고기","고치아귀","달개복치","오로라가오리"],
    ["금빛조각고기","눈클리오네","제비꽃리본","노래불가사리","바다왕룡","노래고래"]
  ];
  const zones=["귤빛 산호초","호박빛 숲","범선이 잠든 만","반딧불 동굴","새벽 신전"];
  const chapters=["첫 소리","숲의 자장가","뱃사람의 왈츠","푸른 야상곡","바닷속 노래"];
  const features=["몸 부풀리기","꽃 피우기","지느러미 펼치기","빛내기","날개 펼치기"];
  // needの順は群れ、反応、臆病、砂の下、貝の客、大物。
  function job(title,hint,text,need,opts={}) { return {title,hint,text,need,...opts}; }
  const quests=[
    [
      job("귤무늬 물고기 한 마리","주황색 물고기에 흰 테두리를 맞추고 왼쪽 클릭.","첫 사진이다. 나랑 똑같은 귤색 줄무늬야!",[1]),
      job("귤무늬 물고기 세 마리 함께","물고기 떼 한가운데에서 오른쪽 클릭. 종소리를 듣고 모여들 거야.","이 종은 옛날에 주운 신기한 조개껍데기야. 아침부터 바닷속에서 노랫소리가 들려.",[3]),
      job("몸을 부풀린 꽃복어","둥근 복어 옆에서 종을 울려 보자.","놀라게 해서 미안. 웃으면 볼에 꽃이 피는구나.",[0,1],{pose:true}),
      job("레몬나비고기 크게 찍기","노란 물고기는 종을 싫어해. 휠을 위로 돌려 망원 렌즈로 바꿔 봐.","멀리서도 나비 모양 무늬가 선명하다. 도감 표지로 쓰고 싶어.",[0,0,1],{zoom:2}),
      job("딸기소라게의 얼굴","바닥의 반짝이는 모래 위에서 종을 울리면 뭔가 나올 거야.","조개껍데기에 귀를 댄 거야? 너도 그 노래를 들었니?",[0,0,0,1]),
      job("리본가오리 불러내기","커다란 소라 앞에서 종을 울려 귤무늬 물고기 세 마리를 모으자.","세 마리의 작은 합창에 이끌려 리본이 스르르 풀렸어.",[0,0,0,0,1]),
      job("노을거북의 전신","휠을 아래로 돌려 광각으로. 머리부터 꼬리까지 프레임 안에 넣자.","등껍질 위에 숲이 있어! 코끝 너머에는 진짜 바닷속 숲이 있고.",[0,0,0,0,0,1],{zoom:0})
    ],[
      job("푸른도미 네 마리","종을 울려 파란 물고기를 모으자. 광각이면 한 번에 담을 수 있어.","물에 비친 하늘빛이 숲을 헤엄쳐 갔어.",[4]),
      job("꽃 핀 꽃해마 크게 찍기","해마 옆에서 종을 울리고 망원 렌즈로 찍자.","내 귀에도 한 송이 피어 주면 좋겠다.",[0,1],{pose:true,zoom:2}),
      job("잎사귀고기 두 마리","숲속에 숨은 초록 물고기야. 광각으로 떨어진 친구까지 담자.","나뭇잎 두 장이 물살을 거슬러 헤엄쳐 가고 있어.",[0,0,2]),
      job("문어와 푸른도미","반짝이는 모래 바로 위로 파란 물고기를 불러 보자.","앗, 남은 다리 하나로 나한테 손을 흔들어 줬어.",[1,0,0,1]),
      job("꽃과 파란 물고기 두 마리","꽃해마가 꽃을 피우는 곳에 푸른도미 두 마리를 부르자.","꽃잎이 떨릴 때마다 낮은 노랫소리가 커져.",[2,1],{pose:true}),
      job("숲의 주인과 푸른도미","소라에 파란 물고기 세 마리를 모아 숲의 주인을 불러내고 함께 찍자.","긴 턱수염으로 길 잃은 물고기를 달래 주고 있었어.",[1,0,0,0,1]),
      job("꽃듀공과 친구","광각으로 커다란 몸과 푸른도미를 한 마리 이상 담자.","자장가는 따뜻해. 하지만 그 깊은 목소리와는 조금 달라.",[1,0,0,0,0,1],{zoom:0})
    ],[
      job("불꽃정어리 다섯 마리","배를 비추는 빨간 물고기 떼 한가운데에서 종을 울리자.","불이 켜졌다. 손님은 나 하나뿐이야.",[5]),
      job("지느러미를 펼친 꽃쏠배감펭","빨간 부채가 펼쳐지는 순간을 찍자. 지느러미 끝까지 프레임 안에 넣어 줘.","크게 펼친 지느러미가 가라앉은 배의 돛을 닮았어.",[0,1],{pose:true}),
      job("도깨비오징어와 빨간 물고기","오징어는 소리에서 멀어져. 조금 옆으로 불꽃정어리를 부르자.","빛에 놀라 달아나는 오징어. 사진 속에서는 둘이 사이좋네.",[1,0,1]),
      job("항아리곰치 크게 찍기","바닥의 반짝이는 모래에서 곰치를 깨우고 망원으로 얼굴을 찍자.","이 항아리가 배의 주방에 있던 시절을 기억할까?",[0,0,0,1],{zoom:2}),
      job("범선의 무도회","지느러미를 펼친 꽃쏠배감펭과 불꽃정어리 세 마리를 함께 찍자.","종소리에 맞춰 살짝 돌아. 바닷속에서 낮은 화음이 돌아왔어.",[3,1],{pose:true}),
      job("앞장서는 호박동갈치","소라에 빨간 물고기 세 마리를 모아 금빛 물고기를 불러내고 넷을 함께 찍자.","금빛 선장님, 다음 항구는 어디인가요?",[3,0,0,0,1]),
      job("오르간상어와 빨간 물고기 두 마리","광각으로 등지느러미까지 담자. 상어가 가는 길에 불꽃정어리를 모아 보자.","등의 파이프에 물이 밀려들어. 저 깊은 곳에서 노래가 나를 부르고 있어.",[2,0,0,0,0,1],{zoom:0})
    ],[
      job("빛나는 종해파리","종을 울려 불을 켜 보자. 어두운 바다의 작은 등불이야.","새로운 밤이 시작됐다. 오늘은 잠들기 힘들겠어.",[0,1],{pose:true}),
      job("별송사리 여섯 마리의 별자리","별 무리를 최대한 많이 모으자. 무리의 한가운데서 종을 울려 봐.","별 여섯 개. 뱃사람이었던 할아버지가 알려 준 모양이야.",[6]),
      job("물제비고기 크게 찍기","꼬리지느러미가 긴 물고기야. 종은 울리지 말고 망원으로 따라가자.","이 친구는 하늘을 알까?",[0,0,1],{zoom:2}),
      job("고치아귀와 별 셋","반짝이는 모래 위로 별송사리를 부르고 아귀도 깨우자.","등불이 없어도 외롭지 않네. 작은 별들이 따라오니까.",[3,0,0,1]),
      job("동굴의 불빛 축제","빛나는 해파리, 소리를 피하는 물제비고기, 별송사리를 한 마리씩 담자.","가장 밝은 빛과 먼 곳의 불빛을 모두 한 장에 담았어.",[1,1,1],{pose:true}),
      job("달개복치의 월식","소라 앞에 별송사리 세 마리를 모으자. 나타난 달의 모습을 표준 렌즈로 찍어 봐.","둥근 달이 노래에 맞춰 천천히 기울었어.",[0,0,0,0,1],{zoom:1}),
      job("오로라가오리와 별 셋","날개를 펼친 가오리와 별송사리 세 마리를 광각으로 담자.","긴 꼬리가 그린 빛의 길을 따라가면 그 노래를 만날 거야.",[3,0,0,0,0,1],{zoom:0})
    ],[
      job("금빛조각고기의 황금 고리","금빛 물고기 여섯 마리. 종 주위에 둥글게 모으자.","소리 조각이 반짝이며 필름을 가득 채웠어.",[6]),
      job("날개를 펼친 눈클리오네","종소리를 듣고 두 날개를 펼치는 순간 망원으로 찍자.","여기 있는 모두가 그 노래를 알고 있어.",[0,1],{pose:true,zoom:2}),
      job("제비꽃리본 쌍둥이","보랏빛 물고기 두 마리와 금빛조각고기 한 마리.","보랏빛 두 줄기가 바닷속 깊이 풀어져 가고 있어.",[1,0,2]),
      job("노래불가사리의 합창","반짝이는 모래에서 나온 불가사리와 금빛 물고기 네 마리를 함께 찍자.","내 종이랑 같은 소리야! 줄곧 여기로 돌아오고 싶었을까?",[4,0,0,1]),
      job("작은 성가대","날개를 펼친 클리오네, 제비꽃리본, 금빛 물고기 두 마리를 담자.","작은 노랫소리가 겹치며 바다 전체가 하나의 악기가 됐어.",[2,1,1],{pose:true}),
      job("바다왕룡과 황금 고리","소라에 물고기 세 마리를 모아 용을 불러내고, 용과 금빛 물고기 네 마리를 찍자.","용이 깊숙이 고개를 숙였어. 봐, 종이 떨리고 있어.",[4,0,0,0,1]),
      job("노래고래의 가족사진","커다란 가수와 금빛 물고기 다섯 마리를 광각으로 한 장에 담자.","혼자 노래하는 줄 알았어. 온 바다의 친구들과 함께였구나.",[5,0,0,0,0,1],{zoom:0})
    ]
  ];
  // 前に撮った一枚の主役を呼び、今の海にしかない組み合わせを作る。
  const guests=[
    [1,3, 0,0,0,"문어와 귤무늬 물고기","빛나는 모래에서 종을 울리자. 그런 다음 옆에서 Q나 「사진에서 부르기」를 누르자.","사진에서 그 친구가 튀어나왔어! 앞바다 친구가 된 거야."],
    [2,2, 1,1,1,"꽃을 나르는 오징어","오징어 옆에서 Q. 숲의 꽃해마와 도깨비오징어를 함께 찍자.","그날의 꽃이 배에도 피었어."],
    [2,5, 0,4,5,"금빛과 붉은빛의 선장","소라에 빨간 물고기 세 마리를 모으고 Q로 리본가오리도 부르자.","금빛 선장님, 붉은빛 선장님. 다음 항구는 어디인가요?"],
    [3,1, 2,1,1,"불꽃과 별의 불꽃놀이","종으로 별 여섯 마리를 모으고 Q로 꽃쏠배감펭을 고리 안에 부르자.","밤하늘 가득 빨간 불꽃. 그런 여름도 있었지."],
    [3,3, 1,3,3,"해저 등불 가게","모래에서 아귀를 깨우고 Q로 문어를 불러 별송사리 세 마리와 함께 담자.","가게를 열 거야? 그럼 창가에는 별 세 개를 놓자."],
    [4,0, 3,4,5,"달과 황금 고리","종으로 금빛 물고기 여섯 마리를 모으고 Q로 고리 안에 달을 부르자.","밤하늘에 띄워 주고 싶어. 나의 작은 달을."],
    [4,3, 2,2,2,"노래불가사리의 합창","반짝이는 모래에서 종을 울리고 금빛 물고기 네 마리와 Q로 부른 오징어를 같이 담자.","내 종이랑 같은 소리야! 줄곧 여기로 돌아오고 싶었을까?"],
    [4,5, 0,1,2,"용과 부풀어 피는 꽃","소라에 물고기 세 마리를 모으고 Q로 꽃복어를 불러, 용과 물고기 네 마리와 함께 담자.","용이 깊숙이 고개를 숙였어. 봐, 종이 떨리고 있어."],
    [4,6, 0,0,0,"노래고래의 가족사진","큰 가수와 금빛 물고기 다섯 마리를 광각으로 담자. Q로 네 바다의 친구들도 부르자.","혼자 노래하는 줄 알았어. 온 바다의 친구들과 함께였구나."]
  ];
  for(const [z,q,sea,k,slot,title,hint,text] of guests){
    const task=quests[z][q];
    task.title=title;task.hint=hint;task.text=text;
    if(z===1)task.need[0]=0;
    const chorus=z===4&&q===6;
    task.echo={sea,k,index:sea*7+slot,chorus,name:chorus?"바다 친구":names[sea][k]};
    task.need=Array.from({length:7},(_,i)=>i===6?(chorus?4:1):(task.need[i]||0));
  }
  const sizes=[[88,108,93,118,218,415],[94,109,99,122,209,408],[86,128,102,112,232,450],[78,116,113,132,194,451],[89,114,119,118,231,481]];
  const heights=[[.68,.98,.96,1,.55,.51],[.67,1,.85,.93,.83,.49],[.5,.96,.94,1,.52,.45],[.58,1,.67,.85,1,.48],[.64,1,.59,1,.73,.44]];
  const spots=[[670,580],[1810,400],[3100,460],[850,1070],[2140,1090],[3210,1030]];
  const routes=[[0,1,2,3,4,5],[5,0,3,4,1,2],[2,3,1,5,0,4],[3,4,5,1,2,0],[0,5,1,3,4,2]];
  function box(z,k){const w=sizes[z][k];return [w,w*heights[z][k]]}
  class Sea{
    constructor(z,q,event=()=>{}){
      this.z=z; this.q=q; this.event=event; this.fish=[];this.sites=[];this.t=0;this.bell=null;
      const home=(i,dx=0,dy=0)=>{
        const [x,y]=spots[routes[z][i]];return {x:x+dx,y:y+dy};
      };
      this.start=home(0);this.shell={...home(4,0,105),lit:0};
      // どの棲み処にも小魚の群れがいて、鈴の音を追って泳ぎ出す。
      const add=(k,p,seed,pool)=>{
        let [w,h]=box(z,k);
        this.fish.push({k,...p,hx:p.x,hy:p.y,w,h,seed,pool,face:seed%2?1:-1,vx:0,vy:0,turn:0,pose:0,awake:k!==3&&k!==4?1:0,show:k!==3&&k!==4,called:false});
      };
      for(let i=0;i<6;i++){
        for(let j=0;j<8;j++){
          const a=j*2.4+i;
          const layout=[[0,0],[-248,-118],[246,-142],[-296,102],[264,124],[-21,215],[10,-212],[-385,-75]];
          add(0,z===0&&!i?home(i,...layout[j]):home(i,Math.cos(a)*(110+j*31),Math.sin(a)*(63+j*19)),i*8+j,i);
        }
      }
      for(let i of [1,3,5])add(1,home(i,-75,-50),71+i,i);
      for(let i of [2,1,5])for(let j=0;j<2;j++)add(2,home(i,124+j*145,-110+j*124),80+i*2+j,i);
      for(let i=3;i<6;i++){
        const pool=routes[z].indexOf(i);
        const p=home(pool,0,135); this.sites.push(p);
        add(3,p,90+i,pool);
      }
      add(4,home(4,0,-64),97,4);
      this.lord=home(5,0,-80);
      add(5,this.lord,99,5);
      this.fish.at(-1).show=q===6;
      this.fish.at(-1).awake=q===6?1:0;
      this.fish.sort((a,b)=>b.k-a.k);
      this.setTask(q);
    }
    setTask(q){
      this.q=q;this.task=quests[this.z][q];
      this.echoes=[];
      const giant=this.fish[0];
      if(q===6&&!giant.show){
        giant.show=true;giant.x=this.lord.x+300;giant.awake=0;
        this.event('whale',giant);
      }
    }
    echo(x,y){
      const e=this.task.echo;
      if(!e)return;
      const list=e.chorus?[[0,0],[1,1],[2,2],[3,1]]:[[e.sea,e.k]];
      const friends=list.map(([z,k],i)=>{
        const [w,h]=box(z,k),shrink=e.chorus?.73:k===4?.73:.91;
        const u=e.chorus?x+(i%2?1:-1)*202:x;
        const v=e.chorus?y+(i<2?1:-1)*136:y;
        const hx=clip(u,100,W-100),hy=clip(v,133,H-142);
        return {k:6,z,type:k,x:hx,y:hy,hx,hy,show:true,seed:i,w:w*shrink,h:h*shrink,awake:0,face:i%2?-1:1,pose:1}
      });
      this.echoes=this.studio?this.echoes.concat(friends).slice(-12):friends;
      this.event('echo',{x,y});
    }
    ring(x,y){
      this.bell={x,y,age:0};let n=0;
      this.rang=true;
      this.event('call',this.bell);
      for(const f of this.fish){
        const d=dist(this.bell,f);
        f.called=false;
        if(f.k===0&&d<448){f.called=true;f.seat=n++;}
        if(f.k===1&&d<310&&!this.task.need[3]&&!this.task.need[4]&&!this.task.need[5]) f.called=true;
        if(f.k===3&&dist(this.bell,{x:f.hx,y:f.hy})<206){
          if(!f.show) this.event('wake',f);
          f.show=true;f.called=true;
        }
      }
    }
    update(dt){
      this.t+=dt;
      if(this.bell&&(this.bell.age+=dt)>18)this.bell=null;
      const t=this.t,b=this.bell;
      for(const f of this.echoes){
        f.awake=clip(f.awake+dt*2.9,0,1);
        f.x=f.hx+Math.sin(t+f.seed)*14;f.y=f.hy+Math.sin(t*1.77+f.seed)*11;
      }
      let lit=0;
      for(const f of this.fish){
        if(!f.show)continue;
        const {seed:s,k}=f;
        const a=s*12.74+t*(k===5?.39:.54+s%5*.077);
        let tx=f.hx+Math.cos(a)*(k===5?234:k===4?150:k===3?29:98),ty=f.hy+Math.sin(a*1.48)*(k===5?80:54);
        if(!this.z&&!f.pool&&!f.k&&!this.rang){
          tx=f.hx+Math.sin(a)*47;ty=f.hy+Math.cos(a)*30;
        }
        let speed=127, pull=2;
        f.awake=Math.min(1,f.awake+dt*1.65);
        if(k===0&&b&&f.called){
          const r=f.seat<6?115:f.seat<15?202:292;
          const alpha=f.seat*(f.seat<6?Math.PI/3:Math.PI*2/9)+t*.39;
          tx=b.x+Math.cos(alpha)*r*1.22;ty=b.y+Math.sin(alpha)*r*.78;
          // 大きな歌い手の周りには、顔を覆わない大きな輪を作る。
          const singer=this.fish[0];
          if(singer.show&&dist(b,singer)<410){
            const angle=f.seat*Math.PI/4+t*.38;
            tx=singer.x+Math.cos(angle)*(f.seat<8?260:347);
            ty=singer.y+Math.sin(angle)*(f.seat<8?149:204);
          }
          speed=355;pull=4.3;
          if(!b.sang&&dist(b,f)<155&&b.age>.24){b.sang=true;this.event('gather',f)}
        }
        if(k===1){
          if(f.called&&b){
            tx=b.x;ty=b.y-10; speed=202;
          }
          f.pose=clip(f.pose+dt*(b&&f.called?2.4:-1.3),0,1);
        }
        if(k===2&&b){
          const dy=ty-b.y,dx=tx-b.x,d=Math.max(1,Math.hypot(dx,dy));
          if(d<295){tx=b.x+dx/d*292;ty=b.y+dy/d*225;speed=310;pull=3.4}
        }
        if(k===3)ty=f.hy-122+Math.sin(a)*20;
        if(k===4){ty=f.hy+Math.sin(a)*70;}
        if(k===5){speed=107;pull=1.6;}
        if(k===1&&this.task.need[3]){
          for(const d of this.fish)if(d.k===3&&d.show&&Math.abs(tx-d.x)<155&&Math.abs(ty-d.y)<123)ty=d.y-158;
        }
        if(k===0&&!(b&&f.called)){
          for(const other of this.fish){
            if(!other.k)break;
            if(!other.show)continue;
            const rx=tx-other.x,ry=ty-other.y;
            if(Math.abs(rx)<other.w*.5+40&&Math.abs(ry)<other.h*.5+36)ty=other.y+(ry>=0?1:-1)*(other.h*.5+36);
          }
        }
        if(k>0&&k<5&&this.q===6&&Math.abs(tx-this.lord.x)<470&&Math.abs(ty-this.lord.y)<329)tx+=tx>this.lord.x?511:-511;
        tx=clip(tx,125+f.w*.45,W-125-f.w*.45);ty=clip(ty,126+f.h*.5,H-155-f.h*.5);
        const dx=tx-f.x,dy=ty-f.y,m=Math.min(pull,speed/Math.max(.1,Math.hypot(dx,dy)));
        const ease=1-Math.exp(-dt*9);
        f.vx+=(dx*m-f.vx)*ease;f.vy+=(dy*m-f.vy)*ease;
        f.x+=f.vx*dt;f.y+=f.vy*dt;
        if(Math.abs(f.vx)>16&&Math.sign(f.vx)!==f.face){f.face*=-1;f.turn=1}
        f.turn=Math.max(0,f.turn-dt*4.5);
        if(!k&&dist(f,this.shell)<249)lit++;
      }
      const ray=this.fish[1];
      this.shell.lit=Math.min(3,lit);
      if(!ray.show&&lit>=3&&b&&dist(b,this.shell)<206){
        ray.show=true;ray.y=this.shell.y;this.event('wake',ray);
      }
    }
    assess(x,y,zoom){
      const w=frameWidths[zoom],h=w*2/3;
      const task=this.task,need=task.need,counts=[0,0,0,0,0,0,0],inside=[],cut=[];
      let center=10,posed=false,clean=true;
      const focus=need.slice(0,6).findLastIndex(n=>n>0);
      for(const f of this.fish.concat(this.echoes)){
        if(!f.show||f.awake<.54)continue;
        let dx=Math.abs(f.x-x),dy=Math.abs(f.y-y);
        if(dx<w*.5+f.w*.10&&dy<h*.5+f.h*.10){
          if(dx+f.w*.46<=w*.5&&dy+f.h*.45<=h*.5){
            counts[f.k]++;inside.push(f);
            if(f.k===1&&f.pose>.72)posed=true;
            if(f.k===focus&&(!task.pose||f.k!==1||f.pose>.72))center=Math.min(center,Math.hypot(dx/w,dy/h));
          }else {cut.push(f);clean=false}
        }
      }
      const missing=need.map((v,i)=>Math.max(v-counts[i],0)),lack=missing.some(Boolean);
      const poseOK=!task.pose||posed,lensOK=task.zoom===undefined||task.zoom===zoom;
      const ok=!lack&&poseOK&&lensOK&&(this.z!==0||this.q!==1||this.rang===true);
      const stars=1+(center<.115?1:0)+(clean?1:0);
      return {ok,inside,counts,missing,cut,lensOK,poseOK,stars,w,h,x,y,center,clean};
    }
    target(){
      const k=this.task.pose?1:this.task.need.slice(0,6).findLastIndex(n=>n>0);
      if(k===4&&!this.fish[1].show)return this.shell;
      // 案内は撮りやすい群れを優先。現在地だけを条件にしない。
      const pool=k===0?0:k===1?1:k===2?(this.task.need[0]?1:2):k===3?3:k===4?4:5;
      return this.fish.find(f=>f.k===k&&f.pool===pool)||this.fish.find(f=>f.k===k);
    }
  }
  return {Sea,clip,dist,W,H,frameWidths,names,zones,chapters,quests,box,features};
})();
