// 十二平均律の五音を基に、弦の減衰と低い鼓音を重ねる。
window.Music=(()=>{
 let ac,master,enabled=false,timer,chapter=1,index=0;
 const notes=[0,2,5,7,9,12,14,17,19,21];
 function pluck(n,delay=0,len=.7,vol=.07,bass=false){
   if(!ac||!enabled)return;
   const t=ac.currentTime+delay;
   const f=220*Math.pow(2,(n+(chapter===2?2:0))/12);
   for(const [ratio,amp] of [[1,1],[2,.27],[3.01,.08]]){
     const wave=ac.createOscillator(),gain=ac.createGain();
     wave.frequency.setValueAtTime(f*ratio*1.012,t);
     wave.frequency.exponentialRampToValueAtTime(f*ratio,t+.035);
     wave.type=bass?'sine':'triangle';
     gain.gain.setValueAtTime(.0001,t);
     gain.gain.exponentialRampToValueAtTime(vol*amp,t+.008);
     gain.gain.exponentialRampToValueAtTime(.0001,t+len);
     wave.connect(gain);gain.connect(master);wave.start(t);wave.stop(t+len+.03);
   }
 }
 function drum(delay=0){
   if(!ac||!enabled)return;
   const wave=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime+delay;
   wave.frequency.setValueAtTime(155,t);wave.frequency.exponentialRampToValueAtTime(52,t+.16);
   gain.gain.setValueAtTime(.18,t);gain.gain.exponentialRampToValueAtTime(.001,t+.49);
   wave.connect(gain);gain.connect(master);wave.start(t);wave.stop(t+.52);
 }
 function theme(){
   clearTimeout(timer);
   if(!enabled)return;
   const phrase=[[2,4,5,3],[5,7,6,4],[3,4,2,1],[2,1,3,0],[2,3,5,8],[7,5,6,3]][index++%6];
   pluck(notes[phrase[0]]-24,0,4,.045,true);
   phrase.forEach((n,i)=>pluck(notes[n]-(index%2?12:0),i*.64+(i===3?.65:0),2.6,.028,true));
   timer=setTimeout(theme,7200+Math.random()*4100);
 }
 function set(on){
   if(on&&!ac&&window.AudioContext){
     ac=new AudioContext();master=ac.createGain();master.connect(ac.destination);
   }
   enabled=!!ac&&on;
   if(!ac)return;
   if(on)ac.resume();
   master.gain.setTargetAtTime(on?.68:0,ac.currentTime,.025);
   theme();
 }
 function play(kind){
   if(['march','fail','win','end','recruit'].includes(kind))drum();
   if(kind==='end'){drum(.225);drum(.7);}
   const song={tap:[5],build:[0,7,14],recruit:[-5,0,7],win:[0,7,12,16],fail:[2,-5],next:[7,9],trade:[5,12,14,21],end:[-12,0,7,12,14,19,24],march:[-12]}[kind];
   song.forEach((n,i)=>pluck(n,i*(kind==='end'?.16:.085),kind==='tap'?.17:1.25,kind==='tap'?.05:.087));
 }
 return {set,play,chapter:n=>chapter=n};
})();
