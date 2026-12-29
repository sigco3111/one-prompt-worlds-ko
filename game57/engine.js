// 狐火夜行　札と勝負。表示やタイマーから切り離し、一手ごとに保存できる形にする。
'use strict';
const Kisha = (() => {
  const riders = [
    {name:'도우마', kana:'도우마', role:'차장', rounds:12, call:0, bluff:.10, push:.52, back:0, memory:1, read:56},
    {name:'사라사', kana:'사라사', role:'여행 배우', rounds:15, call:-.45, bluff:.48, push:.54, back:.10, memory:.88, read:62},
    {name:'이와오', kana:'이와오', role:'시계공', rounds:15, call:.84, bluff:.17, push:.84, back:.64, memory:.78, read:45},
    {name:'햐쿠야', kana:'햐쿠야', role:'역장', rounds:18, call:.42, bluff:.32, push:.76, back:.44, memory:1.27, read:50}
  ];
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
  // 各組に大小の札を最低一枚ずつ入れ、強さの総和の極端な偏りを避ける。
  const sets=[];
  for(let a=1;a<=3;a++) for(let c=7;c<=9;c++) for(let b=a+1;b<c;b++){
    if(Math.abs(a+b+c-15)<=2) sets.push([a,b,c]);
  }
  function random(s) {
    let x=s.seed;
    x^=x<<13; x^=x>>>17; x^=x<<5;
    s.seed=x>>>0;
    return s.seed / 4294967296;
  }
  function journey(seed) {
    return enter({seed:(seed>>>0)||1, stamps:[], stats:{wins:0,bluffs:0,catches:0,shown:0,folds:0,rounds:0}, scene:'intro'},0);
  }
  function enter(s,id,short=false) {
    Object.assign(s,{id,short, scene:'intro', limit:short?6:riders[id].rounds,
      read:short?s.read:riders[id].read, n:0, score:[0,0], history:[], hand:[], rival:[], streak:0,
      phase:'', outcome:null, active:null, over:false, choice:null});
    return s;
  }
  // 相手に見える情報だけを複製して渡す。手を決めるのはプレイヤーの札選択より前。
  function publicView(s) {
    const last=s.history.slice(-4);
    return {read:s.read, deficit:s.score[0]-s.score[1], left:s.limit-s.n,
      folds:last.filter(x=>x.fold===0).length, streak:s.streak,
      raises:last.filter(x=>x.raised).length};
  }
  function rivalChoice(hand,info,roll,id) {
    if(hand.length===1)return 0;
    const high=hand.length-1;
    const bias=id===1?.22:id===2?.34:id===3&&(info.raises>=2||info.read<39)?.42:0;
    if(roll<bias)return id===1?0:high;
    return Math.min(high,Math.floor((roll-bias)/(1-bias)*hand.length));
  }
  // 基準値は相手が警戒する札の強さ。読みが本気側ほど受けるハードルが上がる。
  function decide(id,mine,info,stake,dice) {
    const p=riders[id], {read,left,deficit,folds,raises,streak}=info;
    const [nerve,tempt,press]=dice;
    const must=left===0 && deficit>=0;
    const force=left===0 && deficit>=stake;
    const fear=5.18+(read-50)*.068 -p.call-(streak>=3?.65:0)-(id===3?raises*.19:0);
    const courage=mine+(nerve-.5)*2.65+(left<3 && deficit>2?.75:0);
    if(stake===1) {
      const push=mine>=7 ? p.push : mine>=5 ? p.push*.34 : p.bluff+folds*.12;
      return (force || tempt<push) ? 'up':'call';
    }
    if(!must && courage<fear-(stake===5?.95:0)) return 'fold';
    if(stake===3 && (force || (press<p.back && (mine>=7 || (mine<=4 && folds>0)))))return 'up';
    return 'call';
  }
  function deal(s) {
    s.scene='table';
    s.n++;
    if(!s.hand.length) {
      s.hand=sets[Math.floor(random(s)*sets.length)].slice();
      s.rival=sets[Math.floor(random(s)*sets.length)].slice();
    }
    s.active=rivalChoice(s.rival,publicView(s),random(s),s.id);
    s.dice=[random(s),random(s),random(s)];
    s.phase='pick';s.choice=null;s.stake=1;s.down=0;s.raised=false;s.invited=false;s.outcome=null;s.echo=null;
    if(s.hand.length===1)select(s,0);
  }
  function select(s,i) {
    if(s.scene!=='table'|| !['pick','bet'].includes(s.phase) || !Number.isInteger(i)|| !s.hand[i])return;
    s.choice=i;s.phase='bet';
  }
  function play(s,cmd) {
    if(s.scene!=='table')return;
    if(s.phase==='bet') {
      if(cmd!=='call'&&cmd!=='up')return;
    } else if(s.phase==='react') {
      if(cmd==='fold')return settle(s,0);
      if(cmd==='call')return settle(s,null);
      if(cmd!=='up'||s.stake>=5)return;
    } else return;
    if(cmd==='up'){
      s.raised=true;
      s.down=s.stake;s.stake+=2;
    }
    const info=publicView(s);
    const respond=view=>decide(s.id,s.rival[s.active],view,s.stake,s.dice);
    const action=respond(info);
    // 前に見た上げ札が決め手だったときだけ、その札に言及する。持ち札と判断の揺れは固定。
    if(s.raised) {
      const last=s.history.slice().reverse().find(o=>o.shown&&o.raised);
      if(last && (action==='fold')!==(respond({...info,read:last.before})==='fold')){
        s.echo={rank:last.card,fold:action==='fold'};
      }
    }
    if(action==='fold')return settle(s,1);
    if(action==='call')return settle(s,null);
    s.down=s.stake;s.stake+=2;s.phase='react';s.invited=true;
  }
  function shownRead(s,rank) {
    // 公開された上げ札が記憶を置き換える。中札なら中立付近に戻る。
    const target=clamp(50+(rank-5)*20,0,100);
    return clamp(Math.round(s.read+(target-s.read)*.65*riders[s.id].memory),4,96);
  }
  function settle(s,fold) {
    const card=s.hand[s.choice],enemy=s.rival[s.active];
    const winner=fold===null?(card===enemy?-1:card>enemy?0:1):1-fold;
    const pts=winner<0?0:fold===null?s.stake:s.down;
    if(winner>=0)s.score[winner]+=pts;
    const bluff=fold===1 && card<=3;
    const catchPlay=s.raised && s.read<=39 && card>=7 && winner===0 && fold===null;
    const o=s.outcome={fold,pts,winner,card,enemy:fold===null?enemy:null,raised:s.raised,before:s.read,
      shown:fold===null,bluff,catchPlay,invited:s.invited,n:s.n,stake:s.stake};
    s.stats.rounds++;
    if(winner===0)s.stats.wins++;
    if(bluff)s.stats.bluffs++;
    if(catchPlay)s.stats.catches++;
    if(fold===0)s.stats.folds++;
    if(fold===1){s.phase='show';return;}
    remember(s,o.shown);
  }
  function remember(s,show) {
    const o=s.outcome;
    if(o.fold===1&&show)s.stats.shown++;
    o.shown=show;
    if(show && o.raised)s.read=shownRead(s,o.card);
    s.streak=o.raised?s.streak+1:0;
    o.after=s.read;
    s.history.push({...o,card:show?o.card:null,bluff:show&&o.bluff});
    s.phase='result';
  }
  function reveal(s,show) {
    if(s.scene==='table'&&s.phase==='show')remember(s,show);
  }
  // 残りをすべて五点で取っても届かないときは、ここで検札する。
  function decided(s) {
    return Math.abs(s.score[0]-s.score[1])>5*(s.limit-s.n);
  }
  function leave(s) {
    if(s.scene!=='table'||s.phase!=='result')return;
    s.hand.splice(s.choice,1);s.rival.splice(s.active,1);
    if(s.n===s.limit||decided(s)) {
      const [a,b]=s.score;
      if(a===b){s.limit+=3;s.over=true;}
      else {
        s.scene=a>b?'won':'lost';
        if(a>b)s.stamps.push({id:s.id,a,b,short:s.short});
        return;
      }
    }
    deal(s);
  }
  function next(s) {
    if(s.scene==='intro')deal(s);
    else if(s.scene==='won') {
      if(s.id===3)s.scene='end';
      else enter(s,s.id+1);
    } else if(s.scene==='table')leave(s);
  }
  function retry(s,short) {
    if(s.scene==='lost'){enter(s,s.id,short);deal(s);}
  }
  return {riders,journey,select,play,reveal,next,retry,shownRead,decide,publicView,decided};
})();
if(typeof module!=='undefined')module.exports=Kisha;
