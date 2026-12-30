// Bramblebound 0.9 - Bones for the painted creatures.
// A creature that is one still picture is cut into parts along its own legs and arms, and the parts are moved by a skeleton: hips, knees and feet.
// A foot that stands stays on its spot while the body travels over it; the other one lifts, swings forward and comes down in dust.
//
// legs: [hip x,y, knee x,y, foot x,y, options]   all 0..1 on the picture. Options: w = half the thickness of thigh and shin,
//       ph = its place in the stride (0..1), toe = [left,right] reach of the foot, flat = the foot is a part of its own and stays level, far = drawn behind the body
// arms: {poly:[x,y,...], at:[x,y] the joint, amp: how far it swings, ph}
// step = length of a stride, lift = how high a foot goes, bob = how much the body sinks into the step, sway = how much it rolls (all shares of the height)
const L4=(a,b,c,d,o={})=>[[...a,{ph:0,...o}],[...b,{ph:.5,...o}],[...c,{ph:.08,...o}],...(d?[[...d,{ph:.58,...o}]]:[])]
const RIGS={
 47:{step:.2,lift:.075,bob:.026,sway:.035,heavy:3,legs:[[.36,.67,.255,.765,.205,.905,{w:.062,ph:0,flat:1,toe:[-.045,.07]}],[.53,.68,.585,.775,.605,.895,{w:.062,ph:.5,flat:1,toe:[-.075,.08]}]],
  arms:[{poly:[.02,.42,.16,.41,.235,.5,.27,.6,.285,.755,.1,.76,.05,.6],at:[.16,.44],amp:.17,ph:.5},{poly:[.735,.12,1,.12,1,.95,.7,.95,.735,.68,.665,.62,.665,.5,.735,.5],at:[.67,.55],amp:.045,ph:0}]},
 14:{step:.16,lift:.06,bob:.022,sway:.04,heavy:2,legs:[[.31,.7,.275,.79,.25,.885,{w:.06,ph:0,flat:1,toe:[-.05,.055]}],[.68,.69,.69,.775,.69,.865,{w:.055,ph:.5,flat:1,toe:[-.065,.07]}]]},
 53:{step:.17,lift:.06,bob:.02,sway:.018,heavy:3,legs:[[.36,.62,.36,.76,.33,.88,{w:.05,ph:.5,toe:[-.06,.06],far:1}],[.2,.6,.165,.74,.115,.9,{w:.055,ph:0,flat:1,toe:[-.075,.075]}]]},
 48:{step:.13,lift:.05,bob:.018,sway:.02,heavy:2,legs:[[.24,.71,.2,.8,.17,.9,{w:.055,ph:0,toe:[-.06,.06]}],[.5,.74,.53,.83,.575,.93,{w:.055,ph:.5,toe:[-.06,.07]}],[.72,.77,.77,.83,.8,.89,{w:.045,ph:.2,toe:[-.05,.06]}]]},
 0:{step:.15,lift:.055,bob:.016,sway:.022,legs:[[.21,.69,.135,.77,.09,.895,{w:.035,ph:0,toe:[-.05,.05]}],[.27,.73,.245,.84,.215,.94,{w:.035,ph:.5,toe:[-.05,.04]}],[.585,.74,.625,.82,.655,.9,{w:.035,ph:.08,toe:[-.05,.05]}]]},
 1:{step:.09,lift:.035,bob:.012,sway:.03,legs:[[.375,.81,.355,.86,.33,.91,{w:.028,ph:0,toe:[-.03,.03]}],[.485,.8,.49,.85,.51,.89,{w:.028,ph:.5,toe:[-.02,.05]}]]},
 15:{step:.13,lift:.05,bob:.014,sway:.014,legs:L4([.25,.69,.2,.755,.12,.86],[.385,.715,.34,.785,.3,.9],[.51,.71,.565,.785,.61,.9],[.665,.68,.725,.755,.8,.855],{w:.026,toe:[-.03,.03]})},
 16:{step:.12,lift:.045,bob:.016,sway:.014,legs:L4([.25,.7,.21,.77,.15,.86],[.385,.71,.36,.8,.33,.9],[.525,.7,.58,.79,.635,.9],[.77,.74,.82,.79,.875,.85],{w:.034,toe:[-.035,.035]})},
 17:{step:.15,lift:.07,bob:.022,sway:.02,legs:[[.665,.615,.565,.69,.68,.83,{w:.024,ph:.5,toe:[-.03,.05],far:1}],[.485,.67,.375,.715,.38,.9,{w:.026,ph:0,toe:[-.03,.05]}]]},
 19:{step:.15,lift:.06,bob:.014,sway:.012,legs:L4([.42,.61,.245,.605,.145,.855],[.45,.62,.335,.6,.295,.9],[.505,.62,.565,.61,.62,.9],[.55,.6,.69,.575,.81,.84],{w:.02,toe:[-.02,.025]})},
 20:{step:.13,lift:.05,bob:.014,sway:.014,legs:L4([.245,.67,.18,.75,.095,.85],[.39,.68,.35,.79,.315,.9],[.505,.68,.555,.79,.61,.9],[.74,.71,.79,.765,.85,.84],{w:.032,toe:[-.035,.035]})},
 21:{step:.15,lift:.07,bob:.022,sway:.03,legs:L4([.18,.72,.105,.76,.065,.86],[.36,.77,.31,.825,.255,.9],[.505,.76,.555,.835,.61,.93],[.825,.71,.88,.77,.935,.865],{w:.026,toe:[-.03,.03]})},
 24:{step:.09,lift:.04,bob:.014,sway:.016,legs:L4([.255,.83,.205,.855,.165,.92],[.46,.84,.425,.88,.39,.935],[.585,.84,.625,.885,.665,.945],[.805,.84,.85,.865,.885,.915],{w:.026,toe:[-.03,.03]})},
 26:{step:.13,lift:.055,bob:.014,sway:.014,legs:[[.205,.72,.13,.775,.065,.905,{w:.026,ph:0,toe:[-.03,.03]}],[.32,.74,.28,.83,.235,.935,{w:.026,ph:.5,toe:[-.03,.03]}],[.425,.73,.48,.83,.54,.945,{w:.026,ph:.08,toe:[-.03,.03]}]]},
 27:{step:.12,lift:.05,bob:.014,sway:.02,legs:[[.535,.7,.53,.8,.6,.91,{w:.02,ph:.5,toe:[-.03,.03],far:1}],[.47,.68,.43,.805,.465,.94,{w:.022,ph:0,toe:[-.03,.03]}]]},
 28:{step:.17,lift:.075,bob:.02,sway:.014,legs:[[.72,.54,.82,.59,.96,.855,{w:.018,ph:.58,toe:[-.02,.03],far:1}],[.42,.6,.255,.585,.045,.905,{w:.02,ph:0,toe:[-.03,.03]}],[.6,.56,.7,.6,.85,.945,{w:.02,ph:.5,toe:[-.03,.03]}]]},
 29:{step:.12,lift:.05,bob:.026,sway:.02,heavy:1,legs:[[.12,.7,.15,.82,.14,.92,{w:.06,ph:0,toe:[-.07,.09]}],[.53,.71,.56,.81,.665,.92,{w:.05,ph:.5,toe:[-.06,.08]}],[.82,.72,.8,.81,.9,.87,{w:.045,ph:.1,toe:[-.07,.07]}]]},
 31:{step:.16,lift:.065,bob:.016,sway:.016,legs:[[.52,.62,.655,.665,.73,.86,{w:.018,ph:.12,toe:[-.02,.03],far:1}],[.4,.665,.23,.64,.075,.94,{w:.018,ph:0,toe:[-.02,.03]}],[.46,.64,.585,.75,.625,.945,{w:.02,ph:.5,toe:[-.02,.03]}]]},
 32:{step:.13,lift:.055,bob:.014,sway:.012,legs:[[.17,.66,.075,.72,.055,.9,{w:.028,ph:0,toe:[-.03,.03]}],[.265,.7,.205,.8,.2,.94,{w:.028,ph:.5,toe:[-.03,.03]}],[.42,.68,.43,.8,.465,.95,{w:.028,ph:.08,toe:[-.03,.03]}]]},
 33:{step:.08,lift:.045,bob:.02,sway:.045,legs:L4([.255,.81,.215,.86,.195,.93],[.36,.85,.345,.895,.34,.95],[.535,.85,.565,.895,.58,.95],[.7,.81,.73,.855,.715,.91],{w:.028,toe:[-.025,.025]})},
 35:{step:.14,lift:.055,bob:.016,sway:.014,heavy:1,legs:[[.32,.715,.225,.755,.095,.9,{w:.034,ph:0,toe:[-.04,.03]}],[.475,.715,.43,.81,.36,.94,{w:.034,ph:.5,toe:[-.035,.04]}],[.605,.715,.68,.805,.775,.925,{w:.034,ph:.08,toe:[-.04,.05]}]]},
 36:{step:.14,lift:.055,bob:.016,sway:.014,heavy:1,legs:[[.3,.725,.2,.775,.08,.905,{w:.034,ph:0,toe:[-.03,.04]}],[.455,.73,.41,.82,.355,.945,{w:.034,ph:.5,toe:[-.035,.04]}],[.575,.725,.66,.81,.785,.925,{w:.034,ph:.08,toe:[-.05,.04]}]]},
 38:{step:.14,lift:.055,bob:.014,sway:.012,heavy:1,legs:[[.285,.7,.18,.765,.065,.905,{w:.032,ph:0,toe:[-.03,.03]}],[.375,.71,.33,.8,.28,.93,{w:.032,ph:.5,toe:[-.03,.04]}],[.495,.73,.535,.83,.63,.93,{w:.034,ph:.08,toe:[-.05,.04]}]]},
 39:{step:.12,lift:.05,bob:.014,sway:.022,legs:[[.51,.7,.495,.79,.56,.895,{w:.018,ph:.5,toe:[-.03,.04],far:1}],[.365,.72,.36,.83,.395,.935,{w:.02,ph:0,toe:[-.03,.03]}]]},
 40:{step:.11,lift:.045,bob:.016,sway:.03,legs:[[.505,.745,.535,.81,.59,.88,{w:.024,ph:.5,toe:[-.03,.04],far:1}],[.385,.77,.36,.855,.415,.935,{w:.028,ph:0,toe:[-.05,.04]}]]},
 45:{step:.15,lift:.07,bob:.022,sway:.028,legs:[[.275,.7,.18,.765,.09,.905,{w:.03,ph:0,toe:[-.03,.03]}],[.45,.715,.42,.81,.385,.935,{w:.03,ph:.5,toe:[-.03,.03]}],[.605,.71,.69,.8,.775,.915,{w:.03,ph:.08,toe:[-.04,.04]}]]},
 50:{step:.14,lift:.06,bob:.018,sway:.02,heavy:1,legs:[[.43,.67,.42,.79,.45,.89,{w:.034,ph:.5,toe:[-.05,.06],far:1}],[.25,.62,.165,.77,.115,.925,{w:.036,ph:0,toe:[-.065,.06]}],[.345,.62,.335,.8,.34,.93,{w:.032,ph:.55,toe:[-.055,.055]}]]},
 55:{step:.15,lift:.065,bob:.016,sway:.01,legs:L4([.42,.72,.32,.63,.07,.925],[.485,.73,.43,.675,.365,.935],[.585,.72,.61,.66,.675,.935],[.665,.71,.775,.665,.915,.925],{w:.024,toe:[-.025,.03]})},
 56:{step:.07,lift:.03,bob:.01,sway:.022,legs:[[.415,.86,.41,.9,.42,.935,{w:.022,ph:0,toe:[-.05,.04]}],[.605,.8,.61,.86,.635,.91,{w:.022,ph:.5,toe:[-.05,.05]}]]},
 57:{step:.15,lift:.07,bob:.022,sway:.028,legs:L4([.275,.69,.225,.735,.06,.87],[.43,.7,.385,.79,.29,.93],[.555,.72,.605,.8,.7,.93],[.805,.7,.86,.77,.945,.86],{w:.024,toe:[-.025,.03]})},
 59:{step:.17,lift:.075,bob:.02,sway:.02,legs:[[.46,.74,.335,.69,.045,.89,{w:.02,ph:0,toe:[-.02,.03]}],[.525,.745,.455,.71,.325,.94,{w:.022,ph:.5,toe:[-.02,.03]}]]},
 61:{step:.09,lift:.035,bob:.012,sway:.02,legs:[[.38,.85,.385,.875,.385,.905,{w:.028,ph:.58,toe:[-.03,.04],far:1}],[.25,.84,.24,.875,.23,.915,{w:.032,ph:0,toe:[-.045,.05]}],[.61,.83,.62,.87,.63,.925,{w:.034,ph:.5,toe:[-.04,.05]}],[.72,.81,.735,.85,.755,.905,{w:.03,ph:.08,toe:[-.04,.04]}]]},
 // the snowball is a part of its own and rolls; the two front legs push it hand over hand
 64:{step:.12,lift:.06,bob:.018,sway:.018,heavy:1,legs:[[.44,.75,.482,.79,.455,.872,{w:.024,ph:.5,toe:[-.03,.055],far:1}],[.345,.76,.262,.795,.222,.895,{w:.03,ph:0,toe:[-.095,.035]}],[.362,.715,.375,.83,.362,.895,{w:.024,ph:.5,toe:[-.06,.03]}]],
  ball:{at:[.673,.795],r:.168,spikes:[[.56,.64,.592,.655,.59,.7,.565,.68],[.8,.605,.735,.65,.79,.7],[.868,.715,.815,.705,.825,.755],[.862,.888,.8,.84,.8,.885],[.8,.938,.765,.915,.785,.9],[.537,.93,.54,.885,.58,.92]]},
  arms:[{poly:[.632,.556,.66,.565,.7,.585,.735,.597,.742,.64,.705,.662,.66,.628,.632,.6],cut:[.655,.56,.7,.585,.735,.597,.742,.64,.705,.662,.66,.628],at:[.635,.578],amp:.1,ph:.5},
   {poly:[.44,.66,.48,.665,.55,.685,.6,.677,.645,.687,.645,.72,.635,.778,.6,.768,.555,.75,.5,.745,.45,.73,.43,.7],cut:[.478,.66,.55,.685,.6,.677,.645,.687,.645,.72,.635,.778,.6,.768,.555,.75,.5,.745,.478,.74],at:[.455,.688],amp:.12,ph:0}]},
 65:{step:.14,lift:.06,bob:.014,sway:.012,legs:[[.52,.66,.48,.735,.455,.86,{w:.014,ph:.58,toe:[-.03,.03],far:1}],[.6,.68,.695,.755,.755,.865,{w:.014,ph:.12,toe:[-.03,.03],far:1}],[.49,.63,.325,.655,.215,.92,{w:.018,ph:0,toe:[-.04,.03]}],[.555,.65,.6,.745,.625,.935,{w:.018,ph:.5,toe:[-.03,.04]}]]},
 66:{step:.12,lift:.045,bob:.022,sway:.026,heavy:2,legs:L4([.13,.74,.115,.82,.105,.9],[.3,.76,.285,.84,.275,.915],[.49,.76,.49,.84,.495,.925],[.7,.74,.705,.82,.71,.895],{w:.055,toe:[-.06,.065]})},
 67:{step:.13,lift:.05,bob:.02,sway:.03,legs:[[.575,.75,.615,.81,.68,.895,{w:.026,ph:.5,toe:[-.05,.06]}],[.445,.75,.405,.83,.39,.935,{w:.026,ph:0,toe:[-.05,.05]}]]},
 70:{step:.12,lift:.045,bob:.014,sway:.014,heavy:1,legs:[[.22,.74,.165,.79,.12,.905,{w:.032,ph:0,toe:[-.05,.04]}],[.385,.77,.345,.83,.325,.93,{w:.03,ph:.5,toe:[-.045,.04]}]]},
 71:{step:.15,lift:.06,bob:.016,sway:.014,heavy:1,legs:L4([.355,.73,.285,.76,.165,.885],[.47,.745,.415,.77,.32,.925],[.545,.72,.58,.82,.625,.935],[.675,.71,.745,.785,.825,.885],{w:.026,toe:[-.04,.04]})},
 23:{slug:1},68:{slug:1},52:{rock:1},51:{totem:1}
}
const _rigParts={}
// Cuts the picture once: the body without its limbs, and each limb as pieces that overlap at the joints
function rigCut(k,im){
 if(_rigParts[k])return _rigParts[k]
 const R=RIGS[k],S=Math.min(640,im.naturalWidth),H=Math.round(S*im.naturalHeight/im.naturalWidth),
  sheet=()=>{const cv=document.createElement('canvas');cv.width=S;cv.height=H;return cv.getContext('2d')},
  // only what the shape covers, with a soft edge, trimmed to the smallest box
  piece=draw=>{
   const m=sheet();m.filter=`blur(${S/400}px)`;m.fillStyle=m.strokeStyle='#000';m.lineCap=m.lineJoin='round';const [x0,y0,x1,y1]=draw(m);m.filter='none'
   m.globalCompositeOperation='source-in';m.drawImage(im,0,0,S,H)
   const pad=S*.012,x=Math.max(0,Math.floor(x0*S-pad)),y=Math.max(0,Math.floor(y0*H-pad)),w=Math.min(S,Math.ceil(x1*S+pad))-x,h=Math.min(H,Math.ceil(y1*H+pad))-y
   const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(m.canvas,-x,-y);return {cv,x:x/S,y:y/H,w:w/S,h:h/H}
  },
  bone=(q,x0,y0,x1,y1,w)=>{q.lineWidth=w*2*S;q.beginPath();q.moveTo(x0*S,y0*H);q.lineTo(x1*S,y1*H);q.stroke();return [Math.min(x0,x1)-w,Math.min(y0,y1)-w,Math.max(x0,x1)+w,Math.max(y0,y1)+w]},
  toes=(q,x,y,t,w)=>{const b=Math.min(1,.985);q.beginPath();q.moveTo((x-w)*S,(y-w*1.1)*H);q.lineTo((x+w)*S,(y-w*1.1)*H);q.lineTo((x+t[1])*S,(y+.02)*H);q.lineTo((x+t[1])*S,b*H);q.lineTo((x+t[0])*S,b*H);q.lineTo((x+t[0])*S,(y+.02)*H);q.closePath();q.fill();return [x+Math.min(-w,t[0]),y-w*1.1,x+Math.max(w,t[1]),b]},
  poly=(q,p)=>{q.beginPath();for(let i=0;i<p.length;i+=2)q.lineTo(p[i]*S,p[i+1]*H);q.closePath();q.fill();const xs=p.filter((_,i)=>i%2===0),ys=p.filter((_,i)=>i%2);return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]},
  both=(a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])]
 const body=sheet();body.drawImage(im,0,0,S,H);body.globalCompositeOperation='destination-out';body.lineCap=body.lineJoin='round';body.filter=`blur(${S/400}px)`
 const legs=(R.legs||[]).map(([hx,hy,kx,ky,fx,fy,o])=>{
  const w=o.w,ax=o.flat?fx:fx,ay=o.flat?fy-.03:fy
  const leg={o,hip:[hx,hy],knee:[kx,ky],foot:[ax,ay],thigh:piece(q=>bone(q,hx,hy,kx,ky,w*1.08)),
   shin:piece(q=>{const b=bone(q,kx,ky,ax,ay,w*1.12);return o.flat?b:both(b,toes(q,fx,fy,o.toe,w*.8))}),sole:o.flat?piece(q=>toes(q,fx,fy,o.toe,w*.95)):null}
  // the body keeps the upper third of the thigh: that is what the moving one slides over
  bone(body,hx+(kx-hx)*.62,hy+(ky-hy)*.62,kx,ky,w*1.05);bone(body,kx,ky,fx,fy,w*1.25);toes(body,fx,fy,o.toe,w*1.15)
  return leg
 })
 let ball=null
 if(R.ball){ // cut out round; where the claws lie on it, the other side of the ball fills the gap
  const {at:[bx,by],r,spikes}=R.ball,m=sheet(),hands=sheet(),disc=(q,k)=>{q.beginPath();q.arc(bx*S,by*H,r*k*S,0,7);q.fill();for(const p of spikes)poly(q,p)}
  for(const q of [m,hands])q.filter=`blur(${S/400}px)`
  disc(m,1);m.filter='none';m.globalCompositeOperation='source-in';m.drawImage(im,0,0,S,H)
  for(const a of R.arms)poly(hands,a.poly);hands.filter='none';m.globalCompositeOperation='destination-out';m.drawImage(hands.canvas,0,0)
  m.globalCompositeOperation='destination-over';m.save();m.beginPath();m.arc(bx*S,by*H,r*.97*S,0,7);m.clip();m.translate(bx*S,by*H);m.rotate(Math.PI);m.translate(-bx*S,-by*H);m.drawImage(im,0,0,S,H);m.restore()
  const n=Math.ceil(r*2.7*S),cv=document.createElement('canvas');cv.width=cv.height=n;cv.getContext('2d').drawImage(m.canvas,n/2-bx*S,n/2-by*H);ball={cv,k:n/S};disc(body,1.03)
 }
 const arms=(R.arms||[]).map(a=>{const p=piece(q=>poly(q,a.poly));if(ball)rigNoSnow(p.cv);poly(body,a.cut||a.poly);return {...a,...p}})
 let zone=null
 if(R.heavy>1){ // thin rags along the cuts of the big stone ones
  zone=sheet();zone.lineCap=zone.lineJoin='round';for(const [hx,hy,kx,ky,fx,fy,o] of R.legs){bone(zone,hx+(kx-hx)*.5,hy+(ky-hy)*.5,kx,ky,o.w*2.3);bone(zone,kx,ky,fx,fy,o.w*2.3)}
  for(const a of R.arms||[]){poly(zone,a.poly);zone.lineWidth=S*.07;zone.stroke()}
 }
 rigTidy(body,zone&&zone.getImageData.bind(zone))
 return _rigParts[k]={legs,arms,ball,body:body.canvas}
}
// the snow between the claws stays with the ball: only what is dark belongs to the hand
function rigNoSnow(cv){try{const q=cv.getContext('2d'),d=q.getImageData(0,0,cv.width,cv.height),p=d.data;for(let i=0;i<p.length;i+=4){const l=p[i]*.3+p[i+1]*.59+p[i+2]*.11;p[i+3]*=clamp((188-l)/42,0,1)}q.putImageData(d,0,0)}catch(e){}}
// What is left floating where a limb was cut away goes too: only the biggest connected piece (and anything nearly as big) is the body
function rigTidy(q,zone){
 try{
  q.filter='none';const {width:W,height:H}=q.canvas,d=q.getImageData(0,0,W,H),px=d.data
  if(zone){
   const z=zone(0,0,W,H).data,r=Math.round(W/110),on=new Uint8Array(W*H);for(let i=0;i<W*H;i++)on[i]=px[i*4+3]>90?1:0
   const run=(src,want,rad)=>{let a=src;for(const st of [1,W]){const b=new Uint8Array(W*H);for(let i=0;i<W*H;i++){let hit=0;for(let k=-rad;k<=rad&&!hit;k++){const j=i+k*st;if(j<0||j>=W*H?want===0:a[j]===want)hit=1}b[i]=hit?want:1-want}a=b}return a}
   const open=run(run(on,0,r),1,r+1);for(let i=0;i<W*H;i++)if(!open[i]&&z[i*4+3]>128)px[i*4+3]=0
  }
  const id=new Int32Array(W*H),size=[0],stack=[]
  for(let s=0;s<W*H;s++){
   if(id[s]||px[s*4+3]<70)continue
   const n=size.length;size.push(0);stack.push(s);id[s]=n
   while(stack.length){const i=stack.pop(),x=i%W;size[n]++;for(const j of [x?i-1:-1,x<W-1?i+1:-1,i-W,i+W])if(j>=0&&j<W*H&&!id[j]&&px[j*4+3]>=70){id[j]=n;stack.push(j)}}
  }
  const top=Math.max(...size),keep=size.map(n=>n>top*.03)
  // the faint edge of a piece belongs to it: keep it only next to something that stays
  const near=i=>{const x=i%W,y=(i/W)|0;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const u=x+a,v=y+b;if(u>=0&&v>=0&&u<W&&v<H&&id[v*W+u]&&keep[id[v*W+u]])return true}return false}
  for(let i=0;i<W*H;i++)if(px[i*4+3]&&(id[i]?!keep[id[i]]:!near(i)))px[i*4+3]=0
  q.putImageData(d,0,0)
 }catch(e){} // opened from the disk the browser does not hand out pixels; then the slivers stay
}
// How far the creature really went since the last picture, and how much it is walking (0..1)
function rigGait(a,R,h,t){
 const dt=clamp(t-(a._rigT??t),0,.1),dx=a.x-(a._rigX??a.x),air=(a._jumpY||0)>5||a._arrive>0
 a._rigT=t;a._rigX=a.x
 const go=!air&&Math.abs(dx)<60?dx*(a.dir||1):0,want=dt>0&&Math.abs(go)/dt>8?1:0
 a._rigGo=(a._rigGo||0)+(want-(a._rigGo||0))*Math.min(1,dt*(want?14:6))
 // at a run the stride gets longer, and the legs never whirl faster than the eye can follow
 const run=clamp((dt>0?Math.abs(go)/dt-240:0)/480,0,1);a._rigRun=(a._rigRun||0)+(run-(a._rigRun||0))*Math.min(1,dt*10)
 a._rigP=((a._rigP||0)+clamp(go/Math.max(8,(R.step||.12)*h/.6*(1+a._rigRun*.7)),-3.6*dt,3.6*dt)+10)%1
 a._rigAir=(a._rigAir||0)+((air?1:0)-(a._rigAir||0))*Math.min(1,dt*14)
 return {p:a._rigP,go:a._rigGo,air:a._rigAir,run:a._rigRun,mv:go,dt}
}
const _soft=u=>u*u*(3-2*u)
function rigDraw(c,k,im,w,h,footY,t,o){
 const R=RIGS[k];if(!R)return false
 const a=o.animKey||{x:0,dir:1};if(R.totem)return rigTotem(c,im,w,h,footY,t,o,a);if(R.snow)return rigSnowman(c,im,w,h,footY,t,o,a)
 const g=rigGait(a,R,R.byW?w:h,t),X=x=>(x-.5)*w,Y=y=>(y-footY)*h,TAU=Math.PI*2
 if(R.slug){ // a wave runs along the foot of the snail; it stretches and gathers
  const n=26,iw=im.naturalWidth/n,ih=im.naturalHeight,q=t*2.1+g.p*TAU*2,am=.004+.016*g.go,s=1+Math.sin(q)*.018*(.4+g.go)
  for(let i=0;i<n;i++){const u=i/n,at=v=>X(v)*s+Math.sin(q-v*8)*am*w,x0=at(u),x1=at(u+1/n),up=Math.max(0,Math.sin(q-u*8))*.012*h*g.go,y=1+Math.sin(q-u*8)*.012;c.drawImage(im,i*iw,0,iw,ih,x0,-h*footY*y-up,x1-x0+.8,h*y)}
  return true
 }
 if(R.rock){ // the heavy urn rolls from edge to edge of its base
  const s=Math.sin(g.p*TAU*2),r=s*.075*g.go+Math.sin(t*1.3)*.008,px=-w*.22+s*w*.09*g.go
  c.save();c.translate(px,-Math.abs(s)*h*.012*g.go);c.rotate(r);c.translate(-px,0);c.drawImage(im,-w*.5,-h*footY,w,h);c.restore();return true
 }
 const P=rigCut(k,im),M=g.go,G=a._gallop?1:0,low=a._low||0,step=R.step*w*(1+g.run*.7)*(G?1.35:1),TW=TAU*g.p // gallop: hind legs together, then the front ones, and the back swings between them
 // the body: it breathes, sinks into each step, rolls over the standing leg, ducks and leans into the walk; the feet stay where they are
 const dip=(.0045*(1+Math.sin(t*1.9+k))+M*(R.bob*(.62-.5*Math.cos(TW*2))+.006)+(o.crouch||0)*.075-G*M*.03*(.5+.5*Math.sin(TW-.6))+Math.abs(low)*.012)*h*(1-g.air),roll=G*M*.05*Math.sin(TW+.5)+low*.085+M*R.sway*Math.sin(TW)+Math.sin(t*1.1+k)*.004+M*(.018+g.run*.05)-(o.crouch||0)*.03,shift=M*Math.cos(TW)*R.sway*.22*w,cx=0,cy=Y(.62)
 const cs=Math.cos(roll),sn=Math.sin(roll),carry=(x,y)=>[cx+(x-cx)*cs-(y-cy)*sn+shift,cy+(x-cx)*sn+(y-cy)*cs+dip]
 const put=p=>c.drawImage(p.cv,X(p.x),Y(p.y),p.w*w,p.h*h)
 const limb=L=>{
  const f=((g.p+(G?(L.hip[0]<.5?0:.48)+(L.o.ph>=.5?.11:0):L.o.ph))%1),st=G?.44:.6,swing=f>=st,u=swing?(f-st)/(1-st):f/st,fx0=X(L.foot[0]),fy0=Y(L.foot[1]),hx0=X(L.hip[0]),hy0=Y(L.hip[1]),kx0=X(L.knee[0]),ky0=Y(L.knee[1])
  const go=swing?-.5+_soft(u):.5-u,up=swing?Math.sin(Math.PI*u):0
  if(swing!==L._sw&&o.animKey){if(a._rigSteps&&!swing&&a._rigSteps[L.o.ph]&&M>.5)rigStep(a,R,(fx0+go*step*M)*(a.dir||1),h);(a._rigSteps??={})[L.o.ph]=swing}
  const [hx,hy]=carry(hx0,hy0)
  let fx=fx0+go*step*M,fy=fy0-up*R.lift*h*M*(1+g.run*.5)*(G?1.5:1)
  // in the air the legs hang loose and are drawn up a little
  if(g.air){fx+=g.air*(-.03*w+Math.sin(t*9+L.o.ph*9)*.006*w);fy-=g.air*.045*h}
  // two bones between hip and foot; the knee keeps the side it has in the painting
  const A=Math.hypot(kx0-hx0,ky0-hy0),Bn=Math.hypot(fx0-kx0,fy0-ky0);let dx=fx-hx,dy=fy-hy,D=Math.hypot(dx,dy);const far=(A+Bn)*.9995,near=Math.abs(A-Bn)+.5
  if(D>far){fx=hx+dx*far/D;fy=hy+dy*far/D;D=far}else if(D<near)D=near
  const side=(kx0-hx0)*(fy0-hy0)-(ky0-hy0)*(fx0-hx0)>=0?1:-1,base=Math.atan2(fy-hy,fx-hx),bend=Math.acos(clamp((A*A+D*D-Bn*Bn)/(2*A*D),-1,1))
  const ta=base-side*bend,kx=hx+Math.cos(ta)*A,ky=hy+Math.sin(ta)*A
  const turnA=ta-Math.atan2(ky0-hy0,kx0-hx0),turnB=Math.atan2(fy-ky,fx-kx)-Math.atan2(fy0-ky0,fx0-kx0)
  const bone=(p,x0,y0,x,y,r)=>{c.save();c.translate(x,y);c.rotate(r);c.translate(-x0,-y0);put(p);c.restore()}
  const shin=()=>bone(L.shin,kx0,ky0,kx,ky,turnB),sole=()=>L.sole&&bone(L.sole,fx0,fy0,fx,fy,swing?(Math.sin(Math.PI*2*u)*.24+.05)*M:0)
  sole();shin();bone(L.thigh,hx0,hy0,hx,hy,turnA)
 }
 for(const L of P.legs)if(L.o.far)limb(L)
 c.save();c.translate(cx+shift,cy+dip);c.rotate(roll);c.translate(-cx,-cy)
 c.drawImage(P.body,-w*.5,-h*footY,w,h);c.restore()
 if(P.ball&&!a._ballOff){
  const {at,r}=R.ball,s=a._ballAt?clamp((t-a._ballAt)/.7,0,1):1,sc=.25+.75*_soft(s);a._ballA=(a._ballA||0)+clamp(g.mv/(r*w),-15*g.dt,15*g.dt)
  if(s>0){c.save();c.translate(X(at[0]),Y(at[1]+r)-r*h*sc-Math.abs(Math.sin(a._ballA*1.5))*M*g.run*h*.012);c.rotate(a._ballA);const n=P.ball.k*w*sc;c.drawImage(P.ball.cv,-n/2,-n/2,n,n);c.restore()}
 }
 for(const L of P.legs)if(!L.o.far)limb(L)
 for(const m of P.arms){
  const [x,y]=carry(X(m.at[0]),Y(m.at[1])),r=roll+M*m.amp*Math.sin(TW+m.ph*TAU)+Math.sin(t*1.6+m.ph*4)*m.amp*.12-g.air*m.amp*1.6+(m.head?o.head||0:0)
  c.save();c.translate(x,y);c.rotate(r);c.translate(-X(m.at[0]),-Y(m.at[1]));put(m);c.restore()
 }
 return true
}
// a foot comes down
function rigStep(a,R,dx,h){
 if(!S.fx||!B||!B.units?.includes(a)&&a.kind!=='husk'||typeof spawnSmoke!=='function')return
 const x=a.x+dx,y=floorAt(x),n=R.heavy||0,sand=B.arenaBg?'rgba(206,172,118,.5)':'rgba(176,164,140,.42)'
 for(let i=0;i<1+n*2;i++)spawnSmoke(x+(rand()-.5)*20,y-3,(i%2?1:-1)*(12+n*14+rand()*20),-8-n*4,4+n*3,sand,.36+n*.09,1.7)
 if(n>1){B.shake=Math.max(B.shake||0,n*1.3);if(n>2){spawnDebris(x,y,3,.45);if(typeof b2Sfx==='function')b2Sfx('stone_step')}}
}

/* ---------- The Cursed Totem: three heads on one invisible axle ---------- */
// Cut through the two bands of light: [outline of the head, middle of the turn, height of the light under it]
const TOTEM_CUT=[{p:[0,0,1,0,1,.372,0,.372],y:.22,band:.37},{p:[0,.372,1,.372,1,.55,.69,.6,.66,.625,0,.625],y:.49,band:.63},{p:[0,.625,.66,.625,.69,.6,1,.55,1,1,0,1],y:.78,band:.9}],TOTEM_AXIS=.45
// How far each head has turned: they start one after another and settle softly. a._twirl = 0..1 of the whole move.
const totemYaw=(a,i)=>{const p=a._twirl;if(!(p>0))return 0;const u=clamp((p-i*.13)/.72,0,1),e=u<.5?8*u*u*u*u:1-Math.pow(-2*u+2,4)/2;return e*Math.PI*2*(i%2?-1:1)}
function rigTotem(c,im,w,h,footY,t,o,a){
 const X=x=>(x-.5)*w,Y=y=>(y-footY)*h,iw=im.naturalWidth,ih=im.naturalHeight,dt=clamp(t-(a._rigT??t),0,.1);a._rigT=t
 a._totV=(a._totV||0)+(((a._flyVx||0)*(a.dir||1))-(a._totV||0))*Math.min(1,dt*5) // it trails behind its own flight, head by head
 const tw=a._twirl>0?a._twirl:0,open=Math.sin(Math.PI*clamp(tw,0,1)),ax=X(TOTEM_AXIS),glow=ENEMY_3STATE[51].glowCol
 const pose=i=>{const lag=t*1.25-i*.85;return {x:Math.sin(lag)*w*.016*(3-i)*.6-(a._totV||0)*.0007*w*(2-i)*.5,y:Math.sin(t*1.7-i*1.1)*h*.007+(i-1)*open*h*.055,r:Math.sin(lag+.6)*.028+(a._totV||0)*.0003*(2-i),yaw:totemYaw(a,i)}}
 const ribbon=(front)=>{ // light winds round the column while it turns
  if(!S.fx||open<.03)return
  c.save();c.globalCompositeOperation='lighter';c.lineCap='round'
  for(let s=0;s<3;s++)for(let j=0;j<26;j++){
   const q=j/26,an=q*7.4+t*7+s*2.094,z=Math.sin(an);if((z>0)!==front)continue
   const an2=an+.3,y=Y(.05+.86*q),x0=ax+Math.cos(an)*w*(.27+.05*open),x1=ax+Math.cos(an2)*w*(.27+.05*open)
   c.strokeStyle=s===1?'#eafff4':s?'#9dffd6':'#58f0c4';c.globalAlpha=open*(.22+.5*Math.abs(z))*Math.sin(Math.PI*q);c.lineWidth=(s===1?2.2:5.5)*(.5+.5*Math.abs(z));c.beginPath();c.moveTo(x0,y+z*h*.02);c.lineTo(x1,y+Math.sin(an2)*h*.02+.86*h/26);c.stroke()
  }
  c.restore()
 }
 ribbon(false)
 for(let i=2;i>=0;i--){
  const C=TOTEM_CUT[i],s=pose(i),cy=Y(C.y),cos=Math.cos(s.yaw),side=Math.abs(cos),sx=(cos<0?-1:1)*Math.max(.2,side)
  if(i<2&&S.fx){ // the light that carries the head above: a small turning disc of runes
   const yy=Y(C.band)+s.y+(i===0?-1:0)*open*h*.02,r=w*(.15+.03*open),beat=.75+.25*Math.sin(t*3+i)
   c.save();c.globalCompositeOperation='lighter';const g2=c.createRadialGradient(ax,yy,2,ax,yy,r*1.7);g2.addColorStop(0,glow+'aa');g2.addColorStop(1,glow+'00');c.fillStyle=g2;c.globalAlpha=beat*(.35+.6*open);c.translate(0,yy);c.scale(1,.42);c.translate(0,-yy);c.beginPath();c.arc(ax,yy,r*1.7,0,7);c.fill();c.restore()
   c.save();c.globalCompositeOperation='lighter';c.fillStyle='#e6fff6';c.font=`bold ${Math.round(h*.034)}px serif`;c.textAlign='center'
   for(let j=0;j<7;j++){const an=j*Math.PI*2/7+t*(i?-1.5:1.5)*(1+open*3),z=Math.sin(an);c.globalAlpha=(.2+.55*open)*(.5+.5*z);c.fillText('ᚠᚱᛃᛉᛏᛖᛗ'[j],ax+Math.cos(an)*r*1.35,yy+z*r*.34)}
   c.restore()
  }
  c.save();c.translate(ax+s.x,cy+s.y);c.rotate(s.r);c.scale(sx,1+(1-side)*.03)
  c.beginPath();for(let j=0;j<C.p.length;j+=2)c.lineTo(X(C.p[j])-ax,Y(C.p[j+1])-cy+(C.p[j+1]>.1&&C.p[j+1]<.9?(j<4?-.4:.4):0));c.closePath();c.clip()
  c.drawImage(im,0,0,iw,ih,X(0)-ax,Y(0)-cy,w,h)
  if(side<.98){c.globalCompositeOperation='source-atop'}
  c.restore()
  if(side<.75&&S.fx){ // edge on, a head flares
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha=(1-side)*.55;const g3=c.createRadialGradient(ax,cy+s.y,2,ax,cy+s.y,w*.24);g3.addColorStop(0,'#d8fff0');g3.addColorStop(.4,glow+'88');g3.addColorStop(1,glow+'00');c.fillStyle=g3;c.beginPath();c.arc(ax,cy+s.y,w*.24,0,7);c.fill();c.restore()
  }
 }
 ribbon(true)
 if(S.fx){ // mint leaves drift round it, faster while it turns
  c.save()
  for(let j=0;j<9;j++){
   const an=t*(.7+j%3*.12)*(1+open*2.6)+j*.7,z=Math.sin(an),y=Y(.12+.78*((j*.37+t*.03)%1)),x=ax+Math.cos(an)*w*(.3+.04*(j%3)+.08*open),r=h*(.012+.005*(j%3))
   c.globalAlpha=(.3+.4*(z*.5+.5))*(.55+.45*open);c.fillStyle=j%2?'#58c98a':'#a6f2c4';c.save();c.translate(x,y+z*h*.03);c.rotate(an*2+j);c.beginPath();c.moveTo(-r*1.5,0);c.quadraticCurveTo(0,-r,r*1.5,0);c.quadraticCurveTo(0,r,-r*1.5,0);c.fill();c.restore()
  }
  c.restore()
 }
 return true
}
