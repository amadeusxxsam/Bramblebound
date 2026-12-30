// Bramblebound 0.9 - Two fingers on the battlefield, v191: spread them to come nearer, pinch them to see more, move both to look around.
//   The zoom stays as you left it, on this device. Close to the normal view it snaps back to it.
//   A second finger never fires: whatever the first one had begun (an aim, a spell) is put back as it was.
// The world map has its own, in 02-world-and-fx.js. camUser, camLow and the camera's use of them: 05-core-and-combat.js and tracking().

const pinch={p:new Map(),on:null,busy:false}
const pinchMid=()=>{const [a,b]=[...pinch.p.values()],r=G.getBoundingClientRect(),k=VW/r.width;return {x:((a[0]+b[0])/2-r.left)*k,d:Math.max(24,Math.hypot(a[0]-b[0],a[1]-b[1])*k)}}
function pinchBegin(){
 const m=pinchMid(),u=actor()
 if(B.state==='ready'&&human(u)){
  if(B.drag&&B.aimWas)Object.assign(u,B.aimWas)
  B.drag=null;B.tap=false;B.aimOff=false;B.aimWas=null;B.hoverX=B.hoverY=null
 }
 pinch.busy=true;pinch.on={B,d:m.d,user:Math.max(camLow,camUser),at:B.pan+(m.x-VW/2)/B.zoom};B.peek={x:B.pan,pinch:true}
}
function pinchMove(){
 const o=pinch.on;if(!B||o.B!==B||!B.peek?.pinch)return pinchEnd()
 const m=pinchMid();camUser=clamp(o.user*m.d/o.d,camLow,1.8);B.peek.x=o.at-(m.x-VW/2)/B.zoom
}
function pinchEnd(){
 const o=pinch.on;pinch.on=null;if(!o)return
 if(o.B.peek?.pinch)o.B.peek=null
 if(Math.abs(camUser-1)<.05)camUser=1
 try{localStorage.setItem('bramble.cam',camUser.toFixed(3))}catch{}
}
addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch')return
 if(e.isPrimary){pinchEnd();pinch.p.clear();pinch.busy=false}
 if(!B||M.firstChild||e.target?.id!=='arena')return
 if(pinch.p.size<2){pinch.p.set(e.pointerId,[e.clientX,e.clientY]);if(pinch.p.size===2)pinchBegin()}
 if(pinch.busy)e.stopPropagation()
},true)
addEventListener('pointermove',e=>{
 if(!pinch.p.has(e.pointerId))return
 pinch.p.set(e.pointerId,[e.clientX,e.clientY])
 if(pinch.on&&pinch.p.size===2)pinchMove()
 if(pinch.busy)e.stopPropagation()
},true)
for(const n of ['pointerup','pointercancel'])addEventListener(n,e=>{
 if(!pinch.p.delete(e.pointerId))return
 if(pinch.busy)e.stopPropagation()
 if(pinch.on)pinchEnd()
 if(!pinch.p.size)pinch.busy=false
},true)
// iPhones zoom the page itself whatever the page asks for; the game does its own zooming
for(const n of ['gesturestart','gesturechange'])document.addEventListener(n,e=>e.preventDefault(),{passive:false})
