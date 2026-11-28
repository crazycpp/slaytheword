const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=['pep-vocabulary.js','engine.js'].map(f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')).join('\n');
const script=new vm.Script(source);
function game(seed=23){
  const math=Object.create(Math);
  math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  const g=vm.createContext({Math:math});script.runInContext(g);return g;
}
const ids=['buckle','moss','bell','shell','fang','coin','plume','prism','seed','echo','ember','dew'];
function reward(g,held=[],stage=1,picks=1){
  const s=g.freshRun();Object.assign(s,{stage,phase:'reward',relics:[...held],picksLeft:picks});
  g.dealRelics(s);return s;
}
test('opening hands cover all four combinations and rotate every direction among all positions',()=>{
  const g=game(),kinds=new Set(),positions=new Set();
  for(let i=0;i<100;i++){
    const s=reward(g,[],0);
    const sword=s.offers.find(id=>['fang','coin'].includes(id)),magic=s.offers.find(id=>['prism','plume'].includes(id));
    assert(sword&&magic&&s.offers.includes('buckle'));kinds.add(sword+magic);
    positions.add(s.offers.indexOf('buckle'));
  }
  assert.equal(kinds.size,4);assert.equal(positions.size,3);
  const s=g.freshRun();s.chapter=1;s.relics=['coin'];g.dealRelics(s);
  assert(s.offers.some(id=>g.relicPair(id,'coin')));assert(!s.offers.includes('coin'));
});
test('later hands contain an actionable pair and a fresh alternative across several build directions',()=>{
  const g=game();
  for(const [held,alternatives] of [
    [['buckle','shell'],['fang','coin','plume','prism','seed']],
    [['plume'],['fang','coin','buckle','shell','moss','bell']],
    [['prism'],['fang','coin','buckle','shell','moss','bell']],
    [['fang'],['buckle','shell','moss','bell','plume','prism','seed']],
    [['coin'],['buckle','shell','moss','bell','plume','prism','seed']]
  ]){
    for(let i=0;i<30;i++){
      const s=reward(g,held);
      assert(s.offers.some(id=>held.some(other=>g.relicPair(id,other))));
      assert(s.offers.some(id=>alternatives.includes(id)));
      assert(s.offers.every(id=>!held.includes(id)));
    }
  }
});
test('recent cards yield to equally suitable alternatives, but a unique pair can recur',()=>{
  const g=game();
  const s=g.freshRun();s.stage=1;s.relics=['plume'];
  s.offerHistory=[['ember','prism','dew'],['echo','fang','coin']];
  g.dealRelics(s);
  assert(s.offers.includes('echo')); // the only plume partner
  assert.equal(s.offers.filter(id=>['ember','prism','dew','fang','coin'].includes(id)).length,0);
  assert.equal(s.offerHistory.length,2);
});
test('elite second pick follows the first including upgrades, with stable tips after restoring',()=>{
  const g=game();
  for(const first of ids){
    const s=reward(g,[],1,2);s.offers=[first,...ids.filter(id=>id!==first).slice(0,2)];
    s.offerHistory=[[...s.offers]];
    assert(g.claimRelic(s,first,2));assert.equal(s.picksLeft,1);
    assert(s.offers.some(id=>g.relicPair(id,first)));
    for(const id of s.offers){
      const pair=g.relicPair(id,first);if(pair)assert.equal(g.rewardTip(s,id),pair[2]);
    }
    const copy=g.restoreRun(JSON.parse(JSON.stringify(s)));
    const before=JSON.stringify(copy);
    g.dealRelics(copy);assert.equal(JSON.stringify(copy),before);
    assert(!g.claimRelic(copy,copy.offers[0],2));assert.equal(JSON.stringify(copy),before);
    assert(g.claimRelic(copy,copy.offers[0],1));assert.equal(copy.phase,'route');
  }
  const s=reward(g,ids,1,2);const first=s.offers[0];
  assert(g.claimRelic(s,first,2));assert(s.offers.some(id=>g.relicPair(id,first)));
});
test('all remaining new relics appear before upgrades, full collections advance one rank per pick',()=>{
  const g=game();
  for(let n=0;n<=ids.length;n++){
    const owned=ids.slice(0,n),s=reward(g,owned);
    assert.equal(new Set(s.offers).size,3);
    assert.equal(s.offers.filter(id=>!owned.includes(id)).length,Math.min(3,12-n));
    const id=s.offers[0],was=g.relicRank(s,id);
    assert(g.claimRelic(s,id,1));assert(!g.claimRelic(s,id,1));assert.equal(g.relicRank(s,id),was+1);
  }
});
test('legacy pending hand survives even without history, and a stale elite click cannot claim an overlapping upgrade',()=>{
  const g=game(),s=reward(g,ids,1,2);
  delete s.offerHistory;s.offers=['bell','seed','dew'];
  const copy=g.restoreRun(JSON.parse(JSON.stringify(s)));
  g.dealRelics(copy);assert.deepEqual(copy.offers,['bell','seed','dew']);assert.equal(copy.offerHistory,undefined);
  assert(g.claimRelic(copy,'bell',2));
  assert.equal(copy.offerHistory.length,1);
  const staleId=copy.offers[0],rank=g.relicRank(copy,staleId);
  assert(!g.claimRelic(copy,staleId,2));assert.equal(g.relicRank(copy,staleId),rank);
  assert(g.claimRelic(copy,staleId,1));assert.equal(g.relicRank(copy,staleId),rank+1);
});
