// Bramblebound 0.9 - The Bag, the Hero page and the Skills page. They share the Forge's frame and metalwork (.forge) and one set of tabs.
// State and rules live in 01-sprites-and-inventory.js, 05-core-and-combat.js and skills-data.js; the Market is in 03e-market-ui.js.

const HUB_TABS=[['bag','Bag','inventory(0)','ui_bag'],['market','Market','inventory(1)','ui_market'],['forge','Forge','upgradeBench()','ui_forge'],['hero','Hero','profile()','ui_profile'],['skills','Skills','skills()','ui_skills'],['quests','Quests','quests()','ui_quests']]
const hbNum=n=>(n||0).toLocaleString('en')
const hbQty=(n,cls='')=>`<em class="hb-qty ${cls}">×${n>9999?Math.floor(n/1000)+'k':hbNum(n)}</em>`
// The picture of a piece of gear, snapped in two when it is broken
const hbArt=(x,size,big=false)=>{const p=big?fgArt(x.id,size):_fIco(x.id,size,'◆');return x.isBroken?cleave(p,size,x.id):p}
const hbBtn=(label,fn,cls='plain',off=false,title='')=>`<button class="fg-btn ${cls}" onclick="${fn}" ${off?'disabled':''} ${title?`title="${title}"`:''}>${label}</button>`

let hubLast=''
function hubShell(key,title,sub,body,purse=3){
 const enter=hubLast!==key||!M.querySelector('.hub.'+key);hubLast=key
 show8(`<div class="forge hub ${key}"><header class="fg-head"><div class="fg-name"><h1>${title}</h1><small>${sub}</small></div>
  <nav class="fg-tabs">${HUB_TABS.map(([k,l,f,ic])=>`<button class="fg-tab ${k===key?'on':''}" data-tab="${k}" onclick="${f}">${_fIco(ic,34)}<b>${l}</b>${k==='skills'&&S.sp?`<sup>${S.sp}</sup>`:k==='quests'&&questsReady().length?`<sup>${questsReady().length}</sup>`:''}</button>`).join('')}</nav>
  <div class="fg-purse">${wallet(purse)}<button class="fg-x" onclick="home()" aria-label="Close">×</button></div></header>
  <main class="hb-room ${enter?'enter':''}">${body}</main></div>`)
 return enter
}

/* ---------- Bag ---------- */
let hbTools=false
const BAG_PER=15
const BAG_TABS=[['All','ui_chest'],['Weapons','wpn_g3_sun_axe'],['Armor','set_l_sunstrider_s4'],['Supplies','cons_heal_s'],['In use','ui_profile']]

// One of the twelve places on the hero
function hbSlot(j){
 const id=S.eq[j],x=id>=0?item(id):null,shut=j===7&&(S.reb||0)<1
 return `<button class="fg-tile hb-slot ${x?'':'empty'} ${x?.isBroken?'is-broken':''} ${filterSlot===j||x&&selection===id?'chosen':''}" data-slot="${j}" data-grade="${x?x.rar:0}" onclick="openSlot(${j})" title="${slots()[j]}${x?', '+x.name+(x.u?' +'+x.u:'')+'. Click to see gear for this place, double-click to take it off':shut?', opens after a rebirth':', empty'}">${x?hbArt(x,42):`<span class="ghost">${art(j?j+11:0,30)}</span>`}${x?.u?fgPlus(x.u):''}${x&&selection===id?hbI(id):''}${x?wearBar(x):''}</button>`
}
// How whole a piece still is: green, amber below half, red below a fifth
function wearBar(x){const p=Math.round((x.durPct??1)*100);return `<s class="wear" title="Durability ${x.dur} of ${x.maxDur}"><i class="${p<WEAR_LOW?'is-broken':p<50?'is-worn':''}" style="width:${Math.max(p,6)}%"></i></s>`}
const WEAR_LOW=20
// Before a battle: what you wear is about to break. Returns true when it stops to ask; go() runs if you want to fight anyway.
function wornWarn(go){
 const low=S.eq.filter(i=>i>=0).map(i=>[i,item(i)]).filter(([,x])=>x&&x.maxDur>0&&Math.round((x.durPct??1)*100)<WEAR_LOW).sort((a,b)=>a[1].durPct-b[1].durPct)
 if(!low.length)return false
 gameConfirm(low.length>1?`${low.length} pieces are nearly broken`:'A piece is nearly broken',`<div class="worn-list">${low.slice(0,6).map(([,x])=>`<span data-grade="${x.rar}">${_fIco(x.id,54)}<b>${x.name}</b><small>${x.isBroken?'Broken':`${x.dur} of ${x.maxDur}`}</small>${wearBar(x)}</span>`).join('')}</div>A broken piece only gives half of its strength.`,go,'Fight anyway',true)
 const b=document.querySelector('#ig-confirm .cancel');b.textContent='Mend it first';b.onclick=()=>{closeGameConfirm();document.getElementById('levelUp')?.remove();upgradeBench(low[0][0])}
 chime('armor_break');return true
}
// The set bonuses keep one line whatever you try on, so the hero and the places around them never move.
function hbSetLine(sets){
 const say=s=>`${s.name}, ${s.tier} pieces: ${s.desc.replace(/ · /g,', ')}`
 const line=!sets.length?'No set bonus yet':sets.length===1?`<b>${sets[0].name}, ${sets[0].tier} pieces</b> ${sets[0].desc.replace(/ · /g,', ')}`:sets.map(s=>`<b>${s.name}</b> ${s.tier} pieces`).join(', ')
 return `<div class="hb-sets ${sets.length?'':'none'}" title="${sets.length?sets.map(say).join('. '):'Wear two pieces of one set'}"><p>${line}</p></div>`
}
function hbHero(){
 const now=stats(),then=stats(dress),power=s=>s[0]*8+s[1]*5+s[2]+s[3]*2+s[4]+s[5]+s[6],trial=dress.some((a,i)=>a!==S.eq[i]),diff=power(then)-power(now)
 const cm=_CLASS_META[S.job]||_CLASS_META[0],sets=computeSetBonuses(dress).activeSets
 const row=([l,i,u])=>{const d=then[i]-now[i];return `<p><span>${l}</span><b>${hbNum(then[i])}${u}</b><i class="${d>0?'up':d<0?'down':''}">${d?(d>0?'+':'−')+Math.abs(d):''}</i></p>`}
 return `<section class="fg-shelf hb-hero" style="--cls:${cm.col}">
  <button class="hb-id" onclick="profile()" title="Open the Hero page"><span class="hb-crest">${classEmblem(S.job,44)}</span><span><b>${jobs()[S.job]}</b><small>${cm.sub}</small></span><em>Level <b>${S.lv}</b></em></button>
  <div class="hb-stage"><span class="hb-altar"></span><canvas id="preview" width="690" height="544"></canvas>
   <div class="hb-rail">${[2,3,4,5,6].map(hbSlot).join('')}</div><div class="hb-rail r">${[7,8,9,10,11].map(hbSlot).join('')}</div>
   <div class="hb-hands">${hbSlot(0)}<button class="hb-turn" onclick="look*=-1" title="Turn around" aria-label="Turn around">↻</button>${hbSlot(1)}</div></div>
  <div class="hb-power ${trial&&diff?diff>0?'up':'down':''}"><span>${trial?'Power with this':'Battle power'}</span><b>${hbNum(power(then))}</b>${trial&&diff?`<i>${diff>0?'+':'−'}${hbNum(Math.abs(diff))}</i>`:''}</div>
  <div class="hb-stats">${[['Attack',0,''],['Defense',1,''],['Health',2,''],['Agility',3,''],['Stamina',4,''],['Crit chance',5,'%'],['Crit damage',6,'%']].map(row).join('')}<p><span>Set pieces</span><b>${computeSetBonuses(dress).count}</b><i></i></p></div>
  ${hbSetLine(sets)}</section>`
}
function hbTile(i,j){
 if(i===undefined)return '<span class="fg-tile blank"></span>'
 const on=selection===i?'chosen':''
 if(i<0){
  const z=supplies(i,74),belt=i<=-1000?(S.belt||[]).indexOf(CONSUMABLE_CATALOG[-1000-i]?.id):-1
  return `<button class="fg-tile hb-tile sup ${on}" data-grade="${z[4]||0}" style="--j:${j}" onclick="pick(${i})" title="${z[0]}, you have ${z[1]}"><span class="hb-pic">${z[2]}</span><b class="hb-label">${z[0]}</b>${hbQty(z[1])}${hbI(i)}${belt>=0?`<u class="belt" title="Ready for battle, place ${belt+1}">${belt+1}</u>`:''}</button>`
 }
 const x=item(i),worn=inUse(i),pct=Math.round((x.durPct??1)*100),ok=canEquipItem(x).ok
 return `<button class="fg-tile hb-tile ${on} ${x.isBroken?'is-broken':ok?'':'shut'}" data-grade="${x.rar}" style="--j:${j}" onclick="pick(${i})" onpointerdown="beginDrag(event,${i})" oncontextmenu="event.preventDefault();selection=${i};wearNow()" title="${x.name}${x.u?' +'+x.u:''}, ${titleOf(x)}, ${gearText(x)}. Double-click to ${worn?'take it off':'wear it'}"><span class="hb-pic">${hbArt(x,72)}</span><b class="hb-label">${x.name}</b>${x.u?fgPlus(x.u):''}${hbI(i)}${worn?'<u title="Wearing it">✓</u>':x.isBroken?'<span class="hb-tag">Broken</span>':ok?'':`<u class="lock" title="${canEquipItem(x).reason}">${SK_LOCK}</u>`}${pct<100?`<s><i class="${x.isBroken?'is-broken':x.isWorn?'is-worn':''}" style="width:${pct}%"></i></s>`:''}</button>`
}
// The drinks you carry into battle stand on a shelf of their own. Each place has a number, the same key as in battle.
function hbBelt(){
 const n=S.beltSlots||2
 return `<div class="hb-belt"><img src="images/ui/hub/shelf.webp?v=atlas162" alt="" draggable="false">${seq(n).map(b=>{const id=(S.belt||[])[b],c=id&&CONS_BY_ID[id];return c?`<button class="hb-loop ${selection===-1000-c.idx?'on':''}" onclick="hbInfo(${-1000-c.idx})" title="${c.name}, you have ${getCons(id)}. Ready for battle"><span>${_fIco(id,60)}</span><b>${hbNum(getCons(id))}</b></button>`:`<button class="hb-loop void" onclick="tab(3)" title="Empty place. Pick a drink to take into battle"><span></span><b>+</b></button>`}).join('')}${n<5?`<button class="hb-loop add" onclick="expandBeltSlots()" title="Open one more place: 1 Belt Pouch Clasp and ${400*n} gold"><span>${SK_LOCK}</span><b>New place</b></button>`:''}</div>`
}
const hbPager=(cur,n,fn='setPage')=>`<div class="fg-pager"><button class="fg-pg" onclick="${fn}(${cur-1})" ${cur?'':'disabled'} aria-label="Previous page">‹</button><span>${cur+1} / ${n}</span><button class="fg-pg" onclick="${fn}(${cur+1})" ${cur<n-1?'':'disabled'} aria-label="Next page">›</button></div>`
function hbWheel(e,n){const d=e.deltaY>0?1:-1,now=performance.now();if(now-(hbWheel.t||0)<140||bagPage+d<0||bagPage+d>=n)return;hbWheel.t=now;setPage(bagPage+d)}

// What a piece gives, next to what you wear in its place
const HB_FACTS=[['atk','Attack',''],['def','Defense',''],['hp','Health',''],['agi','Agility',''],['sta','Stamina',''],['cc','Crit chance','%'],['cd','Crit damage','%'],['pctAtk','Attack bonus','%'],['pctHp','Health bonus','%'],['pierce','Armor pierce','%']]
function hbFacts(x){
 const worn=S.eq[x.slot],old=worn>=0&&worn!==x.i?item(worn):null,b=itemBonuses(x),o=old?itemBonuses(old):null
 return {old,html:`<div class="hb-facts">${HB_FACTS.filter(([k])=>b[k]||o?.[k]).map(([k,l,u])=>{const d=o?b[k]-o[k]:0;return `<p><span>${l}</span><b>${'+'+(b[k]||0)+u}</b><i class="${d>0?'up':d<0?'down':''}">${d?(d>0?'+':'−')+Math.abs(d)+u:''}</i></p>`}).join('')}</div>${old?`<p class="hb-versus">Compared with ${old.name}</p>`:''}`}
}
// The Bag shows only things. What a thing does waits behind the small "i" on its corner.
let hbOpen=false
function hbInfo(i){if(i!==undefined&&i!==selection){selection=i;hbOpen=true}else hbOpen=!hbOpen;chime('page');drawBag()}
const hbI=i=>`<span class="fg-info hb-i ${hbOpen&&selection===i?'on':''}" role="button" title="What is this?" onpointerdown="event.stopPropagation()" ondblclick="event.stopPropagation()" onclick="event.stopPropagation();hbTap(${i})">i</span>`
// the small i appears under the pointer after the first click, so a quick second one there is still a double-click on the piece
const hbTap=i=>!screen&&i>=0&&lastTap[0]===i&&tapTwice(i)?wearNow():hbInfo(i)
function hbCard(){
 const i=selection,shut='<button class="hb-shut" onclick="hbInfo()" aria-label="Close">×</button>'
 if(i<0){
  const z=supplies(i,92),c=i<=-1000?CONSUMABLE_CATALOG[-1000-i]:null,m=c||i===-2?null:MAT_CATALOG[-3-i],[desc]=z[3].split(' · '),ri=m?REFINED_RECIPES.findIndex(r=>r.outId===m.id):-1
  let acts=''
  if(c){
   if(!c.outside)acts=`<div class="hb-loops"><small>Take it into battle</small><div>${seq(S.beltSlots||2).map(b=>{const on=(S.belt||[])[b]===c.id;return `<button class="fg-chip ${on?'on':''}" onclick="equipBeltSlot(${b},'${c.id}')" title="${on?'Take it off':'Put it in place '+(b+1)}">${b+1}</button>`}).join('')}</div></div>`
   acts+=`<div class="hb-three">${c.outside?hbBtn('Use it now',`useSupply('${c.id}')`,'brass',getCons(c.id)<1):''}${hbBtn(`Buy one ${consPrice(c)}`,`buyConsumable('${c.id}')`,'plain',consPoor(c),consLeft(c)?'':'Sold out until tomorrow')}</div>`
  }else acts=ri>=0?hbBtn('Open its recipe',`fgRefine(${ri})`,'brass'):hbBtn('See it in the Stockroom',m?`stockroom(${m.idx})`:'stockroom()','plain')
  return `<aside class="hb-card" data-grade="${z[4]||0}">${shut}<div class="hb-ctop"><span class="hb-cpic">${z[2]}</span><div><h2>${z[0]}</h2><p class="hb-kind">You have <b class="hb-n">${hbNum(z[1])}</b></p></div></div><p class="hb-say">${desc}</p>${m?`<p class="hb-where"><b>Where to find it</b>${m.source}</p>`:''}<div class="hb-acts">${acts}</div></aside>`
 }
 const x=item(i),keep=inUse(i)||i===S.old,mine=S.bag.includes(i),chk=canEquipItem(x)
 return `<aside class="hb-card" data-grade="${x.rar}" style="--rim:${colors[x.rar]}">${shut}<div class="hb-ctop"><span class="hb-cpic">${hbArt(x,x.isBroken?74:92,true)}</span><div><h2>${x.name}${x.u?' +'+x.u:''}</h2><p class="hb-kind">${titleOf(x)} ${x.slot?slots()[x.slot].replace(/ I+$/,'').toLowerCase():'weapon'}, <span class="lv ${S.lv>=x.reqLv||x.bypassLv?'':'short'}">level ${x.reqLv}</span></p></div></div>
  ${hbFacts(x).html}${x.traitText?`<p class="hb-trait">${x.traitText.replace(/ · /g,', ')}</p>`:''}${chk.ok||x.isBroken?'':`<p class="hb-trait shut">${chk.reason}</p>`}${mine?`<div class="hb-dur ${x.isBroken?'is-broken':x.isWorn?'is-worn':''}"><span>${x.isBroken?'Broken':x.isWorn?'Worn, 15% weaker':'Durability'}</span><b>${x.dur} / ${x.maxDur}</b><s><i style="width:${Math.round(x.durPct*100)}%"></i></s></div>`:''}
  <div class="hb-acts"><div class="hb-three">${x.isBroken?'':hbBtn('Forge',`upgradeBench(${i})`,'brass')}${hbBtn(`Sell ${fgGold(Math.floor(x.price*GEAR_BACK))}`,'sellGear()','plain',keep,keep?'Take it off first':'')}${hbBtn('Dismantle','confirmDismantle()','plain',keep,keep?'Take it off first':'Break it down into materials')}</div></div></aside>`
}
// The one thing you most likely want to do with what you picked
function hbQuick(){
 const i=selection;if(i===-1)return '<span class="hb-hint">Double-click gear to wear it</span>'
 if(i<0)return hbBtn(hbOpen?'Close':'What is it?','hbInfo()','plain sm')
 const x=item(i),worn=inUse(i),chk=canEquipItem(x)
 return x.isBroken?hbBtn('Repair it',`upgradeBench(${i})`,'ember sm'):hbBtn(worn?'Take it off':'Wear it','wearNow()',worn?'brass sm':'jade sm',!chk.ok||(!x.slot&&S.trial>=0),chk.ok?'':chk.reason)
}
// Puts the open card next to the thing it describes, inside the frame
function hbPlace(){
 const card=M.querySelector('.hb-card'),at=M.querySelector('.hb-tiles .chosen')||M.querySelector('.hb-loop.on')||M.querySelector('.hb-slot.chosen');if(!card)return
 const room=card.parentElement,root=room.getBoundingClientRect(),k=root.width/room.offsetWidth||1,b=(at||room).getBoundingClientRect(),w=card.offsetWidth,h=card.offsetHeight,W=room.offsetWidth,H=room.offsetHeight,l=(b.left-root.left)/k,r=(b.right-root.left)/k,mid=(b.top+b.height/2-root.top)/k
 const right=r+12+w<=W,x=right?r+12:Math.max(0,l-12-w),y=clamp(mid-h/2,0,Math.max(0,H-h-(at?.closest('.hb-tiles')?66:0)))
 card.style.left=x+'px';card.style.top=y+'px';card.classList.add(right?'r':'l');card.style.setProperty('--ty',clamp(mid-y,20,h-20)+'px')
}
addEventListener('pointerdown',e=>{if(hbOpen&&page==='inventory'&&!screen&&M.contains(e.target)&&!e.target.closest('.hb-card,.hb-tile,.hb-slot,.hb-loop,.hb-foot')){hbOpen=false;M.querySelector('.hb-card')?.remove();M.querySelector('.hb-i.on')?.classList.remove('on')}},true)
addEventListener('keydown',e=>{if(e.key==='Escape'&&hbOpen&&page==='inventory'&&!screen&&!document.getElementById('ig-confirm')){e.preventDefault();e.stopImmediatePropagation();hbInfo()}},true)
function hbTestTools(){
 return `<div class="hb-tools"><b>Test tools</b><label>Class<select onchange="switchTestClass(this.value)">${jobs().map((n,j)=>`<option value="${j}" ${j===S.job?'selected':''}>${n}</option>`).join('')}</select></label>${hbBtn(S._unlockAllEquip?'All gear unlocked':'Unlock all gear','toggleUnlockAllEquip()',S._unlockAllEquip?'jade sm':'plain sm')}${hbBtn('Spawn all items','spawnAllTestItems()','brass sm')}</div>`
}
function drawBag(){
 const shop=screen===1,items=shop?mkList():itemsHere(),per=shop?MK_PER:BAG_PER,n=Math.max(1,Math.ceil(items.length/per))
 if(selection>=0&&!shop&&!S.bag.includes(selection)&&!inUse(selection))selection=-1
 if(selection!==-1&&items.includes(selection)&&drawBag.jump!==selection)bagPage=Math.floor(items.indexOf(selection)/per)
 drawBag.jump=selection;bagPage=clamp(bagPage,0,n-1)
 if(selection===-1&&shop)selection=items[bagPage*per]??-1
 dress=S.eq.slice()
 if(selection>=0){const x=item(selection);dress[x.slot===9&&S.eq[9]>=0&&S.eq[10]<0?10:x.slot]=selection}
 if(shop)return drawMarket(items,n)
 if(selection===-1)hbOpen=false
 const shown=items.slice(bagPage*per,bagPage*per+per)
 hubShell('bag','Your Bag',`${S.bag.length} pieces of gear`,`${hbHero()}
  <section class="fg-shelf hb-shelf"><div class="fg-shead"><h3>${filterSlot>=0?slots()[filterSlot]:BAG_TABS[category]?.[0]==='All'?'Everything':BAG_TABS[category]?.[0]||'Everything'}</h3><span class="fg-badge">${items.length}</span>${filterSlot>=0?hbBtn('Show all','tab(0)','plain sm'):''}<input type="search" id="lookup" class="fg-input" placeholder="Search" maxlength="25" oninput="searchItems(this.value)">${hbBtn('Sort','sortBag()','plain sm',false,'Sort by place and rarity')}<button class="fg-info" onclick="hbTools=!hbTools;drawBag()" title="Test tools" aria-label="Test tools">⚙</button></div>
   ${hbTools?hbTestTools():''}${fgTabs(BAG_TABS,filterSlot<0?category:-1,j=>`tab(${j})`)}
   ${items.length?`<div class="fg-tiles hb-tiles" onwheel="hbWheel(event,${n})">${seq(per).map(j=>hbTile(shown[j],j)).join('')}</div>`:`<div class="fg-empty big">${_fIco(filterSlot>=0?'ui_market':'ui_bag',120)}${merch?'Nothing by that name.':filterSlot>=0?'You own nothing for this place yet.':'Nothing here yet. Win battles or visit the Market.'}${merch?'':hbBtn('Look at the Market','inventory(1)','brass')}</div>`}
   <div class="hb-foot">${hbBelt()}<div class="hb-side">${hbPager(bagPage,n)}<div class="hb-quick">${hbQuick()}</div></div></div></section>${hbOpen?hbCard():''}`)
 if(hbOpen)hbPlace()
 if($('lookup'))$('lookup').value=merch
}

/* ---------- Hero ---------- */
const HB_SIGNS={atk:'M20 3 9.5 13.5M4 14l6 6M7 17l-4 4M20 3l-5 1.2L7.5 12M20 3l-1.2 5L12 15.5',def:'M12 2.5l8 3v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10v-6ZM12 6.5v11M7.5 10.5h9',hp:'M12 21C5 15.5 2.5 12 2.5 8.2A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 9.5 1.6C21.500 12 19 15.500 12 21Z',agi:'M20.500 3.500C11 3.500 5 9 4.500 19.500M20.500 3.500C20.500 12 15 16.500 7 16M4.500 19.500 14 9.500M10 7.500v6M14 5v4.500h5',sta:'M13.500 2 5 13.500h5.500L9.500 22 19 9.500h-6Z',cc:'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM12 1.500V8M12 16v6.500M1.500 12H8M16 12h6.500',cd:'M12 2l2.200 6 6.300-2.500L18 11.700l5 3-6 1.300.500 6L12 18l-5.500 4 .500-6-6-1.300 5-3-2.500-6.200L9.800 8Z'}
const HB_STATS=[['atk','Attack','','#ffb45c'],['def','Defense','','#9cc8ec'],['hp','Health','','#ff8b84'],['agi','Agility','','#93e6a8'],['sta','Stamina','','#ffe072'],['cc','Crit chance','%','#ffc27a'],['cd','Crit damage','%','#d9a5ff']]
const hbSign=(k,col)=>`<svg class="hb-sign" viewBox="0 0 24 24" style="--tc:${col}" aria-hidden="true"><path d="${HB_SIGNS[k]}"/></svg>`
function profile(){
 page='profile';keys={}
 const now=stats(),bare=stats(Array(12).fill(-1)),mine=unlockedClasses(),cap=maxUnlockedClasses(S.lv),slotsN=maxBattleSlots(S.lv),max=Math.max(1,need()),pct=clamp(Math.round(S.xp/max*100),0,100),pickable=mine.length<cap,cm=_CLASS_META[S.job]||_CLASS_META[0]
 const bar=([k,l,u,col],i)=>{const g=Math.max(0,now[i]-bare[i]),own=now[i]-g;return `<div class="hr-stat" style="--tc:${col}" title="${l}: ${own}${u} from you, ${g}${u} from your gear">${hbSign(k,col)}<div><p><span>${l}</span><b>${hbNum(now[i])}${u}</b></p><s><i style="flex:${own}"></i><i class="gear" style="flex:${g}"></i></s></div></div>`}
 const path=CLASS_MILESTONES.map((lv,j)=>{const c=mine[j],open=j<cap;return `<div class="hr-step ${c!==undefined?'has':open?'open':''}"><span class="hr-seal">${c!==undefined?classEmblem(c,50):open?'<b>?</b>':SK_LOCK}</span><b>${c!==undefined?CLASSES[c].name:open?'Choose':'Level '+lv}</b><small>${j?c!==undefined?'Level '+lv:open?'Open':(lv-S.lv)+' to go':'Birth class'}</small></div>`}).join('')
 hubShell('hero','The Hero',`${S.name} the ${CLASSES[S.job].name}`,`<section class="fg-shelf hr-left"><h3>Strengths</h3>${HB_STATS.map(bar).join('')}<p class="hr-key"><span><i></i>From you</span><span><i class="gear"></i>From your gear</span></p></section>
  <section class="hr-stage" style="--cls:${cm.col}"><span class="hr-rays"></span><span class="hb-altar"></span><canvas id="preview" width="800" height="600"></canvas>
   <label class="hr-name"><input value="${S.name}" maxlength="14" aria-label="Your hero's name" title="Click to change the name" onchange="S.name=heroName(this.value);save();profile()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19Z"/></svg></label>
   <div class="hr-plate"><span class="hr-level"><small>Level</small><b>${S.lv}</b></span><div class="hr-xp"><p><span>Battle power</span><b>${hbNum(bpNow())}</b></p><s role="progressbar" aria-valuenow="${pct}" aria-label="Experience"><i style="width:${Math.max(2,pct)}%"></i><em>${S.lv>=LEVEL_CAP?'Highest level reached':`${hbNum(Math.floor(S.xp))} / ${hbNum(max)} XP`}</em></s></div><span class="hr-next">${S.lv>=LEVEL_CAP?'':`<small>Next</small><b>${S.lv+1}</b>`}</span></div></section>
  <section class="hr-right"><div class="fg-panel hr-classes"><h3>Classes</h3><div class="hr-path">${path}</div>${pickable?`<p class="hr-say">You can take one more class:</p><div class="hr-pick">${CLASSES.filter(c=>!hasClass(c.id)).map(c=>`<button onclick="hrTake(${c.id})" title="${c.identity.replace(/ · /g,', ')}">${classEmblem(c.id,36)}<b>${c.name}</b></button>`).join('')}</div>`:`<p class="hr-say">${mine.length>=4?'You have every class you can take.':`The next class opens at level ${CLASS_MILESTONES[mine.length]}.`}</p>`}</div>
   <div class="fg-panel hr-load"><h3>Battle skills</h3><div>${seq(6).map(j=>{const id=S.load[j];return j>=slotsN?`<span class="hr-rune shut" title="Opens at level ${[0,0,0,50,100,150][j]}">${SK_LOCK}</span>`:id!==undefined?`<button class="hr-rune" onclick="branches(${skillById(id).job},${id})" title="${skillName(id)}">${rune(id,44)}</button>`:`<button class="hr-rune void" onclick="skills()" title="Empty place">+</button>`}).join('')}</div></div>
   <div class="fg-panel hr-crest">${_fIco('ui_chrysalis_crest',62)}<div><h3>Chrysalis Crests <b>${S.crests||0}</b></h3><p>One lets you be born again as another class. Bosses rarely drop them.</p><div>${hbBtn('Be reborn','birthScreen(true)','brass sm',(S.crests||0)<1)}${hbBtn('Arena market','arShop(3)','plain sm',false,'The arena market sells one a day')}</div></div></div></section>`)
}
function hrTake(c){gameConfirm('Take the '+CLASSES[c].name+' class?',CLASSES[c].identity.replace(/ · /g,', ')+'. A class you take stays with you.',()=>unlockClass(c),'Take it',false)}

/* ---------- Skills ---------- */
// A painted scene behind each class's tree: images/ui/skills/<class>.webp. Classes listed here (0 to 5) have one, the rest keep the night sky.
const ST_SCENES=[0,1,2,3,4,5]
const ST_KIND={ultimate:'Ultimate',passive:'Passive',targeted:'Aimed at a spot',instant:'Instant'}
// What a skill does at rank r, in the numbers the battle uses (launch in 05-core-and-combat.js, executeDrop2Skill in 06-skills-combat.js).
// Change a number there and change it here too. Damage is a share of your Attack, before the foe's Defense.
const skPct=x=>Math.round(x*100)+'%',skM=x=>Math.round(x/10)+' m',skT=n=>n+' turn'+(n===1?'':'s'),skShot=(r,m=1.22)=>m*(1+.13*(r-1)),skHit=(r,m)=>m*(1+.16*(r-1))
const SK_STATS={
 0:r=>{const n=Math.min(5,3+Math.floor(r/2));return [['Arrows',n],['Damage, all arrows',skPct(n*skShot(r,n>4?.48:n>3?.57:.66))]]},
 1:r=>[['Shots',2],['Damage, both shots',skPct(2*skShot(r,.85))]],
 2:r=>[['Crit chance','+'+4*r+'%'],['Damage at long range','+'+3*r+'%']],
 3:r=>[['Damage',skPct(skShot(r))],['Ignores shields','Yes'],['Ignores wind','Yes']],
 4:r=>{const n=Math.min(7,5+Math.floor(r/2));return [['Arrows',n],['Damage, all arrows',skPct(n*skShot(r,.48))]]},
 5:r=>[['Stars',4+r],['Damage, each star',skPct(.85+.18*r)]],
 6:r=>[['Distance',skM(90+16*r)]],
 7:r=>[['Shield',20+10*r],['Hits dodged',1]],
 8:r=>[['Walking costs','−'+10*r+'%'],['Next shot after a walk','+'+5*r+'%']],
 9:r=>[['Heals',24+10*r],['Next turn comes sooner','+'+(18+6*r)]],
 10:r=>[['Distance',skM(145+20*r)],['Next shot flies faster','+'+(22+4*r)+'%']],
 11:r=>[['Blades on every foe',3],['Damage, each blade',skPct(.78+.16*r)],['Hits dodged',2]],
 12:r=>[['Damage',skPct(skShot(r))],['Burn, each turn',skPct(.3)],['Burns for',skT(2)]],
 13:r=>[['Damage',skPct(skShot(r))],['Leaps to other foes with',skPct(skShot(r)*.55)]],
 14:r=>[['Spell damage','+'+5*r+'%'],['Stamina from a crit','+'+(8+4*r)],['Frost slows more',r>2?'Yes':'From rank 3']],
 15:r=>[['Damage',skPct(skShot(r))],['Pulls foes in','Yes']],
 16:r=>[['Damage',skPct(1.28+.18*(r-1))],['Reach',skM(skillRange(16,r))]],
 17:r=>[['Meteors',3+r],['Damage, each meteor',skPct(.95+.22*r)],['Burn, each turn',skPct(.32)]],
 18:r=>[['Damage',skPct(skShot(r))],['Slows the foe by',35]],
 19:r=>[['Heals',22+10*r],['Rage','+20']],
 20:r=>[['Most stamina','+'+6*r],['Chance of a faster cooldown',10*r+'%']],
 21:r=>[['Next turn comes sooner','+'+(25+7*r)],['Cooldowns','−1 turn']],
 22:r=>[['Damage',skPct(skHit(r,1.12))],['Slows foes by',42],['Reach',skM(skillRange(22,r))]],
 23:r=>[['Damage, every foe',skPct(1.45+.28*r)],['Slows foes by',65+15*r],['Shield',45+20*r]],
 24:r=>[['Shield',28+12*r]],
 25:r=>[['Damage thrown back',35+10*r+'%'],['Works on','The next hit']],
 26:r=>[['Defense','+'+3*r],['Shield power','+'+10*r+'%'],['Foe who hits your shield takes',12+6*r+'%']],
 27:r=>[['Shield','+'+(18+8*r)],['Rage','+15']],
 28:r=>[['Damage you take','−40%'],['Lasts',skT(r>3?2:1)],['Hits dodged',1]],
 29:r=>[['Shield','+'+(75+35*r)],['Damage you take','−40%'],['Lasts',skT(2)]],
 30:r=>[['Damage',skPct(skHit(r,1.53))],['Slows the foe by',24]],
 31:r=>[['Damage',skPct(skShot(r))],['Throws foes',skM(55)]],
 32:r=>[['Knockback','+'+12*r+'%'],['Craters','+'+10*r+'%'],['Damage against a wall','+'+(15+10*r)]],
 33:r=>[['Damage',skPct(1.28+.18*(r-1))],['Slows foes by',32+6*r],['Reach',skM(skillRange(33,r))]],
 34:r=>[['Damage, every foe',skPct(skHit(r,1.35))],['Reach',skM(skillRange(34,r))]],
 35:r=>[['Damage, every foe',skPct(1.65+.3*r)],['Slows foes by',45+10*r]],
 36:r=>[['Heals',28+14*r],['Removes poison and wither','Yes']],
 37:r=>[['Shield, whole team',24+10*r]],
 38:r=>[['Heals each turn',4+2*r+'%'],['Healing power','+'+8*r+'%']],
 39:r=>[['Back up with',25+10*r+'% health'],['Works','Once']],
 40:r=>[['Heals, whole team',36+14*r],['Heals each turn after',14+5*r],['Lasts',skT(2)]],
 41:r=>[['Heals, whole team',75+35*r],['Shield, whole team',45+18*r],['Rebirth Seed','Yes']],
 42:r=>[['Damage',skPct(skShot(r))],['Poison, each turn',skPct(.3)],['Poisons for',skT(3)]],
 43:r=>[['Damage',skPct(skShot(r))],['Heals you by','35% of it']],
 44:r=>[['Poisoned foes hit weaker','−'+5*r+'%'],['You hit them harder','+'+6*r+'%']],
 45:r=>[['Damage',skPct(1.1+.16*(r-1))],['Heals you by','45% of it'],['Reach',skM(skillRange(45,r))]],
 46:r=>[['Damage, each turn',skPct(.54+.11*r)],['Heals you, each turn',12+6*r],['Reach',skM(minionRange('sprite',r))]],
 47:r=>[['Damage, every foe',skPct(1.5+.28*r)],['Heals you by','35% of it'],['Poisons for',skT(3)]],
 48:r=>[['Damage before it splits',skPct(skShot(r))],['Small bombs',Math.min(5,3+Math.floor(r/2))],['Damage, each small bomb',skPct(skShot(r)*.58)]],
 49:r=>[['Damage',skPct(skShot(r))],['Steers itself',r>2?'Fully':r>1?'A little':'No'],['Ignores wind',r>1?'Yes':'No']],
 50:r=>[['Damage you take','−'+8*r+'%'],['Craters','+'+12*r+'%']],
 51:r=>[['Blast damage',skPct(r>2?1.65+.15*(r-3):1.45)],['Flying shards',r>2?skPct(.55+.1*r):r>1?'If it is hit':'No'],['Dodges shots',r>2?'Yes':'No']],
 52:r=>[['Damage',skPct(skShot(r))],['Fire, each turn',skPct(.38+.08*r)],['Burns for',skT(r>3?3:2)]],
 53:r=>[['Bombs',4+r],['Damage, each bomb',skPct(.82+.18*r)]],
 54:r=>[['Shots',3],['Damage, all shots',skPct(3*skShot(r,.66))],['Crit chance','+15%']],
 55:r=>[['Damage',skPct(1.24+.16*(r-1))],['Reach',skM(skillRange(55,r))],['Ignores shields','Yes']],
 56:r=>{const c=2+Math.min(3,Math.ceil(r/2));return [['Each hit in a row','+5%'],['At most','+'+5*c+'%']]},
 57:r=>[['Damage, each turn',skPct(.62+.12*r)],['Its reach',skM(minionRange('turret',r))],['Stays for',skT(3)]],
 58:r=>[['Damage',skPct(.75+.12*r)],['Rage taken from foes',40+10*r],['Reach',skM(skillRange(58,r))]],
 59:r=>[['Damage',skPct(2.15+.35*r)],['Ignores shields','Yes']],
 60:r=>[['Damage',skPct(skShot(r))],['Poison, each turn',skPct(.3)],['Defense and healing cut for',skT(2)]],
 61:r=>[['Damage',skPct(1.12+.15*(r-1))],['Heals you by','60% of it'],['Reach',skM(skillRange(61,r))]],
 62:r=>{const g=r>1?6+2*r:5;return [['Attack for every kill','+'+g+'%'],['At most, after 5 kills','+'+5*g+'%'],['Starts again','every wave']]},
 63:r=>[['Damage, each turn',skPct(.42+.08*r)],['Lasts',skT(3)],['Reach',skM(skillRange(63,r))]],
 64:r=>[['Foe takes','+'+(25+5*(r-1))+'%'],['Lasts',skT(2)],['Reach',skM(skillRange(64,r))]],
 65:r=>[['Ends a foe with health below',(r>2?100:r>1?85:65)+'%'],['Ends a boss below',(r>2?30:r>1?25:20)+'%'],['Damage otherwise',skPct(2.4+.4*r)]],
 66:r=>[['Form',huskForm(r).name],['Horn, up close',skPct((.58+.12*r)*1.15)],['Soul breath, from afar',skPct((.58+.12*r)*.85)],['Health, of yours',Math.round(huskForm(r).hp*100)+'%'],['Husks at once',r>3?3:2],['Reach, after walking',skM(minionRange('husk',r))]],
 67:r=>[['Shield',28+12*r],['Next hit thrown back','45%'],['Lasts',skT(2)]],
 68:r=>[['Minion health and damage','+'+15*r+'%'],['Blast when one falls',skPct(.45+.12*r)]],
 69:r=>[['Strength of its attacks',skPct(.85+.1*r)],['Controlled for',r>4?'1 turn, 30%: 2 turns':skT(1)],['Reach',skM(skillRange(69,r))]],
 70:r=>[['Blast, each minion',skPct(1.25+.22*r)],['Stamina, each minion','+25'],['Rage, each minion','+10']],
 71:r=>[['Beetles',3],['Damage, each beetle',skPct(.75+.18*r)],['Shield',45+18*r]]
}
const SK_UP='<svg viewBox="0 0 16 12" aria-hidden="true"><path d="M1 6h12M9 1.500 13.500 6 9 10.500"/></svg>'
// the table on the card: what you have now and what the next rank makes of it
function skTable(id,rank){
 const sk=skillById(id),now=SK_STATS[id](Math.max(1,rank)),next=rank&&rank<sk.maxRank?SK_STATS[id](rank+1):null
 const row=(l,a,b)=>`<p><span>${l}</span><b>${a}</b>${!next?'':String(b)!==String(a)?`<i>${SK_UP}</i><b class="up">${b}</b>`:'<i></i><b class="same">same</b>'}</p>`
 const cost=sk.kind==='passive'?[]:[[sk.kind==='ultimate'?'Rage needed':'Stamina',sk.kind==='ultimate'?100:sk.stamina],['Ready again after',skT(sk.cd)]]
 return `<div class="st-nums ${next?'two':''}">${next?`<p class="cap"><span></span><b>Rank ${rank}</b><i></i><b class="up">Rank ${rank+1}</b></p>`:`<p class="cap"><span></span><b>${rank?'Highest rank':'At rank 1'}</b></p>`}${now.map(([l,v],i)=>row(l,v,next?.[i]?.[1])).join('')}${cost.map(([l,v])=>`<p class="cost"><span>${l}</span><b>${v}</b></p>`).join('')}</div>`
}
// Where the root and the runes stand in the field. The wires start and end on these very points.
const ST_ROOT=[74,220],stAt=id=>{const s=skillById(id);return [s.x*1.29+8,s.y]}
// A second click on the same skill within half a second puts it into your battle skills or takes it out again
let stLast=[-1,0]
function stTap(job,id){
 const now=performance.now(),twice=stLast[0]===id&&now-stLast[1]<500;stLast=twice?[-1,0]:[id,now]
 if(!twice)return branches(job,id)
 const sk=skillById(id),had=S.load.includes(id)
 if(sk.kind==='passive')return toast('Passives always work, no need to pick them')
 if(!(S.skills[id]>0))return toast('Learn this skill first')
 toggleSkill(id,job);const has=S.load.includes(id);if(has!==had){chime(has?'equip':'page');toast(sk.name+(has?' is ready for battle':' was taken out'))}
}
function branches(job=S.job,id=job*12){
 page='skills';keys={}
 const cls=CLASSES[job]||CLASSES[0];if(skillById(id)?.job!==job)id=job*12
 const sk=skillById(id),rank=S.skills[id]||0,use=S.load.includes(id),ok=hasClass(job),chk=canLearnSkill(id),spent=classSpSpent(job),cap=maxBattleSlots(S.lv),ults=S.load.filter(x=>skillById(x)?.kind==='ultimate').length,more=unlockedClasses().length<maxUnlockedClasses(S.lv)
 const ultFull=sk.kind==='ultimate'&&!use&&ults>=maxEquippedUlts(S.lv),full=!use&&S.load.length>=cap,canEquip=ok&&rank>0&&sk.kind!=='passive'&&!full&&!ultFull
 const need1=(met,t)=>`<p class="${met?'met':''}">${met?'<i>✓</i>':SK_LOCK}${t}</p>`,req=[]
 if(!ok)req.push(need1(false,more?`Take the ${cls.name} class on the Hero page`:`Your next class opens at level ${CLASS_MILESTONES[unlockedClasses().length]}`))
 if(sk.reqLv>1)req.push(need1(S.lv>=sk.reqLv,`Reach level ${sk.reqLv}`))
 if(sk.classSp>0)req.push(need1(spent>=sk.classSp,`Spend ${sk.classSp} points on ${cls.name} skills (${spent} so far)`))
 for(const p of sk.parents)req.push(need1((S.skills[p]||0)>=sk.pRank,`Raise ${skillById(p).name} to rank ${sk.pRank}`))
 const leads=seq(12).map(j=>skillById(job*12+j)).filter(k=>k&&k.parents.includes(id)&&rank<k.pRank)
 const st=(a,b)=>(a<0||S.skills[job*12+a])&&S.skills[job*12+b]?'lit':a<0?ok?'ready':'':canLearnSkill(job*12+b).ok?'ready':''
 const E=(x0,y0,x1,y1,s)=>{const m=(x0+x1)/2,d=`M${x0} ${y0}C${m} ${y0} ${m} ${y1} ${x1} ${y1}`;return `<path class="${s}" d="${d}"/>${s==='lit'?`<path class="flow" d="${d}"/>`:''}`}
 const link=(a,b)=>{const [x0,y0]=a<0?ST_ROOT:stAt(job*12+a),[x1,y1]=stAt(job*12+b);return E(x0,y0,x1,y1,st(a,b))}
 const wires=[[-1,0],[-1,6],[0,1],[0,2],[1,3],[2,4],[3,5],[4,5],[6,7],[6,8],[7,9],[8,10],[9,11],[10,11]].map(([a,b])=>link(a,b)).join('')
 const price=rank<sk.maxRank?nextSkillCost(id):0,locked=!ok||req.some(r=>!r.startsWith('<p class="met"'))
 const learnText=rank>=sk.maxRank?'Highest rank reached':locked?'Locked':S.sp<price?`Needs ${price} skill point${price===1?'':'s'}, you have ${S.sp}`:`${rank?'Upgrade to rank '+(rank+1):'Learn'} for ${price} point${price===1?'':'s'}`
 hubShell('skills','Skills',S.sp?`${S.sp} skill point${S.sp===1?'':'s'} to spend`:'No points left to spend',`<section class="st-main" style="--cls:${cls.accent||'#ffd653'}">
   <nav class="st-classes">${CLASSES.map((c,j)=>`<button class="${j===job?'on':''} ${hasClass(j)?'':'shut'}" style="--cls:${c.accent}" onclick="branches(${j})" title="${hasClass(j)?c.name:c.name+', not yours yet'}">${classEmblem(j,34)}<b>${c.name}</b>${hasClass(j)?'':SK_LOCK}</button>`).join('')}</nav>
   <div class="st-tree ${ST_SCENES.includes(job)?'scene':''}" ${ST_SCENES.includes(job)?`style="--scene:url(../images/ui/skills/${cls.name.toLowerCase()}.webp?v=atlas162)"`:''}><span class="st-sky"></span><span class="st-mark">${classEmblem(job,300)}</span><h4 style="top:14px">${cls.branches[0]}</h4><h4 style="bottom:12px">${cls.branches[1]}</h4><div class="st-field"><svg viewBox="0 0 858 428" aria-hidden="true">${wires}</svg>
    <span class="st-root" style="left:${ST_ROOT[0]}px;top:${ST_ROOT[1]}px">${classEmblem(job,86)}</span>
    ${seq(12).map(j=>{const i=job*12+j,s=skillById(i),r=S.skills[i]||0,c=canLearnSkill(i),[x,y]=stAt(i),ult=s.kind==='ultimate';return `<button class="st-node ${i===id?'on':''} ${r?'has':c.ok?'can':'shut'} ${ult?'ult':''} ${s.kind==='passive'?'pas':''}" style="left:${x}px;top:${y}px" onclick="stTap(${job},${i})" title="${s.name}, ${ST_KIND[s.kind]||'Shot'}, rank ${r} of ${s.maxRank}"><span>${rune(i,ult?62:52)}${S.load.includes(i)?'<u title="One of your battle skills">✓</u>':''}</span><i>${seq(s.maxRank).map(k=>`<b class="${k<r?'lit':''}"></b>`).join('')}</i><em>${s.name}</em></button>`}).join('')}</div></div>
   <div class="st-foot"><p><b>${cls.name}</b>${cls.identity.replace(/ · /g,', ')}</p><div class="st-load"><small>Battle skills</small>${seq(6).map(j=>{const s=S.load[j];return j>=cap?`<span class="hr-rune shut" title="Opens at level ${[0,0,0,50,100,150][j]}">${SK_LOCK}</span>`:s!==undefined?`<button class="hr-rune ${s===id?'on':''}" onclick="stTap(${skillById(s).job},${s})" title="${skillName(s)}. Click twice to take it out">${rune(s,38)}</button>`:`<span class="hr-rune void" title="Empty place">${j+1}</span>`}).join('')}</div></div></section>
  <section class="fg-panel st-card" style="--cls:${cls.accent||'#ffd653'}"><div class="st-top"><span class="st-face ${rank?'':'dim'} ${sk.kind==='passive'?'pas':''}">${rune(id,96)}</span><h2>${sk.name}</h2><p>${ST_KIND[sk.kind]||'Shot'}, ${cls.branches[sk.branch]}</p><div class="st-pips">${seq(sk.maxRank).map(k=>`<i class="${k<rank?'lit':k===rank&&chk.ok?'next':''}"></i>`).join('')}</div></div>
   <div class="fg-scroll st-text"><p class="st-desc">${sk.desc.replace(/^(Passive|Ultimate \(100 Rage\)): /,'')}</p>${skTable(id,rank)}
    ${!rank&&req.length?`<div class="st-req"><small>To unlock it</small>${req.join('')}</div>`:''}${rank&&leads.length?`<div class="st-leads">${leads.map(k=>`<button onclick="branches(${job},${k.id})">${rune(k.id,30)}<span>Rank ${k.pRank} opens <b>${k.name}</b></span></button>`).join('')}</div>`:''}</div>
   <div class="hb-acts">${hbBtn(learnText,`learn(${id})`,'jade',!chk.ok)}${sk.kind==='passive'?rank?'<p class="st-note">Always at work, no need to pick it</p>':'':!rank?'':hbBtn(use?'Remove from battle':ultFull?'One Ultimate at a time':full?`Battle skills full (${cap} of ${cap})`:'Add to battle',`toggleSkill(${id},${job})`,use?'plain':'brass',!use&&!canEquip)}${ok&&spent?`<button class="st-reset" onclick="respecClass(${job})">Take back all ${spent} points for ${hbNum(respecCost(job))} gold</button>`:''}</div></section>`,2)
}
