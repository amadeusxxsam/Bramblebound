'use strict';

const fauna=imageOf('assets/images/fauna.webp')
const species=[
 ['Briarhorn',18,62,468,391,'Shell armor',6,4],
 ['Sporewick',510,18,483,443,'Poison spores',7,6],
 ['Lunaflutter',1025,19,492,445,'Frost delay',8,7],
 ['Cindergrub',14,620,480,296,'Seed volley',9,2],
 ['Mossback',510,493,491,457,'Quake',10,4],
 ['Ruby Queen',1024,476,508,487,'Venom sting',11,6],
 ['Thornwing',0,1,310,286,'Briar venom',7,6],
 ['Honeybolt',314,0,305,283,'Triple pollen',9,2],
 ['Reefclaw',620,3,308,280,'Iron shell',6,3],
 ['Hexcoil',931,0,323,283,'Gravity spell',10,9],
 ['Embertail',0,298,302,284,'Fire trail',9,4],
 ['Snowfang',305,295,283,289,'Frost bite',8,7],
 ['Basalt King',591,293,330,290,'Seismic ram',10,4],
 ['Dawnfire',922,288,332,303,'Rebirth',11,11]
]
function creatureAt(s,idx,wave,boss){
 if(boss)return [4,5,12,13][(Math.floor(s/5)+(mode===5?2:mode===6?3:0))%4]
 if(mode&&mode!==7||s>=5)return [6,7,8,9,10,11,0,1,2,3][(s+idx-1+wave-1+(mode?mode:5))%10]
 return (s+(mode===3?wave-1:idx-1)+Math.floor(s/5))%4
}
function wildUnit(a){
 if(!a.npc)return a
 let type=creatureAt(stage,a.i,B.wave,a.boss),[name,,,,,trait,drop,kind]=species[type]
 a.name=name+' · NPC';a.gear={monster:type,kind};a.type=type
 B.drops.add(drop)
 if(type===13)a.revive=1
 if(type===8){a.def+=6;a.shield=10}
 if(type===0){a.def+=4;a.shield=5}
 if(type===2)a.agi+=3
 if(type===4){a.def+=5;a.agi-=1}
 if(type===5)a.agi+=2
 return a
}
function petArt(c,x,y,size,t,o){
 if(!fauna?.naturalWidth)return
 let k=o.monster,[,sx,sy,w,h]=species[k],profile=o.portrait,moth=[2,7,13].includes(k)
 let height=(profile?126:size*[248,280,255,195,253,248,263,205,213,240,234,235,271,261][k]),width=height*w/h
 let float=moth&&!profile?height*.15+6*sin(t*4):0
 let dir=o.dir??1
 c.save();c.translate(x,profile?131:y);c.scale(-dir,1)
 if(!profile){c.fillStyle='#150e2377';c.beginPath();c.ellipse(0,0,width*.46,8,0,0,7);c.fill()}
 let hit=o.hit||0,cast=o.kick||0
 c.translate((hit-cast)*height*.1-(-1)*(o.windup||0)*height*.14,-float-hit*14)
 if(!profile)c.rotate((-1)*(o.windup||0)*-.19+hit*.15-cast*.105+(moth?.048*sin(t*3):.017*sin(t*2+k)))
 c.drawImage(k>=6?atlas6:fauna,sx,sy,w,h,-width*.5,-height,width,height)
 if(S.fx&&!profile){
  let hue=['#d4ff5c','#ffb844','#a4ffff','#ff9139','#59fff7','#ff7a8d'][k%6]
  for(let j=0;j<5;j++){
   let a=(t*.57+j*.23)%1;c.globalAlpha=.72*sin(a*Math.PI);c.fillStyle=hue
   c.beginPath();c.arc(sin(j*2.6+t)*width*.52,-height*a,1.3+j*.34,0,7);c.fill()
  }
 }
 c.restore()
}
function portraitOf(id,a){
 let e=$(id);if(!e?.width)return
 let c=e.getContext('2d');c.clearRect(0,0,134,134)
 ant(c,67,167,.65,1.4,{...a.gear,dir:a.team===0?1:-1,portrait:true})
}
function turnDelay(a,spent,skill){return (100+spent*.45-(skill===8?48:0))*20/(10+a.agi)}
function forecast(){
 let u=actor(),nodes=alive().map(a=>({a,at:a.at})),out=[]
 if(!nodes.length||!enemies(u).length)return []
 let first=nodes.find(n=>n.a===u)
 if(first)first.at+=turnDelay(u,u.sta-u.sp+(B.state==='ready'?costSkill(B.chosen):0),B.chosen)
 for(let i=0;i<5;i++){
  let n=nodes.reduce((a,b)=>a.at<=b.at?a:b)
  out.push(n.a);n.at+=turnDelay(n.a,0,-1)
 }
 return out
}
function orderBar(){
 let el=$('timeline');if(!el||!B||B.state==='end')return
 let queue=forecast(),u=actor(),all=queue.slice(0,1),key=u.i+'_'+all.map(a=>a.i+'-'+a.type).join('/')
 if(key===B.orderCache)return
 B.orderCache=key
 if(!queue.length){el.innerHTML='';return}
 el.innerHTML=all.map((a,i)=>`<span class="turnChip ${a.team?'foe':''}" title="${'Next turn'} · ${a.name}"><canvas width=134 height=134 id="turn${i}"></canvas>${i<2?'<span><small>'+('NEXT')+'</small><b>'+a.name.replace(' · NPC','')+'</b></span>':''}</span>`).join('')
 all.forEach((a,i)=>portraitOf('turn'+i,a))
}
function bestiaryHint(u){return u.type===undefined?'':species[u.type][5]+' • Drops '+matNames[species[u.type][6]]}


const matNames=['Ore','Heartwood','Silk','Star alloy','Boss shard','Amber resin','Shell plate','Spore cap','Moth wing','Sun seed','Rune stone','Ruby fang','Glow pollen','Sun cord','Ember jewel','Moon crystal','Gold','Gems']
const matKeys=['o','wood','silk','bar','fr','resin','plate','spore','wing','seed','rune','fang','dust','cord','ember','moon','g','d']
function initBench(v){
 for(let [i,k] of matKeys.entries())if(v[k]===undefined)v[k]=[0,8,6,1,0,6,2,2,2,2,0,0,1,1,0,0][i]||0
 v.shopEnd??=0;v.forgeEnd??=0;return v
}
function material(i,n=40){
 if(i===0)return money(2,n)
 if(i>=16)return money(i-16,n)
 return `<i aria-hidden=true class=ore5 title="${matNames[i]}" style="width:${n}px;height:${n}px;background-position:${i%4*100/3}% ${Math.floor(i/4)*100/3}%"></i>`
}
const extra=[
 [3,1,1,{0:4,1:2,16:20},'Temper ore into a stronger alloy for advanced gear.'],
 [2,3,1,{1:4,16:10},'Weave strands of heartwood into silk.'],
 [1,4,1,{0:2,16:20},'Exchange spare ore for timber.'],
 [-1,2,1,{1:2,2:1,5:1,16:15},'Recover 38 HP once per turn in combat.'],
 [17,2,2,{2:2,3:1,16:80},'Polish star alloy to make gems for upgrades.'],
 [12,3,1,{7:1,9:1,16:30},'Grind spore caps and sun seeds into luminous pollen.'],
 [13,2,1,{2:2,5:1,16:30},'Bind silk in warm resin for reinforced equipment.'],
 [14,1,3,{6:1,11:1,3:1,16:80},'Set a ruby fang into a plated shell for elite gear.'],
 [15,1,3,{8:1,10:1,12:1,16:80},'Fuse a rune and a wing to make a moon crystal.'],
 [10,1,2,{0:5,12:2,16:65},'Carve a rune stone from ore and glow pollen.'],
 [11,1,2,{6:2,5:3,16:65},'Transmute shell plates into a ruby fang.'],
 [5,2,1,{1:2,16:10},'Boil heartwood to extract amber resin.']
]
const product=i=>extra.findIndex(e=>e[0]===i)+104
function sourceOf(i){
 return ['Battle rewards and dismantling','Win battles, dismantle gear or exchange ore','Battle rewards, dismantling or weaving','Smelt in Components','Campaign bosses and the daily guardian','Win battles or boil heartwood','Briarhorn • Try stage 1','Sporewick • Try stage 2','Lunaflutter • Try stage 3','Cindergrub • Try stage 4','Mossback • Stage 5 or carving','Ruby Queen • Stage 10 or transmutation','Grind spore caps with sun seeds','Bind silk and amber resin','Combine shell, fang and alloy','Combine wing, rune stone and pollen','Win battles or complete quests','Level up, open chests or polish alloy'][i]
}
function formula(id){
 if(id>=104){
 let [i,qty,lv,cost,info]=extra[id-104]
 return {name:(i<0?'Healing tonic':matNames[i])+(qty>1?' ×'+qty:''),cost,lv,info,i,qty}
 }
 let x=item(id),t=x.t,cost={0:3+t*3,1:x.slot?1+t:3+t,2:x.slot?2+t:1,16:35+45*t}
 if(t)cost[3]=t
 cost[6+(id%4)]=1
 if(t>=1)cost[5]=t
 if(t>=2)cost[12+id%2]=t-1
 if(t>=3)cost[14+id%2]=1
 if(t===4)cost[4]=2
 return {name:x.name,cost,lv:t+1,info:(x.slot?slots()[x.slot]:x.effect)+'  ·  '+titleOf(x)+'  ·  Power '+x.power+(locked(x)?'  ·  '+jobs()[x.k%4]+' only':'')}
}
function canPay(cost){return Object.keys(cost).every(j=>S[matKeys[j]]>=cost[j])}
function canMake(id){
 if(id<104&&(offer(item(id))||S.bag.includes(id)))return false
 let f=formula(id);return S.forge>=f.lv&&canPay(f.cost)
}
function craft(id){
 if(!canMake(id))return
 let f=formula(id)
 for(let j in f.cost)S[matKeys[j]]-=f.cost[j]
 if(id<104)S.bag.push(id)
 else if(f.i===-1)S.potions+=f.qty
 else S[matKeys[f.i]]+=f.qty
 save();chime('metal');renderSmith();toast('Crafted '+f.name)
}
function recipeArt(id,n){
 if(id<104)return relic(item(id),n)
 let i=formula(id).i
 return i<0?art(23,n):material(i,n)
}
let shop5=0,rec5=4,filter5=0,op5=0,query5='',only5=false,focus5=-1,back5=null
const tabs5=['Craft','Gear upgrades','Materials']
function workshop(id=-1){
 back5=null;shop5=0;focus5=-1;query5='';only5=false;filter5=id>=104?3:0;rec5=id>=0?id:recipes5()[0];renderSmith()
}
function upgradeBench(id=-1){
 back5=null;shop5=1;rec5=S.bag.includes(id)?id:S.bag.includes(S.eq[0])?S.eq[0]:0
 selection=rec5;focus5=-1;guard=false;query5='';filter5=0;op5=0;renderSmith()
}
function stockroom(i=0){
 shop5=2;query5="";focus5=i;back5=null;renderSmith()
}
function recipes5(){
 let items=shop5===1?S.bag.slice().sort((a,b)=>Number(inUse(b))-Number(inUse(a))||a-b):seq(104).filter(j=>!offer(item(j))).sort((a,b)=>Number(S.bag.includes(a))-Number(S.bag.includes(b))||Number(canMake(b))-Number(canMake(a))||item(a).t-item(b).t||a-b).concat([104,105,106,109,110,111,112,113,114,115,107,108])
 return items.filter(j=>(!filter5||[true,j<60,j>=60&&j<104,shop5===1?inUse(j):j>=104][filter5])&&(shop5===1||!only5||canMake(j))&&formula(j).name.toLowerCase().includes(query5.toLowerCase()))
}
function filterSmith(c,q,ready){
 filter5=c;query5=q;only5=ready;rec5=recipes5()[0]??-1;focus5=-1;guard=false;renderSmith()
}
function setRec5(i){rec5=i;focus5=-1;guard=false;renderSmith()}
function openPart(i){
 let snap={rec5,shop5,filter5,query5,only5,op5,back5,focus5}
 workshop(i);back5=snap;renderSmith()
}
function prev5(){
 if(!back5)return
 ;({rec5,shop5,filter5,query5,only5,op5,back5,focus5}=back5);renderSmith()
}
function needed5(cost){
 return `<div class="cost5 ${Object.keys(cost).length>6?'dense':''}">${Object.keys(cost).map(k=>{
 let j=+k,v=S[matKeys[j]],lack=v<cost[j]
 return `<button class="${lack?'lack':''} ${focus5===j?'peek':''}" onclick="focus5=${j};renderSmith()" title="${sourceOf(j)}">${material(j,39)}<span>${matNames[j]}<b>${v.toLocaleString()} / ${cost[j]}</b></span></button>`}).join('')}</div>`
}
function source5(cost){
 let ids=Object.keys(cost).map(Number),i=ids.includes(focus5)?focus5:ids.find(j=>S[matKeys[j]]<cost[j])
 if(i===undefined)return '<div class=source5>Select an ingredient to see where to find it.</div>'
 let p=product(i)
 return `<div class=source5><span><b>${matNames[i]}</b> · ${sourceOf(i)}</span>${p>=104&&p!==rec5?btn('Make','openPart('+p+')','small5'):''}</div>`
}
function craftPage(i){
 let f=formula(i),owned=S.bag.includes(i),ready=canMake(i)
 return `<div class=feature5>${recipeArt(i,86)}<div><h2>${f.name}</h2>${f.info}<div class=recipe6>Forge Lv. ${f.lv} · ${owned?'In collection':ready?'Ready to craft':f.lv>S.forge?'Upgrade the forge':'Select a missing ingredient for its source'}</div></div></div>
 <div class=rule5><b>Ingredients</b><span>Have / need</span></div>${needed5(f.cost)}
 ${source5(f.cost)}
 <div class=foot5>${back5?btn('Back','prev5()','small5'):''}${owned?btn('View in bag','inventory(0,'+(inUse(i)?4:0)+','+i+')','small5')+btn('Upgrade gear','upgradeBench('+i+')','main5'):btn(f.lv>S.forge?'Requires forge Lv. '+f.lv:ready?'Craft now':'Missing ingredients','craft('+i+')','main5',!ready)}</div>`
}
const operations=['Enhance','Socket','Refine','Enchant','Evolve']
function upgradeInfo(i,m){
 let x=item(i),u=x.u,s=S.gem[i]||0,n=S.ref[i]||0,risk=u>=5&&u!==8&&u<12,final=x.t>=(x.slot?3:4),next=i+(x.slot?11:12),p=x.power
 let cost=[{0:u+2,16:70*(1+u),...(guard&&risk?{17:3}:{})},{17:5},{0:6},{17:10},{0:20,4:3}][m]
 let info=[
  ['Rank +'+u+' → +'+(u+1), 'Power '+p+' → '+(p+(x.slot?1:3))+(x.slot?'':'  ·  Critical damage +2%')+'  ·  '+chance(x)+'% success', u===12?'Max rank':''],
  ['Gem slots  '+s+' / 3','Power '+p+' → '+(p+4)+' · One socket per gem.',s>=3?'All sockets filled':''],
  ['Refinement  +'+n,'Roll a new bonus from +1 to +8. Replaces your current bonus, even if lower.',''],
  ['Enchantment','Power '+p+' → '+(p+5)+' · Permanent bonus.',S.ench[i]?'Enchanted':''],
  ['Next tier',final?'This is the final tier.':'Unlock '+item(next).name+' ('+item(next).power+' power). You keep both pieces. Bonuses stay on the original.',final?'Final tier':S.bag.includes(next)?'Already unlocked':'']
 ][m]
 return {cost,info,risk:m===0&&risk}
}
function applyUpgrade(){
 if(shop5!==1||!S.bag.includes(rec5))return
 let {cost,info,risk}=upgradeInfo(rec5,op5)
 if(info[2]||!canPay(cost))return
 if((op5===2&&S.ref[rec5]||risk&&!guard)&&!confirm(op5===2?'Replace the existing refinement bonus?':'Failure will lower your rank by one. Proceed?'))return
 selection=rec5;let old=item(rec5).u;guard=guard&&risk
 act(2,op5)
 if(op5!==0){toast(operations[op5]+' complete · '+item(selection).name);chime('metal')}
 else if(item(rec5).u!==old)chime('metal')
 if(op5===4){rec5=selection;op5=0;query5='';filter5=0}
 guard=false;focus5=-1;renderSmith()
}
function gearPage(i){
 let x=item(i),{cost,info,risk}=upgradeInfo(i,op5)
 let stages=seq(12).map(j=>`<i class="${j<x.u?'lit':''}" title="Rank ${j+1}"></i>`).join('')
 return `<div class=feature5>${relic(x,82)}<div><h2>${x.name} +${x.u}</h2>${titleOf(x)} · Power ${x.power} · ${inUse(i)?'Equipped':'In bag'}<br><div class=rank6>${stages}</div></div></div>
 <div class="ops5 tools6">${operations.map((a,j)=>btn(a+'<small>'+['+'+x.u+' / 12',(S.gem[i]||0)+' / 3','+'+(S.ref[i]||0),S.ench[i]?'Active':'Empty','Tier '+(x.t+1)][j]+'</small>', 'op5='+j+';guard=false;focus5=-1;renderSmith()',op5===j?'current':'')).join('')}</div>
 <div class=upgrade5><h3>${info[2]||info[0]}</h3>${info[2]?'Choose another upgrade or piece of gear.':info[1]}</div>
 ${risk?'<label class=protect5><input type=checkbox '+(guard?'checked':'')+' onchange="guard=this.checked;renderSmith()"> Protect rank for 3 gems · Failure otherwise costs one rank</label>':''}
 ${info[2]?'':'<div class=rule5><b>Upgrade cost</b><span>Have / need</span></div>'+needed5(cost)}
 <div class=foot5>${btn('View in bag','inventory(0,'+(inUse(i)?4:0)+','+i+')','small5')}${btn(info[2]||(!canPay(cost)?'Missing resources':operations[op5]+' gear'),'applyUpgrade()','main5',!!info[2]||!canPay(cost))}</div>`
}
function materialsPage(){
 let i=focus5,p=product(i),need=seq(104).filter(j=>!offer(item(j))&&formula(j).cost[i]).length
 return `<div class=stock5>${seq(16).map(j=>`<button class="${j===i?'current':''}" onclick="focus5=${j};renderSmith()">${material(j,58)}<span>${matNames[j]}</span><b>${S[matKeys[j]]}</b></button>`).join('')}</div>
 <section class="sheet5 stockHero">${material(i,126)}<h2>${matNames[i]}</h2><b>${S[matKeys[i]]} owned</b><div class=rule5>Where to find</div><p>${sourceOf(i)}</p><p>${need?'Used in '+need+' gear recipes.':'Used in the workshop.'}</p>
 <div class=foot5>${p>=104?btn('View recipe','openPart('+p+')','main5'):btn('Adventure','mapOpen()','main5')}</div></section>`
}
function renderSmith(){
 let y=page==='smith'?$('shelf5')?.scrollTop||0:0
 page='smith'
 let gear=shop5===1,list=shop5===2?[]:recipes5(),i=rec5
 let left=`<div class=left5>
 <div class=search5><input type=search id=find5 placeholder="${list.length} · Search ${gear?'owned gear':'recipes'}" aria-label="Search" maxlength=30 oninput="let pos=this.selectionStart;filterSmith(filter5,this.value,only5);let el=document.getElementById('find5');el.focus();el.setSelectionRange(pos,pos)">
 ${gear?'':`<label><input type=checkbox ${only5?'checked':''} onchange="filterSmith(filter5,query5,this.checked)"> Ready only</label>`}</div>
 <div class=ops5>${['All','Weapons','Apparel',gear?'Equipped':'Components'].map((label,j)=>btn(label,'filterSmith('+j+',query5,only5)',filter5===j?'current':'')).join('')}</div>
 <div id=shelf5>${list.map(j=>{
 let owned=S.bag.includes(j),f=formula(j)
 let tag=gear?(inUse(j)?'Equipped':'In bag'):owned?'Owned':canMake(j)?'Ready':S.forge<f.lv?'Lv. '+f.lv:'Missing'
 return `<button class="${j===i?'chosen':''}" onclick="setRec5(${j})">${recipeArt(j,49)}<span>${f.name}${gear?' +'+item(j).u:''}<small>${j<104?titleOf(item(j)):j===107?'Tonic':'Component'}</small></span><b class="${tag==='Ready'?'ready5':''}">${tag}</b></button>`
 }).join('')||'<div class=empty5>No matches. Try a different filter.</div>'}</div></div>`
 let body=shop5===2?materialsPage():left+'<section class=sheet5>'+(i===-1?'<div class=empty5>No matching items.</div>':gear?gearPage(i):craftPage(i))+'</section>'
 show8(`<div class=smith5>
 <header>${badge(6,55)}<h1>Forge &amp; Craft</h1>${wallet(2)}${btn('Bag','inventory(0)','small5')}${btn('×','home()','round')}</header>
 <nav>${tabs5.map((s,j)=>btn(s,['workshop()','upgradeBench()','stockroom()'][j],shop5===j?'main5':'small5')).join('')}<span>Forge Lv. ${S.forge}</span>${S.forgeEnd?buildBtn('forge','small5'):btn(S.forge<5?'Upgrade forge':'Maximum',`improve6('forge')`,'small5',S.forge>=5)}</nav>
 <div class="work5 ${shop5===2?'storage':''}">${body}</div>
 </div>`)
 if(shop5!==2){
 let box=$('shelf5');$('find5').value=query5;box.scrollTop=y
 let at=list.indexOf(i)*68
 if(at<y||at+64>y+373)box.scrollTop=Math.max(0,at-130)
 }
}
