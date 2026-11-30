const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');

function game(){
  let seed=71;
  const math=Object.create(Math);
  math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2**32);
  const context=vm.createContext({Math:math});
  for(const file of ['pep-vocabulary.js','engine.js']){
    vm.runInContext(readFileSync(join(__dirname,'..',file),'utf8'),context);
  }
  return context;
}

test('corrected meanings reach both translation directions in every shared exam book',()=>{
  const g=game();
  for(const [book,en,zh] of [
    ...['hs','cet4','cet6','toefl'].map(book=>[book,'affection','喜爱；爱意；关爱之情']),
    ['1b','skirt','半身裙'],
    ['cet6','sensible','明智的；合乎情理的'],
    ['hs','subscribe','订阅；定期付费；赞同（与 to 连用）']
  ]){
    const {words}=g.poolsFor({words:[book],phrases:[book]});
    const entry=words.find(([word])=>word===en);
    assert.equal(entry?.[1],zh,book+' '+en);
    for(const kind of [0,1]){
      const question=g.makeQuestion(entry,kind,words);
      assert.equal(question.prompt,kind===0?en:zh);
      assert.equal(question.answer,kind===0?zh:en);
      assert.equal(question.options.length,4);
      assert.ok(question.options.includes(question.answer));
    }
  }
});

test('corrected phrase meanings are used as cloze hints',()=>{
  const g=game();
  for(const [book,en,zh] of [
    ['8a','reach for','伸手去拿或够……'],
    ['9a','set foot on','踏上；登上'],
    ['cet4','meet a deadline','在规定的截止时间前完成']
  ]){
    const {phrases}=g.poolsFor({words:[book],phrases:[book]});
    const entry=phrases.find(([phrase])=>phrase===en);
    assert.equal(entry?.[1],zh,book+' '+en);
    const question=g.makeQuestion(entry,2,phrases);
    assert.equal(question.hint,zh+' · 选词补全短语');
    assert.equal(question.prompt.replace('____',question.answer),en);
  }
});

test('textbook glosses distinguish direction, context and specific meanings',()=>{
  const g=game();
  for(const [book,en,zh] of [
    ['5a','chess','国际象棋'],
    ['6a','into','进入……里面；到……里面'],
    ['8b','onto','到……上面（表示移动到某物表面）'],
    ['8b','inspiration','灵感；给人启发或鼓舞的人或事物'],
    ['9a','worldwide','世界范围的；在全世界']
  ]){
    const {words}=g.poolsFor({words:[book],phrases:[book]});
    const entry=words.find(([word])=>word===en);
    assert.equal(entry?.[1],zh,book+' '+en);
    assert.equal(g.makeQuestion(entry,1,words).prompt,zh);
  }
  const {phrases}=g.poolsFor({words:['8b'],phrases:['8b']});
  const entry=phrases.find(([phrase])=>phrase==='even though');
  assert.equal(g.makeQuestion(entry,2,phrases).hint,'尽管；虽然 · 选词补全短语');
});

test('a missed word waits three answered rounds across runs and action types',()=>{
  const g=game(), journal={}, pools=g.poolsFor({words:['7a'],phrases:['5a']});
  const word=pools.words[0][0];
  g.recordAnswer(journal,word,false,1,true);
  for(let round=1;round<=3;round++){
    assert.notEqual(g.ask(g.freshRun(),0,pools,journal,round).en,word);
    const phrase=g.ask(g.freshRun(),3,pools,journal,round);
    g.recordAnswer(journal,phrase.en,true,round+1,true);
  }
  const restored=JSON.parse(JSON.stringify(journal));
  assert.equal(g.ask(g.freshRun(),1,pools,restored,4).en,word);
  const another=g.poolsFor({words:['9a'],phrases:['5a']});
  assert.ok(!another.words.some(([en])=>en===word));
  assert.notEqual(g.ask(g.freshRun(),0,another,restored,4).en,word);
});

test('review successes extend spacing, a fresh miss resets it, and manual practice preserves battle counts',()=>{
  const g=game(), journal={robot:{right:4,wrong:1,needsReview:true}};
  g.recordAnswer(journal,'robot',true,5,false);
  assert.equal(journal.robot.reviewAfter,13);
  g.recordAnswer(journal,'robot',true,14,true);
  assert.equal(journal.robot.reviewAfter,32);
  g.recordAnswer(journal,'robot',true,33,true);
  assert.equal(journal.robot.reviewAfter,undefined);
  assert.equal(journal.robot.streak,3);
  g.recordAnswer(journal,'robot',false,34,true);
  assert.equal(journal.robot.streak,0);
  assert.equal(journal.robot.reviewAfter,37);
  assert.deepEqual([journal.robot.right,journal.robot.wrong],[6,2]);
});

test('under a stream of misses the smallest phrase book still introduces fresh items',()=>{
  const g=game(), journal={}, run=g.freshRun(), pools=g.poolsFor({words:['5a'],phrases:['5a']});
  for(let round=1;round<=24;round++){
    const {en}=g.ask(run,2,pools,journal,round-1);
    if(journal[en])assert.ok(round-journal[en].lastSeen>=4);
    g.recordAnswer(journal,en,false,round,true);
    run.asked.push(en);
  }
  assert.ok(Object.keys(journal).length>4);
});

test('legacy mistakes are revisited and familiar words remain possible but less frequent',()=>{
  const g=game(), run=g.freshRun();
  const pools={words:[['new','新'],['known','熟悉'],['miss','错过'],['other','其他']]};
  const journal={known:{right:5,wrong:0},miss:{right:0,wrong:2}};
  const ordinary=g.ask(run,0,pools,journal,7).en;
  assert.notEqual(ordinary,'miss');
  g.recordAnswer(journal,ordinary,true,8,true);
  assert.equal(g.ask(run,0,pools,journal,8).en,'miss');
  delete journal.miss;
  delete journal[ordinary];
  journal.known={right:5,wrong:0};
  const draws={new:0,known:0,miss:0,other:0};
  for(let i=0;i<1200;i++)draws[g.ask(run,0,pools,journal,7).en]++;
  assert.ok(draws.known>0&&draws.new>draws.known*4);
});

test('both phrase actions prefer items unseen in this run and the previous two phrase runs',()=>{
  const g=game(),pools=g.poolsFor({words:['7a'],phrases:['cet4']});
  let s=g.freshRun(),journal={},round=0;
  const encountered=new Set();
  for(let runIndex=0;runIndex<3;runIndex++){
    if(runIndex)s=g.freshRun(s);
    for(let i=0;i<30;i++){
      const q=g.ask(s,2+i%2,pools,journal,round);
      assert.ok(!encountered.has(q.en),q.en);
      encountered.add(q.en);
      // A cancelled prompt is seen too, but contributes no answer or review round.
      if(i%5)g.recordAnswer(journal,q.en,true,++round,true);
      s=g.restoreRun(JSON.parse(JSON.stringify(s)));
    }
  }
  const [oldest,middle,newest]=s.phraseHistory;
  s=g.freshRun(s);
  assert.deepEqual(Array.from(s.phraseHistory.slice(0,2)),[middle,newest]);
  const restricted={phrases:pools.phrases.filter(([en])=>[oldest[0],middle[0],newest[0]].includes(en))};
  assert.equal(g.ask(s,3,restricted,journal,round+10).en,oldest[0]);
});

test('a missed phrase is eligible after three intervening battles even across a restart and a change of action',()=>{
  const g=game(),pools=g.poolsFor({words:['7a'],phrases:['toefl']}),journal={};
  let s=g.freshRun();
  const missed=g.ask(s,2,pools,journal,0);
  g.recordAnswer(journal,missed.en,false,1,true);
  s=g.freshRun(s);
  for(let completed=1;completed<=3;completed++){
    assert.notEqual(g.ask(s,3,pools,journal,completed).en,missed.en);
    // Dismissing a prompt does not move the due date. Answer a word question instead.
    const word=g.ask(s,completed%2,pools,journal,completed);
    g.recordAnswer(journal,word.en,true,completed+1,true);
  }
  const review=g.ask(s,3,pools,journal,4);
  assert.equal(review.en,missed.en);
  g.recordAnswer(journal,review.en,true,5,true);
  assert.equal(journal[review.en].reviewAfter,13);
});

test('mastered phrases get less weight among equally old candidates and remain available',()=>{
  const g=game(),pools=g.poolsFor({words:['7a'],phrases:['5a']});
  const [unfamiliar,mastered]=pools.phrases;
  const journal={[mastered[0]]:{right:8,wrong:0,streak:8,lastSeen:10}};
  const pair={phrases:[unfamiliar,mastered]};
  let familiarDraws=0;
  for(let i=0;i<1000;i++){
    if(g.ask(g.freshRun(),2+i%2,pair,journal,80).en===mastered[0])familiarDraws++;
  }
  assert.ok(familiarDraws>0&&familiarDraws<200);
});

test('legacy runs seed phrase history from answered prompts and small pools stay playable',()=>{
  const g=game(),pools=g.poolsFor({words:['5a'],phrases:['5a']});
  const s=g.freshRun();delete s.phraseHistory;
  const previous=pools.phrases[0][0];s.asked=[previous];
  const restored=g.restoreRun(s);
  const seen=new Set([previous]);
  for(let i=1;i<pools.phrases.length;i++){
    const {en}=g.ask(restored,2+i%2,pools,{},0);
    assert.ok(!seen.has(en));seen.add(en);
  }
  assert.equal(seen.size,pools.phrases.length);
  const last=restored.phraseHistory[0].at(-1);
  assert.notEqual(g.ask(restored,3,pools,{},0).en,last);
});

test('all four question slots survive reload without redrawing or recording attempts',()=>{
  const g=game(),s=g.freshRun(),journal={};
  g.setRunBooks(s,{words:['7a'],phrases:['7a']});
  const q=[2,0,3,1].map(kind=>g.questionForTurn(s,kind,journal,0));
  const before=JSON.stringify(s);
  assert.equal(s.phraseHistory.at(-1).length,2);
  assert.equal(q[0].prompt.slice(q[0].blankIndex,q[0].blankIndex+4),'____');
  assert.equal(q[2].prompt,q[2].direction==='zh-en'?q[2].zh:q[2].en);
  const restored=g.restoreRun(JSON.parse(before));
  for(const original of q){
    assert.equal(original.options.length,4);
    assert.equal(JSON.stringify(g.questionForTurn(restored,original.kind,journal,0)),JSON.stringify(original));
  }
  assert.deepEqual(journal,{});
  assert.equal(JSON.stringify(restored),before);
  g.settle(restored,q[0],q[0].answer);
  assert.equal(restored.turnStudy,undefined);
  assert.equal(g.settle(restored,q[1],q[1].answer),undefined);
  assert.equal(restored.total,1);
  g.questionForTurn(restored,0,journal,1);
  g.enterEncounter(restored,2);
  assert.equal(restored.turnStudy,undefined);
});

test('book switches before drawing, while choosing and during recap respect the round boundary',()=>{
  const g=game(),book=id=>({words:[id],phrases:[id]});
  for(const drawFirst of [false,true]){
    const s=g.freshRun();g.setRunBooks(s,book('1a'));
    if(drawFirst)g.questionForTurn(s,0,{},0);
    g.setRunBooks(s,book('toefl'));
    const restored=g.restoreRun(JSON.parse(JSON.stringify(s)));
    for(let kind=0;kind<4;kind++){
      const q=g.questionForTurn(restored,kind,{},0);
      assert(g.poolsFor(book('1a'))[kind<2?'words':'phrases'].some(([en,zh])=>en===q.en&&zh===q.zh));
    }
    const q=restored.turnStudy.questions[0];g.settle(restored,q,q.answer);
    restored.recap={turn:1};
    assert.equal(g.questionForTurn(restored,1,{},1),null);
    if(drawFirst)g.setRunBooks(restored,book('cet6'));
    delete restored.recap;
    g.questionForTurn(restored,1,{},1);
    assert.equal(JSON.stringify(restored.turnStudy.books),JSON.stringify(book(drawFirst?'cet6':'toefl')));
  }
});

test('pre-cache battle, settled recap, pending loot and outstanding review keep their progress',()=>{
  const g=game(),s=g.freshRun(),journal={};
  delete s.phraseHistory;s.asked=['forest'];s.books={words:['7a'],phrases:['7a']};
  const en=g.poolsFor(s.books).words[0][0];
  g.recordAnswer(journal,en,false,1,true);
  const restored=g.restoreRun(JSON.parse(JSON.stringify(s)));
  assert.equal(restored.turnStudy,undefined);
  const q=g.questionForTurn(restored,0,journal,4);
  assert.equal(q.en,en);assert.equal(journal[en].wrong,1);
  restored.enemy=1;
  const sword=g.questionForTurn(restored,1,journal,4);g.settle(restored,sword,sword.answer);
  restored.recap={ok:true,turn:1};
  const loot=g.restoreRun(JSON.parse(JSON.stringify(restored)));
  assert.deepEqual(loot.recap,{ok:true,turn:1});
  assert.deepEqual([...loot.offers],[...restored.offers]);assert.equal(loot.picksLeft,1);
  assert.equal(g.questionForTurn(loot,0,journal,5),null);
  delete loot.recap;assert(g.claimRelic(loot,loot.offers[0]));
});
