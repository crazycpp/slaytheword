// Use a disposable browser context so restarting never touches the player's slot.
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

async function checkCloudLoop(page){
  for(const bank of await page.locator('.title-cloud-bank').all()){
    const samples=await bank.evaluate(el=>{
      const animation=el.getAnimations()[0];
      const {duration,delay}=animation.effect.getTiming();
      const sky=el.parentElement.getBoundingClientRect();
      const start=animation.currentTime;
      function visibleClouds(progress){
        animation.currentTime=duration*progress-delay;
        return [...el.children].map(cloud=>cloud.getBoundingClientRect()).map(r=>({
          center:r.left+r.width/2,width:r.width
        })).filter(c=>c.center>Math.max(0,sky.left+sky.width*.35)&&
          c.center<Math.min(innerWidth,sky.left+sky.width*.69));
      }
      const frames=Array.from({length:97},(_,i)=>visibleClouds(i/32));
      const seams=[1,2,3].map(turn=>[visibleClouds(turn-.0001),visibleClouds(turn+.0001)]);
      animation.currentTime=start;
      return {frames,seams};
    });
    assert.ok(samples.frames.every(clouds=>clouds.length),'Clouds stay in the visible sky over three cycles');
    for(const [before,after] of samples.seams){
      assert.ok(before.some(a=>after.some(b=>Math.abs(a.center-b.center)<1&&Math.abs(a.width-b.width)<1)),
        'A matching cloud continues across each loop boundary');
    }
  }
}

async function checkScreen(browser,width,height){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
  const tap=selector=>page.locator(selector).tap();
  const books=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('wordquest1-run')).books);
  const cloud=page.locator('.title-cloud-bank.near');
  await page.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href);
  const start=await cloud.boundingBox();
  await page.waitForFunction(x=>document.querySelector('.title-cloud-bank.near').getBoundingClientRect().x>x+1,start.x);
  await checkCloudLoop(page);
  const button=await page.locator('#newGame').boundingBox();
  assert.ok(button.height>=44);
  await tap('#newGame');
  assert.equal(await cloud.evaluate(el=>getComputedStyle(el).animationPlayState),'paused');
  assert.equal(await page.locator('#modalTitle').innerText(),'冒险手册');
  const groups=await page.evaluate(()=>studyGroups.map(group=>({
    id:group.id, books:group.books.map(id=>({id,words:vocabularyBooks[id].words.length,phrases:vocabularyBooks[id].phrases.length}))
  })));
  for(const group of groups){
    await page.selectOption('#startGrade',group.id);
    assert.equal(await page.locator('.volume-choice').count(),group.books.length);
    for(const [index,book] of group.books.entries()){
      const card=page.locator('.volume-choice').nth(index);
      await card.tap();
      assert.equal(await page.locator('[name="volume"]:checked').inputValue(),book.id);
      assert.deepEqual(await card.locator('.volume-counts span').allTextContents(),[book.words+' 个单词',book.phrases+' 条短语']);
      const box=await card.boundingBox();
      assert.ok(box.x>=0&&box.x+box.width<=width);
    }
  }
  await page.selectOption('#startGrade','7');
  await page.locator('.volume-choice').last().tap();
  await tap('#depart');
  assert.deepEqual(await books(),{words:['7b'],phrases:['7b']});
  await tap('#home');await tap('#newGame');
  assert.equal(await page.locator('[name="volume"]:checked').inputValue(),'7b');
  assert.ok(await page.locator('#overwriteNote').isVisible());
  await page.selectOption('#startGrade','toefl');
  await tap('#cancelDeparture');await page.reload();await tap('#continueGame');
  assert.equal(await page.locator('#bankName').innerText(),'七年级下册');
  assert.ok(await page.locator('#departure').count()===0);
  await tap('#home');await tap('#newGame');
  await page.selectOption('#startGrade','cet4');await tap('#depart');
  assert.deepEqual(await books(),{words:['cet4'],phrases:['cet4']});
  await tap('#home');await page.emulateMedia({reducedMotion:'reduce'});
  assert.ok(await cloud.isHidden());
  await page.close();
  console.log(width+' × '+height+' passed cloud motion, grade/volume counts, restart, cancel and continue.');
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE});
  try{
    for(const [width,height] of [[390,844],[320,568],[900,600]])await checkScreen(browser,width,height);
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
