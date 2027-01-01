// Bramblebound 0.9 - The big attack of every boss. On its second own turn, and on every fourth after that, a boss does not strike: it gathers its strength
// and marks the ground. The hero always gets a whole turn. On the boss's next turn it falls.
//   Dodge: stand outside the marks (or inside the light, where there is one).   Block: any shield halves it.
//   Break: do enough damage before it falls, then the attack is lost and so is the boss's next turn.
// B.big = {u, plan, zones, need, hurt, turns, t, on, done}. B.bigSeen and B.bigHit feed the stage goals.
// A new boss needs one line in BIG_ATTACKS under its monster number. Without one it borrows the attack that fits its biome.

const BIG_PART=[.42,.54,.66] // of the hero's full health, by difficulty
const bigDir=(h,u)=>u.x>=h.x?1:-1,bigIn=x=>clamp(x,110,worldW()-110)
const BIG_ATTACKS={
 // Mossback: one very wide circle under the hero, and the ground cracks once more on the side away from the boss
 4:{name:'Earthbreaker',say:'Run toward the boss: the far side breaks too',col:'#ff9a4a',cry:'heavy_hit',hit:'terrain',fall:'quake',
  zones(h,u){const d=bigDir(h,u);return d>0&&h.x<520||d<0&&h.x>worldW()-520?[{x:h.x,r:215}]:[{x:h.x,r:200},{x:h.x-d*340,r:125}]}},
 // Sporewick: two clouds side by side. One way out is long, the other short
 22:{name:'Spore Storm',say:'Two clouds: step out on the short side',col:'#7dff9a',cry:'boss2_cast',hit:'toxic',fall:'spores',
  zones(h,u){let d=bigDir(h,u);if(d>0?h.x<330:h.x>worldW()-330)d=-d;return [{x:h.x,r:160},{x:h.x+d*330,r:160}]},
  after(h){h.poison=Math.max(h.poison||0,2);h.dot=Math.max(h.dot||0,Math.max(5,Math.round(h.max*.03)))}},
 // Honeybolt: three bolts with safe gaps between them
 34:{name:'Queen’s Thunder',say:'Stand between the bolts',col:'#ffd23a',cry:'boss3_cast',hit:'superconduct',fall:'bolts',zones:h=>[-1,0,1].map(k=>({x:h.x+k*235,r:90}))},
 // Hexcoil: everything is struck except one circle of light
 46:{name:'Rune Judgement',say:'Reach the circle of light',col:'#a48cff',cry:'boss4_cast',hit:'boss4_slam',fall:'runes',safe:true,
  zones(h,u){let d=rand()<.5?1:-1;if(h.x+d*340<120||h.x+d*340>worldW()-120)d=-d;return [{x:h.x+d*(265+rand()*70),r:76}]}},
 // Rimebore: the snow gives way under the hero, wide to both sides
 60:{name:'The Maw Below',say:'The ground goes quiet',col:'#8feaff',cry:'boss5_idle',hit:'terrain',fall:'quake',
  zones:h=>[{x:h.x,r:225}]}
}
const BIG_FITS=[4,22,34,46,60]
const bigPlan=u=>BIG_ATTACKS[u.type]||{...BIG_ATTACKS[BIG_FITS[world%4]],col:WORLD_BIOMES[world]?.accent||'#ff9a4a'}
const bigHurts=(b,x)=>b.plan.safe?!b.zones.some(z=>Math.abs(x-z.x)<=z.r):b.zones.some(z=>Math.abs(x-z.x)<=z.r)

// Called while it is the boss's turn. true: the big attack takes this turn.
function bigTurn(u){
 if(!u.boss||u._charm||u._ally||B.aiIntent)return false
 if(u._bigDazed){if(B.elapsed>.45){u._bigDazed=false;label(u,'Dazed','#ffe08a');bigPass(1.1)}return true}
 const b=B.big
 if(b?.u===u){
  if(b.on)return true
  if(B.turns<=b.turns){if(B.elapsed>.3)bigPass(.3);return true} // it came round again before the hero could act: it waits
  if(B.elapsed>.5)bigFall(b)
  return true
 }
 if(b||u._turnsTaken%4!==2)return false
 const h=nearFoe(u);if(!h||h.npc)return false
 if(B.elapsed>.45)bigGather(u,h)
 return true
}
function bigPass(hold){B.chosen=-1;B.state='wait';B.elapsed=0;B.waitHold=hold;B.minionsDone=true;controls()}
function bigGather(u,h){
 const plan=bigPlan(u),zones=plan.zones(h,u).map(z=>({x:bigIn(z.x),r:z.r}))
 // the hero must be able to walk: nothing holds the feet, and there is breath for the way
 h.snared=0;h.sp=Math.max(h.sp,Math.min(h.sta,50))
 B.big={u,h,plan,zones,need:Math.max(1,Math.round(u.max*(B.run?B.run.path?.18:.26:.15))),hurt:0,turns:B.turns,t:0,on:false,done:false};B.bigSeen=(B.bigSeen||0)+1
 u._castSlot='attack';u._bossAnimT=.001;u._bossAnimDur=1.6
 chime('telegraph');chime(plan.cry);runBanner(plan.name,plan.say);B.watch=h.x;B.shake=Math.max(B.shake,7)
 bigPass(1.9)
}
// Every wound the boss takes while it gathers counts
function bigWound(v,n){
 const b=B?.big;if(!b||b.u!==v||b.on||b.done)return
 b.hurt+=n;if(b.hurt<b.need||v.hp<=0)return
 b.done=true;v._bigDazed=true;B.big=null;B.bigBroken=(B.bigBroken||0)+1
 label(v,'Broken!','#ffe46b',true);chime('shatter');runBanner('Broken!',`${b.plan.name} is lost`);B.shake=Math.max(B.shake,12)
 const [x,y]=unitCenter(v);spawnSparks(x,y,b.plan.col,46,420);B.fx.push({ring:170,life:.5,max:.5,x,y,col:b.plan.col,vx:0,vy:0});bigBadgeDraw()
}
function bigFall(b){
 const u=b.u;b.on=true;b.t=0;B.watch=b.h.x;u._castSlot='attack';u._bossAnimT=.001;u._bossAnimDur=1.7
 label(u,b.plan.name+'!',b.plan.col,true);chime(b.plan.cry);bigPass(2.3)
}
const BIG_READ=2.6,BIG_LAND=.72 // BIG_READ: when the banner has gone and the card takes over. BIG_LAND: seconds from the start of the fall to the blow
function bigTick(dt){
 const b=B.big;if(!b)return
 const was=b.t;b.t+=dt;if(!b.on&&was<BIG_READ&&b.t>=BIG_READ)bigBadgeDraw()
 if(b.u.hp<=0||b.h.hp<=0&&!b.on){B.big=null;bigBadgeDraw();return}
 if(!b.on){
  if(S.fx&&perTick(.5)){const z=b.zones[Math.floor(rand()*b.zones.length)],x=z.x+(rand()-.5)*z.r*2;spawnSparks(x,floorAt(x)-4,b.plan.safe?'#fff2b0':b.plan.col,1,90)}
  return
 }
 if(!b.done&&b.t>=BIG_LAND){b.done=true;bigLand(b)}
 if(b.t>1.9)B.big=null
}
function bigLand(b){
 const h=b.h,p=b.plan,spots=p.safe?seq(9).map(k=>({x:h.x+(k-4)*230,r:120})).filter(z=>z.x>0&&z.x<worldW()&&!b.zones.some(s=>Math.abs(s.x-z.x)<s.r+60)):b.zones
 B.shake=Math.max(B.shake,20);B.flash=S.fx?.45:0;B.flashCol=p.col;chime(p.hit);chime('heavy_hit')
 if(S.fx)for(const z of spots){
  const y=floorAt(z.x);B.fx.push({ring:z.r,life:.5,max:.5,x:z.x,y:y-10,col:p.col,vx:0,vy:0});spawnSparks(z.x,y-14,p.col,20,380);if(p.fall!=='bolts'&&p.fall!=='runes')spawnDebris(z.x,y,p.fall==='quake'?26:8,1.4)
  for(let k=0;k<5;k++)spawnSmoke(z.x+(rand()-.5)*z.r*1.6,y-12-rand()*20,(rand()-.5)*70,-20-rand()*46,16+rand()*14,p.fall==='spores'?'rgba(110,220,130,0.42)':'rgba(190,170,140,0.38)',.9,1.9)
 }
 if(h.hp<=0)return
 if(!bigHurts(b,h.x)){label(h,'Dodged!','#a8ffb0',true);return}
 const guard=h.shield>0
 label(h,guard?'Shield: half damage':'Direct hit',guard?'#a8e4ff':'#ff8a6a')
 B.bigHit=(B.bigHit||0)+1
 damage(h,Math.round(h.max*(BIG_PART[S.ai]??.45)*(b.u.phase===2?1.1:1)*(guard?.5:1)),b.u)
 if(h.hp>0){p.after?.(h);controls()}
}

/* ---------- What you see ---------- */
// The name, what to do and how close it is to breaking. Part of the battle's own buttons, so it goes when they go.
function bigBadge(){
 const b=B?.big;if(!b||b.on||b.done||b.t<BIG_READ)return '' // the banner speaks first
 return `<div class="big-badge" id="bigBadge" style="--c:${b.plan.col}"><b>${b.plan.name}</b><span>${b.plan.say}, raise a shield, or break it</span><s><i style="width:${clamp(b.hurt/b.need*100,0,100)}%"></i></s><small>${hbNum(Math.min(b.need,b.hurt))} of ${hbNum(b.need)} damage to break it</small></div>`
}
function bigBadgeDraw(){const e=$('bigBadge'),n=bigBadge();if(e){if(n)e.outerHTML=n;else e.remove()}else if(n)ui.insertAdjacentHTML('beforeend',n)}
// The marks lie on the ground as it really runs, hills and craters included
function bigMark(z,col,a,t,safe){
 const y=floorAt(z.x)
 ctx.save();ctx.globalAlpha=a;ctx.beginPath();for(let x=-z.r;x<=z.r;x+=8)ctx.lineTo(z.x+x,floorAt(z.x+x)-3);for(let x=z.r;x>=-z.r;x-=8)ctx.lineTo(z.x+x,floorAt(z.x+x)+30*Math.sqrt(Math.max(0,1-x*x/z.r/z.r))+4);ctx.closePath()
 const g=ctx.createLinearGradient(0,y-40,0,y+50),v=fxColor(col);g.addColorStop(0,fxCss(v,.85));g.addColorStop(1,fxCss(v,.18));ctx.fillStyle=g;ctx.fill()
 ctx.globalCompositeOperation='lighter'
 for(let k=0;k<11;k++){const x=z.x+(k/10*2-1)*z.r,q=(t*(safe?.55:1.05)+k*.37)%1,gy=floorAt(x);ctx.globalAlpha=a*Math.sin(q*Math.PI)*.9;fxDot(x,gy-q*(safe?120:70),5,11,col)}
 for(const s of [-1,1]){const x=z.x+s*z.r,gy=floorAt(x);ctx.globalAlpha=a*(.7+.3*sin(t*7));fxShaft(x,gy-150,gy,17,col)}
 ctx.globalAlpha=a*.42;fxDot(z.x,y-6,z.r*.95,34,col);ctx.restore()
 if(!safe){ctx.save();r4Circle(z.x,y-4,z.r*.8,z.r*.15,col,t*.6,a*.8);ctx.restore()}
}
function bigDraw(t){
 const b=B.big;if(!b)return
 const p=b.plan,[cx,cy]=unitCenter(b.u),beat=.5+.5*sin(t*6)
 if(!b.on){
  const a=Math.min(1,b.t*2.4)*(.62+.2*beat)
  for(const z of b.zones)bigMark(z,p.safe?'#fff0a8':p.col,a,t,p.safe)
  if(p.safe){ // the rest of the field glows with runes
   ctx.save();for(let x=70,k=0;x<worldW();x+=150,k++)if(!b.zones.some(z=>Math.abs(z.x-x)<z.r+40)){ctx.globalAlpha=a*.5;r4Circle(x,floorAt(x)-3,46,9,p.col,t*(k%2?.7:-.7),a*.55);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*.2;fxDot(x,floorAt(x)-8,70,20,p.col);ctx.globalCompositeOperation='source-over'}ctx.restore()
  }
  // strength streams into the boss
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.3+.25*beat;fxDot(cx,cy,120+20*beat,120+20*beat,p.col)
  for(let k=0;k<16;k++){const q=(t*.8+k*.618)%1,an=k*2.4+t*.5,d=(1-q)*230;ctx.globalAlpha=q*.95;fxDot(cx+cos(an)*d,cy+sin(an)*d*.8,4+4*q,4+4*q,p.col)}ctx.restore()
  return
 }
 const q=clamp(b.t/BIG_LAND,0,1),fade=clamp((1.75-b.t)/.8,0,1),hit=b.t>=BIG_LAND
 if(!hit)for(const z of b.zones)bigMark(z,p.safe?'#fff0a8':p.col,1,t*2.4,p.safe)
 ctx.save()
 if(p.fall==='quake'){
  const z=b.zones[0]
  if(!hit){const y=floorAt(z.x);for(let k=0;k<5;k++)fxRock(z.x+(k-2)*z.r*.36,y-760*(1-q*q)-30-k%2*50,24+k%3*9,k%2?'#8a7a52':'#6f8a4a',t*3+k)}
  else{ctx.globalCompositeOperation='lighter';ctx.globalAlpha=fade*.9;for(let k=0;k<7;k++){const x=z.x+(k-3)*z.r*.29,y=floorAt(x);fxShaft(x,y-210*fade,y,26,k%2?'#ffd08a':p.col)}}
 }else if(p.fall==='spores'){
  for(const z of b.zones)for(let k=0;k<22;k++){const x=z.x+Math.sin(k*2.4)*z.r*.92,y=floorAt(x),s=hit?0:clamp(1-q*1.25+k%5*.06,0,1);if(!hit){ctx.globalAlpha=.95;fxDot(x+s*40,y-s*820-16,10+k%4*3,14+k%4*4,k%3?p.col:'#d9a4ff')}else{ctx.globalAlpha=fade*.5;fxPuff(x,y-30-k%6*16-(1-fade)*30,38+k%4*10,30+k%4*8,k%3?'#79d98a':'#b58ae0',k,k)}}
 }else if(p.fall==='bolts'){
  for(const z of b.zones){const y=floorAt(z.x);if(!hit){ctx.globalAlpha=q*.45;fxShaft(z.x,-1300,y,z.r*(.25+.3*q),p.col)}else{ctx.globalAlpha=fade;fxShaft(z.x,-1300,y,z.r*1.15,'#fff0a0');let x=z.x,yy=-1300;for(let k=0;k<13;k++){const nx=k===12?z.x:z.x+Math.sin(k*7.3+Math.floor(t*22))*z.r*.5,ny=-1300+(y+1300)*(k+1)/13;fxBeam(x,yy,nx,ny,9*fade+1,'#ffe25a');x=nx;yy=ny}}}
 }else{
  const s=b.zones[0]
  for(let x=60,k=0;x<worldW();x+=118,k++){if(Math.abs(x-s.x)<s.r+44)continue;const y=floorAt(x);ctx.globalAlpha=hit?fade:q*.35;fxShaft(x,-1300,y,hit?58:20,k%2?'#d9ccff':p.col)}
  ctx.globalAlpha=hit?fade:1;fxDome(s.x,floorAt(s.x)-30,s.r*1.05,'#fff0a8');fxGloss(s.x,floorAt(s.x)-30,s.r*1.02,'#fff6cc')
 }
 ctx.restore()
}
