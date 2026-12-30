// Bramblebound 0.9 - The world map on phones, v192.
// As a page the map is one layer four screens large with some seventy moving clouds on top, each a layer of its own. Phones ran out of graphics
// memory over that and left holes in the picture. Here everything is drawn onto one canvas no larger than the screen.
// ATLAS holds where the map should be (02-world-and-fx.js moves it); MAPCV.at is where it is right now, on its way there.

const MAPCV={at:null,glide:0,base:null,clouds:[],pins:new Map(),last:null,cv:null}
const mapOn=()=>PHONE&&!!document.getElementById('atlasCv')
const MAP_PUFFS=[[-.34,-.22,17.5,4,1,.95,17,14,-4],[.24,-.28,16.5,0,-1,.96,19,-12,5],[-.06,-.06,19,0,1,.98,15,10,-3],[-.38,.18,15.5,1,1,.95,21,16,4],[.32,.14,16.5,2,-1,.96,18,-15,-5],[.04,.28,17,4,-1,.94,20,12,4],[-.16,.36,13.5,5,1,.9,14,18,-4],[.42,-.08,14,3,-1,.88,16,-16,3],[-.44,-.02,13,3,1,.86,22,14,-3]]
const MAP_DRIFT=[[11,11.5,3,.46,58,12],[44,12.5,1,.38,68,45],[63,10.5,3,.44,52,8],[88,10,3,.38,56,49]]

// A cloud with its shadow already on it: a live shadow on every cloud in every frame is what made this heavy
function mapCloud(n){
 const c=MAPCV.clouds[n];if(c)return c
 const im=imageOf(`images/ui/atlas_cloud_${n}.png`);if(!im.naturalWidth)return null
 const cv=document.createElement('canvas');cv.width=im.naturalWidth+24;cv.height=im.naturalHeight+30;const q=cv.getContext('2d')
 q.shadowColor='rgba(24,16,8,.34)';q.shadowBlur=9;q.shadowOffsetY=7;q.drawImage(im,12,8);return MAPCV.clouds[n]=cv
}
// The painted map with the trails on it, made once for each visit
function mapBase(){
 if(MAPCV.base)return MAPCV.base
 const im=WORLD_MAP_IMG;if(!im.naturalWidth)return null
 const cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;const q=cv.getContext('2d');q.drawImage(im,0,0);q.scale(cv.width/1000,cv.height/562.5);q.lineCap=q.lineJoin='round'
 const line=(d,col,w,dash)=>{q.strokeStyle=col;q.lineWidth=w;q.setLineDash(dash);q.stroke(new Path2D(d))}
 WORLD_BIOMES.forEach((bm,i)=>{
  const pts=bm.nodes.map(([x,y])=>[x*10,y*5.625]),d=atlasSmoothPath(pts),n=clamp(S.clears-i*13+1,0,13),next=WORLD_BIOMES[i+1]
  line(d,'rgba(26,15,9,.52)',3,[1.2,6.2]);line(d,'rgba(244,226,184,.48)',1.35,[1.2,6.2])
  if(n>1){const c=atlasSmoothPath(pts.slice(0,n));line(c,'rgba(22,12,6,.68)',3.6,[1.8,5.4]);line(c,bm.accent,1.85,[1.8,5.4])}
  if(next){const a=pts[12],b=[next.nodes[0][0]*10,next.nodes[0][1]*5.625],l=`M${a} Q${(a[0]+b[0])/2},${(a[1]+b[1])/2-14} ${b}`;line(l,'rgba(30,18,10,.42)',2.2,[1.5,5.5]);line(l,S.clears>=i*13+13?'#ffe296':'rgba(232,208,158,.45)',1.15,[1.5,5.5])}
 })
 return MAPCV.base=cv
}
// One stage marker, painted once per kind and then copied. 64 by 64, the marker itself about 44.
function mapPin(kind,num=''){
 const key=kind+num;let cv=MAPCV.pins.get(key);if(cv)return cv
 cv=document.createElement('canvas');cv.width=cv.height=96;const q=cv.getContext('2d');q.scale(1.5,1.5);q.translate(32,32)
 const [a,b,c,edge]={open:['#8b94ad','#343a50','#1b1e2c','#f2dfb6'],locked:['#4a4558','#262231','#14111b','#b4a486'],done:['#d8ffe2','#35c46d','#146138','#f7ffd9'],elite:['#fff1a8','#f09c2b','#8a3f0c','#fff5cf'],elitelocked:['#7e6248','#46332a','#2a1d19','#c9a970'],here:['#fffbe0','#ffd23f','#e85a19','#ffffff'],boss:['#ff5c5c','#b81422','#52060e','#ffd578'],bosslocked:['#a8565a','#6e2229','#38090e','#d0ae70'],bossdone:['#ffd966','#b86a14','#592c08','#fff3b8']}[kind]
 const elite=kind.startsWith('elite'),g=q.createRadialGradient(-7,-9,1,0,0,24);g.addColorStop(0,a);g.addColorStop(.56,b);g.addColorStop(1,c)
 q.shadowColor='rgba(0,0,0,.65)';q.shadowBlur=6;q.shadowOffsetY=3;q.fillStyle=g;q.beginPath();if(elite){q.save();q.rotate(Math.PI/4);q.roundRect?q.roundRect(-16,-16,32,32,6):q.rect(-16,-16,32,32);q.restore()}else q.arc(0,0,21,0,7);q.fill()
 q.shadowColor='transparent';q.lineWidth=3;q.strokeStyle=edge;q.stroke()
 if(num){q.fillStyle='#fff7dc';q.strokeStyle='rgba(30,4,6,.8)';q.lineWidth=3;q.font='800 19px Nunito,system-ui,sans-serif';q.textAlign='center';q.textBaseline='middle';q.strokeText(num,0,1);q.fillText(num,0,1)}
 else if(kind==='here'){q.fillStyle='#fff';q.beginPath();q.arc(0,0,6,0,7);q.fill()}
 MAPCV.pins.set(key,cv);return cv
}
const mapSize=(info,here,locked)=>(info.isBoss?46:here?38:info.isElite?31:locked?22:28)*clamp(.62+.3*MAPCV.at.zoom,.9,1.4) // across, on the 720 high screen
const mapGeo=()=>{const a=MAPCV.at,w=VW*a.zoom;return {w,h:Math.max(720,VW*.5625)*a.zoom,x:a.tx,y:a.ty}}

function mapPaint(now){
 const cv=document.getElementById('atlasCv');if(!cv){MAPCV.base=MAPCV.at=MAPCV.cv=null;MAPCV.clouds=[];return false} // the map was closed: its memory goes back
 const [vw,vh]=viewSize(),k=clamp(Math.min(vw,vh)/720*(devicePixelRatio||1),.75,1.25),W=Math.round(VW*k),H=Math.round(720*k)
 if(MAPCV.cv!==cv||cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;MAPCV.cv=cv;MAPCV.q=cv.getContext('2d',{alpha:false})}
 const q=MAPCV.q,t=now/1000,to={zoom:ATLAS.zoom,tx:ATLAS.tx,ty:ATLAS.ty}
 if(!MAPCV.at||!MAPCV.glide)MAPCV.at=to
 else{const a=MAPCV.at,f=1-Math.exp(-Math.min(.06,(now-MAPCV.last)/1000)*11);for(const n in to)a[n]+=(to[n]-a[n])*f;if(Math.abs(to.tx-a.tx)+Math.abs(to.ty-a.ty)<.6&&Math.abs(to.zoom-a.zoom)<.002){MAPCV.at=to;MAPCV.glide=0}}
 MAPCV.last=now
 const g=mapGeo(),px=p=>g.x+p/100*g.w,py=p=>g.y+p/100*g.h
 q.setTransform(k,0,0,k,0,0);q.globalAlpha=1;q.imageSmoothingQuality='medium'
 const base=mapBase();if(!base){q.fillStyle='#1c6477';q.fillRect(0,0,VW,720);return true}
 const sx=base.width/g.w,sy=base.height/g.h;q.drawImage(base,-g.x*sx,-g.y*sy,VW*sx,720*sy,0,0,VW,720)
 const curS=Math.min(103,S.clears),known=Math.floor(S.clears/13)
 const pin=s=>{
  const i=atlasNodeInfo(s),here=s===curS,done=s<S.clears,locked=!stageOpen(s),x=px(i.x),y=py(i.y);if(x<-40||x>VW+40||y<-40||y>760)return
  const big=mapSize(i,here,locked)*(s===ATLAS.sel?1.25:1)*(here?1+.06*Math.sin(t*3.4):1),d=big*96/63
  if(here||s===ATLAS.sel){q.strokeStyle=here?'rgba(255,214,90,.8)':'#fff';q.lineWidth=2.5;q.beginPath();q.arc(x,y,big*(here?.62+.12*Math.sin(t*3.4):.66),0,7);q.stroke()}
  q.globalAlpha=locked&&!i.isBoss?.7:1;q.drawImage(mapPin(i.isBoss?done?'bossdone':locked?'bosslocked':'boss':here?'here':i.isElite?locked?'elitelocked':'elite':done?'done':locked?'locked':'open',i.isBoss?String(s+1):''),x-d/2,y-d/2,d,d);q.globalAlpha=1
 }
 for(let s=0;s<104;s++)if(s!==curS)pin(s)
 const cloud=(n,x,y,w,flip,al)=>{const im=mapCloud(n);if(!im)return;const h=w*im.height/im.width;if(x+w/2<0||x-w/2>VW||y+h/2<0||y-h/2>720)return;q.globalAlpha=al;if(flip<0){q.save();q.translate(x,y);q.scale(-1,1);q.drawImage(im,-w/2,-h/2,w,h);q.restore()}else q.drawImage(im,x-w/2,y-h/2,w,h)}
 WORLD_BIOMES.forEach((bm,bi)=>{
  if(bi<=known)return
  const xs=bm.nodes.map(p=>p[0]),ys=bm.nodes.map(p=>p[1]),x0=Math.min(...xs)-4,x1=Math.max(...xs)+4,y0=Math.min(...ys)-5,y1=Math.max(...ys)+5,cx=(x0+x1)/2,cy=(y0+y1)/2,cw=Math.max(16,x1-x0),ch=Math.max(16,y1-y0)
  MAP_PUFFS.forEach(([ox,oy,w,sp,fl,op,dur,dx,dy],n)=>{const u=(1-Math.cos((t/dur+bi*.37+n*.21)*6.283))/2,f=(bi+n)%3?fl:-fl;cloud(sp,px(cx+ox*cw)+f*dx*u*g.w/VW/2,py(cy+oy*ch)+dy*u*g.w/VW/2,w/100*g.w,f,op)})
  q.globalAlpha=1;const x=px(cx),y=py(cy);if(x<-90||x>VW+90||y<-30||y>750)return
  q.font='700 17px Nunito,system-ui,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillStyle='rgba(22,16,14,.82)';q.beginPath();q.roundRect?q.roundRect(x-72,y-17,144,34,17):q.rect(x-72,y-17,144,34);q.fill();q.lineWidth=1.5;q.strokeStyle='rgba(236,198,118,.6)';q.stroke();q.fillStyle='#fff2cc';q.fillText('UNCHARTED',x,y+1)
 })
 MAP_DRIFT.forEach(([y,w,sp,op,dur,del],n)=>{const u=((t+del)/dur)%1;cloud(sp,px(-10+u*120),py(y),w/100*g.w,n%2?-1:1,op*Math.min(1,u*10,(1-u)*10))})
 q.globalAlpha=1;pin(curS);return true
}
function mapGo(){
 if(MAPCV.on)return;MAPCV.on=true;let past=0
 const step=now=>{
  // full speed while it moves, 30 pictures a second while only the clouds drift
  if(now-past>=(MAPCV.glide||ATLAS.drag?10:30)&&!document.hidden){past=now;if(!mapPaint(now)){MAPCV.on=false;return}}
  requestAnimationFrame(step)
 }
 requestAnimationFrame(step)
}
// A finger that came down and went up in one place: the nearest marker, with room for a thumb. Twice in a row starts the stage.
let mapLast={at:0,s:-1,x:0,y:0}
function mapTap([x,y]){
 if(!mapOn()||!MAPCV.at)return false
 const now=performance.now(),g=mapGeo()
 if(now-mapLast.at<380&&Math.hypot(x-mapLast.x,y-mapLast.y)<44){const s=mapLast.s;mapLast.at=0;atlasLaunchNode(s);return true}
 let best=-1,near=46;for(let s=0;s<104;s++){const i=atlasNodeInfo(s),d=Math.hypot(g.x+i.x/100*g.w-x,g.y+i.y/100*g.h-y)-mapSize(i,false,false)/4;if(d<near){near=d;best=s}}
 if(best<0)return false
 const i=atlasNodeInfo(best);mapLast={at:now,s:best,x,y};atlasSelectNode(best);atlasFocus(i.x,i.y,Math.max(ATLAS.zoom,1.9),true);return true
}