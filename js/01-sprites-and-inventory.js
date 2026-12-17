'use strict';
const sprites={},spriteKeys=["visor2", "hand11", "wing10f1", "bracelet1", "ring10", "wing11f6", "locks2", "wing10f3", "wing-10f6", "shut0", "face1", "glove10", "hand10", "wing11f7", "neck1", "wing10", "foot-10", "wing-11f7", "ring-11", "wing-11f2", "wing11f3", "wing-10f7", "wing-11f5", "ring-10", "wing10f7", "foot10", "foot11", "neck0", "wing-11f4", "shield1", "wing11f8", "wing11f4", "shut1", "wing-10f3", "domino1", "shut2", "tunic0", "wing-10f8", "wing10f2", "wing-11f8", "wing-10f1", "hand-10", "wing-10f5", "base1", "wing-11", "wing11f1", "wing-10f2", "visor1", "tunic1", "shield0", "wing10f8", "boot-10", "boot11", "glove-10", "glove-11", "bracelet0", "wing-11f3", "boot10", "wing10f5", "domino2", "ring11", "wing11", "wing-11f1", "wing11f5", "wing10f4", "base0", "boot-11", "wing-10f4", "locks1", "wing10f6", "visor0", "locks0", "face2", "foot-11", "wing11f2", "wing-11f6", "hand-11", "wing-10", "face0", "glove11", "domino0"],tintCache=new Map()
function imageOf(url){if(typeof Image==='undefined')return null;let im=new Image();im.src=url;return im}
const lootArt=imageOf('assets/images/relics.webp'),terrainArt=imageOf('assets/images/terrain.webp')
function getComputedArt(){return typeof getComputedStyle==='undefined'?'':getComputedStyle(document.documentElement).getPropertyValue('--relics').trim().replace(/^url\(["']?|["']?\)$/g,'')}
for(let n of spriteKeys)sprites[n]=imageOf('assets/sprites/'+n+'.webp')
let look=1,holding=true
function ant(c,x,y,size,t,opt={}){
 if(opt.monster!==undefined)return petArt(c,x,y,size,t,opt);if(!sprites.face0?.naturalWidth)return
 let {windup=0,dir=1,gear=[],tone=0,boss=false,move=0,hit=0,kick=0,ang=0,rank=0,kind=0,rar=0,side=false,portrait=false,show=true}=opt
 let bob=Math.sin(t*3.6),march=Math.sin(t*15)*move,step=Math.abs(march),turn=side?1:0,h=turn,flap=Math.round((.5+.5*Math.sin(t*(move?9:4.6)))*8),skin=[0,-55,127,194,295,73,230][tone%7]
 if(!side&&!portrait&&Math.sin(t*.97)>.89)h=2
 function part(key,hue=0,v=turn){
  let name=key+v,p=sprites[name];if(!p?.naturalWidth)return
  let [l,top,w,h]=bounds[name]||[0,0,540,540]
  if(hue){
   let hash=name+'@'+hue,a=tintCache.get(hash)
   if(!a){a=document.createElement('canvas');a.width=w;a.height=h;let ctx=a.getContext('2d');ctx.filter='hue-rotate('+hue+'deg)';ctx.drawImage(p,l,top,w,h,0,0,w,h);if(tintCache.size>95)tintCache.delete(tintCache.keys().next().value);tintCache.set(hash,a)}
   c.drawImage(a,l-270,top-482);return
  }
  c.drawImage(p,l,top,w,h,l-270,top-482,w,h)
 }
 let dye=i=>[0,0,99,235,-69][gear[i]||0]
 c.save();c.translate(x,y);c.scale(dir*size*.665,size*.665)
 if(!portrait){let sh=c.createRadialGradient(0,0,3,0,0,144);sh.addColorStop(0,'#210615b0');sh.addColorStop(1,'#21061500');c.save();c.scale(1,.19);c.fillStyle=sh;c.fillRect(-146,-145,292,290);c.restore()}
 c.translate(-hit*29-kick*12,-step*12);c.rotate(hit*-.16+move*.055-kick*.05)
 if(gear[7]||boss){
  c.save();c.translate(0,bob*5)
  for(let f of [-1,1]){let key='wing'+f+turn;part(key,[0,0,-89,62,133][gear[7]||1],flap&&sprites[key+'f'+flap]?'f'+flap:'')}
  c.restore()
 }
 for(let f of [1,-1]){
  c.save();c.translate(march*f*31,-Math.max(0,march*f)*18+step*8);c.rotate(march*f*.12)
  part((gear[6]?'boot':'foot')+f,dye(6));c.restore()
 }
 c.translate(-windup*22,bob*3+windup*17);part('base',skin)
 if(gear[4])part('tunic',dye(4))
 if(gear[8])part('neck',dye(8))
 c.save();c.translate(0,bob*4+kick*9);c.translate(0,-142);c.rotate(.032*Math.sin(t*2)+kick*.08-.055*hit-windup*.13);c.translate(0,142)
 let eyes=(t%4.53<.113||hit>.7)
 part(eyes?'shut':'face',skin,h);part(gear[2]||boss?'visor':'locks',dye(2),h)
 if(gear[3]||boss)part('domino',dye(3),h)
 c.restore()
 for(let f of [1,-1]){
  c.save()
  c.translate(-windup*f*38,-windup*f*32);c.translate(-f*march*22-(f===1?kick*22:0),f*bob*4-(f===1?kick*25:0))
  part((gear[5]?'glove':'hand')+f,gear[5]?dye(5):skin)
  if(gear[11]&&f<0)part('bracelet',dye(11))
  if(gear[f>0?10:9])part('ring'+f,dye(f>0?10:9))
  if(f<0&&gear[1])part('shield',dye(1))
  c.restore()
 }
 if(show&&!portrait&&lootArt?.naturalWidth){
  let a=lootArt.width/5
  c.save();c.translate(123-march*18-kick*25-windup*38,-96-bob*4-kick*32-windup*32)
  c.rotate(-.09+Math.sin(t*2.5)*.08-(side?ang*.007:0)-kick*.45-windup*.57)
  if(rar>=6&&S.fx){
    c.save();c.rotate(t*.58);c.fillStyle=rar===6?'#b2ffff9c':'#ffc728bc'
    for(let j=0;j<12;j++){c.rotate(Math.PI/6);c.beginPath();c.moveTo(-10,40);c.lineTo(0,83+cos(t*4+j)*15);c.lineTo(10,40);c.fill()}
    c.restore()
  }
  if(rank||rar>=4){c.shadowBlur=9+rank*1.3;c.shadowColor=rar===6?'#23fcff':rar===7?'#ffe935':'#fff789'}
  if(opt.tier)c.filter='hue-rotate('+opt.tier*48+'deg)'
  c.drawImage(lootArt,(kind%5)*a+2,Math.floor(kind/5)*a+2,a-4,a-4,-75,-75,153,153)
  c.restore()
 }
 if(!portrait)for(let j=0;j<(gear[7]?7:0)+rank+rar;j++){
  let i= Math.sin(t*2.4+j*3.72);if(i<.18)continue
  let a=j<7&&gear[7]?Math.cos(j*3.53)*230:120+Math.sin(j*2.4)*64,b=j<7&&gear[7]?-240+Math.sin(j*4.35+t)*67:-84+Math.cos(t+j*4.13)*67
  c.save();c.translate(a,b);c.scale(i,i);c.fillStyle=rar==6?'#f0ffff':'#fff7b8';c.beginPath();c.moveTo(0,-11);c.lineTo(2,-2);c.lineTo(9,0);c.lineTo(2,2);c.lineTo(0,11);c.lineTo(-2,2);c.lineTo(-9,0);c.lineTo(-2,-2);c.fill();c.restore()
 }
 c.restore()
}
function portrait(){
 let f=document.getElementById('face')
 if(f){let q=f.getContext('2d');q.clearRect(0,0,f.width,f.height);ant(q,70,187,.73,1,{...appearance(),portrait:true})}
}
if(typeof Image!=='undefined')Promise.all(Object.values(sprites).map(p=>p.decode().catch(()=>{}))).then(portrait)


let screen=0,bagPage=0,filterSlot=-1,merch='',dress=[],tool='',dragID=-1
const iconID=x=>x.slot?11+x.slot:x.k
function art(n,sz,hue=0){return `<i class=relic style="width:${sz}px;height:${sz}px;background-position:${n%5*25}% ${Math.floor(n/5)*25}%;filter:hue-rotate(${hue}deg) drop-shadow(0 2px 1px #6d320c60)"></i>`}
function relic(x,n){return '<span class="looticon grade'+x.rar+'" style="--grade:'+colors[x.rar]+'">'+art(iconID(x),Math.round(n*.9),x.slot?[0,99,235,-69][x.t]:x.t*48)+'</span>'}
const locked=x=>!x.slot&&!S.reb&&x.t>0&&x.k%4!==S.job
const inUse=i=>i>=0&&S.eq.includes(i)
const offer=x=>!x.slot&&x.k>=10
function kit(){
 if(S.claims.m4)return
 let brandNew=S.bag.length===2&&S.lv===1&&S.eq[0]===0&&S.trial<0
 for(let i of [0,1,2,3,5,7,60,61,62,63,64,65,66,67,68,69,70,77])if(!S.bag.includes(i))S.bag.push(i)
 if(brandNew)for(let i of [61,63,64,65,67])S.eq[item(i).slot]=i
 S.claims.m4=1
}
function inventory(p=0,c=0,id=-1){
 if(p===2)return upgradeBench(id)
 
 if(p!==screen||id<0||page!=='inventory'){filterSlot=-1;merch='';bagPage=0;look=1;holding=true}
 if(p===1&&id<0){ownedOnly=false;fOrder=0}screen=p;category=c;page='inventory';selection=id;keys={};drawBag()
}
function openSlot(j){
 if(!screen&&selection>=0&&selection!==S.eq[j]&&S.bag.includes(selection)&&item(selection).slot===j)return wearNow()
 if(screen===1){filterSlot=j;merch='';category=j?1:0;bagPage=0;selection=-1}
 else if(S.eq[j]>=0){selection=S.eq[j];filterSlot=-1}
 else{screen=0;filterSlot=j;category=j?2:1;selection=-1;bagPage=0}
 drawBag()
}
function gearSlot(j){
 let id=S.eq[j],x=id>=0?item(id):null,waiting=selection>=0&&item(selection).slot===j&&selection!==id
 let name=slots()[j]+(x?' · '+x.name+' +'+x.u:'')
 return `<button title="${name}" aria-label="${name}" onclick="openSlot(${j})" data-slot="${j}" data-grade="${x?.rar||0}" class="cell worn ${waiting?'dest':''} ${x&&selection===id?'active':''}" style="--rim:${x?colors[x.rar]:'#d29a51'}">${x?relic(x,48):`<span class=ghost>${art(j?j+11:0,40)}</span>`}${x?.u?'<em>+'+x.u+'</em>':''}</button>`
}
function dropItem(j){
 if(dragID<0||item(dragID).slot!==j){dragID=-1;toast('Choose the matching slot');return}
 selection=dragID;dragID=-1;wearNow()
}
function wearNow(){
 let id=selection;if(id<0)return
 let x=item(id)
 if(!S.bag.includes(id))return
 if(locked(x))return toast('Requires '+jobs()[x.k%4])
 if(!x.slot&&(S.trial>=0||inUse(id)))return toast('Equip a different weapon first')
 let old=S.eq[x.slot]
 S.eq[x.slot]=old===id?-1:id
 sound(720,.27,1290);save()
 if(!screen){selection=-1;filterSlot=-1}else selection=id
 drawBag()
}
function heroPanel(){
 let st=stats(),check=stats(dress),trial=dress.some((a,i)=>a!==S.eq[i])
 let bp=st[0]*8+st[1]*5+st[2]+st[3]*2+st[4]+st[5]+st[6],diff=check[0]*8+check[1]*5+check[2]+check[3]*2+check[4]+check[5]+check[6]-bp
 let d=v=>v?` <span class="${v>0?'gain':'loss'}">${v>0?'+':''}${v}</span>`:''
 let names='Attack|Defense|Health|Agility|Stamina|Accuracy|Critical damage'.split('|')
 let n=seq(4).map(t=>dress.filter(id=>id>=60&&item(id).t===t).length),h=Math.max(...n)
 return `<section class=paper>
 <div class=chname>${btn(S.name+'  ·  '+jobs()[S.job],'profile()','plain')}<span>${'Lv.'} ${S.lv}</span></div>
 <div class=theater dir=ltr>
 <div class=rail>${[2,3,4,5,6].map(gearSlot).join('')}</div>
 <div class=stage><div class=plinth></div><canvas id=preview width=690 height=544></canvas>
 <div class=weps>${gearSlot(0)}${btn('3D','inspect3D(true)','turner')}${btn('↻','look*=-1','turner')}${btn(holding?'◉':'○','holding=!holding;drawBag()','turner')}${gearSlot(1)}</div></div>
 <div class=rail>${[7,8,9,10,11].map(gearSlot).join('')}</div>
 </div>
 <div class=heroPower><span>${trial?'Preview':'Battle power'} <b>${bp}${d(diff)}</b></span><span>${S.xp} / ${need()} XP</span></div>
 <div class=attr>${names.map((a,i)=>`<div>${a}<b>${st[i]}${i>=5?'%':''}${d(check[i]-st[i])}</b></div>`).join('')}<div>${'Set bonus'}<b>× ${n.reduce((a,v)=>a+Math.floor(v/3),0)}</b></div></div>
 <div class=setline>${'Every 3 matching pieces grant +4 attack and +20 HP.'}</div></section>`
}
function tab(n){category=n;bagPage=0;filterSlot=-1;selection=-1;merch='';drawBag()}
function itemsHere(){
 let list=screen===1?seq(104):S.bag.filter(i=>screen===2||category===4||!inUse(i))
 if(screen===0&&[0,3].includes(category)&&filterSlot===-1)list=[-2,...seq(16).map(j=>-3-j),...list]
 if(screen===1){
 if(ownedOnly)list=list.filter(i=>!S.bag.includes(i))
 if(fOrder===4)list=list.filter(i=>!locked(item(i)))
 else if(fOrder===5)list=list.filter(i=>offer(item(i))?S.a>=3+item(i).t*2:S.g>=cost(item(i)))
 else if(fOrder)list.sort((a,b)=>fOrder===1?item(b).rar-item(a).rar:fOrder===2?cost(item(a))-cost(item(b)):item(b).power-item(a).power)
 }
 return list.filter(i=>{
  if(i<0)return true
  let x=item(i)
  if(filterSlot>=0)return x.slot===filterSlot&&(screen!==1||x.name.toLowerCase().includes(merch.toLowerCase()))
  if(screen===1)return [!x.slot,x.slot>0,x.rar>=4,cost(x)<x.price*(1-(S.shop-1)*.04)-1&&!offer(x),offer(x)][category]&&x.name.toLowerCase().includes(merch.toLowerCase())
  return [true,!x.slot,x.slot>0,false,inUse(i)][category]
 })
}
const supplies=i=>i===-2?['Healing tonic',S.potions,art(23,54),'Restores 38 HP. Use Heal once per turn.']:[matNames[-3-i],S[matKeys[-3-i]],material(-3-i,51),sourceOf(-3-i)]
function pick(i){selection=i;drawBag()}
function cell(i){
 if(i===undefined)return '<div class="cell blank"></div>'
 let x=i>=0?item(i):null,z=x?null:supplies(i)
 let hint=x?x.name+' · '+titleOf(x)+' · '+(x.slot?slots()[x.slot]:x.effect)+' · +'+x.power:z[0]+' ×'+z[1]
 let selected=selection===i?'active':''
 if(screen===1)return `<button data-grade="${x.rar}" style="--rim:${colors[x.rar]}" class="sale ${selected}" onclick="pick(${i})" title="${hint}"><span>${x.name}</span>${relic(x,58)}<small>${titleOf(x)} · ${x.power} PWR</small><small class=detail6>${x.slot?slots()[x.slot]:x.effect}</small><span class=tag>${S.bag.includes(i)?'Owned':offer(x)?ico(7,23)+(3+2*x.t):ico(4,24)+cost(x)}</span></button>`
 return `<button aria-label="${hint}" data-grade="${x?.rar||0}" class="cell ${selected}" style="--rim:${x?colors[x.rar]:'#d49e55'}" title="${hint}" onclick="pick(${i})" ${x?`onpointerdown="beginDrag(event,${i})" oncontextmenu="event.preventDefault();selection=${i};wearNow()"`:''}>${x?relic(x,54):z[2]}${x?(x.u?'<em>+'+x.u+'</em>':'')+(inUse(i)?'<small>✓</small>':''):'<em>'+z[1]+'</em>'}</button>`
}
function restock(){
 let k=screen===1?'shop':'forge',v=S[k],label=screen===1?'Discount ':'Forge luck '
 if(S[k+'End'])return buildBtn(k,'mini')
 return btn(label+(v-1)*4+'%  ·  '+(v===5?'MAX':'Lv '+v+' ↑ '+500*v+' ●'),`improve6('${k}')`,'mini',v===5)
}
function details(){
 let i=selection
 if(i===-1)return `<div class=baginfo><div class=bagtitle>${filterSlot!==-1?slots()[filterSlot]:'Select an item'}</div>${filterSlot!==-1?'Shop for this slot or select a stored item.':'Select to preview. Drag gear to its slot or right-click to equip.'}<div class=ops>${btn('Character','profile()','mini')}${btn('Shop',filterSlot>=0?'screen=1;merch=\'\';drawBag()':'inventory(1)','mini green')}</div></div>`
 if(i<0){let z=supplies(i);return `<div class=baginfo><div class=bagtitle>${z[0]} × ${z[1]}</div>${z[3]}<div class=ops>${btn('Back','pick(-1)','mini')}${i===-2?btn('Buy 1 · 60 gold','if(pay(60)){S.potions++;save();drawBag()}','green mini'):btn('Materials','stockroom('+(-i-3)+')','mini green')}</div></div>`}
 let x=item(i),{slot,t,u,price,rar}=x,costs=offer(x)?(3+t*2)+' '+'tokens':cost(x)+' ●'
 let title=`<div class=bagtitle><span style="color:${colors[rar]}">${x.name} ${u?'+'+u:''}</span><span>${titleOf(x)} · ${slot?slots()[slot]:x.effect}</span></div>`,desc=`${slot?'Gear power':'Attack'} +${x.power} ${slot?'':' · '+'Crit '+(135+rar*8+u*2)+'%'} ${locked(x)?' · Requires '+jobs()[x.k%4]:''}`,ops=''
 if(screen===2){
 desc=`${'Root|Bloom|Crown|Ascended'.split('|')[Math.floor(u/4)]} · ${chance(x)}% · ${u>=5&&u!==8?'Risk −1':'Safe rank'} · ${'Power'} ${x.power} <label><input type=checkbox ${guard?'checked':''} onchange="guard=this.checked">${'Protect · 3 gems'}</label>`
 ops=btn('Enhance'+' '+(70*(u+1))+' ● + '+(u+2)+' ore','act(2,0)','green mini',u===12)+btn('Socket'+' '+(S.gem[i]||0)+'/3','confirmForge(1)','mini',(S.gem[i]||0)>=3)+btn('Refine'+' +'+(S.ref[i]||0),'confirmForge(2)','mini')+btn('Enchant','confirmForge(3)','mini',S.ench[i])+btn('Evolve','confirmForge(4)','mini',t>=(slot?3:4))
 }else if(!S.bag.includes(i)){
 ops=btn('Buy '+costs,'act(1,7)','green mini')+(offer(x)?'':btn('Recipe','workshop('+i+')','mini'))+(!slot&&!locked(x)?btn('1-battle trial','act(1,9)','mini',S.tries.includes(i)||S.trial>=0):'')
 }else{
 let worn=inUse(i),block=worn||i===0||i===S.old
 ops=btn(worn?'Unequip':'Equip','wearNow()','green mini',locked(x)||(!slot&&(worn||S.trial>=0)))+btn('Upgrade','inventory(2,0,selection)','mini')+btn('Sell '+Math.floor(price*.22)+' ●','sellGear()','mini',block)+btn('Dismantle','act(screen,6)','mini',block)
 }
 return `<div class=baginfo>${title}${desc}<div class=ops>${ops}${screen===0?btn('×','pick(-1)','mini'):''}</div></div>`
}
function confirmForge(n){
 if(confirm(' |Set a gem for 5 gems?|Reroll refinement from 1 to 8 for 6 ore?|Enchant for 10 gems?|Unlock the next tier for 20 ore and 3 boss fragments?'.split('|')[n]))act(2,n)
}
function sortBag(){S.bag.sort((a,b)=>item(a).slot-item(b).slot||item(b).rar-item(a).rar||a-b);save();drawBag();toast('Sorted by slot and rarity')}
function sellGear(){
 let i=selection,x=item(i),q=Math.floor(x.price*.22)
 if(i<=0||inUse(i)||!S.bag.includes(i)||i===S.old||!confirm('Sell permanently and lose all enhancements?'+' '+x.name+' · '+q+' ●'))return
 S.g+=q;S.bag=S.bag.filter(n=>n!==i);for(let k of ['up','gem','ref','ench'])delete S[k][i]
 selection=-1;save();drawBag()
}
function setPage(n){bagPage=n;selection=-1;drawBag()}
function searchItems(v){merch=v.trim().slice(0,25);bagPage=0;selection=-1;drawBag();let e=$('lookup');e.focus();e.setSelectionRange(e.value.length,e.value.length)}
function drawBag(){
 let shop=screen===1,smith=screen===2,items=itemsHere(),per=shop?8:40,count=Math.max(1,Math.ceil(items.length/per))
 if(selection>=0&&screen!==1&&!S.bag.includes(selection)&&!inUse(selection))selection=-1
 if(selection>=0&&items.includes(selection))bagPage=Math.floor(items.indexOf(selection)/per)
 bagPage=Math.min(count-1,bagPage)
 if(selection===-1&&screen!==0)selection=items[bagPage*per]??-1
 dress=S.eq.slice()
 if(selection>=0)dress[item(selection).slot]=selection
 let tabs=shop?'Weapons|Apparel|Rare +|Deals|Arena'.split('|'):'All|Weapons|Apparel|Supplies|Equipped'.split('|')
 let cells=seq(per).map(i=>cell(items[bagPage*per+i])).join(''),title='Bag|Market|Upgrade|Craft'.split('|')
 show8(`<div id=cabinet>
 <header class=woodbar><div class=flex>${title.map((a,j)=>btn(a,j===3?'workshop()':'inventory('+j+')',screen===j?'chosen':'')).join('')}</div><div class=flex>${wallet()}${btn('×','home()','round')}</div></header>
 <div class=cabbody>${heroPanel()}<section class=pack>
 <div class=tabstrip>${tabs.map((n,j)=>smith&&j===3?'':btn(n,'tab('+j+')',filterSlot<0&&category===j?'picktab':'')).join('')}</div>
 <div id=cabinet6 class=packtop>${filterSlot>=0?btn(slots()[filterSlot]+' ×','tab(0)','mini'):shop?`<select class=ordering onchange="fOrder=+this.value;setPage(0)">${['Sort','Rarity','Price','Power','Usable','Affordable'].map((a,i)=>'<option value="'+i+'" '+(i===fOrder?'selected':'')+'>'+a+'</option>').join('')}</select><label class=omit><input type=checkbox ${ownedOnly?'checked':''} onchange="ownedOnly=this.checked;setPage(0)">New</label><input id=lookup type=search placeholder="${'Search items'}" maxlength=25 oninput="searchItems(this.value)">`:smith?'Workshop':'Bag'+' · '+items.length}
 ${screen?restock():btn('Sort bag','sortBag()','mini')}</div>
 <div id=list class="${shop?'stock':'tray'}">${cells}</div>
 <div class=paging>${seq(count).map(i=>btn(i+1,'setPage('+i+')',i===bagPage?'pickpage':'')).join('')}${items.length?'':'<span>'+'No matching items'+'</span>'}</div>
 ${details()}</section></div></div>`)
 if(shop&&$('lookup'))$('lookup').value=merch
 document.querySelectorAll?.('.turner').forEach((b,k)=>b.title=k===0?'Inspect in 3D':k===2?'Show or hide weapon':'Turn around')
}

function beginDrag(e,id){
 if(e.button!==0||inUse(id)||!S.bag.includes(id))return
 let source=e.currentTarget,startX=e.clientX,startY=e.clientY,ghost=null
 source.setPointerCapture(e.pointerId)
 source.onpointermove=ev=>{
  if(!ghost&&Math.hypot(ev.clientX-startX,ev.clientY-startY)<6)return
  if(!ghost){
   ghost=document.createElement('div')
   ghost.style.cssText='position:fixed;z-index:500;pointer-events:none;transform:translate(-50%,-50%)'
   ghost.innerHTML=relic(item(id),56)
   document.body.appendChild(ghost)
   document.querySelector('[data-slot="'+item(id).slot+'"]')?.classList.add('dragover')
  }
  ghost.style.left=ev.clientX+'px';ghost.style.top=ev.clientY+'px'
 }
 function clean(){
  ghost?.remove();document.querySelector('.dragover')?.classList.remove('dragover')
  source.onpointermove=source.onpointerup=source.onlostpointercapture=null
 }
 source.onlostpointercapture=clean
 source.onpointerup=ev=>{
  if(!ghost)return
  let target=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-slot]')
  clean()
  if(target){dragID=id;dropItem(+target.dataset.slot)}
 }
}
