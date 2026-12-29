// Bramblebound 0.9 - Choosing the birth class: the first screen of a new hero, and the Chrysalis Crest's rebirth.
// It loads before 05-core-and-combat.js, because the village opens it as soon as the game starts without a hero.
// The scenes are the skill trees' own: images/ui/skills/<class>.webp. frame() in 05 draws the hero on #preview with birthLook().

let birthChoice=0,biAgain=false,biBusy=false
const BIRTH_SAY=[
 'Fires fans of arrows from afar, and is gone before the answer comes.',
 'Burns, freezes and shocks. Nobody hits harder, and nobody is easier to hurt.',
 'Hides behind a thick shell, then breaks the ground under everyone.',
 'Mends wounds, shields friends with petals and lets poison do the rest.',
 'Bombs, rockets and lasers. Little is left standing around a hit.',
 'Raises beetles from the dead and drains the living.'
]
// Letters, digits, spaces, _ and -: the same names that a saved game may bring back
const heroName=v=>String(v||'').replace(/[^\p{L}\d _-]/gu,'').trim().slice(0,14)||'Pip'

// The hero in the gear this class starts with
function birthLook(){
 const eq=Array(12).fill(-1),[w,h,b]=starterGearForClass(birthChoice).map(id=>ITEM_BY_ID[id].cid)
 eq[0]=w;eq[2]=h;eq[4]=b
 return appearance(eq,birthChoice)
}
// How the classes compare at level 50; the best of the six fills the bar
function biBars(c){
 const at=(g,k)=>g[k]+49*g[k+'G']
 return HB_STATS.slice(0,5).map(([k,l,,col],i)=>`<li style="--tc:${col};--i:${i}">${hbSign(k,col)}<span>${l}</span><s><i style="width:${Math.round(at(CLASS_GROWTH[c],k)/Math.max(...CLASS_GROWTH.map(g=>at(g,k)))*100)}%"></i></s></li>`).join('')
}
const biSkill=id=>{const k=skillById(id);return `<b>${k.name}</b>${k.desc.replace(/^(Passive|Ultimate \(100 Rage\)): /,'')}`}
function biPath(c,n){
 const base=c*12+n*6
 return `<section class="bi-path"><h3>${CLASSES[c].branches[n]}</h3><div>${seq(6).map(j=>{const k=skillById(base+j);return `<button class="plain bi-skill ${j?'':'on'} ${j===5?'ult':''}" data-id="${base+j}" aria-label="${k.name}" onpointerenter="biShow(this)" onfocus="biShow(this)" onclick="biShow(this)">${rune(base+j,j===5?54:42)}</button>`}).join('')}</div><p>${biSkill(base)}</p><small>${biNote(0)}</small></section>`
}
const biNote=j=>j===0?'You start with this one':j===5?'Ultimate, costs a full Rage meter':j===2?'Always at work':'Learned with skill points'
function biShow(b){
 const box=b.closest('.bi-path'),id=+b.dataset.id
 box.querySelectorAll('.bi-skill').forEach(o=>o.classList.toggle('on',o===b))
 box.querySelector('p').innerHTML=biSkill(id);box.querySelector('small').textContent=biNote(id%6)
}
// Why this class cannot be taken, or nothing
const biShut=c=>!biAgain?'':c===unlockedClasses()[0]?'You are one already':hasClass(c)?'You have this class already':(S.crests||0)<1?'You need a Chrysalis Crest':''

function birthScreen(reclass=false){
 page='birth';biAgain=!!reclass;biBusy=false;keys={}
 birthChoice=biAgain?seq(6).find(c=>!hasClass(c))??0:clamp(S.job||0,0,5)
 const old=unlockedClasses()[0],pts=biAgain?classSpSpent(old):0
 const sub=biAgain?`Costs 1 Chrysalis Crest, you have ${S.crests||0}. ${pts?`The ${pts} skill points you spent as ${CLASSES[old].name} come back.`:''}`:'More classes can join later, at levels 50, 100 and 150'
 const coin=c=>`<button class="plain bi-coin" data-c="${c}" style="--cls:${CLASS_ACCENTS[c]}" onclick="biPick(${c})"><span>${classEmblem(c,88)}</span><b>${CLASSES[c].name}</b>${biAgain&&hasClass(c)?`<em>${c===old?'You now':'Yours'}</em>`:''}</button>`
 M.innerHTML=`<section class="forge birth" role="dialog" aria-label="Choose your birth class"><div class="bi-scenes" aria-hidden="true"></div><canvas class="bi-fx" width="1256" height="708" aria-hidden="true"></canvas>
  <header><h1>${biAgain?'Be born again':'Choose your birth class'}</h1><p>${sub}</p></header>${biAgain?'<button class="fg-x" onclick="profile()" aria-label="Close">×</button>':''}
  <aside class="bi-card bi-who"></aside>
  <div class="bi-stage"><span class="hb-altar"></span><canvas id="preview" width="800" height="600"></canvas>${biAgain?`<p class="bi-name">${S.name}</p>`:`<label class="bi-name"><input id="heroNameInput" type="text" value="${S.name}" maxlength="14" placeholder="Pip" autocomplete="off" spellcheck="false" aria-label="Your hero's name" oninput="S.name=heroName(this.value)" onchange="this.value=S.name" onkeydown="if(event.key==='Enter')this.blur()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19Z"/></svg></label>`}</div>
  <aside class="bi-card bi-paths"></aside>
  <nav class="bi-row l" aria-label="Classes">${[0,1,2].map(coin).join('')}</nav><div class="bi-go"></div><nav class="bi-row r" aria-label="More classes">${[3,4,5].map(coin).join('')}</nav></section>`
 // the class in front loads at once, the others follow behind it
 artWarm(CLASSES.flatMap(c=>[imageOf(biScene(c.id)),...Object.values(HERO_RIGS[c.id]?.parts||{}),HERO_RIGS[c.id]?.headCap]),true)
 biFx(M.querySelector('.bi-fx'));biDraw()
}
const biScene=c=>`images/ui/skills/${CLASSES[c].name.toLowerCase()}.webp?v=atlas162`
function biPick(c){
 if(biBusy||c===birthChoice||!M.querySelector('.birth'))return
 birthChoice=c;chime('page');biDraw()
}
function biDraw(){
 const box=M.querySelector('.birth'),c=birthChoice,k=CLASSES[c],no=biShut(c);if(!box)return
 box.style.setProperty('--cls',CLASS_ACCENTS[c])
 const scenes=box.querySelector('.bi-scenes'),s=document.createElement('i');s.style.backgroundImage=`url(${biScene(c)})`;scenes.append(s)
 while(scenes.children.length>2)scenes.firstChild.remove()
 box.querySelector('.bi-who').innerHTML=`<div class="bi-in"><small>${k.title}</small><h2>${k.name}</h2><p>${BIRTH_SAY[c]}</p><p class="bi-gift">${k.identity}</p><ul>${biBars(c)}</ul></div>`
 box.querySelector('.bi-paths').innerHTML=`<div class="bi-in">${biPath(c,0)}${biPath(c,1)}</div>`
 box.querySelectorAll('.bi-coin').forEach(b=>{const on=+b.dataset.c===c;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})
 box.querySelector('.bi-go').innerHTML=`<button class="fg-btn ember big" onclick="biBegin()" ${no?'disabled':''}>${no||(biAgain?'Be reborn as ':'Begin as ')+k.name}</button>`
 const pic=box.querySelector('#preview');pic.classList.remove('in');void pic.offsetWidth;pic.classList.add('in')
}
// The arrows walk through the classes; Escape leaves only a rebirth, a new hero has to choose
addEventListener('keydown',e=>{
 if(page!=='birth'||!M.querySelector('.birth')||document.getElementById('ig-confirm'))return
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(biAgain&&!biBusy)profile()}
 else if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&e.target.tagName!=='INPUT'){e.preventDefault();biPick((birthChoice+(e.key==='ArrowRight'?1:5))%6)}
},true)

function biBegin(){
 const c=birthChoice;if(biBusy||biShut(c))return
 if(!biAgain){biBusy=true;confirmBirth(c);return biShine(()=>{home();toast('Welcome, '+S.name+' the '+CLASSES[c].name+'!')})}
 gameConfirm('Be reborn as '+CLASSES[c].name+'?',`This uses 1 Chrysalis Crest. Your ${CLASSES[unlockedClasses()[0]].name} skills go, and their points come back. Gear that a ${CLASSES[c].name} cannot use goes to your bag.`,()=>{
  if(biBusy)return;const back=applyCrest(c);if(back===false)return
  biBusy=true;biShine(()=>{profile();toast('Reborn as '+CLASSES[c].name+'!'+(back?' '+back+' skill points came back':''))})
 },'Be reborn',false)
}
// The hero is born: the panels part, light bursts out of the altar, the name appears
function biShine(then){
 const box=M.querySelector('.birth');chime('loot')
 if(!box||!fgMotion())return then()
 box.insertAdjacentHTML('beforeend',`<div class="bi-born"><h2>${S.name}</h2><p>the ${CLASSES[birthChoice].name}</p></div>`)
 box.classList.add('born');box.querySelector('.bi-fx').burst=true
 setTimeout(()=>{if(box.isConnected)then()},2100)
}
function confirmBirth(c){
 S.name=heroName(S.name);S.born=1;S.job=c;S.classes=[c];S.second=-1
 S.inv=[];S.nextUid=10000;S.invVer=2
 const [w,h,b]=starterGearForClass(c).map(id=>grantItem(id))
 S.eq=[w,-1,h,-1,b,-1,-1,-1,-1,-1,-1,-1]
 S.claims.m4=1
 S.skills={[c*12]:1,[c*12+6]:1};S.load=[c*12,c*12+6]
 save()
}
// Gives back the skill points that returned, or false when nothing happened
function applyCrest(c){
 if((S.crests||0)<1||hasClass(c))return false
 const old=S.classes[0],refund=classSpSpent(old)
 for(let s=0;s<12;s++){const id=old*12+s;delete S.skills[id];S.load=S.load.filter(x=>x!==id)}
 S.sp+=refund;S.crests--;S.classes[0]=c;S.job=c
 S.skills[c*12]=1;S.skills[c*12+6]=1;ensureDefaultLoad()
 for(const id of [c*12,c*12+6])if(!S.load.includes(id)&&skillById(id).kind!=='passive'&&S.load.length<maxBattleSlots(S.lv))S.load.push(id)
 // what the new class cannot use comes off; the hand never stays empty
 const wrong=x=>x&&Array.isArray(x.classes)&&x.classes.length&&!x.classes.some(hasClass)
 S.eq=S.eq.map((id,j)=>j&&id>=0&&wrong(item(id))?-1:id)
 if(wrong(item(S.eq[0]))){
  const best=S.inv.filter(i=>{const x=item(i.uid);return x.slot===0&&canEquipItem(x).ok}).sort((a,b)=>item(b.uid).power-item(a.uid).power)[0]
  S.eq[0]=best?best.uid:grantItem(starterGearForClass(c)[0])
 }
 save();return refund
}

// Light from above, a glow on the altar and motes in the colour of the class; a burst when the hero is born
function biFx(cv){
 const c=cv.getContext('2d'),X=628,Y=452,TAU=Math.PI*2,P=[],t0=performance.now();let last=t0,lit=0
 const glow=(x,y,r,col,a)=>{c.globalAlpha=clamp(a,0,1);const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(.28,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
 const draw=now=>{
  if(!cv.isConnected)return
  const dt=Math.min(.05,(now-last)/1000),t=(now-t0)/1000,col=CLASS_ACCENTS[birthChoice];last=now;c.clearRect(0,0,1256,708);c.globalCompositeOperation='lighter'
  if(cv.burst&&!lit){lit=t;for(let i=0;i<110;i++){const a=Math.random()*TAU,s=150+Math.random()*420;P.push({x:X,y:Y-110,vx:Math.cos(a)*s,vy:Math.sin(a)*s-90,l:1.7,m:1.7,s:3+Math.random()*6,w:Math.random()<.35,b:1})}}
  const q=lit?t-lit:0,boom=lit?Math.max(0,1-q/1.5):0
  for(let k=0;k<4;k++){const x=X-108+k*72,sway=Math.sin(t*.35+k*1.7)*16,g=c.createLinearGradient(0,0,0,Y+20);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.globalAlpha=.10+.05*Math.sin(t*.8+k*2)+boom*.3;c.fillStyle=g;c.beginPath();c.moveTo(x-16,-10);c.lineTo(x+16,-10);c.lineTo(x+46+sway,Y+20);c.lineTo(x-46+sway,Y+20);c.fill()}
  c.save();c.translate(X,Y);c.scale(1,.26);glow(0,0,210,col,.34+.06*Math.sin(t*1.7)+boom*.6);c.restore()
  if(boom){glow(X,Y-120,150+q*330,col,boom*.8);for(let k=0;k<3;k++){const r=(q-k*.16)*520;if(r>0){c.globalAlpha=boom*.8;c.strokeStyle=k%2?'#ffffff':col;c.lineWidth=7*boom+1;c.beginPath();c.ellipse(X,Y,r,r*.26,0,0,TAU);c.stroke()}}}
  if(P.length<200&&Math.random()<dt*24)P.push({x:X+(Math.random()-.5)*400,y:Y+20+Math.random()*50,vx:(Math.random()-.5)*14,vy:-26-Math.random()*44,l:5,m:5,s:1.6+Math.random()*3,w:Math.random()<.2})
  for(let i=P.length-1;i>=0;i--){const p=P[i];p.l-=dt;if(p.l<=0){P.splice(i,1);continue}
   if(p.b){p.vx*=1-1.6*dt;p.vy=p.vy*(1-1.6*dt)+60*dt}p.x+=p.vx*dt;p.y+=p.vy*dt
   glow(p.x+(p.b?0:Math.sin(t+i)*6),p.y,p.s*2.6,p.w?'#fff0c0':col,Math.min(1,(p.m-p.l)*3)*Math.min(1,p.l/p.m*2)*.85)}
  c.globalAlpha=1;requestAnimationFrame(draw)
 }
 if(fgMotion())requestAnimationFrame(draw)
}
