// Bramblebound 0.9 - Forge & Workshop: the views and the crafting animations.
// State, lists and rules live in 03-bestiary-and-workshop.js, recipes in materials-data.js and items-data.js.
// Four rooms: 0 = Anvil, 1 = Recipe book & arrows, 2 = Refine & brew, 3 = Stockroom

let refSel5=0        // chosen recipe in the refine room
let fgTurn=0         // which way the recipe book turns on the next draw: 1 forward, -1 back
const INK=['#5b4f43','#1c5c9e','#7430ad','#a84e08','#806000'] // rarity colours that stay readable on parchment
const TIER_WORD=['nothing yet','Common','Rare','Epic','Legendary','Astral']

const fgProf=id=>CRAFT_SKILLS.find(c=>c.id===id)||CRAFT_SKILLS[0]
const fgProfLv=id=>(S.craftSkills&&S.craftSkills[id])||0
const fgNeedText=(k,n)=>getMat(k).toLocaleString('en')+' / '+n
const fgBtn=(label,fn,cls='',off=false)=>`<button class="fg-btn ${cls}" onclick="${fn}" ${off?'disabled':''}>${label}</button>`
const fgGold=n=>`<span class="fg-gold">${_fIco('ui_gold_coin',22,'●')}${n.toLocaleString('en')}</span>`
// refined parts lead to the recipe that makes them, everything else to the stockroom shelf
const fgSource=k=>{const i=REFINED_RECIPES.findIndex(r=>r.outId===k),m=MAT_BY_ID[k];return i>=0?`fgRefine(${i})`:`stockroom(${m?m.idx:0})`}

// A chamfered cell in the rarity's metal, the same shape the Bag uses
const fgCell=(id,grade,size,extra='')=>`<span class="fg-cell" data-grade="${grade||0}">${_fIco(id,size,MAT_BY_ID[id]?.glyph||'◆')}${extra}</span>`

// One ingredient: picture, stock and need. "wide" is the strip used on the bench.
function fgWell(k,need,size=58,wide=false){
 const m=MAT_BY_ID[k],lack=getMat(k)<need,gem=k==='gems',name=m?m.name:'Gems'
 const pic=`<span class="fg-cell" data-grade="${m?m.rar||0:1}" data-ing>${gem?_fIco('ui_gems',size,'◆'):_fIco(k,size,m?.glyph||'◆')}</span>`
 return `<button class="fg-well ${wide?'wide':''} ${lack?'lack':''}" ${gem?'disabled':`onclick="${fgSource(k)}"`} title="${m?m.name+' - '+m.source:'Gems'}">
  ${pic}${wide?`<span class="fg-wname"><b>${name}</b><i>${(m?.source||'Quests, chests and bosses').replace(/ — /g,', ')}</i></span>`:`<b>${name}</b>`}<small>${fgNeedText(k,need)}</small></button>`
}

// The rank a piece has reached hangs from its frame as a pennant: bronze to +3, silver from +4, gold from +8, star glass at +12
const fgPlus=(u,kind='')=>`<em class="fg-plus ${kind}" data-rank="${u>=12?3:u>=8?2:u>=4?1:0}"><b>${kind==='star'?'✦':'+'+u}</b></em>`
const fgInfo=key=>`<button class="fg-info" onclick="fgGuide('${key}')" title="How this works" aria-label="How this works">i</button>`

// Chance of success: a cut-gem ring that fills with light
function fgGauge(p){
 const g=p>=75?'good':p>=50?'fair':'poor',[a,b,c]={good:['#d8ffb0','#3fe08f','#0b8f78'],fair:['#fff3b0','#ffb63c','#d0661a'],poor:['#ffd0a0','#ff6a4d','#a81f2c']}[g]
 return `<span class="fg-odds ${g}" role="img" aria-label="${p}% chance of success" title="${p}% chance of success"><svg viewBox="0 0 120 120" aria-hidden="true"><defs>
  <linearGradient id="fgA${g}" x1=".1" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".48" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>
  <linearGradient id="fgBez" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffeeb8"/><stop offset=".35" stop-color="#b98436"/><stop offset=".62" stop-color="#5d3a17"/><stop offset="1" stop-color="#e3b765"/></linearGradient>
  <radialGradient id="fgIn${g}" cx=".5" cy=".95" r=".95"><stop offset="0" stop-color="${c}" stop-opacity=".75"/><stop offset=".55" stop-color="${c}" stop-opacity=".16"/><stop offset="1" stop-color="#0c0907" stop-opacity="0"/></radialGradient></defs>
  <circle cx="60" cy="60" r="56" fill="#0d0907"/><circle cx="60" cy="60" r="56.5" fill="none" stroke="url(#fgBez)" stroke-width="4"/><circle cx="60" cy="60" r="46" fill="none" stroke="#000" stroke-width="13"/><circle cx="60" cy="60" r="46" fill="none" stroke="#2b211a" stroke-width="10"/>
  <circle class="halo" cx="60" cy="60" r="46" pathLength="100" fill="none" stroke="${b}" stroke-width="13" stroke-dasharray="${p} 100" transform="rotate(-90 60 60)"/>
  <circle class="arc" cx="60" cy="60" r="46" pathLength="100" fill="none" stroke="url(#fgA${g})" stroke-width="10" stroke-dasharray="${p} 100" transform="rotate(-90 60 60)"/>
  <circle cx="60" cy="60" r="48.6" pathLength="100" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width="1.8" stroke-dasharray="${p} 100" transform="rotate(-90 60 60)"/>
  <circle cx="60" cy="60" r="46" fill="none" stroke="#0d0907" stroke-opacity=".6" stroke-width="10" pathLength="100" stroke-dasharray=".7 9.3" transform="rotate(-91.2 60 60)"/>
  <circle cx="60" cy="60" r="39" fill="#120d0a"/><circle cx="60" cy="60" r="39" fill="url(#fgIn${g})"/><circle cx="60" cy="60" r="38.6" fill="none" stroke="url(#fgBez)" stroke-width="1.6"/>
  <path d="M29 48A33 33 0 0 1 91 48 40 24 0 0 0 29 48Z" fill="#fff" fill-opacity=".07"/></svg><b class="${p>99?'full':''}" style="--a:${a};--b:${b}">${p}<i>%</i></b></span>`
}

// One gem setting: gold claws round a dark cut hollow. state = lit, next, open or shut
function fgSocket(state){
 const oct=r=>seq(8).map(i=>{const a=(i+.5)*Math.PI/4;return (60+r*Math.cos(a)).toFixed(1)+' '+(60+r*Math.sin(a)).toFixed(1)}).join('L')
 return `<span class="fg-sock ${state}"><svg viewBox="0 0 120 120" aria-hidden="true"><defs>
  <linearGradient id="fgSg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0bd"/><stop offset=".3" stop-color="#d39a45"/><stop offset=".6" stop-color="#6d441c"/><stop offset="1" stop-color="#efc474"/></linearGradient>
  <linearGradient id="fgSi" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffe3a0"/><stop offset=".45" stop-color="#7a4f22"/><stop offset="1" stop-color="#2a180b"/></linearGradient>
  <radialGradient id="fgSd" cx=".5" cy=".62" r=".62"><stop offset="0" stop-color="#33231b"/><stop offset=".6" stop-color="#150e0b"/><stop offset="1" stop-color="#050302"/></radialGradient></defs>
  <path d="M${oct(56)}Z" fill="#1a100a"/><path d="M${oct(54)}Z" fill="url(#fgSg)"/><path d="M${oct(47)}Z" fill="#3a2110"/>
  <circle cx="60" cy="60" r="47.6" fill="none" stroke="#ffe7a8" stroke-width="3.4" stroke-linecap="round" pathLength="96" stroke-dasharray=".01 2.99"/>
  <path d="M${oct(43)}Z" fill="url(#fgSi)"/><path d="M${oct(38)}Z" fill="url(#fgSd)"/>
  <g stroke="#a97b3f" stroke-opacity=".3" fill="none"><path d="M${oct(20)}Z"/>${seq(8).map(i=>{const a=(i+.5)*Math.PI/4;return `<path d="M${(60+20*Math.cos(a)).toFixed(1)} ${(60+20*Math.sin(a)).toFixed(1)}L${(60+38*Math.cos(a)).toFixed(1)} ${(60+38*Math.sin(a)).toFixed(1)}"/>`}).join('')}</g></svg>
  ${state==='shut'?'<svg class="gem" viewBox="0 0 40 40" aria-hidden="true"><path d="M12 18v-5a8 8 0 0 1 16 0v5" fill="none" stroke="#c99a55" stroke-width="3.6"/><rect x="8" y="17" width="24" height="18" rx="3.5" fill="#b98436" stroke="#3a2110" stroke-width="1.4"/><path d="M20 23a3 3 0 0 1 1.6 5.5l.9 3.5h-5l.9-3.5A3 3 0 0 1 20 23Z" fill="#2a180b"/></svg>':state==='open'?'':`<span class="gem">${_fIco('gem_sapphire',62)}</span>`}
  <svg class="claws" viewBox="0 0 120 120" aria-hidden="true">${[45,135,225,315].map(a=>`<path transform="rotate(${a} 60 60)" d="M54 6h12l-1.5 21a4.5 4.5 0 0 1-9 0Z" fill="url(#fgSg)" stroke="#2a180b" stroke-width="1.2"/>`).join('')}</svg></span>`
}

function fgDurability(x,rc){
 const pct=Math.round((x.durPct??1)*100),cls=x.isBroken?'is-broken':x.isWorn?'is-worn':'',fix=rc&&rc.needed
 return `<div class="fg-dur ${cls}"><span class="hud-ico" title="Durability">${_fIco(x.isBroken?'ui_broken_crack':'ui_durability_anvil',40)}</span><div class="fg-durline"><span>${x.isBroken?'Broken, not wearable':x.isWorn?'Worn, 15% weaker':pct<100?'Durability':'Perfect condition'}</span><b>${x.dur} / ${x.maxDur}</b></div>
  <p><i style="width:${pct}%"></i></p>${fix?`<div class="fg-fix"><span class="fg-repair">${Object.entries(rc.inputs).map(([k,v])=>`<span class="${getMat(k)<v?'lack':''}" title="${MAT_BY_ID[k]?.name}, you have ${getMat(k)}" data-ing>${_fIco(k,24)}${v}</span>`).join('')}</span>${fgBtn('Repair '+fgGold(rc.gold),`fgRepair(${x.i??rec5})`,'brass sm',!hasMats({...rc.inputs,gold:rc.gold}))}</div>`:''}</div>`
}
// Twelve ranks as bars of iron that heat up one by one; every fourth is a seal where an awakening grows
const FG_SEALS=['A small bonus','A combat skill','The skill at its strongest']
function fgRanks(u,cap){
 return `<div class="fg-ranks">${seq(12).map(j=>{const big=j%4===3,st=j<u?'lit':j>=cap?'capped':j===u?'next':'';return `<i class="${st} ${big?'big':''}" title="Rank +${j+1}${big?', awakening: '+FG_SEALS[(j-3)/4].toLowerCase():''}${j>=cap&&j>=u?'. Needs more Forging Mastery':''}">${big?`<b>${j+1}</b>`:''}</i>`}).join('')}</div>`
}
/* ---------- Anvil ---------- */
const FG_TOOLS=[['Enhance','prof_forge_mastery'],['Awaken','ui_awaken_star'],['Socket','biolume_gland'],['Refine','whetstone'],['Enchant','runic_dust'],['Evolve','astral_prism']]

// Big gear is drawn from its full-size art (images/gear, one picture per piece); the small icon shows until that has loaded
function fgArt(id,size){
 const e=ICON_ATLAS[id],h=_fIco(id,size)
 return e&&e[0]>0&&e[0]<6?h.replace('</i>',`<img src="images/gear/${e.join('_')}.webp?v=atlas156" alt="" onload="this.parentNode.classList.add('sharp')"></i>`):h
}
// Gear rests on the anvil's face: long weapons lie along it, everything else stands. x = 0, y = 0 is the middle of the face.
const FG_SIZE={wand:.84,bonewand:.88,grenade:.82,sling:.86,novaorb:.84,lantern:.92,1:.9,2:.84,3:.78,5:.84,6:.84,8:.72,9:.56,10:.56,11:.62}
function fgSeat(id,cls='',maxW=226,maxH=130){
 const [rot,w,h,mid,foot]=FORGE_POSES[id]||[0,90,90,0,45],c=ITEM_BY_ID[id],s=Math.min(maxW/w,maxH/h,1.94)*(c?FG_SIZE[c.slot?c.slot:c.subType]||1:1),size=Math.round(s*100)
 return `<span class="fg-seat ${cls}"><span class="fg-shade" style="width:${Math.round(w*s*.94)}px"></span><span class="fg-lift"><span class="fg-pose" style="left:${Math.round(-size/2-mid*s)}px;top:${Math.round(-size/2-foot*s)}px;rotate:${rot}deg">${cls==='broken'?cleave(fgArt(id,size),size,id):fgArt(id,size)}</span></span></span>`
}

// The shelves: one frame, the Bag's tabs, and pages you can turn with the wheel
let fgLeaf=0,fgLeafKey='',fgLeafDir=0
const FG_TABS={gear:[['All','ui_chest'],['In use','ui_profile'],['Weapons','wpn_g3_sun_axe'],['Armor','set_l_sunstrider_s4'],['Repair','ui_durability_anvil']],craft:[['All','ui_chest'],['Weapons','wpn_g3_sun_axe'],['Armor','set_l_sunstrider_s4'],['Back','wng_t2_moth'],['Jewels','ui_gems']]}
const fgTabs=(list,on,fn)=>`<div class="fg-strip">${list.map(([l,ic],j)=>`<button class="fg-tabbtn ${on===j?'on':''}" onclick="${fn(j)}">${_fIco(ic,28)}<b>${l}</b></button>`).join('')}</div>`
function fgLeafTo(n,dir){fgLeaf=n;fgLeafDir=dir;renderSmith()}
function fgWheel(e,pages){const d=e.deltaY>0?1:-1,now=performance.now();if(now-(fgWheel.t||0)<140||fgLeaf+d<0||fgLeaf+d>=pages)return;fgWheel.t=now;fgLeafTo(fgLeaf+d,d)}

function fgAnvil(){
 const worn=_wornCount3b(),list=anvilList3b(),per=12,pages=Math.max(1,Math.ceil(list.length/per));if(!list.includes(rec5))rec5=list[0]??-1
 const key=[rec5,rec5>=0?item(rec5).u:0,filter5,query5].join('/');if(key!==fgLeafKey){fgLeafKey=key;fgLeaf=Math.floor(Math.max(0,list.indexOf(rec5))/per)}
 fgLeaf=clamp(fgLeaf,0,pages-1)
 const shown=list.slice(fgLeaf*per,fgLeaf*per+per)
 const tiles=seq(per).map(j=>{const uid=shown[j];if(uid===undefined)return '<span class="fg-tile blank"></span>';const x=item(uid),pct=Math.round((x.durPct??1)*100);return `<button class="fg-tile ${uid===rec5?'chosen':''} ${x.isBroken?'is-broken':''}" data-grade="${x.rar}" style="--j:${j}" onclick="setRec5(${uid})" title="${x.name}${x.u?' +'+x.u:''}">
   ${x.isBroken?cleave(_fIco(x.id,64,'◆'),64,x.id):_fIco(x.id,66,'◆')}${x.u?fgPlus(x.u):''}${inUse(uid)?'<u title="Equipped">✓</u>':''}<small>${gearBadge(x)}</small>${pct<100?`<s><i class="${x.isBroken?'is-broken':x.isWorn?'is-worn':''}" style="width:${pct}%"></i></s>`:''}</button>`}).join('')
 return `<section class="fg-shelf"><div class="fg-shead"><h3>Your gear</h3><span class="fg-badge">${list.length}</span><input type="search" id="find5" class="fg-input" placeholder="Search" maxlength="30" oninput="fgSearch(this)">${fgInfo('gear')}</div>
   ${fgTabs(FG_TABS.gear,filter5,j=>`filterSmith(${j},query5,only5)`)}
   ${list.length?`<div class="fg-tiles ${fgLeafDir?'turn':''}" style="--d:${fgLeafDir}" onwheel="fgWheel(event,${pages})">${tiles}</div>`:'<p class="fg-empty">No gear matches. Clear the search or pick another tab.</p>'}
   <div class="fg-pager"><button class="fg-pg" onclick="fgLeafTo(${fgLeaf-1},-1)" ${fgLeaf?'':'disabled'} aria-label="Previous page">‹</button><span>${fgLeaf+1} / ${pages}</span><button class="fg-pg" onclick="fgLeafTo(${fgLeaf+1},1)" ${fgLeaf<pages-1?'':'disabled'} aria-label="Next page">›</button>${worn?fgBtn(`Repair all ${worn}`,'fgRepairAll()','brass sm'):''}</div></section>
  ${rec5>=0?fgAnvilStage(rec5)+fgBench(rec5):'<p class="fg-empty">Nothing to work on yet. Win or buy a piece of gear first.</p>'}`
}

function fgAnvilStage(uid){
 const x=item(uid),cap=maxEnhanceRankForMastery(S.forgeMastery||0),aw=AWAKEN_SKILLS[x.awaken]
 return `<section class="fg-stage" style="--rim:${colors[x.rar]}">
  <h2>${x.name}${x.u?' +'+x.u:''}</h2>
  <p class="fg-sub"><span>${titleOf(x)}</span><i></i><span>${gearRows(x).map(([l,v])=>l+' <b>'+v+'</b>').join(' · ')}</span>${aw?`<i></i><span style="color:${aw.col}">${_fIco(aw.totemId,20)}${aw.name}</span>`:''}</p>
  <div class="fg-anvil"><span class="fg-ground"></span><img src="images/ui/forge/anvil_pedestal.png?v=atlas156" alt=""><span class="fg-haze"></span>${fgSeat(x.id,x.isBroken?'broken':'')}</div>
  <div class="fg-hud"><div class="hud-rank" data-rank="${x.u>=12?3:x.u>=8?2:x.u>=4?1:0}" title="Rank ${x.u} of 12"><b>+${x.u}</b></div><div class="hud-main">${fgRanks(x.u,cap)}
  ${fgDurability(x,getRepairCost(uid))}</div></div>${fgInfo('stage')}
 </section>`
}

const fgRow=(l,a,b,more)=>`<p class="fg-row"><span>${l}</span><b>${a}</b>${b!==undefined?`<i></i><b class="to">${b}</b>`:''}${more?`<em>${more}</em>`:''}</p>`
// Before and after: the piece, its number in large type, and one lit line that runs from the left cell through the middle to the right one
const fgStat=(l,v,gain='')=>`<span class="fc-stat"><small>${l}</small><b>${v}${gain?`<i>${gain}</i>`:''}</b></span>`
const fgFace=(label,pic,stats='',cls='')=>`<div class="fg-face ${cls}"><span class="fc-label">${label}</span>${pic}<div class="fc-stats">${stats}</div></div>`
const fgShift=(a,mid,b,cls='')=>`<div class="fg-shift ${cls}"><span class="fg-link"><i></i></span>${a}<span class="fc-mid">${mid}</span>${b}</div>`

function fgBench(uid){
 const x=item(uid),mastery=S.forgeMastery||0,cap=maxEnhanceRankForMastery(mastery),aw=AWAKEN_SKILLS[x.awaken],nxt=findNextTierCatalog(x),st=x.u<12?enhanceStoneForRank(x.u):null,kind=refineKind(x),steel=kind?refineCost(x):null
 // what each tool has done so far, and whether it can be used right now
 const state=['+'+x.u,aw?aw.name.split(' ')[0]:x.u>=4?'Ready':'From +4',S.socketUnlocked?(x.gem||0)+' of 3':'Locked',kind?'+'+(x.ref||0):'Not needed',x.ench?'Done':'None',nxt?'Tier '+(x.t+1):'Final']
 const usable=[st&&x.u<cap&&hasMats({[st.id]:st.qty,gold:st.gold}),x.u>=4&&!aw&&S.g>=80+x.u*20&&Object.values(AWAKEN_SKILLS).some(a=>getMat(a.totemId)>0),S.socketUnlocked&&(x.gem||0)<3&&S.d>=5,kind&&!x.ref&&hasMats(steel),!x.ench&&S.d>=10,nxt&&S.o>=20&&S.fr>=3]
 let title='',body='',cta=''
 const me=(badge='')=>`<span class="fg-rank">${fgCell(x.id,x.rar,74)}${badge}</span>`
 if(op5===0){
  const shards=S.shards||0,sure=sureUp&&shards>=10,risk=!sure&&x.u>=5&&x.u!==8&&x.u<12,max=x.u>=12,capped=!max&&x.u>=cap,ward=getMat('ward_scroll'),pct=sure?100:chance(x)
  if(max){title='Mastered';body=`<div class="fg-solo">${me(fgPlus(12))}</div><p class="fg-say">This piece has reached +12, the highest rank there is.</p>`}
  else{
   title=`Enhance to +${x.u+1}`
   body=fgShift(fgFace('Now',me(fgPlus(x.u)),fgGainStats(x,{u:x.u+1})),capped?`<span class="fg-odds lock">${_fIco('prof_forge_mastery',62)}</span>`:fgGauge(pct),fgFace('After',me(fgPlus(x.u+1)),fgGainStats(x,{u:x.u+1},true),'after'))
    +`<div class="fg-rows">${x.tier>=2&&!(shards&&risk)?fgRow('Durability',x.maxDur,x.maxDur+10,'+10'):''}${capped||pct>=100?'':`<p class="fg-row ${risk&&!guard?'warn':''}"><span>If it fails</span><b>${risk&&!guard?'Drops to +'+(x.u-1):'Stays at +'+x.u}</b></p>`}</div>`
   if(capped)body+=`<p class="fg-say">Ranks above +${cap} need Forging Mastery ${mastery+1}. It costs 2 skill points; you have ${S.sp||0}.</p>`
   else body+=`<div class="fg-costs">${fgWell(st.id,st.qty,shards?38:48,true)}</div><div class="${shards?'fg-duo':''}">${risk?`<label class="fg-ward ${guard?'on':''}">${_fIco('ward_scroll',30)}<span><b>${shards?'Keep the rank':'Keep the rank if it fails'}</b><small>${shards?ward?`1 of ${ward} scrolls`:'3 gems':ward?`Uses 1 Ward Scroll, you have ${ward}`:'Uses 3 gems, no Ward Scroll left'}</small></span><input type="checkbox" ${guard?'checked':''} onchange="guard=this.checked;renderSmith()"></label>`:''}${shards&&(pct<100||sure)?`<label class="fg-ward fg-mirror ${sure?'on':''} ${shards<10?'few':''}">${_fIco('ui_mirror_shard',30)}<span><b>No failure</b><small>${shards<10?`${shards} of 10 shards`:`10 of ${shards} shards`}</small></span><input type="checkbox" ${sure?'checked':''} ${shards<10?'disabled':''} onchange="sureUp=this.checked;guard=false;renderSmith()"></label>`:''}</div>`
   cta=capped?fgBtn(`Learn Mastery ${mastery+1}`,'learnForgeMastery()','brass',(S.sp||0)<2):fgBtn(`Enhance ${fgGold(st.gold)}`,'applyUpgrade3b()','ember',!hasMats({[st.id]:st.qty,gold:st.gold})||(guard&&risk&&!ward&&S.d<3))
  }
 }else if(op5===1){
  const price=80+(x.u||4)*20
  title='Awaken with a totem'
  body=`<div class="fg-steps">${[['minor',4],['major',8],['master',12]].map(([k,r])=>`<p class="${x.u>=r?'lit':''}"><b>+${r}</b><span>${aw?aw[k].desc:['A small bonus','A combat skill','A stronger skill'][r/4-1]}</span></p>`).join('')}</div>
   <div class="fg-totems">${Object.values(AWAKEN_SKILLS).map(a=>{const have=getMat(a.totemId),cur=x.awaken===a.key,ok=x.u>=4&&have>0&&S.g>=price&&!cur;return `<button class="fg-totem ${cur?'on':''}" style="--rim:${a.col}" onclick="fgImprint(${uid},'${a.key}')" ${ok?'':'disabled'} title="${a.minor.desc}, then ${a.major.desc}">${_fIco(a.totemId,58)}<b>${a.name.split(' ')[0]}</b><small>${cur?'Imprinted':have?'Have '+have:'None'}</small></button>`}).join('')}</div>`
  cta=`<span class="fg-hint">${x.u<4?'Enhance this piece to +4 first':`Pick a totem to imprint it for ${fgGold(price)}`}</span>`+fgBtn('Make totems','refineRoom(1)','plain sm')
 }else if(op5===2){
  const locked=!S.socketUnlocked,full=(x.gem||0)>=3
  title='Gem sockets'
  body=`<div class="fg-gems">${seq(3).map(j=>`<figure>${fgSocket(j<(x.gem||0)?'lit':locked?'shut':j===(x.gem||0)?'next':'open')}<figcaption>${j<(x.gem||0)?'Gem set':locked?'Locked':j===(x.gem||0)?'Next':'Empty'}</figcaption></figure>`).join('')}</div>${locked||full?`<p class="fg-say">${locked?'Sockets open later in your journey on the World Map.':'All three sockets are filled.'}</p>`:`<div class="fg-rows">${fgGainList(x,{gem:(x.gem||0)+1}).map(r=>fgRow(r.name,r.now+r.pct,r.next+r.pct,'+'+(r.next-r.now)+r.pct)).join('')}</div><div class="fg-costs">${fgWell('gems',5,48,true)}</div>`}`
  if(!locked&&!full)cta=fgBtn('Set a gem','applyUpgrade3b()','ember',S.d<5)
 }else if(op5===3){
  const r=x.ref||0,best=r>=REFINE_MAX,arm=kind==='reinforce',edge=EDGED_WEAPONS.includes(x.subType)
  title=!kind?'Refine':arm?'Reinforce':edge?'Refine the edge':'Refine the weapon'
  if(!kind)body=`<div class="fg-solo">${me(r?fgPlus(r,'edge'):'')}</div><p class="fg-say">Only weapons and armor can be refined.</p><p class="fg-say soft">Jewelry, masks, wings, totems and quivers have no edge to sharpen and no plate to strengthen.</p>`
  else{
   body=`<div class="fg-solo">${me(r?fgPlus(r,'edge'):'')}<div class="fg-scale">${seq(REFINE_MAX).map(j=>`<i class="${j<r?'lit':''}" style="--h:${j*1.4}"><b>${j+1}</b></i>`).join('')}</div></div>
   <div class="fg-rows">${arm?fgRow('Defense now','+'+r)+fgRow('Health now','+'+r*REINFORCE_HP):fgRow('Attack now','+'+r)+fgRow('Critical damage now','+'+r+'%')}${best?'':fgRow('New roll','+1 to +'+REFINE_MAX)}${r&&!best?`<p class="fg-row ${r>3?'warn':''}"><span>Chance to beat +${r}</span><b>${Math.round((REFINE_MAX-r)/REFINE_MAX*100)}%</b></p>`:''}</div>
   ${best?'<p class="fg-say">No roll can beat this one.</p>':`${r?'<p class="fg-say soft">A new roll replaces the old one, even if it is lower.</p>':''}<div class="fg-costs two">${Object.entries(steel).map(([k,v])=>fgWell(k,v,44,true)).join('')}</div>`}`
   cta=best?fgBtn('Already at its best','','ember',true):fgBtn(arm?'Reinforce':'Refine','applyUpgrade3b()','ember',!hasMats(steel))
  } }else if(op5===4){
  title=x.ench?'Enchanted':'Enchant'
  body=x.ench?`<div class="fg-solo">${me()}</div><p class="fg-say">This piece carries its enchantment for good.</p>`
   :fgShift(fgFace('Now',me(),fgGainStats(x,{ench:1})),`<span class="fg-odds lock">${_fIco('runic_dust',62)}</span>`,fgFace('After',me(fgPlus(0,'star')),fgGainStats(x,{ench:1},true),'after'))+`<div class="fg-rows"></div><p class="fg-say">An enchantment never wears off.</p><div class="fg-costs">${fgWell('gems',10,48,true)}</div>`
  if(!x.ench)cta=fgBtn('Enchant','applyUpgrade3b()','ember',S.d<10)
 }else{
  title=nxt?'Evolve':'Final form'
  if(nxt){const y=item(nxt.cid),cmp=gearCompare(x,y);body=fgShift(fgFace('Now',me(),cmp.now),`<span class="fg-odds lock">${_fIco('astral_prism',62)}</span>`,fgFace('After',fgCell(nxt.id,y.rar,74),cmp.next,'after'))+`<div class="fg-rows"><p class="fg-row"><span>New piece</span><b style="color:${colors[y.rar]}">${nxt.name}</b></p>${fgRow('Rarity',titleOf(y))}</div><p class="fg-say">You keep both pieces.</p><div class="fg-costs two">${fgWell('ironwood_ore',20,44,true)}${fgWell('boss_shard',3,44,true)}</div>`}
  else body=`<div class="fg-solo">${me()}</div><p class="fg-say">No higher tier of this piece exists.</p>`
  if(nxt)cta=fgBtn('Evolve','applyUpgrade3b()','ember',S.o<20||S.fr<3)
 }
 return `<section class="fg-bench"><div class="fg-tools" style="--on:${op5}">${FG_TOOLS.map(([l,ic],j)=>`<button class="fg-tool ${j===3&&!kind?'off':''} ${op5===j?'on':''} ${usable[j]?'can':''}" onclick="op5=${j};guard=false;renderSmith()" title="${l}${usable[j]?', ready to use':', not available now'}"><span>${_fIco(ic,46)}</span><b>${j===3&&kind==='reinforce'?'Reinforce':l}</b><small>${state[j]}</small></button>`).join('')}</div>
  <div class="fg-panel"><h3>${title}</h3>${fgInfo('tool'+op5)}<div class="fg-scroll fg-pbody" data-keep="bench">${body}</div>${cta?`<div class="fg-cta">${cta}</div>`:''}</div>
  <div class="fg-mastery">${_fIco('prof_forge_mastery',44)}<div><b>Forging Mastery</b><span class="fg-pips">${seq(5).map(j=>`<i class="${j<mastery?'lit':''}"></i>`).join('')}</span><small>Gear can reach +${cap}</small></div>${mastery<5?fgBtn('Learn, 2 SP','learnForgeMastery()','brass sm',(S.sp||0)<2):''}${S.forgeEnd?buildBtn('forge','fg-btn plain sm'):fgBtn(S.forge<5?'Build Forge '+(S.forge+1):'Forge complete',"improve6('forge')",'plain sm',S.forge>=5)}</div></section>`
}

/* ---------- Recipe book ---------- */
function fgCraftShelf(){
 const mode=`<div class="fg-mode"><button class="fg-chip ${craftMode5?'':'on'}" onclick="craftMode5=0;renderSmith()">${_fIco('bp_gear_scroll',26)}Gear</button><button class="fg-chip ${craftMode5?'on':''}" onclick="craftMode5=1;renderSmith()">${_fIco('arrow_bodkin',26)}Arrows</button>${fgInfo(craftMode5?'arrows':'recipes')}</div>`
 if(craftMode5)return `<section class="fg-shelf open">${mode}<p class="fg-note">${getTotalArrows()} arrows in stock. Your quiver holds ${getQuiverCapacity()}.</p><div class="fg-scroll fg-cards" data-keep="shelf">${ARROW_RECIPES.map((r,i)=>{const a=ARROW_BY_ID[r.outId],own=!a.reqBlueprint||hasBlueprint(a.id);return fgCard(i===arrowSel5,a.id,a.name,a.rar??1,own?'Have '+getArrows(a.id):'No blueprint',own,canCraftArrows(i).ok,`arrowSel5=${i};renderSmith()`,!recipeSeen(a.id,i===arrowSel5))}).join('')}</div></section>`
 const list=craftRecipes3b()
 return `<section class="fg-shelf open">${mode}<div class="fg-find"><input type="search" id="find5" class="fg-input" placeholder="Search ${list.length} recipes" maxlength="30" oninput="fgSearch(this)"><label class="fg-toggle ${ownedBp5?'on':''}"><input type="checkbox" ${ownedBp5?'checked':''} onchange="ownedBp5=this.checked;filterSmith(filter5,query5,only5)">Owned</label><label class="fg-toggle ${only5?'on':''}"><input type="checkbox" ${only5?'checked':''} onchange="filterSmith(filter5,query5,this.checked)">Ready</label></div>
  ${fgTabs(FG_TABS.craft,filter5,j=>`filterSmith(${j},query5,only5)`)}
  <div class="fg-scroll fg-cards" data-keep="shelf">${list.map(cid=>{const x=item(cid),bp=hasBlueprint(x.id);return fgCard(cid===rec5,x.id,x.name,x.rar,bp?titleOf(x):'No blueprint',bp,bp&&canCraftGear(cid).ok,`fgOpen(${cid})`)}).join('')||'<p class="fg-empty">No recipe matches. Clear the search or the filters above.</p>'}</div></section>`
}
const FG_LOCK='<svg class="cd-lock" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#1a110c" stroke="#a97d42" stroke-width="2"/><path d="M14.5 19v-3.5a5.5 5.5 0 0 1 11 0V19" fill="none" stroke="#d8ab62" stroke-width="2.8"/><rect x="11.5" y="18.5" width="17" height="11.5" rx="2.5" fill="#d8ab62"/></svg>'
const fgCard=(on,ico,name,grade,note,own,ready,fn,fresh=false)=>`<button class="fg-card ${on?'chosen':''} ${own?'':'locked'} ${ready?'ready':''}" data-grade="${grade||0}" onclick="${fn}"><span class="cd-art">${_fIco(ico,116,'◆')}</span>${own?'':FG_LOCK}${fresh?'<span class="fg-new">New</span>':''}<b>${name}</b><small>${ready?'Ready to craft':note}</small></button>`

function fgOpen(cid){
 if(cid===rec5)return
 const l=craftRecipes3b();fgTurn=l.indexOf(cid)>=l.indexOf(rec5)?1:-1;setRec5(cid)
}
function fgStep(d){const l=craftRecipes3b(),i=l.indexOf(rec5)+d;if(l[i]!==undefined){fgOpen(l[i]);M.querySelector('.fg-card.chosen')?.scrollIntoView({block:'nearest',behavior:'smooth'})}}

// An ingredient as a medallion: the rim fills with what you own, the plate below counts it
function fgMedal(k,have,need,size=62){
 const m=MAT_BY_ID[k],lack=have<need
 return `<span class="fg-medal ${lack?'lack':''}" style="--p:${Math.round(Math.min(1,have/need)*100)}"><span class="md-ring"><span data-ing>${_fIco(k,size,m?.glyph||'◆')}</span></span><em>${have.toLocaleString('en')} / ${need}</em></span>`
}
// The drafting lines every piece is drawn over
const BK_DRAFT=`<svg class="bk-draft" viewBox="0 0 220 200" aria-hidden="true"><g fill="none" stroke="#7d5228"><circle cx="110" cy="100" r="92" stroke-opacity=".5" stroke-width="1.4"/><circle cx="110" cy="100" r="86" stroke-opacity=".28"/><circle cx="110" cy="100" r="58" stroke-opacity=".28" stroke-dasharray="4 5"/><circle cx="110" cy="100" r="89" stroke-opacity=".5" stroke-width="5" pathLength="180" stroke-dasharray=".5 4.5"/><path d="M4 100H216M110 0V200M45 35 175 165M175 35 45 165" stroke-opacity=".2"/><path d="M8 26V8H26M194 8h18V26M212 174v18H194M26 192H8V174" stroke-opacity=".6" stroke-width="1.6"/></g></svg>`

function fgPages(cid){
 const x=item(cid),rec=getGearRecipe(cid),bp=hasBlueprint(x.id),p=fgProf(rec.prof),lv=fgProfLv(rec.prof),eq=S.eq[x.slot]>=0?item(S.eq[x.slot]):null,sk=gearKey(x),own=itemBonuses(x)[sk],diff=eq?own-itemBonuses(eq)[sk]:0,ing=Object.entries(rec.inputs)
 const trait=(x.effect||'').toLowerCase()===x.subType?'':(x.effect||'').replace(/ · /g,', '),every=!x.classes?.length||x.classes.length>=CLASSES.length
 const left=`<h2 style="color:${INK[x.rar]}">${x.name}</h2><p class="bk-tier"><span>${titleOf(x)} ${x.slot?slots()[x.slot].toLowerCase():x.subType||'weapon'}</span></p>
  <div class="bk-draw ${bp?'':'locked'}">${BK_DRAFT}<span class="bk-item" data-out>${fgArt(x.id,150)}</span></div>
  <p class="bk-effect">${trait||'No special trait'}</p>
  <div class="bk-stats"><p><small>${FG_STAT_NAMES[sk]}</small><b>${own}${gearPct(sk)}</b><i class="${diff>=0?'up':'down'}">${eq?diff?(diff>0?'+':'−')+Math.abs(diff)+'':'No change':'New slot'}</i></p><p><small>Level</small><b class="${S.lv>=x.reqLv?'':'down'}">${x.reqLv}</b></p><p><small>For</small><b class="who ${!every&&x.classes.length>2?'sm':''}">${every?'Every class':x.classes.map(c=>CLASSES[c].name).join('<br>')}</b></p></div>`
 const right=`<h3>Ingredients</h3><div class="bk-ings n${ing.length}">${ing.map(([k,n])=>`<button class="bk-ing" onclick="${fgSource(k)}" title="${MAT_BY_ID[k]?.source||''}">${fgMedal(k,getMat(k),n,ing.length>4?48:62)}<b>${MAT_BY_ID[k]?.name||k}</b></button>`).join('')}</div>
  <div class="bk-reqs"><button class="bk-req ${lv>=rec.reqRank?'':'short'}" onclick="fgGuide('crafts')" title="${p.name} rank ${rec.reqRank} needed, yours is ${lv}">${_fIco('prof_'+rec.prof,40)}<span><b>${p.name}</b><span class="rq-pips" style="--pcol:${p.col}">${seq(5).map(j=>`<i class="${j<lv?'lit':''} ${j<rec.reqRank?'need':''}"></i>`).join('')}</span><small>${lv>=rec.reqRank?'Rank '+rec.reqRank+' met':'Needs rank '+rec.reqRank}</small></span></button>
  <div class="bk-req ${S.g>=rec.gold?'':'short'}">${_fIco('ui_gold_coin',38)}<span><b class="sum">${rec.gold.toLocaleString('en')}</b><small>${S.g>=rec.gold?'Gold':(rec.gold-S.g).toLocaleString('en')+' short'}</small></span></div></div>`
 return [left,right]
}
function fgBook(){
 const list=craftRecipes3b();if(!list.includes(rec5))rec5=list[0]??-1
 if(rec5<0)return '<section class="fg-book"><p class="fg-empty">Pick a recipe on the shelf.</p></section>'
 const [l,r]=fgPages(rec5),chk=canCraftGear(rec5),i=list.indexOf(rec5),x=item(rec5),bp=hasBlueprint(x.id)
 let leaf='',lCover='',rCover=''
 const oldL=M.querySelector('.bk-left>.bk-page'),oldR=M.querySelector('.bk-right>.bk-page')
 if(fgTurn&&oldL&&oldR&&fgMotion()){
  const a=oldL.innerHTML,b=oldR.innerHTML
  leaf=`<div class="bk-leaf ${fgTurn>0?'fwd':'back'}"><div class="bk-face front"><div class="bk-page">${fgTurn>0?b:r}</div></div><div class="bk-face rear"><div class="bk-page">${fgTurn>0?l:a}</div></div></div>`
  if(fgTurn>0)lCover=`<div class="bk-cover"><div class="bk-page">${a}</div></div>`;else rCover=`<div class="bk-cover"><div class="bk-page">${b}</div></div>`
 }
 return `<section class="fg-book ${fgTurn?'turning':''}"><img class="bk-img" src="images/ui/forge/recipe_book.webp?v=atlas156" alt="">
  <div class="bk-left"><div class="bk-page">${l}</div>${lCover}</div><div class="bk-right"><div class="bk-page">${r}</div>${rCover}</div>${leaf}
  <button class="fg-flip prev" onclick="fgStep(-1)" title="Previous recipe" ${i<=0?'disabled':''}></button><button class="fg-flip next" onclick="fgStep(1)" title="Next recipe" ${i>=list.length-1?'disabled':''}></button>${fgInfo('book')}
  <div class="bk-cta">${chk.ok?fgBtn('Craft','fgCraft('+rec5+')','ember big'):bp?fgBtn(chk.reason,'','ember big',true):`<p><b>Blueprint not found yet.</b> Bosses always drop one.</p>${S._unlockAllEquip?fgBtn('Test unlock',`unlockBlueprint('${x.id}');renderSmith()`,'plain sm'):''}`}</div></section>`
}

/* ---------- Refining, totems, brewing and arrows share one wired work table ---------- */
const FG_SCENE={metallurgy:'anvil_pedestal',alchemy:'alchemy_hearth',rack:'quiver_rack'}
function fgTable(o){
 const p=fgProf(o.prof),n=o.inputs.length,H=400,ys=o.inputs.map((_,i)=>n===1?H/2:n>3?42+i*(H-84)/(n-1):66+i*(H-132)/(n-1)),x0=n>3?192:118,scene=FG_SCENE[o.scene||o.prof]
 const wires=o.inputs.map(([k,q],i)=>`<path class="${getMat(k)<q?'':'live'}" d="M${x0} ${ys[i]} C ${x0+70} ${ys[i]}, ${x0+70} ${H/2+(ys[i]-H/2)*.25}, 330 ${H/2+20}"/>`).join('')
 return `<section class="fg-table ${o.ok?'ready':''}" style="--pcol:${p.col};--rim:${o.col}"><div class="fg-wire ${n>3?'many':''}"><svg viewBox="0 0 800 ${H}" aria-hidden="true"><g>${wires}<path class="${o.ok?'live':''}" d="M470 ${H/2+20} C 540 ${H/2+20}, 560 175, 628 175"/></g></svg>
   ${o.inputs.map(([k,q],i)=>`<div class="fg-pin" style="top:${ys[i]}px">${fgWell(k,q,n>3?54:60)}</div>`).join('')}
   <div class="fg-scene ${scene?'':'sigil'}">${scene?`<span class="fg-ground"></span><img src="images/ui/forge/${scene}.png?v=atlas156" alt=""><span class="fg-haze"></span>`:_fIco('prof_'+o.prof,230)}</div>
   <div class="fg-result"><span class="fg-halo"></span><span data-out>${ICON_ATLAS[o.id]?fgArt(o.id,150):_fIco(o.id,150,o.glyph)}</span></div>
   <div class="fg-about"><h2 style="color:${o.col}">${o.name}${o.qty>1?' ×'+o.qty:''}</h2>${o.traits||`<p>${o.desc||''}</p>`}<small>You have ${o.have}<br>${fgProfLv(o.prof)<o.rank?`Needs ${p.name} ${o.rank}, yours is ${fgProfLv(o.prof)}`:o.rank?`Needs ${p.name} ${o.rank}`:'Needs no training'}</small></div></div>
  ${fgInfo(o.scene==='rack'?'arrows':'table')}<div class="fg-cta">${o.extra||''}${o.ok?fgBtn(`${o.verb} ${fgGold(o.gold)}`,o.fn,'ember big'):fgBtn(o.why,'','ember big',true)}</div></section>`
}

// What an arrow does, as short facts with a sign each
const TRAIT_ART={dmg:'M20 3 9.5 13.5M4 14l6 6M7 17l-4 4M20 3l-5 1.2L7.5 12M20 3l-1.2 5L12 15.5',pierce:'M12 3l8 3v5.5c0 5-3.5 8-8 9.5-4.5-1.5-8-4.5-8-9.5V6ZM1.5 13.5h20M17.5 9.5l4 4-4 4',crit:'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM12 1.5V8M12 16v6.5M1.5 12H8M16 12h6.5',cdmg:'M12 2l2.2 6 6.3-2.5L18 11.7l5 3-6 1.3.5 6L12 18l-5.5 4 .5-6-6-1.3 5-3-2.5-6.2L9.8 8Z',bleed:'M12 2.5c4 5.5 6.5 8.5 6.5 12a6.5 6.5 0 0 1-13 0c0-3.5 2.5-6.5 6.5-12ZM9 15a3 3 0 0 0 3 3',poison:'M12 3a8 8 0 0 0-5 14.2V20h10v-2.8A8 8 0 0 0 12 3ZM9 11.5v1M15 11.5v1M10.5 20v-2.5M13.5 20v-2.5',scorch:'M12 2c1 4 6 6.5 6 12a6 6 0 0 1-12 0c0-2.5 1.5-4 2.5-5.5.5 1.5 1 2 2 2.5C10 8 10.5 5 12 2Z',slow:'M12 2v20M3.5 7l17 10M20.5 7l-17 10M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5'}
const TRAIT_COL={dmg:'#ffd98a',pierce:'#c9d8e6',crit:'#ffb45c',cdmg:'#ff9a78',bleed:'#ff7a7a',poison:'#9bf07a',scorch:'#ff9a4a',slow:'#8fe6ff'}
const ARROW_STATUS={bleed:'Bleeding wound',poison:'Poison',scorch:'Scorch and splash',slow:'Chill, slows'}
const fgSign=k=>`<svg class="tr-sign" viewBox="0 0 24 24" style="--tc:${TRAIT_COL[k]}" aria-hidden="true"><path d="${TRAIT_ART[k]}"/></svg>`
function arrowTraits(a){
 const t=[['dmg',a.dmgMult>1?'+'+Math.round(a.dmgMult*100-100)+'%':a.dmgMult<1?'−'+Math.round(100-a.dmgMult*100)+'%':'Full','damage']]
 if(a.pierce)t.push(['pierce',a.pierce+'%','armor pierce']);if(a.critBonus)t.push(['crit','+'+a.critBonus+'%','crit chance']);if(a.critDmgBonus)t.push(['cdmg','+'+a.critDmgBonus+'%','crit damage'])
 if(ARROW_STATUS[a.status])t.push([a.status,ARROW_STATUS[a.status],''])
 return t
}
const fgTraits=a=>`<span class="fg-traits">${arrowTraits(a).map(([k,v,l])=>`<span class="${l?'':'wide'}">${fgSign(k)}<b>${v}</b>${l}</span>`).join('')}</span>`

function fgArrows(){
 const r=ARROW_RECIPES[arrowSel5]||ARROW_RECIPES[0],a=ARROW_BY_ID[r.outId],chk=canCraftArrows(arrowSel5),act=getActiveArrowType().id===a.id,own=!a.reqBlueprint||hasBlueprint(a.id)
 return fgTable({prof:r.prof,scene:'rack',inputs:Object.entries(r.inputs),id:a.id,glyph:a.glyph,name:a.name,qty:r.qty,traits:fgTraits(a),col:a.col,have:getArrows(a.id),rank:r.reqRank,gold:r.gold,ok:chk.ok,why:own?chk.reason:'Find this blueprint in battle',verb:'Fletch',fn:`fgArrow(${arrowSel5})`,
  extra:(own?fgBtn(act?'In your quiver':'Put in quiver',`setActiveArrowType('${a.id}');renderSmith()`,'plain',act||getArrows(a.id)<=0):S._unlockAllEquip?fgBtn('Test unlock',`unlockBlueprint('${a.id}');renderSmith()`,'plain'):'')})
}

function fgRecipes(){ // the refine room's recipes in one shape
 if(refineTab5===0)return REFINED_RECIPES.map((r,i)=>({r,prof:r.skill,rank:r.reqRank,m:MAT_BY_ID[r.outId],have:getMat(r.outId),verb:'Refine',fn:`fgMake('refine',${i})`}))
 if(refineTab5===1)return TOTEM_RECIPES.map((r,i)=>({r,prof:r.prof,rank:r.reqRank,m:MAT_BY_ID[r.outId],have:getMat(r.outId),verb:'Carve',fn:`fgMake('totem',${i})`}))
 return BREW_RECIPES.map((r,i)=>({r,prof:'alchemy',rank:r.reqAlchemy,m:CONS_BY_ID[r.outId],have:getCons(r.outId),verb:'Brew',fn:`fgMake('brew',${i})`}))
}
function fgRefine(i){refineTab5=0;refSel5=i;back5=null;shop5=2;renderSmith()}

/* ---------- The four crafts: one banner each ---------- */
const CRAFT_RANKS=['Not learned yet','Apprentice','Journeyman','Artisan','Master','Grandmaster']
const CRAFT_WORK={metallurgy:'Heavy weapons, shields, helmets and plate',tailoring:'Bows, quivers, cloaks and light armor',alchemy:'Potions, extracts and burning arrows',arcane:'Staffs, orbs, robes, masks and jewelry'}
// everything a craft opens at one rank: [icon, name]
function craftUnlocks(id,rank){
 const l=[],m=(k)=>MAT_BY_ID[k]?.name||CONS_BY_ID[k]?.name||ARROW_BY_ID[k]?.name||k
 if(id!=='alchemy'){const c=ITEM_CATALOG.find(c=>c.tier===rank-1&&gearProfession(c)===id);if(c)l.push([c.id,TIER_WORD[rank]+' gear'])}
 REFINED_RECIPES.forEach(r=>r.skill===id&&r.reqRank===rank&&l.push([r.outId,m(r.outId)]))
 TOTEM_RECIPES.forEach(r=>r.prof===id&&r.reqRank===rank&&l.push([r.outId,m(r.outId)]))
 ARROW_RECIPES.forEach(r=>r.prof===id&&r.reqRank===rank&&l.push([r.outId,m(r.outId)]))
 if(id==='alchemy')BREW_RECIPES.forEach(r=>r.reqAlchemy===rank&&l.push([r.outId,m(r.outId)]))
 return l
}
function fgCraftsHtml(still){
 return `<div class="fg-guide ${still?'still':''}" onclick="if(event.target===this)fgGuideClose()"><section class="gd-box crafts" role="dialog" aria-modal="true" aria-label="The four crafts"><button class="fg-x gd-x" onclick="fgGuideClose()" aria-label="Close">×</button>
  <div class="cw-top"><h2>The four crafts</h2><p>Making things trains a craft. Skill points finish a rank once its bar is half full. You have <b>${S.sp||0} skill point${S.sp===1?'':'s'}</b>.</p></div>
  <div class="cw-row">${CRAFT_SKILLS.map(sk=>{const pr=craftXpProgress(sk.id),max=pr.lv>=5,go=canBreakthroughCraftSkill(sk.id),pct=max?100:Math.round(pr.pct*100),un=max?[]:craftUnlocks(sk.id,pr.lv+1),half=Math.ceil(pr.need/2)-pr.xp
   const why=max?'':!pr.halfReady?`Earn ${half} more XP first`:(S.sp||0)<pr.spCost?`Needs ${pr.spCost} skill points`:''
   return `<article class="cw-flag" style="--pcol:${sk.col};--p:${pct}"><span class="cw-seal">${_fIco('prof_'+sk.id,82)}</span><h3>${sk.name}</h3><p class="cw-rank">${CRAFT_RANKS[pr.lv]}</p>
    <div class="cw-steps">${seq(5).map(j=>`<i class="${j<pr.lv?'lit':j===pr.lv?'next':''}" title="Rank ${j+1}: ${CRAFT_RANKS[j+1]}"><b>${j+1}</b></i>`).join('')}</div>
    <p class="cw-work">${CRAFT_WORK[sk.id]}</p>
    ${max?'<p class="cw-max">Every recipe of this craft is open to you.</p>':`<div class="cw-next"><small>Rank ${pr.lv+1} opens</small><div>${un.slice(0,4).map(([k,n])=>`<span title="${n}">${_fIco(k,48,'◆')}<b>${n}</b></span>`).join('')||'<p>No recipe of its own, but it brings the last rank within reach.</p>'}</div></div>`}
    <div class="cw-foot">${max?'<b class="cw-done">Mastered</b>':`${pr.lv?`<div class="cw-bar"><i style="width:${pct}%"></i><u></u><b>${pr.xp} / ${pr.need} XP</b></div>`:''}${go?fgBtn(`${pr.lv?'Train':'Learn'}, ${pr.spCost} skill points`,`learnCraftSkill('${sk.id}')`,'brass'):`<p>${why}</p>`}`}</div></article>`}).join('')}</div></section></div>`
}

function fgRefineRoom(){
 const list=fgRecipes();if(!list[refSel5])refSel5=0
 const c=list[refSel5],why=fgProfLv(c.prof)<c.rank?`Needs ${fgProf(c.prof).name} ${c.rank}`:'Ingredients missing',can=e=>fgProfLv(e.prof)>=e.rank&&hasMats({...e.r.inputs,gold:e.r.gold})
 return `<div class="fg-guild">${CRAFT_SKILLS.map(sk=>{const pr=craftXpProgress(sk.id),max=pr.lv>=5,go=canBreakthroughCraftSkill(sk.id);return `<button class="fg-prof ${c.prof===sk.id?'on':''}" style="--pcol:${sk.col};--p:${max?100:Math.round(pr.pct*100)}" onclick="fgGuide('crafts')" title="Open the crafts"><span class="fg-ring">${_fIco('prof_'+sk.id,60)}</span><span class="pf-text"><b>${sk.name}</b><span>${CRAFT_RANKS[pr.lv]}</span><span class="fg-pips">${seq(5).map(j=>`<i class="${j<pr.lv?'lit':''}"></i>`).join('')}</span></span><em class="${go?'':'see'}">${go?pr.lv?'Train':'Learn':'View'}</em></button>`}).join('')}${fgInfo('guild')}</div> <div class="fg-pair"><section class="fg-shelf open"><div class="fg-chips">${['Refine','Totems','Brew'].map((l,j)=>`<button class="fg-chip ${refineTab5===j?'on':''}" onclick="refineRoom(${j})">${l}</button>`).join('')}${fgInfo('make'+refineTab5)}</div>
  <div class="fg-scroll fg-cards" data-keep="shelf">${list.map((e,i)=>fgCard(i===refSel5,e.r.outId,e.m?.name||e.r.outId,e.m?.rar??((e.m?.base??e.m?.price)>120?2:1),fgProfLv(e.prof)<e.rank?fgProf(e.prof).name+' '+e.rank:'Have '+e.have,fgProfLv(e.prof)>=e.rank,can(e),`refSel5=${i};renderSmith()`,!recipeSeen(e.r.outId,i===refSel5))).join('')}</div></section>
 ${fgTable({prof:c.prof,inputs:Object.entries(c.r.inputs),id:c.r.outId,glyph:c.m?.glyph,name:c.m?.name||c.r.outId,qty:c.r.qty,desc:c.m?.desc,col:c.m?.col||'#ffe2a0',have:c.have,rank:c.rank,gold:c.r.gold,ok:can(c),why,verb:c.verb,fn:c.fn})}</div>`
}

/* ---------- Stockroom ---------- */
function fgStock(){
 const cats=[['all','Everything'],['base','Raw'],['prop','Forest finds'],['monster','Monster parts'],['refined','Refined'],['catalyst','Stones'],['totem','Totems'],['blueprints','Blueprints']]
 const bar=`<div class="fg-chips wide">${cats.map(([k,l])=>`<button class="fg-chip ${stockCat5===k?'on':''}" onclick="stockCat5='${k}';focus5=0;renderSmith()">${l}</button>`).join('')}${fgInfo('stock')}</div>`
 if(stockCat5==='blueprints'){
  const own=Object.keys(S.blueprints||{}).filter(k=>S.blueprints[k]&&(ITEM_BY_ID[k]||ARROW_BY_ID[k]))
  return bar+(own.length?`<div class="fg-scroll fg-rack prints" data-keep="stock">${own.map(id=>{const d=ITEM_BY_ID[id]||ARROW_BY_ID[id],arr=id.startsWith('arrow_');return `<button class="fg-jar" data-grade="${d.rar||0}" onclick="workshop(${arr?`'${id}'`:d.cid})">${_fIco(blueprintIconId(d),104)}<b>${d.name}</b></button>`}).join('')}</div>`:'<p class="fg-empty big">'+_fIco('bp_mystery',150)+'No blueprints yet. Bosses always drop one, elite stages often do, and Fate Cards can hide one.</p>')
 }
 const list=MAT_CATALOG.filter(m=>stockCat5==='all'||m.cat===stockCat5),sel=list[focus5]||list[0],ri=REFINED_RECIPES.findIndex(r=>r.outId===sel.id)
 return bar+`<div class="fg-pair fg-larder"><div class="fg-scroll fg-rack" data-keep="stock">${list.map((m,i)=>`<button class="fg-jar ${m===sel?'chosen':''} ${getMat(m.id)?'':'none'}" data-grade="${m.rar||0}" onclick="focus5=${i};renderSmith()">${_fIco(m.id,76,m.glyph)}<b>${m.name}</b><em>${getMat(m.id)}</em></button>`).join('')}</div>
  <section class="fg-panel fg-label">${fgInfo('material')}<div class="fg-bigicon">${_fIco(sel.id,150,sel.glyph)}</div><h2>${sel.name}</h2><p class="fg-count">${getMat(sel.id)} in stock</p><p>${sel.desc}</p><p class="fg-where"><b>Where to find it</b>${sel.source}</p><div class="fg-cta">${ri>=0?fgBtn('Open its recipe',`fgRefine(${ri})`,'brass'):sel.cat==='totem'?fgBtn('Go to the anvil','upgradeBench()','brass'):''}</div></section></div>`
}

/* ---------- Frame ---------- */
function fgSearch(el){const p=el.selectionStart;filterSmith(filter5,el.value,only5);const n=$('find5');n.focus();n.setSelectionRange(p,p)}

function renderSmith(){
 const view=[shop5,craftMode5,shop5===2?refineTab5:0,shop5===3?stockCat5:0].join(),pick=[rec5,op5,arrowSel5,refSel5,focus5].join('/')
 const open=page==='smith'&&!!M.querySelector('.forge'),same=open&&renderSmith.view===view,samePick=same&&renderSmith.pick===pick
 const kept={};if(same)M.querySelectorAll('[data-keep]').forEach(e=>{if(e.dataset.keep!=='bench'||samePick)kept[e.dataset.keep]=e.scrollTop})
 page='smith'
 const room=shop5===0?fgAnvil():shop5===1?fgCraftShelf()+(craftMode5?fgArrows():fgBook()):shop5===2?fgRefineRoom():fgStock()
 const move=!open||renderSmith.tab!==shop5?'enter':!same?'swap':samePick||fgTurn?'':'pick'
 show8(`<div class="forge"><div class="fg-fire" aria-hidden="true">${seq(9).map(i=>`<i style="--i:${i}"></i>`).join('')}</div>
  <header class="fg-head"><div class="fg-name"><h1>The Forge</h1><small>Level ${S.forge} workshop, ${S.sp||0} skill points</small></div>
   <nav class="fg-tabs">${[['Anvil','upgradeBench()','ui_durability_anvil'],['Recipes','workshop()','bp_gear_scroll'],['Refine & brew','refineRoom()','prof_alchemy'],['Stockroom','stockroom()','ui_chest']].map(([l,f,ic],j)=>`<button class="fg-tab ${shop5===j?'on':''}" onclick="${f}">${_fIco(ic,36)}<b>${l}</b></button>`).join('')}</nav>
   <div class="fg-purse">${wallet(2)}<button class="fg-bag" onclick="inventory(0)" title="Open your Bag"><span>${_fIco('ui_bag',48)}</span><b>Bag</b></button><button class="fg-x" onclick="home()" aria-label="Close">×</button></div></header>
  <main class="fg-room room${shop5} ${move}">${room}</main>${open&&fgGuide.key?fgGuideHtml(fgGuide.key,true):''}</div>`)
 if(!open)fgGuide.key=''
 if($('find5'))$('find5').value=query5
 M.querySelectorAll('[data-keep]').forEach(e=>{if(kept[e.dataset.keep])e.scrollTop=kept[e.dataset.keep]})
 if(fgTurn){const b=M.querySelector('.fg-book'),done=()=>{b.querySelectorAll('.bk-leaf,.bk-cover').forEach(e=>e.remove());b.classList.remove('turning')};b?.querySelector('.bk-leaf')?.addEventListener('animationend',e=>{if(e.target.classList.contains('bk-leaf'))done()});setTimeout(()=>b&&done(),900);chime('page')}
 if(!open||renderSmith.tab!==shop5)M.querySelector('.chosen')?.scrollIntoView({block:'nearest'})
 fgTurn=0;fgLeafDir=0;renderSmith.view=view;renderSmith.pick=[rec5,op5,arrowSel5,refSel5,focus5].join('/');renderSmith.tab=shop5
}

// the stats an enhancement changes, as they are (step 0) or one rank up (step 1)
const FG_STAT_NAMES={atk:'Attack',def:'Defense',hp:'Health',agi:'Agility',sta:'Stamina',cc:'Crit chance',cd:'Crit damage'}
// A piece is described by what it gives you, never by one abstract number
const GEAR_ABBR={atk:'ATK',def:'DEF',hp:'HP',agi:'AGI',sta:'STA',cc:'CRIT',cd:'CDMG'}
const gearKey=x=>Object.keys(enhanceStats(x))[0]||'atk'
const gearPct=k=>k==='cc'||k==='cd'?'%':''
const gearRows=x=>{const b=itemBonuses(x);return Object.keys(FG_STAT_NAMES).filter(k=>b[k]).map(k=>[FG_STAT_NAMES[k],b[k]+gearPct(k)])}
const gearText=x=>gearRows(x).map(r=>r.join(' ')).join(' · ')
const gearBadge=x=>GEAR_ABBR[gearKey(x)]+' '+itemBonuses(x)[gearKey(x)]
// Two pieces side by side, listing every stat either of them has
function gearCompare(x,y){
 const a=itemBonuses(x),b=itemBonuses(y),keys=Object.keys(FG_STAT_NAMES).filter(k=>a[k]||b[k]),d=k=>b[k]-a[k]
 return {now:keys.map(k=>fgStat(FG_STAT_NAMES[k],a[k]+gearPct(k))).join(''),next:keys.map(k=>fgStat(FG_STAT_NAMES[k],b[k]+gearPct(k),d(k)?(d(k)>0?'+':'−')+Math.abs(d(k)):undefined)).join('')}
}
// change says what the work adds, for example {u:x.u+1} or {ench:1}
function fgGainList(x,change){
 const next={...x,...change}
 if(!x.slot){next.power=x.power+((next.u||0)-(x.u||0))*3+((next.gem||0)-(x.gem||0))*4+(next.ench&&!x.ench?5:0)}
 const a=itemBonuses(x),b=itemBonuses(next)
 return Object.keys(FG_STAT_NAMES).filter(k=>a[k]!==b[k]).map(k=>({name:FG_STAT_NAMES[k],now:a[k],next:b[k],pct:k==='cc'||k==='cd'?'%':''}))
}
const fgGainStats=(x,change,after)=>fgGainList(x,change).map(r=>fgStat(r.name,(after?r.next:r.now)+r.pct,after?'+'+(r.next-r.now)+r.pct:undefined)).join('')

/* ---------- Making things ---------- */
const fgMotion=()=>!!S.fx&&!matchMedia('(prefers-reduced-motion:reduce)').matches

function fgCraft(cid){
 if(!canCraftGear(cid).ok)return craftGear(cid)
 const x=item(cid),rec=getGearRecipe(cid)
 forgeFx({kind:rec.prof,hot:1,piece:rec.prof==='metallurgy'?x.id:'',out:fgArt(x.id,188),name:x.name,line:titleOf(x)+' '+(x.slot?slots()[x.slot].toLowerCase():'weapon')+', '+gearText(x),col:x.rar?colors[x.rar]:'#f0dcb4',run:()=>craftGear(cid)})
}
function fgArrow(i){
 const r=ARROW_RECIPES[i],a=ARROW_BY_ID[r.outId];if(!canCraftArrows(i).ok)return craftArrows(i)
 forgeFx({kind:'rack',out:_fIco(a.id,180),name:a.name,line:r.qty+' more for your quiver',col:a.col,speed:1.35,run:()=>craftArrows(i)})
}
function fgMake(what,i){
 const c=fgRecipes()[i];if(!c)return
 const run=what==='refine'?()=>craftRefined(i):what==='totem'?()=>craftTotem(i):()=>brewConsumable(i)
 if(fgProfLv(c.prof)<c.rank||!hasMats({...c.r.inputs,gold:c.r.gold}))return run()
 forgeFx({kind:c.prof,out:fgArt(c.r.outId,172),name:(c.m?.name||c.r.outId)+(c.r.qty>1?' ×'+c.r.qty:''),line:'You now have '+(c.have+c.r.qty),col:c.m?.col||'#ffe2a0',speed:what==='totem'?1:1.5,run})
}
function fgRepair(uid){
 const x=item(uid),rc=getRepairCost(uid);if(!rc||!rc.needed||!hasMats({...rc.inputs,gold:rc.gold}))return repairItem(uid)
 forgeFx({kind:'metallurgy',ing:'.fg-repair [data-ing]',piece:x.id,broke:x.isBroken,out:fgArt(x.id,180),name:x.name,line:x.isBroken?'Whole again':'Good as new',col:'#8df0a6',speed:1.4,run:()=>repairItem(uid)})
}
function fgRepairAll(){
 const worn=S.inv.filter(i=>{const x=item(i.uid);return x&&x.dur<x.maxDur}),x=worn[0]&&item(worn[0].uid);if(!x)return repairAllGear()
 const sum={gold:0};for(const w of worn){const rc=getRepairCost(w.uid);if(rc?.needed){sum.gold+=rc.gold;for(const k in rc.inputs)sum[k]=(sum[k]||0)+rc.inputs[k]}}
 if(!hasMats(sum))return repairAllGear()
 forgeFx({kind:'metallurgy',ing:'.fg-repair [data-ing]',piece:x.id,broke:x.isBroken,out:_fIco('ui_durability_anvil',172),name:worn.length+(worn.length>1?' pieces':' piece')+' repaired',line:'Good as new',col:'#8df0a6',speed:1.3,run:repairAllGear})
}
function fgImprint(uid,key){
 const x=item(uid),a=AWAKEN_SKILLS[key];if(x.u<4||getMat(a.totemId)<1||S.g<80+x.u*20)return imprintTotem(uid,key)
 forgeFx({kind:'arcane',from:[_fIco(a.totemId,80)],piece:x.id,out:fgArt(x.id,188),name:a.name,line:x.name+' has awakened',col:a.col,run:()=>imprintTotem(uid,key)})
}
// used by applyUpgrade3b: the outcome is only known after the work is done
function fgWork(run){
 const uid=rec5,b=item(uid),rank=b.u,ref=b.ref||0,name=b.name,n=S.bag.length
 forgeFx({kind:op5===4||op5===2?'arcane':'metallurgy',piece:b.id,out:fgArt(b.id,188),name,line:'',col:colors[b.rar],speed:op5===0?1.15:1.3,run:()=>{const op=op5,had=JSON.stringify([S.inv,S.g,S.bag]);run();const x=item(uid)
  // enhancing, gems, refining and enchanting are bench work too; nothing for a try that changed nothing
  if(JSON.stringify([S.inv,S.g,S.bag])!==had){forgeHeroXp(op===0?8+rank*2:12);save()}
  if(op===0)return x.u>rank?{line:'Rank +'+x.u+' reached'}:{bad:1,col:'#a7a0a0',line:x.u<rank?'The strike slipped. Back to +'+x.u:'The strike slipped, the rank held'}
  if(op===3)return {line:(refineKind(x)==='reinforce'?'Defense +'+x.ref+', health +'+x.ref*REINFORCE_HP:'Attack +'+(x.ref||0))+((x.ref||0)<ref?', it was +'+ref:'')}
  if(op===5&&S.bag.length>n){const y=item(S.bag[S.bag.length-1]);return {out:fgArt(y.id,188),name:y.name,line:titleOf(y)+', '+gearText(y),col:colors[y.rar]}}
  return {line:op===2?'Gem '+x.gem+' of 3 set':'Enchanted for good'}}})
}

const FX_RUNES=[[[-5,9,-5,-9],[-5,-9,5,-4],[-5,0,5,5]],[[0,9,0,-9],[0,-9,6,-3],[0,-9,-6,-3]],[[-6,9,-6,-9],[6,9,6,-9],[-6,-9,6,0],[6,-9,-6,0]],[[0,-9,6,0],[6,0,0,9],[0,9,-6,0],[-6,0,0,-9]],[[-4,9,-4,-9],[-4,-6,5,0],[5,0,-4,5]],[[-6,-9,6,9],[6,-9,-6,9],[0,-9,0,9]]]
// The show: ingredients fly in, the bench does its work, the result rises. A click finishes it at once.
function forgeFx(o){
 if(forgeFx.busy)return
 const host=document.createElement('div'),K=['metallurgy','alchemy','tailoring','arcane','rack'].includes(o.kind)?o.kind:'metallurgy'
 if(!fgMotion()){const r=o.run();return r}
 forgeFx.busy=true
 const G0=G.getBoundingClientRect(),k=G0.width/VW||1,at=e=>{const b=e.getBoundingClientRect();return [(b.x+b.width/2-G0.x)/k-(VW-1280)/2,(b.y+b.height/2-G0.y)/k]}
 const src=o.from?o.from.map((h,i)=>({h,p:[900,360]})):[...M.querySelectorAll(o.ing||'.forge .fg-well [data-ing],.forge .bk-page [data-ing]')].slice(0,6).map(e=>({h:e.querySelector('.atlas-ico')?.outerHTML||'',p:at(e)}))
 const scene={metallurgy:'anvil_pedestal',alchemy:'alchemy_hearth',rack:'quiver_rack'}[K],[CX,CY]={metallurgy:[672,264],alchemy:[594,428],rack:[582,398]}[K]||[640,345] // the anvil face, the brew in the pot, the mouth of the quiver
 host.id='forgefx';host.className='fx-'+K;host.style.setProperty('--rim',o.col)
 host.innerHTML=`<div class="fx-veil"></div><div class="fx-rays"></div><div class="fx-shake"><div class="fx-bench">${scene?`<img src="images/ui/forge/${scene}.png?v=atlas156" alt="">`:_fIco(K==='arcane'?'ui_awaken_star':'prof_tailoring',324)}</div>
  ${o.piece?`<div class="fx-piece ${o.hot?'hot':''} ${K==='metallurgy'?'':'mid'}" style="left:${CX}px;top:${CY}px">${K==='metallurgy'?fgSeat(o.piece,o.broke?'broken':'',250,150):fgArt(o.piece,144)}</div>`:''}<canvas width="1280" height="720"></canvas>${K==='metallurgy'?`<div class="fx-hammer">${_fIco('prof_forge_mastery',207)}</div>`:''}${src.map(s=>`<div class="fx-ing">${s.h}</div>`).join('')}</div>
  <div class="fx-out"><div class="fx-item">${o.out}</div><h2></h2><p></p></div><div class="fx-flash"></div>`
 G.append(host);G.classList.add('fx-on')
 const $q=s=>host.querySelector(s),cv=$q('canvas'),c=cv.getContext('2d'),ings=[...host.querySelectorAll('.fx-ing')],hammer=$q('.fx-hammer'),piece=$q('.fx-piece'),shake=$q('.fx-shake'),bench=$q('.fx-bench'),flash=$q('.fx-flash'),outEl=$q('.fx-out'),veil=$q('.fx-veil'),rays=$q('.fx-rays')
 const land=.75+src.length*.07,hits=K==='metallurgy'?[land+.28,land+.66,land+1.08]:[],tOut=K==='metallurgy'?land+1.2:land+1.15,tEnd=tOut+1.55,v=o.speed||1
 let t=0,last=0,hit=0,made=false,over=false,P=[],pow=0,jolt=0,bad=false,sung=0
 const spark=(x,y,n,col,f=1)=>{for(let i=0;i<n;i++){const a=-Math.PI*rand(),s=(160+rand()*520)*f;P.push({x,y,vx:cos(a)*s,vy:sin(a)*s,g:900,l:.35+rand()*.55,m:.9,r:1.2+rand()*2.2,col:rand()<.3?'#fff6d0':col,k:'s'})}}
 const mote=(x,y,vx,vy,l,r,col,k='m')=>P.push({x,y,vx,vy,g:0,l,m:l,r,col,k})
 function make(){if(made)return;made=true;const r=o.run()||{};if(typeof r==='object'){if(r.out)$q('.fx-item').innerHTML=r.out;if(r.name)o.name=r.name;if(r.line)o.line=r.line;if(r.col){o.col=r.col;host.style.setProperty('--rim',r.col)}bad=!!r.bad}
  outEl.querySelector('h2').textContent=o.name;outEl.querySelector('p').textContent=o.line||'';host.classList.add('made');host.classList.toggle('bad',bad)
  if(!bad){chime('loot');for(let i=0;i<46;i++){const a=rand()*6.28,s=120+rand()*360;mote(640,300,cos(a)*s,sin(a)*s,.6+rand()*.8,1.5+rand()*3,rand()<.4?'#fff3c8':o.col)}}else{chime('armor_break');for(let i=0;i<16;i++)mote(640+(rand()-.5)*120,310,(rand()-.5)*70,-30-rand()*60,.8+rand()*.7,18+rand()*22,'#6d6560','f')}}
 const keysOff=e=>{e.stopImmediatePropagation();if(['Escape','Enter',' '].includes(e.key)){e.preventDefault();host.onclick()}} // no other screen may open meanwhile
 addEventListener('keydown',keysOff,true)
 function finish(){if(over)return;make();over=true;removeEventListener('keydown',keysOff,true);host.classList.add('gone');G.classList.remove('fx-on');clearTimeout(guardT);setTimeout(()=>{host.remove();forgeFx.busy=false},260)}
 function draw(dt){
  t+=dt*v;veil.style.opacity=Math.min(1,t/.28)
  const E=x=>1-Math.pow(1-clamp(x,0,1),3)
  ings.forEach((e,i)=>{const s=src[i],u=clamp((t-.1-i*.07)/.62,0,1),q=u*u*(3-2*u),x=s.p[0]+(CX-s.p[0])*q,y=s.p[1]+(CY-s.p[1])*q-sin(q*Math.PI)*(110+i*16),z=u<1?1+.35*sin(q*Math.PI)-.55*Math.pow(q,4):0
   e.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) scale(${z}) rotate(${q*(i%2?300:-300)}deg)`
   if(u>0&&u<1&&rand()<.7)mote(x,y,(rand()-.5)*40,(rand()-.5)*40,.45,1+rand()*2,'#ffd98a')
   if(u>=1&&!s.in){s.in=1;pow=Math.min(1,pow+1/src.length);if(K==='alchemy'){for(let j=0;j<16;j++)P.push({x:CX+(rand()-.5)*90,y:CY-2+rand()*8,vx:(rand()-.5)*170,vy:-150-rand()*210,g:820,l:.7,m:.7,r:2+rand()*3,col:'#a8f59a',k:'m'})}else spark(CX,CY,8,'#ffc668',.45);if(sung<3){sung++;sound(420+i*70)}}})
  if(!src.length)pow=1
  if(hammer){const n=hits[hit]??99,d=n-t,lift=t<land-.1?0:1;const back=hit?t-hits[hit-1]:9;let a=30-(d<.13&&d>=0?Math.pow(1-d/.13,2)*68:0);if(back<.16)a=-38+68*Math.pow(back/.16,.7);hammer.style.opacity=lift&&t<tOut?1:0;hammer.style.transform=`rotate(${a}deg)`
   if(t>=n){hit++;if(o.broke)piece.querySelector('.cleft')?.style.setProperty('--g',[.55,.22,0][hit-1]) // each blow drives the halves together
    jolt=1;pow=1;chime('metal');spark(CX,CY-6,hit===3?70:38,'#ffab3d',hit===3?1.15:.9);for(let i=0;i<5;i++)mote(CX+(rand()-.5)*90,CY,(rand()-.5)*60,-40-rand()*50,.7,14+rand()*14,'#55463a','f')}}
  jolt=Math.max(0,jolt-dt*5.5);shake.style.transform=jolt?`translate(${(rand()-.5)*10*jolt}px,${jolt*8}px)`:''
  bench.style.transform=`translate(-50%,-50%) scale(${.86+.14*E(t/.35)}) rotate(${K==='arcane'?t*70*pow:0}deg)`
  if(piece&&o.hot){piece.style.opacity=made?0:pow;piece.style.transform=`scale(${.8+.2*pow+.04*jolt},${.8+.2*pow-.1*jolt})`}else if(piece){piece.style.transform=`scale(${1+.03*jolt},${1-.07*jolt})`;piece.style.filter=`brightness(${1+pow*.5+jolt*.9}) sepia(${pow*.35}) drop-shadow(0 0 ${12+18*pow}px #ff9a3c)`;piece.style.opacity=made?0:1}
  if(K==='alchemy'&&t>.5&&!made){const a=rand()*6.28,r=Math.sqrt(rand());if(rand()<.55)mote(CX+cos(a)*r*66,CY+sin(a)*r*13,(rand()-.5)*14,-26-rand()*60,.6+rand()*.6,2+rand()*5,'#a4f78e','b');if(rand()<.45)mote(CX+(rand()-.5)*100,CY-10,(rand()-.5)*22,-60-rand()*50,1.5,24+rand()*26,'#8fc182','f')}
  if((K==='arcane'||K==='tailoring')&&t>.4&&!made&&rand()<.9){const a=rand()*6.28,r=250+rand()*90;mote(CX+cos(a)*r,CY+sin(a)*r,-cos(a)*r*1.5,-sin(a)*r*1.5,.62,1.5+rand()*2.5,K==='arcane'?'#d3a2ff':'#9dffe0')}
  c.clearRect(0,0,1280,720);c.globalCompositeOperation='lighter'
  if(pow&&!made&&K!=='rack'){const g=c.createRadialGradient(CX,CY,4,CX,CY,130+40*jolt);const h=K==='alchemy'?'140,255,120':K==='arcane'?'190,120,255':K==='tailoring'?'120,255,215':'255,140,40';g.addColorStop(0,`rgba(${h},${.55*pow+.3*jolt})`);g.addColorStop(1,`rgba(${h},0)`);c.fillStyle=g;if(K==='alchemy'){c.save();c.translate(CX,CY);c.scale(.82,.3);c.translate(-CX,-CY);c.fillRect(CX-180,CY-180,360,360);c.restore()}else c.fillRect(CX-180,CY-180,360,360)}
  if((K==='tailoring'||K==='rack')&&t>.45&&!made){const u=E((t-.45)/(tOut-.45));c.lineWidth=2.4;c.lineCap='round';for(let j=0;j<3;j++){c.beginPath();for(let i=0;i<=70*u;i++){const q=i/70,a=q*13+j*2.09+t*2.2,r=(1-q)*(K==='rack'?150:215)+(K==='rack'?26:34);c[i?'lineTo':'moveTo'](CX+cos(a)*r,CY+sin(a)*r*.62)}c.strokeStyle=['#ffe2a0cc','#8fffd9b0','#ffb86bb0'][j];c.stroke()}}
  if(K==='arcane'&&!made){ // a rune circle closes in: a fine band, twelve runes, and three comets racing round it
   const q=E((t-.3)/(tOut-.3)),R=236-46*q;c.save();c.translate(CX,CY);c.lineCap='round';c.shadowColor='#b070ff';c.shadowBlur=9
   c.globalAlpha=.55*pow;c.strokeStyle='#cfa2ff';c.lineWidth=1.2;for(const r of [R-19,R+19]){c.beginPath();c.arc(0,0,r,0,6.29);c.stroke()}
   c.globalAlpha=pow;c.lineWidth=2.2
   for(let j=0;j<12;j++){const lit=clamp(q*15-j,0,1),a=j/12*6.283+t*.35;c.save();c.rotate(a);c.translate(0,-R);c.strokeStyle=`rgba(${215+40*lit},${165+70*lit},255,${.35+.65*lit})`;c.beginPath();for(const [x0,y0,x1,y1] of FX_RUNES[j%6]){c.moveTo(x0,y0);c.lineTo(x1,y1)}c.stroke();c.restore()}
   for(let j=0;j<3;j++){const r=R+42+j*15,s=(j%2?-1:1),a=s*t*(2.6-j*.5)+j*2.1;for(let i=0;i<14;i++){c.globalAlpha=pow*Math.pow(1-i/14,2)*.9;c.strokeStyle=i<2?'#fff':'#c78bff';c.lineWidth=3.2*(1-i/16);c.beginPath();c.arc(0,0,r,a-s*i*.075,a-s*(i+1)*.075,s>0);c.stroke()}}
   c.restore();c.globalAlpha=1}
  P=P.filter(p=>(p.l-=dt)>0);for(const p of P){p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const a=clamp(p.l/p.m,0,1);c.globalAlpha=a
   if(p.k==='f'){c.globalCompositeOperation='source-over';c.globalAlpha=a*.3;const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*(1.6-a*.6));g.addColorStop(0,p.col);g.addColorStop(1,p.col+'00');c.fillStyle=g;c.fillRect(p.x-p.r*2,p.y-p.r*2,p.r*4,p.r*4);c.globalCompositeOperation='lighter'}
   else if(p.k==='s'){c.strokeStyle=p.col;c.lineWidth=p.r;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.035,p.y-p.vy*.035);c.stroke()}
   else if(p.k==='b'){c.strokeStyle=p.col;c.lineWidth=1.6;c.beginPath();c.arc(p.x,p.y,p.r,0,6.29);c.globalAlpha=a*.7;c.stroke();const g=c.createRadialGradient(p.x-p.r*.3,p.y-p.r*.35,0,p.x,p.y,p.r);g.addColorStop(0,'#ffffffb0');g.addColorStop(.3,p.col+'40');g.addColorStop(.8,p.col+'14');g.addColorStop(1,p.col+'70');c.fillStyle=g;c.fill()}
   else{c.fillStyle=p.col;c.beginPath();c.arc(p.x,p.y,p.r*a+.4,0,6.29);c.fill()}}
  c.globalAlpha=1
  if(t>=tOut&&!made)make()
  const w=t-tOut;flash.style.opacity=w>0&&w<.34&&!bad?.85*(1-w/.34):0
  if(made){const u=clamp(w/.42,0,1),z=u<1?1+2.2*Math.pow(u-1,3)+1.2*Math.pow(u-1,2):1;outEl.style.opacity=u;outEl.style.transform=`translate(${(CX-640)*(1-u)}px,${(CY-304)*(1-u)}px) scale(${.35+.65*z})`;bench.style.opacity=1-.84*u;rays.style.opacity=bad?0:u*.9;rays.style.transform=`translate(-50%,-50%) rotate(${t*16}deg)`;if(hammer)hammer.style.opacity=0}
  if(t>=tEnd)finish()
 }
 const loop=n=>{if(over)return;const dt=last?Math.min(.05,(n-last)/1000):.016;last=n;draw(dt);requestAnimationFrame(loop)}
 // a hidden window stops the frames: the work still gets done
 const guardT=setTimeout(finish,(tEnd/v+1.5)*1000)
 host.onclick=()=>{if(!made){t=Math.max(t,tOut);make()}else finish()}
 forgeFx.draw=draw;requestAnimationFrame(loop)
}
