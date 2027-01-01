/* ひとびとの性質と、魔法をかけられたときの反応。
 * react の見出しは magic.js の現象名。文字列なら その人の せりふ、'@'で始まれば地の文。 */
(function () {
  'use strict';
  const KM = window.KM, D = n => (c, e) => KM.chars[n](c, e);
  KM.addThings({
    noe: { name: '노에', person: true, char: 'noe', box: [-52, -226, 104, 228], base: { S: 1 }, draw: D('noe'), sway: true, tail: '…이게 내 목소리야!', ono: null, lift: 76, mat: 'person', pitch: 560,
      react: { glow: '꺄, 나…… 빛나고 있어!', dazzle: '눈부셔! 내가 눈부시다니!', warm: '따끈따끈. 목욕하고 나온 것 같아', hot: '뜨거워 뜨거워! 김이 나? 나지?', freeze: '추, 추, 추워…… 속눈썹이 얼었어', float: '우와, 발이…… 떠 있어!', heavy: '윽. 신발이 땅에 붙은 것 같아', crush: '쿵…… 한 발짝도 못 움직여……', mute: '…………! (입은 움직이는데 소리가 안 나!)', othervoice: '아, 아. ……이거 누구 목소리야!?', chorus: '내 목소리가 두 사람 몫으로 들려!', star: '떠오르고 빛나고…… 왠지 아주 멀리까지 보이는 기분', rainbow: '추, 춥지만…… 무지개가 떴어!', flame: '타고 있어!? 아, 그런데 안 뜨거워. ……마법의 불이구나' } },
    kara: { name: () => KM.S && !KM.F('kara') ? '비치는 생물' : '카라', person: true, char: 'kara', box: [-54, -112, 108, 114], mid: [0, -58], get base() { const o = KM.S && KM.S.flags.karaStar; return { L: o ? 3 : 0, H: 0, W: 0, S: o ? 1 : 0 }; }, cap: { L: 4 }, draw: (c, e) => KM.chars.kara(c, Object.assign(e, { flower: KM.F('karaFlower') })), noTint: true, ownFrost: true, floats: false, lift: 40, mat: 'person', selfLit: true, pitch: 900, ono: '반짝', tail: '반짝', get lcol() { return KM.S && KM.F('karaStar') ? KM.starCol() : '#ffe08a'; },
      react: { glow: '@카라의 온몸에 빛이 퍼졌다. 기쁜 듯 빙글빙글 돌고 있다!', dazzle: '@카라가 눈부시게 빛나고 있다. 어깨가 으쓱하다.', melt: '@카라가 스르르 풀렸다. 볼이 조금 빨갛다.', warm: '@카라가 따끈따끈해서 녹아내릴 것 같다.', hot: '@카라에게서 김이 난다. 「목욕……」 같은 얼굴.', heavy: '@털썩. 카라가 땅에 내려와 자기 발자국에 깜짝 놀라고 있다.', crush: '@쿵. 카라가 꿈쩍도 못 하고 눈만 깜빡이고 있다.', speak: '아…… 아아?　…………!! (말할 수 있게 된 걸 자기가 제일 놀라고 있다)', chorus: '@두 목소리로 카라가 혼자 합창을 시작했다.', star: '@카라가 떠올라 빛나고 있다. ……계속 보고 싶은 빛이다.' } },
    don: { name: '돈', person: true, char: 'don', box: [-78, -222, 156, 224], base: { W: 3, S: 1 }, cap: { W: 4 }, draw: D('don'), sway: true, lift: 92, mat: 'person', tail: '……뭐야', pitch: 210,
      react: { glow: '와아. ……난 처음 램프가 됐어', dazzle: '다들 눈부시지 않아? 괜찮아?', warm: '따뜻해. 양지바른 돌의 기분', hot: '내 위에서 계란프라이가 익겠어', freeze: '차갑네. ……겨울 돌은 늘 이런 법이야', float: '와…… 와아……!', heavy: '조금 가라앉았어', mute: '(난처한 얼굴로 천천히 고개를 갸웃하고 있다)', othervoice: '이게 내 목소리? ……꽤 마음에 들어', chorus: '목소리가 둘. 외롭지 않네', rainbow: '내게서 무지개가 나오고 있어……', star: '노에, 봐. 나 떠 있고 빛나고 있어. ……뭘까, 가슴이 아려', flame: '나 타고 있어? 돌이라 괜찮아' } },
    corne: { name: '코르네', person: true, char: 'corne', box: [-68, -224, 136, 226], base: { S: 2 }, draw: D('corne'), sway: true, lift: 80, mat: 'person', tail: '……래요!', pitch: 640,
      react: { glow: '잠깐! 나는 램프가 아니야!', dazzle: '안경이 반사돼서 아무것도 안 보여!', warm: '……뭐, 나쁘지 않네', hot: '뜨거워! 앞머리가 오글오글해져!', freeze: '추, 추워! 돌려줘, 당장 돌려줘!', float: '꺄!? 치마! 치마 잡고 있으니까 보지 마!', heavy: '무, 무거워……. 방금 「살쪘어?」라고 생각했지!', crush: '못 움직여……. 바닥이 꺼져! 바닥이!', mute: '(엄청난 기세로 불평하고 있지만 아무 소리도 들리지 않는다)', othervoice: '뭐, 뭐야 이 목소리! ……우, 웃지 마!', chorus: '혼자 화음이 되잖아. ……한 번 더 해 봐', star: '떠오르고 빛나고……. 이런 현상은 도감에도 없어. ……그래도 아름다워', rainbow: '춥지만 무지개는 아름다워. 춥지만!', flame: '타고 있어 타고 있어! ……어라, 안 뜨거워?' } },
    balto: { name: '발토 선생님', person: true, char: 'balto', box: [-84, -340, 168, 342], base: { S: 1 }, draw: D('balto'), sway: true, lift: 60, mat: 'person', tail: ', 일세', pitch: 150,
      react: { glow: '오오, 수염이! 내 수염이 빛나고 있네!', dazzle: '수염이 눈부셔서 칠판이 안 보이네!', warm: '흠…… 무릎 통증이 가시는군', hot: '수염에서 김이! 수염 찜이로구나!', freeze: '부르르. 수, 수염에 고드름이……', float: '이런 이런. 떠오르는 건 사십 년 만일세!', heavy: '음, 허리에 온다……', crush: '……노에 군. 나를 바닥에 묻을 셈인가', mute: '(몸짓으로 아주 좋은 말을 하고 있는 것 같다)', othervoice: '에헴. 자, 오늘 수업은――이게 무슨 목소리인가!', chorus: '내 목소리에 장단이 들어오고 있네!', star: '떠오르고 빛나……. 허허, 옛날 책에서 그런 이야기를…… 무슨 말이었더라', flame: '수염이 불이야!? ……오, 안 뜨겁군. 훌륭한 조합일세' } },
    olga: { name: '올가 교장', person: true, char: 'olga', box: [-72, -242, 144, 244], base: { S: 1 }, draw: D('olga'), sway: true, lift: 70, mat: 'person', tail: '이랍니다, 호호호', pitch: 420,
      react: { glow: '어머나. 주름이 잘 보여서 곤란하네요', dazzle: '나도 아직 빛날 수 있구나', warm: '호호호. 담요보다 낫네요', hot: '어머 어머, 차가 끓겠어요', freeze: '어머, 차갑네요. 천 년 전 교칙으로는 이건 반성실 3일입니다', float: '어머나! 이 높이에서 보는 건 처음이에요', heavy: '어머나, 위엄이 붙었네요', crush: '호호. 이 학교는 내가 무게추나 다름없네요', mute: '(싱글벙글하면서 열쇠 꾸러미를 짤랑 울렸다)', othervoice: '어머, 젊은 목소리. 아침 인사가 기대되네요', chorus: '혼자 교직원 회의를 할 수 있겠어요', star: '어머……. 뭔가 아주 소중한 것을 떠올릴 것 같은……' } },
    juju: { name: '쥬쥬 조리장', person: true, char: 'juju', box: [-66, -248, 164, 250], mid: [0, -110], base: { H: 3, S: 1 }, cap: { H: 4 }, draw: D('juju'), sway: true, lift: 60, mat: 'person', tail: ', 지익!', pitch: 330,
      react: { glow: '오, 윤기가 났네! 맛있어 보이지', freeze: '……쿨쿨……(불도마뱀은 추우면 겨울잠을 잔다)', float: '냄비에 손이 안 닿아! 내려! 내려!', heavy: '무거워…… 세 끼 다 급식 먹은 탓인가', mute: '(냄비를 쨍쨍 두드리며 항의하고 있다)', othervoice: '어서 오…… 뭐야 이 목소리!', star: '떠오르는 요리사. ……새 명물이 될까?', chorus: '어서 오세요 어서 오세요! ……혼자서 두 인분이다' } },
    marta: { name: '마르타 아주머니', person: true, char: 'marta', box: [-62, -226, 124, 228], base: { S: 1, H: 2 }, draw: D('marta'), sway: true, lift: 70, mat: 'person', tail: '야, 아하하', pitch: 380,
      react: { glow: '어머나, 간판 아가씨가 되어 버렸네', freeze: '으으, 빵 반죽도 이런 기분일까', float: '어머나! 이 몸이 떠다니다니, 대단한 마법이야!', heavy: '이 이상 무겁게 해서 어쩌려고!', mute: '(웃고 있다. 소리는 없는데도 떠들썩하다)', othervoice: '아하하! 뭐야 이 목소리!', hot: '화덕 앞보다 뜨거워!', star: '뭐야, 내가 천사라도 됐나', chorus: '내가 둘인 것 같네. 빵도 두 배로 굽겠어' } },
    pam: { name: '쌍둥이 팜', person: true, char: 'pam', box: [-40, -152, 80, 154], base: { S: 1 }, start: { S: [['pom', 2]] }, draw: D('pam'), sway: true, lift: 80, mat: 'person', tail: '몽!', pitch: 760,
      react: { glow: '반짝반짝이야!', freeze: '차가워! 더 해 줘!', float: '날았어 날았어!', heavy: '무거워! 신기해!', mute: '(깡충깡충 뛰며 신나 한다)', warm: '따끈따끈!', hot: '뜨거뜨거!', star: '봐 봐! 반짝반짝 둥실둥실!', dazzle: '번쩍번쩍!' } },
    pom: { name: '쌍둥이 폼', person: true, char: 'pom', box: [-40, -152, 80, 154], base: { S: 1 }, start: { S: [['pam', 2]] }, draw: D('pom'), sway: true, lift: 80, mat: 'person', tail: '야아', pitch: 700,
      react: { glow: '빛났어…… 부끄러워……', freeze: '추워……', float: '노, 높아!', heavy: '못 움직이겠어……', mute: '(눈물이 맺힌 채 입을 뻐끔거리고 있다)', warm: '따뜻해…… 졸려……', hot: '뜨거워!', star: '아름다워…… 내가 그런데……', dazzle: '눈부셔……' } },
    mother: { name: '엄마', person: true, char: 'mother', box: [-60, -230, 120, 232], base: { S: 1 }, draw: D('mother'), mat: 'person', pitch: 430 }
  });
  // 声の高さ（会話の「ぽぽぽ」と、オルゴールの音色に使う）
  Object.entries({ cfrog: 300, frogA: 340, nushi: 95, chick: 1250, cat: 820, fall: 110, far: 500 }).forEach(([k, v]) => { if (KM.things[k]) KM.things[k].pitch = v; });
  const T = KM.things; T.gal.pitch = 180; T.gol.pitch = 200; T.sdoor.pitch = 120; T.gui.pitch = 70;
  Object.assign(T.gal, { react: { mute: '@가루는 입을 뻐끔거리고 있다. 옆의 고루가 끄덕끄덕 고개를 끄덕였다.', glow: '오오, 밤에도 보이네. 개굴', freeze: '으음, 돌 속까지 차갑구나', warm: '흠, 볕을 쬐는 기분이야', float: '오오! 이 날개, 장식이 아니었던 거냐!', heavy: '나는 원래부터 무겁다!' } });
  Object.assign(T.gol, { react: { glow: '@고루가 빛났다. 싫지만은 않은 모양이다.', freeze: '@고루가 딱딱 소리를 내며 이를 갈고 있다.', warm: '@고루의 미간 주름이 조금 펴졌다.', float: '@고루가 파닥파닥 날개를 움직이며 거만하게 떠 있다.' } });
  Object.assign(T.nushi, { react: { glow: '@주인 개구리가 빛나서 호수가 낮처럼 밝아졌다.', freeze: '@주인 개구리가 겨울잠 준비를 시작했다.', warm: '@주인 개구리가 넋을 잃은 듯 눈을 가늘게 떴다.', hot: '@주인 개구리에게서 뭉게뭉게 김이 난다.', float: '@주인 개구리가 풍선처럼 둥실둥실 떠올랐다. 아기 개구리들이 당황하고 있다.', heavy: '@바위가 삐걱삐걱 소리를 낸다.', mute: '@주인 개구리는 다시 시무룩하게 입을 다물었다.' } });
  Object.assign(T.sdoor, { react: { glow: '@문의 얼굴이 눈부신 듯 눈을 가늘게 떴다.', freeze: '@문의 얼굴이 「에취…… 에취……」 하며 재채기를 참고 있다.', warm: '@문의 얼굴이 스르르 풀렸다.', mute: '@문의 얼굴은 아직도 할 말이 많은 듯 입을 움직이고 있다.' } });
  const fr = { glow: '@개구리가 초록 램프가 되었다.', freeze: '@개구리가 뻣뻣해졌다. 눈만 데굴데굴 굴리고 있다.', warm: '@개구리가 쭈욱 늘어났다.', hot: '@개구리가 펄쩍 뛰었다! 뜨거!', float: '@개구리가 둥실둥실 떠서 공중에서 평영을 하고 있다.', heavy: '@철퍼덕. 개구리가 납작해졌다.', mute: '@개구리가 목을 부풀려…… 소리가 나지 않는다. 다시 한 번. ……안 난다.', othervoice: '@개구리가 울었다. ……전혀 개구리 목소리가 아니다!', star: '@빛나는 개구리가 허공에 떠 있다. 조금 신성하다.' };
  T.cfrog.react = fr; T.frogA.react = fr;
  T.cat.react = { glow: '@고양이 눈보다 고양이가 더 빛나고 있다.', freeze: '@고양이가 부풀어 털을 세웠다.', warm: '@고양이가 녹아내렸다. 완전히 녹았다.', float: '@고양이는 떠 있어도 아무 일 없었다는 듯 세수를 하고 있다.', heavy: '@고양이가 무거워졌다. 비켜 주지 않을 때의 그 무게다.', mute: '@고양이가 울었다. 소리는 없다. 「…(야옹)」', othervoice: '@고양이가 고양이가 아닌 목소리로 울었다. 마을 사람들이 두 번 쳐다봤다.' };
  T.chick.react = { glow: '@병아리가 노란빛으로 빛났다.', warm: '@병아리는 따끈따끈. 그래도 아직 둥지를 올려다보고 있다.', freeze: '@병아리가 떨고 있다! 얼른 돌려주자.', float: '@병아리 몸이 솜털처럼 사뿐히 떠올랐다!', heavy: '@병아리가 땅에 주저앉았다. ……반대다, 반대.', mute: '@병아리 입이 움직이고 있다. 그런데 소리가 없다.' };
  T.fish.react = Object.assign({ warm: '@물고기가 「좋은 목욕이네」 같은 얼굴이 되었다.', float: '@물고기가 허공을 헤엄치고 있다.' }, T.fish.react);

  // どの人にも、どのものにも使える、共通の文
  KM.GEN = {
    glow: n => `${n}이 은은하게 빛나기 시작했다.`, dazzle: n => `눈부셔! ${n}이 온 힘껏 빛나고 있다.`, dark: n => `${n}의 불빛이 스르르 꺼졌다.`, warm: n => `${n}이 따끈따끈해졌다.`, hot: n => `${n}에게서 뭉게뭉게 김이 올라온다.`, freeze: n => `${n}이 바삭바삭 얼어붙었다.`, melt: n => `${n}의 얼음이 녹았다.`, float: n => `${n}이 사뿐히 떠올랐다.`, heavy: n => `${n}이 묵직하게 무거워졌다.`, crush: n => `쿵! ${n} 아래 땅이 꺼졌다.`, mute: n => `${n}에게서 목소리가 사라졌다.`, othervoice: n => `${n}이 누군가 다른 목소리가 되었다!`, chorus: n => `${n}의 목소리가 두 갈래로 울린다.`, star: n => `${n}이 떠올라 빛나고 있다. ……아름답다. 그런데 뭐라고 불러야 할까.`, rainbow: n => `언 ${n}을 빛이 지나 무지개가 걸렸다!`, flame: n => `${n}이 마법의 불꽃에 감싸였다. 신기하게도 타지 않는다.`, spark: n => `${n}이 타닥타닥 불똥을 튀겼다!`, skysong: n => `${n}의 목소리가 바람을 타고 퍼져 간다.`, rumble: n => `${n}의 목소리로 땅이 우르릉 흔들린다!`, speak: () => '……말할 수 있다. 말할 수 있구나!'
  };
  // 近くにいる仲間の一言（その現象を はじめて見たときだけ）
  KM.NOTICE = {
    dark: [['corne', '빛이 없어진 게 아니야. 저쪽으로 옮겨 간 거야'], ['balto', '잘 보게. 사라진 게 아니라 옮겨 간 것일세']],
    freeze: [['corne', '온기를 빼앗으면 얼어붙는구나……. 선생님, 그건 안 가르쳐 주셨는데'], ['don', '주기만 하는 게 아니구나']],
    float: [['corne', '떴어! 무게라는 것도 빼앗을 수 있구나'], ['don', '좋겠다. ……좋겠다']],
    mute: [['don', '목소리도 빼앗을 수 있구나……']], speak: [['don', '말했어! ……계속 말하고 싶었던 걸까']],
    star: [['corne', '……있잖아. 이거 무슨 현상이야? 도감에는 이름이 없어'], ['don', '왜일까. 아주 그립네']],
    rainbow: [['corne', '얼음과 빛으로 무지개!? 기록해야 해!'], ['don', '아름다워……']], flame: [['corne', '말을 두 개 겹쳤어!? ……그런 쓰임새는 교과서 훨씬 뒤에나 나와']],
    spark: [['corne', '꺄! 목소리와 빛을 섞으면 터지는 거야!?']], chorus: [['corne', '어머. 혼자서 이중창이네']], crush: [['don', '어서 와. 무거운 쪽으로']]
  };
  // 近くに声の聞こえる仲間がいるか
  KM.present = id => (KM.stage.cur || KM.stage.list()).some(o => o.id === id);
  // もとの持ち主の くせを つけて話す
  KM.flavor = (id, text) => {
    const d = KM.things[id]; if (!d) return text; const vo = KM.voiceOf(id); if (vo === null || vo === id) return text; const top = KM.drops(id, 'S').slice(-1)[0]; if (top[1] !== 0) return text; // 札つき・入れかわりの声は、台詞の中に織りこみ済み
    const tail = (KM.things[vo] || {}).tail; if (!tail || /[（）]/.test(text)) return text; const m = text.match(/^(.*?)([。！？!?…]*)$/s); return m[1] + (/^[、…]/.test(tail) ? '' : '、') + tail + (/[！？]$/.test(tail) ? '' : m[2] || '');
  };
  KM.tone = id => { const vo = KM.voiceOf(id); return vo ? (KM.things[vo] || {}).pitch || 420 : 0; };
})();
