// Bramblebound 0.9 - Pictures that load when they are needed, v183. Has to be the first of the game's scripts.
// imageOf(url) hands out a picture that is still asleep: nothing is downloaded yet. The first time anyone asks whether it is there
// (complete, naturalWidth, decode, drawImage ...) it wakes up and loads. So all the tables of art can stay as they are.
// A picture that is still on its way always says naturalWidth 0, so nobody makes a cached copy of a half-loaded one.
// What a fight or a screen will need soon is fetched ahead with artWarm(); which pictures those are is decided in 08-art-plan.js.

const ART={all:new Map(),queue:[],busy:0,low:0,open:false}
const ART_ASKS=['complete','naturalWidth','naturalHeight','width','height']
const ART_SIZE=typeof HTMLImageElement==='undefined'?null:Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'naturalWidth')

// Phones get smaller copies of the very largest pictures, from images/phone/: unpacked, one boss sheet or the world map takes about 50 MB
// of graphics memory, and a phone that runs out of it leaves holes in the picture.
const ART_PHONE=typeof matchMedia==='function'&&(matchMedia('(pointer:coarse)').matches||/Android|iPhone/.test(navigator.userAgent))&&Math.min(screen.width,screen.height)<600
const ART_SMALL=new Set(('biomes/world-map enemies/sporewick-sovereign-idle-strip enemies/sporewick-sovereign-cast-grid enemies/sporewick-sovereign-attack2-grid enemies/honeybolt-matriarch-idle-strip enemies/honeybolt-matriarch-cast-grid enemies/honeybolt-matriarch-attack2-grid '
 +'enemies/hexcoil-warden-idle-strip enemies/hexcoil-warden-cast-grid enemies/hexcoil-warden-attack2-grid enemies/monolith-crusher-attack-grid enemies/rimebore-idle-strip enemies/rimebore-cast-grid enemies/rimebore-burrow-grid enemies/rimebore-erupt-grid enemies/waxguard-sentinel-march enemies/resin-crusher-march ui/market/merchant_idle ui/market/merchant_sold '
 +'icons/sheet_materials icons/sheet_weapons1 icons/sheet_weapons2_offhands icons/sheet_armor_masks_cons icons/sheet_gloves_boots_back_jewel icons/sheet_forge_icons').split(' ').map(n=>'images/'+n+'.webp'))
const artUrl=url=>ART_PHONE&&ART_SMALL.has(url.split('?')[0])?url.replace('images/','images/phone/'):url

function imageOf(url){
 if(typeof Image==='undefined')return null
 const old=ART.all.get(url);if(old)return old
 const im=new Image();ART.all.set(url,im);im.art='asleep'
 im.wake=low=>{
  if(im.art!=='asleep')return
  im.art='loading';for(const k of ART_ASKS)delete im[k];delete im.decode
  Object.defineProperty(im,'naturalWidth',{configurable:true,get:()=>im.complete?ART_SIZE.get.call(im):0})
  let tries=0;const n=low?'low':'busy';ART[n]++
  const over=how=>{if(im.art!=='loading')return;im.art=how;delete im.naturalWidth;ART[n]--;artNext()}
  im.addEventListener('load',()=>over('ready'))
  // A dropped request is tried again, so one network hiccup cannot leave a hero half-dressed or a creature invisible until the next reload.
  im.addEventListener('error',()=>{
   if(tries<(navigator.onLine===false?1:4))setTimeout(()=>{im.src=artUrl(url)+(url.includes('?')?'&':'?')+'retry='+tries},600*Math.pow(3,tries++))
   else{console.warn('[Bramblebound] missing picture:',url);over('failed')}
  })
  if(low)im.fetchPriority='low'
  im.src=artUrl(url)
 }
 for(const k of ART_ASKS)Object.defineProperty(im,k,{configurable:true,get(){im.wake();return im[k]}})
 im.decode=()=>{im.wake();return im.decode()}
 return im
}
// Drawing a picture without asking first wakes it as well
if(typeof CanvasRenderingContext2D!=='undefined'){
 const draw=CanvasRenderingContext2D.prototype.drawImage
 CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(im.art==='asleep')im.wake();return draw.call(this,im,...a)}
}
const artDone=im=>!im||im.art===undefined||im.art==='ready'||im.art==='failed'

/* ---------- Ahead of time ---------- */
// Pictures for later, three at a time, and only while nothing that is needed right now is loading. first: ahead of the others in the row.
function artWarm(list,first=false){
 if(typeof navigator!=='undefined'&&navigator.connection?.saveData)return // the player asked the browser to save data
 const l=[...new Set(list)].filter(im=>im?.art==='asleep')
 ART.queue=first?[...l,...ART.queue.filter(im=>!l.includes(im))]:[...ART.queue,...l.filter(im=>!ART.queue.includes(im))]
 artNext()
}
function artNext(){
 while(ART.open&&!ART.busy&&ART.low<3&&ART.queue.length)ART.queue.shift().wake(true)
}
// The first screen goes before everything else
if(typeof addEventListener==='function'){
 const go=()=>{ART.open=true;artNext()}
 addEventListener('load',()=>setTimeout(go,300));setTimeout(go,12000)
}
