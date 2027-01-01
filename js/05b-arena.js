// Bramblebound 0.9 - The Arena: the courtyard, Waves (battle mode 8), Time Attack (battle mode 9), their prizes, and the arena market.
// Arena battles cost no energy, use your real gear and drop no monster loot. Everything it remembers is in S.arena.

// at/w: where the thing stands in the courtyard and how wide it is. art: [sheet, cell] of the painted props.
const ARENA_MODES=[
 {key:'waves',icon:'ui_mode_waves',name:'Waves',mode:8,at:308,w:186,art:['hall',7],say:'Strike the gong and hold out against wave after wave. Every tenth wave brings a boss, and after it night falls.'},
 {key:'time',icon:'ui_mode_time',name:'Time Attack',mode:9,at:482,w:146,art:['hall',6],say:'The same waves against the sand: 10 seconds a turn, shrinking to 5. Half again as many tokens and a luckier wheel.'},
 {key:'duel',icon:'ui_mode_duel',name:'Duel',at:640,w:150,art:['arena',3],say:'Meet a rival ant with gear as good as yours and win a piece of it.'},
 {key:'replica',icon:'ui_mode_replica',name:'Your Replica',at:800,w:146,art:['hall',5],say:'Fight yourself: the same gear, the same skills, the same strength.'},
 {key:'gauntlet',icon:'ui_mode_gauntlet',name:'Thornpath',mode:13,at:966,w:176,art:['hall',0],say:'Eight fights, a blind card before each, and a prize pot you can lose.'},
 {key:'training',icon:'ui_mode_training',name:'Training',mode:10,at:126,w:166,art:['training',0],say:'Straw dummies, free skills and any wind you like. Nothing is used up and nothing is counted.'}
]
const arState=()=>{const s=S.arena??={};s.best??={};const d=Q_DAY();if(s.day!==d){s.day=d;s.got={};s.buy={}}s.got??={};s.buy??={};return s}

/* ---------- Ground, props and light ---------- */
// The arena brings its own ground and scenery: ground 8 by day, 9 by night, 10 on the training field; props 8 and 9 of the biome sheets.
BIOME_LAND_ARTS.push(...['arena','arena-night','training'].map(n=>imageOf(`images/biomes/land-${n}.png?v=atlas172`)))
BIOME_PROP_ARTS.push(...['arena','training'].map(n=>imageOf(`images/biomes/props-${n}.png?v=atlas172`)))
BIOME_PROP_FX.push([
 {sc:1.15},{sc:1.35,sway:.02,glow:'#ffc861',gRad:.62,gPos:[.66,.38],emit:'firefly',eCol:'#ffe39a',hero:1},{sc:1.3,sway:.02},{sc:.95},{sc:1.15},{sc:1.05,glow:'#ff7a2c',gRad:.66,gPos:[.5,.36],emit:'spark',eCol:'#ffb04a',hero:1},{sc:1.1},{sc:1.1}
],[{sc:1.15},{sc:1.15},{sc:1.1,sway:.02},{sc:1.2},{sc:.95},{sc:1.05},{sc:.95},{sc:1.1,sway:.012}])
const ARENA_BG=imageOf('images/ui/arena/battle.jpg?v=atlas171'),ARENA_BG_NIGHT=imageOf('images/ui/arena/battle_night.jpg?v=atlas172'),TRAIN_BG=imageOf('images/ui/arena/training.jpg?v=atlas172')
const arenaBg=()=>B.training?TRAIN_BG:B.isNight?ARENA_BG_NIGHT:ARENA_BG
// the lanterns painted into the night picture
const ARENA_LIGHTS=[[.146,.126,96],[.19,.15,60],[.272,.27,64],[.404,.16,74],[.403,.30,78],[.473,.27,78],[.555,.21,60],[.609,.31,74],[.606,.115,60],[.678,.285,74],[.826,.19,60],[.876,.10,88]].map(([nx,ny,rad])=>({nx,ny,rad,col:'#ffc46a',pw:.62,flk:1}))
// Biome props standing on arena sand: warmed up by day, cooled down by night, so they belong to the place
const _arSheets={}
function arenaSheet(b){
 const im=BIOME_PROP_ARTS[b];if(b>7&&!B.isNight||!im?.complete||!im.naturalWidth)return im
 const key=b+(B.isNight?'n':'d');if(_arSheets[key])return _arSheets[key]
 const cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;cv.naturalWidth=cv.width;cv.complete=true
 const q=cv.getContext('2d');q.drawImage(im,0,0);q.globalCompositeOperation='source-atop'
 for(const [op,col] of B.isNight?[['multiply','#c3cbe8'],['soft-light','#2c3a6a55']]:[['soft-light','#ffcf8a66'],['overlay','#ffb35a1c']]){q.globalCompositeOperation=op;q.fillStyle=col;q.fillRect(0,0,cv.width,cv.height)}
 q.globalCompositeOperation='destination-in';q.drawImage(im,0,0)
 return _arSheets[key]=cv
}
// What stands where. Flags are drawn on their own; whatever a creature needs for its moves (honey pots, obelisks, braziers) is added.
function arenaLayout(){
 const W=worldW(),pool=[0,3,4,6,7,0].sort(()=>rand()-.5),l=[[1,.135],[pool[0],.25],[5,.375],[pool[1],.49],[pool[2],.60],[5,.71],[pool[3],.80],[1,.885]]
 B.propLayout=l.map(([n,f],j)=>({x:Math.round(W*(.045+f*.91)),w:[150,140,128,150,140,128,140,150][j],slot:100+n,b:8,j,uprooted:false}));B.propLayoutW=W
 arenaNeeds()
}
function arenaNeeds(){if(!B.propLayout)return;b3PlacePots(B.propLayout);r4PlaceProps(B.propLayout);r5PlaceProps(B.propLayout)}
// Two giant banners, one at each end. The cloth is drawn in thin strips that swing with the wind.
function drawArenaFlags(t){
 const im=arenaSheet(8);if(!im?.naturalWidth&&!im?.width)return
 const H=470,c=(im.naturalWidth||im.width)/4,k=H/c,wind=B.wind||0
 for(const x of [150,worldW()-150]){
  if(Math.abs(x-B.pan)*B.zoom>VW/2+300*B.zoom)continue // out of the picture
  const y=floorAt(x)+26,top=y-H*.98,sg=x<worldW()/2?1:-1
  ctx.save();ctx.translate(x,top);ctx.scale(sg,1)
  // the pole and the crossbeam stand still: one piece each. Only the cloth is cut into strips.
  const c0=Math.floor(c*.22/4)*4,c1=Math.min(c,Math.ceil(c*.735/4)*4);ctx.drawImage(im,2*c,0,c,c0+.6,-H/2,0,H,(c0+.6)*k);ctx.drawImage(im,2*c,c1,c,c-c1,-H/2,c1*k,H,(c-c1)*k)
  for(let i=c0;i<c1;i+=4){const v=i/c,cloth=clamp((v-.22)/.5,0,1)*(v<.735?1:0),sw=cloth*(Math.sin(t*2.1+v*7+x)*7+Math.sin(t*3.7+v*13)*3+wind*sg*.26*cloth);ctx.drawImage(im,2*c,i,c,4.6,-H/2+sw,i*k,H,4.6*k)}
  ctx.restore()
  if(B.isNight){light(x,top+H*.45,170,'#ff9a5a22');B.nightLights?.push({x,y:top+H*.45,rad:150,col:'#ffb070',power:.42})}
 }
}

/* ---------- Biomes and strength ---------- */
// A new biome joins by adding its stage table to the Monster Book. The last row of a table is its boss.
const ARENA_BIOMES=()=>BOOK_BIOMES()
const arBiomeOpen=b=>mapAllOpen()||S.clears>=b*13
const arTop=()=>{let b=0;while(b+1<ARENA_BIOMES().length&&arBiomeOpen(b+1))b++;return b}
const arFoes=b=>{const t=ARENA_BIOMES()[b],boss=t[t.length-1][0];return {boss,all:[...new Set(t.flat())].filter(n=>n!==boss)}}
// Every ten waves the crowd comes from the next biome, as far as you have opened the map
const runBiome=(b0,w)=>Math.min(Math.max(b0,arTop()),b0+Math.floor((w-1)/10))
// The strongest you have ever been. Foes in the arena are measured against it, so taking your armour off does not make them weaker.
function peakNote(){
 if(!S.born)return
 const p=bpNow();if(p>(S.peak?.p||0)){const n=[0,0,0,0,0];for(const id of S.eq)if(id>=0)n[item(id).rar]++;S.peak={p,st:stats(),lv:S.lv,gear:n}}
}
let arMode=0,arBiome=-1,arShow=false
const runOn=()=>mode===8||mode===9||mode===13
const runLabel=()=>mode===13?`Fight ${B.wave} of 8`:`Wave ${B.wave}`

/* ---------- A run ---------- */
// How many foes a wave has and how many stand on the field at once; the rest wait and step in when one falls.
const runCount=w=>w<3?1:w<6?2:w<15?3:w<25?4:5
const runCap=w=>w<20?3:4
const RUN_HP=[1,.68,.50,.45,.43,.42],RUN_ATK=[1,.58,.44,.41,.39,.38]
// Seconds to aim in Time Attack
const runSeconds=w=>w<=10?10:Math.max(5,20-w)
const isMile=w=>w===3||w>0&&w%5===0
function runWave(w){
 const {boss,all}=arFoes(B.run.biome),pick=()=>all[Math.floor(rand()*all.length)]
 if(w%10===0)return [{type:boss,boss:true},...seq(Math.min(3,w/10-1)).map(()=>({type:pick()}))]
 return seq(runCount(w)).map(()=>({type:pick()}))
}
function runFoe({type,boss},size,slot){
 const h=B.units[0],W=worldW(),left=h.x<W*.5,other=B.wave>7&&slot%2===1&&Math.min(h.x,W-h.x)>420 // later waves come from both sides
 const far=left!==other,x=far?W-150-slot*150:150+slot*150
 B.nextType=type
 const u=unit(B.run.id++,safeSpawnX(x,120,W-120),1,true,!!boss);B.nextType=null
 const n=Math.min(5,size),w=B.wave
 u.hp=u.max=Math.max(20,Math.round(u.max*(boss?.80:RUN_HP[n])));u.atk=Math.max(8,Math.round(u.atk*(boss?.78:RUN_ATK[n])))
 // measured against the strongest you have ever been: how many of your shots it takes, and how much of your health a hit costs
 const [atk,def,hp,,,cc,cd]=S.peak?.st||stats(),kin=MONSTER_STATS[type]||{hp:2.2,atk:1.8},shot=atk*1.22*(1+cc/100*Math.max(0,cd/100-1))
 u.hp=u.max=Math.max(u.max,Math.round(shot*(.72+.026*w)*(boss?4.5:kin.hp/2.2)))
 u.atk=Math.max(u.atk,Math.round(hp*(.028+.0012*w)*(100+2*def)/110*(boss?1.5:kin.atk/1.8)))
 Object.assign(u,{wither:0,frailty:0,frailtyPct:0,mindControl:0,regen:0,regenAmt:0,stoneDR:0,velBoost:0,boneWard:0,tallyStacks:0,tallyBonus:0,overclock:0,windstride:1,movedThisTurn:0,_arrive:1.9+slot*.3})
 u.at=(h.at||0)+12+slot*9;u.dir=h.x>=u.x?1:-1
 B.units.push(u);B.orderCache=null
 return u
}
// What announces a foe and what it leaves behind. Each biome sends its own: leaves, spores, honey sparks or runes.
const ARRIVE_FX=[['#9be86a','#e9ffc4','leaf'],['#4ef2d8','#d9b3ff','spore'],['#ffb842','#fff0b8','spark'],['#8fe6ff','#e6f7ff','rune'],['#a8e4ff','#ffffff','snow']]
function arriveDraw(u,t){
 const e=ENEMY_3STATE[u.type],fly=e?.flying,big=u.boss?1.65:1,b=ARENA_BIOMES().findIndex(r=>r.some(x=>x.includes(u.type))),[col,hot,kind]=ARRIVE_FX[Math.max(0,b)%ARRIVE_FX.length]
 const gy=floorAt(u.x)-4,[cx,cy]=unitCenter(u),oy=fly?cy:gy,TAU=Math.PI*2,R=92*big
 const piece=(x,y,s,a,rot,j)=>{ctx.globalAlpha=a;if(kind==='leaf'){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.fillStyle=j%3?col:'#ffd27a';ctx.beginPath();ctx.moveTo(-s*1.7,0);ctx.quadraticCurveTo(0,-s,s*1.7,0);ctx.quadraticCurveTo(0,s,-s*1.7,0);ctx.fill();ctx.restore()}else if(kind==='rune'){ctx.save();ctx.translate(x,y);ctx.fillStyle=j%2?hot:col;ctx.font=`bold ${Math.round(s*4.6)}px serif`;ctx.textAlign='center';ctx.fillText('ᚠᚱᛃᛉᛏᛖᛗᛞ'[j%8],0,s);ctx.restore()}else if(kind==='spark')fxGlint(x,y,s*2.1,j%2?hot:col,rot);else fxDot(x,y,s,s,j%2?hot:col)}
 ctx.save()
 if(u._arrive>0){
  // 1. the seal opens, a shaft of light falls, and everything around is drawn towards the spot
  const p=clamp((1.9-u._arrive)/.9,0,1),fall=u._arrive<1?1-u._arrive:0,a=Math.min(1,p*2.4)
  if(p<=0){ctx.restore();return}
  ctx.globalAlpha=a*(.35+.35*p);fxShaft(u.x,gy-1500,oy+(fly?70:0),R*(.35+.45*p),col)
  ctx.globalCompositeOperation='lighter'
  r4Circle(u.x,oy,R*(1.35-.35*p),R*(fly?.5:.26)*(1.35-.35*p),col,t*2.2,a);r4Circle(u.x,oy,R*.62*p,R*(fly?.24:.13)*p,hot,-t*3,a*.8)
  ctx.globalAlpha=a*.6;fxDot(u.x,oy,R*.9*p,R*.2*p,col)
  ctx.globalCompositeOperation='source-over'
  for(let j=0;j<22;j++){const q=(t*1.15+j/22)%1,an=j*2.4+q*7,r=R*1.9*(1-q)+12;piece(u.x+Math.cos(an)*r,oy-Math.abs(Math.sin(j*1.7))*150*big*(1-q)*(fly?.4:1)+Math.sin(an)*r*.26,2.4+j%3,a*Math.sin(q*Math.PI),an*1.4,j)}
  if(fall>0){ // the comet it comes down in
   const h=u._arrive*u._arrive*(fly?260:420),hx=u.x-(fly?h*u.dir:0),hy=cy-h
   ctx.globalCompositeOperation='lighter'
   for(let j=0;j<9;j++){const k=j/9;ctx.globalAlpha=(1-k)*.5*clamp(1.4-u._arrive*1.4,0,1);fxDot(hx-(fly?k*150*u.dir:Math.sin(t*9+j)*7),hy-k*190*(fly?.8:1),(52-k*36)*big,(52-k*36)*big,j%2?col:hot)}
  }
 }else{
  // 2. it has landed: the seal burns out, waves run over the ground, pillars of light and pieces rise
  const q=clamp((time-u._landAt)/1.5,0,1),a=1-q,out=1-Math.pow(1-q,3)
  ctx.globalCompositeOperation='lighter'
  ctx.globalAlpha=a*a*.85;fxDot(u.x,oy,R*1.5,R*(fly?1.1:.42),col)
  for(let k=0;k<3;k++){const s=clamp(q*1.7-k*.14,0,1);if(s>0&&s<1){ctx.globalAlpha=(1-s)*.95;ctx.strokeStyle=k%2?hot:col;ctx.lineWidth=(7-k*1.6)*(1-s)+1;fxRing(u.x,oy,R*(.4+2.5*s),R*(fly?.7:.24)*(.4+2.5*s))}}
  r4Circle(u.x,oy,R*(1+.25*out),R*(fly?.5:.26)*(1+.25*out),hot,t*1.2,a*.9)
  if(!fly&&q<.55)for(let k=-3;k<=3;k++){const h=(150-Math.abs(k)*26)*big*Math.sin(Math.min(1,q*2)*Math.PI*.9);ctx.globalAlpha=.55*(1-q/.55);const x=u.x+k*R*.36;fxBeam(x,oy+4,x+k*7,oy-h,5.5*big,k%2?hot:col)}
  ctx.globalCompositeOperation='source-over'
  for(let j=0;j<30;j++){const an=j*2.4,sp=(70+j%5*34)*big,x=u.x+Math.cos(an)*sp*out*1.5,y=oy-Math.abs(Math.sin(an*1.3))*sp*1.5*Math.sin(Math.min(1,q*1.25)*Math.PI*.75)-10*(j%3);piece(x,y,2.6+j%3,a*.95,an+q*8,j)}
 }
 ctx.restore()
}
// A foe arrives: it drops out of the stands (or swoops in), and lands in dust, light and flying sand. Called every frame while _arrive > 0.
function runArrive(u,dt){
 const was=u._arrive;u._arrive=Math.max(0,was-dt*2)
 if(was===Math.max(was,1.85)&&u._arrive<1.85)chime('telegraph')
 if(u._arrive>0||!S.fx&&was<=0)return
 u._landAt=time;B.shake=Math.max(B.shake,u.boss?18:8)
 const [cx,cy]=unitCenter(u),fly=ENEMY_3STATE[u.type]?.flying,col=ENEMY_3STATE[u.type]?.glowCol||'#ffd98a',big=u.boss?2:1
 B.fx.push({ring:(fly?90:120)*big,life:.5,max:.5,x:u.x,y:fly?cy:u.y-6,col,vx:0,vy:0});spawnSparks(cx,cy,col,18*big,300);burst(cx,cy,col,14*big)
 if(!fly){const sand=B.isNight?'rgba(120,116,128,0.5)':'rgba(214,176,112,0.55)';for(let i=0;i<9*big;i++)spawnSmoke(u.x+(rand()-.5)*70*big,u.y-6-rand()*14,(i%2?1:-1)*(40+rand()*90),-14-rand()*36,14+rand()*12,sand,.7+rand()*.4,2);spawnDebris(u.x,u.y,8*big,.9);B.shake=Math.max(B.shake,u.boss?15:5);chime('terrain')}
 if(B.isNight)light(cx,cy,140*big,col)
}
// Biome, night and scenery for the wave that is about to begin
function runScene(){
 const r=B.run,b=runBiome(r.from,B.wave),night=B.wave>10
 if(b!==r.biome||!B.propLayout){r.biome=b;stage=b*13+stage%13%8;world=b;B.biomeIdx=b;B.subIdx=stage%13;arenaLayout()}
 if(night!==B.isNight){B.isNight=night;B.landIdx=night?9:8;B.dirty=true;B.lo=0;B.hi=worldW();if(night)runBanner('Night falls',WORLD_BIOMES[b].name)}
}
function runSpawn(){
 const r=B.run,h=B.units[0]
 B.units=[h,...alliesOn(h)];B.index=0;h.at=0;clearStacks(h) // the hero opens every wave
 runScene()
 r.queue=runWave(B.wave);r.size=r.queue.length;r.slot=0
 runFill();arenaNeeds()
 runBanner(`Wave ${B.wave}`,B.wave===11?'Night falls':B.wave%10===0?species[arFoes(r.biome).boss][0]:B.wave>1&&B.wave%10===1&&r.biome!==r.last?'From '+WORLD_BIOMES[r.biome].name:r.size>1?r.size+' foes':'')
 r.last=r.biome
}
function runFill(){const r=B.run;while(r.queue.length&&B.units.filter(u=>u.team===1&&u.hp>0).length<runCap(B.wave))runFoe(r.queue.shift(),r.size,r.slot++)}
function runBanner(big,small){
 G.querySelector('.ar-banner')?.remove()
 const e=document.createElement('div');e.className='ar-banner';e.innerHTML=`<b>${big}</b>${small?`<span>${small}</span>`:''}`;G.append(e);setTimeout(()=>e.remove(),1900)
}
function arenaRun(m,b,sure){
 if(!arBiomeOpen(b)||!sure&&wornWarn(()=>arenaRun(m,b,true)))return
 arBiome=b;peakNote()
 start(m,b*13+Math.floor(rand()*8))
 B.run={biome:-1,last:b,from:b,key:m===9?'time':'waves',id:1,queue:[],cleared:0,won:{g:0,d:0,xp:0,a:0},loot:{}}
 B.arenaBg=true;B.landIdx=8;B.isNight=false;B.props=[];B.weather=rand()<.5?0:1
 for(let x=0;x<B.h.length;x++)B.h[x]=clamp(545+(B.h[x]-545)*.62,380,680) // raked sand: gentler hills
 B.initial=B.h.slice();B.h0=B.h.slice();B.dirty=true;B.lo=0;B.hi=worldW();B.units[0].x=Math.max(B.units[0].x,300);B.units[0].y=floorAt(B.units[0].x)
 runSpawn();B.wind=0;if(m===9)B.time=runSeconds(1)
 controls()
}
// Called wherever the game asks whether the battle is over
function runCheck(){
 if(B.run.path)return pathCheck()
 const h=B.units[0]
 if(h.hp<=0){runEnd();return true}
 for(const u of B.units)if(u.team===1&&u.hp<=0&&!u._booked){u._booked=true;bookKill(u.type)}
 const foes=B.units.some(u=>u.team===1&&u.hp>0)
 if(foes||B.run.queue.length){if(B.run.queue.length){runFill();arenaNeeds()}return false}
 const w=B.wave,r=B.run,mile=isMile(w)
 r.cleared=w
 const st=arState(),k=r.key+r.from;if(w>(st.best[k]||0))st.best[k]=w
 // health comes back a little after every wave; stamina only at a prize (half of it), and by the turn as always
 h.poison=0;h.scorch=false;heal(h,Math.round(h.max*(mile?.35:.12)))
 if(mile){h.sp=Math.min(h.sta,h.sp+h.sta*.5);B.h=B.initial.slice();B.scars=[];B.dirty=true;B.lo=0;B.hi=worldW()} // and the ground is raked
 const prize=mile?runPrize(w):null
 B.wave++;runSpawn();save()
 if(prize)runPrizeShow(w,prize)
 return false
}

/* ---------- Prizes ---------- */
// Full prizes once a day for each milestone of each mode; after that a third of the gold and EXP.
const RUN_TOKENS={3:2,5:3,10:5,15:7,20:9,25:12,30:15,35:18},BIOME_PAY=[1,1.15,1.3,1.5,1.7]
const runTokens=(w,b,time)=>Math.round((RUN_TOKENS[w]||18+(w-35)/5*2)*(BIOME_PAY[b]??1.5)*(time?1.5:1))
// What the arena's chests hold, prizes and shop alike: a little less than the Market's, and never anything Astral. From wave 35 on they are richer.
const AR_ODDS={oak:[78,22,0,0,0],silver:[0,82,16,2,0],star:[0,0,84,16,0],top:[0,0,60,40,0]}
const runTier=w=>w<10?{chest:'oak',n:1,wheel:0}:w<20?{chest:'silver',n:1,wheel:1}:w<30?{chest:'silver',n:2,wheel:2}:w<35?{chest:'star',n:1,wheel:3}:{chest:'star',n:1,wheel:3,odds:AR_ODDS.top}
function chestPiece(key,odds){const def=mkChestItem(mkPick(odds||AR_ODDS[key]));grantItem(def.id);questDid('chest');return def}
function runPrize(w){
 const r=B.run,st=arState(),got=st.got[r.key]??={},fresh=!got[w],k=1+.35*r.from,cut=fresh?1:.33,t=runTier(w)
 const p={fresh,g:goldPay((120+w*22)*k*cut),xp:Math.round((40+w*9)*k*cut*(r.key==='time'?1.5:ARENA_XP)),a:fresh?runTokens(w,r.from,r.key==='time'):0,chest:t.chest,gear:[],wheel:null}
 got[w]=1;S.g+=p.g;S.a+=p.a
 if(fresh){
  p.gear=seq(t.n).map(()=>chestPiece(t.chest,t.odds))
  if(t.wheel){const list=arenaWheel(t.wheel,r.key==='time'),i=mkPick(list.map(x=>x.w));list[i].give();p.wheel={list,i};questDid('spin')} // yours already, the turning only shows it
 }
 r.won.g+=p.g;r.won.xp+=p.xp;r.won.a+=p.a
 for(const d of p.gear)runLoot(d.id,1,d.name,d.tier)
 if(p.wheel){const x=p.wheel.list[p.wheel.i];if(x.icon==='ui_gold_coin')r.won.g+=x.v;else if(x.icon==='ui_gems')r.won.d+=x.v;else runLoot(x.icon,x.v,MAT_BY_ID[x.icon].name,1)}
 gainXp(p.xp);save()
 return p
}
// the same thing twice becomes one tile with a number
function runLoot(id,n,name,tier){const l=B.run.loot[id]??={n:0,name,tier};l.n+=n}
// tier 1 to 3. The luckier wheel of Time Attack holds a quarter more and its great prizes come more often.
function arenaWheel(tier,lucky=false){
 const k=lucky?1.25:1,g=n=>goldPay(n*k,50),n=x=>Math.max(1,Math.round(x*k)),j=tier-1
 const gold=(v,w,col,big)=>({icon:'ui_gold_coin',v,n:hbNum(v),name:hbNum(v)+' gold',w,col,big,give(){S.g+=v}})
 const gems=(v,w,col,big)=>({icon:'ui_gems',v,n:'×'+v,name:v+' gems',w,col,big,give(){S.d+=v}})
 const mat=(id,v,w,col,big)=>({icon:id,v,n:'×'+v,name:v+' '+MAT_BY_ID[id].name+(v>1?'s':''),w,col,big,give(){addMat(id,v)}})
 const lift=lucky?2:0,stone=stoneAt(),best=stone==='whetstone'||j===0?['ward_scroll',[1,2,2][j]]:stone==='sunstone'||j===1?['sunstone',j+1]:['astral_core',2]
 return [gold(g([400,700,1100][j]),25-lift*3,'#a63a33'),mat('whetstone',n([3,5,8][j]),18,'#1c6b66'),gold(g([2000,3500,5500][j]),4+lift,'#d59a35',1),gems(n([3,5,7][j]),16-lift,'#5b3a86'),
  gold(g([800,1400,2200][j]),14,'#2f5f9a'),gems(n([12,19,30][j]),4+lift,'#d59a35',1),mat('whetstone',n([6,10,14][j]),11,'#1c6b66'),mat(...best,8+lift,'#d59a35',1)]
}
const arWheel=(list,turn=0,hub='ui_arena_token')=>`<div class="mk-wheel ar-wheel"><span class="mk-glow"></span><div class="mk-disc" style="transform:rotate(${turn}deg)">${mkWheelArt(list)}</div><span class="mk-hub">${_fIco(hub,50)}</span><div class="mk-rim">${mkArt('wheel_rim')}${seq(24).map(i=>`<i style="--a:${i*15}deg;--i:${i}"></i>`).join('')}</div><span class="mk-pin">${mkArt('wheel_pointer')}</span></div>`
// Turns the disc under root until wedge i stands at the pin. The player asked for this turn, so it always turns, also with effects switched off.
function arTurn(root,i,n,done){
 const disc=root.querySelector('.mk-disc'),wheel=root.querySelector('.mk-wheel'),pin=root.querySelector('.mk-pin');if(!disc)return done()
 const wedge=360/n,to=360*6-i*wedge+(rand()-.5)*wedge*.6,T=4200,t0=performance.now();let peg=0,over=false
 wheel.classList.add('going')
 const end=()=>{if(over)return;over=true;clearInterval(tick);disc.style.transform=`rotate(${to}deg)`;wheel.classList.remove('going');done()}
 const tick=setInterval(()=>{
  const u=Math.min(1,(performance.now()-t0)/T),a=to*(1-Math.pow(1-u,3.4));if(!disc.isConnected)return end()
  disc.style.transform=`rotate(${a}deg)`;const k=Math.floor((a+wedge/2)/wedge)
  if(k!==peg){peg=k;chime('tick');pin.style.rotate='-17deg';setTimeout(()=>pin.style.rotate='',70)}
  if(u>=1)setTimeout(end,240)
 },16)
}

/* ---------- The prize stage ---------- */
const arSpr=(sheet,n,size)=>`<i class="ar-spr" style="width:${size}px;height:${size}px;background-image:url(images/biomes/props-${sheet}.png?v=atlas172);background-position:${n%4*100/3}% ${Math.floor(n/4)*100}%"></i>`
const arCoin=(ic,n,l)=>n?`<span class="ar-coin">${ic?_fIco(ic,46):'<em>EXP</em>'}<b data-count="${n}">0</b><small>${l}</small></span>`:''
const arPurse=w=>`<div class="ar-coins">${arCoin('ui_gold_coin',w.g,'gold')}${arCoin('ui_gems',w.d,'gems')}${arCoin('',w.xp,'')}${arCoin('ui_arena_token',w.a,'tokens')}</div>`
// the numbers run up from zero
function arRoll(root){for(const b of root.querySelectorAll('[data-count]')){const n=+b.dataset.count,t0=performance.now(),id=setInterval(()=>{const u=Math.min(1,(performance.now()-t0)/900);b.textContent=hbNum(Math.round(n*(1-Math.pow(1-u,3))));if(u>=1||!b.isConnected)clearInterval(id)},30)}}
const arTrail=w=>{const l=[3,5,10,15,20,25,30,35],past=w>35;return `<ol class="ar-trail">${(past?l.slice(1).concat(w):l).map(m=>`<li class="${m<w?'done':m===w?'now':''}"><i></i><b>${m}</b></li>`).join('')}</ol>`}
const arStage=(cls,title,sub,body,foot)=>`<section class="ar-fest forge ${cls} ${B?.isNight?'night':''}"><div class="ar-lights" aria-hidden="true"><i></i><i></i><i></i></div><header class="ar-cloth"><h1>${title}</h1>${sub?`<p>${sub}</p>`:''}</header>${body}<footer class="ar-acts">${foot}</footer></section>`
function runPrizeShow(w,p){
 G.querySelector('.ar-banner')?.remove()
 const mine=B,x=p.wheel&&p.wheel.list[p.wheel.i],t=runTier(w)
 const chests=p.gear.length?`<div class="ar-table"><div class="ar-chests n${p.gear.length}">${p.gear.map((d,i)=>`<article style="--t:${colors[d.tier]};--i:${i}"><div class="ar-rise">${fgArt(d.id,128)}</div>${mkChest(t.chest)}<div class="ar-tag"><b>${d.name}</b><small>${ITEM_TIERS[d.tier].name}</small></div></article>`).join('')}</div>${mkArt('plank')}</div>`:`<p class="ar-note">Today’s chest and wheel here are already yours. Gold and EXP always pay.</p>`
 M.innerHTML=arStage(p.wheel?'spin':'',`Wave ${w} beaten`,'',`<div class="ar-left">${chests}${arPurse(p)}</div>${p.wheel?`<div class="ar-right">${arWheel(p.wheel.list)}<button class="fg-btn ember big ar-pull">Turn the wheel</button><p class="ar-got"></p></div>`:''}${arTrail(w)}`,`<button class="fg-btn ${p.wheel?'plain':'ember'} big ar-on">On to wave ${w+1}</button><button class="fg-btn plain big ar-stop">Stop here</button>`)
 chime('win')
 const box=M.firstElementChild,pull=box.querySelector('.ar-pull')
 arRoll(box);setTimeout(()=>{
  if(!box.isConnected)return
  if(!p.gear.length)return box.classList.add('opened')
  const top=[...p.gear].sort((a,b)=>b.tier-a.tier)[0];box.classList.add('opened')
  mkPrize({chest:t.chest,pic:fgArt(top.id,220),name:top.name,line:arKind(top),col:colors[top.tier],big:top.tier>=2,others:p.gear.length>1?p.gear.map(d=>`<span style="--t:${colors[d.tier]}" title="${d.name}">${_fIco(d.id,58)}</span>`).join(''):'',acts:[['Take it','brass',()=>{}]]})
 },700)
 if(pull)pull.onclick=()=>{pull.disabled=true;arTurn(box,p.wheel.i,p.wheel.list.length,()=>{if(!box.isConnected)return;chime('loot');pull.remove();box.querySelector('.ar-got').innerHTML=`${_fIco(x.icon,44)}<b>${x.name}</b>`;box.querySelector('.ar-on').className='fg-btn ember big ar-on';mkPrize({pic:_fIco(x.icon,190),name:x.name,line:x.big?'A great prize!':'It is yours',col:x.big?'#ffd766':'#ffe9b8',big:x.big})})}
 box.querySelector('.ar-on').onclick=()=>{if(B!==mine)return;M.innerHTML='';if(x&&pull?.isConnected)toast('The wheel gave you '+x.name);keys={};controls();runBanner('Wave '+B.wave,B.wave===11?'Night falls':(B.run.size>1?B.run.size+' foes':''))}
 box.querySelector('.ar-stop').onclick=()=>{if(B===mine)runEnd()}
}
function runEnd(){
 if(!B?.run||B.state==='end')return
 const r=B.run,h=B.units[0];document.body.classList.remove('ult-cinema')
 B.state='end';B.champ=h;B.finishAt=time;endTrial();$('toast').textContent='';G.querySelector('.ar-banner')?.remove()
 missions();if(B.dealt>0)questDid('damage',Math.round(B.dealt))
 if(r.cleared>=5){S.daily++;S.weekly++;questDid('win')}
 finalizeBattleDurability();save();sound(r.cleared>=5?380:260,.85,r.cleared>=5?1350:90,.09)
 const best=arState().best[r.key+r.from]||0,next=[3,...seq(60).map(i=>5+i*5)].find(w=>w>r.cleared),loot=Object.entries(r.loot).sort((a,b)=>b[1].tier-a[1].tier)
 const won=r.cleared>0
 arFinish({win:won,title:won?`${r.cleared} wave${r.cleared>1?'s':''} beaten`:'Beaten in the first wave',sub:won&&r.cleared>=best?'A new best!':`Your best is wave ${best}`,look:appearance(),
  stats:[[runIcon(),'Fallen in wave',r.cleared+1],['ui_arena','Damage dealt',Math.round(B.dealt||0)],['ui_quests','Shots that hit',B.fired?Math.min(100,Math.round(B.hits/B.fired*100))+'%':'0%'],['ui_energy','Turns fought',B.turn]],
  purse:r.won,loot:loot.map(([id,l])=>({id,...l})),note:`The next prize waits at wave ${next}.`,trail:arTrail(r.cleared)})
}
const runIcon=()=>mode===9?'ui_mode_time':'ui_mode_waves'
const arKind=d=>`${ITEM_TIERS[d.tier].name} ${d.slot?slots()[d.slot].replace(/ I+$/,'').toLowerCase():'weapon'}`

/* ---------- The end of a fight ---------- */
// One stage for every arena fight: how it went on the left, the hero in the light in the middle, the spoils on the right.
// o = {win, title, sub, look, stats:[[icon,label,value]], purse:{g,d,xp,a}, coins:[[icon,n,label]], loot:[{id,name,tier,n,note}], note, trail, wheel:{list,i}, done}
function arFinish(o){
 const p=o.purse||{},coins=[['ui_gold_coin',p.g,'Gold'],['ui_arena_token',p.a,'Tokens'],['ui_gems',p.d,'Gems'],['',p.xp,'EXP'],...(o.coins||[])].filter(c=>c[1]>0),loot=o.loot||[],x=o.wheel&&o.wheel.list[o.wheel.i]
 const spoils=`<div class="fin-coins n${coins.length}">${coins.map(([ic,n,l],i)=>`<span style="--i:${i}">${ic?_fIco(ic,52):'<em>EXP</em>'}<b data-count="${n}">0</b><small>${l==='EXP'?'Experience':l}</small></span>`).join('')||'<p class="ar-note">Nothing this time.</p>'}</div>${loot.length?`<div class="fin-loot ${loot.length>3?'many':''}">${loot.map((l,i)=>`<span class="${l.lost?'gone':''}" title="${l.name}" style="--t:${colors[l.tier]};--i:${i}">${_fIco(l.id,loot.length>3?46:62)}${l.n>1?`<b>×${hbNum(l.n)}</b>`:''}<small>${l.name}</small>${l.note?`<em>${l.note}</em>`:''}</span>`).join('')}</div>`:''}${o.note?`<p class="ar-note">${o.note}</p>`:''}`
 ui.innerHTML=''
 M.innerHTML=`<section class="ar-fest forge fin ${o.win?'won':'lost'} ${o.wheel?'wheel':''} ${B?.isNight?'night':''}"><canvas class="fin-fx" width="1280" height="720" aria-hidden="true"></canvas>
  <header class="ar-cloth"><h1>${o.title}</h1>${o.sub?`<p>${o.sub}</p>`:''}</header>
  <aside class="fin-card l"><h2>${o.wheel?'Your spoils':'The fight'}</h2>${o.wheel?spoils:`<ul>${o.stats.map(([ic,l,v],i)=>`<li style="--i:${i}">${_fIco(ic,44)}<small>${l}</small><b ${typeof v==='number'?`data-count="${v}"`:''}>${v}</b></li>`).join('')}</ul>`}</aside>
  <div class="fin-hero"><canvas id="arHero" width="520" height="540"></canvas></div>
  ${o.wheel?`<div class="ar-right">${arWheel(o.wheel.list)}<button class="fg-btn ember big ar-pull">Turn the wheel</button><p class="ar-got"></p></div>`:`<aside class="fin-card r"><h2>Your spoils</h2>${spoils}</aside>`}
  ${o.trail||''}<footer class="ar-acts">${hbBtn('Back to the arena',o.done||'arena()',(o.wheel?'plain':'ember')+' big')}</footer></section>`
 const box=M.firstElementChild,pull=box.querySelector('.ar-pull');arRoll(box)
 if(pull)pull.onclick=()=>{pull.disabled=true;arTurn(box,o.wheel.i,o.wheel.list.length,()=>{if(!box.isConnected)return;chime('loot');pull.remove();box.querySelector('.ar-acts .fg-btn').className='fg-btn ember big';box.querySelector('.ar-got').innerHTML=`${_fIco(x.icon,44)}<b>${x.name}</b>`;mkPrize({pic:_fIco(x.icon,190),name:x.name,line:x.big?'A great prize!':'It is yours',col:x.big?'#ffd766':'#ffe9b8',big:x.big})})}
 rivalPose(box.querySelector('#arHero'),o.look,{jump:o.win,x:260,y:488,k:1.36})
 finFx(box.querySelector('.fin-fx'),o.win,o.wheel?566:640)
}
// Light, laurels of sparks, fireworks and confetti behind (and in front of) the hero; embers and falling ash after a defeat
function finFx(cv,win,X=640){
 const c=cv.getContext('2d'),Y=360,TAU=Math.PI*2,cols=['#ffd45e','#ff7a4a','#7fd8ff','#a8f08a','#ff9ad0','#fff2c4'],P=[],t0=performance.now();let last=t0,next=.25,burst=0
 const dot=(x,y,r,col,a)=>{c.globalAlpha=a;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.3,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
 const fire=(x,y,col,n)=>{for(let i=0;i<n;i++){const a=i/n*TAU+Math.random()*.2,s=120+Math.random()*170;P.push({k:'s',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:1.1+Math.random()*.5,m:1.6,col:Math.random()<.3?'#ffffff':col})}}
 const draw=now=>{
  if(!cv.isConnected)return
  const dt=Math.min(.05,(now-last)/1000),t=(now-t0)/1000,on=clamp(t/.6,0,1);last=now;c.clearRect(0,0,1280,720)
  c.globalCompositeOperation='lighter'
  if(win){
   for(let k=0;k<16;k++){const a=k/16*TAU+t*.11,w=.075+.03*Math.sin(t*.9+k*2);c.globalAlpha=on*(.10+.05*Math.sin(t*1.3+k));const g=c.createRadialGradient(X,Y,40,X,Y,560);g.addColorStop(0,k%2?'#ffd777':'#fff0be');g.addColorStop(1,'#ffb84000');c.fillStyle=g;c.beginPath();c.moveTo(X,Y);c.arc(X,Y,560,a-w,a+w);c.fill()}
   dot(X,Y+10,330,'#ffbf52',.42*on);dot(X,Y-20,190,'#fff0b8',.22*on)
   // the ground under the hero: a pool of light with rings running out of it
   for(let k=0;k<3;k++){const q=(t*.42+k/3)%1;c.globalAlpha=on*(1-q)*.75;c.strokeStyle=k%2?'#fff0ba':'#ffc14d';c.lineWidth=3.5*(1-q)+.6;c.beginPath();c.ellipse(X,540,70+q*170,16+q*36,0,0,TAU);c.stroke()}
   c.save();c.translate(X,540);c.scale(1,.24);dot(0,0,215,'#ffc04a',.85*on);c.restore()
   for(let k=0;k<26;k++){const side=k%2?1:-1,u=Math.floor(k/2)/13,a=Math.PI/2-side*(.35+u*2.35),r=226+Math.sin(t*2+k)*4;dot(X+Math.cos(a)*r,Y+16+Math.sin(a)*r,9+3*Math.sin(t*4+k*1.7),k%3?'#ffd45e':'#a8f08a',on*(.55+.35*Math.sin(t*3+k)))}
   if(t>next&&burst<40){next=t+(burst<5?.32:1.7);burst++;const l=Math.random()<.5;fire(l?110+Math.random()*250:900+Math.random()*250,120+Math.random()*170,cols[Math.floor(Math.random()*5)],34)}
   if(P.length<230&&Math.random()<(t<2.6?.95:.28))P.push({k:'c',x:Math.random()*1280,y:-12,vx:(Math.random()-.5)*46,vy:70+Math.random()*80,l:8,m:8,col:cols[Math.floor(Math.random()*6)],r:Math.random()*6,s:5+Math.random()*5})
  }else{
   dot(X,Y+30,300,'#5a7ab8',.26*on);c.save();c.translate(X,540);c.scale(1,.22);dot(0,0,190,'#7d98cc',.5*on);c.restore()
   if(P.length<70&&Math.random()<.35)P.push({k:'e',x:Math.random()*1280,y:730,vx:(Math.random()-.5)*20,vy:-24-Math.random()*40,l:7,m:7,col:Math.random()<.5?'#ff8a3c':'#8fb0e8',s:3+Math.random()*4})
  }
  for(let i=P.length-1;i>=0;i--){const p=P[i];p.l-=dt;if(p.l<=0||p.y>740){P.splice(i,1);continue}
   p.x+=p.vx*dt;p.y+=p.vy*dt;const a=clamp(p.l/p.m*1.5,0,1)
   if(p.k==='s'){p.vx*=1-1.5*dt;p.vy=p.vy*(1-1.5*dt)+95*dt;c.globalCompositeOperation='lighter';c.globalAlpha=a;c.strokeStyle=p.col;c.lineWidth=2.2;c.lineCap='round';c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.07,p.y-p.vy*.07);c.stroke()}
   else if(p.k==='c'){c.globalCompositeOperation='source-over';c.globalAlpha=Math.min(1,a);c.save();c.translate(p.x+Math.sin(t*2+p.r)*14,p.y);c.rotate(p.r+t*2.4);c.scale(1,Math.cos(t*5+p.r*3));c.fillStyle=p.col;c.fillRect(-p.s/2,-p.s*.32,p.s,p.s*.64);c.restore()}
   else dot(p.x+Math.sin(t+p.y*.02)*12,p.y,p.s*2,p.col,a*.6)
  }
  c.globalAlpha=1;requestAnimationFrame(draw)
 }
 if(fgMotion())requestAnimationFrame(draw)
}

/* ---------- The courtyard ---------- */

function arena(sel){
 G.querySelector('.path-badge')?.remove();trainRestore();duoOff();B=null;ui.innerHTML='';page='arena';keys={};G.className='';play6(false);peakNote()
 if(sel!==undefined){arMode=sel;arShow=true}
 if(arBiome<0||!arBiomeOpen(arBiome))arBiome=arTop()
 const m=ARENA_MODES[arMode]

 const thing=(x,w,art,label,fn,cls='',extra='')=>`<button class="plain ar-thing ${cls}" style="left:${x-w/2}px;width:${w}px" onclick="${fn}"><span class="ar-spot" aria-hidden="true"></span>${extra}${arSpr(...art,w)}<b>${label}</b></button>`
 show8(`<section class="ar-yard forge ${arShow?'busy':''}"><div class="ar-sky"></div><div class="ar-sun" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="ar-floor"></div><div class="ar-air" aria-hidden="true">${seq(22).map(i=>`<i style="left:${(i*173+60)%1240}px;top:${90+(i*97)%520}px;--i:${i}"></i>`).join('')}</div>
  <span class="ar-ban l">${arSpr('hall',2,210)}</span><span class="ar-ban r">${arSpr('hall',2,210)}</span>
  <header class="ar-head"><div><h1>The Arena</h1><small>Fights here cost no energy</small></div><div class="fg-purse">${wallet()}<button class="fg-x" onclick="home()" aria-label="Close">×</button></div></header>
  ${ARENA_MODES.map((a,i)=>thing(a.at,a.w,a.art,a.name,`arPick(${i})`,`${i===arMode&&arShow?'on':''} ${a.mode?'':'soon'} ${a.key}`,a.key==='replica'?`<span class="ar-shard">${_fIco('ui_mirror_shard',54)}</span>`:'')).join('')}
  ${thing(1142,172,['hall',3],'Market','arShop()','market')}
  ${arShow?arPanel(m):`<p class="ar-hint"><span>Choose where to go</span></p>`}
  <footer class="ar-foot"><button class="plain ar-bench" onclick="duoOpen()">${arSpr('hall',4,86)}<span>Two players,<br>one screen</span></button>${netShown()?`<button class="plain ar-bench" onclick="netOpen()">${arSpr('arena',3,86)}<span>Friend match,<br>online</span></button>`:''}<button class="plain ar-bench" onclick="arBoard()">${arSpr('hall',1,86)}<span>Your<br>records</span></button></footer></section>`)
}
function arPick(i){chime('page');arBoardOpen=false;arena(i)}
let arBoardOpen=false
function arBoard(){arBoardOpen=true;arShow=true;chime('page');arena()}
function arPanel(m){
 const st=arState(),shut='<button class="fg-x" onclick="arShow=false;arBoardOpen=false;arena()" aria-label="Close">×</button>'
 if(arBoardOpen)return `<aside class="ar-scroll recs">${shut}<h2>Your records</h2><table><tr><th></th>${ARENA_BIOMES().map((_,b)=>`<th>${WORLD_BIOMES[b].name}</th>`).join('')}</tr>${ARENA_MODES.filter(a=>a.mode===8||a.mode===9).map(a=>`<tr><th>${_fIco(a.icon,34)}${a.name}</th>${ARENA_BIOMES().map((_,b)=>`<td>${st.best[a.key+b]?'Wave '+st.best[a.key+b]:'–'}</td>`).join('')}</tr>`).join('')}</table></aside>`
 const art=`<div class="ar-pic" style="background-image:url(images/ui/arena/mode_${m.key}.jpg?v=atlas171)"></div>`
 if(!m.mode)return `<aside class="ar-scroll">${shut}${art}<div class="ar-text"><h2>${m.name}</h2><p>${m.say}</p><p class="ar-soon">The gates open in a coming update.</p></div></aside>`
 if(m.mode===11||m.mode===12)return duelPanel(m,shut)
 if(m.mode===13)return pathPanel(m,shut)
 if(m.mode===10)return `<aside class="ar-scroll">${shut}${art}<div class="ar-text"><h2>${m.name}</h2><p>${m.say}</p>${hbBtn('Start training','trainStart()','ember big')}</div></aside>`
 const got=st.got[m.key]||{},best=st.best[m.key+arBiome]||0,top=arTop()
 return `<aside class="ar-scroll wide">${shut}${art}<div class="ar-text"><h2>${m.name}</h2><p>${m.say}</p>
   <div class="ar-climb">${ARENA_BIOMES().map((_,b)=>{const o=arBiomeOpen(b);return `<button class="plain ${b===arBiome?'on':b>arBiome&&b<=top?'next':''}" style="--ac:${WORLD_BIOMES[b].accent}" ${o?`onclick="arBiome=${b};chime('page');arena()"`:'disabled'} title="${o?'Start here: tokens ×'+BIOME_PAY[b]:`Clear stage ${b*13} first`}"><i>${o?b>=arBiome?`${(b-arBiome)*10+1}+`:'':SK_LOCK}</i>${WORLD_BIOMES[b].name}</button>`}).join('')}</div>
   <p class="ar-fair">Every ten waves the crowd comes from the next biome. All foes match your best power, <b>${hbNum(S.peak?.p||bpNow())}</b>.</p></div>
  <div class="ar-go"><ol class="ar-prizes">${[3,5,10,15,20,25,30,35].map(w=>{const t=runTier(w);return `<li class="${got[w]?'got':''} ${w>=35?'top':''}" title="${got[w]?'Won today':`${t.n>1?t.n+' ':''}${t.chest[0].toUpperCase()+t.chest.slice(1)} chest${t.n>1?'s':''}${w>=35?', Epic or Legendary':''}${t.wheel?', lucky wheel':''}`}"><b>${w}</b>${mkArt('chest_'+t.chest+'_closed')}<em>${_fIco('ui_arena_token',16)}${runTokens(w,arBiome,m.key==='time')}</em></li>`}).join('')}</ol>
   <p>${best?`Your best from here: <b>wave ${best}</b>`:'You have not fought from here yet'}<small>Full prizes once a day</small></p>${hbBtn('Fight',`arenaRun(${m.mode},${arBiome})`,'ember big')}</div></aside>`
}

/* ---------- The arena market ---------- */
// The keeper is one painting on a skeleton: he breathes, shifts his weight, blinks, follows your pointer with his head and nods when you buy.
RIGS.keeper={legs:[],arms:[
 {poly:[.67,-.01,.76,-.01,.775,.2,.765,.335,.63,.35,.5,.325,.43,.27,.3,.243,.32,.15,.5,.09,.6,.09,.64,.05],cut:[.67,-.01,.76,-.01,.775,.2,.75,.285,.6,.29,.5,.28,.43,.255,.3,.243,.32,.15,.5,.09,.6,.09,.64,.05],at:[.585,.325]},
 {poly:[.79,.44,.93,.44,1.01,.53,1.01,.74,.88,.73,.84,.62,.79,.53],at:[.855,.47]}]}
const arKeepImg=imageOf('images/ui/arena/keeper.png?v=atlas171');let arNod=-9,arPtr=0
addEventListener('pointermove',e=>{const k=document.querySelector('.ar-keeper');if(k){const r=k.getBoundingClientRect();arPtr=clamp((e.clientX-r.left-r.width/2)/700,-1,1)}})
const arKeeper=()=>{setTimeout(arKeepGo);return `<span class="ar-keeper"><canvas width="488" height="900"></canvas><i class="ar-toss" aria-hidden="true">${_fIco('ui_arena_token',40)}</i></span>`}
function arKeepGo(){
 const cv=document.querySelector('.ar-keeper canvas');if(!cv||cv._on)return;cv._on=true
 const c=cv.getContext('2d'),W=488,H=900,hip=556
 const draw=()=>{
  if(!cv.isConnected)return
  requestAnimationFrame(draw);if(!arKeepImg.complete||!arKeepImg.naturalWidth)return
  const P=rigCut('keeper',arKeepImg),t=fgMotion()?performance.now()/1000:0,br=Math.sin(t*1.75),lean=Math.sin(t*.62)*.011,nod=clamp(1-(t-arNod)/1.1,0,1),bob=nod?Math.sin((1-nod)*Math.PI*3)*nod*.1:0
  cv._look=(cv._look||0)+(arPtr-(cv._look||0))*.06
  const put=p=>c.drawImage(p.cv,p.x*W,p.y*H,p.w*W,p.h*H),part=(a,r)=>{c.save();c.translate(a.at[0]*W,a.at[1]*H);c.rotate(r);c.translate(-a.at[0]*W,-a.at[1]*H);put(a);c.restore()}
  c.clearRect(0,0,W,H);const k=P.body.height/H
  c.drawImage(P.body,0,(hip-1)*k,P.body.width,P.body.height-(hip-1)*k,0,hip-1,W,H-hip+1)
  // everything above the belt breathes and leans
  c.save();c.translate(W/2,hip);c.transform(1+.004*br,0,-lean,1+.0105*br,0,0);c.translate(-W/2,-hip)
  c.save();c.beginPath();c.rect(-20,-20,W+40,hip+20);c.clip();c.drawImage(P.body,0,0,W,H);c.restore()
  part(P.arms[1],Math.sin(t*.9+1)*.026+lean+nod*.05)
  const h=P.arms[0],q=t%4.3,shut=Math.max(0,1-Math.abs(q-.1)/.1,t%11<.5?1-Math.abs(t%11-.36)/.1:0)
  c.save();c.translate(h.at[0]*W,h.at[1]*H);c.rotate(Math.sin(t*.8)*.02+(cv._look||0)*.055+bob);c.translate(-h.at[0]*W+(cv._look||0)*3,-h.at[1]*H+br*1.2);put(h)
  if(shut>0)for(const [x,y,rx,ry] of [[262,217,18,13],[352,217,10.5,13]]){c.save();c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.clip();const g=c.createLinearGradient(0,y-ry,0,y+ry);g.addColorStop(0,'#5d2f27');g.addColorStop(1,'#8a5143');c.fillStyle=g;c.fillRect(x-rx,y-ry,rx*2,ry*2*shut);c.fillStyle='#2a110d';c.fillRect(x-rx,y-ry+ry*2*shut-2.4,rx*2,2.4);c.restore()}
  c.restore();c.restore()
 }
 draw()
}
// The daily stock, chests and turns come back at midnight (the same moment everywhere in the game)
const arReset=()=>(Q_DAY()+1)*864e5-Date.now()
const arHms=ms=>{const s=Math.max(0,Math.ceil(ms/1000)),z=n=>String(n).padStart(2,'0');return `${z(Math.floor(s/3600))}:${z(Math.floor(s/60)%60)}:${z(s%60)}`}
const arClock=say=>`<span class="ar-clock">${say} <b data-reset>${arHms(arReset())}</b></span>`
let arDay=0
setInterval(()=>{
 for(const e of M.querySelectorAll('[data-reset]'))e.textContent=arHms(arReset())
 for(const e of M.querySelectorAll('[data-rival]')){const w=rivalWait();e.textContent=arHms(w);if(!w&&page==='arena')arena()}
 if(page==='arshop'&&!arBusy&&!mkBusy&&arDay&&arDay!==Q_DAY())arDraw()
},1000)
const AR_TABS=[['Weapons','wpn_x3_twin'],['Armor','set_x4_colossus_s2'],['Trinkets','rng_a3_victory'],['Treasures','ui_chrysalis_crest'],['Chests','ui_chest'],['Lucky wheel','ui_arena_token']]
const arMat=(id,n,tok,day,say)=>({key:id,icon:id,name:(n>1?n+' ':'')+MAT_BY_ID[id].name+(n>1?'s':''),say:say||MAT_BY_ID[id].desc,tok,day,have:()=>getMat(id),give(){addMat(id,n)}})
const arCons=(id,tok,day)=>({key:id,icon:id,name:CONS_BY_ID[id].name,say:CONS_BY_ID[id].desc,tok,day,have:()=>getCons(id),give(){addCons(id,1)}})
// tok = tokens, day = how many a day
const AR_GOODS=()=>arGoods??=[
 {key:'crest',icon:'ui_chrysalis_crest',name:'Chrysalis Crest',say:'Be born again as another class.',tok:250,day:1,have:()=>S.crests||0,give(){S.crests=(S.crests||0)+1}},
 {key:'print',icon:'bp_mystery',name:'Unknown Blueprint',say:'Teaches you a recipe you do not know yet.',tok:90,day:1,give(){const id=rollBlueprintDrop(Math.min(4,1+Math.floor(S.clears/25)));if(!id){S.a+=90;return 'You know every blueprint for now. Your tokens came back'}unlockBlueprint(id,true);return 'Blueprint: '+(ITEM_BY_ID[id]||ARROW_BY_ID[id]).name}},
 arMat('belt_pouch_clasp',1,120,1),arMat('ward_scroll',1,25,3),arMat('sunstone',2,30,2),arMat('astral_core',1,40,2),arMat('boss_shard',2,40,2),
 arMat(TOTEM_DROP_POOL[Q_DAY()%TOTEM_DROP_POOL.length],1,60,1),arCons('cons_heal_x',20,3),arCons('cons_phoenix',30,2),arCons('cons_energy',15,2),
 {key:'gems',icon:'ui_gems',name:'12 gems',say:'A small purse of gems.',tok:45,day:2,have:()=>S.d,give(){S.d+=12}}
]
const AR_CHESTS=[{key:'silver',tok:40,day:3},{key:'star',tok:110,day:1}],AR_WHEEL=[12,18,24,32,40]
let arGoods=null,arTab=0,arPage=0,arSel=null,arPip=false,arBusy=false
const arLeft=(key,day)=>Math.max(0,day-(arState().buy[key]||0)),arCount=key=>{const b=arState().buy;b[key]=(b[key]||0)+1}
const arCoins=(tok,gem)=>`<span class="fg-gold">${_fIco('ui_arena_token',22)}${hbNum(tok)}${gem?` ${_fIco('ui_gems',20)}${gem}`:''}</span>`
const arGear=()=>ITEM_CATALOG.filter(c=>c.source==='arena'&&mkWears(c)&&(arTab===0?!c.slot:arTab===1?[2,4,5,6,7].includes(c.slot):[1,3,8,9,11].includes(c.slot))).sort((a,b)=>a.tier-b.tier||(a.setId?0:1)-(b.setId?0:1)||(a.setId||'').localeCompare(b.setId||'')||a.slot-b.slot||a.cid-b.cid)
function arShop(tab=arTab){
 if(tab!==arTab||page!=='arshop'){arPage=0;arSel=null}
 arTab=tab;page='arshop';keys={};look=1;holding=true;arDraw()
}
function arWares(){
 return arTab<3?arGear().map(c=>({key:c.id,icon:c.id,name:c.name,tok:c.arenaCost,gem:c.arenaGems,grade:c.tier,x:c.cid,own:ownsCatalogItem(c.cid),shut:!canEquipItem(item(c.cid)).ok})):AR_GOODS().filter(g=>stoneOpen(g.key)).map(g=>({...g,grade:2,left:arLeft(g.key,g.day)}))
}
function arDraw(){
 arDay=Q_DAY()
 const floor=arTab<4?arShelves():arTab===4?arChestRoom():arWheelRoom()
 show8(`<div class="forge hub market arshop"><header class="fg-head"><div class="fg-name"><h1>Arena market</h1><small>Only champions shop here</small></div><nav class="ar-back">${hbBtn('Back to the hall','arena()','plain')}</nav><div class="fg-purse">${wallet()}<button class="fg-x" onclick="home()" aria-label="Close">×</button></div></header>
  <main class="hb-room"><nav class="mk-post">${AR_TABS.map(([l,ic],j)=>`<button class="${arTab===j?'on':''}" onclick="arBusy||(chime('page'),arShop(${j}))">${_fIco(ic,30)}<b>${l}</b></button>`).join('')}</nav><div class="mk-floor c${arTab===4?7:arTab===5?6:0}">${floor}${arTab===4?`<p class="ar-clockbar">${arClock('New chests in')}</p>`:''}</div></main></div>`)
}
function arShelves(){
 const list=arWares(),n=Math.max(1,Math.ceil(list.length/8));arPage=clamp(arPage,0,n-1)
 const shown=list.slice(arPage*8,arPage*8+8);if(!shown.some(w=>w.key===arSel))arSel=shown[0]?.key
 const w=shown.find(w=>w.key===arSel),poor=w=>S.a<w.tok||S.d<(w.gem||0)||w.left===0
 const ware=(w,j)=>w?`<button class="mk-ware ${w.key===arSel?'on':''} ${w.shut?'shut':''}" data-grade="${w.grade}" style="--j:${j};--rim:${colors[w.grade]}" onclick="arSel='${w.key}';arDraw()" title="${w.name}"><span class="mk-pic">${_fIco(w.icon,108)}</span><span class="mk-board">${w.own?'<i class="mk-own">✓</i>':''}<b>${w.name}</b><em class="${poor(w)?'short':''}">${w.left===0?'Tomorrow':`${_fIco('ui_arena_token',20)}${hbNum(w.tok)}${w.gem?` ${_fIco('ui_gems',18)}${w.gem}`:''}`}</em></span></button>`:'<span class="mk-ware none"></span>'
 const arrow=d=>n>1?`<button class="mk-turn ${d<0?'back':'on'}" onclick="arPage+=${d};arSel=null;chime('page');arDraw()" ${arPage+d<0||arPage+d>=n?'disabled':''} aria-label="${d<0?'Previous':'Next'} shelf">${mkArt('arrow')}</button>`:''
 let side=''
 if(w){
  const buy=hbBtn(w.left===0?'Sold out until tomorrow':`Buy ${arCoins(w.tok,w.gem)}`,'arBuy()','brass big',poor(w))
  if(w.x!==undefined){
   const x=item(w.x),chk=canEquipItem(x);dress=S.eq.slice();dress[x.slot===9&&S.eq[9]>=0&&S.eq[10]<0?10:x.slot]=w.x
   const p=s=>s[0]*8+s[1]*5+s[2]+s[3]*2+s[4]+s[5]+s[6],diff=p(stats(dress))-bpNow(),set=x.setId&&SET_CATALOG[x.setId]
   side=`<div class="mk-plaque" style="--rim:${colors[x.rar]}"><h2>${x.name}</h2><p class="hb-kind">${titleOf(x)} ${x.slot?slots()[x.slot].replace(/ I+$/,'').toLowerCase():'weapon'}, <span class="${S.lv>=x.reqLv?'':'short'}">level ${x.reqLv}</span></p>${hbFacts(x).html}${set?`<p class="ar-set"><b>4 pieces:</b> ${set.desc4.replace(/ · /g,', ')}</p>`:''}<div class="mk-deal-row"><p class="mk-power ${diff>0?'up':diff<0?'down':''}">${diff?`${diff>0?'+':'−'}${hbNum(Math.abs(diff))} power`:'Same power'}</p><div class="hb-acts">${buy}</div></div></div>
    <div class="mk-stage ${arPip?'pip':''}">${arPip?'<canvas id="preview" width="800" height="600"></canvas>':arKeeper()}${chk.ok?x.traitText?`<p class="mk-note">${x.traitText}</p>`:'':`<p class="mk-note shut">${chk.reason}</p>`}<div class="mk-side"><button onclick="arPip=!arPip;chime('page');arDraw()" title="${arPip?'Back to the shopkeeper':'See it on '+S.name}"><span>⇄</span><b>${arPip?'Keeper':'Try on'}</b></button>${arPip?'<button onclick="look*=-1" title="Turn around"><span>↻</span><b>Turn</b></button>':''}</div></div>`
  }else side=`<div class="mk-plaque"><h2>${w.name}</h2>${w.have?`<p class="hb-kind">You have <b class="hb-n">${hbNum(w.have())}</b></p>`:''}<p class="hb-say">${w.say}</p><p class="hb-kind">${w.left} of ${w.day} left today</p><div class="hb-acts">${buy}</div></div><div class="mk-stage">${arKeeper()}</div>`
 }
 return `<section class="mk-stall"><span class="mk-wall">${mkArt('wall')}</span><span class="mk-awning">${mkArt('awning')}</span><div class="mk-bay"><div class="mk-shelves">${seq(2).map(r=>`<div class="mk-shelf">${mkArt('plank')}${seq(4).map(k=>ware(shown[r*4+k],r*4+k)).join('')}</div>`).join('')}</div>${arrow(-1)}${arrow(1)}${n>1?`<div class="mk-dots">${seq(n).map(j=>`<i class="${j===arPage?'lit':''}"></i>`).join('')}</div>`:''}</div><div class="mk-foot"><p class="mk-always ar-always"><span>${arTab<3?'Sold nowhere else':'New stock every day'}</span>${arClock('Market resets in')}</p></div></section><section class="mk-try">${side}</section>`
}
function arBuy(){
 const w=arWares().find(w=>w.key===arSel);if(!w||w.left===0||!pay(0,0,w.gem||0,w.tok))return
 let say='Purchased '+w.name
 if(w.x!==undefined){grantItem(w.key);questDid('buy')}else{arCount(w.key);say=w.give()||say}
 arNod=performance.now()/1000;save();chime('coin');toast(say);arDraw()
}
function arChestRoom(){
 return `<section class="mk-chests two">${mkArt('plank')}${AR_CHESTS.map((a,i)=>{const c=MK_CHESTS.find(c=>c.key===a.key),left=arLeft('chest_'+a.key,a.day),off=!left||S.a<a.tok
  return `<article class="mk-booth" style="--col:${c.col};--i:${i}"><span class="mk-beam"></span><button class="mk-stand" onclick="arOpen(${i})" ${off?'disabled':''} aria-label="Open the ${c.name}">${mkChest(c.key)}</button><div class="mk-plaque"><h2>${c.name}</h2><p class="hb-say">${c.say}</p><div class="mk-tiers">${AR_ODDS[c.key].map((o,t)=>o?`<p style="--t:${colors[t]}"><span>${ITEM_TIERS[t].name}</span><s><i style="width:${o}%"></i></s><b>${o}%</b></p>`:'').join('')}</div><p class="hb-kind">${left?`${left} of ${a.day} left today`:'Sold out until tomorrow'}</p><div class="mk-buys">${hbBtn(`Open ${arCoins(a.tok)}`,`arOpen(${i})`,'brass',off)}</div></div></article>`}).join('')}</section>`
}
function arOpen(i){
 const a=AR_CHESTS[i];if(mkBusy||!arLeft('chest_'+a.key,a.day)||!pay(0,0,0,a.tok))return
 arCount('chest_'+a.key);const d=chestPiece(a.key);save()
 mkPrize({chest:a.key,pic:fgArt(d.id,220),name:d.name,line:arKind(d),col:colors[d.tier],big:d.tier>=3,acts:[['Done','plain',()=>{}]]})
}
function arWheelRoom(){
 const list=arenaWheel(3),n=arState().buy.wheel||0,price=AR_WHEEL[n],off=price===undefined||S.a<price
 return `${arWheel(list)}<div class="ar-luckside"><section class="mk-plaque mk-luck"><h2>The champion’s wheel</h2><p class="mk-change">Turned with tokens, five times a day</p><div class="mk-grand"><h4>Great prizes</h4>${list.filter(p=>p.big).map(p=>`<p>${_fIco(p.icon,60)}<b>${p.name}</b><small>${p.w}%</small></p>`).join('')}</div><div class="mk-minor">${list.filter(p=>!p.big).map(p=>`<p>${_fIco(p.icon,42)}<b>${p.n}</b><small>${p.w}%</small></p>`).join('')}</div><div class="hb-acts">${hbBtn(price===undefined?'Come back tomorrow':`Turn ${arCoins(price)}`,'arSpin()','brass big',off)}</div></section><p class="ar-clockbar">${arClock('Five new turns in')}</p></div>`
}
function arSpin(){
 const n=arState().buy.wheel||0,price=AR_WHEEL[n];if(arBusy||mkBusy||price===undefined||!pay(0,0,0,price))return
 const list=arenaWheel(3),i=mkPick(list.map(p=>p.w)),p=list[i];arCount('wheel');p.give();questDid('spin');save()
 arBusy=true;M.querySelectorAll('.mk-luck button').forEach(b=>b.disabled=true)
 arTurn(M,i,list.length,()=>{arBusy=false;if(page!=='arshop')return toast('The wheel gave you '+p.name);mkPrize({pic:_fIco(p.icon,190),name:p.name,line:p.big?'A great prize!':'It is yours',col:p.big?'#ffd766':'#ffe9b8',big:p.big})})
}
addEventListener('keydown',e=>{if(e.key==='Escape'&&page==='arshop'&&!B&&M.firstChild&&!mkBusy&&!arBusy){e.preventDefault();e.stopImmediatePropagation();arena()}},true)
