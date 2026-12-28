// Bramblebound 0.9 - Forge & Workshop: the "i" guides. Each one shows a real before and after, using the player's own gear and numbers.

const _gCell=(id,grade=0,badge='',size=62)=>fgCell(id,grade,size,badge)
const _gStep=(icon,title,text)=>`<div class="gd-step"><span class="gd-pic">${icon}</span><p><b>${title}</b><span>${text}</span></p></div>`
const _gSide=(label,pic,lines,cls='')=>fgFace(label,pic,lines.map(([l,v])=>fgStat(l,v)).join(''),cls==='good'?'after':cls)
const _gFlow=(a,mid,b)=>`<div class="gd-demo">${fgShift(a,mid,b,'big')}</div>`
const _gArrow='<svg class="gd-arrow" viewBox="0 0 60 34" aria-hidden="true"><path d="M2 12h32V2l24 15-24 15V22H2Z"/></svg>'
const _matName=k=>MAT_BY_ID[k]?.name||k

// a piece to explain things with: the one on the anvil, else any the player owns
function _gPiece(){const uid=S.bag.includes(rec5)?rec5:S.bag[0];return uid>=0?item(uid):item(0)}

const FG_GUIDES={
 gear(){const x=_gPiece(),r=x.u||3
  return {icon:'ui_chest',title:'Your gear',lead:'Every piece you own. Click one to put it on the anvil and work on it.',
   demo:`<div class="gd-demo gd-tile"><span class="fg-tile big" data-grade="${x.rar}">${_fIco(x.id,112)}${fgPlus(r)}<u>✓</u><small>${gearBadge(x)}</small><s><i style="width:70%"></i></s></span>
    <div class="gd-key"><p>${fgPlus(r)}<span><b>Rank</b>How often it was enhanced. The colour changes at +4, +8 and +12.</span></p><p><u>✓</u><span><b>In use</b>You are wearing this piece.</span></p><p><em>${gearBadge(x)}</em><span><b>Main stat</b>What the piece gives you. The plate lists the rest.</span></p><p><s><i style="width:70%"></i></s><span><b>Wear</b>Shown when a piece needs repair.</span></p></div></div>`,
   steps:[[_fIco('ui_profile',46),'Find a piece fast','Use the tabs or type a name in the search box.'],[_fIco('ui_map',46),'Turn the page','Scroll the mouse wheel over the shelf, or use the arrows below it.'],[_fIco('ui_durability_anvil',46),'Repair all','Appears below the shelf when something is worn.']]}},
 stage(){const x=_gPiece(),cap=maxEnhanceRankForMastery(S.forgeMastery||0),sk=gearKey(x),full=itemBonuses(item(x.i))[sk],worn=itemBonuses({...item(x.i),isWorn:true,isBroken:false})[sk]
  return {icon:'ui_durability_anvil',title:'The anvil',lead:'The piece you picked lies here. The plate below shows its rank and its wear.',
   demo:_gFlow(_gSide('Good condition',_gCell(x.id,x.rar),[[FG_STAT_NAMES[sk],full]]),_gArrow,_gSide('Worn, 25% or less',`<span class="gd-worn">${_gCell(x.id,x.rar)}</span>`,[[FG_STAT_NAMES[sk],worn]],'bad'))+`<div class="gd-ranks">${fgRanks(5,8)}<small>Example: rank 5 reached, rank 6 is next, ranks above 8 need more mastery</small></div>`,
   steps:[[`<span class="gd-ingot">${fgRanks(1,12)}</span>`,'Twelve ranks','Each success heats one bar. Your limit now is +'+cap+'.'],[_fIco('ui_awaken_star',46),'Seals at 4, 8 and 12','An awakened piece grows stronger at each seal.'],[_fIco('ui_broken_crack',46),'At 0 it breaks','A broken piece cannot be worn until you repair it here.']]}},
 tool0(){const x=_gPiece(),u=Math.min(11,x.u),g=fgGainList({...x,u},{u:u+1}),ch=r=>chance({u:r}),now=ch(u)
  return {icon:'prof_forge_mastery',title:'Enhance',lead:'Hammer a piece to raise its rank. Every rank raises the piece\'s own stats for good.',
   demo:_gFlow(_gSide('Now',_gCell(x.id,x.rar,fgPlus(u)),g.map(r=>[r.name,r.now+r.pct])),fgGauge(now)+'<small>your chance</small>',_gSide('After',_gCell(x.id,x.rar,fgPlus(u+1)),g.map(r=>[r.name,r.next+r.pct,1]),'good'))
    +`<div class="gd-odds">${seq(12).map(r=>`<span class="${r===u?'now':''} ${r<5||r===8?'safe':'risk'}"><i style="--h:${ch(r)}"></i><b>+${r+1}</b><small>${ch(r)}%</small></span>`).join('')}</div><p class="gd-cap"><i class="safe"></i>A miss keeps the rank<i class="risk"></i>A miss drops one rank</p>`,
   steps:[[_fIco('whetstone',46),'Stones','Whetstones up to +4, Sunstones up to +8, Astral Cores up to +12.'],[_fIco('ward_scroll',46),'Ward Scroll','Keeps the rank when a risky strike misses. Without one it costs 3 gems.'],[_fIco('ui_forge',46),'Better odds','Each Forge level adds 4%, each Forging Mastery adds 3% and two more ranks.']]}},
 tool1(){const x=_gPiece(),a=AWAKEN_SKILLS[x.awaken]||AWAKEN_SKILLS.ember
  return {icon:'ui_awaken_star',title:'Awaken',lead:'Press a totem into a piece of +4 or more. It gains a trait that grows with its rank.',
   demo:`<div class="gd-demo gd-three"><div class="gd-totem">${_fIco(a.totemId,104)}<b style="color:${a.col}">${a.name}</b></div>${_gArrow}<div class="gd-grow">${[['minor',4],['major',8],['master',12]].map(([k,r])=>`<p>${_gCell(x.id,x.rar,fgPlus(r),46)}<span>${a[k].desc}</span></p>`).join('')}</div></div>`,
   steps:[[_fIco('totem_gale',46),'Six totems','Each gives a different trait. Hover one to read it.'],[_fIco('prof_arcane',46),'Carving totems','You carve them under Refine & brew, on the Totems tab.'],[_fIco('ui_gold_coin',46),'Change your mind','A new totem replaces the old trait and costs gold again.']]}},
 tool2(){const x=_gPiece(),n=Math.min(2,x.gem||0),g=fgGainList({...x,gem:n},{gem:n+1})
  return {icon:'gem_sapphire',title:'Gem sockets',lead:'Every piece has three sockets. Each gem raises the piece\'s own stats: attack on a weapon, defense, health or agility on the rest.',
   demo:_gFlow(_gSide('Empty socket',fgSocket('open'),g.map(r=>[r.name,r.now+r.pct])),_gArrow,_gSide('With a gem',fgSocket('lit'),g.map(r=>[r.name,r.next+r.pct,1]),'good')),
   steps:[[_fIco('ui_gems',46),'5 gems each','All three together are worth nine enhancement ranks.'],[_fIco('ui_map',46),'Locked at first','Sockets open later in your journey on the World Map.'],[_fIco('gem_sapphire',46),'Set for good','A gem stays in its piece, so choose gear you will keep.']]}},
 tool3(){let x=_gPiece();if(!refineKind(x))x=S.bag.map(u=>item(u)).find(refineKind)||item(0)
  const r=x.ref||0,arm=refineKind(x)==='reinforce',b=x.power-r,cost=refineCost(x),[mat,n]=Object.entries(cost)[0],hi=REFINE_MAX
  const line=v=>arm?[['Defense','+'+v],['Health','+'+v*REINFORCE_HP]]:[['Attack',b+v]]
  return {icon:'whetstone',title:arm?'Reinforce':'Refine',lead:arm?`Strengthen armor for extra defense and health, from +1 to +${hi}. Weapons are sharpened instead.`:`Sharpen or tune a weapon for a random bonus from +1 to +${hi}. Armor is reinforced instead.`,
   demo:_gFlow(_gSide('Lowest roll',_gCell(x.id,x.rar,fgPlus(1,'edge')),line(1)),'<b class="gd-or">or</b>',_gSide('Best roll',_gCell(x.id,x.rar,fgPlus(hi,'edge')),line(hi),'good')),
   steps:[[_fIco(mat,46),'What it takes',arm?'Metal for plate, cord or silk for cloth.':'Sun-Forged Bars for Epic and up, Tempered Alloy for the rest.'],[_fIco('ui_gems',46),'Gems: '+cost.gems,'The price rises with rarity and with every second rank.'],[_fIco('ui_broken_crack',46),r?`Yours is +${r}`:'Each roll is new',r>=hi?'That is the best there is.':r?`The chance to beat it is ${Math.round((hi-r)/hi*100)}%. A lower roll replaces it too.`:`Every number from 1 to ${hi} is equally likely.`]]}},
 tool4(){const x=_gPiece(),g=fgGainList({...x,ench:0},{ench:1})
  return {icon:'runic_dust',title:'Enchant',lead:'A one-time blessing. It works on every piece and never wears off.',
   demo:_gFlow(_gSide('Before',_gCell(x.id,x.rar),g.map(r=>[r.name,r.now+r.pct])),_gArrow,_gSide('Enchanted',_gCell(x.id,x.rar,fgPlus(0,'star')),g.map(r=>[r.name,r.next+r.pct,1]),'good')),
   steps:[[_fIco('ui_gems',46),'10 gems','Paid once for each piece.'],[_fIco('wpn_g3_sun_axe',46),'Weapons gain more','Weapons also get 8% critical damage.'],[_fIco('ui_awaken_star',46),'Choose with care','The blessing cannot move to another piece.']]}},
 tool5(){let x=_gPiece(),n=findNextTierCatalog(x);if(!n){x=item(ITEM_CATALOG.find(c=>c.slot===x.slot&&c.subType===x.subType&&findNextTierCatalog(item(c.cid)))?.cid??0);n=findNextTierCatalog(x)}const y=n&&item(n.cid)
  return {icon:'astral_prism',title:'Evolve',lead:'Forge the next tier of the same kind of gear. You keep the old piece as well.',
   demo:y?_gFlow(_gSide(titleOf(x),_gCell(x.id,x.rar),gearRows(x)),_gArrow,_gSide(titleOf(y),_gCell(y.id,y.rar),gearRows(y).map(r=>[...r,1]),'good')):'',
   steps:[[_fIco('ironwood_ore',46),'20 Ironwood Ore','Lanterns, dismantling and mines give it.'],[_fIco('boss_shard',46),'3 Boss Shards','Only the guardians of each land drop them.'],[_fIco('prof_forge_mastery',46),'A fresh start','The new piece begins at +0, without gems or totem.']]}},
 recipes(){const l=ITEM_CATALOG.filter(c=>c.slot===0).map(c=>item(c.cid)),x=l.find(c=>c.rar===1)||l[0]
  const card=(cls,note)=>`<span class="fg-card ${cls}" data-grade="${x.rar}"><span class="cd-art">${_fIco(x.id,96)}</span>${cls==='locked'?FG_LOCK:''}<b>${x.name}</b><small>${note}</small></span>`
  return {icon:'bp_gear_scroll',title:'Recipes',lead:'Every blueprint in the game. Click one to open it in the book.',
   demo:`<div class="gd-demo gd-cards">${card('locked','No blueprint')}${_gArrow}${card('','Blueprint found')}${_gArrow}${card('ready','Ready to craft')}</div>`,
   steps:[[_fIco('bp_mystery',46),'Find blueprints','Bosses always drop one, elite stages often do.'],[_fIco('ui_chest',46),'Owned','Shows only recipes you have the blueprint for.'],[_fIco('ui_forge',46),'Ready','Shows only what you can craft right now.']]}},
 book(){const x=item(rec5>=0&&rec5<COMP_OFFSET?rec5:0),rec=getGearRecipe(x.cid),k=Object.keys(rec.inputs)[0],n=rec.inputs[k]
  return {icon:'ui_skills',title:'The recipe book',lead:'The left page shows the piece, the right page what it takes to make it.',
   demo:_gFlow(_gSide('Not enough yet',`<span class="fg-well lack">${_gCell(k,MAT_BY_ID[k].rar)}</span>`,[[_matName(k),Math.max(0,n-1)+' / '+n]],'bad'),_gArrow,_gSide('Ready',_gCell(k,MAT_BY_ID[k].rar),[[_matName(k),n+' / '+n,1]],'good')),
   steps:[[_fIco(k,46),'Missing something?','Click an ingredient to see where it comes from.'],[_fIco('prof_'+rec.prof,46),'Craft skill','Higher tiers need a higher rank in the matching craft.'],[_fIco('ui_profile',46),'Is it better?','The left page compares its main stat with the piece you wear.']]}},
 arrows(){return {icon:'arrow_bodkin',title:'Arrows',lead:'Bows shoot the arrows in your quiver. Every kind hits in its own way.',
   demo:`<div class="gd-demo gd-arrows">${ARROW_CATALOG.map(a=>`<div>${_fIco(a.id,72)}<b style="color:${a.col}">${a.short}</b>${fgTraits(a)}</div>`).join('')}</div>`,
   steps:[[_fIco('heartwood',46),'Fletch a bundle','One craft makes 6 to 12 arrows.'],[_fIco('arrow_ember',46),'Put in quiver','Chooses which arrows your bow uses.'],[_fIco('arrow_twig',46),'Never empty','Without arrows you fall back on crude twigs at half damage.']]}},
 guild(){return {icon:'prof_metallurgy',title:'The four crafts',lead:'Each craft makes different things. A higher rank opens a higher tier of gear.',
   demo:`<div class="gd-demo gd-crafts">${[['metallurgy','Heavy weapons, shields, helmets, heavy armor'],['tailoring','Bows, quivers, cloaks, light armor'],['alchemy','Brews, extracts and two kinds of arrows'],['arcane','Wands, staffs, masks, jewellery, robes']].map(([k,t])=>`<span>${_fIco('prof_'+k,74)}<b style="color:${fgProf(k).col}">${fgProf(k).name}</b><small>${t}</small></span>`).join('')}</div><div class="gd-tiers">${ITEM_TIERS.slice(0,5).map((t,i)=>`<span style="--c:${colors[i]}"><b>Rank ${i+1}</b>${t.name}</span>`).join('')}</div>`,
   steps:[[_fIco('ui_sp_star',46),'Learn a craft','The first rank costs 2 skill points.'],[_fIco('ui_forge',46),'Craft to earn XP','A full ring raises the rank by itself.'],[_fIco('ui_stamina',46),'Train early','Once the ring is half full, skill points finish the rank.']]}},
 make0(){return _gMake('Refine','Turn raw finds into refined parts. Higher recipes are made of these.',REFINED_RECIPES[0],'metallurgy')},
 make1(){return _gMake('Totems','Carve a totem here, then press it into gear on the anvil.',TOTEM_RECIPES[0],'arcane')},
 make2(){return _gMake('Brew','Brew potions for your belt. You drink them in battle.',BREW_RECIPES[0],'alchemy')},
 table(){const c=fgRecipes()[refSel5]||fgRecipes()[0],k=Object.keys(c.r.inputs)[0]
  return {icon:'prof_'+c.prof,title:'The work table',lead:'Ingredients on the left flow into the bench and come out as the piece on the right.',
   demo:`<div class="gd-demo gd-wires"><div>${_gCell(k,MAT_BY_ID[k].rar)}<svg viewBox="0 0 120 20" aria-hidden="true"><path class="live" d="M4 10H116"/></svg><p><b class="up">Bright line</b>You have enough of it.</p></div><div><span class="fg-well lack">${_gCell(k,MAT_BY_ID[k].rar)}</span><svg viewBox="0 0 120 20" aria-hidden="true"><path d="M4 10H116"/></svg><p><b>Dotted line</b>Some of it is missing.</p></div></div>`,
   steps:[[_fIco(k,46),'Click an ingredient','It takes you to its recipe or shows where to find it.'],[_fIco('prof_'+c.prof,46),'Craft rank','The text under the result says which rank it needs.'],[_fIco('ui_gold_coin',46),'One button','The orange button makes one batch and shows its price.']]}},
 stock(){const a=MAT_BY_ID.ironwood_ore,b=MAT_BY_ID.tempered_alloy
  return {icon:'ui_chest',title:'Stockroom',lead:'Everything you have gathered. The number on a jar is how many you own.',
   demo:_gFlow(_gSide('Raw',_gCell(a.id,a.rar),[[a.name,'3']]),_gArrow,_gSide('Refined',_gCell(b.id,b.rar),[[b.name,'2',1]],'good')),
   steps:[[_fIco('heartwood',46),'Raw and forest finds','Break logs, lanterns and mushrooms in battle.'],[_fIco('wasp_stinger',46),'Monster parts','Every creature drops its own kind.'],[_fIco('ui_market',46),'Grey pictures','You do not own any of that one yet.']]}},
 material(){const m=MAT_BY_ID.whetstone
  return {icon:'ui_quests',title:'About this material',lead:'Pick any jar to read what it is for and where to find more of it.',
   demo:`<div class="gd-demo gd-about">${_gCell(m.id,m.rar)}<p><b>${m.name}</b>${m.desc}</p><p><b>Where to find it</b>${m.source}</p></div>`,
   steps:[[_fIco('tempered_alloy',46),'Refined parts','A button opens the recipe that makes them.'],[_fIco('totem_aegis',46),'Totems','A button takes you to the anvil to use them.'],[_fIco('ui_ore',46),'Short on ore?','Dismantle spare gear in your Bag.']]}}
}
function _gMake(title,lead,r,prof){
 const inn=Object.entries(r.inputs),o=MAT_BY_ID[r.outId]||CONS_BY_ID[r.outId]
 return {icon:'prof_'+prof,title,lead,
  demo:`<div class="gd-demo gd-sum">${inn.map(([k,n])=>`<span>${_gCell(k,MAT_BY_ID[k].rar)}<b>${n} ${_matName(k)}</b></span>`).join('<i>+</i>')}${_gArrow}<span class="out">${_gCell(r.outId,o.rar??1,'',62)}<b>${r.qty} ${o.name}</b></span></div>`,
  steps:[[_fIco('ui_chest',46),'Pick a recipe','Green text means you can make it right now.'],[_fIco('prof_'+prof,46),'Needs a craft rank','Click a craft at the top to learn and train it.'],[_fIco('ui_stamina',46),'Earns XP','Everything you make trains the craft behind it.']]}
}

function fgGuideHtml(key,still=false){
 if(key==='crafts')return fgCraftsHtml(still)
 const g=FG_GUIDES[key]();
 return `<div class="fg-guide ${still?'still':''}" onclick="if(event.target===this)fgGuideClose()"><section class="gd-box" role="dialog" aria-modal="true" aria-label="${g.title}"><button class="fg-x gd-x" onclick="fgGuideClose()" aria-label="Close">×</button>
  <header><span class="gd-head">${_fIco(g.icon,70)}</span><div><h2>${g.title}</h2><p>${g.lead}</p></div></header>${g.demo}<div class="gd-steps">${g.steps.map(s=>_gStep(...s)).join('')}</div></section></div>`
}
function fgGuide(key){
 if(!FG_GUIDES[key]&&key!=='crafts'||forgeFx.busy)return
 fgGuideClose();fgGuide.key=key
 M.querySelector('.forge').insertAdjacentHTML('beforeend',fgGuideHtml(key))
 fgGuideFit();addEventListener('keydown',fgGuideKeys,true);chime('page')
 M.querySelector('.gd-x').focus({preventScroll:true})
}
fgGuide.key=''
// Justified text only looks even when its lines are nearly the same length. Each text gets the narrowest box that keeps its number of
// lines, and a text whose lines still differ too much is simply set left.
function fgGuideFit(){M.querySelectorAll('.gd-step p>span').forEach(e=>{
 const k=e.getBoundingClientRect().width/e.offsetWidth||1,r=document.createRange();r.selectNodeContents(e)
 const lines=()=>{const m=new Map();for(const b of r.getClientRects()){const y=Math.round(b.top/k/6);m.set(y,(m.get(y)||0)+b.width/k)}return [...m.values()]}
 e.style.textAlign='left';const l=lines(),full=l.slice(0,-1),w=Math.ceil(Math.max(...l))+2
 if(full.length&&Math.min(...full)>w*.87){e.style.width=w+'px';e.style.textAlign='justify'}
})}
function fgGuideKeys(e){ // while a guide is open the keyboard belongs to it
 if(!M.querySelector('.fg-guide')){removeEventListener('keydown',fgGuideKeys,true);return}
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();fgGuideClose()}
}
function fgGuideClose(){fgGuide.key='';removeEventListener('keydown',fgGuideKeys,true);M.querySelector('.fg-guide')?.remove()}
