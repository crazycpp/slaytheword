// Use the isolated fixture server from boar-preview.py. All moves and claims use the game UI.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=process.env.BOAR_PREVIEW_URL||'http://127.0.0.1:64921/';
const errors=[];
const tap=(p,selector)=>p.locator(selector).first().tap();
const read=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('wordquest1-run')));
const mobile={viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'};
async function openPage(browser,options){
  const ctx=await browser.newContext({...mobile,...options});
  await ctx.addInitScript(()=>{
    let seed=41;
    Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2**32);
  });
  const p=await ctx.newPage();p.setDefaultTimeout(8000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  await p.goto(url);return p;
}
async function play(p,kind){
  await tap(p,'[data-action="'+kind+'"]');
  const i=await p.evaluate(()=>question.options.indexOf(question.answer));
  await tap(p,'[data-choice="'+i+'"]');await tap(p,'#advance');
}
async function win(p){
  for(let i=0;i<12&&(await read(p)).phase==='battle';i++){
    await play(p,await p.evaluate(()=>attackEffect(run,2).damage>attackEffect(run,1).damage?2:1));
  }
  assert.equal((await read(p)).phase,'reward');
}
async function cards(p){
  await p.locator('.loot-card:enabled').first().waitFor();
  return p.locator('.loot-card').evaluateAll(nodes=>nodes.map(b=>({
    id:b.dataset.relic,name:b.querySelector('b').textContent,tip:b.querySelector('.loot-tip').textContent
  })));
}
async function checkFit(p){
  const fits=await p.locator('.loot-card').evaluateAll(nodes=>nodes.map(node=>{
    const card=node.getBoundingClientRect();
    const text=node.querySelector('.loot-tip').getBoundingClientRect();
    return card.width>=44&&card.height>=44&&card.x>=0&&card.right<=innerWidth&&card.bottom<=innerHeight&&
      text.left>=card.left&&text.right<=card.right&&text.bottom<=card.bottom&&node.scrollWidth<=node.clientWidth+1;
  }));
  assert.deepEqual(fits,[true,true,true]);
}
async function branch(browser,snapshot,opening,style){
  const p=await openPage(browser,{storageState:snapshot});
  await tap(p,'#continueGame');await tap(p,'[data-relic="'+opening+'"]');
  await tap(p,'[data-point="thorn"]');await tap(p,'[data-path="thorn"]');
  if(style==='guard'){
    await play(p,1);await play(p,0);
    assert.match(await p.locator('#intent').innerText(),/失衡/);
    assert.match(await p.locator('[data-action="1"]').innerText(),/预计伤害 15[\s\S]*失衡 \+4 · 荆棘盾扣 \+3/);
    const hp=(await read(p)).enemy;await play(p,1);assert.equal((await read(p)).enemy,hp-15);
  }
  await win(p);
  const hand=await cards(p);
  const pair=await p.evaluate(first=>run.offers.find(id=>relicPair(id,first)),opening);
  assert(pair);
  const other=await p.evaluate(style=>run.offers.find(id=>Object.entries(relicStyles).some(([key,group])=>key!==style&&key!=='mixed'&&group.includes(id))),style);
  assert(other);await checkFit(p);
  console.log(JSON.stringify({style,held:opening,hand}));
  if(style==='guard'){
    await p.setViewportSize({width:320,height:700});await checkFit(p);
    const first=p.locator('[data-relic="'+pair+'"]'),box=await first.boundingBox();
    const x=box.x+box.width/2,y=box.y+box.height/2;
    await p.touchscreen.tap(x,y);await p.touchscreen.tap(x,y);
    assert.equal((await read(p)).picksLeft,1);
    const next=await cards(p);
    assert(await p.evaluate(()=>run.offers.some(id=>relicPair(id,run.offerFocus)&&rewardTip(run,id)===relicPair(id,run.offerFocus)[2])));
    const history=(await read(p)).offerHistory;
    await checkFit(p);await tap(p,'dialog .close');await tap(p,'#route');await tap(p,'dialog .close');
    await tap(p,'#home');await tap(p,'#continueGame');assert.deepEqual(await cards(p),next);
    await p.reload();await tap(p,'#continueGame');assert.deepEqual(await cards(p),next);
    assert.deepEqual((await read(p)).offerHistory,history);
    await tap(p,'[data-relic="'+next[0].id+'"]');assert.equal((await read(p)).relics.length,3);
    await tap(p,'[data-point="camp"]');await tap(p,'[data-stop="visit"][data-value="camp"]');
    assert.equal((await read(p)).phase,'camp');
  }else{
    // The elite claim is already durable during the non-reduced-motion pulse.
    await p.emulateMedia({reducedMotion:'no-preference'});
    await tap(p,'[data-relic="'+pair+'"]');
    const pending=await read(p);assert.equal(pending.picksLeft,1);
    await p.reload();await tap(p,'#continueGame');
    assert.deepEqual((await cards(p)).map(c=>c.id),pending.offers);
  }
  await p.context().close();
}
async function verifyUpgradeCards(browser,snapshot){
  const fixture=structuredClone(snapshot);
  const slot=fixture.origins[0].localStorage.find(item=>item.name==='wordquest1-run');
  const state=JSON.parse(slot.value);
  state.relics=['buckle','moss','shell','bell','fang','coin','prism','plume','seed','echo','ember','dew'];
  state.levels=Object.fromEntries(state.relics.map(id=>[id,2]));
  // A legacy pending hand has no history. Its offer IDs must carry over in order.
  state.offers=['buckle','coin','seed'];delete state.offerHistory;
  slot.value=JSON.stringify(state);
  const p=await openPage(browser,{storageState:fixture,viewport:{width:320,height:700}});
  await tap(p,'#continueGame');
  const hand=await cards(p);assert.deepEqual(hand.map(c=>c.id),state.offers);
  for(const [i,amount] of ['5 点伤害','5 枚金币','6 点伤害'].entries()){
    const card=p.locator('.loot-card').nth(i);
    assert.match(await card.innerText(),/Lv\.3/);assert((await card.innerText()).includes(amount));
  }
  await checkFit(p);await tap(p,'[data-relic="seed"]');
  const upgraded=await read(p);assert.equal(upgraded.levels.seed,3);assert.equal(upgraded.relics.length,12);
  await p.context().close();
}
async function verifyConfiguredRelic(browser){
  const p=await openPage(browser);
  const sample={name:'试验符石',icon:'wand',style:'guard',opening:true,tip:'挡住一击，接魔法',
    when:'afterBlock',kind:2,effect:'damage',base:2};
  // Change only the catalog served to this isolated page, including on reload.
  await p.route('**/engine.js',async route=>{
    const response=await route.fetch();
    const source=await response.text();
    assert(source.includes('const relics={'));
    await route.fulfill({response,body:source.replace('const relics={','const relics={sample:'+JSON.stringify(sample)+',')});
  });
  await p.addInitScript(()=>{Math.random=()=>0.6;});
  await p.reload();await tap(p,'#newGame');await tap(p,'#depart');await win(p);
  const card=p.locator('[data-relic="sample"]');
  assert.match(await card.innerText(),/挡住伤害后的下一回合，魔法攻击命中时额外造成 2 点伤害/);
  await card.tap();await tap(p,'[data-point="thorn"]');await tap(p,'[data-path="thorn"]');
  await play(p,1);await play(p,0);
  await p.reload();await tap(p,'#continueGame');
  assert.match(await p.locator('[data-action="2"]').innerText(),/穿盾伤害 9[\s\S]*试验符石 \+2/);
  assert.doesNotMatch(await p.locator('[data-action="1"]').innerText(),/试验符石/);
  const before=await read(p);await play(p,2);const after=await read(p);
  assert.equal(before.enemy-after.enemy,9);assert(after.log[0].includes('试验符石 +2'));
  await p.context().close();
  console.log('Config-only relic passed: offer, description, collection, reload, magic preview and 9 actual damage.');
}
async function main(){
  const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE});
  try{
    const p=await openPage(browser);
    await tap(p,'#newGame');await tap(p,'#depart');await win(p);
    const first=await cards(p);await checkFit(p);
    const save=await p.context().storageState();
    await branch(browser,save,'buckle','guard');
    await branch(browser,save,first.find(c=>['fang','coin'].includes(c.id)).id,'physical');
    await branch(browser,save,first.find(c=>['prism','plume'].includes(c.id)).id,'magic');
    await verifyUpgradeCards(browser,save);
    await verifyConfiguredRelic(browser);
    assert.deepEqual(errors,[]);console.log('A/B/C passed, including narrow and reduced-motion, duplicate tap and mid-animation reload.');
  }finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
