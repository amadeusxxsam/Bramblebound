// Bramblebound 0.9 - The Thornpath (battle mode 13): eight fights in a row, bosses at four and eight, a blind card before each,
// and a prize pot that is only yours at the end. It runs on the arena's own machinery (B.run, runFoe, arFinish); B.run.path marks it.

{const s=ICON_SHEETS.push(['images/icons/sheet_gauntlet_cards.png?v=atlas174',3,3])-1;['might','breath','bark','swift','bounce','purse','storm','fog','thin'].forEach((k,i)=>registerAtlasIcon('pc_'+k,s,i%3,Math.floor(i/3)))}

const PATH_LEN=8,PATH_DAY=1
const pathBoss=n=>n===4||n===8
// The nine cards. bad = a burden. Each counts for one fight.
const PATH_CARDS={
 might:{name:'Giant’s Strength',say:'Your hits do 30% more damage'},
 breath:{name:'Second Breath',say:'You heal a quarter of your health',now(h){heal(h,Math.round(h.max*.25))}},
 bark:{name:'Bark Skin',say:'A shield worth a fifth of your health',now(h){h.shield=(h.shield||0)+Math.round(h.max*.2);label(h,'Shield','#a8e07a')}},
 swift:{name:'Swift Feet',say:'Your turns come sooner'},
 bounce:{name:'Bouncing Shots',say:'A shot that misses bounces once'},
 purse:{name:'Fat Purse, Fat Foes',say:'Foes have 20% more health, the pot gets an extra prize',now(){for(const u of B.units)if(u.team===1)u.hp=u.max=Math.round(u.max*1.2)}},
 storm:{name:'Storm Season',say:'A strong wind blows every turn',bad:1},
 fog:{name:'Fog of War',say:'The aiming line is hidden',bad:1},
 thin:{name:'Thin Blood',say:'Healing is halved',bad:1}
}

/* ---------- The pot ---------- */
// The first walk of a day fills the pot with everything; later walks that day fill it with a little gold.
function pathPrize(n,b,fresh){
 const k=BIOME_PAY[Math.min(b,BIOME_PAY.length-1)],g=v=>({icon:'ui_gold_coin',id:'g',n:goldPay(v*k,10),name:'Gold',tier:0}),a=v=>({icon:'ui_arena_token',id:'a',n:Math.round(v*k),name:'Tokens',tier:1}),d=v=>({icon:'ui_gems',id:'d',n:Math.round(v*k),name:'Gems',tier:1})
 const m=(id,v,t)=>({icon:id,id,n:v,name:MAT_BY_ID[id].name,tier:t}),chest=key=>{const x=mkChestItem(mkPick(AR_ODDS[key]));return {icon:x.id,id:x.id,n:1,name:x.name,tier:x.tier,gear:1}}
 if(n==='extra')return fresh?[()=>g(900),()=>a(3),()=>d(4),()=>m('whetstone',4,1),()=>stoneOpen('sunstone')?m('sunstone',1,2):m('ward_scroll',1,2)][Math.floor(rand()*5)]():g(250)
 if(!fresh)return g(120+n*40)
 return [()=>g(600),()=>a(4),()=>m('whetstone',5,1),()=>chest('silver'),()=>d(6),()=>a(8),()=>stoneOpen('sunstone')?m('sunstone',2,2):m('ward_scroll',2,2),()=>chest('star')][n-1]()
}
function pathGive(p){if(p.gear)grantItem(p.id);else if(p.id==='g'||p.id==='a'||p.id==='d')S[p.id]+=p.n;else addMat(p.id,p.n)}

/* ---------- The walk ---------- */
function pathStart(sure){
 if(sure!==true&&wornWarn(()=>pathStart(true)))return
 const st=arState(),fresh=arLeft('path',PATH_DAY)>0
 arCount('path');peakNote()
 const top=arTop();start(13,Math.floor(rand()*8))
 B.run={path:true,biome:-1,from:0,top,fresh,key:'path',id:1,queue:[],cleared:0,won:{g:0,d:0,xp:0,a:0},loot:{},pot:[],card:null,last:null}
 B.arenaBg=true;B.landIdx=8;B.isNight=false;B.props=[];B.weather=0
 for(let x=0;x<B.h.length;x++)B.h[x]=clamp(545+(B.h[x]-545)*.62,380,680)
 B.initial=B.h.slice();B.h0=B.h.slice();B.dirty=true;B.lo=0;B.hi=worldW();B.units[0].x=Math.max(B.units[0].x,300);B.units[0].y=floorAt(B.units[0].x)
 st.pathBest??=0;save();pathNext(1)
}
// The next fight stands ready behind the cards; it begins when you have turned one over.
function pathNext(n){
 const r=B.run,h=B.units[0],b=Math.min(r.top,Math.floor((n-1)*(r.top+1)/PATH_LEN)),night=n>4,{boss,all}=arFoes(b)
 B.wave=n;B.units=[h,...alliesOn(h)];B.index=0;h.at=0;clearStacks(h);r.card=null;pathBadge()
 B.isNight=night;B.landIdx=night?9:8;B.h=B.initial.slice();B.scars=[];B.dirty=true;B.lo=0;B.hi=worldW();h.y=floorAt(h.x)
 if(b!==r.biome){r.biome=b;stage=b*13+stage%13%8;world=b;B.biomeIdx=b;B.subIdx=stage%13;arenaLayout()}
 // Strength climbs from 60% to 115% of your own best. Two smaller foes share one foe's strength.
 const k=.6+.55*(n-1)/(PATH_LEN-1),two=!pathBoss(n)&&n>2,[atk,def,life,,,cc,cd]=S.peak?.st||stats(),shot=atk*1.22*(1+cc/100*Math.max(0,cd/100-1))
 for(let i=0;i<(two?2:1);i++){
  const type=pathBoss(n)?boss:all[Math.floor(rand()*all.length)],kin=MONSTER_STATS[type]||{hp:2.2,atk:1.8},u=runFoe({type,boss:pathBoss(n)},two?2:1,i)
  u.hp=u.max=Math.max(20,Math.round(shot*k*(two?.58:1)*(pathBoss(n)?7:4.2*clamp(kin.hp/2.2,.75,1.3))))
  u.atk=Math.max(8,Math.round(life*k*(two?.62:1)*(pathBoss(n)?.105:.085*clamp(kin.atk/1.8,.75,1.25))*(100+2*def)/110))
 }
 arenaNeeds();pathCards(n)
}
function pathCheck(){
 const h=B.units[0],r=B.run
 if(h.hp<=0){pathEnd(false);return true}
 for(const u of B.units)if(u.team===1&&u.hp<=0&&!u._booked){u._booked=true;bookKill(u.type)}
 if(B.units.some(u=>u.team===1&&u.hp>0))return false
 const n=B.wave,st=arState();r.cleared=n;r.last=[pathPrize(n,r.biome,r.fresh)];if(r.card==='purse')r.last.push(pathPrize('extra',r.biome,r.fresh))
 r.pot.push(...r.last);if(n>(st.pathBest||0))st.pathBest=n
 if(n>=PATH_LEN){pathEnd(true);return true}
 // a breath between two fights: more after the boss in the middle
 h.poison=0;h.scorch=false;h.wither=0;h.frailty=0;r.card=null;heal(h,Math.round(h.max*(pathBoss(n)?.45:.22)));h.sp=Math.min(h.sta,h.sp+h.sta*.4)
 save();pathNext(n+1);return false
}

/* ---------- The cards ---------- */
const pathTrail=n=>`<ol class="ar-trail path-trail">${seq(PATH_LEN).map(i=>`<li class="${i+1<n?'done':i+1===n?'now':''} ${pathBoss(i+1)?'boss':''}"><i></i><b>${i+1}</b></li>`).join('')}</ol>`
const pathPot=(pot,last)=>`<div class="path-pot">${_fIco('ui_prize_pot',76)}<div>${pot.length?pot.map(p=>`<span class="${last?.includes(p)?'new':''}" style="--t:${colors[p.tier]}" title="${p.name}">${_fIco(p.icon,42)}${p.n>1?`<b>${hbNum(p.n)}</b>`:''}</span>`).join(''):'<p>The pot is still empty. Every fight you win puts a prize in it.</p>'}</div></div>`
function pathCards(n){
 const r=B.run,ids=Object.keys(PATH_CARDS);for(let i=ids.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
 r.deal=ids.slice(0,3);if(r.deal.every(k=>PATH_CARDS[k].bad))r.deal[Math.floor(rand()*3)]=ids.find(k=>!PATH_CARDS[k].bad) // never three burdens
 const name=B.units.slice(1).map(u=>species[u.type][0]).join(' and ')
 M.innerHTML=`<section class="ar-fest forge path ${B.isNight?'night':''}"><canvas class="fin-fx" width="1280" height="720" aria-hidden="true"></canvas>
  <header class="ar-cloth"><h1>${n===1?'The Thornpath':`Fight ${n-1} won`}</h1><p>Next: ${name}</p></header>${pathTrail(n)}
  <div class="path-row">${r.deal.map((k,i)=>`<button class="fate-card" style="--lag:${i*.12}s" onclick="pathPick(${i})" aria-label="Card ${i+1}"><span class="fc-inner"><span class="fc-face fc-back"></span><span class="fc-face fc-front"><span class="pc-in">${_fIco('pc_'+k,104)}<b>${PATH_CARDS[k].name}</b><small>${PATH_CARDS[k].say}</small></span></span></span></button>`).join('')}</div>
  <p class="path-ask">Turn over one card. It counts for this fight.</p>${pathPot(r.pot,r.last)}
  <footer class="ar-acts">${hbBtn('Fight','pathGo()','ember big path-go',true)}</footer></section>`
 pathMotes(M.querySelector('.fin-fx'))
}
function pathPick(i){
 const r=B?.run;if(!r?.path||r.card)return
 r.card=r.deal[i];const c=PATH_CARDS[r.card],row=M.querySelectorAll('.fate-card')
 row.forEach((e,j)=>{if(j===i)e.classList.add('flipped','picked');else setTimeout(()=>e.classList.add('flipped','missed'),650)})
 chime('page');setTimeout(()=>chime(c.bad?'telegraph':'loot'),420)
 const ask=M.querySelector('.path-ask'),go=M.querySelector('.path-go');setTimeout(()=>{if(!ask.isConnected)return;ask.textContent=c.say;ask.classList.add(c.bad?'bad':'good');go.disabled=false},700)
}
function pathGo(){
 const r=B?.run;if(!r?.card||!M.querySelector('.path'))return
 const c=PATH_CARDS[r.card];M.innerHTML='';c.now?.(B.units[0]);pathWind();pathBadge();runBanner(pathBoss(B.wave)?species[B.units[1].type][0]:`Fight ${B.wave}`,c.name);controls()
}
// The card that counts right now stays in sight during the fight
function pathBadge(){
 G.querySelector('.path-badge')?.remove();const k=B?.run?.card||B?.boon;if(!k)return
 const e=document.createElement('div');e.className='path-badge'+(PATH_CARDS[k].bad?' bad':'');e.title=PATH_CARDS[k].say;e.innerHTML=`${_fIco('pc_'+k,46)}<span><b>${PATH_CARDS[k].name}</b><small>${PATH_CARDS[k].say}</small></span>`;G.append(e)
}
// Fireflies over the path
function pathMotes(cv){
 if(!cv||!fgMotion())return
 const c=cv.getContext('2d'),t0=performance.now(),draw=now=>{
  if(!cv.isConnected)return;const t=(now-t0)/1000;c.clearRect(0,0,1280,720);c.globalCompositeOperation='lighter'
  for(let i=0;i<54;i++){const q=(t*(.05+i%5*.012)+i*.37)%1,x=(i*197)%1280+Math.sin(t*.7+i)*46,y=740-q*760,r=5+i%4*3,a=Math.sin(q*Math.PI)*(.5+.4*Math.sin(t*3+i*2)),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fffbe0');g.addColorStop(.35,i%3?'#ffd062':'#9df08a');g.addColorStop(1,'#ffb84000');c.globalAlpha=Math.max(0,a);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
  requestAnimationFrame(draw)};requestAnimationFrame(draw)
}

/* ---------- What the cards do in the fight ---------- */
const pathCard=k=>!!B&&(B.run?.path&&B.run.card===k||B.boon===k) // a blessing from the crossroads works like a card
const pathWind=()=>{if(pathCard('storm'))B.wind=(rand()<.5?-1:1)*Math.round(95+rand()*45)}

/* ---------- The end of the path ---------- */
function pathLeave(){pathEnd(false,true)}
function pathEnd(win,left=false){
 if(B.state==='end')return
 const r=B.run,st=arState(),n=r.cleared,kept=win?r.pot:r.pot.length?[r.pot[Math.floor(rand()*r.pot.length)]]:[]
 B.state='end';G.querySelector('.path-badge')?.remove();finalizeBattleDurability()
 for(const p of kept)pathGive(p)
 const xp=Math.round((n*45+(win?200:0))*ARENA_XP),purse={g:0,a:0,d:0,xp};if(win)for(const p of kept)if(purse[p.id]!==undefined)purse[p.id]+=p.n
 const loot=(win?r.pot.filter(p=>purse[p.id]===undefined):r.pot).map(p=>({id:p.icon,name:p.name,tier:p.tier,n:p.n,lost:!kept.includes(p)}))
 save()
 arFinish({win,title:win?'The Thornpath is yours':left?'You left the path':n?`Fallen in fight ${n+1}`:'Fallen in the first fight',sub:win?'All eight fights won!':`Your best is ${st.pathBest||0} of ${PATH_LEN}`,look:appearance(),
  stats:[['ui_mode_gauntlet','Fights won',n],['ui_arena','Damage dealt',Math.round(B.dealt||0)],['ui_quests','Shots that hit',B.fired?Math.min(100,Math.round(B.hits/B.fired*100))+'%':'0%'],['ui_energy','Turns fought',B.turn]],
  purse,loot,note:win?'The whole pot goes home with you.':kept.length?`The pot broke. You saved one prize: ${kept[0].n>1?hbNum(kept[0].n)+' ':''}${kept[0].name}.`:'The pot was still empty.',trail:pathTrail(n+1)})
 gainXp(xp);save()
}
function pathPanel(m,shut){
 const st=arState(),fresh=arLeft('path',PATH_DAY)>0,best=st.pathBest||0
 return `<aside class="ar-scroll wide">${shut}<div class="ar-pic" style="background-image:url(images/ui/arena/mode_gauntlet.jpg?v=atlas171)"></div>
  <div class="ar-text"><h2>${m.name}</h2><p>${m.say}</p>${pathTrail(best+1)}<p class="ar-fair">${best?`Your best: <b>${best} of ${PATH_LEN}</b> fights won.`:'You have not walked it yet.'} The foes grow from 60% to 115% of your own strength.</p></div>
  <div class="ar-go ar-deal"><ul><li>${_fIco('ui_prize_pot',34)}<span><b>Win all eight</b> and the whole pot is yours, with a Silver and a Star piece</span></li><li>${_fIco('ui_broken_crack',34)}<span><b>Fall or leave</b> and only one random prize stays</span></li></ul>
  <p>${fresh?'The pot is full today':'Today’s full pot is used up. Now it only holds gold.'}</p>${hbBtn('Walk the path','pathStart()','ember big')}</div></aside>`
}
