// Run against tests/boar-preview.py with Playwright available on NODE_PATH.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const errors=[];
const mobile={viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'};
const url=process.env.BOAR_PREVIEW_URL || 'http://127.0.0.1:64921/';
const tap=(page,selector)=>page.locator(selector).first().tap();
const open=(page,kind)=>tap(page,'[data-action="'+kind+'"]');
const closeQuiz=page=>tap(page,'#battleQuiz .close');
const copyQuestion=page=>page.evaluate(()=>JSON.parse(JSON.stringify(question)));
const readRun=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('wordquest1-run')));
async function resume(page){
  await page.reload();
  await tap(page,'#continueGame');
}
async function submit(page,correct=true){
  const index=await page.evaluate(ok=>question.options.findIndex(option=>(option===question.answer)===ok),correct);
  await tap(page,'[data-choice="'+index+'"]');
  await page.locator('#advance').waitFor({state:'visible'});
}
async function play(page,kind,correct=true){
  await open(page,kind);await submit(page,correct);await tap(page,'#advance');
}
async function fromSnapshot(browser,snapshot){
  const context=await browser.newContext({...mobile,storageState:snapshot});
  const page=await context.newPage();watch(page);
  await page.goto(url);await tap(page,'#continueGame');return page;
}
async function switchBook(page,id){
  await tap(page,'#banks');
  for(const group of ['words','phrases']){
    await page.locator('input[name="'+group+'"][value="'+id+'"]').check();
    const others=page.locator('input[name="'+group+'"]:checked:not([value="'+id+'"])');
    while(await others.count())await others.first().uncheck();
  }
  assert.match(await page.locator('#applyBanks').innerText(),/下回合生效/);
  await tap(page,'#applyBanks');
}
function watch(page){
  page.setDefaultTimeout(7000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
}
async function main(){
  const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE});
  try{
    const context=await browser.newContext(mobile),page=await context.newPage();
    watch(page);await page.goto(url);
    await tap(page,'#newGame');await tap(page,'#depart');
    await open(page,2);
    const magic=await copyQuestion(page);
    const visibleQuiz=()=>page.locator('#battleQuiz .prompt,#battleQuiz .sub,#battleQuiz [data-choice]').allTextContents();
    const firstView=await visibleQuiz();
    await tap(page,'#battleQuiz [data-say]');await tap(page,'#battleQuiz [data-say]');
    await closeQuiz(page);await tap(page,'#intent');await tap(page,'dialog .close');
    await open(page,0);await closeQuiz(page);await tap(page,'#route');await tap(page,'dialog .close');
    await open(page,3);const translation=await copyQuestion(page);
    await closeQuiz(page);await open(page,2);
    assert.deepEqual(await copyQuestion(page),magic);
    await tap(page,'#home');await tap(page,'#continueGame');await open(page,2);
    assert.deepEqual(await visibleQuiz(),firstView);
    await resume(page);await open(page,3);assert.deepEqual(await copyQuestion(page),translation);
    await closeQuiz(page);await open(page,2);assert.deepEqual(await visibleQuiz(),firstView);
    assert.deepEqual(await copyQuestion(page),magic);
    const saved=await readRun(page);assert.equal(saved.total,0);assert.equal(saved.phraseHistory.at(-1).length,2);
    // Two immediate clicks on the very same answer model a double submission.
    await page.locator('[data-choice="'+magic.options.indexOf(magic.answer)+'"]').evaluate(button=>{button.click();button.click();});
    await page.locator('#advance').waitFor({state:'visible'});
    assert.equal((await readRun(page)).total,1);
    assert.equal(await page.evaluate(()=>completedRounds),1);await tap(page,'#advance');
    console.log('A passed: four-way question selection, audio, map, title, reload, double submit.');
    while((await readRun(page)).phase==='battle')await play(page,await bestAttack(page));
    // Select a neutral relic in this run so both sword previews have known exact values.
    const offers=await page.locator('[data-relic]').evaluateAll(cards=>cards.map(card=>card.dataset.relic));
    await tap(page,'[data-relic="'+(offers.find(id=>!['buckle','plume','ember','fang'].includes(id))||offers[0])+'"]');
    await tap(page,'[data-point="thorn"]');await tap(page,'[data-path="thorn"]');
    assert.match(await page.locator('#phaseText').innerText(),/下回合冲锋/);
    await play(page,3);
    assert.match(await page.locator('#phaseText').innerText(),/冲锋 11 · 举盾可使它失衡/);
    const chargeSnapshot=await context.storageState(),before=await readRun(page);
    await open(page,0);await submit(page);assert.match(await page.locator('#enemyLine').innerText(),/造成 3 点伤害[\s\S]*勇者挡住 8 点/);
    await resume(page);await tap(page,'#advance');
    const staggerSnapshot=await context.storageState();
    assert.equal((await readRun(page)).hp,before.hp-3);
    assert.match(await page.locator('#intent').innerText(),/失衡[\s\S]*树皮护甲/);
    assert.match(await page.locator('[data-action="1"]').innerText(),/失衡 \+4/);
    for(const width of [320,390]){
      await page.setViewportSize({width,height:844});
      const boxes=await page.evaluate(()=>{
        const rect=id=>document.querySelector(id).getBoundingClientRect().toJSON();
        return {tag:rect('#intent'),scene:rect('#scene'),hud:rect('.enemy-hud'),card:rect('[data-action="1"]'),source:rect('[data-action="1"] .attack-sources')};
      });
      assert(boxes.tag.x>=boxes.scene.x&&boxes.tag.right<=boxes.scene.right&&boxes.tag.top>=boxes.hud.bottom);
      assert(boxes.source.right<=boxes.card.right&&boxes.source.bottom<=boxes.card.bottom);
    }
    await resume(page);await open(page,3);await closeQuiz(page);await open(page,1);
    await submit(page);const counter=await readRun(page);
    assert.equal(before.enemy-counter.enemy,before.relics.includes('buckle')?15:12);
    assert.match(counter.recap.player,/失衡 \+4/);await tap(page,'#advance');
    assert.doesNotMatch(await page.locator('#intent').innerText(),/失衡/);
    assert.doesNotMatch(await page.locator('[data-action="1"]').innerText(),/失衡/);
    console.log('B passed: charge, partial block, stagger and preview, save/continue, sword, expiry.');
    while((await readRun(page)).phase==='battle')await play(page,await bestAttack(page));
    await tap(page,'[data-relic]');await tap(page,'[data-relic]');
    await tap(page,'[data-point="camp"]');await tap(page,'[data-stop="visit"][data-value="camp"]');
    await tap(page,'[data-stop="camp"][data-value="rest"]');
    assert.equal(await page.locator('#enemyName').innerText(),'星冠史莱姆');
    while((await readRun(page)).phase==='battle')await play(page,await bestAttack(page));
    assert.equal((await readRun(page)).phase,'checkpoint');assert.match(await page.locator('#modalTitle').innerText(),/第一章通关/);
    console.log('Chapter 1 cleared through starter, elite, rewards, camp and boss.');
    const wrong=await fromSnapshot(browser,chargeSnapshot);
    await play(wrong,0,false);assert.equal((await readRun(wrong)).hp,before.hp-11);assert(!(await readRun(wrong)).staggered);
    const books=await fromSnapshot(browser,chargeSnapshot);
    await switchBook(books,'toefl');assert.match(await books.locator('#bankName').innerText(),/下回合生效/);
    await resume(books);await open(books,3);
    assert.deepEqual((await readRun(books)).turnStudy.books,before.books);
    await submit(books);await switchBook(books,'cet4');await tap(books,'#advance');
    await open(books,0);assert.deepEqual((await readRun(books)).turnStudy.books,{words:['cet4'],phrases:['cet4']});
    console.log('Mobile book switches passed before first draw and during recap.');
    const heal=await fromSnapshot(browser,staggerSnapshot);
    await open(heal,1);await closeQuiz(heal);await play(heal,3);assert(!(await readRun(heal)).staggered);
    // Only these two boundary scenarios use edited COPIES of the isolated charge save.
    for(const branch of ['kill','buckle']){
      const fixture=structuredClone(chargeSnapshot);
      const slot=fixture.origins[0].localStorage.find(item=>item.name==='wordquest1-run');
      const run=JSON.parse(slot.value);
      if(branch==='kill')run.enemy=1;
      else {run.relics=['buckle'];run.levels={buckle:1};}
      slot.value=JSON.stringify(run);
      const p=await fromSnapshot(browser,fixture);
      if(branch==='kill'){
        await play(p,1);const state=await readRun(p);assert.equal(state.phase,'reward');assert.equal(state.hp,run.hp);
      }else{
        await p.emulateMedia({reducedMotion:'no-preference'});await play(p,0);
        const card=await p.locator('[data-action="1"]').innerText();
        for(const label of ['预计伤害 15','失衡 +4','荆棘盾扣 +3'])assert(card.includes(label));
        await open(p,1);await submit(p);
        const state=await readRun(p);assert.equal(run.enemy-state.enemy,15);
        assert.match(state.recap.player,/失衡 \+4 · 荆棘盾扣 \+3/);
      }
    }
    assert.deepEqual(errors,[]);console.log('Branches passed: missed defense, heal, lethal preemption, buckle stack.');
  }finally{await browser.close();}
}
function bestAttack(page){
  return page.evaluate(()=>attackEffect(run,2).damage>attackEffect(run,1).damage?2:1);
}
main().catch(error=>{console.error(error);process.exitCode=1;});
