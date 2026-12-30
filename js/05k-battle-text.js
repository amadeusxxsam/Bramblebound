// Bramblebound 0.9 - Everything written over the battlefield, v181: damage numbers, words, name plates and the row of buffs and debuffs.
//   Numbers leap out of the body, away from whoever struck. Hits that follow each other quickly add up into one growing number.
//   Words ("Bullseye!", "Withered!") stand in a tidy stack above the name plate, never on top of each other.
//   Buffs and debuffs stand in one row over the name: gold frame = helps, red frame = hurts. The dots below are the turns left, the number is its strength.

/* ---------- Letters ---------- */
const BT_FONT='Riffscar,Insidia,round,sans-serif',BT_CACHE=new Map()
// [upper colour, lower colour, outline, glow, size]
const BT_STYLE={
 hit:   ['#fffef4','#ffd078','#3b1420','#ffb84a',42],
 crit:  ['#fff8b8','#ff7a1c','#4d0b08','#ffb02e',62],
 hurt:  ['#ffe3d6','#ff4c3e','#3a0612','#ff2a2a',43],
 poison:['#efffb4','#5fd62e','#0d300f','#6be03a',32],
 burn:  ['#fff2ac','#ff6a1e','#451004','#ff7a24',32],
 shield:['#ffffff','#62bdff','#0a2446','#3aa5ff',30],
 heal:  ['#f4ffe0','#54dc74','#08371d','#4ee07a',34]
}
const _hex=h=>{const n=parseInt(h.slice(1,7),16);return [n>>16,n>>8&255,n&255]},_mix=(h,to,k)=>{const a=_hex(h);return `rgb(${a.map((v,i)=>Math.round(v+(to[i]-v)*k)).join(',')})`}
const wordStyle=(col,size)=>{const h=/^#[0-9a-f]{6}/i.test(col||'')?col:'#ffe9a8';return [_mix(h,[255,255,255],.72),h,'#24101e','',size]}
let btReady=false
document.fonts?.load('40px Riffscar').then(()=>{btReady=true;BT_CACHE.clear()}).catch(()=>{btReady=true})
// Riffscar's 4 looks like an A and it has no plus. These two are brushed here in its manner: strokes of [x,y] in letter heights.
const BT_GLYPH={4:[.47,[[.21,-.70],[.325,-.665],[.135,-.27],[.015,-.235],[.03,-.30]],[[-.02,-.275],[.485,-.315],[.47,-.255],[.495,-.215],[.0,-.165],[.02,-.215]],[[.345,-.47],[.455,-.50],[.36,-.01],[.32,.015],[.29,-.02],[.245,.01]]],
 '+':[.46,[[.03,-.375],[.44,-.405],[.425,-.35],[.45,-.305],[.035,-.265],[.05,-.32]],[[.215,-.545],[.315,-.56],[.27,-.14],[.225,-.115],[.165,-.13]]]}
function btWrite(c,text,x,y,px,how){
 for(const s of text.split(/([4+])/)){
  const g=BT_GLYPH[s];if(!s)continue
  if(!g){c[how+'Text'](s,x,y);x+=c.measureText(s).width;continue}
  for(const l of g.slice(1)){c.beginPath();l.forEach(([a,b],i)=>c[i?'lineTo':'moveTo'](x+a*px,y+b*px));c.closePath();c[how]()}
  x+=g[0]*px
 }
}
const btWidth=(c,text,px)=>text.split(/([4+])/).reduce((w,s)=>w+(BT_GLYPH[s]?BT_GLYPH[s][0]*px:c.measureText(s).width),0)
// One word painted once and kept: colour from light to deep, dark rim, soft shadow
function btSprite(text,st,size=st[4]){
 const key=text+'|'+size+'|'+st[1]+st[0]+st[3];let s=BT_CACHE.get(key);if(s){BT_CACHE.delete(key);BT_CACHE.set(key,s);return s}
 const R=2,px=size*R,font=`${px}px ${BT_FONT}`,cv=document.createElement('canvas'),c=cv.getContext('2d');c.font=font
 const w=btWidth(c,text,px),pad=px*.42;cv.width=Math.ceil(w+pad*2);cv.height=Math.ceil(px*1.75);c.font=font;c.textAlign='left';c.textBaseline='alphabetic';c.lineJoin='round'
 const x=pad,y=px*1.22,rim=Math.max(3.4*R,px*.17)
 if(st[3]){c.save();c.shadowColor=st[3];c.shadowBlur=px*.3;c.strokeStyle=st[2];c.lineWidth=rim;btWrite(c,text,x,y,px,'stroke');c.restore()}
 c.strokeStyle=st[2];c.lineWidth=rim;btWrite(c,text,x,y+px*.055,px,'stroke');btWrite(c,text,x,y,px,'stroke')
 const g=c.createLinearGradient(0,y-px*.74,0,y+px*.06);g.addColorStop(0,st[0]);g.addColorStop(.42,st[0]);g.addColorStop(1,st[1]);c.fillStyle=g;btWrite(c,text,x,y,px,'fill')
 s={cv,w:cv.width/R,h:cv.height/R,tw:w/R,mid:(y-px*.35)/R}
 if(btReady){BT_CACHE.set(key,s);if(BT_CACHE.size>300)BT_CACHE.delete(BT_CACHE.keys().next().value)}
 return s
}
// Written with its middle at x,y
function btDraw(text,x,y,st,size,k=1,align=0){const s=btSprite(text,st,size);ctx.drawImage(s.cv,x-(align<0?(s.w-s.tw)/2:s.w/2)*k,y-s.mid*k,s.w*k,s.h*k);return s.tw*k}

/* ---------- Pictures ---------- */
// The painted sheet: 6 across, 5 down
const ST_ART=imageOf('images/ui/status-icons.webp?v=atlas181')
const ST=Object.fromEntries('shield,reflect,dodge,stone,bone,rebirth,regrow,strength,overclock,tally,aim,swift,vampire,thorns,purity,calm,dew,curl,poison,burn,wither,frailty,mind,snared,webbed,slimed,dazzled,spore,sun,slowed'.split(',').map((n,i)=>[n,i]))
function stIcon(i,x,y,s,c=ctx){if(!ST_ART?.naturalWidth)return false;const w=ST_ART.naturalWidth/6,h=ST_ART.naturalHeight/5;c.drawImage(ST_ART,i%6*w,(i/6|0)*h,w,h,x-s/2,y-s/2,s,s);return true}
// Any painted item icon, drawn on the battlefield
const _atlasImg={}
function itemIcon(id,x,y,s,c=ctx){
 const a=ICON_ATLAS[id];if(!a)return false
 const [url,cols,rows]=ICON_SHEETS[a[0]],im=_atlasImg[a[0]]??=imageOf(url);if(!im?.naturalWidth)return false
 const w=im.naturalWidth/cols,h=im.naturalHeight/rows;c.drawImage(im,a[1]*w,a[2]*h,w,h,x-s/2,y-s/2,s,s);return true
}

/* ---------- What a creature carries ---------- */
// name, does it help, one line for whoever points at it
const ST_INFO={
 reflect:['Reflect',1,'Throws back part of the next hit'],dodge:['Dodge',1,'Hard to aim at until its next turn'],stone:['Stone skin',1,'Takes 40% less damage'],bone:['Bone ward',1,'Bones soak up damage'],rebirth:['Rebirth',1,'Rises again once after falling'],
 regrow:['Regrowth',1,'Heals at the start of each turn'],strength:['Strength',1,'Attacks hit harder this turn'],overclock:['Overclock',1,'5% more damage for each stack'],tally:['Reaper\'s tally',1,'More damage for every kill, up to 5'],aim:['Sure aim',1,'Better chance of a critical hit'],swift:['Swift shot',1,'The next shot flies faster'],
 vampire:['Vampire',1,'Attacks heal this turn'],thorns:['Thorns',1,'Attackers are hurt too'],purity:['Purity',1,'Bad effects cannot take hold'],calm:['Still air',1,'No wind'],dew:['Dew bubble',1,'A bubble softens hits'],curl:['Iron curl',1,'Rolled up behind iron plates'],
 poison:['Poison',0,'Loses health every turn'],burn:['Burn',0,'Loses health every turn'],wither:['Wither',0,'Healing is halved, defense is lower'],frailty:['Frailty',0,'Takes more damage'],mind:['Mind control',0,'Does not fight for its own side'],snared:['Snared',0,'Cannot walk'],webbed:['Webbed',0,'Cannot walk'],
 slimed:['Slimed',0,'Walks slowly'],dazzled:['Dazzled',0,'The aim sways'],spore:['Spore mark',0,'Bursts when hit again'],sun:['Sun mark',1,'The next critical hit burns brighter'],slowed:['Slowed',0,'The next turn comes later'],
 cold:['Cold',0,'At 5 you freeze for a turn. Warm up beside a lit lantern'],frozen:['Frozen',0,'Half stamina and short steps this turn']
}
// [key, strength to print, turns to show as dots]
function statusOf(a){
 const l=[],on=(k,v,n='',t=0)=>{if(v)l.push([k,n,Math.min(4,t|0)])}
 on('rebirth',a.revive===1);on('reflect',a.mirror);on('dodge',a.veil>0);on('stone',a.stoneDR>0,'',a.stoneDR);on('bone',a.boneWard>0,'',a.boneWard);on('dew',a.dewBubble>0,'',a.dewBubble);on('curl',a.ironCurl>0,'',a.ironCurl)
 on('regrow',a.regen>0,'',a.regen);on('strength',a.sapBoost>0,'+'+Math.round((a.sapBoost||0)*100));on('overclock',a.overclock>0,a.overclock);on('tally',a.tallyStacks>0,a.tallyStacks);on('aim',a.tempCrit>0,'+'+Math.round((a.tempCrit||0)*100));on('swift',a.velBoost>1)
 on('vampire',a.vamp>0);on('thorns',a.thornSkin>0||a.thornGuard>0,'',Math.max(a.thornSkin||0,a.thornGuard||0));on('purity',a.immune>0,'',a.immune);on('calm',a.calm>0,'',a.calm);on('sun',a.solarMark)
 on(a.scorch?'burn':'poison',a.poison>0,a.dot||6,a.poison);on('wither',a.wither>0,'',a.wither);on('frailty',a.frailty>0,'',a.frailty);on('mind',a.mindControl>0,'',a.mindControl);on(a._snareKind==='web'?'webbed':'snared',a.snared>0,'',a.snared)
 on('slimed',a.slimed>0,'',a.slimed);on('dazzled',a.moonDust>0,'',a.moonDust);on('spore',a.sporeMark>0,'',a.sporeMark);on('slowed',a._slow>0);on('cold',a.cold>0,a.cold);on('frozen',a.frozen>0)
 return l
}
// states without a cell on the painted sheet borrow an item's picture
const ST_ITEM={cold:'find_65',frozen:'find_68'}
const GOOD_RIM='#f0c65a',BAD_RIM='#e8504e'
function stChip(key,n,turns,x,y,s,al,c=ctx){
 if(!(s>.5))return;const good=ST_INFO[key]?.[1],rim=good?GOOD_RIM:BAD_RIM,r=s/2;c.save();c.globalAlpha*=al;c.translate(x,y)
 c.beginPath();c.roundRect(-r,-r,s,s,s*.27);c.fillStyle='#150b18';c.fill()
 const g=c.createLinearGradient(0,-r,0,r);g.addColorStop(0,good?'#6b5834':'#a4485a');g.addColorStop(1,good?'#332824':'#4d1a30');c.beginPath();c.roundRect(-r+2,-r+2,s-4,s-4,s*.22);c.fillStyle=g;c.fill();c.strokeStyle=rim;c.lineWidth=2;c.stroke()
 ST[key]!=null?stIcon(ST[key],0,-.5,s*.9,c):itemIcon(ST_ITEM[key],0,-.5,s*.92,c)
 if(turns>0)for(let i=0;i<turns;i++){const px=(i-(turns-1)/2)*6.4;c.beginPath();c.arc(px,r+5,3.2,0,7);c.fillStyle='#150b18';c.fill();c.beginPath();c.arc(px,r+5,2.1,0,7);c.fillStyle=rim;c.fill()}
 c.restore()
}

/* ---------- Name plates ---------- */
const PLATE_W=124
const btMouse={x:0,y:0,on:false}
addEventListener('pointermove',e=>{const el=document.getElementById('arena');if(!el||!B||e.pointerType==='touch'){btMouse.on=false;return}const r=el.getBoundingClientRect();btMouse.x=(e.clientX-r.left)*VW/r.width;btMouse.y=(e.clientY-r.top)*720/r.height;btMouse.on=e.target===el},{passive:true})
// (on phones the plates and numbers are a fifth larger still)
const plateK=()=>clamp(.84*camNear()/B.zoom,1,1.45)*(PHONE?1.2:1),popK=()=>clamp(.9*camNear()/B.zoom,1,1.55)*(PHONE?1.15:1)
function bar(x,y,w,h,f,ghost,top,low,back='#1a0d17'){
 ctx.beginPath();ctx.roundRect(x-2,y-2,w+4,h+4,(h+4)/2);ctx.fillStyle='#0d0610ee';ctx.fill();ctx.beginPath();ctx.roundRect(x,y,w,h,h/2);ctx.fillStyle=back;ctx.fill()
 if(!(f>0||ghost>0))return
 ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,h/2);ctx.clip()
 if(ghost>f){ctx.fillStyle='#ffe9b8';ctx.fillRect(x+w*f,y,w*(ghost-f),h)}
 const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,top);g.addColorStop(1,low);ctx.fillStyle=g;ctx.fillRect(x,y,w*f,h);ctx.fillStyle='#ffffff4a';ctx.fillRect(x,y+h*.12,w*f,h*.26)
 ctx.restore()
}
const NAME_FOE=['#ffeadc','#ffab80','#2a0d16','',19],NAME_OWN=['#ffffff','#a8f4ee','#0c2430','',19],HP_ST=['#ffffff','#fff3da','#1c0b14','',15]
function drawPlates(u,t){
 const k=plateK(),list=alive().filter(a=>a._plate).sort((a,b)=>a._plate.x-b._plate.x),dt=clamp(t-(B._plT??t),0,.1);B._plT=t
 let tip=null
 // two creatures close together: the second plate moves up
 for(let i=0;i<list.length;i++){let up=0;for(let j=0;j<i;j++){const A=list[j],C=list[i];if(Math.abs(A._plate.x-C._plate.x)<PLATE_W*k*1.06&&Math.abs(A._plate.y-(A._plUp||0)-C._plate.y+up)<64*k)up=Math.max(up,72*k+C._plate.y-A._plate.y+(A._plUpTo||0))}list[i]._plUpTo=up;list[i]._plUp=(list[i]._plUp||0)+(up-(list[i]._plUp||0))*Math.min(1,dt*8)}
 for(const a of list){
  const {x}=a._plate;let y=a._plate.y-(a._plUp||0),f=clamp(a.hp/a.max,0,1),own=a.team===B.units[0].team
  a._hpNow=a._hpNow==null?f:a._hpNow+(f-a._hpNow)*Math.min(1,dt*13)
  if(a._hpWas!==a.hp){a._hpWas=a.hp;a._hpHold=.42}
  a._hpHold=Math.max(0,(a._hpHold||0)-dt);a._hpGhost=a._hpGhost==null||a._hpGhost<f?f:a._hpHold>0?a._hpGhost:Math.max(f,a._hpGhost-dt*.75)
  const sh=Math.round(a.shield||0);a._shMax=sh>0?Math.max(a._shMax||0,sh):0;a._shNow=(a._shNow||0)+((sh>0?1:0)-(a._shNow||0))*Math.min(1,dt*10)
  const chips=stepChips(a,dt),rows=Math.ceil(chips.length/6),up=a._shNow*17
  // tall creatures: the whole plate stays below the edge of the picture
  const high=(64+up+(rows?rows*37+4:0)+(a===u?30:0))*k,topY=(y-high-(B.panY??480))*B.zoom+480;if(topY<78)y+=(78-topY)/B.zoom
  ctx.save();ctx.translate(x,y);ctx.scale(k,k)
  const W=PLATE_W,X=-W/2
  bar(X+8,-6,W-16,3.5,clamp(a.rage/100,0,1),0,'#ffe27a','#ff9d1e')
  bar(X,-25,W,14,a._hpNow,a._hpGhost,own?'#a8f06a':'#ff8a70',own?'#3c9c36':'#c8242c')
  btDraw(`${Math.max(0,Math.round(a.hp))} / ${a.max}`,0,-18,HP_ST,14)
  if(a._shNow>.03){ctx.save();ctx.globalAlpha*=a._shNow;bar(X+13,-42,W-13,10,a._shMax?sh/a._shMax:0,0,'#c4ecff','#2f8fe0','#0b1626');stIcon(ST.shield,X+5,-37,25);btDraw(String(sh),6,-37,HP_ST,14);ctx.restore()}
  btDraw(a.name.replace(/ · NPC$/,''),0,-36-up,own?NAME_OWN:NAME_FOE,18)
  let cy=-66-up
  chips.forEach((c,i)=>{
   const row=i/6|0,inRow=Math.min(6,chips.length-row*6),tx=(i%6-(inRow-1)/2)*36;c.x=c.x==null?tx:c.x+(tx-c.x)*Math.min(1,dt*12)
   const yy=cy-row*37,pop=c.age<.34?turnBack(c.age/.34):1,s=32*pop*(1+c.bump*.28),al=c.out?1-c.out:1
   if(c.bump>0&&S.fx)light(c.x,yy,30,(ST_INFO[c.key][1]?GOOD_RIM:BAD_RIM)+'88')
   if(c.bad&&!c.out)yyShake(c,t);stChip(c.key,'',c.turns,c.x+(c.dx||0),yy,s,al)
   if(c.n!==''&&!c.out)btDraw(String(c.n),c.x+9,yy+9,CHIP_ST,15,Math.max(.5,pop))
   if(btMouse.on&&!c.out){const sx=(x+c.x*k-B.pan)*B.zoom+VW/2,sy=(y+yy*k-(B.panY??480))*B.zoom+480,r=18*k*B.zoom;if(Math.abs(btMouse.x-sx)<r&&Math.abs(btMouse.y-sy)<r)tip={c,x:x+c.x*k,y:y+(yy-24)*k,k}}
  })
  if(rows)cy-=rows*37-4
  if(a===u){
   const intent=(a.npc||a.kit)&&B.aiIntent&&B.state==='ready'
   if(intent){
    const it=B.aiIntent,txt=btClean(it.txt),al=clamp(it.t*4.5,0,1),st=wordStyle(it.col,17),w=btSprite(txt,st).tw+34,pop=.8+.2*turnBack(clamp(it.t*4,0,1)),yy=cy-(rows?0:-22)-4
    ctx.save();ctx.globalAlpha*=al;ctx.translate(0,yy);ctx.scale(pop,pop);light(0,0,62,it.col+'55');ctx.beginPath();ctx.roundRect(-w/2,-15,w,30,15);ctx.fillStyle='#180c1cee';ctx.fill();ctx.strokeStyle=it.col;ctx.lineWidth=2;ctx.stroke();btDraw(txt,0,1,st);ctx.restore()
   }else{
    const yy=cy+(rows?2:20)+Math.sin(t*5)*3;ctx.beginPath();ctx.moveTo(-11,yy-9);ctx.quadraticCurveTo(0,-13+yy,11,yy-9);ctx.lineTo(0,yy+8);ctx.closePath();ctx.lineJoin='round';ctx.strokeStyle='#3a1a08';ctx.lineWidth=5;ctx.stroke();ctx.fillStyle='#ffd84a';ctx.fill()
   }
   cy-=26
  }
  a._top={x,y:y+(cy+(rows||a===u?4:18))*k}
  ctx.restore()
 }
 for(const m of B.minions||[])if(m.hp>0&&m._plate)minionPlate(m,dt,k)
 if(tip)drawTip(tip)
}
const CHIP_ST=['#ffffff','#ffeeb8','#1c0b14','',15]
const turnBack=x=>{x=clamp(x,0,1);return 1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2)}
const yyShake=(c,t)=>{c.dx=c.bump>.4?Math.sin(t*60)*2.4*c.bump:0}
// The row remembers what was there: new ones pop in, changed ones jump, ended ones fade
function stepChips(a,dt){
 const now=statusOf(a),m=a._chips??=[]
 for(const [key,n,turns] of now){
  let c=m.find(c=>c.key===key&&!c.out)
  if(!c){c={key,n,turns,age:0,bump:1,bad:!ST_INFO[key][1]};m.push(c)}
  else if(c.n!==n||turns>c.turns)c.bump=1
  c.n=n;c.turns=turns
 }
 for(const c of m){c.age+=dt;c.bump=Math.max(0,c.bump-dt*2.6);if(c.out||!now.some(s=>s[0]===c.key))c.out=(c.out||0)+dt*4}
 a._chips=m.filter(c=>!(c.out>=1)).sort((p,q)=>p.bad-q.bad)
 return a._chips
}
function drawTip({c,x,y,k}){
 const [name,good,text]=ST_INFO[c.key],a=wordStyle(good?GOOD_RIM:'#ff8a7a',17),line=c.key==='poison'||c.key==='burn'?`Loses ${c.n} health every turn`:text,b=['#fff8ec','#fff0d8','#1c0b14','',14],w=Math.max(btSprite(name,a).tw,btSprite(line,b).tw)+32
 ctx.save();ctx.translate(clamp(x,B.pan-(VW/2-40)/B.zoom+w*k/2,B.pan+(VW/2-40)/B.zoom-w*k/2),y);ctx.scale(k,k);ctx.beginPath();ctx.roundRect(-w/2,-52,w,50,13);ctx.fillStyle='#180c1cf5';ctx.fill();ctx.strokeStyle=good?GOOD_RIM:BAD_RIM;ctx.lineWidth=2;ctx.stroke();btDraw(name,0,-37,a);btDraw(line,0,-17,b);ctx.restore()
}
const MINION_HUE={kamikaze:['#ffc88a','#ff7a1c'],turret:['#ffe9a4','#eda41e'],sprite:['#c0ffd8','#36cf84'],husk:['#ecc8ff','#a04cf0'],hollow:['#c4f0ff','#2ca4ec']}
function minionPlate(m,dt,k){
 const {x,y}=m._plate,f=clamp(m.hp/m.max,0,1),[a,b]=m.team===B.units[0].team?MINION_HUE[m.kind]||['#c4ffb4','#3cb45a']:['#ff9a80','#d02c30'];m._hpNow=m._hpNow==null?f:m._hpNow+(f-m._hpNow)*Math.min(1,dt*13);m._hpGhost=Math.max(f,(m._hpGhost??f)-dt*.5)
 ctx.save();ctx.translate(x,y+6);ctx.scale(k,k);bar(-33,-8,66,7,m._hpNow,m._hpGhost,a,b)
 const n=Math.min(6,m.turnsLeft|0);for(let i=0;i<n;i++){const px=(i-(n-1)/2)*8;ctx.beginPath();ctx.arc(px,6.5,3.4,0,7);ctx.fillStyle='#0d0610';ctx.fill();ctx.beginPath();ctx.arc(px,6.5,2.1,0,7);ctx.fillStyle=a;ctx.fill()}
 if(m.dodgesAll)stIcon(ST.dodge,43,-5,22)
 ctx.restore()
}

/* ---------- Numbers and words ---------- */
const btClean=s=>String(s).replace(/[−–]/g,'-').replace(/…/g,'...').replace(/’/g,"'").replace(/[\u2190-\u2bff\u{1f000}-\u{1faff}\ufe0f]/gu,'').replace(/\s+/g,' ').trim()
const isMinion=v=>v.turnsLeft!=null&&!!v.owner
// Which picture stands beside a word
const WORD_ICON=[[/rebirth|phoenix|not yet/i,'rebirth'],[/bone ward|ossuary/i,'bone'],[/bubble/i,'dew'],[/curl/i,'curl'],[/thorn(skin|s| guard)|briar aegis/i,'thorns'],[/stone veil|\bcover\b|unbreakable/i,'stone'],[/shield|guard|aegis|bastion|sanctum|ward/i,'shield'],[/reflect|counter/i,'reflect'],[/dodge|evasion|feint/i,'dodge'],[/regen|bloom|mend|blessed|nectar/i,'regrow'],[/crit|bullseye|headshot|eagle|long shot/i,'aim'],[/venom|poison|toxic|mire/i,'poison'],[/scorch|burn|kindled|ember|cinder|nova|resin|lava|thermal/i,'burn'],[/wither/i,'wither'],[/frailty|shatter/i,'frailty'],[/mind/i,'mind'],[/web/i,'webbed'],[/snare/i,'snared'],[/slime/i,'slimed'],[/dazz|dust|blind/i,'dazzled'],[/spore|shroom/i,'spore'],[/sun hex|solar/i,'sun'],[/slow|chill|delay|frost/i,'slowed'],[/swift|haste|velocity/i,'swift'],[/thirsty/i,'vampire'],[/giant|stronger|% atk|rage shot/i,'strength'],[/pure|cleansed/i,'purity'],[/wind lies/i,'calm']]
const POP_MAX=4
// Every old call "label(who, words, colour, important)" ends up here
function label(v,msg,col,isCrit=false){
 if(!B)return
 let s=btClean(msg).replace(/\s*-\s*\d+!?$/,'');if(!s)return // the damage itself is shown as a number
 const ic=WORD_ICON.find(w=>w[0].test(s))?.[1]||(/\bSP$/.test(s)?'ui_stamina':/ Rage$/.test(s)?'cons_rage':null)
 if(ic==='slowed'&&v.at!=null)v._slow=1
 popWord(v,s,col,{big:isCrit,icon:ic})
}
function popWord(v,s,col,o={}){
 const l=B.pops??=[],same=l.find(p=>p.word&&p.v===v&&p.s===s&&p.t<p.life-.2);if(same){same.t=Math.min(same.t,.14);same.beat=1;return same}
 const mine=l.filter(p=>p.word&&p.v===v&&p.t<p.life-.25);if(mine.length>=POP_MAX)mine[0].t=mine[0].life-.25
 const p={word:true,v,s,st:wordStyle(col,o.big?28:22),icon:o.icon,item:o.item,t:0,life:o.life||(o.big?1.7:1.45),beat:0,col};l.push(p)
 if(o.big&&S.fx){const [x,y]=popHead(v);spawnSparks?.(x,y-20,/^#[0-9a-f]{6}$/i.test(col||'')?col:'#ffe46b',10,210)}
 return p
}
// Where words start: over the plate, over a minion, over a plain point
function popHead(v){
 if(isMinion(v))return [v._drawX??v.x,(v._plate?.y??v.y-120)-14]
 if(v._top&&v.hp>0)return [v._top.x,v._top.y]
 return [v.x,v.y-(v.size||.4)*285*(v.team!=null?heroGrow(v):1)]
}
function popBody(v){if(isMinion(v))return [v._drawX??v.x,v._drawY??v.y-58];if(v.team!=null)return unitCenter(v);return [v.x,v.y-40]}
// d = how much. from = who did it: the number leaps away from there
function popNum(v,kind,d,from){
 if(!B||!(d>0))return
 const l=B.pops??=[],own=v.team===B.units[0]?.team,group=kind==='crit'||kind==='hurt'?'hit':kind;if(kind==='hit'&&own)kind='hurt'
 const old=l.find(p=>!p.word&&p.v===v&&p.group===group&&p.gap<.7&&!p.crumb)
 if(old){
  old.d+=d;old.n++;old.gap=0;old.t=Math.min(old.t,.16);old.beat=1;if(kind==='crit')old.kind='crit'
  if(S.fx)l.push({v,crumb:true,kind,d,t:0,life:.5,x:old.X??old.x,y:(old.Y??old.y)-16,dir:(old.n%2?1:-1),gap:9})
  return old
 }
 const [x,y]=popBody(v),src=from&&from!==v?from.x:B.magic?v.x-(actor()?.dir||1):actor()&&actor()!==v?actor().x:v.x+1,dir=src>v.x?-1:1
 let slot=0;while(l.some(p=>!p.word&&!p.crumb&&p.v===v&&p.slot===slot&&p.t<p.life-.2))slot++
 const p={v,kind,group,d,n:1,t:0,gap:0,beat:0,life:kind==='crit'?1.5:1.2,x,y,dir,slot,seed:Math.random()*6,cold:!!from&&isB5(from)};l.push(p)
 if(S.fx&&kind==='crit')spawnSparks?.(x,y,p.cold?'#bfe8ff':'#ffc84a',p.cold?9:16,p.cold?210:330)
 return p
}
function popsStep(dt){
 if(!B.pops)return
 const stacks=new Map()
 for(const p of B.pops){
  p.t+=dt;p.gap+=dt;p.beat=Math.max(0,p.beat-dt*4.5)
  if(p.word){const q=stacks.get(p.v)||[];q.push(p);stacks.set(p.v,q)}
 }
 // numbers of one creature stand on each other's shoulders, a critical one needs more room
 for(const p of B.pops)if(!p.word&&!p.crumb){let low=0;for(const o of B.pops)if(o!==p&&!o.word&&!o.crumb&&o.v===p.v&&o.slot<p.slot)low+=o.kind==='crit'?70:42;p.low=p.low==null?low:p.low+(low-p.low)*Math.min(1,dt*12)}
 // the newest word stands lowest, the older ones move up a place
 for(const q of stacks.values()){let at=0;for(let i=q.length-1;i>=0;i--){const p=q[i],gone=p.t>p.life-.25;p.at=p.at==null?at-.5:p.at+(at-p.at)*Math.min(1,dt*13);if(!gone)at+=p.st[4]>24?1.22:1}}
 B.pops=B.pops.filter(p=>p.t<p.life)
}
function drawPops(t){
 if(!B.pops?.length)return
 const k=popK(),free=new Map()
 // whoever has fallen has no name plate left: its words stand over the numbers instead of behind them
 for(const p of B.pops)if(!p.word&&!p.crumb&&p.Y!=null&&!(p.v._top&&p.v.hp>0)&&!isMinion(p.v))free.set(p.v,Math.min(free.get(p.v)??1e9,p.Y-(p.kind==='crit'?62:30)*k))
 for(const p of B.pops)if(p.word){
  const [x,yh]=popHead(p.v),lift=Math.max(0,yh-(free.get(p.v)??1e9));p.lift=p.lift==null?lift:Math.max(p.lift,lift);const y0=yh-p.lift,s=btSprite(p.s,p.st),ic=p.icon||p.item?26:0,w=(s.tw+(ic?ic+5:0))*k,pop=p.t<.2?.55+.45*turnBack(p.t/.2):1+p.beat*.16,out=clamp((p.life-p.t)/.25,0,1)
  const y=Math.max(y0-(16+(p.at||0)*30)*k-(1-out)*12,(96-480)/B.zoom+(B.panY??480)+(p.at||0)*0),cx=clamp(x,B.pan-(VW/2-15)/B.zoom+w/2,B.pan+(VW/2-15)/B.zoom-w/2)
  ctx.save();ctx.globalAlpha=out*Math.min(1,p.t*9);ctx.translate(cx,y);ctx.scale(k*pop,k*pop)
  if(ic){const ix=-s.tw/2-2;if(p.item)itemIcon(p.item,ix,0,30);else if(ST[p.icon]!=null)stIcon(ST[p.icon],ix,0,28);else itemIcon(p.icon,ix,0,28);btDraw(p.s,ic/2+3,0,p.st)}else btDraw(p.s,0,0,p.st)
  ctx.restore()
 }
 for(const p of B.pops)if(!p.word){
  const st=BT_STYLE[p.kind]||BT_STYLE.hit,out=clamp((p.life-p.t)/.28,0,1)
  if(p.crumb){const q=p.t/p.life;ctx.save();ctx.globalAlpha=(1-q)*.9;btDraw(String(p.d),p.x+p.dir*(58+q*40)*k,p.y-(q*44-q*q*18)*k,st,19,k);ctx.restore();continue}
  // it leaps up and aside, hangs there, then sinks a little and is gone
  const q=clamp(p.t/.42,0,1),e=1-Math.pow(1-q,3),hop=Math.sin(q*Math.PI)*22,tx=p.dir*(p.slot?92+(p.slot%2)*10:68),ty=-34-(p.low||0)
  p.X=p.x+tx*e*k;p.Y=p.y+(ty*e-hop-(1-out)*16-Math.max(0,p.t-.42)*9)*k
  const big=p.kind==='crit'?1:Math.min(1.32,1+(p.n-1)*.06),punch=p.t<.12?.35+1.05*(p.t/.12):1+.4*Math.exp(-(p.t-.12)*10)*Math.cos((p.t-.12)*20),sc=k*big*(punch+p.beat*.3),txt=(p.kind==='heal'?'+':'')+p.d
  ctx.save();ctx.globalAlpha=out
  if(p.kind==='crit'&&S.fx){const b=clamp(p.t/.16,0,1),fade=clamp(1-(p.t-.25)/.7,0,1);critStar(p.X,p.Y,(58+b*26)*k,p.seed+t*.8,fade*out,p.cold)}
  const s=btSprite(txt,st),side=p.kind==='shield'?ST.shield:p.kind==='poison'?ST.poison:p.kind==='burn'?ST.burn:p.kind==='heal'?ST.regrow:null
  ctx.translate(p.X,p.Y);ctx.rotate(p.dir*.05*(1-e)*3);ctx.scale(sc,sc);if(side!=null)stIcon(side,-s.tw/2-15,0,30)
  btDraw(txt,0,0,st)
  if(p.n>1)btDraw('x'+p.n,s.tw/2+15,-st[4]*.28,['#ffffff','#ffd98a','#2a0f1a','',17])
  if(p.kind==='crit')btDraw('CRITICAL',0,-st[4]*.72,['#fff6c8','#ffb648','#4d0b08','',15])
  ctx.restore()
 }
 ctx.globalAlpha=1
}
// The burst of light behind a critical hit
function critStar(x,y,r,rot,al,cold){
 if(al<=0)return
 if(cold){const a=ctx.globalAlpha;ctx.globalAlpha=a*al*.6;light(x,y,r*1.25,B.isNight?'#7fb4d8':'#a8dcf6');for(let i=0;i<8;i++){const b=rot*.35+i*Math.PI/4,d=r*(.75+.25*Math.sin(i*2.7));ctx.globalAlpha=a*al*.85;fxFlake(x+Math.cos(b)*d,y+Math.sin(b)*d*.8,6+i%3*2,'#d4f2ff',b*2)}ctx.globalAlpha=a;return} // a cold blow has a breath of frost behind it
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=al*.85;ctx.translate(x,y);light(0,0,r*.95,'#ff962e88')
 ctx.rotate(rot*.35);for(let i=0;i<10;i++){const l=r*(i%2?.72:1.08),w=i%2?.075:.12;ctx.rotate(Math.PI/5);const g=ctx.createLinearGradient(0,0,l,0);g.addColorStop(0,'#ffe07a');g.addColorStop(.5,'#ff9a2ecc');g.addColorStop(1,'#ff6a1e00');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(l,-l*w);ctx.lineTo(l,l*w);ctx.fill()}
 ctx.restore()
}
