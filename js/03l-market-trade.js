// Bramblebound 0.9 - Selling parts and ingredients at the Market, and what the shopkeeper asks for every day.
// Two stalls of the Market (03e-market-ui.js): "Sell parts" buys what you gathered for a small price, "Requests" holds one special
// order for good gold and one trade of three things for a chest. Both requests are new every day.

MK_STALLS.push(['Sell parts','ui_parts_pouch'],['Requests','ui_quests'])
const MK_SELL=9,MK_ASK=10

/* ---------- Selling ---------- */
// What one piece brings, by rarity. Low on purpose: gathering is steady pocket money, and nothing that can be bought or made sells for a profit.
// Stones, totems, boss shards and trophies cannot be sold.
const SELL_PRICE=[3,8,20,45,90],SELL_KINDS=['base','prop','monster','refined']
const sellPrice=m=>SELL_KINDS.includes(m.cat)?SELL_PRICE[m.rar]||0:0
const sellList=()=>MAT_CATALOG.filter(m=>sellPrice(m)&&getMat(m.id)>0).sort((a,b)=>b.rar-a.rar||getMat(b.id)-getMat(a.id)).map(m=>-3-m.idx)
const sellOf=i=>category===MK_SELL&&i<=-3&&i>-1000?MAT_CATALOG[-3-i]:null
const repairNeed=id=>S.bag.reduce((n,i)=>n+(item(i).i>=0&&getRepairCost(i)?.inputs[id]||0),0)
function sellWare(i,j){
 const m=sellOf(i),n=getMat(m.id)
 return `<button class="mk-ware ${selection===i?'on':''}" data-grade="${m.rar}" style="--j:${j};--rim:${m.col}" onclick="pick(${i})" title="${m.name}, you have ${n}"><span class="mk-pic">${_fIco(m.id,104)}</span><span class="mk-left">You have ${hbNum(n)}</span><span class="mk-board"><b>${m.name}</b><em>${_fIco('ui_gold_coin',20)}${sellPrice(m)}</em></span></button>`
}
function sellMirror(){
 const m=sellOf(selection);if(!m)return `<section class="mk-try"><div class="mk-stage">${mkKeeper()}</div>${mkDelivery()}</section>`
 const n=getMat(m.id),p=sellPrice(m),need=repairNeed(m.id),ask=reqNow(),wanted=(ask.ask.done?0:ask.ask.id===m.id?ask.ask.n:0)+(ask.trade.done?0:ask.trade.want.reduce((a,[id,k])=>a+(id===m.id?k:0),0))
 return `<section class="mk-try"><div class="mk-plaque" style="--rim:${m.col}"><h2>${m.name}</h2><p class="hb-kind">You have <b class="hb-n">${hbNum(n)}</b>${need?`, your worn gear needs <b class="hb-n">${need}</b>`:''}</p>${wanted?`<p class="hb-kind">Today’s requests ask for <b class="hb-n">${wanted}</b></p>`:''}<p class="hb-say">${m.desc}</p>
  <div class="hb-acts row">${hbBtn(`Sell ${fgGold(p)}`,'mkSell(1)','brass big')}${n>1?hbBtn(`${n<10?'All '+n:'Ten'} ${fgGold(p*Math.min(10,n))}`,`mkSell(${Math.min(10,n)})`,'plain big'):''}</div>${n>10?`<div class="hb-acts">${hbBtn(`Sell all ${hbNum(n)} ${fgGold(p*n)}`,'mkSellAll()','plain')}</div>`:''}</div><div class="mk-stage">${mkKeeper()}</div>${mkDelivery()}</section>`
}
function mkSell(n){
 const m=sellOf(selection);if(!m||mkBusy)return
 n=Math.min(n,getMat(m.id));if(n<1||!spendMats({[m.id]:n}))return
 const g=n*sellPrice(m);S.g+=g;save();if(getMat(m.id)<1)selection=-1
 chime('coin');mkSoldAt=performance.now();toast(`Sold ${n} × ${m.name} for ${hbNum(g)} gold`);drawBag()
}
function mkSellAll(){
 const m=sellOf(selection);if(!m)return
 const n=getMat(m.id);gameConfirm('Sell them all?',`Sell all ${hbNum(n)} <b>${m.name}</b> for <b>${hbNum(n*sellPrice(m))} gold</b>?`,()=>mkSell(n),'Sell all',false)
}

/* ---------- What he asks for ---------- */
// S.req = {d: day, ask:{id,n,g,done}, trade:{want:[[id,n],...], chest, done}}. Only things the hero can already get are ever asked for.
const reqPick=a=>a[Math.floor(rand()*a.length)]
function reqReach(){
 const ids=new Set(),add=l=>{for(const e of l||[])if(e)ids.add(e.id)}
 BOOK_BIOMES().forEach((table,b)=>table.forEach((row,i)=>{if(b*13+i<=S.clears)for(const t of [row].flat(3)){const d=MONSTER_DROP_TABLES[t];if(d)add([d.shared,d.common,...d.rares])}}))
 // what only fire, poison or frost shakes out of the scenery is left for later
 for(const k of ['log','mushroom','flower','lantern','bramble']){const p=PROP_HARVEST_TABLES[k];add(p.clean);add(p.blast);if(S.clears>12){add(p.fire);add(p.poison);add(p.frost)}}
 return [...ids].map(id=>MAT_BY_ID[id]).filter(Boolean)
}
function reqPools(){
 const all=reqReach(),of=(...k)=>all.filter(m=>k.includes(m.cat)).map(m=>m.id)
 return {part:of('monster'),herb:of('base','prop'),
  drink:CONSUMABLE_CATALOG.filter(c=>!c.gems&&c.base<=60+S.lv*4).map(c=>c.id),
  stone:['whetstone',...(stoneOpen('sunstone')?['sunstone']:[]),...(stoneOpen('astral_core')&&S.lv>=60?['astral_core']:[])],
  made:REFINED_RECIPES.filter(r=>(S.craftSkills?.[r.skill]||0)>=r.reqRank).map(r=>r.outId)}
}
const reqThing=id=>CONS_BY_ID[id]||MAT_BY_ID[id],reqHave=id=>CONS_BY_ID[id]?getCons(id):getMat(id)
// how hard one piece is to get
const reqWorth=id=>CONS_BY_ID[id]?CONS_BY_ID[id].base/40:id==='whetstone'?1.5:[1,2.2,4.5,8,13][MAT_BY_ID[id].rar]
// the share of the hero's places whose gear is below the best rank the level allows
function reqGearNeed(){
 const top=ITEM_TIERS.reduce((a,t,j)=>S.lv>=t.reqLv?j:a,0),at=S.eq.filter((_,j)=>j!==7||(S.reb||0)>0)
 return at.filter(i=>i<0||(item(i)?.rar??0)<top).length/at.length
}
// 0 Oak, 1 Silver, 2 Star: harder pieces, a higher level and poorer gear all lift the chest
function reqChest(want){
 const p=want.reduce((a,[id,n])=>a+reqWorth(id)*n,0)+S.lv*.12+reqGearNeed()*7
 return p>=34&&S.lv>=20?2:p>=19&&S.lv>=6?1:0
}
function reqMake(d){
 const pool=reqPools(),part=pool.part.length&&rand()<.5,id=reqPick(part?pool.part:pool.herb),rar=MAT_BY_ID[id].rar
 // a monster part 2 to 5 times, an ingredient 5 to 20 times, fewer of the rare ones
 const [lo,hi]=part?[[3,5],[2,4],[2,3]][Math.min(2,rar)]:rar?[5,10]:[8,20],n=lo+Math.floor(rand()*(hi-lo+1))
 const g=Math.round(n*SELL_PRICE[rar]*(part?8:4)*(1+Math.min(.5,S.clears/104))/5)*5
 const kinds=Object.keys(pool).filter(k=>pool[k].length),want=[]
 while(want.length<3){
  const k=kinds.length?kinds.splice(Math.floor(rand()*kinds.length),1)[0]:'herb',left=pool[k].filter(x=>x!==id&&!want.some(w=>w[0]===x));if(!left.length)continue
  // two draws, and further down the road the rarer one is taken more often
  const a=reqPick(left),b=reqPick(left),x=reqWorth(a)>reqWorth(b)===rand()<.4+S.clears/200?a:b
  want.push([x,1+Math.floor(rand()*(CONS_BY_ID[x]?Math.min(3,CONS_BY_ID[x].daily):5-MAT_BY_ID[x].rar))])
 }
 return {d,ask:{id,n,g},trade:{want,chest:reqChest(want)}}
}
function reqNow(){const d=Q_DAY();if(S.req?.d!==d){S.req=reqMake(d);save()}return S.req}
const reqAskFit=()=>{const a=reqNow().ask;return !a.done&&reqHave(a.id)>=a.n}
const reqTradeFit=()=>{const t=reqNow().trade;return !t.done&&t.want.every(([id,n])=>reqHave(id)>=n)}
const reqReady=()=>reqAskFit()||reqTradeFit()
const reqTake=(id,n)=>CONS_BY_ID[id]?addCons(id,-n):spendMats({[id]:n})
function reqSell(){
 if(mkBusy||!reqAskFit())return
 const a=reqNow().ask;reqTake(a.id,a.n);a.done=1;S.g+=a.g;save()
 chime('coin');chime('loot');mkSoldAt=performance.now();toast(`+${hbNum(a.g)} gold for ${a.n} × ${reqThing(a.id).name}`);drawBag()
}
function reqTrade(){
 if(mkBusy||!reqTradeFit())return
 const t=reqNow().trade;for(const [id,n] of t.want)reqTake(id,n)
 t.done=1;save();mkOpen(t.chest,1,true)
}
const reqWhere=id=>CONS_BY_ID[id]?'Potions stall, or brew it':MAT_BY_ID[id].source.replace(/, sometimes the Market$/,'')
const reqRow=([id,n],done)=>{const have=reqHave(id),ok=done||have>=n;return `<li class="${ok?'ok':''}">${_fIco(id,60)}<div><b>${n} × ${reqThing(id).name}</b><small>${reqWhere(id)}</small></div><em>${done?'Given':`${hbNum(have)} / ${n}`}</em></li>`}
function reqRoom(){
 const {ask,trade}=reqNow(),c=MK_CHESTS[trade.chest],best=mkOdds(c).reduce((a,o,t)=>o?t:a,0),left=864e5-Date.now()%864e5
 return `<section class="rq-room"><div class="mk-plaque rq-card" style="--rim:#ffd98a"><h2>Special order</h2><p class="hb-say">He pays far more than usual for this today.</p><ul class="rq-list">${reqRow([ask.id,ask.n],ask.done)}</ul>
   <p class="rq-pay">He pays ${fgGold(ask.g)}</p>${ask.done?'<p class="rq-done">Delivered. A new order comes tomorrow</p>':hbBtn('Hand it over','reqSell()','brass big',!reqAskFit())}</div>
  <div class="rq-mid"><div class="mk-stage">${mkKeeper()}</div><p>New requests in <b>${qClock(left)}</b></p></div>
  <div class="mk-plaque rq-card" style="--rim:${c.col}"><h2>Trade for a chest</h2><p class="hb-say">Bring all three and the ${c.name} is yours.</p><ul class="rq-list">${trade.want.map(w=>reqRow(w,trade.done)).join('')}</ul>
   <div class="rq-chest">${mkChest(c.key)}<p><b>${c.name}</b>${c.say}. Up to ${ITEM_TIERS[best].name}.</p></div>${trade.done?'<p class="rq-done">Traded. A new offer comes tomorrow</p>':hbBtn('Trade for the chest','reqTrade()','jade big',!reqTradeFit())}</div></section>`
}
