// 風のノイズと、木の音・ガラスの倍音を重ねた小さな合奏。
const Music=(()=>{
  let ac,out,air,echo,timer,next=0,beat=0,mode='title',muted=false;
  const keys=[0,2,4,7,9],bass=[48,43,45,41,48,52,41,43];
  // 遺跡ごとに異なる五音。最後に、届けた順で一曲にする。
  const tunes=[
    [72,76,79,84,81],[67,64,60,62,67],[76,79,86,84,79],[62,69,64,69,72],
    [60,67,69,67,64],[84,79,76,74,72],[64,69,72,76,69],[79,86,81,79,84]
  ];
  let performanceId=0,finaleTimer;
  function tune(id){return tunes[World.ruins.findIndex(r=>r.p===id)]||tunes[0]}
  function finale(ids){
    clearInterval(finaleTimer);
    const serial=++performanceId;
    let i=0;
    finaleTimer=setInterval(()=>{
      if(i===ids.length||mode!=='awakening'||performanceId!==serial){clearInterval(finaleTimer);return}
      if(!ac||!out||muted||document.hidden)return;
      const t=ac.currentTime+.02;
      tune(ids[i++]).forEach((n,j)=>note(n,t+j*.154,.064,1.9));
    },1120);
  }
  function env(freq,time,volume,duration,type='sine',attack=.009,glide=1,send=true){
    const o=ac.createOscillator(),v=ac.createGain();
    o.type=type;o.frequency.setValueAtTime(freq,time);
    o.frequency.exponentialRampToValueAtTime(freq*glide,time+duration);
    v.gain.setValueAtTime(.0001,time);
    v.gain.exponentialRampToValueAtTime(volume,time+attack);
    v.gain.exponentialRampToValueAtTime(.0001,time+duration);
    o.connect(v);v.connect(out);if(send)v.connect(echo);
    o.start(time);o.stop(time+duration+.02);
  }
  function note(n,t,vol=.07,len=1.45){
    const f=440*2**((n-69)/12);
    env(f,t,vol,len);env(f*2.002,t,vol*.24,len*.45);env(f*3.01,t,vol*.09,len*.2);
  }
  function score(){
    if(!out||ac.state!=='running'||muted||document.hidden)return;
    if(next<ac.currentTime)next=ac.currentTime+.08;
    while(next<ac.currentTime+.22){
      const tonic=mode==='walk'? -3:mode==='ending'?5:0;
      const i=Math.floor(beat/8)%8,j=beat%8,n=bass[i]+tonic;
      if(!j){
        env(440*2**((n-69)/12),next,.055,5,'sine',.48);
        env(440*2**((n+7-69)/12),next,.02,4.6,'sine',.4);
        note(n+12,next,.034,3);
      }
      if(j===3||j===6||(j===7&&i%3===2)){
        const melody=[4,3,1,0,1,3,2,1,3,4,3,2,0,1,0,3];
        const h=melody[i*2+(j===3?0:1)];
        if(Math.random()<.77)note(tonic+60+keys[h]+((beat>>6)%3===1?12:0),next,.036,2.8);
      }
      if(j===1&&Math.random()<.36)note(n+19,next,.024,2.2);
      next+=mode==='walk'?.38:.48;beat++;
    }
  }
  function start(){
    if(muted)return;
    try{
      if(!ac){
        ac=new (window.AudioContext||window.webkitAudioContext)();
        out=ac.createGain();out.gain.value=.62;
        const comp=ac.createDynamicsCompressor();out.connect(comp);comp.connect(ac.destination);
        echo=ac.createDelay();echo.delayTime.value=.32;
        const ret=ac.createGain();ret.gain.value=.16;echo.connect(ret);ret.connect(out);ret.connect(echo);
        const wind=ac.createBufferSource(),buf=ac.createBuffer(1,ac.sampleRate*6,ac.sampleRate),arr=buf.getChannelData(0);
        for(let i=0;i<arr.length;i++)arr[i]=(Math.random()-.5)*(.5+.18*Math.sin(i*6.28/arr.length));
        wind.buffer=buf;wind.loop=true;
        air=ac.createBiquadFilter();air.type='lowpass';air.frequency.value=420;
        const v=ac.createGain();v.gain.value=.09;wind.connect(air);air.connect(v);v.connect(out);wind.start();
        timer=setInterval(score,120);
      }
      if(ac.state==='suspended')ac.resume().catch(()=>{});
    }catch{}
  }
  function sound(key,id=0){
    if(!ac||!out||muted)return;
    const t=ac.currentTime+.005;
    const seq={
      pick:[72+keys[id%5],79+keys[id%5]],back:[69,64],go:[60,67,72,76],
      drop:[81,88],heal:[67,71,74,79],gate:[62,69,74,76],root:[69,64,60,55],
      land:[55,60,67,72,76],plant:[60,67,72],birth:[64,67,72,76,79,84],
      song:tune(id),finish:[48,55,60,64,67,72,76,79,84,86,91]
    }[key];
    if(key==='step'||key==='plant')env(key==='plant'?175:120,t,.1,.14,'triangle',.008,.54,false);
    if(key==='drop'||key==='heal')env(680,t,.06,.15,'sine',.01,2.2);
    if(seq)seq.forEach((n,i)=>note(n,t+i*(key==='finish'?.2:key==='song'?.16:.084),.08,key==='finish'?4:1.6));
  }
  function scene(m){mode=m;if(air)air.frequency.setTargetAtTime(m==='walk'?720:390,ac.currentTime,.4)}
  function mute(b){
    muted=b;
    if(out)out.gain.setTargetAtTime(b?0:.62,ac.currentTime,.02);
    if(!b)start();
  }
  document.addEventListener('visibilitychange',()=>{if(ac){if(document.hidden)ac.suspend();else if(!muted)ac.resume().catch(()=>{})}});
  return {start,sound,scene,mute,finale};
})();
