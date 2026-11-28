const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const game=vm.createContext({});
for(const f of ['pep-vocabulary.js','engine.js'])vm.runInContext(readFileSync(join(__dirname,'..',f),'utf8'),game);
function answer(s,kind,correct=true){return game.settle(s,{kind,answer:'yes',en:'leaf'},correct?'yes':'no');}

test('the crown follows its preview on mistakes, respects guard and cannot act after defeat',()=>{
  const s=game.freshRun();game.enterEncounter(s,2);
  assert.equal(game.currentMove(s).name,'藤甲合拢');answer(s,1,false);assert.equal(s.guard,7);
  assert.equal(game.attackEffect(s,1).damage,1);assert.equal(game.attackEffect(s,2).damage,7);
  answer(s,0);assert.equal(s.hp,40);assert.equal(game.currentMove(s).type,'charge');
  assert.match(game.currentMove(s).detail,/12/);answer(s,3,false);assert.equal(s.hp,40);
  answer(s,1,false);assert.equal(s.hp,28);assert.equal(game.currentMove(s).name,'藤甲合拢');
  s.enemy=1;answer(s,1);assert.equal(s.phase,'checkpoint');assert.equal(s.guard,0);
});

test('relic chains, turns that break them, armor penetration and health caps',()=>{
  const s=game.freshRun();game.enterEncounter(s,2);
  s.relics=['buckle','echo','moss','dew','ember','prism'];s.hp=17;
  answer(s,3);assert.equal(s.combo,'heal');assert.equal(game.attackEffect(s,2).damage,11);
  const hit=answer(s,2);assert.equal(hit.afterPlayer.hp,27);assert.equal(s.combo,'magic');
  assert.equal(game.attackEffect(s,1).damage,13); // echo + ember against charge
  answer(s,1,false);assert.equal(s.combo,null);
  answer(s,0);assert.equal(s.hp,18); // 19 - (12 - 8) + 3
  assert.equal(game.attackEffect(s,1).damage,11);
  answer(s,0);assert.equal(s.combo,null); // defending against a shield primes nothing
  s.hp=s.max;answer(s,3);assert.equal(s.combo,null);
});

test('an existing five-stop save can finish either route with its original rewards',()=>{
  for(const route of ['thorn','creek']){
    let s=game.freshRun();delete s.itinerary[0].layout;delete s.trail;s.enemy=1;answer(s,1);
    const picks=new Set(s.offers);assert.equal(picks.size,3);
    s=game.restoreRun(JSON.parse(JSON.stringify(s)));assert.deepEqual(new Set(s.offers),picks);
    const first=s.offers[0];assert.ok(game.claimRelic(s,first));assert.ok(!game.claimRelic(s,first));
    assert.equal(s.phase,'fork');assert.equal(s.coins,12);
    const stock=game.wares(s)[2].id;
    assert.ok(game.visit(s,'shop'));assert.ok(game.purchase(s,stock));assert.ok(!game.purchase(s,stock));
    assert.ok(game.leaveStop(s,'leave'));assert.equal(s.phase,'route');assert.ok(!game.chooseRoute(s,'crown'));assert.ok(game.chooseRoute(s,route));
    assert.ok(!game.chooseRoute(s,route));s.hp=26;s.enemy=1;answer(s,1);
    assert.equal(s.hp,route==='creek'?32:26);
    while(s.phase==='reward'){
      assert.equal(new Set(s.offers).size,3);assert.ok(s.offers.every(id=>!s.relics.includes(id)));
      game.claimRelic(s,s.offers[0]);
    }
    assert.equal(s.phase,'camp');assert.ok(game.camp(s,'rest'));assert.equal(s.stage,2);
    assert.equal(s.relics.length,new Set([first,stock]).size+(route==='creek'?1:2));
    assert.equal(s.enemy,52);assert.equal(s.combo,null);
  }
});

test('older saves retain hero upgrades, learning-independent run progress and the middle encounter',()=>{
  const old={...game.freshRun(),stage:1,hp:15,power:[8,11,7,8],total:14,offers:[0,1]};
  delete old.itinerary;delete old.relics;const s=game.restoreRun(old);
  assert.equal(game.foe(s).name,'晶石水獭');assert.equal(s.offers,undefined);
  assert.deepEqual([s.hp,s.power[1],s.total],[15,11,14]);
});

test('tides expose physical weakness, the owl previews two moves, only the third boss ends the expedition',()=>{
  const s=game.freshRun();s.phase='checkpoint';s.hp=10;
  assert.ok(game.nextChapter(s));assert.equal(s.hp,22);assert.equal(s.chapter,1);
  game.enterEncounter(s,2);s.turn=3;
  assert.equal(game.currentMove(s).type,'expose');assert.equal(game.attackEffect(s,1).damage,12);
  s.enemy=1;answer(s,1);assert.equal(s.phase,'checkpoint');assert.ok(game.nextChapter(s));
  game.enterEncounter(s,2);assert.match(game.currentMove(s).detail,/月刃掠影/);
  s.enemy=1;answer(s,1);assert.equal(s.phase,'won');assert.ok(!game.nextChapter(s));
});
test('event gold, purchases, camp boosts and repeated relic rewards settle only once',()=>{
  const s=game.freshRun();delete s.itinerary;s.phase='fork';assert.ok(game.visit(s,'event'));
  assert.ok(game.leaveStop(s,'cache'));assert.ok(s.coins>=6&&s.coins<=11);assert.ok(!game.leaveStop(s,'cache'));
  game.improveRelic(s,'buckle');s.phase='camp';assert.ok(game.camp(s,'buckle'));assert.ok(!game.camp(s,'buckle'));
  s.combo='block';assert.equal(game.attackEffect(s,1).damage,12);
  for(const id of vm.runInContext('Object.keys(relics)',game).filter(id=>id!=='buckle'))game.improveRelic(s,id);
  game.dealRelics(s);assert.equal(new Set(s.offers).size,3);
  const id=s.offers[0],level=game.relicRank(s,id);s.phase='reward';s.picksLeft=1;
  assert.ok(game.claimRelic(s,id));assert.equal(game.relicRank(s,id),level+1);
});

test('new relics share preview and settlement, respect missed answers and scale with upgrades',()=>{
  const s=game.freshRun();for(const id of ['shell','bell','fang','plume','coin','seed']){
    game.improveRelic(s,id);game.improveRelic(s,id);
  }
  assert.equal(game.attackEffect(s,1).damage,11);
  assert.equal(game.attackEffect(s,2).damage,12);
  s.chapter=1;game.enterEncounter(s,0);s.hp=15;
  assert.equal(game.supportEffect(s,0).points,12);
  assert.equal(answer(s,0).ward,12);
  assert.equal(game.supportEffect(s,3).points,12);
  assert.equal(answer(s,3).afterPlayer.hp,27);
  assert.equal(game.attackEffect(s,2).damage,12);
  const before=s.enemy;answer(s,2,false);assert.equal(s.enemy,before);
  assert.equal(game.attackEffect(s,2).damage,7);
  s.enemy=1;answer(s,1,false);assert.equal(s.coins,0);
  answer(s,1);assert.equal(s.coins,16);
});

test('route intel and shelves persist, workshop trades settle once',()=>{
  const s=game.freshRun();
  for(const [i,plan] of s.itinerary.entries()){
    plan.layout='market';
    s.chapter=i;const copy=game.restoreRun(JSON.parse(JSON.stringify(s)));
    assert.equal(new Set(plan.stock).size,2);
    assert.deepEqual(game.wares(s),game.wares(copy));
    for(const id of ['creek','thorn']){
      copy.phase='route';copy.trail=['start'];assert.ok(game.chooseRoute(copy,id));
      assert.equal(game.encounterId(copy),plan[id]);assert.equal(copy.enemy,game.foe(copy).hp);
    }
  }
  s.chapter=0;s.itinerary[0].layout='shortcut';s.itinerary[0].event='林中磨石';s.phase='route';s.coins=5;
  game.improveRelic(s,'bell');game.visit(s,'event');
  assert.ok(!game.leaveStop(s,'bell'));assert.ok(!game.leaveStop(s,'cache'));
  s.coins=6;assert.ok(game.leaveStop(s,'bell'));assert.equal(s.coins,0);
  assert.equal(game.relicRank(s,'bell'),2);assert.ok(!game.leaveStop(s,'scrap'));
});

test('every generated branch reaches the boss with its purchases, rewards and trail intact',()=>{
  const start=game.freshRun(),limits=[];
  assert.equal(new Set(start.itinerary.map(c=>c.layout)).size,3);
  for(let chapter=0;chapter<3;chapter++){
    const battles=[];
    function explore(s,count){
      const {available}=game.routeProgress(s);
      assert.ok(available.length);
      assert.ok(!game.chooseRoute(s,'boss'));assert.ok(!game.visit(s,'start'));
      for(const id of available){
        const copy=game.restoreRun(JSON.parse(JSON.stringify(s)));
        const fight=['creek','thorn'].includes(id);
        assert.ok(fight?game.chooseRoute(copy,id):game.visit(copy,id));
        assert.deepEqual(Array.from(copy.trail),[...s.trail,id]);
        assert.ok(!game.chooseRoute(copy,id)&&!game.visit(copy,id));
        if(id==='camp'){
          assert.ok(game.camp(copy,'rest'));assert.equal(copy.trail.at(-1),'boss');
          assert.equal(game.nodeNumber(copy),new Set(copy.trail).size);
          copy.enemy=1;answer(copy,2);
          assert.equal(copy.phase,chapter===2?'won':'checkpoint');
          if(chapter<2){assert.ok(game.nextChapter(copy));assert.deepEqual(Array.from(copy.trail),['start']);}
          battles.push(count+1);continue;
        }
        if(fight){
          copy.enemy=1;answer(copy,2);assert.equal(copy.picksLeft,id==='thorn'?2:1);
          while(copy.phase==='reward')assert.ok(game.claimRelic(copy,copy.offers[0]));
        }else if(id==='shop'){
          copy.hp=10;assert.ok(game.purchase(copy,'potion'));assert.equal(copy.hp,20);
          assert.ok(!game.purchase(copy,'potion'));assert.ok(game.leaveStop(copy,'leave'));
        }else assert.ok(game.leaveStop(copy,'scrap')||game.leaveStop(copy,'cache'));
        explore(copy,count+Number(fight));
      }
    }
    const s=game.restoreRun(JSON.parse(JSON.stringify(start)));s.chapter=chapter;s.enemy=1;answer(s,2);
    game.claimRelic(s,s.offers[0]);explore(s,1);
    limits.push([Math.min(...battles),Math.max(...battles)]);
  }
  assert.deepEqual([0,1].map(i=>limits.reduce((sum,n)=>sum+n[i],0)),[8,10]);
});

test('relic feedback follows the actor and reports only effects that resolve',()=>{
  const s=game.freshRun();
  s.relics=['buckle','echo','moss','fang','coin'];s.hp=17;
  const block=answer(s,0);
  assert.deepEqual(Array.from(block.playerRelics),[]);
  assert.deepEqual(Array.from(block.blockRelics),['moss']);
  assert.equal(s.combo,'block');
  const hit=answer(s,2);assert.deepEqual(Array.from(hit.playerRelics),['buckle']);
  s.enemy=1;
  const finisher=answer(s,1);
  assert.deepEqual(Array.from(finisher.playerRelics),['echo','fang','coin']);
  assert.deepEqual(Array.from(finisher.blockRelics),[]);
  const miss=game.freshRun();miss.relics=['echo','buckle','coin'];miss.combo='block';
  assert.deepEqual(Array.from(answer(miss,1,false).playerRelics),[]);
  const guard=game.freshRun();guard.combo='magic';guard.relics=['echo'];guard.guard=50;
  assert.deepEqual(Array.from(answer(guard,1).playerRelics),[]);
});

function thornBattle(){
  const s=game.freshRun();
  s.itinerary[0].thorn='thorn';s.route='thorn';game.enterEncounter(s,1);
  return s;
}
test('blocking part of the charge grants one saved counter that stacks with shield buckle',()=>{
  for(const buckle of [false,true]){
    const s=thornBattle();if(buckle)s.relics.push('buckle');
    assert.match(game.currentMove(s).detail,/下回合冲锋/);answer(s,1);
    assert.match(game.currentMove(s).detail,/冲锋 11 · 举盾可使它失衡/);
    const block=answer(s,0);assert.equal(s.hp,37);assert.match(block.enemy,/挡住 8 点，受到 3 点伤害/);
    const resumed=game.restoreRun(JSON.parse(JSON.stringify(s)));
    assert.equal(resumed.staggered,true);
    assert.equal(game.currentMove(resumed).type,'guard');
    const effect=game.attackEffect(resumed,1);assert.equal(effect.damage,buckle?15:12);
    assert.equal(effect.sources.join(' · '),buckle?'失衡 +4 · 荆棘盾扣 +3':'失衡 +4');
    const before=resumed.enemy,hit=answer(resumed,1);
    assert.equal(before-resumed.enemy,effect.damage);
    assert(hit.player.includes(effect.sources.join(' · ')));
    assert.equal(resumed.staggered,undefined);assert.equal(game.currentMove(resumed).name,'侧身扫击');
  }
});

test('only submitted actions spend stagger, including a missed sword or a heal',()=>{
  for(const [kind,ok] of [[0,true],[1,false],[2,true],[3,true]]){
    const s=thornBattle();answer(s,3);answer(s,0);
    const q=game.questionForTurn(s,1,{},2);
    game.questionForTurn(s,kind,{},2);
    assert.equal(game.questionForTurn(s,1,{},2),q);
    assert.equal(s.staggered,true);answer(s,kind,ok);
    assert.equal(s.staggered,undefined);assert.equal(game.attackEffect(s,1).sources.length,0);
  }
});

test('a failed defense, early kill, new encounter or lookalike cannot carry the boar counter',()=>{
  const s=thornBattle();answer(s,3);answer(s,0,false);assert.equal(s.hp,29);assert.equal(s.staggered,undefined);
  const kill=thornBattle();answer(kill,1);kill.enemy=4;answer(kill,1);
  assert.equal(kill.hp,40);assert.equal(kill.phase,'reward');assert.equal(kill.staggered,undefined);
  const next=thornBattle();answer(next,1);answer(next,0);game.enterEncounter(next,2);assert.equal(next.staggered,undefined);
  const similar=thornBattle();similar.chapter=1;similar.itinerary[1].thorn='briar';game.enterEncounter(similar,1);
  for(let i=0;i<4;i++){answer(similar,0);assert.equal(similar.staggered,undefined);}
});

function crownBattle(turn,relics=[]){
  const s=game.freshRun();game.enterEncounter(s,2);s.turn=turn;s.relics=relics;return s;
}
test('crown uses actual hit damage: seven stays intact, eight fractures, lethal wins immediately',()=>{
  for(const [kind,power,expected] of [[2,7,false],[1,8,true],[2,8,true],[1,9,true]]){
    const s=crownBattle(3);s.power[kind]=power;
    const preview=game.attackEffect(s,kind);
    assert.equal(preview.breaksCrown,expected);
    const hit=answer(s,kind);assert.equal(s.enemy,52-preview.damage);
    assert.equal(hit.breaksCrown,expected);assert.equal(game.currentMove(s).power,expected?8:12);
    assert.match(hit.enemy,expected?/12 → 8/:/完整.*12/);
  }
  for(const turn of [3,4]){
    const s=crownBattle(turn);s.enemy=7;s.hp=2;
    const preview=game.attackEffect(s,1);assert(preview.lethal);assert(!preview.breaksCrown);
    answer(s,1);assert.equal(s.phase,'checkpoint');assert.equal(s.hp,2);assert(!s.crownCracked);
  }
});
test('the attack bonuses for buckle, prism, plume, ember, echo and seed use their actual windows',()=>{
  const guard=crownBattle(2,['buckle']);answer(guard,0);
  assert.equal(game.attackEffect(guard,1).damage,11);
  assert.equal(game.attackEffect(guard,2).damage,10);assert(answer(guard,2).breaksCrown);
  const missed=crownBattle(2,['buckle']);answer(missed,0,false);
  assert.equal(game.attackEffect(missed,2).damage,7);
  const magic=crownBattle(1,['prism','plume']);assert.equal(game.attackEffect(magic,2).damage,11);
  answer(magic,2);assert.equal(magic.guard,7);assert.equal(game.attackEffect(magic,2).damage,11);
  answer(magic,2);assert.equal(magic.guard,0);assert.equal(game.attackEffect(magic,2).damage,7);
  assert(answer(magic,1).breaksCrown);
  const stack=crownBattle(3,['echo','ember']);stack.combo='physical';
  assert.equal(game.attackEffect(stack,2).damage,12);assert(answer(stack,2).breaksCrown);
  const seed=crownBattle(2,['seed']);seed.hp=20;answer(seed,3);
  assert.equal(game.attackEffect(seed,2).damage,11);assert(answer(seed,2).breaksCrown);
});
test('starfall damage and actual ward match the preview including shell, buckle and post-hit moss',()=>{
  for(const cracked of [false,true])for(const shell of [false,true]){
    const s=crownBattle(4,shell?['buckle','shell']:['buckle']);s.crownCracked=cracked;
    const move=game.currentMove(s),ward=game.supportEffect(s,0).points;
    const hit=game.incomingHit(move.power,ward);
    assert.equal(hit.damage,cracked?0:shell?1:4);
    const result=answer(s,0);assert.deepEqual(result.hit,hit);
    assert.equal(s.hp,40-hit.damage);assert.equal(s.combo,'block');assert(!s.crownCracked);
    assert.equal(game.currentMove(s).name,'藤甲合拢');
  }
  const moss=crownBattle(4,['moss']);moss.hp=10;
  const result=answer(moss,0);assert.equal(result.hit.damage,4);assert.equal(moss.hp,9);
  assert.match(result.enemy,/受到 4 点伤害。护符回复 3/);
});
test('restored charge recap and cached starfall questions preserve the crack; later cycles start intact',()=>{
  let s=crownBattle(3);answer(s,1);s.recap={turn:3,ok:true};
  const restore=s=>game.restoreRun(JSON.parse(JSON.stringify(s)));
  s=restore(s);assert.equal(game.currentMove(s).power,8);delete s.recap;
  game.questionForTurn(s,2,{},s.total);s=restore(s);
  assert.equal(game.currentMove(s).power,8);const oldHp=s.hp;
  answer(s,0,false);assert.equal(s.hp,oldHp-8);assert(!s.crownCracked);
  answer(s,0);answer(s,0);
  assert.equal(game.currentMove(s).breakAt,8);answer(s,2);
  assert.equal(game.currentMove(s).power,12);
  s.crownCracked=true;game.enterEncounter(s,2);assert(!s.crownCracked);
  const legacy=restore(crownBattle(4));assert.equal(game.currentMove(legacy).power,12);
});
test('a missed qualifying attack, a heal or a shield during charge all leave the full starfall',()=>{
  for(const [kind,correct] of [[1,false],[3,true],[0,true]]){
    const s=crownBattle(3);s.hp=5;
    assert(!answer(s,kind,correct).breaksCrown);
    assert.equal(game.currentMove(s).power,12);answer(s,0);
    assert.equal(s.hp,kind===3?9:1);
  }
});
