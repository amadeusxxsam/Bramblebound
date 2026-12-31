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
// The wheel of a stage: the hero cheers on the left, the wheel turns in its own sunlight on the right, and nothing comes near the wooden frame.
function starWheelOpen(){
 const w=B?.starWheel;if(!w)return
 const x=w.list[w.i],box=document.createElement('div'),b=clamp(Math.floor(stage/13),0,7);box.className='star-room'
 box.innerHTML=`<section class="forge sw"><i class="sw-sun" aria-hidden="true"></i><div class="sw-flags" aria-hidden="true">${seq(17).map(i=>`<i style="--i:${i}"></i>`).join('')}</div><canvas class="sw-fx" width="1280" height="720" aria-hidden="true"></canvas>
  <header class="sw-head"><div class="sw-stars">${seq(3).map(i=>`<span style="--i:${i}">${goalStar(1)}</span>`).join('')}</div><h1>Three stars!</h1><p>Stage ${stage+1} has a present for you</p></header>
  <div class="sw-hero"><canvas width="400" height="330"></canvas></div>
  <div class="sw-prize"><div class="sw-top"><small>Great prizes</small>${w.list.filter(p=>p.big).map((p,i)=>`<span style="--i:${i}" title="${p.name}">${_fIco(p.icon,44)}<b>${p.n}</b></span>`).join('')}</div><p class="ar-got"></p></div>
  <footer class="sw-acts"><button class="fg-btn ember big ar-pull">Turn the wheel</button><button class="fg-btn plain big ar-on">Back to the spoils</button></footer>
  <div class="sw-wheel">${arWheel(w.list,0,'ui_sp_star')}</div></section>`
 M.append(box);chime('win');const sw=box.querySelector('.sw'),pull=box.querySelector('.ar-pull'),fx=swFx(box.querySelector('.sw-fx'))
 sw.style.setProperty('--pic',`url(${new URL(`images/ui/bg_victory_b${b}.jpg`,document.baseURI).href})`)
 rivalPose(box.querySelector('.sw-hero canvas'),appearance(),{jump:true,x:200,y:300,k:.88})
 pull.onclick=()=>{
  pull.disabled=true;w.shown=true;sw.classList.add('spin');fx.going=true;chime('page')
  arTurn(box,w.i,w.list.length,()=>{
   if(!box.isConnected)return
   fx.going=false;fx.party(x.big);chime(x.big?'win':'loot');pull.remove();sw.classList.remove('spin');sw.classList.add('won')
   box.querySelectorAll('.mk-disc .mk-prize')[w.i]?.classList.add('hit')
   box.querySelector('.sw-top').remove();box.querySelector('.ar-got').innerHTML=`${_fIco(x.icon,64)}<span><small>You won</small><b>${x.name}</b></span>`;box.querySelector('.sw-head p').textContent=x.big?'A great prize, well played!':'It is already yours'
   box.querySelector('.ar-on').className='fg-btn ember big ar-on'
   setTimeout(()=>{if(box.isConnected)mkPrize({pic:_fIco(x.icon,190),name:x.name,line:x.big?'A great prize!':'It is yours',col:x.big?'#ffd766':'#ffe9b8',big:x.big})},650)
  })
 }
 box.querySelector('.ar-on').onclick=()=>{box.remove();if(w.shown)M.querySelector('.sw-btn')?.remove()}
}
// Paper and lights in the air round the wheel; party() throws the confetti
function swFx(cv){
 const c=cv.getContext('2d'),P=[],cols=['#ffd45e','#ff7a4a','#7fd8ff','#a8f08a','#ff9ad0','#fff2c4'],WX=925,WY=380,o={going:false},t0=performance.now();let last=t0,air=0
 const paper=(x,y,vx,vy,l=6)=>P.push({x,y,vx,vy,l,m:l,col:cols[Math.random()*6|0],r:Math.random()*6,s:7+Math.random()*7,paper:1})
 o.party=big=>{if(!S.fx)return;for(let i=0;i<(big?170:110);i++){const left=i%2,a=(left?-.35:-Math.PI+.35)+(left?-1:1)*Math.random()*.95,v=420+Math.random()*560;paper(left?-10:1290,700,Math.cos(a)*v,Math.sin(a)*v,4.5)}for(let i=0;i<60;i++){const a=i/60*6.283,v=190+Math.random()*260;P.push({x:WX+Math.cos(a)*200,y:WY+Math.sin(a)*200,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1.2,m:1.2,col:cols[i%6],s:4+Math.random()*3})}}
 const draw=now=>{
  if(!cv.isConnected)return
  const dt=Math.min(.05,(now-last)/1000),t=(now-t0)/1000;last=now;c.clearRect(0,0,1280,720)
  if(S.fx){
   air+=dt*(o.going?14:5);while(air>1){air--;if(Math.random()<.5)paper(Math.random()*1280,-14,(Math.random()-.5)*40,52+Math.random()*60,11);else P.push({x:Math.random()*1280,y:734,vx:(Math.random()-.5)*16,vy:-28-Math.random()*40,l:8,m:8,col:'#ffe08a',s:3+Math.random()*4,warm:1})}
   if(o.going){const a=Math.random()*6.283;P.push({x:WX+Math.cos(a)*282,y:WY+Math.sin(a)*282,vx:-Math.sin(a)*240,vy:Math.cos(a)*240,l:.7,m:.7,col:cols[Math.random()*6|0],s:4+Math.random()*4})}
  }
  for(let i=P.length-1;i>=0;i--){const p=P[i];p.l-=dt;if(p.l<=0||p.y>760){P.splice(i,1);continue}
   p.x+=p.vx*dt;p.y+=p.vy*dt;const a=clamp(p.l/p.m*2,0,1)
   if(p.paper){if(p.vy<80)p.vy+=430*dt;p.vx*=1-.7*dt;c.globalCompositeOperation='source-over';c.globalAlpha=a;c.save();c.translate(p.x+Math.sin(t*2+p.r)*14,p.y);c.rotate(p.r+t*2);c.scale(1,Math.cos(t*5+p.r*3));c.fillStyle=p.col;c.fillRect(-p.s/2,-p.s*.32,p.s,p.s*.64);c.restore()}
   else{if(!p.warm){p.vx*=1-2*dt;p.vy*=1-2*dt}const r=p.s*2.4;c.globalCompositeOperation='lighter';c.globalAlpha=a*(p.warm?.6+.4*Math.sin(t*3+p.x):1);const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r);g.addColorStop(0,'#fff');g.addColorStop(.3,p.col);g.addColorStop(1,p.col+'00');c.fillStyle=g;c.fillRect(p.x-r,p.y-r,r*2,r*2)}
  }
  c.globalAlpha=1;c.globalCompositeOperation='source-over';requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw);return o
}
// Whoever leaves without turning the wheel still hears what it gave
function starWheelGone(){const w=B?.starWheel;if(w&&!w.shown){w.shown=true;setTimeout(()=>toast('The lucky wheel gave you '+w.list[w.i].name),500)}}
// The battle is won: what it earned, what is new, and a small gift for every new star beyond the victory
function goalsEarn(s){
 const now=1|goalsOf(s).reduce((a,[k,n],i)=>a|(GOALS[k].ok(n)?2<<i:0),0),was=goalBits(s),fresh=goalCount((now&~was)&6)
 S.goals??={};S.goals[s]=was|now;S.stars[s]=goalCount(was|now)
 const g=fresh*goldPay(120+s*8),d=fresh*2;S.g+=g;S.d+=d
 return {now,was,all:was|now,g,d}
}

/* ---------- The crossroads ---------- */
// S.fork = {s, wares, bless}: open after the first win against an elite or boss stage, later once a day for each of them. One way can be taken.
const forkAt=s=>[5,9,12].includes(s%13)
function forkMake(s){
 const b=Math.floor(s/13),wares=forkWares(b)
 const bless=['might','bark','swift','bounce'];bless.splice(Math.floor(rand()*4),1)
 return {s,wares,bless}
}
// One ware worth having: the best rank the biome allows, dearer than at the Market. And two things he should be ashamed of.
// Each silly one still hands over something small, and the tag says what.
const SILLY=[
 {k:'pebble',icon:'bramblewood_ore',name:'A Very Round Stone',say:'It is not round. He is proud of it all the same.',g:90,give:['whetstone',1]},
 {k:'coin',icon:'ui_gold_coin',name:'One Gold Coin',say:'Polished by hand. That is why it costs twenty-five.',g:25,coin:1},
 {k:'hat',icon:'acorn_shell',name:'Hat for a Small Head',say:'Yours is not a small head. He has checked.',g:140,give:['acorn_shell',3]},
 {k:'umbrella',icon:'spore_cap',name:'Umbrella, Half Eaten',say:'Keeps off half the rain.',g:160,give:['spore_cap',3]},
 {k:'lamp',icon:'lantern_glass',name:'Most of a Lantern',say:'All it needs is the rest of the lantern.',g:210,give:['lantern_glass',2]},
 {k:'water',icon:'spring_dew',name:'Water, Wet',say:'Wet, or your money back. There is no money back.',g:120,cons:['cons_heal_s',1]},
 {k:'candle',icon:'hive_wax',name:'Used Candle',say:'Somebody has bitten it. He says it was not him.',g:130,give:['hive_wax',2]},
 {k:'dust',icon:'moth_dust',name:'Dust, Imported',say:'From the other side of the road.',g:75,give:['moth_dust',3]},
 {k:'shell',icon:'find_14',name:'The Sea, in a Shell',say:'Hold it to your ear. That is him, humming.',g:180,give:['copper_shard',3]},
 {k:'scarf',icon:'glow_silk_bolt',name:'Towel of Destiny',say:'It has dried many heroes. None of them came back for it.',g:240,give:['gossamer_silk',3]},
 {k:'carrot',icon:'bitter_root',name:'A Snowman’s Nose',say:'The snowman was not asked.',g:110,give:['bitter_root',3]}]
const sillyOf=k=>SILLY.find(o=>o.k===k)
function forkWares(b){
 const top=fateTop(b);let pick,best=-1;for(let i=0;i<40&&best<top;i++){const id=fateGear(b),c=ITEM_CATALOG[id];if(c&&c.tier>best){best=c.tier;pick=c}}
 const good=pick?{id:pick.id,n:1,g:Math.round(shopPrice(pick)*1.3/10)*10,gear:1}:{id:b<2?'whetstone':b<3?'sunstone':'astral_core',n:b<2?6:3,g:b<2?1200:b<3?2200:5200}
 const bag=SILLY.slice(),two=seq(2).map(()=>{const o=bag.splice(Math.floor(rand()*bag.length),1)[0];return {silly:o.k,n:1,g:Math.round(o.g*(1+b*.35)/5)*5}})
 return [good,...two]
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
 if(!S.fork.wares.some(w=>w.silly)){if(S.fork.wares.some(w=>w.sold))return forkLeave();S.fork.wares=forkWares(clamp(Math.floor(S.fork.s/13),0,7));save()} // a cart packed before v195
 page='fork';keys={};forkView=view;chime('page');forkDraw()
}
function forkDraw(still=false){
 const f=S.fork,b=clamp(Math.floor(f.s/13),0,7),elite=atlasNodeInfo(forkElite(f.s)),odds=fateOdds(b),best=ITEM_TIERS[odds.length-1].name
 const door=(i,icon,name,say,fn)=>`<button class="fate-card flipped open" style="--lag:${i*.12}s" onclick="${fn}"><span class="fc-inner"><span class="fc-face fc-back"></span><span class="fc-face fc-front"><span class="pc-in">${_fIco(icon,100)}<b>${name}</b><small>${say}</small></span></span></span></button>`
 let body,ask,foot=hbBtn('Walk on without choosing','forkLeave()','plain')
 if(forkView==='shop'){
const main=f.wares[0],c=main.gear&&ITEM_BY_ID[main.id],r=c||MAT_BY_ID[main.id],odd=f.wares.slice(1),laugh=odd.some(w=>w.sold),kind=c?ITEM_TIERS[c.tier].name+' '+(c.slot?slots()[c.slot].replace(/ I+$/,'').toLowerCase():'weapon'):'Forging'
  const set=c&&SET_CATALOG[c.setId],lines=c?[...(c.traitText?c.traitText.replace(/^(Passive|Active): /,'').split(/ · |, (?=\+)/).slice(0,3):[]),...(set?[`Two of the set: ${set.desc2.replace(/ · /g,', ')}`,`Four of the set: ${set.desc4.replace(/ · /g,', ')}`]:[])]:[r.desc]
  ask=''
  body=`<div class="shop5"><div class="shop5-man">${mkKeeper()}<p>${main.sold?'Take good care of it. I did, mostly.':laugh?'No refunds on that one. Now look at the good one.':'One real treasure today. The rest is… also for sale.'}</p></div>
   <div class="shop5-cart"><div class="shop5-roof">${mkArt('awning')}</div>
    <article class="shop5-best ${main.sold?'sold':''}" style="--t:${c?colors[c.tier]:r.col||'#d9a456'}"><span class="shop5-show">${_fIco(main.id,176)}${main.n>1?`<b>×${main.n}</b>`:''}</span><div class="shop5-text"><small>${kind}${c?', power '+c.basePower:''}</small><h2>${r.name}</h2><ul>${lines.map(x=>`<li>${x}</li>`).join('')}</ul>${main.sold?'<b class="fork-sold">Yours</b>':hbBtn('Buy '+fgGold(main.g),'forkBuy(0)','brass big',S.g<main.g)}</div></article>
    <div class="shop5-odds"><h3>Odds and ends</h3>${odd.map((w,i)=>{const o=sillyOf(w.silly),got=o.coin?'1 gold':o.cons?CONS_BY_ID[o.cons[0]].name:`${o.give[1]} × ${MAT_BY_ID[o.give[0]].name}`
     return `<article class="${w.sold?'sold':''}">${_fIco(o.icon,72)}<div><h4>${o.name}</h4><p>${o.say}</p><em>You get ${got}</em></div>${w.sold?'<b class="fork-sold">Yours</b>':hbBtn(fgGold(w.g),`forkBuy(${i+1})`,'plain',S.g<w.g)}</article>`}).join('')}</div>
    <div class="shop5-plank">${mkArt('plank')}</div></div></div>`
  foot=f.wares.some(w=>w.sold)?hbBtn('Walk on','forkLeave()','ember big'):hbBtn('Back to the crossroads','forkOpen()','plain big')+hbBtn('Walk on without buying','forkLeave()','plain big')
 }else if(forkView==='shrine'){
  ask='Choose one blessing. It counts for your next battle on the map'
  body=`<div class="path-row">${f.bless.map((k,i)=>door(i,'pc_'+k,PATH_CARDS[k].name,PATH_CARDS[k].say,`forkBless('${k}')`)).join('')}</div>`;foot=hbBtn('Back to the crossroads',"forkOpen()",'plain')
 }else{
  ask='Three ways lead on. You can take one'
  const taken=f.wares.some(w=>w.sold)
  body=`<div class="path-row">${door(0,'ui_market','The Merchant','One ware worth its price, and two that are not','forkOpen(\'shop\')')}${taken?'':door(1,'ui_awaken_star','The Shrine','A blessing for your next battle on the map','forkOpen(\'shrine\')')+door(2,'ui_bestiary','The Enraged Elite',`Foes with 30% more health and 15% more attack. No energy, and a sure ${odds.filter(o=>o).length>1?`piece of gear, up to ${best}`:best+' piece of gear'}`,'forkFight()')}</div>`
 }
 show8(`<section class="ar-fest forge path fork ${forkView==='shop'?'shop':''} ${still?'still':''}" style="--bg:url(../images/ui/bg_victory_b${b}.jpg)"><canvas class="fin-fx" width="1280" height="720" aria-hidden="true"></canvas><header class="ar-cloth"><h1>${forkView==='shop'?'The Merchant':forkView==='shrine'?'The Shrine':'The Crossroads'}</h1><p>${WORLD_BIOMES[b].name}, after stage ${f.s+1}</p></header><div class="fork-purse">${wallet(2)}</div>
  <div class="fork-body">${body}</div><p class="path-ask">${ask}</p><footer class="ar-acts">${foot}</footer></section>`)
 M.querySelector('.fork').style.backgroundImage=`radial-gradient(circle at 50% 45%,transparent 25%,#0b0604c0 88%),linear-gradient(#0d090660,#0d0906a8),url(images/ui/bg_victory_b${b}.jpg)`
 pathMotes(M.querySelector('.fin-fx'));if(forkView==='shop')mkManGo()
}
function forkLeave(){const w=clamp(Math.floor(S.fork.s/13),0,7);S.fork=null;save();globe(w)}
function forkBuy(i){
 const w=S.fork?.wares[i];if(!w||w.sold||!pay(w.g))return
 w.sold=1;if(w.silly){const o=sillyOf(w.silly);if(o.coin)S.g+=o.coin;else if(o.cons)addCons(...o.cons);else addMat(...o.give)}else if(w.gear)grantItem(w.id);else if(CONS_BY_ID[w.id])addCons(w.id,w.n);else addMat(w.id,w.n)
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
