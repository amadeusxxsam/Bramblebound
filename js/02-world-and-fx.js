'use strict';

const BADGE_ATLAS_IDS=['ui_profile','ui_bag','ui_skills','ui_quests','ui_market','ui_chest','ui_forge','ui_arena','ui_gold_coin','ui_gems','ui_ore','ui_arena_token','ui_bestiary','ui_sp_star','ui_map','ui_rebirth_crest']
const badge=(i,n=50)=>{const aid=BADGE_ATLAS_IDS[i];if(aid&&typeof hasAtlasIcon==='function'&&hasAtlasIcon(aid))return atlasIcon(aid,n,'pin-atlas');return `<i aria-hidden="true" class="pin" style="width:${n}px;height:${n}px;background-position:${i%4*100/3}% ${Math.floor(i/4)*100/3}%"></i>`}
const rune=(i,n=48)=>{let sk=typeof skillById==='function'?skillById(i):null;if(sk&&CLASSES[sk.job]?.sheet){let col=sk.slot%4,row=Math.floor(sk.slot/4);return `<i class="rune sk-ico${sk.kind==='ultimate'?' is-ult':''}" aria-hidden="true" style="width:${n}px;height:${n}px;background-image:url(images/skills-${CLASSES[sk.job].sheet}.webp);background-position:${(col*100/3).toFixed(4)}% ${row*50}%"></i>`}let ic=sk?sk.icon:i;return ic>=20&&ic<32?ink7(ic-16,n):`<i class="rune" aria-hidden="true" style="width:${n}px;height:${n}px;background-position:${ic%5*25}% ${Math.floor(ic/5)*25}%"></i>`}
const bpNow=()=>{let a=stats();return a[0]*8+a[1]*5+a[2]+a[3]*2+a[4]+a[5]+a[6]}
function confirmResetAccount(){
 modal('Reset Account to Lv.1?',`<div style="padding:8px 4px;line-height:1.5;color:#e8eef8">
  <p style="margin:0 0 12px">Wipe your current save and start fresh at <b>Level 1</b> with <b>2,000 coins</b>, <b>10 gems</b>, your class basic weapon, <b>2 basic armor pieces</b>, and an empty bag?${AC.ses?' <b>Your online save starts again too.</b>':''}</p>
  <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:14px">
   <button class="alt" onclick="M.innerHTML=''">Cancel</button>
   <button style="background:#d9413b;color:#fff" onclick="gameReset()">↺ Reset to Lv.1</button>
  </div></div>`)
}
function village(){
 let qs=questsReady(),daily=qs[0],stage=Math.min(104,S.clears),task=daily?'Claim reward':'Next stage'
 let roof=(x,y,w,h,label,fn)=>`<button class="roof plain" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" onclick="${fn}"><span>${label}</span></button>`
 let top=(label,glyph,fn)=>`<button class="cog" title="${label}" aria-label="${label}" onclick="${fn}">${glyph}</button>`
 return `<div class=village>
 <div class=garland><span class=realm>${'Frostbell Village'}</span>
 ${energyBar()}${wallet()}
 <div class=tools>${top('Reset Account (Lv.1)','↺','confirmResetAccount()')}${top('Forge','⚒','upgradeBench()')}${top('Sound',S.volume?'♫':'×♫','S.volume=!S.volume;home()')}${top('Settings','⚙','settings()')}</div></div>
 <button class="identity plain" onclick="profile()"><canvas id=face width=150 height=150></canvas><span class=lvl>${S.lv}</span><div>${S.name}<br><small>${jobs()[S.job]} ${S.reb?'✦'+S.reb:''}</small><div class=progress><i style="width:${S.xp/need()*100}%"></i></div><span class=rating>${'Power'} ${bpNow()}</span></div></button>
 ${town()}
 <button class="plain onstage" title="${'Your ant'}" aria-label="${'Your ant'}" onclick="profile()"></button>
 <div class=woodpost><button class=plain onclick="mapOpen()">Adventure</button><button class=plain onclick="arena()">Arena</button></div>
 <div class=notice>
 <button class="plain questlink" onclick="${daily?'quests()':'mapOpen()'}">${badge(daily?4:14,63)}<div><b>${task}</b><br>${daily?(daily.name||'Bonus for a finished list'):(stage+1)+' · '+worlds()[Math.floor(stage/5)]}</div></button>
 </div>
 <nav class=quick><button class=plain onclick="bookOpen()">${_fIco('ui_monster_book',68)}<span>Book</span>${bookReady()?`<sup class=dot>${bookReady()}</sup>`:bookState().fresh?'<sup class=dot>!</sup>':''}</button>${'Hero|Bag|Market|Forge|Skills|Quests'.split('|').map((s,i)=>btn((i===4?glyph6(0,63):badge([0,1,5,6,2,3][i],i===1?80:68))+'<span>'+s+'</span>'+(i===5&&daily||i===4&&S.sp?'<sup class=dot>'+(i===4?S.sp:'!')+'</sup>':''),['profile()','inventory(0)','inventory(1)','upgradeBench()','skills()','quests()'][i],'plain')).join('')}</nav>
 </div>`
}
function lookout(){
 page='lookout'
 modal('The lookout',`<div class="stack center"><div class="box flex center">${badge(12,95)}<div>${'Stages cleared'} <b>${S.clears} / 104</b><br>${'Stars collected'} <b>${Object.values(S.stars).reduce((s,n)=>s+n,0)} / 312</b></div></div>
 <div class="row box">${'Storm trails'} <b>${Object.keys(S.paths).length} / 21</b></div>
 <div class="row box">${'Collection'} <b>${new Set((S.inv||[]).map(x=>x.itemId)).size} / ${ITEM_CATALOG.length}</b></div>
 <div class="flex center">${btn('Adventure','mapOpen()','green')}${btn('Arena','arena()')}</div></div>`,true)
}
// A soft round light. Each colour is painted once and then only copied: a new gradient for every light in every frame is what slow phones choke on.
const _lightInks=new Map()
function softInk(key,stops,n=128){
 let cv=_lightInks.get(key);if(cv)return cv
 cv=document.createElement('canvas');cv.width=cv.height=n;const q=cv.getContext('2d'),g=q.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2)
 for(const [at,col] of stops)g.addColorStop(at,col);q.fillStyle=g;q.fillRect(0,0,n,n)
 if(_lightInks.size>400)_lightInks.clear();_lightInks.set(key,cv);return cv
}
function light(x,y,r,c,ry=r){
 if(!(r>0))return
 const v=fxColor(String(c).trim()),rgb=`${v[0]},${v[1]},${v[2]}`,a=ctx.globalAlpha
 ctx.globalAlpha=a*v[3];ctx.drawImage(softInk(rgb,[[0,`rgb(${rgb})`],[1,`rgba(${rgb},0)`]]),x-r,y-ry,r*2,ry*2);ctx.globalAlpha=a
}
// The painted background with its fixed tints already on it: one picture instead of three layers over the whole screen
const _backInks=new Map()
// On phones it is made exactly as large as it is shown (w, h) and also carries the soft shade that landscape() lays over it elsewhere.
function bakedBack(bg,tint,night,w=0,h=0,ray=null,wide=1){
 const key=[bg.src,tint,night,w,h,ray].join('|');let cv=_backInks.get(key);if(cv)return cv
 cv=document.createElement('canvas');cv.width=w||bg.naturalWidth;cv.height=h||bg.naturalHeight;const q=cv.getContext('2d'),W=cv.width,H=cv.height
 q.imageSmoothingQuality='high';q.drawImage(bg,0,0,W,H);q.fillStyle=tint;q.fillRect(0,0,W,H)
 if(night){const top=H*44/808,g=q.createLinearGradient(0,top,0,H-top);g.addColorStop(0,'rgba(4,7,18,0.12)');g.addColorStop(.45,'rgba(4,8,20,0.22)');g.addColorStop(1,'rgba(3,5,14,0.42)');q.fillStyle=g;q.fillRect(0,0,W,H)}
 if(w){const g=q.createLinearGradient(0,H*.22,0,H*.76);g.addColorStop(0,'#0e112416');g.addColorStop(.38,'#27254706');g.addColorStop(.85,'#17153444');q.fillStyle=g;q.fillRect(0,0,W,H)
  if(ray){const z=W/wide,x0=(wide-VW)/2;q.globalCompositeOperation='lighter';for(let r=0;r<3;r++)q.drawImage(rayInk(ray),(140+r*410*VW/1280+x0)*z,x0*.56*z,310*z,580*z)}}
 if(_backInks.size>2)_backInks.delete(_backInks.keys().next().value);_backInks.set(key,cv);return cv
}
// One ray of light from the sky with feathered sides, 310 by 580
function rayInk(col){
 const key='ray'+col;let cv=_lightInks.get(key);if(cv)return cv
 cv=document.createElement('canvas');cv.width=310;cv.height=580;const q=cv.getContext('2d'),g=q.createLinearGradient(50,0,170,560)
 g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.globalCompositeOperation='lighter';q.globalAlpha=1/6
 for(let n=0;n<6;n++){const i=n*11;q.beginPath();q.moveTo(10+i,0);q.lineTo(145-i,0);q.lineTo(300-i*1.6,580);q.lineTo(100+i*1.6,580);q.closePath();q.fill()}
 _lightInks.set(key,cv);return cv
}
// === EFFECT BRUSHES: no effect is a flat disc or an even outline ===
// Stamps, painted once per colour and then only copied (cheap): fxDot = a glowing drop of light (a dark colour gives a soft shadow), fxPuff = lumpy
// smoke, mist or dust, fxGlint = a four-pointed sparkle, fxFlake = a snow crystal, fxBubble = a bubble with rim light and reflection.
// Strokes, which use the current strokeStyle, lineWidth and dash: fxRing = a ring of energy with light running round it, fxArc = a crescent with
// pointed ends. fxBeam = a ray of light between two points, fxShaft = light falling from the sky to the ground. fxDisc = the soft form of a filled circle, fxRock = a chipped stone, fxGloss = reflections on a shield dome.
const _fxCols=new Map(),_fxInks=new Map()
function fxColor(c){ // any CSS colour -> [r,g,b,alpha]
 let v=_fxCols.get(c);if(v)return v
 if(c[0]==='#'){let h=c.slice(1);if(h.length<5)h=[...h].map(x=>x+x).join('');v=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));v.push(h.length>6?parseInt(h.slice(6,8),16)/255:1)}
 else if(c.startsWith('rgb')){v=c.match(/[\d.]+/g).map(Number);if(v.length<4)v.push(1)}
 else{const q=document.createElement('canvas').getContext('2d');q.fillStyle=c;v=fxColor(q.fillStyle)}
 if(_fxCols.size>1500)_fxCols.clear();_fxCols.set(c,v);return v
}
const fxMix=(v,w,k)=>[0,1,2].map(i=>Math.round(v[i]+(w[i]-v[i])*k)),fxCss=(v,a)=>`rgba(${v[0]},${v[1]},${v[2]},${a})`,FX_WHITE=[255,255,255]
function _fxInk(kind,v){
 const key=kind+(v[0]>>3)+'.'+(v[1]>>3)+'.'+(v[2]>>3);let cv=_fxInks.get(key);if(cv)return cv
 const N=kind[0]==='p'?128:64,m=N/2,rnd=n=>{const q=Math.sin(n*127.1+kind.charCodeAt(kind.length-1)*31.7)*43758.5453;return q-Math.floor(q)}
 cv=document.createElement('canvas');cv.width=cv.height=N;const q=cv.getContext('2d'),dark=v[0]*.3+v[1]*.59+v[2]*.11<70
 const ball=(x,y,r,stops)=>{const g=q.createRadialGradient(x,y,0,x,y,r);for(const [at,w,a] of stops)g.addColorStop(at,fxCss(w,a));q.fillStyle=g;q.fillRect(x-r,y-r,r*2,r*2)}
 if(kind==='dot')ball(m,m,m,dark?[[0,v,1],[.35,v,.84],[.7,v,.28],[1,v,0]]:[[0,fxMix(v,FX_WHITE,.8),1],[.2,fxMix(v,FX_WHITE,.45),.98],[.42,v,.84],[.68,v,.3],[1,v,0]])
 else if(kind[0]==='p'){ // lumps, lit from above
  for(let i=0;i<15;i++){const a=i*2.4+rnd(i)*.9,d=Math.sqrt(i/15)*N*.31,r=N*(.13+.11*rnd(i+40));ball(m+cos(a)*d,m+sin(a)*d*.86,r,[[0,v,.62],[.5,v,.36],[1,v,0]])}
  q.globalCompositeOperation='source-atop';for(let i=0;i<9;i++){const a=i*2.4+rnd(i+9),d=Math.sqrt(i/9)*N*.27,x=m+cos(a)*d,y=m+sin(a)*d*.8;ball(x-3,y-N*.06,N*.13,[[0,FX_WHITE,.2],[1,FX_WHITE,0]]);ball(x+2,y+N*.08,N*.14,[[0,[0,0,0],.13],[1,[0,0,0],0]])}
  q.globalCompositeOperation='destination-in';ball(m,m,m,[[0,v,1],[.5,v,.96],[.8,v,.42],[1,v,0]])
 }else if(kind==='glint'){
  ball(m,m,m*.62,[[0,fxMix(v,FX_WHITE,.6),.75],[.35,v,.34],[1,v,0]])
  for(const [w,h] of [[m*.96,2.6],[2.6,m*.96]]){const g=q.createRadialGradient(m,m,0,m,m,m);g.addColorStop(0,'#fff');g.addColorStop(.35,fxCss(fxMix(v,FX_WHITE,.55),.95));g.addColorStop(1,fxCss(v,0));q.fillStyle=g;q.beginPath();q.moveTo(m-w,m);q.quadraticCurveTo(m-1,m-1,m,m-h);q.quadraticCurveTo(m+1,m-1,m+w,m);q.quadraticCurveTo(m+1,m+1,m,m+h);q.quadraticCurveTo(m-1,m+1,m-w,m);q.fill()}
  ball(m,m,7,[[0,FX_WHITE,1],[1,FX_WHITE,0]])
 }else if(kind==='flake'){
  ball(m,m,m*.7,[[0,v,.4],[1,v,0]]);q.translate(m,m);q.strokeStyle=fxCss(v,.96);q.lineCap='round'
  for(let i=0;i<6;i++){q.rotate(Math.PI/3);q.lineWidth=3;q.beginPath();q.moveTo(0,0);q.lineTo(0,-25);q.stroke();q.lineWidth=2.2;for(const [y,l] of [[-10,6],[-17,8]])for(const s of [-1,1]){q.beginPath();q.moveTo(0,y);q.lineTo(l*s,y-l*.75);q.stroke()}}
 }else{ // bubble
  ball(m,m,30,[[0,v,.03],[.72,v,.12],[.9,v,.62],[.96,fxMix(v,FX_WHITE,.6),.85],[1,v,0]])
  q.strokeStyle='rgba(255,255,255,.9)';q.lineCap='round';q.lineWidth=4.5;q.beginPath();q.arc(m,m,19,-2.6,-1.75);q.stroke();q.lineWidth=2.4;q.globalAlpha=.6;q.beginPath();q.arc(m,m,20,.35,.95);q.stroke()
 }
 if(_fxInks.size>420)_fxInks.clear();_fxInks.set(key,cv);return cv
}
function _fxStamp(kind,x,y,rx,ry,col,rot,grow){
 if(!(rx>0&&ry>0))return
 const v=fxColor(col),im=_fxInk(kind,v),a=ctx.globalAlpha,w=rx*grow,h=ry*grow
 if(v[3]<1)ctx.globalAlpha=a*v[3]
 if(rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.drawImage(im,-w,-h,w*2,h*2);ctx.restore()}else ctx.drawImage(im,x-w,y-h,w*2,h*2)
 ctx.globalAlpha=a
}
const fxDot=(x,y,rx,ry,col,rot=0)=>_fxStamp('dot',x,y,rx,ry,col,rot,1.6)
const fxPuff=(x,y,rx,ry,col,rot=0,k=0)=>_fxStamp('p'+(k&3),x,y,rx,ry,col,rot,1.25)
const fxGlint=(x,y,r,col,rot=0)=>_fxStamp('glint',x,y,r,r,col,rot,1)
const fxFlake=(x,y,r,col,rot=0)=>_fxStamp('flake',x,y,r,r,col,rot,1.2)
const fxBubble=(x,y,r,col)=>_fxStamp('bubble',x,y,r,r,col,0,1.07)
function fxDisc(x,y,r){if(typeof ctx.fillStyle==='string')fxDot(x,y,r,r,ctx.fillStyle);else{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}}
// Marks of light. Nothing here has an edge: each is a blurred glow, painted once per colour and stretched to size.
// fxHalo = a blurred ring, w its thickness. fxCrescent = a blurred bow, open at both ends. fxStreak = a blurred trail between two points.
const _haloSizes=[.05,.1,.18,.3,.5]
function _haloInk(v,b,cut){
 const key='h'+b+(cut?'c':'')+(v[0]>>3)+'.'+(v[1]>>3)+'.'+(v[2]>>3);let cv=_fxInks.get(key);if(cv)return cv
 const N=b?128:192,m=N/2,R=m*.66,sg=_haloSizes[b]*R,q=(cv=document.createElement('canvas')).getContext('2d');cv.width=cv.height=N
 const g=q.createRadialGradient(m,m,0,m,m,m),hot=fxMix(v,FX_WHITE,.55)
 for(let i=0;i<=40;i++){const r=i/40*m,d=(r-R)/sg,core=Math.exp(-d*d*1.6),glow=Math.exp(-Math.abs(d)*.9)*.34,a=Math.min(1,core*.8+glow)*Math.min(1,(1-i/40)*5);g.addColorStop(i/40,fxCss(fxMix(v,hot,core),a.toFixed(3)))}
 q.fillStyle=g;q.fillRect(0,0,N,N)
 if(cut){q.globalCompositeOperation='destination-in';const k=q.createLinearGradient(m,0,N,0);k.addColorStop(0,'#0000');k.addColorStop(.12,'#0000');k.addColorStop(.62,'#000');q.fillStyle=k;q.fillRect(0,0,N,N)}
 if(_fxInks.size>420)_fxInks.clear();_fxInks.set(key,cv);return cv
}
function fxHalo(x,y,rx,ry,w,col,rot=0,cut=false){
 if(!(rx>0&&ry>0))return;const v=fxColor(col),t=w*1.15/rx;let b=0;while(b<4&&_haloSizes[b]<t*.8)b++
 const a=ctx.globalAlpha,W=rx/.66,H=ry/.66,im=_haloInk(v,b,cut);ctx.save();ctx.translate(x,y);if(rot)ctx.rotate(rot);ctx.globalAlpha=a*v[3];ctx.imageSmoothingEnabled=true;ctx.drawImage(im,-W,-H,W*2,H*2);ctx.restore()
}
const fxCrescent=(x,y,r,w,col,ang)=>fxHalo(x,y,r,r,w,col,ang,true)
function fxStreak(x1,y1,x2,y2,w,col){const l=Math.hypot(x2-x1,y2-y1);if(l>.5)fxDot((x1+x2)/2,(y1+y2)/2,l*.42,w,col,Math.atan2(y2-y1,x2-x1))}
// turn: where a dashed ring starts, so that dashes can run round it
function fxRing(x,y,rx,ry=rx,rot=0,turn=0){
 rx=Math.max(1,rx);ry=Math.max(.6,ry)
 const col=ctx.strokeStyle,w=ctx.lineWidth,dash=ctx.getLineDash()
 ctx.save();ctx.translate(x,y);if(rot)ctx.rotate(rot)
 if(typeof col!=='string'){ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2);ctx.stroke();ctx.restore();return}
 const v=fxColor(col),a=ctx.globalAlpha,flat=ry<rx*.55,run=time*(flat?1.5:1.1);ctx.shadowBlur=0;ctx.setLineDash([])
 if(dash.length){ // soft lights that run round it
  ctx.globalAlpha=a*.4;fxHalo(0,0,rx,ry,w*2,col);const n=clamp(Math.round(Math.PI*(rx+ry)/((dash[0]||8)+(dash[1]??dash[0]??8))),4,48),l=Math.PI*(rx+ry)/n*.24
  ctx.globalAlpha=a*.8;for(let k=0;k<n;k++){const b=turn+k/n*Math.PI*2;fxDot(cos(b)*rx,sin(b)*ry,Math.max(l,w),w*.9,col,Math.atan2(cos(b)*ry,-sin(b)*rx))}ctx.restore();return}
 ctx.globalAlpha=a*.95;fxHalo(0,0,rx,ry,w*1.3,col)
 if(rx>13){ // three gleams wander along it
  ctx.globalCompositeOperation='lighter';const hot=fxCss(fxMix(v,FX_WHITE,.6),v[3]);ctx.globalAlpha=a*.5
  for(let k=0;k<3;k++){const b=run*1.6+k*2.094;fxDot(cos(b)*rx,sin(b)*ry,Math.max(w,rx*.17),w*.9,hot,Math.atan2(cos(b)*ry,-sin(b)*rx))}
 }
 ctx.restore()
}
function fxArc(x,y,r,a0,a1){
 const col=ctx.strokeStyle,w=ctx.lineWidth,span=a1-a0;r=Math.max(1,r)
 if(Math.abs(span)>6.2){fxRing(x,y,r,r,0,a0);return}
 if(typeof col!=='string'){ctx.beginPath();ctx.arc(x,y,r,a0,a1);ctx.stroke();return}
 // overlapping strokes of a soft brush, fading towards both ends
 const n=clamp(Math.ceil(Math.abs(span)*r/Math.max(5,w*1.6)),5,26),l=Math.abs(span)*r/n,a=ctx.globalAlpha
 ctx.save();ctx.shadowBlur=0;ctx.setLineDash([])
 for(const [k,q] of [[2.1,.2],[.8,.55]])for(let i=0;i<n;i++){const f=(i+.5)/n,t=a0+span*f,e=Math.sin(Math.PI*f);ctx.globalAlpha=a*q*e;fxDot(x+cos(t)*r,y+sin(t)*r,Math.max(l*.95,w*.7),w*k*(.35+.65*e),col,t+Math.PI/2)}
 ctx.restore()
}
function fxRock(x,y,s,col,rot=0){
 const v=fxColor(col),pts=[[-1,-.1],[-.55,-.68],[.2,-.78],[.92,-.3],[.86,.34],[.2,.72],[-.66,.6]]
 ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(s,s);const poly=(p,c)=>{ctx.fillStyle=c;ctx.beginPath();for(const q of p)ctx.lineTo(q[0],q[1]);ctx.closePath();ctx.fill()}
 poly(pts.map(p=>[p[0]*1.16,p[1]*1.16]),fxCss(fxMix(v,[14,8,8],.72),v[3]));poly(pts,fxCss(v,v[3]));poly([pts[0],pts[1],pts[2],[.05,-.1]],fxCss(fxMix(v,FX_WHITE,.34),v[3]));poly([[.05,-.1],pts[4],pts[5],pts[6]],fxCss(fxMix(v,[0,0,0],.34),v[3]));ctx.restore()
}
function fxGloss(x,y,r,col){ // reflections and wandering sparkles on a dome
 ctx.save();ctx.lineCap='round';ctx.strokeStyle='rgba(255,255,255,.62)';ctx.lineWidth=Math.max(3,r*.05);fxArc(x,y,r*.84,-2.62,-1.8);ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=Math.max(2,r*.026);fxArc(x,y,r*.88,.35,1)
 for(let k=0;k<3;k++){const b=time*.7+k*2.094,f=.5+.5*sin(time*3+k*2);ctx.globalAlpha=.25+.7*f;fxGlint(x+cos(b)*r,y+sin(b)*r,r*(.09+.07*f),col,time)}ctx.restore()
}
function fxDome(x,y,r,col){ // clear glass, thicker towards the rim
 const v=fxColor(col),g=ctx.createRadialGradient(x-r*.2,y-r*.25,r*.15,x,y,r);g.addColorStop(0,fxCss(v,.03));g.addColorStop(.72,fxCss(v,.1));g.addColorStop(1,fxCss(v,.38));ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
}
// Light, painted once per colour. 'beam': across = white core, colour, halo; along = both ends melt away. 'shaft': wider towards the ground, made of rays.
function _fxLight(kind,v){
 const key=kind+(v[0]>>3)+'.'+(v[1]>>3)+'.'+(v[2]>>3);let cv=_fxInks.get(key);if(cv)return cv
 const beam=kind==='beam',W=beam?256:128,H=beam?64:256;cv=document.createElement('canvas');cv.width=W;cv.height=H;const q=cv.getContext('2d'),hot=fxMix(v,FX_WHITE,.62)
 const across=(g,st)=>{for(const [at,w,a] of st){g.addColorStop(.5-at/2,fxCss(w,a));if(at)g.addColorStop(.5+at/2,fxCss(w,a))}return g}
 if(beam){
  q.fillStyle=across(q.createLinearGradient(0,0,0,H),[[1,v,0],[.8,v,.07],[.62,v,.24],[.46,v,.68],[.32,hot,.95],[.16,FX_WHITE,1],[0,FX_WHITE,1]]);q.fillRect(0,0,W,H)
  // the ends narrow to a rounded tip
  q.globalCompositeOperation='destination-in';const g=q.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.035,'rgba(0,0,0,.6)');g.addColorStop(.08,'#000');g.addColorStop(.92,'#000');g.addColorStop(.965,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(0,0,W,H)
 }else{
  for(let y=0;y<H;y++){const k=(.66+.34*y/H)*W/2;q.fillStyle=across(q.createLinearGradient(W/2-k,0,W/2+k,0),[[1,v,0],[.7,v,.2],[.36,v,.5],[.14,hot,.85],[0,hot,.95]]);q.fillRect(W/2-k,y,k*2,1)}
  q.globalCompositeOperation='destination-in';const g=q.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(.3,'rgba(0,0,0,.85)');g.addColorStop(.84,'#000');g.addColorStop(.94,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(0,0,W,H)
 }
 _fxInks.set(key,cv);return cv
}
function fxBeam(x1,y1,x2,y2,w,col){ // w = width of the bright part
 const v=fxColor(col),im=_fxLight('beam',v),len=Math.hypot(x2-x1,y2-y1),a=ctx.globalAlpha*v[3];if(!(len>1&&w>.2))return
 ctx.save();ctx.translate(x1,y1);ctx.rotate(Math.atan2(y2-y1,x2-x1));const e=Math.min(len*.05,w)
 const put=(h,al)=>{ctx.globalAlpha=a*al;ctx.drawImage(im,-e,-h/2,len+e*2,h)}
 ctx.globalCompositeOperation='lighter';put(w*(5+.5*sin(time*31)),.2);ctx.globalCompositeOperation='source-over';put(w*(2.3+.14*sin(time*47)),1)
 // light rushes along it
 ctx.globalCompositeOperation='lighter';const n=Math.min(9,2+Math.floor(len/110)),hot=fxCss(fxMix(v,FX_WHITE,.5),1)
 for(let k=0;k<n;k++){const q=(time*(2.1+k%3*.5)+k*.618)%1,o=(k%2?1:-1)*w*(.3+.14*(k%3));ctx.globalAlpha=a*sin(q*Math.PI)*.75;fxDot(q*len,o,Math.min(len*.12,w*1.8),Math.max(.8,w*.07),hot)}
 ctx.restore()
}
function fxShaft(x,top,ground,w,col){ // w = half its width on the ground
 if(top<0)top=Math.min(top,-1300) // from the sky means from above whatever the camera shows
 const v=fxColor(col),im=_fxLight('shaft',v),a=ctx.globalAlpha*v[3],h=ground-top+w*.16;if(h<2)return
 ctx.save();ctx.globalAlpha=a*.72;ctx.drawImage(im,x-w,top,w*2,h)
 ctx.globalCompositeOperation='lighter' // separate rays sway inside it
 for(let k=0;k<5;k++){const s=sin(time*(.7+k*.13)+k*2.1);ctx.globalAlpha=a*(.13+.1*sin(time*2.3+k*1.7));const q=w*(.17+.05*(k%3));ctx.drawImage(im,x+(k-2)*w*.27+s*w*.08-q,top,q*2,h-Math.abs(k-2)*w*.03)}
 ctx.globalAlpha=a*.5;fxDot(x,ground,w*.62,w*.13,col)
 for(let k=0;k<7;k++){const q=(time*(.34+k%3*.09)+k*.37)%1;ctx.globalAlpha=a*sin(q*Math.PI);fxGlint(x+sin(k*2.7+time*.8)*w*.5,ground-q*Math.min(260,h*.8),3.5+k%3*1.6,col,q)}
 ctx.restore()
}
function fieldShape(x,s,W){
 let aw=W||(B&&B.W)||1920,v=s%13,b=Math.floor(s/13),d=x/aw,c=d-0.5
 // 13 handcrafted battlefield architectures with generous sky headroom (baseline ~492, range 372..588)
 let h=492
 if(v===0){ // Rolling Twin Hills
  h=488+38*sin(12.5*d-2.1)+36*cos(6.28*d-3.14)+18*cos(19*d)
 }else if(v===1){ // Deep Central Caldera (wide sunken bowl)
  h=548-92*Math.pow(Math.abs(c*2),1.75)+18*sin(18*d+b)
 }else if(v===2){ // Central Fortress Spire
  h=518-108*Math.exp(-c*c*22)+22*cos(d*16+b)
 }else if(v===3){ // Stepped Canyon Terraces (smooth organic slopes)
  let t1=Math.tanh((d-0.32)*11),t2=Math.tanh((d-0.68)*11)
  let step=-34+(t1+1)*30-(t2+1)*22
  h=494+step+14*sin(d*24+b)
 }else if(v===4){ // Asymmetric Cliffside (high west ridge -> low east valley)
  h=492-54*Math.tanh((0.46-d)*4.5)+20*sin(15*d+b)
 }else if(v===5){ // Double Valley Basins
  h=488+56*sin(d*12.56-1.4)+22*cos(d*25+b)
 }else if(v===6){ // Jagged Sawtooth Ridges
  h=492+52*sin(18*d+1.2)+26*cos(31*d+b)
 }else if(v===7){ // Elevated Plateau Bridge
  h=534-84*Math.exp(-Math.pow(c*3.1,4))+16*sin(22*d)
 }else if(v===8){ // Sloping Amphitheater (low west -> towering east)
  h=498+58*Math.tanh((0.54-d)*4.2)+18*cos(17*d+b)
 }else if(v===9){ // Triple Crater Basin
  h=484+48*Math.cos(d*18.85)+18*sin(d*9.4+b)
 }else if(v===10){ // High Twin Bastions & Central Chasm (smooth canyon walls)
  let wall=Math.tanh((Math.abs(c)-0.26)*12)
  h=504-54*wall+16*sin(20*d+b)
 }else if(v===11){ // Sweeping Coastal Dunes
  h=496+62*sin(d*6.8-0.9)-24*cos(d*15+b)
 }else{ // v===12: Sovereign Boss Colosseum
  h=526-66*Math.pow(Math.abs(c*2),2.1)+20*cos(14*d)+12*sin(28*d)
 }
 // Subtle organic surface undulation seeded by stage
 let micro=14*sin(x*.015+s*.7)+8*cos(x*.028+s)+11*sin(x*.011+b*1.9)+5*sin(x*.041+s)
 return clamp(h+micro,372,588)
}
const decor=imageOf('images/decor.webp')
function prop(n,x,y,w,flip=1){
 if(!decor?.naturalWidth)return
 let top=[0,394,814],height=[389,417,437],row=Math.floor(n/3)
 ctx.save();ctx.translate(x,y);ctx.scale(flip,1);ctx.drawImage(decor,n%3*418+1,top[row],415,height[row],-w/2,-w,w,w);ctx.restore()
}
const WORLD_BIOMES=[
 {id:'forest',name:'Bramblewood',sub:'Southwest Ancient Forest',accent:'#7be05c',particle:'firefly',pCol:['#ffe46b','#a4ff5c'],dir:1,
  center:[22,68],labelPos:[20,51],bossName:'Mossback Guardian',
  nodes:[[12,73],[15,78],[19,79],[24,78],[27,73],[29,68],[24,66],[19,69],[15,66],[14,60],[18,57],[23,58],[21,62]]},
 {id:'marsh',name:'Sporefen Marshes',sub:'Bioluminescent Wetlands',accent:'#4ef2d8',particle:'spore',pCol:['#54ffe8','#c778ff'],dir:-1,
  center:[46,77],labelPos:[45,91],bossName:'Sporewick Sovereign',
  nodes:[[33,73],[36,78],[40,83],[44,86],[49,84],[53,82],[57,78],[54,73],[49,74],[44,75],[40,71],[45,67],[51,69]]},
 {id:'amber',name:'Ambersteppe Cliffs',sub:'Sunlit Honeycomb Mesas',accent:'#ffb842',particle:'pollen',pCol:['#ffdb6b','#ff9d3b'],dir:1,
  center:[38,43],labelPos:[38,22],bossName:'Honeybolt Matriarch',
  nodes:[[35,55],[32,49],[35,45],[39,47],[43,45],[46,41],[42,38],[37,39],[33,36],[36,31],[41,32],[45,34],[44,28]]},
 {id:'ruins',name:'Wildmint Ruins',sub:'Ancient Stone Sanctum',accent:'#9fd8ff',particle:'rune',pCol:['#8ef5ff','#d8b4ff'],dir:-1,
  center:[55,49],labelPos:[55,30],bossName:'Hexcoil Warden',
  nodes:[[49,47],[51,53],[54,57],[58,56],[62,53],[60,48],[56,47],[53,43],[51,38],[55,36],[58,41],[55,44],[52,48]]},
 {id:'frost',name:'Frostbell Highlands',sub:'Aurora Glacial Peaks',accent:'#7ce8ff',particle:'snow',pCol:['#ffffff','#9ef6ff'],dir:1,
  center:[23,28],labelPos:[22,10],bossName:'Rimebore',
  nodes:[[30,36],[26,38],[21,41],[16,38],[13,33],[17,29],[22,31],[27,29],[31,26],[27,22],[21,23],[17,20],[23,16]]},
 {id:'coral',name:'Coral Tide Isles',sub:'Moonlit Reef Archipelago',accent:'#3ce6c8',particle:'mist',pCol:['#78fff0','#ffd88a'],dir:-1,
  center:[71,72],labelPos:[72,89],bossName:'Reefclaw Leviathan',
  nodes:[[61,60],[63,65],[66,69],[64,76],[66,81],[70,83],[74,80],[77,76],[74,71],[71,67],[75,65],[78,69],[73,75]]},
 {id:'ember',name:'Ember Basalt Hollow',sub:'Volcanic Obsidian Rim',accent:'#ff6b38',particle:'ember',pCol:['#ff9e38','#ff4824'],dir:-1,
  center:[68,28],labelPos:[70,10],bossName:'Basalt King',
  nodes:[[60,40],[63,36],[67,35],[72,34],[75,30],[71,27],[66,28],[62,25],[65,21],[69,22],[74,23],[77,19],[73,16]]},
 {id:'astral',name:'Astral Crown',sub:'Celestial Crystal Summit',accent:'#d48aff',particle:'star',pCol:['#ffe88a','#d88aff'],dir:-1,
  center:[89,47],labelPos:[89,31],bossName:'Dawnfire Ascendant',
  nodes:[[82,53],[84,56],[88,57],[92,55],[94,51],[91,49],[87,51],[84,48],[85,44],[88,43],[92,45],[90,41],[88,38]]}
]
const NODE_MOODS=[
 {name:'Sunlit Approach',bgTint:'rgba(18,16,32,0.10)',landTint:null,zoom:1.0,flip:false,night:false},
 {name:'Misty Crossing',bgTint:'rgba(20,38,54,0.20)',landTint:'rgba(28,58,76,0.10)',zoom:1.05,flip:true,night:false},
 {name:'Golden Ridge',bgTint:'rgba(32,20,38,0.18)',landTint:'rgba(34,20,46,0.10)',zoom:1.03,flip:false,night:false},
 {name:'🌙 Moonlit Veil',bgTint:'rgba(6,11,28,0.24)',landTint:'rgba(8,14,38,0.34)',zoom:1.04,flip:false,night:true},
 {name:'🌙 Starfall Watch',bgTint:'rgba(5,10,26,0.28)',landTint:'rgba(7,13,36,0.38)',zoom:1.07,flip:true,night:true},
 {name:'🌙 Shadowed Gorge',bgTint:'rgba(6,8,24,0.30)',landTint:'rgba(8,12,34,0.40)',zoom:1.05,flip:false,night:true},
 {name:'🌙 Midnight Crossing',bgTint:'rgba(4,9,26,0.32)',landTint:'rgba(6,14,38,0.42)',zoom:1.08,flip:true,night:true},
 {name:'🌙 Nocturnal Sanctum',bgTint:'rgba(8,6,22,0.34)',landTint:'rgba(12,10,36,0.44)',zoom:1.10,flip:true,night:true}
]
function getNodeMood(bIdx,sub){
 // the Wildmint Ruins and the Frostbell Highlands are mostly walked after dark
 const dusk=bIdx===3||bIdx===4?4:8
 if(sub>=dusk)return NODE_MOODS[3+(sub-dusk)%5]
 return NODE_MOODS[sub%3]
}
const BIOME_BG_ARTS=WORLD_BIOMES.map(b=>imageOf('images/biomes/bg-'+b.id+'.webp?v=atlas5'))
const BIOME_NIGHT_BG_ARTS=WORLD_BIOMES.map(b=>imageOf('images/biomes/bg-'+b.id+'-night.webp?v=atlas15'))
// Exact normalized (nx, ny) positions of already-lit lanterns, mushrooms, fissures, runes, auroras, moons, lava falls & crystals in each painted night bg!
const BIOME_NIGHT_BG_LIGHTS=[
 // 0: Bramblewood (2 primary warm hanging amber lanterns in the trees)
 [{nx:.30,ny:.45,rad:74,col:'#ffbe54',pw:.48,flk:1},{nx:.74,ny:.40,rad:76,col:'#ffbe54',pw:.50,flk:1}],
 // 1: Sporefen Marshes (2 focal glowing cyan & violet mushrooms — kept restrained so shadows breathe)
 [{nx:.26,ny:.51,rad:94,col:'#48fff0',pw:.48,flk:0},{nx:.74,ny:.50,rad:96,col:'#b87aff',pw:.48,flk:0}],
 // 2: Ambersteppe Cliffs (2 glowing golden amber cliff fissures)
 [{nx:.17,ny:.56,rad:88,col:'#ffb842',pw:.48,flk:1},{nx:.92,ny:.62,rad:82,col:'#ffa834',pw:.44,flk:1}],
 // 3: Wildmint Ruins (luminous crescent moon + 2 glowing arcane runes)
 [{nx:.38,ny:.13,rad:122,col:'#dff2ff',pw:.78,flk:0,skyGlow:1},{nx:.33,ny:.68,rad:68,col:'#68f2ff',pw:.44,flk:0},{nx:.67,ny:.54,rad:76,col:'#74f4ff',pw:.46,flk:0}],
 // 4: Frostbell Highlands (luminous emerald-cyan aurora currents)
 [{nx:.56,ny:.18,rad:175,col:'#68ffde',pw:.72,flk:0,skyGlow:1},{nx:.76,ny:.14,rad:180,col:'#7ef2ff',pw:.74,flk:0,skyGlow:1}],
 // 5: Coral Tide Isles (radiant full moon + glowing bioluminescent tide currents)
 [{nx:.50,ny:.21,rad:155,col:'#d8fffb',pw:.82,flk:0,skyGlow:1},{nx:.12,ny:.67,rad:105,col:'#44fff0',pw:.64,flk:0,skyGlow:1},{nx:.89,ny:.64,rad:102,col:'#44fff0',pw:.62,flk:0,skyGlow:1}],
 // 6: Ember Basalt Hollow (2 glowing molten lava waterfall currents)
 [{nx:.36,ny:.45,rad:115,col:'#ff7a28',pw:.64,flk:1,skyGlow:1},{nx:.65,ny:.47,rad:118,col:'#ff822e',pw:.66,flk:1,skyGlow:1}],
 // 7: Astral Crown (radiant twin full & crescent moons + 2 primary floating amethyst crystals)
 [{nx:.56,ny:.15,rad:138,col:'#e4f4ff',pw:.84,flk:0,skyGlow:1},{nx:.65,ny:.25,rad:96,col:'#d8eaff',pw:.74,flk:0,skyGlow:1},{nx:.27,ny:.34,rad:100,col:'#d284ff',pw:.50,flk:0},{nx:.79,ny:.27,rad:90,col:'#d68eff',pw:.46,flk:0}]
]
const BIOME_LAND_ARTS=WORLD_BIOMES.map(b=>imageOf('images/biomes/land-'+b.id+'.webp?v=atlas74'))
const BIOME_PROP_ARTS=WORLD_BIOMES.map(b=>imageOf('images/biomes/props-'+b.id+'.webp?v=atlas5'))
const WORLD_MAP_IMG=imageOf('images/biomes/world-map.webp?v=atlas5')

// Per-prop individual living behaviors (8 biomes x 8 props = 64 bespoke props)
const BIOME_PROP_FX=[
 // 0: Bramblewood (fern, mushroom cluster, signpost, acorn house, bramble arch, hanging lantern, hollow log, wildflower patch)
 [
  {sc:1.22,sway:.045,breath:.025,emit:'pollen',eCol:'#a8ff6b'},
  {sc:1.21,breath:.03,glow:'#7ca8ff',gRad:.36,gPos:[.52,.42]},
  {sc:1.22,sway:.024},
  {sc:1.42,glow:'#ffbe55',gRad:.38,gPos:[.50,.66]},
  {sc:1.38,sway:.018},
  {sc:1.34,sway:.030,glow:'#ffd45e',gRad:.62,gPos:[.60,.52],emit:'firefly',eCol:'#ffe875',hero:1},
  {sc:1.26},
  {sc:1.18,emit:'spore',eCol:'#d8ff8a'}
 ],
 // 1: Sporefen Marshes (giant cyan shroom, purple shroom, swamp lantern, cattails, mossy stone, spore pod, bubbling cauldron, lily stump)
 [
  {sc:1.34,breath:.028,glow:'#44fff0',gRad:.52,gPos:[.50,.36],emit:'spore',eCol:'#58fff4'},
  {sc:1.26,breath:.028,glow:'#c878ff',gRad:.48,gPos:[.50,.40],emit:'spore',eCol:'#d48cff'},
  {sc:1.36,sway:.028,glow:'#4ef8e8',gRad:.64,gPos:[.65,.42],emit:'spore',eCol:'#66fff2',hero:1},
  {sc:1.26,sway:.052,emit:'mist',eCol:'#78ffe8'},
  {sc:1.22,glow:'#4ef2d8',gRad:.40,gPos:[.50,.56]},
  {sc:1.23,breath:.032,glow:'#78fff5',gRad:.46,gPos:[.50,.48]},
  {sc:1.28,breath:.048,glow:'#64ff88',gRad:.44,gPos:[.50,.54],emit:'bubble',eCol:'#7eff9a'},
  {sc:1.18,glow:'#4ee8d4',gRad:.36,gPos:[.52,.52]}
 ],
 // 2: Ambersteppe Cliffs (amber crystal, honey barrel, steppe wildflowers, cairn totem, sun brazier, dry grass, sandstone arch, resin stump)
 [
  {sc:1.36,glow:'#ffc438',gRad:.46,gPos:[.50,.52],emit:'pollen',eCol:'#ffd858'},
  {sc:1.18,glow:'#ffaa30',gRad:.32,gPos:[.50,.45]},
  {sc:1.22,sway:.055,emit:'pollen',eCol:'#ffe066'},
  {sc:1.32,glow:'#ffd452',gRad:.30,gPos:[.50,.28]},
  {sc:1.34,glow:'#ffb830',gRad:.56,gPos:[.50,.48],emit:'spark',eCol:'#ffe07a'},
  {sc:1.23,sway:.065,emit:'pollen',eCol:'#ffdf70'},
  {sc:1.40},
  {sc:1.22,glow:'#ffbe3b',gRad:.32,gPos:[.52,.48]}
 ],
 // 3: Wildmint Ruins (broken column, rune obelisk, spirit brazier, stone arch, weathered urn, mint shrub, fallen statue, beacon spire)
 [
  {sc:1.42,sway:.010},
  {sc:1.44,glow:'#7cf0ff',gRad:.48,gPos:[.50,.45],emit:'rune',eCol:'#8ef4ff'},
  {sc:1.28,glow:'#68dcff',gRad:.56,gPos:[.50,.34],emit:'smoke',eCol:'#a8e8ff'},
  {sc:1.46},
  {sc:1.24},
  {sc:1.22,sway:.045,emit:'pollen',eCol:'#d8ffe6'},
  {sc:1.34},
  {sc:1.42,glow:'#9ef4ff',gRad:.58,gPos:[.50,.24],emit:'rune',eCol:'#b8f8ff',hero:1}
 ],
 // 4: Frostbell Highlands (ice crystal spire, frost lantern, snow pine, frostbell flower, frozen stump, ice cairn, sled/crate, frost geyser)
 [
  {sc:1.40,glow:'#7ce8ff',gRad:.56,gPos:[.50,.48],emit:'frost',eCol:'#ccf8ff'},
  {sc:1.34,sway:.022,glow:'#ffad42',gRad:.62,gPos:[.60,.44],emit:'spark',eCol:'#ffd478'},
  {sc:1.44,sway:.026},
  {sc:1.23,sway:.048,glow:'#9ef2ff',gRad:.44,gPos:[.50,.44],emit:'frost',eCol:'#d8fbff'},
  {sc:1.22,sway:.020,breath:.02},
  {sc:1.26,glow:'#9eeeff',gRad:.32,gPos:[.50,.45]},
  {sc:1.27},
  {sc:1.28,glow:'#8cecff',gRad:.42,gPos:[.50,.52],emit:'mist',eCol:'#ccf6ff'}
 ],
 // 5: Coral Tide Isles (coral tower, giant clam, driftwood anchor, pearl shrine, kelp frond, dock lantern, anemone cluster, barnacle rock)
 [
  {sc:1.36,sway:.028,glow:'#ff8ca8',gRad:.34,gPos:[.50,.46]},
  {sc:1.27,glow:'#ffeef8',gRad:.28,gPos:[.50,.52]},
  {sc:1.32},
  {sc:1.38,glow:'#ffeef8',gRad:.56,gPos:[.50,.48],emit:'mist',eCol:'#d8fff8',hero:1},
  {sc:1.27,sway:.038},
  {sc:1.36,sway:.028,glow:'#ffbe52',gRad:.60,gPos:[.58,.50],emit:'firefly',eCol:'#ffe088'},
  {sc:1.23,breath:.024},
  {sc:1.24}
 ],
 // 6: Ember Basalt Hollow (magma fissure, volcanic vent, ember crystal, lava basin, iron torch, fire bloom, smoking basalt, slag pillar)
 [
  {sc:1.24,glow:'#ff6820',gRad:.52,gPos:[.50,.56],emit:'spark',eCol:'#ff9838'},
  {sc:1.42,glow:'#ff5a18',gRad:.60,gPos:[.50,.34],emit:'smoke',eCol:'#ff7a28'},
  {sc:1.32,glow:'#ff7a28',gRad:.42,gPos:[.50,.46],emit:'spark',eCol:'#ffa844'},
  {sc:1.28,glow:'#ff641c',gRad:.52,gPos:[.50,.50],emit:'spark',eCol:'#ff8c30'},
  {sc:1.36,sway:.024,glow:'#ff8828',gRad:.64,gPos:[.56,.52],emit:'spark',eCol:'#ffb448'},
  {sc:1.25,breath:.042,glow:'#ff9c30',gRad:.52,gPos:[.50,.38],emit:'spark',eCol:'#ffc452'},
  {sc:1.30,glow:'#ff6a1a',gRad:.50,gPos:[.50,.52],emit:'smoke',eCol:'#ff8230'},
  {sc:1.40,glow:'#ff5018',gRad:.52,gPos:[.50,.42],emit:'smoke',eCol:'#ff7428'}
 ],
 // 7: Astral Crown (starlight obelisk, floating astrolabe, cosmic lantern, crystal cluster, nebula bloom, moon arch, star dial, void crystal)
 [
  {sc:1.46,glow:'#d88cff',gRad:.58,gPos:[.50,.46],emit:'star',eCol:'#ffe88a'},
  {sc:1.36,glow:'#ffd86b',gRad:.46,gPos:[.50,.44],emit:'star',eCol:'#fff0a8'},
  {sc:1.38,sway:.030,glow:'#ffe074',gRad:.66,gPos:[.66,.46],emit:'star',eCol:'#fff4a8',hero:1},
  {sc:1.28,glow:'#b892ff',gRad:.44,gPos:[.50,.48],emit:'star',eCol:'#e4c8ff'},
  {sc:1.25,breath:.036,glow:'#e6ccff',gRad:.54,gPos:[.50,.46],emit:'star',eCol:'#ffffff'},
  {sc:1.44,glow:'#ffe08a',gRad:.32,gPos:[.50,.44]},
  {sc:1.28,glow:'#ffd478',gRad:.28,gPos:[.60,.36]},
  {sc:1.36,glow:'#c874ff',gRad:.56,gPos:[.50,.50],emit:'star',eCol:'#e8b4ff',hero:1}
 ]
]

// The same sheet without its lights, for lanterns that have been blown out
const _dimSheets=new Map()
function dimSheet(im){
 let c=_dimSheets.get(im);if(c)return c
 c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const q=c.getContext('2d')
 q.drawImage(im,0,0);q.globalCompositeOperation='saturation';q.fillStyle='#6d7480';q.fillRect(0,0,c.width,c.height);q.globalCompositeOperation='multiply';q.fillStyle='#8296b4';q.fillRect(0,0,c.width,c.height);q.globalCompositeOperation='destination-in';q.drawImage(im,0,0)
 _dimSheets.set(im,c);return c
}
function drawBiomeProp(bIdx,slot,x,y,w,flip,t,seed,out=false){
 let sheet=B.arenaBg?arenaSheet(bIdx):BIOME_PROP_ARTS[bIdx]
 if(!sheet||!sheet.complete||!sheet.naturalWidth){
  if(!artDone(sheet))return // on its way
  prop((bIdx%3)*3+(slot%3),x,y,w,flip)
  return
 }
 let fx=(BIOME_PROP_FX[bIdx]&&BIOME_PROP_FX[bIdx][slot])||{}
 if(out){sheet=dimSheet(sheet);fx={sc:fx.sc,sway:fx.sway}}
 w=Math.round(w*(fx.sc||1.0))
 const cell=(sheet.naturalWidth||sheet.width)/4
 let sx=(slot%4)*cell,sy=Math.floor(slot/4)*cell
 const _pW=(B&&B.W)||1920
 let windFac=1+Math.abs(B.wind||0)*0.035
 let windLean=clamp((B&&B.wind||0)*0.0005,-0.085,0.085)*(fx.sway?1.4:0.25)
 let ang=(fx.sway?sin(t*(1.7+seed%0.9)+seed)*fx.sway*windFac:0)+windLean
 let br=fx.breath?sin(t*(2.1+seed%0.7)+seed)*fx.breath:0
 let scx=flip*(1+br*0.55),scy=1-br*0.45
 // Deepest-footprint terrain burial: sample across full prop base and sink below the lowest edge
 // Because landscape() renders behind terrain()'s painted foreground crust, the real ground naturally masks the roots!
 let halfSpan=Math.max(22,w*0.40)
 let yLL=typeof floorAt==='function'?floorAt(clamp(x-halfSpan,4,_pW-5)):y
 let yL=typeof floorAt==='function'?floorAt(clamp(x-halfSpan*0.5,4,_pW-5)):y
 let yC=typeof floorAt==='function'?floorAt(clamp(x,4,_pW-5)):y
 let yR=typeof floorAt==='function'?floorAt(clamp(x+halfSpan*0.5,4,_pW-5)):y
 let yRR=typeof floorAt==='function'?floorAt(clamp(x+halfSpan,4,_pW-5)):y
 let rawSlope=Math.atan2(yRR-yLL,halfSpan*2)
 let maxEdgeY=Math.max(yLL,yL,yC,yR,yRR)
 let isUpright=(fx.sway||0)<=0.012&&(fx.breath||0)<=0.008
 let slopeAng=isUpright?clamp(rawSlope*0.07,-0.05,0.05):clamp(rawSlope*0.22,-0.13,0.13)
 // Clamp burial so steep cliffs don't swallow tiny props, while guaranteeing both edges embed cleanly into the real terrain
 let maxSink=Math.round(w*0.26)
 let burial=Math.min(maxSink,Math.max(0,maxEdgeY-yC)+Math.max(10,Math.round(w*0.075)))
 let anchorY=yC+burial

 // Persistent spring-physics for Gravity Well & Tornado prop pull, swirl, stretch & bouncy landing
 if(!B.propPhys)B.propPhys={}
 let pKey=bIdx+'_'+slot+'_'+Math.round(x)
 let ph=B.propPhys[pKey]
 if(!ph)ph=B.propPhys[pKey]={ox:0,oy:0,vx:0,vy:0,ang:0,vang:0,pull:0,gCol:'#b870ff',gx:x,gy:anchorY,settleY:anchorY,settleVy:0,lastT:t}
 let dt=clamp(t-(ph.lastT||t),0,0.05)
 ph.lastT=t
 // Smooth crater-drop settling when terrain deforms under a prop
 if(ph.settleY==null)ph.settleY=anchorY
 if(anchorY>ph.settleY+1.5){
  ph.settleVy=(ph.settleVy||0)+680*dt
  ph.settleY=Math.min(anchorY,ph.settleY+ph.settleVy*dt)
  if(ph.settleY>=anchorY&&ph.settleVy>75){
   ph.vang+=(rand()-0.5)*1.4;ph.settleVy=-ph.settleVy*0.22
   if(typeof spawnSmoke==='function')spawnSmoke(x,anchorY-6,(rand()-0.5)*36,-22,12,'rgba(140,122,102,0.44)',0.55,1.6)
  }
 }else{
  ph.settleY+=(anchorY-ph.settleY)*Math.min(1,dt*14)
  ph.settleVy=0
 }
 anchorY=ph.settleY
 // Gentle brush-by sway when a unit walks or lands past swaying foliage/lanterns
 if(fx.sway&&B&&B.units){
  for(let un of B.units){
   if(!un||un.hp<=0)continue
   let udx=x-un.x,udy=anchorY-un.y
   if(Math.abs(udx)<w*0.42&&Math.abs(udy)<85&&((un.moving||0)>0||Math.abs(un.iceSlide||0)>12)){
    ph.vang+=Math.sign(udx||1)*1.35*dt
   }
  }
 }
 let activePull=0,gStretch=0,gDirAng=0,gSrcX=x,gSrcY=anchorY,gActive=false
 if(B&&B.vortexes&&B.vortexes.length){
  for(let v of B.vortexes){
   let vx=v.x,vy=v.y||anchorY
   let curX=x+ph.ox,curY=anchorY+ph.oy
   let dx=vx-curX,dy=(vy-22)-curY
   let dist=Math.hypot(dx,dy)
   let rad=(v.rad||300)*1.32
   if(dist<rad){
    let inf=Math.pow(1-dist/rad,1.15)*clamp((v.life||0.5)/Math.max(0.25,(v.max||1.4)*0.38),0.2,1)
    if(v.kind==='gravity'){
     gActive=true;activePull=Math.max(activePull,inf)
     gStretch=Math.max(gStretch,inf)
     gDirAng=Math.atan2(dy,dx);gSrcX=vx;gSrcY=vy
     // Violent inward pull + tight orbital swirl toward singularity core
     let dirX=dx/Math.max(12,dist),dirY=dy/Math.max(12,dist)
     let tangX=-dirY,tangY=dirX
     let pullF=(920+680*inf)*inf
     let swirlF=(380+260*inf)*inf*Math.sin(t*5.5+seed*2.3)
     ph.vx+=(dirX*pullF+tangX*swirlF)*dt
     ph.vy+=(dirY*pullF+tangY*swirlF-180*inf)*dt
     ph.vang+=(clamp(dx/90,-1,1)*9.5+sin(t*14+seed)*4.2)*inf*dt
    }else if(v.kind==='tornado'){
     activePull=Math.max(activePull,inf)
     let pullX=Math.sign(dx||1)*Math.min(Math.abs(dx)*3.2,480)*inf+sin(t*16+seed*3.1)*320*inf
     let liftF=-(560+420*Math.abs(sin(t*9.5+seed*1.7)))*inf
     ph.vx+=pullX*dt;ph.vy+=liftF*dt
     ph.vang+=(Math.sign(dx||1)*8.0+sin(t*18+seed)*6.5)*inf*dt
    }
   }
  }
 }
 // Spring-back + gravity settling with subtle bounce when vortex fades
 if(dt>0){
  let kSpring=activePull>0.05?2.2:18.0
  let damp=Math.pow(activePull>0.05?0.18:0.06,dt)
  ph.vx+=(-ph.ox*kSpring)*dt
  ph.vy+=(-ph.oy*(activePull>0.05?2.4:24.0)+(ph.oy<-2&&activePull<0.05?420:0))*dt
  ph.vang+=(-ph.ang*(activePull>0.05?3.5:22.0))*dt
  ph.vx*=damp;ph.vy*=damp;ph.vang*=Math.pow(0.08,dt)
  ph.ox=clamp(ph.ox+ph.vx*dt,-240,240)
  ph.oy=clamp(ph.oy+ph.vy*dt,-210,16)
  if(ph.oy>0){ph.oy=0;if(ph.vy>65)ph.vy=-ph.vy*0.32;else ph.vy=0}
  ph.ang=clamp(ph.ang+ph.vang*dt,-1.65,1.65)
 }
 ph.pull=ph.pull+(activePull-ph.pull)*Math.min(1,dt*10)
 let px=x+ph.ox,py=anchorY+ph.oy
 let vLift=Math.max(0,anchorY-py)
 let vScX=1-0.22*gStretch,vScY=1+0.34*gStretch

 // Violet gravitational tether streak & aura when pulled by Gravity Well
 if(gActive&&S.fx&&gStretch>0.08){
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  let midX=(px+gSrcX)*0.5+sin(t*12+seed)*14*gStretch
  let midY=(py-w*0.42+gSrcY)*0.5-18*gStretch
  ctx.strokeStyle=`rgba(198,132,255,${(0.58*gStretch).toFixed(2)})`
  ctx.lineWidth=1.6+2.2*gStretch;ctx.lineCap='round'
  ctx.beginPath();ctx.moveTo(px,py-w*0.42);ctx.quadraticCurveTo(midX,midY,gSrcX,gSrcY);ctx.stroke()
  let ga=ctx.createRadialGradient(px,py-w*0.45,4,px,py-w*0.45,w*0.58)
  ga.addColorStop(0,`rgba(182,102,255,${(0.42*gStretch).toFixed(2)})`)
  ga.addColorStop(1,'rgba(140,62,255,0)')
  ctx.fillStyle=ga;ctx.beginPath();ctx.arc(px,py-w*0.45,w*0.58,0,Math.PI*2);ctx.fill()
  ctx.restore()
 }

 // Soft radial ground contact shadow hugging the true terrain slope (fades & shrinks as prop lifts)
 let shA=clamp(1-vLift/85,0.06,1)
 ctx.save()
 ctx.translate(px,anchorY-3)
 ctx.rotate(clamp(rawSlope*0.72,-0.38,0.38))
 const _pBi=clamp(B?.biomeIdx??world??0,0,7)
 const _shRgb=['14,18,12','10,18,20','42,24,10','18,22,32','96,146,196','28,74,88','24,10,10','20,12,34'][_pBi]||'12,10,18'
 const _shMax=_pBi===4?0.20:_pBi===5?0.24:0.30
 let sg=ctx.createRadialGradient(0,0,2,0,0,w*0.38)
 sg.addColorStop(0,`rgba(${_shRgb},${(_shMax*shA).toFixed(2)})`)
 sg.addColorStop(0.65,`rgba(${_shRgb},${(_shMax*0.42*shA).toFixed(2)})`)
 sg.addColorStop(1,`rgba(${_shRgb},0)`)
 ctx.fillStyle=sg
 ctx.scale(1,0.28)
 ctx.beginPath();ctx.arc(0,0,w*0.38,0,Math.PI*2);ctx.fill()
 ctx.restore()

 // Draw prop cleanly buried into the real foreground terrain (zero shear distortion, zero fake ovals!)
 ctx.save()
 ctx.translate(px,py)
 ctx.rotate(slopeAng+ang+ph.ang)
 ctx.scale(scx*vScX,scy*vScY)
 ctx.drawImage(sheet,sx,sy,cell,cell,-w*0.5,-w*0.97,w,w)
 ctx.restore()
 ph.at={x:px,y:py,r:slopeAng+ang+ph.ang,sx:scx*vScX,sy:scy*vScY,w} // so that eyes and lights can sway with it
 // Laser scorch ember glow decay when sliced by Piercing Laser
 if((ph.scorch||0)>0.02){
  ph.scorch=Math.max(0,ph.scorch-dt*0.75)
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  light(px,py-w*0.44,w*0.55*ph.scorch,'#ff9a38aa')
  ctx.restore()
 }
 x=px;y=py

 // Prop lights & glow halos ONLY illuminate at night nodes (off during day nodes)
 if(S.fx&&fx.glow&&B&&B.isNight){
  let [gx,gy]=fx.gPos||[.5,.46]
  let lx=x+flip*(gx-0.5)*w,ly=y-(1-gy)*w*0.97
  const isHero=!!fx.hero
  if(B.nightLights){
   let pPulse=0.90+0.10*sin(t*3.0+seed*2.1)
   let nRad=isHero?Math.max(74,w*(fx.gRad||0.56)*1.55)*pPulse:Math.max(38,w*(fx.gRad||0.45)*0.95)*pPulse
   let nPow=isHero?0.62:0.38
   B.nightLights.push({x:lx,y:ly,rad:nRad,col:fx.glow,power:nPow,hero:isHero})
  }
  let pulse=0.84+0.16*sin(t*3.2+seed*2.1)
  let r=w*(fx.gRad||0.45)*pulse*(isHero?0.72:0.52)
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  let g=ctx.createRadialGradient(lx,ly,1,lx,ly,r)
  g.addColorStop(0,fx.glow+(bIdx===8?'a0':isHero?'44':'28'))
  g.addColorStop(0.48,fx.glow+(bIdx===8?'38':isHero?'18':'0e'))
  g.addColorStop(1,fx.glow+'00')
  ctx.fillStyle=g
  ctx.beginPath();ctx.arc(lx,ly,r,0,Math.PI*2);ctx.fill()
  ctx.restore()
 }

 // Individual living micro-emissions (smoke, spores, sparks, bubbles, mist, stardust)
 if(S.fx&&fx.emit){
  if(B&&B.isNight&&B.nightLights&&!fx.glow&&(fx.emit==='firefly'||fx.emit==='spark')){
   B.nightLights.push({x,y:y-w*0.46,rad:Math.max(40,w*0.58),col:fx.eCol||'#ffe88a',power:0.28})
  }
  let [gx,gy]=fx.gPos||[.5,.38]
  let ex0=x+flip*(gx-0.5)*w,ey0=y-(1-gy)*w*0.95
  let ec=fx.eCol||'#ffffff'
  ctx.save()
  if(fx.emit==='smoke'){
   for(let k=0;k<4;k++){
    let ph=(t*0.38+seed*0.31+k*0.25)%1
    let px=ex0+sin(ph*5+seed+k)*w*0.14+(B.wind||0)*ph*0.45
    let py=ey0-ph*w*0.95
    let pr=(4+ph*11)*(w/100)
    ctx.globalAlpha=(1-ph)*Math.min(1,ph*6)*0.5
    ctx.fillStyle=bIdx===6?'#2e2226':'#b8dcff'
    fxPuff(px,py,pr*1.25,pr*1.1,ctx.fillStyle,ph*1.4+k,k)
     if(k<2&&bIdx===6){
     ctx.globalAlpha=(1-ph)*0.85;ctx.fillStyle=ec
     fxDisc(px+sin(t*7+k)*4,py+4,1.6+1.2*(1-ph))
    }
   }
  }else if(fx.emit==='bubble'){
   for(let k=0;k<3;k++){
    let ph=(t*0.55+seed*0.4+k*0.33)%1
    let px=ex0+sin(ph*6+k*2)*w*0.12,py=ey0-ph*w*0.65
    ctx.globalAlpha=(1-ph)*0.72;fxBubble(px,py,2.8+ph*4,ec)
   }
  }else if(fx.emit==='mist'){
   for(let k=0;k<3;k++){
    let ph=(t*0.28+seed*0.37+k*0.33)%1
    let px=ex0+(ph-0.3)*w*0.55+(B.wind||0)*ph*0.3,py=ey0-ph*w*0.42
    // thin wisps that drift apart and dissolve
     for(let q=0;q<3;q++){ctx.globalAlpha=sin(ph*Math.PI)*(0.17-q*.03);fxPuff(px+(q-1)*w*(.10+ph*.1),py+sin(t*.7+q*2+k)*w*.02-q*w*.012,w*(.13+.03*q+ph*.07),w*(.04+ph*.035),ec,sin(q*2.1+k)*.16,q+k)}
   }
  }else{
   ctx.globalCompositeOperation='lighter'
   for(let k=0;k<3;k++){
    let ph=(t*(fx.emit==='spark'?0.65:0.36)+seed*0.43+k*0.33)%1
    let px=ex0+sin(ph*6.2+seed+k*2.1)*w*0.28+(B.wind||0)*ph*0.22
    let py=ey0-ph*w*(fx.emit==='spark'?0.92:0.62)
    let sz=(fx.emit==='star'?2.4:2.0)*(0.6+0.6*sin(ph*Math.PI))
    ctx.globalAlpha=sin(ph*Math.PI)*0.85
    if(fx.emit==='star'||fx.emit==='rune')fxGlint(px,py,sz*3.4,ec,ph*2);else if(fx.emit==='frost')fxFlake(px,py,sz*2,ec,ph*4+k);else fxDot(px,py,sz*1.15,sz*1.15,ec)
   }
  }
  ctx.restore()
 }
}

const BIOME_ATMOS=[
 {cloud:'rgba(218,242,196,0.11)',mist:'rgba(148,224,132,0.13)',ray:'rgba(255,238,160,0.08)',flare:'#ffe97a',spore:'#b4ff78'},
 {cloud:'rgba(110,224,216,0.12)',mist:'rgba(82,238,214,0.18)',ray:'rgba(128,255,238,0.07)',flare:'#5effef',spore:'#d082ff'},
 {cloud:'rgba(255,222,158,0.14)',mist:'rgba(255,196,112,0.12)',ray:'rgba(255,212,118,0.10)',flare:'#ffdf6e',spore:'#ffae42'},
 {cloud:'rgba(182,226,255,0.13)',mist:'rgba(148,208,242,0.14)',ray:'rgba(168,236,255,0.07)',flare:'#98f2ff',spore:'#d2b8ff'},
 {cloud:'rgba(222,246,255,0.16)',mist:'rgba(184,234,255,0.16)',ray:'rgba(116,240,255,0.10)',flare:'#e6fbff',spore:'#98ecff'},
 {cloud:'rgba(196,244,242,0.14)',mist:'rgba(142,240,232,0.15)',ray:'rgba(255,232,178,0.08)',flare:'#96fff4',spore:'#ffdca0'},
 {cloud:'rgba(96,52,48,0.22)',mist:'rgba(255,112,48,0.15)',ray:'rgba(255,118,44,0.08)',flare:'#ff9238',spore:'#ff5820'},
 {cloud:'rgba(198,142,255,0.14)',mist:'rgba(168,118,255,0.15)',ray:'rgba(255,228,148,0.09)',flare:'#ffe88a',spore:'#d892ff'}
]

function shockProps(x,rad){
 if(!B||!B.propPhys)return
 const reach=Math.max(150,(rad||90)*2.8)
 for(const k in B.propPhys){
  const ph=B.propPhys[k]
  if(!ph||ph.gx==null)continue
  const dx=ph.gx-x,dist=Math.abs(dx)
  if(dist>reach)continue
  const f=Math.pow(1-dist/reach,1.35)
  const dir=dx>=0?1:-1
  ph.vang=(ph.vang||0)+dir*f*5.6
  ph.vx=(ph.vx||0)+dir*f*85
  ph.vy=(ph.vy||0)-f*38
  if(f>0.22&&typeof spawnSparks==='function'){
   const bIdx=clamp(B.biomeIdx??world??0,0,7)
   const rCols=['#a8ff6b','#58fff4','#ffd858','#9ef4ff','#ccf6ff','#ffe088','#ff9838','#e8b4ff']
   spawnSparks(ph.gx,(ph.gy||floorAt(ph.gx))-52,rCols[bIdx]||'#ffe088',Math.ceil(3+f*4),190)
  }
 }
}
function laserHitProps(x1,y1,x2,y2){
 if(!B||!B.propLayout||!B.propLayout.length)return 0
 const dx=x2-x1,dy=y2-y1,len2=dx*dx+dy*dy||1
 const bIdx=clamp(B.biomeIdx??world??0,0,7)
 let hitCount=0
 for(const pl of B.propLayout){
  if(pl.uprooted)continue
  const py=floorAt(pl.x),cy=py-pl.w*0.46
  const t=clamp(((pl.x-x1)*dx+(cy-y1)*dy)/len2,0,1)
  const hx=x1+dx*t,hy=y1+dy*t
  const dist=Math.hypot(pl.x-hx,cy-hy)
  if(dist<=pl.w*0.46){
   hitCount++
   if(!B.propPhys)B.propPhys={}
   const pKey=bIdx+'_'+pl.slot+'_'+Math.round(pl.x)
   let ph=B.propPhys[pKey]
   if(!ph)ph=B.propPhys[pKey]={ox:0,oy:0,vx:0,vy:0,ang:0,vang:0,pull:0,gCol:'#ff9a38',gx:pl.x,gy:py,settleY:py,settleVy:0,lastT:time||0}
   const dir=dx>=0?1:-1
   ph.vang=(ph.vang||0)+dir*6.4
   ph.vx=(ph.vx||0)+dir*92
   ph.vy=(ph.vy||0)-42
   ph.scorch=1.0
   if(typeof spawnSparks==='function'){
    spawnSparks(hx,hy,'#fff0a8',12,340)
    spawnSparks(hx,hy,'#ff7e24',9,260)
   }
   if(typeof spawnSmoke==='function'){
    spawnSmoke(hx,hy,(rand()-0.5)*38,-34-rand()*28,13,'rgba(52,36,28,0.62)',0.75,1.9)
   }
   if(B.fx)B.fx.push({ring:56,life:0.26,max:0.26,x:hx,y:hy,col:'#ffbe42',vx:0,vy:0})
  }
 }
 return hitCount
}
// how much of the floating dust, spores, stars and mist is drawn: half on phones, a quarter on one that still cannot keep up
const few=()=>PHONE?sceneLite?.25:.5:1
const skyReady=()=>{const b=clamp(B.biomeIdx??world??0,0,7),n=B.isNight?B.arenaBg?ARENA_BG_NIGHT:BIOME_NIGHT_BG_ARTS[b]:null,a=B.arenaBg&&arenaBg();return !!(a&&a.naturalWidth||n&&n.naturalWidth||BIOME_BG_ARTS[b]?.naturalWidth)}
function landscape(t){
 let bIdx=clamp(B.biomeIdx??world??0,0,7),sub=B.subIdx??(stage%13)
 let bm=WORLD_BIOMES[bIdx]||WORLD_BIOMES[0]
 let atm=BIOME_ATMOS[bIdx]||BIOME_ATMOS[0]
 let mood=getNodeMood(bIdx,sub)
 let nBg=(B&&B.isNight)?B.arenaBg?ARENA_BG_NIGHT:BIOME_NIGHT_BG_ARTS[bIdx]:null
 let hasNightArt=!!(nBg&&nBg.complete&&nBg.naturalWidth)
 const aBg=B.arenaBg&&arenaBg()
 let shaded=false,bg=aBg&&aBg.complete&&aBg.naturalWidth?aBg:hasNightArt?nBg:BIOME_BG_ARTS[bIdx]
 if(bg&&bg.complete&&bg.naturalWidth){
  ctx.save()
  ctx.setTransform(1,0,0,1,0,0)
  const _W=(B&&B.W)||1920;let px=clamp(((B.pan??_W*0.5)-_W*0.5)*0.075,-110,110)
  let py=clamp(((B.panY??480)-480)*0.05,-28,28)
  let sc=mood.zoom||1.0
  sc*=(VW+156)/1436;let dw=1436*sc,dh=808*sc;px=clamp(px,(VW-dw)/2,(dw-VW)/2)
  let dx=(VW-dw)*0.5-px,dy=(720-dh)*0.5-py
  if(mood.flip){ctx.translate(VW,0);ctx.scale(-1,1);dx=(VW-dw)*0.5+px}
  const own=PHONE,big=Math.min(1,2000/(dw*sceneK))*sceneK
  ctx.drawImage(bakedBack(bg,mood.bgTint||'rgba(10,12,26,0.15)',!!(B&&B.isNight&&hasNightArt),own?Math.round(dw*big):0,own?Math.round(dh*big):0,S.fx&&!sceneLite?atm.ray:null,dw),dx,dy,dw,dh);shaded=own
  if(mood.flip){ctx.setTransform(1,0,0,1,0,0)}
  // Full Night Sky: real night artwork support, parallax-synced bg object lights, soft haze clouds & shooting stars
  if(B&&B.isNight){
   if(!hasNightArt){
    const nSkyTop=['rgba(6,13,34,0.68)','rgba(5,20,30,0.68)','rgba(18,12,32,0.66)','rgba(10,11,38,0.70)','rgba(8,18,40,0.62)','rgba(6,18,36,0.64)','rgba(22,8,18,0.66)','rgba(10,6,34,0.70)'][bIdx]||'rgba(6,13,34,0.68)'
    const nSkyBot=['rgba(12,22,46,0.42)','rgba(8,28,36,0.42)','rgba(28,18,38,0.40)','rgba(16,18,46,0.44)','rgba(14,28,52,0.36)','rgba(10,28,44,0.40)','rgba(34,14,22,0.44)','rgba(18,12,44,0.44)'][bIdx]||'rgba(12,22,46,0.42)'
    let ng=ctx.createLinearGradient(0,0,0,720)
    ng.addColorStop(0,nSkyTop);ng.addColorStop(0.58,nSkyBot);ng.addColorStop(1,'rgba(6,10,24,0.56)')
    ctx.fillStyle=ng;ctx.fillRect(0,0,VW,720)
   } // (painted night art is darkened a little in bakedBack)
   ctx.save()
   // Twinkling starlight overlay (delicate & crisp over painted night skies)
   const starTint=bm.accent||'#d8eeff'
   let sCnt=(hasNightArt?52:88)*few()
   for(let st=0;st<sCnt;st++){
    let sx=((st*197+bIdx*83)%(VW-20))+10
    let sy=((st*113+bIdx*41)%275)+10
    let tw=0.22+0.78*Math.abs(sin(t*(1.5+(st%5)*0.45)+st*2.3))
    let sr=(st%7===0)?1.85:(st%3===0?1.2:0.75)
    ctx.globalAlpha=tw*(1-sy/340)*(hasNightArt?0.72:0.92)
    ctx.fillStyle=(st%9===0)?starTint:'#f4f8ff'
    if(st%7===0)fxGlint(sx,sy,sr*3.6,ctx.fillStyle);else fxDisc(sx,sy,sr)
   }
   // Only draw procedural moon if fallback daytime art is used (real night art has painted moons/auroras!)
   if(!hasNightArt){
    let mx=bIdx%2===0?985:285,my=112
    const moonCol=['#eef6ff','#c4fff4','#ffe4b8','#dce8ff','#e4f8ff','#d2fff8','#ffb28a','#ebd4ff'][bIdx]||'#eef6ff'
    const haloCol=['rgba(154,194,255,0.22)','rgba(92,240,224,0.20)','rgba(255,196,120,0.20)','rgba(164,188,255,0.22)','rgba(148,228,255,0.24)','rgba(116,244,236,0.22)','rgba(255,112,68,0.22)','rgba(206,144,255,0.26)'][bIdx]
    ctx.globalCompositeOperation='lighter'
    let mg=ctx.createRadialGradient(mx,my,12,mx,my,148)
    mg.addColorStop(0,haloCol);mg.addColorStop(1,'rgba(0,0,0,0)')
    ctx.fillStyle=mg;ctx.beginPath();ctx.arc(mx,my,148,0,Math.PI*2);ctx.fill()
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=0.92
    ctx.fillStyle=moonCol;ctx.beginPath();ctx.arc(mx,my,28,0,Math.PI*2);ctx.fill()
    if(sub<12){ctx.fillStyle='rgba(6,10,26,0.88)';ctx.beginPath();ctx.arc(mx+10,my-5,24,0,Math.PI*2);ctx.fill()}
   }
   // Live glowing halos on objects ALREADY lit in the painted background (lanterns, mushrooms, runes, crystals, lava falls!)
   B.nightBgLights=[]
   const bgLights=B.arenaBg?ARENA_LIGHTS:BIOME_NIGHT_BG_LIGHTS[bIdx]||[]
   if(S.fx&&bgLights.length){
    ctx.globalCompositeOperation='lighter'
    let drawDx=(VW-dw)*0.5-px
    for(let k=0;k<bgLights.length;k++){
     let bl=bgLights[k]
     let bx=mood.flip?(VW-(drawDx+bl.nx*dw)):(drawDx+bl.nx*dw)
     let by=dy+bl.ny*dh
     let pulse=bl.flk?(0.84+0.12*sin(t*5.4+k*2.7)+0.06*sin(t*13.2+k)):(0.90+0.10*sin(t*2.1+k*1.9))
     let r=bl.rad*pulse
     if(bl.skyGlow){
      ctx.globalAlpha=bl.pw*0.42*pulse
      light(bx,by,r*1.08,bl.col)
      ctx.globalAlpha=bl.pw*0.30*pulse
      light(bx,by,r*0.44,'#ffffff')
      B.nightBgLights.push({sx:bx,sy:by,rad:r*1.06,col:bl.col,power:bl.pw*0.82*pulse,skyGlow:1})
     }else{
      ctx.globalAlpha=bl.pw*0.20*pulse
      light(bx,by,r*0.86,bl.col)
      // Register in screen-space for the night darkness mask so painted lanterns/magic objects pierce the night softly!
      B.nightBgLights.push({sx:bx,sy:by,rad:r*0.84,col:bl.col,power:bl.pw*0.50*pulse})
     }
    }
    ctx.globalCompositeOperation='source-over'
   }
   // Soft intermittent drifting night haze clouds (multi-stop radial plumes, zero hard edges!)
   if(S.fx&&!sceneLite){
    const hazeRgb=['148,186,232','106,214,208','186,162,218','146,174,236','178,224,252','124,218,236','198,118,98','188,142,246'][bIdx]||'148,186,232'
    for(let cl=0;cl<4;cl++){
     let appear=Math.max(0,sin(t*0.16+cl*1.75)) // Appears & fades smoothly occasionally!
     if(appear<0.04)continue
     let cx=((cl*370+t*(9+cl*2.2))%(VW+380))-190
     let cy=72+cl*44+sin(t*0.35+cl)*10
     let rx=195+cl*32,ry=46+cl*9
     ctx.save()
     ctx.translate(cx,cy);ctx.scale(1,ry/rx)
     let cg=ctx.createRadialGradient(0,0,rx*0.08,0,0,rx)
     let aMax=0.14*appear
     cg.addColorStop(0,`rgba(${hazeRgb},${aMax.toFixed(3)})`)
     cg.addColorStop(0.45,`rgba(${hazeRgb},${(aMax*0.52).toFixed(3)})`)
     cg.addColorStop(1,`rgba(${hazeRgb},0)`)
     ctx.fillStyle=cg;ctx.beginPath();ctx.arc(0,0,rx,0,Math.PI*2);ctx.fill()
     ctx.restore()
    }
   }
   // SURPRISE FEATURE: Occasional shooting stars / comets streaking across the upper night sky!
   if(S.fx){
    const period=6.4,slot=Math.floor(t/period),lt=t-slot*period
    if(lt<0.85){
     let p=lt/0.85
     let fade=sin(p*Math.PI)
     let sx0=180+((slot*347+bIdx*131)%820)
     let sy0=24+((slot*97+bIdx*43)%105)
     let dir=(slot%2===0)?1:-1
     let dist=260+((slot*53)%140)
     let hx=sx0+dir*dist*p,hy=sy0+dist*0.34*p
     let tx=hx-dir*78*fade,ty=hy-78*0.34*fade
     ctx.save()
     ctx.globalCompositeOperation='lighter'
     let sg=ctx.createLinearGradient(hx,hy,tx,ty)
     sg.addColorStop(0,'rgba(255,255,255,'+(0.95*fade).toFixed(2)+')')
     sg.addColorStop(0.35,(starTint)+'cc')
     sg.addColorStop(1,'rgba(255,255,255,0)')
     ctx.strokeStyle=sg;ctx.lineWidth=2.3;ctx.lineCap='round'
     ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(tx,ty);ctx.stroke()
     ctx.globalAlpha=0.85*fade
     light(hx,hy,16,starTint)
     ctx.restore()
    }
   }
   ctx.restore()
  }
  // Soft atmospheric sky rays / aurora ribbons + drifting clouds in screen-parallax space
  if(S.fx&&!sceneLite){
   ctx.save()
   ctx.globalCompositeOperation='lighter'
   if(!shaded)for(let r=0;r<3;r++){
    let rx=190+r*410+sin(t*0.22+r*2.1)*42-px*0.4
    ctx.drawImage(rayInk(atm.ray),rx-50,0)
   }
   ctx.restore()
   // Drifting parallax cloud / mist / ash banks
   for(let c=0;c<6;c++){
    let cx=((c*285+t*(7+c%3*4+(B.wind||0)*0.22))%1560+1560)%1560-140
    let cy=54+(c%3)*64+sin(t*0.3+c)*9
    let cw=140+(c%3)*62,ch=30+(c%2)*16
    light(cx,cy,cw,atm.cloud,ch) // the fade is flattened together with the cloud, so it reaches zero at every edge
   }
  }
  ctx.restore()
 }
 const W=(B&&B.W)||1920,wScale=W/1920
 // only what the camera sees is drawn: from vl to vr
 const half=VW/2/(B.zoom||1)+30,vl=(B.pan??W/2)-half,vr=(B.pan??W/2)+half,seen=(x,r)=>x+r>vl&&x-r<vr
 let wash=ctx.createLinearGradient(0,75,0,550)
 wash.addColorStop(0,'#0e112416');wash.addColorStop(.38,'#27254706');wash.addColorStop(.85,'#17153444')
 const wl=Math.max(0,vl),wr=Math.min(W,vr);if(!shaded){ctx.fillStyle=wash;ctx.fillRect(wl,-210,wr-wl,1750)}
 for(let a of alive()){
  light(a.x,a.y-70,148,'#160e3088')
 }
 // Ground-hugging evaporation mist & rising ground spores scaled across full arena width W
 if(S.fx){
  let mistCnt=Math.round(10*wScale*few()),mistSpan=W+60
  for(let m=0;m<mistCnt;m++){
   let mx=((m*205+t*(10+(m%3)*4+(B.wind||0)*0.25))%mistSpan+mistSpan)%mistSpan-30
   if(!seen(mx,170))continue
   let my=floorAt(clamp(mx,10,W-10))-10-sin(t*0.8+m)*12
   let mw=95+(m%3)*36,mh=24+(m%2)*10
   light(mx,my,mw,atm.mist,mh*1.5)
  }
  // Rising ground spores & flaring firefly/ember/starlight dots
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  let sporeCnt=Math.round(28*wScale*few())
  for(let j=0;j<sporeCnt;j++){
   let ph=(t*(0.18+(j%5)*0.045)+j*0.137)%1
   let gx=(j*79+stage*29)%(W-40)+20
   let x=gx+sin(ph*6+j)*22+(B.wind||0)*ph*0.4;if(!seen(x,12))continue
   let y=floorAt(clamp(gx,10,W-10))-6-ph*(140+(j%4)*48)
   let al=sin(ph*Math.PI)*(0.45+0.45*cos(t*4+j*1.7))
   let col=j%2===0?atm.flare:atm.spore
   let r=1.8+(j%3)*1.1
   ctx.globalAlpha=Math.max(0,al)*0.4;fxDot(x,y,r*2.4,r*2.4,col);ctx.globalAlpha=Math.max(0,al)*0.9;fxDot(x,y,r*.95,r*.95,col)
  }
  ctx.restore()
  // Drifting ambient biome particles across mid-air
  let pCnt=Math.round(38*wScale*few())
  for(let j=0;j<pCnt;j++){
   let x=(j*193+t*(B.wind*.41+14)+sin(t+j)*10)%W;if(x<0)x+=W;if(!seen(x,12))continue
   let y=(j*139+(bm.dir||1)*t*(13+j%8*3))%580;if(y<0)y+=580
   ctx.globalAlpha=.44+.34*cos(j+t*2.4)
   let col=bm.pCol[j%bm.pCol.length]
   if(bm.particle==='firefly'||bm.particle==='pollen')fxDot(x,y,4.4,2,col,j+t)
    else if(bm.particle==='star'||bm.particle==='rune')fxGlint(x,y,(j%3+1.3)*2.6,col,j*.4)
    else if(bm.particle==='snow')fxFlake(x,y,(j%3+1.3)*1.7,col,j+t*.6)
    else fxDot(x,y,j%3+1.4,j%3+1.4,col)
  }
  ctx.globalAlpha=1
 }
 // Smart width-scaled biome props: 10..16 well-spaced living props avoiding deep lava/water when dry-only!
 if(!B.propLayout||B.propLayoutW!==W){
  // Curated, fewer props (5-9) with generous breathing room, realistic landmark sizing & smart terrain/spawn awareness
  const nProps=clamp(Math.round(W/320),5,9)
  const minGap=Math.max(210,Math.round((W-220)/(nProps+0.45)))
  const sizeCycle=[184,154,146,168,152,172,158,166,190]
  const layout=[]
  const F=B.fluid
  const fluidDepthAt=px=>F?F.d[clamp(Math.round(px/F.DX),0,F.N-1)]:0
  const slopeAt=(px,sp)=>Math.abs(floorAt(clamp(px+sp,4,W-5))-floorAt(clamp(px-sp,4,W-5)))
  const spawnPads=(B.units||[]).map(u=>u.x)
  for(let j=0;j<nProps;j++){
   let frac=j===0?0.042:j===nProps-1?0.955:(0.145+(j-1)/Math.max(1,nProps-2)*0.71)
   let baseX=W*frac
   let w=j===0?184:j===nProps-1?190:sizeCycle[j%sizeCycle.length]
   let x=clamp(baseX+(j&&j!==nProps-1?42*sin(stage*7.3+j*2.9):0),64,W-64)
   let slot=(j+sub*3+bIdx)%8
   let fx=(BIOME_PROP_FX[bIdx]&&BIOME_PROP_FX[bIdx][slot])||{}
   let isHeavy=(fx.sway||0)<=0.012
   let span=Math.max(20,w*0.26)
   const canWade=F&&((F.type==='water'&&(slot===0||slot===1||slot===3||slot===4||slot===6))||(F.type==='lava'&&(slot===0||slot===1||slot===2||slot===6)))
   // Smart terrace & shoreline search: pick flattest, dry (or shoreline-appropriate), non-crowded spot away from spawn pads
   let bestX=x,bestScore=1e9
   for(let off=0;off<=112;off+=16){
    const dirs=off===0?[0]:[-1,1]
    for(let sgn of dirs){
     let cx=clamp(x+sgn*off,60,W-60)
     if(layout.some(o=>Math.abs(o.x-cx)<minGap*0.78))continue
     let sl=slopeAt(cx,span)
     let fd=fluidDepthAt(cx)
     let padPen=spawnPads.some(px=>Math.abs(px-cx)<74)?140:0
     let fluidPen=fd>4?(canWade&&fd<=22?fd*0.6:220+fd*6):0
     let score=sl*(isHeavy?2.4:1.2)+padPen+fluidPen+off*0.18
     if(score<bestScore){bestScore=score;bestX=cx}
    }
   }
   x=bestX
   if(layout.some(o=>Math.abs(o.x-x)<minGap*0.72))continue
   layout.push({x,w,slot,j,uprooted:false})
  }
  if(typeof b3PlacePots==='function')b3PlacePots(layout)
   if(typeof r4PlaceProps==='function')r4PlaceProps(layout)
   if(typeof r5PlaceProps==='function')r5PlaceProps(layout)
  B.propLayout=layout;B.propLayoutW=W
 }
 if(B.run||duelOn())drawArenaFlags(t)
 for(let pl of B.propLayout){
  if(pl.uprooted)continue
  if(!seen(pl.x,pl.w+90))continue
  let {x,w,slot,j}=pl,bIdx=clamp(B.biomeIdx??world??0,0,7)
  if(slot>=100){bIdx=pl.b;slot-=100} // props of the arena itself
  let drop=Math.abs(floorAt(x)-B.initial[clamp(Math.floor(x),0,W-1)])
  if(drop>68){
   pl.uprooted=true
   if(typeof spawnSmoke==='function')spawnSmoke(x,floorAt(x)-10,(rand()-0.5)*50,-38,18,'rgba(120,104,88,0.52)',0.72,2.0)
   continue
  }
  let y=floorAt(x)
  if(pl.fall){ // knocked over: it tips onto its side and rolls with its x
   const k=Math.min(1,Math.max(0,(time-pl.fall.t)/0.42)),p=k*k,half=w*0.34
   ctx.save();ctx.translate(x,y-half*(1-p*0.3));ctx.rotate(pl.fall.dir*p*Math.PI/2+(pl.x-(pl.fall.x0??(pl.fall.x0=pl.x)))/(half*1.6)*(p>=1?1:0));ctx.translate(-x,-(y-half))
   drawBiomeProp(bIdx,slot,x,y,w,(j+sub)%2===0?-1:1,t,j*1.73+sub);ctx.restore();continue
  }
  drawBiomeProp(bIdx,slot,x,y,w,(j+sub)%2===0?-1:1,t,j*1.73+sub,!!pl.out)
 }
}
function panToUnit(unitIdx){
 if(!B||!B.units)return
 let t=B.units.find(x=>x.i===unitIdx&&x.hp>0)
 if(t){B.watch=t.x;toast('Scouting · '+t.name.replace(' · NPC',''))}
}
function updateCompassBlips(){
 let el=$('compassBlips');if(!el||!B||!B.units)return
 const ww=Math.max(1280,worldW()),pan=B.pan??ww*0.5,span=ww*0.55
 let html=''
 for(const h of B.units){
  if(h.hp<=0)continue
  const pct=clamp(50+((h.x-pan)/span)*46,4,96)
  const cls=h===actor()?'me':h.team===0?'ally':'foe'
  html+=`<i class="cb-blip ${cls}" style="left:${pct.toFixed(1)}%" title="${h.name}"></i>`
 }
 if(B.minions){
  for(const m of B.minions){
   if(m.hp<=0)continue
   const pct=clamp(50+((m.x-pan)/span)*46,4,96)
   html+=`<i class="cb-blip ${m.team===0?'ally':'foe'} sm" style="left:${pct.toFixed(1)}%"></i>`
  }
 }
 el.innerHTML=html
}
function isRadarEnabled(){
 if(B&&typeof B.radarOn==='boolean')return B.radarOn
 return typeof S!=='undefined'&&S?S.radar!==false:true
}
function setRadarMode(on,persist=false){
 const enabled=!!on
 if(B)B.radarOn=enabled
 if(persist&&typeof S!=='undefined'&&S){S.radar=enabled;if(typeof save==='function')save()}
 const tr=$('bhudTr');if(tr)tr.classList.toggle('radar-off',!enabled)
 if(enabled)drawBattleMinimap()
}
function toggleRadarMode(persist=false){
 const next=!isRadarEnabled()
 setRadarMode(next,persist)
 if(typeof toast==='function')toast(next?'Radar · ON':'Radar · OFF')
}
function drawBattleMinimap(){
 if(!isRadarEnabled())return
 let cv=$('minimap');if(!cv||!B||!B.h||!B.h.length)return
 const mctx=cv.getContext('2d');if(!mctx)return
 const W=cv.width||196,H=cv.height||58,ww=Math.max(1280,worldW())
 mctx.save()
 mctx.clearRect(0,0,W,H)
 // Translucent minimal terrain silhouette + crisp white contour line (100% skinless over sky)
 const steps=56,pts=[]
 for(let s=0;s<=steps;s++){
  const wx=(s/steps)*(ww-1)
  const gy=floorAt(wx)
  pts.push([(s/steps)*W,clamp((gy-170)/700,0.16,0.90)*H])
 }
 // Subtle dark glass fill under terrain contour for legibility over bright skies
 mctx.beginPath();mctx.moveTo(0,H)
 for(const [mx,my] of pts)mctx.lineTo(mx,my)
 mctx.lineTo(W,H);mctx.closePath()
 const tFill=mctx.createLinearGradient(0,H*0.2,0,H)
 tFill.addColorStop(0,'rgba(12,18,28,0.22)');tFill.addColorStop(1,'rgba(8,12,20,0.04)')
 mctx.fillStyle=tFill;mctx.fill()
 // Crisp camera viewport rectangle (subtle translucent pane + clean white frame)
 const zm=Math.max(0.35,B.zoom||1)
 const halfVis=(VW/2/zm)/ww*W
 const cx=clamp((B.pan??ww*0.5)/ww,0,1)*W
 const vx0=clamp(cx-halfVis,1.5,W-6),vx1=clamp(cx+halfVis,vx0+6,W-1.5)
 mctx.fillStyle='rgba(255,255,255,0.08)'
 mctx.fillRect(vx0,2.5,vx1-vx0,H-5)
 mctx.strokeStyle='rgba(255,255,255,0.52)';mctx.lineWidth=1
 mctx.strokeRect(vx0,2.5,vx1-vx0,H-5)
 // Crisp white terrain ridge line
 mctx.save()
 mctx.shadowColor='rgba(0,0,0,0.72)';mctx.shadowBlur=3
 mctx.beginPath()
 pts.forEach(([mx,my],idx)=>{if(idx===0)mctx.moveTo(mx,my);else mctx.lineTo(mx,my)})
 mctx.strokeStyle='rgba(255,255,255,0.92)';mctx.lineWidth=1.5;mctx.lineJoin='round';mctx.stroke()
 mctx.restore()
 // Helper to sample contour Y at world X so markers sit cleanly on the ridge
 const ridgeY=wx=>clamp((floorAt(clamp(wx,0,ww-1))-170)/700,0.16,0.90)*H
 const drawDia=(x,y,r,fill,glow)=>{
  mctx.save()
  if(glow){mctx.shadowColor=glow;mctx.shadowBlur=7}
  mctx.beginPath();mctx.moveTo(x,y-r);mctx.lineTo(x+r,y);mctx.lineTo(x,y+r);mctx.lineTo(x-r,y);mctx.closePath()
  mctx.fillStyle=fill;mctx.fill()
  mctx.strokeStyle='rgba(12,8,6,0.85)';mctx.lineWidth=1;mctx.stroke()
  mctx.restore()
 }
 const drawDot=(x,y,r,fill,glow)=>{
  mctx.save()
  if(glow){mctx.shadowColor=glow;mctx.shadowBlur=7}
  mctx.beginPath();mctx.arc(x,y,r,0,Math.PI*2)
  mctx.fillStyle=fill;mctx.fill()
  mctx.strokeStyle='rgba(20,6,8,0.85)';mctx.lineWidth=1;mctx.stroke()
  mctx.restore()
 }
 // Minions
 if(B.minions){
  for(const m of B.minions){
   if(m.hp<=0)continue
   const mx=clamp(m.x/ww,0.02,0.98)*W,my=ridgeY(m.x)-2
   if(m.team===0)drawDia(mx,my,3.1,'#7cf4e4','rgba(92,240,224,0.8)')
   else drawDot(mx,my,2.7,'#ff7a52','rgba(255,100,60,0.8)')
  }
 }
 // Combat units: Gold diamond for player/allies, glowing red circle for enemies
 for(const h of B.units){
  if(h.hp<=0||h.team!==0&&h._inDark&&h._fade<.45)continue // what the dark hides, the map hides too
  const mx=clamp(h.x/ww,0.025,0.975)*W,my=ridgeY(h.x)-2.5
  const isAct=h===actor()
  if(h.team===0){
   drawDia(mx,my,isAct?5.2:4.2,isAct?'#ffe268':'#68f0d8',isAct?'rgba(255,216,74,0.95)':'rgba(98,240,214,0.85)')
  }else{
   drawDot(mx,my,h.boss?4.6:3.9,h.boss?'#ff2e44':'#f03a3e','rgba(255,56,64,0.92)')
  }
 }
 // Active shots in flight
 if(B.shots&&B.shots.length){
  for(const p of B.shots){
   if(p.age<0)continue
   const mx=clamp(p.x/ww,0.01,0.99)*W,my=clamp((p.y-170)/700,0.06,0.92)*H
   drawDot(mx,my,2.5,'#fff4a6','rgba(255,232,120,0.95)')
  }
 }
 mctx.restore()
}
function hudMarkup(can,label){
 let u=actor(),v=nearFoe(u)||B.units.find(h=>h!==u)||u,a=u.team===0?u:v,b=u.team===0?v:u
 function side(h,l){
  return `<div title="${bestiaryHint(h)}" class="duelist ${h.kit?.mirror?'glass ':''}${l?'ally':'rival'} ${u===h?'lit':''}" onclick="panToUnit(${h.i})"><div class="df-portrait"><canvas width=134 height=134 id="peer${h.i}"></canvas></div><div class=seat><div class="duelname${h.name.replace(/ · (NPC|Boss)/g,'').length>15?' long':''}">${h.name.replace(/ · (NPC|Boss)/g,'')}</div><div class="life"><i id="life${h.i}" style="width:${100*h.hp/h.max}%"></i><span id="health${h.i}">${h.hp} / ${h.max}</span></div><div class=fury><i id="fury${h.i}" style="width:${h.rage}%"></i></div></div></div>`
 }
 const ROMAN=['I','II','III','IV','V','VI']
 let icoSz=56
 let action=(i,j,u=human(actor())?actor():B.units[0])=>{let sk=skillById(i),isUlt=sk?.kind==='ultimate',noRage=isUlt&&u.rage<100,noSp=!isUlt&&u.sp<costSkill(i),readyUlt=isUlt&&u.rage>=100&&u.cd[i]===0,costTxt=u.cd[i]>0?'◷'+u.cd[i]:isUlt?'ULT':costSkill(i)+' SP';return `<button aria-label="${skillName(i)}" title="${skillName(i)} · ${desc(i)}" class="skillkey${isUlt?' ultkey':''}${readyUlt?' ult-ready':''}${B.chosen===i?' armed':''}" onclick="choose(${i})" ${!can||u.cd[i]>0||noRage||noSp||(i===39&&u.revive)?'disabled':''}><span class="sk-expand"><em class="sk-name">${skillName(i)}</em><i class="sk-sub">— ${costTxt} —</i></span><span class="medallion">${rune(i,icoSz)}</span><span class="sk-ring" aria-hidden="true"></span><sup>${ROMAN[j]||(j+1)}</sup><span class="sk-cost">${costTxt}</span><b>${skillName(i)}</b></button>`}
 let w='Calm|Breeze|Rain|Storm'.split('|')[B.weather]
 let wTxt=B.wind===0?'Calm':'Wind '+(B.wind<0?'◀ ':'▶ ')+Math.abs(B.wind)
 const selfCast=can&&selfUlt(B.chosen)
 let targeted=can&&(move7(B.chosen)>=0||isTargetedSkill(B.chosen)||selfCast)
 let lock=can?'':'disabled',l=can?u:B.units[0]
 const lastPct=Number.isFinite(B.lastPower)?clamp((B.lastPower-10)/0.9,0,100):-1
 return `<div id=arena></div>
 <div class="battlelabel" data-biome="${clamp(B.biomeIdx??world??0,0,7)}">
  <div class="bl-meta"><strong>${label}</strong><small>Turn ${B.turn}${B.isNight?' · ☾ Night':''}</small></div>
  <div class="bl-rule" aria-hidden="true"><i></i></div>
  <div class="bl-actions">
   <button class="scope${lens?' is-wide':''}" aria-label="Toggle Camera View (V)" title="${lens?'Close View (V) · Click for Wide View':'Wide Battlefield View (V) · Click for Close View'}" onclick="lens=!lens;controls()">${lens?'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M2 10V4.5C2 3.1 3.1 2 4.5 2H10M22 2h5.5C28.9 2 30 3.1 30 4.5V10M30 22v5.5c0 1.4-1.1 2.5-2.5 2.5H22M10 30H4.5C3.1 30 2 28.9 2 27.5V22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M5.5 16C8.4 11.4 12 9.2 16 9.2s7.6 2.2 10.5 6.8c-2.9 4.6-6.5 6.8-10.5 6.8S8.4 20.6 5.5 16Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><polygon points="16,12 19.6,16 16,20 12.4,16" fill="currentColor"/></svg>':'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M2 16C5.6 10.4 10.4 7.8 16 7.8s10.4 2.6 14 8.2c-3.6 5.6-8.4 8.2-14 8.2S5.6 21.6 2 16Z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="16" cy="16" r="5" fill="none" stroke="currentColor" stroke-width="2"/><polygon points="16,13.2 18.8,16 16,18.8 13.2,16" fill="currentColor"/><path d="M16 3v3M16 26v3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'}</button>
   <button class="round df-pause" aria-label="Pause (Esc)" title="Pause (Esc)" onclick="pause()"><svg viewBox="0 0 32 32" aria-hidden="true"><polygon points="9.5,3 13,6.8 13,25.2 9.5,29 6,25.2 6,6.8" fill="currentColor"/><polygon points="22.5,3 26,6.8 26,25.2 22.5,29 19,25.2 19,6.8" fill="currentColor"/></svg></button>
  </div>
 </div>
 <div class="clash-wrap bhud-top" data-biome="${clamp(B.biomeIdx??world??0,0,7)}" style="--bhud-biome-img:url('images/ui/hud_top_b${clamp(B.biomeIdx??world??0,0,7)}.png')">
  <div class="bhud-art" aria-hidden="true"></div>
  <div class=clash>${side(a,true)}<div id=clock></div>${side(b,false)}</div>
  <div class="bhud-wind" title="${w} · ${wTxt}">${B.wind===0?'Calm':(B.wind<0?'← ':'→ ')+Math.abs(B.wind)}</div>
  <div id="compassBlips" style="display:none"></div>
 </div>
 <div id="bhudTr" class="bhud-tr${isRadarEnabled()?'':' radar-off'}">
  <div class="df-radar" title="Tactical Battlefield Radar · Click or drag to pan (M to toggle)">
   <canvas id="minimap" width="196" height="58"></canvas>
  </div>
  <div id=timeline class="df-turn-banner" title="Turn Forecast · Click any portrait to scout"></div>
 </div>
 <div class="bhud-aim${lock||selfCast?' hud-locked':''}" data-biome="${clamp(B.biomeIdx??world??0,0,7)}">
  <div class="bhud-aim-art" aria-hidden="true"></div>
  <button id=left class="bhud-aim-btn bhud-aim-l" aria-label="Move left" title="Move Left (A)" ${lock}>◀</button>
  <button id=right class="bhud-aim-btn bhud-aim-r" aria-label="Move right" title="Move Right (D)" ${lock}>▶</button>
  <button class="bhud-aim-flip" onclick="actor().dir*=-1" aria-label="Turn around" title="Flip Direction" ${lock}>↻</button>
  <div class="bhud-aim-face" id="aimDialPad" title="Drag or scroll to adjust firing angle">
   <svg class="bhud-aim-svg" viewBox="0 0 120 120" aria-hidden="true">
    <defs>
     <linearGradient id="aimPwrGrad" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="var(--aim-arc-a,#ffae2b)"/>
      <stop offset="65%" stop-color="var(--aim-arc-b,#ffe26e)"/>
      <stop offset="100%" stop-color="#fff8d6"/>
     </linearGradient>
    </defs>
    <g class="bhud-aim-ticks">${seq(19).map(k=>{let a=(150+k*240/18)*Math.PI/180,r1=k%3===0?36:39,r2=43;return `<line x1="${(60+r1*Math.cos(a)).toFixed(1)}" y1="${(60+r1*Math.sin(a)).toFixed(1)}" x2="${(60+r2*Math.cos(a)).toFixed(1)}" y2="${(60+r2*Math.sin(a)).toFixed(1)}" stroke-width="${k%3===0?1.5:0.9}"/>`}).join('')}</g>
    <path class="bhud-aim-track" d="M 19.04 88.68 A 50 50 0 1 1 100.96 88.68"/>
    <path id="aimPwrArc" class="bhud-aim-arc" d="M 19.04 88.68 A 50 50 0 1 1 100.96 88.68" stroke="url(#aimPwrGrad)" stroke-dasharray="218.17" stroke-dashoffset="109"/><path id="aimPwrHi" class="bhud-aim-hi" d="M 19.04 88.68 A 50 50 0 1 1 100.96 88.68" stroke-dasharray="218.17" stroke-dashoffset="109"/>
    <circle id="aimLastMark" class="bhud-aim-last" cx="60" cy="10" r="3.4" style="display:${lastPct>=0?'block':'none'}"/>
   </svg>
   <strong id=adeg></strong>
   <div class="bhud-aim-hub"><i id=needle></i></div>
   <input class="bhud-sr" aria-label="Angle" id=angle type=range min=5 max=85 value=${l.angle} oninput="actor().angle=+this.value" ${lock}>
  </div>
  <label class="bhud-aim-pwr" title="Drag across to adjust shot power (or hold Space)">
   <span class="bhud-aim-plbl"><b id=pval></b></span>
   <input aria-label="Power" id=power type=range min=10 max=100 value=${l.power} oninput="actor().power=+this.value" ${lock}>
   <i id=meter style="display:none"></i><em id="lastpow" style="display:none"></em>
  </label>
 </div>
 <div class=console>
  <div class=consoleRow>
   <div class="bhud-vitals${lock?' hud-locked':''}" data-biome="${clamp(B.biomeIdx??world??0,0,7)}">
    <div class="bv-bar bv-sp" title="Stamina Points (SP)"><em class="bv-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M13.6 2 5 13.4h6.2L9.8 22 19 10.6h-6.2L13.6 2Z"/></svg></em><i id="stamBar"></i><span id=stam></span></div>
    <div class="bv-bar bv-rage" id="rageWrap" title="${S.load.some(i=>skillById(i)?.kind==='ultimate')?'Rage: a full bar pays for your ultimate':'Rage: with a full bar your next normal shot hits 60% harder'}"><em class="bv-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12.6 2.2c.6 3.2-1.8 5.2-1.8 7.5 0 1.4 1 2.4 2.2 2.4 1.6 0 2.6-1.5 2.4-3.7 2.5 1.8 4.1 4.6 4.1 7.4 0 4-3.3 7.2-7.5 7.2S4.5 19.8 4.5 15.8c0-3.7 2.5-6.9 4.8-9.3 1.4-1.5 2.6-2.9 3.3-4.3Z"/></svg></em><i id="rageBar"></i><span id=ragemeter></span></div>
   </div>
   <div class="skillbar bhud-skills" data-biome="${clamp(B.biomeIdx??world??0,0,7)}">
    <div class="bhud-skill-group">
     <div class="bhud-skill-row">${seq(6).map(j=>j<S.load.length?action(S.load[j],j):`<button class="skillkey locked" title="Skill Slot ${ROMAN[j]} · Locked" disabled tabindex="-1"><span class="medallion"><svg class="sk-lock-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M17 10h-1V7a4 4 0 0 0-8 0v3H7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2Zm-7-3a2 2 0 0 1 4 0v3h-4V7Z"/></svg></span><span class="sk-ring" aria-hidden="true"></span><sup>${ROMAN[j]}</sup><span class="sk-cost">—</span></button>`).join('')}</div>
     <div class="bhud-skill-rail" aria-hidden="true"><i></i></div>
    </div>
    <div class="bhud-vdiv" aria-hidden="true"><i></i></div>
    ${(()=>{
      const maxSlots=S.beltSlots||2, bArr=(S.belt||['cons_heal_s',null]).slice(0,maxSlots);
      const readyCount=bArr.filter(cid=>cid&&CONS_BY_ID[cid]&&getCons(cid)>0).length;
      const firstCid=bArr.find(cid=>cid&&CONS_BY_ID[cid]&&getCons(cid)>0)||bArr.find(Boolean)||null;
      const firstC=firstCid?CONS_BY_ID[firstCid]:null;
      const trayItems=bArr.map((cid,bi)=>{
        const c=cid?CONS_BY_ID[cid]:null,qty=cid?getCons(cid):0;
        const dis=!can||B.potion||!c||qty<=0||mode===4||mode===14||!!drinkBlock(u,c);
        return `<button class="skillkey potkey belt-pop-slot${c?' has-item':''}" ${c?`style="--item-col:${c.col}"`:''} title="${c?c.name+' · '+(can&&drinkBlock(u,c)||c.desc):'Empty Tactical Belt Slot '+(bi+1)+' (equip in Bag)'}" onclick="useBeltSlot(${bi})" ${dis?'disabled':''}><span class="medallion" style="font-size:22px;color:${c?c.col:'#8a7a68'}">${c?((typeof hasAtlasIcon==='function'&&hasAtlasIcon(c.id))?atlasIcon(c.id,46):c.glyph):'＋'}</span><span class="sk-ring" aria-hidden="true"></span><sup>B${bi+1}</sup><span class="sk-cost">${c?'×'+qty:'—'}</span><b>${c?c.short:'Empty'}</b></button>`;
      }).join('');
      const beltOpen=!!(B&&B.beltOpen&&can&&!B.potion);
      return `<div class="belt-holder-wrap">
        <div id="beltTray" class="belt-tray-pop${beltOpen?' open':''}" role="menu">
          <div class="belt-tray-hdr"><span>Tactical Belt</span><small>${readyCount}/${maxSlots} Ready</small></div>
          <div class="belt-tray-grid">${trayItems}</div>
        </div>
        <button id="beltTrigger" class="skillkey potkey belt-trigger${beltOpen?' open':''}" title="Open Tactical Belt (${readyCount}/${maxSlots} consumables ready)" onclick="toggleBeltTray()" ${!can||B.potion||mode===4||mode===14?'disabled':''}>
          <span class="medallion">${(typeof hasAtlasIcon==='function'&&hasAtlasIcon('ui_bag'))?atlasIcon('ui_bag',48):(firstC?atlasIcon(firstC.id,48):'🧪')}</span>
          <span class="sk-ring" aria-hidden="true"></span>
          <sup>▲</sup>
          <span class="sk-cost">${readyCount}/${maxSlots}</span>
          <b>Belt</b>
        </button>
      </div>`;
    })()}
   </div>
   <button class="bhud-fire shoot${can&&B.chosen===-1&&rageShotReady(u)?' rage-shot':''}" data-biome="${clamp(B.biomeIdx??world??0,0,7)}" onclick="playFireBtnSfx();launch()" ${lock}><span>${targeted?'Cast':'Fire'}</span></button>
  </div>
 </div>`
}
function faces(){
 for(let h of B.units){
 let p=$('peer'+h.i)
 if(!p||!p.width)continue
 let q=p.getContext('2d');q.clearRect(0,0,134,134);ant(q,67,167,.65,1.4,{...h.gear,dir:h.team===0?1:-1,portrait:true})
 }
}
function numbers(){
 if(!B)return
 if(!$('angle')||!B.units.length)return
 let u=actor(),v=human(u)?u:B.units[0]
 let tick=[B.turn,B.state,Math.ceil(B.time),v.angle,v.dir,Math.round(v.power*10),Math.round(v.sp),v.rage,Math.round(B.pan||0),...B.units.map(x=>x.hp)].join('|')
 if(tick===B.lastRead)return
 B.lastRead=tick;orderBar();updateCompassBlips();drawBattleMinimap()
 const timed=(S.clock||mode===9)&&!B.training
 $('clock').textContent=B.state==='ready'?(timed?Math.ceil(B.time):'∞'):'✦'
 $('clock').style.color=timed&&B.time<6?'#ff5c5c':'#f2d282'
 $('clock').classList.toggle('urgent',B.state==='ready'&&timed&&B.time<6)
 $('adeg').textContent=v.angle+'°';$('pval').textContent=Math.round(v.power)+'%'
 $('angle').value=v.angle;$('power').value=v.power
 $('needle').style.transform='rotate('+(v.dir>0?-v.angle:v.angle-180)+'deg)'
 if($('meter'))$('meter').style.width=((v.power-10)/.9)+'%'
 let _po=(218.17*(1-clamp((v.power-10)/90,0,1))).toFixed(2);if($('aimPwrArc'))$('aimPwrArc').style.strokeDashoffset=_po;if($('aimPwrHi'))$('aimPwrHi').style.strokeDashoffset=_po
 $('stam').textContent='SP '+Math.round(v.sp)+'/'+v.sta
 if($('stamBar'))$('stamBar').style.width=clamp(v.sp*100/Math.max(1,v.sta),0,100)+'%'
 $('ragemeter').textContent=rageShotReady(v)?'RAGE SHOT!':'RAGE '+v.rage+'%'
 if($('rageBar'))$('rageBar').style.width=clamp(v.rage,0,100)+'%';if($('rageWrap'))$('rageWrap').classList.toggle('rage-full',v.rage>=100)
 if($('lastpow')&&Number.isFinite(B.lastPower)){$('lastpow').style.display='block';$('lastpow').style.left=clamp((B.lastPower-10)/0.9,0,100)+'%'}
 if($('aimLastMark')&&Number.isFinite(B.lastPower)){let la=(145+clamp((B.lastPower-10)/90,0,1)*250)*Math.PI/180;$('aimLastMark').style.display='block';$('aimLastMark').setAttribute('cx',(60+50*Math.cos(la)).toFixed(1));$('aimLastMark').setAttribute('cy',(60+50*Math.sin(la)).toFixed(1))}
 if($('sunload'))$('sunload').textContent=v.rage+'%'
 for(let h of B.units){
 if(!$('life'+h.i))continue
 $('life'+h.i).style.width=(h.hp*100/h.max)+'%'
 $('health'+h.i).textContent=h.hp+' / '+h.max
 $('fury'+h.i).style.width=h.rage+'%'
 }
}
function targeting(u){
 const x=u.x+u.dir*18,y=heroGrow(u)>1?origin(u)[1]:u.y-56,a=u.angle*Math.PI/180,z=heroGrow(u)>1?1.15:1
 ctx.save();ctx.translate(x,y);ctx.scale(u.dir*z,z)
 ctx.beginPath();ctx.arc(0,0,118,-Math.PI/2,0)
 ctx.lineWidth=2.2;ctx.strokeStyle='#fff9c685';ctx.stroke()
 for(let j=0;j<=18;j++){
 let r=-j*Math.PI/36,s=j%3===0?108:113
 ctx.beginPath();ctx.moveTo(s*cos(r),s*sin(r));ctx.lineTo(119*cos(r),119*sin(r));ctx.stroke()
 }
 ctx.rotate(-a);ctx.beginPath();ctx.moveTo(140,0);ctx.lineTo(113,-9);ctx.lineTo(119,0);ctx.lineTo(113,9);ctx.closePath();ctx.fillStyle='#ffcb24';ctx.strokeStyle='#551a11';ctx.stroke();ctx.fill()
 ctx.restore()
}
function comet(p,c){
 if(typeof drawProjectileVfx==='function'&&drawProjectileVfx(p))return
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(p.vy,p.vx))
 ctx.beginPath();ctx.moveTo(16,0);ctx.quadraticCurveTo(0,-16,-50,-1);ctx.quadraticCurveTo(-7,15,16,0);ctx.fillStyle='#fff5c3';ctx.fill()
 if(p.i===-2||p.k===3||p.k===7||p.k===9||p.i===6||p.i===7){
 ctx.rotate(p.age*7);for(let j=0;j<6;j++){ctx.rotate(1.047);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(5,-10);ctx.lineTo(0,-25);ctx.lineTo(-5,-10);ctx.fill()}
 oval(0,0,9,9,'#fff')
 }else if(p.k===0){ctx.fillStyle='#784728';ctx.fillRect(-18,-2,30,4);ctx.fillStyle='#c4fe39';ctx.beginPath();ctx.moveTo(23,0);ctx.lineTo(6,-9);ctx.lineTo(6,9);ctx.fill();ctx.strokeStyle='#4e260e';ctx.lineWidth=2;ctx.stroke()}
 else{oval(0,0,12,12,'#471126');oval(0,0,10,10,c);oval(4,-4,4,3,'white')}
 ctx.restore()
}
function impact(f){
 let t=1-f.life/.59,r=f.rad*(.25+1.24*Math.sqrt(t)),clr=[['#e43317','#ff8c0a','#fffdaf'],['#3d37ce','#65dfff','#fff'],['#125f4e','#94ff2a','#fcffb5']][f.c]
 ctx.save();ctx.translate(f.x,f.y);ctx.rotate(t*.35)
 ctx.globalAlpha=1-t*t
 for(let j=0;j<3;j++){
 ctx.beginPath()
 for(let k=0;k<32;k++){let a=k*Math.PI/16,d=r*(1-j*.24)*(k%2?.4:1+sin(k*26)*.29)
 ctx.lineTo(cos(a)*d,sin(a)*d)}
 ctx.closePath();ctx.fillStyle=clr[j];ctx.fill()
 }
 ctx.globalAlpha=Math.sin(t*Math.PI)*.87
 for(let j=0;j<9;j++){
 let a=j*6.28/9,d=(1+t)*r*.55
 oval(cos(a)*d,sin(a)*d-t*45,r*.24,r*.20,'#2e203590')
 oval(cos(a)*d,sin(a)*d-t*45-4,r*.2,r*.14,clr[j%2])
 }
 ctx.restore()
}
// How good a found piece of gear is in each biome (chances out of 100 for Common, Rare, Epic, Legendary). Astral gear is never found on the road.
const FATE_TIERS=[[100],[50,50],[0,100],[0,70,30],[0,40,60],[0,10,90],[0,0,80,20],[0,0,60,40]]
const fateOdds=b=>FATE_TIERS[clamp(b,0,FATE_TIERS.length-1)],fateTop=b=>fateOdds(b).length-1
// A piece the hero can wear now. When the biome's rank is still too high for the hero's level, it is the next lower one. Gives back a catalog number.
function fateGear(b){
 for(let t=mkPick(fateOdds(b));t>=0;t--){
  const pool=ITEM_CATALOG.filter(c=>c.tier===t&&['drop','chest','market'].includes(c.source)&&mkWears(c)&&(c.bypassLv||c.reqLv<=S.lv)&&!(c.reqReb>(S.reb||0)))
  if(pool.length)return pool[Math.floor(rand()*pool.length)].cid
 }
}
function starRow(n){
 return seq(5).map(j=>`<svg width=54 height=54 viewBox="0 0 64 64" style="--lag:${j*.11}s;filter:${j<n?'drop-shadow(0 2px 2px #350518b0)':'saturate(0) brightness(.47)'}"><path fill="#ed7c04" stroke="#6e2816" stroke-width="5" stroke-linejoin="round" d="M32 3 41 21 61 24 46 39 50 60 32 50 13 60 17 39 3 24 23 21Z"/><path fill="#ffdb24" d="M32 3 41 21 61 24 46 39 50 56 32 46 13 56 17 39 3 24 23 21Z"/><path fill="#fff7a7" d="M32 4 32 32 23 21ZM4 24 32 32 17 39ZM32 32 41 21 60 24Z"/><path fill="#ffad00" d="M32 32 32 46 13 56ZM32 32 46 39 50 56Z"/></svg>`).join('')
}
function vStarRow(n){
 const s3=clamp(n,0,3)
 return seq(3).map(j=>{
  const lit=j<s3
  return `<svg class="v-star ${lit?'lit':'dim'}" viewBox="0 0 64 64" style="--lag:${j*.16}s" aria-hidden="true"><defs><linearGradient id="vsg${j}" x1="15%" y1="0%" x2="85%" y2="100%"><stop offset="0%" stop-color="${lit?'#ffffff':'#636d8e'}"/><stop offset="22%" stop-color="${lit?'#fff3b0':'#414964'}"/><stop offset="56%" stop-color="${lit?'#f7bf3e':'#262c42'}"/><stop offset="100%" stop-color="${lit?'#b86d10':'#161a29'}"/></linearGradient><linearGradient id="vsr${j}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${lit?'#fff8d6':'#7580a3'}"/><stop offset="100%" stop-color="${lit?'#8f4e0c':'#1a1f32'}"/></linearGradient></defs><path fill="url(#vsg${j})" stroke="url(#vsr${j})" stroke-width="${lit?'1.35':'1.15'}" stroke-linejoin="round" d="M32 4.5 40.2 21.8 59.4 24.4 45.2 37.8 48.8 57 32 47.6 15.2 57 18.8 37.8 4.6 24.4 23.8 21.8Z"/>${lit?'<path fill="rgba(255,255,245,0.78)" d="M32 6.4 32 32 24.4 22.4ZM6.8 25.2 32 32 19.6 37.4ZM32 6.4 39.6 22.4 57.2 25.2 32 32Z"/><path fill="rgba(166,84,8,0.34)" d="M32 32 45.2 37.8 48.2 55.6ZM32 32 32 47.2 15.8 55.6Z"/><circle cx="32" cy="31" r="3.4" fill="rgba(255,255,240,0.85)"/>':''}</svg>`
 }).join('')
}
function openVictorySpoils(){
 const p1=$('vPhase1'),p2=$('vPhase2'),flash=$('vTransFlash')
 if(!p2||p1?.classList.contains('v-leaving'))return
 if(typeof sound==='function')sound(520,.36,1040,.065)
 if(flash){flash.classList.remove('go');void flash.offsetWidth;flash.classList.add('go')}
 if(p1)p1.classList.add('v-leaving')
 setTimeout(()=>{
  if(p1)p1.classList.add('v-hidden')
  p2.classList.remove('v-hidden')
  p2.classList.add('v-enter')
  if(p2.querySelector('.is-lvlup')){
   setTimeout(()=>{if(typeof sound==='function')sound(660,.28,1320,.07)},520)
   setTimeout(()=>{if(typeof sound==='function')sound(880,.34,1760,.065)},680)
  }
  // Extended Ceremonial Multi-Pass Shuffle -> One-by-One Deal Choreography
  const row=$('fateRow')
  if(row){
   row.classList.remove('fc-ready','fc-dealing')
   row.classList.add('fc-shuffling')
   ;[180,410,640,870,1080].forEach((t,k)=>setTimeout(()=>{if(typeof sound==='function')sound(250+k*32,.042,410+k*40,.028)},t))
   setTimeout(()=>{
    row.classList.remove('fc-shuffling')
    row.classList.add('fc-dealing')
    ;[0,1,2,3].forEach(i=>setTimeout(()=>{if(typeof sound==='function')sound(420+i*52,.045,660+i*58,.028)},i*155))
   },1240)
   setTimeout(()=>{row.classList.add('fc-ready')},1940)
  }
 },310)
}
function results({local,win,text,stars,xp,g,o,token,frag}){
 ui.innerHTML=''
 let who=local?alive()[0]||B.units[0]:B.units[0]
 B.champ=who;B.finishAt=time;B.gotLoot=false
 let label=mode?'Arena':worlds()[world]+' · '+(stage+1)
 let shieldLabel=mode?'Arena':`${worlds()[world]}<span class="v-stage-num">Stage ${stage+1}</span>`
 let nUp=S.lv-B.startLv
 let metrics=[['Turns',B.turns],['Hits',B.hits+' / '+B.fired],['Damage',B.dealt]]
 let lootList=[[money(0,34),g,'Gold'],[money(2,34),o,'Ore'],[art(23,34),0,'Potion'],[money(3,34),token,'Token'],[art(24,34),frag,'Shard'],[money(1,34),(B.gems||0)+LEVEL_GEMS*nUp,'Gems']]
 let matItems=win&&B.victoryMats?Object.entries(B.victoryMats).map(([mid,qty])=>{const m=MAT_BY_ID[mid];return `<div class="vs-loot-item" title="${m?.name||mid}"><span class="vsl-ico" style="color:${m?.col||'#ffe899'};font-size:20px">${(typeof hasAtlasIcon==='function'&&hasAtlasIcon(mid))?atlasIcon(mid,34):(m?.glyph||'◆')}</span><b>+${qty}</b></div>`}).join(''):''
  if(win&&B.victoryArrows){const aRec=ARROW_BY_ID[B.victoryArrows.id];const aIco=(typeof hasAtlasIcon==='function'&&hasAtlasIcon(B.victoryArrows.id))?atlasIcon(B.victoryArrows.id,34):(aRec?.glyph||'🏹');matItems+=`<div class="vs-loot-item" title="${aRec?.name||B.victoryArrows.id}"><span class="vsl-ico" style="color:${aRec?.col||'#ffe899'}">${aIco}</span><b>+${B.victoryArrows.qty}</b></div>`}
  if(win&&B.victoryBp){const nm=(ITEM_BY_ID[B.victoryBp]||ARROW_BY_ID[B.victoryBp]).name;matItems=`<div class="vs-loot-item" title="Blueprint: ${nm}"><span class="vsl-ico">${atlasIcon(blueprintIconId(B.victoryBp),34)}</span><b>New</b></div>`+matItems}
  const lootCount=lootList.filter(a=>a[1]).length+(win&&B.victoryMats?Object.keys(B.victoryMats).length:0)+(win&&B.victoryBp?1:0)+(win&&B.victoryArrows?1:0)
  // Pre-build shuffled 4-card Fate Deck (deactivated on Adventure nodes once won)
 if(win&&!local&&B.fateAllowed!==false){
  const hadBoss=B.units.some(u=>u.npc&&u.boss)
  const isElite=mode===7||(!mode&&[5,9].includes(stage%13))
  const maxT=Math.max(1,fateTop(Math.floor(stage/13)))
  // one of the four cards may be a piece of gear: 3 in 10 stages, 4 in 10 with an elite, 5 in 10 with a boss
  const relId=rand()<(hadBoss?.5:isElite?.4:.3)?fateGear(Math.floor(stage/13)):undefined
  const bpChance=hadBoss?0.75:isElite?0.60:0.45
  const bpId=rand()<bpChance?rollBlueprintDrop(maxT):null
  const matIco=(id,sz=74)=>(typeof hasAtlasIcon==='function'&&hasAtlasIcon(id))?atlasIcon(id,sz):`<span style="font-size:44px">${MAT_BY_ID[id]?.glyph||ARROW_BY_ID[id]?.glyph||'◆'}</span>`

  // Card 1: Stage-scaled Gold
  const goldAmt=goldPay(180+stage*14+(hadBoss?120:0))
  const card1={type:0,amt:goldAmt,title:'+'+goldAmt+' Gold',tag:'GOLD',rarity:'gold',icon:badge(8,74)}

  // Card 2: Gems or Upgrade Catalyst Pack
  let card2
  if(rand()<0.55){
   const gemAmt=4+Math.floor(stage/10)+(hadBoss?2:0)
   card2={type:1,amt:gemAmt,title:'+'+gemAmt+' Gems',tag:'GEMS',rarity:'gem',icon:badge(9,74)}
  }else{
   const catId=stoneAt(mode?Math.min(stage,S.clears):stage)
   const catAmt=catId==='astral_core'?1:catId==='sunstone'?2:stage>=13?5:3
   const catRec=MAT_BY_ID[catId]
   card2={type:5,matId:catId,amt:catAmt,title:`+${catAmt} ${catRec?.name||catId}`,tag:'CATALYST',rarity:'ore',icon:matIco(catId,74)}
  }

  // Card 3: Blueprint or Thematic Ingredient Pack
  let card3
  if(bpId){
   card3={type:4,bpId,title:(ITEM_BY_ID[bpId]||ARROW_BY_ID[bpId]).name,tag:'BLUEPRINT',rarity:'relic',icon:atlasIcon(blueprintIconId(bpId),74)}
  }else{
   const refPool=stage>=20?['sun_forged_bar','glow_silk_bolt','ember_powder','runic_dust']:['tempered_alloy','resin_bound_cord','distilled_dew','glow_pollen']
   const rId=refPool[Math.floor(rand()*refPool.length)]
   const rQty=2
   card3={type:5,matId:rId,amt:rQty,title:`+${rQty} ${MAT_BY_ID[rId]?.name||rId}`,tag:'REFINED',rarity:'ore',icon:matIco(rId,74)}
  }

  // Card 4: Relic Gear, Forge Totem, or Elemental Arrow Cache
  let card4
  const c4Roll=rand()
  if(relId!==undefined){
   card4={type:3,id:relId,title:item(relId).name,tag:'RELIC',rarity:'relic',icon:relic(item(relId),74)}
  }else if(c4Roll<0.55&&typeof TOTEM_DROP_POOL!=='undefined'){
   const tId=TOTEM_DROP_POOL[Math.floor(rand()*TOTEM_DROP_POOL.length)]
   card4={type:5,matId:tId,amt:1,title:MAT_BY_ID[tId]?.name||tId,tag:'TOTEM',rarity:'relic',icon:matIco(tId,74)}
  }else{
   const arrPool=stage>=18?['arrow_venom','arrow_ember','arrow_frost']:['arrow_bodkin','arrow_barbed']
   const aId=arrPool[Math.floor(rand()*arrPool.length)]
   const aQty=aId==='arrow_bodkin'?10:6
   card4={type:6,arrowId:aId,amt:aQty,title:`+${aQty} ${ARROW_BY_ID[aId]?.short||aId} Arrows`,tag:'ARROWS',rarity:'gold',icon:matIco(aId,74)}
  }

  let deck=[card1,card2,card3,card4]
  // Now and then a card teaches instead of giving a prize; a piece of gear is never replaced. The cards lie face down and one of four
  // is drawn, so a card that is dealt 60 times in 100 is drawn 15 times in 100 (EXP), and 32 becomes 8 (a skill point).
  const swap=card=>{const at=[0,1,2,3].filter(k=>![3,7].includes(deck[k].type));deck[at[Math.floor(rand()*at.length)]]=card}
  if(S.lv<LEVEL_CAP&&rand()<.6){const xp=Math.round((60+stage*7.5)*2/5)*5;swap({type:7,amt:xp,title:'+'+hbNum(xp)+' EXP',tag:'EXP',rarity:'gem',icon:atlasIcon('ui_awaken_star',74)})}
  if(rand()<.32)swap({type:8,amt:1,title:'+1 Skill point',tag:'SKILL POINT',rarity:'relic',icon:atlasIcon('ui_sp_star',74)})
  for(let k=deck.length-1;k>0;k--){let r=Math.floor(rand()*(k+1));[deck[k],deck[r]]=[deck[r],deck[k]]}
  B.fateDeck=deck
 }else{B.fateDeck=null}
 const isHeroic=win||local
 const iconDock=`<div class="vs-dock">
  <button class="v-icon-btn" title="World Atlas" onclick="returnToAtlas()">
   <span class="vib-orb"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><polygon points="12,5.2 14.2,10.2 18.8,12 14.2,13.8 12,18.8 9.8,13.8 5.2,12 9.8,10.2" fill="currentColor"/></svg></span>
   <small>Atlas</small>
  </button>
  <button class="v-icon-btn" title="Village" onclick="home()">
   <span class="vib-orb"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 11.2 12 4l8.5 7.2M6 10.5V19.5h12v-9M10 19.5v-5h4v5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
   <small>Village</small>
  </button>
  ${local?`<button class="v-icon-btn" title="Change class, gear and skills" onclick="duoOpen()">
   <span class="vib-orb"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 20v-1.6A4.4 4.4 0 0 1 11.4 14h1.2a4.4 4.4 0 0 1 4.4 4.4V20M12 11a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span>
   <small>Heroes</small>
  </button>`:`<button class="v-icon-btn" title="Forge & Craft" onclick="home();workshop()">
   <span class="vib-orb"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13h16c-.6 2.8-2.4 4.2-5 4.5V20H9v-2.5C6.4 17.2 4.6 15.8 4 13Zm3-4 4-4 3 3-4 4-3-3Zm8.5-3.5 3 3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
   <small>Craft</small>
  </button>`}
  <button class="v-icon-btn" title="Replay Stage" onclick="atlasLaunchBattle(mode,stage)">
   <span class="vib-orb"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9M4.5 4.5V9H9" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
   <small>Replay</small>
  </button>
  ${win&&B.starWheel?`<button class="v-next-btn sw-btn" onclick="starWheelOpen()"><span>Lucky wheel</span><i>▸</i></button>`:''}
  ${!mode&&win&&S.fork?`<button class="v-next-btn" onclick="forkOpen()"><span>Crossroads</span><i>▸</i></button>`:!mode&&win&&stage<103?`<button class="v-next-btn" onclick="atlasLaunchBattle(0,stage+1)"><span>Next Stage</span><i>▸</i></button>`:''}
 </div>`
 const xpPct=clamp(100*S.xp/Math.max(1,need()),0,100)
 const vBiome=clamp(B.biomeIdx??world??0,0,7)
 const vFxLayer=isHeroic?`<div class="v-fx-layer" aria-hidden="true">
   <div class="v-intro-flash"></div>
   <div class="v-flare vf-1"></div><div class="v-flare vf-2"></div><div class="v-flare vf-3"></div>
   ${seq(26).map(k=>{
    const lx=((k*37+13)%94)+3
    const dur=(4.2+(k%7)*.85).toFixed(2)
    const del=(-(k*.41)%6).toFixed(2)
    const sz=k%5===0?7:k%3===0?5:3.5
    const dr=((k%2?1:-1)*(16+(k*9)%28))
    const kind=k%4===0?'v-spark-star':k%3===0?'v-spark-flake':'v-spark-dot'
    return `<i class="v-spark ${kind}" style="--lx:${lx}%;--dur:${dur}s;--del:${del}s;--sz:${sz}px;--dr:${dr}px"></i>`
   }).join('')}
  </div>`:''
 M.innerHTML=`<section class="v-screen ${isHeroic?'v-win':'v-loss'}" data-biome="${vBiome}">
  <div class="v-bg" aria-hidden="true"></div>
  ${vFxLayer}
  <div id="vTransFlash" class="v-trans-flash" aria-hidden="true"></div>
  <div id="vPhase1" class="v-phase v-phase-crest">
   <div class="v-crest-wrap">
    ${isHeroic?'<div class="v-sunburst" aria-hidden="true"></div><div class="v-aura" aria-hidden="true"></div>':''}
    <img class="v-banner-art" src="${isHeroic?'images/ui/hud_victory_banner.webp':'images/ui/hud_defeat_banner.png'}" alt="">
    <h1 class="v-ribbon-title${text.length>11?' is-long':''}"><span>${text}</span></h1>
    <div class="v-panel">
     ${local?`<div class="v-stage">${label}</div><div class="v-mini-div" aria-hidden="true"><i></i></div><div class="v-duel-sub">${who.name} Claims Victory</div>`:`
     <div class="v-stars">${vStarRow(stars)}</div>
     <div class="v-mini-div" aria-hidden="true"><i></i></div>
     <div class="v-stage">${shieldLabel}</div>`}
    </div>
    ${B.goalsWon?`<div class="v-goals">${goalList(stage,B.goalsWon.all)}${B.goalsWon.g?`<p>New stars: +${hbNum(B.goalsWon.g)} gold, +${B.goalsWon.d} gems</p>`:''}</div>`:''}
   </div>
   ${win&&!local?`<div class="v-cta-row"><button class="v-claim-btn" onclick="openVictorySpoils()"><span>Claim Spoils</span><i>▸</i></button></div>`:`<div class="v-loss-footer">${iconDock}</div>`}
   <aside class="v-corner-ledger" aria-label="Battle Metrics">
    <div class="vl-head"><span>Record</span><i></i></div>
    ${metrics.map(([k,v])=>`<div class="vl-row"><small>${k}</small><b>${v}</b></div>`).join('')}
   </aside>
  </div>
  ${win&&!local?`<div id="vPhase2" class="v-phase v-phase-spoils v-hidden">
   <header class="vs-head">
    <h2><span>Battle Spoils</span></h2>
    <div class="vs-rule" aria-hidden="true"><i></i></div>
    <p class="vs-stage">${label} · ${who.name}</p>
   </header>
   <div id="loot" class="vs-cards-zone">
    ${B.riskWon?`<div class="vs-risk">${B.riskWon.id!==undefined?`<span style="--t:${colors[ITEM_CATALOG[B.riskWon.id].tier]}">${_fIco(ITEM_CATALOG[B.riskWon.id].id,130)}</span><h3>${ITEM_CATALOG[B.riskWon.id].name}</h3>`:''}<p>The enraged elite’s treasure${B.riskWon.id!==undefined?`, ${ITEM_TIERS[ITEM_CATALOG[B.riskWon.id].tier].name}`:''}, and ${B.riskWon.d} gems</p></div>`:!B.fateDeck?starNote(stage):`<div id="fatePrompt" class="vs-pick-lbl">Choose a Fate Card</div>
    <div id="fateRow" class="vs-cards-row">
     ${seq(4).map(j=>`<button class="fate-card slot-${j}" id="fateCard${j}" style="--idx:${j}" aria-label="Fate Card ${j+1}" onclick="loot(${j})">
      <span class="fc-inner">
       <span class="fc-face fc-back"></span>
       <span class="fc-face fc-front" id="fateFront${j}"></span>
      </span>
     </button>`).join('')}
    </div>`}
   </div>
   <div class="vs-findings">
    <div class="vs-xp-wrap${nUp>0?' has-lvlup':''}">
     ${nUp>0?`<div class="vs-lvlup-pop" aria-live="polite"><span class="vlu-ring" aria-hidden="true"></span><b>★ LEVEL UP! ★</b><small>+${nUp*2} SP · +${nUp*LEVEL_GEMS} GEMS</small></div>`:''}
     <div class="vs-xp-strip${nUp>0?' is-lvlup':''}">
      <strong class="vsx-lv${nUp>0?' is-up':''}">${nUp>0?'LV. '+S.lv+' <i class="vlu-arr">↑</i>':'LV. '+S.lv}</strong>
      <div class="vsx-track"><div class="v-xp-bar"><i style="--xp-w:${xpPct.toFixed(1)}%"></i></div><small>${S.xp} / ${need()} XP</small></div>
      <em class="vsx-gain">${B.firstWin?'First win ':''}+${xp} XP</em>
     </div>
    </div>
    <div class="vsf-label"><span>Spoils Collected</span></div>
    <div class="vs-loot-shelf${lootCount>10?' many':''}">
     ${lootList.filter(a=>a[1]).map(a=>`<div class="vs-loot-item" title="${a[2]}"><span class="vsl-ico">${a[0]}</span><b>+${a[1]}</b></div>`).join('')}
     ${matItems}
    </div>
   </div>
   <footer class="vs-footer">${iconDock}</footer>
  </div>`:''}
 </section>`
}
function celebrate(t){
 let p=$('victor');if(!p?.width||!B.champ)return
 let q=p.getContext('2d');q.clearRect(0,0,p.width,p.height)
 let gear=B.champ.gear,w=B.champ.hp>0
 // Matches portraitOf() dead-center framing (67,167,0.65 on 134px -> 110,274,1.06 on 220px) with celebratory bounce
 let bounce=w?Math.max(0,Math.sin(t*4.2))*10:0
 ant(q,110,274-bounce,1.06,t,{...gear,dir:1,portrait:true})
 if(!S.fx||!w)return
 for(let j=0;j<16;j++){
  let x=(j*97+sin(t+j)*18+p.width)%p.width,y=((t-B.finishAt)*(30+j%5*10)+j*53)%p.height
  q.save();q.translate(x,y);q.rotate(j+t*3);q.fillStyle=['#ffd95a','#fff6b8','#7cf0ff','#ff7852'][j%4];q.fillRect(-1.6,-3.2,3.2+cos(t*8+j),6.4);q.restore()
 }
}

const houses=imageOf('images/houses.webp'),tiles=[[302,235,203,178,'Forge & Craft','workshop()'],[678,212,237,165,'Market','inventory(1)'],[1098,233,180,183,'Lookout','lookout()'],[215,456,235,218,'Skills','skills()'],[619,585,232,210,'Quests','quests()']]
let litHouse=-1,hoverAt=0
function town(){
 litHouse=-1
 return tiles.map(([x,y,w,h,title,fn],i)=>`<button class="roof plain" style="left:calc(${x}px*var(--vx,1));top:${y+20}px;width:${w}px;height:${h+12}px" onpointerenter="litHouse=${i}" onpointerleave="litHouse=-1" onclick="${fn}"><span id="build${i===0?'forge':i===1?'shop':i}">${i<2?building6(i?'shop':'forge'):title}</span></button>`).join('')
}
function townPaint(t){
 const K=VW/1280;let night=G.className==='night'
 if(S.fx){
 for(let j=0;j<85;j++){
 let [x,y,l]=[[975,264,75],[901,83,72],[1004,522,69],[929,337,98],[974,570,52]][j%5],f=(t*1.08+j*.618)%1
 ctx.globalAlpha=.48*sin(f*3.14);oval(x*K+(j%5===1?-39:6)*f+sin(j*51)*24,y+f*l,1.1,5+2*sin(j),'#c6ffff')
 }
 for(let j=0;j<12;j++){
 let f=(j*.67+t*.38)%1
 ctx.globalAlpha=.8*sin(f*3.14);oval((180+cos(j*4)*79)*K,579+sin(j*3)*43,12*f,1,'#c8ffff')
 }ctx.globalAlpha=1
 }
 for(let [i,[x,y,w,h]] of tiles.entries()){
 if(!houses?.naturalWidth)continue
 let a=t*(1.1+i*.17)+i,hover=i===litHouse
 ctx.save();ctx.translate(x*K,y);oval(0,-9,w*.48,17,'#22204673')
 let swell=hover?1.04:1
 ctx.scale(swell,swell+(S.fx?.009*sin(a):0));ctx.rotate(S.fx?.007*cos(a):0)
 if(i<2&&atlas6?.naturalWidth)house6(i,w,h,t);else ctx.drawImage(houses,i%3*512,Math.floor(i/3)*512,512,512,-w/2,-h,w,h)
 if(night) {ctx.globalCompositeOperation='source-atop';ctx.fillStyle='#13195448';ctx.fillRect(-w/2,-h,w,h)}
 ctx.globalCompositeOperation='lighter'
 light(i===0?15:0,-h*(i===2?.7:.32),w*(hover?.47:.29)+sin(t*5)*4,i===3?'#ac40ff83':night?'#ff882695':'#ff9c3834')
 if(i===0&&S.fx)for(let k=0;k<7;k++){let u=(t*.44+k/7)%1;ctx.globalAlpha=.3*sin(3.14*u);fxPuff(20+42*u+5*sin(11*u),-h+9-56*u,7+14*u,8+10*u,'#ffe7d9',u*2,k)}
 if(i===3&&S.fx)for(let k=0;k<12;k++){let u=(t*.43+k/12)%1;ctx.globalAlpha=sin(3.14*u);fxDot(sin(u*11)*23,-69-u*68,2.2,2.2,'#ffd0ff')}
 ctx.restore()
 }
 if(houses?.naturalWidth)ctx.drawImage(houses,1024,512,512,512,1077.5*K-189.5,236,379,308)
 for(let [x,y] of [[740,292],[386,243],[511,98],[377,342],[1014,454],[531,574],[581,319],[654,320]])light(x*K,y,(night?51:30)+cos(t*4+x)*4,night?'#ff9e37bb':'#ffcd5655')
 let a=(1+sin(.41*t))*.5
 ant(ctx,(358+155*a)*K,466-132*a,.145,t+1,{tone:2,dir:cos(.41*t)>0?1:-1,gear:[0,0,0,0,2,0,3],move:.65,show:false})
 ant(ctx,(855+104*cos(.48*t))*K,265-56*cos(.48*t),.143,t+2,{tone:4,gear:[0,0,1,0,2],dir:sin(.48*t)>0?-1:1,move:.74,show:false})
 ant(ctx,617*K,331,.298,t,appearance())
 if(S.fx)for(let j=0;j<110;j++){let v=j%5,x=(j*343+t*(8+v*3)+sin(t*.89+j)*22)%VW,y=(j*433+t*(17+v*9))%730;v>3?fxFlake(x,y,4,'#ffffffc8',j+t*.5):fxDot(x,y,.9+v*.5,.9+v*.5,'#ffffffae')}
}
const MONEY_ATLAS_IDS=['ui_gold_coin','ui_gems','ui_ore','ui_arena_token']
const money=(i,n=32)=>{const aid=MONEY_ATLAS_IDS[i];return (aid&&typeof hasAtlasIcon==='function'&&hasAtlasIcon(aid))?atlasIcon(aid,n,'money-atlas'):ink7(i,n)}

let fOrder=0,ownedOnly=false
let noiseBuffer
const SFX_FILES={
 terrain:'audio/sfx/sfx-terrain-hit.wav',
 shield:'audio/sfx/sfx-shield-block.wav',
 crit:'audio/sfx/sfx-crit-impact.wav',
 shatter:'audio/sfx/sfx-combo-shatter.wav',
 superconduct:'audio/sfx/sfx-combo-superconduct.wav',
 toxic:'audio/sfx/sfx-combo-toxic.wav',
 telegraph:'audio/sfx/sfx-telegraph.wav',
 armor_break:'audio/sfx/sfx-armor-break.wav',
 summon:'audio/sfx/sfx-summon-rise.wav',
 heavy_hit:'audio/sfx/sfx-hit-heavy.wav',
 boss2_idle:'audio/sfx/sfx-boss2-idle.mp3',
 boss2_cast:'audio/sfx/sfx-boss2-cast.mp3',
 boss2_slam:'audio/sfx/sfx-boss2-slam.mp3',
 boss3_idle:'audio/sfx/sfx-boss3-idle.mp3',
 boss3_cast:'audio/sfx/sfx-boss3-cast.mp3',
 boss3_slam:'audio/sfx/sfx-boss3-slam.mp3',
 boss4_idle:'audio/sfx/sfx-boss4-idle.mp3',
 boss4_cast:'audio/sfx/sfx-boss4-cast.mp3',
 boss4_slam:'audio/sfx/sfx-boss4-slam.mp3',
 boss5_idle:'audio/sfx/sfx-boss5-idle.mp3',
 boss5_cast:'audio/sfx/sfx-boss5-cast.mp3',
 boss5_slam:'audio/sfx/sfx-boss5-slam.mp3'
}
const sfxPool={}
// Sounds travel as text in data/sounds.json and data/music-N.json. As ordinary .mp3 and .wav files, download managers snatched them away:
// the player got a download window and the game stayed silent. Opened straight from a folder (file:), the game still takes the files in audio/.
const _soundPacks={},SOUND_FILES=location.protocol==='file:'
function soundPack(file){
 return _soundPacks[file]??=fetch(file).then(r=>{if(!r.ok)throw Error(file+' '+r.status);return r.json()}).then(j=>{
  const out={};for(const k in j){const s=atob(j[k]),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);out[k]=URL.createObjectURL(new Blob([b],{type:k.endsWith('.wav')?'audio/wav':'audio/mpeg'}))}
  return out
 }).catch(e=>{setTimeout(()=>delete _soundPacks[file],15000);throw e})
}
let _sfxUrls=null
const sfxLoad=()=>soundPack('data/sounds.json?v=2').then(u=>_sfxUrls=u,()=>{})
function playFireBtnSfx(){
 if(!S.volume||!window.AudioContext)return
 try{
  ac??=new AudioContext();if(ac.state==='suspended')ac.resume()
  const t=ac.currentTime,vol=clamp((S.volume??0.7)*0.46,0.05,0.65)
  // 1. Crisp mechanical brass/ruby trigger latch click
  const o1=ac.createOscillator(),g1=ac.createGain()
  o1.type='triangle';o1.frequency.setValueAtTime(980,t);o1.frequency.exponentialRampToValueAtTime(240,t+0.048)
  g1.gain.setValueAtTime(vol*0.75,t);g1.gain.exponentialRampToValueAtTime(0.001,t+0.055)
  o1.connect(g1);g1.connect(ac.destination);o1.start(t);o1.stop(t+0.06)
  // 2. Deep resonant artillery ignition thump
  const o2=ac.createOscillator(),g2=ac.createGain()
  o2.type='sine';o2.frequency.setValueAtTime(165,t+0.01);o2.frequency.exponentialRampToValueAtTime(46,t+0.19)
  g2.gain.setValueAtTime(vol*1.15,t+0.01);g2.gain.exponentialRampToValueAtTime(0.001,t+0.20)
  o2.connect(g2);g2.connect(ac.destination);o2.start(t+0.01);o2.stop(t+0.21)
  // 3. Brief warm ember ignition hiss
  const len=Math.floor(ac.sampleRate*0.095),buf=ac.createBuffer(1,len,ac.sampleRate),ch=buf.getChannelData(0)
  for(let i=0;i<len;i++)ch[i]=(Math.random()*2-1)*(1-i/len)
  const ns=ac.createBufferSource(),flt=ac.createBiquadFilter(),g3=ac.createGain()
  ns.buffer=buf;flt.type='bandpass';flt.frequency.setValueAtTime(1400,t);flt.Q.value=1.2
  g3.gain.setValueAtTime(vol*0.42,t);g3.gain.exponentialRampToValueAtTime(0.001,t+0.095)
  ns.connect(flt);flt.connect(g3);g3.connect(ac.destination);ns.start(t);ns.stop(t+0.1)
 }catch(_){}
}
function playSfxFile(ev,vol=0.52,from=0){
 if(!SFX_FILES[ev]||typeof Audio==='undefined')return false
 const url=SOUND_FILES?SFX_FILES[ev]:_sfxUrls?.[SFX_FILES[ev]];if(!url){sfxLoad();return false} // until they are here the built-in tones play
 try{
  if(!sfxPool[ev]){sfxPool[ev]=[new Audio(url),new Audio(url),new Audio(url)];sfxPool[ev].forEach(a=>{a.preload='auto';a.volume=vol})}
  const pool=sfxPool[ev],a=pool.find(x=>x.paused||x.ended)||pool[0]
  a.volume=vol;a.currentTime=from;const pr=a.play();if(pr&&pr.catch)pr.catch(()=>{})
  return true
 }catch{return false}
}
function chime(event){
 if(!S.volume||!window.AudioContext)return
 if(SFX_FILES[event]){
  const v=event==='boss3_idle'||event==='boss5_idle'?1:event==='telegraph'?0.34:event==='terrain'?0.44:event==='heavy_hit'||event==='crit'?0.58:0.50
  if(playSfxFile(event,v))return
 }
 try{
 ac??=new AudioContext()
 if(ac.state==='suspended')ac.resume().catch(()=>{})
 const t=ac.currentTime
 function voice(type,a,b,d,v,delay=0){
 let h=t+delay,g=ac.createGain(),n
 if(type==='air'){
 if(!noiseBuffer){noiseBuffer=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);let data=noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=2*rand()-1}
 n=ac.createBufferSource();n.buffer=noiseBuffer
 let f=ac.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(a,h);f.frequency.exponentialRampToValueAtTime(b,h+d);n.connect(f);f.connect(g)
 }else{
 n=ac.createOscillator();n.type=type;n.frequency.setValueAtTime(a,h);n.frequency.exponentialRampToValueAtTime(b,h+d);n.connect(g)
 }
 g.gain.setValueAtTime(.0001,h);g.gain.exponentialRampToValueAtTime(v,h+.008);g.gain.exponentialRampToValueAtTime(.0001,h+d);g.connect(ac.destination);n.start(h);n.stop(h+d+.02)
 }
 if(event==='ice'){[987,1480,1975,2489].forEach((v,i)=>voice('sine',v,v*.85,.44,.1,i*.046));voice('air',8400,2000,.28,.18)}
 else if(event==='quake'){for(let i=0;i<5;i++)voice('air',360,55,.45,.34,i*.19)}
 else if(event==='hit'||event==='heavy_hit'){voice('sine',165,42,.18,.42);voice('triangle',310,74,.11,.24);voice('air',2400,380,.14,.34)}
 else if(event==='rush'){voice('air',260,6400,.36,.42);voice('sine',120,570,.28,.09)}
 else if(event==='shot'){
 let k=B?.units[B.index]?.gear?.kind||0
 if(k===1||k===7){for(let i=0;i<4;i++)voice('sine',380+i*145,940+i*250,.16,.13,.045*i)}
 else if(k===4||k===8){voice('sine',116,28,.55,.44);voice('air',840,72,.42,.24)}
 else if(k===3||k===9){voice('triangle',1046,523,.49,.11);voice('sine',1568,784,.51,.12,.065)}
 else if(k===2||B?.chosen===0||B?.chosen===1){for(let i=0;i<3;i++)voice('sine',560+130*i,140,.22,.16,i*.095)}
 voice('air',6400,250,.42,.35);voice('triangle',170,610,.18,.14);voice('sine',112,42,.3,.25)}
 else if(event==='hit'){voice('air',4200,110,.67,.49);voice('sine',143,34,.57,.46);voice('triangle',81,27,.81,.2,.045);voice('air',900,110,.64,.29,.12)}
 else if(event==='ult'){for(let i=0;i<7;i++)voice('sine',165*1.26**i,330*1.26**i,.75,.105,.1*i);voice('air',440,6900,1.38,.18,.4);voice('sine',60,32,.8,.46,1.02)}
 else if(event==='coin'){[1568,2093,2637].forEach((a,j)=>{voice('sine',a,a*.995,.3,.085,j*.075);voice('triangle',a*2.01,a*2,.12,.03,j*.075)});voice('air',9000,4200,.09,.09,.02)}
 else if(event==='tick'){voice('triangle',1500,620,.035,.09);voice('air',5200,1400,.03,.09)}
 else if(event==='knock'){voice('sine',150,62,.13,.26);voice('air',900,160,.1,.2);voice('triangle',2100,1700,.05,.03,.02)}
 else if(event==='lid'){voice('triangle',95,210,.3,.12);voice('air',420,7200,.55,.2);voice('sine',392,1568,.6,.05,.05)}
 else if(event==='bell'){[1318,1976,2637].forEach((a,j)=>voice('sine',a,a*.998,1-.2*j,.06/(j+1),.02*j));[1318,1976].forEach((a,j)=>voice('sine',a*1.12,a*1.118,.9,.045/(j+1),.2))}
 else if(event==='page'){voice('air',5200,900,.2,.16);voice('air',2600,420,.16,.1,.17)}
 else if(event==='metal'){voice('air',8000,380,.13,.25);[523,1203,2027].forEach((a,j)=>voice('sine',a,a*.99,.62,.13/(j+1),.033))}
 else if(event==='win'||event==='lose'||event==='loot'){(event==='win'?[392,523,659,784,1046]:event==='loot'?[784,988,1318]:[392,329,220]).forEach((a,i)=>{voice('triangle',a,a,.58,.13,.093*i);voice('sine',a/2,a/2,.75,.11,.093*i)})}
 else{voice('triangle',405,206,.09,.052);voice('air',2700,100,.068,.075)}
 }catch{}
}
function sound(hz){chime(hz===165?'hit':hz===610?'shot':hz===180?'ult':hz===380?'win':hz===260?'lose':hz===580?'loot':hz===650||hz===720?'metal':'tap')}
let ATLAS={zoom:1.55,tx:0,ty:0,sel:null,drag:false,moved:false,dx:0,dy:0,bi:0,launching:false}
function atlasNodeInfo(s){
 let bIdx=clamp(Math.floor(s/13),0,7),sub=s%13,bm=WORLD_BIOMES[bIdx]
 let [x,y]=bm.nodes[sub]||bm.center
 let isBoss=sub===12,isElite=sub===5||sub===9
 let title=isBoss?bm.bossName:isElite?(sub===5?'Storm Trail Ambush':'Hidden Reliquary'):(sub===0?bm.name+' Outskirts':bm.name+' · Trail '+(sub+1))
 let mood=getNodeMood(bIdx,sub)
 return {s,bIdx,sub,bm,x,y,isBoss,isElite,title,mood}
}
// Smooth Catmull-Rom spline -> SVG Cubic Bezier path for organic cartographic trails
function atlasSmoothPath(pts){
 if(!pts||pts.length<2)return ''
 let d=`M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`
 for(let i=0;i<pts.length-1;i++){
  let p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)]
  let c1x=p1[0]+(p2[0]-p0[0])/6,c1y=p1[1]+(p2[1]-p0[1])/6
  let c2x=p2[0]-(p3[0]-p1[0])/6,c2y=p2[1]-(p3[1]-p1[1])/6
  d+=` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`
 }
 return d
}
function atlasFocus(cxPct,cyPct,z=1.85,smooth=true){
 let vp=document.getElementById('atlasVp'),st=document.getElementById('atlasStage')
 if(!vp)return
 if(st)st.classList.toggle('smooth',smooth)
 ATLAS.zoom=clamp(z,1.0,2.8)
 let vw=vp.clientWidth||1280,vh=vp.clientHeight||720
 let mw=vw*ATLAS.zoom,mh=Math.max(vh,vw*.5625)*ATLAS.zoom
 ATLAS.tx=clamp(vw*0.5-(cxPct/100)*mw,Math.min(0,vw-mw),0)
 ATLAS.ty=clamp(vh*0.5-(cyPct/100)*mh,Math.min(0,vh-mh),0)
 atlasApply()
}
// 60FPS GPU-composited 2x backing stage: crisp 4.8K map with ZERO layout/reflow lag!
function atlasApply(){
 let st=document.getElementById('atlasStage'),vp=document.getElementById('atlasVp')
 if(!st||!vp)return
 let vw=vp.clientWidth||1280,vh=vp.clientHeight||720
 let mw=vw*ATLAS.zoom,mh=Math.max(vh,vw*.5625)*ATLAS.zoom
 ATLAS.tx=clamp(ATLAS.tx,Math.min(0,vw-mw),0)
 ATLAS.ty=clamp(ATLAS.ty,Math.min(0,vh-mh),0)
 let sc=(ATLAS.zoom*0.5).toFixed(4)
 if(mapOn())MAPCV.glide=st.classList.contains('smooth')?1:0;else st.style.transform=`translate3d(${ATLAS.tx.toFixed(1)}px,${ATLAS.ty.toFixed(1)}px,0) scale(${sc})`
 let zLbl=document.getElementById('atlasZoomLbl');if(zLbl)zLbl.textContent=Math.round(ATLAS.zoom*100)+'%'
}
function atlasZoomStep(delta,px=null,py=null){
 let vp=document.getElementById('atlasVp'),st=document.getElementById('atlasStage')
 if(!vp)return
 if(st)st.classList.toggle('smooth',px===null)
 let vw=vp.clientWidth||1280,vh=vp.clientHeight||720
 let ax=px===null?vw*0.5:px,ay=py===null?vh*0.5:py
 let oldZ=ATLAS.zoom,newZ=clamp(oldZ+delta,1.0,2.8)
 let cx=(ax-ATLAS.tx)/oldZ,cy=(ay-ATLAS.ty)/oldZ
 ATLAS.zoom=newZ;ATLAS.tx=ax-cx*newZ;ATLAS.ty=ay-cy*newZ
 atlasApply()
}
function atlasJumpBiome(bi){
 let bm=WORLD_BIOMES[bi];if(!bm)return
 ATLAS.bi=bi
 document.querySelectorAll('.atlas-pill').forEach((el,i)=>el.classList.toggle('active',i===bi))
 atlasFocus(bm.center[0],bm.center[1],1.85,true)
}
function atlasCloseCard(){
 let card=document.getElementById('atlasCard')
 if(card)card.classList.remove('open')
 if(ATLAS.selEl){ATLAS.selEl.classList.remove('sel');ATLAS.selEl=null}
 ATLAS.sel=null
}
// Mini Biome Node Trail HTML (shows exact position across the biome's 12 trail nodes + Boss)
function buildMiniBiomeTrack(info){
 let sub=info.sub,pct=(sub/12)*100
 let dots=seq(13).map(i=>{
  let isBoss=i===12,isElite=i===5||i===9,isHere=i===sub,isDone=i<sub
  let cls='bvn'+(isBoss?' boss':isElite?' elite':'')+(isHere?' here':isDone?' done':'')
  let lbl=isBoss?'☠':isHere?(i+1):''
  return `<span class="${cls}" title="Node ${i+1}">${lbl?`<b>${lbl}</b>`:''}</span>`
 }).join('')
 return `<div class="bv-track-wrap">
  <div class="bv-track-meta"><span>${info.bm.name} Progression</span><b>Node ${sub+1} / 13${info.isBoss?' · Boss':info.isElite?' · Elite':''}</b></div>
  <div class="bv-track">
   <div class="bv-track-rail"><i style="--pct:${pct.toFixed(1)}%"></i></div>
   <div class="bv-track-nodes">${dots}</div>
  </div>
 </div>`
}
// Cinematic Painted Biome Transition with Gilded Frame & Mini Biome Node Trail
// risk: the enraged elite of the crossroads. It costs no energy.
function atlasLaunchBattle(m,s,risk=false,sure=false){
 if(ATLAS.launching||!sure&&stageOpen(s)&&wornWarn(()=>atlasLaunchBattle(m,s,risk,true))||!risk&&!stageEnter(m,s))return
 ATLAS.launching=true
 let info=atlasNodeInfo(clamp(s,0,103))
 let bgUrl=`images/ui/bg_victory_b${info.bIdx}.jpg`
 // Step 1: Glide smoothly into the chosen node on the World Atlas
 if(document.getElementById('atlasVp')){
  atlasCloseCard()
  atlasFocus(info.x,info.y,Math.min(2.8,Math.max(ATLAS.zoom+0.68,2.45)),true)
 }
 let old=document.getElementById('battleVeil');if(old)old.remove()
 let veil=document.createElement('div')
 veil.id='battleVeil'
 veil.className='battle-veil'
 const _ac2=['#b4ff78','#62ffe8','#ffd86b','#b8e2ff','#7ce8ff','#5cf5e0','#ff7e42','#cfa2ff'][info.bIdx]||info.bm.accent
 veil.style.setProperty('--ac',info.bm.accent)
 veil.style.setProperty('--ac2',_ac2)
 const bvMotes=seq(16).map(k=>`<i class="bv-mote" style="--lx:${(k*6.4+3)%94}%;--ly:${(k*17+10)%84}%;--sz:${3+(k%3)*1.8}px;--del:${(k*.13).toFixed(2)}s"></i>`).join('')
 veil.innerHTML=`<div class="bv-art" style="background-image:url('${bgUrl}')"></div>
 <div class="bv-vignette"></div>
 <div class="bv-aura" aria-hidden="true"></div>
 <div class="bv-sheen" aria-hidden="true"></div>
 <div class="bv-motes" aria-hidden="true">${bvMotes}</div>
 <div class="bv-trim bv-trim-top" aria-hidden="true"><span></span><i></i><span></span></div>
 <div class="bv-trim bv-trim-bot" aria-hidden="true"><span></span><i></i><span></span></div>
 <div class="bv-title-float">
  <div class="bv-eyebrow"><i></i><span>${info.isBoss?'BIOME SOVEREIGN':info.isElite?'ELITE ENCOUNTER':'STAGE '+(s+1)}</span><i></i></div>
  <div class="bv-biome-wrap"><div class="bv-biome"><span>${info.bm.name}</span></div></div>
  <div class="bv-rule"><span></span><i>✦</i><span></span></div>
  <div class="bv-stage">${info.title} · ${info.mood.name}</div>
  ${buildMiniBiomeTrack(info)}
 </div>`
 let host=document.getElementById('game')||document.body
 host.appendChild(veil)
 requestAnimationFrame(()=>requestAnimationFrame(()=>veil.classList.add('in')))
 // Step 2: Build battlefield invisibly behind the biome painting
 setTimeout(()=>{
  start(m,s)
  if(B&&S.clover&&(m===0||m===7)){B.clover=true;S.clover=0;save()}
  forkStart(m,risk)
  if(B){
   const _iW=(B&&B.W)||1920;B.zoom=0.82;B.pan=_iW*0.5;B.panY=454;B.introCam=1.25
   if(typeof terrain==='function')terrain()
  }
  // Step 3: Hold briefly so player reads the biome node trail, then dissolve into live battle
  setTimeout(()=>artReady(()=>{
   veil.classList.add('out')
   setTimeout(()=>{veil.remove();ATLAS.launching=false},660)
  }),940)
 },360)
}
// Seamless Parchment Cross-Dissolve Return Transition (Battle -> World Atlas)
function returnToAtlas(targetWorld){
 if(ATLAS.launching)return
 ATLAS.launching=true
 let w=targetWorld!==undefined?clamp(targetWorld,0,7):clamp(world??Math.floor(S.clears/13),0,7)
 let bm=WORLD_BIOMES[w]||WORLD_BIOMES[0]
 let old=document.getElementById('battleVeil');if(old)old.remove()
 let veil=document.createElement('div')
 veil.id='battleVeil'
 veil.className='battle-veil atlas-return'
 veil.style.setProperty('--ac',bm.accent)
 veil.innerHTML=`<div class="bv-art" style="background-image:url('${artUrl('images/biomes/world-map.webp?v=atlas5')}')"></div>
 <div class="bv-vignette"></div>
 <div class="bv-title-float">
  <div class="bv-eyebrow">WORLD ATLAS</div>
  <div class="bv-biome">${bm.name}</div>
 </div>`
 let host=document.getElementById('game')||document.body
 host.appendChild(veil)
 requestAnimationFrame(()=>requestAnimationFrame(()=>veil.classList.add('in')))
 setTimeout(()=>{
  B=null;ui.innerHTML='';M.innerHTML=''
  globe(w)
  setTimeout(()=>{
   let curS=Math.min(103,S.clears),curInfo=atlasNodeInfo(curS)
   atlasFocus(curInfo.x,curInfo.y,1.30,false)
   requestAnimationFrame(()=>{
    atlasFocus(curInfo.x,curInfo.y,1.65,true)
    veil.classList.add('out')
    setTimeout(()=>{veil.remove();ATLAS.launching=false},600)
   })
  },100)
 },340)
}
function atlasLaunchNode(s){
 atlasLaunchBattle(0,s)
}
// What gear a biome asks for, on the card of every stage
function roadSay(w){
 const g=roadGear(w);if(!g)return ''
 const n=Math.min(g.have,g.need),ok=n>=g.need
 return `<p class="ac-gear ${ok?'ok':''}">${ok?`You wear ${g.say}`:`Made for ${g.say}`}<small>${ok?'The foes fight at their usual strength':`You wear ${n} of ${g.need}. Until then foes have up to ${Math.round(roadLack(w)*ROAD_LACK[0]*100)}% more health and strike ${Math.round(roadLack(w)*ROAD_LACK[1]*100)}% harder`}</small></p>`
}
function atlasSelectNode(s){
 ATLAS.sel=s
 let info=atlasNodeInfo(s)
 let locked=!stageOpen(s)
 ATLAS.bi=info.bIdx
 document.querySelectorAll('.atlas-pill').forEach((el,i)=>el.classList.toggle('active',i===info.bIdx))
 let card=document.getElementById('atlasCard')
 if(card){
  let stars=S.stars[s]||0
  card.style.setProperty('--ac',info.bm.accent)
  card.innerHTML=`<h4 class="ac-simple-title">${info.title}</h4>${locked?'':`<p class="ac-xp">${stageFirst(s)?'First win':'Replay'} <b>+${stageXp(s)} EXP</b></p><div class="goal-card">${goalList(s,goalBits(s))}${goalPrizes(s)}</div>${roadSay(info.bIdx)}`}
  <div class="ac-simple-act">${locked?`<span class="ac-lock">Clear Stage ${s} to unlock</span>`:`<button class="ac-battle-orb" onclick="event.stopPropagation();atlasLaunchBattle(0,${s})" title="Enter Battle" aria-label="Battle">
   <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 4.5 19.5 4.5 19.5 9.5 9.5 19.5 6.5 16.5 16.5 6.5M5 15l4 4M4.5 19.5 6.5 17.5M9.5 4.5 4.5 4.5 4.5 9.5 9.5 14.5M19 15l-4 4M19.5 19.5 17.5 17.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>
  </button>`}${info.isElite&&!locked?`<button class="ac-trial-orb" onclick="event.stopPropagation();atlasLaunchBattle(7,${s})" title="Storm Trial" aria-label="Storm Trial">⚡</button>`:''}${locked?'':`<span class="ac-cost" title="Every stage costs one energy">${atlasIcon('ui_energy',26)}1</span>`}</div>`
  card.classList.add('open')
 }
 if(ATLAS.selEl)ATLAS.selEl.classList.remove('sel')
 let pinEl=document.querySelector(`.atlas-pin[data-s="${s}"]`)
 if(pinEl){pinEl.classList.add('sel');ATLAS.selEl=pinEl}
}
function globe(w=clamp(Math.floor(S.clears/13),0,7)){
 starWheelGone();page='map';world=clamp(w,0,7);ATLAS.launching=false;G.querySelector('.path-badge')?.remove()
 let curS=Math.min(103,S.clears)
 let pathsSvg=WORLD_BIOMES.map((bm,bi)=>{
  let baseS=bi*13
  let pts=bm.nodes.map(([x,y])=>[x*10,y*5.625])
  let fullD=atlasSmoothPath(pts)
  let clearedCount=clamp(S.clears-baseS+1,0,13)
  let clearedD=clearedCount>=2?atlasSmoothPath(pts.slice(0,clearedCount)):''
  let nextBm=WORLD_BIOMES[bi+1]
  let link=''
  if(nextBm){
   let pA=pts[12],pB=[nextBm.nodes[0][0]*10,nextBm.nodes[0][1]*5.625]
   let mx=(pA[0]+pB[0])*0.5,my=(pA[1]+pB[1])*0.5-14
   let linkD=`M${pA[0].toFixed(1)},${pA[1].toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${pB[0].toFixed(1)},${pB[1].toFixed(1)}`
   let linkUnlocked=S.clears>=baseS+13
   link=`<path d="${linkD}" fill="none" stroke="rgba(30,18,10,0.42)" stroke-width="2.2" stroke-dasharray="1.5 5.5" stroke-linecap="round"/>
   <path d="${linkD}" fill="none" stroke="${linkUnlocked?'#ffe296':'rgba(232,208,158,0.45)'}" stroke-width="1.15" stroke-dasharray="1.5 5.5" stroke-linecap="round"/>`
  }
  return `<path d="${fullD}" fill="none" stroke="rgba(26,15,9,0.52)" stroke-width="3.0" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1.2 6.2"/>
  <path d="${fullD}" fill="none" stroke="rgba(244,226,184,0.48)" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1.2 6.2"/>
  ${clearedD?`<path d="${clearedD}" fill="none" stroke="rgba(22,12,6,0.68)" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1.8 5.4"/>
  <path d="${clearedD}" fill="none" stroke="${bm.accent}" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1.8 5.4"/>`:''}${link}`
 }).join('')
 let pinsHtml=seq(104).map(s=>{
  let info=atlasNodeInfo(s),locked=!stageOpen(s),here=s===curS,cleared=s<S.clears
  let cls='atlas-pin'+(info.isBoss?' boss':info.isElite?' elite':'')+(here?' here':cleared?' done':locked?' locked':'')
  let label=info.isBoss?`<span>${s+1}</span>`:''
  return `<button class="${cls}" data-s="${s}" title="Stage ${s+1} · ${info.title} (Double-click to Battle)" style="left:${info.x}%;top:${info.y}%;--ac:${info.bm.accent}" onclick="event.stopPropagation();atlasSelectNode(${s});atlasFocus(${info.x},${info.y},Math.max(ATLAS.zoom,1.9),true)" ondblclick="event.stopPropagation();atlasLaunchNode(${s})">${label}</button>`
 }).join('')
 let pillsHtml=WORLD_BIOMES.map((bm,bi)=>`<button class="atlas-pill${bi===world?' active':''}" style="--ac:${bm.accent}" onclick="atlasJumpBiome(${bi})"><i style="background:${bm.accent}"></i><span>${bm.name}</span></button>`).join('')
 show8(`<section class="atlas-fs">
  <div id="atlasVp" class="atlas-vp">
   ${PHONE?'<canvas id="atlasCv"></canvas><div id="atlasStage" hidden></div>':`<div id="atlasStage" class="atlas-stage">
    <img src="images/biomes/world-map.webp?v=atlas5" alt="Bramblebound World Atlas" draggable="false"/>
    <svg viewBox="0 0 1000 562.5" preserveAspectRatio="none">${pathsSvg}</svg>
    ${pinsHtml}
    <div id="atlasClouds" class="atlas-clouds" aria-hidden="true">
     ${WORLD_BIOMES.map((bm,bi)=>{
      const maxDisc=Math.floor(S.clears/13)
      if(bi<=maxDisc)return ''
      const xs=bm.nodes.map(p=>p[0]),ys=bm.nodes.map(p=>p[1])
      const minX=Math.min(...xs)-4,maxX=Math.max(...xs)+4,minY=Math.min(...ys)-5,maxY=Math.max(...ys)+5
      const cx=(minX+maxX)/2,cy=(minY+maxY)/2,cw=Math.max(16,maxX-minX),ch=Math.max(16,maxY-minY)
      // 9 organically scattered hand-painted cloud sprites covering the undiscovered biome
      const puffs=[
       {ox:-.34,oy:-.22,w:17.5,sp:4,fl:1,op:.95,dur:17,dx:14,dy:-4},
       {ox: .24,oy:-.28,w:16.5,sp:0,fl:-1,op:.96,dur:19,dx:-12,dy:5},
       {ox:-.06,oy:-.06,w:19.0,sp:0,fl:1,op:.98,dur:15,dx:10,dy:-3},
       {ox:-.38,oy: .18,w:15.5,sp:1,fl:1,op:.95,dur:21,dx:16,dy:4},
       {ox: .32,oy: .14,w:16.5,sp:2,fl:-1,op:.96,dur:18,dx:-15,dy:-5},
       {ox: .04,oy: .28,w:17.0,sp:4,fl:-1,op:.94,dur:20,dx:12,dy:4},
       {ox:-.16,oy: .36,w:13.5,sp:5,fl:1,op:.90,dur:14,dx:18,dy:-4},
       {ox: .42,oy:-.08,w:14.0,sp:3,fl:-1,op:.88,dur:16,dx:-16,dy:3},
       {ox:-.44,oy:-.02,w:13.0,sp:3,fl:1,op:.86,dur:22,dx:14,dy:-3}
      ]
      const sprites=puffs.map((p,k)=>{
       const spIdx=(p.sp+(bi+k)%2===4&&p.sp!==4)?p.sp:p.sp
       const px=cx+p.ox*cw,py=cy+p.oy*ch
       const del=-((bi*3.7+k*2.1)%p.dur)
       const flip=((bi+k)%3===0)?-p.fl:p.fl
       return `<img class="ac-spr" src="images/ui/atlas_cloud_${spIdx}.png" alt="" draggable="false" style="left:${px.toFixed(1)}%;top:${py.toFixed(1)}%;width:${p.w.toFixed(1)}%;--fl:${flip};--op:${p.op};--dx:${p.dx}px;--dy:${p.dy}px;--dur:${p.dur}s;--del:${del.toFixed(1)}s">`
      }).join('')
      return `<div class="atlas-cloud-cluster" data-bi="${bi}">${sprites}<span class="ac-veil-tag" style="left:${cx.toFixed(1)}%;top:${cy.toFixed(1)}%"><svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg><em>Uncharted</em></span></div>`
     }).join('')}
     ${[
      {y:11,w:11.5,sp:3,op:.46,dur:58,del:-12,fl:1},
      {y:26,w:9.5, sp:5,op:.42,dur:46,del:-31,fl:1},
      {y:44,w:12.5,sp:1,op:.38,dur:68,del:-45,fl:-1},
      {y:63,w:10.5,sp:3,op:.44,dur:52,del:-8, fl:-1},
      {y:79,w:11.0,sp:2,op:.40,dur:64,del:-38,fl:1},
      {y:36,w:8.5, sp:5,op:.36,dur:42,del:-22,fl:-1},
      {y:88,w:10.0,sp:3,op:.38,dur:56,del:-49,fl:1}
     ].map(c=>`<img class="ac-sky-drift" src="images/ui/atlas_cloud_${c.sp}.png" alt="" draggable="false" style="top:${c.y}%;width:${c.w}%;--fl:${c.fl};--op:${c.op};--dur:${c.dur}s;--del:${c.del}s">`).join('')}
    </div>
    <div class="atlas-life" aria-hidden="true">
     <i class="al-wisp w1"></i><i class="al-wisp w2"></i><i class="al-wisp w3"></i>
     ${seq(14).map(k=>`<i class="al-mote" style="left:${(k*7.1+5)%90}%;top:${(k*13.7+8)%84}%;--d:${(3.6+(k%5)*.9).toFixed(1)}s;--dl:${(-k*.55).toFixed(2)}s"></i>`).join('')}
    </div>
   </div>`}
  </div>
  <header class="atlas-topbar">
   <div class="atlas-brand">
    <span class="atlas-compass" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><polygon points="12,4.5 14.4,9.8 19.5,12 14.4,14.2 12,19.5 9.6,14.2 4.5,12 9.6,9.8" fill="currentColor"/></svg></span>
    <div class="atlas-title-wrap">
     <strong>World Atlas</strong>
     <small>${S.clears} / 104 Cleared</small>
    </div>
   </div>
   <div class="atlas-top-right">
    ${energyBar()}
    <div id="atlasFooter" class="atlas-footer">
     <button class="af-btn af-help" onclick="help('globe(world)')" title="Atlas Controls">?</button>
     ${S.fork?`<button class="af-btn af-fork" onclick="forkOpen()" title="A choice waits after stage ${S.fork.s+1}">${_fIco('ui_awaken_star',22)}<span>Crossroads</span></button>`:''}
     <button class="af-btn af-continue" onclick="atlasLaunchBattle(0,${curS})"><svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="7,4.5 20,12 7,19.5" fill="currentColor"/></svg><span>Continue · Stage ${curS+1}</span></button>
    </div>
    <button class="atlas-close" onclick="home()" title="Return to Village">×</button>
   </div>
  </header>
  <div class="atlas-controls">
   <button onclick="atlasZoomStep(0.35)" title="Zoom In">+</button>
   <span id="atlasZoomLbl">165%</span>
   <button onclick="atlasZoomStep(-0.35)" title="Zoom Out">−</button>
   <button onclick="atlasFocus(50,50,1.0,true)" title="Fit Full Map">⤢</button>
  </div>
  <div id="atlasCard" class="atlas-card"></div>
  <nav class="atlas-bottombar"><div class="atlas-pills">${pillsHtml}</div></nav>
 </section>`);keys={}
 setTimeout(()=>{
  let vp=document.getElementById('atlasVp'),st=document.getElementById('atlasStage')
  if(!vp)return
  if(PHONE){MAPCV.at=null;mapGo()}
  vp.onwheel=e=>{
   e.preventDefault()
   let r=vp.getBoundingClientRect()
   let px=(e.clientX-r.left)*(vp.clientWidth/r.width)
   let py=(e.clientY-r.top)*(vp.clientHeight/r.height)
   atlasZoomStep(e.deltaY<0?0.28:-0.28,px,py)
  }
  const hold=new Map(),at=e=>{const r=vp.getBoundingClientRect(),k=vp.clientWidth/r.width;return [(e.clientX-r.left)*k,(e.clientY-r.top)*k]}
  const mid=()=>{const p=[...hold.values()];return p.length<2?[...p[0],0]:[(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2,Math.max(20,Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]))]}
  let was=null
  vp.onpointerdown=e=>{
   if(e.button>0)return
   if(e.isPrimary){hold.clear();ATLAS.moved=false}
   if(hold.size>1)return
   hold.set(e.pointerId,at(e));was=mid();ATLAS.drag=true;if(MAPCV.glide&&MAPCV.at){Object.assign(ATLAS,MAPCV.at);MAPCV.glide=0} // caught in mid-flight
   if(st)st.classList.remove('smooth')
   vp.classList.add('grabbing')
  }
  vp.onpointermove=e=>{
   if(!hold.has(e.pointerId))return
   const p=at(e),o=hold.get(e.pointerId)
   if(!ATLAS.moved&&hold.size<2&&Math.hypot(p[0]-o[0],p[1]-o[1])<(e.pointerType==='mouse'?4:12))return // a tap that trembles is still a tap
   if(!ATLAS.moved){ATLAS.moved=true;try{vp.setPointerCapture(e.pointerId)}catch{}}
   hold.set(e.pointerId,p);const m=mid();ATLAS.tx+=m[0]-was[0];ATLAS.ty+=m[1]-was[1]
   if(m[2]&&was[2])atlasZoomStep(ATLAS.zoom*(m[2]/was[2]-1),m[0],m[1]);else atlasApply()
   was=m
  }
  vp.onpointerup=vp.onpointercancel=e=>{
   if(!hold.delete(e.pointerId))return
   if(hold.size){was=mid();return}
   if(!ATLAS.moved&&e.type==='pointerup'&&!mapTap(at(e)))atlasCloseCard()
   ATLAS.drag=false;vp.classList.remove('grabbing')
  }
  vp.addEventListener('click',e=>{if(ATLAS.moved){e.stopPropagation();e.preventDefault()}},true) // letting go after a drag chooses nothing
  let curInfo=atlasNodeInfo(curS)
  atlasFocus(curInfo.x,curInfo.y,1.65,false)
  atlasSelectNode(curS)
 },20)
}
const identity=CLASSES.map(c=>c.identity)
const SK_LOCK='<svg class="sk-pad" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 9V6.5a4 4 0 0 1 8 0V9" fill="none" stroke="currentColor" stroke-width="2.2"/><rect x="4" y="8.6" width="12" height="8.6" rx="2" fill="currentColor"/></svg>'
function learn(i){
 let check=canLearnSkill(i)
 if(!check.ok){toast(check.reason);return}
 let sk=skillById(i)
 S.sp-=check.cost
 S.skills[i]=(S.skills[i]||0)+1
 if(S.skills[i]===1&&sk.kind!=='passive'&&S.load.length<maxBattleSlots(S.lv)&&!S.load.includes(i)){
  let ults=S.load.filter(x=>skillById(x)?.kind==='ultimate').length
  if(sk.kind!=='ultimate'||ults<maxEquippedUlts(S.lv))S.load.push(i)
 }
 save();chime('loot');branches(sk.job,i)
}
let lens=false
function _springStep(cur,vel,tgt,omega,dt){
 const f=1+2*dt*omega,oo=omega*omega,hoo=dt*oo,hhoo=dt*hoo,det=1/(f+hhoo)
 const nCur=(f*cur+dt*vel+hhoo*tgt)*det
 const nVel=(vel+hoo*(tgt-cur))*det
 return [nCur,nVel]
}
function tracking(dt){
 const W=(B&&B.W)||1920,midX=W*0.5,minZ=camFit(W);let fitAll=false
 if(B&&B.ultIntro&&!B.ultIntro.camCut){B.panVel=0;B.panYVel=0;B.zoomVel=0;B.aimAt=null;return}
 let u=actor(),shot=B.shots.find(p=>p.age>=0)
 if(shot)B.watch=shot.x
 let isFastShot=shot&&[3,49,52,54].includes(shot.rawId)
 let isHailShot=shot&&shot.rawId===4
 // The view looks ahead of the hero; when he turns round it glides over to the other side
 const leadTo=u?((B.drag||B.charge)?u.dir*360:u.dir*285):0
 if(B.leadOf!==u){B.leadOf=u;B.lead=leadTo}else B.lead+=(leadTo-B.lead)*(1-Math.exp(-dt*3.4))
 let aimLead=B.lead
 let shotLead=shot?clamp((shot.vx||0)*(isFastShot?0.10:isHailShot?0.14:0.075),-190,190):0
 let target=shot?(shot.x+shotLead):B.state==='wait'?B.watch:(u?(u.x+aimLead):midX)
 const peek=B.peek&&(B.peek.pinch||B.state==='ready'&&B.peek.el.isConnected)?B.peek:null;if(peek)target=peek.x
 let focusX=clamp((B.cam&&B.cam.x!=null)?B.cam.x:(target||midX),90,W-90)
 let localGroundY=floorAt(focusX)
 if(B.h){
  for(let sx=Math.max(0,Math.ceil((focusX-340)/28)*28);sx<=Math.min(W-1,Math.ceil(focusX+340));sx+=28){
   if(B.h[sx]>localGroundY)localGroundY=B.h[sx]
  }
  for(let un of alive()){
   if(Math.abs(un.x-focusX)<=520&&un.y>localGroundY)localGroundY=un.y
  }
 }
 let depthDrop=clamp((localGroundY-500)*0.96,0,410)
 let baseY=480+depthDrop
 let targetY=shot?clamp(baseY-Math.max(0,260-shot.y)*.26,372,baseY+45):baseY
 let altZoom=shot?clamp(.85-Math.max(0,220-shot.y)*.00045,.72,.86):.80
 const plainZ=clamp(1280/W,.44,2/3);let readyZoom=lens?0.96:(B.drag||B.charge)?Math.max(plainZ,0.68):Math.max(plainZ,W>2200?0.74:2/3)
 let z=shot?altZoom:B.state==='wait'?.82:readyZoom
 let spd=shot?(isFastShot?12.5:isHailShot?5.2:7.2):5.4,tDim=0
 if(peek)spd=8.5
 let tTilt=shot?(isFastShot?0:isHailShot?clamp((shot.vx||0)*.000010,-.012,.012):clamp((shot.vx||0)*.000014,-.016,.016)):0
 if(isFastShot){z=clamp(altZoom+.04,.80,.92)}
 if(isHailShot){
  let rise=clamp((420-shot.y)/320,0,1)
  targetY=clamp(360+(1-rise)*95,355,465)
  z=clamp(.68+(1-rise)*.22,.68,.90)
 }
 if(B.state==='ready'&&keys.q){target=closest(u)?.x??target;z=0.96}
 z*=camNear()
 const _armSk=typeof skillById==='function'?skillById(B.chosen):null
 const _ultArmed=B.state==='ready'&&(B.chosen===-2||(_armSk?.kind==='ultimate'&&_armSk.target!=='self'))
 if(B.state==='magic'||(B.state==='ready'&&move7(B.chosen)>=0)||_ultArmed){target=midX;z=minZ;fitAll=true;if(_ultArmed){targetY=clamp(baseY,430,520);spd=Math.max(spd,4.6)}}
 const _b3c=(typeof b3Camera==='function'&&b3Camera())||(typeof b2Camera==='function'&&b2Camera())||null
 if(_b3c){target=_b3c.x;z=_b3c.zoom*camFrame();spd=Math.max(spd,_b3c.fast?10:8)}
 if(B.cam&&B.cam.life>0){
  B.cam.life-=dt
  if(typeof B.cam.followFn==='function'){
   const fp=B.cam.followFn(1-clamp(B.cam.life/(B.cam.max||1),0,1))
   if(fp){if(fp.x!=null)B.cam.x=fp.x;if(fp.y!=null)B.cam.y=fp.y;if(fp.zoom!=null)B.cam.zoom=fp.zoom;if(fp.tilt!=null)B.cam.tilt=fp.tilt;if(fp.lightX!=null)B.cam.lightX=fp.lightX;if(fp.lightY!=null)B.cam.lightY=fp.lightY}
  }
  if(B.cam.x!=null)target=B.cam.x
  if(B.cam.y!=null)targetY=clamp(B.cam.y,380,Math.max(500,localGroundY-36))
  if(B.cam.zoom!=null)z=B.cam.zoom*camFrame()
  if(B.cam.span&&B.cam.span>320){
   let spanZ=clamp(VW/(B.cam.span+380),minZ,Math.max(minZ,0.86*camFrame()))
   z=Math.min(z,spanZ)
  }
  if(B.cam.dim!=null)tDim=B.cam.dim
  if(B.cam.tilt!=null)tTilt=B.cam.tilt
  if(B.cam.speed)spd=Math.min(13,B.cam.speed)
  if(B.cam.life<=0)B.cam=null
 }
 // Wide-skill auto-zoom-out: smoothly frame cross-arena beams, siphons, wide showers & vortexes (never fight explicit cinematic/Ult cam!)
 if(B.state!=='ready'&&!(B.cam&&B.cam.life>0)&&!B.ultShow&&!B.ultIntro){
  let wMin=Infinity,wMax=-Infinity,hasWide=false
  if(B.auras&&B.auras.length){
   for(let a of B.auras){
    if(a.from&&a.u){wMin=Math.min(wMin,a.from.x,a.u.x);wMax=Math.max(wMax,a.from.x,a.u.x);hasWide=true}
   }
  }
  if(B.beams&&B.beams.length){
   for(let b of B.beams){
    if(b.x1!=null&&b.x2!=null&&Math.abs(b.x2-b.x1)>420){wMin=Math.min(wMin,b.x1,b.x2);wMax=Math.max(wMax,b.x1,b.x2);hasWide=true}
   }
  }
  if(B.showers&&B.showers.length>=3){
   let sMin=Infinity,sMax=-Infinity
   for(let s of B.showers){
    let sx=s.tx??s.x;if(sx!=null){sMin=Math.min(sMin,sx);sMax=Math.max(sMax,sx)}
   }
   if(sMax-sMin>440){wMin=Math.min(wMin,sMin);wMax=Math.max(wMax,sMax);hasWide=true}
  }
  if(B.vortexes&&B.vortexes.length){
   for(let v of B.vortexes){
    if(v.life>0.12&&(v.rad||240)>=220){wMin=Math.min(wMin,v.x-(v.rad||260));wMax=Math.max(wMax,v.x+(v.rad||260));hasWide=true}
   }
  }
  if(hasWide&&wMax>wMin+320){
   let wideZ=clamp(VW/((wMax-wMin)+380),minZ,Math.max(minZ,0.84*camFrame()))
   z=Math.min(z,wideZ)
   target=(wMin+wMax)*0.5
   spd=Math.max(spd,5.2)
  }
 }
 B.camPunch=(B.camPunch||0)*Math.exp(-dt*7.5)
 B.camTiltKick=(B.camTiltKick||0)*Math.exp(-dt*8.5)
 camLow=clamp(minZ/z,.6,1);if(!fitAll)z*=camUser;if(B.peek?.pinch){target=B.peek.x;spd=16}
 const maxZ=1.22*camNear()*Math.max(1,camUser);z=clamp(z+(B.camPunch||0),minZ,maxZ)
 tTilt+=(B.camTiltKick||0)
 if(B.introCam&&B.introCam>0){
  B.introCam=Math.max(0,B.introCam-dt)
  spd=Math.min(spd,2.6)
 }
 if(B.turnGlide&&B.turnGlide>0){
  B.turnGlide=Math.max(0,B.turnGlide-dt)
  spd=Math.min(spd,3.8)
 }
 const cdt=clamp(dt,0.001,0.05)
 let zOmega=B.peek?.pinch?20:z<(B.zoom||minZ)?Math.min(spd*1.25,8.2):Math.min(spd*0.85,6.5)
 let [nZoom,nZVel]=_springStep(B.zoom||minZ,B.zoomVel||0,z,zOmega,cdt)
 B.zoom=clamp(nZoom,minZ,maxZ+.02);B.zoomVel=nZVel
 let margin=VW/2/B.zoom
 // The goal itself moves softly, so the camera eases into every move instead of starting with a jerk
 const goal=clamp(target||midX,margin,W-margin);B.aimAt=B.aimAt==null?goal:B.aimAt+(goal-B.aimAt)*(1-Math.exp(-cdt*Math.max(11,spd*2)))
 let clampedTarget=clamp(B.aimAt,margin,W-margin)
 let [nPan,nPanVel]=_springStep(B.pan??midX,B.panVel||0,clampedTarget,spd,cdt)
 B.pan=clamp(nPan,margin,W-margin);B.panVel=B.pan===nPan?nPanVel:0
 let [nPanY,nPanYVel]=_springStep(B.panY??480,B.panYVel||0,targetY,B.cam?Math.min(spd,4.8):2.6,cdt)
 B.panY=nPanY;B.panYVel=nPanYVel
 B.dim=(B.dim||0)+(tDim-(B.dim||0))*(1-Math.exp(-cdt*5.5))
 B.tilt=(B.tilt||0)+(tTilt-(B.tilt||0))*(1-Math.exp(-cdt*7.5))
 if(B.cam&&B.cam.lightX!=null){
  let lSmooth=1-Math.exp(-cdt*4.2)
  if(B.lightX==null){B.lightX=B.cam.lightX;B.lightY=B.cam.lightY??460;B.lightR=B.cam.lightR??300}
  else{
   B.lightX+=(B.cam.lightX-B.lightX)*lSmooth
   B.lightY+=((B.cam.lightY??460)-B.lightY)*lSmooth
   B.lightR+=((B.cam.lightR??300)-B.lightR)*lSmooth
  }
 }else if(B.dim<=0.02){B.lightX=null;B.lightY=null;B.lightR=null}
}
function splashFluid(x,rad=65,power=1.0){
 if(!B||!B.fluid||!B.h||!B.h.length)return
 const F=B.fluid,{d,v,heat,N,DX,type}=F
 const ci=clamp(Math.round(x/DX),2,N-3)
 if(d[ci]<1.5&&d[Math.max(1,ci-2)]<1.5&&d[Math.min(N-2,ci+2)]<1.5)return
 const span=Math.max(4,Math.ceil(rad/DX))
 const isW=type==='water'
 const imp=(isW?210:85)*clamp(power,0.2,2.0)
 for(let k=-span;k<=span;k++){
  let idx=ci+k
  if(idx<1||idx>=N-2||d[idx]<0.6)continue
  let fall=1-Math.abs(k)/span
  v[idx]+=(k===0?0:(k>0?1:-1))*imp*fall
 }
 if(S.fx&&typeof spawnSparks==='function'){
  let sy=B.h[clamp(Math.round(x),0,((B&&B.W)||1920)-1)]-d[ci]-4
  let col=isW?'#aefaff':'#ff9430'
  spawnSparks(x,sy,col,isW?Math.round(12*power):Math.round(9*power),isW?260:210)
 }
}
function initBiomePools(){
 if(!B||!B.h||!B.h.length)return
 const W=(B&&B.W)||1920
 B.pools=[]
 B.fluid=null
 let bIdx=clamp(B.biomeIdx??world??0,0,7)
 if(bIdx!==5&&bIdx!==6)return
 let type=bIdx===5?'water':'lava'
 const DX=4,N=Math.floor(W/DX)
 const d=new Float32Array(N)
 const v=new Float32Array(N)
 const heat=new Float32Array(N)
 heat.fill(1.0)

 let samples=[]
 for(let x=120;x<=W-120;x+=8)samples.push(B.h[x])
 samples.sort((a,b)=>a-b)
 let minY=samples[0],maxY=samples[samples.length-1]
 let spanY=Math.max(24,maxY-minY)
 let tideY=type==='water'
  ? (maxY-Math.max(36,spanY*0.48))
  : (maxY-Math.max(28,spanY*0.36))

 let totalVol=0
 for(let i=4;i<N-4;i++){
  let x=i*DX
  let depth=B.h[x]-tideY
  if(depth>0){
   d[i]=depth
   totalVol+=depth
  }
 }
 if(totalVol<1200*(W/1920)){
  let centers=W>2300?[Math.round(W*0.30),Math.round(W*0.52),Math.round(W*0.72)]:[Math.round(W*0.33),Math.round(W*0.67)]
  for(let cx of centers){
   let hw=175,bDep=type==='water'?44:34
   for(let x=Math.max(20,cx-hw);x<=Math.min(W-20,cx+hw);x++){
    let u=(x-cx)/hw
    B.h[x]=Math.min(706,B.h[x]+Math.pow(Math.cos(u*Math.PI*0.5),1.4)*bDep)
   }
  }
  tideY=Math.max(...B.h.slice(120,W-120))-(type==='water'?38:30)
  for(let i=4;i<N-4;i++){
   let depth=B.h[i*DX]-tideY
   if(depth>0)d[i]=depth
  }
  B.dirty=true;B.lo=0;B.hi=W
 }

 B.fluid={type,DX,N,d,v,heat,evapZones:[],seed:rand()*90}
 for(let k=0;k<8;k++)stepBiomeFluid(0.025)
 B.pools.push({type,fluid:true})
}

function stepBiomeFluid(dt){
 if(!B||!B.fluid||!B.h||!B.h.length)return
 const F=B.fluid,{d,v,heat,N,DX,type}=F
 const isWater=type==='water'
 const subSteps=4
 const sdt=clamp(dt,0.004,0.036)/subSteps
 const grav=isWater?290:92
 const damp=Math.pow(isWater?0.16:0.015,sdt)

 for(let s=0;s<subSteps;s++){
  // 1. Compute horizontal flux between adjacent columns driven by true surface height difference
  for(let i=1;i<N-2;i++){
   let dL=d[i],dR=d[i+1]
   if(dL<0.04&&dR<0.04){v[i]=0;continue}
   let hL=B.h[i*DX]-dL
   let hR=B.h[(i+1)*DX]-dR
   // Positive dh => left surface is higher (smaller Y) than right surface => flow rightward (+v)
   let dh=hR-hL
   let mob=1.0
   if(!isWater){
    let hot=dh>0?heat[i]:heat[i+1]
    mob=hot>0.18?(0.28+0.72*hot):0
   }
   let nv=(v[i]+dh*grav*mob*sdt)*damp
   // Prevent draining dry cells or overflowing stability limit
   if(nv>0){
    let maxFlow=(dL*0.44)/Math.max(0.001,sdt)
    if(nv>maxFlow)nv=maxFlow
   }else if(nv<0){
    let maxFlow=(dR*0.44)/Math.max(0.001,sdt)
    if(-nv>maxFlow)nv=-maxFlow
   }
   v[i]=nv
  }
  v[0]=0;v[N-2]=0;v[N-1]=0

  // 2. Apply mass-conserving depth transfer (fills craters, gaps, and valleys naturally!)
  for(let i=1;i<N-2;i++){
   let flow=v[i]*sdt
   if(Math.abs(flow)<1e-5)continue
   d[i]=Math.max(0,d[i]-flow)
   d[i+1]=Math.max(0,d[i+1]+flow)
   // Gentle heat advection for flowing molten lava
   if(!isWater){
    if(flow>0&&d[i+1]>0.1)heat[i+1]=clamp(heat[i+1]+(heat[i]-heat[i+1])*clamp(flow/(d[i+1]+1),0,0.35),0,1)
    else if(flow<0&&d[i]>0.1)heat[i]=clamp(heat[i]+(heat[i+1]-heat[i])*clamp((-flow)/(d[i]+1),0,0.35),0,1)
   }
  }
 }

 // 3. Process gradual fire evaporation (water) and ice cooling (lava) zones
 if(F.evapZones&&F.evapZones.length){
  for(let z of F.evapZones){
   z.life-=dt
   let i0=clamp(Math.floor((z.x-z.rad)/DX),1,N-2)
   let i1=clamp(Math.ceil((z.x+z.rad)/DX),1,N-2)
   let steamSpawned=false
   for(let i=i0;i<=i1;i++){
    if(d[i]<=0.1)continue
    let dist=Math.abs(i*DX-z.x)
    if(dist>z.rad)continue
    let fall=Math.pow(1-dist/z.rad,1.2)
    if(isWater&&z.kind==='evap'){
     d[i]=Math.max(0,d[i]-z.power*fall*dt)
     if(!steamSpawned&&S.fx&&rand()<dt*7.5&&typeof spawnSmoke==='function'){
      steamSpawned=true
      let sx=z.x+(rand()-.5)*z.rad*1.2
      let sy=B.h[clamp(Math.round(sx),0,((B&&B.W)||1920)-1)]-d[clamp(Math.round(sx/DX),0,N-1)]-4
      spawnSmoke(sx,sy,(rand()-.5)*24,-36-rand()*30,13+rand()*10,'rgba(234,250,255,0.46)',0.88,2.0)
     }
    }else if(!isWater&&z.kind==='cool'){
     heat[i]=Math.max(0,heat[i]-z.power*fall*dt)
     if(!steamSpawned&&S.fx&&rand()<dt*7.0&&typeof spawnSmoke==='function'){
      steamSpawned=true
      let sx=z.x+(rand()-.5)*z.rad*1.2
      let sy=B.h[clamp(Math.round(sx),0,((B&&B.W)||1920)-1)]-d[clamp(Math.round(sx/DX),0,N-1)]-4
      spawnSmoke(sx,sy,(rand()-.5)*26,-38-rand()*34,13+rand()*10,'rgba(220,236,248,0.48)',0.92,2.1)
     }
    }
   }
  }
  F.evapZones=F.evapZones.filter(z=>z.life>0)
 }
}

function drawBiomePools(t){
 if(!B||!B.fluid||!B.h||!B.h.length)return
 const F=B.fluid,{d,v,heat,N,DX,type,seed}=F
 const isWater=type==='water'

 // Extract every contiguous flooded segment [iL..iR] where depth > 0.75px
 let i=1
 while(i<N-2){
  if(d[i]<=0.75){i++;continue}
  let iL=i
  while(i<N-2&&d[i]>0.75)i++
  let iR=i-1
  if(iR-iL<2)continue

  const W=(B&&B.W)||1920
  let xL=Math.max(4,(iL-1)*DX),xR=Math.min(W-4,(iR+1)*DX)
  let spanW=xR-xL
  let minSurfY=1920,maxFloorY=0,heatSum=0,cnt=0
  for(let k=iL;k<=iR;k++){
   let bx=k*DX,gy=B.h[bx],sy=gy-d[k]
   if(sy<minSurfY)minSurfY=sy
   if(gy>maxFloorY)maxFloorY=gy
   heatSum+=heat[k];cnt++
  }
  let avgHeat=cnt>0?heatSum/cnt:1

  // Build exact terrain-locked fluid polygon (zero floating triangles, zero vertical walls!)
  const surfPts=[]
  surfPts.push([xL,B.h[Math.round(xL)]])
  for(let k=iL;k<=iR;k++){
   let bx=k*DX
   let edge=clamp(Math.min((bx-xL)/20,(xR-bx)/20),0,1)
   let flowRipple=clamp(v[k]*0.015,-2.2,2.2)
   let wave=isWater
    ? (sin(bx*0.052+t*2.6+seed)*1.75+sin(bx*0.098-t*1.9+seed*1.7)*0.85+flowRipple)*edge
    : (sin(bx*0.044+t*1.6+seed)*1.3+cos(bx*0.088-t*1.1)*0.6)*edge*(0.2+0.8*heat[k])
   let sy=Math.min(B.h[bx]-0.35,B.h[bx]-d[k]+wave)
   surfPts.push([bx,sy])
  }
  surfPts.push([xR,B.h[Math.round(xR)]])

  const traceSmoothSurf=()=>{
   ctx.moveTo(surfPts[0][0],surfPts[0][1])
   for(let p=1;p<surfPts.length-1;p++){
    let mx=(surfPts[p][0]+surfPts[p+1][0])*0.5
    let my=(surfPts[p][1]+surfPts[p+1][1])*0.5
    ctx.quadraticCurveTo(surfPts[p][0],surfPts[p][1],mx,my)
   }
   let last=surfPts[surfPts.length-1]
   ctx.lineTo(last[0],last[1])
  }
  if(isWater){
   ctx.save()
   ctx.beginPath()
   traceSmoothSurf()
   for(let k=iR;k>=iL;k--){
    let bx=k*DX
    ctx.lineTo(bx,B.h[bx]+2.5)
   }
   ctx.closePath()
   let wg=ctx.createLinearGradient(0,minSurfY-2,0,maxFloorY+4)
   wg.addColorStop(0,'rgba(142,252,250,0.48)')
   wg.addColorStop(0.38,'rgba(44,196,214,0.64)')
   wg.addColorStop(0.76,'rgba(20,126,158,0.76)')
   wg.addColorStop(1,'rgba(10,74,108,0.84)')
   ctx.fillStyle=wg;ctx.fill()

   ctx.clip()
   if(spanW>40&&S.fx){
    ctx.save();ctx.globalCompositeOperation='lighter'
    let shaftCnt=Math.min(7,Math.max(2,Math.floor(spanW/85)))
    for(let sh=0;sh<shaftCnt;sh++){
     let sx=xL+28+((sh*89+seed*13)%Math.max(20,spanW-56))+sin(t*0.9+sh*1.7)*14
     let sg=ctx.createLinearGradient(sx,minSurfY,sx+18,maxFloorY)
     sg.addColorStop(0,'rgba(180,255,255,0.16)')
     sg.addColorStop(1,'rgba(120,240,255,0)')
     ctx.fillStyle=sg
     ctx.beginPath();ctx.moveTo(sx-12,minSurfY-2);ctx.lineTo(sx+12,minSurfY-2);ctx.lineTo(sx+28,maxFloorY+4);ctx.lineTo(sx+2,maxFloorY+4);ctx.closePath();ctx.fill()
    }
    ctx.restore()
   }
   ctx.strokeStyle='rgba(224,255,255,0.34)';ctx.lineWidth=1.35;ctx.lineCap='round'
   let rows=Math.max(1,Math.min(4,Math.floor((maxFloorY-minSurfY)/7.5)))
   for(let r=0;r<rows;r++){
    let dy=5.5+r*6.8
    ctx.beginPath()
    for(let p=1;p<surfPts.length-1;p++){
     let [px,py]=surfPts[p]
     let off=sin(px*0.062+t*(2.0+r*0.35)+seed+r*2.1)*1.3
     if(p===1)ctx.moveTo(px,py+dy+off);else ctx.lineTo(px,py+dy+off)
    }
    ctx.stroke()
   }
   ctx.restore()

   ctx.save()
   ctx.strokeStyle='rgba(236,255,255,0.78)';ctx.lineWidth=2.0;ctx.lineCap='round'
   ctx.beginPath()
   traceSmoothSurf()
   ctx.stroke()
   let foamPulse=0.45+0.30*sin(t*2.8+seed)
   ctx.fillStyle=`rgba(238,255,255,${foamPulse.toFixed(2)})`
   ctx.beginPath();ctx.ellipse(xL+7,B.h[Math.round(xL)]-1,10,2.2,0,0,Math.PI*2);ctx.fill()
   ctx.beginPath();ctx.ellipse(xR-7,B.h[Math.round(xR)]-1,10,2.2,0,0,Math.PI*2);ctx.fill()
   // Gentle specular glints across wide water surfaces
   if(spanW>36){
    ctx.fillStyle='rgba(255,255,255,0.58)'
    let gCnt=Math.min(6,Math.max(2,Math.floor(spanW/65)))
    for(let g=0;g<gCnt;g++){
     let gx=xL+16+((seed*19+g*53+t*15)%(Math.max(12,spanW-32)))
     let ci=clamp(Math.round(gx/DX),iL,iR)
     let gy=B.h[ci*DX]-d[ci]+2.4
     let gw=Math.min(9,spanW*0.08)+3*sin(t*3.1+g*2.3)
     ctx.globalAlpha=0.26+0.26*Math.abs(sin(t*2.4+g*1.9))
     ctx.beginPath();ctx.ellipse(gx,gy,Math.max(2,gw),1.15,0,0,Math.PI*2);ctx.fill()
    }
   }
   ctx.restore()
  }else{
   // Ember Basalt Hollow: molten flowing lava with per-cell cooling into obsidian crust
   let midX=(xL+xR)*0.5
   if(avgHeat>0.15&&S.fx){
    let rx=Math.max(48,spanW*0.62),ry=46
    ctx.save();ctx.globalCompositeOperation='lighter'
    ctx.translate(midX,minSurfY+4);ctx.scale(1,ry/rx)
    let glow=ctx.createRadialGradient(0,0,4,0,0,rx)
    glow.addColorStop(0,`rgba(255,134,42,${(0.20*avgHeat).toFixed(3)})`)
    glow.addColorStop(0.35,`rgba(255,86,24,${(0.10*avgHeat).toFixed(3)})`)
    glow.addColorStop(0.70,`rgba(255,52,14,${(0.03*avgHeat).toFixed(3)})`)
    glow.addColorStop(1,'rgba(255,40,0,0)')
    ctx.fillStyle=glow
    ctx.beginPath();ctx.arc(0,0,rx,0,Math.PI*2);ctx.fill()
    ctx.restore()
   }
   ctx.save()
   ctx.beginPath()
   traceSmoothSurf()
   for(let k=iR;k>=iL;k--){
    let bx=k*DX
    ctx.lineTo(bx,B.h[bx]+2.5)
   }
   ctx.closePath()
   let lg=ctx.createLinearGradient(0,minSurfY-2,0,maxFloorY+4)
   if(avgHeat>0.15){
    let rTop=Math.round(58+197*avgHeat),gTop=Math.round(44+168*avgHeat),bTop=Math.round(56+24*avgHeat)
    let rMid=Math.round(42+198*avgHeat),gMid=Math.round(34+62*avgHeat),bMid=Math.round(44-22*avgHeat)
    lg.addColorStop(0,`rgba(${rTop},${gTop},${bTop},0.94)`)
    lg.addColorStop(0.48,`rgba(${rMid},${gMid},${bMid},0.96)`)
    lg.addColorStop(1,'rgba(72,18,14,0.98)')
   }else{
    lg.addColorStop(0,'rgba(56,64,78,0.96)')
    lg.addColorStop(0.5,'rgba(34,38,48,0.98)')
    lg.addColorStop(1,'rgba(18,20,28,0.98)')
   }
   ctx.fillStyle=lg;ctx.fill()

   // Clipped magma veins & per-cell cooled obsidian crust
   ctx.clip()
   if(avgHeat>0.15){
    ctx.strokeStyle=`rgba(255,238,136,${(0.76*avgHeat).toFixed(2)})`;ctx.lineWidth=1.9
    ctx.beginPath()
    for(let p=1;p<surfPts.length-1;p++){
     let [px,py]=surfPts[p]
     let vy=py+4.5+sin(px*0.055+t*1.8+seed)*2.0
     if(p===1)ctx.moveTo(px,vy);else ctx.lineTo(px,vy)
    }
    ctx.stroke()
   }
   // Render dark solidified obsidian crust specifically over cooled cells
   for(let k=iL;k<=iR;k+=3){
    if(heat[k]<0.85){
     let crust=1-heat[k],bx=k*DX,sy=B.h[bx]-d[k]
     ctx.fillStyle=`rgba(30,32,42,${clamp(crust*0.96,0.22,0.96).toFixed(2)})`
     ctx.beginPath();ctx.ellipse(bx,sy+3.5,8+crust*14,4.2+crust*2.5,0,0,Math.PI*2);ctx.fill()
    }
   }
   ctx.restore()

   // Popping lava bubbles on hot segments
   if(avgHeat>0.22&&S.fx&&spanW>32){
    ctx.save()
    let bCnt=Math.min(5,Math.max(2,Math.floor(spanW/75)))
    for(let b=0;b<bCnt;b++){
     let phase=(t*1.15+seed+b*0.37)%1
     let bx=xL+14+((seed*29+b*67)%(Math.max(12,spanW-28)))
     let ci=clamp(Math.round(bx/DX),iL,iR)
     if(heat[ci]<0.22)continue
     let sy=B.h[ci*DX]-d[ci]
     let br=2+phase*4.2
     ctx.strokeStyle=`rgba(255,214,96,${((1-phase)*0.85*heat[ci]).toFixed(2)})`
     ctx.lineWidth=1.5
     ctx.globalAlpha=(1-phase)*heat[ci];fxBubble(bx,sy+1-phase*5,br*1.25,'#ffd660');ctx.globalAlpha=1
    }
    ctx.restore()
   }
  }
 }
}
let _nightCvs=null,_nightCtx=null
function getUnitNightGlow(a,bIdx){
 // Property-driven dynamic glow for enemies & player in Night Mode (tight, soft pools)
 const name=(a.name||'').toLowerCase()
 if(!a.npc){
  // Player hero: warm tactical lantern/gear aura (brightens when charging a shot)
  let rad=B.charge?182:146
  let col=a.shield||a.mirror?'#86ecff':'#ffd89c'
  return {rad,col,power:B.charge?0.84:0.72}
 }
 // Classify enemy luminance from their properties (boss, elemental/magic keywords, status effects, rage)
 let rad=76,power=0.34,col='#98b4d8'
 const isFire=/ember|flame|pyro|lava|magma|solar|dawn|flare|cinder|scorch|ash|sun/.test(name)
 const isFrost=/frost|ice|glac|snow|luna|chill|cryo|winter/.test(name)
 const isBio=/spore|venom|glow|mire|bloom|moss|wisp|lantern|nectar|honey|pollen/.test(name)
 const isArcane=/hex|void|astral|star|rune|bolt|volt|spark|storm|tempest|prism|crystal/.test(name)
 const isReef=/reef|coral|tide|pearl|aqua|sea/.test(name)
 if(isFire){rad=138;power=0.70;col='#ff8434'}
 else if(isFrost){rad=126;power=0.64;col='#7ceeff'}
 else if(isArcane){rad=132;power=0.68;col='#c484ff'}
 else if(isBio){rad=118;power=0.60;col='#66ffbe'}
 else if(isReef){rad=112;power=0.54;col='#52f0e4'}
 else if(a.gear&&a.gear.kind>=8){rad=100;power=0.48;col=(WORLD_BIOMES[bIdx]?.accent)||'#a8d4ff'}
 else{const e3g=(typeof ENEMY_3STATE!=='undefined'&&ENEMY_3STATE[a.type]?.glowCol)||'#9ab8dc';rad=98;power=0.44;col=e3g}

 if(a.boss){rad=Math.max(rad+44,174);power=Math.max(power,0.78);if(col==='#8ca4c8')col=(WORLD_BIOMES[bIdx]?.accent)||'#ff9a52'}
 if(a.scorch){rad+=40;power=Math.max(power,0.76);col='#ff7828'}
 else if(a.shield||a.mirror){rad+=34;power=Math.max(power,0.70);col='#7eeaff'}
 else if(a.poison>0){rad+=24;power=Math.max(power,0.58);col='#8eff6c'}
 if((a.rage||0)>=80){rad+=18;power=Math.min(0.88,power+0.09)}
 return {rad,col,power}
}

function drawNightLighting(t){
 // Never darken Ultimate skill cinematic overlays (Meteor Shower, Sunburst, etc.)!
 if(!B||!B.isNight||B.ultShow||B.ultIntro||B.state==='cinema')return
 const bIdx=clamp(B.biomeIdx??world??0,0,7)
 const lights=B.nightLights?B.nightLights.slice():[]

 // 1. Units (player tactical lantern + property-driven enemy glow)
 for(let a of alive()){
  if(a._under)continue // no light gives away what is under the snow
  const e3=typeof ENEMY_3STATE!=='undefined'?ENEMY_3STATE[a.type]:null
  const flyLift=e3?.flying?((e3.hoverY||118)+(a.flyAlt||0)):0
  const tall=heroGrow(a)>1;let cy=a.y-flyLift-a.size*(tall?215:115)
  let g=getUnitNightGlow(a,bIdx)
  let pulse=0.94+0.06*sin(t*3.6+a.i*1.9)
  // Biome 2 and 3 creatures: a soft light sized to the whole body, in the creature's own colour
  const b2Box=a.npc&&a.type>=22&&a.type<=72&&typeof enemy3StateDrawBox==='function'?enemy3StateDrawBox(a):null
  if(b2Box)lights.push({x:a.x,y:a.y-b2Box.hoverY-(a._jumpY||0)-b2Box.h*.36,rad:Math.max(g.rad*1.2,b2Box.w*.84)*pulse,col:e3.glowCol||g.col,power:Math.max(.86,g.power)})
  else lights.push({x:a.x,y:cy,rad:g.rad*pulse*(tall?1.2:1),col:g.col,power:g.power})
  // Dedicated colored night-light pool on the player's Rare/Epic/Legendary/Astral or enhanced weapon
  if(!a.npc&&a.gear&&typeof _weaponAuraPalette==='function'){
   const wPal=_weaponAuraPalette(a.gear.rank||0,a.gear.rar||0)
   if(wPal){
    const wpX=a.x+a.dir*a.size*76*heroGrow(a),wpY=a.y-a.size*108*heroGrow(a)
    const wRad=(72+wPal.lvl*5.5)*(0.90+0.12*sin(t*4.0))
    lights.push({x:wpX,y:wpY,rad:wRad,col:wPal.mid,power:Math.min(0.90,0.52+wPal.lvl*0.032)})
   }
  }
  // Dedicated glowing spots for Bramble Weaver's orb & Mossback's chest core + eyes
  if(a.type===19){
   const orbX=a.x+a.dir*a.size*80,orbY=a.y-a.size*128
   lights.push({x:orbX,y:orbY,rad:82*(0.92+0.08*sin(t*4.4)),col:'#7dff8a',power:0.50,hero:false})
  }else if(a.type===4){
   const coreY=a.y-a.size*170
   lights.push({x:a.x+a.dir*10,y:coreY,rad:110*(0.92+0.08*sin(t*3.2)),col:'#ffbe4a',power:0.54,hero:false})
  }
 }

 // 1b. Summoned Minions (Undead Husk, Arcane Hollow, Sprite, Kamikaze, Turret)
 if(B.minions&&B.minions.length){
  for(let m of B.minions){
   if(!m||m.hp<=0)continue
   let isFlier=(m.kind==='hollow'||m.kind==='sprite')
   let mx=(isFlier&&m._drawX!=null)?m._drawX:m.x
   let my=(isFlier&&m._drawY!=null)?m._drawY:(m.y-42)
   let mRad=98,mCol=(WORLD_BIOMES[bIdx]?.accent)||'#a8dcff',mPow=0.64
   if(m.kind==='husk'){mRad=110;mCol='#b86eff';mPow=0.68}
   else if(m.kind==='hollow'){mRad=98;mCol='#6eeeff';mPow=0.66}
   else if(m.kind==='sprite'){mRad=100;mCol='#7dffb2';mPow=0.66}
   else if(m.kind==='kamikaze'){mRad=104;mCol='#ff9a3c';mPow=0.70}
   else if(m.kind==='turret'){mRad=112;mCol='#ffd670';mPow=0.68}
   let mp=0.92+0.08*sin(t*4.2+(m.id||0)*1.7)
   lights.push({x:mx,y:my,rad:mRad*mp,col:mCol,power:mPow})
  }
 }

 fireLights(lights,t)
 // 2. Active projectiles (glowing arrows, magic spells, fireballs, rockets, meteors)
 if(B.shots&&B.shots.length){
  for(let p of B.shots){
   if(p.dead||p.age<0)continue
   let isHeavy=(p.rawId===15||p.rawId===48||p.rawId===49||p.rawId===60||p.i===-2)
   let isArrow=(p.rawId===0||p.rawId===1||p.rawId===3||p.rawId===4||p.rawId===18||p.k===0||p.k===7)
   let rad=isHeavy?215:(isArrow?130:168)
   let col=p.col||(isArrow?'#9effb8':'#ffd478')
   lights.push({x:p.x,y:p.y,rad,col,power:p.b5&&(p.b1Proj==='steam'||p.b1Proj==='frost')?.3:isHeavy?0.88:0.74}) // a cloud keeps its billows
  }
 }

 // 3. Active vortexes (Gravity Well & Tornado)
 if(B.vortexes&&B.vortexes.length){
  for(let v of B.vortexes){
   let fade=clamp((v.life||0.5)/Math.max(0.2,(v.max||1.5)*0.35),0.15,1)
   if(v.kind==='gravity')lights.push({x:v.x,y:v.y,rad:285*fade,col:'#b86cff',power:0.86*fade})
   else if(v.kind==='tornado')lights.push({x:v.x,y:v.y-110,rad:210*fade,col:'#8ef2ff',power:0.70*fade})
  }
 }

 // 4. Explosions, rings & spell bursts in B.fx
 if(B.fx&&B.fx.length){
  for(let f of B.fx){
   if(f.ring||f.boom){
    let frac=clamp((f.life||0.2)/Math.max(0.15,f.max||0.45),0,1)
    lights.push({x:f.x,y:f.y,rad:Math.max(115,(f.ring||f.boom||100)*1.75),col:f.col||'#ffcf70',power:0.84*frac})
   }
  }
 }

 // 5. Lightning bolts, beams & buff rays (so active rays/buffs cast real bounce light on terrain!)
 if(B.bolts&&B.bolts.length){
  for(let bt of B.bolts){
   let frac=clamp((bt.life||0.2)/Math.max(0.15,bt.max||0.45),0,1)
   lights.push({x:(bt.x1+bt.x2)*0.5,y:(bt.y1+bt.y2)*0.5,rad:235,col:bt.col||'#9ef4ff',power:0.84*frac})
  }
 }
 if(B.beams&&B.beams.length){
  for(let bm of B.beams){
   let frac=clamp((bm.life||0.2)/Math.max(0.15,bm.max||0.45),0,1)
   lights.push({x:(bm.x1+bm.x2)*0.5,y:(bm.y1+bm.y2)*0.5,rad:210,col:bm.col||'#ffdf78',power:0.78*frac})
  }
 }
 if(B.auras&&B.auras.length){
  for(let au of B.auras){
   let frac=clamp((au.life||0.2)/Math.max(0.15,au.max||0.6),0,1)
   let ax=au.x??(au.u?au.u.x:null),ay=au.y??(au.u?au.u.y-60:null)
   if(ax!=null&&ay!=null)lights.push({x:ax,y:ay,rad:195,col:au.col||'#ffdf78',power:0.76*frac})
  }
 }

 // 6. Soft molten lava under-lighting on Ember Basalt Hollow (cooled obsidian stays dark)
 if(B.fluid&&B.fluid.type==='lava'){
  const F=B.fluid
  for(let i=8;i<F.N-8;i+=28){
   if(F.d[i]>3&&F.heat[i]>0.22){
    let lx=i*F.DX,ly=B.h[lx]-F.d[i]-4
    lights.push({x:lx,y:ly,rad:88*F.heat[i],col:'#ff7224',power:0.36*F.heat[i]})
   }
  }
 }

 // Reusable half-res SCREEN-SPACE lightmap (640x360 mapped edge-to-edge over 1280x720 viewport — ZERO bottom/top cutoff!)
 const nW=VW/2
 if(!_nightCvs||_nightCvs.width!==nW){
  _nightCvs=document.createElement('canvas')
  _nightCvs.width=nW;_nightCvs.height=360
  _nightCtx=_nightCvs.getContext('2d')
 }
 const nc=_nightCtx
 const _nW=(B&&B.W)||1920,panX=B.pan??_nW*0.5,panY=B.panY??480,zm=B.zoom||2/3
 const toSX=wx=>nW+(wx-panX)*zm
 const toSY=wy=>480+(wy-panY)*zm

 // Soft sky-preserving vertical exposure mask: gentle on upper night sky (stars/moon/aurora stay visible!),
 // deeper & darker across the battlefield, valleys, and subterranean roots!
 // the arena's night pictures are painted dark already, so they need far less shade
 const ambTop=B.arenaBg?'rgba(4,8,24,0.05)':[
  'rgba(4,9,24,0.16)','rgba(3,14,22,0.18)','rgba(12,7,22,0.16)','rgba(7,7,28,0.18)',
  'rgba(5,12,28,0.14)','rgba(4,12,24,0.16)','rgba(14,5,12,0.18)','rgba(8,4,26,0.16)'
 ][bIdx]||'rgba(4,9,24,0.16)'
 const ambHoriz=B.arenaBg?'rgba(4,8,24,0.20)':[
  'rgba(4,8,22,0.44)','rgba(3,13,20,0.46)','rgba(11,6,20,0.44)','rgba(6,6,26,0.46)',
  'rgba(5,11,26,0.38)','rgba(4,11,22,0.42)','rgba(14,5,12,0.46)','rgba(7,4,24,0.46)'
 ][bIdx]||'rgba(4,8,22,0.44)'
 const ambMid=B.arenaBg?'rgba(4,7,22,0.42)':[
  'rgba(3,6,18,0.74)','rgba(2,11,18,0.76)','rgba(9,5,18,0.74)','rgba(5,5,22,0.76)',
  'rgba(4,10,24,0.66)','rgba(3,10,20,0.70)','rgba(12,4,10,0.74)','rgba(6,3,20,0.76)'
 ][bIdx]||'rgba(3,6,18,0.74)'
 const ambBot=B.arenaBg?'rgba(3,5,16,0.58)':[
  'rgba(2,4,12,0.86)','rgba(1,7,12,0.88)','rgba(6,3,12,0.86)','rgba(3,3,16,0.88)',
  'rgba(3,7,18,0.78)','rgba(2,7,14,0.82)','rgba(9,2,7,0.86)','rgba(4,2,14,0.88)'
 ][bIdx]||'rgba(2,4,12,0.86)'

 // Pass 1: Build smooth darkness mask in screen space with soft sky mask + velvety cubic-falloff light carve-outs
 nc.save()
 nc.globalCompositeOperation='source-over'
 nc.clearRect(0,0,nW,360)
 let ag=nc.createLinearGradient(0,0,0,360)
 ag.addColorStop(0,ambTop);ag.addColorStop(0.30,ambHoriz);ag.addColorStop(0.58,ambMid);ag.addColorStop(1,ambBot)
 nc.fillStyle=ag
 nc.fillRect(0,0,nW,360)
 // v193: nights are darker. [sky, battlefield] of extra shade; the Highlands get the most, the arena's pictures are painted dark already
 const [dimSky,dimLand]=B.arenaBg?[.08,.16]:bIdx===4?[.34,.52]:[.24,.38]
 ag=nc.createLinearGradient(0,0,0,360);ag.addColorStop(0,`rgba(2,4,13,${dimSky})`);ag.addColorStop(.5,`rgba(2,4,13,${dimLand})`);ag.addColorStop(1,`rgba(2,4,13,${dimLand})`)
 nc.fillStyle=ag;nc.fillRect(0,0,nW,360)

 nc.globalCompositeOperation='destination-out'
 // Carve soft light windows for already-lit painted background objects (lanterns, mushrooms, runes, lava falls, crystals)
 if(B.nightBgLights&&B.nightBgLights.length){
  for(let bl of B.nightBgLights){
   let bx=bl.sx*0.5,by=bl.sy*0.5,br=Math.max(18,bl.rad*(bl.skyGlow?0.56:0.44))
   let pw=clamp(bl.power??0.45,0.08,bl.skyGlow?0.92:0.58)
   nc.globalAlpha=pw;nc.drawImage(bl.skyGlow?softInk('nightSky',[[0,'#000'],[.32,'rgba(0,0,0,.62)'],[.68,'rgba(0,0,0,.22)'],[1,'rgba(0,0,0,0)']]):softInk('nightBg',[[0,'#000'],[.32,'rgba(0,0,0,.46)'],[.68,'rgba(0,0,0,.12)'],[1,'rgba(0,0,0,0)']]),bx-br,by-br,br*2,br*2)
  }
 }
 // Subtle drifting nocturnal fireflies/wisps casting delicate moving pin-lights into the night
 if(S.fx){
  const wCol=(WORLD_BIOMES[bIdx]?.pCol&&WORLD_BIOMES[bIdx].pCol[0])||'#ffe88a'
  for(let wf=0;wf<3;wf++){
   let wx=((wf*593+t*(18+(wf%3)*7)+sin(t*1.3+wf)*42)%(_nW-100))+50
   let wy=floorAt(wx)-28-Math.abs(sin(t*1.1+wf*2.1))*58
   let wp=0.40+0.45*Math.abs(sin(t*2.6+wf*1.7))
   lights.push({x:wx,y:wy,rad:36,col:wCol,power:0.26*wp})
  }
 }
 // Velvety 6-stop cubic ease-out falloff for every dynamic battlefield light (soft, localized, zero harsh edges)
 for(let lt of lights){
  let sx=toSX(lt.x)*0.5,sy=toSY(lt.y)*0.5
  let lr=Math.max(20,lt.rad*zm*(lt.hero?0.68:0.62))
  if(sx+lr<0||sx-lr>nW||sy+lr<0||sy-lr>360)continue
  let pw=clamp(lt.power??0.68,0.08,0.92)
  nc.globalAlpha=pw;nc.drawImage(softInk('night',[[0,'#000'],[.16,'rgba(0,0,0,.74)'],[.36,'rgba(0,0,0,.42)'],[.58,'rgba(0,0,0,.17)'],[.8,'rgba(0,0,0,.04)'],[1,'rgba(0,0,0,0)']]),sx-lr,sy-lr,lr*2,lr*2)
 }
 nc.restore()

 // Composite full-viewport darkness mask edge-to-edge in screen space (covers entire 1280x720 battlefield!)
 ctx.save()
 ctx.setTransform(1,0,0,1,0,0)
 ctx.globalCompositeOperation='source-over'
 ctx.drawImage(_nightCvs,0,0,nW,360,0,0,VW,720)

 // Pass 2: Gentle volumetric colored bounce-light bloom + radiant lunar/current sheen above darkness
 if(S.fx){
  ctx.globalCompositeOperation='lighter'
  if(B.nightBgLights&&B.nightBgLights.length){
   for(let bl of B.nightBgLights){
    let r=Math.max(26,bl.rad*(bl.skyGlow?0.96:0.62))
    ctx.globalAlpha=clamp((bl.power??0.6)*(bl.skyGlow?0.22:0.20),0.06,0.24)
    light(bl.sx,bl.sy,r,bl.col||'#ffd87a')
    ctx.globalAlpha=clamp((bl.power??0.6)*(bl.skyGlow?0.14:0.12),0.04,0.15)
    light(bl.sx,bl.sy,r*0.32,'#fff4cc')
   }
  }
  for(let lt of lights){
   let sx=toSX(lt.x),sy=toSY(lt.y)
   let r=Math.max(22,lt.rad*zm*(lt.hero?0.78:0.68))
   if(sx+r<0||sx-r>VW||sy+r<0||sy-r>720)continue
   let pw=lt.hero?clamp((lt.power??0.72)*0.26,0.08,0.24):clamp((lt.power??0.58)*0.16,0.04,0.16)
   ctx.globalAlpha=pw
   light(sx,sy,r,lt.col||'#ffe4a4')
   if(lt.hero){
    ctx.globalAlpha=pw*0.34
    light(sx,sy,r*0.28,'#fff5d0')
   }
  }
 }
 ctx.restore()
}
function weather(t){
 if(!S.fx)return
 let bIdx=clamp(B.biomeIdx??world??0,0,7)
 let wLvl=B.weather||0
 let wind=B.wind||0
 const many=PHONE?.6:1 // a small screen is just as full with fewer drops

 // Subtle biome-tinted wind ribbons whenever wind is active
 if(wind){
  const windCols=['#dcffe8','#98ffc2','#ffe3a4','#b6e4ff','#e8f8ff','#b4fff8','#ffb27c','#dfc4ff']
  ctx.save();ctx.scale(VW/1280,1)
  ctx.strokeStyle=windCols[bIdx]||'#dfffff'
  ctx.lineWidth=1.45
  for(let j=0;j<12;j++){
   let x=((t*wind*7.5+j*215)%1490+1490)%1490-105,y=115+((j*97)%310)+9*sin(j+t*3)
   ctx.globalAlpha=0.22+0.18*sin(t*3.8+j)
   ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-wind*0.55,y-6,x-wind*1.12,y+4);const wa=ctx.globalAlpha;for(const [w,q] of [[5,.16],[3,.24],[1.2,.42]]){ctx.lineWidth=w;ctx.globalAlpha=wa*q;ctx.stroke()}
  }
  ctx.restore()
 }

 // Biome-specific weather scaling with B.weather (0=calm/ambient, 1=light, 2=heavy, 3=extreme storm)
 ctx.save();ctx.scale(VW/1280,1) // counted out for 1280, spread over the whole width
 if(bIdx===0){
  // Bramblewood: forest drizzle -> heavy rain -> twilight thunderstorm
  if(wLvl>=1){
   let cnt=Math.round((wLvl===1?42:wLvl===2?115:185)*many)
   if(wLvl>=2)rect(0,0,1280,720,wLvl===3?'rgba(16,28,26,0.24)':'rgba(18,32,28,0.14)')
   ctx.strokeStyle=wLvl===3?'rgba(204,244,228,0.58)':'rgba(208,242,224,0.42)'
   ctx.lineWidth=wLvl===3?1.5:1.15;ctx.beginPath()
   let sx=wind*0.22+10
   for(let i=0;i<cnt;i++){
    let x=((i*389+t*(wind*4.5+55))%1360+1360)%1360-40
    let y=((t*(520+wLvl*95)+i*211)%740)-10
    ctx.moveTo(x,y);ctx.lineTo(x-sx*0.42,y-14-wLvl*3)
   }
   ctx.stroke()
   if(wLvl===3&&t%5.3<0.12)rect(0,0,1280,720,'rgba(202,248,236,0.22)')
  }
 }else if(bIdx===1){
  // Sporefen Marshes: toxic acid rain (emerald & violet) + swampy miasma veil
  if(wLvl>=1){
   let cnt=Math.round((wLvl===1?48:wLvl===2?120:190)*many)
   rect(0,0,1280,720,wLvl>=2?'rgba(18,34,26,0.24)':'rgba(18,34,26,0.10)')
   let sx=wind*0.2+6
   for(let pass=0;pass<2;pass++){
    ctx.strokeStyle=pass===0?'rgba(124,255,146,0.54)':'rgba(186,118,255,0.44)'
    ctx.lineWidth=pass===0?1.45:1.15;ctx.beginPath()
    for(let i=pass;i<cnt;i+=2){
     let x=((i*353+t*(wind*3.8+32))%1360+1360)%1360-40
     let y=((t*(460+wLvl*85)+i*197)%740)-10
     ctx.moveTo(x,y);ctx.lineTo(x-sx*0.35,y-13-wLvl*2.5)
    }
    ctx.stroke()
   }
   if(wLvl===3&&t%4.8<0.13)rect(0,0,1280,720,'rgba(116,255,168,0.16)')
  }
 }else if(bIdx===2){
  // Ambersteppe Cliffs: blowing golden desert dust -> sweeping sandstorm
  let cnt=Math.round((wLvl===0?26:wLvl===1?58:wLvl===2?115:175)*many)
  if(wLvl>=2)rect(0,0,1280,720,wLvl===3?'rgba(126,76,26,0.24)':'rgba(126,82,32,0.12)')
  let dir=wind>=0?1:-1,spd=160+wLvl*130+Math.abs(wind)*6
  ctx.strokeStyle=wLvl>=2?'rgba(248,204,126,0.44)':'rgba(244,206,138,0.26)'
  ctx.lineWidth=wLvl===3?2.0:1.3;ctx.beginPath()
  for(let i=0;i<cnt;i++){
   let x=((i*277+t*spd*dir)%1420+1420)%1420-70
   let y=((i*139+t*(28+wLvl*18)+sin(t*2+i)*18)%720+720)%720
   let len=14+wLvl*12+(i%3)*8
   ctx.moveTo(x,y);ctx.lineTo(x-len*dir,y-3-wLvl)
  }
  ctx.stroke()
  // Drifting dust motes
  ctx.fillStyle='rgba(255,222,158,0.45)'
  for(let i=0;i<Math.min(55,cnt>>1);i++){
   let x=((i*191+t*(spd*0.65)*dir)%1320+1320)%1320-20
   let y=((i*113+sin(t*1.6+i)*24)%680+680)%680
   fxDisc(x,y,1.2+(i%3)*0.7)
  }
 }else if(bIdx===3){
  // Wildmint Ruins: arcane storm rain + crackling lightning tempest
  if(wLvl>=1){
   let cnt=Math.round((wLvl===1?48:wLvl===2?125:195)*many)
   if(wLvl>=2)rect(0,0,1280,720,wLvl===3?'rgba(20,18,48,0.28)':'rgba(22,22,50,0.14)')
   ctx.strokeStyle='rgba(168,224,255,0.56)';ctx.lineWidth=1.35;ctx.beginPath()
   let sx=wind*0.26+12
   for(let i=0;i<cnt;i++){
    let x=((i*373+t*(wind*5+60))%1360+1360)%1360-40
    let y=((t*(580+wLvl*105)+i*223)%740)-10
    ctx.moveTo(x,y);ctx.lineTo(x-sx*0.45,y-16-wLvl*3)
   }
   ctx.stroke()
   // Periodic distant arcane lightning bolt
   let period=wLvl===3?3.4:5.6
   if(wLvl>=2&&(t%period)<0.16){
    let bx=180+((Math.floor(t/period)*397)%920)
    rect(0,0,1280,720,'rgba(176,226,255,0.18)')
    ctx.strokeStyle='rgba(218,244,255,0.88)';ctx.lineWidth=2.6;ctx.beginPath()
    ctx.moveTo(bx,0);ctx.lineTo(bx-24,110);ctx.lineTo(bx+18,220);ctx.lineTo(bx-14,340);ctx.stroke()
   }
  }
 }else if(bIdx===4){
  // Frostbell Highlands: multi-layered drifting snowflakes -> driving blizzard
  let cnt=Math.round((wLvl===0?42:wLvl===1?78:wLvl===2?135:210)*many)
  if(wLvl>=2)rect(0,0,1280,720,wLvl===3?'rgba(210,236,255,0.18)':'rgba(210,236,255,0.08)')
  for(let i=0;i<cnt;i++){
   let layer=i%3
   let spY=(48+layer*34)*(1+wLvl*0.36)
   let driftX=wind*(1.8+layer*1.2)+(wLvl===3?85:18)
   let x=((i*293+t*driftX+sin(t*(1.4+layer*0.5)+i)*24)%1340+1340)%1340-30
   let y=((i*173+t*spY)%740)-10
   let r=layer===0?1.3:layer===1?2.3:3.5
   ctx.globalAlpha=(layer===2?0.52:0.78)*(wLvl===0?0.72:1)
   ctx.fillStyle=layer===2?'#dff4ff':'#ffffff'
   if(layer===2)fxFlake(x,y,r*1.6,ctx.fillStyle,i+t*(.5+i%4*.2));else fxDisc(x,y,r)
  }
 }else if(bIdx===5){
  // Coral Tide Isles: ocean spray mist -> tropical coastal monsoon rain
  if(wLvl>=1){
   let cnt=Math.round((wLvl===1?52:wLvl===2?130:200)*many)
   if(wLvl>=2)rect(0,0,1280,720,wLvl===3?'rgba(14,48,62,0.22)':'rgba(18,54,68,0.11)')
   ctx.strokeStyle='rgba(196,252,255,0.56)';ctx.lineWidth=1.35;ctx.beginPath()
   let sx=wind*0.24+14
   for(let i=0;i<cnt;i++){
    let x=((i*367+t*(wind*4.5+70))%1360+1360)%1360-40
    let y=((t*(560+wLvl*95)+i*209)%740)-10
    ctx.moveTo(x,y);ctx.lineTo(x-sx*0.42,y-15-wLvl*2.5)
   }
   ctx.stroke()
   if(wLvl===3&&t%4.9<0.13)rect(0,0,1280,720,'rgba(182,250,255,0.18)')
  }
 }else if(bIdx===6){
  // Ember Basalt Hollow: drifting volcanic ash & embers -> falling fire rain
  let ashCnt=Math.round((wLvl===0?34:wLvl===1?58:wLvl===2?95:140)*many)
  if(wLvl>=2)rect(0,0,1280,720,wLvl===3?'rgba(62,18,8,0.22)':'rgba(54,18,10,0.11)')
  for(let i=0;i<ashCnt;i++){
   let isEmber=(i%3)!==0
   let x=((i*257+t*(wind*2.5+28)+sin(t*2+i)*18)%1340+1340)%1340-30
   let y=isEmber?((740-((i*151+t*(45+wLvl*26))%760))):((i*167+t*(32+wLvl*16))%740)
   ctx.globalAlpha=isEmber?0.78:0.42
   ctx.fillStyle=isEmber?(i%2?'#ffaa38':'#ff5418'):'#6a5c5c'
   fxDisc(x,y,isEmber?1.8+(i%2)*0.9:1.5)
  }
  if(wLvl>=2){
   // Falling fire rain streaks!
   let fCnt=Math.round((wLvl===2?34:68)*many)
   ctx.globalCompositeOperation='lighter'
   ctx.lineCap='round'
   for(let k=0;k<2;k++){ // all streaks of one colour in one stroke
    ctx.strokeStyle=k?'rgba(255,182,58,0.78)':'rgba(255,82,24,0.72)';ctx.lineWidth=1.8+k*0.8;ctx.beginPath()
    for(let i=k;i<fCnt;i+=2){
     let x=((i*401+t*(wind*3+120))%1380+1380)%1380-50
     let y=((t*(440+wLvl*85)+i*239)%760)-20
     ctx.moveTo(x,y);ctx.lineTo(x-10-wind*0.18,y-18-wLvl*3)
    }
    ctx.stroke()
   }
  }
 }else if(bIdx===7){
  // Astral Crown: shimmering starlight motes -> celestial starfall / meteor rain
  let starCnt=Math.round((wLvl===0?24:wLvl===1?46:wLvl===2?76:115)*many)
  ctx.globalCompositeOperation='lighter'
  for(let i=0;i<starCnt;i++){
   let x=((i*311+t*(18+wind))%1320+1320)%1320-20
   let y=((i*181+t*(22+wLvl*18))%720)
   ctx.globalAlpha=0.35+0.45*Math.abs(sin(t*3.2+i*1.7))
   ctx.fillStyle=i%3===0?'#ffe89a':i%3===1?'#c996ff':'#8eeeff'
   fxGlint(x,y,(1.3+(i%3)*0.65)*2.8,ctx.fillStyle,i)
  }
  if(wLvl>=2){
   let mCnt=Math.round((wLvl===2?22:44)*many)
   ctx.lineCap='round'
   for(let k=0;k<2;k++){
    ctx.strokeStyle=k?'rgba(218,172,255,0.78)':'rgba(148,242,255,0.74)';ctx.lineWidth=1.7+k*0.7;ctx.beginPath()
    for(let i=k;i<mCnt;i+=2){let x=((i*419+t*240)%1440)-80,y=((t*(380+wLvl*70)+i*263)%780)-30;ctx.moveTo(x,y);ctx.lineTo(x-18,y-22)}
    ctx.stroke()
   }
  }
 }
 ctx.restore()
}
function solar(t,u){
 let z=B.elapsed,p=Math.min(1,z*3.7),f=Math.max(0,(z-1.11)*3.4)
 ctx.save();ctx.globalAlpha=Math.max(.01,1-f)
 rect(0,0,VW,596,'#150d34e8');ctx.translate((VW-1280)/2,0)
 ctx.save();ctx.translate(640,300)
 for(let j=0;j<62;j++){
 ctx.save();ctx.rotate(j*2.4+z*.4)
 let d=(j*51+z*420)%790
 rect(d,0,d*.45,2+j%4,j%2?'#ffb63893':'#ab89e25a')
 ctx.restore()
 }
 ctx.scale(p,p)
 light(0,0,423,'#ff9429fd')
 for(let i=0;i<3;i++){
 ctx.rotate(z*(i===1?-3:1));ctx.strokeStyle=['#ffe098','#ff7e29','#ffcf68'][i];ctx.lineWidth=4
 let r=166+i*39;fxRing(0,0,r)
 for(let j=0;j<16;j++){ctx.rotate(Math.PI/8);ctx.fillStyle='#ffee8a';ctx.beginPath();ctx.moveTo(r-12,0);ctx.lineTo(r,6);ctx.lineTo(r+15,0);ctx.lineTo(r,-6);ctx.fill()}
 }
 ctx.restore()
 ant(ctx,640-160*(1-p),465+12*sin(z*7),1.13*p,t,{...u.gear,kick:f})
 textAt('S U N B U R S T',640,525,48,'#ffdd67')
 if(z>1)light(640,286,Math.max(10,(z-1)*2700),'#fffedfff')
 ctx.restore()
}
