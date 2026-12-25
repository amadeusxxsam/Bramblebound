// Bramblebound 0.9 - The Bag, the Hero page and the Skills page. They share the Forge's frame and metalwork (.forge) and one set of tabs.
// State and rules live in 01-sprites-and-inventory.js, 05-core-and-combat.js and skills-data.js; the Market is in 03e-market-ui.js.

const HUB_TABS=[['bag','Bag','inventory(0)','ui_bag'],['market','Market','inventory(1)','ui_market'],['forge','Forge','upgradeBench()','ui_forge'],['hero','Hero','profile()','ui_profile'],['skills','Skills','skills()','ui_skills']]
const hbNum=n=>(n||0).toLocaleString('en')
const hbQty=(n,cls='')=>`<em class="hb-qty ${cls}">×${n>9999?Math.floor(n/1000)+'k':hbNum(n)}</em>`
// The picture of a piece of gear, snapped in two when it is broken
const hbArt=(x,size,big=false)=>{const p=big?fgArt(x.id,size):_fIco(x.id,size,'◆');return x.isBroken?cleave(p,size,x.id):p}
const hbBtn=(label,fn,cls='plain',off=false,title='')=>`<button class="fg-btn ${cls}" onclick="${fn}" ${off?'disabled':''} ${title?`title="${title}"`:''}>${label}</button>`

let hubLast=''
function hubShell(key,title,sub,body,purse=3){
 const enter=hubLast!==key||!M.querySelector('.hub.'+key);hubLast=key
 show8(`<div class="forge hub ${key}"><header class="fg-head"><div class="fg-name"><h1>${title}</h1><small>${sub}</small></div>
  <nav class="fg-tabs">${HUB_TABS.map(([k,l,f,ic])=>`<button class="fg-tab ${k===key?'on':''}" data-tab="${k}" onclick="${f}">${_fIco(ic,34)}<b>${l}</b>${k==='skills'&&S.sp?`<sup>${S.sp}</sup>`:''}</button>`).join('')}</nav>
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
 return `<button class="fg-tile hb-slot ${x?'':'empty'} ${x?.isBroken?'is-broken':''} ${filterSlot===j||x&&selection===id?'chosen':''}" data-slot="${j}" data-grade="${x?x.rar:0}" onclick="openSlot(${j})" title="${slots()[j]}${x?', '+x.name+(x.u?' +'+x.u:'')+'. Click to see gear for this place, double-click to take it off':shut?', opens after a rebirth':', empty'}">${x?hbArt(x,42):`<span class="ghost">${art(j?j+11:0,30)}</span>`}${x?.u?fgPlus(x.u):''}${x&&selection===id?hbI(id):''}</button>`
}
function hbHero(){
 const now=stats(),then=stats(dress),power=s=>s[0]*8+s[1]*5+s[2]+s[3]*2+s[4]+s[5]+s[6],trial=dress.some((a,i)=>a!==S.eq[i]),diff=power(then)-power(now)
 const cm=_CLASS_META[S.job]||_CLASS_META[0],sets=computeSetBonuses(dress).activeSets
 const row=([l,i,u])=>{const d=then[i]-now[i];return `<p><span>${l}</span><b>${hbNum(then[i])}${u}</b><i class="${d>0?'up':d<0?'down':''}">${d?(d>0?'+':'−')+Math.abs(d):''}</i></p>`}
 return `<section class="fg-shelf hb-hero" style="--cls:${cm.col}">
  <button class="hb-id" onclick="profile()" title="Open the Hero page"><span class="hb-crest">${classEmblem(S.job,44)}</span><span><b>${jobs()[S.job]}</b><small>${cm.sub}</small></span><em>Level <b>${S.lv}</b></em></button>
  <div class="hb-stage"><span class="hb-altar"></span><canvas id="preview" width="690" height="544"></canvas>
   <div class="hb-rail">${[2,3,4,5,6].map(hbSlot).join('')}</div><div class="hb-rail r">${[7,8,9,10,11].map(hbSlot).join('')}</div>
   <div class="hb-hands">${hbSlot(0)}<button class="hb-turn" onclick="inspect3D(true)" title="Look at the hero in 3D">3D</button><button class="hb-turn" onclick="look*=-1" title="Turn around" aria-label="Turn around">↻</button>${hbSlot(1)}</div></div>
  <div class="hb-power ${trial&&diff?diff>0?'up':'down':''}"><span>${trial?'Power with this':'Battle power'}</span><b>${hbNum(power(then))}</b>${trial&&diff?`<i>${diff>0?'+':'−'}${hbNum(Math.abs(diff))}</i>`:''}</div>
  <div class="hb-stats">${[['Attack',0,''],['Defense',1,''],['Health',2,''],['Agility',3,''],['Stamina',4,''],['Crit chance',5,'%'],['Crit damage',6,'%']].map(row).join('')}<p><span>Set pieces</span><b>${computeSetBonuses(dress).count}</b><i></i></p></div>
  ${sets.length?`<div class="hb-sets">${sets.map(s=>`<p><b>${s.name}, ${s.tier} pieces</b> ${s.desc.replace(/ · /g,', ')}</p>`).join('')}</div>`:''}</section>`
}
function hbTile(i,j){
 if(i===undefined)return '<span class="fg-tile blank"></span>'
 const on=selection===i?'chosen':''
 if(i<0){
  const z=supplies(i,74),belt=i<=-1000?(S.belt||[]).indexOf(CONSUMABLE_CATALOG[-1000-i]?.id):-1
  return `<button class="fg-tile hb-tile sup ${on}" data-grade="${z[4]||0}" style="--j:${j}" onclick="pick(${i})" title="${z[0]}, you have ${z[1]}"><span class="hb-pic">${z[2]}</span><b class="hb-label">${z[0]}</b>${hbQty(z[1])}${hbI(i)}${belt>=0?`<u class="belt" title="On your belt, place ${belt+1}">${belt+1}</u>`:''}</button>`
 }
 const x=item(i),worn=inUse(i),pct=Math.round((x.durPct??1)*100),ok=canEquipItem(x).ok
 return `<button class="fg-tile hb-tile ${on} ${x.isBroken?'is-broken':ok?'':'shut'}" data-grade="${x.rar}" style="--j:${j}" onclick="pick(${i})" onpointerdown="beginDrag(event,${i})" oncontextmenu="event.preventDefault();selection=${i};wearNow()" title="${x.name}${x.u?' +'+x.u:''}, ${titleOf(x)}, power ${x.power}. Double-click to ${worn?'take it off':'wear it'}"><span class="hb-pic">${hbArt(x,72)}</span><b class="hb-label">${x.name}</b>${x.u?fgPlus(x.u):''}${hbI(i)}${worn?'<u title="Wearing it">✓</u>':x.isBroken?'<span class="hb-tag">Broken</span>':ok?'':`<u class="lock" title="${canEquipItem(x).reason}">${SK_LOCK}</u>`}${pct<100?`<s><i class="${x.isBroken?'is-broken':x.isWorn?'is-worn':''}" style="width:${pct}%"></i></s>`:''}</button>`
}
function hbBelt(){
 const n=S.beltSlots||2
 return `<div class="hb-belt"><svg class="hb-buckle" viewBox="0 0 64 70" aria-hidden="true"><defs><linearGradient id="hbG" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".35" stop-color="#d9a24a"/><stop offset=".7" stop-color="#8a5a20"/><stop offset="1" stop-color="#e0ae58"/></linearGradient></defs><path fill="url(#hbG)" stroke="#2a1607" stroke-width="1.500" fill-rule="evenodd" d="M14 4h34q12 0 12 12v38q0 12-12 12H14Q2 66 2 54V16Q2 4 14 4ZM17 14q-5 0-5 5v32q0 5 5 5h28q5 0 5-5V19q0-5-5-5Z"/><path fill="none" stroke="#5b3610" stroke-opacity=".6" d="M14 8h34q8 0 8 8v38q0 8-8 8H14q-8 0-8-8V16q0-8 8-8Z"/><path fill="url(#hbG)" stroke="#2a1607" stroke-width="1.300" d="M5 30.500h12l37 2.500q4 2 0 4l-37 2.500H5q-3-4.500 0-9Z"/><circle cx="31" cy="9" r="2" fill="#6fe0b0" stroke="#2a1607"/><circle cx="31" cy="61" r="2" fill="#6fe0b0" stroke="#2a1607"/></svg>${seq(n).map(b=>{const id=(S.belt||[])[b],c=id&&CONS_BY_ID[id];return c?`<button class="hb-loop ${selection===-1000-c.idx?'on':''}" onclick="hbInfo(${-1000-c.idx})" title="${c.name}, you have ${getCons(id)}"><span>${_fIco(id,58)}</span><i>${hbNum(getCons(id))}</i></button>`:`<button class="hb-loop void" onclick="tab(3)" title="Empty place. Pick a potion to put here"><span></span><i>${b+1}</i></button>`}).join('')}${n<5?`<button class="hb-loop add" onclick="expandBeltSlots()" title="Add a place: 1 Belt Pouch Clasp and ${400*n} gold"><span></span><i>+</i></button>`:''}</div>`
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
   if(c.effect!=='repair')acts=`<div class="hb-loops"><small>Put it on your belt</small><div>${seq(S.beltSlots||2).map(b=>{const on=(S.belt||[])[b]===c.id;return `<button class="fg-chip ${on?'on':''}" onclick="equipBeltSlot(${b},'${c.id}')" title="${on?'Take it off':'Put it in place '+(b+1)}">${b+1}</button>`}).join('')}</div></div>`
   acts+=`<div class="hb-three">${c.effect==='repair'?hbBtn('Use it now','useFieldRepairKit()','brass',getCons(c.id)<1):''}${hbBtn(`Buy one ${fgGold(c.price)}`,`buyConsumable('${c.id}')`,'plain',S.g<c.price)}</div>`
  }else acts=ri>=0?hbBtn('Open its recipe',`fgRefine(${ri})`,'brass'):hbBtn('See it in the Stockroom',m?`stockroom(${m.idx})`:'stockroom()','plain')
  return `<aside class="hb-card" data-grade="${z[4]||0}">${shut}<div class="hb-ctop"><span class="hb-cpic">${z[2]}</span><div><h2>${z[0]}</h2><p class="hb-kind">You have <b class="hb-n">${hbNum(z[1])}</b></p></div></div><p class="hb-say">${desc}</p>${m?`<p class="hb-where"><b>Where to find it</b>${m.source}</p>`:''}<div class="hb-acts">${acts}</div></aside>`
 }
 const x=item(i),keep=inUse(i)||i===S.old,mine=S.bag.includes(i),chk=canEquipItem(x)
 return `<aside class="hb-card" data-grade="${x.rar}" style="--rim:${colors[x.rar]}">${shut}<div class="hb-ctop"><span class="hb-cpic">${hbArt(x,x.isBroken?74:92,true)}</span><div><h2>${x.name}${x.u?' +'+x.u:''}</h2><p class="hb-kind">${titleOf(x)} ${x.slot?slots()[x.slot].replace(/ I+$/,'').toLowerCase():'weapon'}, <span class="lv ${S.lv>=x.reqLv||x.bypassLv?'':'short'}">level ${x.reqLv}</span></p></div></div>
  ${hbFacts(x).html}${x.traitText?`<p class="hb-trait">${x.traitText.replace(/ · /g,', ')}</p>`:''}${chk.ok||x.isBroken?'':`<p class="hb-trait shut">${chk.reason}</p>`}${mine?`<div class="hb-dur ${x.isBroken?'is-broken':x.isWorn?'is-worn':''}"><span>${x.isBroken?'Broken':x.isWorn?'Worn, 15% weaker':'Durability'}</span><b>${x.dur} / ${x.maxDur}</b><s><i style="width:${Math.round(x.durPct*100)}%"></i></s></div>`:''}
  <div class="hb-acts"><div class="hb-three">${x.isBroken?'':hbBtn('Forge',`upgradeBench(${i})`,'brass')}${hbBtn(`Sell ${fgGold(Math.floor(x.price*.22))}`,'sellGear()','plain',keep,keep?'Take it off first':'')}${hbBtn('Dismantle','confirmDismantle()','plain',keep,keep?'Take it off first':'Break it down into materials')}</div></div></aside>`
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
 const shop=screen===1,items=itemsHere(),per=shop?MK_PER:BAG_PER,n=Math.max(1,Math.ceil(items.length/per))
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
   <label class="hr-name"><input value="${S.name}" maxlength="14" aria-label="Your hero's name" title="Click to change the name" onchange="S.name=this.value.replace(/[<>&\\&quot;']/g,'').trim()||'Pip';save();profile()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19Z"/></svg></label>
   <div class="hr-plate"><span class="hr-level"><small>Level</small><b>${S.lv}</b></span><div><p><span>Battle power</span><b>${hbNum(bpNow())}</b></p><s><i style="width:${Math.max(1,pct)}%"></i></s><small>${S.lv>=LEVEL_CAP?'Highest level reached':hbNum(max-S.xp)+' XP to level '+(S.lv+1)}</small></div></div>
   <div class="hr-acts">${hbBtn('Look in 3D','inspect3D()','plain sm')}${hbBtn('Change gear','inventory(0)','brass sm')}</div></section>
  <section class="hr-right"><div class="fg-panel hr-classes"><h3>Classes</h3><div class="hr-path">${path}</div>${pickable?`<p class="hr-say">You can take one more class:</p><div class="hr-pick">${CLASSES.filter(c=>!hasClass(c.id)).map(c=>`<button onclick="hrTake(${c.id})" title="${c.identity.replace(/ · /g,', ')}">${classEmblem(c.id,36)}<b>${c.name}</b></button>`).join('')}</div>`:`<p class="hr-say">${mine.length>=4?'You have every class you can take.':`The next class opens at level ${CLASS_MILESTONES[mine.length]}.`}</p>`}</div>
   <div class="fg-panel hr-load"><h3>Battle skills</h3><div>${seq(6).map(j=>{const id=S.load[j];return j>=slotsN?`<span class="hr-rune shut" title="Opens at level ${[0,0,0,50,100,150][j]}">${SK_LOCK}</span>`:id!==undefined?`<button class="hr-rune" onclick="branches(${skillById(id).job},${id})" title="${skillName(id)}">${rune(id,44)}</button>`:`<button class="hr-rune void" onclick="skills()" title="Empty place">+</button>`}).join('')}</div></div>
   <div class="fg-panel hr-crest">${_fIco('ui_chrysalis_crest',62)}<div><h3>Chrysalis Crests <b>${S.crests||0}</b></h3><p>One lets you be born again as another class. Bosses rarely drop them.</p><div>${hbBtn('Be reborn','birthScreen(true)','brass sm',(S.crests||0)<1)}${hbBtn(`Buy one ${_fIco('ui_arena_token',20)}25`,'buyCrest()','plain sm',S.a<25)}</div></div></div></section>`)
}
function hrTake(c){gameConfirm('Take the '+CLASSES[c].name+' class?',CLASSES[c].identity.replace(/ · /g,', ')+'. A class you take stays with you.',()=>unlockClass(c),'Take it',false)}

/* ---------- Skills ---------- */
// A painted scene behind each class's tree: images/ui/skills/<class>.webp. Classes listed here (0 to 5) have one, the rest keep the night sky.
const ST_SCENES=[0,1,2,3,4,5]
const ST_KIND={ultimate:'Ultimate',passive:'Passive',targeted:'Aimed at a spot',instant:'Instant'}
function branches(job=S.job,id=job*12){
 page='skills';keys={}
 const cls=CLASSES[job]||CLASSES[0];if(skillById(id)?.job!==job)id=job*12
 const sk=skillById(id),rank=S.skills[id]||0,use=S.load.includes(id),ok=hasClass(job),chk=canLearnSkill(id),spent=classSpSpent(job),cap=maxBattleSlots(S.lv),ults=S.load.filter(x=>skillById(x)?.kind==='ultimate').length,more=unlockedClasses().length<maxUnlockedClasses(S.lv)
 const canEquip=ok&&rank>0&&sk.kind!=='passive'&&(use||(S.load.length<cap&&(sk.kind!=='ultimate'||ults<maxEquippedUlts(S.lv))))
 const need1=(met,t)=>`<p class="${met?'met':''}">${met?'<i>✓</i>':SK_LOCK}${t}</p>`,req=[]
 if(!ok)req.push(need1(false,more?`Take the ${cls.name} class on the Hero page`:`Your next class opens at level ${CLASS_MILESTONES[unlockedClasses().length]}`))
 if(sk.reqLv>1)req.push(need1(S.lv>=sk.reqLv,`Hero level ${sk.reqLv}`))
 if(sk.classSp>0)req.push(need1(spent>=sk.classSp,`${sk.classSp} points spent on ${cls.name}, now ${spent}`))
 for(const p of sk.parents)req.push(need1((S.skills[p]||0)>=sk.pRank,`${skillById(p).name} at rank ${sk.pRank}`))
 const leads=seq(12).map(j=>skillById(job*12+j)).filter(k=>k&&k.parents.includes(id))
 const st=(a,b)=>(a<0||S.skills[job*12+a])&&S.skills[job*12+b]?'lit':a<0?ok?'ready':'':canLearnSkill(job*12+b).ok?'ready':''
 const E=(x0,y0,x1,y1,s)=>{const m=(x0+x1)/2,d=`M${x0} ${y0}C${m} ${y0} ${m} ${y1} ${x1} ${y1}`;return `<path class="${s}" d="${d}"/>${s==='lit'?`<path class="flow" d="${d}"/>`:''}`}
 const at=j=>{const s=skillById(job*12+j);return [s.x*1.29+8,s.y]}
 const link=(a,b)=>{const [x0,y0]=a<0?[80,214]:at(a),[x1,y1]=at(b);return E(x0,y0,x1,y1,st(a,b))}
 const wires=[[-1,0],[-1,6],[0,1],[0,2],[1,3],[2,4],[3,5],[4,5],[6,7],[6,8],[7,9],[8,10],[9,11],[10,11]].map(([a,b])=>link(a,b)).join('')
 hubShell('skills','Skills',S.sp?`${S.sp} skill point${S.sp===1?'':'s'} to spend`:'No points left to spend',`<section class="st-main" style="--cls:${cls.accent||'#ffd653'}">
   <nav class="st-classes">${CLASSES.map((c,j)=>`<button class="${j===job?'on':''} ${hasClass(j)?'':'shut'}" style="--cls:${c.accent}" onclick="branches(${j})" title="${hasClass(j)?c.name:c.name+', not yours yet'}">${classEmblem(j,34)}<b>${c.name}</b>${hasClass(j)?'':SK_LOCK}</button>`).join('')}</nav>
   <div class="st-tree ${ST_SCENES.includes(job)?'scene':''}" ${ST_SCENES.includes(job)?`style="--scene:url(../images/ui/skills/${cls.name.toLowerCase()}.webp?v=atlas156)"`:''}><span class="st-sky"></span><span class="st-mark">${classEmblem(job,300)}</span><h4 style="top:14px">${cls.branches[0]}</h4><h4 style="bottom:12px">${cls.branches[1]}</h4><div class="st-field"><svg viewBox="0 0 858 428" aria-hidden="true">${wires}</svg>
    <span class="st-root">${classEmblem(job,86)}</span>
    ${seq(12).map(j=>{const i=job*12+j,s=skillById(i),r=S.skills[i]||0,c=canLearnSkill(i),[x,y]=at(j),ult=s.kind==='ultimate';return `<button class="st-node ${i===id?'on':''} ${r?'has':c.ok?'can':'shut'} ${ult?'ult':''} ${s.kind==='passive'?'pas':''}" style="left:${x}px;top:${y}px" onclick="branches(${job},${i})" title="${s.name}, ${ST_KIND[s.kind]||'Shot'}, rank ${r} of ${s.maxRank}"><span>${rune(i,ult?62:52)}${S.load.includes(i)?'<u title="Ready for battle">✓</u>':''}</span><i>${seq(s.maxRank).map(k=>`<b class="${k<r?'lit':''}"></b>`).join('')}</i><em>${s.name}</em></button>`}).join('')}</div></div>
   <div class="st-foot"><p><b>${cls.name}</b>${cls.identity.replace(/ · /g,', ')}</p><div class="st-load"><small>In battle</small>${seq(6).map(j=>{const s=S.load[j];return j>=cap?`<span class="hr-rune shut" title="Opens at level ${[0,0,0,50,100,150][j]}">${SK_LOCK}</span>`:s!==undefined?`<button class="hr-rune ${s===id?'on':''}" onclick="branches(${skillById(s).job},${s})" title="${skillName(s)}">${rune(s,38)}</button>`:`<span class="hr-rune void" title="Empty place">${j+1}</span>`}).join('')}</div></div></section>
  <section class="fg-panel st-card" style="--cls:${cls.accent||'#ffd653'}"><div class="st-top"><span class="st-face ${rank?'':'dim'}">${rune(id,96)}</span><h2>${sk.name}</h2><p>${ST_KIND[sk.kind]||'Shot'}, ${cls.branches[sk.branch]}</p><div class="st-pips">${seq(sk.maxRank).map(k=>`<i class="${k<rank?'lit':''}"></i>`).join('')}</div></div>
   <div class="fg-scroll st-text"><p class="st-desc">${sk.desc}</p><div class="st-nums">${sk.kind==='passive'?'<p><span>Always active</span><b>No cost</b></p>':`<p><span>${sk.kind==='ultimate'?'Rage':'Stamina'}</span><b>${sk.kind==='ultimate'?100:sk.stamina}</b></p><p><span>Ready again after</span><b>${sk.cd} turn${sk.cd===1?'':'s'}</b></p>`}</div>
    ${!rank&&req.length?`<div class="st-req">${req.join('')}</div>`:''}${rank&&leads.length?`<div class="st-leads"><small>Opens the way to</small>${leads.map(k=>`<button onclick="branches(${job},${k.id})">${rune(k.id,32)}<span><b>${k.name}</b><i class="${rank>=k.pRank?'met':''}">${rank>=k.pRank?'The way is open':'At rank '+k.pRank}</i></span></button>`).join('')}</div>`:''}</div>
   <div class="hb-acts">${hbBtn(rank>=sk.maxRank?'Fully learned':chk.ok?`${rank?'Raise':'Learn'} for ${chk.cost} point${chk.cost===1?'':'s'}`:ok&&!S.sp?'No skill points':'Not open yet',`learn(${id})`,'jade',!chk.ok)}${sk.kind==='passive'||!rank?'':hbBtn(use?'Take out of battle':S.load.length>=cap?'All battle places are full':'Use in battle',`toggleSkill(${id},${job})`,'brass',!canEquip)}${ok&&spent?`<button class="st-reset" onclick="respecClass(${job})">Take back all ${spent} points for ${hbNum(respecCost(job))} gold</button>`:''}</div></section>`,2)
}
