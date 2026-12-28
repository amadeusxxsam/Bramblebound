// Bramblebound 0.9 - Three stars for every stage on the map, and the crossroads after elites and bosses.

/* ---------- Stars ---------- */
// The first star is the victory. The other two are goals that belong to the stage and never change. They can be earned in different battles.
// S.goals[stage] = bits: 1 won, 2 first goal, 4 second goal. S.stars[stage] = how many of them (1 to 3).
const GOALS={
 quick:{icon:'ui_energy',say:n=>`Win within ${n} turns`,ok:n=>B.turns<=n},
 health:{icon:'cons_heal_s',say:()=>'End with half your health',ok:()=>B.units[0].hp>=B.units[0].max*.5},
 dry:{icon:'cons_antidote',say:()=>'Drink no potion',ok:()=>!Object.keys(B.units[0].drunk||{}).length},
 sharp:{icon:'ui_quests',say:()=>'Hit with 3 of 4 shots',ok:()=>B.fired>0&&B.hits/B.fired>=.75},
 far:{icon:'cons_eagle',say:n=>`Hit from ${n} steps away`,ok:n=>(B.farHit||0)>=n*10},
 still:{icon:'cons_stone',say:()=>'Win without walking',ok:()=>!B.walked},
 calm:{icon:'ui_awaken_star',say:()=>'Escape or break every big attack',ok:()=>!B.bigHit}
}
// Turns allowed: more against two foes, most against a boss
function goalsOf(s){
 const sub=s%13,boss=sub===12,pair=!boss&&stagePair(s),R=((s*7919+13)>>>0)%997
 if(boss)return [['quick',10],['calm',0]]
 const first=R%3===0?['health',0]:['quick',pair?9:6],pool=[['dry',0],['sharp',0],['far',80+Math.min(40,Math.floor(s/13)*10)],['still',0]]
 return [first,pool[(R>>2)%pool.length]]
}
const stagePair=s=>([...BIOME1_STAGES,...BIOME2_STAGES,...BIOME3_STAGES,...BIOME4_STAGES][s]||(s%13===5||s%13===9?[0,0]:[0])).length>1
const goalBits=s=>S.goals?.[s]||0,goalCount=n=>(n&1)+(n>>1&1)+(n>>2&1)
const goalSay=([k,n])=>GOALS[k].say(n)
const goalStar=on=>`<svg class="gl-star ${on?'on':''}" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4 41 21.500 60 24.500 46 38 49.500 57 32 48 14.500 57 18 38 4 24.500 23 21.500Z"/></svg>`
// lines for the map, the pause menu and the victory: won = the bits to show as earned
const goalList=(s,won,cls='')=>`<ul class="goals ${cls}">${[['Win the battle',1],...goalsOf(s).map((g,i)=>[goalSay(g),2<<i])].map(([l,b])=>`<li class="${won&b?'on':''}">${goalStar(won&b)}<span>${l}</span></li>`).join('')}</ul>`
// Saves from before the goals carried 3 to 5 stars for a win
function goalsMigrate(){
 if(S.goalVer>1)return
 if(!S.goalVer){S.goals={};for(const s in S.stars||{}){const n=S.stars[s];if(!n)continue;S.goals[s]=n>=5?7:n===4?3:1;S.stars[s]=goalCount(S.goals[s])}}
 S.fateClaimed??={};for(const s in S.stars||{})if(S.stars[s])S.fateClaimed[s]=1 // until now every first win dealt its card
 S.goalVer=2
}

/* ---------- What the stars open ---------- */
// Two stars deal the Fate Cards, all three also turn the lucky wheel. Each once for every stage, and stars from different battles add up.
const cardWon=s=>!!S.fateClaimed?.[s],wheelWon=s=>!!S.wheelClaimed?.[s]
const goalPrizes=s=>`<p class="goal-prizes"><span class="${cardWon(s)?'got':''}">${goalStar(1).repeat(2)}<b>Fate Card</b>${cardWon(s)?'<i>Won</i>':''}</span><span class="${wheelWon(s)?'got':''}">${goalStar(1).repeat(3)}<b>Lucky wheel</b>${wheelWon(s)?'<i>Won</i>':''}</span></p>`
function starPrizes(s,stars){
 B.fateAllowed=stars>1&&!cardWon(s)&&!B.riskWon
 if(stars<3||wheelWon(s))return
 // the prize is given now, the turning only shows it
 const list=arenaWheel(Math.min(3,1+Math.floor(s/13)),s%13===12),i=mkPick(list.map(x=>x.w));list[i].give();(S.wheelClaimed??={})[s]=1;questDid('spin')
 B.starWheel={list,i,shown:false}
}
// what stands in place of the cards when none are dealt
function starNote(s){
 const n=S.stars[s]||0
 return cardWon(s)?`<p class="vs-nofate">You already have the Fate Card of this stage.<small>${wheelWon(s)?B.starWheel?'Your third star turns the lucky wheel.':'Its lucky wheel is yours too.':'Win all three stars to turn the lucky wheel.'}</small></p>`
  :`<p class="vs-nofate">Two stars deal the Fate Cards. You have ${n}.<small>${n>1?'Play this stage from the map to draw your card.':'Play again and reach one of its goals. Three stars also turn the lucky wheel.'}</small></p>`
}
function starWheelOpen(){
 const w=B?.starWheel;if(!w)return
 const x=w.list[w.i],box=document.createElement('div');box.className='star-room'
 box.innerHTML=arStage('star-wheel','Three stars!',`The lucky wheel of stage ${stage+1}`,`<div class="ar-right">${arWheel(w.list,0,'ui_sp_star')}<p class="ar-got"></p></div>`,'<button class="fg-btn plain big ar-on">Back to the spoils</button><button class="fg-btn ember big ar-pull">Turn the wheel</button>')
 box.querySelector('.star-wheel').style.backgroundImage=`radial-gradient(circle at 50% 55%,transparent 30%,#0b0604b0 92%),linear-gradient(#0d090633,#0d090670),url(images/ui/bg_victory_b${clamp(Math.floor(stage/13),0,7)}.jpg)`
 M.append(box);chime('page');const pull=box.querySelector('.ar-pull')
 pull.onclick=()=>{pull.disabled=true;w.shown=true;arTurn(box,w.i,w.list.length,()=>{if(!box.isConnected)return;chime('loot');pull.remove();box.querySelector('.ar-got').innerHTML=`${_fIco(x.icon,44)}<b>${x.name}</b>`;box.querySelector('.ar-on').className='fg-btn ember big ar-on';mkPrize({pic:_fIco(x.icon,190),name:x.name,line:x.big?'A great prize!':'It is yours',col:x.big?'#ffd766':'#ffe9b8',big:x.big})})}
 box.querySelector('.ar-on').onclick=()=>{box.remove();if(w.shown)M.querySelector('.sw-btn')?.remove()}
}
// Whoever leaves without turning the wheel still hears what it gave
function starWheelGone(){const w=B?.starWheel;if(w&&!w.shown){w.shown=true;setTimeout(()=>toast('The lucky wheel gave you '+w.list[w.i].name),500)}}
// The battle is won: what it earned, what is new, and a small gift for every new star beyond the victory
function goalsEarn(s){
 const now=1|goalsOf(s).reduce((a,[k,n],i)=>a|(GOALS[k].ok(n)?2<<i:0),0),was=goalBits(s),fresh=goalCount((now&~was)&6)
 S.goals??={};S.goals[s]=was|now;S.stars[s]=goalCount(was|now)
 const g=fresh*(120+s*8),d=fresh*2;S.g+=g;S.d+=d
 return {now,was,all:was|now,g,d}
}

/* ---------- The crossroads ---------- */
// S.fork = {s, wares, bless}: open after the first win against an elite or boss stage, later once a day for each of them. One way can be taken.
const forkAt=s=>[5,9,12].includes(s%13)
function forkMake(s){
 const b=Math.floor(s/13),gear=fateGear(b),drink=['cons_heal_m','cons_stone','cons_giant','cons_calm','cons_rage_l','cons_sp_l'][Math.floor(rand()*6)],stone=b<2?['whetstone',5+b*4,400+b*300]:b<3?['sunstone',3,1300]:['astral_core',2,2200]
 const wares=[{id:stone[0],n:stone[1],g:stone[2]},{id:drink,n:3,g:CONS_BY_ID[drink].price*3}];if(gear!==undefined)wares.unshift({id:ITEM_CATALOG[gear].id,n:1,g:shopPrice(ITEM_CATALOG[gear]),gear:1})
 for(const w of wares)w.g=Math.round(w.g*.6/10)*10
 const bless=['might','bark','swift','bounce'];bless.splice(Math.floor(rand()*4),1)
 return {s,wares,bless}
}
function forkOffer(s,first){
 if(!forkAt(s))return
 const day=Q_DAY(),d=S.forkDay??={};if(!first&&d[s]===day)return
 d[s]=day;S.fork=forkMake(s)
}
let forkView=''
function forkOpen(view=''){
 if(!S.fork)return globe()
 G.querySelector('.path-badge')?.remove();if(B){trainRestore();duoOff();B=null;ui.innerHTML='';G.className=''}
 page='fork';keys={};forkView=view;chime('page');forkDraw()
}
function forkDraw(still=false){
 const f=S.fork,b=clamp(Math.floor(f.s/13),0,7),elite=atlasNodeInfo(forkElite(f.s)),odds=fateOdds(b),best=ITEM_TIERS[odds.length-1].name
 const door=(i,icon,name,say,fn)=>`<button class="fate-card flipped open" style="--lag:${i*.12}s" onclick="${fn}"><span class="fc-inner"><span class="fc-face fc-back"></span><span class="fc-face fc-front"><span class="pc-in">${_fIco(icon,100)}<b>${name}</b><small>${say}</small></span></span></span></button>`
 let body,ask,foot=hbBtn('Walk on without choosing','forkLeave()','plain')
 if(forkView==='shop'){
  // One ware, then the merchant shuts the cart
  const got=f.wares.find(w=>w.sold)
  ask=''
  body=`<div class="fork-shop ${got?'done':''}"><div class="fork-man">${mkKeeper()}<p class="fork-word">${got?'A fine choice. Safe roads!':'One ware for you, traveller. Choose well.'}</p></div>
   <div class="fork-cart"><div class="fork-roof">${mkArt('awning')}</div><div class="fork-wares">${f.wares.map((w,i)=>{const c=w.gear&&ITEM_BY_ID[w.id],r=c||CONS_BY_ID[w.id]||MAT_BY_ID[w.id],full=Math.round(w.g/.6/10)*10
   return `<article class="${w.sold?'mine':got?'gone':''}" style="--t:${c?colors[c.tier]:r.col||'#d9a456'};--lag:${i*.09}s"><i class="fork-kind">${c?ITEM_TIERS[c.tier].name+' '+(c.slot?slots()[c.slot].replace(/ I+$/,'').toLowerCase():'weapon'):CONS_BY_ID[w.id]?'Drink':'Forging'}</i><span class="fork-pic">${_fIco(w.id,124)}${w.n>1?`<b>×${w.n}</b>`:''}</span><h3>${r.name}</h3><p>${c?c.traitText?.replace(/ · /g,', ')||'From the merchant’s own chest':r.desc}</p>${w.sold?'<b class="fork-sold">Yours</b>':got?'<b class="fork-sold off">Packed away</b>':`<div class="fork-price"><s>${hbNum(full)}</s>${hbBtn(fgGold(w.g),`forkBuy(${i})`,'brass big',S.g<w.g)}</div>`}</article>`}).join('')}</div><div class="fork-plank">${mkArt('plank')}</div></div></div>`
  foot=got?hbBtn('Walk on','forkLeave()','ember big'):hbBtn('Back to the crossroads','forkOpen()','plain big')+hbBtn('Walk on without buying','forkLeave()','plain big')
 }else if(forkView==='shrine'){
  ask='Choose one blessing. It counts for your next battle on the map'
  body=`<div class="path-row">${f.bless.map((k,i)=>door(i,'pc_'+k,PATH_CARDS[k].name,PATH_CARDS[k].say,`forkBless('${k}')`)).join('')}</div>`;foot=hbBtn('Back to the crossroads',"forkOpen()",'plain')
 }else{
  ask='Three ways lead on. You can take one'
  const taken=f.wares.some(w=>w.sold)
  body=`<div class="path-row">${door(0,'ui_market','The Merchant','Three wares at 40% off. You may take one','forkOpen(\'shop\')')}${taken?'':door(1,'ui_awaken_star','The Shrine','A blessing for your next battle on the map','forkOpen(\'shrine\')')+door(2,'ui_bestiary','The Enraged Elite',`Foes with 30% more health and 15% more attack. No energy, and a sure ${odds.filter(o=>o).length>1?`piece of gear, up to ${best}`:best+' piece of gear'}`,'forkFight()')}</div>`
 }
 show8(`<section class="ar-fest forge path fork ${still?'still':''}" style="--bg:url(../images/ui/bg_victory_b${b}.jpg)"><canvas class="fin-fx" width="1280" height="720" aria-hidden="true"></canvas><header class="ar-cloth"><h1>${forkView==='shop'?'The Merchant':forkView==='shrine'?'The Shrine':'The Crossroads'}</h1><p>${WORLD_BIOMES[b].name}, after stage ${f.s+1}</p></header><div class="fork-purse">${wallet(2)}</div>
  <div class="fork-body">${body}</div><p class="path-ask">${ask}</p><footer class="ar-acts">${foot}</footer></section>`)
 M.querySelector('.fork').style.backgroundImage=`radial-gradient(circle at 50% 45%,transparent 25%,#0b0604c0 88%),linear-gradient(#0d090660,#0d0906a8),url(images/ui/bg_victory_b${b}.jpg)`
 pathMotes(M.querySelector('.fin-fx'));if(forkView==='shop')mkManGo()
}
function forkLeave(){const w=clamp(Math.floor(S.fork.s/13),0,7);S.fork=null;save();globe(w)}
function forkBuy(i){
 const w=S.fork?.wares[i];if(!w||S.fork.wares.some(o=>o.sold)||!pay(w.g))return
 w.sold=1;if(w.gear)grantItem(w.id);else if(CONS_BY_ID[w.id])addCons(w.id,w.n);else addMat(w.id,w.n)
 questDid('buy');save();chime('coin');mkSoldAt=performance.now();forkDraw(true)
}
function forkBless(k){if(!S.fork)return;S.boon=k;chime('loot');toast(PATH_CARDS[k].name+' goes with you into the next battle');forkLeave()}
// The enraged elite waits on the biome's other elite stage
const forkElite=s=>s%13===9?s-4:s%13===12?s-3:s
function forkFight(sure){
 const f=S.fork;if(!f||ATLAS.launching||sure!==true&&wornWarn(()=>forkFight(true)))return
 const s=forkElite(f.s);S.fork=null;save();atlasLaunchBattle(0,s,true,true)
}

/* ---------- Called by the battle ---------- */
// Right after a map battle has been set up
function forkStart(m,risk){
 if(!B||m!==0&&m!==7)return
 if(risk){B.risk=true;for(const u of B.units)if(u.npc){u.hp=u.max=Math.round(u.max*1.3);u.atk=Math.round(u.atk*1.15);u.name=u.name.replace(/^/,'Enraged ')}}
 if(S.boon){B.boon=S.boon;S.boon=null;save();PATH_CARDS[B.boon].now?.(B.units[0]);pathBadge()}
 controls()
}
// After a victory. Gives back what the enraged elite leaves behind.
function forkEnd(s,first){
 if(!B.risk){forkOffer(s,first);return null}
 const id=fateGear(Math.floor(s/13)),d=3;S.d+=d;if(id!==undefined)grantItem(id)
 return {id,d}
}
addEventListener('keydown',e=>{if(e.key==='Escape'&&page==='fork'&&!B&&!document.getElementById('ig-confirm')){e.preventDefault();e.stopImmediatePropagation();if(forkView)forkOpen();else globe(clamp(Math.floor((S.fork?.s||0)/13),0,7))}},true)
goalsMigrate()
