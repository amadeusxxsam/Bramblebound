// Bramblebound 0.9 - The Necromancer's husk, v181: three painted forms that really walk, and what each of them does.
//   Rank 1-2  Bone Husk:    walks up and gores with its horn, or breathes a soul from afar.
//   Rank 3-4  Horned Husk:  larger and tougher, its horn throws foes back. From rank 4 on three of them may stand.
//   Rank 5    Dread Husk:   the largest, its horn also withers.
// The whole pack sets off together and strikes one after another. The legs are moved by the rig of 03j-rigs.js.

const HUSK_FORMS=[
 {name:'Bone Husk',w:126,hp:.36,speed:150,glow:'#b98aff',soul:'#cfa6ff',eye:[.80,.385],mouth:[.9,.5]},
 {name:'Horned Husk',w:148,hp:.41,speed:162,glow:'#a566ff',soul:'#b878ff',eye:[.76,.376],mouth:[.86,.5],push:46},
 {name:'Dread Husk',w:174,hp:.47,speed:174,glow:'#7a55ff',soul:'#8f6cff',eye:[.773,.38],mouth:[.85,.48],push:60,wither:2}]
const huskForm=r=>HUSK_FORMS[r>=5?2:r>=3?1:0]
const huskWalkMax=r=>240+40*(r-1) // how far it may walk in one turn
const HUSK_ART=[1,2,3].map(i=>imageOf(`images/husk-${i}.webp?v=atlas181`))
// hip, knee, foot of: far hind, far fore, near hind, near fore. The head turns on its neck.
const HUSK_LEG=(a,w,ph,toe,far)=>[...a,{w,ph,flat:1,toe,...(far?{far:1}:{})}]
RIGS[901]={step:.30,lift:.075,bob:.02,sway:.02,byW:1,legs:[HUSK_LEG([.336,.553,.375,.627,.31,.79],.034,.5,[-.035,.14],1),HUSK_LEG([.695,.53,.703,.643,.80,.835],.034,.0,[-.02,.13],1),HUSK_LEG([.164,.462,.177,.657,.085,.83],.037,.04,[-.055,.11]),HUSK_LEG([.539,.43,.484,.652,.555,.865],.037,.54,[-.04,.145])],
 arms:[{head:1,at:[.69,.35],amp:.045,ph:.2,poly:[.675,.31,.70,.25,.78,.222,.845,.25,.875,.3,1,.2,1,.47,.955,.53,.92,.58,.84,.575,.775,.505,.69,.42],cut:[.72,.31,.74,.25,.78,.222,.845,.25,.875,.3,1,.2,1,.47,.955,.53,.92,.58,.84,.575,.785,.505,.735,.42]}]}
RIGS[902]={step:.29,lift:.075,bob:.02,sway:.02,heavy:1,byW:1,legs:[HUSK_LEG([.344,.544,.352,.64,.295,.80],.048,.5,[-.05,.13],1),HUSK_LEG([.6875,.536,.6875,.64,.75,.82],.05,.0,[-.045,.16],1),HUSK_LEG([.164,.488,.175,.664,.08,.855],.05,.04,[-.05,.1]),HUSK_LEG([.523,.448,.477,.648,.54,.87],.054,.54,[-.05,.145])],
 arms:[{head:1,at:[.65,.33],amp:.04,ph:.2,poly:[.63,.30,.648,.248,.735,.221,.78,.16,.815,.24,.868,.19,.89,0,1,0,1,.27,.93,.42,.91,.575,.86,.585,.75,.515,.68,.44,.64,.376],cut:[.675,.30,.69,.245,.735,.221,.78,.16,.815,.24,.868,.19,.89,0,1,0,1,.27,.93,.42,.91,.575,.86,.585,.75,.515,.70,.44,.68,.376]}]}
RIGS[903]={step:.28,lift:.07,bob:.02,sway:.018,heavy:1,byW:1,legs:[HUSK_LEG([.344,.57,.344,.654,.30,.80],.05,.5,[-.055,.14],1),HUSK_LEG([.6875,.545,.695,.64,.765,.82],.055,.0,[-.055,.165],1),HUSK_LEG([.169,.498,.18,.67,.097,.84],.056,.04,[-.065,.11]),HUSK_LEG([.523,.46,.477,.654,.545,.87],.058,.54,[-.055,.15])],
 arms:[{head:1,at:[.645,.33],amp:.035,ph:.2,poly:[.622,.30,.655,.24,.75,.215,.79,.16,.82,.262,.882,.235,.89,0,1,.03,1,.34,.92,.5,.905,.595,.83,.595,.727,.515,.655,.436,.625,.366],cut:[.665,.30,.69,.24,.75,.215,.79,.16,.82,.262,.882,.235,.89,0,1,.03,1,.34,.92,.5,.905,.595,.83,.595,.727,.515,.69,.436,.665,.366]}]}

/* ---------- Walking ---------- */
// It gathers speed, brakes in time and settles on the spot. How long that takes is known beforehand, so the strike follows the last step.
const HUSK_ACC=430,HUSK_BRAKE=520
function huskTime(d,v){d=Math.abs(d);if(d<3)return 0;const full=v*v/2/HUSK_ACC+v*v/2/HUSK_BRAKE;return .12+(d>full?v/HUSK_ACC+v/HUSK_BRAKE+(d-full)/v:Math.sqrt(2*d*(1/HUSK_ACC+1/HUSK_BRAKE)))}
function huskStep(m,dt){
 const F=huskForm(m.rank);let v=m._v||0,want=0
 if(m.goX!=null&&(m.spawnAnim??1)>=1){
  const d=m.goX-m.x;if(Math.abs(d)<2.5&&Math.abs(v)<46){m.x=m.goX;m.goX=null;v=0}
  else want=Math.sign(d)*Math.min(F.speed,Math.sqrt(2*HUSK_BRAKE*Math.max(1,Math.abs(d)-1)))
 }
 const a0=(Math.abs(want)<Math.abs(v)?HUSK_BRAKE*1.6:HUSK_ACC)*dt;v+=clamp(want-v,-a0,a0)
 m._v=v;if(v)m.x=clamp(m.x+v*dt,42,worldW()-42)
 const gy=groundSoft(m.x,30);m._gy=m._gy==null?gy:m._gy+(gy-m._gy)*Math.min(1,dt*16);m.y=m._gy
 const sl=clamp(Math.atan2(groundSoft(m.x+44,14)-groundSoft(m.x-44,14),88)*.85,-.42,.42);m._slope=m._slope==null?sl:m._slope+(sl-m._slope)*Math.min(1,dt*9)
 // it turns round over a moment instead of flipping
 m._face=m._face==null?m.dir:m._face+clamp(m.dir-m._face,-dt*7.5,dt*7.5)
 const a=m.act;if(a){a.t+=dt;if(a.t>=a.len)m.act=null}
 huskPose(m)
}
const _hs=(t,a,b)=>_soft(clamp((t-a)/(b-a),0,1))
// _lx, _jumpY = where the body is carried to, _head = turn of the head (- is up), _duck = how far it crouches
function huskPose(m){
 const a=m.act;let lx=0,up=0,head=0,duck=0,lean=0
 if(a?.kind==='gore'){
  const t=a.t,back=_hs(t,0,.34),go=_hs(t,.36,.52),home=_hs(t,.74,1.12)
  lx=-16*back*(1-go)+a.reach*go*(1-home);up=Math.sin(Math.PI*clamp((t-.36)/.2,0,1))*20+Math.sin(Math.PI*clamp((t-.74)/.38,0,1))*17
  head=.34*back*(1-_hs(t,.42,.54))-.62*_hs(t,.44,.56)*(1-_hs(t,.66,.95));duck=back*(1-go)*.9;lean=.09*back*(1-go)-.12*go*(1-_hs(t,.6,.8))
 }else if(a?.kind==='soul'){
  const t=a.t,draw=_hs(t,0,.42),out=_hs(t,.44,.54),rest=1-_hs(t,.62,.96);head=.26*draw*(1-out)-.24*out*rest;duck=.5*draw*(1-out);lx=-10*draw*(1-out)+9*out*rest;lean=-.05*draw*(1-out)+.04*out*rest
 }
 m._lx=lx*(m.dir||1);m._jumpY=up;m._head=head;m._duck=duck;m._lean=lean
}
// A point of the painting (0..1) on the battlefield, following the turned head
function huskAt(m,[px,py]){
 const F=huskForm(m.rank),i=HUSK_FORMS.indexOf(F),im=HUSK_ART[i],w=F.w,h=w*(im?.naturalHeight||606)/(im?.naturalWidth||640),n=RIGS[901+i].arms[0].at
 const x=(px-n[0])*w,y=(py-n[1])*h,r=m._head||0,c=Math.cos(r),s=Math.sin(r)
 const X=m.dir*((n[0]-.5)*w+x*c-y*s),Y=(n[1]-.955)*h+x*s+y*c,a=(m._slope||0)+(m._lean||0)*m.dir,C=Math.cos(a),D=Math.sin(a) // the whole body leans with the ground
 return [m.x+(m._lx||0)+X*C-Y*D,m.y-(m._jumpY||0)+3+X*D+Y*C]
}

/* ---------- Their turn ---------- */
const huskDamage=m=>m.atk*(.58+.12*m.rank)
// Returns how long the whole pack takes
function huskPack(u,pack,startAt){
 const foes=enemies(u);if(!foes.length||!pack.length)return 0
 const taken=(B.minions||[]).filter(o=>o.hp>0&&o.kind==='turret').map(o=>o.x),nearest=m=>foes.slice().sort((a,b)=>Math.abs(a.x-m.x)-Math.abs(b.x-m.x))[0]
 let walk=0
 pack.sort((a,b)=>Math.abs(nearest(a).x-a.x)-Math.abs(nearest(b).x-b.x))
 const plan=pack.map((m,i)=>{
  const F=huskForm(m.rank),tgt=nearest(m),side=m.x<=tgt.x?-1:1,fly=!!ENEMY_3STATE[tgt.type]?.flying
  // where its horn reaches the body; whoever comes later stands behind the one before
  const near=huskNear(tgt,F),want=tgt.x+side*(fly?minionRange('husk',m.rank)*.55:near)
  let goal=(want-m.x)*side>0?m.x:m.x+clamp(want-m.x,-huskWalkMax(m.rank),huskWalkMax(m.rank)) // already close enough: no walking backwards
  for(let k=0;k<6&&taken.some(x=>Math.abs(x-goal)<F.w*.56);k++)goal+=side*F.w*.3
  goal=clamp(goal,46,worldW()-46);if(Math.abs(goal-m.x)<14)goal=m.x;taken.push(goal)
  walk=Math.max(walk,i*.14+huskTime(goal-m.x,F.speed));return {m,F,tgt,goal,delay:i*.14}
 })
 for(const p of plan)scheduleBeat(startAt+p.delay,()=>{const {m,tgt,goal}=p;m.turnsLeft--;if(m.hp<=0)return;if(goal!==m.x){m.goX=goal;m.dir=goal>m.x?1:-1}else m.dir=tgt.x>=m.x?1:-1})
 const mid=()=>{const l=pack.filter(m=>m.hp>0);return l.length?{x:l.reduce((s,m)=>s+m.x,0)/l.length,y:clamp(l[0].y-60,420,760)}:null}
 scheduleBeat(startAt,()=>{const c=mid();if(!c)return;B.watch=c.x;setCam({...c,zoom:.86,speed:3.6,life:walk+.5,followFn:mid})})
 let at=startAt+walk+.18
 for(const p of plan){scheduleBeat(at,()=>huskStrike(u,p.m));at+=.78}
 // those whose time is up fall apart once they have struck
 const last=pack.some(m=>m.turnsLeft<=1)
 scheduleBeat(at+.35,()=>{for(const m of pack)if(m.hp>0&&m.turnsLeft<=0){evaporateMinion(m);m.hp=0}B.minions=B.minions.filter(x=>x.hp>0)})
 return at-startAt+(last?.7:.45)
}
const huskNear=(tgt,F)=>clamp((tgt.size||.4)*180,58,140)+F.w*.42
function huskStrike(u,m){
 if(m.hp<=0||u.hp<=0)return
 const F=huskForm(m.rank),tgt=enemies(u).sort((a,b)=>Math.abs(a.x-m.x)-Math.abs(b.x-m.x))[0];if(!tgt)return
 m.goX=null;m.dir=tgt.x>=m.x?1:-1;const gap=Math.abs(tgt.x-m.x),near=huskNear(tgt,F),fly=!!ENEMY_3STATE[tgt.type]?.flying,base=huskDamage(m)
 if(!fly&&gap<=near+96){
  m.act={kind:'gore',t:0,len:1.14,reach:clamp(gap-near+46,34,140)};setCam({x:(m.x+tgt.x)/2,y:clamp(tgt.y-60,415,760),zoom:.95,tilt:m.dir*.01,speed:4.2,life:1});B.watch=tgt.x
  scheduleBeat(.49,()=>{
   if(m.hp<=0||tgt.hp<=0)return
   const [x,y]=huskAt(m,[.95,.3]);damage(tgt,Math.round(base*1.15),null,{from:m});tgt.vibe=.42;chime('hit');B.shake=Math.max(B.shake,6+F.w*.02);B.camPunch=Math.max(B.camPunch||0,.05);triggerHitstop(46)
   B.fx.push({ring:92,life:.32,max:.32,x,y,col:F.soul,vx:0,vy:0});spawnSparks(x,y,'#fff0d0',12,330);spawnSparks(x,y,F.soul,16,380);spawnDebris(m.x+m.dir*40,m.y,5,.7)
   if(F.push&&tgt.hp>0&&!tgt.boss&&tgt.type!==58&&tgt.type!==44&&tgt.type!==DUMMY){const to=clamp(tgt.x+m.dir*F.push,40,worldW()-40);tgt._slide=(tgt._slide||0)+tgt.x-to;tgt.x=to}
   if(F.wither&&tgt.hp>0){tgt.wither=Math.max(tgt.wither||0,F.wither);label(tgt,'Withered!','#d08aff')}
  })
 }else if(gap<=minionRange('husk',m.rank)){
  m.act={kind:'soul',t:0,len:1};setCam({x:(m.x+tgt.x)/2,y:clamp(Math.min(m.y,tgt.y)-60,415,760),zoom:.84,speed:3.8,life:1.05});B.watch=(m.x+tgt.x)/2;sound(150,.42,420,.05)
  for(let i=0;i<10;i++){const [x,y]=huskAt(m,F.mouth),a=rand()*6.28;B.gather.push({x0:x+cos(a)*70,y0:y+sin(a)*52,tx:x,ty:y,swirl:(i%2?1:-1)*24,delay:i*.024,dur:.24,t:0,col:i%3?F.soul:'#f4e8ff',size:3+rand()*2.4})}
  scheduleBeat(.46,()=>{
   if(m.hp<=0||tgt.hp<=0)return
   const [x0,y0]=huskAt(m,F.mouth),[tx,ty]=unitCenter(tgt),dur=clamp(Math.hypot(tx-x0,ty-y0)/980,.16,.55);sound(520,.24,140,.06);B.fx.push({ring:40,life:.22,max:.22,x:x0,y:y0,col:F.soul,vx:0,vy:0})
   B.showers.push({kind:'husk_soul',col:F.soul,big:F.w/126,x0,y0,tx,ty,delay:0,dur,t:0,hit:false,onImpact(){
    if(tgt.hp<=0)return
    damage(tgt,Math.round(base*.85),null,{from:m});tgt.vibe=.28;chime('hit');B.shake=Math.max(B.shake,5);B.camPunch=Math.max(B.camPunch||0,.035);B.fx.push({ring:86,life:.36,max:.36,x:tx,y:ty,col:F.soul,vx:0,vy:0});spawnSparks(tx,ty,F.soul,18,340);for(let k=0;k<4;k++)spawnSmoke(tx+(rand()-.5)*40,ty+(rand()-.5)*30,(rand()-.5)*50,-30-rand()*24,13,'rgba(126,72,214,0.46)',.6,1.9)
   }})
  })
 }else label(m,'Too far','#d8c0ff')
}
// The soul it breathes: the clean orb with a tail of its own colour. The canvas already stands on the shot and points along its way.
function huskSoulDraw(s){
 const k=s.big||1;light(0,0,58*k,s.col+'88');const g=ctx.createLinearGradient(-118*k,0,8,0);g.addColorStop(0,s.col+'00');g.addColorStop(1,s.col+'dd');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(8,-9*k);ctx.quadraticCurveTo(-50*k,-6*k+Math.sin(time*34)*7,-122*k,Math.sin(time*26)*9);ctx.quadraticCurveTo(-50*k,7*k+Math.sin(time*30)*7,8,9*k);ctx.fill()
 drawVfxCell('projectiles',3,0,0,60*k,1,0,1);const q=clamp(s.t/s.dur,0,1);if(rand()<fxTicks*.6)spawnSparks(s.x0+(s.tx-s.x0)*q,s.y0+(s.ty-s.y0)*q,s.col,1,80)
}

/* ---------- The picture ---------- */
// Returns the height of its little plate
function huskDraw(m,t){
 const F=huskForm(m.rank),i=HUSK_FORMS.indexOf(F),im=HUSK_ART[i],w=F.w,sp=m.spawnAnim??1;if(!im?.naturalWidth)return m.y-120
 const h=w*im.naturalHeight/im.naturalWidth,rise=sp<1?1-Math.pow(1-sp,2.4):1,sink=(1-rise)*h*1.04,trem=sp<1?Math.sin(sp*46)*(1-sp)*5:0,up=m._jumpY||0,x=m.x+(m._lx||0)+trem
 fxDot(x,m.y-1,w*.4*rise*(1-up*.006),10,`rgba(18,8,24,${(.42*rise).toFixed(3)})`)
 ctx.save();ctx.globalCompositeOperation='lighter';light(x,m.y-h*.5,w*(.62+.03*Math.sin(t*2.4+m.id)),F.glow+'3c');if(sp<1)light(m.x,m.y,w*.62*(1-sp*.5),F.glow+'cc');ctx.restore()
 ctx.save()
 if(sp<1){ctx.beginPath();ctx.rect(m.x-w,m.y-h*2,w*2,h*2+5);ctx.clip()}
 ctx.translate(x,m.y-up+sink+3);ctx.rotate((m._slope||0)+(m._lean||0)*m.dir+trem*.01)
 const f=m._face??m.dir;ctx.scale((f<0?-1:1)*Math.max(.16,Math.abs(f)),1)
 if(m.hit>.55)ctx.filter='brightness(1.7) saturate(.6)'
 rigDraw(ctx,901+i,im,w,h,.955,t+m.id*1.7,{animKey:m,crouch:m._duck||0,head:m._head||0})
 ctx.restore()
 // the soul inside: burning eyes and a few cold flames from the shell
 if(sp>=1){
  const [ex,ey]=huskAt(m,F.eye),hot=m.act?1.5:1;light(ex,ey,(13+3*Math.sin(t*5+m.id))*hot*w/126,F.soul+'dd');fxDot(ex,ey,3.1*w/126,3.1*w/126,'#f6ecff')
  if(S.fx&&perTick(.10+.05*i))spawnSmoke(x+(rand()-.62)*w*.6*m.dir,m.y-h*(.62+rand()*.2),-(m._v||0)*.18+(rand()-.5)*10,-30-rand()*20,5+rand()*3+i,i===2?'rgba(110,76,255,0.42)':'rgba(172,108,255,0.36)',.7,1.7)
 }
 return m.y-h*(i?.94:1)-14
}
