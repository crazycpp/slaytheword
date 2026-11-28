const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=['pep-vocabulary.js','engine.js'].map(f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')).join('\n');
function game(){
  const g=vm.createContext({});vm.runInContext(source,g);return g;
}
function answer(g,s,kind,correct=true){
  return g.settle(s,{kind,en:'leaf',answer:'yes'},correct?'yes':'no');
}
test('all twelve catalog entries describe their actual base and upgraded combat amounts',()=>{
  const g=game(),rules=[
    // ID, base points, action, turn in the crown cycle, immediately previous combo
    ['buckle',3,2,3,'block'],['echo',2,1,3,'magic'],['dew',2,2,3,'heal'],
    ['ember',3,2,3,null],['moss',3,0,2,null],['prism',4,2,2,null],
    ['shell',3,0,4,null],['bell',3,3,3,'block'],['fang',2,1,2,null],
    ['plume',4,2,1,null],['coin',3,1,3,null],['seed',4,2,3,'heal']
  ];
  for(const [id,base,kind,turn,combo] of rules)for(const rank of [1,3]){
    const s=g.freshRun();g.enterEncounter(s,2);
    Object.assign(s,{turn,combo,hp:10,relics:[id],levels:{[id]:rank},guard:id==='prism'?7:0});
    const expected=base+rank-1;
    assert(g.relicText(id,rank).includes(' '+expected+' '),id);
    if(id==='coin')s.enemy=1;
    const before=s.enemy;
    const result=answer(g,s,kind);
    assert([...result.playerRelics,...result.blockRelics].includes(id),id);
    if(id==='coin')assert.equal(s.coins,12+expected);
    else if(id==='dew'||id==='moss')assert.equal(s.hp,10+expected);
    else if(id==='bell')assert.equal(s.hp,10+8+expected);
    else if(id==='shell')assert.equal(result.ward,8+expected);
    else assert.equal(before-s.enemy,s.power[kind]+expected,id);
  }
});
test('a changed config amount, trigger or action updates description, preview and resolution together',()=>{
  const g=game();
  const rule=vm.runInContext("relics.sample={name:'符石',style:'magic',kind:2,when:'afterBlock',effect:'damage',base:2,perLevel:2}",g);
  for(const base of [2,3]){
    rule.base=base;
    const s=g.freshRun();g.enterEncounter(s,2);s.relics=['sample'];s.combo='block';
    assert.equal(g.relicText('sample',1),'挡住伤害后的下一回合，魔法攻击命中时额外造成 '+base+' 点伤害。');
    assert.equal(g.attackEffect(s,1).damage,8);
    assert.equal(g.attackEffect(s,2).damage,7+base);
    const before=s.enemy;answer(g,s,2);assert.equal(before-s.enemy,7+base);
    assert.equal(g.attackEffect(s,2).damage,7);
    s.combo='block';s.levels.sample=3;assert.equal(g.attackEffect(s,2).damage,7+base+4);
    assert(g.relicText('sample',3).includes(' '+(base+4)+' '));
  }
  rule.kind=1;rule.when='charging';
  const s=g.freshRun();g.enterEncounter(s,2);s.turn=3;s.relics=['sample'];
  assert.match(g.relicText('sample',1),/敌人蓄力时，物理攻击/);
  assert.equal(g.attackEffect(s,2).damage,7);
  assert.equal(g.attackEffect(s,1).damage,11);
  const before=s.enemy;answer(g,s,1,false);assert.equal(s.enemy,before);
});
test('legacy ranks, held combo and pending candidates restore without storing rule copies',()=>{
  const g=game(),s=g.freshRun();s.relics=['buckle'];s.combo='block';delete s.levels;
  const copy=g.restoreRun(JSON.parse(JSON.stringify(s)));assert.equal(g.relicRank(copy,'buckle'),1);
  assert.equal(g.attackEffect(copy,2).damage,10);
  copy.phase='reward';copy.offers=['buckle','moss','echo'];copy.picksLeft=1;
  const pending=g.restoreRun(JSON.parse(JSON.stringify(copy)));
  assert.deepEqual(pending.offers,['buckle','moss','echo']);assert(g.claimRelic(pending,'buckle'));
  assert.equal(pending.levels.buckle,2);assert.deepEqual(pending.relics,['buckle']);
  assert.equal(g.attackEffect(pending,2).damage,11);
});
test('healing triggers respect actual missing health when several configured bonuses share a hit',()=>{
  const g=game(),s=g.freshRun();g.enterEncounter(s,2);
  vm.runInContext("relics.extra={...relics.dew,name:'露珠',base:3}",g);
  s.relics=['dew','extra'];s.combo='heal';s.hp=39;
  const effect=g.attackEffect(s,2);
  assert.deepEqual(Array.from(effect.recovery,b=>[b.id,b.points]),[['dew',1]]);
  assert.deepEqual(Array.from(answer(g,s,2).playerRelics),['dew']);assert.equal(s.hp,40);
  s.combo='heal';assert.equal(g.attackEffect(s,2).recovery.length,0);
});
