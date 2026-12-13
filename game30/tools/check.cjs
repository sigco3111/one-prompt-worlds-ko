'use strict';
// node game30/tools/check.cjs で実行。ブラウザ操作や攻略の方針比較とは別の機能検査。
const assert = require('node:assert/strict');
for (const file of ['geo', 'era', 'world', 'game']) require('../js/' + file);

const jp = new Reign();
const east = new Reign(null, jp);
const duplicate = g => new Reign(JSON.parse(JSON.stringify(g.s)));
const key = (g,i) => g.town(i).key;
const send = (g,i,j,n) => assert.ok(g.march(key(g,i), key(g,j), n));
const test = (name,run) => {
  try {
    run();
    console.log('合格　' + name);
  } catch (error) {
    console.error('失敗　' + name, error);
    process.exitCode = 1;
  }
};

for (const g of [jp,east]) {
  test('第' + g.s.chapter + '部の隣接関係、経路の連続性、通過禁止の城、地形の移動費', () => {
    const f = g.f;
    assert.equal(f.tiles.length, f.w*f.h);
    for (const t of f.tiles) {
      assert.equal(t, f.at(t.x, t.y));
      assert.ok(t.around.length <= 8 && t.around.length >= 3);
      for (const q of t.around) {
        assert.equal(Math.max(Math.abs(t.x-q.x), Math.abs(t.y-q.y)), 1);
        assert.ok(q.around.includes(t));
      }
    }
    // 全ての城から全ての他城への経路を実際の地形上で検査。
    for (const a of f.towns) for (const b of f.towns) {
      if (a===b) continue;
      let last = f.tiles[a.key];
      const r = f.path(a.key, b.key, g.routes('oda'));
      assert.equal(r.at(-1), b.key);
      for (const k of r) {
        const t = f.tiles[k];
        assert.ok(last.around.includes(t));
        if (k!==b.key) assert.equal(t.town, undefined);
        last = t;
      }
    }
    const cost = (type,road=false) => {
      const b = f.tiles.find(t => t.type===type && !!t.road===road && t.around.some(q =>
        f.dist(q,t)===1 && (!road || q.road)));
      const a = b.around.find(q => f.dist(q,b)===1 && (!road || q.road));
      return f.step(a,b);
    };
    assert.ok(cost('plain',true)<cost('plain'));
    assert.ok(cost('plain')<cost('forest') && cost('river')<cost('mountain'));
  });
}

test('適地の違い、建設タイル、二重建設禁止、収入・募兵への反映', () => {
  const g = duplicate(jp);
  assert.equal(g.sites(0,'port').length,0);
  for (const type of ['farm','market','barracks']) {
    const before = {...g.income(), n:g.draft(0).n};
    const sites = g.sites(0,type);
    const val = g.yieldAt(sites[0],type);
    assert.ok(val>g.yieldAt(sites.at(-1),type));
    assert.ok(sites.every(t => t.region===0 && !['sea','mountain'].includes(t.type)));
    assert.equal(g.build(0,type,key(g,0)),false);
    assert.ok(g.build(0,type,sites[0].key));
    assert.equal(g.s.plots[sites[0].key],type);
    assert.equal(g.build(0,type,sites[0].key),false);
    const k = {market:'gold',farm:'food',barracks:'n'}[type];
    assert.equal(({...g.income(), n:g.draft(0).n})[k],before[k]+val);
  }
  const before = g.strength(), added = g.draft(0).n;
  assert.ok(g.recruit(0));
  assert.equal(g.strength(),before+added);
  assert.equal(g.recruit(0),false);
  g.end();
  assert.ok(g.draft(0).ok);
});

test('複数軍団の分進、撤回、移動中の保存と復帰、城での合流', () => {
  const g = duplicate(jp), total = g.strength(), guard = g.s.g[1];
  send(g,0,1,60); send(g,2,1,35);
  assert.equal(g.troops().length,2);
  g.halt(g.troops()[1]);
  assert.equal(g.s.g[2],jp.s.g[2]);
  send(g,2,1,35);
  const a = g.troops()[0], path = [...a.route];
  g.end();
  assert.ok(path.includes(a.k));
  assert.notEqual(a.k, key(g,1));
  const restored = duplicate(g);
  for (let i=0;i<5;i++) {
    g.end(); restored.end();
    assert.deepEqual(g.s,restored.s);
  }
  assert.equal(g.troops().length,0);
  assert.equal(g.strength(),total);
  assert.equal(g.s.g[1],guard+95);
});

test('二軍が野外で合流し、布陣を月越しで維持', () => {
  const g = duplicate(jp);
  const target = g.f.path(key(g,0),key(g,1),g.routes('oda'))[5];
  assert.ok(g.march(key(g,0),target,55));
  assert.ok(g.march(key(g,1),target,40));
  for (let i=0;i<3;i++) g.end();
  assert.equal(g.troops().length,1);
  assert.equal(g.troops()[0].n,95);
  assert.equal(g.troops()[0].k,target);
  assert.equal(g.troops()[0].route.length,0);
});

test('敵の侵攻先の事前警告、城と施設の喪失および奪還', () => {
  // 侵攻を確実に発生させるため、姫路の守備を削り、毛利側に攻撃命令を設定。
  const g = duplicate(jp);
  g.s.g[1]=1;
  send(g,6,1,31);
  assert.equal(g.warnings(1).length,1);
  g.end();
  assert.ok(!g.own(1));
  assert.equal(g.s.stats.lost,1);
  assert.equal(g.count('farm','mori',1),1);
  send(g,0,1,110);
  for (let t=0;t<4 && !g.own(1);t++) g.end();
  assert.ok(g.own(1));
  assert.equal(g.count('farm','oda',1),1);
  assert.equal(g.s.stats.captured,1);
});

test('移動経路の隣に置いた部隊の自動迎撃と地形補正', () => {
  const g = duplicate(jp);
  g.s.g[1]=1;
  send(g,6,1,31);
  const route = g.troops('mori')[0].route;
  const guard = g.f.tiles[route[0]].around.find(t =>
    t.town==null && !route.includes(t.key) && t.type!=='sea');
  // 進軍命令の後に、城と経路以外のタイルへ守備隊を置く。
  g.s.armies.push({h:'oda',k:guard.key,n:50,id:g.s.next++,route:[],base:1});
  g.end();
  assert.ok(g.own(1));
  assert.equal(g.troops('mori').length,0);
  assert.ok(g.troops()[0].n<50);
  assert.equal(g.troops()[0].k,guard.key);
  const sample = type => g.f.tiles.find(t=>t.type===type && t.town==null);
  assert.ok(g.protection(sample('mountain'))>g.protection(sample('plain')));
});

test('統一時の国力・建物、航行、交易と同盟、敵の引き返し', () => {
  // 統一局面のみ再現。通常プレイの通し確認には含めない。
  const j = duplicate(jp);
  j.s.owners.fill('oda');
  j.check(); assert.equal(j.s.outcome,'united');
  const g = new Reign(null,j);
  assert.deepEqual(g.cash,j.cash);
  assert.equal(g.strength(),j.strength());
  assert.equal(g.s.legacy.plots,j.count());
  assert.equal(g.s.legacy.food,j.income().food);
  assert.equal(g.s.legacy.gold,j.income().gold);
  assert.ok(g.preview(key(g,0),key(g,1),100).route.some(k => g.f.tiles[k].type==='sea'));
  assert.ok(g.capacity()>0);
  const before = g.draft(0).n;
  g.cash.gold=900;
  assert.ok(g.open('joseon'));
  assert.ok(g.draft(0).n>before);
  assert.ok(!g.pact('joseon'));
  g.end();
  send(g,1,0,60);
  assert.ok(g.warnings(0).length);
  assert.ok(g.pact('joseon'));
  assert.equal(g.warnings(0).length,0);
  assert.equal(g.preview(key(g,0),key(g,1),100),null);
  assert.ok(g.goals().seats>=1);
  g.cancel('joseon');
  assert.ok(g.preview(key(g,0),key(g,1),100).enemy);
});

test('無操作の他国の開発と勢力変更、弱体化した日本への侵攻・敗北後の停止', () => {
  const idle = duplicate(east);
  for (let t=0;t<50;t++) idle.end();
  const st = idle.s.stats;
  assert.ok(st.aiBuilt>0 && st.aiOrders>0 && st.aiWar>0);
  const weak = duplicate(east);
  weak.s.g[0]=1;
  for (let t=0;t<30&&!weak.s.outcome;t++) weak.end();
  assert.ok(weak.s.stats.invaded>0);
  assert.equal(weak.s.outcome,'lost');
  const turn = weak.s.turn;
  weak.end();
  assert.equal(weak.s.turn,turn);
});

test('委任時の防衛募兵は危険のある城のみ。手動募兵と二重に支払わない', () => {
  const g = duplicate(east);
  g.s.autodef=true;
  g.end();
  assert.equal(g.s.stats.auto,0);
  g.s.g[0]=1;
  // 兵数を操作し、朝鮮側に出撃命令を与える。
  send(g,1,0,90);
  const manual = duplicate(g);
  assert.ok(manual.recruit(0));
  manual.end(); g.end();
  assert.equal(manual.s.stats.auto,0);
  assert.equal(g.s.stats.auto,1);
  assert.deepEqual(g.cash,manual.cash);
  assert.equal(g.s.g[0],manual.s.g[0]);
});

test('五都・海外拠点・日本保有の組み合わせと同盟成立による終幕', () => {
  const g = duplicate(east);
  // 北京、南京、漢城を含む七拠点と日本を保有する終盤を再現。
  for (const i of [1,2,3,4,5,6,7]) g.s.owners[i]='oda';
  g.check();
  assert.equal(g.s.outcome,'');
  g.cash.gold=1000;
  assert.ok(g.open('ryukyu'));
  g.s.turn++;
  const short = duplicate(g), noHome = duplicate(g);
  short.s.owners[4]='ming';
  noHome.s.owners[0]='ming';
  for (const trial of [g,short,noHome]) assert.ok(trial.pact('ryukyu'));
  assert.equal(g.s.outcome,'won');
  assert.equal(short.s.outcome,'');
  assert.equal(noHome.s.outcome,'');
});
