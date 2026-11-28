'use strict';
const starterWords = [
  ['apple','苹果'],['forest','森林'],['moon','月亮'],['star','星星'],['river','河流'],['leaf','叶子'],['bird','鸟'],['rabbit','兔子'],['cloud','云'],['rain','雨'],['stone','石头'],['flower','花'],['bread','面包'],['milk','牛奶'],['book','书'],['pencil','铅笔'],['window','窗户'],['table','桌子'],['shoe','鞋子'],['train','火车'],['turtle','乌龟'],['garden','花园'],['bridge','桥'],['mountain','山']
];
const starterPhrases = [
  ['brush my teeth','刷我的牙'],['drink some water','喝些水'],['open the door','打开门'],['read a book','读一本书'],['fly a kite','放风筝'],['wash my hands','洗我的手'],['draw a picture','画一幅画'],['sing a song','唱一首歌'],['ride a bike','骑自行车'],['play the piano','弹钢琴'],['walk to school','步行去学校'],['look at the moon','看月亮'],['plant a tree','种一棵树'],['feed the cat','喂猫'],['pick an apple','摘一个苹果'],['make a cake','做一个蛋糕']
];
const actions = [
  ['防御','单词英译中','shield','抵挡伤害','护盾'],
  ['物理攻击','单词中译英','sword','造成伤害','物理伤害'],
  ['魔法攻击','短语补全','wand','穿透护盾','魔法伤害'],
  ['治疗','短语随机互译','potion','恢复生命','生命']
];
// Each encounter has a visible cycle. The preview and the resolution read the same move.
const encounters={
  grove:{place:'森林小径',name:'森芽史莱姆',image:'slime.png',hp:24,
    guide:'森芽会在两次撞击之间撑开叶盾。看见护盾时，魔法可以穿透它。',
    moves:[['嫩芽轻撞','attack',5,'sprout-bump'],['卷叶护身','guard',5],['弹跳扑击','attack',7,'sprout-leap']]},
  creek:{place:'萤光溪谷',name:'晶石水獭',image:'creek.webp',hp:28,
    guide:'水獭抱起晶石汲水时会回复 4 点生命，这回合可以抢攻。看到爪间聚成圆形水珠，就要防它的 8 点魔法水弹。',
    moves:[['碎浪拍击','attack',5],['汲水凝珠','heal',4,'otter-gather'],['晶石水弹','magic',8,'otter-shot']]},
  thorn:{place:'荆棘坡',name:'棘背野猪',image:'thorn.webp',hp:34,
    guide:'刨地时可以抢攻或治疗。下回合冲锋造成 11 点伤害。举盾挡住一部分就能让野猪失衡，紧接着的一回合用剑多打 4 点。',
    moves:[['刨地蓄势','charge',0,'boar-scrape'],['棘角冲锋','attack',11,'boar-rush'],['树皮护甲','guard',6],['侧身扫击','attack',7]]},
  crown:{place:'星落林地',name:'星冠史莱姆',image:'crown.webp',hp:52,breakAt:8,weakenedStarfall:8,
    guide:'藤甲在回合结束时成盾。星冠蓄力时，一击造成至少 8 点伤害就能击裂星冠，下回合坠星从 12 降到 8。也可以趁蓄力回血，再举盾接坠星。',
    moves:[['藤甲合拢','guard',7],['顶盾撞击','attack',8],['星冠蓄力','charge',0,'gather-stars'],['坠星重击','magic',12,'starfall']]}
};
const chapters=[
  {name:'森林远征',start:'grove',creek:'creek',thorn:'thorn',boss:'crown',event:'林间树洞'},
  {name:'溪谷遗迹',start:'ferry',creek:'spring',thorn:'briar',boss:'tide',event:'潮汐石井'},
  {name:'星冠高塔',start:'watch',creek:'spire',thorn:'gate',boss:'oracle',event:'星图残页'}
];
// Kindred creatures share their silhouettes, but have distinct, readable move cycles.
Object.assign(encounters,{
  ferry:{place:'遗迹渡口',name:'涟纹水獭',image:'creek.webp',hp:26,arena:'creek',guide:'渡口守卫先放水弹，再以水幕护住自己。',
    moves:[['浅水弹','magic',5],['水幕','guard',5,'ripple-veil'],['尾浪','attack',7]]},
  spring:{place:'雾泉石道',name:'泉芽史莱姆',image:'slime.png',hp:30,arena:'creek',guide:'它在泉水里生长，扎根回血时适合进攻。',
    moves:[['泉叶拍击','attack',6],['扎根吸水','heal',3,'root-drink'],['露珠飞溅','magic',7]]},
  briar:{place:'沉桥隘口',name:'沉木棘卫',image:'thorn.webp',hp:36,arena:'thorn',guide:'沉木护甲之后是两次攻击。看住第二次猛烈的横扫。',
    moves:[['沉木覆身','guard',6],['踏桥','attack',7],['裂木横扫','attack',10,'timber-sweep']]},
  tide:{place:'回潮圣坛',name:'环潮灵龟',image:'tide.webp',hp:48,arena:'creek',guide:'水纹向上卷时，灵龟将结起护盾，下一回合可用魔法穿盾。退潮时它抬起前鳍，露出金色腹甲；这回合用物理攻击额外造成 4 点伤害。',
    moves:[['涨潮结甲','guard',8,'tide-rise'],['拍岸浪','magic',9],['落潮露甲','expose',0,'tide-open'],['碎石鳍击','attack',8]]},
  watch:{place:'塔下星阶',name:'星露哨兵',image:'slime.png',hp:30,arena:'crown',guide:'哨兵点亮额前星光，再打出落星弹。',
    moves:[['点星','charge',0,'spark-gather'],['落星弹','magic',9,'spark-shot'],['弹跳撞击','attack',6]]},
  spire:{place:'镜泉回廊',name:'镜泉水獭',image:'creek.webp',hp:32,arena:'creek',guide:'镜泉水獭轮流架盾和攻击；护盾生效时可以施放魔法。',
    moves:[['镜泉护身','guard',7,'mirror-scales'],['折光水刃','magic',8],['尾鳍拍击','attack',6]]},
  gate:{place:'玫棘塔门',name:'赤棘门卫',image:'thorn.webp',hp:38,arena:'thorn',guide:'两次轻击后，抬蹄蓄势，接下来是重冲锋。',
    moves:[['獠牙轻挑','attack',5],['踏地','attack',6],['抬蹄蓄势','charge',0,'gate-rear'],['破门突击','attack',12,'gate-ram']]},
  oracle:{place:'观星台',name:'双曜星枭',image:'oracle.webp',hp:54,arena:'crown',guide:'双曜环会映出下一招。银色月牙亮起，它将甩出月刃；下回合金翼扬起，它会俯冲。两次攻击各可防御一次，随后聚光时可以抢攻或治疗。',
    moves:[['月羽结界','guard',8],['月刃掠影','magic',8,'moon-blade'],['日翼俯冲','attack',9,'sun-dive'],['双曜聚光','charge',0],['星轨坠落','magic',13]]}
});
Object.assign(encounters,{
  bend:{place:'月牙浅滩',name:'翻石幼龟',image:'tide.webp',arena:'creek',hp:29,
    guide:'它缩壳后会甩尾。看到它翻倒、浅金色腹甲朝上，这一回合用物理攻击能多打 4 点。',
    moves:[['缩壳','guard',6],['甩尾','attack',7],['翻身晒背','expose',0,'shell-roll']]},
  roost:{place:'松针崖',name:'风切林枭',image:'oracle.webp',arena:'thorn',hp:33,
    guide:'两道风刃之后，林枭借风盘旋，这回合可以抢攻或治疗。等它收翼、对准勇者时，举盾迎接 10 点物理伤害的俯冲。',
    moves:[['短羽风刃','magic',5],['长羽风刃','magic',6],['盘旋','charge',0,'wind-circle'],['破风俯冲','attack',10,'wind-dive']]},
  arch:{place:'苔石拱门',name:'苔甲巡卫',image:'thorn.webp',arena:'creek',hp:30,
    guide:'巡卫先以盾角顶撞，再披甲过桥。护甲升起后的回合用魔法更有效。',
    moves:[['盾角顶撞','attack',6],['披挂苔甲','guard',7,'moss-mail'],['踏石','attack',7]]},
  whirl:{place:'洄流暗渠',name:'漩纹水獭',image:'creek.webp',arena:'creek',hp:35,
    guide:'它在水涡里蓄力，释放大浪后会浮出水面露甲。这是用物理攻击反击的机会。',
    moves:[['引流','charge',0,'draw-vortex'],['涡心大浪','magic',11,'surge'],['浮出水面','expose',0],['拍水','attack',6]]},
  lens:{place:'落星温室',name:'琉光芽灵',image:'slime.png',arena:'crown',hp:32,
    guide:'芽灵先以光束迎敌，随后吸光回血。利用吸光的空档治疗，或连续进攻。',
    moves:[['棱光扫射','magic',8],['吸光生长','heal',4,'sun-drink'],['藤枝横扫','attack',6]]},
  dial:{place:'断针钟楼',name:'铜盘星龟',image:'tide.webp',arena:'crown',hp:37,
    guide:'星龟架盾后蓄势，重击过后腹甲会露出。先穿盾，再抓住露甲的回合。',
    moves:[['铜盘锁合','guard',8],['钟摆蓄势','charge',0,'wind-clock'],['钟槌震击','attack',12,'bell-strike'],['腹甲外露','expose',0]]}
});
const branchVariants=[['bend','roost'],['arch','whirl'],['lens','dial']];
const workshopNames=['林中磨石','渡口铸台','星纹工坊'];
// Coordinates share the map's 100 × 100 viewBox. Exits drive both drawing and travel.
const trailLayouts={
  classic:{
    start:[48,89,'shop','event'],shop:[25,69,'creek','thorn'],event:[74,68,'creek','thorn'],
    creek:[31,47,'camp'],thorn:[76,46,'camp'],camp:[47,28,'boss'],boss:[56,9]
  },
  pass:{
    start:[53,90,'event','creek'],event:[22,75,'creek'],creek:[56,59,'shop','thorn'],
    shop:[24,42,'camp'],thorn:[76,42,'camp'],camp:[48,25,'boss'],boss:[54,8]
  },
  market:{
    start:[48,89,'creek','thorn'],creek:[24,69,'shop','camp'],thorn:[76,69,'shop','camp'],
    shop:[50,48,'camp'],camp:[50,28,'boss'],boss:[56,9]
  },
  shortcut:{
    start:[49,89,'shop','event'],shop:[23,69,'camp','creek'],event:[75,69,'creek','thorn'],
    creek:[48,48,'camp'],thorn:[80,48,'camp'],camp:[29,28,'boss'],boss:[52,9]
  }
};
// Stable keys are persisted in adventures. A rule combines an effect, an optional
// condition and attack kind, and a base amount (+1 per rank unless specified).
const relics={
  buckle:{name:'荆棘盾扣',icon:'shield',atlas:true,style:'guard',opening:true,tip:'挡住伤害，再用剑或魔法反击',
    effect:'damage',when:'afterBlock',base:3,readyBlade:true,burstSide:'hero'},
  echo:{name:'回响符石',icon:'wand',atlas:true,style:'mixed',tip:'剑和魔法轮流出手',
    effect:'damage',when:'alternateAttack',base:2,trail:'echo'},
  dew:{name:'晨露吊坠',icon:'potion',atlas:true,style:'mixed',tip:'治疗实际回血后，再攻击',
    effect:'healOnHit',when:'afterHeal',base:2,procName:'晨露'},
  ember:{name:'琥珀火种',icon:'sword',atlas:true,style:'mixed',tip:'趁敌人蓄力，用剑或魔法抢攻',
    effect:'damage',when:'charging',base:3},
  moss:{name:'苔纹护符',icon:'potion',atlas:true,style:'guard',tip:'血少时，挡住一击就能回血',
    effect:'healOnBlock',when:'halfHealth',base:3,procName:'护符'},
  prism:{name:'裂晶棱镜',icon:'wand',atlas:true,style:'magic',opening:true,tip:'看见敌人有盾，再放魔法',
    effect:'damage',when:'enemyShield',kind:2,base:4},
  shell:{name:'听潮贝',icon:'shell',style:'guard',tip:'看见魔法预告就举盾',
    effect:'ward',when:'magicIntent',base:3},
  bell:{name:'归林铃',icon:'bell',style:'guard',tip:'先挡住伤害，再治疗',
    effect:'healing',when:'afterBlock',base:3},
  fang:{name:'赤牙磨石',icon:'fang',style:'physical',opening:true,tip:'看见物理预告，可以抢攻',
    effect:'damage',when:'physicalIntent',kind:1,base:2},
  plume:{name:'先声羽',icon:'plume',style:'magic',opening:true,tip:'开场先放魔法',
    effect:'damage',when:'firstTurn',kind:2,base:4,burstSide:'hero'},
  coin:{name:'旅商印币',icon:'coin',style:'physical',opening:true,tip:'留最后一击给剑',
    effect:'goldOnKill',kind:1,base:3},
  seed:{name:'月桂种',icon:'seed',style:'magic',tip:'治疗实际回血后，再放魔法',
    effect:'damage',when:'afterHeal',kind:2,base:4}
};
const relicStyles={guard:[],physical:[],magic:[],mixed:[]};
for(const [id,relic] of Object.entries(relics))relicStyles[relic.style].push(id);

const relicConditions={
  afterBlock:{text:'挡住伤害后的下一回合',matches:s=>s.combo==='block'},
  afterHeal:{text:'治疗实际回血后的下一回合',matches:s=>s.combo==='heal'},
  alternateAttack:{text:'上回合用另一种攻击命中后',matches:(s,kind)=>(kind===1&&s.combo==='magic')||(kind===2&&s.combo==='physical')},
  charging:{text:'敌人蓄力时',matches:(s,kind,move)=>move.type==='charge'},
  halfHealth:{text:'生命在半血及以下时',matches:s=>s.hp<=s.max/2},
  enemyShield:{text:'敌人持盾时',matches:s=>s.guard>0},
  magicIntent:{text:'敌人预告魔法攻击时',matches:(s,kind,move)=>move.type==='magic'},
  physicalIntent:{text:'敌人预告物理攻击时',matches:(s,kind,move)=>move.type==='attack'},
  firstTurn:{text:'每场战斗的第一回合',matches:s=>s.turn===1}
};
const relicEffectText={
  damage:(action,n)=>action+'命中时额外造成 '+n+' 点伤害',
  healOnHit:(action,n)=>action+'命中时回复 '+n+' 点生命',
  healOnBlock:(action,n)=>'成功挡住伤害后回复 '+n+' 点生命',
  ward:(action,n)=>'防御额外获得 '+n+' 点护盾',
  healing:(action,n)=>'治疗额外回复 '+n+' 点生命',
  goldOnKill:(action,n)=>'以'+action+'击败敌人时额外获得 '+n+' 枚金币'
};
function relicPoints(relic,rank){
  return relic.base+(rank-1)*(relic.perLevel??1);
}
function relicText(id,rank){
  const relic=relics[id];
  const condition=relic.when?relicConditions[relic.when].text+'，':'';
  const action=relic.kind===1?'物理攻击':relic.kind===2?'魔法攻击':'攻击';
  return condition+relicEffectText[relic.effect](action,relicPoints(relic,rank))+'。';
}
function relicBonuses(s,kind,move,effect){
  const bonuses=[];
  for(const [id,relic] of Object.entries(relics)){
    if(relic.effect!==effect||!s.relics.includes(id))continue;
    if(relic.kind!=null&&relic.kind!==kind)continue;
    if(relic.when&&!relicConditions[relic.when].matches(s,kind,move))continue;
    bonuses.push({id,points:relicPoints(relic,relicRank(s,id))});
  }
  return bonuses;
}
function totalPoints(bonuses){
  return bonuses.reduce((sum,bonus)=>sum+bonus.points,0);
}
// Allocate only healing that fits. Full health never produces a relic trigger.
function effectiveHealing(bonuses,missing){
  const applied=[];
  for(const {id,points} of bonuses){
    if(missing<=0)break;
    const gain=Math.min(points,missing);
    applied.push({id,points:gain});missing-=gain;
  }
  return applied;
}
// Each shared tip describes a sequence that works with either relic picked first.
const relicPairs=[
  ['buckle','moss','半血时挡伤回血，下回合反击'],
  ['buckle','shell','挡住魔法，下回合反击'],
  ['shell','bell','挡住魔法，下回合治疗'],
  ['bell','seed','先挡伤，再治疗补血，接着放魔法'],
  ['bell','dew','先挡伤，再治疗补血，接着攻击'],
  ['dew','seed','治疗补血后，用魔法追击补剩余生命'],
  ['fang','coin','迎着物理预告，用剑收尾赚金币'],
  ['ember','coin','趁蓄力用剑收尾赚金币'],
  ['plume','echo','开场魔法命中，下回合接剑'],
  ['prism','echo','剑命中后，用魔法打持盾敌人'],
  ['fang','echo','魔法命中后，迎着物理预告出剑']
];
function relicPair(a,b){
  return relicPairs.find(([left,right])=>(a===left&&b===right)||(a===right&&b===left));
}
function rewardTip(s,id){
  const partners=[s.offerFocus,...s.relics];
  for(const held of partners){
    const pair=relicPair(id,held);
    if(pair)return pair[2];
  }
  return relics[id].tip??'';
}
function chapter(s){
  const index=s.chapter??0;
  return {...chapters[index],...s.itinerary?.[index]};
}
function chapterTrail(s){
  const c=chapter(s),layout=trailLayouts[c.layout??'classic'];
  if(c.layout==='shortcut'&&c.shortcutFrom==='event'){
    return {...layout,shop:layout.event,event:layout.shop};
  }
  if(c.layout==='market'&&c.marketApproach&&c.marketApproach!=='both'){
    const bypass=c.marketApproach==='creek'?'thorn':'creek';
    return {...layout,[bypass]:layout[bypass].filter(exit=>exit!=='shop')};
  }
  return layout;
}
function routeProgress(s){
  if(chapter(s).layout){
    const travelled=s.trail;
    const available=s.phase==='route'?chapterTrail(s)[travelled.at(-1)].slice(2):[];
    return {travelled,available};
  }
  const travelled=['start'];
  if(s.visit)travelled.push(s.visit);
  if(s.route)travelled.push(s.route);
  if(s.phase==='camp'||s.stage===2)travelled.push('camp');
  if(s.stage===2)travelled.push('boss');
  return {travelled,available:s.phase==='fork'?['shop','event']:s.phase==='route'?['creek','thorn']:[]};
}
function encounterId(s){const c=chapter(s);return s.stage===0?c.start:s.stage===2?c.boss:c[s.route];}
function foe(s){return encounters[encounterId(s)];}
function currentMove(s){
  const moves=foe(s).moves, index=(s.turn-1)%moves.length;
  const [name,type,basePower,motion]=moves[index],next=moves[(index+1)%moves.length];
  const crown=encounterId(s)==='crown'?encounters.crown:null;
  const cracked=crown&&motion==='starfall'&&s.crownCracked;
  const power=cracked?crown.weakenedStarfall:basePower;
  let label=name+(power?' '+power:''),breakAt=0;
  const detail={attack:'造成 '+power+' 点物理伤害',magic:'造成 '+power+' 点魔法伤害',
    guard:'获得 '+power+' 点护盾，抵挡下回合物理攻击',heal:'回复 '+power+' 点生命',
    expose:'本回合露甲，物理伤害 +4',charge:'本回合蓄力，下回合'+next[0]+' '+next[2]+' 点伤害'};
  if(encounterId(s)==='thorn'){
    if(motion==='boar-scrape')detail.charge='下回合冲锋 · 本回合可抢攻或治疗';
    if(motion==='boar-rush')detail.attack='冲锋 '+power+' · 举盾可使它失衡';
  }
  if(crown){
    if(type==='guard')detail.guard='回合结束时才获得 '+power+' 点护盾';
    if(type==='charge'){
      breakAt=crown.breakAt;
      label='蓄力 · 下回合坠星 '+next[2];
      detail.charge='这一击打出 '+breakAt+' 点，下一回合坠星由 '+next[2]+' 降至 '+crown.weakenedStarfall;
    }
    if(motion==='starfall'){
      label='坠星 '+power+(cracked?' · 星冠已裂':'');
      detail.magic=(cracked?'星冠已裂':'星冠完整')+'，本回合造成 '+power+' 点魔法伤害';
    }
  }
  return {name,label,type,power,motion,breakAt,nextPower:next[2],detail:detail[type]+(encounterId(s)==='oracle'&&type!=='charge'?'；下招 '+next[0]+(next[2]?' '+next[2]:'') :''),icon:{attack:'sword',magic:'wand',charge:'flag',expose:'flag',guard:'shield',heal:'potion'}[type]};
}
function shuffle(list) {
  const a=[...list];
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
function freshRun(previousRun) {
  const pastPhraseRuns=(previousRun?.phraseHistory??[]).filter(phrases=>phrases.length).slice(-2);
  const layouts=shuffle(['pass','market','shortcut']);
  const itinerary=chapters.map((c,i)=>({
    layout:layouts[i],
    ...(layouts[i]==='market'?{marketApproach:shuffle(['both','creek','thorn'])[0]}:{}),
    ...(layouts[i]==='shortcut'?{shortcutFrom:Math.random()<0.5?'shop':'event'}:{}),
    creek:Math.random()<0.5?c.creek:branchVariants[i][0],
    thorn:Math.random()<0.5?c.thorn:branchVariants[i][1],
    event:Math.random()<0.5?c.event:workshopNames[i],
    stock:shuffle(Object.keys(relics)).slice(0,2)
  }));
  return {chapter:0,itinerary,coins:0,levels:{},playedMs:0,stage:0,turn:1,hp:40,max:40,enemy:encounters.grove.hp,enemyMax:encounters.grove.hp,guard:0,
    route:null,trail:['start'],relics:[],combo:null,phraseHistory:[...pastPhraseRuns,[]],
    power:[8,8,7,8],phase:'battle',asked:[],correct:0,total:0,log:['进入森林小径，遇见了森芽史莱姆。']};
}
const vocabularyBooks={...pepBooks,...examBooks};
const bookIds=Object.keys(vocabularyBooks);
const studyGroups=[
  {id:'1',label:'一年级',books:['1a','1b']},
  {id:'2',label:'二年级',books:['2a','2b']},
  {id:'3',label:'三年级',books:['3a','3b']},
  {id:'4',label:'四年级',books:['4a','4b']},
  {id:'5',label:'五年级',books:['5a','5b']},
  {id:'6',label:'六年级',books:['6a']},
  {id:'7',label:'七年级',books:['7a','7b']},
  {id:'8',label:'八年级',books:['8a','8b']},
  {id:'9',label:'九年级',books:['9a','9b']},
  {id:'hs',label:'高中',books:['hs']},
  {id:'cet4',label:'大学英语四级',books:['cet4']},
  {id:'cet6',label:'大学英语六级',books:['cet6']},
  {id:'toefl',label:'托福',books:['toefl']}
];
const defaultBooks={words:['7a'],phrases:['7a']};

function validSelection(saved){
  function selected(type){
    const ids=bookIds.filter(id=>Array.isArray(saved?.[type])&&saved[type].includes(id));
    return ids.length?ids:[...defaultBooks[type]];
  }
  return {words:selected('words'),phrases:selected('phrases')};
}

function entriesFromBooks(ids,type){
  const unique=new Map();
  for(const id of ids){
    for(const [en,zh] of vocabularyBooks[id][type])unique.set(en,zh);
  }
  return Array.from(unique);
}

function poolsFor(selection){
  return {words:entriesFromBooks(selection.words,'words'),phrases:entriesFromBooks(selection.phrases,'phrases')};
}

function turnStudy(s){
  return s.turnStudy??={books:validSelection(s.books),questions:[null,null,null,null]};
}
function setRunBooks(s,selection){
  // A book change can be the first interaction of an already-open round.
  if(s.books&&s.phase==='battle'&&!s.recap)turnStudy(s);
  s.books=validSelection(selection);
}
function questionForTurn(s,kind,journal,completedRounds){
  if(s.phase!=='battle'||s.recap)return null;
  const turn=turnStudy(s);
  if(!turn.questions[kind]){
    const question=ask(s,kind,poolsFor(turn.books),journal,completedRounds);
    turn.questions[kind]={...question,round:s.total};
  }
  return turn.questions[kind];
}

function needsWordReview(record){
  return record?.needsReview ?? (record?.wrong>0);
}

function correctStreak(record){
  if(!record)return 0;
  // Older saves have attempt counts but no sequence for mixed results.
  return record.streak ?? (needsWordReview(record)?0:record.wrong?1:record.right);
}

function recordAnswer(journal,en,ok,completedRounds,inBattle){
  const record=journal[en]??={right:0,wrong:0};
  const wasLearning=needsWordReview(record)||record.reviewAfter!=null;
  record.streak=ok?correctStreak(record)+1:0;
  record.needsReview=!ok;
  record.lastSeen=completedRounds;
  if(inBattle)record[ok?'right':'wrong']++;
  if(!ok)record.reviewAfter=completedRounds+3;
  else if(wasLearning&&record.streak<3)record.reviewAfter=completedRounds+(record.streak===1?8:18);
  else delete record.reviewAfter;
}

function rememberPhrase(s,en){
  // Keep the order of actual presentations, including questions closed without an answer.
  const shown=s.phraseHistory.at(-1);
  const previous=shown.indexOf(en);
  if(previous!==-1)shown.splice(previous,1);
  shown.push(en);
}

function ask(s,kind,pools,journal={},completedRounds=0){
  const isPhrase=kind>=2;
  const pool=isPhrase?pools.phrases:pools.words;
  const cooldown=Math.min(8,Math.floor(pool.length/2));
  const recent=new Set(cooldown?s.asked.slice(-cooldown):[]);
  // Zero means outside the three-run window. Smaller positive ranks mean older runs.
  const lastPhraseRun=new Map();
  if(isPhrase){
    s.phraseHistory.forEach((phrases,index)=>{
      for(const en of phrases)lastPhraseRun.set(en,index+1);
    });
    if(cooldown)for(const en of s.phraseHistory.flat().slice(-cooldown))recent.add(en);
  }
  let bestRunRank=Infinity;
  let due=null, earliest=Infinity, regular=null, totalWeight=0, poolAttempts=0;
  let fallback=null, bestRank=-1, oldest=-1;
  for(const entry of pool){
    const en=entry[0], record=journal[en];
    poolAttempts+=(record?.right??0)+(record?.wrong??0);
    // Old unresolved mistakes have no recorded due date. Respect the recent-turn gap.
    const reviewAfter=record?.reviewAfter ?? (needsWordReview(record)&&!recent.has(en)?0:null);
    if(reviewAfter!=null&&reviewAfter<=completedRounds){
      if(reviewAfter<earliest){earliest=reviewAfter;due=entry;}
      continue;
    }
    const age=completedRounds-(record?.lastSeen??-Infinity);
    if(reviewAfter==null&&!recent.has(en)&&age>=cooldown){
      const runRank=lastPhraseRun.get(en)??0;
      if(runRank<=bestRunRank){
        if(runRank<bestRunRank){bestRunRank=runRank;totalWeight=0;}
        const streak=Math.min(correctStreak(record),3);
        const weight=[8,5,2,1][streak];
        totalWeight+=weight;
        if(Math.random()*totalWeight<weight)regular=entry;
      }
    }
    // Small phrase pools can exhaust fresh choices. Reuse the oldest ordinary
    // item first, then a successful review, before shortening a mistake's gap.
    const rank=reviewAfter==null?2:record.needsReview?0:1;
    if(rank>bestRank||(rank===bestRank&&age>oldest)){
      bestRank=rank;oldest=age;fallback=entry;
    }
  }
  // Even repeated misses should leave room to explore the selected book.
  const reservePractice=poolAttempts%4===3&&regular;
  const entry=reservePractice?regular:(due??regular??fallback);
  const question=makeQuestion(entry,kind,pool);
  if(isPhrase)rememberPhrase(s,question.en);
  return question;
}
function phraseBlank(phrase){
  const tokens=Array.from(phrase.matchAll(/[\p{L}]+(?:[-'][\p{L}]+)*/gu));
  const target=tokens.reverse().find(({0:word})=>!["someone","someone's","something","one's","or"].includes(word.toLowerCase())) ?? tokens[0];
  return {answer:target[0],prompt:phrase.slice(0,target.index)+'____'+phrase.slice(target.index+target[0].length)};
}
function makeQuestion([en,zh],kind,pool) {
  const translateToEnglish=kind===1||(kind===3&&Math.random()<0.5);
  let prompt=translateToEnglish?zh:en, answer=translateToEnglish?en:zh;
  let alternatives;
  let hint=translateToEnglish?'选出对应的英文':'选出对应的中文';
  if(kind===2){
    ({answer,prompt}=phraseBlank(en));
    hint=zh+' · 选词补全短语';
    alternatives=pool.map(([phrase])=>phraseBlank(phrase).answer).filter(word=>word.toLowerCase()!==answer.toLowerCase());
  }else{
    const meanings=new Set(zh.split(/[；;]/));
    alternatives=pool.filter(([otherEn,otherZh])=>otherEn.toLowerCase()!==en.toLowerCase()&&!otherZh.split(/[；;]/).some(sense=>meanings.has(sense))).map(p=>p[translateToEnglish?0:1]);
  }
  return {kind,en,zh,prompt,answer,hint,...(kind===2?{blankIndex:prompt.indexOf('____')}:{direction:translateToEnglish?'zh-en':'en-zh'}),
    options:shuffle([answer,...shuffle([...new Set(alternatives)].filter(a=>a!==answer)).slice(0,3)])};
}
function restoreRun(s){
  // Older saves only kept the eight most recently answered prompts.
  s.phraseHistory??=[[...(s.asked??[])]];
  if(!Array.isArray(s.relics)){
    s.relics=[];s.combo=null;s.route=s.stage>0?'creek':null;
    delete s.offers;
  }
  if(s.chapter==null){
    const cleared=s.stage+Number(['reward','route','won'].includes(s.phase));
    s.chapter=0;s.coins=12*cleared;s.levels={};s.playedMs=0;
    if(s.phase==='route')s.phase='fork';
    if(s.phase==='won')s.phase='checkpoint';
  }
  s.levels??={};
  if(s.phase==='reward')s.picksLeft??=1;
  return s;
}
function logEvent(s,msg){s.log.unshift(msg);s.log=s.log.slice(0,80);}
function heal(s,points){
  const gain=Math.min(s.max-s.hp,points);s.hp+=gain;return gain;
}
// Used by both the action cards and combat so projected damage includes guard and relics.
function attackEffect(s,kind){
  const move=currentMove(s);
  let damage=s.power[kind]-(kind===1?s.guard:0);
  if(kind===1&&move.type==='expose')damage+=4;
  const stagger=kind===1&&s.staggered&&encounterId(s)==='thorn'?4:0;
  const bonuses=relicBonuses(s,kind,move,'damage');
  const sources=[];
  if(stagger)sources.push('失衡 +'+stagger);
  damage=Math.min(s.enemy,Math.max(0,damage+stagger+totalPoints(bonuses)));
  if(damage>0){
    for(const {id,points} of bonuses)sources.push(relics[id].name+' +'+points);
  }
  const triggers=damage?bonuses.map(b=>b.id):[];
  const recovery=damage?effectiveHealing(relicBonuses(s,kind,move,'healOnHit'),s.max-s.hp):[];
  const lethal=s.enemy>0&&damage===s.enemy;
  const breaksCrown=move.breakAt>0&&!lethal&&damage>=move.breakAt;
  const bounty=lethal?relicBonuses(s,kind,move,'goldOnKill'):[];
  return {damage,triggers,sources,lethal,breaksCrown,recovery,bounty};
}
function incomingHit(power,ward){
  const blocked=Math.min(power,ward);
  return {blocked,damage:power-blocked};
}
function supportEffect(s,kind){
  const bonuses=relicBonuses(s,kind,currentMove(s),kind===0?'ward':'healing');
  const points=s.power[kind]+totalPoints(bonuses);
  const effective=kind===0?bonuses:effectiveHealing(bonuses,s.max-s.hp-s.power[kind]);
  return {points,bonuses:effective,triggers:effective.map(b=>b.id)};
}
function settle(s,q,chosen){
  if(s.phase!=='battle'||s.recap||(q.round!=null&&q.round!==s.total))return;
  const ok=chosen===q.answer,move=currentMove(s),kind=q.kind;
  const attack=kind===1||kind===2;
  const triggers=[];
  let damageSources=[];
  let breaksCrown=false,hit=null,hpAfterHit=null,bonusGold=0;
  let ward=0,nextCombo=null,player='本回合未发动行动。',enemy='';
  s.total++;s.correct+=Number(ok);s.asked.push(q.en);s.asked=s.asked.slice(-8);
  delete s.turnStudy;
  if(ok&&kind===0){
    const effect=supportEffect(s,kind);
    ward=effect.points;triggers.push(...effect.triggers);
    player='举起盾牌，可抵挡 '+ward+' 点伤害。';
  }else if(ok&&kind===3){
    const effect=supportEffect(s,kind),gain=heal(s,effect.points);
    triggers.push(...effect.triggers);
    player='恢复了 '+gain+' 点生命。';
    if(gain>0)nextCombo='heal';
  }else if(ok&&attack){
    const effect=attackEffect(s,kind),damage=effect.damage;
    damageSources=effect.sources;
    breaksCrown=effect.breaksCrown;
    s.enemy-=damage;player=actions[kind][0]+'造成 '+damage+' 点伤害。';
    if(effect.sources.length)player+=effect.sources.join(' · ')+'。';
    if(damage>0){
      nextCombo=kind===1?'physical':'magic';triggers.push(...effect.triggers);
      for(const {id,points} of effect.recovery){
        player+=(relics[id].procName??relics[id].name)+'回复 '+heal(s,points)+' 点生命。';triggers.push(id);
      }
      bonusGold=totalPoints(effect.bounty);
      triggers.push(...effect.bounty.map(b=>b.id));
    }
  }
  const onBlock=[];
  const afterPlayer={hp:s.hp,enemy:s.enemy};
  delete s.staggered;delete s.crownCracked;
  if(breaksCrown)s.crownCracked=true;
  s.guard=0;
  if(s.enemy<=0)enemy=foe(s).name+'被击败了！';
  else if(move.type==='attack'||move.type==='magic'){
    hit=incomingHit(move.power,ward);
    const {blocked,damage}=hit;
    s.hp=Math.max(0,s.hp-damage);
    hpAfterHit=s.hp;
    enemy=move.name+(move.motion==='starfall'?' '+move.power:'')+'！'+(blocked?'挡住 '+blocked+' 点，':'')+'受到 '+(afterPlayer.hp-hpAfterHit)+' 点伤害。';
    if(blocked){
      nextCombo='block';
      if(s.hp>0&&encounterId(s)==='thorn'&&move.motion==='boar-rush'){
        s.staggered=true;
        enemy+='野猪失衡，下回合物理攻击 +4。';
      }
      if(s.hp>0){
        const recovery=effectiveHealing(relicBonuses(s,kind,move,'healOnBlock'),s.max-s.hp);
        for(const {id,points} of recovery){
          enemy+=(relics[id].procName??relics[id].name)+'回复 '+heal(s,points)+' 点生命。';onBlock.push(id);
        }
      }
    }
  }else if(move.type==='guard'){
    s.guard=move.power;enemy=move.name+'，敌人获得 '+s.guard+' 点护盾。';
  }else if(move.type==='heal'){
    const gain=Math.min(move.power,s.enemyMax-s.enemy);s.enemy+=gain;enemy=move.name+'，敌人回复 '+gain+' 点生命。';
  }else if(move.breakAt){
    enemy=breaksCrown?'星冠裂开，坠星 '+move.nextPower+' → '+encounters.crown.weakenedStarfall+'。':'星冠完整，下回合坠星 '+move.nextPower+'。';
  }else enemy=move.detail+'。';
  s.combo=nextCombo;
  const relicNames=[...triggers,...onBlock].map(id=>relics[id].name);
  logEvent(s,'第 '+s.turn+' 回合 · '+player+enemy+(relicNames.length?' 遗物生效 · '+relicNames.join('、'):''));
  if(!s.hp)s.phase='lost';
  else if(!s.enemy){
    const gold=(s.stage===1&&s.route==='thorn'?16:12)+bonusGold;
    s.coins+=gold;enemy+=' 获得 '+gold+' 金币。';
    if(s.stage===2)s.phase=s.chapter===chapters.length-1?'won':'checkpoint';
    else{
      s.phase='reward';s.picksLeft=s.stage===1&&s.route==='thorn'?2:1;
      if(s.stage===1&&s.route==='creek'){
        const gain=heal(s,6);enemy+=' 溪泉回复 '+gain+' 点生命。';logEvent(s,'溪谷补给 · 回复 '+gain+' 点生命。');
      }
      dealRelics(s);
    }
  }else s.turn++;
  return {ok,player,enemy,afterPlayer,ward,move,hit,hpAfterHit,damageSources,breaksCrown,playerRelics:triggers,blockRelics:onBlock};
}
function dealRelics(s,focus,previousHand){
  if(s.offers)return;
  const history=s.offerHistory??[];
  if(s.chapter===0&&s.stage===0&&!s.relics.length&&!history.length){
    const opening=['guard','physical','magic'].map(style=>shuffle(relicStyles[style].filter(id=>relics[id].opening))[0]);
    s.offers=shuffle(opening);
  }else{
    const all=Object.keys(relics);
    const fresh=all.filter(id=>!s.relics.includes(id));
    const recent=new Set(history.flat()),last=new Set(previousHand??history.at(-1));
    const hand=[];
    // Reserve enough places for every remaining new relic before allowing upgrades.
    function take(candidates){
      const left=candidates.filter(id=>!hand.includes(id));
      const newCards=left.filter(id=>fresh.includes(id));
      const roomForUpgrade=3-hand.length>fresh.filter(id=>!hand.includes(id)).length;
      if(!newCards.length&&!roomForUpgrade)return;
      const pool=newCards.length?newCards:left;
      const unseen=pool.filter(id=>!recent.has(id)&&!last.has(id));
      const rested=pool.filter(id=>!last.has(id));
      const preferred=[unseen,rested,pool].find(group=>group.length);
      if(!preferred)return;
      const card=shuffle(preferred)[0];
      hand.push(card);
      return card;
    }
    const match=focus&&take(all.filter(id=>relicPair(id,focus)));
    if(!match)take(all.filter(id=>s.relics.some(held=>relicPair(id,held))));
    const directions=[relicStyles.guard,relicStyles.physical,relicStyles.magic];
    const different=directions.filter(group=>!group.includes(hand[0]));
    const unexplored=different.filter(group=>!s.relics.some(id=>group.includes(id)));
    if(!take(unexplored.flat().filter(id=>fresh.includes(id))))take(different.flat().filter(id=>fresh.includes(id)));
    while(hand.length<3)take(all);
    s.offers=shuffle(hand);
  }
  if(focus)s.offerFocus=focus;
  s.offerHistory=[...history.slice(-1),[...s.offers]];
}
function enterEncounter(s,stage){
  delete s.turnStudy;delete s.staggered;delete s.crownCracked;
  s.stage=stage;s.enemy=s.enemyMax=foe(s).hp;s.turn=1;s.guard=0;s.combo=null;s.phase='battle';
  logEvent(s,'进入'+foe(s).place+'，遇见了'+foe(s).name+'。');
}
function claimRelic(s,id,picks=s.picksLeft){
  if(s.phase!=='reward'||picks!==s.picksLeft||!s.offers?.includes(id))return false;
  const previous=s.offers;
  delete s.offers;delete s.offerFocus;
  improveRelic(s,id);
  if(--s.picksLeft>0)dealRelics(s,id,previous);
  else{
    delete s.picksLeft;
    s.phase=chapter(s).layout?'route':s.stage===0?'fork':'camp';
  }
  return true;
}
function chooseRoute(s,id){
  if(!['creek','thorn'].includes(id)||!routeProgress(s).available.includes(id))return false;
  if(chapter(s).layout)s.trail.push(id);
  s.route=id;enterEncounter(s,1);return true;
}


function relicRank(s,id){return s.relics.includes(id)?(s.levels[id]??1):0;}
function improveRelic(s,id){
  const rank=relicRank(s,id)+1;
  if(rank===1)s.relics.push(id);
  s.levels[id]=rank;
  logEvent(s,relics[id].name+' · 等级 '+rank);
}
function wares(s){
  const c=chapter(s),[first,second]=c.stock??[s.relics.includes('buckle')?'moss':'echo',c.boss==='oracle'?'ember':'prism'];
  return [{id:'potion',price:5},{id:first,price:9},{id:second,price:12}];
}
function visit(s,place){
  if(!['shop','event','camp'].includes(place)||!routeProgress(s).available.includes(place))return false;
  if(chapter(s).layout)s.trail.push(place);
  if(place==='camp'){s.phase='camp';return true;}
  s.phase=place;s.visit=place;s.sold=[];
  return true;
}
function purchase(s,id){
  const item=wares(s).find(item=>item.id===id);
  if(s.phase!=='shop'||!item||s.sold.includes(id)||s.coins<item.price||(id==='potion'&&s.hp===s.max))return false;
  s.coins-=item.price;s.sold.push(id);
  if(id==='potion')logEvent(s,'旅行药水 · 回复 '+heal(s,10)+' 点生命。');else improveRelic(s,id);
  return true;
}
function leaveStop(s,choice){
  if(s.phase==='event'){
    if(chapter(s).event===workshopNames[s.chapter]){
      if(choice==='scrap'){s.coins+=7;logEvent(s,'回收金属 · 获得 7 金币。');}
      else if(s.relics.includes(choice)&&s.coins>=6){s.coins-=6;improveRelic(s,choice);}
      else return false;
    }else{
      if(!['spring','cache'].includes(choice))return false;
      if(choice==='spring')logEvent(s,'找到泉水 · 回复 '+heal(s,8)+' 点生命。');
      else{const found=6+Math.floor(Math.random()*6);s.coins+=found;logEvent(s,'找到钱袋 · 获得 '+found+' 金币。');}
    }
  }else if(s.phase!=='shop'||choice!=='leave')return false;
  s.phase='route';return true;
}
function camp(s,id){
  if(s.phase!=='camp')return false;
  if(id==='rest')logEvent(s,'营地休息 · 回复 '+heal(s,12)+' 点生命。');
  else if(s.relics.includes(id))improveRelic(s,id);else return false;
  if(chapter(s).layout)s.trail.push('boss');
  enterEncounter(s,2);return true;
}
function nextChapter(s){
  if(s.phase!=='checkpoint'||s.chapter>=chapters.length-1)return false;
  s.chapter++;s.route=null;delete s.visit;delete s.sold;
  if(chapter(s).layout)s.trail=['start'];
  heal(s,12);enterEncounter(s,0);return true;
}

function nodeNumber(s){
  if(chapter(s).layout)return s.trail.length;
  if(['fork','shop','event'].includes(s.phase))return 2;
  if(s.phase==='camp')return 4;
  if(s.phase==='route')return 3;
  return [1,3,5][s.stage];
}
