// Bramblebound 0.9 - Friend match over the internet (battle mode 14). Has to come after 08-art-plan.js: it wraps functions of the battle.
//
// How two screens stay the same:
// Everyone sees themselves as B.units[0]. Whoever acts decides what happens: that game sends every step, shot and lost health point
// ('pose', 'fire', 'pop'), and when the turn is over the exact state of the field ('turn'). The other game plays the same shot for the eye,
// but damage() and heal() do nothing there; the numbers come from the one who acts, and the field is set right at the end of the turn.
// The one who has just acted also starts the next turn (poison, wind, who is next), then hands over.
// NET.v counts these hand-overs. Both sides say every two seconds how far they are; whoever is behind gets the last one again.
// Nothing here is a prize, so nothing is worth cheating for. Ranked fights need a server that checks (not built yet).

// The project the messages run through. The publishable key is made to be public. Never put a secret key here.
// While both are empty, two tabs of the same browser can play each other: good enough to test everything but the internet.
const NET_URL='https://cehjyodcxjrzutckohti.supabase.co',NET_KEY='sb_publishable_anh5qmUJG34LEwJ1lrEAzA_V1N16-uh'
const netShown=()=>!!(NET_URL&&NET_KEY)||location.hostname==='localhost' // no button on the real page before there is a project
const NET_VER=(document.currentScript?.src.match(/atlas(\d+)/)||[])[1]||'0'
const NET_SECONDS=40,NET_AWAY=90,NET_HP=3,NET_STORE='bramble.room'
const NET={code:'',id:'',host:false,link:null,up:false,peer:null,seen:0,rdy:false,live:false,passive:true,v:0,m:'',st:null,last:null,q:[],pose:null,lan:false,say:'',sentAt:0,again:0,turnAt:0,until:0,hiAt:0,openAt:0}
const netOn=()=>mode===14&&!!B&&NET.live
const netNow=()=>performance.now()
const netRandom=(n,abc='ABCDEFGHJKMNPQRSTUVWXYZ23456789')=>[...crypto.getRandomValues(new Uint32Array(n))].map(x=>abc[x%abc.length]).join('')

/* ---------- The wire ---------- */
function linkLocal(code,on){
 const c=new BroadcastChannel('bramble-'+code);c.onmessage=e=>on(e.data);setTimeout(()=>netUp(true))
 return {send:m=>c.postMessage(m),close:()=>c.close()}
}
// Supabase Realtime, spoken directly: join one channel, pass messages on, come back by itself after a break.
// A line can die without a word (a phone changing networks, an app in the background). So every heartbeat has to be answered, or a new line is opened.
function linkCloud(code,on){
 const topic='realtime:bramble-'+code;let ws,ref=0,join='',beat=0,again=0,shut=false,tries=0,open=false,heard=0
 const push=(event,payload,t=topic)=>{if(ws.readyState===1)ws.send(JSON.stringify({topic:t,event,payload,ref:String(++ref),join_ref:join}))}
 const drop=()=>{clearInterval(beat);clearTimeout(again);open=false;if(ws){ws.onopen=ws.onmessage=ws.onclose=null;try{ws.close()}catch{}}}
 const later=()=>{drop();if(shut)return;netUp(false);again=setTimeout(go,Math.min(8000,600*Math.pow(2,tries++)))}
 const go=()=>{
  drop();if(shut)return
  const mine=ws=new WebSocket(NET_URL.replace(/^http/,'ws').replace(/\/$/,'')+'/realtime/v1/websocket?apikey='+encodeURIComponent(NET_KEY)+'&vsn=1.0.0')
  heard=netNow()
  beat=setInterval(()=>{if(netNow()-heard>22000)return later();push('heartbeat',{},'phoenix')},8000)
  ws.onopen=()=>{heard=netNow();join=String(ref+1);push('phx_join',{config:{broadcast:{ack:false,self:false},presence:{key:''},private:false}})}
  ws.onmessage=e=>{
   if(ws!==mine)return;heard=netNow()
   let m;try{m=JSON.parse(e.data)}catch{return}
   if(m.event==='phx_reply'&&m.ref===join){if(m.payload?.status==='ok'){open=true;tries=0;netUp(true)}else{console.warn('[Bramblebound online]',m.payload);later()}}
   else if(m.event==='broadcast'&&m.topic===topic&&m.payload?.event==='m')on(m.payload.payload)
   else if((m.event==='phx_error'||m.event==='phx_close')&&m.topic===topic)later()
  }
  ws.onclose=later
 }
 go()
 return {send:m=>{if(open)push('broadcast',{type:'broadcast',event:'m',payload:m})},renew(){tries=0;netUp(false);go()},close(){shut=true;drop()}}
}
function netUp(on){
 if(NET.up===on)return;NET.up=on;if(on)NET.upAt=netNow()
 if(on&&!NET.peer&&!NET.host)netHi()
 if(page==='online'&&!B)netDraw()
}
const netSend=m=>{if(NET.link){NET.sentAt=netNow();NET.link.send({...m,f:NET.id})}}
const netHi=()=>{NET.hiAt=netNow();netSend({t:'hi',ver:NET_VER,kit:netKit()})}

/* ---------- What a hero brings along ---------- */
// Your own gear, class and skills; every skill you know has the same rank for both, as with two players on one screen.
const netWorn=()=>S.eq.map(id=>{const x=id>=0&&item(id);return x&&!x.isBroken&&canEquipItem(x).ok?id:-1})
function netKit(){
 const eq=netWorn().map(id=>{if(id<0)return null;const x=item(id),n=getInstance(id)||{};return {id:x.id,u:x.u|0,gem:n.gem|0,ref:n.ref|0,ench:n.ench?1:0,awaken:n.awaken||null}})
 return {name:S.name,job:S.job,classes:unlockedClasses().slice(),lv:S.lv,eq,load:S.load.slice(),known:Object.keys(S.skills).filter(k=>S.skills[k]>0).map(Number),arrow:getActiveArrowType().id}
}
const netInt=(n,a,b)=>clamp(Math.round(Number(n))||0,a,b)
const netName=s=>String(s??'').replace(/[^\p{L}\p{N} _.'-]/gu,'').trim().slice(0,16)||'Rival'
// Whatever comes over the wire is made harmless first: only pieces, skills and numbers the game itself knows
function netClean(k){
 k=k&&typeof k==='object'?k:{}
 const job=netInt(k.job,0,5),lv=netInt(k.lv,1,200),arr=x=>Array.isArray(x)?x.slice(0,200):[]
 const classes=[...new Set([job,...arr(k.classes).map(n=>netInt(n,0,5))])],skills={}
 for(const id of [...arr(k.known),...arr(k.load)]){const s=skillById(Number(id));if(s&&classes.includes(s.job))skills[s.id]=Math.min(s.maxRank,duoRank(s))}
 const load=[...new Set(arr(k.load).map(Number))].filter(id=>skills[id]&&skillById(id).kind!=='passive').slice(0,maxBattleSlots(lv))
 const eq=seq(12).map(s=>{
  const e=arr(k.eq)[s],d=e&&typeof e.id==='string'&&Object.hasOwn(ITEM_BY_ID,e.id)?ITEM_BY_ID[e.id]:null
  return d&&slotMatchesItem(d,s)?{id:d.id,u:netInt(e.u,0,12),gem:netInt(e.gem,0,99),ref:netInt(e.ref,0,REFINE_MAX),ench:e.ench?1:0,awaken:typeof e.awaken==='string'&&Object.hasOwn(AWAKEN_SKILLS,e.awaken)?e.awaken:null}:null
 })
 eq[0]??={id:starterGearForClass(job)[0],u:0,gem:0,ref:0,ench:0,awaken:null}
 return {name:netName(k.name),job,classes,lv,eq,skills,load,known:Object.keys(skills).map(Number),arrow:Object.hasOwn(ARROW_BY_ID,String(k.arrow))?String(k.arrow):'arrow_twig'}
}
// The other hero as a kit for a unit, see 05d-duel.js
function netFoeKit(k){
 rivalInv=k.eq.map((e,s)=>e&&{uid:RIVAL_UID+s,itemId:e.id,u:e.u,gem:e.gem,ref:e.ref,ench:e.ench,awaken:e.awaken}).filter(Boolean)
 return {eq:k.eq.map((e,s)=>e?RIVAL_UID+s:-1),job:k.job,classes:k.classes,lv:k.lv,skills:k.skills,load:k.load,arrow:ARROW_BY_ID[k.arrow],belt:[]}
}
function netMyKit(k){
 const eq=netWorn();if(eq[0]<0)eq[0]=ITEM_BY_ID[k.eq[0].id].cid
 return {eq,job:k.job,classes:k.classes,lv:k.lv,skills:k.skills,load:k.load}
}
const netPower=k=>{const f=netFoeKit(k);return rvPower(stats(f.eq,f))}

/* ---------- The room ---------- */
function netKeep(){try{NET.code?sessionStorage.setItem(NET_STORE,JSON.stringify({code:NET.code,id:NET.id,host:NET.host,peer:NET.peer?.id||'',kit:NET.peer?.kit||null,live:NET.live,at:Date.now()})):sessionStorage.removeItem(NET_STORE)}catch{}}
function netLeave(bye=true){
 if(NET.link){if(bye)netSend({t:'bye'});NET.link.close()}
 Object.assign(NET,{code:'',id:'',host:false,link:null,up:false,peer:null,rdy:false,live:false,passive:true,v:0,m:'',st:null,last:null,q:[],pose:null});netKeep();netBar('')
}
function netEnter(code,host,back){
 netLeave();NET.say='';NET.code=code;NET.host=host;NET.id=back?.id||netRandom(12);NET.openAt=netNow();NET.seen=netNow()
 if(back?.peer)NET.peer={id:back.peer,kit:netClean(back.kit),rdy:false}
 NET.link=(NET_URL&&NET_KEY?linkCloud:linkLocal)(code,m=>{try{netGet(m)}catch(e){console.error('[Bramblebound online]',e)}})
 netKeep()
}
function netOpen(){
 G.querySelector('.path-badge')?.remove();trainRestore();duoOff();B=null;ui.innerHTML='';G.className='';page='online';keys={};play6(false);chime('page');netDraw()
}
function netCreate(){netEnter(netRandom(6),true);netDraw()}
function netJoin(code){
 code=String(code??$('onCode')?.value??'').toUpperCase().replace(/[^A-Z0-9]/g,'')
 if(code.length!==6){NET.say='A room code has six letters and numbers.';return netDraw()}
 netEnter(code,false);netDraw()
}
function netQuit(){netLeave();chime('page');netDraw()}
function netReady(){
 if(!NET.peer)return;NET.rdy=!NET.rdy;chime(NET.rdy?'loot':'page');netSend({t:'ready',on:NET.rdy,kit:netKit()});netDraw();netTry()
}
function netTry(){if(NET.host&&NET.rdy&&NET.peer?.rdy&&page==='online'&&!NET.live)netBegin()}
async function netCopy(){
 const url=location.origin+location.pathname+'?room='+NET.code
 try{await navigator.clipboard.writeText(url);toast('Link copied. Send it to your friend')}catch{toast('Room code: '+NET.code)}
}
function netSide(k,p,me){
 if(!k)return `<section class="dp-side p2 on-empty" style="--cls:#a98c5c"><div class="on-wait"><i></i><i></i><i></i></div><h2>Waiting for a friend</h2><p>Send them the link or tell them the code.</p></section>`
 const rdy=me?NET.rdy:NET.peer.rdy
 return `<section class="dp-side p${p} on-side ${rdy?'rdy':''}" style="--cls:${CLASS_ACCENTS[k.job]}"><header><div><h2>${k.name}</h2><small>Level ${k.lv} ${k.classes.map(c=>CLASSES[c].name).join(' and ')}, power <b>${hbNum(netPower(k))}</b></small></div>${classEmblem(k.job,50)}</header>
  <div class="on-hero"><canvas id="on${p}" width="300" height="270"></canvas></div>
  <div class="on-gear">${k.eq.map((e,s)=>{const c=e&&ITEM_BY_ID[e.id];return `<span class="${c?'':'none'}" style="--t:${c?colors[c.tier]:'#5a4a3a'}" title="${c?c.name+(e.u?' +'+e.u:''):slots()[s]+': empty'}">${c?_fIco(c.id,38)+(e.u?`<b>+${e.u}</b>`:''):''}</span>`}).join('')}</div>
  <div class="on-skills">${k.load.map(id=>`<span title="${skillById(id).name}">${rune(id,42)}</span>`).join('')}</div><p class="on-state">${rdy?'Ready':me?'Not ready yet':'Getting ready'}</p></section>`
}
function netDraw(){
 if(page!=='online'||B)return
 const old=$('onCode')?.value||'',shut=`<button class="fg-x" onclick="netLeave();arena()" aria-label="Close">×</button>`
 if(!NET.code){
  show8(`<section class="forge duoset online" aria-label="Friend match"><header class="dp-head"><h1>Friend match</h1><p>Fight a friend on another screen, with your own gear and equal skill ranks</p></header>${shut}
   <div class="on-gate"><article>${arSpr('hall',7,150)}<h2>Open a room</h2><p>You get a code and a link for your friend.</p>${hbBtn('Open a room','netCreate()','ember big')}</article>
   <article>${arSpr('arena',3,150)}<h2>Join a room</h2><p><label for="onCode">Your friend’s room code</label></p><input id="onCode" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC234" value="${old.replace(/[^A-Za-z0-9]/g,'')}">${hbBtn('Join','netJoin()','brass big')}</article></div>
   <p class="on-say" role="status">${NET.say}</p><div class="dp-go on-go">${hbBtn('Back to the hall','netLeave();arena()','plain')}<p>Triple health. No potions, no prizes, and nothing wears out.</p><span></span></div></section>`)
  const i=$('onCode');i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')netJoin()};return
 }
 const me=netClean(netKit()),foe=NET.peer?.kit
 const say=!NET.up?'Connecting…':NET.host||foe?'':'Looking for the room…'
 show8(`<section class="forge duoset online" aria-label="Friend match room"><header class="dp-head"><h1>Room <b class="on-code">${NET.code}</b></h1><p>${say||(foe?'The fight begins when both are ready':'Your friend enters this code, or opens the link')}</p></header>${shut}
  ${netSide(me,1,true)}<span class="dp-vs" aria-hidden="true">vs</span>${netSide(foe,2,false)}
  <div class="dp-go">${hbBtn('Leave the room','netQuit()','plain')}${foe?'<p>40 seconds a turn. Triple health, equal skill ranks, no potions.</p>':hbBtn('Copy the link','netCopy()','brass big')}${hbBtn(NET.rdy?'Not ready':'Ready','netReady()',(NET.rdy?'plain':'ember')+' big',!foe||!NET.up)}</div></section>`)
 const pose=(k,p)=>{const f=netFoeKit(k);rivalPose($('on'+p),{...appearance(f.eq,f.job),tone:p>1?3:0},{x:150,y:246,k:.84,dir:p>1?-1:1})}
 pose(me,1);if(foe)pose(foe,2)
}
addEventListener('keydown',e=>{if(e.key==='Escape'&&page==='online'&&!B){e.preventDefault();e.stopImmediatePropagation();if(NET.code)netQuit();else arena()}},true)

/* ---------- Messages ---------- */
function netGet(m){
 if(!m||typeof m!=='object'||typeof m.f!=='string'||m.f===NET.id||!NET.code||m.to&&m.to!==NET.id)return
 if(m.t==='hi'){
  if(!NET.host)return
  if(m.ver!==NET_VER)return netSend({t:'old',to:m.f})
  if(NET.peer&&NET.peer.id!==m.f)return netSend({t:'full',to:m.f})
  const fresh=!NET.peer;NET.peer={id:m.f,kit:netClean(m.kit),rdy:false};NET.seen=netNow();netKeep()
  netSend({t:'room',to:m.f,ver:NET_VER,kit:netKit(),rdy:NET.rdy});if(fresh)chime('loot');return netDraw()
 }
 if(!NET.peer){
  if(NET.host)return
  if(m.t==='room'){NET.peer={id:m.f,kit:netClean(m.kit),rdy:!!m.rdy};NET.seen=netNow();netKeep();chime('loot');return netDraw()}
  const why={old:'You and your friend have different versions of the game. Both reload the page, then try again.',full:'This room is already full.'}[m.t]
  if(why){netLeave(false);NET.say=why;netDraw()}
  return
 }
 if(m.f!==NET.peer.id)return
 NET.seen=netNow()
 if(m.t==='ready'){NET.peer.rdy=!!m.on;NET.peer.kit=netClean(m.kit);chime(m.on?'loot':'page');netDraw();return netTry()}
 if(m.t==='bye'){
  if(NET.live)return netOver(true,'left')
  const n=NET.peer.kit.name;NET.peer=null;NET.rdy=false;netKeep()
  if(!NET.host){netLeave(false);NET.say=n+' closed the room.'}else toast(n+' left the room')
  return netDraw()
 }
 if(m.t==='ping'){
  if(netNow()-NET.again<2500)return
  if(NET.live&&NET.st&&m.m!==NET.m&&(NET.host||!m.m)){NET.again=netNow();netSend({t:'start',st:NET.st,last:NET.last})}
  else if(NET.last&&m.m===NET.m&&m.v<NET.v){NET.again=netNow();netSend(NET.last)}
  return
 }
 if(m.t==='start'){if(m.st&&typeof m.st.m==='string'&&m.st.m!==NET.m){netField(m.st);if(m.last)netGet({...m.last,f:m.f})}return}
 if(!NET.live||m.m!==NET.m)return
 if(m.t==='pose'){if(NET.passive&&m.v===NET.v)NET.pose=m;return}
 if(m.t==='pop')return NET.q.length?NET.q.push(m):netPop(m) // never before the shot or the turn it belongs to
 if(m.t==='end'&&m.why){NET.v=Math.max(NET.v,m.v|0);return netOver(m.w===netSeat(0),m.why)}
 if(m.t==='turn'||m.t==='end'){if(m.v>NET.v&&!NET.q.some(x=>x.v===m.v&&x.t===m.t))NET.q.push({...m,at:netNow()});return}
 if((m.t==='fire'||m.t==='sync')&&NET.passive)NET.q.push({...m,at:netNow()})
}

/* ---------- The state of the field ---------- */
// Seats are the same on both screens: 0 is who opened the room, 1 the guest. Units and teams are counted from yourself.
const netSeat=i=>NET.host?i:1-i
const NET_FIELDS=['turn','turns','wind','weather','zones','scars','stuckArrows','b2Zones','sapZones','nextMinionId']
const NET_SKIP=new Set(['name','gear','kit','duo','i','team','mDef','constructor','prototype']),NET_KEEP=new Set(['_turnsTaken','_stuck','_atk0','_proud'])
const netKey=k=>!NET_SKIP.has(k)&&(k[0]!=='_'||NET_KEEP.has(k))
function netWrite(v,d=0){
 if(typeof v==='number')return Number.isFinite(v)?Math.round(v*1000)/1000:0
 if(v===null||typeof v==='boolean'||typeof v==='string')return v
 if(typeof v!=='object'||d>6)return undefined
 const n=B.units.indexOf(v);if(n>=0)return {$u:netSeat(n)}
 if(Array.isArray(v))return v.map(x=>netWrite(x,d+1)??null)
 if(Object.getPrototypeOf(v)!==Object.prototype)return undefined
 const o={};for(const k in v)if(k==='team'){if(v[k]!=null)o.team=netSeat(v[k])}else if(netKey(k)){const x=netWrite(v[k],d+1);if(x!==undefined)o[k]=x}
 return o
}
function netRead(v,d=0){
 if(typeof v==='number'||typeof v==='boolean'||v===null)return v
 if(typeof v==='string')return /^[\w #(),.%-]{0,80}$/.test(v)?v:''
 if(typeof v!=='object'||d>7)return null
 if(Array.isArray(v))return v.slice(0,400).map(x=>netRead(x,d+1))
 if(v.$u!==undefined)return B.units[netSeat(v.$u?1:0)]
 const o={};for(const k of Object.keys(v))if(k==='team')o.team=netSeat(v.team?1:0);else if(/^\w{1,40}$/.test(k)&&netKey(k))o[k]=netRead(v[k],d+1)
 return o
}
function netPack(){
 const b={};for(const k of NET_FIELDS)if(B[k]!==undefined)b[k]=netWrite(B[k])
 return {b,who:netSeat(B.index),u:[0,1].map(s=>unitPack(B.units[netSeat(s)])),mi:(B.minions||[]).filter(m=>m.hp>0).map(m=>({...unitPack(m),own:netSeat(B.units.indexOf(m.owner))})),h:B.h.map(y=>Math.round(y*10))}
}
function unitPack(u){const o={};for(const k in u)if(netKey(k)&&k!=='owner'){const x=netWrite(u[k],1);if(x!==undefined)o[k]=x}return o}
function unitTake(u,s,isUnit){
 const o=netRead(s)
 if(isUnit)for(const k of Object.keys(u))if(netKey(k)&&!(k in o)&&typeof u[k]!=='object'&&typeof u[k]!=='function')delete u[k]
 Object.assign(u,o)
}
function netTake(s){
 for(const k of NET_FIELDS)if(s.b?.[k]!==undefined)B[k]=netRead(s.b[k])
 for(const n of [0,1])if(s.u?.[n])unitTake(B.units[netSeat(n)],s.u[n],true)
 const old=(B.minions||[]).slice(),now=[]
 for(const m of Array.isArray(s.mi)?s.mi.slice(0,20):[]){
  const owner=B.units[netSeat(m.own?1:0)],i=old.findIndex(o=>o.owner===owner&&o.kind===m.kind&&o.id===m.id)
  const o=i>=0?old.splice(i,1)[0]:{owner,team:owner.team,_spawnLanded:true,spawnAnim:1};const {own,...rest}=m
  unitTake(o,rest,false);o.owner=owner;o.team=owner.team
  if(o.kind==='relic_companion'){o.mDef=Object.hasOwn(SUMMONER_RELICS,String(o.summonId))?SUMMONER_RELICS[o.summonId]:null;if(!o.mDef)continue}
  now.push(o)
 }
 for(const o of old)if(o.hp>0)evaporateMinion(o)
 B.minions=now
 if(Array.isArray(s.h)&&s.h.length===B.h.length){let same=true;for(let x=0;x<B.h.length;x++){const y=clamp(Number(s.h[x])/10||500,200,900);if(Math.abs(y-B.h[x])>.06){B.h[x]=y;same=false}}if(!same){B.dirty=true;B.lo=0;B.hi=worldW()}}
}

/* ---------- The fight ---------- */
function netBegin(){
 const st={m:netRandom(10),s:Math.floor(rand()*8),night:rand()<.3,weather:rvPick([0,1,1,2]),kits:[netKit(),NET.peer.kit]}
 netSend({t:'start',st});netField(st)
 NET.passive=false;B.units[rand()<.5?0:1].at=1;newTurn()
}
// The same field on both screens; hills and everything else come with the first 'turn'
function netField(st){
 const kits=[0,1].map(i=>netClean(st.kits?.[i])),mine=kits[netSeat(0)],foe=kits[netSeat(1)]
 Object.assign(NET,{st:{...st,kits},m:st.m,v:0,last:null,q:[],pose:null,live:true,passive:true,rdy:false,until:0,turnAt:netNow(),mine})
 if(NET.peer){NET.peer.rdy=false;NET.peer.kit=foe}
 if(S.trial>=0)endTrial()
 if(window.DBG){DBG.freeCastBattle=false;DBG.open=false} // the skill sandbox stays outside
 rivalNow={name:foe.name,kit:netFoeKit(foe),tone:3}
 start(14,netInt(st.s,0,7))
 B.local=true;B.arenaBg=true;B.isNight=!!st.night;B.landIdx=st.night?9:8;B.props=[];B.weather=netInt(st.weather,0,2);B.fluid=null;B.sapZones=[]
 for(let x=0;x<B.h.length;x++)B.h[x]=clamp(545+(B.h[x]-545)*.62,380,680)
 B.initial=B.h.slice();B.h0=B.h.slice();B.dirty=true;B.lo=0;B.hi=worldW()
 B.units.forEach((u,i)=>{const left=netSeat(i)===0;u.x=Math.round(worldW()*(left?.2:.8));u.y=floorAt(u.x);u.dir=left?1:-1})
 for(const m of B.minions||[]){m.x=clamp(m.owner.x+m.owner.dir*74,48,worldW()-48);m.y=floorAt(m.x);m.dir=m.owner.dir}
 arenaLayout();B.wind=0;runBanner(`${foe.name}, ${jobs()[foe.job]}`,'Friend match');netKeep();controls()
}
function netUnit(i,x){
 if(i)return rivalUnit(i,x)
 const kit=netMyKit(NET.mine),[atk,def,life,agi,sta,critChance,crit]=stats(kit.eq,kit),hp=life*NET_HP
 return {i,x,y:floorAt(x),name:S.name,dir:1,npc:false,duo:kit,boss:false,team:0,hp,max:hp,atk,def,agi,sta,critChance,crit,sp:sta,angle:40,power:85,rage:0,at:0,gear:{...appearance(kit.eq,kit.job),tone:0},size:.395,cd:{},hit:0,kick:0,moving:0,poison:0,shield:0,veil:0,revive:0,phase:1}
}
const netFresh=()=>{NET.turnAt=netNow();NET.until=netNow()+(NET_SECONDS+(B.turn<3?15:0))*1000;B.time=(NET.until-netNow())/1000}
// My turn is over and the next one has begun: tell the other side everything
function netHand(){
 NET.v++;NET.last={t:'turn',v:NET.v,m:NET.m,s:netPack()};NET.passive=B.index!==0;NET.pose=null;netFresh();netSend(NET.last);netSay()
}
function netSay(){
 if(B.turn===21){runBanner('The sand burns','Every hit grows stronger each turn');chime('telegraph')}
 else if(!NET.passive)runBanner('Your turn','')
 document.title=(NET.passive?'':'Your turn! ')+NET_TITLE
}
const NET_TITLE=document.title.replace(/^Your turn! /,'')
function netTurn(m){
 netCalm();NET.v=m.v;NET.last={t:'turn',v:m.v,m:m.m,s:m.s};netTake(m.s);NET.pose=null
 B.index=netSeat(m.s.who?1:0);NET.passive=B.index!==0
 Object.assign(B,{state:'ready',elapsed:0,cam:null,waitHold:0,turnGlide:.85,minionsDone:false,aiIntent:null,mark:null,markY:null,chosen:-1,charge:false,drag:null,potion:true,beltOpen:false})
 netFresh();duoOn(actor());keys={};if(!NET.passive)chime('page');controls();netSay()
}
// Whatever is still flying belongs to the past
function netCalm(){
 B.shots=[];B.delayed=[];B.showers=[];B.airstrikes=[];B.ultIntro=null;B.ultShow=null;B.b1Act=null;B.magic=null;B.hitstop=0
 document.body.classList.remove('ult-cinema')
}
const netSync=v=>{if(netOn()&&!NET.passive&&NET.v===v&&B.state==='ready')netSend({t:'sync',v,m:NET.m,s:netPack()})}
// The messages of the other side, one after the other, each when the picture is ready for it
function netFlow(){
 while(NET.q.length&&netOn()&&B.state!=='end'){
  const m=NET.q[0];if(m.t==='pop'){NET.q.shift();netPop(m);continue}
  const busy=B.state!=='ready'&&B.state!=='net'
  if(busy&&netNow()-m.at<7000)return
  NET.q.shift();if(busy){netCalm();B.state='net'}
  if(m.t==='turn'){if(m.v>NET.v)netTurn(m)}
  else if(m.t==='end'){NET.v=m.v;NET.last={t:'end',v:m.v,m:m.m,w:m.w};netOver(m.w===netSeat(0))}
  else if(!NET.passive||m.v!==NET.v)continue
  else if(m.t==='sync')netTake(m.s)
  else if(m.t==='fire'){netFire(m);if(B.state!=='ready')return}
 }
}
function netFire(m){
 const u=actor(),id=Number(m.id),num=(x,d)=>Number.isFinite(x)?x:d;if(!u?.kit)return
 u.x=clamp(num(m.x,u.x),22,worldW()-22);u.y=floorAt(u.x);u.dir=m.dir<0?-1:1;u.angle=clamp(num(m.a,40),5,85);u.power=clamp(num(m.p,60),10,100);u.sp=Math.max(num(m.sp,u.sp),costSkill(id));u.rage=clamp(num(m.rg,0),0,100);u._vx=0
 B.chosen=skillById(id)?id:-1;B.mark=m.mk==null?null:num(m.mk,null);B.markY=m.my==null?null:num(m.my,null);B.hoverX=m.hx==null?null:num(m.hx,null);B.hoverY=m.hy==null?null:num(m.hy,null)
 if(id>=0)label(u,skillById(id)?.name||'','#7cf2ff')
 NET.pose=null;NET.play=true;try{launch()}finally{NET.play=false}
 if(!m.free&&B.state==='ready')B.state='net'
}
// Health lost or won, as the acting side counted it
function netPop(m){
 const v=m.u!=null?B.units[netSeat(m.u?1:0)]:(B.minions||[]).find(x=>x.id===m.mi&&x.owner===B.units[netSeat(m.own?1:0)]);if(!v||!NET.passive)return
 const was=v.hp;v.hp=clamp(Number(m.hp)||0,0,v.max);v.shield=Math.max(0,Number(m.sh)||0)
 const k=['hit','crit','heal','shield','burn','poison','hurt'].includes(m.k)?m.k:'hit'
 NET.show=true;try{popNum(v,k,Math.max(0,Number(m.d)||0))}finally{NET.show=false}
 if(k!=='heal'){v.hit=1;v.hitPose=k==='crit'?.78:.68;v.hitFlash=k==='crit'?.13:.095;chime(k==='crit'?'crit':k==='shield'?'shield':'hit')}
 if(was>0&&v.hp<=0&&v.revive!==1)onEntityKilled(v,null)
}
// Called for the other hero while it aims and walks
function netFoeStep(u,dt){
 const p=NET.pose;if(B.aiIntent)B.aiIntent.t+=dt;if(!p)return
 const x=clamp(Number(p.x)||u.x,22,worldW()-22),d=x-u.x
 if(Math.abs(d)>240){u.x=x;u.y=floorAt(x)}else if(Math.abs(d)>4)u._want=Math.sign(d)*Math.min(190,40+Math.abs(d)*4)
 u.dir=p.dir<0?-1:1;const f=Math.min(1,dt*10);u.angle+=(clamp(Number(p.a)||40,5,85)-u.angle)*f;u.power+=(clamp(Number(p.p)||10,10,100)-u.power)*f;u.sp=clamp(Number(p.sp)||0,0,u.sta)
 const id=skillById(Number(p.c))?Number(p.c):-1,on=p.on||id>=0
 if(!on)B.aiIntent=null;else if(!B.aiIntent||B.aiIntent.id!==id)B.aiIntent={...rivalSay(id,rageShotReady(u)),id,t:0}
}
let netPoseAt=0,netPoseWas=''
function netPose(){
 if(NET.passive||B.state!=='ready'||netNow()-netPoseAt<140)return
 const u=actor(),m={t:'pose',v:NET.v,m:NET.m,x:Math.round(u.x),dir:u.dir,a:u.angle,p:Math.round(u.power),sp:Math.round(u.sp),c:B.chosen,on:!!(B.charge||B.drag?.[2])},s=JSON.stringify(m)
 if(s===netPoseWas)return;netPoseAt=netNow();netPoseWas=s;netSend(m)
}

/* ---------- The end ---------- */
function netFinish(win,why){
 if(!netOn()||B.state==='end')return
 NET.v++;NET.last={t:'end',v:NET.v,m:NET.m,w:netSeat(win?0:1),...(why?{why}:{})};netSend(NET.last)
 netOver(win,why?{gave:'gaveup',left:'left',idle:'left'}[why]||why:'')
}
// win: true, false, or null when the line broke. why: how it ended if not by a blow
function netOver(win,why=''){
 if(!NET.live||!B||B.state==='end')return
 const [me,foe]=B.units,st=arState();NET.live=false;NET.passive=true;NET.q=[];NET.rdy=false;if(NET.peer)NET.peer.rdy=false
 netCalm();netBar('');document.title=NET_TITLE;B.state='end';B.champ=win===false?foe:me;B.finishAt=time;endTrial();$('toast').textContent='';G.querySelector('.ar-banner')?.remove()
 const rec=st.net??={w:0,l:0};if(win!==null)rec[win?'w':'l']++
 netKeep();save();sound(win?380:260,.85,win?1350:90,.09)
 const n=foe.name,sub=why==='gave'?`${n} gave up`:why==='gaveup'?'You gave up':why==='left'?`${n} left the fight`:why==='idle'?'You were away too long':win===null?'Nobody wins this one':win?'Well fought!':`After ${B.turn} turns`
 arFinish({win:win===true,title:win===null?'The connection broke':win?`${n} is beaten`:`${n} wins`,sub,look:(win===false?foe:me).gear,
  stats:[['ui_energy','Turns fought',B.turn],['ui_arena','Damage dealt',Math.round(B.dealt||0)],['ui_quests','Shots that hit',B.fired?Math.min(100,Math.round(B.hits/B.fired*100))+'%':'0%'],['cons_heal_s','Your health left',Math.max(0,Math.round(me.hp/me.max*100))+'%']],
  purse:{},note:`Friend matches are for honour. You have won ${rec.w} and lost ${rec.l}.`,done:'netOpen()'})
 const b=M.querySelector('.ar-acts .fg-btn');if(b)b.textContent=NET.code?'Back to the room':'Back'
}
function netBar(s){
 let e=$('onBar');if(!s)return e?.remove()
 if(!e){e=document.createElement('div');e.id='onBar';e.setAttribute('role','status');G.append(e)}
 if(e.textContent!==s)e.textContent=s
}
// Once a second: say that we are still here, look whether the other one is, and go on in a hidden tab
let netTickAt=netNow()
setInterval(()=>{
 const t=netNow(),gone=(t-netTickAt)/1000;netTickAt=t;if(!NET.code)return
 // this page itself was asleep (another app, a closed laptop): the others were not away, so their clocks start again and the line is made new
 if(gone>8){NET.seen=t;NET.turnAt+=gone*1000;NET.renewAt=t;NET.link?.renew?.()}
 if(t-NET.sentAt>1900||NET.live)if(NET.peer)netSend({t:'ping',v:NET.v,m:NET.m})
 if(!NET.peer&&!NET.host){
  if(NET.up&&t-NET.hiAt>1500)netHi()
  if(!NET.lan&&(NET.up?t-NET.upAt>15000:t-NET.openAt>45000)){const c=NET.code,up=NET.up;netLeave(false);NET.say=up?`There is no open room ${c}. Ask your friend for the code again.`:'No connection to the arena. Check your internet and try again.';netDraw()}
  return
 }
 const quiet=(t-NET.seen)/1000
 if(!NET.live){
  // back after a reload, but the fight is over or the friend is gone
  if(NET.peer&&quiet>25&&page==='online'){const n=NET.peer.kit.name;if(NET.host){NET.peer=null;NET.rdy=false;netKeep()}else netLeave(false);NET.say=`${n} is gone.`;toast(NET.say);netDraw()}
  return
 }
 if(!netOn()||B.state==='end')return
 if(!NET.up||quiet>8){
  if(NET.up&&quiet>12&&t-(NET.renewAt||0)>16000){NET.renewAt=t;NET.link?.renew?.()} // perhaps it is our own line
  const left=Math.ceil(NET_AWAY-quiet);netBar(NET.up?`${B.units[1].name} lost the connection. Waiting ${Math.max(0,left)} seconds`:'You lost the connection. Trying again')
  if(left<=0)NET.up?netFinish(true,'idle'):netOver(null)
 }else{
  netBar('')
  if(NET.passive&&!NET.q.length&&t-NET.turnAt>(NET_SECONDS+60)*1000)netFinish(true,'idle')
 }
 if(document.hidden&&netOn()&&!(typeof artHold==='function'&&artHold()))for(let i=Math.min(90,Math.round(gone*60));i>0&&netOn()&&B.state!=='end';i--)step(1/60)
},1000)

/* ---------- Where the battle listens ---------- */
{
 const core={unit,newTurn,checkEnd,launch,damage,heal,popNum,step,frame,pause,duelTurn,duelEnd,rivalStep,useBeltSlot,hudMarkup,checkSkillRangeBeforeCast,checkMinionCapBeforeCast,blur:onblur}
 unit=function(i,x,...a){return mode===14?netUnit(i,x):core.unit(i,x,...a)}
 let deep=0
 newTurn=function(){
  if(mode!==14)return core.newTurn()
  if(!netOn()||NET.passive||B.state==='end')return
  deep++;try{core.newTurn()}finally{deep--}
  if(!deep&&netOn()&&B.state==='ready')netHand()
 }
 checkEnd=function(){
  if(mode!==14)return core.checkEnd()
  if(!netOn()||B.state==='end')return true
  if(NET.passive){if(B.state==='wait'&&B.minionsDone)B.state='net';return true} // the shot has been shown, now wait for the hand-over
  const [me,foe]=B.units;if(me.hp>0&&foe.hp>0)return false
  netFinish(foe.hp<=0&&(me.hp>0||B.index===0));return true
 }
 launch=function(){
  if(!netOn())return core.launch()
  if(NET.passive)return NET.play?core.launch():undefined
  const u=actor(),id=B.chosen,cd=u.cd[id]||0,v=NET.v,m={t:'fire',v,m:NET.m,id,x:u.x,dir:u.dir,a:u.angle,p:u.power,mk:B.mark??null,my:B.markY??null,hx:B.hoverX??null,hy:B.hoverY??null,sp:u.sp,rg:u.rage}
  core.launch();if(!netOn())return
  const free=B.state==='ready';if(free&&!(id>=0&&(u.cd[id]||0)>cd))return // it was refused
  netSend({...m,free});if(free)setTimeout(netSync,900,v)
 }
 damage=function(v,d,attacker,opts=null){
  if(netOn()&&NET.passive)return
  return core.damage(v,d,attacker,opts)
 }
 heal=function(u,n){if(!(netOn()&&NET.passive))return core.heal(u,n)}
 popNum=function(v,kind,d,from){
  if(netOn()&&d>0){
   if(NET.passive&&!NET.show)return
   if(!NET.passive){const i=B.units.indexOf(v);netSend({t:'pop',m:NET.m,...(i>=0?{u:netSeat(i)}:{mi:v.id,own:netSeat(B.units.indexOf(v.owner))}),k:kind,d:Math.round(d),hp:v.hp,sh:v.shield||0})}
  }
  return core.popNum(v,kind,d,from)
 }
 // Both screens move in the same small steps, so a shot flies the same way on both
 let rest=0
 step=function(dt){
  if(!netOn())return core.step(dt)
  rest=Math.min(.2,rest+dt)
  while(rest>=1/60&&netOn()){
   rest-=1/60;netFlow();if(!netOn())break
   if(!NET.passive&&B.state==='ready')B.time=Math.min(B.time,(NET.until-netNow())/1000)
   core.step(1/60)
  }
  if(netOn())netPose()
 }
 // An open menu does not stop the clock when somebody else is waiting
 frame=function(now){
  const last=prev;core.frame(now)
  // a slow device draws fewer pictures, but its fight must not run in slow motion while somebody waits
  const more=(now-last)/1000-.05;if(more>0&&more<1&&netOn()&&!M.firstChild&&B.state!=='end'&&(typeof artFight==='undefined'||artFight?.open))step(Math.min(.15,more))
  if(netOn()&&M.firstChild&&B.state!=='end'&&(typeof artFight==='undefined'||artFight?.open))try{step(clamp((now-last)/1000||0,0,.05))}catch(e){console.error('[Bramblebound online]',e)}
 }
 pause=function(...a){
  core.pause(...a);if(!netOn())return
  const h=M.querySelector('.pz-left h2'),p=M.querySelector('.pz-left small');if(h)h.textContent='Menu';if(p)p.textContent='The fight goes on'
 }
 onblur=()=>{if(netOn())keys={};else core.blur?.()}
 duelTurn=function(u){if(mode!==14)core.duelTurn(u)}
 duelEnd=function(win){if(mode!==14)return core.duelEnd(win);netFinish(win,win?'':'gave')}
 rivalStep=function(u,dt){return mode===14?netFoeStep(u,dt):core.rivalStep(u,dt)}
 hudMarkup=function(...a){
  if(mode!==14)return core.hudMarkup(...a)
  if(window.DBG)DBG.open=false
  return core.hudMarkup(...a).replace(/<button class="dbg-toggle-btn[\s\S]*?<\/button>/,'')
 }
 useBeltSlot=function(i){if(mode!==14)core.useBeltSlot(i)}
 // The acting side has already checked these; here they must neither refuse nor open a window
 checkSkillRangeBeforeCast=function(u,id,r){return netOn()&&NET.passive&&skillById(id)?.target!=='ground'?false:core.checkSkillRangeBeforeCast(u,id,r)}
 checkMinionCapBeforeCast=function(u,id,r){return netOn()&&NET.passive?false:core.checkMinionCapBeforeCast(u,id,r)}
}
addEventListener('beforeunload',e=>{if(netOn()&&B.state!=='end'){netKeep();e.preventDefault()}})

/* ---------- Coming in by a link, or back after a reload ---------- */
setTimeout(()=>{
 const code=new URLSearchParams(location.search).get('room');let back=null
 try{back=JSON.parse(sessionStorage.getItem(NET_STORE)||'null')}catch{}
 if(code){try{history.replaceState(null,'',location.pathname)}catch{}}
 if(!netShown())return
 if(B||page==='birth'){if(code)toast('Choose your class first, then join room '+code.slice(0,6)+' in the Arena');return}
 if(back?.code&&Date.now()-back.at<9e4&&back.peer){netOpen();netEnter(back.code,!!back.host,back);netDraw()}
 else if(code){netOpen();netJoin(code)}
},700)
