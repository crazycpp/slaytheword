'use strict';
const $=id=>document.getElementById(id);
const paths={
 buckle:'M3 21Q9 17 10 12t6-5l5-5 M8 16l-4-4 6 1m3-5 5 1-5 3',
 echo:'M3 17q9-1 14-13-1 12-14 15z M9 21q7-1 12-12-1 10-12 13z',
 dew:'M12 2C10 7 5 11 5 15a7 7 0 0 0 14 0c0-4-5-9-7-13z M8 15q0 3 3 4',
 ember:'M12 21C1 19 5 12 8 8q0 5 3 4-2-5 4-10-1 5 3 8c5 5 2 11-6 11z M11 19q-2-3 2-6 0 3 2 4',
 moss:'M4 20q4-7 12-9 M7 17Q3 8 4 5q8 1 8 7 M10 15q1-9 11-10-1 12-11 10z',
 prism:'M12 2 22 19H2z M12 2l2 14 8 3M2 19l12-3',
 shell:'M12 21C10 19 2 13 2 9Q2 6 5 6Q5 3 8 4Q10 1 12 3Q15 1 17 4Q20 3 20 7Q24 8 21 12Z M5 7l7 12L9 5m3 14 4-14m-4 14 7-11',
 bell:'M6 15q2-2 2-6a4 4 0 0 1 8 0q0 4 3 7l-1 2H5z M10 19q2 4 4 0 M10 5V4a2 2 0 0 1 4 0v1 M7 14l10 1',
 fang:'M3 18l3-6 13-3 3 6-3 4-13 2z M4 17l13-2 4-3 M8 11Q16 8 16 2q6 7-3 11',
 plume:'M4 21Q8 9 17 4 M6 16Q3 8 11 4q5-3 10-2-1 6-5 10l-4 1 1 2q-4 3-7 1z M9 12l1-5 M12 9l5-1',
 coin:'M12 2l7 3 3 7-3 7-7 3-7-3-3-7 3-7z M12 5l5 2 2 5-2 5-5 2-5-2-2-5 2-5z M9 12l3-4 3 4-3 4z',
 seed:'M11 20C3 19 3 12 7 11q5-2 7 4 3 6-3 5z M10 14q3-4 4-8 M13 10q-1-8 8-8-1 8-8 8z M9 11Q3 11 3 5q6 0 6 6z',
 shop:'M3 10l2-6h14l2 6 M3 10q2 5 5 0 2 5 5 0 3 5 5 0 1 3 3 0 M5 13v7h14v-7 M9 20v-5h5v5',
 camp:'M2 20l10-15 10 15z M8 20l4-7 4 7 M9 3l4 5 M15 3l-4 5',
 crown:'M2 7l5 4 5-7 5 7 5-4-3 11H5z M5 21h14',
 elite:'M4 4l5 4 3-2 3 2 5-4-1 10-7 7-7-7z M7 12l3 2 M17 12l-3 2',
 swords:'M4 3l3 1 12 12-3 3L4 7z M14 20l6-6 M18 18l3 3 M4 20l5-5 M4 14l5 5 M14 9l5-6 2-1-1 5-4 4',
 map:'M2 5l6-2 8 3 6-2v15l-6 2-8-3-6 2z M8 3v15 M16 6v15',book:'M3 4q5-2 9 2 4-4 9-2v15q-5-1-9 2-4-3-9-2z M12 6v15',
 help:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5 M12 17v1',
 flag:'M5 21V3h14l-3 4 3 4H5',heart:'M3 5h5l4 3 4-3h5v7l-9 9-9-9z',
 keyboard:'M2 5h20v14H2z M5 9h1m2 0h1m2 0h1m2 0h1m2 0h1 M6 14h2m2 0h7',
 log:'M3 5h18v14H3z M6 9l3 3-3 3 M12 15h5',chevron:'M6 9l6 6 6-6',
 sword:'M4 20l6-6 M6 11l7 7 M9 13L19 3h3l-1 4-10 9',shield:'M12 2l8 4v6q-1 6-8 10-7-4-8-10V6z',
 wand:'M3 21l12-12 M14 3l2 3 4-1-2 4 2 3-4-1-2 3-1-4-4-1 4-2z',potion:'M4 9h5V4h6v5h5v6h-5v5H9v-5H4z',
 mute:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14'
};
function icon(n){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(n==='heart'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/></svg>';}
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
function load(key,fallback){try{return JSON.parse(localStorage.getItem('wordquest1-'+key))??fallback;}catch{return fallback;}}
function save(key,value){
  try{localStorage.setItem('wordquest1-'+key,JSON.stringify(value));}
  catch{$('saveError').hidden=false;}
}
function readRun(){
  const slot=load('run',null);
  return slot&&typeof slot.phase==='string'?restoreRun(slot):null;
}
let run=readRun(),journal=Object.assign(Object.create(null),load('words',{})),enabled=load('audio',false),question=null;
let musicEnabled=load('music',true);
let completedRounds=Object.values(journal).reduce((sum,record)=>sum+record.right+record.wrong,0);
const dlg=$('dialog'),body=$('modalBody');
let playingTurn=false;
let selectedBooks=validSelection(run?.books??load('pepBooks',null));
let activePools=poolsFor(selectedBooks);
// Keep textbook glosses for previously learned entries in the combined journal.
const archiveOrder=[...Object.keys(examBooks),...Object.keys(pepBooks)];
const archivePools={
  words:[...new Map([...starterWords,...entriesFromBooks(archiveOrder,'words')])],
  phrases:[...new Map([...starterPhrases,...entriesFromBooks(archiveOrder,'phrases')])]
};
const targetMinutes=30;
let lastTick=performance.now(),lastInput=lastTick,visible=!document.hidden;
function trackTime(){
  const now=performance.now();
  if(visible&&$('titleScreen').hidden&&!run.paused&&!['won','lost','checkpoint'].includes(run.phase)){
    run.playedMs+=Math.max(0,Math.min(now,lastInput+90000)-lastTick);
  }
  lastTick=now;
}
for(const event of ['pointerdown','keydown']){
  document.addEventListener(event,()=>{trackTime();lastInput=performance.now();},{capture:true});
}
document.addEventListener('visibilitychange',()=>{trackTime();visible=!document.hidden;if(visible)lastInput=lastTick;});
// Gameplay changes save immediately. A closing, older tab must not overwrite a newer run.
window.addEventListener('pagehide',trackTime);
// Eight bars per theme. Each bar holds a bass note, an inner voice and a short melody (MIDI pitches).
const scores={
  title:{step:.39,bars:[
    [48,55,[67,72,0]], [45,52,[71,69,64]], [41,48,[65,69,72]], [43,50,[74,71,0]],
    [48,55,[76,74,72]], [45,52,[69,64,67]], [41,48,[65,67,69]], [43,50,[67,0,62]]
  ]},
  trail:{step:.34,bars:[
    [50,57,[66,69,71]], [47,54,[69,66,0]], [43,50,[67,69,74]], [45,52,[73,69,0]],
    [50,57,[66,69,76]], [47,54,[74,71,0]], [43,50,[71,67,69]], [45,52,[64,61,0]]
  ]},
  boss:{step:.275,bars:[
    [50,57,[65,0,69]], [46,53,[70,69,0]], [43,50,[67,0,65]], [45,52,[64,61,0]],
    [50,57,[65,69,72]], [46,53,[74,70,0]], [43,50,[67,65,62]], [45,52,[64,61,0]]
  ]}
};
// Cue layers: delay, starting Hz, ending Hz, decay, peak gain, waveform.
const audioCues={
  victory:[
    // Drum pickup, answering horns, then a sustained D-major chord.
    [0,170,75,.16,.10,'triangle'],[.13,190,88,.11,.075,'triangle'],
    [.18,440,440,.28,.09,'horn'],[.47,740,740,.26,.085,'horn'],
    [.74,659,659,.15,.078,'horn'],[.90,587,587,.15,.08,'horn'],
    [1.06,494,494,.23,.08,'horn'],[1.06,247,247,.24,.06,'horn'],
    [1.33,440,440,.16,.08,'horn'],[1.33,165,80,.12,.08,'triangle'],
    [1.51,587,587,.67,.10,'horn'],[1.51,370,370,.63,.062,'horn'],
    [1.51,220,220,.64,.055,'horn'],[1.51,147,147,.70,.10,'sine']
  ],
  chapterVictory:[
    // A two-bell call over a low drum, then ascending brass in two voices.
    [0,784,784,.80,.11,'sine'],[0,1568,1568,.31,.033,'sine'],[0,144,65,.37,.095,'triangle'],
    [.38,1175,1175,.92,.085,'sine'],[.38,2349,2349,.28,.023,'sine'],
    [.76,392,392,.60,.09,'horn'],[.76,196,196,.63,.09,'sine'],
    [1.38,494,494,.30,.08,'horn'],[1.38,392,392,.29,.045,'horn'],
    [1.72,587,587,.67,.09,'horn'],[1.72,440,440,.62,.05,'horn'],[1.72,147,147,.74,.085,'sine'],
    [2.40,659,659,.47,.085,'horn'],[2.40,523,523,.46,.05,'horn'],[2.40,131,131,.80,.085,'sine'],
    [2.91,784,784,.43,.085,'horn'],[2.91,523,523,.43,.05,'horn'],
    [3.38,740,740,.58,.085,'horn'],[3.38,440,440,.58,.055,'horn'],[3.38,155,70,.32,.09,'triangle'],
    // Resolve the dominant to G major. A high bell rings beyond the brass.
    [4.02,784,784,1.02,.09,'horn'],[4.02,494,494,1.05,.065,'horn'],
    [4.02,294,294,1.08,.055,'horn'],[4.02,196,196,1.16,.10,'sine'],[4.10,1568,1568,1.25,.055,'sine']
  ],
  preview:[[0,523,523,.28,.14,'sine'],[.16,784,784,.42,.13,'sine']],
  open:[[0,460,510,.08,.035,'sine']],
  correct:[[0,587,587,.12,.044,'sine'],[.09,740,740,.18,.04,'sine']],
  retry:[[0,392,370,.17,.035,'triangle']],
  sword:[[0,830,195,.12,.065,'triangle']],
  spell:[[0,335,660,.19,.05,'sine'],[.06,502,990,.18,.025,'sine']],
  raise:[[0,155,215,.11,.05,'triangle']],
  block:[[0,240,140,.09,.09,'triangle'],[.012,1120,895,.17,.045,'sine']],
  counter:[[0,440,660,.13,.055,'triangle'],[.075,880,990,.14,.04,'sine']],
  hit:[[0,135,58,.12,.09,'triangle']],
  heal:[[0,523,523,.24,.045,'sine'],[.10,659,659,.26,.04,'sine'],[.20,784,784,.29,.03,'sine']],
  crack:[[0,1650,510,.055,.06,'triangle'],[.045,1870,730,.08,.042,'triangle'],[.09,980,520,.2,.035,'sine']],
  starfall:[[0,340,75,.5,.07,'triangle'],[.06,680,150,.4,.035,'sine']],
  relic:[[0,659,659,.18,.05,'triangle'],[.09,880,880,.21,.045,'sine'],[.18,1109,1109,.28,.035,'sine']],
  upgrade:[[0,554,554,.15,.045,'triangle'],[.09,740,740,.15,.045,'triangle'],[.18,988,988,.30,.045,'sine']]
};
let audioCtx,mix,musicBus,soundTimer,nextNote,scoreStep,scoreName,hornWave;
let audioAttempt=0,audioCheck,previousSessionType;
let chapterOutro;
function requestMediaPlayback(){
  // On supported phones, send explicitly enabled game sound to media playback.
  try{
    const session=navigator.audioSession;
    if(session&&previousSessionType===undefined){
      previousSessionType=session.type;
      session.type='playback';
    }
  }catch{/* Older browsers use their default audio route. */}
}
function audioMessage(message=''){
  for(const status of [$('audioStatus'),$('titleAudioStatus')]){
    status.textContent=message;status.hidden=!message;
  }
}
function gameAudible(){
  return enabled&&!document.hidden&&(!$('titleScreen').hidden||!run?.paused);
}
function tone(bus,at,from,to,length,peak,wave){
  const osc=audioCtx.createOscillator(),env=audioCtx.createGain();
  if(wave==='horn'){
    hornWave??=audioCtx.createPeriodicWave(new Float32Array(7),Float32Array.of(0,1,.72,.48,.29,.14,.06));
    osc.setPeriodicWave(hornWave);
  }else osc.type=wave;
  osc.frequency.setValueAtTime(from,at);
  if(to!==from)osc.frequency.exponentialRampToValueAtTime(to,at+length);
  env.gain.setValueAtTime(.0001,at);
  env.gain.exponentialRampToValueAtTime(peak,at+.012);
  if(wave==='horn')env.gain.exponentialRampToValueAtTime(peak*.75,at+length*.73);
  else env.gain.exponentialRampToValueAtTime(peak*.4,at+length*.5);
  env.gain.exponentialRampToValueAtTime(.0001,at+length);
  osc.connect(env);env.connect(bus);
  osc.onended=()=>{osc.disconnect();env.disconnect();};
  osc.start(at);osc.stop(at+length+.01);
}
function scheduleScore(){
  if(!gameAudible()||audioCtx.state!=='running'||!musicEnabled)return;
  if(playingTurn&&run?.stage===2&&run.enemy===0)return;
  if(chapterOutro&&audioCtx.currentTime<chapterOutro.end)return;
  const name=!$('titleScreen').hidden?'title':run.stage===2&&run.phase==='battle'?'boss':'trail';
  const score=scores[name],now=audioCtx.currentTime;
  if(scoreName!==name||nextNote<now-.15){
    scoreName=name;scoreStep=0;nextNote=now+.035;
  }
  while(nextNote<now+.18){
    const beat=scoreStep%8;
    const [bass,inner,melody]=score.bars[Math.floor(scoreStep/8)%score.bars.length];
    function note(pitch,length,gain,wave){
      const hz=440*2**((pitch-69)/12);
      tone(musicBus,Math.max(now,nextNote),hz,hz,length,gain,wave);
    }
    if(beat===0||beat===4)note(beat===0?bass:bass+7,.62,.05,'sine');
    if(beat===2||beat===6)note(inner+(beat===6?12:0),.29,.024,'triangle');
    const pitch=beat===0?melody[0]:beat===3?melody[1]:beat===5?melody[2]:0;
    if(pitch)note(pitch,score.step*(name==='title'?2.4:1.85),.047,name==='title'?'sine':'triangle');
    scoreStep++;nextNote+=score.step;
  }
}
function setMix(){
  if(!mix)return;
  const now=audioCtx.currentTime;
  if(chapterOutro&&(!$('titleScreen').hidden||!['checkpoint','won'].includes(run?.phase)||now>=chapterOutro.end)){
    chapterOutro.bus.disconnect();chapterOutro=null;
  }
  mix.gain.setTargetAtTime(spoken?0:1.8,now,.018);
  const musicLevel=$('titleScreen').hidden&&(question||run?.recap) ? .23 : .57;
  musicBus.gain.setTargetAtTime(musicEnabled?musicLevel:0,now,.06);
}
function stopGameAudio(){
  chapterOutro?.bus.disconnect();chapterOutro=null;
  audioAttempt++;clearTimeout(audioCheck);audioMessage();
  clearInterval(soundTimer);soundTimer=null;scoreName=null;
  // Detach the old bus so pending strikes or notes cannot sound on return.
  mix?.disconnect();mix=null;musicBus=null;
  if(audioCtx&&audioCtx.state!=='closed')audioCtx.suspend().catch(()=>{});
  if(previousSessionType!==undefined){
    try{navigator.audioSession.type=previousSessionType;}catch{}
    previousSessionType=undefined;
  }
  updateSound();
}
function startGameAudio(preview=false){
  if(!gameAudible())return;
  const attempt=++audioAttempt;
  clearTimeout(audioCheck);
  const failed=()=>{
    if(attempt!==audioAttempt||!gameAudible())return;
    updateSound();
    audioMessage('声音尚未启动，请点「重试」。');
  };
  const ready=()=>{
    if(attempt!==audioAttempt||!gameAudible())return;
    if(audioCtx.state!=='running'){failed();return;}
    clearTimeout(audioCheck);audioMessage();updateSound();
    if(preview===true)sound('preview');
  };
  try{
    requestMediaPlayback();
    if(!audioCtx||audioCtx.state==='closed'){
      audioCtx=new (window.AudioContext||window.webkitAudioContext)();
      hornWave=null;
      audioCtx.onstatechange=()=>{
        updateSound();
        if(gameAudible()&&audioCtx.state==='running')audioMessage();
      };
    }
    if(!mix){
      mix=audioCtx.createGain();musicBus=audioCtx.createGain();
      musicBus.connect(mix);mix.connect(audioCtx.destination);setMix();
      nextNote=audioCtx.currentTime+.035;
      soundTimer=setInterval(scheduleScore,100);
    }
    if(audioCtx.state==='running'){ready();return;}
    audioCheck=setTimeout(failed,1600);
    audioCtx.resume().then(ready,failed);
  }catch{failed();}
}
function sound(name){
  if(!mix||!gameAudible()||spoken)return;
  const now=audioCtx.currentTime;
  const layers=audioCues[name];
  let bus=mix;
  if(name==='chapterVictory'){
    bus=audioCtx.createGain();bus.connect(mix);
    chapterOutro={bus,end:now+Math.max(...layers.map(([delay,,,length])=>delay+length))};
  }
  for(const [delay,from,to,length,gain,wave] of layers){
    tone(bus,now+delay,from,to,length,gain,wave);
  }
}
document.addEventListener('visibilitychange',()=>document.hidden?stopGameAudio():startGameAudio());
window.addEventListener('pagehide',stopGameAudio);
window.addEventListener('pageshow',startGameAudio);
document.addEventListener('click',e=>{
  if(!e.target.closest('#sound,#titleSound')&&audioCtx?.state!=='running')startGameAudio();
},{capture:true});
function htmlText(value){
  return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}
function listenButton(en,label='听发音',compact=false){
  return '<button type="button" class="listen'+(compact?' compact':'')+'" data-say="'+htmlText(en)+'" aria-label="'+htmlText(label+'：'+en)+'">'+icon('sound')+(compact?'':'<span>'+label+'</span>')+'</button>';
}
let spoken=null;
function clearSpeech(){
  if(!spoken)return;
  clearTimeout(spoken.timer);
  spoken.button.classList.remove('speaking');
  spoken=null;
  setMix();
}
function stopSpeech(){
  if(!spoken)return;
  clearSpeech();
  window.speechSynthesis?.cancel();
}
function speakEnglish(button){
  stopSpeech();
  const area=button.closest('#modalBody,#battleQuiz,#recap');
  area?.querySelector('.voice-message')?.remove();
  function explain(message){
    const note=document.createElement('p');
    note.className='voice-message';note.setAttribute('role','status');
    note.textContent=message;
    (button.closest('.options,.question-paper,.answer-block')??button).after(note);
  }
  const synth=window.speechSynthesis;
  if(!synth||!window.SpeechSynthesisUtterance){
    explain('当前浏览器不支持朗读，可用系统浏览器打开游戏。');return;
  }
  const utterance=new SpeechSynthesisUtterance(button.dataset.say);
  const failed=()=>{
    if(spoken?.utterance!==utterance)return;
    stopSpeech();
    explain('未能播放英文发音，请检查设备音量和系统英文语音后再点一次。');
  };
  spoken={button,utterance,timer:setTimeout(failed,6000)};
  setMix();
  try{
    const voices=synth.getVoices().filter(v=>/^en(?:[-_]|$)/i.test(v.lang));
    const voice=voices.find(v=>v.default)??voices.find(v=>v.localService&&/Samantha|Daniel|Karen|Aria|Jenny|David|Google US English/i.test(v.name))??voices.find(v=>v.localService)??voices[0];
    if(voice)utterance.voice=voice;
    utterance.lang=voice?.lang??'en-US';
    utterance.rate=.85;
    utterance.onstart=()=>{
      if(spoken?.utterance===utterance){
        clearTimeout(spoken.timer);
        // Some phone voices omit the end event after an interruption.
        spoken.timer=setTimeout(failed,Math.max(15000,utterance.text.length*220));
        button.classList.add('speaking');
      }
    };
    utterance.onend=()=>{if(spoken?.utterance===utterance)clearSpeech();};
    utterance.onerror=failed;
    synth.speak(utterance);
  }catch{failed();}
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-say]');
  if(button)speakEnglish(button);
});
window.speechSynthesis?.getVoices();
window.addEventListener('pagehide',stopSpeech);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSpeech();});
dlg.addEventListener('close',()=>{if(!dlg.open)stopSpeech();});

function questionContent(q,attribute){
  const cloze=q.kind===2;
  const englishPrompt=q.direction?q.direction==='en-zh':q.prompt===q.en;
  const promptAudio=cloze?listenButton(q.prompt.replace('____',' blank '),'听题干'):englishPrompt?listenButton(q.en):'';
  const englishOptions=cloze||!englishPrompt;
  const choices=q.options.map((option,i)=>{
    const choice='<button type="button" class="option" '+attribute+'="'+i+'"><b aria-hidden="true">'+'ABCD'[i]+'</b><span lang="'+(englishOptions?'en':'zh-CN')+'">'+htmlText(option)+'</span></button>';
    return englishOptions?'<div class="spoken-option">'+choice+listenButton(option,'听选项 '+'ABCD'[i],true)+'</div>':choice;
  });
  const prompt=htmlText(q.prompt);
  return '<div class="question-paper"><p class="prompt" lang="'+(cloze||englishPrompt?'en':'zh-CN')+'">'+
    (cloze?prompt.replace('____','<span class="phrase-blank">____</span>'):prompt)+'</p>'+
    '<div class="prompt-audio">'+promptAudio+'</div><p class="sub">'+htmlText(q.hint)+'</p></div>'+
    '<div class="options">'+choices.join('')+'</div>';
}
function modal(title,html,close=true){
  showModal('<div class="modal-head"><h2 tabindex="-1" id="modalTitle">'+title+'</h2>'+(close?'<button class="close" aria-label="关闭">×</button>':'')+'</div>'+html);
}
function showModal(html){
  stopSpeech();
  body.innerHTML=html;
  if(!dlg.open)dlg.showModal();
  body.querySelector('.close')?.addEventListener('click',()=>dlg.close());
  $('modalTitle').focus();
}
function paintLife(who,hp,max){
  $(who+'HP').textContent=hp+' / '+max;
  $(who+'Fill').style.width=hp/max*100+'%';
}
function display(){
  const s=run;
  updateBankLabel();
  const monster=foe(s),move=currentMove(s),active=s.phase==='battle'&&!s.recap;
  $('chapter').textContent='第 '+(s.chapter+1)+' / 3 章 · '+chapter(s).name;
  const steps=nodeNumber(s);
  $('place').textContent=monster.place;$('floor').textContent='第 '+steps+' 站';
  document.querySelector('.pips').innerHTML='<i class="on"></i>'.repeat(steps);
  $('enemyName').textContent=monster.name;$('turn').textContent='回合 '+String(s.turn).padStart(2,'0');
  paintLife('hero',s.hp,s.max);paintLife('enemy',s.enemy,s.enemyMax);
  $('scene').className='scene '+(monster.arena??encounterId(s));
  $('scene').dataset.creature=monster.image.split('.')[0];
  $('scene').dataset.intentMotion=active?(move.motion??''):'';
  const tell=$('bossTell');
  const cracked=move.motion==='starfall'&&s.crownCracked;
  const art=cracked?'crown-crack':fieldGlyphs[move.motion]?move.motion:intentArt[move.motion];
  tell.className='boss-tell '+(move.motion??'');
  tell.classList.toggle('crown-crack',Boolean(cracked));
  tell.classList.toggle('field-sign',Boolean(fieldGlyphs[move.motion]));
  tell.hidden=!active||!art;
  tell.innerHTML=tell.hidden?'':combatGlyph(art);
  // Keep the otter's water attached to the crystal painted between its paws.
  const foeActor=$('foeImg').closest('.actor');
  const mount=move.motion?.startsWith('otter-')?$('foeImg').parentElement:foeActor;
  if(tell.parentElement!==mount)mount.append(tell);
  $('scene').classList.toggle('at-rest',s.phase==='battle'&&s.hp>0&&s.enemy>0);
  $('scene').classList.toggle('shielded',s.guard>0&&active);
  $('scene').classList.toggle('charging',move.type==='charge'&&active);
  const bladeReady=active?relicBonuses(s,1,move,'damage').filter(b=>relics[b.id].readyBlade).map(b=>b.id):[];
  $('thornBlade').hidden=!bladeReady.length;
  showRelicSignals(bladeReady.length?bladeReady:(s.recap?.relics??[]),bladeReady.length>0);
  $('foeImg').src='assets/'+monster.image;$('foeImg').alt=monster.name;$('foeImg').style.opacity=s.enemy?1:.25;
  $('intent').hidden=s.phase!=='battle'||Boolean(s.recap);
  $('intent').innerHTML=(s.staggered?'<strong class="stagger-tag">失衡</strong>':'')+icon(move.icon)+move.label;
  $('intent').setAttribute('aria-label',(s.staggered?'失衡，本回合物理攻击加四。':'')+move.name+'，'+move.detail+'。查看招式');
  $('enemyHP').textContent+=s.guard?' · 盾 '+s.guard:'';
  $('phaseName').textContent=active?'敌方预告':s.phase==='lost'?'冒险结束':'战斗胜利';
  $('phaseText').textContent=active?move.detail+'。':'';
  if(!active){
    $('phaseText').innerHTML='<button class="endbtn" id="reopen">'+continueLabel()+' →</button>';
    $('reopen').onclick=outcome;
  }
  $('pack').hidden=!s.relics.length;
  $('pack').textContent='遗物 · '+s.relics.length;
  showRecap();
  $('cards').innerHTML=actions.map(([name,type,img],kind)=>
    '<button '+(active?'':'disabled')+' class="card c'+kind+'" data-action="'+kind+'">'+
    '<span class="card-key">'+(kind+1)+'</span><span class="card-main">'+
    '<span class="action-emblem"><img src="assets/'+img+'.png" alt=""></span>'+
    '<strong>'+name+'</strong><span class="card-type">'+type+'</span></span>'+
    actionFooter(s,kind,move,active)+'</button>'
  ).join('');
  $('latest').textContent=s.log[0];$('logList').replaceChildren(...s.log.map(line=>{const li=document.createElement('li');li.textContent=line;return li;}));
  updateSound();
  setMix();
}
function actionFooter(s,kind,move,active){
  let stat='',outcome='',sources=[];
  if(kind===0||kind===3){
    const {points,bonuses}=supportEffect(s,kind);
    sources=bonuses.map(({id,points})=>relics[id].name+' +'+points);
    if(kind===0&&(move.type==='attack'||move.type==='magic')){
      const {blocked,damage}=incomingHit(move.power,points);
      stat='挡 <b>'+blocked+'</b> · '+(damage?'<span class="remaining-hit">仍受 <b>'+damage+'</b></span>':'全部挡住');
    }else{
      stat=kind===0?'护盾 <b>+'+points+'</b>':'回复 <b>'+Math.min(points,s.max-s.hp)+'</b>';
    }
  }else{
    const hit=attackEffect(s,kind);
    stat=(kind===1?'预计伤害 ':'穿盾伤害 ')+'<b>'+hit.damage+'</b>';
    sources=[...hit.sources];
    for(const {id,points} of hit.recovery)sources.push(relics[id].name+' 回血 +'+points);
    for(const {id,points} of hit.bounty)sources.push(relics[id].name+' 金币 +'+points);
    if(active&&hit.lethal)outcome='可击败';
    else if(active&&move.breakAt)outcome=hit.breaksCrown?'可击裂':'还差 '+(move.breakAt-hit.damage)+' 点';
  }
  const badge=outcome?'<span class="action-outcome">'+outcome+'</span>':'';
  const bonuses=sources.map(source=>'<span>'+htmlText(source)+'</span>').join(' · ');
  return '<span class="card-foot"><span class="action-summary"><span>'+stat+'</span>'+badge+'</span>'+
    (bonuses?'<span class="attack-sources">'+bonuses+'</span>':'')+'</span>';
}
function updateSound(){
  const running=enabled&&mix&&audioCtx?.state==='running';
  const label=running?'关声音':enabled?'重试':'开声音';
  for(const button of [$('sound'),$('titleSound')]){
    button.innerHTML='<span>'+icon(running?'sound':'mute')+'<small>'+label+'</small></span>';
    button.title=running?'关闭游戏声音':enabled?'重新开启游戏声音':'开启游戏声音';
    button.setAttribute('aria-label',button.title);button.setAttribute('aria-pressed',String(Boolean(running)));
  }
}
function startQuiz(kind){
  if(!$('titleScreen').hidden||run.phase!=='battle'||run.recap||question||playingTurn||dlg.open)return;
  question=questionForTurn(run,kind,journal,completedRounds);
  const q=question;
  const [name,type,img]=actions[kind];
  const panel=$('battleQuiz');
  panel.className='c'+kind;
  panel.innerHTML='<div class="quiz-head"><i class="action-emblem"><img src="assets/'+img+'.png" alt=""></i>'+
    '<h2 id="quizTitle" tabindex="-1">'+name+'</h2><span>'+type+'</span>'+
    '<button type="button" class="close" aria-label="重新选择行动">重选</button></div>'+
    '<div class="quiz-body">'+questionContent(q,'data-choice')+'</div>';
  $('actionPanel').hidden=true;
  panel.hidden=false;
  save('run',run);
  $('phaseName').textContent='答题中';
  $('phaseText').textContent=currentMove(run).name+' · '+currentMove(run).detail;
  $('quizTitle').focus({preventScroll:true});
  panel.scrollIntoView({block:'nearest'});
  setMix();sound('open');
}
function hideQuiz(){
  stopSpeech();
  $('battleQuiz').hidden=true;
  $('battleQuiz').replaceChildren();
  $('actionPanel').hidden=false;
}
function cancelQuiz(){
  if(!question)return;
  const kind=question.kind;
  question=null;
  hideQuiz();
  display();
  $('cards').children[kind].focus({preventScroll:true});
}
$('battleQuiz').onclick=e=>{
  const choice=e.target.closest('[data-choice]');
  if(choice)answer(Number(choice.dataset.choice));
  else if(e.target.closest('.close'))cancelQuiz();
};
// Capture the resolved actions before saving. Later turns and old saves may have different intents.
function turnReport(before,result,kind,s){
  const mid=result.afterPlayer,move=result.move;
  const hero={effect:'本回合未出招',details:[]},enemy={effect:'',details:[]};
  if(result.ok){
    if(kind===0)hero.effect='举盾 '+result.ward+' 点';
    else if(kind===3)hero.effect='回复 '+(mid.hp-before.hp)+' 点生命';
    else{
      const lost=before.enemy-mid.enemy;
      hero.effect='造成 '+lost+' 点伤害';hero.damage=lost;
      hero.details.push('怪物生命 '+before.enemy+' → '+mid.enemy);
    }
    if(mid.hp>before.hp)hero.details.push('勇者生命 '+before.hp+' → '+mid.hp);
    const supportNames=result.playerRelics.filter(id=>relics[id].effect!=='damage').map(id=>relics[id].name);
    const bonuses=[...result.damageSources,...supportNames];
    if(bonuses.length)hero.details.push(bonuses.join(' · '));
  }
  if(mid.enemy===0){
    enemy.effect='被击败，未出招';
    enemy.details.push('获得 '+(s.coins-before.coins)+' 金币');
    if(s.hp>mid.hp)enemy.details.push('战后回复 '+(s.hp-mid.hp)+' 点生命');
  }else if(result.hit){
    enemy.damage=mid.hp-result.hpAfterHit;
    enemy.effect='造成 '+enemy.damage+' 点伤害';
    if(result.hit.blocked)enemy.details.push('勇者挡住 '+result.hit.blocked+' 点');
    enemy.details.push('勇者生命 '+mid.hp+' → '+result.hpAfterHit);
    if(s.hp>result.hpAfterHit)enemy.details.push(result.blockRelics.map(id=>relics[id].name).join(' · ')+' +'+(s.hp-result.hpAfterHit)+'，回血至 '+s.hp);
    if(s.staggered)enemy.details.push('野猪失衡');
  }else if(move.type==='heal'){
    enemy.effect='回复 '+(s.enemy-mid.enemy)+' 点生命';
    enemy.details.push('怪物生命 '+mid.enemy+' → '+s.enemy);
  }else if(move.type==='guard')enemy.effect='获得 '+s.guard+' 点护盾';
  else if(move.type==='expose')enemy.effect='露甲，本回合剑伤 +4';
  else{
    enemy.effect=result.breaksCrown?'星冠裂开':'蓄力';
    enemy.details.push(move.breakAt?result.enemy:move.detail);
  }
  return {move:mid.enemy>0?move.name:'',hero,enemy};
}
function recapRow(image,name,action,row){
  const details=row.details.map(text=>'<small>'+htmlText(text)+'</small>').join('');
  return '<img class="recap-portrait" src="assets/'+image+'" alt=""><div><strong>'+htmlText(name)+'</strong><small>'+htmlText(action)+'</small></div>'+
    '<div class="turn-effect"><b'+(row.damage?' class="hp-loss"':'')+'>'+htmlText(row.effect)+'</b>'+details+'</div>';
}
function showRecap(){
  const recap=run.recap;
  $('actionPanel').hidden=Boolean(recap);
  $('recap').hidden=!recap;
  if(!recap)return;
  $('turn').textContent='回合 '+String(recap.turn).padStart(2,'0');
  $('intent').hidden=true;
  $('phaseName').textContent='回合结束';
  $('phaseText').textContent=run.enemy===0?'怪物已被击败。':run.hp===0?'勇者需要休息了。':'双方行动已结算。';
  const action=actions[recap.kind],report=recap.report,monster=foe(run);
  $('recap').className=action?'recap c'+recap.kind:'recap';
  $('recapIcon').src='assets/'+(action?.[2]??'book')+'.png';
  $('recapAction').textContent=action?action[0]+' · '+action[1]:'回合结算';
  $('recapTitle').textContent=recap.remembered?'这次想起来了！':recap.ok?'答对了！':'这题答错了';
  const chinese=recap.direction==='en-zh',word=$('recapWord');
  word.lang=chinese?'zh-CN':'en';word.textContent=chinese?recap.zh:recap.en;
  const at=recap.blankIndex;
  if(recap.kind===2&&Number.isInteger(at)&&at>=0&&recap.answer&&recap.en.startsWith(recap.answer,at)){
    const key=document.createElement('em');key.textContent=recap.answer;
    word.replaceChildren(recap.en.slice(0,at),key,recap.en.slice(at+recap.answer.length));
  }
  $('recapGloss').lang=chinese?'en':'zh-CN';$('recapGloss').textContent=chinese?recap.en:recap.zh;
  $('recapVoice').innerHTML=listenButton(recap.en);
  $('playerLine').innerHTML=recapRow('hero.png','勇者',action?.[0]??'',report?.hero??{effect:recap.player,details:[]});
  $('enemyLine').innerHTML=recapRow(monster.image,monster.name,report?.move??'',report?.enemy??{effect:recap.enemy,details:[]});
  $('advance').textContent=continueLabel()+' →';
}
$('advance').onclick=()=>{
  if(playingTurn||!run.recap)return;
  stopSpeech();
  delete run.recap;
  save('run',run);
  display();
  if(run.phase!=='won'&&run.phase!=='lost'&&run.playedMs>=targetMinutes*60000&&!run.reminded){
    run.reminded=true;restScreen(true);return;
  }
  if(run.phase==='battle')$('cards').querySelector('button').focus({preventScroll:true});
  else outcome();
};
const intentArt={
  'tide-rise':'tide-rise','tide-open':'tide-open','moon-blade':'moon-blade','sun-dive':'sun-dive',
  'otter-gather':'crystal-stream','otter-shot':'primed-orb','boar-scrape':'hoof-soil','boar-rush':'rush-furrows'
};
// Field creatures use the same motif to telegraph a move and then perform it.
const fieldGlyphs={
  'shell-roll':'<g stroke="#815932" stroke-width="1.6" stroke-linejoin="round"><path fill="#d4ae72" d="M12 29q4-17 24-21 18-3 31 14l-5 14q-22 16-42 1z"/><path fill="#ffdf9b" d="m18 27 10-12 12-3 15 6 7 8-7 9-15 5-15-5z"/><path fill="none" d="m39 13 1 26M26 16l14 5 13-4M20 27l20 4 20-7"/></g><path d="m8 17-5-3m66 1 5-5" stroke="#fff2ad" stroke-width="3" stroke-linecap="round"/>',
  'wind-circle':'<g fill="none" stroke-linecap="round"><path d="M9 27C4 12 61 4 70 18S29 40 23 28s30-15 30-7" stroke="#337f75" stroke-width="4"/><path d="M8 24C8 11 60 5 69 17S30 37 24 27" stroke="#d8ffec" stroke-width="2"/></g><path fill="#a6cf78" stroke="#4a744c" d="M56 38q7-10 16-8-3 8-16 8Z"/>',
  'wind-dive':'<g fill="#dffff0" stroke="#428478" stroke-width="1.4" stroke-linejoin="round"><path d="m11 39 47-29-16 15 24-8-34 22 8-10z"/><path d="m30 45 39-20-13 12z"/></g>',
  'ripple-veil':'<g fill="none" stroke="#a0efff" stroke-width="3"><ellipse cx="40" cy="34" rx="28" ry="7"/><ellipse cx="40" cy="24" rx="24" ry="6"/><ellipse cx="40" cy="15" rx="18" ry="4"/></g>',
  'root-drink':'<g fill="none" stroke="#774e32" stroke-width="3" stroke-linecap="round"><path d="M40 8v16L24 38l-14 3m15-4 1 8m14-22 10 11 17 3m-18-2-2 10"/></g><path d="M40 21Q23 23 23 9q14 1 17 12 2-15 18-15-3 12-18 15z" fill="#a8df79" stroke="#407547"/>',
  'timber-sweep':'<path d="M7 38Q35 36 72 9 50 35 17 44Z" fill="#e5b16b" stroke="#794c30" stroke-width="2"/><path d="m44 13 8-7 4 3-7 8zm15 23 9-5-3 8z" fill="#a87943" stroke="#664328"/>',
  'spark-gather':'<circle cx="40" cy="25" r="15" stroke="#aa8cdb" fill="none"/><path d="m40 5 5 14 13 6-14 4-4 15-5-14-13-5 14-5z" fill="#fff0a1" stroke="#95698c"/>',
  'spark-shot':'<path d="m5 32 49-17-9 11 18-5-22 13z" fill="#ae85de"/><path d="m60 11 4 10 10 4-10 4-4 11-4-11-10-4 10-4z" fill="#ffe899" stroke="#926296"/>',
  'mirror-scales':'<g fill="#aee5ef" stroke="#527ea0" stroke-width="2"><path d="m16 22 9-12 10 8-5 15-12 4z"/><path d="m36 15 11-9 7 12-6 14-12-4z"/><path d="m52 27 10-6 6 11-9 10-9-4z"/></g>',
  'gate-rear':'<path d="M11 42h47m-34-7 12-4m3-5 12-4" fill="none" stroke="#c88f65" stroke-width="3"/><path d="m38 7 15 2 5 12-10 6-17-2z" fill="#873f37" stroke="#f5ba81" stroke-width="2"/>',
  'gate-ram':'<path d="m6 39 20-18-4 11 31-23-11 18 24-10-29 24 4-12-24 12z" fill="#f1b47d" stroke="#995142" stroke-width="2"/>',
  'moss-mail':'<g stroke="#456747" stroke-width="2"><path d="m12 28 10-15 14 4 2 12-11 10z" fill="#82a266"/><path d="m32 19 12-12 13 7-1 15-14 5z" fill="#b5c88b"/><path d="m49 29 10-10 12 9-6 12-12 1z" fill="#91ae71"/></g>',
  'draw-vortex':'<path d="M9 27c0-15 57-21 63-6s-44 23-49 10 28-16 31-7-17 9-18 4" stroke="#3e8eab" stroke-width="6" fill="none"/><path d="M9 25c0-15 57-21 63-6s-44 23-49 10" stroke="#bbf7ff" stroke-width="2" fill="none"/>',
  surge:'<path d="M4 39q21-1 33-21Q56-5 73 13q-18-2-17 10 1 7 16 5-13 22-39 14z" fill="#38a3c0" stroke="#a6efff" stroke-width="3"/>',
  'sun-drink':'<g stroke="#f4d06c" stroke-width="3"><path d="m15 8 11 9m14-14v12m23-8-10 11"/></g><path d="M40 44Q21 38 22 20q13 5 18 17 2-17 19-20-3 20-19 27z" fill="#bedf7e" stroke="#62824e" stroke-width="2"/>',
  'wind-clock':'<path d="M21 31a20 20 0 1 1 38 0M40 8v4m14 2-2 4" fill="none" stroke="#d3a860" stroke-width="3"/><g class="pendulum" fill="#ffd38a" stroke="#82603d" stroke-width="2"><path d="M40 14v19"/><circle cx="40" cy="37" r="6"/></g>',
  'bell-strike':'<g fill="none" stroke="#ffd484" stroke-width="3"><path d="M18 14q13 12 0 25m13-30q19 17 0 35m15-40q23 20 0 45"/></g>'
};
const combatArt={
  'crown-crack':'<path d="m43 5-12 19 10-2-9 23 19-30-11 3Z" fill="#fff9c5" stroke="#875021" stroke-width="2"/><path d="m21 11-5-5m42 20 7-4m-45 9-6 3" fill="none" stroke="#ffe8a1" stroke-width="3" stroke-linecap="round"/>',
  ...fieldGlyphs,
  'crystal-stream':'<g class="draw-water" fill="#77e8fc" stroke="#257794" stroke-width="1.5"><path d="M9 36q11 2 15-13 2 15-7 19-7 3-8-6zm57-16q1 11-9 14 4-9 9-14z"/><circle cx="30" cy="12" r="2.5"/><circle cx="59" cy="40" r="2"/></g><path d="M24 32q5 7 12 5m9-18 2-5" fill="none" stroke="#e1ffff" stroke-width="2" stroke-linecap="round"/>',
  'primed-orb':'<circle cx="40" cy="26" r="18" fill="#28b9da" fill-opacity=".88" stroke="#195677" stroke-width="2.5"/><path d="M25 26q6-16 20-13M31 38q12 5 21-9" fill="none" stroke="#c5ffff" stroke-width="3" stroke-linecap="round"/><circle cx="34" cy="19" r="2.4" fill="#fff"/>',
  'otter-shot':'<path d="M3 22q15 5 31-3l21-8v29Q36 30 9 33q12-4 21-7z" fill="#41c8e5" opacity=".78"/><circle cx="60" cy="25" r="14" fill="#2db5dc" stroke="#185e84" stroke-width="2"/><path d="M50 23q4-9 12-8m-8 19q8 4 14-4" fill="none" stroke="#d2ffff" stroke-width="2.6" stroke-linecap="round"/><circle cx="21" cy="37" r="2" fill="#9aefff"/>',
  'hoof-soil':'<g fill="none" stroke="#765436" stroke-width="2" stroke-linecap="round"><path d="m9 40 28-4M15 45l19-3"/></g><g class="loose-soil" fill="#ab7744" stroke="#664629"><path d="m33 30 9-6 6 6-6 4zm17-13 6-5 5 7-6 2zm13 10 5-4 4 5-5 3z"/><circle cx="46" cy="16" r="2.5"/></g>',
  'rush-furrows':'<g fill="none" stroke-linecap="round"><path d="M9 35 64 26M19 42l39-8" stroke="#70452b" stroke-width="3"/><path d="m9 32 51-8m-36 15 34-8" stroke="#ffcd80" stroke-width="2"/></g>',
  'tide-rise':'<path class="water-wall" d="M4 44Q8 14 28 9Q49 1 55 15Q46 10 41 19Q53 18 58 23Q67 18 70 13Q80 27 74 43Q43 53 4 44Z" fill="#27aac9" fill-opacity=".57" stroke="#c0ffff" stroke-width="2"/><g fill="none" stroke="#e3ffff" stroke-linecap="round"><path d="M4 42Q17 35 24 38T46 39T75 37M13 28Q19 15 30 14"/><path d="m58 12 2-4m8 3 3-5"/></g>',
  'tide-open':'<g class="ebb-foam" fill="none" stroke="#bcf5ff" stroke-width="2" stroke-linecap="round"><path d="M3 41q7-5 14-1t12 1m23 1q7-5 13-2t12 0"/></g><g class="belly-scutes" stroke="#754a30" stroke-width="1.4" stroke-linejoin="round"><path fill="#f3c577" d="m38 13-5 9 3 4-4 5q-7-5-8-15l7-4zm5 0 7-1 6 4q-1 10-8 15l-4-5 3-5z"/><path fill="#fff2a8" d="m41 13-4 11 4-2-3 10 8-14-5 3z"/></g><path d="m21 21-6-1m42 1 6-1m-24 12-2 4" stroke="#fff6c4" stroke-width="2.5" stroke-linecap="round"/>',
  'moon-blade':'<path d="M40 3Q71 9 71 26Q70 43 40 49Q58 36 57 26Q56 15 40 3Z" fill="#bee6ff" stroke="#605698" stroke-width="2"/><path d="M46 7Q75 24 58 38Q71 21 46 7Z" fill="#fff"/><g fill="none" stroke="#c9baff" stroke-width="2" stroke-linecap="round"><path d="M16 15q14-2 28 3M7 26h38M18 37l21-5"/></g>',
  'sun-dive':'<g stroke="#8d532e" stroke-width="1.2" stroke-linejoin="round"><path d="M11 40Q35 15 69 4L58 18l9-2-15 12 8-1-18 10-8-1-12 9Z" fill="#ffcd69"/><path d="m19 39 41-27-23 21z" fill="#fff3bd"/></g><path d="m65 30 3 5 5 1-5 3-1 6-3-5-5-1 5-3z" fill="#ffe697"/>',
  'gather-stars':'<g fill="none" stroke="#ffd777"><ellipse cx="40" cy="26" rx="28" ry="13" transform="rotate(-18 40 26)"/><path d="m12 34 16-23 33 6 7 10" stroke-dasharray="2 3"/></g><g class="star-motes" fill="#fff1ad" stroke="#8454ae"><path d="m12 27 2 5 5 2-5 2-2 5-2-5-5-2 5-2zm17-23 2 5 4 2-4 2-2 5-2-5-4-2 4-2zm35 6 2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g><path fill="#fff2a6" stroke="#9d672b" d="m40 10 4 10 11 2-8 7 2 11-9-6-9 6 2-11-8-7 11-2z"/>',
  starfall:'<path fill="#7955b7" opacity=".87" d="M17 45 42 6l-3 15L63 0 43 30 61 18 36 47Z"/><path fill="#ffbc55" d="m24 39 23-32-9 20 12-11-17 25z"/><path fill="#ffda75" stroke="#85513b" stroke-width="1.5" d="m28 19 5 8 10 1-7 8 2 10-10-4-9 5 1-11-8-7 11-2z"/><path fill="#fff6cc" d="m28 22 1 13-13-5 9-1z"/><path fill="#e99850" d="m29 35 7 8-8-3-7 4z"/>',
  'star-impact':'<ellipse cx="40" cy="35" rx="34" ry="7" fill="none" stroke="#ffe395" stroke-width="2"/><g fill="#ffd273" stroke="#8c5a47"><path d="m11 28-7-13 14 10zm50-4 11-14-5 17zM21 16l-2-10 8 6zm34-8 3-7 3 6-3 6z"/></g>',
  strike:'<path fill="#eb9d31" opacity=".72" d="M3 46Q44 44 70 5Q63 42 22 46Z"/><path fill="#fff6b8" d="M7 45Q49 39 71 3Q59 37 32 42Z"/><path d="M14 35Q38 30 51 15M27 49Q49 45 60 33" fill="none" stroke="#ffdb78" stroke-width="2"/>',
  rush:'<path d="m4 20 56-4-8 6zm10 11 59-7-10 7zm13 8 31-6-6 5z" fill="#ffe9bd" stroke="#b97b46" stroke-width=".8"/>',
  magic:'<path fill="#705adc" d="M1 24Q25 32 54 16Q67 12 73 25Q68 40 49 34Q23 29 1 34Q20 26 1 24Z"/><path fill="#85e4ff" d="M13 29Q36 29 55 20Q67 16 72 25Q65 34 54 31Q37 27 13 29Z"/><path fill="#fff9ed" d="m58 22 7-6 6 8-6 7-7-2Z"/><path d="m14 16 7 1m8 20 9-2" stroke="#bdafff" stroke-linecap="round" stroke-width="2"/>',
  hit:'<path d="m39 28-8-19 13 13 11-16-4 18 21-6-17 13 12 10-20-5-5 15-3-17-19 6 14-10-16-6z" fill="#ffdc86" stroke="#b86432" stroke-width="1.5"/><path d="m41 23 3 4 8-3-5 7 2 6-7-4-6 2 3-6-3-4z" fill="#fffbed"/>',
  guard:'<path d="M40 3q9 7 22 8-1 25-22 37Q20 38 18 11q12-1 22-8Z" fill="#397caa" fill-opacity=".78" stroke="#abedff" stroke-width="2.8"/><path d="M40 9q8 5 15 6-2 15-15 26-12-10-15-26 8-1 15-6Z" fill="none" stroke="#72d5fa"/><path d="m40 14 3 8 7 2-7 3-3 8-3-8-7-3 7-2z" fill="#eeffff"/>',
  heal:'<ellipse cx="40" cy="41" rx="25" ry="5" fill="none" stroke="#a4f3b4" stroke-width="2"/><path d="M40 37Q25 35 23 20q14 0 17 13 1-14 17-21-1 16-17 25Z" fill="#93eea4" stroke="#367952" stroke-width="1.4"/><path d="m16 7 1.6 4.5L22 13l-4.4 1.5L16 19l-1.5-4.5L10 13l4.5-1.5zM62 4l1.5 4L68 10l-4.5 1.5L62 16l-1.5-4.5L56 10l4.5-2z" fill="#ffefaa"/>'
};
function combatGlyph(style){
  return '<svg aria-hidden="true" viewBox="0 0 80 52">'+combatArt[style]+'</svg>';
}
function markActor(actor,style,art=style){
  const mark=document.createElement('span');
  mark.className='combat-mark '+style;
  mark.classList.toggle('field-sign',Boolean(fieldGlyphs[style]));
  mark.innerHTML=combatGlyph(art);
  actor.append(mark);
  return mark;
}
function cue(side,style,label){
  const actor=document.querySelector('.actor.'+side);
  actor.dataset.cue=style;
  if(fieldGlyphs[style])markActor(style==='wind-dive'?actor.querySelector('.actor-pose'):actor,style);
  if(['hit','guard','heal','gather-stars','tide-rise','tide-open','moon-blade'].includes(style))markActor(actor,style);
  if(style==='sun-dive')markActor(actor.querySelector('.actor-pose'),style);
  if(style==='otter-gather'||style==='otter-shot')markActor(actor.querySelector('.actor-pose'),style,intentArt[style]);
  if(style==='boar-scrape'||style==='boar-rush')markActor(actor,style,'hoof-soil');
  if(side==='hero'&&style==='strike')markActor(actor,'swing','strike');
  const tag=document.createElement('span');
  tag.className='effect-tag '+style;
  tag.textContent=label;
  actor.append(tag);
}
function showRelicSignals(ids,ready=false){
  const signals=$('relicSignals');
  signals.hidden=!ids.length;
  signals.innerHTML=ids.length?'<b>'+(ready?'下次攻击':'遗物生效')+'</b>'+ids.map(id=>
    '<span data-proc="'+id+'">'+icon(paths[id]?id:relics[id].icon)+relics[id].name+'</span>').join(''):'';
}
function playRelicEffects(ids){
  if(!ids.length)return;
  showRelicSignals(ids);
  for(const side of ['hero','foe']){
    const effects=ids.filter(id=>(relics[id].burstSide??(relics[id].effect==='damage'?'foe':'hero'))===side);
    if(!effects.length)continue;
    const cluster=document.createElement('span');
    cluster.className='relic-burst';
    cluster.setAttribute('aria-hidden','true');
    cluster.innerHTML=effects.map(id=>'<i data-proc="'+id+'">'+icon(paths[id]?id:relics[id].icon)+'</i>').join('');
    document.querySelector('.actor.'+side).append(cluster);
  }
}
function clearCues(){
  document.querySelectorAll('.effect-tag,.combat-mark,.relic-burst').forEach(tag=>tag.remove());
  document.querySelectorAll('[data-cue]').forEach(actor=>delete actor.dataset.cue);
}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function sproutCollision(foe,hero,high){
  const pose=foe.querySelector('.actor-pose');
  const from=foe.getBoundingClientRect(),to=hero.getBoundingClientRect();
  const dx=to.left+to.width*.77-(from.left+from.width*.22);
  const dy=to.top+to.height*.58-(from.top+from.height*.57);
  const height=Math.min(high?62:34,from.height*(high ? .69 : .38));
  const duration=high?390:285;
  const contact='translate('+dx+'px,'+dy+'px) rotate(-8deg) scale(1.06,.95)';
  foe.style.setProperty('--hop-x',dx+'px');
  foe.style.setProperty('--hop-time',(duration+235)+'ms');
  await pose.animate([
    {transform:'none'}, {transform:'scale(1.15,.77)',offset:.24},
    {transform:'translate('+dx*.48+'px,'+(dy*.48-height)+'px) scale(.94,1.09)',offset:.62},
    {transform:contact}
  ],{duration,easing:'ease-in-out'}).finished.catch(()=>{});
  pose.animate([{transform:contact},
    {transform:'translate('+dx*.52+'px,'+(dy*.52-height*.46)+'px)',offset:.5},
    {transform:'scale(1.08,.92)',offset:.88},{transform:'none'}
  ],{duration:235,easing:'ease-out'});
}
async function dropCrownStar(hero){
  const star=markActor(hero,'starfall');
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const rise=star.getBoundingClientRect().top-$('scene').getBoundingClientRect().top+star.offsetHeight;
  try{
    await star.firstElementChild.animate([
      {transform:'translate('+rise*.45+'px,-'+rise+'px) scale(.55)'},
      {transform:'translate('+rise*.34+'px,-'+rise*.75+'px) scale(.78)',offset:.5},
      {transform:'none'}
    ],{duration:540,easing:'ease-in'}).finished;
  }finally{star.remove();}
}
async function owlDive(hero,wind=false){
  const pose=document.querySelector('.foe .actor-pose');
  const from=pose.getBoundingClientRect(),to=hero.getBoundingClientRect();
  const dx=to.left+to.width*.75-(from.left+from.width*.27);
  const dy=to.top+to.height*.46-(from.top+from.height*.44);
  const climb=Math.min(from.height*.70,50);
  const contact='translate('+dx+'px,'+dy+'px) rotate(-19deg)';
  await pose.animate([
    {transform:wind?'translateY(-12%) rotate(-12deg)':'none'},
    {transform:'translate('+(wind?-16:6)+'px,-'+climb+'px) rotate('+(wind?-18:10)+'deg)',offset:.42},
    {transform:'translate(4px,-'+climb+'px) rotate(-14deg)',offset:.56},
    {transform:contact}
  ],{duration:465,easing:'ease-in'}).finished.catch(()=>{});
  pose.animate([{transform:contact},{transform:'translate('+dx*.5+'px,-'+climb*.65+'px) rotate(6deg)',offset:.43},{transform:'none'}],
    {duration:235,easing:'ease-out'});
}
async function boarRush(hero){
  const pose=document.querySelector('.foe .actor-pose');
  const boar=pose.getBoundingClientRect(),target=hero.getBoundingClientRect();
  const dx=target.left+target.width*.74-(boar.left+boar.width*.12);
  const stance='translate(4px,2px) rotate(-5deg) scale(1.04,.94)';
  const contact='translateX('+dx+'px) rotate(-5deg) scale(1.06,.94)';
  await pose.animate([{transform:'none'},{transform:stance,offset:.36},
    {transform:contact}],{duration:345,easing:'ease-in'}).finished.catch(()=>{});
  pose.animate([{transform:contact},{transform:'translateX('+dx*.9+'px) scale(.95,1.04)',offset:.18},
    {transform:'none'}],{duration:295,easing:'ease-out'});
}
async function showAttack(side,style,label,damage,blocked=0,relicIds=[],cracksCrown=false){
  const receiver=side==='hero'?'foe':'hero';
  const targetActor=document.querySelector('.actor.'+receiver);
  cue(side,style,label);
  if(style==='starfall')sound('starfall');
  else if(side==='hero')sound(style==='strike'?'sword':'spell');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(style==='starfall'){
    await dropCrownStar(targetActor).catch(()=>{});
    markActor(targetActor,'star-impact');
  }else if(style==='sprout-bump'||style==='sprout-leap'){
    if(!reduced)await sproutCollision(document.querySelector('.actor.foe'),targetActor,style==='sprout-leap');
  }else if(style==='sun-dive'||style==='wind-dive'){
    if(!reduced)await owlDive(targetActor,style==='wind-dive');
  }else if(style==='boar-rush'||style==='gate-ram'){
    if(!reduced)await boarRush(targetActor);
  }else if(!reduced){
    const scene=$('scene'),bounds=scene.getBoundingClientRect();
    const source=scene.querySelector('.'+side).getBoundingClientRect();
    const target=scene.querySelector('.'+receiver).getBoundingClientRect();
    const right=side==='hero';
    const crystal=style==='otter-shot'?scene.querySelector('.combat-mark.otter-shot').getBoundingClientRect():null;
    const x=crystal?crystal.left+crystal.width/2:source.left+source.width*(right ? .88 : .16);
    const y=crystal?crystal.top+crystal.height/2:source.top+source.height*.42;
    const dx=target.left+target.width*(right ? .34 : .68)-x,dy=target.top+target.height*.54-y;
    const flight=document.createElement('span');
    flight.className='battle-flight '+style;
    flight.style.left=(x-bounds.left)+'px';flight.style.top=(y-bounds.top)+'px';
    flight.style.setProperty('--facing',right?1:-1);
    flight.innerHTML=combatGlyph(!right&&style==='strike'?'rush':style);
    for(const id of relicIds){
      if(relics[id].effect!=='damage'||relics[id].trail==='echo')continue;
      const mote=document.createElement('i');
      mote.className='relic-mote';mote.dataset.proc=id;
      mote.style.setProperty('--order',flight.querySelectorAll('.relic-mote').length);
      flight.append(mote);
    }
    scene.append(flight);
    const arcs={'moon-blade':28,magic:22,'otter-shot':27};
    const arc=Math.min(arcs[style]??9,target.height*.3);
    const frames=[0,.25,.5,.75,1].map(t=>({
      transform:'translate('+dx*t+'px,'+(dy*t-4*arc*t*(1-t))+'px)',
      opacity:t===0?0:1
    }));
    const flightTime=({'moon-blade':375,magic:340,'otter-shot':355})[style]??215;
    try{
      if(relicIds.some(id=>relics[id].trail==='echo')){
        const echo=flight.cloneNode(true);
        echo.classList.add('echo-trail');
        scene.insertBefore(echo,flight);
        echo.animate(frames,{duration:flightTime,delay:85,easing:'ease-in',fill:'both'}).finished
          .catch(()=>{}).finally(()=>echo.remove());
      }
      await flight.animate(frames,{duration:flightTime,easing:'ease-in',fill:'both'}).finished;
    }catch{
      // A cancelled visual still resolves the already-saved hit.
    }finally{flight.remove();}
  }
  cue(receiver,damage?'hit':'guard',damage?(blocked?'挡 '+blocked+' · ':'')+'−'+damage:'格挡');
  if(cracksCrown)sound('crack');
  else if(relicIds.some(id=>relics[id].readyBlade))sound('counter');
  else sound(blocked||!damage?'block':'hit');
  if(damage&&blocked)markActor(targetActor,'guard');
}
async function answer(i){
  if(!question||playingTurn)return;
  const q=question;question=null;playingTurn=true;
  $('scene').classList.remove('at-rest');
  const before={turn:run.turn,hp:run.hp,enemy:run.enemy,coins:run.coins,move:currentMove(run)};
  const result=settle(run,q,q.options[i]);
  run.recap={turn:before.turn,en:q.en,zh:q.zh,ok:result.ok,remembered:result.ok&&needsWordReview(journal[q.en]),player:result.player,enemy:result.enemy,
    kind:q.kind,direction:q.direction,answer:q.answer,blankIndex:q.blankIndex,report:turnReport(before,result,q.kind,run),
    relics:[...result.playerRelics,...result.blockRelics]};
  recordAnswer(journal,q.en,result.ok,++completedRounds,true);
  save('words',journal);save('run',run);
  hideQuiz();
  document.querySelectorAll('nav button,#help,#route,#banks,#pack').forEach(button=>button.disabled=true);
  $('scene').scrollIntoView({block:'nearest'});
  $('cards').querySelectorAll('button').forEach(button=>button.disabled=true);
  $('phaseName').textContent=result.ok?'勇者行动':'勇者停手';
  $('phaseText').textContent=result.ok?actions[q.kind][0]:result.player;
  const mid=result.afterPlayer;
  $('thornBlade').hidden=!result.playerRelics.some(id=>relics[id].readyBlade);
  showRelicSignals([]);
  const beat=matchMedia('(prefers-reduced-motion: reduce)').matches?450:880;
  let started=performance.now();
  if(!result.ok){sound('retry');cue('hero','skip','未行动');}
  else if(q.kind===0){sound('raise');cue('hero','guard','护盾 +'+result.ward);}
  else if(q.kind===3){sound('heal');cue('hero','heal','生命 +'+(mid.hp-before.hp));}
  else {
    await showAttack('hero',q.kind===1?'strike':'magic',actions[q.kind][0],before.enemy-mid.enemy,0,result.playerRelics,result.breaksCrown);
  }
  playRelicEffects(result.playerRelics);
  $('phaseText').textContent=result.player;
  paintLife('hero',mid.hp,run.max);paintLife('enemy',mid.enemy,run.enemyMax);
  await pause(Math.max(240,beat-(performance.now()-started)));
  clearCues();
  $('thornBlade').hidden=true;
  if(mid.enemy===0)sound(run.stage===2?'chapterVictory':'victory');
  else{
    started=performance.now();
    $('phaseName').textContent='怪物行动';$('phaseText').textContent=before.move.name;
    showRelicSignals([]);
    $('intent').hidden=true;
    $('scene').dataset.intentMotion='';
    $('bossTell').hidden=true;
    if(['attack','magic'].includes(before.move.type)){
      const {blocked,damage}=result.hit;
      await showAttack('foe',before.move.motion??(before.move.type==='attack'?'strike':'magic'),before.move.name,Math.min(mid.hp,damage),blocked);
      if(run.staggered&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        $('foeImg').animate([{transform:'none'},{transform:'translate(9%, -2%) rotate(7deg)',offset:.38},{transform:'none'}],{duration:260,easing:'ease-out'});
      }
    }else if(before.move.type==='guard')cue('foe',before.move.motion??'guard','护盾 +'+before.move.power);
    else if(before.move.type==='heal')cue('foe',before.move.motion??'heal','生命 +'+(run.enemy-mid.enemy));
    else if(before.move.type==='charge'&&before.move.motion){
      cue('foe',before.move.motion,result.breaksCrown?'星冠裂开':before.move.name);
      if(result.breaksCrown)markActor(document.querySelector('.actor.foe'),'crown-crack');
    }
    else if(before.move.type==='expose'&&before.move.motion)cue('foe',before.move.motion,'露甲');
    else cue('foe','magic',before.move.type==='expose'?'露甲':'蓄力中');
    playRelicEffects(result.blockRelics);
    $('phaseText').textContent=result.enemy;
    paintLife('hero',run.hp,run.max);paintLife('enemy',run.enemy,run.enemyMax);
    await pause(Math.max(240,beat-(performance.now()-started)));
  }
  clearCues();playingTurn=false;display();
  document.querySelectorAll('nav button,#help,#route,#banks,#pack').forEach(button=>button.disabled=false);
  if(!dlg.open)$('advance').focus({preventScroll:true});
}
function continueLabel(){
  return {battle:'进入下一回合',reward:'挑选战利品',fork:'前往岔口',shop:'进入商店',event:'查看事件',camp:'进入营地',checkpoint:'本章结算',route:'选择路线',lost:'查看冒险结果',won:'领取通关结算'}[run.phase];
}
function portrait(id){
  return '<img class="portrait" src="assets/'+encounters[id].image+'" alt="">';
}
function relicCard(id,selectable){
  const relic=relics[id];
  const rank=relicRank(run,id)+(selectable?1:0);
  const art='<span class="relic-art" data-art="'+id+'" aria-hidden="true">'+(relic.atlas?'':icon(relic.icon))+'</span>';
  const name=relic.name+(rank>1?' <small class="relic-rank">Lv.'+rank+'</small>':'');
  const effect=relicText(id,rank);
  if(!selectable)return '<div class="relic-card">'+art+'<span><b>'+name+'</b><small>'+effect+'</small></span></div>';
  const tip=rewardTip(run,id);
  return '<button type="button" class="loot-card" data-relic="'+id+'" data-picks="'+run.picksLeft+'"><span class="loot-turn">'+
    '<span class="loot-back" aria-hidden="true"><span>✦</span></span>'+
    '<span class="loot-face">'+art+'<span class="loot-caption"><b>'+name+'</b><span>'+effect+'</span>'+(tip?'<small class="loot-tip">'+tip+'</small>':'')+'</span></span>'+
    '</span></button>';
}
function moveList(id){
  const m=encounters[id];
  return '<details class="bestiary"><summary>'+portrait(id)+'<b>'+m.name+' · 招式</b></summary><p>'+m.guide+'</p><ol>'+m.moves.map(([name,type,n,motion])=>'<li>'+name+' · '+({attack:'伤害 '+n,magic:'魔法伤害 '+n+(motion==='starfall'?'，击裂后 '+m.weakenedStarfall:''),expose:'露甲，物理伤害 +4',charge:'预备下一击',guard:'护盾 '+n,heal:'回复 '+n}[type])+'</li>').join('')+'</ol></details>';
}
const pathsInfo={
  creek:{reward:'恢复 6 点生命，遗物三选一'},
  thorn:{reward:'连续挑选两件遗物'}
};
function outcome(){
  if(run.phase==='reward'){
    if(!run.offers){run.picksLeft??=1;dealRelics(run);save('run',run);}
    const note=run.stage===0?'选择遗物后，在地图上决定下一站。':run.route==='creek'?'溪泉已恢复生命。选好遗物后继续前进。':run.picksLeft===2?'精英战利品 · 先选第一件，再从新一组中选第二件。':'精英战利品 · 选好第二件，继续前进。';
    modal('挑选一件遗物','<p class="sub">'+note+'</p><div class="relic-offer">'+run.offers.map(id=>relicCard(id,true)).join('')+'</div>');
  }else if(run.phase==='route'||run.phase==='fork')openMap();
  else if(run.phase==='checkpoint'||run.phase==='won')openChapterVictory();
  else if(['shop','event','camp'].includes(run.phase))openStop();
  else if(run.phase==='lost'){
    modal('这次冒险结束了',portrait(encounterId(run))+'<p class="modal-copy">你在'+foe(run).place+'遇到了'+foe(run).name+'。本局答对 '+run.correct+' / '+run.total+' 题，活跃游玩约 '+Math.ceil(run.playedMs/60000)+' 分钟。</p>'+
      (run.relics.length?'<p class="sub">本局遗物 · '+run.relics.map(id=>relics[id].name).join('、')+'</p>':'')+'<button class="primary" id="restart">开始新的冒险</button>');
    $('restart').onclick=()=>openDeparture('返回战绩',outcome);
  }
}
const chapterLabels=['第一章','第二章','第三章'];
const bossEmblems={crown:'crown',tide:'shell',oracle:'plume'};
function bossMedal(bossId){
  const boss=encounters[bossId];
  const leaves=Array.from({length:8},(_,i)=>'<i style="--leaf:'+i+'"></i>').join('');
  return '<div class="crest" aria-hidden="true"><div class="seal"></div><div class="leaves">'+leaves+'</div><div class="leaves right">'+leaves+'</div>'+
    '<img alt="" src="assets/'+boss.image+'"><i class="seal-crown">'+icon(bossEmblems[bossId])+'</i></div>';
}
function chapterButton(attributes,style,symbol,label,note){
  return '<button type="button" '+attributes+' class="chapter-button '+style+'"><i>'+icon(symbol)+'</i><span><strong>'+label+'</strong><small>'+note+'</small></span>'+
    (style==='forward'?'<b aria-hidden="true">›</b>':'')+'</button>';
}
function openChapterVictory(){
  const c=chapter(run),finished=run.phase==='won',label=chapterLabels[run.chapter];
  const title=finished?'整局通关':label+'通关';
  const record=finished?'<div class="chapter-record">本局答对 '+run.correct+' / '+run.total+' 题 · 约 '+Math.ceil(run.playedMs/60000)+' 分钟'+
    (run.relics.length?'<details><summary>本局遗物 · '+run.relics.length+' 件</summary><p>'+run.relics.map(id=>relics[id].name).join('、')+'</p></details>':'')+'</div>':'';
  const actions=finished?
    chapterButton('id="finishHome"','rest','book','返回开始画面','保留本局通关记录')+chapterButton('id="restart"','forward','flag','开始新的冒险','选择词库，重新出发'):
    chapterButton('id="chapterRest"','rest','camp','保存并休息','下次从这里继续')+chapterButton('data-stop="next"','forward','flag','前往'+chapterLabels[run.chapter+1],chapters[run.chapter+1].name+' · 出发时回复 12 点生命');
  showModal('<section class="chapter-card" data-boss="'+c.boss+'"><div class="victory-face"><div class="place-name">'+icon('flag')+(finished?label+' · ':'')+c.name+'</div>'+
    '<h2 id="modalTitle" tabindex="-1">'+title+'</h2>'+bossMedal(c.boss)+'<div class="defeated">已击败 · '+encounters[c.boss].name+'</div></div>'+
    '<div class="chapter-paper"><div class="saved">'+icon('book')+(finished?'三章远征完成 · 战绩已保存':'本章进度已保存')+'</div>'+record+'<div class="chapter-actions">'+actions+'</div></div></section>');
  if(finished){
    $('finishHome').onclick=returnToTitle;
    $('restart').onclick=()=>openDeparture('返回战绩',outcome);
  }else $('chapterRest').onclick=()=>restScreen(false);
}
function stopButton(action,value,title,desc,disabled=false){
  return '<button class="path-card" data-stop="'+action+'" data-value="'+value+'" '+(disabled?'disabled':'')+'><span><b>'+title+'</b><small>'+desc+'</small></span></button>';
}
function openMarket(selected){
  const items=wares(run),balance='<span>'+run.coins+' 金币 · 生命 '+run.hp+'/'+run.max+'</span>';
  const title=i=>i.id==='potion'?'旅行药水':relics[i.id].name;
  const pins=items.map((item,index)=>{
    const sold=run.sold.includes(item.id);
    return '<button class="market-pin shelf-'+index+(sold?' sold':'')+'" data-shelf="'+item.id+'" aria-pressed="false"><i>'+icon(item.id==='potion'?'potion':relics[item.id].icon)+'</i><b>'+title(item)+'</b><span>'+(sold?'已售出':item.price+' 金币')+'</span></button>';
  }).join('');
  modal('旅行商人','<div class="atlas-head"><span>'+chapter(run).name+' · 林间摊位</span>'+balance+'</div>'+
    '<div class="market-floor" role="group" aria-label="摊位地图">'+pins+
    '<button class="market-exit" data-stop="leave" data-value="leave">出口 →</button></div>'+
    '<div id="marketInfo" class="map-info" aria-live="polite"></div><button class="endbtn" id="marketRoute">查看路线图</button>');
  function inspect(id){
    const i=items.find(item=>item.id===id);
    for(const pin of body.querySelectorAll('[data-shelf]'))pin.setAttribute('aria-pressed',String(pin.dataset.shelf===id));
    if(!i){$('marketInfo').textContent='点选柜台上的货位，可以查看商品。';return;}
    const potion=id==='potion',rank=relicRank(run,id)+1;
    const reason=run.sold.includes(id)?'已售出':run.coins<i.price?'金币不足':potion&&run.hp===run.max?'生命已满':'';
    const desc=potion?'立即回复 10 点生命。':relicText(id,rank);
    $('marketInfo').innerHTML='<b>'+title(i)+(rank>1?' · Lv.'+rank:'')+'</b><p>'+desc+'</p><button class="primary" data-stop="buy" data-value="'+id+'" '+(reason?'disabled':'')+'>'+(reason||'购买 · '+i.price+' 金币')+'</button>';
  }
  body.querySelector('.market-floor').onclick=e=>{const pin=e.target.closest('[data-shelf]');if(pin){inspect(pin.dataset.shelf);$('marketInfo').scrollIntoView({block:'nearest'});}};
  $('marketRoute').onclick=openMap;
  inspect(selected);
}
function openStop(){
  const c=chapter(run),status='<p class="sub">生命 '+run.hp+' / '+run.max+' · '+run.coins+' 金币</p>';
  if(run.phase==='shop')openMarket();
  else if(run.phase==='event'){
    const options=c.event===workshopNames[run.chapter]
      ?run.relics.map(id=>stopButton('leave',id,'打磨'+relics[id].name,'6 金币 · Lv.'+(relicRank(run,id)+1)+' · '+relicText(id,relicRank(run,id)+1),run.coins<6)).join('')+stopButton('leave','scrap','回收金属','带走 7 金币。')
      :stopButton('leave','spring','饮用清泉','立即回复 8 点生命。')+stopButton('leave','cache','搜寻钱袋','带走 6～11 金币。');
    modal(c.event,status+options);
  }else if(run.phase==='camp'){
    modal('首领前的营地',status+moveList(c.boss)+stopButton('camp','rest','扎营休息','回复 12 点生命，随后迎战首领。')+
      run.relics.map(id=>stopButton('camp',id,'强化'+relics[id].name,'升至 Lv.'+(relicRank(run,id)+1)+' · '+relicText(id,relicRank(run,id)+1))).join(''));
  }
}
function restScreen(reminder){
  trackTime();run.paused=true;save('run',run);
  stopGameAudio();
  if(question){question=null;hideQuiz();display();}
  modal(reminder?'已经练习约 30 分钟':'远征已保存','<p class="modal-copy">可以放下手机休息了。下次打开时，会从'+chapter(run).name+'的当前进度继续。</p><button class="primary" id="resume">继续远征</button><button class="endbtn" id="restHome">返回开始画面</button>',false);
  $('restHome').onclick=returnToTitle;
  $('resume').onclick=()=>{
    run.paused=false;lastTick=lastInput=performance.now();save('run',run);dlg.close();display();startGameAudio();
    if(!run.recap&&run.phase!=='battle')outcome();
  };
}
dlg.addEventListener('cancel',e=>{if(($('titleScreen').hidden&&run?.paused)||body.inert)e.preventDefault();});

function renderSlot(){
  const resume=$('continueGame'),start=$('newGame');
  resume.disabled=!run;
  start.querySelector('span').textContent=run?'重新开始':'开始游戏';
  $('titleActions').prepend(run?resume:start);
  $('slotChapter').textContent=run?'第 '+(run.chapter+1)+' 章 · '+chapter(run).name:'冒险存档';
  if(!run){$('slotDetail').textContent='尚无冒险记录';return;}
  const place=waypointName(chapter(run),routeProgress(run).travelled.at(-1));
  const phaseLabels={reward:'待领取遗物',route:'待选路线',fork:'待选路线',shop:'商店补给',event:'探索事件',camp:'营地休整',checkpoint:'本章已通关',won:'三章已通关',lost:'冒险已结束'};
  const status=phaseLabels[run.phase]??('回合 '+(run.recap?.turn??run.turn));
  $('slotDetail').textContent='第 '+nodeNumber(run)+' 站 · '+place+' · '+status;
}
function returnToTitle(){
  if(playingTurn||body.inert)return;
  trackTime();
  save('run',run);
  question=null;hideQuiz();dlg.close();
  $('gameScreen').hidden=true;
  $('titleScreen').hidden=false;
  setMix();startGameAudio();
  renderSlot();
  window.scrollTo(0,0);
  $('continueGame').focus({preventScroll:true});
}
function enterGame(){
  dlg.close();
  $('titleScreen').hidden=true;
  $('gameScreen').hidden=false;
  startGameAudio();
  lastTick=lastInput=performance.now();
  display();
  window.scrollTo(0,0);
  if(run.recap)$('advance').focus({preventScroll:true});
  else if(run.phase==='battle')$('cards').children[0].focus({preventScroll:true});
  else outcome();
}
function useBooks(selection){
  selectedBooks=validSelection(selection);
  activePools=poolsFor(selectedBooks);
  updateBankLabel();
}
function saveRunBooks(selection){
  setRunBooks(run,selection);
  useBooks(run.books);
  save('run',run);
  save('pepBooks',selectedBooks);
}
function openDeparture(backLabel,onBack){
  const previous=validSelection(run?.books??load('pepBooks',null));
  const initial=previous.words[0];
  const gradeOptions=studyGroups.map(group=>'<option value="'+group.id+'">'+group.label+'</option>').join('');
  showModal('<div class="manual"><div class="manual-cover"><i class="manual-ribbon">'+icon('map')+'</i>'+
    '<div><h2 id="modalTitle" tabindex="-1">冒险手册</h2><p>为本次远征挑选词库</p></div></div>'+
    '<form id="departure"><label class="manual-caption" for="startGrade">年级或备考目标</label>'+
    '<div class="manual-grade"><select id="startGrade">'+gradeOptions+'</select>'+icon('chevron')+'</div>'+
    '<fieldset><legend id="volumeLegend">教材册次</legend><div id="startVolumes"></div></fieldset>'+
    '<p id="volumeNote" hidden></p><p class="manual-scope">'+icon('book')+'本局单词和短语都从所选词库出题。</p>'+
    '<p id="overwriteNote" hidden>出发后将覆盖当前冒险进度，单词学习记录会保留。</p>'+
    '<button type="submit" id="depart">'+icon('flag')+'<strong></strong><b aria-hidden="true">›</b></button>'+
    '<button type="button" id="cancelDeparture">'+backLabel+'</button></form></div>');
  const form=$('departure'),grade=$('startGrade');
  function renderVolumes(preferred){
    const group=studyGroups.find(group=>group.id===grade.value),ids=group.books;
    const primaryEditions={'1':'新起点 · 一年级起点','2':'新起点 · 一年级起点','3':'PEP · 三年级起点','4':'PEP · 三年级起点','5':'PEP · 三年级起点','6':'PEP · 三年级起点'};
    $('volumeLegend').textContent=primaryEditions[grade.value]??(examBooks[ids[0]]?'专项词库':'人教版教材册次');
    const selected=ids.includes(preferred)?preferred:ids[0];
    $('startVolumes').innerHTML=ids.map((id,index)=>{
      const book=vocabularyBooks[id];
      const title=examBooks[id]?book.title:book.title.replace(group.label,'');
      return '<label class="volume-choice"><input type="radio" name="volume" value="'+id+'" '+(id===selected?'checked':'')+'>'+
        '<span class="volume-jacket"><strong>'+htmlText(title)+'</strong>'+
        (id==='9b'?'<small class="volume-edition">预习版</small>':'')+
        '<i class="volume-seal">'+icon(index?'plume':'seed')+'</i></span>'+
        '<span class="volume-counts"><span>'+book.words.length+' 个单词</span><span>'+book.phrases.length+' 条短语</span></span></label>';
    }).join('');
    const note=grade.value==='6'?'六年级下册词表待核实，当前可选上册。':grade.value==='9'?'九年级下册采用公开预习稿，正式教材可能调整。':'';
    $('volumeNote').textContent=note;
    $('volumeNote').hidden=!note;
  }
  grade.value=studyGroups.find(group=>group.books.includes(initial)).id;
  renderVolumes(initial);
  grade.onchange=()=>renderVolumes();
  updateDepartureAction();
  $('cancelDeparture').onclick=onBack;
  form.onsubmit=e=>{
    e.preventDefault();
    const id=new FormData(form).get('volume');
    if(!bookIds.includes(id))return;
    question=null;hideQuiz();run=freshRun(run);
    saveRunBooks({words:[id],phrases:[id]});
    enterGame();
  };
}
function updateDepartureAction(){
  $('overwriteNote').hidden=!run;
  $('depart').querySelector('strong').textContent=run?'覆盖存档，重新出发':'进入第一关';
}
$('newGame').onclick=()=>openDeparture('返回开始画面',()=>dlg.close());
$('continueGame').onclick=()=>{
  if(!run)return;
  useBooks(run.books??load('pepBooks',null));
  if(!run.books||run.paused){
    run.books=selectedBooks;
    run.paused=false;
    save('run',run);
  }
  enterGame();
};
$('home').onclick=returnToTitle;
window.addEventListener('storage',e=>{
  if(!$('titleScreen').hidden&&(e.key==='wordquest1-run'||e.key===null)){
    run=readRun();renderSlot();
    if(dlg.open&&$('departure'))updateDepartureAction();
  }
});
function updateBankLabel(){
  const ids=[...new Set([...selectedBooks.words,...selectedBooks.phrases])];
  $('bankName').textContent=ids.length===1?vocabularyBooks[ids[0]].title:ids.length+' 个词库';
  if(run?.turnStudy&&JSON.stringify(run.turnStudy.books)!==JSON.stringify(selectedBooks))$('bankName').textContent+='（下回合生效）';
  $('banks').title='练习词库 · '+ids.map(id=>vocabularyBooks[id].title).join('、');
}
function openBanks(){
  const groups=['words','phrases'];
  const labels={words:'单词',phrases:'短语'};
  const headings=groups.map(type=>'<th scope="col"><label><input type="checkbox" data-all="'+type+'" aria-label="全选'+labels[type]+'词库">'+labels[type]+'</label></th>').join('');
  const rows=bookIds.map(id=>{
    const book=vocabularyBooks[id];
    const cells=groups.map(type=>'<td><label><input type="checkbox" name="'+type+'" value="'+id+'" aria-label="'+book.title+labels[type]+'" '+
      (selectedBooks[type].includes(id)?'checked':'')+'><span>'+book[type].length+'</span></label></td>').join('');
    return '<tr><td>'+book.title+(id==='9b'?'<small>预习版</small>':'')+'</td>'+cells+'</tr>';
  }).join('');
  modal('选择练习词库','<p class="sub">人教版教材按整册练习。单词和短语可以分别勾选，也可以搭配多个词库。</p>'+
    '<table class="bank-grid"><thead><tr><th scope="col">教材或专项</th>'+headings+'</tr></thead><tbody>'+rows+'</tbody></table>'+
    '<p class="bank-summary" id="bankCount" aria-live="polite"></p><button class="primary" id="applyBanks">保存词库'+(run.phase==='battle'?' · 下回合生效':'')+'</button>'+
    '<p class="sub">新版小学 PEP（三年级起点）六下词表待核实。九下采用公开预习稿，正式教材可能调整。</p>'+
    '<details class="bank-source"><summary>查看词表来源</summary><p>一、二年级使用人教新起点（一年级起点），三至六年级使用人教 PEP（三年级起点）。一至四年级的短语含按本册主题编写的练习搭配。初中使用七上第一单元为 You and Me 的新版系列。</p>'+
    Object.values(pepBooks).map(book=>'<a href="'+book.source+'" target="_blank" rel="noopener">'+book.title+'</a>').join('　')+
    '<p>高中、四级、六级、托福专项单词按 <a href="https://github.com/skywind3000/ECDICT" target="_blank" rel="noopener">ECDICT</a> 的考试标签筛选并整理释义。短语按学习场景选编。</p><p>'+
    '　<a href="https://github.com/1901151458-prog/english-materials" target="_blank" rel="noopener">初中分册词表与九下预习资料</a>　<a href="https://word.threeher.cn/books/" target="_blank" rel="noopener">三禾分册词表</a>　<a href="https://zy.21cnjy.com/26095059" target="_blank" rel="noopener">五上活动短语</a></p></details>');
  function readSelection(){
    const selection={};
    for(const type of groups){
      selection[type]=Array.from(body.querySelectorAll('input[name="'+type+'"]:checked'),input=>input.value);
    }
    return selection;
  }
  function preview(){
    const draft=readSelection();
    for(const type of groups){
      const control=body.querySelector('[data-all="'+type+'"]');
      control.checked=draft[type].length===bookIds.length;
      control.indeterminate=draft[type].length>0&&!control.checked;
    }
    const pools=poolsFor(draft);
    const valid=pools.words.length>0&&pools.phrases.length>0;
    $('applyBanks').disabled=!valid;
    $('bankCount').textContent=valid?'去重后共 '+pools.words.length+' 个单词、'+pools.phrases.length+' 条短语。':'四种行动都需要题目，请为单词和短语各选至少一个词库。';
  }
  body.querySelector('.bank-grid').onchange=e=>{
    if(e.target.dataset.all){
      for(const input of body.querySelectorAll('input[name="'+e.target.dataset.all+'"]'))input.checked=e.target.checked;
    }
    preview();
  };
  $('applyBanks').onclick=()=>{
    saveRunBooks(readSelection());
    dlg.close();
  };
  preview();
}
$('banks').onclick=openBanks;
updateBankLabel();
const waypoints={
  start:{icon:'swords',type:'起点'},shop:{icon:'shop',type:'商店'},event:{icon:'help',type:'事件'},
  creek:{icon:'sword',type:'普通遭遇'},thorn:{icon:'elite',type:'精英遭遇'},
  camp:{icon:'camp',type:'营地'},boss:{icon:'crown',type:'首领'}
};
function waypointName(c,id){
  return ({shop:'旅行商人',event:c.event,camp:'首领前营地'})[id]??encounters[c[id]].place;
}
function drawTrail(c){
  const {travelled,available}=routeProgress(run),here=travelled.at(-1);
  const layout=chapterTrail(run);
  const connections=Object.entries(layout).flatMap(([from,location])=>location.slice(2).map(to=>[from,to]));
  const lines=connections.map(([from,to])=>{
    const [x,y]=layout[from],[endX,endY]=layout[to],mid=(y+endY)/2;
    const step=travelled.indexOf(from);
    const past=step>=0&&travelled[step+1]===to;
    const state=past?'walked':from===here&&available.includes(to)?'possible':'';
    const curve='M '+x+' '+y+' C '+x+' '+mid+', '+endX+' '+mid+', '+endX+' '+endY;
    const road='<path class="'+state+'" data-to="'+to+'" d="'+curve+'"/>';
    if(!past)return road;
    return road+'<path class="trail-ink" d="'+curve+'" pathLength="1" style="--trail-step:'+step+'"/>';
  }).join('');
  const pins=Object.entries(layout).map(([id,[x,y]])=>{
    const node=waypoints[id];
    const state=available.includes(id)?'可前往':id===here?'当前位置':travelled.includes(id)?'已走过':'可查看';
    const mark=available.includes(id)?'open':id===here?'here':travelled.includes(id)?'past':'later';
    return '<button type="button" class="trail-pin '+mark+'" data-point="'+id+'" aria-pressed="false" aria-label="'+waypointName(c,id)+'，'+node.type+'，'+state+'" style="left:'+x+'%;top:'+y+'%"><i>'+icon(node.icon)+'</i><span>'+waypointName(c,id)+'</span></button>';
  }).join('');
  return '<div class="trail-sheet sheet-'+run.chapter+'" role="group" aria-label="'+c.name+'路线，从下方起点向上前进"><svg class="trail-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+lines+'</svg>'+pins+'</div>';
}
async function walkToWaypoint(id){
  const map=body.querySelector('.trail-sheet');
  const road=map?.querySelector('.possible[data-to="'+id+'"]');
  if(!road||!map.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const length=road.getTotalLength();
  const frames=Array.from({length:33},(_,i)=>{
    const point=road.getPointAtLength(length*i/32);
    return {left:point.x+'%',top:point.y+'%',offset:0.88*i/32};
  });
  frames.push({...frames.at(-1),offset:1});
  const marker=document.createElement('span');
  marker.className='trail-walker';
  marker.setAttribute('aria-hidden','true');
  marker.style.setProperty('--facing',road.getPointAtLength(length).x<road.getPointAtLength(0).x?'-1':'1');
  marker.innerHTML='<img src="assets/hero.png" alt="">';
  map.append(marker);
  map.scrollIntoView({block:'nearest',behavior:'instant'});
  body.inert=true;
  try{
    const walk=marker.animate(frames,{duration:Math.min(1200,580+length*11),fill:'both',easing:'ease-in-out'});
    await walk.finished.catch(()=>{});
  }finally{
    body.inert=false;
    marker.remove();
  }
}
function waypointDetail(c,id){
  const {available}=routeProgress(run),m=encounters[c[id]];
  const name=waypointName(c,id);
  let copy,enter='';
  if(m){
    copy=m.name+' · '+m.hp+' 生命。'+m.guide;
    if(pathsInfo[id])copy+=' 胜利后'+pathsInfo[id].reward+'。';
    if(available.includes(id))enter='<button class="primary" data-path="'+id+'">前往'+name+'</button>';
  }else if(id==='shop'){
    copy=wares(run).map(i=>(i.id==='potion'?'旅行药水':relics[i.id].name)+' '+i.price+' 币').join(' · ');
  }else if(id==='event'){
    copy=c.event===workshopNames[run.chapter]?'可花 6 金币将一件已有遗物升一级，或回收金属获得 7 金币。':'可选择泉水回复 8 点生命，或从钱袋中获得 6～11 金币。';
  }else copy='回复 12 点生命，或强化一件已获得的遗物，再迎战首领。';
  if(['shop','event','camp'].includes(id)&&available.includes(id))enter='<button class="primary" data-stop="visit" data-value="'+id+'">前往'+name+'</button>';
  if(['shop','event','camp'].includes(id)&&run.phase===id)enter='<button class="primary" id="returnStop">返回'+name+'</button>';
  const exits=chapterTrail(run)[id].slice(2);
  const onward=c.layout&&exits.length?'<p>下一站可到 · '+exits.map(next=>waypointName(c,next)).join(' / ')+'</p>':'';
  return '<b>'+waypoints[id].type+' · '+name+'</b><p>'+copy+'</p>'+onward+enter;
}
function openMap(){
  const c=chapter(run),{available}=routeProgress(run);
  modal(c.name+' · 路线图','<div class="atlas-head"><span>第 '+(run.chapter+1)+' / 3 章</span><span>生命 '+run.hp+'/'+run.max+' · '+run.coins+' 金币</span></div>'+
    drawTrail(c)+'<div class="trail-key"><span><i class="key-here"></i>当前位置</span><span><i class="key-open"></i>可前往</span><span><i class="key-line"></i>已走路线</span></div>'+
    '<div id="trailInfo" class="map-info" aria-live="polite">'+(available.length?'点亮起的地点，查看情报并选路。':'点选地点，可提前查看敌人、补给和首领情报。')+'</div>'+
    '<div class="atlas-footer"><button id="takeBreak">保存并休息</button><span>已游玩 '+Math.floor(run.playedMs/60000)+' 分钟 / 约 30 分钟</span></div>'+
    (run.total>0?'<button class="endbtn" id="newTrail">从森林小径重新开始</button>':''));
  body.querySelector('.trail-sheet').onclick=e=>{
    const pin=e.target.closest('[data-point]');if(!pin)return;
    for(const other of body.querySelectorAll('[data-point]'))other.setAttribute('aria-pressed',String(other===pin));
    for(const road of body.querySelectorAll('.trail-lines .possible'))road.classList.toggle('preview',road.dataset.to===pin.dataset.point);
    $('trailInfo').innerHTML=waypointDetail(c,pin.dataset.point);
    if($('returnStop'))$('returnStop').onclick=()=>openStop();
    $('trailInfo').scrollIntoView({block:'nearest'});
  };
  $('takeBreak').onclick=()=>restScreen(false);
  if($('newTrail'))$('newTrail').onclick=()=>openDeparture('返回地图',openMap);
}
$('intent').onclick=()=>{
  if(playingTurn||run.phase!=='battle')return;
  const id=encounterId(run),move=currentMove(run);
  modal(foe(run).name,'<p class="sub">本回合 · '+move.name+'</p><p>'+move.detail+'。</p>'+moveList(id));
  body.querySelector('details').open=true;
};
$('pack').onclick=()=>modal('本局遗物','<div class="relic-list">'+run.relics.map(id=>relicCard(id,false)).join('')+'</div>');
function practice(entries,pools,index=0){
  if(index===entries.length){openBook(pools===archivePools);return;}
  const entry=entries[index];
  const kind=entry[0].includes(' ')?3:Math.floor(Math.random()*2);
  const q=makeQuestion(entry,kind,kind<2?pools.words:pools.phrases);
  if(kind>=2){rememberPhrase(run,q.en);save('run',run);}
  modal('错词复习 · '+(index+1)+' / '+entries.length,'<div class="quiz-body">'+questionContent(q,'data-practice')+'</div>');
  body.querySelectorAll('[data-practice]').forEach(button=>button.onclick=()=>{
    const ok=q.options[Number(button.dataset.practice)]===q.answer;
    recordAnswer(journal,q.en,ok,completedRounds,false);
    save('words',journal);
    sound(ok?'correct':'retry');
    modal(ok?'记住了！':'再看一眼','<p class="result">'+htmlText(q.en)+' · '+htmlText(q.zh)+
      '</p>'+listenButton(q.en,ok?'听发音':'听正确读音')+'<p class="sub">'+(ok?'这个词已完成复习。':'这个词会留在复习列表里。')+
      '</p><button class="primary" id="nextReview">'+(index+1===entries.length?'回到图鉴':'复习下一个')+'</button>');
    $('nextReview').onclick=()=>practice(entries,pools,index+1);
  });
}
function openBook(all=false){
  const pools=all?archivePools:activePools;
  const seen=[...pools.words,...pools.phrases].filter(([en])=>journal[en]);
  seen.sort((a,b)=>journal[b[0]].wrong-journal[a[0]].wrong);
  const review=seen.filter(([en])=>needsWordReview(journal[en]));
  const offer=review.length?'<button class="primary review-action" id="practice">复习错词 · '+review.length+' 项</button>':'';
  modal('单词图鉴','<div class="journal-scope"><span>'+ (all?'全部学习记录':'当前词库')+' · 已遇见 '+seen.length+' 项</span><button id="toggleScope">'+(all?'查看当前词库':'查看全部记录')+'</button></div>'+offer+(seen.length?seen.map(([en,zh])=>'<div class="wordrow"><div><b>'+htmlText(en)+'</b><br>'+htmlText(zh)+'</div>'+listenButton(en,'听发音',true)+'<small>战斗答对 '+journal[en].right+' 次<br>战斗答错 '+journal[en].wrong+' 次</small></div>').join(''):'<p class="modal-copy">完成第一道题，就能在这里复习学过的单词或短语。</p>'));
  $('toggleScope').onclick=()=>openBook(!all);
  if(review.length)$('practice').onclick=()=>practice(review,pools);
}
function chooseStudyBook(previous){
  const bookId=previous?.bookId??run?.books?.words?.[0]??'1a';
  const options=studyGroups.map(group=>'<optgroup label="'+group.label+'">'+group.books.map(id=>
    '<option value="'+id+'">'+vocabularyBooks[id].title+(id==='9b'?'（预习版）':'')+'</option>').join('')+'</optgroup>').join('');
  modal('背单词','<form id="studySetup"><label class="departure-grade">选择词库<select id="studyBook">'+options+'</select></label>'+
    '<label class="departure-grade">练习内容<select id="studyKind"><option value="words">单词</option><option value="phrases">短语</option></select></label>'+
    '<button class="primary" type="submit">开始练习 · 5 张卡片</button></form>');
  $('studyBook').value=bookId;
  $('studyKind').value=previous?.kind??'words';
  $('studySetup').onsubmit=e=>{
    e.preventDefault();
    startStudySet($('studyBook').value,$('studyKind').value);
  };
}
function startStudySet(bookId,kind,previousCards=[]){
  const pool=vocabularyBooks[bookId][kind];
  const previous=new Set(previousCards);
  const buckets=[[],[],[],[]];
  for(const [en] of pool){
    const record=journal[en];
    const priority=previous.has(en)?3:needsWordReview(record)?0:record?2:1;
    buckets[priority].push(en);
  }
  const cards=buckets.flatMap(bucket=>shuffle(bucket)).slice(0,5);
  saveStudy({bookId,kind,cards,index:0,again:[],revealed:false});
}
function saveStudy(session){
  save('flashcards',session);
  renderStudy(session);
}
function renderStudy(s){
  const pool=vocabularyBooks[s.bookId][s.kind];
  const name=vocabularyBooks[s.bookId].title+' · '+(s.kind==='words'?'单词':'短语');
  if(s.index===s.cards.length){
    modal('本组练习完成','<section class="study-panel"><p class="sub">'+name+'</p><p class="study-score">记住了 <strong>'+(s.cards.length-s.again.length)+'</strong> / '+s.cards.length+' 项</p>'+
      (s.again.length?'<button class="primary" id="studyAgain">再练这 '+s.again.length+' 项</button>':'')+
      '<button class="study-next" id="studyNextSet">再学一组</button><button class="endbtn" id="studyChoose">换词库</button></section>');
    if(s.again.length)$('studyAgain').onclick=()=>saveStudy({...s,cards:s.again,index:0,again:[],revealed:false});
    $('studyNextSet').onclick=()=>startStudySet(s.bookId,s.kind,s.cards);
  }else{
    const en=s.cards[s.index];
    const [,zh]=pool.find(entry=>entry[0]===en);
    modal('背单词','<section class="study-panel"><div class="study-heading"><span>'+name+'</span><b>'+(s.index+1)+' / '+s.cards.length+'</b></div>'+
      '<article class="study-card"><h3 lang="en">'+htmlText(en)+'</h3>'+listenButton(en)+'<p class="study-meaning">'+(s.revealed?htmlText(zh):'想一想，它是什么意思？')+'</p></article>'+
      (s.revealed?'<div class="study-ratings"><button id="studyHard">还不熟</button><button class="primary" id="studyKnown">记住了</button></div>':'<button class="primary" id="studyReveal">看释义</button>')+
      '<button class="endbtn" id="studyChoose">换词库</button></section>');
    if(s.revealed){
      const rate=known=>{
        recordAnswer(journal,en,known,completedRounds,false);
        save('words',journal);
        if(!known)s.again.push(en);
        s.index++;s.revealed=false;saveStudy(s);
      };
      $('studyHard').onclick=()=>rate(false);
      $('studyKnown').onclick=()=>rate(true);
    }else $('studyReveal').onclick=()=>{s.revealed=true;saveStudy(s);};
  }
  $('studyChoose').onclick=()=>chooseStudyBook(s);
}
$('study').onclick=()=>{
  const s=load('flashcards',null);
  const pool=s&&['words','phrases'].includes(s.kind)&&vocabularyBooks[s.bookId]?.[s.kind];
  if(!Array.isArray(pool)||!Array.isArray(s.cards)||!s.cards.length||s.cards.length>5)return chooseStudyBook();
  const validCards=s.cards.every(en=>pool.some(entry=>entry[0]===en));
  const validProgress=Number.isInteger(s.index)&&s.index>=0&&s.index<=s.cards.length;
  const validReview=Array.isArray(s.again)&&s.again.every(en=>s.cards.includes(en));
  if(validCards&&validProgress&&validReview)renderStudy(s);
  else chooseStudyBook();
};
$('map').onclick=$('route').onclick=openMap;$('book').onclick=()=>openBook();
$('battleNav').onclick=()=>document.querySelector('#gameScreen main').scrollIntoView({block:'start'});
$('help').onclick=()=>{
  modal('玩法说明','<p class="modal-copy">先看怪物头顶的行动意图，再选择一张行动卡。答对即可发动，答错会跳过你的行动。只要怪物还在场，它就会按预告行动。</p>'+actions.map(([name,type],i)=>'<div class="wordrow"><b>'+name+'</b><span>'+type+'</span></div>').join('')+'<p class="sub">护盾可抵挡本回合伤害。你的魔法攻击可以穿透怪物护盾。地图上的连线决定可前往的地点。选择精英可连拿两件遗物，商店可用金币补给。击败第三章首领即可通关。整程约 30 分钟，地图里可以保存并休息。</p><p class="sub">短语补全和互译共用记录，优先练本局和前两次练短语的冒险里没见过的表达。答错后，打完三个回合就会排入复习；再选对应题型时有机会遇到。连续答对的词和短语会逐渐少出。</p>'+
    '<label><input type="checkbox" id="musicPreference"> 开启游戏声音时播放背景音乐</label>');
  const toggle=$('musicPreference');toggle.checked=musicEnabled;
  toggle.onchange=()=>{musicEnabled=toggle.checked;save('music',musicEnabled);setMix();};
};
$('titleSound').onclick=$('sound').onclick=()=>{
  enabled=!(enabled&&mix&&audioCtx?.state==='running');save('audio',enabled);
  if(enabled)startGameAudio(true);else stopGameAudio();
  updateSound();
};
$('cards').onclick=e=>{const card=e.target.closest('[data-action]');if(card)startQuiz(Number(card.dataset.action));};
body.onclick=async e=>{
  const choice=e.target.closest('[data-relic],[data-path],[data-stop]');
  if(!choice||choice.disabled||body.inert||!dlg.open||run.recap||run.paused)return;
  const {relic,path,stop,value}=choice.dataset;
  const rewardId=relic??value;
  const previousRank=relicRank(run,rewardId);
  let changed=false;
  if(relic)changed=claimRelic(run,relic,Number(choice.dataset.picks));
  else if(path)changed=chooseRoute(run,path);
  else if(stop==='visit')changed=visit(run,value);
  else if(stop==='buy')changed=purchase(run,value);
  else if(stop==='leave')changed=leaveStop(run,value);
  else if(stop==='camp')changed=camp(run,value);
  else if(stop==='next')changed=nextChapter(run);
  if(!changed)return;
  save('run',run);
  if(relicRank(run,rewardId)>previousRank)sound(previousRank?'upgrade':'relic');
  if(path||stop==='visit')await walkToWaypoint(path||value);
  display();
  if(relic){
    body.querySelectorAll('[data-relic]').forEach(button=>{button.disabled=true;});
    choice.classList.add('claimed');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pulse=reduced?null:choice.animate([{transform:'scale(.985)'},{transform:'scale(1)'}],{duration:160,easing:'ease-out'});
    // Keep the old, disabled hand under a second tap while the new hand is already saved.
    await Promise.all([pulse?.finished.catch(()=>{}),run.phase==='reward'?pause(450):null]);
    if(!dlg.open||!body.contains(choice))return;
  }
  if(run.phase==='battle')dlg.close();else if(stop==='buy')openMarket(value);else outcome();
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dlg.open)cancelQuiz();});
document.addEventListener('keydown',e=>{if($('titleScreen').hidden&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!dlg.open&&/^[1-4]$/.test(e.key)){e.preventDefault();startQuiz(Number(e.key)-1);}});
renderSlot();
updateSound();
