// 車輪、紙の擦れ、硬貨、検札鋏を操作に同期させる。
'use strict';
const Sound=(()=>{
  const tune=new Audio('audio/night.wav');
  tune.preload='none';tune.loop=true;tune.volume=.29;
  let ac,noise,master,mute=false,primed=false,nextRail=0,timer;
  function tone(freq,to,len,vol,delay=0,type='sine'){
    const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime+delay;
    o.type=type;
    o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(to,t+len);
    a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(vol,t+.003);
    a.gain.exponentialRampToValueAtTime(.0001,t+len);
    o.connect(a).connect(master);o.start(t);o.stop(t+len+.02);
  }
  function brush(freq,to,len,vol,delay=0){
    const b=ac.createBufferSource(),f=ac.createBiquadFilter(),a=ac.createGain(),t=ac.currentTime+delay;
    b.buffer=noise;f.type='bandpass';f.Q.value=.85;
    f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(to,t+len);
    a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(vol,t+.012);
    a.gain.exponentialRampToValueAtTime(.0001,t+len);
    b.connect(f).connect(a).connect(master);b.start(t);b.stop(t+len+.01);
  }
  function rails(){
    if(!ac||ac.state!=='running'||mute||document.hidden||ac.currentTime<nextRail)return;
    nextRail=ac.currentTime+1.24;
    for(const d of [0,.16,.63,.77]){
      brush(108,48,.3,.034,d);brush(670,140,.13,.011,d);
    }
  }
  function start(){
    if(mute||document.hidden)return;
    if(!primed||tune.paused)tune.play().catch(()=>{});
    primed=true;
    if(!window.AudioContext)return;
    if(!ac){
      ac=new AudioContext();
      master=ac.createGain();master.connect(ac.destination);master.gain.value=.68;
      noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
      const data=noise.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      timer=setInterval(rails,80);
    }
    if(ac.state==='suspended')ac.resume().catch(()=>{});
  }
  function set(value){
    mute=value;
    if(value||document.hidden){tune.pause();if(ac)ac.suspend().catch(()=>{});}
    else start();
  }
  document.addEventListener('visibilitychange',()=>{if(primed)set(mute)});
  function fx(name,n=1){
    if(mute||!ac||ac.state!=='running')return;
    if(name==='deal'||name==='pick'||name==='hide'){
      for(let i=0;i<(name==='deal'?n:1);i++){
        const d=i*.073;
        brush(1600,6500,.135,.079,d);brush(620,120,.09,.14,d+.046);
      }
    }else if(name==='up'){
      brush(460,120,.24,.35);tone(120,49,.31,.22);
      tone(530,1380,.15,.065,.03);tone(2100,2000,.32,.05,.1);
    }else if(name==='win'||name==='show'){
      brush(620,1900,.17,.14);
      for(let i=0;i<Math.min(n,4);i++){
        const d=.046+i*.076;
        tone(1090+i*131,1080+i*131,.39,.083,d);
        tone(2351+i*131,2330+i*131,.24,.033,d+.015);
      }
    }else if(name==='lose'){
      brush(840,210,.18,.12);tone(242,114,.33,.115);
    }else if(name==='stamp'){
      tone(148,48,.25,.29);brush(840,125,.16,.4);brush(2200,660,.1,.26,.09);
      tone(1423,1423,1.35,.078,.14);tone(2125,2125,1.06,.027,.14);
    }else if(name==='train'){
      brush(560,1160,.92,.066);
      tone(550,579,.95,.048,.04);tone(730,771,1.02,.035,.05);
    }else{
      brush(1210,670,.078,.1);tone(646,510,.07,.043);
    }
  }
  return {start,set,fx,init:v=>{mute=v}};
})();
