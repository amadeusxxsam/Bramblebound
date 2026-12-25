// Bramblebound 0.9 - The Market: a stall in the lantern-lit village. Wares stand on shelves under an awning, a signpost leads from
// stall to stall, the shopkeeper stands on the cobbles (Pip takes his place to try things on), and the fair has a lucky wheel and
// three chests. The Market itself has five levels that make prices, deals, the wheel and the chests better.
// Everything here is paid with coins and gems earned by playing. The painted parts are in images/ui/market.

const MK_PER=8
const MK_STALLS=[['Weapons','wpn_g3_sun_axe'],['Armor','set_l_sunstrider_s4'],['Rare finds','ui_gems'],['Deals','ui_gold_coin'],['Arena','ui_arena_token'],['Potions','cons_heal_s'],['Lucky wheel','wild_clover'],['Chests','ui_chest']]
const mkArt=n=>`<img src="images/ui/market/${n}.webp?v=atlas156" alt="" draggable="false">`

/* ---------- Market levels ---------- */
// cut: off every price. off/every: how deep a deal is, and that one ware in so many is a deal today.
// gold: the wheel's gold prizes. sure: this many chests of a kind hold its best tier for certain.
const MK_LEVELS=[
 {cut:0,off:25,every:9,gold:1,sure:10},
 {cut:4,off:30,every:8,gold:1.25,sure:9},
 {cut:8,off:35,every:7,gold:1.5,sure:8},
 {cut:12,off:40,every:6,gold:1.75,sure:7},
 {cut:16,off:45,every:5,gold:2,sure:6}
]
const mkStep=()=>clamp((S.shop||1)-1,0,4)
const mkLv=()=>MK_LEVELS[mkStep()]
const mkIsDeal=x=>!offer(x)&&(Math.floor(Date.now()/864e5)+x.i)%mkLv().every===0

/* ---------- Prizes ---------- */
// w = chances out of 100. "give" hands the prize over and may say more about it.
function mkWheel(){
 const k=mkStep(),gold=n=>Math.round(n*mkLv().gold/50)*50,small=gold(400),big=gold(2000),gems=5+k,heap=25+5*k,tonics=3+Math.floor(k/2),stones=4+k,kits=k>2?2:1,rare=Math.floor((k+1)/2)
 return [
  {w:30-2*k-rare,icon:'ui_gold_coin',n:hbNum(small),name:hbNum(small)+' gold',col:'#a63a33',give(){S.g+=small}},
  {w:17,icon:'cons_heal_s',n:'×'+tonics,name:tonics+' Healing Tonics',col:'#1c6b66',give(){addCons('cons_heal_s',tonics)}},
  {w:5+k,icon:'ui_gold_coin',n:hbNum(big),name:hbNum(big)+' gold',col:'#d59a35',big:1,give(){S.g+=big}},
  {w:14,icon:'whetstone',n:'×'+stones,name:stones+' Whetstones',col:'#5b3a86',give(){addMat('whetstone',stones)}},
  {w:15,icon:'ui_gems',n:'×'+gems,name:gems+' gems',col:'#a63a33',give(){S.d+=gems}},
  {w:6+k,icon:'bp_mystery',n:'',name:'A blueprint',col:'#d59a35',big:1,give(){const id=rollBlueprintDrop(Math.min(4,1+Math.floor(S.clears/25)));if(!id){S.g+=1500;return {name:'1,500 gold',line:'You already know every blueprint for now',icon:'ui_gold_coin'}}unlockBlueprint(id,true);const d=ITEM_BY_ID[id]||ARROW_BY_ID[id];return {line:'Blueprint: '+d.name,icon:blueprintIconId(d)}}},
  {w:10,icon:'cons_repair_kit',n:'×'+kits,name:kits>1?kits+' Field Repair Kits':'A Field Repair Kit',col:'#1c6b66',give(){addCons('cons_repair_kit',kits)}},
  {w:3+rare,icon:'ui_gems',n:'×'+heap,name:heap+' gems',col:'#d59a35',big:1,give(){S.d+=heap}}
 ]
}
const MK_CHESTS=[
 {key:'oak',name:'Oak Chest',gold:350,odds:[70,27,3,0,0],col:'#ffc46a',say:'Everyday gear with a rare surprise'},
 {key:'silver',name:'Silver Chest',gems:18,odds:[0,70,26,4,0],col:'#9fd8ff',say:'Rare gear or better, every time'},
 {key:'star',name:'Star Chest',gems:45,odds:[0,0,66,28,6],col:'#d9a5ff',say:'Epic gear or better, every time'}
]
// each Market level moves 5 chances from a chest's lowest tier to the two above it
const mkOdds=c=>{const k=mkStep(),a=c.odds.findIndex(o=>o);return c.odds.map((o,t)=>o+(t===a?-5*k:t===a+1?3*k:t===a+2?2*k:0))}
const mkState=()=>S.mk??={opens:{}}
const mkPick=ws=>{let r=rand()*ws.reduce((a,b)=>a+b,0);for(let i=0;i<ws.length;i++)if((r-=ws[i])<0)return i;return ws.findIndex(w=>w>0)}
// One free turn every eight hours. After it a turn costs gold once, then gems, a little more every time, until the next free one is ready.
const MK_REST=8*36e5
const mkWait=()=>Math.max(0,Math.min(MK_REST,(mkState().free||0)+MK_REST-Date.now()))
const mkFree=()=>mkWait()===0
const mkTurnPrice=n=>n?{d:Math.min(30,5*n)}:{g:800}
const mkClock=ms=>{const m=Math.ceil(ms/6e4);return m>59?`${Math.floor(m/60)} h ${m%60} min`:m+' min'}
setInterval(()=>{const e=document.getElementById('mkclock'),b=document.getElementById('mkbuild');if(b&&S.shopEnd)b.textContent=timer6(left6('shop'))+' left';if(!e||mkBusy)return;if(mkFree())drawBag();else e.textContent=mkClock(mkWait())},1000)
// What can lie in a chest: gear any of your classes can wear. The rare chest-only pieces turn up three times as often as the rest.
function mkChestItem(tier){
 const fits=c=>c.tier===tier&&(!c.classes||c.classes.some(hasClass)),pool=ITEM_CATALOG.filter(c=>fits(c)&&['chest','drop','market'].includes(c.source)),all=pool.length?pool:ITEM_CATALOG.filter(c=>c.tier===tier)
 return all[mkPick(all.map(c=>c.source==='chest'?3:ownsCatalogItem(c.cid)?.5:1))]
}

/* ---------- The shopkeeper ---------- */
// He keeps the stall. Two sheets of 10 frames a row, both standing on the same spot: a calm loop at 12 frames a second and a
// clip at 10 that plays once after a purchase, when he pockets the coin.
const MK_MAN={w:290,h:462,idle:{n:60,fps:12},sold:{n:30,fps:10}}
let mkSoldAt=-1e9,mkIdleAt=0,mkFace='man'
const mkManSheet=k=>{const s=MK_MAN[k];if(!s.img){s.img=new Image();s.img.src=`images/ui/market/merchant_${k}.webp?v=atlas156`}return s.img}
const mkKeeper=()=>`<span class="mk-man" aria-hidden="true"><canvas width="${MK_MAN.w}" height="${MK_MAN.h}"></canvas></span>`
function mkManDraw(now){
 const cv=M.querySelector('.mk-man canvas');if(!cv)return false
 const still=!fgMotion(),len=MK_MAN.sold.n/MK_MAN.sold.fps,t=still?1e9:(now-mkSoldAt)/1000,sold=t>=0&&t<len
 if(t>=len&&t<len+1&&mkIdleAt<mkSoldAt)mkIdleAt=mkSoldAt+len*1000 // the clip ends in the pose the loop begins with
 const k=still?0:Math.floor((now-mkIdleAt)/1000*MK_MAN.idle.fps)%MK_MAN.idle.n,s=Math.floor(t*MK_MAN.sold.fps),mix=sold?clamp(t/.18,0,1):t<len+.25?clamp(1-(t-len)/.25,0,1):0
 const key=k+'|'+(mix?s+'|'+mix.toFixed(2):''),idle=mkManSheet('idle'),clip=mkManSheet('sold')
 if(cv._key===key||!idle.complete||!idle.naturalWidth)return true
 const c=cv.getContext('2d'),put=(im,i)=>c.drawImage(im,(i%10)*MK_MAN.w,Math.floor(i/10)*MK_MAN.h,MK_MAN.w,MK_MAN.h,0,0,MK_MAN.w,MK_MAN.h);cv._key=key
 c.globalAlpha=1;c.clearRect(0,0,cv.width,cv.height);if(mix<1)put(idle,Math.max(0,k));if(mix&&clip.naturalWidth){c.globalAlpha=mix;put(clip,Math.min(s,MK_MAN.sold.n-1));c.globalAlpha=1}
 return true
}
function mkManGo(){
 mkManDraw(performance.now());if(mkManGo.on)return;mkManGo.on=true
 const step=now=>{if(mkManDraw(now))requestAnimationFrame(step);else mkManGo.on=false};requestAnimationFrame(step)
}
function mkSwap(){mkFace=mkFace==='man'?'pip':'man';chime('page');drawBag()}

/* ---------- The stall ---------- */
// lantern light that breathes and a few fireflies, laid over the painted village
const MK_AIR=`<div class="mk-air" aria-hidden="true">${[[184,238],[224,264],[261,286],[295,292],[323,288],[1104,256],[1066,282],[1032,293],[1004,294],[924,316]].map(([x,y],i)=>`<i class="lamp" style="left:${x}px;top:${y}px;--i:${i}"></i>`).join('')}${[...Array(12)].map((_,i)=>`<i class="fly" style="left:${(i*197+90)%1200}px;top:${300+(i*83)%330}px;--i:${i}"></i>`).join('')}</div>`
const mkCost=x=>offer(x)?`${_fIco('ui_arena_token',22)}${x.arenaCost}`:`${_fIco('ui_gold_coin',22)}${hbNum(cost(x))}`
function mkWare(i,j){
 if(i===undefined)return '<span class="mk-ware none"></span>'
 const on=selection===i?'on':''
 if(i<0){const c=CONSUMABLE_CATALOG[-1000-i];return `<button class="mk-ware ${on}" style="--j:${j};--rim:${c.col}" onclick="pick(${i})" title="${c.name}"><span class="mk-pic">${_fIco(c.id,104)}</span><span class="mk-board"><b>${c.name}</b><em class="${S.g<c.price?'short':''}">${_fIco('ui_gold_coin',20)}${c.price}</em></span></button>`}
 const x=item(i),deal=mkIsDeal(x),poor=offer(x)?S.a<x.arenaCost:S.g<cost(x),own=ownsCatalogItem(i),ok=canEquipItem(x).ok
 return `<button class="mk-ware ${on} ${ok?'':'shut'}" data-grade="${x.rar}" style="--j:${j};--rim:${colors[x.rar]}" onclick="pick(${i})" title="${x.name}, ${titleOf(x)}, level ${x.reqLv}, power ${x.power}${own?'. You own one':''}"><span class="mk-pic">${_fIco(x.id,110)}</span><span class="mk-board">${deal?`<i class="mk-deal">−${mkLv().off}%</i>`:''}${own?'<i class="mk-own">✓</i>':''}<b>${x.name}</b><em class="${poor?'short':''}">${mkCost(x)}</em></span></button>`
}
// What is picked and what it costs, above the shopkeeper on the cobbles. The round button lets Pip step in and try it on.
function mkMirror(){
 const i=selection,side=(fn,ic,l,t)=>`<button onclick="${fn}" title="${t}"><span>${ic}</span><b>${l}</b></button>`
 if(i<0){
  const c=CONSUMABLE_CATALOG[-1000-i];if(!c)return `<section class="mk-try"><div class="mk-stage">${mkKeeper()}</div></section>`
  return `<section class="mk-try"><div class="mk-plaque" style="--rim:${c.col}"><h2>${c.name}</h2><p class="hb-kind">You have <b class="hb-n">${hbNum(getCons(c.id))}</b></p><p class="hb-say">${c.desc}</p><div class="hb-acts row">${hbBtn(`Buy ${fgGold(c.price)}`,'mkBuy()','brass big',S.g<c.price)}${hbBtn(`Five ${fgGold(c.price*5)}`,'mkBuy(5)','plain big',S.g<c.price*5)}</div></div><div class="mk-stage">${mkKeeper()}</div></section>`
 }
 const x=item(i),chk=canEquipItem(x),poor=offer(x)?S.a<x.arenaCost:S.g<cost(x),p=s=>s[0]*8+s[1]*5+s[2]+s[3]*2+s[4]+s[5]+s[6],diff=p(stats(dress))-bpNow(),trial=!x.slot&&chk.ok,pip=mkFace==='pip'
 return `<section class="mk-try" data-grade="${x.rar}" style="--rim:${colors[x.rar]}"><div class="mk-plaque"><h2>${x.name}</h2><p class="hb-kind">${titleOf(x)} ${x.slot?slots()[x.slot].replace(/ I+$/,'').toLowerCase():'weapon'}, <span class="${S.lv>=x.reqLv||x.bypassLv?'':'short'}">level ${x.reqLv}</span></p>${hbFacts(x).html}
  <div class="mk-deal-row"><p class="mk-power ${diff>0?'up':diff<0?'down':''}">${diff?`${diff>0?'+':'−'}${hbNum(Math.abs(diff))} power`:'Same power'}<small>${diff?'than what you wear':'as what you wear'}</small></p><div class="hb-acts">${hbBtn(`Buy <span class="fg-gold">${mkCost(x)}</span>`,'mkBuy()','brass big',poor,poor?'You cannot afford this yet':'')}</div></div></div>
  <div class="mk-stage ${pip?'pip':''} ${drawMarket.face&&drawMarket.face!==mkFace?'turned':''}">${pip?`<canvas id="preview" width="800" height="600"></canvas>`:mkKeeper()}${chk.ok?x.traitText?`<p class="mk-note">${x.traitText.replace(/ · /g,', ').replace(/\+ \+/g,'and +')}</p>`:'':`<p class="mk-note shut">${chk.reason}</p>`}
   <div class="mk-side">${side('mkSwap()','⇄',pip?'Keeper':'Try on',pip?'Back to the shopkeeper':'See it on '+S.name)}${pip?side('look*=-1','↻','Turn','Turn around'):''}${x.source==='market'?side(`workshop(${x.cid})`,_fIco('bp_mystery',28),'Recipe','See how to craft it'):''}${trial&&!(S.tries.includes(x.cid)||S.trial>=0)?side('act(1,9)',_fIco('ui_arena',28),'Test','Fight one battle with it for free'):''}</div></div></section>`
}
const MK_SORT=['Sort','Rarest first','Cheapest first','Strongest first','I can wear','I can afford']
function mkShelves(items,n){
 const shown=items.slice(bagPage*MK_PER,bagPage*MK_PER+MK_PER)
 return `<section class="mk-stall"><span class="mk-wall">${mkArt('wall')}</span><span class="mk-awning">${mkArt('awning')}</span>
  ${items.length?`<div class="mk-shelves" onwheel="hbWheel(event,${n})">${seq(2).map(r=>`<div class="mk-shelf">${mkArt('plank')}${seq(4).map(k=>mkWare(shown[r*4+k],r*4+k)).join('')}</div>`).join('')}</div>`:`<div class="fg-empty big">${_fIco('ui_market',110)}${merch?'No ware by that name.':'Nothing on this stall right now.'}</div>`}
  <div class="mk-foot">${hbPager(bagPage,n)}<input type="search" id="lookup" class="fg-input" placeholder="Search the market" maxlength="25" oninput="searchItems(this.value)">${category===5?'':`<select onchange="fOrder=+this.value;setPage(0)" aria-label="Sort the wares">${MK_SORT.map((l,j)=>`<option value="${j}" ${j===fOrder?'selected':''}>${l}</option>`).join('')}</select><label class="fg-toggle ${ownedOnly?'on':''}"><input type="checkbox" ${ownedOnly?'checked':''} onchange="ownedOnly=this.checked;setPage(0)">New to me</label>`}</div></section>${mkMirror()}`
}
const mkStars=n=>`<span class="mk-stars" aria-hidden="true">${seq(5).map(j=>`<i class="${j<n?'lit':''}"></i>`).join('')}</span>`
function drawMarket(items,n){
 if(category===6||category===7)items=[]
 if(hubLast!=='market'){mkFace='man';mkUp=false}
 const t=new Date(),left=1440-(t.getUTCHours()*60+t.getUTCMinutes()),lv=mkStep()+1
 const enter=hubShell('market','The Market',category===3?`Deals end in ${Math.floor(left/60)} h ${left%60} min`:lv>1?`You pay ${mkLv().cut}% less here`:'Open all night',`${MK_AIR}<nav class="mk-post">${MK_STALLS.map(([l,ic],j)=>`<button class="${category===j?'on':''}" style="--i:${j}" onclick="mkGo(${j})">${_fIco(ic,30)}<b>${l}</b>${j===6&&mkFree()?'<sup>Free</sup>':''}</button>`).join('')}
   <button class="fg-btn mk-rank" onclick="mkUpgrade()" title="Better prices, deals, prizes and chests"><small>Market level ${lv}</small>${mkStars(lv)}<b>${S.shopEnd?`<span id="mkbuild">${timer6(left6('shop'))} left</span>`:lv<5?'Make it better':'As good as it gets'}</b></button></nav>
  <div class="mk-floor c${category} ${drawMarket.cat===category?'':'fresh'}">${category===6?mkWheelRoom():category===7?mkChestRoom():mkShelves(items,n)}</div>${mkUp?mkUpCard():''}`)
 drawMarket.cat=category;drawMarket.face=mkFace;mkManGo()
 if($('lookup'))$('lookup').value=merch
 if(enter)chime('bell')
}
function mkGo(j){if(mkBusy)return;tab(j);chime('page')}

/* ---------- Making the Market better ---------- */
let mkUp=false
function mkUpgrade(on=!mkUp){mkUp=on;chime('page');drawBag()}
addEventListener('keydown',e=>{if(e.key==='Escape'&&mkUp&&page==='inventory'&&screen===1&&!document.getElementById('ig-confirm')){e.preventDefault();e.stopImmediatePropagation();mkUpgrade(false)}},true)
function mkBuild(){
 if(S.shopEnd)return improve6('shop')
 const v=S.shop||1;if(v>=5||!pay(v*500))return
 S.shopEnd=now6()+dur6[v];save();chime('coin');drawBag()
}
function mkUpCard(){
 const lv=mkStep(),max=lv>3,rows=[['ui_gold_coin','Every price',l=>l.cut?`−${l.cut}%`:'Full'],['ui_quests','Daily deals',l=>`−${l.off}%`],['wild_clover','Gold on the wheel',l=>'×'+l.gold],['ui_chest','A top find for sure',l=>`Every ${l.sure}th`]]
 return `<div class="mk-veil" onclick="if(event.target===this)mkUpgrade(false)"><section class="mk-plaque mk-upcard" role="dialog" aria-label="Make the Market better"><button class="hb-shut" onclick="mkUpgrade(false)" aria-label="Close">×</button><h2>${max?'The finest market around':'Make the Market better'}</h2><p class="hb-say">Lower prices, deeper deals, richer prizes on the wheel and better gear in the chests.</p>
  <div class="mk-table"><span></span>${MK_LEVELS.map((_,j)=>`<b class="${j===lv?'now':j===lv+1?'next':''}"><small>Level</small>${j+1}</b>`).join('')}${rows.map(([ic,l,f])=>`<span>${_fIco(ic,30)}${l}</span>${MK_LEVELS.map((m,j)=>`<i class="${j===lv?'now':j===lv+1?'next':''}">${f(m)}</i>`).join('')}`).join('')}</div>
  ${max?'':S.shopEnd?`<p class="hb-say">Level ${lv+2} is being built. Come back any time.</p>${hbBtn(`<span>Finish now, ${skip6('shop')} gem${skip6('shop')===1?'':'s'}</span>`,'mkBuild()','jade big')}`:`<p class="hb-say">Building takes ${dur6[lv+1]<60?dur6[lv+1]+' seconds':dur6[lv+1]/60+' minutes'}. The Market stays open.</p>${hbBtn(`Build level ${lv+2} ${fgGold(500*(lv+1))}`,'mkBuild()','brass big',S.g<500*(lv+1))}`}</section></div>`
}

/* ---------- Buying ---------- */
let mkBusy=false
function mkBuy(n=1){
 const from=M.querySelector('.mk-ware.on .atlas-ico'),pic=from?.outerHTML,at=from&&mkAt(from),coins=S.g+S.a
 if(selection<0){const c=CONSUMABLE_CATALOG[-1000-selection];if(!pay(c.price*n))return;addCons(c.id,n);save();toast(`Bought ${n>1?n+' × ':''}${c.name}`);drawBag()}
 else act(1,7)
 if(S.g+S.a<coins){chime('coin');mkSoldAt=performance.now();if(mkFace!=='man'){mkFace='man';drawBag()}if(pic)mkFly(pic,at)} // the shopkeeper steps back in to take the coin
}
const mkAt=e=>{const g=G.getBoundingClientRect(),k=g.width/1280||1,b=e.getBoundingClientRect();return [(b.x+b.width/2-g.x)/k,(b.y+b.height/2-g.y)/k]}
// the ware hops off its shelf and into the Bag tab, a few coins jump the other way
function mkFly(pic,[x,y]){
 const bag=M.querySelector('[data-tab="bag"]');if(!bag||!fgMotion())return
 const [bx,by]=mkAt(bag),f=document.createElement('div');f.className='mk-fly';f.innerHTML=pic;G.append(f)
 f.animate([{transform:`translate(${x}px,${y}px) translate(-50%,-50%) scale(1)`},{transform:`translate(${x+(bx-x)*.35}px,${Math.min(y,by)-46}px) translate(-50%,-50%) scale(1.18) rotate(-14deg)`,offset:.45},{transform:`translate(${bx}px,${by}px) translate(-50%,-50%) scale(.2) rotate(28deg)`,opacity:.7}],{duration:640,easing:'cubic-bezier(.4,.1,.5,1)'}).onfinish=()=>{f.remove();bag.animate([{transform:'scale(1)'},{transform:'scale(1.13)'},{transform:'scale(1)'}],{duration:240})}
 for(let i=0;i<7;i++){const c=document.createElement('div');c.className='mk-fly';c.innerHTML=_fIco('ui_gold_coin',22);G.append(c);const a=-Math.PI*(.15+.7*rand()),d=50+rand()*60
  c.animate([{transform:`translate(${x}px,${y+30}px) translate(-50%,-50%) scale(.4)`,opacity:1},{transform:`translate(${x+cos(a)*d}px,${y+30+sin(a)*d}px) translate(-50%,-50%) rotate(180deg)`,opacity:1,offset:.45},{transform:`translate(${x+cos(a)*d*1.500}px,${y+110}px) translate(-50%,-50%) rotate(420deg)`,opacity:0}],{duration:560+rand()*240,easing:'ease-out'}).onfinish=()=>c.remove()}
 setTimeout(()=>document.querySelectorAll('.mk-fly').forEach(e=>e.remove()),1600)
}

/* ---------- The lucky wheel ---------- */
let mkTurn=0
const mkPt=(r,a)=>[(200+r*Math.sin(a)).toFixed(1),(200-r*Math.cos(a)).toFixed(1)]
function mkWheelArt(list){
 const n=list.length,st=Math.PI*2/n,R=197
 return `<svg class="mk-face" viewBox="0 0 400 400" aria-hidden="true"><defs><radialGradient id="mkSh" cx=".5" cy=".5" r=".5"><stop offset=".2" stop-color="#fff" stop-opacity=".14"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".86" stop-color="#000" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".62"/></radialGradient><radialGradient id="mkGo" gradientUnits="userSpaceOnUse" cx="200" cy="200" r="200"><stop offset=".2" stop-color="#8a5a1a"/><stop offset=".68" stop-color="#ffd76f"/><stop offset="1" stop-color="#b87a24"/></radialGradient></defs>
  ${list.map((p,i)=>{const [x0,y0]=mkPt(R,(i-.5)*st),[x1,y1]=mkPt(R,(i+.5)*st);return `<path d="M200 200L${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}Z" fill="${p.big?'url(#mkGo)':p.col}"/>`}).join('')}<circle cx="200" cy="200" r="${R}" fill="url(#mkSh)"/>${list.map((_,i)=>{const [u,v]=mkPt(R-1,(i-.5)*st);return `<path d="M200 200L${u} ${v}" stroke="#23110a" stroke-width="4.500"/><path d="M200 200L${u} ${v}" stroke="#e9bb68" stroke-width="1.800"/>`}).join('')}<circle cx="200" cy="200" r="${R-3}" fill="none" stroke="#e9bb68" stroke-width="1.500" stroke-opacity=".55"/></svg>
  ${list.map((p,i)=>`<span class="mk-prize ${p.big?'big':''}" style="--a:${i*360/n}deg">${_fIco(p.icon,84)}<b>${p.n}</b></span>`).join('')}`
}
const mkPay=c=>c.g?`${_fIco('ui_gold_coin',24)}${c.g}`:`${_fIco('ui_gems',24)}${c.d}`
function mkWheelRoom(){
 const list=mkWheel(),free=mkFree(),n=mkState().turns||0,at=free?0:n+1,from=Math.max(0,at-3),price=mkTurnPrice(n),poor=!free&&(S.g<(price.g||0)||S.d<(price.d||0))
 const share=(p,i)=>`<p data-prize="${i}" title="${p.name}">${_fIco(p.icon,p.big?66:42)}<b>${p.big?p.name:p.n}</b><small>${p.w}%</small></p>`
 return `<section class="mk-wheel"><span class="mk-glow"></span><div class="mk-disc" style="transform:rotate(${mkTurn}deg)">${mkWheelArt(list)}</div><span class="mk-hub">${_fIco('wild_clover',58)}</span><div class="mk-rim">${mkArt('wheel_rim')}${[...Array(24)].map((_,i)=>`<i style="--a:${i*15+7.5}deg;--i:${i}"></i>`).join('')}</div><span class="mk-pin">${mkArt('wheel_pointer')}</span></section>
 <section class="mk-plaque mk-luck"><h2>The lucky wheel</h2>
  <div class="mk-grand"><h4>Great prizes</h4>${list.map((p,i)=>p.big?share(p,i):'').join('')}</div>
  <div class="mk-minor">${list.map((p,i)=>p.big?'':share(p,i)).join('')}</div>
  <div class="mk-ladder"><h4>Your next turns</h4><div>${seq(5).map(k=>{const j=from+k,c=j?mkTurnPrice(j-1):null;return `<span class="${j<at?'done':j===at?'now':''}">${j<at?'<em>✓</em>':c?_fIco(c.g?'ui_gold_coin':'ui_gems',24):_fIco('wild_clover',26)}<b>${c?c.g||c.d:'Free'}</b></span>`}).join('')}</div></div>
  <p class="mk-sure">${free?'Your free turn is ready':`Next free turn in <b id="mkclock">${mkClock(mkWait())}</b>`}</p>
  <div class="hb-acts">${hbBtn(free?'Turn for free':`Turn <span class="fg-gold">${mkPay(price)}</span>`,'mkSpin()',free?'jade big':'brass big',poor,poor?'You cannot afford this yet':'')}</div></section>`
}
function mkSpin(){
 if(mkBusy)return
 const st=mkState(),n0=st.turns||0
 if(mkFree()){st.free=Date.now();st.turns=0}else{const c=mkTurnPrice(n0);if(!pay(c.g||0,0,c.d||0))return;st.turns=n0+1}
 // the prize is yours before the wheel moves, so closing the game loses nothing
 const list=mkWheel(),i=mkPick(list.map(p=>p.w)),p=list[i],got=p.give()||{};save()
 const n=list.length,wedge=360/n,want=((-i*wedge)%360+360)%360,off=(rand()-.5)*wedge*.7,from=mkTurn,to=from+360*6+((want-from%360)+360)%360+off
 const done=()=>{if(!mkBusy)return;mkBusy=false;mkTurn=to%360;const show=page==='inventory'&&screen===1&&category===6;if(show)drawBag();if(!show){toast('The wheel gave you '+(got.name||p.name));return}
  M.querySelector(`[data-prize="${i}"]`)?.classList.add('won');mkPrize({pic:_fIco(got.icon||p.icon,170),name:got.name||p.name,line:got.line||(p.big?'A great prize!':'It is yours'),col:p.big?'#ffd766':'#ffe9b8',big:p.big})}
 mkBusy=true
 const disc=M.querySelector('.mk-disc'),pin=M.querySelector('.mk-pin');M.querySelectorAll('.mk-luck button').forEach(b=>b.disabled=true)
 if(!disc||!fgMotion()){done();return}
 M.querySelector('.mk-wheel').classList.add('going')
 const T=5200,t0=performance.now(),ease=u=>1-Math.pow(1-u,3.4),guardT=setTimeout(done,T+1500);let peg=0
 const step=now=>{if(!mkBusy)return;const u=Math.min(1,(now-t0)/T),a=from+(to-from)*ease(u);if(!disc.isConnected){clearTimeout(guardT);done();return}
  disc.style.transform=`rotate(${a}deg)`;const k=Math.floor((a+wedge/2)/wedge)
  if(k!==peg){peg=k;chime('tick');pin.animate([{transform:'rotate(-17deg)'},{transform:'rotate(0)'}],{duration:130,easing:'ease-out'})}
  if(u<1)requestAnimationFrame(step);else{clearTimeout(guardT);setTimeout(done,380)}}
 requestAnimationFrame(step)
}

/* ---------- Chests ---------- */
// A closed chest, with its open base and its lid waiting underneath for the moment it opens
const mkChest=k=>`<span class="mk-chest ${k}"><span class="ch-base">${mkArt('chest_'+k+'_base')}</span><span class="ch-in"></span><span class="ch-lid">${mkArt('chest_'+k+'_lid')}</span><span class="ch-shut">${mkArt('chest_'+k+'_closed')}</span></span>`
function mkChestRoom(){
 return `<section class="mk-chests">${mkArt('plank')}${MK_CHESTS.map((c,i)=>{const n=mkState().opens[c.key]||0,sure=mkLv().sure,odds=mkOdds(c),left=sure-n%sure,best=c.odds.reduce((a,o,t)=>o?t:a,0),poor=c.gold?S.g<c.gold:S.d<c.gems
  return `<article class="mk-booth" style="--col:${c.col};--i:${i}"><span class="mk-beam"></span><button class="mk-stand" onclick="mkOpen(${i})" ${poor?'disabled':''} aria-label="Open the ${c.name}">${mkChest(c.key)}</button><div class="mk-plaque"><h2>${c.name}</h2><p class="hb-say">${c.say}</p><div class="mk-tiers">${odds.map((o,t)=>o?`<p style="--t:${colors[t]}"><span>${ITEM_TIERS[t].name}</span><s><i style="width:${o}%"></i></s><b>${o}%</b></p>`:'').join('')}</div><p class="mk-sure">${left===1?`The next one holds ${/^[AEIOU]/.test(ITEM_TIERS[best].name)?'an':'a'} <b>${ITEM_TIERS[best].name}</b> piece`:`<b>${ITEM_TIERS[best].name}</b> for certain within ${left} chests`}</p>${hbBtn(`Open <span class="fg-gold">${_fIco(c.gold?'ui_gold_coin':'ui_gems',24)}${c.gold||c.gems}</span>`,`mkOpen(${i})`,'brass big',poor)}</div></article>`}).join('')}</section>`
}
function mkOpen(i){
 if(mkBusy)return
 const c=MK_CHESTS[i];if(!pay(c.gold||0,0,c.gems||0))return
 const st=mkState(),n=st.opens[c.key]=(st.opens[c.key]||0)+1,best=c.odds.reduce((a,o,t)=>o?t:a,0),tier=n%mkLv().sure===0?best:mkPick(mkOdds(c)),def=mkChestItem(tier)
 grantItem(def.id);save()
 const x=item(def.cid)
 mkPrize({chest:c.key,pic:fgArt(def.id,200),name:x.name,line:`${titleOf(x)} ${x.slot?slots()[x.slot].replace(/ I+$/,'').toLowerCase():'weapon'}, power ${x.power}`,col:x.rar?colors[x.rar]:'#f0dcb4',big:tier>=3||tier===best})
}

/* ---------- The reveal ---------- */
// With a chest: it trembles, the lid flies off, light pours out and the piece rises. Without one: the prize simply rises. A click skips ahead.
function mkPrize(o){
 const end=()=>{if(page==='inventory'&&screen===1)drawBag()}
 if(!fgMotion()){chime('loot');toast('You got '+o.name);end();return}
 mkBusy=true
 const h=document.createElement('div');h.id='mkprize';h.className=o.chest?'shut':'';h.style.setProperty('--rim',o.col)
 h.innerHTML=`<div class="mp-veil"></div><div class="mp-rays"></div>${o.chest?`<div class="mp-chest">${mkChest(o.chest)}</div>`:''}<canvas width="1280" height="720"></canvas><div class="mp-out"><div class="mp-item">${o.pic}</div><h2>${o.name}</h2><p>${o.line}</p></div><div class="mp-flash"></div>`
 G.append(h);G.classList.add('fx-on')
 const cv=h.querySelector('canvas'),c=cv.getContext('2d'),box=h.querySelector('.mp-chest'),open=o.chest?1.35:.05;let t=0,last=0,did=0,over=false,P=[],knock=0
 const mote=(x,y,vx,vy,g,l,r,col)=>P.push({x,y,vx,vy,g,l,m:l,r,col})
 function pop(){if(did)return;did=1;h.className='open';chime(o.big?'win':'loot');if(o.chest)chime('lid')
  const y=o.chest?430:330;for(let i=0;i<(o.big?120:64);i++){const a=-Math.PI*(o.chest?.12+rand()*.76:rand()*2),s=170+rand()*(o.big?620:430);mote(640+(rand()-.5)*110,y,cos(a)*s,sin(a)*s,520,.7+rand()*1.1,1.4+rand()*3.200,rand()<.35?'#fff6d6':o.col)}}
 const keys0=e=>{e.stopImmediatePropagation();if(['Escape','Enter',' '].includes(e.key)){e.preventDefault();h.onclick()}}
 addEventListener('keydown',keys0,true)
 function close(){if(over)return;over=true;clearTimeout(guardT);removeEventListener('keydown',keys0,true);h.classList.add('gone');G.classList.remove('fx-on');mkBusy=false;end();setTimeout(()=>h.remove(),260)}
 function draw(dt){t+=dt
  if(box&&!did){const p=clamp(t/open,0,1),k=Math.floor(t/.3);if(k!==knock){knock=k;chime('knock')}const w=Math.pow(Math.abs(sin(t*Math.PI/.3)),3)*p;box.style.transform=`translate(-50%,-50%) translate(${sin(t*61)*5*w}px,${-7*w}px) rotate(${sin(t*47)*2.600*w}deg) scale(${1+.05*p})`;h.style.setProperty('--leak',p)}
  if(t>=open)pop()
  if(did&&rand()<.5)mote(640+(rand()-.5)*340,470,(rand()-.5)*24,-40-rand()*70,-20,1.3+rand(),1+rand()*2,o.col)
  c.clearRect(0,0,1280,720);c.globalCompositeOperation='lighter';P=P.filter(p=>(p.l-=dt)>0)
  for(const p of P){p.vy+=p.g*dt;p.vx*=1-.9*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const a=clamp(p.l/p.m,0,1),s=Math.hypot(p.vx,p.vy);c.globalAlpha=a;c.strokeStyle=c.fillStyle=p.col;if(s>120){c.lineWidth=p.r;c.lineCap='round';c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.03,p.y-p.vy*.03);c.stroke()}else{const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*2.600);g.addColorStop(0,'#fff');g.addColorStop(.3,p.col);g.addColorStop(1,p.col+'00');c.fillStyle=g;c.fillRect(p.x-p.r*3,p.y-p.r*3,p.r*6,p.r*6)}}
  c.globalAlpha=1;if(t>open+3.400)close()}
 const loop=n=>{if(over)return;const dt=last?Math.min(.05,(n-last)/1000):.016;last=n;draw(dt);requestAnimationFrame(loop)}
 const guardT=setTimeout(()=>{pop();close()},(open+5.500)*1000) // a hidden window stops the frames
 h.onclick=()=>{if(!did){t=open;pop()}else if(t>open+.45)close()}
 mkPrize.draw=draw;requestAnimationFrame(loop)
}
