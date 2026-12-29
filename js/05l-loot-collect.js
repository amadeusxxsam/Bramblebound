// Bramblebound 0.9 - What falls out of a broken prop, v181: every find pops up as its own painted icon, hangs in the air for a moment,
// then swirls round the hero and into the pack. It is counted the moment the prop breaks; this is only how it looks.

const LOOT={rise:.66,hang:.2,fly:.78,gap:.1}
function lootBurst(pr,drops){
 const l=B.loot??=[],gy=floorAt(pr.x),icons=[]
 for(const d of drops){const n=Math.min(3,d.qty);for(let i=0;i<n;i++)icons.push({id:d.id,last:i===n-1&&d})}
 if(!S.fx||!B.units[0]){for(const d of drops)lootSay(d);return}
 icons.forEach((o,i)=>{
  const side=icons.length>1?i/(icons.length-1)*2-1:(rand()<.5?-.4:.4)
  l.push({...o,t:-i*LOOT.gap,x0:pr.x,y0:gy-26,dx:side*(26+icons.length*11)+(rand()-.5)*12,hop:104+rand()*34+(1-Math.abs(side))*26,spin:(rand()<.5?-1:1),turn:rand()*6,col:lootHue(o.id),trail:[],nth:i})
 })
 pr._brk=time;chime('knock')
 // the turn waits until the last one is in the pack
 B.waitHold=Math.max(B.waitHold||0,LOOT.rise+LOOT.hang+LOOT.fly+icons.length*LOOT.gap+.12)
}
const lootHue=id=>{const c=MAT_BY_ID[id]?.col;return /^#[0-9a-f]{6}/i.test(c||'')?c.slice(0,7):'#ffd98a'}
const lootSay=d=>popWord(B.units[0],`+${d.qty} ${MAT_BY_ID[d.id]?.name||d.id}`,lootHue(d.id),{item:d.id,life:1.9})
function lootStep(dt){
 const l=B.loot;if(!l?.length)return
 const h=B.units[0]
 for(const o of l){
  o.t+=dt;if(o.t<0)continue
  const t=o.t,gx=o.x0+o.dx
  if(t<LOOT.rise){
   // up in an arc, down again, one small bounce over the ground
   const q=t/LOOT.rise,b=q<.68?q/.68:(q-.68)/.32,floor=floorAt(clamp(gx,2,worldW()-2))-34
   o.x=o.x0+o.dx*(1-Math.pow(1-q,1.7));const base=o.y0+(floor-o.y0)*Math.min(1,q/.68);o.y=q<.68?base-4*b*(1-b)*o.hop:floor-4*b*(1-b)*20
   o.s=turnBack(Math.min(1,t/.24));o.r=o.spin*(1-q)*2.6
  }else if(t<LOOT.rise+LOOT.hang){const q=(t-LOOT.rise)/LOOT.hang;o.y-=dt*46*q;o.r=0;o.s=1+.16*Math.sin(q*Math.PI);o.fx=o.x;o.fy=o.y}
  else{
   const q=clamp((t-LOOT.rise-LOOT.hang)/LOOT.fly,0,1),e=q*q*(3-2*q),[hx,hy]=unitCenter(h),far=Math.hypot(hx-o.fx,hy-o.fy)
   // a high arch towards the hero that winds itself up into a spiral at the end
   const R=Math.sin(Math.PI*Math.pow(q,1.5))*(54+Math.min(60,far*.08)),an=o.turn+o.spin*q*10.5
   o.x=o.fx+(hx-o.fx)*e+Math.cos(an)*R;o.y=o.fy+(hy-o.fy)*e-Math.sin(Math.PI*q)*Math.min(150,30+far*.16)+Math.sin(an)*R*.62
   o.s=1-.62*Math.pow(q,3);o.r=o.spin*q*q*7
   o.trail.push([o.x,o.y]);if(o.trail.length>16)o.trail.shift()
   if(rand()<fxTicks*.4)spawnSparks(o.x,o.y,o.col,1,46)
   if(q>=1){
    o.dead=true;h._gotLoot=1;spawnSparks(hx,hy,o.col,9,200);B.fx.push({ring:54,life:.3,max:.3,x:hx,y:hy,col:o.col,vx:0,vy:0});sound(620+o.nth*85,.16,980+o.nth*110,.05);if(o.last){chime('coin');lootSay(o.last)}
   }
  }
 }
 B.loot=l.filter(o=>!o.dead);if(h._gotLoot>0)h._gotLoot=Math.max(0,h._gotLoot-dt*2.4)
}
function lootDraw(t){
 const h=B.units[0];if(h?._gotLoot>0&&S.fx)light(...unitCenter(h),95*h._gotLoot,'#ffe7a866')
 if(!B.loot?.length)return
 const k=clamp(.8/B.zoom,1,1.4)
 for(const o of B.loot){
  if(o.t<0||o.x==null)continue
  const n=o.trail.length
  if(n>1){ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';for(let i=1;i<n;i++){const q=i/n;ctx.strokeStyle=o.col;ctx.globalAlpha=q*q*.62;ctx.lineWidth=(2+q*13)*k;ctx.beginPath();ctx.moveTo(...o.trail[i-1]);ctx.lineTo(...o.trail[i]);ctx.stroke();if(q>.45){ctx.strokeStyle='#fffbe8';ctx.globalAlpha=q*q*.5;ctx.lineWidth=(1+q*4)*k;ctx.stroke()}}ctx.restore()}
  const s=46*k*(o.s||1)
  light(o.x,o.y,s*.95,o.col+'77');if(o.t<LOOT.rise+LOOT.hang)fxGlint(o.x,o.y,s*.9*(.8+.2*Math.sin(t*9+o.nth)),o.col,t*1.4)
  ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.r||0);if(!itemIcon(o.id,0,0,s))fxDot(0,0,s*.3,s*.3,o.col);ctx.restore()
 }
}
