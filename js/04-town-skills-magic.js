'use strict';

const atlas6=imageOf('assets/images/atlas6.webp'),music6=[null,null]
if(atlas6?.src)document.documentElement.style?.setProperty("--atlas6","url("+atlas6.src+")")
function play6(battle){
 music6.forEach((a,i)=>{if(!a)return;if(!S.volume||i!==+battle)a.pause();else a.play().catch(()=>toast('Select a supported audio file'))})
}
function song6(i,file){
 if(!file)return
 let a=music6[i];if(a){a.pause();URL.revokeObjectURL(a.src)}
 a=music6[i]=new Audio(URL.createObjectURL(file));a.loop=true;a.volume=.36;play6(!!B)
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
 if(!confirm('Finish '+site6(k)+' now for '+n+' gems?')||!pay(0,0,n))return
 S[e]=now6();tick6(true);return
 }
 if(!confirm(site6(k)+' level '+(v+1)+' · '+(v*500)+' gold · '+timer6(dur6[v])+'\n'+(k==='shop'?'Increase discounts by 4%.':'Unlock recipes and raise rank success by 4 percentage points.')+'\nYou can keep playing during construction.')||!pay(v*500))return
 S[e]=now6()+dur6[v];save();refresh6()
}
function refresh6(){
 if(page==='smith'){renderSmith()}
 else if(!page)home()
 else if(!B&&$('cabinet6'))drawBag()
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
 ['Meteor','Call down three falling meteors'],['Ice spires','Erupt from below and delay foes'],['Mana well','Heal 15 and gain 35 rage'],
 ['Dash','Charge to first contact and knock back'],['Bastion','Shield 45 and reflect damage'],['Resolve','Gain 30 shield and 25 rage'],
 ['Briar lash','Drain a hit and apply venom'],['Sanctum','Shield all allies for 24'],['Bloom','Restore 32 health to all allies']
]
function job6(i){return i<20?Math.floor(i/5):Math.floor((i-20)/3)}
function empower6(i,u,r){
 if(i===21){u.veil=1;u.shield+=15}
 if(i===22){heal(u,18);u.at-=20}
 if(i===24||i===27)u.mirror=true
 if(i===25)heal(u,15)
 if(i===27||i===28)u.shield+=i===27?45:30
 if(i===25||i===28)u.rage=Math.min(100,u.rage+(i===25?35:25))
 if(i===30||i===31)for(let a of alive())if(a.team===u.team){if(i===30)a.shield+=24;else heal(a,32)}
}
const rules6=[['Blitz','10s duel · +45% damage',1,6],['Tempest','Free-for-all · escalating damage',2,14],['Flare rush','5 waves · full rage start · 75% HP',3,20]]
function events6(){
 return rules6.map(([name,info,m,s],j)=>btn(`<strong>${name}</strong><small>${info}</small>+4 tokens`,`start(${m},${s},${j+1})`)).join('')
}
function spectacle6(u,t){
 let c=ctx,cast=B.state==='cast',f=cast?B.elapsed/.24:0
 c.save()
 if(cast||B.state==='ready'&&(B.chosen!==-1||B.charge)){
 let [x,y]=origin(u),col=B.chosen===-2?'#ff8a24':u.npc?'#ff5878':'#6af8ff'
 c.save();c.translate(x,y);c.rotate(t*2+f*2);let r=25+f*38+sin(t*6)*3
 light(0,0,r*1.7,col+'99');c.strokeStyle=col;c.lineWidth=2
 for(let j=0;j<8;j++){c.rotate(Math.PI/4);c.beginPath();c.arc(0,0,r,.1,.66);c.stroke();c.beginPath();c.moveTo(r*.66,0);c.lineTo(r,6);c.lineTo(r+10,0);c.lineTo(r,-6);c.closePath();c.stroke();oval(r+(1-f)*32,0,3,3,'#fffce2')}
 c.restore()
 }
 if(B.state==='flight')for(let p of B.shots)if(p.age>=0){
 c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.vy,p.vx))
 for(let j of [-1,1]){c.beginPath();c.moveTo(5,0);c.quadraticCurveTo(-22,32*j*sin(t*15),-87,j*6);c.strokeStyle='#fff9caaa';c.lineWidth=2.5;c.stroke()}
 c.restore()
 }
 for(let a of B.fx)if(a.boom){
 let q=1-a.life/.59,r=a.rad*Math.sqrt(q),col=['#ffb12c','#57eaff','#abff63'][a.c]
 c.save();c.translate(a.x,a.y);c.globalAlpha=1-q
 for(let j=0;j<16;j++){
 let theta=j*2.4,x=cos(theta)*r*1.55,y=-Math.abs(sin(theta))*r*2.4+q*q*115
 c.save();c.translate(x,y);c.rotate(theta+q*7);c.fillStyle=j%2?col:'#633442';c.fillRect(-4,-8,7,13);c.restore()
 }
 c.scale(1,.32);c.strokeStyle=col;c.lineWidth=9*(1-q);c.beginPath();c.arc(0,0,r*2.1,0,7);c.stroke();c.restore()
 }
 c.restore()
}
function pose6(a){
 if(!S.fx||a!==actor())return 0
 if(B.state==='cast')return sin(Math.PI*B.elapsed/.24)
 if(B.state==='ready'&&(B.charge||B.drag||a.npc))return .38*Math.min(1,B.elapsed*2)
 return 0
}

// Offline music. Keep the files byte-for-byte and unlock on the first gesture.
const score7=['assets/audio/where-the-lanterns-glow.mp3','assets/audio/the-beetles-gambit.mp3']
let unlocked7=false
function audio7(){
 if(unlocked7||typeof Audio==='undefined')return
 unlocked7=true
 score7.forEach((src,i)=>{if(music6[i])return;let a=music6[i]=new Audio(src);a.loop=true;a.volume=.33})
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
const move7=i=>moves7.findIndex(a=>a[2]===i)
function strip7(u,can){
 if(!can)return ''
 return '<div class=strip7>'+moves7.map(([name,h,i,c],j)=>btn(rune(i,22)+' '+(j+5)+' '+name+' '+(u.cd[i]>0?'◷'+u.cd[i]:c),'choose('+i+')',i===B.chosen?'on7':'',u.cd[i]>0||u.sp<c)).join('')+'</div>'
}
function aim7(u,x){
 let v=enemies(u).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0]
 B.mark=clamp(x,18,1902);if(move7(B.chosen)===0)B.mark=v.x
 u.dir=B.mark>=u.x?1:-1
}
function begin7(u,j,rank){
 let x=B.mark??closest(u).x
 if(j===4&&!u.npc&&B.mark==null)x=u.x+u.dir*1800;aim7(u,x)
 x=B.mark
 if(j===3)emit8(15,u.x,u.y-33,305,.78)
 B.magic={j,x,from:u.x,y:u.y,rank,events:0,hit:new Set(),stop:false}
 B.state='magic';B.elapsed=0;B.drag=null;B.charge=false;B.watch=x
 if(!u.npc)B.fired++
 u.kick=1;chime(['shot','ult','ice','quake','rush'][j]);controls()
}
function strike7(m,v,mult){
 let u=actor(),d=Math.max(5,Math.round(u.atk*(1+.16*(m.rank-1))*mult-v.def*.42))
 if(!u.npc)B.dealt+=Math.min(v.hp,Math.max(0,d-v.shield))
 damage(v,d);m.hit.add(v)
 if(v.mirror){v.mirror=false;damage(u,d*.45)}
 if(m.j===0){v.scorch=true;v.poison=2;v.dot=Math.ceil(u.atk*.28)}
 if(m.j===2)v.at+=42
 if(m.j===4){v.x=clamp(v.x+u.dir*122,26,1894);v.at+=24}
}
function crack7(x,w,depth){
 if(B.immovable)return
 for(let i=Math.max(0,Math.ceil(x-w));i<=Math.min(1919,x+w);i++)
 B.h[i]=Math.min(559,B.h[i]+depth*Math.sqrt(Math.max(0,1-((i-x)/w)**2)))
 B.dirty=true;B.lo=0;B.hi=1919
}
function impact7(m,x,w,mult){
 let y=floorAt(x)-25
 for(let v of enemies(actor()))if(Math.abs(v.x-x)<=w)strike7(m,v,mult)
 emit8([6,7,19][m.j],x,y-32,m.j===2?305:243,.74)
 if(m.j===1)crack7(x,75,32)
 if(S.fx){B.shake=m.j===2?3:7;burst(x,y,m.j===2?'#8ffaff':'#ffac57',24)}
 B.fx.push({ring:w,life:.45,x,y,col:m.j===2?'#91eaff99':'#ffac45aa',vx:0,vy:0})
 chime(m.j===2?'ice':'hit')
}
function magicStep7(dt){
 let m=B.magic,{j,x,from}=m,u=actor(),t=B.elapsed
 if(j===4&&!m.stop&&t>.16){
 let to=clamp(from+u.dir*Math.min(1800,(t-.16)*2060),30,1890)
 let v=enemies(u).filter(a=>(a.x-from)*u.dir>=0&&(a.x-to)*u.dir<=48).sort((a,b)=>Math.abs(a.x-from)-Math.abs(b.x-from))[0]
 u.x=v?clamp(v.x-u.dir*43,25,1895):to;u.y=floorAt(u.x);u.moving=1;B.watch=u.x
 if(v){m.stop=t;m.contact=v.x;emit8(10,v.x,v.y-55,211,.49);strike7(m,v,1.53);chime('hit');u.kick=1;if(S.fx){B.shake=10;burst(v.x,v.y-50,'#ffdb5e',38)}}
 }
 if(j===0&&!m.events&&t>=.68){impact7(m,x,86,1.07);m.events++}
 if(j===1)while(m.events<3&&t>=.64+.25*m.events){impact7(m,x+[-76,0,76][m.events],106,.61);m.events++}
 if(j===2&&!m.events&&t>=.48){impact7(m,x,188,1.12);m.events++}
 if(j===3)for(let v of enemies(u))if(!m.hit.has(v)&&Math.abs(v.x-from)<(t-.19)*1800){
  emit8(15,v.x,v.y-22,243,.48);strike7(m,v,.97);crack7(v.x,104,55);chime('hit');if(S.fx){B.shake=12;burst(v.x,v.y,'#dc984f',26)}
 }
 if(t>[1.14,1.68,1.36,1.55,m.stop?m.stop+.39:1.13][j]){
 if(m.hit.size&&!u.npc)B.hits++
 u.rage=Math.min(100,u.rage+(m.hit.size?24:10))
 B.state='wait';B.elapsed=0;B.magic=null
 }
}
function drawMagic7(u){
 let m=B.magic,t=B.elapsed,c=ctx
 if(B.state==='ready'&&move7(B.chosen)>=0&&!u.npc){
 let j=move7(B.chosen),x=B.mark??closest(u).x
 for(let pos of j===3?enemies(u).map(v=>v.x):[x]){
 let y=floorAt(pos),r=[86,182,188,60,43][j]
 oval(pos,y-7,r,12,'#fff39250');c.save();c.strokeStyle=j===2?'#61faff':'#ffdf5f';c.lineWidth=3
 c.beginPath();c.ellipse(pos,y-7,r,12,0,0,7);c.stroke();c.restore()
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
 for(let k=12;k>=0;k--)oval(-k*9,4*sin(k+t*38),30-k*2,28-k*2,k>6?'#fa4525aa':'#ffb330')
 light(0,0,84,'#ffab38');oval(0,0,24,24,j?'#59212b':'#fff69c')
 if(S.fx)draw8(c,j?9:11,0,0,142,p)
 c.restore()
 }
 }
 if(j===2){
 for(let n=-4;n<=4;n++){
 let X=x+n*42,Y=floorAt(X),p=clamp((t-.3-Math.abs(n)*.064)*6,0,1)*clamp((1.36-t)*3,0,1),h=p*(185-19*Math.abs(n))
 c.save();c.translate(X,Y+4);c.rotate(n*.103);light(0,-h*.42,h*.7+1,'#5ddaff93')
 for(let s of [-1,1]){c.fillStyle=s<0?'#308cea':'#b4ffff';c.strokeStyle='#eaffff';c.lineWidth=2;c.beginPath();c.moveTo(0,-h);c.lineTo(s*25*p,-h*.32);c.lineTo(s*18*p,0);c.lineTo(0,-h*.08);c.closePath();c.fill();c.stroke()}
 c.restore()
 }
 }
 if(j===3){
 for(let s of [-1,1])for(let n=0;n<110;n++){
 let X=from+s*n*18,p=(t-.16-n*.01)*2.6;if(X<0||X>1919||p<0||p>1)continue
 let Y=floorAt(X),h=(27+25*Math.abs(sin(n*13)))*sin(p*Math.PI)
 c.fillStyle='#5d3030';c.strokeStyle='#ffae46';c.lineWidth=3;c.beginPath();c.moveTo(X-13,Y+8);c.lineTo(X-9,Y-h);c.lineTo(X+10,Y-h*.77);c.lineTo(X+14,Y+7);c.fill();c.stroke()
 }
 }
 if(j===4){
 if(!m.stop&&t>.16)for(let i=1;i<=9;i++){
 c.globalAlpha=.9-i*.08
 rect(u.x-u.dir*(35+i*12)-(u.dir>0?120:0),u.y-10-i*10,120,3+i%3,i%2?'#ffffbb':'#75efff',2)
 }
 }
 c.restore()
}
function sun7(n){return `<i class="rune" style="width:${n}px;height:${n}px;background-position:0 100%"></i>`}

// CodeManu's 100 px RGBA flipbooks. Frame limits exclude empty trailing cells.
const reels8=[null,...["assets/effects/fx01.png", "assets/effects/fx02.png", "assets/effects/fx03.png", "assets/effects/fx04.png", "assets/effects/fx05.png", "assets/effects/fx06.png", "assets/effects/fx07.png", "assets/effects/fx08.png", "assets/effects/fx09.png", "assets/effects/fx10.png", "assets/effects/fx11.png", "assets/effects/fx12.png", "assets/effects/fx13.png", "assets/effects/fx14.png", "assets/effects/fx15.png", "assets/effects/fx16.png", "assets/effects/fx17.png", "assets/effects/fx18.png", "assets/effects/fx19.png", "assets/effects/fx20.png"].map(imageOf)]
const ends8=[0,75,61,61,73,41,46,61,61,61,31,61,61,61,61,121,61,91,61,86,61]
const uses8=['','Chain spark','Double tap','Frost','Volley','Arcane hit','Fireball','Meteor','Shield','Meteor trail','Dash impact','Burn','Hailstorm','Gravity','Blink','Quake pulse','Sunburst','Venom','Veil','Ice spires','Healing']
function draw8(c,id,x,y,size,t){
 let a=reels8[id]
 if(!a?.naturalWidth||t<0||t>=1)return
 let index=Math.floor(ends8[id]*t),cols=Math.floor(a.naturalWidth/100)
 c.save()
 c.globalAlpha*=Math.min(1,(1-t)*8,t*13)
 c.drawImage(a,index%cols*100+.5,Math.floor(index/cols)*100+.5,99,99,x-size/2,y-size/2,size,size)
 c.restore()
}
function emit8(id,x,y,size=200,duration=.68){
 if(!S.fx||!id)return
 B.fx.push({film:id,x,y,size,life:duration,duration,vx:0,vy:0})
}
function cast8(u,i){
 let id=({0:4,1:12,2:14,3:14,4:2,6:1,7:3,8:18,9:13,10:8,11:8,13:13,14:18,16:2,17:17,18:14,19:1,20:4,21:18,25:12,27:8,28:7,29:17,30:8})[i]
 if(id)emit8(id,u.x,u.y-66,220,.77)
 if(i===30)for(let v of alive())if(v!==u&&v.team===u.team)emit8(8,v.x,v.y-60,215)
}
function hit8(i,k){
 return ({'-2':16,1:19,5:6,6:5,7:19,9:13,13:13,16:17,17:17,18:5,29:17})[i]||[10,20,5,5,16,10,17,3,10,13,1,18][k]||10
}
function gallery8(){
 page='effects'
 modal('Battle effects',`<div class=grid8>${uses8.slice(1).map((s,j)=>`<figure><canvas id="reel${j+1}" width=156 height=100></canvas><figcaption>${s}</figcaption></figure>`).join('')}</div>`,false,'settings()')
}
function project8(){
 for(let j=1;j<=20;j++){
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
