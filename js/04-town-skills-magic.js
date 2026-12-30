'use strict';

const atlas6=imageOf('images/atlas6.webp'),music6=[null,null]
if(atlas6)document.documentElement.style?.setProperty("--atlas6","url("+new URL('images/atlas6.webp',document.baseURI).href+")")
function play6(battle){
 music6.forEach((a,i)=>{if(!a)return;if(!S.volume||i!==+battle)a.pause();else a.play().catch(()=>{if(a.own)toast('Select a supported audio file')})})
}
function song6(i,file){
 if(!file)return
 let a=music6[i];if(a){a.pause();URL.revokeObjectURL(a.src)}
 a=music6[i]=new Audio(URL.createObjectURL(file));a.own=true;a.loop=true;a.volume=.36;play6(!!B)
}
const glyph6=(j,n=40)=>`<i class=glyph6 style="width:${n}px;height:${n}px;background-position:${j*100/3}% 100%"></i>`
const sp6=()=>`<span class=sp6>${glyph6(0,43)} ${S.sp} SP</span>`
const now6=()=>Math.floor(Date.now()/1000),dur6=[0,30,120,600,1800]
const left6=k=>Math.max(0,S[k+'End']-now6()),skip6=k=>Math.ceil(left6(k)/60)
function timer6(n){return Math.floor(n/60)+'m '+String(n%60).padStart(2,'0')+'s'}
function site6(k){return k==='shop'?'Market':'Forge'}
function building6(k){
 let v=S[k],name=site6(k)
 return name+' '+(S[k+'End']?' · '+timer6(left6(k)):' · Lv '+v)
}
function improve6(k){
 if(S[k+'End']&&left6(k)===0){tick6(true);return}
 tick6(true)
 let e=k+'End',v=S[k],n=skip6(k)
 if(v>=5)return
 if(S[e]){
  gameConfirm('Finish Construction','Finish <b>'+site6(k)+'</b> now for <b>'+n+(n===1?' gem':' gems')+'</b>?',()=>{if(!pay(0,0,n))return;S[e]=now6();tick6(true)},'Finish Now',false)
  return
 }
 gameConfirm('Upgrade '+site6(k),'<div class=ig-facts>'+[[k==='shop'?'ui_market':'ui_forge','Level',v+' to '+(v+1)],['ui_gold_coin','Price',(v*500).toLocaleString('en')+' gold'],['ui_quests','Building time',timer6(dur6[v])],[k==='shop'?'ui_sp_star':'prof_forge_mastery',k==='shop'?'Market discount':'Chance to enhance','+4%']].map(([i,l,b])=>'<span>'+atlasIcon(i,36)+l+'<b>'+b+'</b></span>').join('')+'</div>You can keep playing while it is being built.',()=>{if(!pay(v*500))return;S[e]=now6()+dur6[v];save();refresh6()},'Start Upgrade',false)
}
function refresh6(){
 if(page==='smith'){renderSmith()}
 else if(!page)home()
 else if(!B&&page==='inventory')drawBag()
}
let last6=-1
function tick6(force=false){
 let now=now6();if(!force&&now===last6)return;last6=now
 for(let k of ['shop','forge']){
 let end=S[k+'End'];if(!end)continue
 if(end<=now){S[k]=Math.min(5,S[k]+1);S[k+'End']=0;save();refresh6();toast(site6(k)+' completed · Lv '+S[k]);continue}
 let label=$('build'+k),skip=$('skip'+k)
 if(label)label.textContent=building6(k)
 if(skip)skip.textContent=timer6(left6(k))+' · Skip '+skip6(k)+' gems'
 }
}
function buildBtn(k,cl){
 return btn(`<span id="skip${k}">${timer6(left6(k))} · Skip ${skip6(k)} gems</span>`,`improve6('${k}')`,cl)
}
function house6(i,w,h,t){
 let k=i?'shop':'forge',lv=S[k],j=i*2+(lv>=3?1:0),z=.77+lv*.05
 ctx.scale(z,z);ctx.drawImage(atlas6,[0,307,625,919][j],581,[289,314,289,335][j],323,-w/2,-h,w,h)
 if(lv>1){
 ctx.save();ctx.fillStyle=lv>=4?'#ffe276':'#fff4bf';ctx.font='bold 19px serif';ctx.textAlign='center';ctx.shadowColor='#c74419';ctx.shadowBlur=6;ctx.fillText('★'.repeat(lv-1),0,-12);ctx.restore()
 }
 if(S.fx&&(S[k+'End']||lv>=4))for(let n=0;n<10;n++){let f=(t*.65+n*.31)%1;oval(w*.47*sin(n*5),-f*h,3*sin(f*3.14),3*sin(f*3.14),'#ffdc69')}
}
const artSkills=[
 ['Starfall','Two arrows with a wide splash'],['Brushcloak','Dodge and gain 15 shield'],['Trail food','Heal 18 and advance your turn'],
 ['Meteor','Call down three falling meteors'],['Ice spires','Erupt from below and delay foes'],['Mana well','Heal 15 and gain 20 rage'],
 ['Dash','Charge to first contact and knock back'],['Bastion','Shield 45 and reflect damage'],['Resolve','Gain 30 shield and 15 rage'],
 ['Briar lash','Drain a hit and apply venom'],['Sanctum','Shield all allies for 24'],['Bloom','Restore 32 health to all allies']
]
function job6(i){return skillById(i)?.job??0}
function empower6(i,u,r){
 if(i===21){u.veil=1;u.shield+=15}
 if(i===22){heal(u,18);u.at-=20}
 if(i===24||i===27)u.mirror=true
 if(i===25)heal(u,15)
 if(i===27||i===28)u.shield+=i===27?45:30
 if(i===25||i===28)u.rage=Math.min(100,u.rage+(i===25?14:10))
 if(i===30||i===31)for(let a of alive())if(a.team===u.team){if(i===30)a.shield+=24;else heal(a,32)}
}

function spectacle6(u,t){
 let c=ctx,cast=B.state==='cast',f=cast?B.elapsed/(actor()?.type===undefined?CAST_TIME:.24):0
 c.save()
 if((cast&&B.chosen!==-1)||(B.state==='ready'&&(B.chosen===-2||(B.chosen>=0&&skillById(B.chosen)?.kind!=='instant')))){
 let job=u.npc?0:kitOf(u).job||0,pal=['#5eff8a','#6efaff','#ffbe4f','#6effc4','#ff9624','#d45cff'],col=B.chosen===-2?'#ff8a24':u.npc?'#ff5878':(pal[job]||'#6af8ff')
 c.save();c.translate(u.x,u.y-5);c.scale(1,.28);let r=70+f*26+sin(t*6)*3
 c.strokeStyle=col;c.fillStyle=col+'22';c.lineWidth=3.4;c.shadowBlur=16;c.shadowColor=col;c.globalAlpha=.86
 if(job===0){ // Ranger: emerald compass-rose & feathered arrow crests
  c.rotate(t*1.6+f*2);fxDot(0,0,r*.8,r*.8,col+'30');fxRing(0,0,r)
  for(let j=0;j<4;j++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(r*.52,0);c.lineTo(r+14,0);c.moveTo(r+4,-9);c.lineTo(r+15,0);c.lineTo(r+4,9);c.stroke();fxDot(r*.84,18,6,4,'#ffe97d')}
 }else if(job===1){ // Mage: sapphire-cyan arcane hexagram + outer rune ring
  c.rotate(t*1.8+f*2);fxDot(0,0,r*.8,r*.8,col+'30');fxRing(0,0,r)
  c.setLineDash([10,8]);fxRing(0,0,r*.82,r*.82,0,-t);c.setLineDash([])
  for(let rot of [0,Math.PI/3]){c.save();c.rotate(rot);c.beginPath();for(let j=0;j<3;j++){let a=j*2.094;j?c.lineTo(cos(a)*r*.78,sin(a)*r*.78):c.moveTo(cos(a)*r*.78,sin(a)*r*.78)}c.closePath();c.stroke();c.restore()}
 }else if(job===2){ // Guardian: bronze-gold octagonal bastion fortress seal
  c.rotate(t*1.1+f*1.5);c.beginPath();for(let j=0;j<8;j++){let a=j*Math.PI/4;j?c.lineTo(cos(a)*r,sin(a)*r):c.moveTo(cos(a)*r,sin(a)*r)}c.closePath();c.fill();c.stroke()
  fxRing(0,0,r*.72)
  for(let j=0;j<8;j++){let a=j*Math.PI/4;c.beginPath();c.moveTo(cos(a)*r*.72,sin(a)*r*.72);c.lineTo(cos(a)*(r+10),sin(a)*(r+10));c.stroke()}
 }else if(job===3){ // Healer: luminous jade-gold 6-petal lotus mandala
  c.rotate(t*1.2+f*1.8);fxDot(0,0,r*.8,r*.8,col+'30');fxRing(0,0,r)
  for(let j=0;j<6;j++){c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(r*.55,-r*.34,r*.92,0);c.quadraticCurveTo(r*.55,r*.34,0,0);c.stroke();fxDot(r*.96,0,6,6,'#ffe97d')}
 }else if(job===4){ // Bombardier: brass-amber tactical cogwheel & targeting brackets
  c.rotate(t*2.1+f*2);fxDot(0,0,r*.86*.8,r*.86*.8,col+'30');fxRing(0,0,r*.86)
  for(let j=0;j<12;j++){c.rotate(Math.PI/6);c.beginPath();c.moveTo(r*.86,-6);c.lineTo(r+9,-4);c.lineTo(r+9,4);c.lineTo(r*.86,6);c.stroke()}
  c.strokeStyle='#fff0a8';for(let j=0;j<4;j++){c.rotate(Math.PI/2);fxArc(0,0,r*.52,-.3,.3)}
 }else{ // Necromancer: amethyst-magenta occult pentagram & spiked soul-seal
  c.rotate(-t*1.9-f*2);fxDot(0,0,r*.8,r*.8,col+'30');fxRing(0,0,r)
  c.beginPath();for(let j=0;j<5;j++){let a=(j*2%5)*Math.PI*2/5;j?c.lineTo(cos(a)*r*.88,sin(a)*r*.88):c.moveTo(cos(a)*r*.88,sin(a)*r*.88)}c.closePath();c.stroke()
  for(let j=0;j<5;j++){let a=j*Math.PI*2/5;fxDot(cos(a)*r,sin(a)*r,7,7,'#8ef5ff')}
 }
 c.restore()
 }
 if(B.state==='flight')for(let p of B.shots)if(p.age>=0&&p.rawId!==15&&p.rawId!==60&&p.rawId!==31&&!(p.b5&&/^(steam|frost)$/.test(p.b1Proj))){
 c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.vy,p.vx))
 {const a0=c.globalAlpha;for(let j of [-1,1])for(let k=0;k<6;k++){const q=(k+.5)/6,h=32*j*sin(t*15),x=(1-q)*(1-q)*5-44*(1-q)*q-87*q*q,y=2*(1-q)*q*h+j*6*q*q;c.globalAlpha=a0*.42*(1-q*.85);fxDot(x,y,11,2.6-q,p._c||'#fff9ca',Math.atan2(-(h*(2-4*q)+j*12*q),49))}c.globalAlpha=a0} // two blurred wisps
 c.restore()
 }
 for(let a of B.fx)if(a.boom){
 let q=1-a.life/.59,r=a.rad*Math.sqrt(q),col=['#ffb12c','#57eaff','#abff63'][a.c]
 c.save();c.translate(a.x,a.y);c.globalAlpha=1-q
 for(let j=0;j<16;j++){
 let theta=j*2.4,x=cos(theta)*r*1.55,y=-Math.abs(sin(theta))*r*2.4+q*q*115
 c.save();c.translate(x,y);c.rotate(theta+q*7);if(j%2)fxDot(0,0,3.4,9,col);else fxRock(0,0,6.5,'#633442');c.restore()
 }
 c.scale(1,.32);c.strokeStyle=col;c.lineWidth=9*(1-q);fxRing(0,0,Math.max(1,r*2.1));c.restore()
 }
 c.restore()
}
function pose6(a){
 if(!S.fx||a!==actor())return 0
 if(B.state==='cast')return sin(Math.PI*Math.min(1,B.elapsed/.24))
 // Mossback waits until it has chosen, so its wind-up sheet does not swap part way through
 if(B.state==='ready'&&(B.charge||B.drag||a.npc&&(a.type!==4||B.aiIntent)))return .38*Math.min(1,B.elapsed*2)
 return 0
}

// Offline music. Keep the files byte-for-byte and unlock on the first gesture.
const score7=['audio/where-the-lanterns-glow.mp3','audio/the-beetles-gambit.mp3']
let unlocked7=false
function audio7(){
 if(unlocked7||typeof Audio==='undefined')return
 unlocked7=true
 if(!SOUND_FILES)sfxLoad()
 // Phones only let a player that was started by a touch go on: so it begins with silence and gets its song when it has arrived
 const hush='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA='
 score7.forEach((src,i)=>{
  if(music6[i])return;const a=music6[i]=new Audio(SOUND_FILES?src:hush);a.loop=true;a.volume=.33;if(SOUND_FILES)return
  const get=()=>soundPack(`data/music-${i}.json?v=1`).then(u=>{if(music6[i]!==a)return;a.src=u[src];play6(!!B)}).catch(()=>setTimeout(get,30000))
  setTimeout(get,i?6000:0) // the battle song after the village song
 })
 play6(!!B)
}
document.addEventListener('pointerdown',audio7,{capture:true,once:true})
document.addEventListener('keydown',audio7,{capture:true,once:true})
function ink7(j,n){
 return `<i aria-hidden="true" class="${j<4?'coin7':'rune'} ink7" style="width:${n}px;height:${n}px;background-position:${j%4*100/3}% ${Math.floor(j/4)*100/3}%"></i>`
}
const moves7=[
 ['Fireball','Pick a foe · burns for two turns',5,20],
 ['Meteor','Pick ground · three falling strikes',23,40],
 ['Ice spires','Pick ground · delays nearby foes',24,30],
 ['Quake','All enemies · splits the terrain',12,35],
 ['Dash','Pick a direction · charge into the first foe',26,25]
]
const move7=i=>(B&&actor()?.npc)?moves7.findIndex(a=>a[2]===i):-1
function strip7(u,can){
 if(!can)return ''
 return '<div class=strip7>'+moves7.map(([name,h,i,c],j)=>btn(rune(i,22)+' '+(j+5)+' '+name+' '+(u.cd[i]>0?'◷'+u.cd[i]:c),'choose('+i+')',i===B.chosen?'on7':'',u.cd[i]>0||u.sp<c)).join('')+'</div>'
}
function aim7(u,x){
 let v=enemies(u).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0]
 B.mark=clamp(x,18,worldW()-18);if(v&&move7(B.chosen)===0)B.mark=v.x
 u.dir=B.mark>=u.x?1:-1
}
function begin7(u,j,rank){
 let x=B.mark??closest(u).x
 if(j===4&&!u.npc&&B.mark==null)x=u.x+u.dir*1800;aim7(u,x)
 x=B.mark
 if(j===3){
  // Majestic earthquake stomp: double shockwave rings + dense towering dust/smoke eruption!
  B.fx.push({ring:260,life:.68,max:.68,x:u.x,y:u.y-16,col:'#e2b278',vx:0,vy:0})
  B.fx.push({ring:155,life:.50,max:.50,x:u.x,y:u.y-16,col:'#ffd896',vx:0,vy:0})
  if(typeof spawnSmoke==='function')for(let k=0;k<18;k++)spawnSmoke(u.x+(rand()-.5)*170,u.y-10-rand()*18,(rand()-.5)*125,-52-rand()*78,28+rand()*20,k%3===0?'rgba(104,76,54,0.68)':k%2?'rgba(176,138,98,0.62)':'rgba(218,176,126,0.52)',1.35,2.7)
  if(typeof spawnSparks==='function')spawnSparks(u.x,u.y-18,'#ffcf7a',26,380)
  B.quakeWear=Math.min(4,(B.quakeWear||0)+1)
  if(B.quakeWear>=2){B.dirty=true;B.lo=0;B.hi=worldW()}
  B.camPunch=Math.max(B.camPunch||0,0.085);B.shake=22
 }
 B.magic={j,x,from:u.x,y:u.y,rank,events:0,hit:new Set(),stop:false}
 B.state='magic';B.elapsed=0;B.drag=null;B.charge=false;B.watch=x
 if(!u.npc)B.fired++
 u.kick=1;chime(['shot','ult','ice','quake','rush'][j]);controls()
}
function strike7(m,v,mult){
 let u=actor(),d=Math.max(5,Math.round(u.atk*(1+.16*(m.rank-1))*mult-v.def*.42))
 if(!u.npc)B.dealt+=Math.min(v.hp,Math.max(0,d-v.shield))
 damage(v,d);m.hit.add(v)
 if(v.mirror){v.mirror=false;damage(u,d*(v.mirrorPct||.45));v.mirrorPct=0}
 if(m.j===0){v.scorch=true;v.poison=2;v.dot=Math.ceil(u.atk*.28)}
 if(m.j===2)v.at+=42
 if(m.j===4){const x0=v.x;v.x=clamp(v.x+u.dir*50,26,worldW()-26);v.y=floorAt(v.x);v._slide=(v._slide||0)+x0-v.x;v.at+=24} // (_slide: he is seen sliding there)
}
function crack7(x,w,depth,scarKind='char'){
 if(typeof deformTerrain==='function'){deformTerrain(x,w,depth,scarKind);return}
 if(B.immovable)return
 for(let i=Math.max(0,Math.ceil(x-w));i<=Math.min(worldW()-1,x+w);i++){
  let u=Math.abs(i-x)/Math.max(1,w)
  let bell=Math.pow(0.5*(1+Math.cos(Math.PI*u)),1.35)
  B.h[i]=Math.min(860,B.h[i]+depth*bell)
 }
 B.dirty=true;B.lo=0;B.hi=worldW()-1
}
function impact7(m,x,w,mult){
 let y=floorAt(x)-25
 for(let v of enemies(actor()))if(Math.abs(v.x-x)<=w)strike7(m,v,mult)
 emit8([6,7,19][m.j],x,y-32,m.j===2?340:275,.78);if(m.j===0)emit8(22,x,y-28,260,.72)
 if(m.j===1)crack7(x,75,32)
 if(S.fx){B.shake=m.j===2?3:7;burst(x,y,m.j===2?'#8ffaff':'#ffac57',24)}
 B.fx.push({ring:w,life:.45,x,y,col:m.j===2?'#91eaff99':'#ffac45aa',vx:0,vy:0})
 chime(m.j===2?'ice':'hit')
}
function magicStep7(dt){
 let m=B.magic,{j,x,from}=m,u=actor(),t=B.elapsed
 if(j===4&&!m.stop&&t>.16){
 let s=t-.16,to=clamp(from+u.dir*Math.min(worldW()-120,2300*(s-.08*(1-Math.exp(-s/.08)))),30,worldW()-30) // picks up speed, then rushes
 let v=enemies(u).filter(a=>(a.x-from)*u.dir>=0&&(a.x-to)*u.dir<=48).sort((a,b)=>Math.abs(a.x-from)-Math.abs(b.x-from))[0]
 u.x=v?clamp(v.x-u.dir*43,25,worldW()-25):to;u.y=floorAt(u.x);u.moving=1;B.watch=u.x
 if(v){m.stop=t;m.contact=v.x;emit8(10,v.x,v.y-55,260,.58);emit8(24,v.x,v.y-35,240,.65);strike7(m,v,1.53);chime('hit');u.kick=1;if(S.fx){B.shake=10;burst(v.x,v.y-50,'#ffdb5e',38)}}
 }
 if(j===0&&!m.events&&t>=.68){impact7(m,x,86,1.07);m.events++}
 if(j===1)while(m.events<3&&t>=.64+.25*m.events){impact7(m,x+[-76,0,76][m.events],106,.61);m.events++}
 if(j===2&&!m.events&&t>=.48){impact7(m,x,188,1.12);m.events++}
 if(j===3){
  // Majestic continuous earthquake: heavy rumble, seismic camera turbulence & dense billowing smoke clouds!
  if(S.fx&&t<1.40){
   B.shake=Math.max(B.shake||0,14+8*Math.abs(Math.sin(t*25)))
   B.camTiltKick=Math.sin(t*17)*0.017
   let waveDist=Math.max(0,(t-.09)*1380)
   if(typeof spawnSmoke==='function'){
    for(let s of [-1,1]){
     let wx=clamp(from+s*waveDist,20,worldW()-20),wy=floorAt(wx)
     for(let p=0;p<2;p++){
      spawnSmoke(wx+(rand()-.5)*72,wy-10-rand()*16,(rand()-.5)*85,-55-rand()*78,26+rand()*20,p===0?'rgba(108,80,56,0.62)':'rgba(182,144,102,0.56)',1.25,2.6)
     }
    }
   }
  }
  for(let v of enemies(u))if(!m.hit.has(v)&&Math.abs(v.x-from)<(t-.18)*1480){
   emit8(24,v.x,v.y-42,360,.95)
   B.fx.push({ring:260,life:.68,max:.68,x:v.x,y:v.y-18,col:'#e8b87c',vx:0,vy:0})
   B.fx.push({ring:150,life:.48,max:.48,x:v.x,y:v.y-18,col:'#ffe0a6',vx:0,vy:0})
   strike7(m,v,1.35);v.vibe=1.18;crack7(v.x,148,86,'dust');chime('hit')
   if(S.fx){
    B.camPunch=Math.max(B.camPunch||0,0.105);B.shake=24
    burst(v.x,v.y-16,'#d8a46a',40);burst(v.x,v.y-22,'#6e4d36',26)
    if(typeof spawnSparks==='function')spawnSparks(v.x,v.y-28,'#ffd482',30,460)
    if(typeof spawnSmoke==='function')for(let k=0;k<20;k++){
     spawnSmoke(v.x+(rand()-.5)*175,v.y-14-rand()*36,(rand()-.5)*135,-68-rand()*105,30+rand()*24,k%3===0?'rgba(92,66,46,0.72)':k%2?'rgba(174,136,96,0.64)':'rgba(218,178,128,0.54)',1.45,2.8)
    }
   }
  }
 }
 if(t>[1.14,1.68,1.36,1.55,m.stop?m.stop+.39:1.13][j]){
 if(m.hit.size&&!u.npc)B.hits++
 u.rage=Math.min(100,u.rage+(u.npc?m.hit.size?10:4:m.hit.size?RAGE.skill:RAGE.skillMiss))
 B.state='wait';B.elapsed=0;B.magic=null
 }
}
function drawMagic7(u){
 let m=B.magic,t=B.elapsed,c=ctx
 if(B.state==='ready'&&move7(B.chosen)>=0&&!u.npc){
 let j=move7(B.chosen),x=B.mark??closest(u).x
 for(let pos of j===3?enemies(u).map(v=>v.x):[x]){
 let y=floorAt(pos),r=[86,182,188,60,43][j]
 fxDot(pos,y-7,r*.8,11,'#fff39250');c.save();c.strokeStyle=j===2?'#61faff':'#ffdf5f';c.lineWidth=3
 fxRing(pos,y-7,r,12);c.restore()
 textAt('▼',pos,y-105+6*sin(time*7),28,'#ffde52')
 }
 return
 }
 if(!m||B.state!=='magic')return
 let {j,x,from,y}=m
 c.save()
 if(j===0||j===1){
 for(let n=0;n<(j===1?3:1);n++){
 let X=x+(j===1?(n-1)*76:0),Y=floorAt(X)-34,dt=t-(j===1?n*.25:0),p=dt/(j===1?.64:.68)
 if(p<0)continue
 if(p>=1)continue
 let ax=j===1?X+290:from,ay=j===1?-240:y-62
 let a=ax+(X-ax)*p,b=ay+(Y-ay)*p-(j===0?150*sin(p*Math.PI):0)
 c.save();c.translate(a,b);c.rotate(Math.atan2(Y-ay-(j===0?471*cos(p*Math.PI):0),X-ax))
 for(let k=12;k>=0;k--)fxDot(-k*10,3*sin(k+t*38),26-k*1.7,24-k*1.6,k>6?'#ff4518aa':'#ff9a2ec0')
 light(0,0,92,'#ff9b2e')
 if(!(typeof drawVfxCell==='function'&&drawVfxCell('projectiles',5,0,0,88,1,0,1)))oval(0,0,24,24,j?'#59212b':'#fff69c')
 if(S.fx)draw8(c,j?9:11,-14,0,150,p)
 c.restore()
 }
 }
 if(j===2){
 let gx=x,gy=floorAt(gx),gp=clamp((t-.22)*4,0,1)*clamp((1.42-t)*3,0,1)
 if(gp>0){
  c.save();c.strokeStyle='rgba(145,242,255,'+(0.88*gp).toFixed(2)+')';c.lineWidth=3.5;c.shadowBlur=22;c.shadowColor='#38ccff'
  fxRing(gx,gy-4,215*gp,22*gp);c.restore()
  light(gx,gy-82,275*gp,'#32c8ff66')
  light(gx,gy-48,185*gp,'#9ef6ff55')
 }
 for(let n=-4;n<=4;n++){
 let X=x+n*44,Y=floorAt(X),p=clamp((t-.26-Math.abs(n)*.058)*5.8,0,1)*clamp((1.42-t)*2.8,0,1),h=p*(215-20*Math.abs(n))
 if(p<=0.02)continue
 c.save();c.translate(X,Y+6);c.rotate(n*.115)
 light(0,-h*.52,h*.72+18,'#4ee6ff66')
 c.shadowBlur=16;c.shadowColor='#38c8ff'
 // Frosty ground mist cushion under each spire
 oval(0,-4,28*p,9*p,'rgba(195,250,255,0.48)')
 // Left deep-sapphire crystal facet
 c.fillStyle='#1f78db';c.strokeStyle='#d6fbff';c.lineWidth=2.2
 c.beginPath();c.moveTo(0,-h);c.lineTo(-28*p,-h*.34);c.lineTo(-19*p,0);c.lineTo(0,-h*.06);c.closePath();c.fill();c.stroke()
 // Right luminous glacial-cyan crystal facet
 c.fillStyle='#8cf5ff'
 c.beginPath();c.moveTo(0,-h);c.lineTo(28*p,-h*.34);c.lineTo(19*p,0);c.lineTo(0,-h*.06);c.closePath();c.fill();c.stroke()
 // Center pure-white gleaming crystal ridge highlight
 c.fillStyle='rgba(255,255,255,0.82)'
 c.beginPath();c.moveTo(0,-h);c.lineTo(9*p,-h*.38);c.lineTo(0,-h*.14);c.lineTo(-7*p,-h*.38);c.closePath();c.fill()
 // Twinkling ice glints floating around spire tip
 if(p>0.55){oval(sin(t*14+n)*22,-h*.75,4*p,4*p,'#ffffff');oval(-cos(t*11+n)*18,-h*.45,3*p,3*p,'#9ef6ff')}
 c.restore()
 }
 }
 if(j===3){
 // Soft organic earthquake wave: rolling dust clouds, rumbling earth swells & warm fault tremors
 for(let s of [-1,1]){
  let waveDist=Math.max(0,(t-.10)*1350)
  // Soft earthen fault glow ribbon hugging the contour
  c.save();c.globalAlpha=clamp(1-t*0.65,0,0.72)
  c.strokeStyle='rgba(214,158,96,0.58)';c.lineWidth=10;c.lineCap='round';c.beginPath()
  for(let d=0;d<=Math.min(waveDist,1600);d+=26){
   let X=from+s*d;if(X<0||X>worldW()-1)break
   let Y=floorAt(X)+2+Math.sin(d*0.09+t*24)*4
   if(d===0)c.moveTo(X,Y);else c.lineTo(X,Y)
  }
  c.stroke();c.restore()
  // Towering, dense rolling earthquake dust billows & heavy tumbling earth debris
  for(let n=1;n<34;n++){
   let X=from+s*n*48,p=(t-.10-n*.025)*1.42;if(X<0||X>worldW()-1||p<=0||p>=1)continue
   let Y=floorAt(X),arch=Math.sin(p*Math.PI),r=(46+30*Math.abs(sin(n*5.7)))*arch
   c.save();c.globalAlpha*=.72*arch;fxPuff(X,Y-r*0.5,r*1.5,r*1.02,'#8a6648',n*1.7+p,n);c.globalAlpha*=.8;fxPuff(X+r*.3,Y-r*0.86,r*.95,r*.7,'#d8b07e',n-p,n+1);c.restore()
// Heavier tumbling earthen clods & boulder fragments
   for(let k=0;k<3;k++){
    let cx=X+(k-1)*(16+n%11)*p,cy=Y-arch*(46+k*24)-p*14
    c.fillStyle=k===1?`rgba(72,50,36,${(0.88*arch).toFixed(2)})`:`rgba(128,94,66,${(0.82*arch).toFixed(2)})`
    fxRock(cx,cy,5.4+(n+k)%4,c.fillStyle,n+k+p*5)
   }
  }
 }
 }
 if(j===4){
 if(!m.stop&&t>.16){
  // Majestic golden Aegis battering-ram prow ahead of the charging Guardian
  c.save();c.translate(u.x+u.dir*42,u.y-46);c.scale(u.dir,1)
  light(0,0,110,'#ffd25a99')
  c.strokeStyle='#ffe27a';c.lineWidth=8;c.lineCap='round';c.shadowBlur=22;c.shadowColor='#ffb833'
  fxArc(-28,0,54,-1.15,1.15)
  c.strokeStyle='#ffffff';c.lineWidth=3.5
  fxArc(-22,0,50,-0.96,0.96)
  c.restore()
  for(let i=1;i<=10;i++){
   c.globalAlpha=.88-i*.075
   let len=165-i*9
   rect(u.x-u.dir*(24+i*16)-(u.dir>0?len:0),u.y-10-i*9,len,4+i%2,i%2?'#ffdf78':'#fff4c2',3)
  }
 }
 }
 c.restore()
}
function sun7(n){return `<i class="rune" style="width:${n}px;height:${n}px;background-position:0 100%"></i>`}

// 100 px RGBA flipbooks (fx01-fx20 CodeManu + fx21-fx34 Drop 2 open-licensed sheets). Frame limits exclude empty trailing cells.
const reels8=[null,...Array.from({length:34},(_,i)=>`effects/fx${String(i+1).padStart(2,'0')}.png`).map(u=>imageOf(u))]
const ends8=[0,75,61,61,73,41,46,61,61,61,31,61,61,61,61,121,61,91,61,86,61,26,30,30,30,30,24,30,30,24,30,30,26,7,30]
const uses8=['','Chain spark','Double tap','Frost','Volley','Arcane hit','Fireball','Meteor','Shield','Meteor trail','Dash impact','Burn','Hailstorm','Gravity','Blink','Quake pulse','Sunburst','Venom','Veil','Ice spires','Healing','Cluster explosion','Solar fire ring','Napalm flames','Magma eruption','EMP electric ring','Frost cyclone','Soul wisps','Shadow tendrils','Chrono wheel','Starlight bloom','Laser streaks','Star puff','Arcane burst','Flame cross']
// The frames are small: each is enlarged once, softened, with its cell edges faded out, and kept. Playback blends from frame to frame and adds a glow.
const _soft8=new Map()
function frame8(id,index){
 const key=id*100+index;let cv=_soft8.get(key);if(cv)return cv
 const a=reels8[id],cols=Math.floor(a.naturalWidth/100),N=256,sx=index%cols*100+.5,sy=Math.floor(index/cols)*100+.5
 cv=document.createElement('canvas');cv.width=cv.height=N;const q=cv.getContext('2d');q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high'
 q.filter='blur(3.2px)';q.drawImage(a,sx,sy,99,99,0,0,N,N);q.filter='blur(1.1px)';q.globalAlpha=.5;q.drawImage(a,sx,sy,99,99,0,0,N,N);q.filter='none';q.globalAlpha=1
 const g=q.createRadialGradient(N/2,N/2,N*.4,N/2,N/2,N*.53);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');q.globalCompositeOperation='destination-in';q.fillStyle=g;q.fillRect(0,0,N,N)
 if(id===23||id===24||id===28){const b=N*(id===28?.87:.735);q.globalCompositeOperation='source-atop';const w=q.createLinearGradient(0,b-N*.3,0,b);w.addColorStop(0,'rgba(255,140,40,'+(id===24?.42:0)+')');w.addColorStop(1,id===28?'rgba(196,64,190,.75)':'rgba(255,120,24,.8)');q.fillStyle=w;q.fillRect(0,0,N,N);q.globalCompositeOperation='destination-in';q.translate(N/2,b-N*.36);q.scale(1.02,.72);const f=q.createRadialGradient(0,0,N*.2,0,0,N*.5);f.addColorStop(0,'#000');f.addColorStop(.4,'rgba(0,0,0,.85)');f.addColorStop(.75,'rgba(0,0,0,.35)');f.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=f;q.fillRect(-N,-N,N*2,N*2)} // flames and tendrils melt into the ground
 if(_soft8.size>140)_soft8.delete(_soft8.keys().next().value);_soft8.set(key,cv);return cv
}
// Three films were bare rings; in battle they are painted live instead: 8 shield, 10 impact, 15 quake
function live8(id,x,y,size,t){
 if(id!==8&&id!==10&&id!==15)return false
 const out=1-Math.pow(1-t,3),al=Math.min(1,t*14,(1-t)*2.4)
 ctx.save();ctx.globalAlpha*=al
 if(id===8){
  const r=size*(.17+.1*out);fxDome(x,y,r,'#7fdcff');ctx.strokeStyle='#8fe6ff';ctx.lineWidth=3.4*(1-t*.5);fxRing(x,y,r);ctx.strokeStyle='#ffe9a6';ctx.lineWidth=2
  for(let k=0;k<3;k++)fxArc(x,y,r*1.13,t*3+k*2.094,t*3+k*2.094+1.15);fxGloss(x,y,r,'#d8f6ff')
 }else{
  const col=id===10?'#ffd98a':'#9ae860',hot=id===10?'#fff3cf':'#e4ffc0',r=size*(id===10?.04+.24*out:.08+.3*out),seed=(x*7.3+y)%6.28,n=id===10?11:14
  if(t<.5){ctx.save();ctx.globalAlpha*=1-t*2;fxDot(x,y,size*.13*(1-t),size*.13*(1-t),col);fxGlint(x,y,size*.3*(1-t),hot,seed);ctx.restore()}
  ctx.strokeStyle=col;ctx.lineWidth=1+6*(1-t);fxRing(x,y,r)
  if(id===15){ctx.save();ctx.globalAlpha*=.5;ctx.lineWidth=1+3*(1-t);fxRing(x,y,r*.68);ctx.restore()}
  ctx.globalCompositeOperation='lighter';const a=ctx.globalAlpha
  for(let k=0;k<n;k++){const b=seed+k*6.283/n+sin(k*4.1)*.22,q=.7+.5*Math.abs(sin(k*2.7)),d=r*(.55+.7*q*out),l=size*(.03+.05*q)*(1-t);ctx.globalAlpha=a*(1-t);fxDot(x+cos(b)*d,y+sin(b)*d,l,1.9,k%3?col:hot,b)}
 }
 ctx.restore();return true
}
function draw8(c,id,x,y,size,t){
 let a=reels8[id]
 if(t<0||t>=1)return
 if(c===ctx&&live8(id,x,y,size,t))return
 if(!a?.naturalWidth)return
 const n=ends8[id],f=n*t,i=Math.floor(f),mix=f-i,al=Math.min(1,(1-t)*8,t*13),h=size/2,A=frame8(id,i),Z=i+1<n?frame8(id,i+1):null
 c.save();const base=c.globalAlpha*al
 c.globalAlpha=base*(Z?1-mix*mix:1);c.drawImage(A,x-h,y-h,size,size);if(Z){c.globalAlpha=base*mix*(2-mix);c.drawImage(Z,x-h,y-h,size,size)}
 c.globalCompositeOperation='lighter';c.globalAlpha=base*.2;c.drawImage(A,x-h*1.04,y-h*1.04,size*1.04,size*1.04)
 c.restore()
}
function emit8(id,x,y,size=200,duration=.68){
 if(!S.fx||!id)return
 B.fx.push({film:id,x,y,size,life:duration,duration,vx:0,vy:0})
}
function cast8(u,i,rawId){
 if([1,3,4,11,12,15,43,48,49,52,54].includes(rawId))return
 let rawCast=({13:25,31:26,33:24,60:33})[rawId]
 let id=rawCast||({0:4,1:12,2:14,3:14,6:1,7:3,8:18,9:13,10:8,11:8,13:13,14:18,17:17,18:14,19:1,20:4,21:18,25:12,27:8,28:7,29:17,30:8})[i]
 if(id)emit8(id,u.x,u.y-66,220,.77)
 if(i===30)for(let v of alive())if(v!==u&&v.team===u.team)emit8(8,v.x,v.y-60,215)
}
function hit8(i,k,rawId){
 let rawHit=({13:25,15:13,31:26,33:24,48:21,49:21,52:23,54:34,60:33})[rawId]
 if(rawHit)return rawHit
 return ({'-2':16,1:19,5:6,6:5,7:19,9:13,13:13,16:17,17:17,18:5,29:17})[i]||[10,20,5,5,16,10,17,3,10,13,1,18][k]||10
}
function gallery8(){
 page='effects'
 modal('Battle effects',`<div class=grid8>${uses8.slice(1).map((s,j)=>`<figure><canvas id="reel${j+1}" width=156 height=100></canvas><figcaption>${s}</figcaption></figure>`).join('')}</div>`,false,'settings()')
}
function project8(){
 for(let j=1;j<reels8.length;j++){
 let c=$('reel'+j)?.getContext('2d')
 if(c){c.clearRect(0,0,156,100);draw8(c,j,78,50,109,(time*.66+j*.073)%1)}
 }
}
// Replace page content in one paint, retaining the active window and preview bitmap.
function show8(html){
 let old=M.firstElementChild
 if(!old||!M.replaceChildren){M.innerHTML=html;return}
 let t=document.createElement('template');t.innerHTML=html.trim()
 let next=t.content.firstElementChild
 if(!next)return
 let preview=old.querySelector('#preview'),slot=next.querySelector('#preview')
 if(slot&&preview&&slot.width===preview.width&&slot.height===preview.height)slot.replaceWith(preview)
 if(old.tagName===next.tagName&&old.id===next.id&&old.className===next.className){
  old.replaceChildren(...next.childNodes)
 }else M.replaceChildren(next)
}
