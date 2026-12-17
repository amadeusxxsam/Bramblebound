'use strict';

const $=id=>document.getElementById(id),G=$('game'),ctx=$('scene').getContext('2d'),ui=$('ui'),M=$('modal'),sin=Math.sin,cos=Math.cos,rand=Math.random,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),seq=n=>Array.from({length:n},(_,i)=>i)
let S={name:'Pip',job:0,second:-1,reb:0,lv:1,xp:0,g:1250,d:25,o:18,a:0,fr:0,bag:[0,66],eq:[0,-1,-1,-1,-1,-1,-1,66,-1,-1,-1,-1],up:{},gem:{},ref:{},ench:{},stars:{},clears:0,tries:[],trial:-1,old:-1,sp:3,skills:{0:1,2:1},load:[0,2],shop:1,forge:1,clock:30,volume:true,fx:true,potions:3,claims:{},day:'',week:'',daily:0,weekly:0,ai:1,theme:0,paths:{},fest:0}
let saved=true;
try{Object.assign(S,JSON.parse(localStorage.getItem('bramble.v1'))||{})}catch{saved=false}
function save(){try{localStorage.setItem('bramble.v1',JSON.stringify(S))}catch{saved=false}}
const ico=(i,n=45)=>i>=4&&i<8?money(i-4,n):badge([1,2,7,3,8,9,10,11,0,3,4,14,12,6,14,12][i],n),btn=(s,f,c='',off=false)=>`<button class="${c}" onclick="${f}" ${off?'disabled':''}>${s}</button>`,jobs=()=>'Ranger|Mage|Guardian|Healer'.split('|'),slots=()=>'Weapon|Shield|Helmet|Mask|Outfit|Gloves|Shoes|Wings|Necklace|Ring I|Ring II|Bracelet'.split('|')
let ac,toastID,B=null,time=0,prev=0,page='',selection=0,category=0,world=0,stage=0,mode=0,balanced=true,keys={},guard=false
document.addEventListener('click',e=>{if(e.target.closest('button'))sound(470,.085,740)},true)
function toast(s){clearTimeout(toastID);$('toast').textContent=s;toastID=setTimeout(()=>$('toast').textContent='',2600)}
function fit(){G.style.transform='translate(-50%,-50%) scale('+Math.min(innerWidth/1280,innerHeight/720)+')'}
onresize=fit;fit()
function wallet(n=4){return '<div class="flex wallet">'+['g','d','o','a'].slice(0,n).map((k,i)=>`<span class=resource title="${'Gold|Gems|Ore|Arena tokens'.split('|')[i]}">${ico(i+4,34)}${S[k].toLocaleString('en')}</span>`).join('')+'</div>'}
function modal(title,body,small=false,f='home()',money=false){
 show8(`<section class="panel ${page} ${small?'dialog':''}"><div class=head><h2>${badge(({map:14,arena:7,skills:2,quests:3,profile:0,lookout:12})[page]??14,52)} ${title}</h2>${money?wallet():''}${btn('×',f,'round')}</div>${body}</section>`);keys={}
}
function home(){
 initBench(S);kit();play6(false);
 B=null;page='';M.innerHTML='';keys={};save();let hr=new Date().getHours()
 G.className=(S.theme===2||(!S.theme&&(hr<6||hr>=19)))?'night':''
 G.style.backgroundImage='';G.style.backgroundSize='';G.style.backgroundPosition=''
 $('rotate').textContent='Turn your phone sideways for larger controls'
 ui.innerHTML=village()
  portrait()
}
function settings(){
 page='settings';modal('Settings',`<div class=stack>${[ ['Turn timer','clock',[15,30,45,60,0],['15 s','30 s','45 s','60 s','∞']],['Village lighting','theme',[0,1,2],'Local time|Day|Night'.split('|')],['NPC difficulty','ai',[0,1,2],'Easy|Normal|Hard'.split('|')]].map(([name,k,values,labels])=>`<div class=row>${name}<select onchange="S.${k}=+this.value;save()">${values.map((v,i)=>`<option value=${v} ${S[k]==v?'selected':''}>${labels[i]}</option>`).join('')}</select></div>`).join('')}
 <div class=row>${'Sounds'}<input type=checkbox style="width:26px;height:26px" ${S.volume?'checked':''} onchange="S.volume=this.checked;play6(false);save()"></div>
 <div class=row>${'Cinematic effects'}<input type=checkbox style="width:26px;height:26px" ${S.fx?'checked':''} onchange="S.fx=this.checked"></div>
 <div class=row>Music · built in ${['Where the Lanterns Glow','The Beetle’s Gambit'].map((s,i)=>`<label class=music6>${s}<input type=file accept="audio/*" onchange="song6(${i},this.files[0])"></label>`).join('')}</div>
 <div class="flex center">${btn('Effects','gallery8()','sm')}${btn('How to play','help()')}${btn('Export save','backup()')}${btn('Import save',"document.getElementById('file').click()")}<input hidden id=file type=file accept=".json" onchange="restore(this.files[0])"></div>
 <small>${saved?'Guest profile · Saved in this browser. Export before switching devices.':'Local save unavailable. Use Export save.'}</small></div>`,true)
}
function backup(){save();let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='Bramblebound-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
async function restore(file){if(!file)return;try{
 if(file.size>1000000)throw Error()
 let v=initBench(JSON.parse(await file.text()));
 let validInt=(x,max=1e8)=>Number.isInteger(x)&&x>=0&&x<=max
 for(let [k,x] of Object.entries(S)){
 let y=v[k];if(Array.isArray(x)&&(!Array.isArray(y)||y.length>104||!y.every(i=>Number.isInteger(i)&&i>=-1&&i<=103)))throw Error()
 if(x&&typeof x==='object'&&!Array.isArray(x)&&(!y||Array.isArray(y)||!Object.entries(y).every(([key,n])=>/^[mdw]?\d+$/.test(key)&&(typeof n==='boolean'||validInt(n,104)))))throw Error()
 if(typeof x==='number'&&(!Number.isInteger(y)||y<(['old','trial','second'].includes(k)?-1:0)||y>(k.endsWith('End')?4e9:1e8)))throw Error()
 }
 if(Object.values(v.skills).some(r=>!validInt(r,3))||!validInt(v.job,3)||v.second>3||v.eq[0]<0||v.eq[0]>59||v.eq.slice(1).some((n,j)=>n!==-1&&(n<60||(n-60)%11!==j))||v.bag.includes(-1)||!v.bag.includes(0)||v.clears>105||v.trial>=0&&(v.old<0||v.old>=60)||v.reb&&v.second<0||v.shop>5||v.forge>5||Object.values(v.up).some(n=>!validInt(n,12)))throw Error()
 if(!Object.keys(S).every(k=>Object.hasOwn(v,k)&&typeof v[k]===typeof S[k])||!Array.isArray(v.eq)||v.eq.length!==12||!Array.isArray(v.bag)||!Array.isArray(v.load)||v.load.length>4||!v.eq.concat(v.bag).every(i=>Number.isInteger(i)&&i>=-1&&i<104)||!/^[\p{L}\d _-]{1,14}$/u.test(v.name)||/[<>&"']/g.test(JSON.stringify(v).replaceAll('"',''))||v.lv<1||v.lv>100||!v.load.every(i=>Number.isInteger(i)&&i>=0&&i<32))throw Error()
 if(confirm('Replace current progress?')){S=v;home()}
 }catch{toast('Invalid save')}}
function help(back='settings()'){modal('Field guide',`<div class=stack>${'Drag toward the target to set angle and power, then release to fire. Or adjust both sliders and tap Fire.|Use ↑ ↓ for angle, A/D to move and Space to charge. Release Space to fire. The dotted arc only shows the beginning.|Wind bends your shot. Rain slows it. Craters change the ground. In the arena, falling off the map eliminates you.|Keys 5–9 select field arts. Click terrain to cast or press Enter for automatic aim. Dash follows your facing direction. Movement and abilities share stamina. Fill the gold rage meter for your ultimate.|Agility and action cost decide who moves next. The turn bar forecasts upcoming actions. Stamina costs and delays change it. V switches views. Hold Q to scout. Esc pauses.'.split('|').map(n=>'<p>'+n+'</p>').join('')}</div>`,true,back)}
function need(){return 75+5*S.lv}
const colors=['#c6c3c1','#8ae86e','#69b9ff','#de8aff','#ff9544','#ff6176','#74faff','#ffd653']
function item(i){
 let weapon=i<60,k=weapon?i%12:0,t=weapon?Math.floor(i/12):Math.floor((i-60)/11),slot=weapon?0:1+(i-60)%11,rar=weapon?Math.min(7,t+(k>=10?3:k>=7?2:k>=4?1:0)):[1,3,5,6][t],u=S.up[i]||0
 let name=weapon?'Sprout|Dusk|Glacier|Solar|Astral'.split('|')[t]+' '+'Bow|Splash|Berry|Staff|Cannon|Boomerang|Vine|Frost|Clockwork|Nova|Seed|Heart'.split('|')[k]:'Fern|Tide|Rose|Dawn'.split('|')[t]+' '+slots()[slot]
 let effect='Precise strike|Wide splash|Triple seeds|Piercing magic|Deep crater|Returns on miss|Poison|Slow|Ricochet|Gravity pull|Regeneration|Life drain'.split('|')[k]
 let power=(weapon?24+6*t+rar*2:3+t*3)+u*(weapon?3:1)+(S.gem[i]||0)*4+(S.ref[i]||0)+(S.ench[i]?5:0)
 return {i,k,t,slot,rar,u,name,effect,power,price:150+rar*95+t*250,icon:weapon?[8,9,10,11,9,8,11,11,9,11,10,8][k]:[0,13,12,12,13,13,13,14,15,15,15,15][slot]}
}
function appearance(eq=S.eq){let w=item(eq[0]);return {gear:eq.map(i=>i<60?0:item(i).t+1),kind:w.k,rank:w.u,rar:w.rar,tier:w.t}}
function stats(eq=S.eq){
 let w=item(eq[0]),p=eq.slice(1).filter(i=>i>=0).map(item),set=seq(4).map(t=>Math.floor(p.filter(i=>i.t===t).length/3)).reduce((a,b)=>a+b,0),sum=p.reduce((a,x)=>a+x.power,0),l=S.lv-1+S.reb*35
 return [w.power+Math.floor(l*.75+sum*.16)+set*4+(S.job===1?5:0)+Math.floor(S.bag.length/8),Math.floor(sum*.38+l*.34)+(S.job===2?6:0),120+3*l+sum*2+set*20+(S.job===3?20:0),10+Math.floor(l/8)+(S.job===0?4:0)+(eq[6]>=0?2:0),100+(eq[7]>=0?20:0),85+(eq[3]>=0?10:0)+(w.k===0?5:0),135+w.rar*8+w.u*2]
}
function profile(){
 page='profile';let st=stats();modal(S.name+' · '+jobs()[S.job]+'   /   '+bpNow()+' power',`<div class=cols><div class="box stack center crest6"><canvas id=preview width=320 height=240></canvas><div>${btn('Inspect in 3D','inspect3D()','green sm')} ${btn('Gear','inventory(0,4)','sm')} ${btn('Skills · '+S.sp+' SP','skills()','sm')}</div><div>${'Name'} <input type=text maxlength=14 value="${S.name}" size=15 onchange="S.name=this.value.replace(/[^\p{L}\d _-]/gu,'').trim()||'Pip';save()"></div><p>${'Level'} ${S.lv} · ${S.xp} / ${need()} XP · ${'Rebirth'} ${S.reb}</p><progress max="${need()}" value="${S.xp}"></progress></div>
 <div class=stack><div class="box stack">${'Attack|Defense|Health|Agility|Stamina|Accuracy|Critical damage'.split('|').map((n,i)=>`<div class="row stat6" style="--val:${100*st[i]/(st[i]+[48,30,180,18,100,50,100][i])}%">${n}<b>${st[i]}${i>=5?'%':''}</b></div>`).join('')}</div>
 <div>${'Class'} <select onchange="S.job=+this.value;syncLoad();profile()" ${S.reb?'disabled':''}>${jobs().map((n,i)=>`<option value=${i} ${S.job===i?'selected':''}>${n}</option>`).join('')}</select> ${S.reb?'+ '+jobs()[S.second]:''}</div>
 ${S.lv<100?'<small>'+'At level 100, rebirth unlocks a second class.'+'</small>':jobs().map((j,i)=>i===S.job?'':btn('Rebirth + '+j,`rebirth(${i})`,'sm')).join(' ')}</div></div>`)
}
function rebirth(i){if(confirm('Reset level to 1 and keep your gear and skills?')){S.lv=1;S.xp=0;S.reb++;S.second=i;syncLoad();profile()}}

function titleOf(x){return 'Common|Uncommon|Rare|Epic|Legendary|Mythic|❄ Celestial|✦ Divine'.split('|')[x.rar]}
function cost(x){return Math.round(x.price*(1-(S.shop-1)*.04)*((Math.floor(Date.now()/86400000)+x.i)%9===0?.75:1))}
function chance(x){return clamp(110-x.u*8+(S.forge-1)*4,25,100)}
function pay(g=0,o=0,d=0,a=0,fr=0){if(S.g<g||S.o<o||S.d<d||S.a<a||S.fr<fr){toast('Not enough resources');return false}S.g-=g;S.o-=o;S.d-=d;S.a-=a;S.fr-=fr;return true}

function act(p,n){
 let x=item(selection),{i,slot,u,t}=x,scroll=0
 if(n===0&&pay(70*(1+u),u+2,guard?3:0)){
 let win=rand()*100<chance(x);S.up[i]=win?u+1:guard||u<=4||u===8?u:u-1;toast(win?'Enhanced!':'Enhancement failed');sound(win?650:240,.4,win?1500:75)
 }
 if(n===1&&pay(0,0,5))S.gem[i]=(S.gem[i]||0)+1
 if(n===2&&pay(0,6))S.ref[i]=1+Math.floor(rand()*8)
 if(n===3&&pay(0,0,10))S.ench[i]=1
 if(n===4){let next=i+(slot?11:12);if(S.bag.includes(next))toast('Next tier already owned');else if(pay(0,20,0,0,3)){S.bag.push(next);selection=next;toast('Next tier unlocked')}}
 if(n<5&&page==='smith'){save();return}if(n===5)S.eq[slot]=S.eq[slot]===i?-1:i
 if(n===6&&!inUse(i)&&i!==0&&i!==S.old&&confirm('Receive 2 wood, 1 silk and ore? All enhancements will be lost.')){S.bag=S.bag.filter(j=>j!==i);S.o+=4+x.rar*2;S.wood+=2;S.silk+=1;chime("metal");for(let k of ['up','gem','ref','ench'])delete S[k][i]}
 if((n===7)&&!S.bag.includes(i)){if((!slot&&x.k>=10)?pay(0,0,0,3+t*2):n===7?pay(cost(x)):pay(0,Math.ceil(x.price/19))){S.bag.push(i);toast('Added to gear')}}
 if(n===9&&S.trial<0&&!S.tries.includes(i)){S.tries.push(i);S.trial=i;S.old=S.eq[0];S.eq[0]=i;toast('Trial equipped')}
 save();drawBag()
}
function syncLoad(){if(S.trial>=0)endTrial();if(S.reb===0&&S.eq[0]>=12&&S.eq[0]%4!==S.job)S.eq[0]=0;let base=S.job*5;for(let j of [base,base+2])S.skills[j]||=1;S.load=[base,base+2];save()}
function skillName(i){if(i>=20)return artSkills[i-20][0];return 'Volley|Hailstorm|Blink|Flight|Double tap|Fireball|Chain spark|Frost|Time rift|Gravity|Shield|Mirror|Quake|Tornado|Veil|Heal|Drain|Poison|Summon|Revive'.split('|')[i]}
function desc(i){if(move7(i)>=0)return moves7[move7(i)][1];if(i>=20)return artSkills[i-20][1];return 'Three seeds|Five seeds|Advance 90|Advance 160|Two shots|Burn for two turns|Hit nearby foes|Delay next turn|Act sooner|Pull inward|Absorb damage|Reflect a hit|Split terrain under every foe|Push outward|Spoil enemy aim|Recover health|Drain a hit|Venom for three turns|Spirit follow-up|Survive a fatal hit once'.split('|')[i]}
function skills(job=S.job){branches(job)}
function toggleSkill(i,j){S.load=S.load.includes(i)?S.load.filter(a=>a!==i):S.load.concat(i);save();skills(j)}
function missions(){
 let d=Math.floor(Date.now()/86400000),w=Math.floor((d+3)/7)
 if(S.day!=d){S.daily=0;S.day=String(d)}if(S.week!=w){S.weekly=0;S.week=String(w)}
 return [['Daily · 2 victories',S.daily,2,'d'+d,120],['Weekly · 10 victories',S.weekly,10,'w'+w,550],['First steps · Clear a stage',S.clears,1,'m1',300],['Collector · Own 10 items',S.bag.length,10,'m2',800],['Champion · Clear 20 stages',S.clears,20,'m3',1500]]
}
function quests(){page='quests';modal('Quests','<div class=stack>'+missions().map(([n,a,b,k,r],i)=>`<div class="row box">${n}<b>${a}/${b}</b>${btn(S.claims[k]?'✓':'+'+r+' ●',`claim(${i})`,'green sm',a<b||S.claims[k])}</div>`).join('')+'</div>',true)}
function claim(i){let m=missions()[i];if(!S.claims[m[3]]&&m[1]>=m[2]){S.g+=m[4];S.d+=5;S.claims[m[3]]=1;save();quests()}}

const worlds=()=>'Dewbell Grove|Sugarfrost Keep|Ember Hollow|Fernlight Falls|Snowdrop Spires|Cinder Crossing|Clover Court|Moonice Pass|Ruby Rift|Honeycomb Rise|Glass Glacier|Obsidian Gate|Wildmint Ruins|Cloudmint Peaks|Firefly Forge|Orchid Basin|Silverpine Lake|Ashen Cathedral|Briar Crown|Aurora Throne|The Last Spark'.split('|')
function mapOpen(w){globe(w)}
function arena(){
 page='arena';modal('Arena · '+S.a+' tokens',`<div class=stack><div class=events6>${events6()}</div><div class=grid>${'Duel · NPC|Free-for-all · 3 NPCs|Survival · 5 waves|Duel · 2 local players|Boss · 2 local allies|Daily guardian · NPC'.split('|').map((n,i)=>btn(badge([0,7,11,14,12,4][i],41)+' '+n,`start(${i+1},${i===5?Math.floor(Date.now()/86400000)%21*5+4:Math.min(104,S.clears)})`)).join('')}</div>
 <div class=row><label><input type=checkbox ${balanced?'checked':''} onchange="balanced=this.checked"> ${'Equalized gear stats'}</label>${btn('Arena shop','inventory(1,4)')}</div>
 <small>${'Local players share a device and loadout. Solo wins earn arena tokens. The daily guardian awards extra fragments.'}</small></div>`)
}
function frame(now){
 tick6();let dt=Math.min(.05,(now-prev)/1000);prev=now;time+=dt;if(!M.firstChild)ctx.clearRect(0,0,1280,720)
 if(B){if(!M.firstChild){step(dt);if(B){tracking(dt);paint()}}if(B?.state==="end")celebrate(time)}
 else if(!M.firstChild){
 townPaint(time)
 }else if(page==='effects'){project8()}else if($('preview')){
  let c=$('preview'),q=c.getContext('2d');q.clearRect(0,0,c.width,c.height);let a=appearance()
  if(page==='inventory'){a=appearance(dress);a.dir=look;a.show=holding}
  ant(q,c.width/2,c.height-5,c.height/300,time,a)
 }
 requestAnimationFrame(frame)
}
home();requestAnimationFrame(frame)


const floorAt=x=>B.h[clamp(Math.round(x),0,1919)],alive=()=>B.units.filter(a=>a.hp>0),enemies=u=>alive().filter(a=>a.team!==u.team),actor=()=>B.units[B.index],names=()=>'Thistle|Ash|Pollen|Juniper|Flint|Hazel|Thorn'.split('|')
function unit(i,x,team,npc,boss=false){
 let w=stage,level=mode&&mode!==7&&balanced?0:w,l=level+(B.wave-1)*4,equal=mode&&mode!==7&&balanced
 let [atk,def,hp,agi,sta,acc,crit]=equal?[28,3,130,12,110,90,145]:stats()
 if(npc){
 hp=Math.round((mode?110:64)+l*3.4);atk=13+Math.round(l*.81)+S.ai*3;def=Math.floor(l*.32);agi=10+l/12;sta=100;crit=135;
 if(mode===3)hp=45+B.wave*13+Math.floor(level*1.1)
 if(mode===2||!mode&&stage%5===3)hp=Math.round(hp*.67)
 if(boss){hp=Math.round(hp*(mode===5?2.55:1.55));atk*=1.18}
 }
 let tone=npc?1+(i+stage+B.wave)%6:i*3
 return wildUnit({i,x,y:floorAt(x),name:npc?(boss?'Crown ':'')+names()[(i+stage+B.wave)%7]+' · NPC':i?'Player 2':S.name,dir:x>960?-1:1,npc,boss,team,hp,max:hp,atk,def,agi,sta,acc,crit,sp:sta,angle:40,power:85,rage:0,at:0,gear:npc?{tone,gear:[0,0,boss?4:0,0,1+i%4,0,0,boss?3:0],kind:(stage+i)%12,boss}:{...appearance(),tone},size:boss?.59:.395,cd:{},hit:0,kick:0,moving:0,poison:0,shield:0,veil:0,revive:0,phase:1})
}
function start(m,s,rule=0){play6(true);
 mode=m;stage=s;world=Math.floor(s/5);page='battle';M.innerHTML='';ui.innerHTML='';G.className=''
 G.style.backgroundImage='linear-gradient(#152a5552,#25365382),var(--biomes)';G.style.backgroundSize='100% 100%,100% 1794px';G.style.backgroundPosition='center,center '+(-world%3*598)+'px'
   B={rule,drops:new Set(),pan:960,zoom:2/3,watch:960,dirty:true,h:[],units:[],index:0,state:'ready',wave:1,turn:0,weather:m===7?3:s===0?0:(s+world)%4,fx:[],shots:[],wind:0,shake:0,turns:0,immovable:s%5===1}
 for(let x=0;x<1920;x++)B.h[x]=fieldShape(x,s)
 if(rule===2)B.weather=3
 if(rule===3){B.weather=0;B.immovable=false}
 B.initial=B.h.slice();B.fired=0;B.hits=0;B.dealt=0;B.startLv=S.lv
  let boss=m===5||m===6||!m&&s%5===4
 B.units=[unit(0,150,0,false)]
 if(m===5)B.units.push(unit(1,360,0,false))
 if(m===2||(!m&&s%5===3))B.units.push(unit(1,990,1,true))
 if(m===2)B.units.push(unit(2,580,2,true))
 let k=B.units.length
 B.units.push(unit(k,1760,m===2?3:1,m!==4,boss))
 if(rule===3)for(let a of B.units){a.rage=100;a.hp=a.max=Math.round(a.max*.75)}
 newTurn()
}
function newTurn(){
 B.turn++;B.index=alive().sort((a,b)=>a.at-b.at)[0].i
 let u=actor();if(u.poison>0){emit8(u.scorch?11:17,u.x,u.y-62,176);u.poison--;damage(u,u.dot||6);if(checkEnd())return;if(u.hp<=0)return newTurn()}
 if(u.boss&&u.hp<u.max*.58&&u.phase===1){
 u.phase=2;u.atk*=1.25;u.shield=12;B.weather=3;if(world%3===0)u.shield+=15;else if(world%3===1)u.agi+=6;else u.atk*=1.2;burst(u.x,u.y-70,'#ff7a2c',45);toast('Phase II · Tempest')
 }
 B.time=B.rule===1?10:S.clock||9999;B.wind=B.weather===0?0:Math.round((rand()-.5)*(B.weather===3?180:95));B.mark=null;B.chosen=-1;B.charge=false;B.drag=null;B.potion=false;B.elapsed=0;B.state='ready';u.sp=u.sta;u.veil=0
 for(let key in u.cd)u.cd[key]--
 for(let v of alive())if(v.npc||v===u)v.dir=closest(v).x>=v.x?1:-1
 keys={};controls()
}
function closest(u){return enemies(u).sort((a,b)=>Math.abs(a.x-u.x)-Math.abs(b.x-u.x))[0]}
function costSkill(i){if(move7(i)>=0)return moves7[move7(i)][3];return i<0?0:20+(i%5)*5}
function controls(){
 let u=actor(),can=!u.npc&&B.state==='ready',label=mode===3?'Wave '+B.wave+'/5':mode===7?'Storm trail':mode?'Arena':worlds()[world]+' · '+(stage+1)
 B.lastRead=null;B.orderCache=null;ui.innerHTML=hudMarkup(can,B.rule===3?'Flare · '+B.wave+'/5':B.rule?rules6[B.rule-1][0]:label);faces();orderBar()
 if(can){
  for(let [id,k] of [['left','a'],['right','d']]){
   let e=$(id);e.onpointerdown=ev=>{e.setPointerCapture(ev.pointerId);keys[k]=1};e.onlostpointercapture=()=>keys[k]=0
  }
  let el=$('arena')
  el.onpointerdown=e=>{if(!ready())return;if(move7(B.chosen)>=0){
    let r=G.getBoundingClientRect();aim7(u,B.pan+((e.clientX-r.left)*1280/r.width-640)/B.zoom);launch();return
   }
   el.setPointerCapture(e.pointerId);B.drag=[e.clientX,e.clientY]}
  el.onpointermove=e=>{if(!ready()||!B.drag)return;let dx=e.clientX-B.drag[0],dy=B.drag[1]-e.clientY,r=Math.hypot(dx,dy)*1280/G.getBoundingClientRect().width;if(r<12)return
   u.dir=dx<0?-1:1;u.angle=clamp(Math.round(Math.atan2(dy,Math.abs(dx))*180/Math.PI),5,85);u.power=clamp(Math.round(r/2.6),10,100);B.drag[2]=1}
  el.onpointerup=()=>{if(B?.drag?.[2])launch();if(B)B.drag=null};el.onpointercancel=()=>{if(B)B.drag=null}
 }
 updateUI()
}
function updateUI(){numbers()}
function ready(){return B&&B.state==='ready'&&!actor().npc&&!M.firstChild}
function choose(i){if(!ready())return;B.mark=null;B.chosen=B.chosen===i?-1:i;if(B.chosen!==-1)toast(i===-2?'Sunburst · Fire to unleash':desc(i));controls()}
function potion(){if(!ready()||B.potion||!S.potions)return;S.potions--;B.potion=true;heal(actor(),38);save();controls()}
function pause(){if(!B||B.state==='end')return;B.charge=false;B.drag=null;modal('Paused','<div class="flex center">'+btn('Resume',"M.innerHTML='' ",'green')+btn('Controls',"help('pause()')")+btn('Retreat',"endTrial();home()")+'</div>',true,"M.innerHTML='' ")}
onkeydown=e=>{
 if(e.key==='Escape'){if(B){if(B.state==='end')return;if(M.firstChild)M.innerHTML='';else pause()}else home();return}
 if(!ready())return
 let k=e.key.toLowerCase();if(k.startsWith('arrow')||k===' ')e.preventDefault();keys[k]=1
 if(e.repeat)return;if(k==='v'){lens=!lens;controls();return}if(k===' '){B.charge=true;actor().power=10}
 if(k>='5'&&k<='9'){let [,,i,c]=moves7[+k-5];if(!(actor().cd[i]>0)&&actor().sp>=c)choose(i)}
 if(k==='enter'){e.preventDefault();launch()}
 if(k>='1'&&k<='4'&&S.load[+k-1]!==undefined){let i=S.load[+k-1];if(!(actor().cd[i]>0)&&actor().sp>=costSkill(i))choose(i)}
}
onkeyup=e=>{keys[e.key.toLowerCase()]=0;if(ready()&&B.charge&&e.key===' '){B.charge=false;launch()}}
onblur=()=>{keys={};if(B&&B.state!=='end'&&!M.firstChild)pause()}
function ai(){
 let u=actor(),v=closest(u),dx=Math.abs(v.x-u.x),err=(rand()-.5)*([235,145,78][S.ai]+v.veil*200),dy=u.y-60-v.y+48
 u.angle=32+Math.floor(rand()*19);let a=u.angle*Math.PI/180
 let dist=Math.max(40,dx+err)
 let t=Math.sqrt(2*Math.max(8,dist*Math.tan(a)-dy)/Math.max(200,520+B.wind*u.dir*Math.tan(a)))
 u.power=clamp((dist/t-B.wind*u.dir*t/2)/(10.5*cos(a)*(B.weather===2?.92:1)),12,99)
 if(u.rage>=100&&B.rule===3)B.chosen=-2;else if(u.type>=6&&u.phase===1)B.chosen=[17,0,10,9,5,7,26,23][u.type-6];else if(u.type===4&&u.phase===1)B.chosen=12;else if(u.type===5&&u.phase===1)B.chosen=17;else if(u.boss&&u.phase===2)B.chosen=[0,7,12,13,5,1,9][world%7]
 else if(u.rage>=100)B.chosen=-2
 launch()
}
function origin(u){return [u.x+u.dir*26,u.y-u.size*150]}
function speed(u){return u.power*10.5*(B.weather===2?.92:1)}
function launch(){
 if(!B||B.state!=='ready'||M.firstChild)return
 let u=actor(),i=B.chosen,k=u.gear.kind,r=u.npc?1:move7(i)>=0?1+.5*(S.skills[i]||0):S.skills[i]||1
 if(costSkill(i)>u.sp){B.chosen=-1;controls();return}
 u.sp-=costSkill(i);if(i>=0)u.cd[i]=3
 if(move7(i)>=0){begin7(u,move7(i),r);return}
 cast8(u,i)
 if(i>=20)empower6(i,u,r);
 if(i===2||i===3){u.x=clamp(u.x+u.dir*(i===2?90:160),34,1886);u.y=floorAt(u.x);burst(u.x,u.y-35,'#40ffff')}
 if(i===10)u.shield=22+r*10
 if(i===11)u.mirror=true
 if(i===14)u.veil=1
 if(i===15||k===10)heal(u,i===15?24+r*12:10)
 if(i===19)u.revive=1;if(!u.npc&&((S.job===3&&i===15)||(S.job===1&&i>=0)))u.rage=Math.min(100,u.rage+24)
 let ult=i===-2,n=ult?3:i===1?5:i===0||k===2?3:i===4||i===18||i===20?2:1
 if(ult)u.rage=0
 $('toast').textContent='';B.state=ult&&S.fx?'cinema':S.fx?'cast':'flight';B.elapsed=0;B.charge=false;B.drag=null;u.kick=S.fx?0:1
 let [x,y]=origin(u),v=speed(u),angle=u.angle*Math.PI/180
 for(let j=0;j<n;j++){
 let a=angle+(j-(n-1)/2)*.044+(u.npc?0:(rand()-.5)*(100-u.acc)*.0011)
 if(!u.npc)B.fired++;B.shots.push({x,y,vx:cos(a)*u.dir*v,vy:-sin(a)*v,power:u.atk*(B.rule===1?1.45:B.rule===2?1+Math.min(1.5,.08*B.turn):1)*(ult?1.02:n===5?.48:n===3?.64:n===2?.82:1.22)*(1+.13*(r-1)),rad:ult?112:[12,20,23].includes(i)?124:k===1?96:64,k,i,age:-j*.095,trail:[]})
 }
 sound(ult?180:610,ult?.8:.35,ult?1300:125,.08);controls()
}
function burst(x,y,col,n=20){for(let j=0;j<n;j++){let a=rand()*6.28,v=rand()*250;B.fx.push({x,y,vx:cos(a)*v,vy:sin(a)*v-70,col,life:.4+rand()*.43})}}
function label(v,msg,col){B.fx.push({x:v.x,y:v.y-v.size*285,vx:0,vy:-82,msg,col,life:1.12})}
function damage(v,d){
 d=Math.max(1,Math.round(d));let soak=Math.min(v.shield,d);d-=soak;v.shield-=soak
 v.hp=Math.max(0,v.hp-d);v.hit=1;v.rage=Math.min(100,v.rage+(!v.npc&&S.job===2?28:14));label(v,'−'+d,'#fff1ae')
 if(v.hp===0&&v.revive===1){v.hp=Math.ceil(v.max*.35);v.revive=2;label(v,'✦','#4cff83')}
}
function heal(u,n){emit8(20,u.x,u.y-62,215,.9);u.hp=Math.min(u.max,u.hp+n);label(u,'+'+n,'#7fff99')}
function blast(p){
 let u=actor(),{x,y,i,k,rad}=p
 sound(165,.38,33,.14);burst(x,y,'#ffcb43',34);burst(x,y,'#fff4ce',19);B.shake=S.fx?(i===-2?16:7):0
 B.fx.push({x,y,ring:rad,life:.45,col:'#ff9939',vx:0,vy:0})
 emit8(hit8(i,k),x,y,rad*2.8,.56);if(S.fx)B.fx.push({boom:true,life:.59,x,y,vx:0,vy:0,rad,c:k===7?1:k===6?2:0})
 let targets=enemies(u),hit=false
 for(let v of targets){
 let dist=Math.hypot(v.x-x,v.y-y-v.size*112)
 if(dist>rad+v.size*64)continue
 hit=true;let crit=rand()<.13,amount=Math.max(4,p.power*(crit?u.crit/100:1)*(1-.46*dist/(rad+v.size*64))-(k===3?0:v.def*.38))
 if(!u.npc)B.dealt+=Math.min(v.hp,Math.max(0,Math.round(amount)-v.shield));damage(v,amount);if(v.mirror){damage(u,amount*.45);v.mirror=false}
 if(k===11||i===16||i===29)heal(u,Math.ceil(amount*.35))
 if(k===6||i===17||[5,23,29].includes(i)){v.scorch=false;v.poison=i===17?3:2;v.dot=Math.ceil(u.atk*.3)}
 if(k===7||[7,24,26].includes(i))v.at+=35
 if(i===6)for(let a of targets)if(a!==v&&a.hp>0)damage(a,amount*.55)
 let push=i===13||i===26?133:i===9||k===9?-64:12
 v.x+=Math.sign(push<0?v.x-x:v.x-u.x)*push
 if(v.x<12||v.x>1908){if(mode)damage(v,v.hp+v.shield+1);else damage(v,15);v.x=clamp(v.x,25,1895)}
 }
 if(hit&&!u.npc)B.hits++;u.rage=clamp(u.rage+(hit?!u.npc&&S.job===0?30:24:11),0,100)
 if(!B.immovable){B.dirty=true;let radius=i===12?116:k===4?92:55
 B.lo=Math.max(0,Math.min(B.lo??1920,Math.floor(x-radius)-2));B.hi=Math.min(1920,Math.max(B.hi??0,Math.ceil(x+radius)+3))
 for(let j=Math.max(0,Math.floor(x-radius));j<=Math.min(1919,x+radius);j++){
 let h=Math.sqrt(Math.max(0,radius*radius-(j-x)**2));if(B.h[j]>y-h)B.h[j]=Math.min(559,Math.max(B.h[j],y+h*.86))
 }}
}
function checkEnd(){
 let live=alive()
 if(new Set(live.map(a=>a.team)).size>1)return false
 let win=live.length&&live[0].team===0
 if(mode===3&&win&&B.wave<5){B.wave++;B.units[1]=unit(1,B.units[0].x<960?1750:150,1,true);if(B.rule===3){let v=B.units[1];v.rage=100;v.hp=v.max=Math.round(v.max*.75)}
 B.units[1].at=B.units[0].at;heal(B.units[0],22);return false}
 end(win);return true
}
function step(dt){
 for(let u of B.units){u.hit=Math.max(0,u.hit-dt*3);u.kick=Math.max(0,u.kick-dt*3);u.moving=Math.max(0,u.moving-dt*5);u.y+=clamp(floorAt(u.x)-u.y,-dt*400,dt*400)}
 B.elapsed+=dt;B.shake*=.84
 for(let a of B.fx){a.x+=a.vx*dt;a.y+=a.vy*dt;if(!a.msg&&!a.ring&&!a.boom&&!a.film)a.vy+=dt*420;a.life-=dt}
 B.fx=B.fx.filter(a=>a.life>0)
 let u=actor()
 if(B.state==='ready'){
 B.time-=dt
 if(u.npc){if(B.elapsed>.87)ai()}
 else{
 let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)
 if(dx&&u.sp>costSkill(B.chosen)+dt*42){u.x=clamp(u.x+dx*dt*128,22,1898);u.sp-=dt*42;u.dir=dx;u.moving=1;u.y=floorAt(u.x)}
 if(keys.arrowup||keys.arrowdown){B.keytime=(B.keytime||0)+dt;if(B.keytime>.027){u.angle=clamp(u.angle+(keys.arrowup?1:-1),5,85);B.keytime=0}}
 if(B.charge){u.power=clamp(u.power+dt*52,10,100);if(u.power>=100)launch()}
 if(B.time<=0)launch()
 }
 updateUI()
 }else if(B.state==='magic'){magicStep7(dt)}else if(B.state==='cast'){if(B.elapsed>.24){u.kick=1;B.state='flight';B.elapsed=0;let [x,y]=origin(u);burst(x,y,'#ffee9f',11)}}else if(B.state==='cinema'){if(B.elapsed>1.45){B.state='flight';u.kick=1}}
 else if(B.state==='flight'){
 for(let p of B.shots){
 p.age+=dt;if(p.age<0)continue
 p.trail.push([p.x,p.y]);if(p.trail.length>15)p.trail.shift()
 for(let j=0;j<6&&!p.dead;j++){
 let h=dt/6;p.vx+=B.wind*h;p.vy+=520*h;p.x+=p.vx*h;p.y+=p.vy*h
 let contact=enemies(u).some(v=>Math.hypot(v.x-p.x,v.y-v.size*135-p.y)<v.size*88)
 if(contact||p.y>=floorAt(p.x)||p.x<0||p.x>1920||p.age>6){
 if(!contact&&!p.bounced&&(p.k===8||p.k===5)){p.bounced=true;p.vy=-Math.abs(p.vy)*.64;if(p.k===5||p.x<0||p.x>1920)p.vx*=-.74;p.x=clamp(p.x,3,1917);p.y=Math.min(p.y,floorAt(p.x)-6);continue}
 p.dead=true;if(p.x>=0&&p.x<=1920)blast(p)
 }
 }
 }
 B.shots=B.shots.filter(p=>!p.dead)
 if(!B.shots.length){B.state='wait';B.elapsed=0}
 }else if(B.state==='wait'&&B.elapsed>.48){
 u.at+=turnDelay(u,u.sta-u.sp,B.chosen)
 if(!u.npc)B.turns++
 if(!checkEnd())newTurn()
 }
}

function endTrial(){if(S.trial>=0){S.eq[0]=S.old;S.trial=S.old=-1}}
function end(win){
 B.state='end';endTrial();$('toast').textContent='';let local=mode===4,fresh=!mode&&stage===S.clears
 let stars=win?clamp(3+(B.units[0].hp>B.units[0].max*.6)+(B.turns<=5),1,5):0,xp=win?Math.round(88+stage*3.6):12,g=win?160+stage*3:20,o=win?6+Math.floor(stage/7):1,token=win&&mode?(B.rule?4:2):0,frag=win&&(mode===5||mode===6||!mode&&stage%5===4)?(mode===6?3:1):0
 if(!local){
 missions();S.xp+=xp;S.g+=g;S.o+=o;S.a+=token;S.fr+=frag
 if(win){S.wood+=3;S.silk+=2;S.resin+=2;for(let d of B.drops)S[matKeys[d]]++;if(mode===7&&!S.paths[world]){B.gems=12;S.paths[world]=1;S.d+=12;toast('Storm trail · +12 gems')}S.daily++;S.weekly++;S.potions++;if(!mode){S.stars[stage]=Math.max(stars,S.stars[stage]||0);if(fresh)S.clears++}}
 while(S.xp>=need()&&S.lv<100){S.xp-=need();S.lv++;S.sp+=2;S.d+=3}
 if(S.lv===100)S.xp=0
 }
 save();sound(win?380:260,.85,win?1350:90,.09)
 let text=local?(alive()[0]?.name||'—')+' '+'wins':win?'Victory!':'Defeat'
 results({local,win,text,stars,xp,g,o,token,frag})
}
function loot(j){
 if(!$('loot')||B.gotLoot)return;B.gotLoot=true;let picture
 let r=(j+Math.floor(rand()*4))%4,s
 if(r===0){S.g+=220;s='220 gold'}
 if(r===1){S.d+=8;s='8 gems'}
 if(r===2){S.o+=10;s='10 ore'}
 if(r===3){let left=seq(104).filter(i=>!S.bag.includes(i)&&item(i).t<=Math.min(4,1+Math.floor(stage/20))&&(i>=60||i%12<10)),id=left[Math.floor(rand()*left.length)]
 if(id===undefined){S.d+=12;s='12 gems'}else{S.bag.push(id);s=item(id).name;picture=relic(item(id),62)}}
 save();$('loot').innerHTML='<div class="prize flex center">'+(picture||badge([8,9,10,9][r],65))+' <div><small>'+'Bonus reward'+'</small><br>'+s+'</div></div>';sound(580,.5,1600)
}
function oval(x,y,w,h,c){ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,7);ctx.fillStyle=c;ctx.fill()}
function rect(x,y,w,h,c,r=5){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=c;ctx.fill()}
function textAt(s,x,y,n=20,col='#fff9d4'){
 ctx.font='bold '+n+'px round,Tahoma,sans-serif';ctx.textAlign='center';ctx.lineJoin='round';ctx.strokeStyle='#280e1eee';ctx.lineWidth=4;ctx.strokeText(s,x,y);ctx.fillStyle=col;ctx.fillText(s,x,y)
}
const land=document.createElement('canvas');land.width=1920;land.height=720
function terrain(){
 let c=land.getContext('2d'),f=world%3,top=['#96e353','#f6ffff','#ffae38'][f],edge=['#387224','#6e9ede','#922934'][f]
 let lo=B.lo??0,hi=B.hi??1920;c.clearRect(lo,0,hi-lo,720)
 if(!terrainArt?.naturalWidth)return
 let topY=[1,345,684][f]
 for(let x=lo;x<hi;x++){
  let y=Math.round(B.h[x])-10
  c.drawImage(terrainArt,Math.floor(x*.8),topY,1,334,x,y,1,318)
  if(y<405)c.drawImage(terrainArt,Math.floor(x*.8),topY+300,1,30,x,y+318,1,100)
 }
 let shade=c.createLinearGradient(0,420,0,640);shade.addColorStop(0,'#31182a00');shade.addColorStop(1,'#1a0d217a')
 c.save();c.globalCompositeOperation='source-atop';c.fillStyle=shade;c.fillRect(lo,0,hi-lo,720);c.restore();B.lo=B.hi=null
 B.dirty=false
}
function paint(){
 let u=actor(),t=time;ctx.save()
 if(B.shake>1)ctx.translate((rand()-.5)*B.shake,(rand()-.5)*B.shake)
 if(world>=3){ctx.globalCompositeOperation='soft-light';rect(0,0,1280,720,['','#9e5cf9aa','#ffe558b0','#39efb6cc','#ff7c8acd','#4d64a4e6','#d88b3acd'][Math.floor(world/3)]);ctx.globalCompositeOperation='source-over'}
 if(B.weather>=2){
 rect(0,0,1280,720,'#23224338');ctx.strokeStyle='#fff9';ctx.lineWidth=1.4;ctx.beginPath()
 for(let i=0;i<135;i++){let x=((i*387+t*B.wind*3)%1280+1280)%1280,y=(t*610+i*217)%720;ctx.moveTo(x,y);ctx.lineTo(x-B.wind*.063,y-14)}ctx.stroke()
 }
 weather(t);ctx.translate(640,480);ctx.scale(B.zoom,B.zoom);ctx.translate(-B.pan,-480);landscape(t);if(B.dirty)terrain();ctx.drawImage(land,0,0)
 for(let a of alive()){
 let x=clamp(a.x,78,1842),y=a.y-a.size*(311+135*(1-B.zoom)*3)-52
 ant(ctx,a.x,a.y,a.size*(1.07+.48*(1-B.zoom)*3),t+a.i,{...a.gear,side:true,windup:pose6(a),dir:a.dir,ang:a.angle,hit:a.hit,kick:a.kick,move:a.moving})
 if(a.type===2)y-=22;if(a.type===3)y+=21;if(a.shield||a.mirror){ctx.strokeStyle='#89e4ff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(a.x,a.y-58,70,0,7);ctx.stroke()}
 
 textAt(a.name,x,y+18,17,a.npc?'#ffba93':'#c3ffff')
 rect(x-54,y+24,108,16,'#130d18');rect(x-52,y+26,104*a.hp/a.max,12,a.team===0?'#52b648':'#db403c')
 textAt(a.hp+' / '+a.max,x,y+38,14);rect(x-50,y+42,100*a.rage/100,4,'#ffc631')
 if(a.poison>0||a.veil||a.revive===1)textAt(a.poison>0?'−'+a.dot:a.veil?'◌':'+',x+55,y-6,18,'#a7ff8e')
 if(a===u)textAt('▼',x,y-2+3*sin(t*5),27,'#ffeb6b')
 }
 drawMagic7(u)
 if(B.state==='ready'&&!u.npc&&move7(B.chosen)<0){
 targeting(u);let [x,y]=origin(u),a=u.angle*Math.PI/180,v=speed(u)
 for(let j=1;j<=10;j++){
 let dt=j*.032,X=x+v*cos(a)*dt*u.dir+B.wind*dt*dt/2,Y=y-v*sin(a)*dt+260*dt*dt
 if(Y>floorAt(X))break;ctx.globalAlpha=1-j*.058;oval(X,Y,5,5,'#43213a');oval(X,Y,3.5,3.5,'#fffbc2')
 }ctx.globalAlpha=1
 }
 for(let p of B.shots)if(p.age>=0&&B.state==='flight'){
 let c=['#b4ff36','#6efaff','#ff6745','#dc84ff','#ff882f','#f7d34a','#59ff68','#a8eeff','#ffcd4b','#c16dff','#81ff93','#fc658a'][p.k]
 if(p.i>=20)c=['#ff962d','#78dbff','#83ff60'][(p.i-20)%3];else if(p.i>=0)c=['#b4ff45','#93ecff','#df92ff','#fff39e','#ee8935','#ff6b25','#fff56c','#72eeff','#fdbfff','#cc99ff','#68aaff','#b2e3ff','#fda147','#cff4ff','#b08fdf','#84ff83','#ff6868','#9be943','#f1fc9e','#ffeeab'][p.i]
 p.trail.forEach(([x,y],i)=>{ctx.globalAlpha=(i+1)/20;oval(x,y,2+i*.55,2+i*.55,c)});ctx.globalAlpha=1
 ctx.shadowBlur=24;ctx.shadowColor=c;oval(p.x,p.y,p.i===-2?21:12,p.i===-2?21:12,c);oval(p.x,p.y,7,7,'white');ctx.shadowBlur=0;comet(p,c)
 }
 for(let a of B.fx){
 if(a.boom)continue;ctx.globalAlpha=Math.min(1,a.life*3)
 if(a.film){ctx.globalAlpha=1;draw8(ctx,a.film,a.x,a.y,a.size,1-a.life/a.duration)}else if(a.msg)textAt(a.msg,a.x,a.y,30,a.col)
 else if(a.ring){ctx.strokeStyle=a.col||'#ffe775';ctx.lineWidth=a.life*11;ctx.beginPath();ctx.arc(a.x,a.y,a.ring*(1-a.life*2),0,7);ctx.stroke();light(a.x,a.y,a.life*118,'#fffbd883')}
 else oval(a.x,a.y,4,4,a.col);ctx.globalAlpha=1
 }
 if(S.fx)spectacle6(u,t)
 ctx.restore()
 if(B.state!=='end'&&B.state!=='ready')numbers()
  if(B.state==='cinema'){solar(t,u)}
 if(B.state==='flight'){
 let shot=B.shots.find(p=>p.age>=0)
 if(shot&&(shot.y-480)*B.zoom+480<94){
 let sx=clamp(640+(shot.x-B.pan)*B.zoom,40,1240)
 textAt(shot.vy<0?'▲':'▼',sx,122,28,'#ffdd58')
 light(sx,117,29,'#ffad0066')
 }
 }
}
