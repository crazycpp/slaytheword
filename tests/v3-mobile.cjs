// Start the dedicated crown preview with tests/boar-preview.py <bind-address> --crown.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const origin=process.env.CROWN_PREVIEW_URL||'http://127.0.0.1:64922/';
const tap=(p,selector)=>p.locator(selector).first().tap();
const card=i=>'[data-action="'+i+'"]';
const errors=[];
const hp=async p=>Promise.all(['#heroHP','#enemyHP'].map(async id=>parseInt(await p.locator(id).innerText(),10)));
async function begin(browser,setup,width){
  const page=await browser.newPage({viewport:{width,height:844},hasTouch:true,isMobile:true,
    reducedMotion:setup==='prism'?'no-preference':'reduce'});
  page.setDefaultTimeout(9000);page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  await page.goto(origin+'?setup='+setup);
  await tap(page,'#newGame');await tap(page,'#depart');
  assert.equal(await page.locator('#enemyName').innerText(),'星冠史莱姆');
  return page;
}
async function choose(p,kind,after){
  const before=await hp(p),turn=await p.locator('#turn').innerText();
  const intent=await p.locator('#intent').innerText(),preview=await p.locator(card(kind)).innerText();
  await tap(p,card(kind));
  const answer=await p.evaluate(()=>question.options.indexOf(question.answer));
  await tap(p,'[data-choice="'+answer+'"]');
  await p.locator('#advance').waitFor({state:'visible'});
  const player=await p.locator('#playerLine').innerText(),enemy=await p.locator('#enemyLine').innerText();
  assert.deepEqual(await hp(p),after);
  console.log(JSON.stringify({setup:new URL(p.url()).search,turn,before,intent,preview:preview.replaceAll('\n',' '),after,player,enemy}));
  return {player,enemy};
}
async function next(p){await tap(p,'#advance');}
async function resume(p){await p.reload();await tap(p,'#continueGame');}
async function labelsFit(p){
  const boxes=await p.evaluate(()=>{
    const box=sel=>document.querySelector(sel).getBoundingClientRect().toJSON();
    return {intent:box('#intent'),scene:box('#scene'),hud:box('.enemy-hud'),
      text:box('#phaseText'),status:box('.battle-status'),
      cards:[...document.querySelectorAll('.card')].map(b=>[b.scrollWidth,b.clientWidth])};
  });
  assert(boxes.intent.left>=boxes.scene.left&&boxes.intent.right<=boxes.scene.right,'intent clipped');
  assert(boxes.intent.top>=boxes.hud.bottom,'intent overlaps health');
  assert(boxes.text.right<=boxes.status.right+1,'status clipped');
  assert(boxes.cards.every(([scroll,width])=>scroll<=width+1),'card clipped');
}
async function matches(p,selector,pattern){assert.match(await p.locator(selector).innerText(),pattern);}
async function buckle(browser){
  const p=await begin(browser,'buckle',390);
  await choose(p,1,[40,44]);await next(p);
  await choose(p,0,[40,44]);await next(p);
  await matches(p,card(2),/10[\s\S]*可击裂[\s\S]*荆棘盾扣 \+3/);
  await labelsFit(p);
  const charge=await choose(p,2,[40,34]);assert.match(charge.enemy,/12 → 8/);
  await resume(p);await matches(p,'#enemyLine',/12 → 8/);await next(p);
  await tap(p,'#home');await tap(p,'#continueGame');
  await matches(p,'#intent',/坠星 8 · 星冠已裂/);await labelsFit(p);
  await matches(p,card(0),/挡 8 · 全部挡住/);
  await choose(p,0,[40,34]);await next(p);
  await choose(p,1,[40,23]);await next(p);
  await choose(p,2,[32,16]);await next(p);
  await matches(p,card(2),/7[\s\S]*还差 1 点/);
  await choose(p,2,[32,9]);await next(p);await matches(p,'#intent',/坠星 12/);
  await choose(p,0,[28,9]);await next(p);await choose(p,1,[28,0]);await next(p);
  await matches(p,'#modalTitle',/第一章通关/);
}
async function prism(browser){
  const p=await begin(browser,'prism',320);
  await matches(p,'#phaseText',/回合结束时才获得 7/);await matches(p,card(2),/伤害 7/);
  await choose(p,2,[40,45]);await next(p);await matches(p,'#enemyHP',/盾 7/);
  await matches(p,card(2),/伤害 11/);await choose(p,2,[32,34]);await next(p);
  await matches(p,card(2),/伤害 7[\s\S]*还差 1 点/);await matches(p,card(1),/伤害 8[\s\S]*可击裂/);
  await labelsFit(p);await tap(p,card(2));
  const snapshot=await p.locator('#battleQuiz').innerText();await tap(p,'#battleQuiz .close');
  await tap(p,card(1));await tap(p,'#battleQuiz .close');
  await tap(p,card(2));assert.equal(await p.locator('#battleQuiz').innerText(),snapshot);await tap(p,'#battleQuiz .close');
  const hit=await choose(p,1,[32,26]);assert.match(hit.enemy,/12 → 8/);await next(p);
  await labelsFit(p);await matches(p,'#intent',/星冠已裂/);
  await choose(p,0,[32,26]);
}
async function survival(browser){
  const p=await begin(browser,'heal',390);
  await choose(p,3,[13,37]);await next(p);await matches(p,'#intent',/坠星 12/);
  await matches(p,card(0),/挡 8 · 仍受 4/);await choose(p,0,[9,37]);
}
async function finish(browser){
  const p=await begin(browser,'finish',320);
  await matches(p,'#intent',/坠星 12/);await matches(p,card(1),/预计伤害 6[\s\S]*可击败/);
  const hit=await choose(p,1,[3,0]);assert.match(hit.enemy,/被击败/);
  await next(p);await matches(p,'#modalTitle',/第一章通关/);
}
async function main(){
  const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE});
  try{
    for(const scenario of [buckle,prism,survival,finish])await scenario(browser);
    assert.deepEqual(errors,[]);console.log('All four crown scenarios passed.');
  }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
