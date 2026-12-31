// Bramblebound 0.9 - The Market: a stall in the lantern-lit village. Wares stand on shelves under an awning, a signpost leads from
// stall to stall, the shopkeeper stands on the cobbles (Pip takes his place to try things on), and the fair has a lucky wheel and
// three chests. The Market itself has five levels that make prices, deals, the wheel and the chests better.
// Everything here is paid with coins and gems earned by playing. The painted parts are in images/ui/market.

const MK_PER=8
const MK_STALLS=[['Weapons','wpn_g3_sun_axe'],['Armor','set_l_sunstrider_s4'],['Rare finds','ui_gems'],['Deals','ui_gold_coin'],['Arena','ui_arena_token'],['Potions','cons_heal_s'],['Lucky wheel','wild_clover'],['Chests','ui_chest'],['Repair parts','ui_durability_anvil']]
const mkArt=n=>`<img src="images/ui/market/${n}.webp?v=atlas162" alt="" draggable="false">`

/* ---------- Market levels ---------- */
// cut: off every price. off/deals: how deep a deal is and how many there are. The first one is the best deal and takes 15 more off.
// gold: the wheel's gold prizes. sure: this many chests of a kind hold its best tier for certain.
const MK_LEVELS=[
 {cut:0,off:25,deals:3,gold:1,sure:10},
 {cut:4,off:30,deals:4,gold:1.25,sure:9},
 {cut:8,off:35,deals:5,gold:1.5,sure:8},
 {cut:12,off:40,deals:6,gold:1.75,sure:7},
 {cut:16,off:45,deals:8,gold:2,sure:6}
]
const mkStep=()=>clamp((S.shop||1)-1,0,4)
const mkLv=()=>MK_LEVELS[mkStep()]

/* ---------- The wares ---------- */
// The stall changes by itself every twelve hours. In between it can be restocked for gold twice, and then not until the next change.
const MK_FRESH=12*36e5,MK_RESTOCK=[200,500]
// numbers that come out the same every time from the same seed, so a stock stays itself until it is changed
const mkSeeded=seed=>()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=(t+Math.imul(t^t>>>7,61|t))^t;return((t^t>>>14)>>>0)/4294967296}
// gloves and boots carry no class of their own: they belong to whoever wears the rest of their set
const mkClasses=c=>c.classes||ITEM_CATALOG.find(o=>o.setId&&o.setId===c.setId&&o.classes)?.classes||null
const mkWears=c=>{const k=mkClasses(c);return !k||k.some(hasClass)}
// pieces the Market does not make itself cost half as much again, those of the recipe book twice as much
const mkGuest=x=>!['market','arena'].includes(x.source)
function mkStockNow(){
 const st=mkState(),s=st.stock
 if(!s||(Date.now()-s.at>=MK_FRESH&&!mkBusy)){st.stock={at:Date.now(),seed:Math.floor(rand()*1e9),lv:S.lv,used:0};save()}
 return st.stock
}
const mkWait12=()=>Math.max(0,mkStockNow().at+MK_FRESH-Date.now())
let mkMade={}
function mkStock(){
 const s=mkStockNow(),k=mkStep(),key=[s.seed,s.lv,k,unlockedClasses()].join('|')
 if(mkMade.key===key)return mkMade
 const R=mkSeeded(s.seed),top=ITEM_TIERS.reduce((a,t,j)=>s.lv>=t.reqLv?j:a,0)
 // pieces close to your level turn up most, higher ones now and then
 // and what stood here before the last restock stays away as long as there is anything else
 const past=new Set(s.past||[]),weight=c=>[8,4,2,1,1][Math.abs(c.tier-top)]*(c.tier>top?.6:1)*(mkGuest(c)?.6:1)*(past.has(c.cid)?.004:1)
 const pool=ITEM_CATALOG.filter(c=>['market','craft','drop','chest'].includes(c.source)&&mkWears(c)).map(c=>[Math.pow(R(),1/weight(c)),c]).sort((a,b)=>b[0]-a[0]).map(a=>a[1])
 // never more than half of the weapons there are for you, so the next stock can be all new
 const arms=pool.filter(c=>!c.slot),weapons=arms.slice(0,Math.min(k>1?12:8,Math.floor(arms.length/2))),armour=pool.filter(c=>c.slot),first=[...new Set(armour.map(c=>c.slot))].map(j=>armour.find(c=>c.slot===j))
 const worn=[...first,...armour.filter(c=>!first.includes(c))].slice(0,16+(k>0?4:0)+(k>2?4:0))
 // the stall of rare finds never stands empty
 const shown=new Set([...weapons,...worn]),rare=[...shown].filter(c=>c.tier>1).length,finds=pool.filter(c=>c.tier>1&&!shown.has(c)).slice(0,Math.max(0,8-rare))
 const list=[...weapons,...worn,...finds].map(c=>c.cid),deals=list.map(i=>[R(),i]).sort((a,b)=>a[0]-b[0]).slice(0,MK_LEVELS[k].deals).map(a=>a[1])
 return mkMade={key,list,deals}
}
function mkRestock(){
 if(mkBusy)return
 const s=mkStockNow(),price=MK_RESTOCK[s.used];if(price===undefined)return toast('No more restocking until the next delivery')
 if(!pay(price))return
 s.past=mkStock().list;s.used++;s.parts={};s.seed=Math.floor(rand()*1e9);s.lv=S.lv;save();chime('coin');selection=-1;bagPage=0;drawMarket.cat=-1;drawBag()
}
// percent off a ware right now
const mkOff=x=>{if(offer(x)||x.cid!==x.i)return 0;const k=mkStock().deals.indexOf(x.cid);return k<0?0:mkLv().off+(k?0:15)}
const mkIsDeal=x=>mkOff(x)>0
// which icon of the bar a ware answers to
// weapons group by the class that swings them (six icons; one per weapon type would not fit the bar)
// with one or two classes there is room for every weapon type
const mkKindOf=x=>x.slot?'s'+x.slot:category===0?unlockedClasses().length>2?'c'+(x.classes?.[0]??0):'w'+x.subType:'s0'
let mkKind=''
// Everything on the stall you stand at. The bar draws its icons from this, so they stay when you look at one kind only.
function mkPool(){
 return category>4?[]:category===3?mkStock().deals.slice():itemsHere()
}
function mkList(){
 if(category===5)return itemsHere()
 if(category===8)return mkParts().map(p=>-3-MAT_BY_ID[p.id].idx)
 if(category===MK_SELL)return sellList()
 if(category>5)return []
 const s=mkStock();let ids=mkPool()
 if(mkKind){const only=ids.filter(i=>mkKindOf(item(i))===mkKind);if(only.length)ids=only;else mkKind=''}
 // the order you asked for; without one the deals stand first
 const deal=i=>{const d=s.deals.indexOf(i);return d<0?99:d}
 const order=(a,b)=>fOrder===1?item(b).rar-item(a).rar:fOrder===2?!!offer(item(a))-!!offer(item(b))||cost(item(a))-cost(item(b)):fOrder===3?item(b).power-item(a).power:0
 return ids.sort((a,b)=>order(a,b)||deal(a)-deal(b))
}
function mkSortBy(n){fOrder=fOrder===n?0:n;chime('page');setPage(0)}
function mkFirst(k){mkKind=mkKind===k?'':k;chime('page');setPage(0)}

/* ---------- Repair parts ---------- */
// Five of the eight materials that mend gear, five to ten of each. Other ones come with the next delivery or a restock.
const MK_PARTS={ironwood_ore:30,copper_shard:30,cinder_charcoal:60,heartwood:30,woven_sinew:30,amber_sap:35,gossamer_silk:35,spring_dew:30}
for(const id in MK_PARTS)if(MAT_BY_ID[id])MAT_BY_ID[id].source+=', sometimes the Market'
function mkParts(){
 const s=mkStockNow(),R=mkSeeded(s.seed+31)
 return Object.keys(MK_PARTS).map(id=>[R(),id,5+Math.floor(R()*6)]).sort((a,b)=>a[0]-b[0]).slice(0,5).map(([,id,n])=>({id,n:Math.max(0,n-(s.parts?.[id]||0)),of:n,price:Math.round(MK_PARTS[id]*(1-mkLv().cut/100))}))
}
const mkPartOf=i=>category===8&&i<0&&i>-1000?mkParts().find(p=>MAT_BY_ID[p.id].idx===-3-i):null
function mkPartBuy(n){
 const p=mkPartOf(selection);if(!p||p.n<1)return false
 n=Math.min(n,p.n);if(!pay(p.price*n))return false
 const s=mkStockNow();(s.parts??={})[p.id]=(s.parts[p.id]||0)+n;addMat(p.id,n);questDid('buy');save();toast(`Bought ${n} × ${MAT_BY_ID[p.id].name}`);drawBag();return true
}

/* ---------- Prizes ---------- */
// w = chances out of 100. "give" hands the prize over and may say more about it.
// The wheel carries eight prizes. They change with the Market's stock, and a better Market puts richer ones on it.
function mkWheel(){
 const k=mkStep(),gold=n=>goldPay(n*mkLv().gold,50),small=gold(400),big=gold(2000),gems=3+Math.floor(k/2),heap=16+3*k,rare=Math.floor((k+1)/2),top=k>1?3:2
 const R=mkSeeded(mkStockNow().seed+7),take=(pool,n)=>{pool=pool.slice();return [...Array(n)].map(()=>pool.splice(Math.floor(R()*pool.length),1)[0])}
 const drink=(id,n)=>({icon:id,n:'×'+n,name:n+' '+CONS_BY_ID[id].name+(n>1?'s':''),give(){addCons(id,n)}})
 const stuff=(id,n)=>({icon:id,n:'×'+n,name:n+' '+MAT_BY_ID[id].name+(n>1?'s':''),give(){addMat(id,n)}})
 const gems0={icon:'ui_gems',n:'×'+gems,name:gems+' gems',give(){S.d+=gems}}
 const everyday=take([drink('cons_heal_s',3+Math.floor(k/2)),drink('cons_sp_s',2+Math.floor(k/2)),drink('cons_antidote',3),drink('cons_rage',2+Math.floor(k/2)),drink('cons_shield',2+Math.floor(k/2)),drink('cons_crit',2),drink('cons_repair_kit',k>2?2:1),stuff('whetstone',4+k),stuff('ironwood_ore',6+2*k),gems0],4)
 const gear=take(ITEM_CATALOG.filter(c=>c.tier===top&&mkWears(c)&&['market','chest','drop'].includes(c.source)),1)[0]
 const great=take([
  {icon:'ui_gold_coin',n:hbNum(big),name:hbNum(big)+' gold',give(){S.g+=big}},
  {icon:'bp_mystery',n:'',name:'A blueprint',give(){const id=rollBlueprintDrop(Math.min(4,1+Math.floor(S.clears/25)));if(!id){S.g+=goldPay(1500,50);return {name:hbNum(goldPay(1500,50))+' gold',line:'You already know every blueprint for now',icon:'ui_gold_coin'}}unlockBlueprint(id,true);const d=ITEM_BY_ID[id]||ARROW_BY_ID[id];return {line:'Blueprint: '+d.name,icon:blueprintIconId(d)}}},
  {icon:'ui_gems',n:'×'+heap,name:heap+' gems',give(){S.d+=heap}},
  {icon:'ui_arena_token',n:'×'+(8+3*k),name:(8+3*k)+' arena tokens',give(){S.a+=8+3*k}},
  ...(gear?[{icon:gear.id,n:'',name:gear.name,give(){grantItem(gear.id);return {line:'A new piece for your Bag'}}}]:[]),
  stoneAt()==='whetstone'?stuff('ward_scroll',2):stoneAt()==='sunstone'||k<3?stuff('sunstone',2+Math.floor(k/2)):stuff('astral_core',1)
 ],3)
 const coin={icon:'ui_gold_coin',n:hbNum(small),name:hbNum(small)+' gold',give(){S.g+=small}}
 const put=(p,w,col,big)=>({...p,w,col,big})
 return [put(coin,30-2*k-rare,'#a63a33'),put(everyday[0],17,'#1c6b66'),put(great[0],5+k,'#d59a35',1),put(everyday[1],14,'#5b3a86'),put(everyday[2],15,'#2f5f9a'),put(great[1],6+k,'#d59a35',1),put(everyday[3],10,'#1c6b66'),put(great[2],3+rare,'#d59a35',1)]
}
const MK_CHESTS=[
 {key:'oak',name:'Oak Chest',gold:450,odds:[70,27,3,0,0],col:'#ffc46a',say:'Everyday gear with a rare surprise'},
 {key:'silver',name:'Silver Chest',gems:18,odds:[0,70,26,4,0],col:'#9fd8ff',say:'Rare gear or better, every time'},
 {key:'star',name:'Star Chest',gems:45,odds:[0,0,66,28,6],col:'#d9a5ff',say:'Epic gear or better, every time'}
]
// each Market level moves 5 chances from a chest's lowest tier to the two above it
const mkOdds=c=>{const k=mkStep(),a=c.odds.findIndex(o=>o);return c.odds.map((o,t)=>o+(t===a?-5*k:t===a+1?3*k:t===a+2?2*k:0))}
const mkState=()=>{const s=S.mk??={opens:{}};s.opens??={};return s}
const mkPick=ws=>{let r=rand()*ws.reduce((a,b)=>a+b,0);for(let i=0;i<ws.length;i++)if((r-=ws[i])<0)return i;return ws.findIndex(w=>w>0)}
// One free turn every eight hours. After it a turn costs gold once, then gems, a little more every time, until the next free one is ready.
const MK_REST=8*36e5
const mkWait=()=>Math.max(0,Math.min(MK_REST,(mkState().free||0)+MK_REST-Date.now()))
const mkFree=()=>mkWait()===0
const mkTurnPrice=n=>n?{d:Math.min(30,5*n)}:{g:800}
const mkClock=ms=>{const m=Math.ceil(ms/6e4);return m>59?`${Math.floor(m/60)} h ${m%60} min`:m+' min'}
setInterval(()=>{const e=document.getElementById('mkclock'),b=document.getElementById('mkbuild');if(b&&S.shopEnd)b.textContent=timer6(left6('shop'))+' left';const f=document.getElementById('mkfresh');if(f&&!mkBusy){if(!mkWait12()){selection=-1;drawBag()}else f.textContent=mkClock(mkWait12())}if(!e||mkBusy)return;if(mkFree())drawBag();else e.textContent=mkClock(mkWait())},1000)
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
const mkManSheet=k=>{const s=MK_MAN[k];if(!s.img){s.img=new Image();s.img.src=artUrl(`images/ui/market/merchant_${k}.webp?v=atlas162`)}return s.img}
const mkKeeper=()=>`<span class="mk-man" aria-hidden="true"><canvas width="${MK_MAN.w}" height="${MK_MAN.h}"></canvas></span>`
function mkManDraw(now){
 const cv=M.querySelector('.mk-man canvas');if(!cv)return false
 const still=!fgMotion(),len=MK_MAN.sold.n/MK_MAN.sold.fps,t=still?1e9:(now-mkSoldAt)/1000,sold=t>=0&&t<len
 if(t>=len&&t<len+1&&mkIdleAt<mkSoldAt)mkIdleAt=mkSoldAt+len*1000 // the clip ends in the pose the loop begins with
 const k=still?0:Math.floor((now-mkIdleAt)/1000*MK_MAN.idle.fps)%MK_MAN.idle.n,s=Math.floor(t*MK_MAN.sold.fps),mix=sold?clamp(t/.18,0,1):t<len+.25?clamp(1-(t-len)/.25,0,1):0
 const key=k+'|'+(mix?s+'|'+mix.toFixed(2):''),idle=mkManSheet('idle'),clip=mkManSheet('sold')
 if(cv._key===key||!idle.complete||!idle.naturalWidth)return true
 const c=cv.getContext('2d'),put=(im,i)=>{const w=im.naturalWidth/10,h=im.naturalHeight/(im===idle?6:3);c.drawImage(im,(i%10)*w,Math.floor(i/10)*h,w,h,0,0,MK_MAN.w,MK_MAN.h)};cv._key=key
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
// the price, with the old one struck through when the ware is a deal
const mkCost=x=>offer(x)?`${_fIco('ui_arena_token',22)}${x.arenaCost}`:`${_fIco('ui_gold_coin',22)}${mkIsDeal(x)?`<s>${hbNum(fullCost(x))}</s>`:''}${hbNum(cost(x))}`
// the rosette on a deal; the best one of the day wears a bigger one with its name under it
const mkBurst=(off,best)=>`<i class="mk-deal ${best?'best':''}"><b>-${off}%</b>${best?'<small>Best deal</small>':''}</i>`
function mkWare(i,j){
 if(i===undefined)return '<span class="mk-ware none"></span>'
 if(sellOf(i))return sellWare(i,j)
 const on=selection===i?'on':'',part=mkPartOf(i)
 if(part){const m=MAT_BY_ID[part.id];return `<button class="mk-ware ${on} ${part.n?'':'shut'}" data-grade="${m.rar||0}" style="--j:${j};--rim:${m.col}" onclick="pick(${i})" title="${m.name}, ${part.n} of ${part.of} left"><span class="mk-pic">${_fIco(m.id,104)}</span><span class="mk-left">${part.n?part.n+' left':'Sold out'}</span><span class="mk-board"><b>${m.name}</b><em class="${S.g<part.price?'short':''}">${_fIco('ui_gold_coin',20)}${part.price}</em></span></button>`}
 if(i<0){const c=CONSUMABLE_CATALOG[-1000-i],left=consLeft(c);return `<button class="mk-ware ${on} ${left?'':'shut'}" style="--j:${j};--rim:${c.col}" onclick="pick(${i})" title="${c.name}"><span class="mk-pic">${_fIco(c.id,104)}</span><span class="mk-left">${left?left+' left':'Sold out'}</span><span class="mk-board"><b>${c.name}</b><em class="${consPoor(c)?'short':''}">${_fIco(c.gems?'ui_gems':'ui_gold_coin',20)}${c.gems||c.price}</em></span></button>`}
 const x=item(i),off=mkOff(x),best=off&&mkStock().deals[0]===i,poor=offer(x)?S.a<x.arenaCost:S.g<cost(x),own=ownsCatalogItem(i),ok=canEquipItem(x).ok
 return `<button class="mk-ware ${on} ${ok?'':'shut'} ${off?'deal':''} ${best?'best':''}" data-grade="${x.rar}" style="--j:${j};--rim:${colors[x.rar]}" onclick="pick(${i})" title="${x.name}, ${titleOf(x)}, level ${x.reqLv}, power ${x.power}${off?`. ${off}% off until the next delivery`:''}${own?'. You own one':''}">${off?'<span class="mk-shine" aria-hidden="true"></span>':''}<span class="mk-pic">${_fIco(x.id,110)}</span><span class="mk-board">${own?'<i class="mk-own">✓</i>':''}<b>${x.name}</b><em class="${poor?'short':''}">${mkCost(x)}</em></span>${off?mkBurst(off,best):''}</button>`
}
// What is picked and what it costs, above the shopkeeper on the cobbles. The round button lets Pip step in and try it on.
function mkMirror(){
 const i=selection,side=(fn,ic,l,t)=>`<button onclick="${fn}" title="${t}"><span>${ic}</span><b>${l}</b></button>`
 if(category===MK_SELL)return sellMirror()
 const part=mkPartOf(i)
 if(part){
  const m=MAT_BY_ID[part.id],all=Math.min(5,part.n),need=S.bag.reduce((n,id)=>n+(item(id).i>=0&&getRepairCost(id)?.inputs[part.id]||0),0)
  return `<section class="mk-try"><div class="mk-plaque" style="--rim:${m.col}"><h2>${m.name}</h2><p class="hb-kind">You have <b class="hb-n">${hbNum(getMat(m.id))}</b>${need?`, your worn gear needs <b class="hb-n">${need}</b>`:''}</p><p class="hb-say">${m.desc}</p><p class="hb-kind">${part.n} of ${part.of} left in this delivery</p><div class="hb-acts row">${hbBtn(part.n?`Buy ${fgGold(part.price)}`:'Sold out','mkBuy()','brass big',!part.n||S.g<part.price)}${all>1?hbBtn(`${all===5?'Five':all} ${fgGold(part.price*all)}`,`mkBuy(${all})`,'plain big',S.g<part.price*all):''}</div></div><div class="mk-stage">${mkKeeper()}</div>${mkDelivery()}</section>`
 }
 if(i<0){
  const c=CONSUMABLE_CATALOG[-1000-i],some=c&&!c.gems?Math.min(5,consLeft(c)):0;if(!c)return `<section class="mk-try"><div class="mk-stage">${mkKeeper()}</div>${mkDelivery()}</section>`
  return `<section class="mk-try"><div class="mk-plaque" style="--rim:${c.col}"><h2>${c.name}</h2><p class="hb-kind">You have <b class="hb-n">${hbNum(getCons(c.id))}</b></p>${consNote(c)}<p class="hb-say">${c.desc}</p><div class="hb-acts row">${hbBtn(`Buy ${consPrice(c)}`,'mkBuy()','brass big',consPoor(c))}${some>1?hbBtn(`${some===5?'Five':some} ${consPrice(c,some)}`,`mkBuy(${some})`,'plain big',consPoor(c,some)):''}</div></div><div class="mk-stage">${mkKeeper()}</div>${mkDelivery()}</section>`
 }
 const x=item(i),chk=canEquipItem(x),poor=offer(x)?S.a<x.arenaCost:S.g<cost(x),p=s=>s[0]*8+s[1]*5+s[2]+s[3]*2+s[4]+s[5]+s[6],diff=p(stats(dress))-bpNow(),trial=!x.slot&&chk.ok,pip=mkFace==='pip'
 return `<section class="mk-try" data-grade="${x.rar}" style="--rim:${colors[x.rar]}"><div class="mk-plaque"><h2>${x.name}</h2><p class="hb-kind">${titleOf(x)} ${x.slot?slots()[x.slot].replace(/ I+$/,'').toLowerCase():'weapon'}, <span class="${S.lv>=x.reqLv||x.bypassLv?'':'short'}">level ${x.reqLv}</span></p>${hbFacts(x).html}
  <div class="mk-deal-row"><p class="mk-power ${diff>0?'up':diff<0?'down':''}">${diff?`${diff>0?'+':'−'}${hbNum(Math.abs(diff))} power`:'Same power'}<small>${diff?'than what you wear':'as what you wear'}</small></p><div class="hb-acts">${hbBtn(`Buy <span class="fg-gold">${mkCost(x)}</span>`,'mkBuy()','brass big',poor,poor?'You cannot afford this yet':'')}</div></div></div>
  <div class="mk-stage ${pip?'pip':''} ${drawMarket.face&&drawMarket.face!==mkFace?'turned':''}">${pip?`<canvas id="preview" width="800" height="600"></canvas>`:mkKeeper()}${chk.ok?x.traitText?`<p class="mk-note">${x.traitText.replace(/ · /g,', ').replace(/\+ \+/g,'and +')}</p>`:'':`<p class="mk-note shut">${chk.reason}</p>`}
   <div class="mk-side">${side('mkSwap()','⇄',pip?'Keeper':'Try on',pip?'Back to the shopkeeper':'See it on '+S.name)}${pip?side('look*=-1','↻','Turn','Turn around'):''}${x.source==='market'?side(`workshop(${x.cid})`,_fIco('bp_mystery',28),'Recipe','See how to craft it'):''}${trial&&!(S.tries.includes(x.cid)||S.trial>=0)?side('act(1,9)',_fIco('ui_arena',28),'Test','Fight one battle with it for free'):''}</div></div>${mkDelivery()}</section>`
}
const MK_SORTS=[['ui_sp_star','Rarest first'],['ui_gold_coin','Cheapest first'],['ui_arena','Strongest first']]
// When the next delivery comes, and the button that brings one now. It sits off the board, under the shopkeeper.
function mkDelivery(){
 const s=mkStockNow(),price=MK_RESTOCK[s.used]
 return `<div class="mk-delivery"><div class="mk-new"><small>New wares in</small><b id="mkfresh">${mkClock(mkWait12())}</b></div><button class="mk-restock" onclick="mkRestock()" ${price===undefined||S.g<price?'disabled':''} title="${price===undefined?'Both restocks are used. The next delivery brings them back':'Change every ware now'}">${price===undefined?'No restocks left':`<span>Restock</span>${_fIco('ui_gold_coin',20)}<b>${price}</b>`}</button></div>`
}
// The bar under the shelves: one icon for each kind of ware (a click shows only that kind, another click everything), and three ways to sort.
function mkBar(){
 if(category===5)return `<div class="mk-foot"><p class="mk-always">Only a few of each a day. Brew more at the Forge</p></div>`
 if(category===MK_SELL)return `<div class="mk-foot"><p class="mk-always">He buys monster parts and ingredients. The rarer, the better he pays</p></div>`
 if(category===8)return `<div class="mk-foot"><p class="mk-always">Parts for mending gear. Other ones come with every delivery</p></div>`
 const kinds=new Map();for(const i of mkPool().sort((a,b)=>item(a).slot-item(b).slot||a-b)){const x=item(i),k=mkKindOf(x);if(!kinds.has(k))kinds.set(k,x)}
 const name=x=>x.slot?slots()[x.slot].replace(/ I+$/,''):category===0?unlockedClasses().length>2?jobs()[x.classes?.[0]??0]+' weapons':'this weapon type':'Weapons'
 return `<div class="mk-foot"><div class="mk-kinds">${[...kinds].map(([k,x])=>`<button class="${mkKind===k?'on':''}" onclick="mkFirst('${k}')" aria-pressed="${mkKind===k}" title="${mkKind===k?'Show everything again':'Only '+name(x)}">${_fIco(x.id,40)}</button>`).join('')}</div>
  <div class="mk-sorts">${MK_SORTS.map(([ic,l],j)=>`<button class="${fOrder===j+1?'on':''}" onclick="mkSortBy(${j+1})" aria-pressed="${fOrder===j+1}" title="${l}">${_fIco(ic,28)}</button>`).join('')}</div></div>`
}
function mkShelves(items,n){
 const shown=items.slice(bagPage*MK_PER,bagPage*MK_PER+MK_PER)
 const arrow=d=>{const to=bagPage+d;return n>1?`<button class="mk-turn ${d<0?'back':'on'}" onclick="setPage(${to})" ${to<0||to>=n?'disabled':''} aria-label="${d<0?'Previous':'Next'} shelf">${mkArt('arrow')}</button>`:''}
 return `<section class="mk-stall"><span class="mk-wall">${mkArt('wall')}</span><span class="mk-awning">${mkArt('awning')}</span>
  <div class="mk-bay">${items.length?`<div class="mk-shelves" onwheel="hbWheel(event,${n})">${seq(2).map(r=>`<div class="mk-shelf">${mkArt('plank')}${seq(4).map(k=>mkWare(shown[r*4+k],r*4+k)).join('')}</div>`).join('')}</div>`:`<div class="fg-empty big">${_fIco('ui_market',110)}${category===MK_SELL?'You have no parts or ingredients to sell. Win battles and break things on the field to gather some.':'Nothing on this stall until the next delivery.'}</div>`}${arrow(-1)}${arrow(1)}${n>1?`<div class="mk-dots" aria-label="Shelf ${bagPage+1} of ${n}">${seq(n).map(j=>`<i class="${j===bagPage?'lit':''}"></i>`).join('')}</div>`:''}</div>
  ${mkBar()}</section>${mkMirror()}`
}
const mkStars=n=>`<span class="mk-stars" aria-hidden="true">${seq(5).map(j=>`<i class="${j<n?'lit':''}"></i>`).join('')}</span>`
function drawMarket(items,n){
 if(category===6||category===7||category===MK_ASK)items=[]
 if(hubLast!=='market'){mkFace='man';mkUp=false}
 const lv=mkStep()+1,pct=S.shopEnd?clamp(Math.round((1-left6('shop')/dur6[S.shop||1])*100),3,100):0
 const enter=hubShell('market','The Market',category===3?`These deals end in ${mkClock(mkWait12())}`:lv>1?`You pay ${mkLv().cut}% less here`:'Open all night',`${MK_AIR}<nav class="mk-post">${MK_STALLS.map(([l,ic],j)=>`<button class="${category===j?'on':''}" style="--i:${j};order:${j===8?55:j===MK_SELL?56:j===MK_ASK?57:j*10}" onclick="mkGo(${j})">${_fIco(ic,30)}<b>${l}</b>${j===6&&mkFree()?'<sup>Free</sup>':j===MK_ASK&&reqReady()?'<sup>Ready</sup>':''}</button>`).join('')}
   <button class="fg-btn mk-rank ${S.shopEnd?'building':lv<5&&S.g>=500*lv?'can':''}" onclick="mkUpgrade()" title="Better prices, deals, prizes and chests"><span class="mk-anvil">${_fIco('ui_durability_anvil',46)}${lv<5?'<u aria-hidden="true"></u>':''}</span><span class="mk-lvl"><small>Market</small><b>Level ${lv}</b></span>${mkStars(lv)}${S.shopEnd?`<s><i style="width:${pct}%"></i></s><em id="mkbuild">${timer6(left6('shop'))} left</em>`:`<em>${lv<5?'Upgrade':'Fully built'}</em>`}</button></nav>
  <div class="mk-floor c${category} ${drawMarket.cat===category?'':'fresh'}">${category===6?mkWheelRoom():category===7?mkChestRoom():category===MK_ASK?reqRoom():mkShelves(items,n)}</div>${mkUp?mkUpCard():''}`)
 drawMarket.cat=category;drawMarket.face=mkFace;mkManGo()
 if($('lookup'))$('lookup').value=merch
 if(enter)chime('bell')
}
function mkGo(j){if(mkBusy)return;if(j===4)return arShop();mkKind='';tab(j);chime('page')}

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
 const lv=mkStep(),max=lv>3,rows=[['ui_gold_coin','Every price',l=>l.cut?`−${l.cut}%`:'Full'],['ui_quests','Deals on the shelves',l=>`${l.deals} at −${l.off}%`],['wild_clover','Gold on the wheel',l=>'×'+l.gold],['ui_chest','A top find for sure',l=>`Every ${l.sure}th`]]
 return `<div class="mk-veil" onclick="if(event.target===this)mkUpgrade(false)"><section class="mk-plaque mk-upcard" role="dialog" aria-label="Make the Market better"><button class="hb-shut" onclick="mkUpgrade(false)" aria-label="Close">×</button><h2>${max?'The finest market around':'Make the Market better'}</h2><p class="hb-say">Lower prices, deeper deals, richer prizes on the wheel and better gear in the chests.</p>
  <div class="mk-table"><span></span>${MK_LEVELS.map((_,j)=>`<b class="${j===lv?'now':j===lv+1?'next':''}"><small>Level</small>${j+1}</b>`).join('')}${rows.map(([ic,l,f])=>`<span>${_fIco(ic,30)}${l}</span>${MK_LEVELS.map((m,j)=>`<i class="${j===lv?'now':j===lv+1?'next':''}">${f(m)}</i>`).join('')}`).join('')}</div>
  ${max?'':S.shopEnd?`<p class="hb-say">Level ${lv+2} is being built. Come back any time.</p>${hbBtn(`<span>Finish now, ${skip6('shop')} gem${skip6('shop')===1?'':'s'}</span>`,'mkBuild()','jade big')}`:`<p class="hb-say">Building takes ${dur6[lv+1]<60?dur6[lv+1]+' seconds':dur6[lv+1]/60+' minutes'}. The Market stays open.</p>${hbBtn(`Build level ${lv+2} ${fgGold(500*(lv+1))}`,'mkBuild()','brass big',S.g<500*(lv+1))}`}</section></div>`
}

/* ---------- Buying ---------- */
let mkBusy=false
function mkBuy(n=1){
 const from=M.querySelector('.mk-ware.on .atlas-ico'),pic=from?.outerHTML,at=from&&mkAt(from),coins=S.g+S.a+S.d
 if(mkPartOf(selection)){if(!mkPartBuy(n))return}
 else if(selection<0){const c=CONSUMABLE_CATALOG[-1000-selection];if(!consBuy(c,n))return;toast(`Bought ${n>1?n+' × ':''}${c.name}`);drawBag()}
 else act(1,7)
 if(S.g+S.a+S.d<coins){chime('coin');mkSoldAt=performance.now();if(mkFace!=='man'){mkFace='man';drawBag()}if(pic)mkFly(pic,at)} // the shopkeeper steps back in to take the coin
}
const mkAt=e=>{const g=G.getBoundingClientRect(),k=g.width/VW||1,b=e.getBoundingClientRect();return [(b.x+b.width/2-g.x)/k,(b.y+b.height/2-g.y)/k]}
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
 mkWheelRoom.seed=mkStockNow().seed
 const list=mkWheel(),free=mkFree(),n=mkState().turns||0,at=free?0:n+1,from=Math.max(0,at-3),price=mkTurnPrice(n),poor=!free&&(S.g<(price.g||0)||S.d<(price.d||0))
 const share=(p,i)=>`<p data-prize="${i}" title="${p.name}">${_fIco(p.icon,p.big?66:42)}<b>${p.big?p.name:p.n}</b><small>${p.w}%</small></p>`
 return `<section class="mk-wheel"><span class="mk-glow"></span><div class="mk-disc" style="transform:rotate(${mkTurn}deg)">${mkWheelArt(list)}</div><span class="mk-hub">${_fIco('wild_clover',58)}</span><div class="mk-rim">${mkArt('wheel_rim')}${[...Array(24)].map((_,i)=>`<i style="--a:${i*15}deg;--i:${i}"></i>`).join('')}</div><span class="mk-pin">${mkArt('wheel_pointer')}</span></section>
 <section class="mk-plaque mk-luck"><h2>The lucky wheel</h2><p class="mk-change">New prizes with every delivery</p>
  <div class="mk-grand"><h4>Great prizes</h4>${list.map((p,i)=>p.big?share(p,i):'').join('')}</div>
  <div class="mk-minor">${list.map((p,i)=>p.big?'':share(p,i)).join('')}</div>
  <div class="mk-ladder"><h4>Your next turns</h4><div>${seq(5).map(k=>{const j=from+k,c=j?mkTurnPrice(j-1):null;return `<span class="${j<at?'done':j===at?'now':''}">${j<at?'<em>✓</em>':c?_fIco(c.g?'ui_gold_coin':'ui_gems',24):_fIco('wild_clover',26)}<b>${c?c.g||c.d:'Free'}</b></span>`}).join('')}</div></div>
  <p class="mk-sure">${free?'Your free turn is ready':`Next free turn in <b id="mkclock">${mkClock(mkWait())}</b>`}</p>
  <div class="hb-acts">${hbBtn(free?'Turn for free':`Turn <span class="fg-gold">${mkPay(price)}</span>`,'mkSpin()',free?'jade big':'brass big',poor,poor?'You cannot afford this yet':'')}</div></section>`
}
function mkSpin(){
 if(mkBusy)return
 if(mkStockNow().seed!==mkWheelRoom.seed)return drawBag() // new prizes came in while you looked
 const st=mkState(),n0=st.turns||0
 if(mkFree()){st.free=Date.now();st.turns=0}else{const c=mkTurnPrice(n0);if(!pay(c.g||0,0,c.d||0))return;st.turns=n0+1}
 // the prize is yours before the wheel moves, so closing the game loses nothing
 const list=mkWheel(),i=mkPick(list.map(p=>p.w)),p=list[i],got=p.give()||{};questDid('spin');save()
 const n=list.length,wedge=360/n,want=((-i*wedge)%360+360)%360,off=(rand()-.5)*wedge*.7,from=mkTurn,to=from+360*6+((want-from%360)+360)%360+off
 const done=()=>{if(!mkBusy)return;mkBusy=false;mkTurn=to%360;const show=page==='inventory'&&screen===1&&category===6;if(show)drawBag();if(!show){toast('The wheel gave you '+(got.name||p.name));return}
  M.querySelector(`[data-prize="${i}"]`)?.classList.add('won');mkPrize({pic:_fIco(got.icon||p.icon,190),name:got.name||p.name,line:got.line||(p.big?'A great prize!':'It is yours'),col:p.big?'#ffd766':'#ffe9b8',big:p.big})}
 mkBusy=true
 const disc=M.querySelector('.mk-disc'),pin=M.querySelector('.mk-pin');M.querySelectorAll('.mk-luck button').forEach(b=>b.disabled=true)
 if(!disc){done();return}
 M.querySelector('.mk-wheel').classList.add('going')
 const T=5200,t0=performance.now(),ease=u=>1-Math.pow(1-u,3.4),guardT=setTimeout(done,T+1500);let peg=0
 const step=now=>{if(!mkBusy)return;const u=Math.min(1,(now-t0)/T),a=from+(to-from)*ease(u);if(!disc.isConnected){clearTimeout(guardT);done();return}
  disc.style.transform=`rotate(${a}deg)`;const k=Math.floor((a+wedge/2)/wedge)
  if(k!==peg){peg=k;chime('tick');pin.animate([{transform:'rotate(-17deg)'},{transform:'rotate(0)'}],{duration:130,easing:'ease-out'})}
  if(u<1)requestAnimationFrame(step);else{clearTimeout(guardT);setTimeout(done,380)}}
 requestAnimationFrame(step)
}

/* ---------- Chests ---------- */
// A closed chest, with its lid standing open behind its base and a heap inside, waiting for the moment it opens
// The treasure inside an open chest, heaped in three rows: [icon, across, size, lean, height]. Back rows sit higher and dimmer.
const MK_HEAP=[
 ...[[20,20,-22,30],[33,23,12,48],[50,22,-6,58],[66,23,18,46],[80,20,-14,28]].map(p=>['ui_gold_coin',...p,'far']),
 ['ui_gems',41,24,-18,40,'far'],['ui_gems',73,22,20,30,'far'],
 ...[[11,24,16,8],[26,28,-10,18],[43,29,8,28],[59,28,-18,30],[74,27,12,16],[89,23,-8,6]].map(p=>['ui_gold_coin',...p,'']),
 ['ui_gems',18,22,-14,12,''],['ui_gems',66,27,10,12,''],
 ...[[5,26,-12,-12],[19,30,14,-6],[35,31,-6,2],[51,33,10,6],[67,31,-14,0],[82,29,6,-8],[95,25,-4,-14]].map(p=>['ui_gold_coin',...p,'']),
 ['ui_gems',28,24,-16,8,''],['ui_gems',76,22,14,14,'']]
const mkChest=k=>`<span class="mk-chest ${k}"><span class="ch-lid">${mkArt('chest_'+k+'_lid')}</span><span class="ch-base">${mkArt('chest_'+k+'_base')}<span class="ch-loot">${MK_HEAP.map(([ic,x,s,r,y,f])=>`<i class="${f}" style="left:${x}%;--s:${s};--y:${y};rotate:${r}deg">${_fIco(ic,48)}</i>`).join('')}</span><span class="ch-in"></span></span><span class="ch-shut">${mkArt('chest_'+k+'_closed')}</span></span>`
// the finest pieces that can come out of this chest
const mkPeek=c=>{const top=mkOdds(c).reduce((a,o,t)=>o?t:a,0),fits=ITEM_CATALOG.filter(d=>['chest','drop','market'].includes(d.source)&&mkWears(d)),best=[...fits.filter(d=>d.tier===top),...fits.filter(d=>d.tier===top-1)]
 return best.sort((a,b)=>(b.source==='chest')-(a.source==='chest')||b.tier-a.tier).slice(0,5)}
function mkChestRoom(){
 return `<section class="mk-chests">${mkArt('plank')}${MK_CHESTS.map((c,i)=>{const n=mkState().opens[c.key]||0,sure=mkLv().sure,odds=mkOdds(c),left=sure-n%sure,best=c.odds.reduce((a,o,t)=>o?t:a,0),price=c.gold||c.gems,have=c.gold?S.g:S.d,poor=have<price,coin=c.gold?'ui_gold_coin':'ui_gems'
  return `<article class="mk-booth" style="--col:${c.col};--i:${i}"><span class="mk-beam"></span><button class="mk-stand" onclick="mkOpen(${i})" ${poor?'disabled':''} aria-label="Open the ${c.name}">${mkChest(c.key)}</button><div class="mk-plaque"><h2>${c.name}</h2><p class="hb-say">${c.say}</p>
   <div class="mk-peek">${mkPeek(c).map(d=>`<span style="--t:${colors[d.tier]}" title="${d.name}, ${ITEM_TIERS[d.tier].name}${ownsCatalogItem(d.cid)?'. You own one':''}">${_fIco(d.id,38)}${ownsCatalogItem(d.cid)?'<u>✓</u>':''}</span>`).join('')}</div>
   <div class="mk-tiers">${odds.map((o,t)=>o?`<p style="--t:${colors[t]}"><span>${ITEM_TIERS[t].name}</span><s><i style="width:${o}%"></i></s><b>${o}%</b></p>`:'').join('')}</div>
   <div class="mk-pity"><p>${left===1?`The next one holds ${/^[AEIOU]/.test(ITEM_TIERS[best].name)?'an':'a'} <b>${ITEM_TIERS[best].name}</b> piece`:`<b>${ITEM_TIERS[best].name}</b> for certain within ${left} chests`}</p><s>${seq(sure).map(j=>`<i class="${j<sure-left?'lit':''}"></i>`).join('')}</s></div>
   <div class="mk-buys">${hbBtn(`Open <span class="fg-gold">${_fIco(coin,22)}${price}</span>`,`mkOpen(${i})`,'brass',poor)}${hbBtn(`Open 5 <span class="fg-gold">${_fIco(coin,22)}${price*5}</span>`,`mkOpen(${i},5)`,'plain',have<price*5)}</div></div></article>`}).join('')}</section>`
}
// free: the chest was traded for (03l-market-trade.js)
function mkOpen(i,times=1,free=false){
 if(mkBusy)return
 const c=MK_CHESTS[i];if(!free&&!pay((c.gold||0)*times,0,(c.gems||0)*times))return
 const st=mkState(),best=c.odds.reduce((a,o,t)=>o?t:a,0),rates={oak:.18,silver:.32,star:.55},found=[],prints=[]
 for(let k=0;k<times;k++){
  const n=st.opens[c.key]=(st.opens[c.key]||0)+1,tier=n%mkLv().sure===0?best:mkPick(mkOdds(c)),def=mkChestItem(tier),fresh=!ownsCatalogItem(def.cid),uid=grantItem(def.id)
  found.push({def,tier,fresh,uid})
  if(rand()<(rates[c.key]||.2)){const id=rollBlueprintDrop(best,true);if(id&&unlockBlueprint(id,true))prints.push((ITEM_BY_ID[id]||ARROW_BY_ID[id])?.name||id)}
 }
 questDid('chest',times);save()
 const top=[...found].sort((a,b)=>b.tier-a.tier||b.fresh-a.fresh||item(b.uid).power-item(a.uid).power)[0],x=item(top.uid),price=(c.gold||c.gems)*times
 const again=[`Open ${times>1?'5 more':'another'} <span class="fg-gold">${_fIco(c.gold?'ui_gold_coin':'ui_gems',22)}${price}</span>`,'brass',()=>mkOpen(i,times),(c.gold?S.g:S.d)<price]
 mkPrize({chest:c.key,pic:fgArt(top.def.id,220),name:x.name,fresh:top.fresh,line:`${titleOf(x)} ${x.slot?slots()[x.slot].replace(/ I+$/,'').toLowerCase():'weapon'}, power ${x.power}`,note:prints.length?`Blueprint learned: ${prints.join(', ')}`:'',
  others:times>1?found.map(f=>`<span style="--t:${colors[f.tier]}" title="${f.def.name}">${_fIco(f.def.id,58)}${f.fresh?'<u>New</u>':''}</span>`).join(''):'',
  col:x.rar?colors[x.rar]:'#f0dcb4',big:top.tier>=3||top.tier===best||prints.length>0,
  acts:free?[['Take it','brass',()=>{}]]:[again,['Done','plain',()=>{}]]})
}
/* ---------- The reveal ---------- */
// With a chest: it trembles, the lid swings up, light pours out and the piece rises, with buttons to go on. Without one: the prize simply rises.
function mkPrize(o){
 const end=()=>{if(page==='inventory'&&screen===1)drawBag();else if(page==='arshop')arDraw()}
 if(!fgMotion()){chime('loot');toast('You got '+o.name);end();return}
 mkBusy=true
 const h=document.createElement('div');h.id='mkprize';h.className=o.chest?'shut':'';h.style.setProperty('--rim',o.col)
 h.innerHTML=`<div class="mp-veil"></div><div class="mp-rays"></div>${o.chest?`<div class="mp-chest">${mkChest(o.chest)}</div>`:''}<canvas width="1280" height="720"></canvas><div class="mp-out ${o.chest?'from':''}"><div class="mp-item">${o.pic}${o.fresh?'<em class="mp-new">New!</em>':''}</div><h2>${o.name}</h2><p>${o.line}</p>${o.note?`<p class="mp-note">${o.note}</p>`:''}</div>${o.others?`<div class="mp-others">${o.others}</div>`:''}${o.acts?`<div class="mp-acts">${o.acts.map(([l,cls,,off],j)=>`<button class="fg-btn ${cls}" data-a="${j}" ${off?'disabled':''}>${l}</button>`).join('')}</div>`:''}<div class="mp-flash"></div>`
 G.append(h);G.classList.add('fx-on')
 const cv=h.querySelector('canvas'),c=cv.getContext('2d'),box=h.querySelector('.mp-chest'),open=o.chest?1.5:.05;let t=0,last=0,did=0,over=false,P=[],knock=0
 const mote=(x,y,vx,vy,g,l,r,col)=>P.push({x,y,vx,vy,g,l,m:l,r,col})
 const CX=640,CY=292;let popAt=0
 function pop(){if(did)return;did=1;popAt=t;h.className='open';chime(o.big?'win':'loot');if(o.chest)chime('lid')
  if(o.chest){for(let i=0;i<(o.big?54:34);i++){const a=-Math.PI*(.18+rand()*.64),s=40+rand()*(o.big?250:180);mote(640+(rand()-.5)*180,430,cos(a)*s*1.5,sin(a)*s,26,1.6+rand()*1.6,1.6+rand()*2.6,rand()<.45?'#fff6d6':o.col)}}
  if(o.big)for(let i=0;i<90;i++){const l=i%2,a=l?-.5-rand()*.75:-Math.PI+.5+rand()*.75,s=520+rand()*420;P.push({x:l?-10:1290,y:640,vx:cos(a)*s,vy:sin(a)*s,g:470,l:2.4+rand()*1.6,m:4,r:6+rand()*6,col:['#ffd45e','#ff7a4a','#7fd8ff','#a8f08a','#ff9ad0','#fff2c4',o.col][i%7],paper:rand()*6})}
  if(!o.chest)for(let i=0;i<(o.big?120:64);i++){const a=-Math.PI*rand()*2,s=170+rand()*(o.big?620:430);mote(640+(rand()-.5)*110,CY,cos(a)*s,sin(a)*s,520,.7+rand()*1.1,1.4+rand()*3.200,rand()<.35?'#fff6d6':o.col)}}
 const keys0=e=>{e.stopImmediatePropagation();if(['Escape','Enter',' '].includes(e.key)){e.preventDefault();h.onclick()}}
 addEventListener('keydown',keys0,true)
 function close(){if(over)return;over=true;clearTimeout(guardT);removeEventListener('keydown',keys0,true);h.classList.add('gone');G.classList.remove('fx-on');mkBusy=false;end();setTimeout(()=>h.remove(),260)}
 function draw(dt){t+=dt
  if(box&&!did){const p=clamp(t/open,0,1),k=Math.floor(t/.5);if(k!==knock){knock=k;chime('knock')}const e=p*p*(3-2*p),w=sin(t*Math.PI*4)*e;box.style.transform=`translate(-50%,-50%) translate(0,${-12*e-2*Math.abs(w)}px) rotate(${1.3*w}deg) scale(${1+.06*e})`;h.style.setProperty('--leak',e)}
  if(t>=open)pop()
  if(did&&rand()<(o.chest?.22:.5))mote(640+(rand()-.5)*300,480,(rand()-.5)*18,-26-rand()*44,-12,1.6+rand()*1.4,1+rand()*1.8,o.col)
  c.clearRect(0,0,1280,720);c.globalCompositeOperation='lighter';P=P.filter(p=>(p.l-=dt)>0)
  if(did){ // the prize hangs in its own light: a halo, waves running out, two rings of sparks turning round it
   const q=t-popAt,on=clamp(q/.5,0,1),TAU=Math.PI*2,glow=(x,y,r,col,a)=>{c.globalAlpha=a;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)},hex=/^#[0-9a-f]{6}$/i.test(o.col)?o.col:'#ffd98a'
   glow(CX,CY,300,hex,.5*on+.06*sin(t*2.4));glow(CX,CY,150,'#fff3cf',.34*on)
   for(let k=0;k<(o.big?5:3);k++){const s=clamp((q-k*.13)/.95,0,1);if(s>0&&s<1){const e=1-Math.pow(1-s,3);const r=70+e*(o.big?520:360),w=26+44*(1-s),g=c.createRadialGradient(CX,CY,Math.max(0,r-w),CX,CY,r+w*.35),col=k%2?'#fff4d0':hex;g.addColorStop(0,col+'00');g.addColorStop(.62,col+'55');g.addColorStop(.76,col);g.addColorStop(.84,col+'44');g.addColorStop(1,col+'00');c.globalAlpha=(1-s)*.75;c.fillStyle=g;c.beginPath();c.arc(CX,CY,r+w*.35,0,TAU);c.fill()}}
   for(let r=0;r<2;r++){const n=o.big?20:13,R=r?196:164,dir=r?-1:1;for(let j=0;j<n;j++){const a=j/n*TAU+t*.55*dir,z=.55+.45*sin(a*3+t*2),x=CX+cos(a)*R*(.6+.4*on),y=CY+sin(a)*R*(.6+.4*on);glow(x,y,(4+6*z)*(j%4?1:1.8),j%3?hex:'#fff6d6',on*(.35+.6*z))}}
   if(o.big)for(let j=0;j<7;j++){const s=(t*.8+j*.43)%1,a=j*2.4+Math.floor(t*.8+j*.43)*1.9,x=CX+cos(a)*(80+j%3*34),y=CY+sin(a)*(70+j%3*28),z=sin(s*Math.PI)*17;c.globalAlpha=sin(s*Math.PI);c.fillStyle='#fffbe8';c.beginPath();for(let i=0;i<8;i++){const u=i*Math.PI/4,v=i%2?z*.16:z;c.lineTo(x+cos(u)*v,y+sin(u)*v)}c.fill()}
  }
  for(const p of P){p.vy+=p.g*dt;p.vx*=1-.9*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const a=clamp(p.l/p.m,0,1),s=Math.hypot(p.vx,p.vy);if(p.paper!==undefined){c.globalCompositeOperation='source-over';c.globalAlpha=Math.min(1,a*2.5);c.save();c.translate(p.x,p.y);c.rotate(p.paper+t*3);c.scale(1,cos(t*6+p.paper*3));c.fillStyle=p.col;c.fillRect(-p.r/2,-p.r*.3,p.r,p.r*.6);c.restore();c.globalCompositeOperation='lighter';continue}c.globalAlpha=a;c.strokeStyle=c.fillStyle=p.col;if(s>120){c.lineWidth=p.r;c.lineCap='round';c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.03,p.y-p.vy*.03);c.stroke()}else{const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*2.600);g.addColorStop(0,'#fff');g.addColorStop(.3,p.col);g.addColorStop(1,p.col+'00');c.fillStyle=g;c.fillRect(p.x-p.r*3,p.y-p.r*3,p.r*6,p.r*6)}}
  c.globalAlpha=1;if(!o.acts&&t>open+3.400)close()}
 const loop=n=>{if(over)return;const dt=last?Math.min(.05,(n-last)/1000):.016;last=n;draw(dt);requestAnimationFrame(loop)}
 const guardT=setTimeout(()=>{pop();if(!o.acts)close()},(open+5.500)*1000) // a hidden window stops the frames
 h.onclick=e=>{const b=e?.target.closest('button');if(!did){t=open;pop()}else if(b){close();o.acts[b.dataset.a][2]()}else if(t>open+.45)close()}
 mkPrize.draw=draw;requestAnimationFrame(loop)
}
