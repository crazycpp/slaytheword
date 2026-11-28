// Isolated touch tests. Speech is captured at the browser API boundary.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const origin=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;

async function checkPhone(browser,width){
  const page=await browser.newPage({viewport:{width,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const tap=s=>page.locator(s).tap();
  await page.goto(origin);
  await tap('#newGame');await tap('#depart');
  await page.evaluate(()=>{
    window.readings=[];
    Object.defineProperty(window.speechSynthesis,'speak',{value:u=>{readings.push([u.lang,u.text]);u.onstart();}});
  });
  for(const kind of [0,1,2,3]){
    // Exercise both translation directions, including a long cached phrase on narrow phones.
    if(kind===3)await page.evaluate(width=>{
      const entry=['take something into consideration','把某件事考虑在内'];
      const phrases=[entry,['reach an agreement','达成一致'],['come to a conclusion','得出结论'],['make a difference','起作用']];
      const toEnglish=width===320;
      turnStudy(run).questions[3]={
        kind:3,en:entry[0],zh:entry[1],prompt:entry[toEnglish?1:0],answer:entry[toEnglish?0:1],
        direction:toEnglish?'zh-en':'en-zh',hint:toEnglish?'选出对应的英文':'选出对应的中文',
        options:phrases.map(pair=>pair[toEnglish?0:1]),round:run.total
      };
    },width);
    await tap('[data-action="'+kind+'"]');
    const initial=await page.evaluate(()=>({
      q:question,save:localStorage.getItem('wordquest1-run'),attempts:completedRounds,
      theme:getComputedStyle(battleQuiz).getPropertyValue('--deep'),
      cardTheme:getComputedStyle(document.querySelector('[data-action="'+question.kind+'"]')).getPropertyValue('--deep')
    }));
    assert.ok(initial.theme&&initial.theme===initial.cardTheme);
    const expected=initial.q.kind===2?[initial.q.prompt.replace('____',' blank '),...initial.q.options]:
      initial.q.direction==='en-zh'?[initial.q.en]:initial.q.options;
    const voices=page.locator('#battleQuiz [data-say]');
    assert.deepEqual(await voices.evaluateAll(buttons=>buttons.map(b=>b.dataset.say)),expected);
    await page.evaluate(()=>{readings.length=0;});
    for(let i=0;i<expected.length;i++)await voices.nth(i).tap();
    await voices.first().tap();
    assert.deepEqual(await page.evaluate(()=>readings.map(([,words])=>words)),[...expected,expected[0]]);
    assert.ok(await page.evaluate(()=>readings.every(([lang])=>lang.startsWith('en'))));
    assert.ok(await page.locator('#battleQuiz').isVisible());
    assert.deepEqual(await page.evaluate(()=>[localStorage.getItem('wordquest1-run'),completedRounds,question]),[initial.save,initial.attempts,initial.q]);
    const fits=await page.locator('#battleQuiz button').evaluateAll(buttons=>buttons.every(b=>{
      const r=b.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.left>=0&&r.right<=innerWidth&&b.scrollWidth<=b.clientWidth+1;
    }));
    assert.ok(fits,'quiz controls at '+width+'px');
    if(kind<3)await tap('#battleQuiz .close');
  }
  const correct=await page.evaluate(()=>question.options.indexOf(question.answer));
  await tap('[data-choice="'+correct+'"]');await page.locator('#advance').waitFor();
  assert.equal(await page.evaluate(()=>run.total),1);
  assert.deepEqual(errors,[]);await page.close();
  console.log(width+'px: four action themes, readable controls, independent English playback and a single submission passed.');
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE});
  try{for(const width of [390,320])await checkPhone(browser,width);}
  finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
