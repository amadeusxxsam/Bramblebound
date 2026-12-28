// Bramblebound 0.9 - Two players on one screen (battle mode 4): both choose a class, gear out of the one bag, and skills before they fight.
// The choice is remembered in S.duo = [{job, eq: 12 pieces, load: skill ids}, the same for player 2].
// In battle each hero carries it as u.duo {eq, job, classes, lv, skills, load}; kitOf(u) and kitHas(u,n) in 05 read it. The buttons and bars of the
// battle look at the save itself, so for one turn the save shows the kit of whoever acts. duoReal keeps yours meanwhile, save() writes yours.
// Nothing wears out, no arrow is used up, and the same piece may be worn by both.

const DUO_HP=3
const duoSlots=()=>Math.max(4,maxBattleSlots(S.lv)),duoRank=k=>k.kind==='ultimate'?2:3
const duoStarter=job=>starterGearForClass(job).map(id=>ITEM_BY_ID[id].cid)
// May this hero wear this piece in this place? Level and rebirth count as always; the class is the one chosen here.
function duoFits(id,slot,job){
 const x=id>=10000?getInstance(id)&&item(id):duoStarter(job).includes(id)&&item(id)
 return !!x&&slotMatchesItem(x,slot)&&!x.isBroken&&(!x.classes?.length||x.classes.includes(job))&&(x.bypassLv||x.reqLv<=S.lv)&&(slot!==7||(S.reb||0)>=(x.reqReb||1))
}
// Everything from the bag for one place, and the class's first gear for whoever owns nothing better
const duoStock=(slot,job)=>[...S.bag,...duoStarter(job).filter(c=>!ownsCatalogItem(c))].filter(id=>duoFits(id,slot,job))
const duoSkills=job=>SKILLS.filter(k=>k.job===job&&k.kind!=='passive'),duoUlt=id=>skillById(id)?.kind==='ultimate'
const duoKit=d=>({eq:d.eq.slice(),job:d.job,classes:[d.job],lv:S.lv,skills:Object.fromEntries(SKILLS.filter(k=>k.job===d.job).map(k=>[k.id,Math.min(k.maxRank,duoRank(k))])),load:d.load.slice()})
const duoPower=d=>rvPower(stats(d.eq,duoKit(d)))
// The strongest piece for every place, one place after the other
function duoBest(d){
 const [w,h,b]=duoStarter(d.job);d.eq=Array(12).fill(-1);d.eq[0]=w;d.eq[2]=h;d.eq[4]=b
 for(let s=0;s<12;s++){
  let best=d.eq[s],top=duoPower(d)
  for(const id of duoStock(s,d.job)){if(s===10&&id===d.eq[9])continue;d.eq[s]=id;const p=duoPower(d);if(p>top){top=p;best=id}}
  d.eq[s]=best
 }
 return d
}
const duoFresh=job=>duoBest({job,eq:[],load:[0,6,1,5].map(n=>job*12+n)})
// What was sold, broken or outgrown since last time makes room
function duoState(){
 if(!Array.isArray(S.duo)||S.duo.length!==2){
  const me={job:S.job,eq:S.eq.map((id,s)=>duoFits(id,s,S.job)?id:-1),load:S.load.filter(id=>skillById(id)?.job===S.job)}
  if(!me.load.length)me.load=[S.job*12];S.duo=[me,duoFresh((S.job+1)%6)]
 }
 for(const d of S.duo){
  d.job=clamp(d.job|0,0,5);d.eq=seq(12).map(s=>duoFits(d.eq?.[s],s,d.job)?d.eq[s]:-1);if(d.eq[0]<0)d.eq[0]=duoStarter(d.job)[0]
  d.load=(d.load||[]).filter(id=>skillById(id)?.job===d.job&&skillById(id).kind!=='passive').slice(0,duoSlots());if(!d.load.length)d.load=[d.job*12]
 }
 return S.duo
}

/* ---------- The screen before the fight ---------- */
let duoPick=null // [player, place] while the bag is open for one of them
function duoOpen(){
 G.querySelector('.path-badge')?.remove();trainRestore();duoOff();B=null;ui.innerHTML='';G.className='';page='duo';keys={};duoPick=null;play6(false);duoState();chime('page');duoDraw()
}
function duoSide(p){
 const d=S.duo[p],cap=duoSlots(),open=duoPick?.[0]===p?duoPick[1]:-1
 const cell=s=>{const x=d.eq[s]>=0&&item(d.eq[s]);return `<button class="plain dp-slot ${x?'':'none'} ${open===s?'on':''}" style="--t:${x?colors[x.rar]:'#8a7a62'}" onclick="duoSlot(${p},${s})" title="${x?`${x.name}${x.u?' +'+x.u:''}, ${ITEM_TIERS[x.rar].name}`:'Empty'}">${x?_fIco(x.id,46)+(x.u?`<b>+${x.u}</b>`:''):`<small>${slots()[s]}</small>`}</button>`}
 let bag=''
 if(open>=0){
  const list=duoStock(open,d.job).filter(id=>!(open>8&&open<11&&id===d.eq[open===9?10:9])).map(item).sort((a,b)=>b.rar-a.rar||b.power-a.power||b.u-a.u)
  bag=`<div class="dp-bag"><header><h3>${slots()[open]}</h3><button class="plain dp-x" onclick="duoSlot(${p},${open})" aria-label="Close">×</button></header><div class="dp-list">${open&&d.eq[open]>=0?`<button class="plain dp-slot none" onclick="duoWear(${p},${open},-1)"><small>Take off</small></button>`:''}${list.map(x=>`<button class="plain dp-slot ${x.i===d.eq[open]?'on':''}" style="--t:${colors[x.rar]}" onclick="duoWear(${p},${open},${x.i})" title="${x.name}${x.u?' +'+x.u:''}, ${ITEM_TIERS[x.rar].name}${x.uid<0?', lent for this fight':''}">${_fIco(x.id,46)}${x.u?`<b>+${x.u}</b>`:''}</button>`).join('')}</div>${list.length?'':'<p>Nothing in the bag fits this class and place.</p>'}</div>`
 }
 return `<section class="dp-side p${p+1}" style="--cls:${CLASS_ACCENTS[d.job]}"><header><div><h2>${p?'Player 2':S.name}</h2><small>${CLASSES[d.job].name}, power <b>${hbNum(duoPower(d))}</b></small></div><nav>${seq(6).map(c=>`<button class="plain ${c===d.job?'on':''}" style="--cls:${CLASS_ACCENTS[c]}" onclick="duoClass(${p},${c})" title="${CLASSES[c].name}" aria-label="${CLASSES[c].name}" aria-pressed="${c===d.job}">${classEmblem(c,50)}</button>`).join('')}</nav></header>
  <div class="dp-body"><div class="dp-col">${[0,1,2,3,4,5].map(cell).join('')}</div><div class="dp-hero"><canvas id="duo${p}" width="300" height="290"></canvas><div class="dp-acts">${hbBtn('Best gear',`duoAuto(${p})`,'brass sm')}${hbBtn('Bare',`duoBare(${p})`,'plain sm')}</div>${bag}</div><div class="dp-col">${[6,7,8,9,10,11].map(cell).join('')}</div></div>
  <footer><p><b>Skills</b><span>${d.load.length} of ${cap}</span></p><div>${duoSkills(d.job).map(k=>{const at=d.load.indexOf(k.id);return `<button class="plain dp-skill ${at>=0?'on':''} ${k.kind==='ultimate'?'ult':''}" onclick="duoSkill(${p},${k.id})" title="${k.name}: ${k.desc}" aria-pressed="${at>=0}">${rune(k.id,46)}${at>=0?`<b>${at+1}</b>`:''}</button>`}).join('')}</div></footer></section>`
}
function duoDraw(){
 show8(`<section class="forge duoset" aria-label="Two players, one screen"><header class="dp-head"><h1>Two players, one screen</h1><p>Both choose a class, gear from the bag and skills</p></header><button class="fg-x" onclick="arena()" aria-label="Close">×</button>
  ${duoSide(0)}<span class="dp-vs" aria-hidden="true">vs</span>${duoSide(1)}
  <div class="dp-go">${hbBtn('Back to the hall','arena()','plain')}<p>Triple health, equal skill ranks. Nothing wears out and no arrows are used up.</p>${hbBtn('Fight','duoFight()','ember big')}</div></section>`)
 S.duo.forEach((d,p)=>rivalPose($('duo'+p),{...appearance(d.eq,d.job),tone:p*3},{x:150,y:252,k:.86,dir:p?-1:1}))
}
function duoClass(p,c){const d=S.duo[p];if(d.job===c)return;S.duo[p]=duoFresh(c);duoPick=null;save();chime('page');duoDraw()}
function duoSlot(p,s){duoPick=duoPick&&duoPick[0]===p&&duoPick[1]===s?null:[p,s];chime('page');duoDraw()}
function duoWear(p,s,id){S.duo[p].eq[s]=id;duoPick=null;save();chime('page');duoDraw()}
function duoAuto(p){duoBest(S.duo[p]);duoPick=null;save();chime('loot');duoDraw()}
function duoBare(p){const d=S.duo[p];d.eq=Array(12).fill(-1);d.eq[0]=duoStarter(d.job)[0];duoPick=null;save();chime('page');duoDraw()}
function duoSkill(p,id){
 const d=S.duo[p]
 if(d.load.includes(id)){if(d.load.length<2)return toast('Keep at least one skill');d.load=d.load.filter(x=>x!==id)}
 else if(d.load.length>=duoSlots())return toast('All places are used. Take one out first')
 else if(duoUlt(id)&&d.load.filter(duoUlt).length>=maxEquippedUlts(S.lv))return toast(`Only ${maxEquippedUlts(S.lv)} ultimate${maxEquippedUlts(S.lv)>1?'s':''} at a time`)
 else d.load.push(id)
 save();chime('page');duoDraw()
}
function duoFight(){save();start(4,Math.floor(rand()*(Math.min(51,S.clears)+1)))}
addEventListener('keydown',e=>{if(e.key==='Escape'&&page==='duo'&&!B){e.preventDefault();e.stopImmediatePropagation();if(duoPick){duoPick=null;duoDraw()}else arena()}},true)

/* ---------- In battle ---------- */
function duoUnit(i,x){
 const p=i?1:0,kit=duoKit(duoState()[p]),[atk,def,life,agi,sta,critChance,crit]=stats(kit.eq,kit),hp=life*DUO_HP
 return {i,x,y:floorAt(x),name:p?'Player 2':S.name,dir:x>worldW()*.5?-1:1,npc:false,duo:kit,boss:false,team:p,hp,max:hp,atk,def,agi,sta,critChance,crit,sp:sta,angle:40,power:85,rage:0,at:0,gear:{...appearance(kit.eq,kit.job),tone:p*3},size:.395,cd:{},hit:0,kick:0,moving:0,poison:0,shield:0,veil:0,revive:0,phase:1}
}
// Whoever acts sees their own skills, stamina prices and gear effects
function duoOn(u){
 if(!u?.duo)return
 duoReal??={eq:S.eq,job:S.job,classes:S.classes,skills:S.skills,load:S.load}
 const {eq,job,classes,skills,load}=u.duo;Object.assign(S,{eq,job,classes,skills,load})
 if(B.turn===21){runBanner('The sand burns','Every hit grows stronger each turn');chime('telegraph')}
}
