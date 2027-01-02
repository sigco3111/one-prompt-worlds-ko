// 空綴りの文法。画面やシナリオに依存せず、二つの席と力の出入りだけを扱う。
const Magic = (() => {
  const words = {
    l:['루크','빛','#ffca42'], w:['님','물','#55c7f7'], a:['필','바람','#62dec1'],
    add:['에나','부르다'], sub:['솔','풀다'], send:['리오','건네다'], swap:['트레','맞바꾸기']
  };
  const works = {'':'텅 빔',l:'등불',w:'물방울',a:'산들바람',ll:'햇무리',ww:'비구름',aa:'회오리바람',lw:'무지개',aw:'안개',al:'빛의 깃털'};
  const key = s=>[...s].sort().join('');
  const effect = s=>works[key(s)];
  const count = s=>({l:s.split('l').length-1,w:s.split('w').length-1,a:s.split('a').length-1});
  function Wording(s){return words[s[0]]?.[1]||'왼쪽 힘'}
  function translate(from, el, verb, to, other='') {
    const name=from||'…', noun=el?words[el][1]:'…';
    if (verb==='swap') return name+'의'+noun+'와'+(to||'…')+'의'+(Wording(other))+'을(를) 맞바꾼다';
    if (verb==='send') return name+'에서'+(to||'…')+'에게, '+noun+'을(를) 하나 건넨다';
    if (verb==='sub') return name+'에서'+noun+'을(를) 하나 푼다';
    return name+'에게'+noun+'을(를) 하나'+(verb?'부르다':'…');
  }
  function cast(state, src, el, verb, dest, available='lwa'){
    const a=state[src], b=state[dest], type=words[el]?.[1];
    const fail=why=>({ok:false,why});
    if(a==null||!['l','w','a'].includes(el)||!el||!['add','sub','send','swap'].includes(verb))return fail('그림 속 상대와 두 마디 말을 골라 줘.');
    if(verb==='add'){
      if(!available.includes(el))return fail('여기서는 하늘에서 '+type+'을(를) 부를 수 없어. 이미 깃든 '+type+'라면 건넬 수 있어.');
      if(a.length>=2)return fail('두 자리가 다 찼어. 먼저 하나를 풀거나 누군가에게 건네자.');
      if(a.includes(el))return fail('여기에는 이미 '+type+'가 하나. 부를 수 있는 건 첫 하나뿐이야. 나머지 하나는 다른 상대에게서 건넬 수 있어.');
      state[src]+=el;
    }else{
      if(!a.includes(el))return fail(type+'을(를) 찾을 수 없어. 상대에게 깃든 힘을 고르자.');
      if(verb==='swap'){
        if(b==null||src===dest)return fail('맞바꿀 상대를 그림 속에서 고르자.');
        if(!b)return fail('상대 자리가 텅 비었어. 힘을 하나 깃들인 뒤에 맞바꾸자.');
        if(b[0]===el)return fail('같은 힘끼리네. 맞바꿀 힘을 바꿔 보자.');
        state[src]=a.replace(el,b[0]);
        state[dest]=el+b.slice(1);
        return {ok:true,before:a,after:state[src],received:state[dest]};
      }
      if(verb==='send'){
        if(b==null||src===dest)return fail('건넬 상대로 그림 속의 다른 상대를 골라 줘.');
        if(b.length===2)return fail('건넬 상대가 만석이야. 자리 하나를 비우고 다시 해 줘.');
        state[dest]+=el;
      }
      state[src]=a.replace(el,'');
    }
    return {ok:true,before:a,after:state[src],received:verb==='send'?state[dest]:undefined};
  }
  return {words,effect,key,count,translate,cast,works};
})();
