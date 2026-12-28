// Bramblebound 0.9 - What a good shot earns. Only the player's own aimed shots count, in every mode; skills that need no aim neither add nor take away.
//   Streak: every turn in a row with a hit adds 5%, up to 25%. A turn whose shots all miss ends it.
//   Bullseye: the path of the shot runs through the middle of the body, +10% and a little Rage. It also pushes, like a critical hit.
//   Long shot: up to 15% for distance.   Trick shot: 15% for a hit after a bounce.
// Together never more than 50%. Whoever is pushed into a pit, water or lava is hurt by the fall and drops a few coins.

const SHOT={step:.05,streak:.25,bull:.10,rage:3,far:.15,farFrom:900,farTo:1900,trick:.15,cap:.50,push:46,fall:.10}
const streakBonus=u=>Math.min(SHOT.streak,(u?.streak||0)*SHOT.step)
// How near the path of the shot passes the middle of the body, from 0 (through it) upwards, in body heights
function shotOff(v,p){
 const [cx,cy]=unitCenter(v),n=Math.hypot(p.vx,p.vy)||1
 return Math.abs((cx-p.x)*p.vy-(cy-p.y)*p.vx)/n/Math.max(60,(v.size||.4)*230)
}
// The factor for this hit. Words appear once a turn, however many arrows fly.
function shotBonus(u,v,p,direct,head){
 if(!human(u)||B.state!=='flight')return 1
 if(p.steers)return 1+streakBonus(u) // a missile that finds its own way earns nothing for aim
 const a=u._aim??={},say=(k,m,c)=>{if(!a[k]){a[k]=1;label(v,m,c)}}
 let b=streakBonus(u)
 if(direct&&!head&&shotOff(v,p)<.16){b+=SHOT.bull;p.bull=true;if(!a.bull)u.rage=Math.min(100,u.rage+SHOT.rage);say('bull','Bullseye!','#ffe46b')}
 const far=clamp((Math.abs(v.x-(p.startX??u.x))-SHOT.farFrom)/(SHOT.farTo-SHOT.farFrom),0,1)*SHOT.far
 b+=far;if(far>=SHOT.far*.66)say('far','Long shot','#a8e4ff')
 if(p.bounced||p.cardBounce||p.frostSkimmed){b+=SHOT.trick;say('trick','Trick shot!','#c8ff9a')}
 return 1+Math.min(SHOT.cap,b)
}
const shotPit=x=>isInCrater(x)||!!B.fluid&&B.fluid.d[clamp(Math.round(x/B.fluid.DX),0,B.fluid.N-1)]>10
// After the damage: v was struck while standing at x0
function shotPush(u,v,p,x0,pit0,crit){
 if(!human(u)||v.hp<=0||v.boss||v.type===DUMMY||typeof ENEMY_3STATE!=='undefined'&&ENEMY_3STATE[v.type]?.flying)return
 if(v.x===x0&&(p.bull||crit)&&!u._aim?.push){(u._aim??={}).push=1;const to=clamp(v.x+(Math.sign(v.x-u.x)||u.dir)*SHOT.push,40,worldW()-40);v._slide=(v._slide||0)+v.x-to;v.x=to}
 if(Math.abs(v.x-x0)<12||pit0||!shotPit(v.x))return
 const coins=B.local||B.training||v._fell?0:12+Math.floor(stage/2);v._fell=true
 label(v,B.fluid?B.fluid.type==='lava'?'Into the lava!':'Into the water!':'Into the pit!','#ffb86b',true);chime('terrain');if(S.fx)spawnDebris(v.x,floorAt(v.x),12,1)
 if(coins){S.g+=coins;B.fx.push({x:v.x,y:v.y-60,vx:0,vy:-60,msg:`+${coins} gold`,col:'#ffe28a',life:1.5,size:22})}
 const fall=Math.max(4,Math.round(v.max*SHOT.fall));if(!B.local)B.dealt+=Math.min(v.hp,fall);damage(v,fall,u)
}
// The turn is over: the streak grows or ends
function streakTurn(u){
 if(!human(u)||!u._aim)return
 const was=u.streak||0;u.streak=u._aim.hit?was+1:0;u._aim=null
 if(was>1&&!u.streak)label(u,'Streak lost','#c9bfae')
}
function streakBadge(){
 const u=human(actor())?actor():B.units[0],n=u?.streak||0;if(!n)return ''
 return `<div class="streak-badge ${n*SHOT.step>=SHOT.streak?'full':''}" title="Every turn in a row with a hit adds 5% damage, up to 25%">${_fIco('ui_quests',26)}<b>${n}</b><span>${n>1?'hits in a row':'hit'}</span><em>+${Math.round(streakBonus(u)*100)}%</em></div>`
}
