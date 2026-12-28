// Bramblebound 0.9 - Training (battle mode 10): straw dummies that never strike back. Nothing here is used up or counted:
// no arrows, potions, durability, quests or book entries. B.local keeps gear from wearing, questDid and the belt ask for B.training.

let trCfg={free:true,wind:0,dummies:3,armor:0}
const TR_WIND=['Calm','Changing','Strong left','Strong right'],TR_ARMOR=[['Bare',0],['Light armor',25],['Heavy armor',70]]
const TR_SPOTS=[[1000],[760,1420],[700,1150,1650]]

function trainStart(){
 start(10,Math.floor(rand()*3))
 B.training={load:S.load.slice(),total:0,shots:0,last:0,best:0};B.local=true
 B.arenaBg=true;B.landIdx=10;B.isNight=false;B.props=[];B.weather=0
 for(let x=0;x<B.h.length;x++)B.h[x]=clamp(560+(B.h[x]-560)*.35,430,640) // gentle ground
 B.initial=B.h.slice();B.h0=B.h.slice();B.dirty=true;B.lo=0;B.hi=worldW()
 const h=B.units[0];h.x=300;h.y=floorAt(300);h.dir=1
 B.propLayout=[[0,120],[5,480],[1,900],[2,1290],[6,1540],[3,1900],[7,2030]].map(([n,x],j)=>({x,w:[170,150,190,170,140,210,170][j],slot:100+n,b:9,j,uprooted:false}));B.propLayoutW=worldW()
 trainDummies();trainTurn(h);controls()
}
function trainDummies(){
 const h=B.units[0];B.units=[h];B.index=0
 TR_SPOTS[trCfg.dummies-1].forEach((x,i)=>{
  B.nextType=DUMMY;const u=unit(i+1,x,1,true);B.nextType=null
  u.hp=u.max=99999;u.def=TR_ARMOR[trCfg.armor][1];u.at=1e12;u.dir=-1;u.name='Straw Dummy';u.size=.40;Object.assign(u,{wither:0,frailty:0,mindControl:0,regen:0,stoneDR:0,_was:99999,_spot:x})
  B.units.push(u)
 });B.orderCache=null
}
// The hero's turn begins: count what the last one did, mend the straw, and set the sky
function trainTurn(u,shot){
 const t=B.training;if(u.npc)return
 let sum=0;for(const d of B.units)if(d.type===DUMMY){sum+=d.max-Math.max(0,d.hp);d.hp=d.max;d.at=1e12;d.shield=0;d.x=d._spot;d.y=floorAt(d.x)}
 if(shot){t.last=sum;t.total+=sum;t.shots++;t.best=Math.max(t.best,sum)}
 u.hp=u.max
 if(trCfg.free){u.sp=u.sta;u.cd={};u.rage=100}
 if(trCfg.wind===1){B.weather=Math.floor(rand()*4);B.wind=B.weather?Math.round((rand()-.5)*(B.weather===3?180:95)):0}
 else{B.weather=0;B.wind=[0,0,-60,60][trCfg.wind]}
 B.time=9999
}
function trainSet(k,v){
 trCfg[k]=v;if(!B?.training)return
 if(k==='dummies'||k==='armor')trainDummies()
 trainTurn(B.units[0]);chime('page');controls()
}
function trainRake(){B.h=B.initial.slice();B.scars=[];B.stuckArrows=[];B.minions=[];B.zones=[];B.dirty=true;B.lo=0;B.hi=worldW();Object.assign(B.training,{total:0,shots:0,last:0,best:0});trainDummies();trainTurn(B.units[0]);controls()}
const trainRestore=()=>{if(B?.training){S.load=B.training.load;B.training=null}}
function trainEnd(){trainRestore();arena()}
// The board on the left while you train. Folded away it only shows what your shots did.
let trSmall=false
function trainFold(){trSmall=!trSmall;chime('page');controls()}
function trainBoard(){
 const t=B.training,pick=(k,v,l)=>`<button class="plain ${trCfg[k]===v?'on':''}" onclick="trainSet('${k}',${v})">${l}</button>`
 return `<aside class="tr-board ${trSmall?'small':''}"><header><b>Training</b><button class="plain tr-fold" onclick="trainFold()" aria-expanded="${!trSmall}" aria-label="${trSmall?'Open the board':'Fold the board away'}" title="${trSmall?'Open the board':'Fold the board away'}">${trSmall?'＋':'−'}</button></header><div class="tr-sum"><span>Last turn<b>${hbNum(t.last)}</b></span><span>Best<b>${hbNum(t.best)}</b></span><span>Average<b>${hbNum(t.shots?Math.round(t.total/t.shots):0)}</b></span></div>${trSmall?'</aside>':`
  <p><i>Skills</i>${pick('free',true,'Free')}${pick('free',false,'Real cost')}</p><p><i>Wind</i>${pick('wind',0,'Calm')}${pick('wind',1,'Changing')}${pick('wind',2,'◀')}${pick('wind',3,'▶')}</p>
  <p><i>Dummies</i>${pick('dummies',1,'1')}${pick('dummies',2,'2')}${pick('dummies',3,'3')}</p><p><i>Armor</i>${pick('armor',0,'None')}${pick('armor',1,'Light')}${pick('armor',2,'Heavy')}</p>
  <div><button class="plain" onclick="trainSkills()">Change skills</button><button class="plain" onclick="trainRake()">Start over</button><button class="plain" onclick="trainEnd()">Leave</button></div></aside>`}`
}
// Every skill you have learned, whichever class it belongs to. What you choose here is forgotten when you leave.
function trainSkills(){
 const mine=SKILLS.filter(k=>S.skills[k.id]&&k.kind!=='passive'),cap=maxBattleSlots(S.lv)
 M.innerHTML=`<section class="forge ar-over"><div class="ar-card tr-pick"><h1>Skills for training</h1><p class="ar-best">${S.load.length} of ${cap} places used. Your real choice stays as it is.</p><div class="tr-grid">${mine.map(k=>`<button class="plain ${S.load.includes(k.id)?'on':''}" onclick="trainPick(${k.id})" title="${k.desc}">${rune(k.id,58)}<b>${k.name}</b></button>`).join('')}</div><div class="ar-acts">${hbBtn('Back to the dummies',"M.innerHTML='';controls()",'ember big')}</div></div></section>`
}
function trainPick(id){
 const ult=i=>skillById(i)?.kind==='ultimate'
 if(S.load.includes(id))S.load=S.load.filter(i=>i!==id)
 else if(S.load.length>=maxBattleSlots(S.lv))return toast('All places are used. Take one out first')
 else if(ult(id)&&S.load.filter(ult).length>=maxEquippedUlts(S.lv))return toast('Only '+maxEquippedUlts(S.lv)+' ultimate at a time')
 else S.load=S.load.concat(id)
 trainSkills()
}
