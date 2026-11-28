// Run with Playwright and a local Chromium. Each run gets an empty browser profile.
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>{errors.push(e.message);console.error(e);});
    const tap=selector=>page.locator(selector).first().tap();
    await page.addInitScript(()=>document.addEventListener('DOMContentLoaded',()=>{
      const play=window.sound;
      window.sound=name=>{
        if(name==='victory')sessionStorage.victories=Number(sessionStorage.victories||0)+1;
        if(name==='chapterVictory')sessionStorage.chapterWins=Number(sessionStorage.chapterWins||0)+1;
        play(name);
      };
    }));
    await page.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href);
    assert.equal(await page.locator('#titleSound').getAttribute('aria-pressed'),'false');
    // Reproduce a suspended mobile context that refuses the first unlock.
    await page.evaluate(()=>{
      Object.defineProperty(navigator,'audioSession',{configurable:true,value:{type:'auto'}});
      const NativeContext=window.AudioContext;
      window.refuseAudio=true;
      window.AudioContext=class extends NativeContext{
        get state(){return window.refuseAudio?'suspended':super.state;}
        resume(){return window.refuseAudio?Promise.reject(new DOMException('Gesture required','NotAllowedError')):super.resume();}
      };
      const play=sound;window.previews=0;
      sound=name=>{if(name==='preview')previews++;play(name);};
    });
    await tap('#titleSound');await page.locator('#titleAudioStatus').waitFor();
    assert.equal(await page.locator('#titleSound').innerText(),'重试');
    assert.equal(await page.evaluate(()=>previews),0);
    await page.evaluate(()=>{window.refuseAudio=false;});
    // Keep the reported context suspended until resume() is called on the retry.
    await page.evaluate(()=>audioCtx.suspend());
    await tap('#titleSound');
    await page.waitForFunction(()=>audioCtx.state==='running'&&scoreName==='title');
    await tap('#newGame');await tap('#depart');
    await page.waitForFunction(()=>audioCtx.state==='running'&&scoreName==='trail');
    assert.equal(await page.evaluate(()=>previews),1);
    assert.equal(await page.evaluate(()=>navigator.audioSession.type),'playback');
    assert.ok(await page.locator('#audioStatus').isHidden());
    await page.evaluate(()=>{
      const meter=audioCtx.createAnalyser();musicBus.connect(meter);
      window.hasMusic=()=>{
        const samples=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(samples);
        return samples.some(sample=>Math.abs(sample)>.001);
      };
      // The host may have no English voice. Deliver speech lifecycle events explicitly.
      Object.defineProperty(window.speechSynthesis,'speak',{value:u=>u.onstart()});
      const play=sound;window.heard=[];
      sound=name=>{heard.push(name);play(name);};
    });
    await page.waitForFunction(()=>hasMusic());
    await tap('[data-action="0"]');await tap('#battleQuiz [data-say]');
    await page.waitForFunction(()=>spoken&&mix.gain.value<.01);
    await page.evaluate(()=>spoken.utterance.onend());
    await page.waitForFunction(()=>mix.gain.value>.98);
    const correct=await page.evaluate(()=>question.options.indexOf(question.answer));
    await tap('[data-choice="'+correct+'"]');
    await page.locator('#advance').waitFor();
    assert.deepEqual(await page.evaluate(()=>heard),['open','raise','block']);
    await tap('#help');await tap('#musicPreference');await tap('#modalBody .close');
    await page.waitForFunction(()=>musicBus.gain.value<.001);
    await tap('#sound');await page.waitForFunction(()=>audioCtx.state==='suspended'&&!mix);
    assert.equal(await page.evaluate(()=>navigator.audioSession.type),'auto');
    await tap('#sound');await tap('#home');
    await page.waitForFunction(()=>document.querySelector('#titleScreen').hidden===false&&audioCtx.state==='running');
    await page.reload();await tap('#continueGame');
    await page.locator('#sound[aria-pressed="true"]').waitFor();
    await tap('#help');assert.equal(await page.locator('#musicPreference').isChecked(),false);
    await tap('#modalBody .close');
    // Finish the first fight with music off, then revisit both the recap and the reward.
    for(const kind of [1,2,1,2]){
      await tap('#advance');await tap('[data-action="'+kind+'"]');
      const i=await page.evaluate(()=>question.options.indexOf(question.answer));
      await tap('[data-choice="'+i+'"]');await page.locator('#advance').waitFor();
    }
    assert.equal(await page.evaluate(()=>run.phase),'reward');
    assert.equal(await page.evaluate(()=>sessionStorage.victories),'1');
    await page.reload();await tap('#continueGame');await tap('#advance');
    await page.locator('[data-relic]').first().waitFor();
    await tap('#modalBody .close');await tap('#reopen');
    assert.equal(await page.evaluate(()=>sessionStorage.victories),'1');
    await tap('#modalBody .close');await tap('#help');
    await tap('#musicPreference');await tap('#modalBody .close');
    // Separate boss checkpoint in this disposable profile.
    await page.evaluate(()=>{
      enterEncounter(run,2);improveRelic(run,'buckle');
      delete run.recap;save('run',run);
    });
    await page.reload();await tap('#continueGame');
    await page.waitForFunction(()=>scoreName==='boss');
    await page.evaluate(()=>{
      const play=sound;window.heard=[];
      sound=name=>{heard.push(name);play(name);};
    });
    async function answer(kind){
      await tap('[data-action="'+kind+'"]');
      const i=await page.evaluate(()=>question.options.indexOf(question.answer));
      await tap('[data-choice="'+i+'"]');await tap('#advance');
    }
    for(const kind of [1,0,2,0,1])await answer(kind);
    const cues=await page.evaluate(()=>heard);
    for(const name of ['spell','crack','starfall','block','counter'])assert.ok(cues.includes(name),name);
    // Last-hit fixtures keep the actual answer, animation, and victory UI in the path.
    async function lastHit(chapter,stage){
      await page.evaluate(({chapter,stage})=>{
        run.chapter=chapter;run.route='thorn';delete run.recap;
        enterEncounter(run,stage);run.enemy=1;save('run',run);
      },{chapter,stage});
      await page.reload();await tap('#continueGame');
      await answer(2);await page.locator('#modalTitle').waitFor();
    }
    await lastHit(0,1);
    assert.deepEqual(await page.evaluate(()=>[+sessionStorage.victories,sessionStorage.chapterWins]),[2,undefined]);
    const finales=[
      ['森林远征','星冠史莱姆','crown','第一章通关','前往第二章'],
      ['溪谷遗迹','环潮灵龟','tide','第二章通关','前往第三章'],
      ['星冠高塔','双曜星枭','oracle','整局通关']
    ];
    for(const [chapter,[place,boss,art,title,next]] of finales.entries()){
      await lastHit(chapter,2);
      assert.equal(await page.evaluate(()=>run.phase),next?'checkpoint':'won');
      assert.ok(await page.evaluate(()=>chapterOutro?.end>audioCtx.currentTime));
      assert.equal(await page.locator('#modalTitle').innerText(),title);
      assert.ok((await page.locator('.place-name').innerText()).includes(place));
      assert.equal(await page.locator('.defeated').innerText(),'已击败 · '+boss);
      assert.equal(await page.locator('.crest img').getAttribute('src'),'assets/'+art+'.webp');
      await page.locator('.crest img').evaluate(img=>img.decode());
      for(const [width,height] of [[320,568],[390,844]]){
        await page.setViewportSize({width,height});
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
        const boxes=await page.locator('.chapter-button').evaluateAll(buttons=>buttons.map(b=>b.getBoundingClientRect().toJSON()));
        assert.equal(boxes.length,2);
        assert.ok(boxes.every(r=>r.height>=44&&r.left>=0&&r.right<=width&&r.top>=0&&r.bottom<=height),JSON.stringify({chapter,width,height,boxes}));
      }
      await page.reload();await tap('#continueGame');await page.locator('#modalTitle').waitFor();
      assert.equal(await page.locator('#modalTitle').innerText(),title);
      assert.deepEqual(await page.evaluate(()=>[+sessionStorage.victories,+sessionStorage.chapterWins]),[2,chapter+1]);
      assert.equal(await page.evaluate(()=>Boolean(chapterOutro)),false);
      if(next){
        await tap('#chapterRest');await tap('#restHome');await tap('#continueGame');
        assert.equal(await page.locator('#modalTitle').innerText(),title);
        assert.equal(await page.locator('[data-stop="next"] strong').innerText(),next);
        const expectedHP=await page.evaluate(()=>Math.min(run.hp+12,run.max));
        await tap('[data-stop="next"]');
        assert.deepEqual(await page.evaluate(()=>[run.chapter,run.phase,run.hp]),[chapter+1,'battle',expectedHP]);
      }else{
        assert.equal(await page.locator('[data-stop="next"]').count(),0);
        await tap('#restart');await tap('#cancelDeparture');
        await tap('#finishHome');await tap('#continueGame');
        assert.equal(await page.locator('#modalTitle').innerText(),'整局通关');
      }
      assert.equal(await page.evaluate(()=>+sessionStorage.chapterWins),chapter+1);
    }
    assert.deepEqual(errors,[]);
    console.log('390 × 844: regular and elite fanfare, all three chapter finales, resume without replay, themes, speech and mute passed.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
