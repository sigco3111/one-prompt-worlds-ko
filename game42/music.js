/* 暁環の音響。砂を走る粒の音から旋律まで、Web Audio だけで発音する。 */
(() => {
'use strict';
const hz=n=>440*2**((n-69)/12);
const rand=(a,b)=>a+Math.random()*(b-a);
const TAU=Math.PI*2;

// 6/8。低い撥弦の問いに笛が応じる。一組は [八分音符の位置, 音高, 長さ]。
const dawn=[
 [[0,69,2.4],[3,76,1.1],[4,77,2.5]],
 [[1.5,76,1.4],[3,74,2.7]],
 [[0,70,1.8],[2,69,1],[3,67,2.4],[5.5,69,.48]],
 [[0,73,4]],
 [[0,74,2.6],[3,81,1.5],[4.5,82,1.4]],
 [[0,81,2],[2,79,1],[3,77,3.1]],
 [[.5,76,1.4],[2,74,1.1],[3,73,1.6],[5,70,.9]],
 [[0,69,4.6]],
 [[0,65,2.6],[3,69,2],[5,70,1]],
 [[0,72,2.6],[3,77,3]],
 [[0,76,1.1],[1.5,77,.55],[2,76,.8],[3,72,2.6]],
 [[0,70,4.3]],
 [[0,74,2],[2,72,1],[3,70,2],[5,69,1]],
 [[0,67,3],[3,64,2]],
 [[0,65,2],[2,64,1],[3,61,2.8]],
 [[0,62,3.6]]
];
// 4/4。三・三・二で刻む低弦に、撥弦・笛・金属打楽器を交互に乗せる。
const march=[
 [[0,69,1],[1.5,74,.6],[3,76,2],[5,77,.6],[6,76,1]],
 [[0,74,2.6],[3,69,.8],[4.5,70,.5],[5.5,69,.5],[6,65,2]],
 [[0,67,2],[2.5,69,.45],[3,70,2],[6,74,1.7]],
 [[0,73,3.8],[5,69,.9],[6.5,73,.5],[7,76,.7]],
 [[0,77,2.5],[3,81,2],[5.5,79,.52],[6,77,1.6]],
 [[0,76,1.7],[2,74,1],[3,72,2.6],[6,67,1.9]],
 [[0,70,2],[2,72,.9],[3,74,2.8],[6,77,1.45]],
 [[0,76,2.3],[3,73,1.8],[5,70,.8],[6,69,1.65]],
 [[0,74,2.8],[3,76,.7],[4,77,1.8],[6,76,1]],
 [[0,74,3.2],[4,70,1],[5.5,69,.45],[6,67,2]],
 [[0,65,2],[2,69,.8],[3,72,2],[5,74,2]],
 [[0,76,4],[5,72,.8],[6,70,1.7]],
 [[0,69,2.8],[3,65,1],[4,64,.96],[5,62,2]],
 [[0,58,1],[1,62,1],[2.5,65,2.6],[6,70,1.5]],
 [[0,69,1.8],[2,67,1],[3,64,1.8],[5,61,1.75]],
 [[0,62,4]]
];
// 各小節の根音・三度・五度
const chords=[
  [38,41,45],[34,38,41],[31,34,38],[33,37,40],
  [38,41,45],[36,40,43],[34,38,41],[33,37,40],
  [34,38,41],[31,34,38],[41,45,48],[36,40,43],
  [38,41,45],[34,38,41],[33,37,40],[38,41,45]
];

window.Soundtrack=class {
  constructor(){
    this.scene='title';this.enabled=true;this.bar=0;this.cycle=0;
  }
  unlock(){
    if(!window.AudioContext)return;
    if(!this.ctx){
      const c=this.ctx=new AudioContext({latencyHint:'interactive'});
      this.output=c.createGain();
      this.output.gain.value=this.enabled?.72:0;
      const limiter=c.createDynamicsCompressor();
      limiter.threshold.value=-10;limiter.knee.value=7;limiter.ratio.value=8;
      limiter.attack.value=.002;limiter.release.value=.16;
      this.output.connect(limiter).connect(c.destination);
      this.fx=this.bus(this.output,.88);
      this.music=this.bus(this.output,.55);
      // 左右で異なる先行反射と、乾いた石室に残る短い尾
      const room=c.createConvolver(), impulse=c.createBuffer(2,Math.ceil(c.sampleRate*1.38),c.sampleRate);
      for(let i=0;i<2;i++){
        const s=impulse.getChannelData(i);let low=0;
        for(let j=0;j<s.length;j++){
          const t=j/c.sampleRate;
          low=low*.6+rand(-.4,.4);
          if(t>.033)s[j]=low*Math.exp(-t*4.3);
        }
        for(const delay of [.027,.044,.081,.112])s[Math.round((delay+i*.007)*c.sampleRate)]=1.4*Math.exp(-delay*4);
      }
      room.buffer=impulse;
      room.connect(this.bus(this.output,.76));
      this.fx.connect(this.bus(room,.28));
      this.music.connect(this.bus(room,.64));
      const echo=c.createDelay(1), low=c.createBiquadFilter();
      low.frequency.value=2400;
      echo.delayTime.value=.342;
      this.music.connect(this.bus(echo,.22));
      echo.connect(low).connect(this.output);
      low.connect(this.bus(echo,.29));
      this.noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate);
      const s=this.noise.getChannelData(0);
      for(let j=0;j<s.length;j++)s[j]=rand(-1,1);
      this.waves={};
      for(const [key,shape] of Object.entries({
        bow:[1,.58,.39,.19,.17,.22,.08,.055,.14,.057,.032,.021,.01],
        lute:[1,.59,.11,.37,.13,.07,.16,.036,.06,.029,.021,.017,.014,.015,.008,.01],
        reed:[1,.082,.23,.077,.056,.076,.025,.018],
        skin:[1,.34,.17,.12],
        bass:[1,.22,.14,.064,.05]
      }))this.waves[key]=c.createPeriodicWave(new Float32Array(shape.length+1),Float32Array.of(0,...shape));
      this.next=c.currentTime+.04;
      // 先に音符を予約。描画の遅延で曲のテンポが揺れないよう音声の時計を使う。
      this.pump();
      this.timer=window.setInterval(()=>this.pump(),120);
    }
    if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
  }
  bus(target,value){
    const n=this.ctx.createGain(); n.gain.value=value;n.connect(target);return n;
  }
  mute(off){
    this.enabled=!off;
    if(this.ctx)this.output.gain.setTargetAtTime(off?0:.72,this.ctx.currentTime,.018);
  }
  mode(name){
    if(name===this.scene)return;
    const resume=this.scene==='pause'&&name===this.beforePause;
    if(name==='pause')this.beforePause=this.scene;
    this.scene=name;
    if(!resume&&name!=='pause'){this.bar=0;this.cycle=0}
    if(!this.ctx)return;
    const t=this.ctx.currentTime;
    if(this.track){
      this.track.gain.setTargetAtTime(0,t,.047);
      const old=this.track;
      window.setTimeout(()=>old.disconnect(),480);
      this.track=null;
    }
    this.next=t+(name==='result'?3.25:.03);
    this.pump();
  }
  pump(){
    if(this.scene==='pause'||this.ctx.state==='closed')return;
    if(!this.track)this.track=this.bus(this.music,this.scene==='result'?.55:1);
    const t=this.ctx.currentTime;
    if(this.next<t-.1)this.next=t+.04;
    while(this.next<t+.36){
      const fight=this.scene==='battle',unit=fight?30/124:30/94;
      this.phrase(this.next,unit,fight,this.bar%16,this.cycle%4);
      this.next+=unit*(fight?8:6);
      if(++this.bar%8===0)this.cycle++;
    }
  }
  // 包絡は音の発生ごとに完結させる。台詞のない画面で音量差と定位を手掛かりにする
  shape(node,bus,t,d,v,pan=0,a=.003,hold=0){
    const gain=this.ctx.createGain(), g=gain.gain;
    g.setValueAtTime(0,t);
    g.linearRampToValueAtTime(v,t+a);
    if(hold>0)g.linearRampToValueAtTime(v*.8,t+a+hold);
    g.exponentialRampToValueAtTime(.000075,t+d);
    node.connect(gain);
    if(pan){
      const loc=this.ctx.createStereoPanner();
      loc.pan.value=pan; gain.connect(loc).connect(bus);
    }else gain.connect(bus);
  }
  tone(bus,t,f,d,v,kind='sine',to=f,bend=.12,pan=0,attack=.002,hold=0){
    const o=this.ctx.createOscillator();
    if(this.waves[kind])o.setPeriodicWave(this.waves[kind]);else o.type=kind;
    o.frequency.setValueAtTime(f,t);
    if(to!==f)o.frequency.exponentialRampToValueAtTime(to,t+bend);
    this.shape(o,bus,t,d,v,pan,attack,hold);
    o.start(t);o.stop(t+d+.01);
    return o;
  }
  hiss(bus,t,d,v,from,to,pan=0,a=.003,q=.68){
    const n=this.ctx.createBufferSource();n.buffer=this.noise;n.loop=true;
    const filter=this.ctx.createBiquadFilter();filter.type='bandpass';
    filter.frequency.setValueAtTime(from,t);
    filter.frequency.exponentialRampToValueAtTime(to,t+d);filter.Q.value=q;
    n.connect(filter);this.shape(filter,bus,t,d,v,pan,a);
    n.start(t,rand(0,1));n.stop(t+d+.01);
  }
  pluck(bus,t,n,v,d,pan){
    const f=hz(n)*rand(.997,1.003);
    this.tone(bus,t,f*1.019,d,v,'lute',f,.017,pan);
    this.tone(bus,t,f*2.008,d*.52,v*.23,'sine',f*1.997,.14,pan*.5);
    this.hiss(bus,t,.044,v*.36,3200,1300,pan);
  }
  wind(bus,t,n,v,d,pan){
    const f=hz(n);
    const o=this.tone(bus,t,f*.968,d+.24,v,'reed',f,.059,pan,.044,d*.74);
    // 不規則にふくらむ息継ぎと、音を伸ばした末尾の揺れ
    for(let i=.088;i<d+.15;i+=.038){
      o.detune.linearRampToValueAtTime(Math.min(16,i*29)*Math.sin(i*TAU*5.16),t+i);
    }
    this.hiss(bus,t,d+.1,v*.16,1800,2400,pan,.052,1.1);
  }
  strings(bus,t,n,d,v,pan){
    const f=hz(n);
    this.tone(bus,t,f,d+.55,v,'bow',f*1.004,d,pan,.21,d*.62);
    this.tone(bus,t+.025,f*.995,d+.43,v*.8,'bow',f*.992,d,-pan,.29,d*.61);
  }
  drum(bus,t,v,deep,pan){
    this.tone(bus,t,deep?162:362,deep?.71:.34,v,'skin',deep?57:159,deep?.09:.045,pan);
    this.tone(bus,t,deep?97:258,.26,v*.48,'sine',deep?78:210,.08,pan);
    this.hiss(bus,t,.11,v*.49,deep?2400:5400,430,pan);
  }
  chime(bus,t,f,d,v,pan){
    for(const [r,k,l] of [[1,1,1],[2.008,.33,.78],[3.17,.21,.46],[4.31,.098,.21]]){
      this.tone(bus,t,f*r,d*l,v*k,'sine',f*r*.996,d*l,pan);
    }
  }
  phrase(t,u,battle,i,part){
    const b=this.track,[root,third,fifth]=chords[i], L=battle?8:6;
    const at=p=>t+p*u;
    const ending=part===3;
    const notes=(battle?march:dawn)[i];
    const offset=battle&&part===0&&i<4?-12:0;
    this.strings(b,t,root,L*u,battle?.078:.097,.25);
    this.strings(b,t,third+12,L*u,.049,.49);
    if(!battle||part%2===1)this.strings(b,t,fifth+12,L*u,.052,-.45);
    this.tone(b,t,hz(root-12),L*u+.11,.109,'bass',hz(root-12),.02,0,.071,L*u*.64);
    for(const [p,n,len] of notes){
      const v=(p%1?.87:1)*rand(.91,1.03);
      if((!battle&&part===0&&i<2)||(battle&&part===0)||part===2){
        this.pluck(b,at(p),n+offset,v*.179,.78+len*u*.61,-.21);
      }else{
        this.wind(b,at(p),n,v*(battle?.109:.099),len*u,.22);
        if(battle&&ending&&p%3===0)this.pluck(b,at(p),n-12,.14,1,-.11);
      }
    }
    if(battle){
      for(const [j,p] of [0,3,6].entries()){
        const n=hz(j===1?fifth:root);
        this.tone(b,at(p),n*.978,.48,.189,'bow',n,.034,-.17,.006,.066);
        this.drum(b,at(p),[.38,.226,.254][j],j!==1||ending,.08);
      }
      for(const p of [1,2,3.5,5,7]){
        if(p===3.5&&i%2===0)continue;
        this.hiss(b,at(p),.205,p===5?.115:rand(.054,.094),6950,3200,.51,.011);
      }
      for(const p of [2,6]){
        this.hiss(b,at(p),.235,.175,2800,550,-.17,.005);
        this.hiss(b,at(p)+.018,.157,.115,4700,1700,.14,.002);
        this.tone(b,at(p),186,.31,.119,'triangle',122,.1,-.14);
      }
      if(part>0||i%2===1)for(const p of [1.5,4,5.5,7.5]){
        if(p>5&&i%4===0)continue;
        this.drum(b,at(p),p===4?.121:.079,false,-.33);
      }
      if(i%4===3){
        for(const p of [6.5,7,7.5])this.drum(b,at(p),.086+p*.008,false,.32);
      }
      if(i%4===0){
        this.hiss(b,t,1.5,.115,7600,4200,.19,.042);
        this.chime(b,t,hz(fifth+24),1.6,.082,.38);
      }
    }else{
      const arp=i%2?[root,fifth,third+12,fifth+12]:[root,third,fifth,root+12];
      for(const [j,p] of [0,1,2,3.5].entries()){
        this.pluck(b,at(p),arp[j]+12,j?.084:.125,1.15,.34);
      }
      if(part>0||i>1)this.drum(b,t,.126,true,-.12);
      if(i%2===1)this.hiss(b,at(4),.31,.067,5200,2050,.51,.049);
      if(i%4===0)this.chime(b,at(3),hz(fifth+36),2,.063,.51);
    }
  }
  // 音色が衝突したときも、金属の非整数倍音を短い打音から分離する
  metal(t,f,d,v,p){
    const b=this.fx;
    for(const [r,k,l] of [[1,.62,.64],[1.49,.72,.79],[2.768,.53,1],[2.79,.28,.94],[3.842,.37,.69],[5.16,.25,.37],[6.16,.21,.29]]){
      const start=f*r*rand(.986,1.016);
      this.tone(b,t,start*1.04,d*l,v*k,'sine',start,.014,p,.002,d*l*.044);
    }
    this.hiss(b,t,.119,.38,7200,3600,p);
  }
  impact(t,heavy,p,kick){
    const b=this.fx;
    const size=heavy?.71:.43;
    this.tone(b,t,heavy?173:234,size,heavy?.5:.39,'skin',heavy?39:63,.079,p);
    this.tone(b,t+.004,kick?390:680,.115,.27,'triangle',117,.045,p);
    this.hiss(b,t,.247,.64,kick?1480:4100,kick?184:760,p,.002);
    this.hiss(b,t+.014,size,.41,640,125,-p,.009);
    if(heavy){
      this.tone(b,t+.041,84,.78,.33,'bass',43,.21);
      this.hiss(b,t+.04,.65,.24,221,121,-p,.033);
    }
    if(!kick){
      this.metal(t,rand(510,642),heavy?.58:.39,.111,p);
      this.hiss(b,t+.016,.178,.357,7900,1800,p,.015);
      this.hiss(b,t+.041,.245,.249,5300,980,-p,.011);
    }
  }
  play(type,data={}){
    if(!this.ctx||!this.enabled)return;
    const t=this.ctx.currentTime+.003,b=this.fx;
    const {id=0,heavy=false}=data,kick=data.kick||data.act==='kick';
    const p=id?.29:-.29, w=rand(.95,1.055)*(id?.81:1);
    switch(type){
      case 'select':
        this.pluck(b,t,74,.15,.32,-.11);
        this.chime(b,t+.029,880,.41,.074,.12);
        break;
      case 'start':
        this.drum(b,t,.46,true,-.19);
        this.hiss(b,t,.53,.231,710,4900,0,.09);
        this.chime(b,t+.019,440,.93,.165,.21);
        this.chime(b,t+.09,587.33,1.1,.125,-.21);
        break;
      case 'step':
        this.hiss(b,t,.124,.153,1120*w,420*w,p);
        this.hiss(b,t+.017,id?.245:.18,.086,3700*w,1400*w,p,.015);
        this.tone(b,t,152*w,.128,id?.14:.091,'skin',74*w,.057,p);
        if(id)this.tone(b,t+.017,2265*w,.073,.029,'sine',1740,.031,p);
        break;
      case 'swish': {
        const dur=kick?.164:heavy?.384:.244, level=kick?.174:heavy?.385:.275;
        this.hiss(b,t,dur,level,(heavy?790:1570)*w,222*w,p,.055);
        this.hiss(b,t+.009,dur*.67,level*.62,1470*w,(kick?2140:7300)*w,.57*p,.049);
        if(!kick){
          this.tone(b,t,(heavy?670:1130)*w,dur,.054,'sine',310*w,.156,p,.042);
          this.hiss(b,t+.06,dur,.126,3000*w,865*w,-p,.012,1.34);
        }
        break;
      }
      case 'hit': case 'reply': case 'counter': case 'break':
        this.impact(t,heavy||type==='break',p,kick);
        if(type==='break'){
          this.metal(t,296*w,.77,.191,p);
          for(let i=0;i<5;i++){
            this.hiss(b,t+.03+i*.034,.21,.134,5200,680,rand(-.46,.46));
          }
        }else if(type==='reply'||type==='counter'){
          const root=type==='reply'?587.33:440;
          this.chime(b,t+.012,root,.53,.147,-p);
          this.chime(b,t+.056,root*1.5,.75,.121,p);
          this.hiss(b,t+.008,.239,.143,3100,7300,-p,.049);
          this.tone(b,t+.039,root*1.05,.28,.095,'reed',root*2,.114,p,.016);
        }
        break;
      case 'block': case 'clash':
        this.metal(t,(type==='block'?674:752)*w,type==='block'?.69:.96,.178,p);
        this.tone(b,t,292*w,.181,.24,'skin',150*w,.02,p);
        this.hiss(b,t,.191,.228,3400,490,p);
        if(type==='clash')this.metal(t+.014,475/w,.72,.149,-p);
        break;
      case 'parry':
        this.metal(t,974*w,.88,.176,p);
        this.tone(b,t,201,.58,.327,'bass',69,.1);
        this.hiss(b,t,.413,.26,800,7800,-p,.025);
        this.chime(b,t+.017,880,.76,.21,p);
        this.chime(b,t+.068,1174.66,1.14,.165,-p);
        this.chime(b,t+.116,1760,1.27,.091,p);
        break;
      case 'end':
        this.drum(b,t,.53,true,0);
        this.tone(b,t+.04,123,1.6,.33,'bass',34,.56);
        this.hiss(b,t,1.09,.37,4300,140,0,.042);
        this.metal(t+.085,292,1.85,.183,0);
        break;
      case 'win': case 'lose': {
        const won=type==='win';
        const line=won?[62,69,74,76,78,81]:[74,70,69,65,64,62];
        const rhythm=won?[0,.137,.274,.47,.68,1.01]:[0,.31,.52,.93,1.29,1.72];
        for(let i=0;i<line.length;i++){
          const a=t+rhythm[i];
          this.pluck(b,a,line[i],.19,i===5?1.85:1.13,i%2?.24:-.24);
          if(won)this.chime(b,a,hz(line[i]+12),1.46,.077,.22);
        }
        this.drum(b,t,.36,true,0);
        if(won)this.drum(b,t+1.01,.42,true,0);
        for(const n of [38,45,won?54:53,62]){
          this.strings(b,t,n,2.36,n<50?.14:.089,.43);
        }
        this.hiss(b,t,1.7,.16,3100,won?8900:830,.19,.132);
        break;
      }
    }
  }
};
})();
