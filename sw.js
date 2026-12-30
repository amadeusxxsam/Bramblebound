// Bramblebound 0.9 - Playing without internet. This small helper lives in the browser, between the game and the network. It is started by js/11-offline.js.
//
// Whatever the game has loaded once is kept here. "Download everything" (Settings) fetches the rest from the list in data/files.json.
//   a file with a version in its address (?v=atlas188): what is kept is right for ever; only a new address asks the network
//   a file without one: taken from here at once, and looked up again in the background once a day
//   scripts and styles are looked up again after an hour in any case, should an update ever forget to raise the version
//   the page itself: always from the network when there is one. A new page is only kept after it has loaded completely (message 'loaded'),
//   so a visit that broke off in the middle can never leave half an update behind
// Sign-in, saves and online fights go to another address and never pass through here.

const KEEP='bramble-files',PAGE='bramble-page',DAY=864e5
const home=()=>new URL('./',self.location).href
const plain=u=>{const x=new URL(u);x.search='';x.hash='';return x.href}

self.addEventListener('install',e=>self.skipWaiting())
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))

self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin||!r.url.startsWith(home()))return
 if(r.mode==='navigate'){if(u.pathname.endsWith('/')||u.pathname.endsWith('/index.html'))e.respondWith(page(r));return} // only the game itself, not privacy.html
 if(/\/(sw\.js|data\/files\.json)$/.test(u.pathname))return
 e.respondWith(file(e,r,u))
})

async function page(r){
 const c=await caches.open(PAGE)
 try{
  const net=fetch(r),slow=new Promise(ok=>setTimeout(ok,6000,null)),kept=await c.match('kept')
  const a=await (kept?Promise.race([net,slow]):net)
  if(a?.ok){await c.put('new',a.clone());return a}
  if(kept){net.catch(()=>{});return kept}
  return a||net
 }catch(x){return await c.match('kept')||await c.match('new')||Response.error()}
}

const put=async(c,key,a)=>{
 await c.put(key,a)
 // the same file under an older version is not needed any more
 for(const k of await c.keys(key,{ignoreSearch:true}))if(k.url!==key)await c.delete(k)
}
async function file(e,r,u){
 const c=await caches.open(KEEP),key=u.href.split('#')[0],have=await c.match(key),part=r.headers.get('range')
 if(have){
  const old=Date.now()-Date.parse(have.headers.get('date')||0);if(!u.search&&old>DAY||/\.(js|css)$/.test(u.pathname)&&old>36e5)e.waitUntil(fetch(key,{cache:'no-cache'}).then(a=>a.status===200?c.put(key,a):0).catch(()=>{}))
  return part?slice(have,part):have
 }
 try{
  if(part){ // music asks for pieces: play it from the network now, keep the whole file for later
   e.waitUntil(fetch(key).then(a=>a.status===200?put(c,key,a):0).catch(()=>{}));return await fetch(r)
  }
  const a=await fetch(r);if(a.status===200)e.waitUntil(put(c,key,a.clone()).catch(()=>{}));return a
 }catch(x){
  const old=await c.match(key,{ignoreSearch:true});if(old)return part?slice(old,part):old
  return Response.error()
 }
}
async function slice(a,range){
 const b=await a.blob(),m=/bytes=(\d*)-(\d*)/.exec(range)||[],from=m[1]?+m[1]:Math.max(0,b.size-(+m[2]||0)),to=m[1]&&m[2]?Math.min(+m[2],b.size-1):b.size-1
 return new Response(b.slice(from,to+1),{status:206,headers:{'Content-Type':a.headers.get('content-type')||'','Content-Range':`bytes ${from}-${to}/${b.size}`,'Content-Length':String(to-from+1),'Accept-Ranges':'bytes'}})
}

self.addEventListener('message',e=>{
 if(e.data?.t==='loaded')e.waitUntil(caches.open(PAGE).then(async c=>{const a=await c.match('new');if(a){await c.put('kept',a);await c.delete('new')}}))
})
