/* 鳥の声、羽音と道具の効果音。 */
const Sound=(()=>{
  const music=new Audio('wind.mp3');
  music.loop=true;
  music.preload='auto';
  music.volume=.45;
  let ctx,output,quiet=false,noise,started=false;
  function enable(){
    if(quiet||document.hidden)return;
    try{
      if(!ctx){
        ctx=new AudioContext();
        output=ctx.createGain();output.connect(ctx.destination);
        noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
        const data=noise.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=2*Math.random()-1;
      }
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
      if(music.paused) music.play().catch(()=>{});
      started=true;
    }catch{}
  }
  function set(m,play=true){
    quiet=m;
    if(quiet)music.pause();
    if(ctx)output.gain.setTargetAtTime(m?0:1,ctx.currentTime,.012);
    if(!quiet&&play)enable();
  }
  function chirp(hz,end,dur,gain,delay=0,type='sine'){
    if(quiet||!ctx||document.hidden)return;
    const t=ctx.currentTime+delay,node=ctx.createGain();
    node.gain.setValueAtTime(.00001,t);
    node.gain.exponentialRampToValueAtTime(gain,t+.012);
    node.gain.exponentialRampToValueAtTime(.00001,t+dur);
    node.connect(output);
    let oscillator,frequency;
    if(type==='noise'){
      oscillator=ctx.createBufferSource();oscillator.buffer=noise;
      const f=ctx.createBiquadFilter();f.type='bandpass';f.Q.value=1.4;frequency=f.frequency;
      oscillator.connect(f);f.connect(node)
    }else {
      oscillator=ctx.createOscillator();oscillator.type=type;frequency=oscillator.frequency;oscillator.connect(node);
    }
    frequency.setValueAtTime(hz,t);frequency.exponentialRampToValueAtTime(end,t+dur*.84);
    oscillator.start(t);oscillator.stop(t+dur);
  }
  function tap(){chirp(800,580,.11,.056);chirp(1200,550,.14,.075,0,'noise')}
  function call(k,d=0){
    const j='rbygsmlacwe'.indexOf(k), f=425+(j*137)%445;
    chirp(f,f*(j%2?.73:1.37),.23,.066,d,'triangle');
    chirp(f*1.99,f*(j%2?1.57:2.45),.18,.026,d+.026)
  }
  function respond(a,index=0){
    const s=index*.055;
    if(a==='a')for(let i=0;i<6;i++)chirp(650+182*(i%3),2430,.15,.035,s+i*.085);
    if(a==='c'){chirp(702,772,.65,.075,s);chirp(1422,1500,.74,.03,s+.04)}
    if(a==='w'){chirp(1220,315,.76,.23,s,'noise');chirp(550,1148,.42,.1,s+.14,'noise')}
    if(a==='-')chirp(418,215,.45,.08,s);
  }
  function ring(big){
    const base=big?940:824;
    for (let f of [1,2.01,3.08,4.91])chirp(base*f,base*f,1.1/f,.088/f);
    if(big){chirp(1050,2444,.79,.14,.08,'noise');chirp(1410,1410,1.35,.048,.19)}
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){music.pause(); if(ctx)ctx.suspend().catch(()=>{})}
    else if(started)enable()
  });
  return {enable,set,tap,call,respond,ring};
})();
