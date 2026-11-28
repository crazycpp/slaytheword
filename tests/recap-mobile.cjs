// HP fixtures are isolated in a fresh browser context. All submissions use the battle UI.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    const tap=s=>page.locator(s).tap();
    await page.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href);
    await tap('#newGame');await tap('#depart');
    async function resume(){await page.reload();await tap('#continueGame');}
    for(const kind of [2,0,1,3]){
      for(const correct of [false,true]){
        await page.setViewportSize({width:kind%2?320:390,height:844});
        await page.evaluate(({kind,correct})=>{
          delete run.recap;enterEncounter(run,2);run.turn=2;run.guard=7;
          run.hp=kind===0?8:kind===3?5:40;
          if(kind===0){run.turn=4;run.guard=0;run.relics=['moss'];}else run.relics=[];
          if(kind===1&&correct){run.enemy=1;run.guard=0;}
          if(kind===2){let seed=82;Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);}
          display();
        },{kind,correct});
        await tap('[data-action="'+kind+'"]');
        const q=await page.evaluate(()=>({...question}));
        const before=await page.evaluate(()=>run.total);
        await tap('[data-choice="'+q.options.findIndex(o=>(o===q.answer)===correct)+'"]');
        await page.locator('#advance').waitFor();
        assert.equal(await page.locator('#recap').getAttribute('class'),'recap c'+kind);
        const rows=await page.locator('.turn-lines').innerText();
        if(!correct)assert.match(rows,/本回合未出招/);
        if(kind===0&&correct)assert.match(rows,/造成 4 点伤害[\s\S]*挡住 8 点[\s\S]*8 → 4[\s\S]*回血至 7/);
        if(kind===0&&!correct)assert.match(rows,/造成 8 点伤害[\s\S]*8 → 0/);
        if(kind===1&&correct)assert.match(rows,/造成 1 点伤害[\s\S]*1 → 0[\s\S]*被击败，未出招/);
        if(kind===3&&correct)assert.match(rows,/回复 8 点生命[\s\S]*5 → 13[\s\S]*13 → 5/);
        const word=page.locator('#recapWord');
        assert.equal(await word.textContent(),q.direction==='en-zh'?q.zh:q.en);
        if(kind===2)assert.equal(await word.locator('em').textContent(),q.answer);
        const initial=await page.locator('#recap').innerText();
        await resume();
        assert.equal(await page.locator('#recap').innerText(),initial);
        await page.evaluate(()=>{
          window.heard=[];Object.defineProperty(speechSynthesis,'speak',{configurable:true,value:u=>{heard.push(u.text);u.onstart();}});
        });
        await tap('#recapVoice button');await tap('#recapVoice button');
        assert.deepEqual(await page.evaluate(()=>heard),[q.en,q.en]);
        assert.equal(await page.evaluate(()=>run.total),before+1);
        assert.ok(await page.locator('#recap').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      }
    }
    await page.evaluate(()=>{
      const r=run.recap;
      run.recap={turn:r.turn,en:r.en,zh:r.zh,ok:r.ok,enemy:r.enemy,player:r.player};
      save('run',run);
    });
    await resume();
    assert.equal(await page.locator('#recapAction').innerText(),'回合结算');
    assert.ok((await page.locator('#enemyLine').innerText()).includes(await page.evaluate(()=>run.recap.enemy)));
    await tap('#advance');
    console.log('Passed all eight action/outcome combinations, HP clamping, separate healing, lethal hit, saved feedback, English replay and legacy recap.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
