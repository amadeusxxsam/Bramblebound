'use strict';

const badge=(i,n=50)=>`<i aria-hidden="true" class="pin" style="width:${n}px;height:${n}px;background-position:${i%4*100/3}% ${Math.floor(i/4)*100/3}%"></i>`
const rune=(i,n=48)=>i>=20&&i<32?ink7(i-16,n):`<i class="rune" aria-hidden="true" style="width:${n}px;height:${n}px;background-position:${i%5*25}% ${Math.floor(i/5)*25}%"></i>`
const bpNow=()=>{let a=stats();return a[0]*8+a[1]*5+a[2]+a[3]*2+a[4]+a[5]+a[6]}
function village(){
 let qs=missions(),daily=qs.find(v=>v[1]>=v[2]&&!S.claims[v[3]]),stage=Math.min(104,S.clears),task=daily?'Claim reward':'Next stage'
 let roof=(x,y,w,h,label,fn)=>`<button class="roof plain" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" onclick="${fn}"><span>${label}</span></button>`
 let top=(label,glyph,fn)=>`<button class="cog" title="${label}" aria-label="${label}" onclick="${fn}">${glyph}</button>`
 return `<div class=village>
 <div class=garland><span class=realm>${'Frostbell Village'}</span>
 ${wallet()}
 <div class=tools>${top('Gear upgrades','⚒','upgradeBench()')}${top('Sound',S.volume?'♫':'×♫','S.volume=!S.volume;home()')}${top('Settings','⚙','settings()')}</div></div>
 <button class="identity plain" onclick="profile()"><canvas id=face width=150 height=150></canvas><span class=lvl>${S.lv}</span><div>${S.name}<br><small>${jobs()[S.job]} ${S.reb?'✦'+S.reb:''}</small><div class=progress><i style="width:${S.xp/need()*100}%"></i></div><span class=rating>${'Power'} ${bpNow()}</span></div></button>
 ${town()}
 <button class="plain onstage" title="${'Your ant'}" aria-label="${'Your ant'}" onclick="profile()"></button>
 <div class=woodpost><button class=plain onclick="mapOpen()">Adventure</button><button class=plain onclick="arena()">Arena</button></div>
 <div class=notice>
 <button class="plain questlink" onclick="${daily?'quests()':'mapOpen()'}">${badge(daily?4:14,63)}<div><b>${task}</b><br>${daily?daily[0]:(stage+1)+' · '+worlds()[Math.floor(stage/5)]}</div></button>
 </div>
 <nav class=quick>${'Hero|Bag|Market|Craft|Upgrade|Skills|Quests'.split('|').map((s,i)=>btn((i===5?glyph6(0,63):i===4?material(14,57):badge([0,1,5,6,0,2,3][i],i===1?80:68))+'<span>'+s+'</span>'+(i===6&&daily||i===5&&S.sp?'<sup class=dot>'+(i===5?S.sp:'!')+'</sup>':''),['profile()','inventory(0)','inventory(1)','workshop()','upgradeBench()','skills()','quests()'][i],'plain')).join('')}</nav>
 </div>`
}
function lookout(){
 page='lookout'
 modal('The lookout',`<div class="stack center"><div class="box flex center">${badge(12,95)}<div>${'Stages cleared'} <b>${S.clears} / 105</b><br>${'Stars collected'} <b>${Object.values(S.stars).reduce((s,n)=>s+n,0)} / 525</b></div></div>
 <div class="row box">${'Storm trails'} <b>${Object.keys(S.paths).length} / 21</b></div>
 <div class="row box">${'Collection'} <b>${S.bag.length} / 104</b></div>
 <div class="flex center">${btn('Adventure','mapOpen()','green')}${btn('Arena','arena()')}</div></div>`,true)
}
function light(x,y,r,c){
 let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'#ffab3400');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}
function fieldShape(x,s){
 let r=s%5,d=x/1920
 let h=[454+32*sin(12*d-2)+34*cos(6.28*d-3.14)+24*cos(18*d),
 455+72*cos(6.28*d)+19*sin(18*d),
 451-68*cos(6.28*d)+32*cos(d*19)+10*sin(d*26),
 451+64*sin(16*d+2)+20*cos(28*d),
 460+65*sin(d*5.1-1.1)-17*cos(d*16)][r]
 return clamp(h+18*sin(x*.017+s*.7)+9*cos(x*.029+s)+16*sin(x*.012+s)+6*sin(x*.04+s),353,536)
}
const decor=imageOf('assets/images/decor.webp')
function prop(n,x,y,w,flip=1){
 if(!decor?.naturalWidth)return
 let top=[0,394,814],height=[389,417,437],row=Math.floor(n/3)
 ctx.save();ctx.translate(x,y);ctx.scale(flip,1);ctx.drawImage(decor,n%3*418+1,top[row],415,height[row],-w/2,-w,w,w);ctx.restore()
}
function landscape(t){
 let f=world%3,z=f*3
 let wash=ctx.createLinearGradient(0,75,0,550)
 wash.addColorStop(0,'#0e112433');wash.addColorStop(.38,'#27254714');wash.addColorStop(.85,'#17153499')
 ctx.fillStyle=wash;ctx.fillRect(0,-210,1920,850)
 for(let a of alive()){
 let sh=ctx.createRadialGradient(a.x,a.y-70,5,a.x,a.y-70,148)
 sh.addColorStop(0,'#160e30b8');sh.addColorStop(1,'#160e3000')
 ctx.fillStyle=sh;ctx.fillRect(a.x-148,a.y-218,296,296)
 }
 if(S.fx)for(let j=0;j<55;j++){
 let x=(j*193+t*(B.wind*.41+14)+sin(t+j)*10)%1920;if(x<0)x+=1920
 let y=(j*139+(f===2?-1:1)*t*(13+j%8*3))%580;if(y<0)y+=580
 ctx.globalAlpha=.48+.31*cos(j+t*2)
 if(f===0){ctx.save();ctx.translate(x,y);ctx.rotate(j+t);oval(0,0,4.5,1.85,j%2?'#ffdb53':'#f59722');ctx.restore()}
 else oval(x,y,j%3+1,j%3+1,f===2?'#ffab27':'#efffff')
 }ctx.globalAlpha=1
 for(let j=0;j<10;j++){
 let x=[3,269,329,448,570,730,787,916,1007,1278][j]*1.5+(j&&j!==9?29*sin(stage*8+j*3):0),w=[154,86,54,86,55,93,61,92,71,175][j],i=[0,2,0,1,2,0,2,2,1,0][j]
 if(Math.abs(floorAt(x)-B.initial[Math.floor(x)])>25)continue
 let y=floorAt(x)+w*.16
 prop(z+i,x,y,w,j%2===0?-1:1)
 if(i===1&&f===1||i===2&&f===2)light(x,y-w*.65,38+sin(t*7)*5,'#ffa0359b')
 }
}
function hudMarkup(can,label){
 let u=actor(),v=closest(u),a=u.team===0?u:v,b=u.team===0?v:u
 function side(h,l){
 return `<div title="${bestiaryHint(h)}" class="duelist ${l?'ally':'rival'} ${u===h?'lit':''}"><canvas width=134 height=134 id="peer${h.i}"></canvas><div class=seat><div class=duelname>${h.name}</div><div class="life"><i id="life${h.i}" style="width:${100*h.hp/h.max}%"></i><span id="health${h.i}">${h.hp} / ${h.max}</span></div><div class=fury><i id="fury${h.i}" style="width:${h.rage}%"></i></div></div></div>`
 }
 let action=(i,j)=>`<button aria-label="${skillName(i)}" title="${skillName(i)} · ${desc(i)}" class="skillkey ${B.chosen===i?'armed':''}" onclick="choose(${i})" ${!can||u.cd[i]>0||u.sp<costSkill(i)||i===19&&u.revive?'disabled':''}>${rune(i,55)}<sup>${j+1}</sup><span>${u.cd[i]>0?'◷ '+u.cd[i]:costSkill(i)+' ⚡'}</span><b>${skillName(i)}</b></button>`
 let w='Calm|Breeze|Rain|Storm'.split('|')[B.weather]
 let hint=can?(B.chosen===-1?'Drag to aim · 5–9 then click terrain to cast':B.chosen===-2?'Sunburst':desc(B.chosen)):u.name+' · '+(B.state==='ready'?'Aiming…':B.state==='magic'?moves7[B.magic.j][0]:'In flight')
 let lock=can?'':'disabled',l=can?u:B.units[0]
 return `<div id=arena></div><div id=timeline title="Projected order • Stamina, skills and hits may change upcoming turns"></div><button class="scope" onclick="lens=!lens;controls()">${lens?'Wide view':'Follow'} · V</button>
 <div class="battlelabel"><button class="round" title="${'Pause'}" onclick="pause()">Ⅱ</button><div>${label}<small>${'Turn'} ${B.turn}</small></div></div>
 <div class=clash>${side(a,true)}<div id=clock></div>${side(b,false)}</div>
 <div class=wind>${badge(14,58)}<div>${w}<small>${B.wind===0?'—':B.wind<0?'◀':'▶'} ${Math.abs(B.wind)}</small></div></div>
 <div class=console>
 <div class=readout><div class=energy><span id=stam></span><span id=ragemeter></span></div><div class=hint>${can&&move7(B.chosen)>=0?moves7[move7(B.chosen)][1]:hint}</div>${strip7(u,can)}</div>
 <div class=consoleRow>
 <div class=stride><button id=left aria-label="${'Move left'}" ${lock}>◀</button><button onclick="actor().dir*=-1" aria-label="${'Turn around'}" ${lock}>↻</button><button id=right aria-label="${'Move right'}" ${lock}>▶</button></div>
 <label class=dial><div class=arc><i id=needle></i><strong id=adeg></strong></div><input aria-label="Angle" id=angle type=range min=5 max=85 value=${l.angle} oninput="actor().angle=+this.value" ${lock}></label>
 <label class=charge><span>${'Power'} <b id=pval></b></span>
 <div class=scale><i id=meter></i><input aria-label="Power" id=power type=range min=10 max=100 value=${l.power} oninput="actor().power=+this.value" ${lock}></div>
 <div class=ticks>${seq(10).map(k=>'<span>'+(10*k+10)+'</span>').join('')}</div></label>
 <div class=skillbar>${S.load.map(action).join('')}
 <button class=skillkey onclick="potion()" ${!can||B.potion||S.potions===0||u.hp===u.max||mode===4?'disabled':''}>${art(23,54)}<span>×${S.potions}</span><b>${'Heal'}</b></button>
 <button class="skillkey sun ${B.chosen===-2?'armed':''}" onclick="choose(-2)" ${!can||u.rage<100?'disabled':''}>${sun7(54)}<span id=sunload></span><b>${'Burst'}</b></button></div>
 <button class="natural gold shoot" onclick="launch()" ${lock}>${move7(B.chosen)>=0?'Cast':'Fire'}</button></div></div>`
}
function faces(){
 for(let h of B.units){
 let p=$('peer'+h.i)
 if(!p||!p.width)continue
 let q=p.getContext('2d');q.clearRect(0,0,134,134);ant(q,67,167,.65,1.4,{...h.gear,dir:h.team===0?1:-1,portrait:true})
 }
}
function numbers(){
 if(!B)return
 if(!$('angle')||!B.units.length)return
 let u=actor(),v=u.npc?B.units[0]:u
 let tick=[B.turn,B.state,Math.ceil(B.time),v.angle,v.dir,Math.round(v.power*10),Math.round(v.sp),v.rage,...B.units.map(x=>x.hp)].join('|')
 if(tick===B.lastRead)return
 B.lastRead=tick;orderBar()
 $('clock').textContent=B.state==='ready'?(S.clock||B.rule===1?Math.ceil(B.time):'∞'):'✦'
 $('clock').style.color=(S.clock||B.rule===1)&&B.time<6?'#ff9174':'#fff3b0'
 $('adeg').textContent=v.angle+'°';$('pval').textContent=Math.round(v.power)+'%'
 $('angle').value=v.angle;$('power').value=v.power
 $('needle').style.transform='rotate('+(v.dir>0?-v.angle:v.angle-180)+'deg)'
 $('meter').style.width=((v.power-10)/.9)+'%'
 $('stam').textContent='Stamina  '+Math.round(v.sp)+'/'+v.sta
 $('ragemeter').textContent='Rage  '+v.rage+'%'
 $('sunload').textContent=v.rage+'%'
 for(let h of B.units){
 if(!$('life'+h.i))continue
 $('life'+h.i).style.width=(h.hp*100/h.max)+'%'
 $('health'+h.i).textContent=h.hp+' / '+h.max
 $('fury'+h.i).style.width=h.rage+'%'
 }
}
function targeting(u){
 const x=u.x,y=u.y-52,a=u.angle*Math.PI/180
 ctx.save();ctx.translate(x,y);ctx.scale(u.dir,1)
 ctx.beginPath();ctx.arc(0,0,88,-Math.PI/2,0)
 ctx.lineWidth=2;ctx.strokeStyle='#fff9c685';ctx.stroke()
 for(let j=0;j<=18;j++){
 let r=-j*Math.PI/36,s=j%3===0?78:83
 ctx.beginPath();ctx.moveTo(s*cos(r),s*sin(r));ctx.lineTo(89*cos(r),89*sin(r));ctx.stroke()
 }
 ctx.rotate(-a);ctx.beginPath();ctx.moveTo(106,0);ctx.lineTo(83,-8);ctx.lineTo(88,0);ctx.lineTo(83,8);ctx.closePath();ctx.fillStyle='#ffcb24';ctx.strokeStyle='#551a11';ctx.stroke();ctx.fill()
 ctx.restore()
}
function comet(p,c){
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(p.vy,p.vx))
 ctx.beginPath();ctx.moveTo(16,0);ctx.quadraticCurveTo(0,-16,-50,-1);ctx.quadraticCurveTo(-7,15,16,0);ctx.fillStyle='#fff5c3';ctx.fill()
 if(p.i===-2||p.k===3||p.k===7||p.k===9||p.i===6||p.i===7){
 ctx.rotate(p.age*7);for(let j=0;j<6;j++){ctx.rotate(1.047);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(5,-10);ctx.lineTo(0,-25);ctx.lineTo(-5,-10);ctx.fill()}
 oval(0,0,9,9,'#fff')
 }else if(p.k===0){ctx.fillStyle='#784728';ctx.fillRect(-18,-2,30,4);ctx.fillStyle='#c4fe39';ctx.beginPath();ctx.moveTo(23,0);ctx.lineTo(6,-9);ctx.lineTo(6,9);ctx.fill();ctx.strokeStyle='#4e260e';ctx.lineWidth=2;ctx.stroke()}
 else{oval(0,0,12,12,'#471126');oval(0,0,10,10,c);oval(4,-4,4,3,'white')}
 ctx.restore()
}
function impact(f){
 let t=1-f.life/.59,r=f.rad*(.25+1.24*Math.sqrt(t)),clr=[['#e43317','#ff8c0a','#fffdaf'],['#3d37ce','#65dfff','#fff'],['#125f4e','#94ff2a','#fcffb5']][f.c]
 ctx.save();ctx.translate(f.x,f.y);ctx.rotate(t*.35)
 ctx.globalAlpha=1-t*t
 for(let j=0;j<3;j++){
 ctx.beginPath()
 for(let k=0;k<32;k++){let a=k*Math.PI/16,d=r*(1-j*.24)*(k%2?.4:1+sin(k*26)*.29)
 ctx.lineTo(cos(a)*d,sin(a)*d)}
 ctx.closePath();ctx.fillStyle=clr[j];ctx.fill()
 }
 ctx.globalAlpha=Math.sin(t*Math.PI)*.87
 for(let j=0;j<9;j++){
 let a=j*6.28/9,d=(1+t)*r*.55
 oval(cos(a)*d,sin(a)*d-t*45,r*.24,r*.20,'#2e203590')
 oval(cos(a)*d,sin(a)*d-t*45-4,r*.2,r*.14,clr[j%2])
 }
 ctx.restore()
}
function starRow(n){
 return seq(5).map(j=>`<svg width=54 height=54 viewBox="0 0 64 64" style="--lag:${j*.11}s;filter:${j<n?'drop-shadow(0 2px 2px #350518b0)':'saturate(0) brightness(.47)'}"><path fill="#ed7c04" stroke="#6e2816" stroke-width="5" stroke-linejoin="round" d="M32 3 41 21 61 24 46 39 50 60 32 50 13 60 17 39 3 24 23 21Z"/><path fill="#ffdb24" d="M32 3 41 21 61 24 46 39 50 56 32 46 13 56 17 39 3 24 23 21Z"/><path fill="#fff7a7" d="M32 4 32 32 23 21ZM4 24 32 32 17 39ZM32 32 41 21 60 24Z"/><path fill="#ffad00" d="M32 32 32 46 13 56ZM32 32 46 39 50 56Z"/></svg>`).join('')
}
function results({local,win,text,stars,xp,g,o,token,frag}){
 ui.innerHTML=''
 let who=local?alive()[0]||B.units[0]:B.units[0]
 B.champ=who;B.finishAt=time
 let label=mode===3?'Wave '+B.wave:mode?'Arena':worlds()[world]+'  ·  '+(stage+1)
 let nUp=S.lv-B.startLv
 let metrics=[['Turns',B.turns],['Hits',B.hits+' / '+B.fired],['Direct damage',B.dealt]]
 let loot=[[money(0,39),g],[money(2,39),o],[art(23,39),win?1:0],[money(3,39),token],[art(24,38),frag],[money(1,39),(B.gems||0)+3*nUp]]
 M.innerHTML=`<section class="report ${win||local?'win':'losses'}">
 <div class=corona></div>
 <div class=herozone><div class=sunrays></div><canvas id=victor width=460 height=480></canvas><div class=ranktitle>${who.name} · ${'Lv.'} ${S.lv}</div>
 <div class=metrics>${metrics.map(([k,v])=>'<span>'+k+'<br><strong>'+v+'</strong></span>').join('')}</div></div>
 <div class=record>
 <h2>${label}</h2>
 ${local?'<div class="duelcup">'+badge(12,177)+'</div>':`<div class=starrow>${starRow(stars)}</div>
 <div class=xpbox><div class=row><strong>${nUp>0?'Level up!'+'  '+S.lv:'Level '+S.lv}</strong><b>+${xp} XP</b></div><div class=progress><i style="width:${100*S.xp/need()}%"></i></div><span>${S.xp} / ${need()} XP</span></div>
 <div class=earnings>${loot.filter(a=>a[1]).map(a=>'<span>'+a[0]+' +'+a[1]+'</span>').join('')}</div>
 ${win?`<div class=haul>${[1,2,5,...B.drops].map(j=>material(j,30)+" +"+(j===1?3:j===2||j===5?2:1)).join(" ")}</div><div id=loot><div>Pick a chest</div><div class="flex center">${seq(4).map(j=>`<button class=chest aria-label="${'Chest'} ${j+1}" style="--lag:${j*.14}s" onclick="loot(${j})">${badge(4,65)}</button>`).join('')}</div></div>`:'<div class=solace>'+'Upgrade your gear at the forge and try again.'+'</div>'}`}</div>
 <div class="ribbon ${text.length>11?'long':''}"><h1>${text}</h1>${badge(win||local?12:13,149)}</div>
 <div class=pathways>${btn('Village','home()','natural')}${local?'':btn('Craft','home();workshop()','natural')}${btn('Replay','start(mode,stage,B.rule)','natural')}${!mode&&win&&stage<104?btn('Next stage','start(0,stage+1)','natural green'):''}</div></section>`
}
function celebrate(t){
 let p=$('victor');if(!p?.width||!B.champ)return
 let q=p.getContext('2d');q.clearRect(0,0,460,480)
 let gear=B.champ.gear,w=B.champ.hp>0
 ant(q,223,452-(w?Math.max(0,Math.sin(t*4))*23:0),1.32,t,{...gear,dir:1,show:false})
 if(!S.fx||!w)return
 for(let j=0;j<42;j++){
 let x=(j*241+sin(t+j)*27+460)%460,y=((t-B.finishAt)*(40+j%7*13)+j*97)%480
 q.save();q.translate(x,y);q.rotate(j+t*3);q.fillStyle=['#ffa429','#fffcad','#69efff','#ff524b'][j%4];q.fillRect(-2,-5,5+2*cos(t*8+j),11);q.restore()
 }
}

const houses=imageOf('assets/images/houses.webp'),tiles=[[302,235,203,178,'Forge & Craft','workshop()'],[678,212,237,165,'Market','inventory(1)'],[1098,233,180,183,'Lookout','lookout()'],[215,456,235,218,'Skills','skills()'],[619,585,232,210,'Quests','quests()']]
let litHouse=-1,hoverAt=0
function town(){
 litHouse=-1
 return tiles.map(([x,y,w,h,title,fn],i)=>`<button class="roof plain" style="left:${x}px;top:${y+20}px;width:${w}px;height:${h+12}px" onpointerenter="litHouse=${i}" onpointerleave="litHouse=-1" onclick="${fn}"><span id="build${i===0?'forge':i===1?'shop':i}">${i<2?building6(i?'shop':'forge'):title}</span></button>`).join('')
}
function townPaint(t){
 let night=G.className==='night'
 if(S.fx){
 for(let j=0;j<85;j++){
 let [x,y,l]=[[975,264,75],[901,83,72],[1004,522,69],[929,337,98],[974,570,52]][j%5],f=(t*1.08+j*.618)%1
 ctx.globalAlpha=.48*sin(f*3.14);oval(x+(j%5===1?-39:6)*f+sin(j*51)*24,y+f*l,1.1,5+2*sin(j),'#c6ffff')
 }
 for(let j=0;j<12;j++){
 let f=(j*.67+t*.38)%1
 ctx.globalAlpha=.8*sin(f*3.14);oval(180+cos(j*4)*79,579+sin(j*3)*43,12*f,1,'#c8ffff')
 }ctx.globalAlpha=1
 }
 for(let [i,[x,y,w,h]] of tiles.entries()){
 if(!houses?.naturalWidth)continue
 let a=t*(1.1+i*.17)+i,hover=i===litHouse
 ctx.save();ctx.translate(x,y);oval(0,-9,w*.48,17,'#22204673')
 let swell=hover?1.04:1
 ctx.scale(swell,swell+(S.fx?.009*sin(a):0));ctx.rotate(S.fx?.007*cos(a):0)
 if(i<2&&atlas6?.naturalWidth)house6(i,w,h,t);else ctx.drawImage(houses,i%3*512,Math.floor(i/3)*512,512,512,-w/2,-h,w,h)
 if(night) {ctx.globalCompositeOperation='source-atop';ctx.fillStyle='#13195448';ctx.fillRect(-w/2,-h,w,h)}
 ctx.globalCompositeOperation='lighter'
 light(i===0?15:0,-h*(i===2?.7:.32),w*(hover?.47:.29)+sin(t*5)*4,i===3?'#ac40ff83':night?'#ff882695':'#ff9c3834')
 if(i===0&&S.fx)for(let k=0;k<7;k++){let u=(t*.44+k/7)%1;ctx.globalAlpha=.3*sin(3.14*u);oval(20+42*u+5*sin(11*u),-h+9-56*u,6+13*u,7+9*u,'#ffe7d9')}
 if(i===3&&S.fx)for(let k=0;k<12;k++){let u=(t*.43+k/12)%1;ctx.globalAlpha=sin(3.14*u);oval(sin(u*11)*23,-69-u*68,2,2,'#ffd0ff')}
 ctx.restore()
 }
 if(houses?.naturalWidth)ctx.drawImage(houses,1024,512,512,512,888,236,379,308)
 for(let [x,y] of [[740,292],[386,243],[511,98],[377,342],[1014,454],[531,574],[581,319],[654,320]])light(x,y,(night?51:30)+cos(t*4+x)*4,night?'#ff9e37bb':'#ffcd5655')
 let a=(1+sin(.41*t))*.5
 ant(ctx,358+155*a,466-132*a,.145,t+1,{tone:2,dir:cos(.41*t)>0?1:-1,gear:[0,0,0,0,2,0,3],move:.65,show:false})
 ant(ctx,855+104*cos(.48*t),265-56*cos(.48*t),.143,t+2,{tone:4,gear:[0,0,1,0,2],dir:sin(.48*t)>0?-1:1,move:.74,show:false})
 ant(ctx,617,331,.298,t,appearance())
 if(S.fx)for(let j=0;j<110;j++){let v=j%5,x=(j*343+t*(8+v*3)+sin(t*.89+j)*22)%1280,y=(j*433+t*(17+v*9))%730;oval(x,y,.8+v*.46,.9+v*.46,'#ffffff9e')}
}
const money=(i,n=32)=>ink7(i,n)

let fOrder=0,ownedOnly=false
let noiseBuffer
function chime(event){
 if(!S.volume||!window.AudioContext)return
 try{
 ac??=new AudioContext()
 if(ac.state==='suspended')ac.resume().catch(()=>{})
 const t=ac.currentTime
 function voice(type,a,b,d,v,delay=0){
 let h=t+delay,g=ac.createGain(),n
 if(type==='air'){
 if(!noiseBuffer){noiseBuffer=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);let data=noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=2*rand()-1}
 n=ac.createBufferSource();n.buffer=noiseBuffer
 let f=ac.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(a,h);f.frequency.exponentialRampToValueAtTime(b,h+d);n.connect(f);f.connect(g)
 }else{
 n=ac.createOscillator();n.type=type;n.frequency.setValueAtTime(a,h);n.frequency.exponentialRampToValueAtTime(b,h+d);n.connect(g)
 }
 g.gain.setValueAtTime(.0001,h);g.gain.exponentialRampToValueAtTime(v,h+.008);g.gain.exponentialRampToValueAtTime(.0001,h+d);g.connect(ac.destination);n.start(h);n.stop(h+d+.02)
 }
 if(event==='ice'){[987,1480,1975,2489].forEach((v,i)=>voice('sine',v,v*.85,.44,.1,i*.046));voice('air',8400,2000,.28,.18)}
 else if(event==='quake'){for(let i=0;i<5;i++)voice('air',360,55,.45,.34,i*.19)}
 else if(event==='rush'){voice('air',260,6400,.36,.42);voice('sine',120,570,.28,.09)}
 else if(event==='shot'){
 let k=B?.units[B.index]?.gear?.kind||0
 if(k===1||k===7){for(let i=0;i<4;i++)voice('sine',380+i*145,940+i*250,.16,.13,.045*i)}
 else if(k===4||k===8){voice('sine',116,28,.55,.44);voice('air',840,72,.42,.24)}
 else if(k===3||k===9){voice('triangle',1046,523,.49,.11);voice('sine',1568,784,.51,.12,.065)}
 else if(k===2||B?.chosen===0||B?.chosen===1){for(let i=0;i<3;i++)voice('sine',560+130*i,140,.22,.16,i*.095)}
 voice('air',6400,250,.42,.35);voice('triangle',170,610,.18,.14);voice('sine',112,42,.3,.25)}
 else if(event==='hit'){voice('air',4200,110,.67,.49);voice('sine',143,34,.57,.46);voice('triangle',81,27,.81,.2,.045);voice('air',900,110,.64,.29,.12)}
 else if(event==='ult'){for(let i=0;i<7;i++)voice('sine',165*1.26**i,330*1.26**i,.75,.105,.1*i);voice('air',440,6900,1.38,.18,.4);voice('sine',60,32,.8,.46,1.02)}
 else if(event==='metal'){voice('air',8000,380,.13,.25);[523,1203,2027].forEach((a,j)=>voice('sine',a,a*.99,.62,.13/(j+1),.033))}
 else if(event==='win'||event==='lose'||event==='loot'){(event==='win'?[392,523,659,784,1046]:event==='loot'?[784,988,1318]:[392,329,220]).forEach((a,i)=>{voice('triangle',a,a,.58,.13,.093*i);voice('sine',a/2,a/2,.75,.11,.093*i)})}
 else{voice('triangle',405,206,.09,.052);voice('air',2700,100,.068,.075)}
 }catch{}
}
function sound(hz){chime(hz===165?'hit':hz===610?'shot':hz===180?'ult':hz===380?'win':hz===260?'lose':hz===580?'loot':hz===650||hz===720?'metal':'tap')}
function globe(w=Math.min(20,Math.floor(S.clears/5))){
 page='map';world=w
 let names=['The approach','High ground','Crosswinds','Twin ambush','Crown guardian'],Y=[58,28,53,25,49]
 modal('Adventure  ·  '+S.clears+'/105',`<div class="row"><button onclick="globe(${w-1})" ${w?'':'disabled'}>‹</button><select aria-label="World" onchange="globe(+this.value)">${worlds().map((s,j)=>'<option value="'+j+'" '+(w===j?'selected':'')+'>'+(j+1)+' · '+s+'</option>').join('')}</select><button onclick="globe(${w+1})" ${w<20?'':'disabled'}>›</button></div>
 <div class="chart" style="background-position:center ${w%3*50}%"><svg viewBox="0 0 1000 300"><path d="M100 174 Q210 3 300 84 T500 159 T700 75 T900 147" stroke="#361623" stroke-width="11" fill="none"/><path d="M100 174 Q210 3 300 84 T500 159 T700 75 T900 147" stroke="#ffe49a" stroke-width="6" stroke-dasharray="6 9" fill="none"/></svg>
 ${seq(5).map(j=>{let s=w*5+j;return `<button class="plain waypoint ${s===S.clears?'here':''}" onclick="start(0,${s})" style="left:${10+j*20}%;top:${Y[j]}%" ${s>S.clears?'disabled':''}><strong>${s+1}</strong><b>${names[j]}</b>${s>S.clears?'Locked':s===S.clears?'Play':'★'.repeat(S.stars[s]||0)}</button>`}).join('')}</div>
 <div class=row>${btn(S.paths[w]?'Trail cleared':'Storm trail  ·  12 gems','start(7,'+(w*5+2)+')','sm',S.clears<w*5+2||S.paths[w])}${btn('Controls',"help('globe(world)')")}${btn('Continue  ·  '+Math.min(105,S.clears+1),'start(0,'+Math.min(104,S.clears)+')','green')}</div>`)
}
const identity=['Precision • +4 agility and extra rage on hits','Arcane • +5 attack and rage on skills','Bastion • +6 defense and extra rage when hit','Bloom • +20 HP and rage when healing']
function branches(job=S.job,id=job*5){
 page='skills'
 let n=id<20?id%5:5+(id-20)%3,rank=S.skills[id]||0,pr=[-1,0,-1,2,1,4,2,3],use=S.load.includes(id),ok=job===S.job||job===S.second
 let lock=j=>!ok||pr[j]!==-1&&(S.skills[job*5+pr[j]]||0)<2
 modal('Skill tree   '+sp6(),`<div class="row"><div class=tabs>${jobs().map((j,i)=>btn(j,'branches('+i+')',job===i?'sel':'')).join('')}</div>${btn('Change class','profile()','sm')}</div>
 <div class="arbor"><div class="limbs" style="--hue:${job*70}deg">
 <svg viewBox="0 0 575 340"><g stroke="#c68a47" stroke-width="6" fill="none"><path d="M46 170 C86 170 69 52 130 52 H508"/><path d="M46 170 C86 170 69 267 130 267 H508 M130 267 Q171 160 265 160"/></g></svg>
 <div class=root>${badge([14,2,7,15][job],73)}</div>
 ${seq(8).map(j=>{let i=j<5?job*5+j:20+job*3+j-5;return `<button class="plain node ${id===i?'focus':''} ${lock(j)?'dormant':''}" style="left:${[130,258,130,386,386,508,265,508][j]}px;top:${[52,52,267,267,52,52,160,267][j]}px" onclick="branches(${job},${i})">${rune(i,51)}<b>${skillName(i)}</b><small>${'◆'.repeat(S.skills[i]||0)+'◇'.repeat(3-(S.skills[i]||0))}${S.load.includes(i)?'  ✓':''}</small></button>`}).join('')}</div>
 <div class="box center stack">${rune(id,68)}<h3>${skillName(id)} · ${rank}/3</h3>
 <div>${desc(id)}<br>${costSkill(id)} stamina · 2 turns cooldown</div>
 ${btn(!ok?'Requires '+jobs()[job]:lock(n)?'Requires '+skillName(job*5+pr[n])+' II':rank===3?'Max rank':'Learn  ·  '+(rank+1)+' SP','learn('+id+')','green',lock(n)||rank===3||S.sp<=rank)}
 ${btn(use?'Remove':'Equip  ·  '+S.load.length+'/4','toggleSkill('+id+','+job+');branches('+job+','+id+')','',!ok||!rank||!use&&S.load.length>=4)}
 </div></div><div class="row"><small>${identity[job]}</small><div class=flex>${S.load.map(i=>btn(rune(i,37),'branches('+job6(i)+','+i+')','plain')).join('')}</div></div>`)
}
function learn(i){let job=job6(i),v=S.skills[i]||0;if((job!==S.job&&job!==S.second)||v===3||S.sp<=v)return;S.sp-=v+1;S.skills[i]=v+1;save();chime('loot');branches(job,i)}
let lens=false
function tracking(dt){
 let u=actor(),shot=B.shots.find(p=>p.age>=0)
 if(shot)B.watch=shot.x
 let target=shot?shot.x:B.state==='wait'?B.watch:u.x+u.dir*275
 let z=shot||B.state==='wait'? .81:lens?1:2/3
 if(B.state==='ready'&&keys.q)target=closest(u)?.x??target
 if(keys.q&&B.state==='ready')z=1
 if(B.state==='magic'||B.state==='ready'&&move7(B.chosen)>=0){target=960;z=2/3}
 let smooth=1-Math.exp(-dt*8)
 B.zoom+=(z-B.zoom)*smooth
 B.pan+=((target||960)-B.pan)*smooth
 let margin=640/B.zoom;B.pan=clamp(B.pan,margin,1920-margin)
}
function weather(t){
 if(!S.fx)return
 if(B.wind){
 ctx.save()
 for(let j=0;j<13;j++){
 let x=((t*B.wind*7+j*215)%1490+1490)%1490-105,y=141+((j*97)%285)+9*sin(j+t*3)
 ctx.globalAlpha=.32+.21*sin(t*4+j)
 ctx.lineWidth=1.5;ctx.strokeStyle='#dfffff';ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-B.wind*.55,y-6,x-B.wind*1.13,y+4);ctx.stroke()
 }
 ctx.restore()
 }
 if(B.weather===3&&t%4.7<.15)rect(0,0,1280,595,'#c6eaff35')
}
function solar(t,u){
 let z=B.elapsed,p=Math.min(1,z*3.7),f=Math.max(0,(z-1.11)*3.4)
 ctx.save();ctx.globalAlpha=Math.max(.01,1-f)
 rect(0,0,1280,596,'#150d34e8')
 ctx.save();ctx.translate(640,300)
 for(let j=0;j<62;j++){
 ctx.save();ctx.rotate(j*2.4+z*.4)
 let d=(j*51+z*420)%790
 rect(d,0,d*.45,2+j%4,j%2?'#ffb63893':'#ab89e25a')
 ctx.restore()
 }
 ctx.scale(p,p)
 light(0,0,423,'#ff9429fd')
 for(let i=0;i<3;i++){
 ctx.rotate(z*(i===1?-3:1));ctx.strokeStyle=['#ffe098','#ff7e29','#ffcf68'][i];ctx.lineWidth=4
 let r=166+i*39;ctx.beginPath();ctx.arc(0,0,r,0,6.29);ctx.stroke()
 for(let j=0;j<16;j++){ctx.rotate(Math.PI/8);ctx.fillStyle='#ffee8a';ctx.beginPath();ctx.moveTo(r-12,0);ctx.lineTo(r,6);ctx.lineTo(r+15,0);ctx.lineTo(r,-6);ctx.fill()}
 }
 ctx.restore()
 ant(ctx,640-160*(1-p),465+12*sin(z*7),1.13*p,t,{...u.gear,kick:f})
 textAt('S U N B U R S T',640,525,48,'#ffdd67')
 if(z>1)light(640,286,Math.max(10,(z-1)*2700),'#fffedfff')
 ctx.restore()
}

// Orthographic mesh viewer, with a depth buffer for browsers running without WebGL.
const pieces={}
function piece(name){
 if(pieces[name])return pieces[name]
 let [n,b]=meshSource[name],bytes=Uint8Array.from(atob(b),c=>c.charCodeAt(0))
 return pieces[name]={n,pts:new Float32Array(n*6),m:new Int16Array(bytes.buffer,0,n*6),norm:new Int8Array(bytes.buffer),bytes,idx:new Uint16Array(bytes.buffer,n*12)}
}
function inspect3D(isBag=false){
 let eq=(isBag?dress:S.eq).slice()
 let returnFn=isBag?'drawBag()':'profile()'
 let back=M.innerHTML
 let hide=false
 M.innerHTML='<div class="studio"><div class="row"><h2>'+S.name+' • 3D</h2><button class="round" id=back3>×</button></div><canvas width=620 height=515 id=spin></canvas><div class="row"><button id=less>−</button><button id=bare>Hide gear</button><button id=front>Front view</button><button id=more>+</button></div><small>Drag to rotate and tilt  ·  Scroll to zoom</small></div>'
 let canvas=$('spin'),q=canvas.getContext('2d'),w=620,h=515,frame=q.createImageData(w,h),rgb=frame.data,zbuf=new Float32Array(w*h)
 let yaw=.37,pitch=.13,zoom=1,gesture=null,job=false
 $('back3').onclick=()=>{M.innerHTML=back;if(isBag)drawBag();else profile()}
 function paintMesh(){
 job=false;if(!canvas.isConnected)return
 zbuf.fill(-999);rgb.fill(0)
 let eqt=hide?[]:appearance(eq).gear,sz=116*zoom
 let list={torso:0,head:0,eyes:0,[eqt[2]?'cap':'hair']:2}
 for(let [k,id] of Object.entries({mask:3,tunic:4,shield:1,neck:8,bracelet:11}))if(eqt[id])list[k]=id
 for(let f of [-1,1]){
 list[(eqt[5]?'glove':'hand')+f]=5;list[(eqt[6]?'boot':'foot')+f]=6
 if(eqt[7])list['wing'+f]=7
 let r=f===1?10:9;if(eqt[r])list['ring'+f]=r
 }
 let C=cos(yaw),D=sin(yaw),E=cos(pitch),F=sin(pitch)
 for(let [key,id] of Object.entries(list)){
 let {n,pts:p,m,norm:N,bytes:b,idx}=piece(key)
 let a=([0,0,99,235,-69][eqt[id]||0]||0)*Math.PI/180,U=cos(a),V=sin(a)
 for(let k=0,j=0;k<n;k++,j+=6){
 let l=j*2,x=m[j]/6000,y=m[j+1]/6000,z=m[j+2]/6000-1.88,d=D*x+C*y
 p[j]=310+sz*(x*C-y*D);p[j+1]=260-sz*(z*E+d*F);p[j+2]=z*F-d*E
 x=N[l+6]/127;y=N[l+7]/127;z=N[l+8]/127;d=D*x+C*y
 let nx=x*C-y*D,ny=z*E+d*F,nz=z*F-d*E,L=Math.max(0,-.42*nx+.67*ny+.61*nz),spec=Math.pow(Math.max(0,-.26*nx+.35*ny+.9*nz),18)
 let r=b[l+9],g=b[l+10],bl=b[l+11],avg=.299*r+.587*g+.114*bl
 let lit=.65+.5*L,edge=35*Math.pow(1-Math.abs(nz),3)+spec*47
 if(key==='eyes'&&avg<100)edge*=.13
 p[j+3]=lit*(avg+U*(r-avg)+V*(g-bl)*.61)+edge
 p[j+4]=lit*(avg+U*(g-avg)+V*(bl-r)*.4)+edge
 p[j+5]=lit*(avg+U*(bl-avg)+V*(r-g)*.92)+edge+9*(1-L)
 }
 for(let j=0;j<idx.length;j+=3){
 let A=idx[j]*6,B=idx[j+1]*6,C=idx[j+2]*6,x=p[A],y=p[A+1],u=p[B]-x,v=p[B+1]-y,r=p[C]-x,s=p[C+1]-y,det=u*s-v*r
 if(Math.abs(det)<.002)continue
 let left=Math.max(0,Math.ceil(x+Math.min(0,u,r))),right=Math.min(w-1,x+Math.max(0,u,r)),low=Math.max(0,Math.ceil(y+Math.min(0,v,s))),high=Math.min(h-1,y+Math.max(0,v,s))
 let inv=1/det
 for(let Y=low;Y<=high;Y++)for(let X=left;X<=right;X++){
 let f=((X-x)*s-(Y-y)*r)*inv,g=((Y-y)*u-(X-x)*v)*inv,e=1-f-g
 if(e<-.00002||f<-.00002||g<-.00002)continue
 let i=Y*w+X,t=p[A+2]*e+p[B+2]*f+p[C+2]*g
 if(zbuf[i]>=t)continue
 zbuf[i]=t
 for(let channel=0;channel<3;channel++){let k=channel+3;rgb[i*4+channel]=p[A+k]*e+p[B+k]*f+p[C+k]*g}rgb[i*4+3]=255
 }
 }
 }
 q.putImageData(frame,0,0)
 }
 function repaint(){if(!job){job=true;requestAnimationFrame(paintMesh)}}
 canvas.onpointerdown=e=>{gesture=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)}
 canvas.onlostpointercapture=()=>gesture=null
 canvas.onpointermove=e=>{if(gesture){yaw=gesture[2]+(e.clientX-gesture[0])*.013;pitch=clamp(gesture[3]+(e.clientY-gesture[1])*.01,-1.45,1.45);repaint()}}
 function mag(n){zoom=clamp(zoom+n,.7,1.6);repaint()}
 canvas.onwheel=e=>{e.preventDefault();mag(-Math.sign(e.deltaY)*.1)}
 $('less').onclick=()=>mag(-.12);$('more').onclick=()=>mag(.12)
 $('front').onclick=()=>{yaw=0;pitch=0;zoom=1;repaint()}
 $('bare').onclick=()=>{hide=!hide;$('bare').textContent=hide?'Show gear':'Hide gear';repaint()}
 repaint()
}
