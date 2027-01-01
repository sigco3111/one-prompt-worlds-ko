/* 物語。段階（phase）と旗（flags）だけで進み、条件はすべて「世界の状態」で見る（どの呪文で そうしたかは問わない） */
(function () {
  'use strict';
  const KM = window.KM, ST = KM.stage, F = KM.F, G = KM.gui, W = KM.wait;
  const S = () => KM.S, set = (k, v = 1) => { KM.S.flags[k] = v; };
  const say = (...l) => KM.ui.say(l), lv = KM.lv, sfx = n => KM.sfx && KM.sfx[n] && KM.sfx[n]();
  const ph = p => { KM.S.phase = p; KM.ui.refresh(); KM.save(); };
  const go = (p, o) => KM.play.go(p, o);
  const learn = (...w) => KM.ui.learn(w);
  const Y = KM.story = {};

  // ---- 行ける場所 ----
  Y.PLACES = ['gate', 'hall', 'class', 'court', 'tower', 'kitchen', 'lake', 'town', 'gorge', 'ruin'];
  Y.open = p => ({ gate: KM.from('tower'), hall: KM.from('tower'), class: KM.from('tower'), court: KM.from('tower'), tower: KM.from('tower'), kitchen: KM.from('heat'), lake: KM.from('mud'), town: KM.from('fest'), gorge: KM.from('gorge'), ruin: KM.from('ruin') })[p];
  Y.mapOk = () => KM.from('tower') && S().place !== 'sky' && !KM.busy;

  // ---- いまの めあて（なにを実現したいかだけを書く。方法は書かない） ----
  Y.choir = () => ['bell', 'pump', 'doll', 'lantA', 'lantB', 'lantC', 'kara'].filter(i => lv(i, 'S') > 0);
  Y.goal = () => {
    const p = S().phase, n = S().flags.tried ? S().flags.tried.length : 0;
    if (p === 'gate0') return { t: '궁금한 것을 만져 본 다음 교문을 지나자', h: ['그림 속 것과 사람을 직접 만져 봐.', '「교문 지나기」를 누르면 다음으로 넘어가.'] };
    if (p === 'hall0') return { t: '대연회장을 둘러보고 내일에 대비해 자자', h: ['높은 곳에서 빛나는 등불이나 벽의 그림도 만질 수 있어.'] };
    if (p === 'lesson1') return !F('flower2') ? { t: '또 다른 봉오리에도 빛을 옮기자', h: ['주문은 「무엇(티카)」과 「어떻게(수라)」를 늘어놓아 만든다.', '빛을 가진 것에서 빛이 필요한 것으로 손가락(마우스)으로 이어 봐.', '교탁의 램프를 누른 채 봉오리 화분까지 끌어다 놓아.'] } : n < 3 ? { t: `여러 가지 것에 빛을 옮겨 보자 (${n}／3)`, h: ['옮길 대상은 것도, 사람도, 자기 자신도 괜찮아.', '램프가 텅 비었다면? 빛은 사라지지 않았어. 지금 어디에 있을까.'] } : { t: '「되돌려 주는 종」을 울려 빌린 것을 돌려주자', h: ['화면 오른쪽 아래에 있는 종을 눌러.'] };
    if (p === 'tower') return !F('kara') ? { t: F('towerDark') ? '통의 탑 안을 밝히고 싶다' : '선생님의 수첩을 찾으러 「통의 탑」으로 가자', at: 'tower', h: ['탑 안에는 불빛이 될 것이 없다. 다른 곳에는 있다.', '빛은 것에서 것으로만이 아니라 사람에게도 옮길 수 있었다. 그리고 사람은 걸을 수 있다.', '교실 램프나 문의 랜턴 빛을 노에 자신에게 옮겨, 빛난 채로 탑에 가자.'] } : { t: '카라가 구멍투성이 구슬을 가리키고 있다. 뭔가 해 주고 싶은 모양이다', at: 'tower', h: ['구슬 속은 텅 비고 새까맣다.', '카라나 노에가 가진 빛을 구슬에 옮겨 보자.'] };
    if (p === 'heat') return F('karaWarm') ? { t: '카라는 따끈따끈. 돈이 있는 곳으로 돌아가자', h: ['오른쪽 위 「지도」를 눌러.', '나가기 전에 여러 것에 온기를 옮겨 보는 것도 즐거워.'] } : !KM.has('horma') ? { t: '얼음처럼 차가운 카라를 따뜻하게 해 주고 싶다. 부엌으로 가자', at: 'kitchen', h: ['지도에서 「불도마뱀의 부엌」을 골라.'] } : { t: '익힌 말로 카라를 따뜻하게 해 주자', at: 'kitchen', h: ['「빛」 때와 옮기는 방법은 같아.', '온기를 넉넉히 가진 건 누구? 화덕, 수프, 불도마뱀…….', '주문을 「호르마・수라」로 해서 화덕에서 카라로 이어 봐.'] };
    if (p === 'mud') return F('mudDone') ? { t: '저녁이 되면 마을의 「불빛 축제」로', at: 'town', h: [] } : { t: F('mudSeen') ? '진흙에 빠진 돈을 구해 내고 싶다' : '진흙에 빠진 돈을 구하러 호수로 가자', at: 'lake', h: ['돈은 무거워서 가라앉았다. 무겁지 않다면?', '무게도 없앨 수는 없다. 누군가・무언가가 떠맡아야 한다.', '「도룸・수라」로 돈에게서 조각배나 바위, 주인 개구리, 카라……에게. 두 번 옮기면 나올 수 있을 것 같다.'] };
    if (p === 'fest') return !KM.has('riran') ? { t: '마을 「불빛 축제」로 코르네의 노래를 들으러 가자', at: 'town', h: ['지도에서 「산기슭 마을」을 골라.'] } : { t: `소리 없는 것에 목소리를 옮겨 합창대를 만들자 (${Math.min(3, Y.choir().length)}／3)`, at: 'town', h: ['목소리를 가진 건? 코르네(두 개), 고양이, 마을 사람들, 돈…….', '소리 없는 건? 장식 인형, 호박, 울지 않는 종, 초롱. 카라도 말을 못 한다.', '노에의 목소리를 주면 주문을 외울 수 없게 된다. 막히면 종을.'] };
    if (p === 'gorge' && !F('gorgeSeen')) return { t: '카라를 데리러 북쪽 숲의 「속삭임 골짜기」로 가자', at: 'gorge', h: ['지도에서 「속삭임 골짜기」를 골라.'] };
    if (p === 'gorge') return F('crossed') && F('doorOpen') ? { t: '열린 문 안으로', at: 'gorge', h: [] } : F('crossed') ? { t: '돌문을 열고 싶다. ……뭔가 말하고 싶은 얼굴이다', at: 'gorge', h: ['입은 있다. 하지만 소리가 없다.', '누군가의 목소리를 문의 얼굴에 옮겨 보자. 폭포의 「우렁찬 소리」도 목소리의 하나.'] } : { t: '골짜기를 건너 맞은편 문으로 가고 싶다', at: 'gorge', h: ['방법은 하나가 아니다. 물, 통나무, 우리들 몸…… 어느 것의 성질이 바뀌면 건널 수 있다.', '호수 물에서 온기를 빼면 어떻게 될까. 폭포도 같을지 모른다. 통나무가 무겁지 않다면 어떨까.', '폭포의 온기를 바위 같은 데로 옮기면 물보라가 얼음 다리가 된다. 돈은 무게 3인 채면 깨질 것 같으니 하나 줄여 둬.'] };
    if (p === 'ruin') return !F('ruinSeen') ? { t: '카라를 찾아 관측소 안쪽으로', at: 'ruin', h: [] } : !F('mural') ? { t: '빛먹보 뒤 벽에 뭔가 적혀 있다. 읽고 싶다', at: 'ruin', h: ['빛먹보는 빛이나 소리에 끌린다. 어딘가에 그것을 두면 움직여 줄지도.', '가운데 촛대에 버섯의 빛을 옮겨 보자.', '빛먹보가 비키면 남은 빛을 벽화로. 먹혀도 버섯은 다시 빛난다.'] } : !F('nostaKnown') ? { t: '벽에서 본 모르는 말 「노스타」를 시험해 보자', at: 'ruin', h: ['벽 그림을 떠올려 봐. 마법 노트의 「말」에서도 볼 수 있어.', '「티카・노스타」로 해서 빛먹보를 잡아 아무것도 없는 허공에 놓아.'] } : { t: '빛먹보 속의 빌린 것을 모두 주인에게 돌려주자', at: 'ruin', h: ['돌려줄 것은 빛만이 아니다. 무거운 것도, 시끄러운 것도 있다.', '「도룸・노스타」「리란・노스타」. 하나씩 해도, 겹쳐도 된다.'] };
    if (p === 'light') return S().place === 'sky' ? { t: '카라에게 뭔가 하나 빌려주자', h: ['누구의, 어떤 성질이든 좋아. 노에에게서 카라로 「수라」로 옮겨 봐.', '무거우면 하늘로 올라가지 못할지도?'] } : { t: '천 년 전에 빌려 간 채인 카라의 빛을 찾자', h: ['「노스타」를 쓰면 빌린 것이 진짜 주인에게 돌아간다.', '천 년 전부터 빛나는 것. 어디서 온 빛인지 아무도 모르는 것. ……본 적이 있을 거야.', '대연회장 천장을 올려다봐. 금 패가 붙어 있지 않았어?'] };
    return !F('peeked') ? { t: '하늘에 별이 하나. 통의 탑 「큰 통」이라면 잘 보일까', at: 'tower', h: F('lens') ? ['큰 통을 만지면 들여다볼 수 있어.'] : ['통의 렌즈는 서리로 새하얘.', '언 것을 녹이려면? 「호르마・수라」로 누군가의 온기를 통으로.'] } : { t: '하늘에 별이 하나. 궁금한 곳을 느긋하게 둘러보자', h: ['마법 노트의 「궁금한 것」에 아직 확인하지 못한 것이 실려 있어.', '「노스타」는 금 패가 붙은 모든 것에 통한다.'] };
  };

  // ---- 気になること ----
  KM.CURIO = {
    eternal: ['hall', '영원의 등불', '천 년 전부터 빛나고 있다. 어디서 온 빛인지 아무도 모른다.', () => F('karaStar'), '등불은 천 년 전에 빌려 간 카라의 빛이었다. 지금은 하늘에서 빛나고 있다.'],
    portrait: ['hall', '창립자의 초상화', '뭔가 말하고 싶은 얼굴. 하지만 그림이라 소리가 없다.', () => F('portrait'), '「하룻밤만 빌릴 생각이었다」. 창립자는 돌려주지 못한 것을 계속 후회하고 있었다.'],
    galv: ['gate', '가루의 헛기침', '돌조각 가루는 이야기 끝에 「개굴」이라고 한다. 목소리에 금 패가 붙어 있다.', () => F('galHome'), '가루의 「개굴」은 호수 주인 개구리의 목소리였다. 목소리는 호수로 돌아갔다.'],
    gol: ['gate', '과묵한 고루', '옆의 돌조각 고루는 목소리가 없다. 하고 싶은 말이 있어 보인다.', () => F('manzai'), '고루는 백 년 전부터 가루 등에 있는 새 둥지가 신경 쓰였다.'],
    crate: ['gate', '무거운 나무 상자', '교장의 나무 상자. 아래 틈에 뭔가 끼어 있다.', () => F('shard1'), '상자 밑에서 돌판 조각이 나왔다. 내용물은 교장이 삼십 년째 돌려주지 못한 책.'],
    vane: ['gate', '언 풍향계', '문 꼭대기의 풍향계가 얼어 움직이지 않는다.', () => F('vane'), '얼음이 녹아 돌기 시작했다. 늘 북쪽을 향해 멈춘다.'],
    cup: ['class', '어두운 사물함', '교실 사물함 안쪽에서 뭔가 움직였다.', () => F('dust'), '안에 있던 건 먼지 요정. 빛에 놀라 튀어나왔다.'],
    tea: ['class', '선생님의 식은 차', '발토 선생님의 차는 늘 식어 있다.', () => F('teaWarm'), '몇 년 만의 따뜻한 차. 답례로 말을 두 개 겹치는 기술을 배웠다.'],
    fountain: ['court', '언 분수', '겨울부터 계속 얼어 있다. 얼음 속에 돌 조각이 보인다.', () => F('fountain'), '물이 흐르기 시작해 그 안에서 돌판 조각이 나왔다.'],
    tablet: ['court', '깨진 돌판', '마법 규칙 셋째가 깨져 읽을 수 없다. 조각은 셋.', () => F('law3'), '『셋　돌려준 것에게는 하늘이 다시 빌려준다.』'],
    chick: ['court', '떨어진 병아리', '높은 가지 둥지에서 병아리가 떨어져 있다.', () => F('chick'), '솜털처럼 가벼워져 바람을 타고 둥지로 돌아갔다.'],
    bed: ['court', '돈의 화단', '아직 봉오리. 따뜻해지면 핀다고 한다.', () => F('bed'), '봉오리가 한꺼번에 열렸다.'],
    boulder: ['court', '사연 있는 큰 바위', '빛바랜 금 패가 붙어 있다. 누군가의 무게를 빌려 간 모양이다.', () => F('boulder'), '바위 밑에서 「연체 안내」가 나왔다. 대출자 이름은――「하늘」.'],
    globe: ['tower', '구멍투성이 구슬', '실패한 램프? 속은 텅 비었다.', () => F('globe'), '안에 빛을 넣자 방 안이 빛 알갱이로 가득 찼다.'],
    tube: ['tower', '큰 통', '무엇에 쓰는지 아무도 모른다. 렌즈가 얼어 뿌옇다.', () => F('lens'), '렌즈의 서리가 녹아 하늘이 보이게 되었다.'],
    mbox: ['tower', '망가진 오르골', '태엽은 도는데 소리가 나지 않는다.', () => F('mbox'), '목소리를 주자 노래하기 시작했다. 누구의 목소리든 같은 노래.'],
    corn: ['kitchen', '옥수수알 접시', '「적당히 하라」는 말을 들었다. ……적당히?', () => F('pop'), '뜨겁게 했더니 터졌다. 부엌 온통.'],
    fish: ['kitchen', '뻣뻣한 물고기', '얼어붙은 물고기. 눈이 마주친 것 같았다.', () => F('fish'), '얼음이 녹아 눈을 떴다.'],
    nushi: ['lake', '울지 않는 주인 개구리', '호수의 주인은 목소리를 잃고 시무룩해 있다.', () => F('galHome'), '목소리가 돌아왔다. 아주 오래전 문지기에게 빌려준 채였다고 한다.'],
    shrine: ['lake', '작은 섬의 사당', '호수 한가운데. 뭔가 빛나고 있다. 배에는 구멍이 있다.', () => F('shard3'), '작은 섬으로 건너가 돌판 조각을 찾았다.'],
    fly: ['lake', '돈의 꿈', '「한 번 날아 보고 싶어」라고 돈이 말했다.', () => F('donFly'), '돈은 날았다. 돌이라도 날 수 있다.'],
    twins: ['town', '목소리가 바뀐 쌍둥이', '팜과 폼의 목소리가 뒤바뀌어 돌아오지 않는다.', () => F('twins'), '한 번 다른 곳에 맡겼다가 두 사람의 목소리를 되돌렸다. 답례로 『쿠루라』를 배웠다.'],
    bell: ['town', '울지 않는 종', '시계탑 종에 금이 가 있다.', () => F('bellSang'), '목소리를 받아 오랜만에 울렸다.']
  };
  Y.curio = id => { if (KM.CURIO[id] && !S().curios[id]) { S().curios[id] = 1; KM.ui.curioToast(KM.CURIO[id][1]); } };

  // ---- 授業の実演 ----
  const demo = (who, q, a, b) => KM.play.cast(a, b, { npc: who, sp: { q: [q], v: 'sura' } });

  // ================= 物語のできごと =================
  Y.prologue = async () => {
    KM.busy = true; KM.S = KM.newState(); KM.fillDrops(KM.S); G.x = G.tx = 1010; KM.rise.y = 0; ST.A = {}; KM.ui.refresh(); await go('home', { quiet: true });
    await say(['n', '구름바다에 떠 있는 작은 등대 섬.'], ['n', '그곳에서 자란 노에에게 어느 저녁, 편지 한 통이 도착했다.']);
    await KM.ui.letter('노에 님', ['본교는 그대를 삼 년 동안', '빌리겠습니다.', '', '반드시, 조금 크게 자라서', '돌려드리겠습니다.'], '베스펠 마법학교　교장 올가');
    await say(['noe', '……내가, 빌려지는 거야?', 'surprise'], ['n', '엄마는 뱃사람이다. 밤하늘에는 이정표가 없어서 늘 길을 잃는다. 돌아오는 건 대개 한 달쯤 늦다.'], ['noe', '엄마에게. 마법학교에 다녀올게요.', 'smile'], ['noe', '헤매지 않고 돌아올 수 있는 마법이 있으면 배워 올게요.', 'happy']);
    await go('voyage', { quiet: true });
    await say(['n', '하늘의 배는 밤을 간다.'], ['n', '달 말고는 아무것도 없다. 끝없이 새까만 하늘.'], ['n', '옛날에는 달랐다고 한다. 하지만 무엇이 달랐는지 기억하는 사람은 이제 아무도 없다.']);
    await go('gate', { quiet: true });
    await say(['corne', '늦었어! 도착 예정에서 칠 분이나 지났다고!', 'angry'], ['noe', '앗! 죄, 죄송해요!', 'surprise'], ['corne', '나는 코르네. 너와 같은 1학년. 선생님께 안내를 부탁받았어.', 'proud'], ['don', '난 돈. ……돌로 만들어져서 밟아도 괜찮아.', 'smile'], ['noe', '밟지 않아!? 나는 노에. 잘 부탁해!', 'happy'], ['corne', '입학식까지 조금 시간이 있어. 궁금한 게 있으면 만져 봐.', 'smile']);
    KM.busy = false; KM.ui.refresh(); KM.ui.hintTap(true); KM.save();
  };
  const hall0 = async () => {
    KM.busy = true; ph('hall0'); await go('hall', { quiet: true });
    await say(['olga', '어서 오너라, 빌린 것들!', 'happy'], ['olga', '이 학교에서는 학생이 모두 집에서 빌려 온 것입니다. 그러니 소중히 다루어, 삼 년 뒤에 돌려드립니다.', 'smile'], ['olga', '자. 마법의 규칙은 딱 둘. ……옛날엔 셋이었지만, 돌판이 깨져 버려서 말이죠.', 'think'], ['olga', '하나. 마법은 만들지 않는다. 옮길 뿐.'], ['olga', '둘. 빌리면 돌려준다.', 'proud'], ['noe', '만들지 않는다……. 저기, 위에서 빛나는 건?', 'think'], ['olga', '『영원의 등불』. 천 년 전 학교가 세워진 밤부터 한 번도 꺼지지 않았어요.'], ['olga', '어디서 온 빛인지는 아무도 모릅니다. 매일 올려다보는데도 말이죠.', 'think'], ['corne', '안에 교표와 같은 모양이 보이지. 다섯 뿔. 마을 사람들은 『불가사리』라고 부르지만.', 'doubt'], ['don', '나는 좋아. 불가사리.', 'happy'], ['balto', '수업은 내일 아침부터다. 늦잠 자는 자는 내 수염으로 깨우겠네.', 'laugh']);
    KM.busy = false; KM.ui.refresh();
  };
  const lesson = async () => {
    KM.busy = true; ph('lesson1'); await go('class', { quiet: true });
    await say(['balto', '좋은 아침이다, 1학년. 옮김학 시간일세.', 'smile'], ['balto', '우선 잘 보게. 이 램프와 저 봉오리를.']);
    await demo('balto', 'L', 'lamp', 'flower1'); await W(500);
    await say(['don', '폈어……!', 'happy'], ['corne', '선생님. 램프 쪽은 조금 어두워졌어요.', 'think'], ['balto', '잘 보았네. 만든 게 아니라 한 방울 옮긴 것일세.', 'happy'], ['balto', '『티카』는 빛. 『수라』는 옮겨라. 두 말을 늘어놓으면 주문이 된다.']);
    await learn('tika', 'sura');
    await say(['balto', '그럼 노에 군. 다른 봉오리는 자네가 피워 보게.', 'smile'], ['balto', '말을 늘어놓은 다음, 빛을 가진 것에서 옮길 곳으로. 손가락을 쭉 미끄러뜨리게.']);
    KM.busy = false; KM.ui.refresh(); KM.ui.tutor('lesson'); KM.save();
  };
  const lessonAfter = async res => {
    const fl = S().flags;
    if (F('flower2') && !F('l1b')) { set('l1b'); fl.tried = []; await say(['noe', '……됐다. 정말, 됐어!', 'happy'], ['balto', '훌륭하네. 그럼 다음은 자유일세. 좋아하는 것에 옮겨 보게.', 'happy'], ['balto', '내 수염만 빼고, 말일세.', 'proud']); KM.ui.refresh(); return; }
    if (F('l1b') && !F('l1c') && res) { for (const m of res.moves) if (m.q === 'L' && !['lamp', 'flower2'].includes(m.to) && !fl.tried.includes(m.to)) fl.tried.push(m.to);
      if (lv('lamp', 'L') === 0 && !F('l1empty')) { set('l1empty'); await say(['corne', '램프가 텅 비었어! 이제 못 옮기잖아.', 'surprise'], ['balto', '허허. 빛은 어디로 갔을까? ……사라진 건 아닐세. 옮겨 간 것뿐이지.', 'proud']); }
      if (fl.tried.length >= 3) { set('l1c'); await say(['balto', '호호호! 올해 1학년은 재미있구나.', 'laugh'], ['balto', '자, 둘째 규칙을 기억하고 있나. 빌리면――', 'smile'], ['don', '돌려준다.', 'smile'], ['balto', '이걸 주지. 『되돌려 주는 종』. 울리면 네가 빌린 것이 모두 원래 주인에게 돌아간다. 언제든, 몇 번이든 말일세.']); set('bellGot'); sfx('get'); KM.ui.refresh(); KM.ui.tutor('bell'); } KM.ui.refresh(); }
  };
  const lessonEnd = async () => {
    set('l1done'); KM.busy = true; await W(700);
    await say(['balto', '좋아. 실패해도 종이 있다. 그러니 떠오른 것은 무엇이든 시험해 보렴.', 'happy'], ['balto', '그런데 숙제가 하나 있다. 내 수첩을 『통의 탑』에 두고 와서 말이지.', 'think'], ['balto', '다만 거기는 새까매서 아무것도 안 보인다. 램프는 교탁에 붙어 있어 가져갈 수도 없고.'], ['balto', '자, 어떻게 할까? 지도를 주지. 학교 안은 어디든 둘러봐도 좋다.', 'proud']);
    ph('tower'); KM.busy = false; KM.ui.refresh(); KM.ui.tutor('map');
  };
  const towerDark = async () => { set('towerDark'); KM.busy = true; await W(600); await say(['noe', '새까맣다……. 아무것도 안 보여.', 'sad'], ['n', '……그런데. 어둠 속에서 뭔가가 이쪽을 보고 있다.'], ['noe', '(빛이 필요하다. 여기엔 없으니…… 어떻게든 가져오자)', 'think']); KM.busy = false; KM.ui.refresh(); KM.save(); };
  const towerLit = async () => { set('towerLit'); KM.busy = true; await W(700); await say(['noe', '보인다! ……와아, 큰 통. 무엇에 쓰는 걸까.', 'surprise'], ['n', '통 그늘에서 비치는 생물이 이쪽을 보고 있다. 다섯 개의 부드러운 뿔.'], ['noe', '너, 누구야? ……이쪽 빛을 가만히 보고 있어.', 'think']); KM.busy = false; KM.ui.refresh(); KM.save(); };
  const karaJoin = async () => {
    KM.busy = true; await W(900); ST.mood('kara', 'happy', 9); await say(['n', '빛을 받은 생물이 기쁜 듯 빙글빙글 돌고 있다.'], ['noe', '다행이다……! 있잖아, 이름은?', 'happy'], ['kara', '……？', 'surprise'], ['noe', '말을 못 하는구나. 속도 비쳐서 텅 비었어. ……그럼 「카라」라고 불러도 돼?', 'smile']);
    set('kara'); sfx('get'); KM.ui.toast('카라가 동료가 되었다!'); ST.mood('kara', 'happy', 4); await W(800); await say(['n', '카라가 폴짝 뛰어 구멍투성이 구슬을 가리켰다.']); KM.busy = false; KM.ui.refresh(); KM.save();
  };
  const globeShow = async () => {
    set('globe'); KM.busy = true; if (KM.au) KM.au.play('starry'); await W(2600); await say(['noe', '……………………', 'surprise'], ['noe', '아름다워……', 'relax']); set('friendsHere'); await W(300);
    await say(['corne', '잠깐, 너무 늦잖아! 이, 이런 어두운 데에 언제까지――', 'angry'], ['corne', '……뭐야, 이거. 방 안이 온통 빛 알갱이…….', 'surprise'], ['don', '왜일까. 가슴이 아려 와.', 'relax'], ['noe', '있잖아. 하늘이 이랬으면 좋겠다.', 'happy'], ['corne', '하늘이? 바보야. 밤하늘은 새까맣기 마련이잖아.', 'smile'], ['n', '카라는 지붕 틈으로 아무것도 없는 하늘을 가만히 올려다보고 있었다.']);
    ST.mood('kara', 'sad', 6); await say(['noe', '아, 있다. 선생님 수첩! ……펼쳐진 채네.', 'happy'], ['n', '『오래된 책에 뜻을 알 수 없는 한 마디가 있다. 「별을 보고 배는 돌아온다」. 이 별이란 대체 무엇인가?』'], ['corne', '매실장아찌의, 씨?', 'doubt'], ['don', '시어서 눈이 번쩍 뜨이니까 돌아올 수 있는 걸까.', 'think'], ['noe', '후훗. ……앗, 카라, 차가워! 얼음 같아.', 'surprise'], ['don', '따뜻하게 해 주고 싶다.', 'sad'], ['corne', '그럼 부엌이야. 불도마뱀 조리장이 온기라는 말을 알 거야.', 'proud']);
    delete S().flags.friendsHere; ph('heat'); KM.busy = false; KM.ui.refresh(); if (KM.au) KM.play.music();
  };
  const kitchen1 = async () => {
    KM.busy = true; await W(500); await say(['juju', '뜨거운 냄비 지나갑니다! ……오, 신입생인가!', 'happy'], ['juju', '뭐야 그 꼬마는. 어디…… 우햑! 차가워!', 'surprise'], ['juju', '맡겨 둬. 온기라는 말을 가르쳐 주지. 잘 들어, 한 번뿐이야. 똑똑히 봐!', 'proud']);
    await demo('juju', 'H', 'oven', 'dough'); await W(700); await say(['noe', '부풀었어! 맛있겠다……!', 'happy'], ['juju', '온기는 『호르마』.', 'smile']); await learn('horma'); await say(['juju', '옮기는 법은 이제 알지? 말이 하나 바뀔 뿐이야. 해 봐!', 'happy']); KM.busy = false; KM.ui.refresh(); KM.save();
  };
  const karaWarm = async () => { set('karaWarm'); KM.busy = true; ST.mood('kara', 'relax', 8); await W(900); const ice = lv('noe', 'H') === 0; if (ice) set('gaveOwn'); await say(['n', '카라가 스르르 눈을 가늘게 뜨고 노에의 어깨에 볼을 비볐다.'], ...(ice ? [['noe', '……아, 따뜻해? 다, 다, 다행이다…….', 'cold'], ['juju', '바보야, 자기 온기를 주는 놈이 어디 있어! 이봐, 화덕에 몸을 녹여!', 'surprise'], ['n', '카라가 허둥지둥 얼어붙은 노에의 팔에 딱 붙었다.'], ['noe', '에헤헤. ……둘이면 안 춥네.', 'happy']] : [['noe', '따뜻해? 다행이다.', 'happy']]), ['juju', lv('oven', 'H') && lv('oven', 'L') ? '얼굴이 좋구나! 남은 불로 근처 것들이랑 놀다 가.' : '얼굴이 좋구나! ……근데 화덕이 꺼져 있잖아! 나중에 종을 울려서 돌려놔.', 'laugh'], ['juju', '……옥수수 접시는 적당히 해 둬.', 'proud'], ['noe', '(호르마……. 그러고 보니 얼어서 움직이지 않는 것, 어디서 본 것 같아)', 'think']); Y.curio('corn'); KM.busy = false; KM.ui.refresh(); KM.save(); };
  Y.beforeMap = async () => { if (KM.at('heat') && F('karaWarm')) { KM.busy = true; await say(['corne', '노에! 큰일, 큰일이야!', 'surprise'], ['corne', '돈이 호수에서 진흙에 빠져 움직이지 못해!', 'pain'], ['noe', '뭐라고!?', 'surprise'], ['corne', '본인은 「천천히 해도 돼」라고 하지만……!', 'angry']); ph('mud'); KM.busy = false; KM.ui.refresh(); } };
  const mud1 = async () => { set('mudSeen'); KM.busy = true; await W(500); await say(['corne', '그러니까 말했잖아! 카라에게 꽃을 꺾어 주겠다고, 말을 안 들어서……!', 'angry'], ['don', '괜찮아. 앞으로 사흘은 머리까지 잠기지 않아.', 'happy'], ['corne', '그건 괜찮다는 말이 아니야!', 'angry'], ['don', '내가 무거워서. ……내 나라 말로 무게는 『도룸』. 무겁다는 건 대단한 거야.', 'smile'], ['don', '하지만 지금은 조금 곤란해.', 'sad']); await learn('dorum'); await say(['noe', '도룸……. 돈, 기다려!', 'angry']); KM.busy = false; KM.ui.refresh(); KM.save(); };
  const mudFree = async () => {
    set('donFree'); KM.busy = true; sfx('splash'); await W(900); const fly = lv('don', 'W') === 0;
    await say(['don', fly ? '와…… 빠졌다. ……어라? 너무 빠졌네.' : '빠졌어……! 고마워, 노에.', fly ? 'surprise' : 'happy'], ['corne', '다행이다……! 가 아니라! 걱정 같은 거, 안 했으니까!', 'shy'], ['don', '이거, 카라에게.', 'smile'], ['n', '진흙투성이 손 안에서 작은 흰 꽃이 흔들리고 있다. 카라가 살며시 머리에 얹었다.']); set('karaFlower'); ST.mood('kara', 'happy', 5);
    if (fly) await flyScene(); else { await say(['don', '……나 말이야. 한 번 날아 보고 싶어. ……아니야, 됐어. 돌은 날지 않으니까.', 'relax']); Y.curio('fly'); }
    await say(['corne', '그래. 오늘 밤은 산 아래 마을의 『불빛 축제』야. 나, 무대에서 노래해.', 'proud'], ['corne', '……들, 들으러 와도 돼.', 'shy']); set('mudDone'); ph('fest'); KM.busy = false; KM.ui.refresh();
  };
  const flyScene = async () => { set('donFly'); const b = KM.busy; KM.busy = true; ST.mood('don', 'happy', 12); sfx('float'); await W(900); await say(['don', '나……. 나, 날고 있어……!', 'happy'], ['don', '돌도 날 수 있구나. 나무 꼭대기가 보여. 지붕도, 호수도, 전부.', 'relax'], ['noe', '돈, 얼굴이 좋아!', 'happy'], ['don', '무거운 건 대단한 거야. 하지만 가벼운 것도…… 좋네.', 'happy'], ...(KM.ph(S().phase) < KM.ph('gorge') ? [['don', '……어라? 북쪽 숲 깊은 곳에 뭔가, 검고 커다란 것이 있어.', 'think']] : [])); KM.busy = b; KM.ui.refresh(); };
  const fest1 = async () => {
    set('festSeen'); KM.busy = true; await W(600); await say(['marta', '어서 오세요! 오늘 밤은 일 년 중 가장 밝은 밤이야!', 'happy'], ['corne', '……노에. ……어떡하지.', 'sad'], ['corne', '합창하는 아이들이 다 같이 감기에 걸려서 목소리가 안 나와. 혼자 노래하면…… 내 목소리가 너무 커서 다들 귀를 막는단 말이야.', 'sad'], ['don', '나는 좋아. 코르네의 목소리. 멀리까지 닿아.', 'smile'], ['noe', '목소리가 남는 사람과 목소리가 없는 것이 있고……. 있잖아, 그거 혹시!', 'surprise'], ['corne', '……! 옮기면 되는 거야! 목소리의 말은 『리란』. 2학년 때 배우는데, 예습해 뒀어!', 'proud']);
    await learn('riran'); await say(['corne', '내 목소리, 하나 빌려 줄게. 두 개분이나 있으니까.', 'smile'], ['corne', '목소리 없는 것 세 개를 합창대로 만들자. 인형이든 호박이든 뭐든 좋아!', 'happy']); KM.busy = false; KM.ui.refresh(); KM.save();
  };
  // 合唱のあいだの 舞台あかりと 紙ふぶき
  const stageLight = on => {
    const T0 = ST.t; if (!on) { ST.over = null; return; }
    ST.over = (c, t, dt) => { const P = KM.pen, k = Math.min(1, (t - T0) / 1.2); c.save(); c.globalAlpha = .34 * k; c.fillStyle = '#1b1040'; c.fillRect(-ST.ox, 0, ST.W, 720); c.globalCompositeOperation = 'lighter'; const who = [...Y.choir().slice(0, 3), 'corne']; who.forEach((id, i) => { const o = ST.find(id); if (!o) return; const b = ST.box(o), col = ['#ff9ad0', '#7fd6ff', '#a8f0b0', '#ffd45e'][i === who.length - 1 ? 3 : i], a = b[0] + b[2] / 2 + Math.sin((t - T0) * (.9 + i * .2) + i * 2) * 26, y = b[1] + b[3], w = b[2] * .5 + 46, x = 640 + (i - 1.5) * 300; c.globalAlpha = .26 * k; P.poly(c, [[x - 14, -20], [x + 14, -20], [a + w, y], [a - w, y]], col); P.ell(c, a, y, w, w * .2, col); }); c.restore(); if (Math.random() < dt * 26) ST.part({ x: Math.random() * 1360 - 40, y: -10, vy: 70 + Math.random() * 60, vx: (Math.random() - .5) * 40, g: 6, r: 6 + Math.random() * 4, col: KM.pick(['#ffd45e', '#ff9ad0', '#8ae6ff', '#a8f0b0', '#ffffff']), life: 6, kind: 'leaf', vr: 4 }); };
  };
  const concert = async () => {
    KM.busy = true; set('concert'); const c = Y.choir(); if (c.includes('bell')) set('bellSang'); await W(500); await say(['corne', '……대단해. 정말 합창대네.', 'surprise'], ['corne', '간다. 하나, 둘――!', 'happy']);
    KM.ui.hide(true); if (KM.au) KM.au.play('concert'); stageLight(1); const t0 = KM.fast ? 200 : 9500; for (let i = 0; i < 14; i++) { await W(t0 / 14); for (const id of c.concat(['corne'])) { ST.talk(id, 1); ST.bump(id, .35); const o = ST.find(id); if (o && Math.random() < .6) { const [x, y] = ST.center(o); ST.part({ x, y: y - 30, vy: -50, vx: (Math.random() - .5) * 60, r: 16, life: 1.6, kind: 'note', col: KM.pick(['#ffd45e', '#ff9ad0', '#8ae6ff', '#a8f0b0']) }); } } }
    stageLight(0); KM.ui.hide(false); await say(['marta', '브라보! 이런 노래는 처음이야!', 'laugh'], ['corne', '들, 들었어? 방금 『브라보』라고……!', 'happy']);
    if (KM.au) KM.au.stop(.6); await W(700); set('lightsOut'); ST.dirty(); const gl = []; for (const id of ['lantA', 'lantB', 'lantC']) { sfx('snuff'); const d = S().d[id].L; S().d.gui.L.push(...d.map(x => [x[0], 1])); S().d[id].L = []; await W(420); } S().d.gui.S.push();
    await say(['n', '훅, 하고 하나. 등불이 꺼졌다. 이어서, 하나. 또 하나.'], ['corne', '에……? 뭐, 뭐야? 새까매……', 'cold']); ST.shake = 5; sfx('gui'); Y.shadow = 1; if (KM.au) KM.au.play('gui'); await W(1700);
    await say(['n', '북쪽 하늘에서 커다란 그림자. 마을의 불빛을 빨아들이고 있다.'], ['noe', '카라, 위험해!', 'surprise'], ['n', '카라가 울고 있는 쌍둥이 앞으로 뛰어나갔다. 그리고――'], ['n', '그림자와 함께, 사라졌다.']); set('karaGone'); Y.shadow = 0; if (KM.au) KM.au.play('night'); await W(700); sfx('bell'); KM.returnAll(); ST.dirty(); await W(500); await say(['n', '딸랑――. 노에가 종을 울렸다.'], ['n', '빌렸던 것은 전부 주인에게 돌아갔다. ……카라만 돌아오지 않는다.']);
    set('eldersHere'); await say(['don', '카라……!', 'sad'], ['balto', '다들 다친 데는 없나! ……아침까지 기다려라. 밤의 숲은 위험하다.', 'angry'], ['olga', '그럼요, 물론 안 됩니다. 학생은 소중히 빌린 것이니까요.', 'think'], ['olga', '……그런데 말이지. 늙은이라 귀가 어두워서. 북쪽 숲으로 가는 발소리가 나도 분명 못 들을 거야.', 'smile'], ['corne', '……가자. 무, 무섭지 않아. 카라는 우리 반 아이잖아.', 'angry'], ['don', '내가 앞에 설게.', 'angry'], ['noe', '응. 데리러 가자!', 'angry']);
    delete S().flags.eldersHere; ph('gorge'); KM.busy = false; KM.ui.refresh();
  };
  const gorge1 = async () => { set('gorgeSeen'); KM.busy = true; await W(500); await say(['corne', '다리가…… 무너졌어.', 'sad'], ['don', '저편에 문. ……얼굴이 붙어 있어.', 'surprise'], ['n', '돌문의 얼굴이 입을 뻐끔거리고 있다. 하지만 아무것도 들리지 않는다.'], ['noe', '선생님은 없다. 답도 없다. ……하지만 말이라면 네 개를 안다.', 'smile'], ['corne', '그래. 생각하자. 건너기만 하면 방법은 뭐든 좋아.', 'proud']); KM.busy = false; KM.ui.refresh(); KM.save(); };
  const cross = async how => {
    KM.busy = true; if (how === 'ice') { set('iceway'); await W(700); await say(F('iceHeavy') ? null : ['noe', '폭포의 물보라가 얼어서 다리가 됐어!', 'surprise'], ['corne', '빼앗는 것만으로도 마법이 되는구나……. 미끄러지지 마, 돈.', 'smile'], ['don', '응. ……지금은 가벼우니까.', 'happy']); } else if (how === 'log') { await W(900); set('logway'); sfx('thud'); await say(['n', '가벼워진 통나무가 바람에 밀려 골짜기 위를 둥실둥실 미끄러져…… 톡, 하고 건너편 언덕에 걸렸다.'], ['corne', '계산대로네.', 'proud'], ['don', '방금, 생각한 얼굴이었어.', 'smile']); } else { await W(700); await say(['noe', '하나 둘……차!', 'happy'], ['n', '셋은 손을 잡고 땅을 톡 차올랐다. 골짜기 위를 솜털처럼 날아간다.'], ['corne', '아, 아래 보지 마, 아래 보지 마, 아래 보지 마……!', 'pain'], ['don', '나는, 볼래. ……아름다워.', 'happy']); if (!F('donFly')) set('donFly'); }
    set('crossed'); sfx('step'); await W(900); if (!F('doorOpen')) await say(['noe', '건넜다! ……이제 이 문만 남았어.', 'happy']); KM.busy = false; KM.ui.refresh(); KM.save();
  };
  const door = async () => {
    set('doorOpen'); KM.busy = true; ST.mood('sdoor', 'happy', 20); await W(600); await say(['sdoor', '아――. 아――. ……나왔다. 목소리가 나온다! 천 년 만이야!', 'laugh'], ['sdoor', '들어 보게, 우선 여름은 덥고 겨울은 춥지. 그리고 오른쪽 콧구멍에 다람쥐가 살았던 일이――', 'happy'], ['corne', '저기! 검은 그림자가 여기를 지나가지 않았어!?', 'angry'], ['sdoor', '오오, 그 아이인가. ……그 아이는 말이지, 원래는 작고 비치는 아이였네.', 'sad'], ['sdoor', '빛을 빌려 간 채로 천 년. 돌려받지 못해 찾고 또 찾다가. 잘못된 빛을 삼켜서 저렇게 무거워져 버렸네.', 'sad'], ['noe', '돌려받지 못했구나…….', 'sad'], ['sdoor', '옛날에는 『돌려주는 말』이 있었네. 나는 알고 있지. 노…… 노…… 스…… 으음, 안 떠오르는군! 안쪽 벽에 적혀 있을 걸세.', 'think'], ...(F('crossed') ? [['sdoor', '자, 지나가게. 목소리 선물일세.', 'happy']] : [['sdoor', '이봐, 어서 건너오게! 문은 열어 둘 테니!', 'happy']])); sfx('door'); KM.busy = false; KM.ui.refresh(); KM.save();
  };
  const ruin1 = async () => {
    set('ruinSeen'); KM.busy = true; G.x = G.tx = 1010; await W(700); ST.talk('gui', 2); await say(['gui', '……달라……. 이것도…… 달라…….', 'sad'], ['corne', '크, 커다래……', 'cold'], ['noe', '카라가 안에 있어!', 'surprise'], ['don', '봐. 삼킨 빛에 전부 금빛 표가 붙어 있어.', 'think'], ['corne', '『재대여』 표……! 누군가에게 빌린 것은 수라로는 옮길 수 없어.', 'sad'], ['noe', '빛먹보 뒤쪽 벽에 뭔가 적혀 있어. 저게 돌려주는 말……?', 'think']); KM.busy = false; KM.ui.refresh(); KM.save();
  };
  // アカリグイは、いちばん目立つ 借りものの ひかり・こえ に寄ってきて、のみこむ
  const guiGift = async mv => {
    for (const q of ['H', 'S', 'W']) { if (!mv.some(m => m.to === 'gui' && m.q === q)) continue; const L = { H: '……따뜻해…….', S: '……노래……?', W: '……무거워…….' }[q]; ST.talk('gui', 1.2); if (F('guiGot' + q)) { KM.ui.bubble('gui', L, { speech: 1 }); continue; } set('guiGot' + q); await W(300);
      await say(...{ H: [['gui', '……따뜻해……. 오랜만이야…….', 'relax'], ['n', '뾰족했던 등이 조금 둥글어졌다.'], ['corne', '……무서운 아이는, 아닐지도 모르겠네.', 'think']], S: [['gui', '……노래……? ……옛날, 다 같이…….', 'sad'], ['n', '무언가를 떠올리려다가, 다시 잊어버린 것 같다.']], W: [['gui', '……무거워……. 더는, 못 들겠어…….', 'sad'], ['don', '이제 배가 부른 거구나.', 'sad']] }[q]); }
  };
  const guiMove = async () => {
    if (F('guiDone')) return; const sc = ST.list().filter(o => !['gui', 'mural'].includes(o.id) && !o.d.ghost), val = o => { const L = KM.drops(o.id, 'L').filter(x => x[1] !== 1), base = KM.baseLv(o.id, 'L'); const l = L.length > base ? L.length * 2 : 0, vo = !o.d.person && lv(o.id, 'S') > 0 ? 1.5 : 0; return l + vo; };
    let best = null, bv = 0; for (const o of sc) { const v = val(o); if (v > bv) { bv = v; best = o; } }
    if (!best) { if (G.lure) { G.lure = null; G.tx = 1010; G.look = 0; } return refill(); }
    if (G.lure === best.id) { // もう来ている → のみこむ
      const a = ST.center(best), g = ST.find('gui'), b = ST.center(g), ds = S().d[best.id], eatL = ds.L.filter(x => x[1] !== 1), eatS = !best.d.person ? ds.S.filter(x => x[1] !== 1) : []; G.eat = 1.1; sfx('gulp'); ds.L = ds.L.filter(x => x[1] === 1); if (!best.d.person) ds.S = ds.S.filter(x => x[1] === 1);
      await Promise.all([...eatL.map((d, i) => ST.fly('L', a, b, { delay: i * .1, col: KM.dropCol('L', d[0]) })), ...eatS.map((d, i) => ST.fly('S', a, b, { delay: .1 + i * .1 }))]); S().d.gui.L.push(...eatL.map(d => [d[0], 1])); S().d.gui.S.push(...eatS.map(d => [d[0], 1]));
      ST.talk('gui', 1.2); KM.ui.bubble('gui', '……이것도…… 달라……', { speech: 1 }); if (best.d.person && !F('licked')) { set('licked'); await W(500); await say([best.id === 'don' ? 'don' : 'noe', best.id === 'don' ? '핥아버렸다. ……차가웠어.' : '햐앗!? 빛을 핥아 먹혔어!', 'surprise']); } G.lure = null; await W(300);
    } else { G.lure = best.id; G.tx = KM.clamp(best.x + (best.x < 640 ? 40 : -40), 420, 1010); G.look = best.x < G.x ? -1 : 1; ST.talk('gui', 1.4); KM.ui.bubble('gui', lv(best.id, 'L') > KM.baseLv(best.id, 'L') ? '……빛……' : '……누구……?', { speech: 1 }); if (!F('lured')) { set('lured'); await W(900); await say(['corne', '움직였다! 불빛 쪽으로 다가가고 있어!', 'surprise'], ['don', '다음에 마법을 쓰면 먹혀버릴 것 같아.', 'think']); } else await W(700); }
    refill();
  };
  const refill = () => { // 光るきのこは、土の下の仲間から ひかりを分けてもらう
    const sh = ['rshroomA', 'rshroomB', 'rshroomC'], free = ST.list().some(o => o.id !== 'gui' && KM.drops(o.id, 'L').some(x => x[1] !== 1)); if (free) return; let any = 0; for (const s of sh) if (lv(s, 'L') === 0 && S().d.mycel.L.length) { S().d[s].L.push([S().d.mycel.L.pop()[0] && s, 0]); any = 1; } if (any) { KM.ui.bubble('rshroomC', '흙 밑 동료에게 빛을 받아 버섯이 다시 빛나기 시작했다.'); sfx('glow'); }
  };
  const mural = async () => {
    set('mural'); KM.busy = true; await W(700); await say(['noe', '그림이 보여!', 'surprise'], ['corne', '위쪽 그림은 알겠어. 빛이 옮겨 간다. 『티카・수라』.', 'think'], ['corne', '아래는…… 『티카・노스타』? 그런 말, 교과서 어디에도 없는데……!', 'surprise'], ['don', '화살표 방향, 잘 봐.', 'think']); await learn('nosta'); await say(['noe', '화살표가 다섯 개 뿔 쪽으로 돌아가고 있어. ……무슨 뜻일까?', 'think'], ['noe', '해 보자!', 'angry']); KM.busy = false; KM.ui.refresh(); KM.save();
  };
  const guiHome = async qs => {
    KM.busy = true; const g = ST.find('gui'), c = ST.center(g), lights = qs.includes('L');
    if (!F('nostaKnown')) set('nostaKnown');
    if (lights && !F('lightsBack')) {
      sfx('bigreturn'); ST.flash = .8; ST.shake = 3; const cols = ['#ffd98a', '#ffb870', '#fff0c0', '#a8e4ff', '#ffc2d8']; for (let i = 0; i < 34; i++) ST.fly('L', [c[0] + (Math.random() - .5) * 180, c[1] + (Math.random() - .5) * 150], [520 + Math.random() * 300, -60], { delay: i * .055, dur: .9, col: KM.pick(cols), h: -40, r: 9 + Math.random() * 8 }); await W(2600); await say(['noe', '표가 녹아서…… 빛이 날아간다!', 'surprise']); set('lightsBack'); ST.dirty();
      const pl = S().place; await go('town', { quiet: true, tmp: true }); ST.burst(500, 280, '#ffd98a', 20, 200); ST.burst(1024, 310, '#9ad8ff', 20, 200); ST.burst(120, 330, '#ffd45e', 20, 200); sfx('chime'); await W(500); await say(['marta', '불빛이……! 불빛이 돌아왔어!', 'laugh'], ['pam', '반짝반짝!', 'happy']); await go('ruin', { quiet: true, tmp: true }); await say(['corne', '알겠다! 노스타는 『돌아가라』! 진짜 주인에게로 돌아가는 거야!', 'happy']);
    } else if (lights) { await W(300); }
    if (qs.includes('W')) { sfx('thud'); ST.shake = 4; await W(500); await say(['n', '삼켰던 무게가 아득히 아래로 가라앉아 돌아간다. 커다란 몸이 스르르 가벼워졌다.']); }
    if (qs.includes('S')) { sfx('laugh'); await W(500); await say(['n', '웃음소리, 노래, 「다녀왔어」, 누군가의 콧노래……. 삼켜졌던 목소리가 바람을 타고 돌아간다.']); }
    const left = KM.QS.reduce((n, q) => n + KM.drops('gui', q).length, 0);
    if (left) { const w = [lv('gui', 'L') && '빛', lv('gui', 'W') && '무게', lv('gui', 'S') && '목소리'].filter(Boolean); ST.talk('gui', 1); KM.ui.bubble('gui', lv('gui', 'W') ? '……무거워……' : '……시끄러워……', { speech: 1 }); if (!F('guiHalf')) { set('guiHalf'); await say(['don', '조금 작아졌다. ……아직 뭔가 갖고 있어.', 'think']); } KM.busy = false; KM.ui.refresh(); KM.save(); return; }
    await W(900); set('guiDone'); delete S().flags.karaGone; set('karaFree'); G.lure = null; ST.flash = .7; sfx('chime'); if (KM.au) KM.au.play('starry'); await W(900); ST.mood('kara', 'happy', 8);
    await say(['noe', '카라!!', 'happy'], ['n', '카라가 곧장 날아와 노에의 가슴에 부딪혔다.'], ['corne', '다행이다……. 이, 이건 땀이야. 눈에서 나오는 땀.', 'shy'], ['don', '봐. ……이 아이.', 'surprise'], ['n', '커다란 그림자가 있던 자리에 작고 비치는 아이가 하나. 둥글게 말아 잠들어 있다.'], ['noe', '카라와 같은 모양이야.', 'surprise'], ['corne', '이 아이도 빛을 빌려 간 채로 돌려받지 못했구나. ……천 년이나.', 'sad'], ['don', '데려가자. 혼자는 외로우니까.', 'smile'], ['n', '카라가 부서진 천장 너머 새까만 하늘을 올려다보고 있다.'], ['noe', '……있잖아, 카라. 카라의 빛도 어딘가에 있어?', 'think']);
    await W(900); KM.returnAll(); ph('light'); await go('court', { quiet: true }); if (KM.au) KM.play.music(); await W(700);
    set('eldersHere'); await say(['balto', '노에 군! 코르네 군! 돈 군! ……무사해서 다행이야, 정말 다행이야.', 'sad'], ['balto', '그리고 전원, 반성문 세 장이다!', 'angry'], ['olga', '진정하세요. ……그보다 방금 뭐라고 하셨죠? 『노스타』?', 'surprise'], ['olga', '천 년 동안 아무도 떠올리지 못한 말이에요. ……그 아이는 내가 맡겠어요. 화덕 옆이 가장 따뜻하니까요.', 'relax'], ['noe', '교장 선생님. 카라의 빛은 누가 빌려 간 건가요?', 'think'], ['olga', '글쎄요……. 하지만 노에 양. 빛은 사라지지 않아요. 옮겨 갈 뿐이죠. 천 년 전에 빌려 간 거라면 지금도 어딘가에서 빛나고 있을 거예요.', 'smile'], ['olga', '매일 보고 있으면서도 아무도 신경 쓰지 않는. 그런 곳에 있겠죠.', 'think']);
    delete S().flags.eldersHere; Y.curio('eternal'); KM.busy = false; KM.ui.refresh(); KM.save();
  };
  // ---- とこしえの灯 ----
  const lampHome = async () => {
    KM.busy = true; KM.returnAll(); set('karaStar'); KM.S.d.kara.S.push(['kara', 0]); if (KM.au) KM.au.stop(.5); ST.flash = .9; await W(1200); ST.mood('kara', 'surprise', 3); if (KM.au) KM.au.play('star');
    await say(['n', '금빛 표가 사르르 무너진다. 천 년 동안 타오르던 빛이 풀려――'], ['n', '곧장 카라의 가슴으로 돌아갔다.'], ['kara', '……아.', 'surprise'], ['kara', '……노에.', 'smile'], ['noe', '카라……! 방금, 말했어……!', 'surprise'], ['kara', '내 빛이야. 따뜻해. ……전부, 기억났어.', 'happy']);
    await say(['corne', '카라가 말했어……! 영원의 등불이 카라의 빛이었던 거야!?', 'surprise'], ['olga', '등불이 꺼졌다고 기숙사가 온통 난리였어요. ……그렇군요. 거기 있었던 거네요. 천 년 동안 우리 머리 위에.', 'relax'], ['olga', '천 년 연체네. ……이자는 얼마나 될까.', 'think'], ['kara', '아니. 다들 밥 냄새가 나서 즐거웠어.', 'happy'], ['kara', '하지만 나, 돌아가야 해. ……하늘로.', 'smile'], ['don', '하늘?', 'surprise']);
    KM.rise.y = 0; await go('sky', { quiet: true }); await skyLend();
  };
  const skyLend = async () => {
    KM.busy = true; if (KM.au) KM.au.play('return'); await W(700); const t0 = ST.t, up = async (to, d) => { const a = KM.rise.y; const n = KM.fast ? 2 : Math.round(d * 40); for (let i = 1; i <= n; i++) { KM.rise.y = KM.lerp(a, to, KM.smooth(i / n)); await W(25); } }; Y.up = up;
    if (!F('skyTold')) { await up(.42, 1.8); ST.mood('kara', 'sad', 5); await W(400); await up(0, 1.3); await say(['kara', '……。', 'sad'], ['noe', '왜 그래?', 'think'], ['kara', '하늘은 넓고 어두워. 나 혼자뿐이야. ……조금, 무서워.', 'sad'], ['noe', '…………그래.', 'think'], ['noe', '그럼 뭐 좀 빌려 줄게!', 'happy'], ['kara', '빌려……?', 'surprise'], ['noe', '빌리면 돌려준다. 그게 규칙이지?', 'smile'], ['noe', '그러니까 꼭, 돌려주러 와.', 'happy']); set('skyTold'); }
    KM.S.spell = { q: [], v: 'sura' }; KM.busy = false; KM.ui.refresh(); KM.save();
  };
  const gift = async m => {
    KM.busy = true; const nm = KM.nm(m.from), from = KM.nm(m.drop[0]);
    if (m.q === 'W') { ST.mood('kara', 'surprise', 3); sfx('thud'); await W(500); await say(['kara', '무, 무거워……. 이래선 올라갈 수 없어!', 'pain'], ['corne', '왜 하필 무게인 거야!', 'laugh'], ['noe', '미, 미안! 다른 걸로 하자!', 'shy']); KM.returnAll(); KM.busy = false; KM.ui.refresh(); return; }
    S().gift = { q: m.q, from: m.drop[0] }; const T = { H: [['kara', '……따뜻해. 이러면 하늘에서도 안 춥네.', 'happy'], ['kara', `${from}의 온기, 소중히 빌릴게.`, 'smile']], S: [['kara', '……들려. 혼자가 아닌 것 같아.', 'happy'], ['kara', `${from}의 목소리, 소중히 빌릴게. 외로워지면, 노래할게.`, 'smile']], L: [['kara', '……빛이 늘었어. 이러면 멀리서도 보일까?', 'happy'], ['kara', `${from}의 빛, 소중히 빌릴게.`, 'smile']] }[m.q];
    await W(500); await say(...T, ['kara', '꼭, 돌려주러 올게. ……다녀올게!', 'happy'], ['noe', '잘 다녀와!', 'happy']); KM.ui.hide(true); if (KM.au) KM.au.play('star'); await Y.up(1, 5.2); ST.flash = 1; ST.flashCol = '255,250,225'; sfx('star'); set('starUp'); ST.dirty(); await W(3400); KM.ui.hide(false);
    if (lv('noe', 'H') === 0) await say(['corne', '……노에, 얼어붙었잖아. 정말. 이리 와, 더 가까이 붙어.', 'smile'], ['noe', '에헤헤. 춥지만, 괜찮아.', 'relax']);
    await say(['corne', '…………。', 'surprise'], ['don', '…………。', 'relax'], ['corne', '……있잖아. 저건 뭐라고 부르면 돼?', 'relax'], ['balto', '……『별을 보고 배는 돌아온다』.', 'surprise'], ['balto', '그렇구나. ……이거였구나. 이게 『별』이었어……!', 'happy'], ['olga', '베스펠. 저 아이의 이름은 분명 베스펠. ……이 학교는 빌린 상대의 이름을 잊지 않으려고 붙인 거구나.', 'relax'], ['don', '불가사리가, 아니었어.', 'happy'], ['noe', '――별.', 'relax'], ['noe', '아름답네, 카라.', 'happy']);
    await go('voyage', { quiet: true }); await say(['n', '같은 밤. 구름 바다의 아득한 먼바다에서.'], ['mother', '……저 빛은 뭐지.', 'surprise'], ['mother', '계속 같은 자리에 있어. ……움직이지 않아.', 'think'], ['mother', '――좋아. 저걸 이정표로 삼자. 우현 전타!', 'happy'], ['n', '그 배는 태어나 처음으로 예정보다 사흘 일찍 항구에 닿았다.']);
    ph('end'); KM.returnAll(); KM.opts.seenClear = true; KM.saveOpts(); set('karaGone'); await go('hall', { quiet: true }); if (KM.au) KM.au.play('school');
    await say(['n', '다음 날 아침.'], ['corne', '……카라가 없으니 조용하네.', 'sad'], ['don', '빵이 하나 남았어.', 'sad'], ['noe', '응…….', 'sad']); ST.burst(620, 420, KM.starCol(), 30, 260); sfx('star'); delete S().flags.karaGone; ST.mood('kara', 'happy', 8); await W(500);
    await say(['kara', '다녀왔어!', 'happy'], ['noe', '카라!?', 'surprise'], ['corne', '하, 하늘은!? 별은 어떻게 된 거야!', 'surprise'], ['kara', '낮에는 한가하거든.', 'smile'], ['don', '한가해.', 'happy'], ['kara', `자, 여기. ${from}의 ${KM.Q[m.q].name}. 제대로 돌려주러 왔어.`, 'happy'], ['kara', '……그리고 말이야. 오늘 밤도 빌려도 돼?', 'shy'], ['noe', '그럼!', 'happy']);
    await say(['olga', '좋은 아침입니다, 여러분. 좋은 소식과 좋지 않은 소식이 있어요.', 'smile'], ['olga', '좋은 소식은 편지. 노에 양에게.', 'happy']); await KM.ui.letter('노에에게', ['하늘에 이상한 빛이 생겨서,', '헤매지 않고 돌아올 수 있었어.', '', '혹시 네가 꾸민 거니?'], '엄마가'); await say(['noe', '……응, 응. 응! 우리가 꾸민 거야!', 'happy'], ['olga', '좋지 않은 소식은 이쪽. 창립자의 서랍에서 나온 『빌린 채로 둔 목록』입니다.', 'think'], ['n', '교장이 두루마리를 놓자 종이가 데굴데굴 굴러 대강당을 나가 복도 저편까지 늘어졌다.'], ['corne', '…………천 년 치의, 연체.', 'surprise'], ['don', '잔뜩, 있네.', 'smile'], ['kara', '다들 기다리고 있어. 하늘에서 내 옆자리가 전부 비어 있거든.', 'smile'], ['noe', '그럼――다음엔 어디로 돌려주러 갈까?', 'happy']);
    await KM.ui.ending(); KM.busy = false; KM.ui.refresh(); KM.save();
  };

  // 呪文の前に とめるべきとき（物語が こわれる使い方だけ）
  Y.veto = (sp, src) => {
    if (src === 'eternal' && sp.v === 'nosta' && !KM.at('light') && !F('karaStar')) return ['noe', '등불이 희미하게 떨렸다. ……하지만 지금은 카라를 구하러 가야 해.'];
    if (S().place === 'sky' && (src === 'kara' || sp.v === 'kurura')) return ['kara', '에헤헤, 이건 내 거야. 노에네한테 빌리고 싶다.']; return null;
  };

  // ================= 場面に入ったとき =================
  Y.enter = async p => {
    const lit = () => KM.scenes.tower.litLv() > 0;
    if (p === 'tower' && KM.at('tower')) { if (!lit() && !F('towerDark')) await towerDark(); else if (lit() && !F('towerLit')) await towerLit(); }
    else if (p === 'kitchen' && KM.at('heat') && !KM.has('horma')) await kitchen1(); else if (p === 'lake' && KM.at('mud') && !F('mudSeen')) await mud1();
    else if (p === 'town' && KM.at('fest') && !F('festSeen')) await fest1(); else if (p === 'town' && KM.at('fest') && KM.has('riran') && F('concert')) await concert();
    else if (p === 'gorge' && KM.at('gorge') && !F('gorgeSeen')) await gorge1(); else if (p === 'ruin' && KM.at('ruin') && !F('ruinSeen')) await ruin1(); else if (p === 'sky') await skyLend();
    if (p === 'class' && KM.at('heat') && !F('memo')) { set('memo'); await say(['noe', '선생님, 수첩! 탑에 있었어요!', 'happy'], ['balto', '오오, 살았다. ……『별』. 아무리 해도 이 말의 뜻을 모르겠구나.', 'think']); }
    if (p === 'lake' && F('fish') && !F('fishGone')) set('fishGone');
  };

  // ================= 魔法のあと =================
  Y.after = async (res, src, dst) => {
    const p = S().phase, pl = S().place, mv = res ? res.moves : [];
    if (res && res.moves.some(m => res.home)) { if (!F('nostaKnown') && !(src === 'gui')) { set('nostaKnown'); await say(['noe', '……돌아갔어. 원래 주인에게로?', 'surprise'], ['corne', '노스타는…… 『돌아가라』!', 'happy']); KM.ui.refresh(); } }
    if (p === 'lesson1') await lessonAfter(res);
    if (p === 'tower' && pl === 'tower') { if (!F('towerLit') && KM.scenes.tower.litLv() > 0) await towerLit(); if (!F('kara') && lv('kara', 'L') > 0) await karaJoin(); if (F('kara') && lv('globe', 'L') > 0) await globeShow(); }
    if (p === 'heat' && KM.has('horma') && !F('karaWarm') && lv('kara', 'H') > 0) await karaWarm();
    if (p === 'mud' && F('mudSeen') && !F('donFree') && lv('don', 'W') <= 1) await mudFree(); else if (p === 'mud' && F('mudSeen') && !F('donFree') && lv('don', 'W') === 2 && !F('mud2') && res) { set('mud2'); await say(['don', '아. 조금, 올라갔어.', 'surprise']); }
    if (p === 'fest' && pl === 'town' && KM.has('riran')) { if (lv('bell', 'S')) set('bellSang'); if (KM.au) KM.au.layer(Y.choir().length); if (Y.choir().length >= 3 && lv('corne', 'S') > 0 && lv('noe', 'S') > 0) await concert(); else if (Y.choir().length >= 3 && !F('needVoice')) { set('needVoice'); await say(['don', lv('corne', 'S') ? '노에의 목소리가 없으면 시작할 수 없어.' : '코르네의 목소리가 전부 없어졌어. 하나 돌려줘.', 'think']); delete S().flags.needVoice; } }
    if (pl === 'gorge' && p === 'gorge') {
      if (lv('sdoor', 'S') > 0 && !F('doorOpen')) await door();
      if (!F('crossed')) { const w = i => lv(i, 'W'); if (w('log') === 0) await cross('log'); else if (w('noe') === 0 && w('corne') === 0 && w('don') === 0) await cross('fly'); else if (lv('fall', 'H') === 0) { if (w('don') <= 2) await cross('ice'); else if (!F('iceHeavy')) { set('iceHeavy'); await say(['noe', '물보라가 얼어서 다리가 됐어!', 'surprise'], ['don', '……내가 올라가면, 삐걱거려.', 'sad'], ['corne', '무리하면 안 돼. ……무게가 자랑인 네가 올라가면 부서질 거야.', 'think']); } } else if (F('iceHeavy') && res && mv.some(m => m.q === 'H')) delete S().flags.iceHeavy; }
    }
    if (pl === 'ruin' && p === 'ruin' && F('ruinSeen') && !F('guiDone')) {
      if (res && res.home && src === 'gui') await guiHome([...new Set(mv.map(m => m.q))]);
      else { if (lv('mural', 'L') > 0 && !F('mural')) await mural(); if (res) { await guiGift(mv); await guiMove(); } }
    }
    if (p === 'light' && res && res.home && src === 'eternal') return lampHome(); if (p === 'light' && pl === 'sky' && res) { const m = mv.find(x => x.to === 'kara'); if (m) return gift(m); }
    // ---- 寄り道 ----
    if (lv('bell', 'S') > 0 && !F('bellSang')) set('bellSang');
    if (lv('vane', 'H') > 0 && !F('vane') && pl === 'gate') { set('vane'); sfx('spin'); await W(700); await say(['noe', '돌았다! ……어라. 북쪽을 향해서 멈췄어.', 'surprise']); }
    if (lv('fountain', 'H') >= 2 && !F('fountain')) { set('fountain'); sfx('splash'); ST.burst(640, 400, '#bfe8ff', 40, 300); await W(700); await shard(2, '얼음이 녹아 물이 세차게 뿜어져 나왔다! 안에서 돌조각이 굴러 나왔다.'); }
    if (lv('chick', 'W') === 0 && !F('chick')) { await W(1500); set('chick'); sfx('chime'); await say(['n', '새끼 새는 바람을 타고 둥실 떠올라…… 높은 가지의 둥지에 사뿐히 자리를 잡았다.'], ['noe', '돌아왔구나!', 'happy']); }
    if (lv('tea', 'H') >= 2 && !F('teaWarm') && KM.present('balto')) { set('teaWarm'); await W(500); await say(['balto', '오오……! 따뜻한 차 같은 건 몇 년 만인가……!', 'happy'], ['balto', '답례로 하나 알려 주지. 실은 말은 둘을 겹쳐도 된다네. 『티카』와 『호르마』를 함께 쓴다든가. 같은 말이라면 한 번에 두 방울이지. ……3학년 내용이지만.', 'proud']); }
    if (lv('fish', 'H') > 0 && !F('fish')) { set('fish'); await W(500); await say(['juju', '오, 살아 있었나, 너! ……좋아, 나중에 호수로 돌려보내 주마.', 'laugh']); }
    if (lv('portrait', 'S') > 0 && !F('portrait')) { set('portrait'); await W(500); await say(['portrait', '……오오. 목소리다. 천 년 만의 목소리야.', 'surprise'], ['portrait', '들어 보게. 나는……하룻밤만 빌릴 생각이었네. 너무 아름다워서, 하룻밤만 하고.', 'sad'], ['portrait', '그 뒤로 돌려주는 걸 놓쳤네. ……표까지 붙여 두었는데.', 'sad']); }
    if (lv('don', 'W') === 0 && !F('donFly') && KM.present('don') && KM.from('mud') && F('donFree')) await flyScene();
    if (lv('water', 'H') >= 2 && !F('onsen')) { set('onsen'); await W(400); await say(['noe', '호수가 온천이 돼 버렸어……!', 'surprise']); }
    if (pl === 'gate' && lv('gal', 'S') > 0 && lv('gol', 'S') > 0 && !F('manzai')) { set('manzai'); await W(500); await say(['gol', '……드디어 말할 수 있겠다. 갈.', 'angry'], ['gal', '오오, 골! 말할 수 있게 된 거냐!', 'surprise'], ['gol', '네 등에 백 년 전부터 새가 둥지를 틀고 있다.', 'angry'], ['gal', '……진작 말하지 그래!', 'surprise'], ['gol', '목소리가 없었으니까!', 'angry'], ['noe', '후훗, 아하하하!', 'laugh']); } else if (pl === 'gate' && lv('gol', 'S') > 0 && !F('golSpoke')) { set('golSpoke'); await W(400); await say(['gol', '……드디어 말할 수 있겠다. 갈아, 네 헛기침…… 그건 개구리야.', 'angry']); }
    if (res && res.home && src === 'gal' && mv.some(m => m.to === 'nushi') && !F('galHome')) { set('galHome'); await W(500); await say(['n', '갈의 목소리가 빙글 방향을 바꿔 호수 쪽으로 날아갔다.'], ['noe', '그 「개굴」……. 호수 주인의 목소리였구나!', 'surprise']); }
    if (res && res.home && src === 'boulder' && !F('boulder')) { set('boulder'); sfx('thud'); ST.shake = 3; await W(800); await say(['n', '무게가 땅을 빠져나가 아득히 아래로 돌아갔다. 가벼워진 바위가 데굴 하고 옆으로 굴렀다.'], ['noe', '바위 밑에 봉투가……!', 'surprise']); await KM.ui.letter('연체 안내', ['대여품    빛 하나', '대여처    학교 창립자 님', '반납 기한  천 년 전 새벽녘', '', '조속히 반납해 주세요.'], '대여자  하늘'); await say(['corne', '……「하늘」이 누구지?', 'doubt'], ['kara', KM.F('karaStar') ? '나의, 집이야!' : '……！', 'surprise']); }
    if (!F('twins') && KM.has('riran') && lv('pam', 'S') === 1 && lv('pom', 'S') === 1 && KM.voiceOf('pam') === 'pam' && KM.voiceOf('pom') === 'pom') { set('twins'); await W(400); await say(['pam', '돌아왔어! 팜의 목소리야!', 'happy'], ['pom', '내 목소리……! 다행이다아.', 'happy'], ['pam', '답례로 알려 줄게! 『쿠루라』는, 맞바꿔라!', 'proud'], ['pom', '두 가지 속을 통째로 맞바꿀 수 있어. ……그래서 이렇게 된 거야.', 'shy']); await learn('kurura'); }
    KM.ui.refresh(); KM.save();
  };
  Y.afterBell = async () => { if (KM.at('lesson1') && F('l1c') && !F('l1done')) return lessonEnd(); if (F('kara') && F('karaWarm') && !F('karaStar') && !F('coolAgain') && KM.present('kara') && lv('kara', 'H') === 0) { set('coolAgain'); await W(500); await say(['noe', '앗. 카라, 또 차가워졌어?', 'surprise'], ['n', '카라는 싱글벙글 웃으며 고개를 저었다. 따뜻하게 해 받은 일은 종을 울려도 없어지지 않는 모양이다.']); } await Y.after(null); };
  const shard = async (n, text) => { set('shard' + n); sfx('get'); const k = [1, 2, 3].filter(i => F('shard' + i)).length; await say(['n', text], ['n', `석판 조각을 손에 넣었다. (${k}／3)`]); if (!S().curios.tablet) Y.curio('tablet'); KM.ui.refresh(); KM.save(); };

  // ================= さわったとき =================
  const rot = (k, a) => { const f = S().flags, i = (f['c_' + k] || 0) % a.length; f['c_' + k] = i + 1; return a[i]; };
  const TAP = {
    gal: () => lv('gal', 'S') === 0 ? [['n', '갈이 입을 뻐끔거린다. 목소리를 주인에게 돌려줘서 조금 쓸쓸해 보인다.', '']] : KM.voiceOf('gal') === 'nushi' ? (Y.curio('galv'), rot('gal', [[['gal', '베스펠 마법학교에 온 것을 환영한다. 개굴. ……방금 건 헛기침이다.', 'proud']], [['gal', '옛날엔 나도 옆의 골처럼 과묵했지. ……그런데 언제부터 말할 수 있게 된 걸까. 개굴.', 'think']], [['gal', '금빛 표? 아아, 목에 붙어 있는 이것 말이군. 옛날에 누가 붙였지. 개굴.', 'smile']]])) : [['gal', '흠. 새로운 목소리도 나쁘지 않군.', 'happy']],
    gol: () => lv('gol', 'S') === 0 ? (Y.curio('gol'), [['n', F('manzai') || F('golSpoke') ? '골은 다시 과묵해졌다. 하지만 방금 말할 수 있었던 일은 기억하는 듯하다. 한쪽 눈을 감아 보였다.' : '골이 뭔가 말하고 싶은 듯 이쪽을 보고 있다. ……하지만 목소리가 없다.']]) : [['gol', rot('gol', ['하고 싶은 말이 천 년 치나 있다. 우선, 비둘기.', '갈은 잠꼬대도 「개굴」이다.', '말할 수 있다는 건 좋은 일이군.']), 'proud']],
    crate: () => { Y.curio('crate'); return lv('crate', 'W') === 0 ? (F('shard1') ? [['n', '나무 상자가 기분 좋게 떠 있다.']] : ['shard', 1, '나무 상자 아래 틈에서 돌조각을 찾았다!']) : [['n', '「만지지 마시오 교장」이라고 적혀 있다. 밀어도 꿈쩍하지 않는다. ……아래 틈에 뭔가 끼어 있나?']]; },
    shrine: () => { Y.curio('shrine'); if (F('shard3')) return [['n', '작은 섬의 사당. 다섯 뿔의 문장이 닦여서 빛나고 있다.']]; if (lv('water', 'H') === 0) return ['shard', 3, '얼어붙은 호수를 걸어 작은 섬으로. 사당 안에 돌조각이 있었다!']; if (lv('noe', 'W') === 0) return ['shard', 3, '둥실, 둥실. 물 위를 날아 작은 섬으로. 사당 안에 돌조각이 있었다!']; if (lv('water', 'W') === 0) return ['shard', 3, '물이 하늘로 떠올라 호수 밑에 길이 생겼다. 사당 안에 돌조각이 있었다!']; return [['n', '호수 한가운데 작은 섬. 사당 안에서 뭔가 빛나고 있다. ……하지만 건널 방법이 없다.']]; },
    tablet: () => { Y.curio('tablet'); const n = [1, 2, 3].filter(i => F('shard' + i)).length; if (n < 3) return [['n', '『하나  만들지 않는다. 옮길 뿐이다.  둘  빌리면 돌려준다.  셋……』'], ['n', n ? `셋째는 아직 읽을 수 없다. 조각을 ${n}개 끼웠다. ${3 - n}개 남았다.` : '셋째는 이가 빠져 읽을 수 없다. 조각 세 개가 어딘가에 있을 것이다.']]; if (!F('law3')) { set('law3'); return [['n', '세 조각이 딸깍 하고 맞춰졌다.'], ['n', '『셋　돌려준 것에게는 하늘이 다시 빌려준다.』'], ['noe', '……돌려주면, 다시 빌릴 수 있는 거구나.', 'surprise'], ['noe', '없어지는 게 아니라, 이어져 가는 거네.', 'happy']]; } return [['n', '『셋　돌려준 것에게는 하늘이 다시 빌려준다.』']]; },
    tube: () => { Y.curio('tube'); return F('lens') ? ['peek'] : [['n', '위를 향한 커다란 통. 렌즈가 얼어 새하얗게 흐려 있다. 무엇을 보기 위한 것일까.']]; },
    nushi: () => { if (lv('nushi', 'S') === 0) { Y.curio('nushi'); return [['n', '호수 주인 개구리. 목에 손을 대고 풀이 죽어 있다. ……한 마디도 울지 않는다.']]; } if (KM.voiceOf('nushi') === 'nushi') return rot('nushi', [[['nushi', '개굴. ……오오. 개굴, 개굴개굴! 내 목소리다!', 'happy'], ['nushi', '옛날에 누가 「문지기를 말하게 하고 싶다」고 해서 말이지. 빌려준 채로 두었네. 개굴.', 'smile']], [['nushi', '천 년 전에는 말이야, 우리가 노래하면 하늘의 빛나는 알갱이가 반짝이며 화답했지. 개굴.', 'relax']], [['nushi', '호수가 어두운 건 옮길 것이 없어서다. ……자, 다음엔 몇 개가 돌아올까. 개굴.', 'smile']]]); return [['nushi', '이건 내 목소리가 아니다. ……하지만 오랜만에 말할 수 있었다. 고맙다고 해 두지.', 'smile'], ['nushi', '내 목소리는 분명…… 문 쪽에 빌려줬던 게로구나.', 'think']]; },
    pam: () => F('twins') || !KM.has('riran') && !S().curios.twins ? twinChat('pam') : twinChat('pam'), pom: () => twinChat('pom'),
    portrait: () => lv('portrait', 'S') ? F('karaStar') ? [['portrait', rot('por2', ['돌아왔구나. ……그래, 돌아왔구나. 고맙다.', '천장이 어두우면 잠이 잘 오는구나. 천 년 만이야.']), 'relax']] : [['portrait', rot('por', ['돌려줄 날을 미룰 때마다 말을 꺼내기 어려워진다. ……그런 법이지?', '천장의 저걸 볼 때마다 가슴이 아프다.', '숙제는 그날 안에. 천 년을 산…… 아니, 죽은 내 교훈이지.']), 'sad']] : (Y.curio('portrait'), [['n', F('karaStar') ? '학교 창립자. 어깨의 짐을 내려놓은 듯 평온한 얼굴로 보인다.' : '학교 창립자. 눈을 감고 누군가에게 사과하는 듯한 얼굴이다. ……목소리가 있다면 뭔가 말할 것 같다.']]),
    eternal: () => lv('eternal', 'L') ? (Y.curio('eternal'), [['n', '천 년 동안 꺼지지 않는 『영원의 등불』. 자세히 보니 금빛 표가 매달려 있다. 「빌린 것」이라고만 적혀 있다.']]) : [['n', '등불이 있던 자리. 텅 빈 유리가 조용히 흔들리고 있다.']],
    sdoor: () => lv('sdoor', 'S') || F('doorOpen') && lv('sdoor', 'S') ? [['sdoor', rot('door', ['다람쥐는 잘 지내는가. ……응? 콧구멍 얘기일세.', '천 년을 잠자코 있으면 끝말잇기 상대가 그리워지지. 「리」부터 해 보게.', '북풍이 문을 두드린다. 내가 그 문이지만.']), 'happy']] : [['n', '입을 뻐끔거리고 있다. ……목소리가 나오지 않는 모양이다.']],
    gui: () => [['n', lv('gui', 'L') ? '배 속에서 수많은 불빛이 흔들리고 있다. 어느 것에도 작은 금빛 표가 붙어 있다.' : '배 속의 불빛은 모두 돌아갔다. 하지만 아직 금빛 표가 붙은 무언가를 끌어안고 있다.']], mural: () => F('mural') ? [['n', '위는 「티카・수라」. 빛이 옆으로. 아래는 「티카・노스타」. 빛이 다섯 뿔에게로.']] : [['n', '벽에 그림이 그려져 있는 듯하다. 어두워서 읽을 수 없다.']]
  };
  const twinChat = id => { if (F('twins')) return [[id, id === 'pam' ? rot('pam', ['쿠루라, 쿠루라! 빵과 신발, 맞바꾸기!', '꼬리도 바꾸고 싶은데, 없단 말이야!']) : rot('pom', ['이제 놀이로 목소리 안 바꾸기로 약속했잖아.', '카라 짱, 좋아. 또 데려와 줘.']), 'happy']]; Y.curio('twins'); return id === 'pam' ? [['pam', '(폼의 목소리로) 내가…… 아니, 내가 팜이야!', 'sad'], ['pam', '(폼의 목소리로) 목소리를 바꿔서 놀다가 돌아오지 못하게 됐어! 내 목소리가 아니면 주문이 안 걸린단 말이야!', 'pain']] : [['pom', '(팜의 목소리로) 내가 폼이야아…….', 'sad'], ['pom', '(팜의 목소리로) 한꺼번에 입에 넣으면 섞여 버리고……. 어딘가에 한 번 맡길 수 있으면 좋겠다아.', 'think']]; };
  // 仲間・先生との会話（いまの めあてに合わせて）
  const p0 = () => S().phase;
  const CHAT = {
    kara: () => !F('kara') ? [['n', '다섯 뿔의, 비치는 생물. 반짝이는 눈으로 이쪽을 가만히 올려다보고 있다.']] : F('karaStar') ? [['kara', rot('k2', ['베스펠? 응, 옛날엔 그렇게 불렸어. ……하지만 카라가 좋아. 노에가 준 이름이니까.', '하늘에서 말이야, 노에네 집 등대도 보였어.', '옆자리 아이는 말이야, 모래 냄새가 나는 섬에 있어.', '낮의 하늘도 꽤 괜찮아. 아무한테도 안 들키니까.', '「별」이라고 불리면, 간지러워.']), 'happy']] : [['n', rot('k1', ['카라가 반짝이는 눈으로 이쪽을 올려다보고 있다.', '카라가 빙글 한 바퀴 돌았다. 칭찬받고 싶은 모양이다.', '카라가 하늘을 올려다보며, 조금 쓸쓸한 얼굴을 지었다.', '카라의 몸은 비쳐서, 저편 풍경이 보인다.'])]],
    don: () => ({ gate0: [['don', '노에의 고향, 바다 냄새? ……구름 냄새? 좋겠다.', 'happy']], hall0: [['don', '수프, 세 그릇 먹었어. ……돌도 배는 고프니까.', 'happy']], lesson1: [['don', '내 머리의 꽃도 빛을 좋아해.', 'smile']], tower: [['don', rot('d1', ['화단의 꽃, 아직 추운가 봐. 빨리 따뜻해지면 좋겠다.', lv('noe', 'L') ? '노에, 빛나고 있어. ……반딧불이 같아.' : '통의 탑, 새까맣대. 램프가 걸어와 주면 좋을 텐데.']), 'smile']], heat: [['don', '부엌은 늘 따끈따끈해. 카라도 분명 좋아할 거야.', 'happy']], mud: [['don', F('donFree') ? '구해 줘서, 고마워.' : lv('don', 'W') >= 3 ? '괜찮아. ……아. 방금 조금 가라앉았어.' : '가벼워. ……조금만 더.', 'smile']], fest: !KM.has('riran') ? [['don', F('donFly') ? '아까, 날았어. ……아직 머리의 꽃이 둥실둥실해.' : rot('d5', ['한 번 날아 보고 싶다. ……아니야. 돌은 무거우니까.', '하늘 위에서 보면, 호수는 어떤 모양일까.']), 'relax']] : [['don', '코르네의 목소리, 좋아. 산 너머까지 닿을 것 같아. 내 목소리도 써도 돼.', 'happy']], gorge: !F('gorgeSeen') ? [['don', '카라, 혼자 울고 있지 않을까. ……가자.', 'sad']] : [['don', F('iceHeavy') ? '내 무게, 조금 들어 줄래?' : F('crossed') ? '문의 얼굴, 뭔가 말하고 싶어 하는 것 같아.' : rot('d2', ['골짜기 바닥, 안 보여. ……카라, 이 너머에 있구나.', '통나무, 딱 좋은 길이야. ……무거워 보여.', '호수가 얼면 걸을 수 있겠지. 폭포는 어떨까.', '바위라면, 무게도 온기도 들어 줄 거야.']), 'think']], ruin: [['don', F('mural') ? '돌려주자. 전부.' : rot('d6', ['저 아이, 쓸쓸한 눈이야. ……무엇을 찾고 있는 걸까.', '저 아이, 불빛을 좋아하는구나. ……이리 와, 할 수 있을까.']), 'think']], light: [['don', rot('d3', ['어디서 왔는지 모르는 빛. ……나, 어디선가 들은 것 같아.', '카라, 위를 보고 있어. 계속, 위를.']), 'think']], end: [['don', rot('d4', [F('peeked') ? '둥근 통의 하늘, 또 보고 싶네.' : '탑의 커다란 통, 들여다봤어? 카라의 자리, 보일까.', '내 머리의 꽃, 밤에도 피게 됐어. 별 덕분일까.', '다음 여행에도, 내가 앞에 설게.', '가끔, 또 날게 해 줘.']), 'happy']] })[p0()],
    corne: () => ({ gate0: [['corne', rot('c0', ['그 목도리, 비뚤어졌잖아. ……자, 고쳤어.', '석상 갈 선배한테 인사는 했어? 예의야, 예의.']), 'smile']], hall0: [['corne', '저 등불, 아무도 유래를 몰라. 신경 안 쓰여? 나는 신경 쓰여서 잠을 못 잤어.', 'think']], lesson1: [['corne', '빛의 출처를 보는 거야. 무엇이 빛나고 있는지, 말이지.', 'proud']], tower: [['corne', rot('c1', ['통의 탑? 나, 나는 안 가. 어두워서……가 아니라, 숙제가 있으니까!', '램프는 옮길 수 없어. 하지만 빛은 옮길 수 있지. ……어머, 너무 많이 가르쳤나.', '분수도 풍향계도 얼어붙은 채야. 누가 온기라는 말을 알지 않으려나.']), 'think']], heat: [['corne', '부엌은 뜨거워서 앞머리가 망가지거든. ……카라를 위해서라면 괜찮지만.', 'smile']], mud: [['corne', F('donFree') ? '정말이지…….' : '무게를 어딘가로 보내면 되잖아! 어디냐고? 모, 몰라. 어딘가겠지!', 'angry']], fest: [['corne', KM.has('riran') ? rot('c2', ['내 목소리, 하나라면 빌려줄게. 받을래?', '고양이 목소리도 훌륭한 목소리야.', '저 종, 금이 가서 울리지 않아. 목소리가 있다면 말이지.']) : F('festSeen') ? '……하아.' : '오, 오늘 밤 무대 같은 거 전혀 긴장 안 했어.', 'smile']], gorge: !F('gorgeSeen') ? [['corne', '무, 무섭지 않아. ……손, 잡아 줘도 되지만.', 'shy']] : [['corne', F('crossed') ? '무섭지 않아, 무섭지 않아……. 있잖아, 빨리 열자.' : rot('c3', ['다리가 없다면, 다른 뭔가를 다리로 만드는 수밖에 없어.', '「빼앗기」와 「건네기」는 늘 함께야. 빼앗긴 쪽을 보는 것도 방법이지.', '우리 셋이 뜨면……. 아, 아니야, 아무것도. 최후의 수단이야.', '폭포 소리가 대단하네. ……저것도 「목소리」일까.']), 'think']], ruin: [['corne', F('mural') ? rot('c6', ['노스타……. 수라와는 화살표 방향이 다르네.', '저 그림, 옮길 곳이 그려져 있지 않아. ……필요 없다는 뜻일까?']) : rot('c7', ['저 아이, 아까부터 불빛만 보고 있어. ……무엇에 끌리는 걸까.', '버섯 불빛을 쓸 수 있지 않을까. 가운데에 촛대도 있고…….']), 'think']], light: [['corne', rot('c4', ['금빛 표를 찾는 거야. 빌린 것에는 표가 붙어 있어.', '천 년 전부터 빛나고 있는 것……. 나, 입학식 날 밤에 신경 쓰여서 잠을 못 잔 적이 있어.']), 'think']], end: [['corne', rot('c5', ['도감에 덧붙여 썼어. 「가볍고 빛나는 것: 별」. 내 글씨로!', '다음 성악 시간에 별의 노래를 만들 거야. ……도와줘도 돼.', '연체 목록, 벌써 번호를 매겼어. 여든일곱 번까지 있어.']), 'proud']] })[p0()],
    balto: () => ({ hall0: [['balto', '수염 난 작은 새? 아아, 피코로구나. 집세는 받지 않네.', 'laugh']], lesson1: [['balto', '빛을 가진 것에서 원하는 것으로. 그뿐일세.', 'smile']], tower: [['balto', '램프는 옮길 수 없지. 자, 빛을 옮길 「그릇」은 무엇이 좋을까.', 'proud']] })[p0()] || [['balto', rot('b1', ['말이 늘면, 가 본 곳도 다르게 보이는 법이지.', '모르는 것은 나에게 묻지 말게. 사물에게 물어보게.', '석판의 셋째 규칙……. 내 선생님의 선생님도 몰랐네.', '세 가지 말을 나란히 놓아 보았나? 뭐, 나는 가르쳐 주지 않았지만.']), 'smile']],
    olga: () => ({ hall0: [['olga', '잘 먹고 잘 자는 것. 크게 키워서 돌려주기로 약속했으니까요.', 'smile']], light: [['olga', '목이 굳으면 위를 안 보게 되더라고. ……아니에요, 혼잣말.', 'think']], end: [['olga', rot('o3', ['등불 대신 촛불이면 충분해요. 아침이 오는 게 기다려지게 됐어요.', '목록 맨 위는 말이죠, 모래 섬 왕의 왕관. 밤에도 빛난다더군요. ……수상하네요.', '교장 설명을 드디어 할 수 있겠네요. 「불가사리가 아닙니다」.']), 'happy']] })[p0()] || [['olga', rot('o1', ['문의 나무 상자? ……아아, 도서실 책이에요. 돌려주는 걸 놓친 지 벌써 삼십 년. 호호호.', '금빛 표는 말이죠, 주인이 아직 돌려받지 못했다는 표시. 그래서 옮기려 해도 꿈쩍하지 않는 거예요.', '저 탑의 통은 무엇에 쓰는 걸까요. 역대 교장 중 아무도 모른다더군요.']), 'smile']],
    juju: () => [['juju', KM.lv('juju', 'H') < 2 ? '으으……졸려……. 불……불을 다오……' : rot('j1', ['옥수수는 뜨겁게 하면 할수록……아니, 아무것도 아니야.', '차가운 걸 만들고 싶을 때는? 온기를 「빼앗는」 거야. 얼음과자의 비전이지.', '화덕 불 전부 가져가지 마라. 점심이 설익어.', '수프 마시고 가. 여행은 배부터야!']), 'happy']],
    marta: () => [['marta', KM.F('lightsOut') && !KM.F('lightsBack') ? '불빛이 없으니 마을이 모르는 곳 같구나…….' : rot('m1', ['우리 집 빵은 달보다 둥글어!', F('twins') ? '쌍둥이 목소리가 돌아왔나 했더니, 이번엔 신발이 거꾸로야.' : '쌍둥이가 또 이상한 놀이를 해서 말이야. 목소리가 뒤바뀌었어.', '장식용 호박, 입 모양 좋지? 노래시켜 보고 싶구나.']), KM.F('lightsOut') && !KM.F('lightsBack') ? 'sad' : 'happy']],
    noe: () => [['noe', rot('n1', ['(마법 수첩을 보면, 익힌 말을 언제든 확인할 수 있어)', '(자기 자신에게도, 마법은 걸 수 있는 거구나)', '(다른 장소에서도, 시험해 보고 싶다)']), 'think']]
  };
  const SKY = {
    kara: () => [['kara', '뭘 빌려줄 거야? ……뭐든, 소중히 할게.', 'smile']], don: () => [['don', rot('s1', ['내 무게라면 잔뜩 있어. ……안 되려나.', '카라. 하늘에서 손 흔들어 줘.']), 'smile']], corne: () => [['corne', rot('s2', ['내 것도 빌려줘도 돼. 온기도, 목소리도. ……제대로 돌려줘야 해.', '우, 울지 않았어. 밤바람이 눈에 스민 것뿐이야.']), 'shy']],
    balto: () => [['balto', '빌려준다는 건. ……돌려주러 올 날을 기다릴 수 있다는 것이로군.', 'relax']], olga: () => [['olga', '「빌리면 돌려준다」. ……이렇게 다정한 규칙이었구나.', 'relax']], noe: () => [['noe', '(내 온기도, 누군가의 목소리도. ……카라가 하늘에서 외롭지 않을 것)', 'think']]
  };
  Y.tap = async id => {
    const d = KM.things[id]; KM.nowLook = id; let r = S().place === 'sky' && SKY[id] ? SKY[id]() : id === 'don' && lv('don', 'W') === 0 && lv('don', 'S') && !(KM.at('mud') && !F('donFree')) ? [['don', rot('df', ['우와. ……지금, 날고 있어.', '발이 허전허전해. ……기분 좋아.']), 'happy']] : TAP[id] ? TAP[id]() : CHAT[id] ? CHAT[id]() : null;
    if (r) { if (r[0] === 'shard') { KM.busy = true; await shard(r[1], r[2]); KM.busy = false; KM.ui.refresh(); return; } if (r[0] === 'peek') return peek(); KM.busy = true; await KM.ui.say(r); KM.busy = false; KM.ui.refresh(); return; }
    let l = d.look; if (typeof l === 'function') l = l(); if (Array.isArray(l)) { Y.curio(l[1]); l = l[0]; } if (d.creature && KM.baseLv(id, 'S') > 0) { const vo = KM.voiceOf(id); if (vo === null) l = `${KM.nm(id)}가 입을 열었다. ……목소리가 나오지 않는다.`; else if (vo !== id) l = `${KM.nm(id)}가 울었다. ……${KM.nm(vo)}의 목소리다.`; } if (l) { if (d.creature) KM.play.cry(id); KM.ui.bubble(id, l); ST.bump(id, .4); }
  };
  const peek = async () => {
    KM.busy = true; const star = F('starUp'); KM.ui.peek(true); const t0 = ST.t; ST.over = (c, t) => { const P = KM.pen, r = 300; c.save(); c.fillStyle = 'rgba(8,5,26,.97)'; c.beginPath(); c.rect(-200, 0, 1700, 720); c.arc(640, 330, r, 0, 7, true); c.fill('evenodd'); c.beginPath(); c.arc(640, 330, r, 0, 7); c.clip(); c.fillStyle = P.rg(c, 640, 330, 20, r, '#1d2060', '#0a0b2c'); c.fillRect(300, 0, 700, 720); if (star) { const col = KM.starCol(); P.glow(c, 600, 300, 230, col, .9); P.crest(c, 600, 300, 46 + Math.sin(t * 2.4) * 4, col, '#fff', 3); P.spark(c, 600, 300, 90 + Math.sin(t * 2.4) * 10, '#fff', .8); const rr = KM.rng(9); for (let i = 0; i < 46; i++) { const x = rr.r(350, 930), y = rr.r(40, 620); P.crest(c, x, y, rr.r(5, 10), null, 'rgba(170,180,240,.5)', 1.6); } } c.restore(); P.ell(c, 640, 330, r, r, null, '#d9a441', 14); P.ell(c, 640, 330, r + 9, r + 9, null, '#5d3b30', 5); };
    await W(600); if (star) await say(['noe', '보인다……! 카라의 자리야. 제대로 불이 켜져 있어.', 'happy'], ['kara', '집 지키는 불빛이야. 밤이 되면 돌아갈게.', 'happy'], ['n', '그리고 그 주변에. 빛 없는 작은 「빈자리」가 셀 수 없이 늘어서 있다.'], ['noe', '이게 전부, 돌아오기를 기다리고 있는 거구나…….', 'relax']); else await say(['noe', '……아무것도 없다. 새까만 하늘이 둥글게 보일 뿐.', 'think'], ['noe', '하지만 누군가 여기서 뭔가를 보고 있었던 거지.', 'smile']);
    if (star) set('peeked'); ST.over = null; KM.ui.peek(false); KM.busy = false; KM.ui.refresh();
  };

  // ================= 画面下の行動ボタン =================
  Y.action = () => {
    const pl = S().place; if (KM.busy) return null; if (KM.at('gate0') && pl === 'gate') return ['교문을 지난다', hall0]; if (KM.at('hall0') && pl === 'hall') return ['기숙사로 가서 잔다', lesson];
    if (pl === 'gorge' && F('crossed') && F('doorOpen')) return ['문 안으로', async () => { if (KM.at('gorge')) ph('ruin'); await go('ruin'); }]; if (pl === 'ruin' && KM.from('light')) return ['골짜기로 돌아간다', () => go('gorge')]; return null;
  };
  // ================= 町を おおう影（演出） =================
  Y.shadow = 0; const sh = { k: 0 }; KM.scenes.town.top = (c, t) => { sh.k += ((Y.shadow ? 1 : 0) - sh.k) * .03; if (sh.k > .02) { const P = KM.pen; P.at(c, 1400 - sh.k * 760, 470, 1.5, 0, () => { c.globalAlpha = Math.min(1, sh.k * 1.6); KM.chars.gui(c, { t, full: 1, lights: 18, look: -1, eat: true, L: 1 }); c.globalAlpha = 1; }); } };
  // できごとの間だけ現れる人たち
  const add = (sc, k, ids, spots) => { const w = KM.scenes[sc].who || (() => []), sn = KM.scenes[sc].spotsNow || (() => ({})); KM.scenes[sc].who = () => F(k) ? [...w(), ...ids] : w(); KM.scenes[sc].spotsNow = () => F(k) ? Object.assign({}, sn(), spots) : sn(); };
  add('tower', 'friendsHere', ['don', 'corne'], { corne: [1000, 612, .92, -1], don: [1130, 606, .92, -1] }); add('town', 'eldersHere', ['balto', 'olga'], { balto: [860, 640, .88, -1], olga: [980, 640, 1, -1], marta: null }); add('court', 'eldersHere', ['balto', 'olga'], { balto: [800, 606, .9, -1], olga: [930, 606, 1, -1], corne: [370, 616, .95], don: [230, 610, .95] });
})();
