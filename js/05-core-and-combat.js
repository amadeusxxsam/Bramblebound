'use strict';

const $=id=>document.getElementById(id),G=$('game'),ctx=$('scene').getContext('2d'),ui=$('ui'),M=$('modal'),sin=Math.sin,cos=Math.cos,rand=Math.random,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),seq=n=>Array.from({length:n},(_,i)=>i)
let S={name:'Pip',job:0,classes:[0],born:0,crests:0,skillVer:2,second:-1,reb:0,lv:1,xp:0,g:2000,d:10,o:0,a:0,fr:0,wood:0,silk:0,bar:0,resin:0,plate:0,spore:0,wing:0,seed:0,rune:0,fang:0,dust:0,cord:0,ember:0,moon:0,bag:[0,61,63],eq:[0,-1,61,-1,63,-1,-1,-1,-1,-1,-1,-1],up:{},gem:{},ref:{},ench:{},stars:{},clears:0,tries:[],trial:-1,old:-1,sp:3,skills:{0:1,6:1},load:[0,6],shop:1,forge:1,clock:30,volume:true,fx:true,potions:0,claims:{m4:1},day:'',week:'',daily:0,weekly:0,ai:1,theme:0,paths:{},fest:0}
let saved=true;
try{let raw=JSON.parse(localStorage.getItem('bramble.v1'));if(raw){Object.assign(S,raw);migrateSkillState(S)}}catch{saved=false}
migrateInventoryState(S);migrateMaterialsState(S);migrateBeltState(S)
// Two players on one screen: while one of them acts, S shows that hero's gear and skills and duoReal keeps yours (see 05f-duo.js). Only yours is ever written down.
let duoReal=null
function duoOff(){if(duoReal){Object.assign(S,duoReal);duoReal=null}}
function save(){try{localStorage.setItem('bramble.v1',JSON.stringify(duoReal?{...S,...duoReal}:S))}catch{saved=false}}
const ico=(i,n=45)=>i>=4&&i<8?money(i-4,n):badge([1,2,7,3,8,9,10,11,0,3,4,14,12,6,14,12][i],n),btn=(s,f,c='',off=false)=>`<button class="${c}" onclick="${f}" ${off?'disabled':''}>${s}</button>`,jobs=()=>CLASSES.map(c=>c.name),slots=()=>'Weapon|Off-Hand|Helmet|Mask|Outfit|Gloves|Shoes|Back|Necklace|Ring I|Ring II|Bracelet'.split('|')
let ac,toastID,B=null,time=0,prev=0,page='',selection=0,category=0,world=0,stage=0,mode=0,balanced=true,keys={},guard=false,sureUp=false
document.addEventListener('click',e=>{if(e.target.closest('button'))sound(470,.085,740)},true)
function toast(s){clearTimeout(toastID);$('toast').textContent=s;toastID=setTimeout(()=>$('toast').textContent='',2600)}
// The scene keeps its 1280x720 coordinates, but its canvas gets as many pixels as the screen really shows (up to 2x), so the art
// is never drawn small and then blown up. sceneCap drops by itself on machines that cannot keep up (see frame).
// What it has learned about this device is kept for three days (not in the save: another device is another matter).
// VW: how wide the scene is. It is always 720 high; 1280 on a 16:9 screen, up to 1872 on a long phone, so the picture reaches both edges.
// PHONE: a small touch screen. The camera stands a quarter nearer there. camUser is what the player has pinched to, kept on this device.
let VW=1280,PHONE=false,fitProbe=null,camUser=1,camLow=.6
const PHONE_TOUCH=matchMedia('(pointer:coarse)').matches||/Android|iPhone|iPad/.test(navigator.userAgent)
const camNear=()=>PHONE?1.25:1,camFrame=()=>Math.min(camNear(),VW/1280),camFit=W=>clamp(VW/W,.44,1) // nearer | nearer without losing the sides of a framed shot | the whole field
try{const v=+localStorage.getItem('bramble.cam');if(v>=.6&&v<=1.8)camUser=v}catch{}
let sceneK=1,sceneCap=2,sceneN=0,sceneT=0,sceneTry=null,sceneDone=false,sceneLite=false // sceneLite: a phone for which fewer pixels were not enough goes without haze, rays and most of the dust
try{const o=JSON.parse(localStorage.getItem('bramble.scene')||'null');if(o&&Date.now()-o.at<2592e5&&o.cap>=.6&&o.cap<=2){sceneCap=o.cap;sceneLite=!!o.lite}}catch{}
function sceneNote(){try{localStorage.setItem('bramble.scene',JSON.stringify({cap:sceneCap,lite:sceneLite,at:Date.now()}))}catch{}}
function sceneReset(){sceneCap=2;sceneK=0;sceneN=sceneT=0;sceneTry=null;sceneDone=false;sceneLite=S.gfx===2&&PHONE;try{localStorage.removeItem('bramble.scene')}catch{}}
// Looks at 90 frames at a time. Under about 42 a second the picture gets fewer pixels; if that was no help (a screen locked to 30, a busy processor) it goes back.
function sceneWatch(d){
 if(S.gfx||sceneDone||!B||M.firstChild||document.hidden||!(d>0&&d<.2))return
 sceneT+=d;if(++sceneN<90)return
 const lag=sceneT/sceneN;sceneN=sceneT=0
 if(sceneTry){
  const was=sceneTry;sceneTry=null
  if(lag>was.lag*.93){sceneCap=was.cap;sceneDone=true;sceneLite=PHONE;fit();sceneNote();return}
  sceneNote()
 }
 if(PHONE&&lag>.024&&sceneK<=.61&&!sceneLite){sceneLite=true;sceneNote()}
 if(lag>.024&&sceneK>.61){sceneTry={lag,cap:sceneCap};sceneCap=sceneK>1?Math.max(1,sceneK-.5):Math.max(.6,sceneK-.2);fit()}
}
{
 const P=CanvasRenderingContext2D.prototype,sb=Object.getOwnPropertyDescriptor(P,'shadowBlur')
 ctx.setTransform=function(a,b,c,d,e,f){if(typeof a==='number')P.setTransform.call(this,a*sceneK,b*sceneK,c*sceneK,d*sceneK,e*sceneK,f*sceneK);else P.setTransform.call(this,a)}
 if(sb&&sb.set)Object.defineProperty(ctx,'shadowBlur',{configurable:true,get(){return sb.get.call(this)/sceneK},set(v){sb.set.call(this,v*sceneK)}})
}
function fit(){
 const [vw,vh]=viewSize();if(!(vw>0&&vh>0))return
 const wide=clamp(Math.round(vw/vh*180)*4,1280,1872),z=wide>1280&&wide<1872?Math.max(vw/wide,vh/720):Math.min(vw/wide,vh/720),root=document.documentElement
 PHONE=PHONE_TOUCH&&Math.min(vw,vh)<600
 if(PHONE&&S.gfx===2)sceneLite=true // "Fastest"
 const cap=PHONE?Math.min(1.5,sceneCap):sceneCap,k=clamp(Math.ceil(z*(window.devicePixelRatio||1)*4-.05)/4,S.gfx===2?.7:S.gfx?1:Math.min(1,cap),S.gfx===2?.7:S.gfx?2:cap),cv=ctx.canvas
 G.style.transform='translate(-50%,-50%) scale('+z+')'
 if(k!==sceneK||wide!==VW||!cv.style.width){VW=wide;sceneK=k;G.style.width=cv.style.width=VW+'px';cv.style.height='720px';cv.width=Math.round(VW*k);cv.height=Math.round(720*k);ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='medium'}
 root.classList.toggle('phone',PHONE);root.classList.toggle('phone-wide',PHONE&&VW>=1500);G.style.setProperty('--vx',VW/1280)
 // the camera hole and round corners: the panels at the sides keep clear of them, the picture itself goes right to the edge
 if(!fitProbe){fitProbe=document.createElement('div');fitProbe.style.cssText='position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';root.append(fitProbe)}
 const p=getComputedStyle(fitProbe),turned=root.classList.contains('page-turned'),side=(vw-wide*z)/2,room=v=>Math.round(clamp((parseFloat(v)||0)-side,0,60)/z)+'px'
 G.style.setProperty('--sl',room(turned?p.paddingTop:p.paddingLeft));G.style.setProperty('--sr',room(turned?p.paddingBottom:p.paddingRight))
}
// Phones report their new size late after a turn, on going full screen and when the keyboard closes, so it is looked at again a little later.
function fitSoon(){fit();for(const ms of [120,450,1000])setTimeout(()=>{dispatchEvent(new Event('bramble-turn'));fit()},ms)}
onresize=fit;for(const n of ['orientationchange','pageshow'])addEventListener(n,fitSoon);for(const n of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,fitSoon)
document.addEventListener('focusout',e=>{if(PHONE_TOUCH&&/^(INPUT|TEXTAREA)$/.test(e.target.tagName))fitSoon()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)fitSoon()})
fit()
function wallet(n=3){const defs=[['g',4,'Gold','cur-gold'],['d',5,'Gems','cur-gem'],['a',7,'Arena Tokens','cur-arena']];return '<div class="flex wallet">'+defs.slice(0,n).map(([k,ic,t,cls])=>`<span class="resource ${cls}" title="${t}"><span class="res-ico">${ico(ic,30)}</span><span class="res-val">${(S[k]||0).toLocaleString('en')}</span></span>`).join('')+'</div>'}
function modal(title,body,small=false,f='home()',money=false){
 show8(`<section class="panel ${page} ${small?'dialog':''}"><div class=head><h2>${badge(({map:14,arena:7,skills:2,quests:3,profile:0,lookout:12})[page]??14,52)} ${title}</h2>${money?wallet():''}${btn('×',f,'round')}</div>${body}</section>`);keys={}
}
function home(){
 if(B)trainRestore();duoOff();initBench(S);kit();play6(false);if(typeof peakNote==='function')peakNote(); // (the first call comes before the arena is loaded)
 G.querySelector('.path-badge')?.remove();if(typeof goalsMigrate==='function')goalsMigrate()
 if(typeof starWheelGone==='function')starWheelGone()
 B=null;page='';M.innerHTML='';keys={};save();let hr=new Date().getHours()
 G.className=(S.theme===2||(!S.theme&&(hr<6||hr>=19)))?'night':''
 G.style.backgroundImage='';G.style.backgroundSize='';G.style.backgroundPosition=''
 ui.innerHTML=village()
  portrait()
  if(!S.born)birthScreen()
}
function settings(){
 page='settings';modal('Settings',`<div class=stack>${[ ['Turn timer','clock',[15,30,45,60,0],['15 s','30 s','45 s','60 s','∞']],['Village lighting','theme',[0,1,2],'Local time|Day|Night'.split('|')],['NPC difficulty','ai',[0,1,2],'Easy|Normal|Hard'.split('|')]].map(([name,k,values,labels])=>`<div class=row>${name}<select onchange="S.${k}=+this.value;save()">${values.map((v,i)=>`<option value=${v} ${S[k]==v?'selected':''}>${labels[i]}</option>`).join('')}</select></div>`).join('')}
 <div class=row>${'Sounds'}<input type=checkbox style="width:26px;height:26px" ${S.volume?'checked':''} onchange="S.volume=this.checked;play6(false);save()"></div>
 <div class=row>${'Cinematic effects'}<input type=checkbox style="width:26px;height:26px" ${S.fx?'checked':''} onchange="S.fx=this.checked;save()"></div>
 <div class=row>Picture quality<select onchange="S.gfx=+this.value;sceneReset();fit();save()">${['Automatic','Always sharp','Fastest'].map((n,i)=>`<option value=${i} ${(S.gfx||0)==i?'selected':''}>${n}</option>`).join('')}</select></div>
 <div class=row>Show frames per second<input type=checkbox style="width:26px;height:26px" ${S.showFps?'checked':''} onchange="S.showFps=this.checked;save()"></div>
 <div class=row>Open every stage (test switch)<input type=checkbox style="width:26px;height:26px" ${S.testMap?'checked':''} onchange="S.testMap=this.checked;save()"></div>
 <div class=row>Music · built in ${['Where the Lanterns Glow','The Beetle’s Gambit'].map((s,i)=>`<label class=music6>${s}<input type=file accept="audio/*" onchange="song6(${i},this.files[0])"></label>`).join('')}</div>
 <div class="flex center set-acts">${acShown()?btn(AC.ses?'Account':'Save online','account()','green'):''}${btn('Heroes','heroScreen()')}${btn('Offline','offline()')}${btn('Effects','gallery8()','sm')}${btn('How to play','help()')}${btn('Export save','backup()')}${btn('Import save',"document.getElementById('file').click()")}<input hidden id=file type=file accept=".json" onchange="restore(this.files[0])"></div>
 <small>${acShown()&&AC.ses?acLine():saved?'Guest profile · Saved in this browser. Export before switching devices.':'Local save unavailable. Use Export save.'}</small></div>`,true)
}
function backup(){save();let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='Bramblebound-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
async function restore(file){if(!file)return;try{
 if(file.size>1000000)throw Error()
 let v=migrateBeltState(migrateMaterialsState(migrateInventoryState(migrateSkillState(initBench(JSON.parse(await file.text()))))))
 if(!Array.isArray(v.eq)||v.eq.length!==12||!Array.isArray(v.bag)||!Array.isArray(v.load)||v.load.length>6||!/^[\p{L}\d _-]{1,14}$/u.test(v.name)||/[<>&"']/g.test(v.name))throw Error()
 gameConfirm('Import Save','Replace your current progress with this save file?',()=>{S=v;save();home()},'Replace Save',true)
}catch{toast('Invalid save')}}
function help(back='settings()'){
 const part=(h,list)=>`<h3 class=guide-h>${h}</h3>${list.map(n=>'<p>'+n+'</p>').join('')}`
 modal('Field guide',`<div class="stack guide">${part('Shooting',[
  'Drag on the field to aim and set the power, and let go to fire. The dial and the FIRE button do the same.',
  'On a keyboard: ↑ ↓ change the angle, A D walk, hold Space to charge and let go to fire, Enter fires as you aim.',
  'The dotted line only shows the start of the flight. Wind bends your shot, rain slows it, craters change the ground.'])}
 ${part('Skills, Rage and potions',[
  'Keys 1 to 6 choose a skill. For a skill aimed at a spot, click the field.',
  'A full Rage meter powers your ultimate. With no ultimate equipped, it makes your next normal shot hit much harder.',
  'Walking and skills use stamina. A potion from your belt can be drunk once a turn. Carry healing before a boss.'])}
 ${part('Turns and the road',[
  'Agility and what you spend decide who moves next: the turn bar shows the order. V changes the view, Q looks around, M changes the small map, Esc pauses.',
  'Every stage on the map costs one energy. You hold up to 5, one comes back every 5 minutes, and each new level gives 3. The arena costs none.',
  'Later biomes are made for better gear. If a stage is too hard, forge your gear, farm the arena or an earlier stage, and come back.'])}
 ${part('Harvest and forge',[
  'Break logs, mushrooms, dew flowers, lanterns and brambles for materials. You keep them only if you win.',
  'The Forge’s four refining skills unlock better materials. Enhancing needs stones and gold: Whetstone to +4, Sunstone to +8, Astral Core to +12.',
  'The Market buys spare parts and ingredients. Under Requests it asks for something new every day: one order for good gold, and one trade for a chest.'])}</div>`,true,back)}
function need(){return Math.round(160+55*(S.lv-1)+12*Math.pow(S.lv-1,1.35))}
// What a stage on the map teaches. The first win pays far more, most of all on elite and boss stages. A replay stays below
// a third of a level: each new level gives 3 energy back, so richer replays would never run out of energy.
// Which stone a stretch of the road gives: Sunstones begin in the third biome, Astral Cores in the fourth. Away from the map your own progress decides.
const STONE_FROM={sunstone:26,astral_core:39}
const stoneOpen=(id,s=S.clears)=>s>=(STONE_FROM[id]||0)
const stoneAt=(s=S.clears)=>stoneOpen('astral_core',s)?'astral_core':stoneOpen('sunstone',s)?'sunstone':'whetstone'
const LEVEL_GEMS=2
const stageFirst=s=>!((S.fateClaimed&&S.fateClaimed[s])||(S.stars&&S.stars[s]>0))
const stageXp=(s,first=stageFirst(s))=>Math.round((60+s*7.5)*(first?1.8*(s%13===12?1.6:[5,9].includes(s%13)?1.3:1):1.25))
// Experience from battles and quests: levels up as often as it can
function gainXp(n){
 const was=S.lv
 S.xp+=n
 while(S.xp>=need()&&S.lv<LEVEL_CAP){S.xp-=need();S.lv++;S.sp+=2;S.d+=LEVEL_GEMS}
 if(S.lv>=LEVEL_CAP)S.xp=0
 if(S.lv>was){energyAdd(EN_LEVELUP*(S.lv-was));showLevelUp(was,S.lv)}
}
// Its own layer over the whole game, so whatever screen is being redrawn underneath cannot wipe it.
// Levels earned while it is still open are added to the same panel.
function showLevelUp(from,to){
 let el=$('levelUp')
 if(!el){el=document.createElement('div');el.id='levelUp';el.setAttribute('role','dialog');el.setAttribute('aria-label','Level up');G.appendChild(el)}
 else from=Math.min(from,+el.dataset.from)
 el.dataset.from=from
 const gained=to-from,unlock=CLASS_MILESTONES.some(m=>m>from&&m<=to)
 const reward=(icon,fallback,n,name)=>`<li><i>${_fIco(icon,128,fallback)}</i><b>+${n}</b><span>${name}</span></li>`
 el.innerHTML=`<div class="lu-card"><div class="lu-rays"></div><div class="lu-sparks">${Array.from({length:16},(_,i)=>`<em style="--x:${(i*61)%100}%;--d:${(i*.37)%3}s;--s:${5+i%4*2}px"></em>`).join('')}</div>
  <div class="lu-crest"><span><small>Level</small><h2>${to}</h2></span></div>
  <div class="lu-ribbon">Level up!</div>
  <p class="lu-from"><s>Level ${from}</s><u>➜</u><strong>Level ${to}</strong></p>
  <ul>${reward('ui_sp_star','✦',gained*2,'Skill points')}${reward('ui_gems','◆',gained*LEVEL_GEMS,'Gems')}${reward('ui_energy','●',Math.min(EN_MAX,EN_LEVELUP*gained),'Energy')}</ul>
  ${unlock?'<p class="lu-new">✦ New class and battle slot unlocked in Profile ✦</p>':''}
  <button onclick="this.closest('#levelUp').remove()">Continue</button></div>`
 if(typeof chime==='function')chime('loot')
}
const colors=typeof TIER_COLORS!=='undefined'?TIER_COLORS:['#c6c3c1','#5fb8ff','#d17aff','#ff9d3b','#ffd653']
function item(i){return resolveItemRecord(i)}
// Without a weapon every class still throws what suits it: a leaf dart, a spark, a stone, a seed, a bomb, a dark flame. Weak, but never somebody else's arrow.
const BARE=[['boomerang',0],['wand',9],['sling',1],['seedrod',10],['grenade',4],['hexstaff',3]]
const BARE_TAIL=['#b4ff36','#7fd4ff','#e0cfa4','#a6ff8a','#ff882f','#b266ff']
const bareHands=job=>{const b=BARE[job]||BARE[0];return {slot:0,power:9,rar:0,u:0,t:0,gem:0,ref:0,subType:b[0],k:b[1],bare:true}}
function appearance(eq=S.eq,job=S.job||0){
 let w=eq[0]>=0?item(eq[0]):null,fw=w||bareHands(job)
 return {gear:eq.map((id,idx)=>idx===0||id<0?0:(item(id)?.t??0)+1),kind:fw.k,rank:w?w.u:0,rar:w?w.rar:0,tier:w?w.t:0,job,wepId:w?w.id:null,offId:eq[1]>=0?(item(eq[1])?.id||null):null,offRank:eq[1]>=0?(item(eq[1])?.u||0):0,offRar:eq[1]>=0?(item(eq[1])?.rar||0):0,backId:eq[7]>=0?(item(eq[7])?.id||null):null,backRank:eq[7]>=0?(item(eq[7])?.u||0):0,backRar:eq[7]>=0?(item(eq[7])?.rar||0):0,maskId:eq[3]>=0?(item(eq[3])?.id||null):null,maskRank:eq[3]>=0?(item(eq[3])?.u||0):0,maskRar:eq[3]>=0?(item(eq[3])?.rar||0):0,helmId:eq[2]>=0?(item(eq[2])?.id||null):null,helmRank:eq[2]>=0?(item(eq[2])?.u||0):0,helmRar:eq[2]>=0?(item(eq[2])?.rar||0):0,bodyId:eq[4]>=0?(item(eq[4])?.id||null):null,bodyRank:eq[4]>=0?(item(eq[4])?.u||0):0,bodyRar:eq[4]>=0?(item(eq[4])?.rar||0):0,glovesId:eq[5]>=0?(item(eq[5])?.id||null):null,glovesRank:eq[5]>=0?(item(eq[5])?.u||0):0,glovesRar:eq[5]>=0?(item(eq[5])?.rar||0):0,bootsId:eq[6]>=0?(item(eq[6])?.id||null):null,bootsRank:eq[6]>=0?(item(eq[6])?.u||0):0,bootsRar:eq[6]>=0?(item(eq[6])?.rar||0):0}
}
// Weapon-type critical identity: [baseCritDmg%, bonusCritChance%]
const WEAPON_CRIT_PROFILE=[
 [165,8], // 0 Bow (Precise strike)
 [135,2], // 1 Splash (Wide splash)
 [140,4], // 2 Berry (Triple seeds)
 [155,6], // 3 Staff (Piercing magic)
 [145,2], // 4 Cannon (Deep crater)
 [160,7], // 5 Boomerang (Returns on miss)
 [140,4], // 6 Vine (Poison)
 [150,5], // 7 Frost (Slow)
 [158,6], // 8 Clockwork (Ricochet)
 [150,5], // 9 Nova (Gravity pull)
 [135,3], // 10 Seed (Regeneration)
 [145,4]  // 11 Heart (Life drain)
]
// Per-class base & per-level growth: {hp,hpG,atk,atkG,def,defG,agi,agiG,sta,staG,cc,ccG}
const CLASS_GROWTH=[
 {hp:115,hpG:6.5,atk:2,atkG:1.15,def:4, defG:0.55,agi:14,agiG:0.35,sta:100,staG:0.5,cc:10,ccG:0.25}, // 0 Ranger
 {hp:105,hpG:5.5,atk:6,atkG:1.40,def:3, defG:0.45,agi:11,agiG:0.25,sta:110,staG:0.8,cc:8, ccG:0.20}, // 1 Mage
 {hp:140,hpG:9.5,atk:2,atkG:0.95,def:10,defG:1.05,agi:9, agiG:0.15,sta:100,staG:0.5,cc:6, ccG:0.12}, // 2 Guardian
 {hp:130,hpG:8.0,atk:2,atkG:0.95,def:6, defG:0.70,agi:11,agiG:0.22,sta:115,staG:1.0,cc:6, ccG:0.15}, // 3 Healer
 {hp:120,hpG:7.0,atk:5,atkG:1.30,def:5, defG:0.65,agi:10,agiG:0.20,sta:105,staG:0.6,cc:8, ccG:0.20}, // 4 Bombardier
 {hp:112,hpG:6.2,atk:5,atkG:1.32,def:4, defG:0.50,agi:11,agiG:0.24,sta:110,staG:0.9,cc:8, ccG:0.18}  // 5 Necromancer
]
function itemBonuses(x){
 const b={atk:0,def:0,hp:0,agi:0,sta:0,cc:0,cd:0,dr:0,pierce:0,pctAtk:0,pctHp:0,pctSp:0,pctHeal:0,pctMinion:0}
 if(!x)return b
 const wearScale=x.isBroken?0.5:(x.isWorn?0.85:1)
 const p=Math.max(1,Math.round(x.power*wearScale)),u=x.u||0
 if(!x.slot){
  const st=WEAPON_SUBTYPES[x.subType]||WEAPON_SUBTYPES.shortbow
  b.atk=p
  b.cd=st.cd+x.rar*6+u*2+(x.gem||0)*4+(x.ref||0)+(x.ench?8:0)
  b.cc=st.cc+Math.floor(x.rar*0.8)+Math.floor(u/4)
 }else{
  switch(x.slot){
   case 1:
    if(x.subType==='quiver'){b.agi=Math.round(2+p*0.35);b.cc=Math.round(1+p*0.25);b.cd=Math.round(p*0.8)}
    else if(x.subType==='totem'){b.atk=Math.round(p*0.45);b.sta=Math.round(6+p*1.1)}
    else if(x.subType==='summoner'){b.hp=Math.round(p*2.0);b.sta=Math.round(4+p*0.6)}
    else{b.def=Math.round(p*1.4);b.hp=Math.round(p*3.0)} // Shield
    break
   case 2: b.def=Math.round(p*0.9);b.hp=Math.round(p*2.6);break // Helmet
   case 3: b.def=Math.round(p*0.25);b.cc=Math.round(2+p*0.40);b.cd=Math.round(p*1.2);break // Mask
   case 4: b.def=Math.round(p*1.2);b.hp=Math.round(p*3.8);break // Outfit
   case 5: b.atk=Math.round(p*0.75);b.def=Math.round(p*0.25);b.cc=Math.round(1+p*0.30);break // Gloves
   case 6: b.def=Math.round(p*0.4);b.agi=Math.round(2+p*0.42);break // Shoes
   case 7:
    if(x.subType==='cloak'){b.def=Math.round(p*0.8);b.agi=Math.round(2+p*0.3);b.hp=Math.round(p*2.0)}
    else{b.agi=Math.round(p*0.28);b.sta=Math.round(14+p*2.0)} // Wings
    break
   case 8: b.atk=Math.round(p*0.3);b.hp=Math.round(p*2.4);b.sta=Math.round(p*1.0);break // Necklace
   case 9:
   case 10:b.atk=Math.round(p*0.65);b.cc=Math.round(1+p*0.28);b.cd=Math.round(p*0.9);break // Rings
   case 11:b.atk=Math.round(p*0.45);b.def=Math.round(p*0.65);b.agi=Math.round(p*0.25);break // Bracelet
  }
  const gain=enhanceStats(x);for(const k in gain)b[k]+=Math.round(gain[k]*gearRanks(x)*wearScale)
  if(x.ref&&refineKind(x)==='reinforce'){b.def+=Math.round(x.ref*wearScale);b.hp+=Math.round(x.ref*REINFORCE_HP*wearScale)}
 }
 // Apply Rare+ passive bonuses (Common tier 0 never has passives; Broken gear pauses passives)
 if(!x.isBroken&&x.tier>=1&&x.passive){
  for(const k in x.passive)if(k in b)b[k]+=x.passive[k]
 }
 // Apply Awakened Forge Skill minor/tier stats (+4/+8/+12) when not Broken
 if(!x.isBroken&&x.awaken&&x.awakenTier>=0&&typeof AWAKEN_SKILLS!=='undefined'&&AWAKEN_SKILLS[x.awaken]){
  const aw=AWAKEN_SKILLS[x.awaken]
  const tierObj=x.awakenTier>=2&&aw.master.stats?aw.master:(x.awakenTier>=1&&aw.major.stats?aw.major:aw.minor)
  if(tierObj&&tierObj.stats){
   for(const k in tierObj.stats)if(k in b)b[k]+=tierObj.stats[k]
  }
 }
 return b
}
function equipPassives(eq=S.eq){
 const res={dr:0,pierce:0,pctHeal:0,pctMinion:0,wearReduce:0,actives:new Set(),summonId:null}
 for(const ref of eq){
  if(ref==null||ref<0)continue
  const x=item(ref);if(!x||x.isBroken)continue
  const b=itemBonuses(x)
  res.dr+=b.dr;res.pierce+=b.pierce;res.pctHeal+=b.pctHeal;res.pctMinion+=b.pctMinion
  if(x.tier>=2&&x.active)res.actives.add(x.active)
  if(x.awaken&&x.awakenTier>=0&&typeof AWAKEN_SKILLS!=='undefined'&&AWAKEN_SKILLS[x.awaken]){
   const aw=AWAKEN_SKILLS[x.awaken]
   const stObj=x.awakenTier>=2&&aw.master.stats?aw.master:(x.awakenTier>=1&&aw.major.stats?aw.major:aw.minor)
   if(stObj&&stObj.stats&&stObj.stats.wearReduce)res.wearReduce=Math.min(0.6,res.wearReduce+stObj.stats.wearReduce)
   if(x.awakenTier>=2&&aw.master.activeId)res.actives.add(aw.master.activeId)
   else if(x.awakenTier>=1&&aw.major.activeId)res.actives.add(aw.major.activeId)
  }
  if(x.slot===1&&x.summonId)res.summonId=x.summonId
 }
 const sb=computeSetBonuses(eq)
 res.dr+=sb.total.dr||0;res.pctHeal+=sb.total.pctHeal||0;res.pctMinion+=sb.total.pctMinion||0
 return res
}
function mitigateDef(raw,defEff,pierce=false){
 if(pierce||!defEff||defEff<=0)return Math.max(1,raw)
 return Math.max(1,raw*(100/(100+defEff*2)))
}
function stats(eq=S.eq,who=S){
 const has=n=>who===S?hasClass(n):who.classes.includes(n)
 const w=item(eq[0])||bareHands(who.job||0),p=eq.slice(1).filter(i=>i>=0).map(item).filter(Boolean)
 const sb=computeSetBonuses(eq).total
 const l=Math.max(0,who.lv-1),g=CLASS_GROWTH[who.job]||CLASS_GROWTH[0]
 const wb=itemBonuses(w)
 let atk=Math.round(g.atk+l*g.atkG)+wb.atk+(sb.atk||0)
 let def=Math.round(g.def+l*g.defG)+wb.def+(sb.def||0)
 let hp=Math.round(g.hp+l*g.hpG)+wb.hp+(sb.hp||0)
 let agi=Math.round(g.agi+l*g.agiG)+wb.agi+(sb.agi||0)
 let sta=Math.round(g.sta+l*g.staG)+wb.sta+(sb.sta||0)
 let cc=Math.round(g.cc+l*g.ccG)+wb.cc+(sb.cc||0)
 let cd=wb.cd+(sb.cd||0)
 let pctAtk=(wb.pctAtk||0)+(sb.pctAtk||0),pctHp=(wb.pctHp||0)+(sb.pctHp||0),pctSp=(wb.pctSp||0)+(sb.pctSp||0)
 // Secondary unlocked classes grant a clean mastery bonus
 if(who.job!==0&&has(0)){agi+=2;cc+=2}
 if(who.job!==1&&has(1)){atk+=3;sta+=6}
 if(who.job!==2&&has(2)){def+=4;hp+=14}
 if(who.job!==3&&has(3)){hp+=16;sta+=8}
 if(who.job!==4&&has(4)){atk+=3;cd+=5}
 if(who.job!==5&&has(5)){atk+=3;hp+=10}
 for(const x of p){
  const b=itemBonuses(x)
  atk+=b.atk;def+=b.def;hp+=b.hp;agi+=b.agi;sta+=b.sta;cc+=b.cc;cd+=b.cd
  pctAtk+=b.pctAtk||0;pctHp+=b.pctHp||0;pctSp+=b.pctSp||0
 }
 if(pctAtk>0)atk=Math.round(atk*(1+pctAtk/100))
 if(pctHp>0)hp=Math.round(hp*(1+pctHp/100))
 if(pctSp>0)sta=Math.round(sta*(1+pctSp/100))
 return [atk,def,hp,agi,sta,clamp(cc,5,85),cd]
}
// Choosing the birth class and being reborn: 03k-birth.js
const CLASS_ACCENTS=['#56e38f','#6cb8ff','#f26b5b','#3ee6cc','#ff9d3b','#c47aff']
function unlockClass(c){
 if(hasClass(c))return
 if(unlockedClasses().length>=maxUnlockedClasses(S.lv))return toast('Reach the next class milestone first')
 S.classes.push(c);S.second=S.classes[1]??-1
 S.skills[c*12]=Math.max(1,S.skills[c*12]||0)
 save();chime('loot');toast(CLASSES[c].name+' unlocked! Battle slots: '+maxBattleSlots(S.lv));profile()
}

function titleOf(x){return (ITEM_TIERS[x.rar]||ITEM_TIERS[0]).name}
// What the shops ask for a weapon of each tier, armour a quarter less. Raised in v197 by 20% for Common up to 40% for Astral.
// Buying is the comfortable way and stays several times dearer than the Forge. x.price is only what you get back from (see sellGear).
const SHOP_PRICE=[192,1375,5850,18900,50400]
const shopPrice=x=>Math.round(x.price/(160*ITEM_TIERS[x.tier||0].priceMult)*SHOP_PRICE[x.tier||0]*(x.source==='craft'?2:mkGuest(x)?1.5:1)/10)*10
const fullCost=x=>Math.round(shopPrice(x)*(1-mkLv().cut/100))
function cost(x){return Math.round(fullCost(x)*(1-mkOff(x)/100))}
function chance(x){return Math.round(clamp(104-x.u*8.5+(S.forge-1)*4+(S.forgeMastery||0)*3,20,100))}
function pay(g=0,o=0,d=0,a=0,fr=0){if(S.g<g||S.o<o||S.d<d||S.a<a||S.fr<fr){toast('Not enough resources');return false}S.g-=g;S.o-=o;S.d-=d;S.a-=a;S.fr-=fr;if(o)S.mats.ironwood_ore=S.o;if(fr)S.mats.boss_shard=S.fr;return true}

function findNextTierCatalog(x){
 if(!x||x.t>=4)return null
 return ITEM_CATALOG.find(c=>c.source!=='arena'&&c.slot===x.slot&&c.subType===x.subType&&c.tier===x.t+1&&JSON.stringify(c.classes)===JSON.stringify(x.classes))||ITEM_CATALOG.find(c=>c.source!=='arena'&&c.slot===x.slot&&c.tier===x.t+1&&(!c.classes||c.classes.some(cl=>hasClass(cl))))||null
}
function act(p,n){
 let x=item(selection),{i,slot,u,t}=x,inst=getInstance(i)
 if(n===0&&inst&&u<12){
  const sure=sureUp&&(S.shards||0)>=10 // ten Mirror Shards: this one cannot fail
  const capRank=typeof maxEnhanceRankForMastery==='function'?maxEnhanceRankForMastery(S.forgeMastery||0):12
  if(u>=capRank){
   toast('Requires Forging Mastery Lv.'+Math.min(5,(S.forgeMastery||0)+1)+' (2 SP) to exceed +'+capRank)
  }else{
   const stReq=enhanceStoneForRank(u),riskNow=!sure&&u>=5&&u!==8
   const useWard=guard&&riskNow
   const costMap={gold:stReq.gold,[stReq.id]:stReq.qty}
   if(useWard){if(getMat('ward_scroll')>=1)costMap.ward_scroll=1;else costMap.gems=3}
   if(spendMats(costMap)){
    let win=sure||rand()*100<chance(x);if(sure)S.shards-=10;inst.u=win?u+1:useWard||u<=4||u===8?u:u-1
    if(win&&x.tier>=2){inst.dur=Math.min(calcMaxDurability(x.tier,inst.u),(inst.dur||0)+10)}
    if(typeof addCraftXp==='function'&&typeof gearProfession==='function'){addCraftXp(gearProfession(x),win?22+u*4:10,false)}
    toast(win?'Enhanced to +'+inst.u+'!':'Enhancement failed');sound(win?650:240,.4,win?1500:75)
   }else toast('Need '+stReq.qty+' '+(MAT_BY_ID[stReq.id]?.name||stReq.id)+' + '+stReq.gold+' Gold')
  }
 }
 if(n===1&&inst){
  if(!S.socketUnlocked){toast('Socket Gemstones unlock later on the World Map');return}
  if(pay(0,0,5))inst.gem=(inst.gem||0)+1
 }
 if(n===2&&inst){
  const kind=refineKind(x)
  if(!kind){toast('Only weapons and armor can be refined');return}
  if((inst.ref||0)>=REFINE_MAX){toast('This bonus is already at its best');return}
  if(!spendMats(refineCost(x))){toast('Missing materials or gems');return}
  inst.ref=1+Math.floor(rand()*REFINE_MAX)
 }
 if(n===3&&inst&&pay(0,0,10))inst.ench=1
 if(n===4&&inst){
  let nxt=findNextTierCatalog(x)
  if(!nxt)toast('Already at final tier')
  else if(pay(0,20,0,0,3)){let nu=grantItem(nxt.id);selection=nu;toast('Unlocked '+nxt.name)}
 }
 if(n<5&&page==='smith'){save();return}
 if(n===5&&inst){S.eq[slot]=S.eq[slot]===i?-1:i}
 if(n===6&&inst&&!inUse(i)&&i!==S.old){
  removeInstance(i)
  addMat('ironwood_ore',2+x.rar*2);addMat('heartwood',2+x.rar);addMat('gossamer_silk',1+Math.floor(x.rar/2))
  if(x.rar>=1)addMat('whetstone',1)
  chime('metal');selection=-1
 }
 if(n===7){
  const okPay=x.source==='arena'?pay(0,0,x.arenaGems,x.arenaCost):pay(cost(x))
  if(okPay){grantItem(x.id);questDid('buy');toast('Purchased '+x.name)}
 }
 if(n===9&&S.trial<0&&!S.tries.includes(x.cid)){S.tries.push(x.cid);S.trial=x.cid;S.old=S.eq[0];S.eq[0]=x.cid;toast('Trial equipped')}
 save();drawBag()
}
function syncLoad(){
 if(S.trial>=0)endTrial()
 const w=item(S.eq[0])
 if(!w||!canEquipItem(w).ok){
  const alt=S.inv.find(inst=>item(inst.uid).slot===0&&canEquipItem(item(inst.uid)).ok)
  if(alt)S.eq[0]=alt.uid
 }
 ensureDefaultLoad();save()
}
function skillName(i){return skillById(i)?.name||'Skill'}
function desc(i){return skillById(i)?.desc||''}
function skills(job=S.job){branches(job)}
function toggleSkill(i,j){
 let sk=skillById(i);if(!sk||sk.kind==='passive')return
 if(S.load.includes(i)){S.load=S.load.filter(a=>a!==i)}
 else{
  if(S.load.length>=maxBattleSlots(S.lv))return toast('All '+maxBattleSlots(S.lv)+' battle slots are full')
  if(sk.kind==='ultimate'&&S.load.filter(x=>skillById(x)?.kind==='ultimate').length>=maxEquippedUlts(S.lv))return toast('Max '+maxEquippedUlts(S.lv)+' Ultimate equipped')
  S.load=S.load.concat(i)
 }
 save();branches(j,i)
}
const worlds=()=>'Bramblewood|Sporefen Marshes|Ambersteppe Cliffs|Wildmint Ruins|Frostbell Highlands|Coral Tide Isles|Ember Basalt Hollow|Astral Crown'.split('|')
function mapOpen(w){globe(w)}

// the frame counter asked for in Settings, refreshed twice a second
let fpsN=0,fpsT=0
function fpsTick(d){
 let el=$('fpsBadge')
 if(!S.showFps){el?.remove();return}
 if(!el){el=document.createElement('div');el.id='fpsBadge';G.appendChild(el)}
 if(!(d>0&&d<1))return
 fpsN++;fpsT+=d
 if(fpsT>=.5){el.textContent=Math.round(fpsN/fpsT)+' FPS';fpsN=fpsT=0}
}
function frame(now){
 requestAnimationFrame(frame)
 if(PHONE&&now-prev<10)return // a 120 Hz phone would do all the work twice
 tick6();let rawDt=(now-prev)/1000;let dt=(Number.isFinite(rawDt)&&rawDt>0)?Math.min(.05,rawDt):0.016;prev=now;time+=dt
 fpsTick(rawDt);
 sceneWatch(rawDt)
 if(!M.firstChild){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,VW,720)}
 const hold=typeof artHold==='function'&&artHold() // the pictures of this fight are still on their way
 if(B){if(!M.firstChild&&!hold){try{step(dt);if(B){tracking(dt);paint()}}catch(err){console.error('[Bramblebound frame]',err);for(let _k=0;_k<8;_k++)ctx.restore();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}}if(B?.state==="end")celebrate(time)}
 else if(!M.firstChild){
 townPaint(time)
 }else if(page==='effects'){project8()}else if($('preview')){
  let c=$('preview'),q=c.getContext('2d');q.clearRect(0,0,c.width,c.height);let a=appearance()

  if(page==='inventory'||page==='arshop'){a=appearance(dress);a.dir=look;a.show=holding}
  if(page==='birth')a=birthLook()
  ant(q,c.width/2,c.height*.93,c.height/320,time,a)
 }
}
home();requestAnimationFrame(frame)


const worldW=()=>(B&&B.W)||1920,floorAt=x=>B.h[clamp(Math.round(x),0,worldW()-1)],alive=()=>B.units.filter(a=>a.hp>0),enemies=u=>u._self?u.hp>0?[u]:[]:alive().filter(a=>a.team!==u.team),actor=()=>B.units[B.index],names=()=>'Thistle|Ash|Pollen|Juniper|Flint|Hazel|Thorn'.split('|')
// A hero steered by the game (arena rival, replica) carries its own gear, class and skills in u.kit; everyone else uses the save.
const ARENA_XP=1.25 // every arena fight pays a quarter more EXP than it used to, Time Attack half as much again (see runPrize)
const kitOf=u=>u?.kit||u?.duo||S,kitHas=(u,n)=>{const k=u?.kit||u?.duo;return k?k.classes.includes(n):hasClass(n)},human=u=>!!u&&!u.npc&&!u.kit
function unit(i,x,team,npc,boss=false){
 if(duelOn()&&team===1)return rivalUnit(i,x)
 if(mode===4)return duoUnit(i,x)
 const run=runOn()||duelOn()||mode===10 // your real strength, not the evened-out one of two players on one screen
 let w=stage,equal=mode&&mode!==7&&!run&&balanced,l=run?Math.floor(w/13)*13+((B.wave||1)-1)*.9:equal?0:w
 let [atk,def,hp,agi,sta,critChance,crit]=equal?[28,10,140,12,105,15,150]:stats()
 if(npc){
 hp=Math.round((mode&&!run?110:64)+l*3.4);atk=16+Math.round(l*1.42+Math.pow(l,1.12)*0.22)+S.ai*3;def=Math.floor(4+l*.55);agi=10+l/12;sta=100;critChance=8+Math.min(14,Math.floor(l*.35));crit=140;

 if(mode===2||!mode&&stage%5===3&&!boss)hp=Math.round(hp*.67)
 // on the map a boss is a long fight, not a deadly one: much health, and an attack that does not outrun the hero's own health
 const map=!mode||mode===7
 // the bonuses for good shots (05i-shot-rewards.js) are weighed up here, except in the first stages and for elites
 if(map&&!boss&&stage>4&&![5,9].includes(stage%13))hp=Math.round(hp*1.1)
 if(boss){hp=Math.round(hp*(mode===5?2.55:map?2.85:1.55));atk=Math.round(atk*(map?Math.max(.75,1.1-l*.007):1.32));critChance=14;crit=150}
 }
 let tone=npc?1+(i+stage+B.wave)%6:i*3
 return wildUnit({i,x,y:floorAt(x),name:npc?(boss?'Crown ':'')+names()[(i+stage+B.wave)%7]+' · NPC':i?'Player 2':S.name,dir:x>worldW()*0.5?-1:1,npc,boss,team,hp,max:hp,atk,def,agi,sta,critChance,crit,sp:sta,angle:40,power:85,rage:0,at:0,gear:npc?{tone,gear:[0,0,boss?4:0,0,1+i%4,0,0,boss?3:0],kind:(stage+i)%12,boss}:{...appearance(),tone},size:boss?.59:.395,cd:{},hit:0,kick:0,moving:0,poison:0,shield:0,veil:0,revive:0,phase:1})
}
function isLavaAt(x){
 if(!B||!B.fluid||B.fluid.type!=='lava')return false
 const F=B.fluid
 for(let off=-36;off<=36;off+=12){
  let ci=clamp(Math.round((x+off)/F.DX),0,F.N-1)
  if(F.d[ci]>1.2&&F.heat[ci]>0.15)return true
 }
 return false
}
function safeSpawnX(prefX,minX,maxX){
 const W=worldW()
 const lo=clamp(Math.round(minX??72),60,W-60),hi=clamp(Math.round(maxX??W-72),lo,W-60)
 let px=clamp(Math.round(prefX),lo,hi)
 if(!isLavaAt(px))return px
 const inward=px<W*0.5?1:-1
 for(let step=16;step<=Math.max(hi-lo,420);step+=16){
  for(let dir of [inward,-inward]){
   let cx=px+dir*step
   if(cx>=lo&&cx<=hi&&!isLavaAt(cx))return cx
  }
 }
 const F=B.fluid
 if(F){
  for(let x=Math.max(12,px-76);x<=Math.min(W-12,px+76);x++){
   let u=(x-px)/76,lift=Math.pow(Math.cos(u*Math.PI*0.5),1.3)*52
   B.h[x]=Math.max(360,B.h[x]-lift)
   let ci=clamp(Math.round(x/F.DX),0,F.N-1)
   if(Math.abs(x-px)<54){F.d[ci]=0;F.v[ci]=0}
  }
  B.dirty=true;B.lo=Math.max(0,px-84);B.hi=Math.min(W,px+84)
 }
 return px
}
function start(m,s,rule=0){starWheelGone();duoOff();G.querySelector('.path-badge')?.remove();play6(true);
 mode=m;stage=s;world=clamp(Math.floor(s/13),0,7);let subIdx=s%13;page='battle';M.innerHTML='';ui.innerHTML='';G.className=''
 G.style.backgroundImage='linear-gradient(#12182c,#1c2238)';G.style.backgroundSize='100% 100%';G.style.backgroundPosition='center'
 const arenaW=(!m||m===7)?Math.round((1920+world*96+subIdx*24)/32)*32:(m===5||m===6?2400:2112)
 if(typeof land!=='undefined'&&land.width!==arenaW)land.width=arenaW
 B={W:arenaW,rule,biomeIdx:world,subIdx,isNight:subIdx>=(world===3||world===4?4:8),nightLights:[],sapZones:[],b1Act:null,drops:new Set(),pan:arenaW*0.5,panVel:0,panYVel:0,zoomVel:0,zoom:camFit(arenaW),watch:arenaW*0.5,dirty:true,h:[],units:[],index:0,state:'ready',wave:1,turn:0,weather:m===7?3:s===0?0:(subIdx%4===2?2:subIdx===12?3:subIdx%2),fx:[],shots:[],wind:0,shake:0,turns:0,immovable:false}
 for(let x=0;x<arenaW;x++)B.h[x]=fieldShape(x,s,arenaW)

 B.local=m===4 // nothing wears out between two players
 B.initial=B.h.slice();B.fired=0;B.hits=0;B.dealt=0;B.startLv=S.lv
 if(typeof initBiomePools==='function')initBiomePools()
 let boss=m===5||m===6||(!m&&(s%13===12))
 const sx0=safeSpawnX(Math.round(arenaW*0.08),76,Math.round(arenaW*0.36))
 B.units=[unit(0,sx0,0,false)]
 if(m===5)B.units.push(unit(1,safeSpawnX(Math.round(arenaW*0.20),140,Math.round(arenaW*0.44)),0,false))
 // The stage tables name the pairs
 const pair=!m&&stagePair(s)
 B.pair=pair
 if(m===2||pair)B.units.push(unit(1,safeSpawnX(Math.round(arenaW*0.58),Math.round(arenaW*0.40),Math.round(arenaW*0.76)),1,true))
 if(m===2)B.units.push(unit(2,safeSpawnX(Math.round(arenaW*0.32),Math.round(arenaW*0.22),Math.round(arenaW*0.52)),2,true))
 let k=B.units.length
 // the Sovereign stands nearer: at the far end a full draw into the wind fell short of it
 const sxFar=safeSpawnX(Math.round(arenaW*(boss&&!m&&s>=13?0.76:0.92)),Math.round(arenaW*0.64),arenaW-76)
 B.units.push(unit(k,sxFar,m===2?3:1,m!==4,boss))
 // Stage 30: the hero stands in the middle with an Antlion closing in from each side
 if(!m&&s===29&&B.units.length===3){const [h,a,b]=B.units;h.x=safeSpawnX(Math.round(arenaW*.5),Math.round(arenaW*.4),Math.round(arenaW*.6));a.x=safeSpawnX(Math.round(arenaW*.15),90,Math.round(arenaW*.28));b.x=safeSpawnX(Math.round(arenaW*.85),Math.round(arenaW*.72),arenaW-90);for(const v of B.units)v.y=floorAt(v.x)}

 B.propLoot={};B.props=[]
 if(typeof PROP_HARVEST_TABLES!=='undefined'){
  const pTypes=['log','mushroom','flower','lantern','bramble']
  const count=4+Math.floor(rand()*2)
  const wA=worldW()
  for(let pi=0;pi<count;pi++){
   const px=clamp(Math.round(wA*(0.16+(pi+0.35)*0.68/count)+(rand()-.5)*70),110,wA-110)
   const pt=pTypes[(pi+stage)%pTypes.length]
   const def=PROP_HARVEST_TABLES[pt]
   B.props.push({type:pt,x:px,y:floorAt(px),r:def.r||24,broken:false,phase:rand()*6.28})
  }
 }
 initBattleDrop2()
 newTurn()
}
function newTurn(){
 charmEnd();B.clearAt=null;for(const v of B.units){v._prey=null;if(v._ult){v._ult=false;v.rage=0}}
 B.turn++;let nxt=mode===12&&(B.turn===1?B.units[1]:alive().find(a=>a!==actor()))||alive().sort((a,b)=>a.at-b.at)[0];B.index=Math.max(0,B.units.indexOf(nxt))
 let u=actor();u._slow=0;duoOn(u);if(u.poison>0){
 if(u.scorch){
  if(typeof spawnSmoke==='function')for(let k=0;k<5;k++)spawnSmoke(u.x+(rand()-.5)*46,u.y-42-rand()*26,(rand()-.5)*35,-36-rand()*38,14+rand()*8,k%2?'rgba(255,132,36,0.42)':'rgba(46,24,18,0.46)',0.78,1.9)
  if(typeof spawnSparks==='function')spawnSparks(u.x,u.y-52,'#ffae42',14,240)
  B.fx.push({ring:86,life:0.36,max:0.36,x:u.x,y:u.y-52,col:'#ff8a28',vx:0,vy:0})
 }else{
  if(typeof spawnSmoke==='function')for(let k=0;k<5;k++)spawnSmoke(u.x+(rand()-.5)*48,u.y-44-rand()*28,(rand()-.5)*32,-32-rand()*34,14+rand()*8,k%2?'rgba(92,224,116,0.44)':'rgba(136,68,208,0.42)',0.82,1.9)
  if(typeof spawnSparks==='function')spawnSparks(u.x,u.y-54,'#8eff82',12,210)
  B.fx.push({ring:82,life:0.36,max:0.36,x:u.x,y:u.y-54,col:'#78f084',vx:0,vy:0})
 }
 u.poison--;damage(u,u.dot||6,null,{kind:u.scorch?'burn':'poison'});if(checkEnd())return;if(u.hp<=0)return newTurn()
}
 if(onTurnStartDrop2(u)){if(checkEnd())return;if(u.hp<=0)return newTurn();return}
 if(typeof onBiome1TurnStart==='function'){onBiome1TurnStart(u);if(checkEnd())return;if(u.hp<=0)return newTurn()}
 if(typeof onBiome2TurnStart==='function'){onBiome2TurnStart(u);if(checkEnd())return;if(u.hp<=0)return newTurn()}
 if(u.boss&&u.hp<u.max*(u.type===22?.5:.58)&&u.phase===1){
 u.phase=2;u.atk*=1.25;u.shield=12;B.weather=3;if(world%3===0)u.shield+=15;else if(world%3===1)u.agi+=6;else u.atk*=1.2;burst(u.x,u.y-70,'#ff7a2c',45);toast('Phase II · Tempest')
 }
 u._stuck=!u.npc&&(u.snared>0||(typeof isInSapZone==='function'&&isInSapZone(u.x)))
 B.cam=null;B.waitHold=0;B.turnGlide=0.85;B.minionsDone=false;B.aiIntent=null;B.time=mode===9?runSeconds(B.wave):S.clock||9999;B.wind=B.weather===0?0:Math.round((rand()-.5)*(B.weather===3?180:95));B.mark=null;B.chosen=-1;B.charge=false;B.drag=null;B.potion=false;B.elapsed=0;B.state='ready';u._turnsTaken=(u._turnsTaken||0)+1;if(u._turnsTaken>1){const spReg=Math.max(1,Math.round(u.sta*(B.run?.12:.10)));u.sp=Math.min(u.sta,(u.sp||0)+spReg)}u.spSpentTurn=0;u.veil=0;u.tempCrit=0
 for(let key in u.cd)u.cd[key]--
 if(typeof onBiomeWind==='function')onBiomeWind(u)
 if(B.training)trainTurn(u,true)
 if(duelOn())duelTurn(u)
 pathWind();drinksTurn(u);if(B.units.some(v=>v.calm>0&&v.hp>0))B.wind=0
 // Advanced flying movement: every round when the player's turn starts, flying enemies swoop to a new perch & altitude!
 if(!u.npc&&B.turn>1&&typeof ENEMY_3STATE!=='undefined'){
  for(let v of alive()){
   if(!v.npc||!ENEMY_3STATE[v.type]?.flying)continue
   let hero=closest(v),hx=hero?hero.x:320
   let minX=clamp(hx+210,180,worldW()-360),maxX=worldW()-170
   if(v.x<hx){minX=170;maxX=clamp(hx-210,360,worldW()-180)}
   let stepDir=(v.x>(minX+maxX)*0.5)?-1:1
   if(rand()<0.35)stepDir*=-1
   let shift=stepDir*(115+rand()*105)
   v._flyTargetX=clamp(v.x+shift,minX,maxX)
   let curAlt=v.flyAlt||0
   let nxtAlt=rand()*68
   if(Math.abs(nxtAlt-curAlt)<24)nxtAlt=(curAlt+36)%68
   v._flyTargetAlt=nxtAlt
   v._flyGlide=1.25
  }
 }
 for(let v of alive())if(v.npc||v===u)v.dir=closest(v).x>=v.x?1:-1
 keys={};controls()
}
// Who a creature goes for. 06l-targets.js may have given it a minion to attack this turn (_prey), or taken its mind (_self).
function closest(u){
 if(u._self)return u._ghost||u
 if(u._prey&&u===actor()){if(u._prey.hp>0&&B.minions.includes(u._prey))return u._prey;u._prey=null}
 return nearFoe(u)||B.units.find(a=>a._charm&&a.hp>0&&a!==u)
}
function nearFoe(u){return alive().filter(a=>a.team!==u.team).sort((a,b)=>Math.abs(a.x-u.x)-Math.abs(b.x-u.x))[0]}
function costSkill(i){let sk=skillById(i);if(sk)return sk.stamina;if(move7(i)>=0)return moves7[move7(i)][3];return i<0?0:20}
function controls(){
 let u=actor(),can=human(u)&&B.state==='ready',label=runOn()?runLabel():duelOn()?duelLabel():B.training?'Training':mode===7?'Storm trail':mode?'Arena':worlds()[world]+' · '+(stage+1)
 B.lastRead=null;B.orderCache=null;ui.innerHTML=hudMarkup(can,label)+(B.training?trainBoard():'')+bigBadge()+arrowBadge()+streakBadge();faces();orderBar()
 if(can){
  for(let [id,k] of [['left','a'],['right','d']]){
   let e=$(id);if(!e)continue;e.onpointerdown=ev=>{e.setPointerCapture(ev.pointerId);keys[k]=1};e.onlostpointercapture=()=>keys[k]=0
  }
  let dialPad=$('aimDialPad')
  if(dialPad){
   const setDial=ev=>{
    if(!ready())return
    let dr=dialPad.getBoundingClientRect(),cx=dr.left+dr.width/2,cy=dr.top+dr.height*0.56
    let dx=ev.clientX-cx,dy=cy-ev.clientY
    if(Math.hypot(dx,dy)<6)return
    if(Math.abs(dx)>6)u.dir=dx<0?-1:1
    u.angle=clamp(Math.round(Math.atan2(Math.max(2,dy),Math.max(4,Math.abs(dx)))*180/Math.PI),5,85)
   }
   dialPad.onpointerdown=ev=>{ev.stopPropagation();dialPad.setPointerCapture(ev.pointerId);dialPad._drag=1;setDial(ev)}
   dialPad.onpointermove=ev=>{if(dialPad._drag){ev.stopPropagation();setDial(ev)}}
   dialPad.onpointerup=()=>{dialPad._drag=0};dialPad.onpointercancel=()=>{dialPad._drag=0}
   dialPad.onwheel=ev=>{ev.preventDefault();if(!ready())return;u.angle=clamp(u.angle+(ev.deltaY<0?2:-2),5,85)}
  }
  let el=$('arena')
  const castAt=e=>{
    if(overHero(u,...aimSpot(e,el)))return aimCancel()
    let r=el.getBoundingClientRect();
    let wx=clamp(B.pan+((e.clientX-r.left)*VW/r.width-VW/2)/B.zoom,18,worldW()-18);
    let wy=(B.panY??480)+((e.clientY-r.top)*720/r.height-480)/B.zoom;
    B.markY=wy;aim7(u,wx);launch()
  }
  el.onpointerdown=e=>{if(!ready()||e.button>0)return;if(selfUlt(B.chosen)){overHero(u,...aimSpot(e,el))?aimCancel():launch();return}if(move7(B.chosen)>=0||isTargetedSkill(B.chosen)){
    if(e.pointerType==='touch'){el.setPointerCapture(e.pointerId);B.tap=true;return el.onpointermove(e)}
    return castAt(e)
   }
   el.setPointerCapture(e.pointerId);B.aimWas=aimKeep(u);B.aimOff=false;B.drag=[e.clientX,e.clientY]}
  el.onpointermove=e=>{if(!ready())return;
   if(isTargetedSkill(B.chosen)&&!B.drag){
    let r=el.getBoundingClientRect();
    B.hoverX=clamp(B.pan+((e.clientX-r.left)*VW/r.width-VW/2)/B.zoom,18,worldW()-18);
    B.hoverY=(B.panY??480)+((e.clientY-r.top)*720/r.height-480)/B.zoom;B.aimOff=e.pointerType!=='touch'&&overHero(u,...aimSpot(e,el))
    return
   }
   if(!B.drag)return;let dx=e.clientX-B.drag[0],dy=B.drag[1]-e.clientY,r=Math.hypot(dx,dy)*VW/G.getBoundingClientRect().width;if(!B.drag[2]&&r<12)return
   const off=B.drag[2]&&r<AIM_BACK||r>=AIM_BACK&&overHero(u,...aimSpot(e,el))&&(B.drag[3]||!overHero(u,...aimSpot({clientX:B.drag[0],clientY:B.drag[1]},el)));if(off!==B.aimOff){B.aimOff=off;if(off)chime('tick')}if(off)return;if(!overHero(u,...aimSpot(e,el)))B.drag[3]=1
   u.dir=dx<0?-1:1;u.angle=clamp(Math.round(Math.atan2(dy,Math.abs(dx))*180/Math.PI),5,85);u.power=clamp(Math.round(r/2.6),10,100);B.drag[2]=1}
  el.onpointerup=e=>{if(B?.tap){B.tap=false;if(ready()&&(move7(B.chosen)>=0||isTargetedSkill(B.chosen)))castAt(e);return}if(B?.drag&&B.aimOff){aimCancel();return}if(B?.drag?.[2])launch();if(B)B.drag=null};el.onpointercancel=()=>{if(B){B.tap=false;B.drag=null;B.aimOff=false}}
 }
 let mm=$('minimap')
 if(mm){
  const panFromMap=ev=>{
   if(!B)return
   let mr=mm.getBoundingClientRect()
   let frac=clamp((ev.clientX-mr.left)/Math.max(1,mr.width),0,1)
   B.watch=frac*worldW();B.peek={x:B.watch,el:mm}
  }
  mm.onpointerdown=ev=>{ev.stopPropagation();mm.setPointerCapture(ev.pointerId);mm._drag=1;panFromMap(ev)}
  mm.onpointermove=ev=>{if(mm._drag){ev.stopPropagation();panFromMap(ev)}}
  mm.onpointerup=mm.onpointercancel=mm.onlostpointercapture=()=>{mm._drag=0;if(B)B.peek=null}
 }
 updateUI()
}
function updateUI(){numbers()}
function ready(){return B&&B.state==='ready'&&human(actor())&&!M.firstChild}
function choose(i){if(!ready())return;B.mark=null;B.markY=null;B.hoverX=null;B.hoverY=null;const _sk=i>=0&&typeof skillById==='function'?skillById(i):null;if(_sk&&_sk.kind==='instant'&&_sk.target==='self'){B.chosen=i;launch();return}B.chosen=B.chosen===i?-1:i;if(B.chosen!==-1)toast(i===-2?'Sunburst · Fire to unleash':desc(i));controls()}
function potion(){return useBeltSlot(0)}
function toggleBeltTray(force){
 if(!B)return;
 B.beltOpen = typeof force==='boolean' ? force : !B.beltOpen;
 const tray=document.getElementById('beltTray');
 const trig=document.getElementById('beltTrigger');
 if(tray)tray.classList.toggle('open',!!B.beltOpen);
 if(trig)trig.classList.toggle('open',!!B.beltOpen);
}
function useBeltSlot(slotIdx){
 if(B)B.beltOpen=false;
 if(!ready()||B.potion||mode===4)return
 migrateBeltState(S)
 const cid=S.belt[slotIdx];if(!cid)return toast('Empty belt slot — equip consumables in Bag')
 const c=CONS_BY_ID[cid];if(!c)return
 if(getCons(cid)<=0)return toast('Out of '+c.name)
 const u=actor(),why=drinkBlock(u,c)
 if(why)return toast(why)
 if(!B.training)addCons(cid,-1)
 B.potion=true
 drinkUp(u,c)
 save();controls()
}
// === PAUSE === Left: how the fight stands. Right: go on, sound and effects, the controls, and the one way out that fits this kind of fight.
const PZ_KEYS=[['Drag on the field','Aim and set the power, let go to fire'],['Back onto your hero','Let go there to cancel and aim again'],['↑ ↓','Change the angle'],['A D','Walk'],['Space','Hold to charge, let go to fire'],['Enter','Fire as you aim'],['1 to 6','Choose a skill'],['Q','Look around'],['V','Change the view'],['M','Change the map'],['Esc','Cancel the aim, or pause']]
// [button, what it costs, icon, what happens]
function pzOuts(){
 if(B.run)return [[B.run.path?'Leave the path':'End the run',B.run.path?'The pot breaks and only one random prize stays with you.':'You keep everything you have won.','ui_prize_pot',()=>B.run.path?pathLeave():runEnd()]]
 if(duelOn())return [['Give up','This counts as a defeat.','ui_broken_crack',()=>duelEnd(false)]]
 if(B.training)return [['Leave the training','Nothing was used up.','ui_mode_training',()=>trainEnd()]]
 const cost=!mode?'You leave without a prize, and the energy is gone.':'The fight ends without a winner.'
 const again=(!mode||mode===7)&&!B.risk?[['Restart stage','The stage begins again from the first turn. It costs 1 energy, you have '+energyNow().n+'.','ui_energy',stageAgain]]:[]
 return [...again,...(!mode||mode===7?[['World map',cost,'ui_map',()=>{endTrial();returnToAtlas()}]]:[['Back to the arena',cost,'ui_arena',()=>{endTrial();arena()}]]),['Village',cost,'ui_market',()=>{endTrial();home()}]]
}
// The same stage once more. What the day had given to this battle (the Clover Draught, a blessing of the crossroads) stays with it.
function stageAgain(){
 if(energyNow().n<1)return energyEmpty()
 const old=B,m=mode,s=stage;endTrial();atlasLaunchBattle(m,s,false,true);if(!ATLAS.launching)return
 old.hitstop=9;if(old.clover)S.clover=1;if(old.boon)S.boon=old.boon
}
function pzGo(i){const o=pzOuts()[i];M.innerHTML='';o[3]()}
function togglePauseOpt(k){
 if(k==='vol'){S.volume=S.volume?0:1;if(typeof setBgmVol==='function')setBgmVol()}
 else if(k==='fx'){S.fx=!S.fx}
 save();chime('page');pause()
}
function pause(view=''){
 if(!B||B.state==='end')return
 B.charge=false;B.drag=null;B.aimOff=false
 const bIdx=clamp(B.biomeIdx??world??0,0,7)
 const run=!!B.run,stageSub=run?runLabel():duelOn()?duelLabel():B.training?'Training':mode?'Arena':(worlds()[world]||'Bramblebound')+' · Stage '+(stage+1)+' · Turn '+(B.turns||1)
 const h=B.units[0],foes=B.units.filter(u=>u.team!==0&&u.hp>0&&u.type!==DUMMY),outs=pzOuts(),out=view.startsWith('out:')?outs[+view.slice(4)]:null
 const fact=(ic,l,v)=>`<li>${_fIco(ic,40)}<span>${l}</span><b>${v}</b></li>`,sw=(k,l,s,on)=>`<button class="plain pz-switch ${on?'on':''}" role="switch" aria-checked="${on}" onclick="togglePauseOpt('${k}')"><span><b>${l}</b><small>${s}</small></span><i></i></button>`
 const place=run?[B.run.path?'The Thornpath':mode===9?'Time Attack':'Waves',runLabel()]:duelOn()?[duelLabel(),mode===12?'Face yourself':B.units[1].name]:B.training?['Training','Straw dummies']:mode?['Arena','Two players']:[worlds()[world]||'Bramblebound','Stage '+(stage+1)]
 const side=view==='keys'?`<h3>Controls</h3><dl class="pz-keys">${PZ_KEYS.map(([k,d])=>`<dt>${k}</dt><dd>${d}</dd>`).join('')}</dl><button class="fg-btn plain big" onclick="chime('page');pause()">Back</button>`
  :out?`<div class="pz-ask">${_fIco(out[2],92)}<h3>${out[0]}?</h3><p>${out[1]}</p></div><div class="pz-two"><button class="fg-btn plain big" onclick="chime('page');pause()">Stay</button><button class="fg-btn pz-red big" onclick="pzGo(${view.slice(4)})">${out[0]}</button></div>`
  :`<button class="fg-btn ember big pz-go" onclick="chime('page');M.innerHTML=''">Go on<kbd>Esc</kbd></button>
   <div class="pz-set">${sw('vol','Sound','Music and noises',S.volume!==0&&S.volume!==false)}${sw('fx','Effects','Light, sparks and shaking',S.fx!==false)}</div>
   <button class="plain pz-row" onclick="chime('page');pause('keys')">${_fIco('ui_monster_book',36)}<span>Controls</span></button>
   <div class="pz-outs">${outs.map((o,i)=>`<button class="plain pz-row out" onclick="chime('page');pause('out:${i}')">${_fIco(o[2],36)}<span>${o[0]}</span></button>`).join('')}</div>`
 // against the clock nobody may study the field while it stands still
 M.innerHTML=`${mode===9?'<div class="pause-hide" aria-hidden="true"></div>':''}<section class="forge pz" role="dialog" aria-label="Paused">
  <aside class="pz-left"><header><h2>Paused</h2><p>${place[0]}</p><small>${place[1]}</small></header><ul>${fact('cons_heal_s','Health',`${hbNum(Math.max(0,Math.round(h.hp)))} of ${hbNum(h.max)}`)}${fact('ui_stamina','Stamina',`${Math.round(h.sp)} of ${h.sta}`)}${B.training?'':fact('ui_arena',duelOn()?'Rival’s health':'Foes left',duelOn()?hbNum(Math.max(0,Math.round(B.units[1].hp))):foes.length+(B.run?.queue?.length||0))}${fact('ui_energy','Turn',B.turn||1)}</ul>${mode?'':goalList(stage,goalBits(stage),'pz-goals')}</aside>
  <div class="pz-right">${side}</div></section>`
}
onkeydown=e=>{
 if(e.key==='Escape'){if(B){if(B.state==='end')return;if(M.firstChild)M.innerHTML='';else if(!aimBusy()||!aimCancel())pause()}else home();return}
 if(!ready())return
 let k=e.key.toLowerCase();if(k.startsWith('arrow')||k===' ')e.preventDefault();keys[k]=1
 if(e.repeat)return;if(k==='v'){lens=!lens;controls();return}if(k==='m'){if(typeof toggleRadarMode==='function')toggleRadarMode();return}if(k===' '){if(selfUlt(B.chosen))return launch();B.aimWas=aimKeep(actor());B.charge=true;actor().power=10}
 if(k==='enter'){e.preventDefault();launch()}
 if(k>='1'&&k<='6'&&S.load[+k-1]!==undefined){let i=S.load[+k-1],sk=skillById(i),u=actor();if(!(u.cd[i]>0)&&(sk?.rage?u.rage>=sk.rage:u.sp>=costSkill(i)))choose(i)}
}
onkeyup=e=>{keys[e.key.toLowerCase()]=0;if(ready()&&B.charge&&e.key===' '){B.charge=false;launch()}}
onblur=()=>{keys={};if(B&&B.state!=='end'&&!M.firstChild)pause()}
function bossCastSlot(chosen){
 // Heavy seismic/ground/ultimate skills use Slam Cast (attack); ranged/vine/volley/basic skills use Thorncast (attack2)
 return (chosen===12||chosen===13||chosen===26||chosen===-2)?'attack':'attack2'
}
function planAiIntent(u){
 if(typeof isBiome2Ai==='function'&&isBiome2Ai(u))return planBiome2Intent(u)
 if(typeof isBiome1Ai==='function'&&isBiome1Ai(u))return planBiome1Intent(u)
 let chosen=-1
 if(u.type>=6&&u.type<=13&&u.phase===1)chosen=[17,0,10,9,5,7,26,23][u.type-6]
 else if(u.type===22){
  // every second turn of its own (and whenever Rage is full) it slams, if it has the stamina for it
  const useSlam = u.sp>=costSkill(12) && (u.rage>=100 || (u._turnsTaken||0)%2===0)
  chosen = useSlam ? 12 : 17
  u._castSlot = useSlam ? 'attack2' : 'attack'
  B.aiIntent={chosen,kind:useSlam?'ult':'heavy',txt:useSlam?'🌊 ROOT-QUAKE':'🍄 SPORE CAST',col:useSlam?'#7cffd4':'#4ef2d8',t:0}
  chime('telegraph')
  // 0.6 s of warning is the wind-up; the sheets are timed so the release and the staff strike follow it
  u._bossAnimT=0.001;u._bossAnimDur=useSlam?1.9:1.8
  return
 }
 else if(u.type===4&&u.phase===1)chosen=12
 else if(u.type===5&&u.phase===1)chosen=17
 else if(u.boss&&u.phase===2)chosen=[0,7,12,13,5,1,9][world%7]
 else if(u.rage>=100)chosen=-2
 let kind='attack',txt='⚔ ATTACK',col='#ff9a76'
 if(chosen===-2){kind='ult';txt='⚡ ULTIMATE';col='#ff6838'}
 else if(chosen===10||chosen===11||chosen===14||chosen===15){kind='buff';txt='🛡 GUARD';col='#7cf2ff'}
 else if(chosen>=0){kind='heavy';txt='☄ SPECIAL';col='#ffc454'}
 u._castSlot=bossCastSlot(chosen)
 B.aiIntent={chosen,kind,txt,col,t:0}
 chime('telegraph')
}
function ai(){
 let u=actor(),v=closest(u)
 if(typeof isBiome2Ai==='function'&&isBiome2Ai(u)&&B.aiIntent&&B.aiIntent.b2Skill){
  const it=B.aiIntent;B.aiIntent=null
  if(u.type===22&&it.b2Skill!=='quake')chime('boss2_cast')
  if(executeBiome2Skill(u,it))return
 }
 if(typeof isBiome1Ai==='function'&&isBiome1Ai(u)&&B.aiIntent&&B.aiIntent.b1Skill){
  const it=B.aiIntent;B.aiIntent=null
  if(typeof executeBiome1Skill==='function'&&executeBiome1Skill(u,it))return
 }
 if(typeof solveBallisticAi==='function'){solveBallisticAi(u,v)}
 else{
  let dx=Math.abs(v.x-u.x),err=(rand()-.5)*([235,145,78][S.ai]+v.veil*200),dy=u.y-60-v.y+48
  u.angle=32+Math.floor(rand()*19);let a=u.angle*Math.PI/180
  let dist=Math.max(40,dx+err)
  let t=Math.sqrt(2*Math.max(8,dist*Math.tan(a)-dy)/Math.max(200,520+B.wind*u.dir*Math.tan(a)))
  u.power=clamp((dist/t-B.wind*u.dir*t/2)/(10.5*cos(a)*(B.weather===2?.92:1)),12,99)
 }
 if(B.aiIntent){B.chosen=B.aiIntent.chosen;B.aiIntent=null}
 else{
  if(u.type>=6&&u.type<=13&&u.phase===1)B.chosen=[17,0,10,9,5,7,26,23][u.type-6];else if(u.type===4&&u.phase===1)B.chosen=12;else if(u.type===5&&u.phase===1)B.chosen=17;else if(u.boss&&u.phase===2)B.chosen=[0,7,12,13,5,1,9][world%7]
  else if(u.rage>=100)B.chosen=-2
 }
 // a foe that cannot pay for its skill throws a plain shot (it used to stand until the clock ran out)
 if(B.chosen===undefined||B.chosen>=0&&costSkill(B.chosen)>u.sp)B.chosen=-1
 if(u.type===22){
  const isSlam = u._castSlot==='attack2' || B.chosen===12 || B.chosen===-2
  u._castSlot = isSlam ? 'attack2' : 'attack'
  if(isSlam&&u.rage>=100)u.rage=0
  if(!(u._bossAnimT>0)){u._bossAnimT = 0.6;u._bossAnimDur = isSlam ? 1.9 : 1.8}
  chime(isSlam ? 'boss2_slam' : 'boss2_cast')
 }else{
  u._castSlot=bossCastSlot(B.chosen)
 }
 launch()
}
function origin(u){
 const e3=typeof ENEMY_3STATE!=='undefined'?ENEMY_3STATE[u.type]:null
 if(u.npc&&e3&&e3.muzzle&&typeof b2Point==='function')return b2Point(u,e3.muzzle[0],e3.muzzle[1])
 if(e3&&e3.flying){
  const box=typeof enemy3StateDrawBox==='function'?enemy3StateDrawBox(u):null
  const fy=box?(u.y-box.hoverY-box.h*(box.footY-0.46)):(u.y-(e3.hoverY||118)-(u.flyAlt||0)-58)
  return [u.x+u.dir*44,fy]
 }
 return [u.x+u.dir*(heroGrow(u)>1?56:52),u.y-(heroGrow(u)>1?u.size*120*heroGrow(u):u.size*150)]
}
function speed(u){return u.power*10.5*(1+clamp((worldW()-1920)/3840,0,0.24))*(B.weather===2?.92:1)}
function launch(){
 if(!B||B.state!=='ready'||M.firstChild)return
 B.aiIntent=null
 let u=actor(),rawId=B.chosen;u._vx=0 // the shot leaves from where the dotted line starts
 let skObj=!u.npc?skillById(rawId):null,i=skObj&&skObj.legacy>=0?skObj.legacy:rawId,k=u.gear.kind,r=u.npc?1:kitOf(u).skills[rawId]||1,my=human(u)
 if(skObj&&skObj.rage>0&&u.rage<skObj.rage){toast('Requires 100 Rage');B.chosen=-1;controls();return}
 if(costSkill(rawId)>u.sp){B.chosen=-1;controls();return}
 if(!u.npc&&rawId>=0&&typeof checkSkillRangeBeforeCast==='function'&&checkSkillRangeBeforeCast(u,rawId,r))return
 if(!u.npc&&rawId>=0&&typeof checkMinionCapBeforeCast==='function'&&checkMinionCapBeforeCast(u,rawId,r))return
 if(!u.npc&&rawId>=0&&u.scales){u.sapBoost=(u.sapBoost||0)+.15;u.scales=false;label(u,'Balanced!','#ffd766')} // Arbiter's Star Staff
 const _spCost=costSkill(rawId);u.sp=Math.max(0,u.sp-_spCost);u.spSpentTurn=(u.spSpentTurn||0)+_spCost;u._ult=!!(skObj&&skObj.rage>0)||i===-2;u._cast={got:0};if(skObj&&skObj.rage>0)u.rage=0;if(rawId>=0)u.cd[rawId]=(skObj?skObj.cd:2)+1;if(my&&rawId>=0)questDid('skill')
 if(!u.npc&&rawId>=0&&!u.firstSkill&&_spCost>0){u.firstSkill=true;if(equipPassives(kitOf(u).eq).actives.has('free_first')){u.sp=Math.min(u.sta,u.sp+_spCost);label(u,'+'+_spCost+' SP','#6ce4ff')}}
 if(!u.npc&&skObj&&!skObj.rage&&equipPassives(kitOf(u).eq).actives.has('rage_cast')){u.rage=Math.min(100,u.rage+RAGE.gift);label(u,`+${RAGE.gift} Rage`,'#ff9d3b')}
 // Class gifts: every Mage skill and the Healer's two healing skills (Mend, Bloom) give a little Rage. This stands before the skills, most of them return early.
 if(!u.npc&&skObj&&!skObj.rage&&(skObj.job===1||rawId===36||rawId===40))u.rage=Math.min(100,u.rage+RAGE.gift)
 if(!u.npc&&rawId>=0&&executeDrop2Skill(u,rawId,r))return
 if(move7(i)>=0){begin7(u,move7(i),r);return}
 cast8(u,i,rawId)
 if(i>=20)empower6(i,u,r);
 if(i===2||i===3){u.x=clamp(u.x+u.dir*(i===2?90:160),34,worldW()-34);u.y=floorAt(u.x);burst(u.x,u.y-35,'#40ffff')}
 if(i===10)u.shield=22+r*10
 if(i===11)u.mirror=true
 if(i===14)u.veil=1
 const _wepObj=!u.npc?item(kitOf(u).eq[0]):null;const _ep=!u.npc?equipPassives(kitOf(u).eq):null;if(i===15)heal(u,24+r*12);if(_wepObj&&_wepObj.tier>=2&&(_wepObj.active==='regen_cast'||_wepObj.active==='eden_bloom')){heal(u,Math.round((_wepObj.tier===2?8:_wepObj.tier===3?14:18)*(1+((_ep?.pctHeal||0)/100))));if(_wepObj.active==='eden_bloom')u.shield=(u.shield||0)+12}if(_wepObj&&_wepObj.tier>=2&&_wepObj.active==='shield_cast')u.shield=(u.shield||0)+12
 if(i===19)u.revive=1;
 const rageShot=rawId===-1&&rageShotReady(u)
 if(rageShot){u.rage=0;label(u,'🔥 RAGE SHOT!','#ff7a3a',true);chime('heavy_hit')}
 let ult=i===-2,n=ult?3:i===1?5:i===0||k===2?3:i===4||i===18||i===20?2:1
 if(ult)u.rage=0
 let sureCrit=false
 if(_ep){
  u.shotNo=(u.shotNo||0)+1
  if(_ep.actives.has('third_crit')&&u.shotNo%3===0)sureCrit=true
  if(_ep.actives.has('scales')&&rawId<0)u.scales=true
  if(_ep.actives.has('fourth_triple')&&rawId<0&&(u.plainNo=(u.plainNo||0)+1)%4===0){n=3;label(u,'Grand finale!','#ffd766',true)}
 }
 $('toast').textContent='';B.state=ult&&S.fx?'cinema':S.fx?'cast':'flight';B.elapsed=0;B.charge=false;B.drag=null;u.kick=S.fx?0:1
 if(my)B.lastPower=Math.round(u.power)
 let [x,y]=origin(u),v=speed(u)*(u.velBoost||1),angle=u.angle*Math.PI/180
 u.velBoost=0
 if(!u.npc){
  if(rawId===0)n=Math.min(5,3+Math.floor(r/2))
  else if(rawId===4)n=Math.min(7,5+Math.floor(r/2))
  else if(rawId===54)n=3
  else if(rawId===11)n=3
  else if(rawId===12||rawId===48||rawId===49||rawId===52||rawId===60||rawId===3)n=1
 }
 let effAtk=effectiveAtk(u)
 let _shotArrow=null
 if(!u.npc){
  if(_wepObj&&_wepObj.isBow&&typeof consumeArrow==='function'){
   _shotArrow=u.kit?u.kit.arrow:B.training||B.local?getActiveArrowType():consumeArrow()
   effAtk*=_shotArrow.dmgMult||1
   if(_shotArrow.id==='arrow_twig')label(u,'🪵 Twig (−50%)','#d4a878')
   if(my)recordItemWear(0,_shotArrow.wearMult||1)
  }else if(my){
   recordItemWear(0,1)
  }
 }
 if(my)u._aim={} // what this turn's shots achieve, see 05i-shot-rewards.js
 for(let j=0;j<n;j++){
 let a=angle+(j-(n-1)/2)*(rawId===54?.012:.044)
 let mult=ult?1.02:n>=5?.48:n===4?.57:n===3?.66:n===2?.85:1.22
 if(rawId===11)mult=1.08
 if(rawId===0&&!u.npc)mult=n>4?.36:n>3?.42:.5 // Volley: a first skill, about a quarter stronger than a plain shot when every arrow hits
 if(my)B.fired++;B.shots.push({
  x,y,startX:x,vx:cos(a)*u.dir*v*(rawId===3||rawId===54||rawId===11?1.26:rawId===12?.94:1),vy:-sin(a)*v*(rawId===54?.82:rawId===12?.94:1),
  power:effAtk*mult*(1+.13*(r-1))*(rageShot?RAGE_SHOT:1),
  rad:ult?112:[12,20,23].includes(i)||rawId===48||rawId===52?124:k===1?96:64,
  k,i,rawId,rank:r,age:-j*(rawId===54?.065:.095),trail:[],steers:rawId===49,
  bare:!u.npc&&rawId<0&&!(kitOf(u).eq[0]>=0)?kitOf(u).job||0:null,
  arrow:_shotArrow,rageShot,sureCrit,
  ignoreWind:rawId===3||rawId===54||(rawId===49&&r>=2),
  pierceShield:rawId===3,
  homing:rawId===49?(r>=3?2:r===2?1:0):0,
  clusterSplit:rawId===48,
  napalm:rawId===52,
  lowGrav:rawId===54,
  wither:rawId===60,
  bonusCrit:(rawId===54?.15:0)+(_shotArrow?(_shotArrow.critBonus||0)/100:0),
  noPush:rawId===0||rawId===4||rawId===54
 })
 }
 sound(ult?180:610,ult?.8:.35,ult?1300:125,.08);controls()
}
function burst(x,y,col,n=20){if(!B||!B.fx)return;let cap=140;for(let j=0;j<n;j++){if(B.fx.length>=cap){let idx=B.fx.findIndex(f=>!f.msg&&!f.ring&&!f.boom&&!f.film);if(idx>=0)B.fx.splice(idx,1);else break}let a=rand()*6.28,v=rand()*250;B.fx.push({x,y,vx:cos(a)*v,vy:sin(a)*v-70,col,life:.4+rand()*.43})}}
function triggerHitstop(ms=50){
 if(!B||!S.fx)return
 B.hitstop=Math.max(B.hitstop||0,clamp(ms,24,85)/1000)
}
function damage(v,d,attacker,opts=null){
 if(isMinion(v))return hurtMinion(v,d,attacker)
 if((duelOn()||mode===4)&&!opts?.isReflect)d*=duelHeat()
 if(attacker===B.units[0]&&v!==attacker&&pathCard('might'))d*=1.3
 if(v.stoneDR>0)d*=.6
 if(v.frailty>0)d*=(1+(v.frailtyPct||.3))
 let bp=passiveRank(v,50);if(bp>0)d*=(1-bp*.08)
 if(attacker&&attacker.poison>0){let tsap=passiveRank(v,44);if(tsap>0)d*=(1-tsap*.05)}
 if(typeof onBiome1DamageMod==='function')d=onBiome1DamageMod(v,d,attacker)
 if(typeof onBiome2DamageMod==='function')d=onBiome2DamageMod(v,d,attacker)
 d=Math.max(1,Math.round(d));let hadShield=v.shield>0,soak=Math.min(v.shield,d);d-=soak;v.shield-=soak
 if(soak>0){
  if(v.shield<=0&&hadShield)chime('armor_break')
  else chime('shield')
 }
 let wasAlive=v.hp>0,isCrit=!!(opts&&opts.crit)
 if(!v.npc&&d>=v.hp&&v.hp>1&&!v.lastStand&&equipPassives(kitOf(v).eq).actives.has('last_stand')){v.lastStand=true;d=v.hp-1;label(v,'Not yet!','#ff9a3a',true)} // Phoenix Seed Rod
 const hpWas=v.hp
 v.hp=Math.max(0,v.hp-d);if(B.big)bigWound(v,d+soak);if(v.npc&&actor()===B.units[0])B.farHit=Math.max(B.farHit||0,Math.abs(v.x-B.units[0].x));v.hit=1;v.hitPose=isCrit?0.78:0.68;v.hitFlash=isCrit?0.13:0.095;v.rage=Math.min(100,v.rage+(v.npc?14:kitHas(v,2)?RAGE.hurt*2:RAGE.hurt))
 if(soak>0)popNum(v,'shield',soak,opts?.from||attacker)
 if(d>0)popNum(v,isCrit?'crit':opts?.kind||'hit',d>v.max+900?v.max:d,opts?.from||attacker)
 if(isCrit){triggerHitstop(52);chime('crit')}
 if(human(v)&&(d+soak)>0&&Array.isArray(S.eq)){
  const _armSlots=[1,2,3,4,5,6,7].filter(sl=>S.eq[sl]>=10000)
  if(_armSlots.length)recordItemWear(_armSlots[Math.floor(rand()*_armSlots.length)],1)
 }
 if(hadShield&&attacker&&attacker!==v){let th=passiveRank(v,26);if(th>0)damage(attacker,Math.max(3,Math.round((d+soak)*(.12+.06*th))))}
 if(!v.npc&&attacker&&attacker!==v&&!opts?.isReflect){
  const _defAct=equipPassives(kitOf(v).eq).actives
  if(_defAct.has('awaken_aegis_t2')||_defAct.has('awaken_aegis_t1')){
   const _t2=_defAct.has('awaken_aegis_t2')
   v.shield=(v.shield||0)+(_t2?22:12)
   const _refDmg=Math.max(2,Math.round((d+soak)*(_t2?0.22:0.12)))
   damage(attacker,_refDmg,v,{isReflect:true})
   label(v,_t2?'🛡 Bastion!':'🛡 Briar Aegis','#ffd45c')
  }
 }
 // Thorns: what you wear and Thornskin Oil add up
 if(attacker&&attacker!==v&&!opts?.isReflect){
  const worn=v.npc?null:equipPassives(kitOf(v).eq).actives,back=(v.thornSkin>0?.25:0)+(!worn?0:worn.has('thorns_lg')?.25:worn.has('thorns_rage')?.20:worn.has('thorns')?.15:0)
  if(back)damage(attacker,Math.max(2,Math.round((d+soak)*back)),v,{isReflect:true})
  if(worn?.has('thorns_rage'))v.rage=Math.min(100,v.rage+6)
 }
 // Vampire Nectar: many skills do not say who cast them, then it is whoever's turn it is (minions do not count)
 const sip=attacker||(!B.minionsDone&&actor()?.team!==v.team?actor():null)
 if(sip?.vamp>0&&sip.team!==v.team&&!opts?.isReflect&&sip.hp<sip.max&&d>0)heal(sip,Math.max(1,Math.round(Math.min(d,hpWas)*sip.vamp)))
 if(typeof onBiome1PostDamage==='function')onBiome1PostDamage(v,d+soak,attacker)
 if(typeof onBiome2PostDamage==='function')onBiome2PostDamage(v,d+soak,attacker)
 if(v.hp===0&&v.revive===1){v.hp=Math.ceil(v.max*(v.revivePct||.35));v.revive=2;label(v,'✦ REBIRTH!','#a8ffd6',true);if(typeof onReviveTriggerDrop2==='function')onReviveTriggerDrop2(v);return}
 if(wasAlive&&v.hp===0){triggerHitstop(70);chime('crit');if(v.npc&&typeof onBiome2Death==='function')onBiome2Death(v);onEntityKilled(v,attacker||actor())}
}
function heal(u,n){if(u.wither>0||!u.npc&&pathCard('thin'))n=Math.max(1,Math.round(n*.5));
 if(!u.npc){const a=equipPassives(kitOf(u).eq).actives;if(a.has('mercy')&&u.hp<u.max*.3)n=Math.round(n*1.4);if(a.has('heal_shield'))u.shield=(u.shield||0)+Math.round(n*.2)}
emit8(20,u.x,u.y-62,215,.9);u.hp=Math.min(u.max,u.hp+n);popNum(u,'heal',Math.round(n))}
function checkUnitHit(v,px,py){
 if(v.hp<=0)return false
 if(isMinion(v)){const [x,y]=unitCenter(v);return Math.hypot(px-x,py-y)<=minionSize(v)}
 if(typeof hitEnemyAlpha==='function'){
  let res=hitEnemyAlpha(v,px,py)
  if(res!==null)return res
 }
 // Tight anatomical ellipse fallback for heroes & legacy sprites (no oversized empty-sky circle)
 let hs=(v.size||0.4)*heroGrow(v),cx=v.x,cy=v.y-hs*116,rx=hs*68,ry=hs*112
 let dx=(px-cx)/rx,dy=(py-cy)/ry
 return dx*dx+dy*dy<=1
}
function distToUnitBody(v,px,py){
 if(isMinion(v)){const [x,y]=unitCenter(v);return Math.max(0,Math.hypot(px-x,py-y)-minionSize(v)*.5)}
 // Heroes: distance to the body's middle line, so a blast at their feet still counts as close
 if(heroGrow(v)>1)return Math.hypot(v.x-px,clamp(py,v.y-v.size*122*heroGrow(v),v.y-v.size*122)-py)
 let [cx,cy]=typeof unitCenter==='function'?unitCenter(v):[v.x,v.y-(v.size||0.4)*116]
 return Math.hypot(cx-px,cy-py)
}
// Every way a hero earns Rage. A full bar takes about seven turns of hitting and being hit.
const RAGE={hit:14,hitRanger:18,miss:5,skill:6,skillRanger:8,skillMiss:2,hurt:8,gift:5,kill:7,crater:3}
// Rage for a shot: a normal shot fills the bar as always, a skill gives a little once per cast (not for every arrow of it), an ultimate nothing
function shotRage(u,p,hit){
 if(u._ult||p.i===-2)return 0
 if(u.npc||!(p.rawId>=0))return u.npc?hit?24:11:hit?kitHas(u,0)?RAGE.hitRanger:RAGE.hit:RAGE.miss
 const c=u._cast??={got:0},add=Math.max(0,(hit?kitHas(u,0)?RAGE.skillRanger:RAGE.skill:RAGE.skillMiss)-c.got);c.got+=add;return add
}
function blast(p){
 let u=actor(),{x,y,i,k,rad}=p
 if(p.rawId===31)rad=Math.min(rad,115)
 // What the hero's gear adds to every shot
 const gear=!u.npc?equipPassives(kitOf(u).eq).actives:null,gw=n=>!!gear&&gear.has(n),deepDig=gw('deep_crater')||gw('napalm_hit')||gw('astral_blast')||gw('wide_splash')
 if(gear){if(gw('wide_splash'))rad*=1.3;if(gw('astral_nova')||gw('astral_blast'))rad*=1.25;if(kitHas(u,4))rad*=1.1}
 if(p.rageShot){chime('heavy_hit');B.fx.push({x,y,ring:rad*1.25,life:.5,max:.5,col:'#ff5a24',vx:0,vy:0});if(typeof spawnSparks==='function')spawnSparks(x,y,'#ff7a30',22,340)}
 if(p.b2)onBiome2Splash(p)
 else{
 if(i===-2||rad>=115){chime('heavy_hit');triggerHitstop(i===-2?62:44)}else{sound(165,.38,33,.14)};if(!p.b5){burst(x,y,'#ffcb43',34);burst(x,y,'#fff4ce',19)}B.shake=S.fx?(i===-2?16:7):0
 }
 if(S.fx){
  let noTilt=[3,49,52,54].includes(p.rawId)
  B.camPunch=Math.max(B.camPunch||0,i===-2?.09:.045)
  if(!noTilt)B.camTiltKick=(rand()<.5?1:-1)*(i===-2?.024:.011)
 }
 if(!p.b5)B.fx.push({x,y,ring:p.b2?rad*.62:rad,life:p.b2?.3:.45,col:p.b2?p.col:'#ff9939',vx:0,vy:0})
 if(!p.b2&&!p.b5&&![3,4,11,12,13,15,31,33,43,48,49,52,54].includes(p.rawId))emit8(hit8(i,k,p.rawId),x,y,rad*2.8,.56);if(S.fx&&!p.b2&&!p.b5&&![43,48,49,52,54].includes(p.rawId))B.fx.push({boom:true,life:.59,x,y,vx:0,vy:0,rad,c:k===7?1:k===6?2:0})
 hitMinionsAt(x,y,rad,p.power,u)
 if(!u.npc&&B.props&&B.props.length&&typeof rollPropHarvest==='function'){
  const _isFire=p.napalm||p.rawId===12||p.rawId===48||p.rawId===49||p.k===4
  const _isFrost=p.k===7||p.rawId===13||p.rawId===15
  const _isPoison=p.k===6||p.rawId===42||p.rawId===29
  const _method=_isFire?'fire':_isFrost?'frost':_isPoison?'poison':(rad>=74||p.k===1||p.k===4)?'blast':'clean'
  const _hb=typeof getHarvestBonus==='function'?getHarvestBonus():0
  for(const pr of B.props){
   if(pr.broken)continue
   if(Math.hypot(pr.x-x,(pr.y-18)-y)<=rad+pr.r){
    pr.broken=true
    const drops=rollPropHarvest(pr.type,_method,_hb)
    if(Math.abs(pr.x-B.pan)>VW/2/B.zoom+pr.r*4)continue
   const pDef=PROP_HARVEST_TABLES[pr.type]
    burst(pr.x,pr.y-16,pDef?.accent||'#ffe28a',16)
    lootBurst(pr,drops)
    drops.forEach(dr=>{
     B.propLoot[dr.id]=(B.propLoot[dr.id]||0)+dr.qty
    })
   }
  }
 }
 let targets=enemies(u),hit=false
 let hitTarget=(p.hitUnit&&typeof p.hitUnit==='object'&&Number.isFinite(p.hitUnit.x))?p.hitUnit:(targets.find(v=>checkUnitHit(v,x,y))||targets.find(v=>distToUnitBody(v,x,y)<=rad+v.size*68)||null)
 let willHit=!!hitTarget
 if(typeof onBlastDrop2==='function')onBlastDrop2(p,x,y,willHit,hitTarget)
 if(p.napalm){B.zones.push({kind:'napalm',owner:u,team:u.team,x,y:floorAt(x),rad:135,turns:p.rank>=4?3:2,dmg:Math.round(effectiveAtk(u)*(.38+.08*(p.rank||1)))})}
 let ee=passiveRank(u,2),tsap=passiveRank(u,44),hi=passiveRank(u,32),es=passiveRank(u,14)
 for(let v of targets){
 const _x0=v.x,_pit0=human(u)&&shotPit(v.x)
 let directHit=checkUnitHit(v,x,y)
 let dist=directHit?0:distToUnitBody(v,x,y)
 if(!directHit&&dist>rad+v.size*68)continue
 hit=true
 let critChance=clamp((u.critChance||12)/100+(p.bonusCrit||0)+(p.bounced&&k===5&&gw('return_crit')?.35:0)+(u.tempCrit||0)+ee*.04,0,0.95)
 let crit=!!p.sureCrit||rand()<critChance,isBossHeadshot=false
 if(directHit&&v.boss){
  const hb=typeof enemy3StateDrawBox==='function'?enemy3StateDrawBox(v):null
  const headCutY=hb?(v.y-hb.hoverY-hb.h*(hb.footY-0.30)):(v.y-v.size*180)
  if(y<=headCutY){isBossHeadshot=true;crit=true}
 }
 if(crit&&es>0)u.sp=Math.min(u.sta,u.sp+8+es*4)
 let longBonus=(ee>0&&Math.abs(v.x-(p.startX??u.x))>500)?1+ee*.03:1
 let sapBonus=(tsap>0&&v.poison>0)?1+tsap*.06:1
 const _uEp=!u.npc?equipPassives(kitOf(u).eq):null;const _vEp=!v.npc?equipPassives(kitOf(v).eq):null
 const _uAct=(!u.npc&&_uEp)?_uEp.actives:null
 let defEff=v.wither>0?v.def*.75:v.def
 const _totPierce=(_uEp?_uEp.pierce:0)+(p.arrow?(p.arrow.pierce||0):0)
 if(_totPierce>0)defEff*=Math.max(0,1-Math.min(75,_totPierce)/100)
 if(gw('astral_blast')||gw('astral_nova')||gw('triple_star'))defEff*=.75
 if(crit&&gw('pierce_crit'))defEff*=.7
 const _critMult=(u.crit+(p.arrow?(p.arrow.critDmgBonus||0):0)+(_uAct&&_uAct.has('awaken_gale_t2')?10:0))/100
 let _venomMasterMult=(_uAct&&_uAct.has('awaken_venom_t2')&&v.poison>0)?1.15:1
 let rawAmt=p.power*longBonus*sapBonus*_venomMasterMult*(crit?_critMult:1)*(1-.46*dist/(rad+v.size*64))
 if(gw('shield_break')&&v.shield>0)rawAmt*=1.2
 if(p.bounced&&gw('orbit_back'))rawAmt*=1.25
 if(crit&&u.solarMark){rawAmt*=1.22;u.solarMark=false}
 if(_uEp&&(_uEp.actives.has('long_range')||_uEp.actives.has('long_range_lg'))&&Math.abs(v.x-(p.startX??u.x))>450)rawAmt*=_uEp.actives.has('long_range_lg')?1.20:1.12
 let _pierceAll=p.pierceShield||(!u.npc&&_uEp&&_uEp.actives.has('pierce_shield'))
 rawAmt*=shotBonus(u,v,p,directHit,isBossHeadshot)
 let amount=Math.max(4,mitigateDef(rawAmt,defEff,_pierceAll))
 if(_vEp&&_vEp.dr>0)amount=Math.max(1,amount*(1-Math.min(40,_vEp.dr)/100))
 if(isBossHeadshot){amount*=1.18;label(v,'🎯 HEADSHOT!','#ffe055',true)}
 if(isInCrater(v.x)&&Math.abs(p.vy||0)<Math.abs(p.vx||1)*0.68){amount*=0.88;label(v,'🛡 Cover','#b8e2ff')}
 if(p.pierceShield){let sh=v.shield;v.shield=0;damage(v,amount,u,{crit});v.shield=sh}
 else{if(human(u))B.dealt+=Math.min(v.hp,Math.max(0,Math.round(amount)-v.shield));damage(v,amount,u,{crit})}
 if(v.mirror){damage(u,amount*(v.mirrorPct||.45),v);v.mirror=false;v.mirrorPct=0}
 const _hw=!u.npc?item(kitOf(u).eq[0]):null;const _hep=!u.npc?equipPassives(kitOf(u).eq):null;if(i===16||i===29)heal(u,Math.ceil(amount*.35));if(_hw&&_hw.tier>=2&&(_hw.active==='life_drain'||_hw.active==='life_drain_plus'||_hw.active==='eclipse_drain')){const _dp=_hw.active==='life_drain_plus'?0.18:_hw.active==='eclipse_drain'?0.14:(_hw.tier>=3?0.15:0.12);heal(u,Math.max(2,Math.ceil(amount*_dp)));if(_hw.active==='life_drain_plus')u.sp=Math.min(u.sta,(u.sp||0)+8)}
 if(p.wither){v.wither=2;label(v,'Wither','#d08aff')}
 const _wAct=(!u.npc&&_uEp)?_uEp.actives:null
 if((_wAct&&(_wAct.has('poison')||_wAct.has('poison_wither')||_wAct.has('eclipse_drain')||(crit&&_wAct.has('poison_quiver'))))||i===17||[5,23,29].includes(i)||p.rawId===12){v.scorch=p.rawId===12;v.poison=i===17?3:2;v.dot=Math.ceil(effectiveAtk(u)*.3)}
 if(_wAct&&(_wAct.has('wither_hit')||_wAct.has('poison_wither')||_wAct.has('eclipse_drain'))){v.wither=2;label(v,'Wither','#d08aff')}
 if((_wAct&&(_wAct.has('chill')||_wAct.has('chill_nova')))||[7,24,26].includes(i)){v.at+=35+(es>=3?15:0);v._slow=1}
 if(crit&&_wAct&&(_wAct.has('sp_on_crit')||_wAct.has('astral_quiver')||_wAct.has('ricochet_crit'))){u.sp=Math.min(u.sta,(u.sp||0)+12)}
 if(_wAct&&(_wAct.has('shield_hit')||_wAct.has('quake_shield')||_wAct.has('astral_quake'))){u.shield=(u.shield||0)+(_wAct.has('astral_quake')?30:_wAct.has('quake_shield')?22:14)}
 if(gear){
  if(gw('rage_surge'))u.rage=Math.min(100,u.rage+6)
  if(gw('far_sp')&&Math.abs(v.x-(p.startX??u.x))>450)u.sp=Math.min(u.sta,u.sp+6)
  if(gw('shield_pct'))u.shield=(u.shield||0)+Math.round(u.max*.06)
  if(gw('rage_steal')&&v.rage>0){const r=Math.min(8,v.rage);v.rage-=r;u.rage=Math.min(100,u.rage+r/2)}
  if(gw('crit_jump')&&crit){const to=targets.find(a=>a!==v&&a.hp>0&&Math.abs(a.x-v.x)<420);if(to){const [ax,ay]=unitCenter(v),[bx,by]=unitCenter(to);if(B.bolts)B.bolts.push({x1:ax,y1:ay,x2:bx,y2:by,col:'#ffe27a',life:.5,max:.5});damage(to,Math.max(3,amount*.45),u)}}
  if(gw('quake_all'))for(const a of targets)if(a!==v&&a.hp>0&&!ENEMY_3STATE[a.type]?.flying){a.vibe=.4;damage(a,Math.max(3,amount*.2),u)}
  if(gw('push_back')&&v.hp>0&&!v.boss){const to=clamp(v.x+Math.sign(v.x-u.x||u.dir)*55,40,worldW()-40);v._slide=(v._slide||0)+v.x-to;v.x=to}
  if(gw('burn_pull')||gw('napalm_hit')||gw('astral_blast')||directHit&&gw('solar_mark')){v.scorch=true;v.poison=Math.max(v.poison||0,2);v.dot=Math.max(v.dot||0,Math.ceil(effectiveAtk(u)*.28));label(v,'🔥 Scorch','#ff853b')}
  if(directHit&&gw('solar_mark'))u.solarMark=true
  if(crit&&gw('thorns_lg'))u.shield=(u.shield||0)+20
  if(crit&&gw('astral_volley')){ // the star shard jumps on to a second foe, or strikes the same one again
   const to=targets.find(a=>a!==v&&a.hp>0&&Math.abs(a.x-v.x)<360)||(v.hp>0?v:null)
   if(to){const [ax,ay]=unitCenter(v),[bx,by]=unitCenter(to);if(B.bolts)B.bolts.push({x1:ax,y1:ay-(to===v?90:0),x2:bx,y2:by,col:'#ffd653',life:.5,max:.5});damage(to,Math.max(3,amount*.35),u)}
  }
 }
 // Arrow elemental/effect statuses
 if(p.arrow&&p.arrow.status){
  const _as=p.arrow.status
  if(_as==='bleed'){v.poison=Math.max(v.poison||0,2);v.dot=Math.max(v.dot||0,Math.ceil(effectiveAtk(u)*.25));label(v,'🩸 Bleed','#ff6e7a')}
  else if(_as==='poison'){v.poison=Math.max(v.poison||0,2);v.dot=Math.max(v.dot||0,Math.ceil(effectiveAtk(u)*.30));label(v,'☠ Venom','#7ef056')}
  else if(_as==='scorch'){
   v.scorch=true;v.poison=Math.max(v.poison||0,2);v.dot=Math.max(v.dot||0,Math.ceil(effectiveAtk(u)*.30));label(v,'🔥 Scorch','#ff853b')
   for(let a of targets){if(a!==v&&a.hp>0&&Math.hypot(a.x-v.x,a.y-v.y)<=145)damage(a,Math.max(2,Math.round(amount*0.20)),u)}
  }
  else if(_as==='slow'){v.at+=35;label(v,'❄ Chill','#7ae8ff')}
  else if(_as==='astral'){label(v,'✦ Astral','#ffd653')}
 }
 // Awakening +8 / +12 combat procs
 if(_wAct){
  if(crit&&(_wAct.has('awaken_ember_t1')||_wAct.has('awaken_ember_t2'))){
   v.scorch=true;v.poison=Math.max(v.poison||0,2);v.dot=Math.max(v.dot||0,Math.ceil(effectiveAtk(u)*.28))
   label(v,_wAct.has('awaken_ember_t2')?'🔥 Solar Nova!':'🔥 Cinder Burst','#ff853b')
   if(_wAct.has('awaken_ember_t2')){for(let a of targets){if(a!==v&&a.hp>0&&Math.hypot(a.x-v.x,a.y-v.y)<=180)damage(a,Math.max(3,Math.round(amount*0.25)),u)}}
  }
  if(_wAct.has('awaken_venom_t1')||_wAct.has('awaken_venom_t2')){
   if(rand()<(_wAct.has('awaken_venom_t2')?0.55:0.35)){v.poison=Math.max(v.poison||0,2);v.dot=Math.max(v.dot||0,Math.ceil(effectiveAtk(u)*.28));label(v,'☠ Venom','#7ef056')}
  }
  if(crit&&(_wAct.has('awaken_gale_t1')||_wAct.has('awaken_gale_t2'))){
   const _gSp=_wAct.has('awaken_gale_t2')?20:12
   u.sp=Math.min(u.sta,(u.sp||0)+_gSp);label(u,'🍃 +'+_gSp+' SP','#6ce8ff')
  }
  if(_wAct.has('awaken_vampiric_t1')||_wAct.has('awaken_vampiric_t2')){
   const _vT2=_wAct.has('awaken_vampiric_t2')
   heal(u,Math.max(2,Math.ceil(amount*(_vT2?0.14:0.08))))
   if(_vT2&&crit)u.shield=(u.shield||0)+8
  }
 }
 if(i===6)for(let a of targets)if(a!==v&&a.hp>0)damage(a,amount*.55,u)
 if(p.rawId===13){
  for(let a of targets){
   if(a===v||a.hp<=0)continue
   if(Math.hypot(a.x-v.x,a.y-v.y)<=320){
    let pct=0.20+rand()*0.15
    damage(a,Math.max(3,amount*pct),u)
    a.vibe=Math.max(a.vibe||0,0.34)
    let [vcx,vcy]=unitCenter(v),[acx,acy]=unitCenter(a)
    if(B.bolts)B.bolts.push({x1:vcx,y1:vcy,x2:acx,y2:acy,col:'#7cf5ff',life:0.58,max:0.58})
    if(typeof spawnSparks==='function')spawnSparks(acx,acy,'#8cf7ff',16,420)
   }
  }
 }
 let push=(p.rawId===31?55:p.rawId===15?-36:0)*(1+hi*.12)
 v.x+=Math.sign(push<0?v.x-x:v.x-u.x)*push
 if(v.x<12||v.x>worldW()-12){if(mode&&!runOn()&&!duelOn()&&!B.training)damage(v,v.hp+v.shield+1,u);else damage(v,15+hi*10,u);v.x=clamp(v.x,25,worldW()-25)}
 shotPush(u,v,p,_x0,_pit0,crit)
 }
 // Orbs with a pull of their own drag foes towards the place they burst
 if(gw('gravity')||gw('burn_pull')||gw('astral_nova'))for(const v of targets){
  const gap=x-v.x;if(v.hp<=0||v.type===58||Math.abs(gap)<24||Math.abs(gap)>300)continue
  const to=clamp(v.x+Math.sign(gap)*Math.min(Math.abs(gap),v.boss?28:64),30,worldW()-30)
  v._slide=(v._slide||0)+v.x-to;v.x=to
 }
 if(p.rawId===13&&!hit){
  let nearRad=rad+105
  for(let v of targets){
   if(v.hp<=0)continue
   let dNear=Math.hypot(v.x-x,v.y-y-v.size*112)
   if(dNear<=nearRad+v.size*64){
    hit=true
    let pct=0.22+rand()*0.13
    let amt=Math.max(3,p.power*pct)
    damage(v,amt,u)
    v.vibe=Math.max(v.vibe||0,0.28)
    let [vcx,vcy]=unitCenter(v)
    if(B.bolts)B.bolts.push({x1:x,y1:y,x2:vcx,y2:vcy,col:'#7cf5ff',life:0.55,max:0.55})
    if(typeof spawnSparks==='function')spawnSparks(vcx,vcy,'#8cf7ff',14,380)
   }
  }
 }
 let oc=passiveRank(u,56)
 if(oc>0){if(hit){let cap=2+Math.min(3,Math.ceil(oc/2));u.overclock=Math.min(cap,(u.overclock||0)+1);if(u.overclock===cap)for(let ck in u.cd)if(u.cd[ck]>0)u.cd[ck]--}else u.overclock=0}
 if(hit&&human(u)){B.hits++;if(B.state==='flight')(u._aim??={}).hit=true}u.rage=clamp(u.rage+shotRage(u,p,hit),0,100)
 // Smart Skill-Aware Terrain Interaction:
 // A. Direct body hits on enemies by fireball/artillery do NOT scar/deform terrain (only ground hits do!)
 // E. Gravity Well (15) noticeably bends & warps terrain into a sinkhole!
 let isArrow=[0,1,3,4].includes(p.rawId)||((p.rawId==null||p.rawId<0)&&(k===0||k===2)&&i!==-2)
 let isBullet=p.rawId===54
 let isExplosive=[48,49,52].includes(p.rawId)||k===4||i===12||i===-2||deepDig
 let magicScar=p.rawId===12||i===-2?'burn':p.rawId===13?'shock':p.rawId===15||p.rawId===60?'void':p.rawId===42?'venom':p.rawId===43?'void':p.rawId===31?'dust':k===7?'frost':k===6?'venom':k===3?'void':k===1?'burn':null
 let directBodyHit=!!(p.hitUnit||hit)&&p.y<floorAt(x)-24
 if(p.b2){
  // wet and dusty shots leave the ground whole
 }else if(p.rawId===15){
  warpGravityTerrain(x,152,56)
 }else if(isArrow){
  if(!hit&&typeof stickArrow==='function'){
   let ang=Math.atan2(p.vy||120,p.vx||10)
   stickArrow(x,floorAt(x),ang,p.rawId,k)
  }
 }else if(directBodyHit&&!p.napalm&&p.rawId!==31){
  // Direct hit on enemy body — keep terrain untouched!
 }else if(isBullet){
  if(typeof addTerrainScar==='function')addTerrainScar(x,26,'char',0.45,3)
 }else if(isExplosive){
  let bp=passiveRank(u,50)
  let w=(p.rawId===48||p.rawId===52||i===12?108:k===4?88:72)*(1+hi*.10+bp*.12)
  let depth=(p.rawId===48||p.rawId===52?38:k===4?32:26)*(1+hi*.10+bp*.12)
  deformTerrain(x,w*(deepDig?1.2:1),depth*(deepDig?1.4:1),p.rawId===52||i===-2||deepDig&&!gw('wide_splash')?'burn':'char')
  if(!u.npc&&kitHas(u,4)&&!(p.rawId>=0))u.rage=Math.min(100,u.rage+RAGE.crater) // Bombardiers love a good crater
 }else if(magicScar){
  if(typeof addTerrainScar==='function')addTerrainScar(x,Math.max(58,rad*0.92),magicScar,0.92,5)
 }else if(!B.immovable){
  deformTerrain(x,54,18,'char')
 }
 if(p.b1Effect&&typeof onBiome1Blast==='function')onBiome1Blast(p)
 if(p.b3&&typeof onBiome3Blast==='function')onBiome3Blast(p); if(p.b4)onBiome4Blast(p);if(p.b5)onBiome5Blast(p)
 if(p.b2)onBiome2Blast(p)
 if(typeof shockProps==='function')shockProps(x,rad)
 if(typeof splashFluid==='function')splashFluid(x,Math.max(58,rad*0.85),clamp(rad/85,0.5,1.6))
 if(!hit&&!p.b2)chime('terrain')
}
function checkEnd(){
 if(B.run)return runCheck()
 if(duelOn())return duelCheck()
 if(B.training){for(const u of B.units)if(u.hp<=0){u.hp=u.type===DUMMY?1:u.max}return false}
 let live=alive();if(!live.some(a=>a.team===0&&!a._ally))live=live.filter(a=>!a._ally) // helpers won over by Mind Control do not fight on without their hero
 if(new Set(live.map(a=>a.team)).size>1)return false
 let win=live.length&&live[0].team===0

 end(win);return true
}
// From the second biome on, a flying foe may swerve out of the way of a missile that steers itself. The missile loses it and flies on.
function flyerDodge(u,p){
 for(const v of enemies(u)){
  if(!v.npc||v.type<22||!ENEMY_3STATE[v.type]?.flying||p.sawFlyer===v||v.snared>0)continue
  const [cx,cy]=unitCenter(v);if(Math.hypot(cx-p.x,cy-p.y)>210)continue
  p.sawFlyer=v;if(rand()>=.45)continue
  p.homing=0;p.dodged=v;const d=p.vx>0?-1:1
  v._flyTargetX=clamp(v.x+d*(110+rand()*50),150,worldW()-150);v._flyTargetAlt=clamp((v.flyAlt||0)+70,0,130)
  label(v,'Dodged!','#a8f0ff',true);chime('tick')
  for(let k=0;k<7;k++)spawnSmoke(cx+(rand()-.5)*50,cy+(rand()-.5)*40,-d*(40+rand()*60),(rand()-.5)*40,12+rand()*6,'rgba(214,240,255,0.42)',.45,1.8)
  return
 }
}
// Ground height between two columns, and averaged over r px to each side: small bumps never shake whoever walks over them
const groundLerp=x=>{x=clamp(x,0,worldW()-1);let i=Math.floor(x),f=x-i;return floorAt(i)*(1-f)+floorAt(i+1)*f}
function groundSoft(x,r=16){let s=0;for(let j=-4;j<=4;j++)s+=groundLerp(x+j*r/4);return s/9}
// Heroes gather speed and brake instead of starting and stopping dead. u._want = the speed asked for by the controls this frame.
// The steps follow the ground really covered, so the feet do not slide.
function startTurn(u){
 if(u._seenDir&&u._seenDir!==u.dir){const s=u._spin||{};u._spin={};for(const n in HERO_TURN)u._spin[n]=1-(s[n]??1);u._spinT=0;u._lean=-u._lean}
 u._seenDir=u.dir
}
// Heavy foes stand their ground: a hero can walk up to a Waxguard but neither push it nor pass through
function solidStop(u,x0,x){
 for(const v of B.units){
  if(v.type!==44||!v.npc||v.hp<=0||v.team===u.team)continue
  const side=x0<v.x?-1:1,edge=v.x+side*92
  if(side<0?x>edge:x<edge)x=side<0?Math.max(x0,edge):Math.min(x0,edge)
 }
 return x
}
function heroMotion(u,dt){
 const want=u.hp>0?(u._want||0):0,frost=getTerrainScarAt(u.x)==='frost';let v=u._vx||0;u._want=0
 if(frost&&!want)v*=Math.pow(.08,dt)
 else{const a=(want?(want*v<0?1500:760):980)*dt;v+=clamp(want-v,-a,a)}
 if(!want&&Math.abs(v)<(frost?8:2))v=0
 if(v){const x0=u.x;u.x=solidStop(u,x0,clamp(x0+v*dt,22,worldW()-22));u.y=floorAt(u.x);u.moving=1;u.movedThisTurn=(u.movedThisTurn||0)+Math.abs(u.x-x0);if(u.x===x0)v=0}
 u._vx=v;u.iceSlide=frost?v:0
 const dx=u._seenX==null?0:Math.abs(u.x-u._seenX),d=dx>24?0:dx;u._seenX=u.x // (jumps and blinks are no steps)
 const ms=u._moveSmooth=clamp((u._moveSmooth||0)+((dt>0?clamp(d/dt/110,0,1):0)-(u._moveSmooth||0))*Math.min(1,dt*11),0,1)
 const p0=u._walkPhase||0,p=u._walkPhase=p0+d/(heroCycle(u)*Math.max(.45,ms))*Math.PI*2
 if(ms>.6&&!frost&&S.fx&&Math.floor(p/Math.PI-.5)!==Math.floor(p0/Math.PI-.5)&&typeof spawnSmoke==='function')spawnSmoke(u.x+u.dir*14,u.y-2,-u.dir*12,-9,3.2,'rgba(196,178,146,0.20)',.42,1.5) // a breath of dust under each step
 const lean=u.dir*(v/128*.045+(want-v)/128*.06);u._lean=(u._lean||0)+(lean-(u._lean||0))*Math.min(1,dt*9)
 // Turning round: every part has its own progress (0 = still the old way, 1 = turned). Turning back half way simply runs from there.
 startTurn(u)
 if(u._spin){u._spinT+=dt;let busy=false;for(const n in HERO_TURN){const [from,len]=HERO_TURN[n];if(u._spinT>from)u._spin[n]=Math.min(1,u._spin[n]+Math.min(dt,u._spinT-from)/len);if(u._spin[n]<1)busy=true}if(!busy)u._spin=null}
 u._rise=clamp(groundSoft(u.x)-floorAt(u.x),-7,7)
 const sl=Math.atan2(groundSoft(u.x+20,10)-groundSoft(u.x-20,10),40);u._slope=u._slope==null?sl:u._slope+(sl-u._slope)*Math.min(1,dt*10)
}
// The clock of a hero's attack motion (see WEAPON_MOVES): seconds before (-) or after (+) the shot. While he aims he already stands half drawn.
function heroAct(u,dt){
 const mine=u===actor(),fresh=u.kick>(u._kick0||0)+.3;u._kick0=u.kick;
 const aiming=mine&&S.fx&&u.hp>0&&(B.state==='ready'&&(B.charge||B.drag||B.aiIntent)||B.state==='cinema');
 u._hold=clamp((u._hold||0)+(aiming?dt*4.5:-dt*3.2),0,1);const held=-CAST_TIME+CAST_TIME*HOLD*turnEase(u._hold);
 if(mine&&B.state==='cast'){if(u._from==null)u._from=held;u._act=u._from*(1-Math.min(1,B.elapsed/CAST_TIME));u._play=true}
 else if(mine&&B.state==='cinema'&&B.elapsed>1.45+held){u._act=B.elapsed-1.45;u._play=true}
 else if(fresh&&!u._play)u._play=true // (moves without a wind-up of their own: the motion then starts here and winds up quickly)
 else if(u._play){u._act+=u._act<0?Math.min(dt*2,dt-u._act):dt;u._hold=0;if(u._act>=MOVE_END)u._play=false}
 else u._act=held
 if(B.state!=='cast')u._from=null
}
// How a hero is drawn while moving: soft ground height, lean, turn, and the ground under each foot
function heroPose(a,slope){
 startTurn(a); // he may have turned since the last step: never show him flipped for one frame
 const y=a.y+(a._rise||0),k=heroUnit(a),tan=Math.tan(slope)
 return {act:a._act??null,lean:a._lean||0,spin:a._spin||null,ground:f=>{const w=a.dir*f*k;return (groundSoft(a.x+w,5)-y-tan*w)/k}}
}
// Effects keep the same look on every screen: chances and slow-downs are given per 1/60 s and follow the real time that has passed
let fxTicks=1
const perTick=q=>rand()<q*fxTicks,slowBy=q=>Math.pow(q,fxTicks)
function step(dt){ if(B.hitstop>0){fxTicks=0;B.hitstop=Math.max(0,B.hitstop-dt);B.shake*=Math.pow(.92,dt*60);return}
 fxTicks=dt*60
 for(let u of B.units){
  if(u.immune>0)cleanseUnit(u)
  if(u._arrive>0)runArrive(u,dt);if(u._ult)u.rage=0 // an ultimate pays with rage and earns none, whatever it hits or kills
  u.hit=Math.max(0,u.hit-dt*3);u.hitPose=Math.max(0,(u.hitPose||0)-dt);if(u._bossAnimT>0){u._bossAnimT+=dt;if(u._bossAnimT>=(u._bossAnimDur||1.0)){u._bossAnimT=0}}u.hitFlash=Math.max(0,(u.hitFlash||0)-dt);u.kick=Math.max(0,u.kick-dt*3);u.moving=Math.max(0,u.moving-dt*4.2);if(u.type===undefined){heroMotion(u,dt);heroAct(u,dt)}else{u._moveSmooth=(u._moveSmooth||0)+((u.moving||0)-(u._moveSmooth||0))*Math.min(1,dt*8.5);u._walkPhase=(u._walkPhase||0)+dt*11.4*(u._moveSmooth||0)}u.vibe=Math.max(0,(u.vibe||0)-dt);if(u._slide)u._slide=Math.abs(u._slide)<.5?0:u._slide*Math.exp(-dt*11);u.lavaCd=Math.max(0,(u.lavaCd||0)-dt)
  const _uFly=typeof ENEMY_3STATE!=='undefined'&&ENEMY_3STATE[u.type]?.flying
  if(_uFly&&u.hp>0){
   if(u._flyTargetX!=null){
    const _hY=ENEMY_3STATE[u.type].hoverY||118
    if(u._flyWorldY==null)u._flyWorldY=u.y-_hY-(u.flyAlt||0)
    let dx=u._flyTargetX-u.x
    let vx=u.type===51?(u._flyVx||0)+(clamp(dx*2.1,-170,170)-(u._flyVx||0))*Math.min(1,dt*3.2):clamp(dx*3.4,-310,310) // the totem glides off and settles gently
    u.x=clamp(u.x+vx*dt,140,worldW()-140)
    u._flyVx=u.type===51?vx:(u._flyVx||0)+(vx-(u._flyVx||0))*Math.min(1,dt*10)
    const tgtY=floorAt(u._flyTargetX)-_hY-(u._flyTargetAlt!=null?u._flyTargetAlt:(u.flyAlt||0))
    u._flyWorldY+=(tgtY-u._flyWorldY)*Math.min(1,dt*4.0)
    u.y=floorAt(u.x)
    u.flyAlt=clamp((u.y-_hY)-u._flyWorldY,-20,160)
    if(Math.abs(dx)<4&&Math.abs(tgtY-u._flyWorldY)<3){u.x=u._flyTargetX;u.y=floorAt(u.x);u._flyTargetX=null;u._flyTargetAlt=null;u._flyWorldY=null;u._flyVx=0}
    else if(rand()<dt*12&&typeof spawnSparks==='function'){spawnSparks(u.x,u._flyWorldY-24,ENEMY_3STATE[u.type].glowCol||'#b6ff54',1,45)}
   }else{u._flyVx=(u._flyVx||0)*Math.pow(0.06,dt);u._flyWorldY=null}
   if(u._flyTargetAlt!=null&&u._flyTargetX==null){
    let da=u._flyTargetAlt-(u.flyAlt||0)
    u.flyAlt=(u.flyAlt||0)+da*Math.min(1,dt*2.8)
    if(Math.abs(da)<1){u.flyAlt=u._flyTargetAlt;u._flyTargetAlt=null}
   }
  }
  if(!_uFly&&u._walkTargetX!=null&&u.hp>0&&B.state!=='b1act'){
   let wdx=u._walkTargetX-u.x
   if(Math.abs(wdx)<4){u.x=u._walkTargetX;u._walkTargetX=null}
   else{u.x=clamp(u.x+Math.sign(wdx)*Math.min(Math.abs(wdx),145*dt),40,worldW()-40);u.moving=1}
  }
  if(!(_uFly&&B.state==='b1act'&&B.b1Act&&B.b1Act.u===u))u.y+=clamp(floorAt(u.x)-u.y,-dt*400,dt*400)
  if(u.hp>0&&!_uFly&&u.lavaCd<=0&&B.fluid&&B.fluid.type==='lava'){
   let ci=clamp(Math.round(u.x/B.fluid.DX),0,B.fluid.N-1)
   let lDepth=B.fluid.d[ci],lHeat=B.fluid.heat[ci]
   if(lDepth>4&&lHeat>0.18){
    let lDmg=Math.max(4,Math.round((8+Math.floor((B.lvl||1)*0.45))*lHeat))
    let bDot=Math.max(4,Math.round((5+Math.floor((B.lvl||1)*0.22))*lHeat))
    damage(u,lDmg,null)
    u.poison=Math.max(u.poison||0,2);u.scorch=1;u.dot=Math.max(u.dot||0,bDot);u.lavaCd=1.35
    if(typeof spawnSparks==='function')spawnSparks(u.x,u.y-10,'#ff7a24',8,150)
    if(typeof spawnSmoke==='function')spawnSmoke(u.x,u.y-8,(rand()-.5)*25,-36-rand()*24,14,'rgba(255,112,38,0.42)',0.68,1.6)
    label(u,'🔥 Lava Burn!','#ff8636')
   }
  }
 }
 B.elapsed+=dt;B.shake=(B.shake||0)*slowBy(.86);stepDrop2(dt)
 if(B.big)bigTick(dt)
 if(typeof stepBiome2Fx==='function')stepBiome2Fx(dt)
 if(typeof stepBiomeFluid==='function')stepBiomeFluid(dt)
 for(let a of B.fx){a.x+=a.vx*dt;a.y+=a.vy*dt;if(!a.msg&&!a.ring&&!a.boom&&!a.film)a.vy+=dt*420;a.life-=dt}
 B.fx=B.fx.filter(a=>a.life>0);popsStep(dt);lootStep(dt)
 let u=actor()
 if(B.state==='wait')waitHurry(u)
 if(B.state==='ready'){
 B.time-=dt
 if(u.npc&&u.type===DUMMY){u.at=1e12;return newTurn()}
 if(u.npc){if(!bigTurn(u)){if(!B.aiIntent&&B.elapsed>.34)planAiIntent(u);if(B.aiIntent)B.aiIntent.t+=dt;if(B.elapsed>.95)ai()}}
 else if(u.kit)rivalStep(u,dt)
 else{
 let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)
 let onFrost=getTerrainScarAt(u.x)==='frost'
 // wading through goo is slow, and costs as little per second as it covers ground, so escaping is not punished twice
 let ws=passiveRank(u,8),mvCost=14*(1-ws*.10)*(typeof isInSapZone==='function'&&isInSapZone(u.x)?.48:1)
 if(dx&&u.snared>0){if(!u._snareMsgT){u._snareMsgT=0.8;label(u,u._snareKind==='web'?'🕸️ Webbed!':'🌿 Snared!',u._snareKind==='web'?'#dff8ff':'#7dff7a')}}else if(dx&&u.sp>costSkill(B.chosen)+dt*mvCost){
  let spd=(onFrost?168:128)*(typeof isInSapZone==='function'&&isInSapZone(u.x)?0.48:1)*(u.slimed>0?0.62:1)*(u.frozen>0?.5:1)
  u._want=dx*spd;u.sp=Math.max(0,u.sp-dt*mvCost);u.spSpentTurn=(u.spSpentTurn||0)+dt*mvCost;u.dir=dx;u.moving=1;B.walked=true;if(B.fluid&&B.fluid.type==='water'&&rand()<dt*8&&typeof splashFluid==='function')splashFluid(u.x,22,0.22)
  if(onFrost&&perTick(.25)&&typeof spawnSparks==='function')spawnSparks(u.x,u.y-4,'#b8f8ff',2,95)
  if(ws>0&&u.movedThisTurn>20)u.windstride=1+ws*.05
 }
 if(keys.arrowup||keys.arrowdown){B.keytime=(B.keytime||0)+dt;if(B.keytime>.027){u.angle=clamp(u.angle+(keys.arrowup?1:-1),5,85);B.keytime=0}}
 if(u._snareMsgT>0)u._snareMsgT=Math.max(0,u._snareMsgT-dt)
 if(B.charge&&u.moonDust>0){u.angle=clamp(u.angle+Math.sin(B.elapsed*9.5)*dt*10,5,85)}
 if(B.charge){u.power=clamp(u.power+dt*52,10,100);if(u.power>=100)launch()}
 if(B.time<=0){B.charge=false;B.drag=null;B.chosen=-1;B.elapsed=0;B.waitHold=0.62;B.state='wait';B.watch=u.x;label(u,"Time's Up!",'#ffb86b');toast('Turn skipped · Time expired');controls();return}
 }
 updateUI()
 }else if(B.state==='b1act'){if(typeof stepBiome1Act==='function')stepBiome1Act(dt)}else if(B.state==='magic'){magicStep7(dt)}else if(B.state==='cast'){if(B.elapsed>(u.type===undefined?CAST_TIME:u._castDelay||.24)){u.kick=1;B.state='flight';B.elapsed=0;let [x,y]=origin(u);burst(x,y,B.shots[0]?.col||B.shots[0]?.b5&&B.shots[0].tail||'#ffee9f',11)}}else if(B.state==='cinema'){if(B.elapsed>1.45){B.state='flight';u.kick=1}}
 else if(B.state==='flight'){
 for(let p of B.shots){
 p.age+=dt;if(p.age<0)continue
 p.trailT=(p.trailT??1)+dt*60;if(p.trailT>.9){p.trailT=p.trailT>2?0:p.trailT-1;p.trail.push([p.x,p.y])}while(p.trail.length>Math.max(7,Math.min(15,15/fxTicks)))p.trail.shift()
 if(typeof stepProjectileFxDrop2==='function')stepProjectileFxDrop2(p,dt)
 for(let j=0;j<6&&!p.dead;j++){
 let h=dt/6;if(!p.ignoreWind)p.vx+=B.wind*h;p.vy+=(p.homing===2?55:p.homing===1?260:p.lowGrav?180:520)*h
 if(p.homing===2&&p.age>.04){let f=enemies(u).sort((a,b)=>distToUnitBody(a,p.x,p.y)-distToUnitBody(b,p.x,p.y))[0];if(f){let [fcx,fcy]=typeof unitCenter==='function'?unitCenter(f):[f.x,f.y-f.size*125];let tx=fcx-p.x,ty=fcy-p.y,d=Math.hypot(tx,ty)||1,curSpd=Math.hypot(p.vx,p.vy)||1,desSpd=clamp(curSpd+320*h,940,1140),curAng=Math.atan2(p.vy,p.vx),desAng=Math.atan2(ty,tx),da=Math.atan2(Math.sin(desAng-curAng),Math.cos(desAng-curAng)),maxTurn=(p.age<.16?6.8:12.5)*h,nAng=curAng+clamp(da,-maxTurn,maxTurn);p.vx=Math.cos(nAng)*desSpd;p.vy=Math.sin(nAng)*desSpd}}
 else if(p.homing===1&&p.age>.08){let f=enemies(u).sort((a,b)=>distToUnitBody(a,p.x,p.y)-distToUnitBody(b,p.x,p.y))[0];if(f){let [fcx,fcy]=typeof unitCenter==='function'?unitCenter(f):[f.x,f.y-f.size*125];let tx=fcx-p.x,ty=fcy-p.y,d=Math.hypot(tx,ty)||1,curSpd=Math.hypot(p.vx,p.vy)||1,dot=(p.vx*tx+p.vy*ty)/(curSpd*d);if(dot>0.20){let steer=2.4;p.vx+=(tx/d*curSpd-p.vx)*h*steer;p.vy+=(ty/d*curSpd-p.vy)*h*steer}}}
 if(p.b1Split&&!p.split&&p.vy>-105&&p.age>.15){p.split=true;burst(p.x,p.y,p.b4||p.b5?p.tail:'#ffc85c',14);for(let c=0;c<3;c++){B.shots.push({...p,b1Split:false,split:true,vx:p.vx+(c-1)*105,vy:p.vy-42,power:p.power*.58,rad:72,b1Scale:46,trail:[]})}p.dead=true;break}
 if(p.clusterSplit&&!p.split&&p.vy>-135&&p.age>.13){p.split=true;if(typeof onClusterSplitDrop2==='function')onClusterSplitDrop2(p);let cnt=Math.min(5,3+Math.floor((p.rank||1)/2));for(let c=0;c<cnt;c++){B.shots.push({...p,clusterSplit:false,split:true,vx:p.vx+(c-(cnt-1)/2)*125,vy:p.vy-55,power:p.power*(cnt>4?.39:cnt>3?.43:.48),rad:84,trail:[]})};p.dead=true;break}
 if(p.homing)flyerDodge(u,p)
 p.x+=p.vx*h;p.y+=p.vy*h
 let hitObj=p.selfUp&&p.vy<0?null:enemies(u).find(v=>v!==p.dodged&&checkUnitHit(v,p.x,p.y))||null;let contact=!!hitObj||minionInWay(u,p)
 if(contact||p.y>=floorAt(p.x)||p.x<0||p.x>worldW()||p.age>6){
 if(!contact&&p.dewSkip&&!p.bounced&&p.y>=floorAt(p.x)&&p.x>12&&p.x<worldW()-12){p.bounced=true;p.vy=-Math.max(210,Math.abs(p.vy)*0.68);p.vx*=0.88;p.y=floorAt(p.x)-8;burst(p.x,p.y,'#7ceeff',14);B.fx.push({ring:56,life:0.32,max:0.32,x:p.x,y:p.y,col:'#7ceeff',vx:0,vy:0});label({x:p.x,y:p.y,size:0.35},'💧 Skip!','#7ceeff');continue}
 if(!contact&&!u.npc&&!p.cardBounce&&p.y>=floorAt(p.x)&&p.x>12&&p.x<worldW()-12&&pathCard('bounce')){p.cardBounce=true;p.vy=-Math.max(230,Math.abs(p.vy)*.66);p.vx*=.9;p.y=floorAt(p.x)-8;spawnSparks(p.x,p.y,'#ffc04a',12,220);chime('tick');continue}
 if(!contact&&!p.bounced&&(p.k===8||p.k===5)){p.bounced=true;p.vy=-Math.abs(p.vy)*.64;if(p.k===5||p.x<0||p.x>worldW())p.vx*=-.74;p.x=clamp(p.x,3,worldW()-3);p.y=Math.min(p.y,floorAt(p.x)-6);continue}
 // Idea 3a: Shallow-angle projectiles skim/ricochet once off frozen terrain!
 if(!contact&&!p.frostSkimmed&&p.x>20&&p.x<worldW()-20&&p.y>=floorAt(p.x)&&getTerrainScarAt(p.x)==='frost'&&Math.abs(p.vx)>220&&Math.abs(p.vy)<Math.abs(p.vx)*0.85){
  p.frostSkimmed=true;p.vy=-Math.max(150,Math.abs(p.vy)*0.72);p.vx*=0.92;p.y=floorAt(p.x)-8
  if(typeof spawnSparks==='function')spawnSparks(p.x,p.y,'#b8f8ff',12,260)
  B.fx.push({ring:48,life:0.30,max:0.30,x:p.x,y:p.y,col:'#9ef6ff',vx:0,vy:0})
  label({x:p.x,y:p.y,size:0.35},'❄ Skim!','#a8f6ff');chime('ice');continue
 }
 p.hitUnit=hitObj
 p.dead=true;if(p.x>=0&&p.x<=worldW())blast(p)
 }
 }
 }
 B.shots=B.shots.filter(p=>!p.dead)
 if(!B.shots.length){B.state='wait';B.elapsed=0}
 }else if(B.state==='wait'&&B.elapsed>(B.waitHold||.48)&&!(B.vortexes&&B.vortexes.some(v=>v.kind==='gravity'&&v.life>0.08))){
 if(!B.minionsDone){
  B.minionsDone=true
  let mHold=runMinionsFor(u)||0
  if(mHold>0){B.waitHold=B.elapsed+mHold;return}
 }
 u.at+=(!u.npc&&pathCard('swift')?.7:1)*turnDelay(u,u._stuck?0:u.spSpentTurn||0,B.chosen) // a turn begun stuck never pushes the next one further back
 if(typeof onBiomeTurnEnd==='function')onBiomeTurnEnd(u)
 if(human(u)){B.turns++;streakTurn(u)}
 if(!checkEnd())newTurn()
 }
}

function endTrial(){duoOff();if(S.trial>=0){S.eq[0]=S.old;S.trial=S.old=-1}}
function end(win){
 if(typeof document!=='undefined'&&document.body)document.body.classList.remove('ult-cinema')
 B.state='end';endTrial();$('toast').textContent='';let local=mode===4,fresh=!mode&&stage===S.clears
 const hadBoss=B.units.some(u=>u.npc&&u.boss)
 let stars=win?mode?1+(B.units[0].hp>B.units[0].max*.6)+(B.turns<=5):1:0,first=!mode&&win&&stageFirst(stage),xp=!mode||mode===7?win?stageXp(stage,first):Math.round((60+stage*7.5)*.15):Math.round((win?60+stage*7.5:8)*ARENA_XP),g=goldPay(win?160+stage*5:20),o=0,token=win&&mode?2:0,frag=win&&(mode===5||mode===6||hadBoss)?(mode===6?3:1):0
 G.querySelector('.path-badge')?.remove();B.goalsWon=B.riskWon=null
 B.firstWin=first;B.victoryMats={};B.victoryBp=null;B.victoryArrows=null
 B.fateAllowed=!!(win&&!local&&mode);B.starWheel=null // on the map the stars decide, see starPrizes
 if(!local){
  missions();if(B.dealt>0)questDid('damage',Math.round(B.dealt));S.g+=g;S.a+=token
  if(win){
   const _hb=(typeof getHarvestBonus==='function'?getHarvestBonus():0)+(B.clover?3:0)
   const _foes=B.units.filter(u=>u.npc&&!u._ally)
   // 1. Per-enemy anatomy & size-scaled drops (NO free material flood!)
   for(const foe of _foes){
    const rolls=rollMonsterDrops(foe.type,!!foe.boss,_hb),find=bookKill(foe.type,rolls,_hb)
    if(find){rolls.push({id:find,qty:1});setTimeout(()=>toast('Rare find: '+MAT_BY_ID[find].name+'!'),900)}
    for(const r of rolls){
     addMat(r.id,r.qty)
     B.victoryMats[r.id]=(B.victoryMats[r.id]||0)+r.qty
    }
   }
   // 2. Win-to-Keep battlefield prop harvest loot
   for(const pid in (B.propLoot||{})){
    const q=B.propLoot[pid]
    if(q>0){addMat(pid,q);B.victoryMats[pid]=(B.victoryMats[pid]||0)+q}
   }
   // 3. Upgrade stone catalyst drop (scales with stage/boss)
   const stoneId=stoneAt(mode?Math.min(stage,S.clears):stage),stoneQty=(hadBoss?2:1)*(stoneId==='whetstone'&&stage>=13?2:1)
   addMat(stoneId,stoneQty);B.victoryMats[stoneId]=(B.victoryMats[stoneId]||0)+stoneQty
   if(frag>0){addMat('boss_shard',frag);B.victoryMats.boss_shard=(B.victoryMats.boss_shard||0)+frag}
   // 4. Elite/Boss bonus drops (Forge Totems, Ward Scrolls, Belt Clasps) + Arrow bundles
   const _elite=mode===7||!mode&&[5,9].includes(stage%13)
   if(typeof rollEliteBonusDrops==='function'){
    for(const bDrop of rollEliteBonusDrops(hadBoss,_elite,stage)){
     addMat(bDrop.id,bDrop.qty)
     B.victoryMats[bDrop.id]=(B.victoryMats[bDrop.id]||0)+bDrop.qty
    }
   }
   if(typeof rollBattleArrowDrops==='function'){
    const aDrop=rollBattleArrowDrops(_foes)
    if(aDrop){addArrows(aDrop.id,aDrop.qty);B.victoryArrows=aDrop}
   }
   // 5. Blueprints: always from bosses, often from elite stages, sometimes from other wins
   if(rand()<(hadBoss?1:_elite?.6:.2)){B.victoryBp=rollBlueprintDrop(Math.min(4,1+Math.floor(stage/25)));if(B.victoryBp)unlockBlueprint(B.victoryBp,true)}
   if(mode===7&&!S.paths[world]){B.gems=8;S.paths[world]=1;S.d+=8;toast('Storm trail · +8 gems')}
   S.daily++;S.weekly++;questDid('win');if(hadBoss)questDid('boss')
   if(!mode){B.goalsWon=goalsEarn(stage);stars=goalCount(B.goalsWon.all);if(B.goalsWon.now===7)questDid('star');if(fresh)S.clears++;B.riskWon=forkEnd(stage,first);starPrizes(stage,stars)}
  }
  gainXp(xp)
  if(win&&(mode===5||mode===6||hadBoss)&&rand()<.08){S.crests=(S.crests||0)+1;toast('Rare drop: Chrysalis Crest!')}
  finalizeBattleDurability()
 }
 save();sound(win?380:260,.85,win?1350:90,.09)
 let text=local?(alive()[0]?.name||'—')+' '+'wins':win?'Victory!':'Defeat'
 results({local,win,text,stars,xp,g,o,token,frag})
}
// The bar under the cards follows when a card taught something
function fateXpShow(n){
 const strip=M.querySelector('.vs-xp-strip');if(!strip)return
 strip.querySelector('.vsx-lv').textContent='LV. '+S.lv;strip.querySelector('.v-xp-bar i').style.setProperty('--xp-w',clamp(100*S.xp/Math.max(1,need()),0,100).toFixed(1)+'%')
 strip.querySelector('.vsx-track small').textContent=`${S.xp} / ${need()} XP`;strip.querySelector('.vsx-gain').textContent+=`, card +${n} XP`
}
function loot(j){
 if(!$('loot')||B.gotLoot||!B.fateDeck)return
 B.gotLoot=true;if(!mode)(S.fateClaimed??={})[stage]=1
 const card=B.fateDeck[j]||B.fateDeck[0]
 if(card.type===0)S.g+=card.amt
 else if(card.type===1)S.d+=card.amt
 else if(card.type===2)addMat('ironwood_ore',card.amt)
 else if(card.type===3){if(card.id!==undefined)grantItem(card.id);else S.d+=card.amt}
 else if(card.type===4&&card.bpId&&typeof unlockBlueprint==='function'){unlockBlueprint(card.bpId)}
 else if(card.type===5){
  if(card.mats){for(const mid in card.mats)addMat(mid,card.mats[mid])}
  else if(card.matId){addMat(card.matId,card.amt||1)}
 }
 else if(card.type===7){gainXp(card.amt);fateXpShow(card.amt)}
 else if(card.type===8)S.sp+=card.amt
 else if(card.type===6&&card.arrowId&&typeof addArrows==='function'){addArrows(card.arrowId,card.amt||6)}
 save()
 sound(580,.55,1560,.08)
 const fillFace=(idx,c,isPick)=>{
  const el=$('fateFront'+idx);if(!el)return
  el.classList.add('rarity-'+c.rarity)
  el.innerHTML=`<em class="fc-tag">${c.tag}</em><span class="fc-art">${c.icon}</span><strong class="fc-name">${c.title}</strong>`
 }
 fillFace(j,card,true)
 const chosenEl=$('fateCard'+j)
 if(chosenEl)chosenEl.classList.add('flipped','picked')
 const lbl=$('fatePrompt')
 if(lbl){lbl.classList.add('done')}
 // Dramatically reveal the remaining 3 unchosen Fate Cards slightly dimmed
 setTimeout(()=>{
  if(!B||!B.fateDeck)return
  B.fateDeck.forEach((c,idx)=>{
   if(idx===j)return
   fillFace(idx,c,false)
   const el=$('fateCard'+idx)
   if(el)el.classList.add('flipped','missed')
  })
 },440)
}
function oval(x,y,w,h,c){ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,7);ctx.fillStyle=c;ctx.fill()}
function rect(x,y,w,h,c,r=5){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=c;ctx.fill()}
function textAt(s,x,y,n=20,col='#fff9d4'){
 ctx.font='bold '+n+'px round,Tahoma,sans-serif';ctx.textAlign='center';ctx.lineJoin='round';ctx.strokeStyle='#280e1eee';ctx.lineWidth=4;ctx.strokeText(s,x,y);ctx.fillStyle=col;ctx.fillText(s,x,y)
}
const land=document.createElement('canvas');land.width=1920;land.height=1440
let _inTerrainCombo=false
const BIOME_TERRAIN_PROPS=[
 {name:'Glade',carveMult:1.0,burnBonus:0,soilRim:'rgba(34,20,11,',clodCol:'#64422a',clodHi:'#8c6242'},
 {name:'Frostbell',carveMult:1.22,burnBonus:-1,slush:true,soilRim:'rgba(36,58,82,',clodCol:'#9ec6e4',clodHi:'#dff4ff'},
 {name:'Ember',carveMult:0.92,burnBonus:1,soilRim:'rgba(52,18,12,',clodCol:'#6c3020',clodHi:'#a84e30'}
]
function biomeTerrain(){return BIOME_TERRAIN_PROPS[(world||0)%BIOME_TERRAIN_PROPS.length]||BIOME_TERRAIN_PROPS[0]}
function groundSlopeAt(x){
 if(!B||!B.h)return 0
 let y1=floorAt(clamp(x-12,0,worldW()-1)),y2=floorAt(clamp(x+12,0,worldW()-1))
 return Math.atan2(y2-y1,24)
}
function spawnDebris(x,y,count=10,power=1){
 if(!B||!S.fx)return
 if(!B.debris)B.debris=[]
 let bp=biomeTerrain()
 for(let k=0;k<count;k++){
  let ang=-Math.PI*(0.15+rand()*0.70)
  let spd=(95+rand()*215)*power
  B.debris.push({
   x:clamp(x+(rand()-.5)*46,16,worldW()-16),
   y:y-4-rand()*10,
   vx:Math.cos(ang)*spd*(rand()<0.5?-1:1),
   vy:Math.sin(ang)*spd-45,
   rot:rand()*Math.PI*2,
   vrot:(rand()-.5)*14,
   size:2.4+rand()*3.2,
   col:k%3===0?bp.clodHi:bp.clodCol,
   bounced:false,
   settled:false,
   life:1.8+rand()*1.3,
   maxLife:2.6
  })
 }
 if(B.debris.length>85)B.debris.splice(0,B.debris.length-85)
}
function getTerrainScarAt(x){
 if(!B||!B.scars||!B.scars.length)return null
 let best=null,bestScore=0
 for(let sc of B.scars){
  if(sc.turns<=0.2)continue
  let d=Math.abs(sc.x-x)
  if(d<sc.rad*0.88){
   let score=(1-d/(sc.rad*0.88))*sc.strength
   if(score>bestScore){bestScore=score;best=sc.kind}
  }
 }
 return best
}
function isInCrater(x){
 if(!B||!B.h)return false
 let c=floorAt(x),l=floorAt(clamp(x-58,10,worldW()-10)),r=floorAt(clamp(x+58,10,worldW()-10))
 return c>(l+r)*0.5+16
}
function addTerrainScar(x,rad,kind='char',strength=0.9,turns=5){
 if(!B)return
 if(!B.scars)B.scars=[]
 let gy=floorAt(x)
 if(!_inTerrainCombo){
  _inTerrainCombo=true
  try{
   let u=actor(),foes=u?enemies(u):[]
   let atk=u?(typeof effectiveAtk==='function'?effectiveAtk(u):u.atk||40):40
   // D. Burning an already-burned spot erodes & damages the weakened terrain!
   if(kind==='burn'){
    let burnedBefore=B.scars.find(s=>s.kind==='burn'&&s.turns>0.5&&Math.abs(s.x-x)<(rad+s.rad)*0.55)
    if(burnedBefore&&!B.immovable){
     deformTerrain(x,Math.max(54,rad*0.72),20,null)
     if(typeof spawnSparks==='function')spawnSparks(x,gy-12,'#ff8c2e',16,280)
     if(typeof spawnSmoke==='function')spawnSmoke(x,gy-10,(rand()-.5)*40,-45-rand()*30,16,'rgba(44,24,16,0.58)',0.85,2.0)
    }
   }
   // Idea 1: Elemental Surface Combos!
   let frostHit=(kind==='burn'||kind==='shock')?B.scars.find(s=>s.kind==='frost'&&s.turns>0.4&&Math.abs(s.x-x)<(rad+s.rad)*0.68):null
   let burnHit=(kind==='frost'||kind==='venom')?B.scars.find(s=>s.kind==='burn'&&s.turns>0.4&&Math.abs(s.x-x)<(rad+s.rad)*0.68):null
   let venomHit=(kind==='burn')?B.scars.find(s=>s.kind==='venom'&&s.turns>0.4&&Math.abs(s.x-x)<(rad+s.rad)*0.68):null
   let shockHit=(kind==='frost')?B.scars.find(s=>s.kind==='shock'&&s.turns>0.4&&Math.abs(s.x-x)<(rad+s.rad)*0.68):null
   if((kind==='burn'&&frostHit)||(kind==='frost'&&burnHit)){
    let targetSc=frostHit||burnHit;targetSc.turns=0
    if(typeof spawnSmoke==='function')for(let k=0;k<7;k++)spawnSmoke(x+(rand()-.5)*90,gy-14-rand()*24,(rand()-.5)*65,-58-rand()*52,18+rand()*10,'rgba(220,246,255,0.58)',0.95,2.2)
    if(typeof spawnSparks==='function')spawnSparks(x,gy-18,'#b8f6ff',20,380)
    B.fx.push({ring:145,life:0.48,max:0.48,x,y:gy-18,col:'#c4f8ff',vx:0,vy:0})
    B.shake=Math.max(B.shake||0,8);chime('shatter');triggerHitstop(46)
    for(let f of foes)if(f.hp>0&&Math.abs(f.x-x)<=145){damage(f,Math.max(6,Math.round(atk*0.42)),u);label(f,'♨ Thermal Shatter!','#b8f6ff')}
   }else if((kind==='burn'&&venomHit)||(kind==='venom'&&burnHit)){
    let targetSc=venomHit||burnHit;targetSc.turns=0
    if(!B.immovable)deformTerrain(x,64,18,null)
    if(typeof spawnSmoke==='function')for(let k=0;k<7;k++)spawnSmoke(x+(rand()-.5)*95,gy-14-rand()*28,(rand()-.5)*70,-62-rand()*55,18+rand()*12,k%2?'rgba(98,238,118,0.52)':'rgba(255,126,38,0.54)',0.92,2.2)
    if(typeof spawnSparks==='function')spawnSparks(x,gy-20,'#9cff6e',24,420)
    B.fx.push({ring:160,life:0.50,max:0.50,x,y:gy-18,col:'#8eff66',vx:0,vy:0})
    B.shake=Math.max(B.shake||0,10);chime('toxic');triggerHitstop(48)
    for(let f of foes)if(f.hp>0&&Math.abs(f.x-x)<=160){damage(f,Math.max(8,Math.round(atk*0.48)),u);label(f,'☣ Toxic Flash!','#9eff6e')}
   }else if((kind==='shock'&&frostHit)||(kind==='frost'&&shockHit)){
    let targetSc=frostHit||shockHit;targetSc.turns*=0.4
    B.fx.push({ring:190,life:0.50,max:0.50,x,y:gy-20,col:'#7cf5ff',vx:0,vy:0})
    if(typeof spawnSparks==='function')spawnSparks(x,gy-22,'#8ef8ff',24,460)
    B.shake=Math.max(B.shake||0,7);chime('superconduct');triggerHitstop(44)
    for(let f of foes)if(f.hp>0&&Math.abs(f.x-x)<=240){
     damage(f,Math.max(6,Math.round(atk*0.38)),u);f.at+=20
     if(B.bolts)B.bolts.push({x1:x,y1:gy-20,x2:f.x,y2:f.y-54,col:'#7cf5ff',life:0.52,max:0.52})
     label(f,'⚡ Superconduct!','#7cf5ff')
    }
   }
  }finally{_inTerrainCombo=false}
 }
 if(kind==='bloom'){
  for(let s of B.scars)if(Math.abs(s.x-x)<rad*1.1&&s.kind!=='bloom')s.strength*=0.45
 }
 if(B.fluid){
  const F=B.fluid
  let i0=clamp(Math.floor((x-rad*1.25)/F.DX),0,F.N-1)
  let i1=clamp(Math.ceil((x+rad*1.25)/F.DX),0,F.N-1)
  let hasFluid=false
  for(let i=i0;i<=i1;i++){if(F.d[i]>1.0){hasFluid=true;break}}
  if(hasFluid){
   if(F.type==='water'&&(kind==='burn'||kind==='char')){
    F.evapZones.push({kind:'evap',x,rad:Math.max(85,rad*1.35),power:16+strength*14,life:2.8})
    if(typeof spawnSmoke==='function'){
     for(let k=0;k<9;k++)spawnSmoke(x+(rand()-.5)*rad*1.3,gy-12,(rand()-.5)*44,-48-rand()*44,16+rand()*12,'rgba(236,250,255,0.58)',1.0,2.3)
    }
    if(typeof spawnSparks==='function')spawnSparks(x,gy-8,'#e4fbff',10,155)
    if(typeof toast==='function')toast('💨 Fire boils & evaporates the water!')
   }else if(F.type==='lava'&&kind==='frost'){
    let hotCount=0
    for(let i=i0;i<=i1;i++){
     if(F.d[i]>1.0&&F.heat[i]>0.05){
      hotCount++
      F.heat[i]=Math.max(0,F.heat[i]-clamp(0.38+strength*0.24,0.36,0.62))
     }
    }
    if(hotCount>0){
     F.evapZones.push({kind:'cool',x,rad:Math.max(85,rad*1.35),power:0.22+strength*0.14,life:2.2})
     if(typeof spawnSmoke==='function'){
      for(let k=0;k<8;k++)spawnSmoke(x+(rand()-.5)*rad*1.3,gy-12,(rand()-.5)*44,-46-rand()*44,15+rand()*12,'rgba(226,242,255,0.54)',0.95,2.2)
     }
     if(typeof spawnSparks==='function')spawnSparks(x,gy-8,'#b8f4ff',10,165)
     let avgH=0,cN=0
     for(let i=i0;i<=i1;i++){if(F.d[i]>1.0){avgH+=F.heat[i];cN++}}
     if(typeof toast==='function'){
      if(cN>0&&avgH/cN<=0.18)toast('❄ Lava solidified into obsidian!')
      else toast('💨 Ice cools the lava!')
     }
    }
   }
  }
 }
 let bp=biomeTerrain()
 if(kind==='burn'){
  turns=Math.max(2,turns+(bp.burnBonus||0))
  if(bp.slush&&typeof spawnSmoke==='function'){
   for(let k=0;k<5;k++)spawnSmoke(x+(rand()-.5)*rad,gy-10,(rand()-.5)*45,-40-rand()*40,14+rand()*10,'rgba(222,244,255,0.48)',0.92,2.1)
  }
 }
 B.scars.push({x:clamp(x,10,worldW()-10),rad:Math.max(24,rad),kind,strength:clamp(strength,0.15,1.2),turns,maxTurns:turns,seed:rand()*10})
 if(B.scars.length>14)B.scars.shift()
 let pad=Math.ceil(rad*1.45)+8
 B.dirty=true
 B.lo=Math.max(0,Math.min(B.lo??worldW(),Math.floor(x-pad)))
 B.hi=Math.min(worldW(),Math.max(B.hi??0,Math.ceil(x+pad)))
}
function smoothTerrainBand(lo,hi,passes=28){
 if(!B||!B.h)return
 let smLo=Math.max(1,lo-24),smHi=Math.min(worldW()-2,hi+24)
 // Step 1: Gentle slope cap FIRST (prevents steep cliffs without leaving straight V-ramps!)
 let maxSlope=0.82
 for(let j=smLo;j<=smHi;j++){
  let d=B.h[j]-B.h[j-1]
  if(d>maxSlope)B.h[j]=B.h[j-1]+maxSlope
  else if(d<-maxSlope)B.h[j]=B.h[j-1]-maxSlope
 }
 for(let j=smHi;j>=smLo;j--){
  let d=B.h[j]-B.h[j+1]
  if(d>maxSlope)B.h[j]=B.h[j+1]+maxSlope
  else if(d<-maxSlope)B.h[j]=B.h[j+1]-maxSlope
 }
 // Step 2: Wide multi-pass Gaussian rounding AFTER slope cap guarantees soft, round curved bowls (zero sharp V-edges!)
 let nPasses=Math.max(28,passes)
 for(let pass=0;pass<nPasses;pass++){
  let prev=B.h[smLo-1]
  for(let j=smLo;j<=smHi;j++){
   let cur=B.h[j],next=B.h[j+1]
   B.h[j]=clamp(prev*0.26+cur*0.48+next*0.26,340,860)
   prev=cur
  }
 }
}
function deformTerrain(x,w=80,depth=30,scarKind='char'){
 if(!B)return
 if(!B.immovable){
  let bp=biomeTerrain(),effDepth=depth*(bp.carveMult||1)
  let rad=Math.max(42,w*1.18),lo=Math.max(0,Math.floor(x-rad*1.25)),hi=Math.min(worldW()-1,Math.ceil(x+rad*1.25))
  for(let j=lo;j<=hi;j++){
   let u=Math.abs(j-x)/rad
   if(u<1){
    // Pure silky wide cosine bowl (no upward wave lip!)
    let bell=Math.pow(0.5*(1+Math.cos(Math.PI*u)),1.62)
    B.h[j]=clamp(B.h[j]+effDepth*bell,340,860)
   }
  }
  let smLo=Math.max(1,lo-42),smHi=Math.min(worldW()-2,hi+42)
  smoothTerrainBand(smLo,smHi,16)
  spawnDebris(x,floorAt(x),Math.min(16,Math.max(5,Math.round(effDepth*0.26))),clamp(effDepth/36,0.75,1.45))
  B.dirty=true
  B.lo=Math.max(0,Math.min(B.lo??worldW(),smLo-6))
  B.hi=Math.min(worldW(),Math.max(B.hi??0,smHi+6))
 }
 if(scarKind)addTerrainScar(x,Math.max(48,w*1.12),scarKind,0.95,6)
}
function warpGravityTerrain(x,rad=160,depth=56){
 if(!B)return
 if(!B.immovable){
  let lo=Math.max(0,Math.floor(x-rad*1.35)),hi=Math.min(worldW()-1,Math.ceil(x+rad*1.35))
  for(let j=lo;j<=hi;j++){
   let u=Math.abs(j-x)/rad
   if(u<1.25){
    // Deep smooth gravity basin with a subtle, wide outer swell (zero jagged wave peaks)
    let pull=u<0.88?Math.pow(Math.cos((u/0.88)*Math.PI*0.5),1.55):0
    let ridge=u>=0.72&&u<1.25?-0.10*Math.sin(((u-0.72)/0.53)*Math.PI):0
    B.h[j]=clamp(B.h[j]+depth*(pull+ridge),340,860)
   }
  }
  let smLo=Math.max(1,lo-48),smHi=Math.min(worldW()-2,hi+48)
  smoothTerrainBand(smLo,smHi,18)
  spawnDebris(x,floorAt(x),14,1.2)
  for(let un of B.units)if(un.hp>0)un.y=floorAt(un.x)
  B.dirty=true
  B.lo=Math.max(0,Math.min(B.lo??worldW(),smLo-8))
  B.hi=Math.min(worldW(),Math.max(B.hi??0,smHi+8))
 }
 addTerrainScar(x,rad*0.95,'void',1.05,6)
}
function stickArrow(x,y,ang,rawId,k){
 if(!B)return
 if(!B.stuckArrows)B.stuckArrows=[]
 let col=rawId===3?'#5ce4ff':rawId===1?'#ffd65c':rawId===4||rawId===0?'#6eff9a':'#e8d5a8'
 let fletch=rawId===3?'#aef8ff':rawId===1?'#ff9e38':rawId===4||rawId===0?'#36cc6e':'#e05248'
 B.stuckArrows.push({x:clamp(x,18,worldW()-18),ang,col,fletch,turns:2,twang:1.0,fade:1.0})
 if(B.stuckArrows.length>26)B.stuckArrows.shift()
 if(typeof spawnSmoke==='function')spawnSmoke(x,y-4,(rand()-.5)*28,-22-rand()*16,8,'rgba(128, 108, 74, 0.45)',0.42,1.6)
}
function terrain(){
 let c=land.getContext('2d'),bIdx=B.landIdx??clamp(B.biomeIdx??world??0,0,7),sub=B.subIdx??(stage%13),bp=biomeTerrain()
 let lh=land.height
 const _tw=worldW();if(land.width!==_tw)land.width=_tw;let lo=clamp(Math.floor(B.lo??0),0,_tw),hi=clamp(Math.ceil(B.hi??_tw),lo,_tw)
 if(hi<=lo){B.lo=B.hi=null;B.dirty=false;return}
 c.clearRect(lo,0,hi-lo,lh)
 let bArt=(typeof BIOME_LAND_ARTS!=='undefined'&&BIOME_LAND_ARTS[bIdx]?.complete&&BIOME_LAND_ARTS[bIdx]?.naturalWidth)?BIOME_LAND_ARTS[bIdx]:null
 if(!bArt&&(!artDone(BIOME_LAND_ARTS[bIdx])||!terrainArt?.naturalWidth))return
 if(!B.h0&&B.h)B.h0=B.h.slice()
 let qWear=B.quakeWear||0
 const _soilRim=['rgba(54,42,24,','rgba(26,54,44,','rgba(116,74,30,','rgba(48,54,68,','rgba(154,206,240,','rgba(92,158,162,','rgba(64,26,20,','rgba(58,36,84,'][bIdx]||'rgba(54,42,24,'
 const _pebbleRgb=['rgba(156,126,84,','rgba(88,136,112,','rgba(218,162,92,','rgba(132,142,164,','rgba(186,216,236,','rgba(182,196,178,','rgba(136,68,54,','rgba(148,118,186,'][bIdx]||'rgba(156,126,84,'

 if(bArt&&bIdx>=8)arenaGround(c,bArt,lo,hi,lh)
 else if(bArt){
  let aw=bArt.naturalWidth,ah=bArt.naturalHeight
  let shift=(sub*197)%aw,flip=(sub%2===1)

  // Cache an organically feathered surface cap per biome using a separate maskCanvas
  // applied in a SINGLE destination-in pass (so columns never erase each other!)
  if(!window._featheredCaps)window._featheredCaps={}
  let capH=Math.max(150,Math.floor(ah*0.42))
  let capKey=bIdx+'_'+aw+'_'+capH
  let capCanvas=window._featheredCaps[capKey]
  if(!capCanvas){
   capCanvas=document.createElement('canvas')
   capCanvas.width=aw;capCanvas.height=capH
   let cc=capCanvas.getContext('2d')
   cc.drawImage(bArt,0,0,aw,capH,0,0,aw,capH)
   let mask=document.createElement('canvas')
   mask.width=aw;mask.height=capH
   let mc=mask.getContext('2d')
   for(let cx=0;cx<aw;cx+=2){
    let wave=Math.sin(cx*0.038)*12+Math.cos(cx*0.115)*7+Math.sin(cx*0.29)*3.5
    let yStart=clamp(capH*0.46+wave,capH*0.36,capH*0.64)
    let yEnd=clamp(capH*0.97+wave*0.35,yStart+28,capH)
    mc.fillStyle='#ffffff'
    mc.fillRect(cx,0,2,yStart)
    let g=mc.createLinearGradient(0,yStart,0,yEnd)
    g.addColorStop(0,'rgba(255,255,255,1)')
    g.addColorStop(0.4,'rgba(255,255,255,0.75)')
    g.addColorStop(0.78,'rgba(255,255,255,0.22)')
    g.addColorStop(1,'rgba(255,255,255,0)')
    mc.fillStyle=g
    mc.fillRect(cx,yStart,2,capH-yStart)
   }
   cc.globalCompositeOperation='destination-in'
   cc.drawImage(mask,0,0)
   cc.globalCompositeOperation='source-over'
   window._featheredCaps[capKey]=capCanvas
  }

  // LAYER 1: SEAMLESS WORLD-SPACE UNDERGROUND STRATA
  // Keep subsoil strictly below each biome's transparent grass/bramble/coral silhouette on intact ground,
  // rising cleanly to B.h[x]+4 only inside carved craters where the surface cap peeled away!
  const _subTop=[6,6,5,5,5,8,4,4][bIdx]||5
  const _qPeelAt=x=>qWear>=2?Math.max(0,(qWear-1)*24+Math.sin(x*0.022)*10):0
  const _subY=x=>{
   const xi=clamp(x,0,_tw-1),cut=B.h0?Math.max(0,B.h[xi]-B.h0[xi]):0
   const peel=cut+_qPeelAt(xi)
   const peelT=clamp((peel-4)/16,0,1)
   return Math.round(B.h[xi]+_subTop*(1-peelT)+4*peelT)
  }
  c.save()
  c.beginPath()
  c.moveTo(lo,lh)
  for(let x=lo;x<hi;x+=2)c.lineTo(x,_subY(x))
  c.lineTo(hi,_subY(Math.min(_tw-1,hi-1)))
  c.lineTo(hi,lh)
  c.closePath()
  c.clip()
  let bodyY0=Math.floor(ah*0.36)
  let bodyH=Math.max(160,ah-bodyY0)
  let tileScale=1.38
  let tileW=Math.round(aw*tileScale),tileH=Math.round(bodyH*tileScale)
  let baseTop=330
  let rowOff=shift%tileW
  let startX=Math.floor((lo+rowOff)/tileW)*tileW-rowOff
  for(let ty=baseTop,rowIdx=0;ty<lh;ty+=tileH-2,rowIdx++){
   let vFlip=(rowIdx%2===1)
   for(let tx=startX;tx<hi;tx+=tileW-1){
    c.save()
    c.translate(tx+(flip?tileW:0),ty+(vFlip?tileH:0))
    c.scale(flip?-1:1,vFlip?-1:1)
    c.drawImage(bArt,0,bodyY0,aw,bodyH,0,0,tileW,tileH)
    c.restore()
   }
  }
  // Subtle organic topsoil-to-subsoil shadow transition band hugging _subY(x)
  c.beginPath()
  for(let x=lo;x<=hi;x+=4){let gy=_subY(x);if(x===lo)c.moveTo(x,gy);else c.lineTo(x,gy)}
  for(let x=hi;x>=lo;x-=4){let gy=_subY(x);c.lineTo(x,gy+50)}
  c.closePath()
  let soilBlend=c.createLinearGradient(0,340,0,760)
  soilBlend.addColorStop(0,_soilRim+'0.28)')
  soilBlend.addColorStop(0.5,_soilRim+'0.18)')
  soilBlend.addColorStop(1,_soilRim+'0.06)')
  c.fillStyle=soilBlend;c.fill()
  c.restore()

  // LAYER 2: ORGANICALLY FEATHERED SURFACE CAP (melts seamlessly into the subsoil, peels cleanly in craters!)
  for(let x=lo;x<hi;x++){
   let cut=B.h0?Math.max(0,B.h[x]-B.h0[x]):0
   let qPeel=qWear>=2?Math.max(0,(qWear-1)*24+Math.sin(x*0.022)*10):0
   let peel=cut+qPeel
   if(peel>28)continue
   let alpha=peel>8?clamp(1-(peel-8)/20,0,1):1
   const _capLift=[48,54,29,27,30,60,15,17,58,58,52][bIdx]||24
   let y=Math.round(B.h[x])-_capLift
   let rawSx=Math.floor((x*0.92+shift)%aw)
   let sx=flip?(aw-1-rawSx):rawSx
   if(alpha<0.99){c.save();c.globalAlpha=alpha;c.drawImage(capCanvas,sx,0,1,capH,x,y,1,capH);c.restore()}
   else c.drawImage(capCanvas,sx,0,1,capH,x,y,1,capH)
  }
  // Safe, zero-cost painterly contrast & depth lift (single pass, zero ctx.filter bugs!)
  c.save()
  c.globalCompositeOperation='source-atop'
  let conG=c.createLinearGradient(0,340,0,1080)
  conG.addColorStop(0,bIdx===4?'rgba(240,252,255,0.12)':'rgba(255,248,224,0.10)')
  conG.addColorStop(0.45,'rgba(255,255,255,0)')
  conG.addColorStop(0.82,bIdx===4?'rgba(16,44,78,0.12)':'rgba(12,8,18,0.12)')
  conG.addColorStop(1,bIdx===4?'rgba(10,28,54,0.24)':'rgba(6,4,12,0.24)')
  c.fillStyle=conG
  c.fillRect(lo,0,hi-lo,lh)
  c.restore()

  let moodTint=B.landIdx==null&&typeof getNodeMood==='function'?getNodeMood(bIdx,sub).landTint:null
  if(moodTint){
   c.save();c.globalCompositeOperation='source-atop';c.fillStyle=moodTint;c.fillRect(lo,0,hi-lo,lh);c.restore()
  }
 }else{
  let f=bIdx%3,topY=[1,345,684][f]
  for(let x=lo;x<hi;x++){
   let cut=B.h0?Math.max(0,B.h[x]-B.h0[x]):0
   let qPeel=qWear>=2?Math.max(0,(qWear-1)*38+Math.sin(x*0.022)*14+Math.cos(x*0.053)*8):0
   let soilShift=Math.min(124,Math.floor((cut>6?(cut-6)*1.45:0)+qPeel))
   let rough=soilShift>4?Math.round(Math.sin(x*0.16)*2.4+Math.cos(x*0.39)*1.6+Math.sin(x*0.87)*1.0):0
   let y=Math.round(B.h[x])-10+rough,sx=Math.floor(x*.8)
   let srcH=Math.max(180,334-soilShift)
   c.drawImage(terrainArt,sx,topY+soilShift,1,srcH,x,y,1,318)
   for(let yy=y+316;yy<lh;yy+=88){
    c.drawImage(terrainArt,sx,topY+236,1,92,x,yy,1,92)
   }
  }
 }

 // Organic exposed crater rim earth tufts where surface cap peeled away
 c.save();c.beginPath();c.rect(lo,0,hi-lo,lh);c.clip()
 if(bIdx<8)for(let x=Math.max(0,lo-16);x<Math.min(_tw,hi+16);x+=8){
  let cut=B.h0?Math.max(0,B.h[x]-B.h0[x]):0
  let qPeel=qWear>=2?Math.max(0,(qWear-1)*24+Math.sin(x*0.022)*10):0
  let exp=clamp((cut*1.15+qPeel)/48,0,1)
  if(exp<=0.12)continue
  let jitter=Math.sin(x*0.23)*2.2+Math.cos(x*0.61)*1.5
  let gy=Math.round(B.h[x])+4+jitter
  let rw=9+((x*13)%9),rh=4.5+((x*7)%5)
  c.fillStyle=_soilRim+(0.62*exp).toFixed(2)+')'
  c.beginPath();c.ellipse(x,gy+2,rw,rh,Math.sin(x*0.11)*0.22,0,Math.PI*2);c.fill()
  if((x%16)<8){
   c.fillStyle=_pebbleRgb+(0.48*exp).toFixed(2)+')'
   c.beginPath();c.ellipse(x+2,gy-1,2.5+(x%3),1.5,0,0,Math.PI*2);c.fill()
  }
 }
 c.restore()

 // Depth vignette + SMOOTH CONTOUR-HUGGING ELEMENTAL IMPACT COATINGS (zero vertical banding!)
 let shade=c.createLinearGradient(0,640,0,1240);shade.addColorStop(0,'rgba(0,0,0,0)');shade.addColorStop(0.55,bIdx===4?'rgba(14,38,72,0.22)':'rgba(18,12,26,0.26)');shade.addColorStop(1,bIdx===4?'rgba(8,22,46,0.58)':'rgba(10,6,16,0.68)')
 c.save();c.beginPath();c.rect(lo,0,hi-lo,lh);c.clip();c.globalCompositeOperation='source-atop'
 c.fillStyle=shade;c.fillRect(lo,0,hi-lo,lh)

 if(B.scars&&B.scars.length){
  const SCAR_PAL={
   char:  [[16,11,9,0.78],[44,28,20,0.36],'#ff9438'],
   burn:  [[24,8,4,0.82],[216,68,14,0.52],'#ffaa2c'],
   frost: [[230,252,255,0.82],[102,214,255,0.44],'#ffffff'],
   shock: [[16,24,44,0.74],[64,198,255,0.46],'#a8f4ff'],
   venom: [[22,12,42,0.72],[72,226,112,0.50],'#a8ff74'],
   void:  [[14,5,32,0.82],[138,52,228,0.48],'#e0a4ff'],
   bloom: [[88,218,118,0.62],[242,228,116,0.34],'#fff09e'],
   dust:  ([
    [[102,88,54,0.46],[74,64,38,0.20],'#c8c48a'],
    [[54,96,78,0.46],[34,68,56,0.20],'#8fd8b4'],
    [[176,124,62,0.48],[132,86,38,0.22],'#f4cf8e'],
    [[96,104,126,0.46],[64,72,92,0.20],'#c2d0ea'],
    [[168,204,228,0.52],[118,162,194,0.24],'#eef9ff'],
    [[142,174,164,0.46],[84,132,128,0.20],'#d4f0e4'],
    [[88,50,42,0.50],[56,28,24,0.22],'#d48664'],
    [[106,76,144,0.48],[68,46,104,0.22],'#d6b8ff']
   ][bIdx]||[[124,96,66,0.48],[92,68,46,0.20],'#e0c29a'])
  }
  for(let sc of B.scars){
   let r=sc.rad*1.15
   if(sc.x+r<lo||sc.x-r>hi)continue
   let pal=SCAR_PAL[sc.kind]||SCAR_PAL.dust
   let al=clamp((sc.turns/Math.max(1,sc.maxTurns))*sc.strength,0.12,1)
   let x0=Math.max(0,lo-4,Math.floor(sc.x-r)),x1=Math.min(_tw-1,hi+4,Math.ceil(sc.x+r))
   if(x1-x0<6)continue
   if(bIdx>=8){arenaScar(c,sc,r,pal,al);continue}
   // Build ONE smooth continuous contour ribbon along B.h[x] (zero vertical stripes!)
   let minY=1920,maxY=0
   let topPts=[],botPts=[]
   for(let x=x0;x<=x1;x+=3){
    let u=clamp(Math.abs(x-sc.x)/r,0,1)
    let hx=Math.pow(Math.cos(u*Math.PI*0.5),1.5)
    let gy=Math.round(B.h[x])-6
    let dep=(12+28*hx+Math.sin(x*0.09+sc.seed)*4.2)*(sc.kind==='burn'||sc.kind==='void'?1.2:1.0)
    topPts.push([x,gy]);botPts.push([x,gy+dep])
    if(gy<minY)minY=gy;if(gy+dep>maxY)maxY=gy+dep
   }
   if(topPts.length<2||maxY<=minY)continue
   c.save()
   c.beginPath()
   c.moveTo(topPts[0][0],topPts[0][1])
   for(let i=1;i<topPts.length;i++)c.lineTo(topPts[i][0],topPts[i][1])
   for(let i=botPts.length-1;i>=0;i--)c.lineTo(botPts[i][0],botPts[i][1])
   c.closePath()
   let lg=c.createLinearGradient(0,minY,0,maxY)
   lg.addColorStop(0,`rgba(${pal[0][0]},${pal[0][1]},${pal[0][2]},${(pal[0][3]*al).toFixed(3)})`)
   lg.addColorStop(0.55,`rgba(${pal[1][0]},${pal[1][1]},${pal[1][2]},${(pal[1][3]*al).toFixed(3)})`)
   lg.addColorStop(1,`rgba(${pal[1][0]},${pal[1][1]},${pal[1][2]},0)`)
   c.fillStyle=lg;c.fill()

   // Crisp surface rim highlight & bespoke elemental micro-detail along the contour
   c.strokeStyle=pal[2];c.globalAlpha=0.68*al;c.lineWidth=sc.kind==='frost'?2.4:1.6
   c.beginPath()
   for(let i=0;i<topPts.length;i++){
    let [px,py]=topPts[i]
    let j=sc.kind==='shock'||sc.kind==='void'?Math.sin(i*1.9+sc.seed)*3.2:Math.sin(i*0.6+sc.seed)*1.2
    if(i===0)c.moveTo(px,py+5+j);else c.lineTo(px,py+5+j)
   }
   c.stroke()
   // Elemental surface accents (glowing magma veins / ice shards / venom bubbles / bloom dots)
   c.fillStyle=pal[2]
   for(let i=2;i<topPts.length-2;i+=4){
    let [px,py]=topPts[i]
    let u=Math.abs(px-sc.x)/r;if(u>0.82)continue
    c.globalAlpha=(1-u)*0.82*al
    if(sc.kind==='burn'||sc.kind==='char'){
     c.beginPath();c.arc(px,py+9+Math.sin(i*2.3+sc.seed)*4,1.6+(i%3)*0.7,0,Math.PI*2);c.fill()
    }else if(sc.kind==='frost'){
     c.beginPath();c.moveTo(px,py+2);c.lineTo(px+3.5,py+8);c.lineTo(px-3.5,py+8);c.closePath();c.fill()
    }else if(sc.kind==='venom'){
     c.beginPath();c.ellipse(px,py+8+Math.cos(i*1.7)*3,3.4+(i%3),1.8,Math.sin(i)*.3,0,Math.PI*2);c.fill()
    }else if(sc.kind==='bloom'){
     c.beginPath();c.arc(px,py+6,2.2,0,Math.PI*2);c.fill()
    }
   }
   c.restore()
  }
 }
 c.restore();B.lo=B.hi=null
 B.dirty=false
}
// A shock wave: the ring, a fainter one inside it, and shards of light thrown outwards
function drawShockRing(a,rr){
 const col=a.col||'#ffe775',k=clamp(a.life/(a.max||.5),0,1),al=ctx.globalAlpha,seed=(a.x*7.3+a.y)%6.28
 light(a.x,a.y,Math.max(1,a.life*118),'#fffbd883')
 ctx.strokeStyle=col;ctx.lineWidth=Math.max(1.2,k*5.4);fxRing(a.x,a.y,rr);ctx.globalAlpha=al*.4;ctx.lineWidth=Math.max(1,k*2.6);fxRing(a.x,a.y,rr*.72)
 ctx.globalCompositeOperation='lighter'
 for(let j=0;j<12;j++){const b=seed+j*.5236+Math.sin(j*4.1)*.2,d=rr*(.86+.3*Math.abs(Math.sin(j*2.7))),n=(9+7*Math.abs(Math.sin(j*1.9)))*(.4+k);ctx.globalAlpha=al*k;fxDot(a.x+Math.cos(b)*d,a.y+Math.sin(b)*d,n,1.7,col,b)}
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=al
}
// Things to harvest: painted art of the biome's own prop sheets [sheet, cell], one per kind and biome
const HARVEST_ART={
 log:[[0,7],[1,7],[2,3],[0,7],[4,7],[5,2],[6,7],[7,5]],mushroom:[[0,1],[1,1],[0,1],[0,1],[1,0],[5,0],[6,3],[1,1]],
 flower:[[2,2],[1,5],[2,2],[3,5],[4,3],[5,4],[6,5],[7,4]],lantern:[[0,5],[1,2],[0,5],[0,5],[4,1],[5,5],[6,4],[7,2]],
 bramble:[[0,4],[1,3],[2,5],[0,4],[4,2],[5,6],[6,0],[7,0]]
}
function drawHarvestProp(pr,def,t,shimmer){
 const biome=clamp(B.biomeIdx??0,0,7),[b,cell]=(HARVEST_ART[pr.type]||HARVEST_ART.log)[biome],im=BIOME_PROP_ARTS[b],w=pr.r*3.5
 ctx.globalAlpha=.34;fxDot(0,-1,w*.36,6,'#0e1210')
 ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.16+.16*shimmer;fxDot(0,-w*.24,w*.5,w*.34,def.accent);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1
 if(im?.naturalWidth){const cw=im.naturalWidth/4,ch=im.naturalHeight/2;ctx.save();ctx.rotate(Math.sin(t*1.5+pr.phase)*(pr.type==='log'?0:.018));if(pr.phase>3.14)ctx.scale(-1,1);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(im,cell%4*cw,(cell>>2)*ch,cw,ch,-w/2,-w*.95,w,w);ctx.restore()}
 for(let k=0;k<3;k++){const q=(t*.38+pr.phase+k/3)%1;ctx.globalAlpha=Math.sin(q*Math.PI)*.95;fxGlint(Math.sin(pr.phase*3+k*2.3+q*1.6)*w*.36,-w*(.18+q*.62),5.5+k,def.accent,q*1.2)}
}
function paint(){
let u=actor(),t=time;ctx.save()
 const shk=B.shake>.15?Math.min(24,B.shake):0;if(shk)ctx.translate(shk*(.3*sin(t*67)+.18*sin(t*103+1.7)),shk*(.32*sin(t*79+.8)+.16*sin(t*113+2.9))) // a quick, smooth rattle
 if(world>=3){ctx.globalCompositeOperation='soft-light';rect(0,0,VW,720,['','#9e5cf9aa','#ffe558b0','#39efb6cc','#ff7c8acd','#4d64a4e6','#d88b3acd'][Math.floor(world/3)]);ctx.globalCompositeOperation='source-over'}
 if(!skyReady())weather(t) // the painted background covers it completely, so with the painting there it was only lost time
 ctx.translate(VW/2,480);let rTilt=(B.tilt||0)+(shk>6?Math.min(1,(shk-6)/10)*.005*sin(t*59):0);if(Math.abs(rTilt)>.0004)ctx.rotate(rTilt);ctx.scale(B.zoom,B.zoom);ctx.translate(-B.pan,-(B.panY??480));B.nightLights=[];landscape(t);if(B.dirty){terrain();B.landTop=null}
 // the ground picture is empty sky down to the highest hill, and even empty pixels cost a phone time
 if(PHONE){B.landTop??=clamp(Math.floor(B.h.reduce((a,b)=>a<b?a:b,1440))-170,0,1200);ctx.drawImage(land,0,B.landTop,land.width,1440-B.landTop,0,B.landTop,land.width,1440-B.landTop)}else ctx.drawImage(land,0,0);if(typeof drawBiomePools==='function')drawBiomePools(t)
 if(typeof drawAtmosphereDrop2==='function')drawAtmosphereDrop2()
 for(let a of alive()){
 let x=clamp(a.x+(a._slide||0),78,worldW()-78),y=heroGrow(a)>1?a.y-heroTop(a)-56:a.y-a.size*327-52
 let _vb=Math.min(1,(a.vibe||0)/.16),vx=(a._slide||0)+_vb*6.5*sin(t*83+a.i),vy=_vb*2.6*sin(t*107+a.i*2)
 let _e3=typeof ENEMY_3STATE!=='undefined'?ENEMY_3STATE[a.type]:null
 let _box=_e3&&typeof enemy3StateDrawBox==='function'?enemy3StateDrawBox(a):null
 if(_box)y=a.y-_box.hoverY-_box.h*_box.footY-44
 let _hero=a.type===undefined,slopeAng=_e3?.flying?0:(a.npc&&a.type>=22&&typeof b2Slope==='function')?b2Slope(a):clamp((_hero&&a._slope!=null?a._slope:groundSlopeAt(a.x))*0.36,-0.25,0.25)
 // still on its way into the arena: it falls (or swoops) in and is not to be seen before
 if((a._arrive>0||time-(a._landAt??-9)<1.5)&&S.fx)arriveDraw(a,t)
 a._plate=null;if(a._arrive>=1)continue
 const _in=a._arrive>0?a._arrive*a._arrive*(_e3?.flying?260:420):0
 ctx.save();if(_in)ctx.globalAlpha=clamp(1.4-a._arrive*1.4,0,1);ctx.translate(a.x+vx-(_e3?.flying?_in*a.dir:0),a.y+vy-_in+(_hero?(a._rise||0)+5:0));if(_hero||Math.abs(slopeAng)>0.015)ctx.rotate(slopeAng)
 const act2=B.b1Act&&B.b1Act.u===a&&B.b1Act.kind.startsWith('b2_')?B.b1Act:null
 let isAtkPose=!!(act2&&!(act2.phase==='crouch'||act2.phase==='near'||act2.phase==='back'))||(a._bossAnimT>0)||(a===u&&a.type!==22&&a.type!==34&&a.type!==46&&a.type!==53&&a.type!==60&&(B.state==='cast'||B.state==='cinema'||(B.state==='ready'&&a.npc&&B.aiIntent&&B.aiIntent.t>0.30)))
 let _phase=a._dbgPhase||((a.type===4&&a.hp<=a.max*0.55)?1:(a.phase||1))
 let _altAtk=a._dbgPose==='attack2'||(!a._dbgPose&&a._castSlot==='attack2')
 if(a.kit?.mirror&&S.fx){light(0,-70,132,'#bfe6ff50');ctx.filter='saturate(.4) brightness(1.2)'} // the replica: you, seen in silver
 const _opt={...a.gear,...(_hero?heroPose(a,slopeAng):null),side:true,windup:a.type===22?0:pose6(a),dir:a.dir,ang:a.angle,hit:a.hit||a.vibe>0?1:0,hitPose:a.hitPose||0,kick:a.kick,move:(a._moveSmooth!=null?a._moveSmooth:a.moving),walkPhase:(a._walkPhase||0),attacking:isAtkPose,bossAnimT:a._castMirror&&a._bossAnimT>a._castMirror?Math.max(.001,2*a._castMirror-a._bossAnimT):a._bossAnimT||0,bossAnimDur:a._bossAnimDur,phase:_phase,altAttack:_altAtk,rise:a._castSlot==='rise',rage5:a._castSlot==='rage',dbgPose:a._dbgPose||'',flyAlt:a.flyAlt||0,flyVx:a._flyVx||0,flyRot:a._flyRot!=null?a._flyRot:null,inFlightAct:!!(B.b1Act&&B.b1Act.u===a),curled:!!a._curled,curlSpin:a._curlSpin||0,jumpY:a._jumpY||0,spin:a._spin||0,sink:a._sink||0,dig:a._dig||0,shrink:a._shrink,walking:!!a._walking,animKey:a,crouch:act2&&act2.phase==='crouch'?Math.min(1,act2.t/.24):(a._crouch||0),flyTilt:!!(a._flyTilt||(a===u&&a.npc&&B.aiIntent&&B.state==='ready'&&B.aiIntent.t>0.18))};if(a.type>=62&&a.type<=72)r5Pose(a,_opt);if(_e3)a._draw={at:time,size:a.size*UNIT_SCALE,t:t+a.i,rot:Math.abs(slopeAng)>.015?slopeAng:0,opt:_opt};if(a._fade<.98&&_box)fadedAnt(a,_box,t,_opt);else ant(ctx,0,0,a.size*UNIT_SCALE,t+a.i,_opt)
 ctx.restore()
 if((a.hitFlash||0)>0){let [fcx,fcy]=unitCenter(a),fa=clamp(a.hitFlash*7.5,0,0.68);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=fa;light(fcx+vx,fcy+vy,a.size*230*heroGrow(a),time-(a._coldAt??-9)<.4?'#b8e2ff88':'#fff8e6dd');ctx.restore()}
 if(a.type===2)y-=22;if(a.type===3)y+=21;if(!B.isNight&&a.type!==34&&a.type!==22&&a.type!==46&&!(a.dewBubble>0||a.thornGuard>0||a.ironCurl>0||a._curled)&&(a.shield||a.mirror||a.stoneDR>0||a.boneWard>0)){if(typeof drawUnitShieldDrop2==='function')drawUnitShieldDrop2(a,t);else{ctx.strokeStyle='#89e4ff';ctx.lineWidth=3;fxRing(a.x,a.y-76,88)}}
 
 // the name plate itself is drawn after the darkness, see 05k-battle-text.js; a very tall creature's stays below the top panels
 if(a.type===22){const m=ctx.getTransform();y=Math.max(y,(192-m.f)/(m.d||1))}
 if(!a._hidden&&!(a._dig>.6)&&!(a._fade<.45))a._plate={x,y:y+48} // no name plate gives away what is under the snow
 }
 if(B.props&&B.props.length){
  for(const pr of B.props){
   const gone=pr.broken?(time-(pr._brk??-9))/.2:0;if(gone>=1)continue
   if(Math.abs(pr.x-B.pan)>VW/2/B.zoom+pr.r*4)continue
   const pDef=PROP_HARVEST_TABLES[pr.type]||PROP_HARVEST_TABLES.log
   const py=floorAt(pr.x),shimmer=0.55+0.45*Math.sin(t*3.2+pr.phase)
   ctx.save();ctx.translate(pr.x,py);if(gone){ctx.globalAlpha=1-gone;ctx.scale(1+gone*.45,1-gone*.55)}
   drawHarvestProp(pr,pDef,t,shimmer)
   ctx.restore()
  }
 }
 drawDrop2(u);if(typeof drawBiome1Overlay==='function')drawBiome1Overlay(t);if(typeof drawBiome2Overlay==='function')drawBiome2Overlay(t);if(typeof drawBiome3Overlay==='function')drawBiome3Overlay(t);if(typeof drawBiome4Overlay==='function')drawBiome4Overlay(t);if(B.isNight&&typeof drawNightLighting==='function')drawNightLighting(t);drawGroundFire(t);windField(t);if(typeof drawBiome2Glow==='function')drawBiome2Glow(t);if(typeof drawBiome3Glow==='function')drawBiome3Glow(t);if(B.big)bigDraw(t);drawMagic7(u);if(typeof drawDrop2Overlay==='function')drawDrop2Overlay(u);if(!ultScene())drawPlates(u,t)
 drawAimCancel(u,t);if(B.state==='ready'&&human(u)&&!B.aimOff&&(B.chosen===-1||B.chosen===-2||skillById(B.chosen)?.kind==='shot')){
 targeting(u);let [x,y]=origin(u),a=u.angle*Math.PI/180,v=speed(u)
 let r49=B.chosen===49?(S.skills[49]||1):0,noWind=(B.chosen===49&&r49>=2)||B.chosen===54,grav=B.chosen===11||B.chosen===15?180:(B.chosen===49&&r49>=3?55:B.chosen===49&&r49===2?260:520),wVal=noWind?0:B.wind
 let vx0=v*cos(a)*u.dir,vy0=-v*sin(a)
 for(let j=1,far=B.eagle?260:pathCard('fog')?0:14;j<=far;j++){
  let dt=j*.035,X=x+vx0*dt+0.5*wVal*dt*dt,Y=y+vy0*dt+0.5*grav*dt*dt
  if(X<10||X>worldW()-10||Y>floorAt(X))break
  ctx.globalAlpha=B.eagle?.9:clamp(1-j*.052,0.18,1)
  fxDot(X,Y,4.4,4.4,'#2a1428');fxDot(X,Y,3.4,3.4,Math.abs(wVal)>=25?'#a8e4ff':'#ffe98a')
  if(j===7&&Math.abs(wVal)>=14){
   let wd=wVal>0?1:-1
   ctx.save();ctx.globalAlpha=0.55;ctx.strokeStyle='#a8ecff';ctx.lineWidth=2;ctx.lineCap='round'
   ctx.beginPath();ctx.moveTo(X-wd*8,Y-14);ctx.lineTo(X+wd*10,Y-14);ctx.lineTo(X+wd*4,Y-19);ctx.moveTo(X+wd*10,Y-14);ctx.lineTo(X+wd*4,Y-9);ctx.stroke()
   ctx.restore()
  }
 }
 // Ground-impact ring reserved for high-end precision weapons (Arcane/Sniper tier 4+)
 let hasGroundRing=B.eagle||!!(u.gear&&((u.gear.kind===3||u.gear.kind===9)&&(u.gear.gear?.[4]||0)>=4))
 if(hasGroundRing&&(B.eagle||!pathCard('fog'))&&(B.charge||u.power>14)){
  let sx=x,sy=y,svx=vx0,svy=vy0,landX=null,landY=null
  for(let st=0;st<(B.eagle?360:120);st++){
   let h=0.025;svx+=wVal*h;svy+=grav*h;sx+=svx*h;sy+=svy*h
   if(sx<16||sx>worldW()-16)break
   let gy=floorAt(sx)
   if(sy>=gy){landX=sx;landY=gy;break}
  }
  if(landX!=null){
   let pRing=0.72+0.28*sin(t*7)
   ctx.save();ctx.globalAlpha=B.charge?0.62:0.34
   ctx.strokeStyle='#ffe484';ctx.lineWidth=2.2
   fxRing(landX,landY+2,34*pRing,9*pRing)
   ctx.strokeStyle='#ffffff';ctx.lineWidth=1.5
   ctx.beginPath();ctx.moveTo(landX-8,landY+2);ctx.lineTo(landX+8,landY+2);ctx.moveTo(landX,landY-3);ctx.lineTo(landX,landY+7);ctx.stroke()
   ctx.restore()
  }
 }
 ctx.globalAlpha=1
 }
 for(let p of B.shots)if(p.age>=0&&B.state==='flight'){
 let c=['#b4ff36','#6efaff','#ff6745','#dc84ff','#ff882f','#f7d34a','#59ff68','#a8eeff','#ffcd4b','#c16dff','#81ff93','#fc658a'][p.k]
 if(p.bare!=null)c=BARE_TAIL[p.bare]||c;else if(p.b1Proj){c=p.tail||SHOT_HUE[p.b1Proj]||c}else if(p.rawId===1)c='#ffd65c';else if(p.rawId===3)c='#5cd6ff';else if(p.rawId===4)c='#5eff8a';else if(p.rawId===31)c='#d8b07a';else if(p.rawId===42)c='#7cff36';else if(p.rawId===43)c='#ff4268';else if(p.rawId===11)c='#5effb8';else if(p.rawId===12)c='#ff8a2b';else if(p.rawId===15)c='#b266ff';else if(p.rawId===48)c='#b84418';else if(p.rawId===52)c='#ff5a14';else if(p.rawId===54)c='#ffd366';else if(p.i>=20)c=['#ff962d','#78dbff','#83ff60'][(p.i-20)%3];else if(p.i>=0)c=['#b4ff45','#93ecff','#df92ff','#fff39e','#ee8935','#ff6b25','#fff56c','#72eeff','#fdbfff','#cc99ff','#68aaff','#b2e3ff','#fda147','#cff4ff','#b08fdf','#84ff83','#ff6868','#9be943','#f1fc9e','#ffeeab'][p.i]
 p._c=c;if(p.rageShot){light(p.x,p.y,78,'#ff5a2488');p.trail.forEach(([x,y],i)=>{ctx.globalAlpha=(i+1)/22;fxDot(x,y,4+i*.9,4+i*.9,'#ff5a24')});ctx.globalAlpha=1}
 if(!p.b2&&p.rawId!==49&&p.rawId!==52&&p.rawId!==60&&!(p.b5&&/^(steam|frost)$/.test(p.b1Proj))){p.trail.forEach(([x,y],i)=>{ctx.globalAlpha=(i+1)/20;fxDot(x,y,1.8+i*.5,1.8+i*.5,c)});ctx.globalAlpha=1}
 if(!(typeof drawProjectileVfx==='function'&&drawProjectileVfx(p))){const q=p.i===-2?22:13;light(p.x,p.y,q*3.4,c+'66');fxDot(p.x,p.y,q,q,c);fxGlint(p.x,p.y,q*1.7,c,t*5)}
 }
 for(let a of B.fx){
 if(a.boom)continue;ctx.globalAlpha=Math.min(1,a.life*3)
 if(a.film){ctx.globalAlpha=1;draw8(ctx,a.film,a.x,a.y,a.size,1-a.life/a.duration)}else if(a.msg)textAt(a.msg,a.x,a.y,a.size||30,a.col)
 else if(a.ring){let rr=Math.max(1,a.ring*(1-a.life/(a.max||.5)));drawShockRing(a,rr)}
 else{const sp=Math.hypot(a.vx||0,a.vy||0),q=Math.min(1,a.life*2.6);fxDot(a.x,a.y,3+Math.min(13,sp*.04)*q,3*q+.6,a.col,Math.atan2(a.vy||0,a.vx||0))};ctx.globalAlpha=1
 }
 if(S.fx)spectacle6(u,t)
 lootDraw(t);if(!B.ultIntro)drawPops(t)
 ctx.restore()
 if(typeof drawScreenPostDrop2==='function')drawScreenPostDrop2()
 if(B.state!=='end'&&B.state!=='ready')numbers()
 if(typeof drawBattleMinimap==='function'&&B.state!=='end'&&(!PHONE||t-(B._miniAt||-1)>.12||t<B._miniAt)){B._miniAt=t;drawBattleMinimap()}
  if(B.state==='cinema'){solar(t,u)}
 if(B.state==='flight'){
 let shot=B.shots.find(p=>p.age>=0)
 if(shot&&(shot.y-480)*B.zoom+480<94){
 let sx=clamp(VW/2+(shot.x-B.pan)*B.zoom,40,VW-40)
 textAt(shot.vy<0?'▲':'▼',sx,122,28,'#ffdd58')
 light(sx,117,29,'#ffad0066')
 }
 }
}

// ============================================================================
// STEP 3A: BATTLE DURABILITY WEAR (Never breaks mid-battle; breaks post-battle)
// ============================================================================
function recordItemWear(slotIdx, amt = 1) {
 if (!B || B.local || S.trial >= 0 || amt <= 0) return
 const uid = Array.isArray(S.eq) ? S.eq[slotIdx] : -1
 if (uid == null || uid < 10000) return
 const inst = typeof getInstance === 'function' ? getInstance(uid) : null
 if (!inst) return
 const ep = equipPassives()
 if (ep.wearReduce > 0 && rand() < ep.wearReduce) return
 if (!B.pendingWear) B.pendingWear = {}
 B.pendingWear[uid] = (B.pendingWear[uid] || 0) + amt
 // Visually reflect wear during battle while clamping strictly at >= 1 (never breaks mid-battle)
 if (typeof inst.dur === 'number' && inst.dur > 1) {
  const nextDur = Math.max(1, inst.dur - amt)
  const applied = inst.dur - nextDur
  inst.dur = nextDur
  B.pendingWear[uid] = Math.max(0, B.pendingWear[uid] - applied)
 }
}

function finalizeBattleDurability() {
 if (!B || !B.pendingWear) return
 const brokenNames = []
 for (const uidStr in B.pendingWear) {
  const uid = Number(uidStr)
  const rem = B.pendingWear[uidStr] || 0
  const inst = typeof getInstance === 'function' ? getInstance(uid) : null
  if (!inst || rem <= 0) continue
  inst.dur = Math.max(0, (inst.dur || 0) - rem)
  if (inst.dur <= 0) {
   const x = item(uid)
   if (x) brokenNames.push(x.name)
   // Broken gear cannot remain equipped
   for (let s = 0; s < S.eq.length; s++) {
    if (S.eq[s] === uid) S.eq[s] = -1
   }
  }
 }
 B.pendingWear = {}
 if (brokenNames.length) {
  toast('Broken after battle: ' + brokenNames.join(', ') + ' — repair at the Forge!')
 }
}
