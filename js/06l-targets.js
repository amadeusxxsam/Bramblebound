// Bramblebound 0.9 - v198: whom a creature goes for, and what Mind Control does to it.
//   Minions are real targets: at the start of its turn a foe may pick one (_prey). closest() in 05-core then names that minion, so every
//   shot, leap and beam goes there. damage(), checkUnitHit() and unitCenter() know minions too.
//   Mind Control: for one turn the creature changes sides and acts by its own plan. Its friends are its enemies then, and what it summons
//   stays with the player (_ally). With no friend left it turns its own attack on itself (_self).

/* ---------- Minions as targets ---------- */
const MINION_BODY={turret:[58,52],kamikaze:[54,46],sprite:[96,46],hollow:[112,54],relic_companion:[60,42]} // middle above the ground, size
function minionMid(m){
 if(m.kind==='husk'){const w=huskForm(m.rank).w;return [m.x+(m._lx||0),m.y-(m._jumpY||0)-w*.42]}
 const up=(MINION_BODY[m.kind]||[50])[0];return [m._drawX??m.x,m._drawY??m.y-up]
}
const minionSize=m=>m.kind==='husk'?huskForm(m.rank).w*.4:(MINION_BODY[m.kind]||[0,44])[1]
// what a move may want to know of its target
function minionFacts(m){
 const o=m.owner;m.def??=Math.round((o?.def||0)*.5);m.size??=.35
 for(const k of ['shield','at','sp','rage','poison','dot','wither'])m[k]??=0
 m.name??={turret:'Turret',kamikaze:'Kamikaze Beetle',sprite:'Thorn Sprite',hollow:'Hollow Beetle',husk:'Husk'}[m.kind]||m.mDef?.name||'Companion'
 return m
}
const foeMinions=u=>u._self?[]:(B.minions||[]).filter(m=>m.hp>0&&m.team!==u.team&&(m.spawnAnim??1)>=1).map(minionFacts)
function pickPrey(u){
 u._prey=null;if(mode===14||u._charm)return
 const l=foeMinions(u);if(!l.length||rand()>=Math.min(.6,.32+.09*l.length))return
 const w=l.map(m=>(m.dodgesAll?.3:1)/(260+Math.abs(m.x-u.x)));let r=rand()*w.reduce((a,b)=>a+b,0),i=0;while(i<l.length-1&&(r-=w[i])>0)i++
 u._prey=l[i];u.dir=l[i].x>=u.x?1:-1
}
// A shot bursts on the minion it meets
function minionInWay(u,p){
 if(mode===14||p.selfUp||!B.minions?.length)return false
 return B.minions.some(m=>m.hp>0&&m.team!==u.team&&!m.dodgesAll&&checkUnitHit(m,p.x,p.y))
}

/* ---------- Nobody left: no waiting ---------- */
// The time for all minions is set aside before the first one moves. Once the last foe has fallen, the rest of it was an empty pause.
function waitHurry(u){
 if(mode===14||!B.waitHold||u.team!==B.units[0].team||u._self||enemies(u).length){B.clearAt=null;return}
 if(!B.minionsDone&&B.delayed?.length&&B.chosen!==71)return // a spell may still have something to finish
 B.clearAt??=B.elapsed
 if(B.elapsed<B.clearAt+(B.ultShow?1:.7)||B.elapsed>=B.waitHold)return
 // whoever had not moved yet keeps its turn, whoever had its last one goes now; nothing is left over to go off in the next wave
 B.delayed=[];B.ultShow=null
 for(const m of B.minions||[]){m.walkTarget=null;m.goX=null;if(m.hp>0&&(m.turnsLeft<=0||m.pendingDetonate)){evaporateMinion(m);m.hp=0}}
 B.minions=(B.minions||[]).filter(m=>m.hp>0);B.waitHold=B.elapsed-.001
}

/* ---------- Mind Control ---------- */
const CHARM_COL='#ff85f0'
function charmStart(u){
 const by=u.mcTeam??B.units[0].team,mates=u.npc&&alive().some(a=>a!==u&&a.team!==by&&!(a._arrive>0))
 u._charm={team:u.team,by,mult:u.mcMult||1};u._prey=null
 if(mates)u.team=by;else u._self=true
 B.auras.push({kind:'mind_control',u,life:1.1,max:1.85});chime('telegraph')
 label(u,mates?'Fights for you!':'Turns on itself!',CHARM_COL,true)
}
function charmEnd(){for(const u of B.units)if(u._charm){u.team=u._charm.team;u._charm=u._ghost=null;u._self=false}}
// What a charmed creature calls stands by the player from now on, also in the next waves
function allyJoin(m,owner){
 m.team=owner._charm?owner._charm.by:owner.team;m._ally=true;m.summonOwner=null;if(B.run)m.i=B.run.id++
 setTimeout(()=>{if(B?.units.includes(m)&&m.hp>0)label(m,'On your side!','#a8ffb0',true)},650)
}
function alliesOn(h){return B.units.filter(u=>u._ally&&u.hp>0).map((u,i)=>{u.at=(h.at>0?0:h.at||0)+20+i*6;u.poison=0;return u})}

const ALL_WAIT=()=>new Proxy({},{get:()=>9,set:()=>true}) // every special skill is resting: what is left is the plain attack
const CHARM_SKIP=['guard','curl','bubble','shield','aegis','bask','shell','ward','brew','sip','mend','veil_self']
const withRest=(u,cd,fn)=>{const keep=u._b1Cd;u._b1Cd=cd;try{fn()}finally{u._b1Cd=keep}}
// A creature that is to strike itself aims at somebody who is not there; selfAct then bends the shot
const ghostFoe=u=>{const x=clamp(u.x+(u.x>worldW()/2?-620:620),60,worldW()-60);return {x,y:floorAt(x),size:.395,hp:1,max:1,team:-1,def:0,shield:0,at:0,rage:0,sp:0,sta:1,poison:0,name:'',dir:1}}
const ownAi=ai // the plain thinking, without the wrapper below
function selfAct(u){
 if(B.state!=='ready')return
 if(u.npc){u._ghost=ghostFoe(u);try{withRest(u,ALL_WAIT(),()=>ownAi())}finally{u._ghost=null}}
 if(!B.shots.length){ // that move throws nothing: a plain shot then
  B.b1Act=null;B.state='ready';B.aiIntent=null;B.chosen=-1;u._bossAnimT=0;u._jumpY=0;u._curled=false;launch()
 }
 const l=B.shots,[cx,cy]=unitCenter(u),G=520
 l.forEach((p,k)=>{
  const v=540+k*26,T=(v+Math.sqrt(v*v+2*G*Math.max(0,cy-p.y)))/G
  Object.assign(p,{vy:-v,vx:(cx-p.x)/T,selfUp:true,ignoreWind:true,lowGrav:false,homing:0,b1Split:false,clusterSplit:false,dewSkip:false,steers:false,power:p.power*u._charm.mult})
 })
 u.rage=Math.max(0,u.rage-35)
}
{
 const plan=planAiIntent,think=ownAi,end=checkEnd,draw=drawDrop2
 planAiIntent=function(u){
  if(!u._charm){pickPrey(u);return plan(u)}
  if(u._self){u._ghost=ghostFoe(u);try{withRest(u,ALL_WAIT(),()=>plan(u))}finally{u._ghost=null}}
  else{
   const cd={...(u._b1Cd||{})};for(const k of CHARM_SKIP)cd[k]=Math.max(1,cd[k]||0)
   withRest(u,cd,()=>plan(u))
   if(B.aiIntent?.kind==='buff')withRest(u,ALL_WAIT(),()=>plan(u))
  }
  if(!B.aiIntent||B.aiIntent.kind==='buff')B.aiIntent={chosen:-1,kind:'attack',txt:'⚔ ATTACK',col:'#ff9a76',t:0}
 }
 ai=function(){const u=actor();if(u._self)return selfAct(u);think();if(u._charm&&!u._charm.b){u._charm.b=1;for(const p of B.shots)p.power*=u._charm.mult}}
 // the fight is judged by the sides they really belong to
 checkEnd=function(){
  const l=B.units.filter(u=>u._charm&&!u._self);if(!l.length)return end()
  for(const u of l)u.team=u._charm.team
  const over=end();if(!over)for(const u of l)if(u.hp>0&&u._charm)u.team=u._charm.by
  return over
 }
 drawDrop2=function(u){
  for(const a of B.units)if(a._charm&&a.hp>0&&!ultScene()){
   const [x,y]=unitCenter(a);ctx.save();ctx.globalCompositeOperation='lighter';light(x,y,120+10*Math.sin(time*5),CHARM_COL+'44')
   if(S.fx)for(let i=0;i<9;i++){const q=(time*.55+i/9)%1,an=i*2.4+time*1.6;ctx.globalAlpha=Math.sin(q*Math.PI)*.75;fxDot(x+Math.cos(an)*(62-q*22),y+46-q*120,4.2,4.2,i%3?CHARM_COL:'#c9a0ff')}
   ctx.restore()
  }
  return draw(u)
 }
}