// Bramblebound 0.9 - The battlefield, v179: wind you can see, fire that lights the night, the ground of the arena, and the arrows that are left.

/* ---------- Wind ---------- */
// Nothing below 30. From there on lines of air and torn leaves cross the field; above 60 it is a storm: more of them, faster, with dust racing over the ground.
const WIND_FROM=30,WIND_STORM=60
const WIND_HUE=[0,55,-62,70,95,75,-95,165],WIND_AIR=['#e4ffd2','#c4fff0','#ffe9b4','#d8fff2','#f2fdff','#d4fffa','#ffc9a4','#e6d6ff']
const WIND_DUST=['214,206,158','168,214,196','244,206,140','206,216,210','236,248,255','190,226,220','214,150,116','200,178,236']
const _leafArt=imageOf('images/leaf.webp'),_leafCv={}
function windLeaf(b){
 if(_leafCv[b])return _leafCv[b];if(!_leafArt?.naturalWidth)return null
 const cv=document.createElement('canvas');cv.width=72;cv.height=54;const c=cv.getContext('2d');c.filter=`hue-rotate(${WIND_HUE[b]}deg)`
 // the upper leaf of the painted frame, cut out along its edge
 c.beginPath();c.ellipse(34,27,39,20,-.62,0,Math.PI*2);c.clip();c.drawImage(_leafArt,77,1,72,54,0,0,72,54);return _leafCv[b]=cv
}
function windField(t){
 const w=B.wind||0,k=Math.abs(w);if(!S.fx||k<=WIND_FROM)return
 const d=Math.sign(w),storm=k>WIND_STORM,g=clamp((k-WIND_FROM)/90,.08,1.25),W=worldW(),span=W+900,b=clamp(B.biomeIdx??0,0,7)
 // where the air has got to: added up, so a change of the wind never makes it jump
 B.airT=(B.airT||0)+clamp(t-(B.airAt??t),0,.1)*(330+g*1050);B.airAt=t
 const at=(seed,sp)=>{const x=((seed*span+B.airT*sp)%span+span)%span-450;return d>0?x:W-x},hash=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v)}
 ctx.save();ctx.lineCap='round'
 const lines=Math.round((storm?20+g*16:9)*W/1920)
 for(let i=0;i<lines;i++){
  const s=hash(i+1),x=at(s,.8+hash(i+9)*.5),y=70+hash(i+31)*430+Math.sin(t*.9+i)*16,len=(storm?250:150)+hash(i+5)*(storm?300:130),amp=7+hash(i+3)*12,fade=.5+.5*Math.sin(t*1.3+i*2.1)
  const X=q=>x-d*len*q,Y=q=>y+Math.sin(q*4.4+t*2.2+i)*amp
  const gr=ctx.createLinearGradient(x,0,x-d*len,0);gr.addColorStop(0,WIND_AIR[b]+'00');gr.addColorStop(.25,WIND_AIR[b]);gr.addColorStop(1,WIND_AIR[b]+'00')
  ctx.strokeStyle=gr;ctx.globalAlpha=(storm?.62:.42)*(.35+.65*fade);ctx.lineWidth=(storm?2.4:1.8)+hash(i+7)*1.6
  ctx.beginPath();ctx.moveTo(X(0),Y(0));for(let q=.1;q<=1.001;q+=.1)ctx.lineTo(X(q),Y(q));ctx.stroke()
  if(i%4===0){const r=11+hash(i+2)*11,cx=X(0),cy=Y(0)-r;ctx.beginPath();ctx.arc(cx,cy,r,Math.PI/2,Math.PI/2-d*4.3,d>0);ctx.stroke()} // a curl at the head of some
 }
 const leaf=windLeaf(b),n=Math.round((storm?18+g*22:7)*W/1920)
 for(let i=0;i<n;i++){
  const s=hash(i+61),x=at(s,.55+hash(i+77)*.4),y0=110+hash(i+83)*400,y=Math.min(floorAt(clamp(x,2,W-2))-8,y0+Math.sin(t*(2+s*2)+i*1.7)*(26+s*24)),z=.34+hash(i+91)*.36
  ctx.save();ctx.translate(x,y);ctx.rotate(t*(3+s*5)*d+i);ctx.scale(z,z*Math.cos(t*(4+s*4)+i));ctx.globalAlpha=.92
  if(b===4)fxFlake(0,0,9,'#f4fdff',t+i);else if(leaf)ctx.drawImage(leaf,-36,-27)
  ctx.restore()
 }
 if(storm){
  for(let i=0;i<Math.round(16*W/1920);i++){
   const x=at(hash(i+121),.62+hash(i+133)*.3),y=floorAt(clamp(x,2,W-2))-10-hash(i+141)*26,r=70+hash(i+151)*90,a=(.13+g*.13)*(.6+.4*Math.sin(t*2+i))
   ctx.save();ctx.translate(x,y);ctx.scale(1,.2);const m=ctx.createRadialGradient(0,0,0,0,0,r);m.addColorStop(0,`rgba(${WIND_DUST[b]},${a.toFixed(3)})`);m.addColorStop(1,`rgba(${WIND_DUST[b]},0)`)
   ctx.globalAlpha=1;ctx.fillStyle=m;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.restore()
  }
 }
 ctx.restore()
}

/* ---------- Fire on the ground ---------- */
// Everything that burns: a napalm carpet at full strength, scorched craters while they are hot. [x, half width, strength]
function groundFires(){
 const l=[]
 for(const z of B.zones||[])if(z.kind==='napalm')l.push([z.x,z.rad,1])
 for(const s of B.scars||[])if(s.kind==='burn'){const k=clamp(s.turns/(s.maxTurns||5),0,1);if(k>.12)l.push([s.x,s.rad*.8,.35+.5*k])}
 return l
}
function fireLights(lights,t){for(const [x,r,k] of groundFires())for(const o of [-.5,.5])lights.push({x:x+o*r,y:floorAt(x+o*r)-34,rad:(150+r*.9)*(.94+.06*Math.sin(t*9+x+o)),col:'#ff8a2e',power:.55+.4*k})}
// Painted flames, standing upright, drawn after the darkness so that they shine through it
function drawGroundFire(t){
 const night=B.isNight
 for(const [x,r,k] of groundFires()){
  if(night)light(x,floorAt(x)-30,r*1.5,'#ff7a2470')
  const n=Math.max(3,Math.round(r/20))
  for(let i=0;i<n;i++){
   const f=(i+.5)/n*2-1,px=clamp(x+f*r*.92,8,worldW()-8),fl=.5+.5*Math.sin(t*(8+i%3*1.7)+i*2.3+x),h=(78+56*(1-f*f))*(.62+.38*k)*(.82+.3*fl),gy=floorAt(px)
   ctx.save();ctx.globalCompositeOperation='lighter';drawVfxCell('projectiles',5,px+Math.sin(t*5+i)*3,gy-h*.22,h,i%2?1:-1,(i%2?1:-1)*(Math.PI/2+Math.sin(t*4+i)*.14),(night?.95:.6)*(.5+.5*k));ctx.restore()
   if(night)light(px,gy-10,26+14*fl,'#ffcf6a66')
  }
  if(S.fx&&perTick(.3*k))spawnSparks(x+(rand()-.5)*r*1.6,floorAt(x)-16,rand()<.5?'#ffb03a':'#ffe08a',1,70)
 }
}

/* ---------- The ground of the arena and the training hall ---------- */
// Drawn at the size it was painted. The walked-on layer follows the ground into every crater, what lies below stays where it is and is cut open.
const AR_GROUND={8:{lift:58,cap:158,row:340},9:{lift:58,cap:158,row:340},10:{lift:52,cap:150,row:312}},_arCap={}
function arenaGround(c,art,lo,hi,lh){
 const o=AR_GROUND[B.landIdx]||AR_GROUND[8],aw=art.naturalWidth,ah=art.naturalHeight-2
 let cap=_arCap[B.landIdx]
 if(!cap){
  cap=_arCap[B.landIdx]=document.createElement('canvas');cap.width=aw;cap.height=o.cap;const k=cap.getContext('2d');k.drawImage(art,0,0,aw,o.cap,0,0,aw,o.cap)
  k.globalCompositeOperation='destination-out' // a short, uneven lower edge
  for(let x=0;x<aw;x++){const e=o.cap-13+Math.sin(x*.05)*4+Math.sin(x*.17)*3,g=k.createLinearGradient(0,e,0,e+9);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'#000');k.fillStyle=g;k.fillRect(x,e,1,o.cap-e+1)}
 }
 const from=o.cap-22
 for(let x=lo;x<hi;x++){
  const h=B.h[x],cut=B.h0?Math.max(0,h-B.h0[x]):0,top=h-o.lift,sx=x%aw,s=Math.min(from+cut,ah)
  if(ah-s>0)c.drawImage(art,sx,s,1,ah-s,x,top+from,1,ah-s)
  for(let y=top-cut+ah-1,r=1;y<lh;y+=ah-o.row-1,r++){const y0=Math.max(y,top+from),off=y0-y;if(off<ah-o.row)c.drawImage(art,(x+r*617)%aw,o.row+off,1,ah-o.row-off,x,y0,1,ah-o.row-off)}
  c.drawImage(cap,sx,0,1,o.cap,x,top,1,o.cap)
 }
 // inside a crater the walked-on layer lies in the shade of the rim
 if(B.h0){c.save();c.globalCompositeOperation='source-atop';for(let x=lo;x<hi;x+=2){const cut=B.h[x]-B.h0[x];if(cut<4)continue;c.fillStyle=`rgba(40,20,8,${Math.min(.3,cut/190).toFixed(3)})`;c.fillRect(x,B.h[x]-o.lift,2,o.cap)}c.restore()}
}

// Soot, frost or venom on the walked-on layer: soft patches that lie on it and follow its slope
function arenaScar(c,sc,r,pal,al){
 const spot=(x,y,w,h,[R,G,Bl],a)=>{c.save();c.translate(x,y);c.scale(1,h/w);const g=c.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,`rgba(${R},${G},${Bl},${a.toFixed(3)})`);g.addColorStop(1,`rgba(${R},${G},${Bl},0)`);c.fillStyle=g;c.fillRect(-w,-w,w*2,w*2);c.restore()}
 for(let k=-5;k<=5;k++){const f=k/5,x=clamp(sc.x+f*r*.78,0,worldW()-1),y=floorAt(x)-16+Math.sin(k*2.3+sc.seed)*11,q=(1-f*f)*al;spot(x,y,r*.36,30,pal[0],.42*q);if(Math.abs(k)<4)spot(x,y+4,r*.22,15,pal[1],.5*q)}
}

/* ---------- Shield and arrows ---------- */
// A blue bar of its own under the health bar, with the number that is left
function shieldBar(a,x,y){
 const n=Math.round(a.shield||0);if(n<=0){a._shMax=0;return}
 a._shMax=Math.max(a._shMax||0,n)
 rect(x-54,y,108,15,'#0b1420');rect(x-52,y+2,104*n/a._shMax,11,'#3aa5e8');rect(x-52,y+2,104*n/a._shMax,4,'#9be0ff88');textAt('◈ '+n,x,y+12,13,'#f2fcff')
}
function arrowBadge(){
 const u=human(actor())?actor():B.units.find(human);if(!u||!item(kitOf(u).eq[0])?.isBow)return ''
 const a=getActiveArrowType(),free=B.training||B.local,twig=a.id==='arrow_twig',n=twig?0:getArrows(a.id),all=getTotalArrows(),kinds=ARROW_CATALOG.filter(k=>getArrows(k.id)>0).length
 return `<button class="arrow-badge ${!free&&(twig||n<=5)?'low':''}" style="--c:${a.col}" title="${a.desc}${kinds>1?' Click to nock another kind.':''}" onclick="arrowNext()">${_fIco(a.id,34)}<b>${free?'∞':twig?'0':n}</b><span>${twig?'No arrows left, twigs do half damage':a.short+(!free&&all>n?` · ${all} in all`:' arrows')}</span></button>`
}
function arrowNext(){
 if(B?.state!=='ready'||!human(actor()))return
 const l=ARROW_CATALOG.filter(a=>getArrows(a.id)>0);if(l.length<2)return
 setActiveArrowType(l[(l.findIndex(a=>a.id===getActiveArrowType().id)+1)%l.length].id);controls()
}