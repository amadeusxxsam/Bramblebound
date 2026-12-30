// Bramblebound 0.9 - Playing without internet: starts the helper sw.js, downloads everything on request, and says when there is no connection.
// Without internet everything works except friend matches over the internet and saving online, which catches up later by itself.
// data/files.json lists every file of the game with its size. It is made anew for every update.

const OFF={can:'serviceWorker' in navigator&&/^https?:/.test(location.protocol)&&window.isSecureContext,list:null,run:null,done:0,all:0,failed:0}
const offMB=n=>(n/1048576).toFixed(n<1e7?1:0)+' MB'

if(OFF.can){
 navigator.serviceWorker.register('sw.js').catch(e=>console.warn('[Bramblebound offline]',e))
 // the page and all its scripts are here: from now on this version may be started without internet
 const tell=()=>navigator.serviceWorker.ready.then(async r=>{
  // files loaded before the helper was awake (the very first visit) are handed to it now
  const c=await caches.open('bramble-files'),l=performance.getEntriesByType('resource').map(x=>x.name.split('#')[0]).filter(u=>u.startsWith(new URL('./',location).href)&&!/\/(sw\.js|files\.json|mock)$/.test(u))
  for(const u of new Set(l))if(!await c.match(u))try{const a=await fetch(u,{cache:'force-cache'});if(a.status===200)await c.put(u,a)}catch{}
  const p=await caches.open('bramble-page');if(!await p.match('new')&&!await p.match('kept')){const a=await fetch('./');if(a.ok)await p.put('new',a)}
  r.active?.postMessage({t:'loaded'})
 }).catch(()=>{})
 if(document.readyState==='complete')setTimeout(tell,1500);else addEventListener('load',()=>setTimeout(tell,1500))
}

function offBar(){
 let e=$('offBar');const on=!navigator.onLine;if(!on)return e?.remove()
 if(!e){e=document.createElement('div');e.id='offBar';e.setAttribute('role','status');G.append(e);setTimeout(()=>e.remove(),6000)}
 e.textContent='No internet. You can go on playing, your progress is saved on this device'
}
addEventListener('offline',offBar);addEventListener('online',offBar);setTimeout(offBar,1500)

/* ---------- Everything for the road ---------- */
async function offList(){
 if(OFF.list)return OFF.list
 const j=await (await fetch('data/files.json',{cache:'no-cache'})).json();return OFF.list=Object.entries(j.files).filter(([f])=>f.startsWith('images/phone/')?ART_PHONE:!(ART_PHONE&&ART_SMALL.has(f))) // each device takes only its own size of the largest pictures
}
// The starter pack: everything except what only appears from the third biome on. Which pictures those are is read from the game's own tables,
// so a new biome sorts itself in.
const OFF_START=2
function offLater(){
 const name=new Map([...ART.all].map(([u,im])=>[im,u.split('?')[0]])),of=b=>{
  const l=[BIOME_BG_ARTS[b],BIOME_NIGHT_BG_ARTS[b],BIOME_LAND_ARTS[b]] // (the prop sheets stay in: biomes borrow from each other)
  const types=new Set((BOOK_BIOMES()[b]||[]).flat());for(const t of [...types])for(const h of ART_HELPERS[t]||[])types.add(h)
  for(const t of types)l.push(...artOf(t))
  return [...l.map(im=>name.get(im)),`images/ui/bg_victory_b${b}.jpg`].filter(Boolean)
 }
 const early=new Set(seq(OFF_START).flatMap(of));const late=new Set(seq(8-OFF_START).flatMap(i=>of(i+OFF_START)).filter(u=>!early.has(u)))
 // Epic and better gear as it is worn, and the rest of the arena: a new hero meets them much later
 const rare=new Set(ITEM_CATALOG.filter(c=>c.tier>1).flatMap(c=>[c.setId,c.id]).filter(Boolean))
 const field=/arena\/(battle|hall|floor)|(land|props)-(arena|hall)/ // the field itself stays in, for matches with a friend without internet
 for(const [f] of OFF.list||[])if(!field.test(f)&&/arena|images\/biomes\/(land|props)-training/.test(f)||f.startsWith('images/equip/')&&[...rare].some(id=>f.includes(id)))late.add(f)
 return late
}
async function offMissing(pack='all'){
 const c=await caches.open('bramble-files'),base=new URL('./',location).href,have=new Set((await c.keys()).map(k=>k.url.split('?')[0]))
 const list=await offList(),later=pack==='start'?offLater():null
 return list.filter(([f])=>!have.has(new URL(f,base).href)&&!later?.has(f.replace('images/phone/','images/')))
}
async function offline(){
 page='offline'
 modal('Play without internet','<div class="stack off-page ac-page"><p class="ac-lead" role="status">Looking at what is already here…</p></div>',true,'settings()')
 const box=()=>page==='offline'&&M.querySelector('.off-page')
 if(!OFF.can){box().innerHTML='<p class="ac-lead">This browser cannot keep the game for playing without internet.</p>';return}
 if(OFF.run)return offShow()
 try{
  const sum=l=>l.reduce((s,x)=>s+x[1],0),all=sum(await offMissing()),start=sum(await offMissing('start')),b=box();if(!b)return
  const pack=(k,name,say,n,cls)=>`<div class="box off-pack"><div><b>${name}</b><span>${say}</span></div>${n?btn('Download '+offMB(n),`offGet('${k}')`,cls):'<em>✓ On this device</em>'}</div>`
  b.innerHTML=`<p class="ac-lead">What you have already seen works without internet. Take the rest with you, best over Wi-Fi.</p>${pack('start','Starter pack','The first two biomes with everything a new hero needs',start,'green')}${pack('all','The whole game','Every biome, the whole arena and all gear',all,start?'':'green')}`
  b.insertAdjacentHTML('beforeend','<ul><li>Friend matches over the internet and saving online need a connection. Your progress goes online later by itself.</li><li>Tip: add the game to your home screen with the browser’s menu, then it opens like an app.</li></ul>')
 }catch{const b=box();if(b)b.innerHTML=`<p class="ac-lead">${navigator.onLine?'The list of files could not be loaded. Please try again.':'No internet right now. What you have already seen can be played.'}</p>`}
}
function offShow(){
 const b=page==='offline'&&M.querySelector('.off-page');if(!b)return
 if(!b.querySelector('s'))b.innerHTML=`<p class="ac-lead" role="status"></p><s><i></i></s><p>You can close this window and play on.</p><div class="flex center">${btn('Stop','OFF.run=null;offline()')}</div>`
 b.querySelector('.ac-lead').textContent=`${offMB(OFF.done)} of ${offMB(OFF.all)}`;b.querySelector('i').style.width=OFF.done/Math.max(1,OFF.all)*100+'%'
}
async function offGet(pack='all'){
 if(OFF.run)return
 const me=OFF.run={};OFF.done=OFF.failed=0
 try{
  navigator.storage?.persist?.().catch(()=>{}) // asks the browser not to throw the files away when space runs low
  const l=await offMissing(pack),c=await caches.open('bramble-files');OFF.all=l.reduce((s,x)=>s+x[1],0);offShow()
  const work=async()=>{
   while(l.length&&OFF.run===me){
    const [f,n]=l.shift(),u=new URL(f,new URL('./',location)).href
    try{const a=await fetch(u);if(a.status!==200)throw 0;await c.put(u,a)}catch(e){if(e?.name==='QuotaExceededError')throw e;OFF.failed++}
    OFF.done+=n;offShow()
   }
  }
  await Promise.all([1,2,3,4].map(work));if(OFF.run!==me)return
  toast(OFF.failed?`${OFF.failed} files are still missing. Please try again`:pack==='start'?'The starter pack is here. You can play without internet':'Everything is here. You can play without internet')
 }catch(e){toast(e?.name==='QuotaExceededError'?'There is not enough room on this device':'The download stopped. Please try again')}
 if(OFF.run===me){OFF.run=null;if(page==='offline')offline()}
}
