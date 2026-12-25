'use strict';

const fauna=imageOf('images/fauna.webp')
const species=[
 ['Thornback Bruiser',18,62,468,391,'Shell armor',6,4],
 ['Sporewick',510,18,483,443,'Poison spores',7,6],
 ['Lunaflutter',1025,19,492,445,'Frost delay',8,7],
 ['Cindergrub',14,620,480,296,'Seed volley',9,2],
 ['Mossback',510,493,491,457,'Quake',10,4],
 ['Ruby Queen',1024,476,508,487,'Venom sting',11,6],
 ['Thornwing',0,1,310,286,'Briar venom',7,6],
 ['Honeybolt',314,0,305,283,'Triple pollen',9,2],
 ['Reefclaw',620,3,308,280,'Iron shell',6,3],
 ['Hexcoil',931,0,323,283,'Gravity spell',10,9],
 ['Embertail',0,298,302,284,'Fire trail',9,4],
 ['Snowfang',305,295,283,289,'Frost bite',8,7],
 ['Basalt King',591,293,330,290,'Seismic ram',10,4],
 ['Dawnfire',922,288,332,303,'Rebirth',11,11],
 ['Barkhide Sowbug',18,62,468,391,'Iron curl',6,4],
 ['Acorn Lobber',18,62,468,391,'Acorn lob',6,2],
 ['Sap Mortar',18,62,468,391,'Amber mortar',6,3],
 ['Dewdrop Strider',18,62,468,391,'Dewbound leap',6,7],
 ['Dusk Moth',18,62,468,391,'Moonlight dust',6,9],
 ['Bramble Weaver',18,62,468,391,'Briar hex',6,6],
 ['Hollow Hive-Mother',18,62,468,391,'Swarm brood',6,4],
 ['Burr Mite',18,62,468,391,'Burr burst',6,4]
]
const BIOME1_STAGES=[
 [0],       // Stage 1: Thornback Bruiser
 [15],      // Stage 2: Acorn Lobber
 [6],       // Stage 3: Thornwing
 [14],      // Stage 4: Barkhide Sowbug
 [1],       // Stage 5: Sporewick
 [0,17],    // Stage 6: Thornback Bruiser + Dewdrop Strider
 [16],      // Stage 7: Sap Mortar
 [18,18],   // Stage 8: Twin Dusk Moths
 [19],      // Stage 9: Bramble Weaver
 [14,15],   // Stage 10: Barkhide Sowbug + Acorn Lobber
 [20,21],   // Stage 11: Hollow Hive-Mother + Burr Mite
 [19,6],    // Stage 12: Bramble Weaver + Thornwing
 [4]        // Stage 13: Mossback (Boss)
]
function creatureAt(s,idx,wave,boss){
 if(!mode&&s>=0&&s<13){
  if(boss)return 4
  let row=BIOME1_STAGES[s]||[0]
  return row[Math.max(0,idx-1)%row.length]
 }
 if(boss)return [4,5,12,13][(Math.floor(s/5)+(mode===5?2:mode===6?3:0))%4]
 if(mode&&mode!==7||s>=5)return [6,7,8,9,10,11,0,1,2,3][(s+idx-1+wave-1+(mode?mode:5))%10]
 return (s+(mode===3?wave-1:idx-1)+Math.floor(s/5))%4
}
function applyBiome1ArchetypeStats(a,type){
 // Realistic role-based HP/DEF/AGI + monster-type & node-scaled ATK curve
 const cfg={
  0: {hp:2.55,atk:1.74,def:10,agi:0},  // Thornback Bruiser (Heavy Vanguard)
  14:{hp:2.70,atk:1.80,def:13,agi:-1}, // Barkhide Sowbug (Armored Rammer)
  15:{hp:2.10,atk:1.90,def:6,agi:0},   // Acorn Lobber (Heavy Artillery)
  16:{hp:2.25,atk:1.78,def:7,agi:-1},  // Sap Mortar (Siege Area Denial)
  6: {hp:1.60,atk:1.54,def:4,agi:4},   // Thornwing (Flying Predator)
  17:{hp:2.05,atk:1.58,def:6,agi:3},   // Dewdrop Strider (Hydro Support)
  18:{hp:1.72,atk:1.68,def:5,agi:4},   // Dusk Moth (Flying Disruptor)
  1: {hp:2.05,atk:1.72,def:6,agi:1},   // Sporewick (Poison Hexer)
  19:{hp:2.15,atk:1.78,def:7,agi:1},   // Bramble Weaver (Snare Hexer)
  20:{hp:2.90,atk:1.60,def:9,agi:-2},  // Hollow Hive-Mother (Summoner)
  21:{hp:0.95,atk:1.42,def:3,agi:6},   // Burr Mite (Swarmer)
  4: {hp:2.95,atk:2.05,def:12,agi:-1}  // Mossback (Boss - stacks on boss 1.32x ATK)
 }[type]
 if(!cfg)return
 const subNode=!mode?Math.min(12,stage%13):0
 const nodeAtkMult=!mode?(1.0+subNode*0.045):1.08
 const earlyGrace=(!mode&&stage===0)?0.92:1.0
 a.hp=a.max=Math.max(24,Math.round(a.max*cfg.hp*(a.isSummon?0.58:1)))
 a.atk=Math.max(12,Math.round(a.atk*cfg.atk*nodeAtkMult*earlyGrace*(a.isSummon?0.84:1)))
 a.def=Math.max(0,a.def+cfg.def)
 a.agi=Math.max(6,a.agi+cfg.agi)
 a._b1Cd={}
}
function wildUnit(a,forcedType){
 if(!a.npc)return a
 let type=(forcedType!=null)?forcedType:creatureAt(stage,a.i,B.wave,a.boss),[name,,,,,trait,drop,kind]=species[type]
 a.name=name+(a.boss?' · Boss':'');a.gear={monster:type,kind};a.type=type
 B.drops.add(drop)
 if(type===13)a.revive=1
 if(type===8){a.def+=6;a.shield=10}
 if(type===2)a.agi+=3
 if(type===5)a.agi+=2
 applyBiome1ArchetypeStats(a,type)
 return a
}
const ENEMY_3STATE={
 0:{
  idle:imageOf('images/enemies/thornback-idle.webp?v=atlas76'),
  hit:imageOf('images/enemies/thornback-hit.webp?v=atlas76'),
  attack:imageOf('images/enemies/thornback-attack.webp?v=atlas76'),
  scale:435,
  glowCol:'#ffaa38',
  footY:0.915,
  maskSize:48,
  maskCx:0.4542,
  maskCy:0.5633,
  maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAABgIAAAAADgIAAAAAPgYAAAAAPAcAAAAAOAMAAAAAOAMAAAA/vg4AAAB//A4AABv/+A8AAA///B4AAD///nwAAD////gAAH////gAAH///8AAAP///4AAAf///wA4Af///yD4Af////fwA/////fgA////f+AA/////4AA/////oAA///z/gAA///5/gAA/////gAA////fgAAf///PAAAf///vAAA9//PvAAA58fHmAAA778PEAABz7sHAAABzwMHAAADjwPHgAAHngAH4AACHgAAwAAAPAAAAAAABAAAAAAAAAAAAAAAAAAAAAA'
 },
 1:{
  idle:imageOf('images/enemies/sporewick-idle.webp'),
  attack:imageOf('images/enemies/sporewick-attack.webp'),
  hit:imageOf('images/enemies/sporewick-hit.webp'),
  scale:325,
  glowCol:'#98ff5c',
  footY:0.868,
  maskSize:48,maskCx:0.4443,maskCy:0.5153,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAAADgADgAAAP4APwAAA/8AfwAAA/+Af4AAB//gf4AABP/wP4AAAP/8P4AAAf//HgAAAf//3AAAB///2AAAD///mAAAH///HAAAH//8OAAAH//wMAAAA//wMAAAAf/4IAAAAf/4cAAAA//88AAAB///8AAAB///8AAAB///4AAAB///wAAAB///wAAAB//8QAAAB//8QAAAD//8QAAAD//+QAAAH//+wAAAH//8wAAAH//8gAAAH//8gAAAG//wgAAAGPDwgAAAAPD5gAAAAfgxgAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'
 },
 4:{
  idle:imageOf('images/enemies/mossback-idle-strip.webp'),
  idleFrames:24,
  idleCols:6,
  idleRows:4,
  idleFps:18.5,
  attack:imageOf('images/enemies/mossback-cast-grid.webp'),
  atkFrames:16,
  atkCols:4,
  atkRows:4,
  atkFps:24.0,
  attack2:imageOf('images/enemies/mossback-attack2-grid.webp'),
  atk2Frames:20,
  atk2Cols:5,
  atk2Rows:4,
  atk2Fps:22.0,
  hit:imageOf('images/enemies/mossback-guard-grid.webp'),
  hitFrames:12,
  hitCols:4,
  hitRows:3,
  hitFps:21.5,
  p2:{
   idle:imageOf('images/enemies/mossback-p2-idle.webp'),
   attack:imageOf('images/enemies/mossback-p2-attack.webp'),
   hit:imageOf('images/enemies/mossback-p2-hit.webp'),
   glowCol:'#6bff8a'
  },
  scale:525,
  glowCol:'#ffb84a',
  footY:0.938,
  maskSize:48,maskCx:0.4598,maskCy:0.5335,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAACAAIAAAAGAAEAAAAmgAGAAAAnAAOwAAA2CAHwAAA/CAjgAAAf2A3AAAAD/A/wAAAD///gAAAB//kAAABH//gAAAHP//gAAAB///wAAAB///4AAAD///8AAAD///+AAAD///+AAAH///+AAAP///+AAAP///+AAAP///+AAD////+AAD/////wAD/v///wAH/L///4AD/B///+AD/A/8//AD/B/8v/gB/x/+f/wB/7//D/wA/7//g/gA////wfAAf3//4GAAPn8f8AAAGP4H8AAAAfwH4AAAAfwH4AAAAfgH4AAAA/gP4AAAA/AP4AAAB/Af+AAAD/gf+AAAD/gAAAAAAmAAAAAAAAAAAAA'
 },
 6:{
  idle:imageOf('images/enemies/thornwing-idle-strip.webp'),
  idleFrames:8,
  idleFps:18.0,
  softBlend:false,
  flying:true,
  hoverY:118,
  attack:imageOf('images/enemies/thornwing-attack.webp'),
  hit:imageOf('images/enemies/thornwing-hit.webp'),
  scale:305,
  glowCol:'#b6ff54',
  footY:0.86,
  maskSize:48,maskCx:0.458,maskCy:0.4182,maskB64:'AAAAAAAAAGAAYAAAAPgAcAAAAP4AcAAAAH8AeAAAAH+A+AAAAH/A+AAAAH/g+AAAAD/g+AAAAD/w/AAAAB/4/AAAAB/4/AAAAA/8/AAAAB/+/AAAAA/+/AAAAA//fAAAAAf//AAAAAP//gyAAAH//6swAAB///qIAAAN//xAAAAB//xAAAA5//4AAAH9//wAAAP///wAAAP///wAAA///xwAAB///xgAAB///+AAAB//76AAAB/8xSAAAB/85aAAAD/5paAAAB/5JQAAAB/ZEQAAAB/REAAAAB8QEAAAABwSEAAAABgiAAAAAAggAAAAAAhAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'
 },
 14:{
  idle:imageOf('images/enemies/barkhide-sowbug-idle.webp'),
  curl:imageOf('images/enemies/sowbug-curl.webp?v=atlas75'),
  attack:imageOf('images/enemies/barkhide-sowbug-attack.webp'),
  hit:imageOf('images/enemies/barkhide-sowbug-hit.webp'),
  scale:410,
  glowCol:'#e8b85c',
  footY:0.868,
  maskSize:48,maskCx:0.4814,maskCy:0.4631,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAB8AAAAAAP/gAAAAB//8AAAAP//+AAAAP///AAAAf///AAAA////gAAB////wAAB////wAAD////wAAH////4AAP////4AAP////4AAf////4AAf////8AAf////8AAf////+AAf////8AAf////+AA/////8AA/////8AA//////AA//////gA////+/AA////8/gA////8fgAf///4fAAf///4fAAP///8fAAP///+fAAP///+OAAH////AAAH////AAAB//w/AAAB//A+AAAB/0A+AAAB+AA+AAAD8AA+AAAD8AA/gAAD4AAHAAACwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'
 },
 15:{
  idle:imageOf('images/enemies/acorn-lobber-idle.webp'),
  attack:imageOf('images/enemies/acorn-lobber-attack.webp'),
  hit:imageOf('images/enemies/acorn-lobber-hit.webp'),
  scale:355,
  glowCol:'#f0b35a',
  footY:0.868,
  maskSize:48,maskCx:0.4343,maskCy:0.5101,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAANgAAAAAAP4AAAAAAf4AAAAAA/4AAAAAB/4AAAAAB/8AAAAAA/8AAAAAA/8AAAAAA/+AAAAAA//zgAAAAf/7gAAAAPz/wAAAACA/wAAAAAA/+AAAAAA++AAAAAhf+AAAAAR//xgAAAP//5AAAAP//8AAAA///+QgAB////AAAD////gAAD////gAAH////wAAH////wAAH////wAAP////8AAP///+cAAP///5MAAP///+MAAH///vOAAD///jOAAD//xhgAAGDsxhgAAGDMZhgAAGDMdhgAAOHEOZgAB4GAGA8AAAMACAAAAAYADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'
 },
 16:{
  idle:imageOf('images/enemies/sap-mortar-idle.webp'),
  attack:imageOf('images/enemies/sap-mortar-attack.webp'),
  hit:imageOf('images/enemies/sap-mortar-hit.webp'),
  scale:400,
  glowCol:'#ffae34',
  footY:0.868,
  maskSize:48,maskCx:0.4857,maskCy:0.4838,maskB64:'AAAAAAAAAAAAGAAAAAAAPgAAAABgPwAAAABwf4AAAAAo/8AAAAD//8AAAAH//4AAAAP//wAAAAf//wAAAE///4AAAP///8AAAH///9gAAH////gAAH////AAAH////wAAH////gAAP////gAAP////gAAf////gAAf////gAAP////xAAP////5gAH////5gAH/////gAP/////gAf/////gAf/////AA//////AA//////AB//////AB//////AD//////gA//////wAf////8gAH////8AAH///8cAAHH/+cOAAODn+MOAAeHD/GHAA8HAPADgAAOAPgAAAAMADwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'
 },
 17:{
  idle:imageOf('images/enemies/dewdrop-strider-idle.webp'),
  attack:imageOf('images/enemies/dewdrop-strider-attack.webp'),
  hit:imageOf('images/enemies/dewdrop-strider-hit.webp'),
  scale:365,
  glowCol:'#7ceeff',
  footY:0.868,
  maskSize:48,maskCx:0.5011,maskCy:0.4769,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB4AAAAAAD8AAAAAA/8AAAAAB/8AAAAAD/8AAAAAD/8AAAAAH/4AAAAAP/gAAAAAP/gAAAAAf/ngAAAA//vwAAAB//vwAAAH/8/4AAAP/9/wAAAf///wAAA//+HAAAA///AAAAB///gAAAB//HwAAAD//A4AAAD//A4AAACfDB4AAAAeDHAAAAAZ/MAAAAAB/MAAAAABAEAAAAABACAAAAABADAAAAABABgAAAABABgAAAABAAeAAAABAAAAAAABgAAAAAABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'
 },
 18:{
  idle:imageOf('images/enemies/dusk-moth-idle-strip.webp'),
  idleFrames:8,
  idleFps:13.5,
  softBlend:false,
  flying:true,
  hoverY:132,
  attack:imageOf('images/enemies/dusk-moth-attack.webp'),
  hit:imageOf('images/enemies/dusk-moth-hit.webp'),
  scale:330,
  glowCol:'#9d8cff',
  footY:0.86,
  maskSize:48,maskCx:0.4508,maskCy:0.3912,maskB64:'AAAAAAAAAAAAAAAAAB8AAIAAAB+AAcAAAB/AAcAAAB/gA8AAAB/wA8AAAB/wB8AAAB/4B8AAAA/4D8AAAB/8D8AAAB/8H8AAAB/+H8AAAB/+P8AAAB/+P4AAAB//P4AAAA///4AAAA///4AAAAf//yAAAA///zAAAB///2AAAD///2AAAD///0AAAD///4AAAB///4AAAB///8AAAB///8AAAA///4AAAAf//4AAAAB//wAAAAB//wAAAAD//wAAAAD/+gAAAAD+WAAAAAD8gAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'
 },
 19:{
  idle:imageOf('images/enemies/bramble-weaver-idle.webp'),
  attack:imageOf('images/enemies/bramble-weaver-attack.webp'),
  hit:imageOf('images/enemies/bramble-weaver-hit.webp'),
  scale:390,
  glowCol:'#7dff7a',
  footY:0.868,
  maskSize:48,maskCx:0.4938,maskCy:0.4811,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH8AAAAAAP+B4AAAAP+DoAAAAH/HgAAAAP/GYAAAAP/E8AAAAP/M+AAAA//N8AAAA//M+AAAB//8UAAAB//04AAAB//H+AAAB//PeAAAAf/44AAAAH/jgAAAf3/+AAAA//+YAAAB//4AAAAD//5AAAAH///4AAAH///8AAAH///mAAAH//8mAAAH/8MiAAAH/8ExAAAH/0ERgAAH/EGQgAACGAGQgAAGGICQgAAEEICAAAAEEACAQAAMEACAYAAYEACAAAAAMADAAAAAIABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'
 },
 20:{
  idle:imageOf('images/enemies/hollow-hive-mother-idle.webp'),
  attack:imageOf('images/enemies/hollow-hive-mother-attack.webp'),
  hit:imageOf('images/enemies/hollow-hive-mother-hit.webp'),
  scale:455,
  glowCol:'#ffc857',
  footY:0.868,
  maskSize:48,maskCx:0.4543,maskCy:0.5506,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAQ4AAAAfA/8AAAA/P/+AAAA////AAAB////gAAB////gAAP////gAAf////gAA/////gAA/////wAB/////wAB/////4AB/////wAD/////wAD/////4AB/////4AB/////4AB/////wAB/////4AA/////8AAP////AAAH///fgAAG//7DAAAOHZ7DgAAMGZ5BgAAcGc5hwAA4OA8A8ADgMAcAMAAA4AfAAAAAwAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'
 },
 21:{
  idle:imageOf('images/enemies/burrmite-idle.webp?v=atlas75'),
  attack:imageOf('images/enemies/burrmite-attack.webp?v=atlas75'),
  hit:imageOf('images/enemies/burrmite-hit.webp?v=atlas75'),
  scale:245,
  glowCol:'#d99a4a',
  footY:0.961,
  maskSize:48,maskCx:0.4728,maskCy:0.5831,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAGBAAAAAM2RAAAAAO/7AAAAAH//gAAAA///7AAAO////AAAH///+AAAH////gAAP////oAB/////4AB/////wAAf////wAAf////6AB/////+AA/////8AA/////8AB/////+AA/////+AA/////+AA/////8AAf////8AAP////8AAP////+AAP/////AAf/////AA5////bgB4P/8fLgB4Oc8YDgPweY8OBwPAeAeAA8AA8AeAAMADwAHAAAABAAHgAAAAAADgAAAAAAAAAAAAAAAAAA'
 }
}
function decodeBitmask(b64,S){
 const bin=atob(b64),mask=new Uint8Array(S*S)
 for(let i=0;i<S*S;i++){mask[i]=(bin.charCodeAt(i>>3)>>(7-(i&7)))&1}
 return mask
}
function ensureEnemyMask(e3){
 if(!e3)return null
 if(e3._mask)return e3._mask
 if(e3.maskB64){
  const S=e3.maskSize||48
  e3._mask={size:S,data:decodeBitmask(e3.maskB64,S),cx:e3.maskCx??0.5,cy:e3.maskCy??0.55}
  return e3._mask
 }
 if(!e3.idle?.complete||!e3.idle.naturalWidth)return null
 try{
  const S=48,cv=document.createElement('canvas');cv.width=S;cv.height=S
  const cx=cv.getContext('2d')
  const cols=e3.idleCols||e3.idleFrames||1,rows=e3.idleRows||1,fw=e3.idle.naturalWidth/cols,fh=e3.idle.naturalHeight/rows
  cx.drawImage(e3.idle,0,0,fw,fh,0,0,S,S)
  const d=cx.getImageData(0,0,S,S).data,mask=new Uint8Array(S*S)
  let sumX=0,sumY=0,cnt=0
  for(let y=0;y<S;y++){
   for(let x=0;x<S;x++){
    const a=d[(y*S+x)*4+3]
    if(a>120){mask[y*S+x]=1;sumX+=x/S;sumY+=y/S;cnt++}
   }
  }
  e3._mask={size:S,data:mask,cx:cnt?sumX/cnt:0.5,cy:cnt?sumY/cnt:0.55}
  return e3._mask
 }catch{return null}
}
function enemy3StateDrawBox(a){
 const e3=ENEMY_3STATE[a?.type]
 if(!e3)return null
 const drawSize=(a.size||0.42)*UNIT_SCALE
 const h=drawSize*(e3.scale||420)
 const cols=e3.idleCols||e3.idleFrames||1
 const rows=e3.idleRows||1
 const fw=(e3.idle?.naturalWidth||0)/cols
 const fh=(e3.idle?.naturalHeight||0)/rows
 const aspect=(fw&&fh)?(fw/fh):1
 const w=h*aspect
 const hoverY=e3.flying?((e3.hoverY||118)+(a.flyAlt||0)):0
 return {e3,w,h,footY:e3.footY||0.96,hoverY}
}
function hitEnemyAlpha(a,px,py){
 const box=enemy3StateDrawBox(a)
 if(!box)return null
 const {e3,w,h,footY,hoverY}=box
 const m=ensureEnemyMask(e3)
 if(!m)return null
 const dir=a.dir??1
 const lx=(px-a.x)*dir
 const ly=py-(a.y-hoverY)
 const u=(lx+w*0.5)/w
 const v=(ly+h*footY)/h
 if(u<0||u>=1||v<0||v>=1)return false
 const S=m.size,gx=Math.floor(u*S),gy=Math.floor(v*S)
 return m.data[gy*S+gx]===1
}
function unitCenter(a){
 const box=enemy3StateDrawBox(a)
 if(box){
  const m=ensureEnemyMask(box.e3)
  const dir=a.dir??1
  const cx=m?a.x+((m.cx-0.5)*box.w)*dir:a.x
  const cy=m?(a.y-box.hoverY)-((box.footY-m.cy)*box.h):(a.y-box.hoverY)-box.h*0.46
  return [cx,cy]
 }
 return [a.x,a.y-(a.size||0.4)*122*heroGrow(a)]
}
function petArt(c,x,y,size,t,o){
 let k=o.monster,profile=o.portrait
 const e3=ENEMY_3STATE[k]
 if(e3&&e3.idle?.complete&&e3.idle.naturalWidth){
  let hit=o.hit||0,hitPose=o.hitPose||0,cast=o.kick||0,windup=o.windup||0,atkFlag=!!o.attacking
  let state='idle'
  if(!profile&&o.dbgPose){
   state=(o.dbgPose==='attack2')?'attack':o.dbgPose
  }else if(!profile&&(hitPose>0.02||hit>0.12))state='hit'
  else if(!profile&&(cast>0.08||windup>0.08||atkFlag))state='attack'
  const isP2=!profile&&(o.phase===2)&&!!e3.p2
  const srcSet=isP2?e3.p2:e3
  const glowCol=srcSet.glowCol||e3.glowCol||'#ffaa38'
  const wantAtk2=!isP2&&state==='attack'&&(o.altAttack||o.dbgPose==='attack2')&&e3.attack2?.complete&&e3.attack2.naturalWidth
  let img=e3.idle,useStrip=false,gridCols=1,gridRows=1,frames=1,animFps=e3.idleFps||8
  if(state==='hit'&&srcSet.hit?.complete&&srcSet.hit.naturalWidth){
   img=srcSet.hit
   if(!isP2&&(e3.hitFrames||1)>1){useStrip=true;frames=e3.hitFrames;gridCols=e3.hitCols||frames;gridRows=e3.hitRows||1;animFps=e3.hitFps||13}
  }else if(wantAtk2){
   img=e3.attack2
   if((e3.atk2Frames||1)>1){useStrip=true;frames=e3.atk2Frames;gridCols=e3.atk2Cols||frames;gridRows=e3.atk2Rows||1;animFps=e3.atk2Fps||16}
  }else if(state==='attack'&&srcSet.attack?.complete&&srcSet.attack.naturalWidth){
   img=srcSet.attack
   if(!isP2&&(e3.atkFrames||1)>1){useStrip=true;frames=e3.atkFrames;gridCols=e3.atkCols||frames;gridRows=e3.atkRows||1;animFps=e3.atkFps||13}
  }else if(isP2&&e3.p2.idle?.complete&&e3.p2.idle.naturalWidth){
   img=e3.p2.idle
  }else{
   img=e3.idle
   if((e3.idleFrames||1)>1){useStrip=true;frames=e3.idleFrames;gridCols=e3.idleCols||frames;gridRows=e3.idleRows||1;animFps=e3.idleFps||8}
  }
  const fw=img.naturalWidth/gridCols,fh=img.naturalHeight/gridRows
  let dir=o.dir??1
  let h=profile?126:size*(e3.scale||420),w=h*(fw/fh)
  const flyAlt=e3.flying?(o.flyAlt||0):0
  const baseHover=!profile&&e3.flying?((e3.hoverY||118)+flyAlt):0
  // Smooth Lissajous figure-8 hover (suppressed during active swoop/flight attacks so curves stay pure)
  const inAct=!profile&&!!o.inFlightAct
  const wingPulse=!profile&&e3.flying&&useStrip&&!inAct?sin(t*(e3.idleFps||10)/frames*Math.PI*2)*2.2:0
  const driftX=!profile&&e3.flying&&!inAct?sin(t*1.15+k*1.9)*14:0
  const driftY=!profile&&e3.flying&&!inAct?(sin(t*2.30+k*1.9)*7.5+wingPulse):0
  const jumpLift=!profile?(o.jumpY||0):0
  const hover=-baseHover+driftY-jumpLift
  c.save();c.translate(x,profile?131:y);c.scale(dir,1)
  if(!profile&&o.curled&&e3.curl?.complete&&e3.curl.naturalWidth){
   const bSz=h*0.74
   c.fillStyle='#140d1e88';c.beginPath();c.ellipse(0,-2,bSz*0.44,8,0,0,Math.PI*2);c.fill()
   c.save();c.translate(0,-bSz*0.46-jumpLift);c.rotate((o.curlSpin||0)*dir)
   c.imageSmoothingEnabled=true
   c.drawImage(e3.curl,-bSz*0.5,-bSz*0.5,bSz,bSz)
   c.restore()
   c.restore();return
  }
  if(!profile){
   if(!e3.flying){
    c.fillStyle='#140d1e77';c.beginPath();c.ellipse(0,-2,w*0.36,9,0,0,Math.PI*2);c.fill()
   }
   if(!(e3.flying&&inAct)){
    let gR=w*(state==='attack'?0.40:0.30)
    let g=c.createRadialGradient(driftX,-h*0.44+hover,6,driftX,-h*0.44+hover,gR)
    g.addColorStop(0,glowCol+(state==='attack'?'48':isP2?'44':'2c'))
    g.addColorStop(1,glowCol+'00')
    c.fillStyle=g;c.beginPath();c.arc(driftX,-h*0.44+hover,gR,0,Math.PI*2);c.fill()
   }
  }
  let br=sin(t*2.4+k*1.3)
  let sx3=1,sy3=1,ox=driftX,oy=hover,rot=0
  if(!profile){
   if(state==='hit'){
    if(!useStrip){
     let hpEase=o.dbgPose==='hit'?0.75:clamp(hitPose>0?hitPose/0.68:hit,0,1)
     let recoil=Math.sin(Math.min(1,hpEase*1.35)*Math.PI*0.5)
     ox=driftX-recoil*24;oy=hover-recoil*9;rot=-recoil*0.11;sx3=1-recoil*0.04;sy3=1+recoil*0.04
    }
   }else if(state==='attack'){
    if(!useStrip){
     let cAmt=o.dbgPose==='attack'||o.dbgPose==='attack2'?0.45:cast
     ox=driftX;oy=hover-cAmt*3;rot=(e3.flying?(o.flyRot!=null?o.flyRot:0.14):0)+cAmt*0.04;sx3=1+cAmt*0.03;sy3=1-cAmt*0.025
    }else if(e3.flying&&o.flyRot!=null){
     rot=o.flyRot
    }
   }else if(e3.flying){
    const bank=clamp((o.flyVx||0)*dir*0.00095,-0.22,0.22)
    const idleBank=inAct?0:cos(t*1.15+k*1.9)*0.045
    const aimTilt=o.flyTilt?0.16:0
    rot=inAct?(o.flyRot||0):(idleBank+bank+aimTilt)
   }else if(!useStrip){
    sx3=1-br*0.018;sy3=1+br*0.028;rot=sin(t*1.35+k)*0.016
   }
  }
  c.translate(ox,oy);if(rot)c.rotate(rot);c.scale(sx3,sy3)
  c.imageSmoothingEnabled=true
  if(useStrip){
   const fps=animFps
   let fA=0,fB=0,frac=0
   const usePP=state==='idle'&&e3.pingPong&&frames>2
   if(usePP){
    const seqLen=(frames-1)*2
    const phase=Math.abs(t*fps)%seqLen
    const sA=Math.floor(phase),sB=(sA+1)%seqLen
    fA=sA<frames?sA:(seqLen-sA)
    fB=sB<frames?sB:(seqLen-sB)
    frac=phase-sA
   }else{
    const phase=Math.abs(t*fps)%frames
    fA=Math.floor(phase)
    fB=(fA+1)%frames
    frac=phase-fA
   }
   const axA=(fA%gridCols)*fw,ayA=Math.floor(fA/gridCols)*fh
   const axB=(fB%gridCols)*fw,ayB=Math.floor(fB/gridCols)*fh
   const drawY=-h*(e3.footY||0.96)
   if(state==='idle'&&e3.softBlend&&fA!==fB){
    const sm=frac*frac*(3-2*frac)
    const prevA=c.globalAlpha
    c.globalAlpha=prevA*(1-sm*0.48)
    c.drawImage(img,axA,ayA,fw,fh,-w*0.5,drawY,w,h)
    c.globalAlpha=prevA*sm
    c.drawImage(img,axB,ayB,fw,fh,-w*0.5,drawY,w,h)
    c.globalAlpha=prevA
   }else{
    c.drawImage(img,axA,ayA,fw,fh,-w*0.5,drawY,w,h)
   }
  }else{
   c.drawImage(img,-w*0.5,-h*(e3.footY||0.96),w,h)
  }
  if(S.fx&&!profile){
   // Bramble Weaver: bright pulsing emerald arcane orb glow right on its held orb!
   if(k===19){
    const pulse=0.86+0.14*sin(t*4.8)
    const ox2=w*0.26,oy2=-h*0.56
    c.save();c.globalCompositeOperation='lighter'
    let og=c.createRadialGradient(ox2,oy2,1,ox2,oy2,w*0.13*pulse)
    og.addColorStop(0,'rgba(210,255,200,0.54)')
    og.addColorStop(0.40,'rgba(110,245,128,0.26)')
    og.addColorStop(1,'rgba(70,220,100,0)')
    c.fillStyle=og;c.beginPath();c.arc(ox2,oy2,w*0.13*pulse,0,Math.PI*2);c.fill()
    c.fillStyle='rgba(220,255,215,0.62)'
    for(let s=0;s<3;s++){let sa=t*4.2+s*2.1;c.beginPath();c.arc(ox2+cos(sa)*w*0.065,oy2+sin(sa)*w*0.065,1.8,0,Math.PI*2);c.fill()}
    c.restore()
   }
   // Mossback Boss: subtle warm breathing golden blooms on chest core, eyes, & antler runes
   if(k===4){
    const pulse=0.84+0.16*sin(t*3.2)
    c.save();c.globalCompositeOperation='lighter'
    const spots=[
     [w*0.03,-h*0.48,w*0.12*pulse,'rgba(255,204,88,0.42)','rgba(255,148,36,0)'],
     [w*0.05,-h*0.65,w*0.048*pulse,'rgba(255,226,112,0.42)','rgba(255,150,40,0)'],
     [-w*0.14,-h*0.77,w*0.052*pulse,'rgba(255,216,104,0.24)','rgba(255,180,50,0)'],
     [w*0.17,-h*0.76,w*0.052*pulse,'rgba(255,216,104,0.24)','rgba(255,180,50,0)']
    ]
    for(let [sx,sy,sr,c0,c1] of spots){
     let mg=c.createRadialGradient(sx,sy,1,sx,sy,sr)
     mg.addColorStop(0,c0);mg.addColorStop(1,c1)
     c.fillStyle=mg;c.beginPath();c.arc(sx,sy,sr,0,Math.PI*2);c.fill()
    }
    c.restore()
   }
   for(let j=0;j<4;j++){
    let a=(t*0.52+j*0.26)%1;c.globalAlpha=0.68*sin(a*Math.PI);c.fillStyle=j%2?glowCol:'#b6ff78'
    c.beginPath();c.arc(sin(j*2.4+t)*w*0.36,-h*(0.15+a*0.72),1.5+j*0.35,0,Math.PI*2);c.fill()
   }
  }
  c.restore();return
 }
 if(!fauna?.naturalWidth)return
 let [,sx,sy,w,h]=species[k],moth=[2,7,13].includes(k)
 let height=(profile?126:size*[248,280,255,195,253,248,263,205,213,240,234,235,271,261][k]),width=height*w/h
 let float=moth&&!profile?height*.15+6*sin(t*4):0
 let dir=o.dir??1
 c.save();c.translate(x,profile?131:y);c.scale(-dir,1)
 if(!profile&&!moth){c.fillStyle='#150e2377';c.beginPath();c.ellipse(0,0,width*.46,8,0,0,7);c.fill()}
 let hit=o.hit||0,cast=o.kick||0
 c.translate((hit-cast)*height*.1-(-1)*(o.windup||0)*height*.14,-float-hit*14)
 if(!profile)c.rotate((-1)*(o.windup||0)*-.19+hit*.15-cast*.105+(moth?.048*sin(t*3):.017*sin(t*2+k)))
 c.drawImage(k>=6?atlas6:fauna,sx,sy,w,h,-width*.5,-height,width,height)
 if(S.fx&&!profile){
  let hue=['#d4ff5c','#ffb844','#a4ffff','#ff9139','#59fff7','#ff7a8d'][k%6]
  for(let j=0;j<5;j++){
   let a=(t*.57+j*.23)%1;c.globalAlpha=.72*sin(a*Math.PI);c.fillStyle=hue
   c.beginPath();c.arc(sin(j*2.6+t)*width*.52,-height*a,1.3+j*.34,0,7);c.fill()
  }
 }
 c.restore()
}
function portraitOf(id,a){
 let e=$(id);if(!e?.width)return
 let c=e.getContext('2d');c.clearRect(0,0,134,134)
 ant(c,67,167,.65,1.4,{...a.gear,dir:a.team===0?1:-1,portrait:true})
}
function turnDelay(a,spent,skill){return (100+spent*.45-(skill===8?48:0))*20/(10+a.agi)}
function forecast(){
 let u=actor(),nodes=alive().map(a=>({a,at:a.at})),out=[]
 if(!nodes.length||!enemies(u).length)return []
 let first=nodes.find(n=>n.a===u)
 if(first)first.at+=turnDelay(u,(u.spSpentTurn||0)+(B.state==='ready'?costSkill(B.chosen):0),B.chosen)
 for(let i=0;i<5;i++){
  let n=nodes.reduce((a,b)=>a.at<=b.at?a:b)
  out.push(n.a);n.at+=turnDelay(n.a,0,-1)
 }
 return out
}
function orderBar(){
 let el=$('timeline');if(!el||!B||B.state==='end')return
 let queue=forecast(),u=actor(),all=queue.slice(0,4),key=u.i+'_'+all.map(a=>a.i+'-'+a.hp+'/'+a.max).join('/')
 if(key===B.orderCache)return
 B.orderCache=key
 if(!queue.length){el.innerHTML='';return}
 el.innerHTML=all.map((a,i)=>{
  let nm=a.name.replace(' · NPC','')
  return `<button class="turnChip ${a.team?'foe':'ally'} ${i===0?'first':''}" onclick="panToUnit(${a.i})" title="${i===0?'Next up':'Upcoming'} · ${nm} (${a.hp}/${a.max})"><span class="tc-port"><canvas width=134 height=134 id="turn${i}"></canvas></span></button>`
 }).join('')
 all.forEach((a,i)=>portraitOf('turn'+i,a))
}
function bestiaryHint(u){return u.type===undefined?'':species[u.type][5]+' • Drops '+matNames[species[u.type][6]]}


const matNames=['Ore','Heartwood','Silk','Star alloy','Boss shard','Amber resin','Shell plate','Spore cap','Moth wing','Sun seed','Rune stone','Ruby fang','Glow pollen','Sun cord','Ember jewel','Moon crystal','Gold','Gems']
const matKeys=['o','wood','silk','bar','fr','resin','plate','spore','wing','seed','rune','fang','dust','cord','ember','moon','g','d']
function initBench(v){
 for(let [i,k] of matKeys.entries())if(v[k]===undefined)v[k]=[0,8,6,1,0,6,2,2,2,2,0,0,1,1,0,0][i]||0
 v.shopEnd??=0;v.forgeEnd??=0;return v
}
function material(i,n=40){
 if(i===0)return money(2,n)
 if(i>=16)return money(i-16,n)
 return `<i aria-hidden=true class=ore5 title="${matNames[i]}" style="width:${n}px;height:${n}px;background-position:${i%4*100/3}% ${Math.floor(i/4)*100/3}%"></i>`
}
const extra=[
 [3,1,1,{0:4,1:2,16:20},'Temper ore into a stronger alloy for advanced gear.'],
 [2,3,1,{1:4,16:10},'Weave strands of heartwood into silk.'],
 [1,4,1,{0:2,16:20},'Exchange spare ore for timber.'],
 [-1,2,1,{1:2,2:1,5:1,16:15},'Recover 38 HP once per turn in combat.'],
 [17,2,2,{2:2,3:1,16:80},'Polish star alloy to make gems for upgrades.'],
 [12,3,1,{7:1,9:1,16:30},'Grind spore caps and sun seeds into luminous pollen.'],
 [13,2,1,{2:2,5:1,16:30},'Bind silk in warm resin for reinforced equipment.'],
 [14,1,3,{6:1,11:1,3:1,16:80},'Set a ruby fang into a plated shell for elite gear.'],
 [15,1,3,{8:1,10:1,12:1,16:80},'Fuse a rune and a wing to make a moon crystal.'],
 [10,1,2,{0:5,12:2,16:65},'Carve a rune stone from ore and glow pollen.'],
 [11,1,2,{6:2,5:3,16:65},'Transmute shell plates into a ruby fang.'],
 [5,2,1,{1:2,16:10},'Boil heartwood to extract amber resin.']
]
const COMP_OFFSET=5000
const product=i=>{const idx=extra.findIndex(e=>e[0]===i);return idx>=0?COMP_OFFSET+idx:-1}
function sourceOf(i){
 return ['Battle rewards and dismantling','Win battles, dismantle gear or exchange ore','Battle rewards, dismantling or weaving','Smelt in Components','Campaign bosses and the daily guardian','Win battles or boil heartwood','Briarhorn • Try stage 1','Sporewick • Try stage 2','Lunaflutter • Try stage 3','Cindergrub • Try stage 4','Mossback • Stage 13 or carving','Ruby Queen • Boss or transmutation','Grind spore caps with sun seeds','Bind silk and amber resin','Combine shell, fang and alloy','Combine wing, rune stone and pollen','Win battles or complete quests','Level up, open chests or polish alloy'][i]
}
function formula(id){
 if(id>=COMP_OFFSET&&id<10000){
  let [i,qty,lv,cost,info]=extra[id-COMP_OFFSET]
  return {name:(i<0?'Healing tonic':matNames[i])+(qty>1?' ×'+qty:''),cost,lv,info,i,qty}
 }
 let x=item(id),t=x.t,cost={0:3+t*3,1:x.slot?1+t:3+t,2:x.slot?2+t:1,16:35+45*t}
 if(t)cost[3]=t
 cost[6+(x.cid%4)]=1
 if(t>=1)cost[5]=t
 if(t>=2)cost[12+x.cid%2]=t-1
 if(t>=3)cost[14+x.cid%2]=1
 if(t===4)cost[4]=2
 const chk=canEquipItem(x)
 return {name:x.name,cost,lv:t+1,info:(x.slot?slots()[x.slot]:x.subType)+' · '+titleOf(x)+' · Lv.'+x.reqLv+' · Power '+x.power+(!chk.ok?' · '+chk.reason:'')}
}
function canPay(cost){return Object.keys(cost).every(j=>S[matKeys[j]]>=cost[j])}
function canMake(id){
 if(id<COMP_OFFSET&&typeof canCraftGear==='function')return canCraftGear(id).ok
 let f=formula(id);return S.forge>=f.lv&&canPay(f.cost)
}
function craft(id){
 if(id<COMP_OFFSET&&typeof craftGear==='function')return craftGear(id)
 if(!canMake(id))return
 let f=formula(id)
 for(let j in f.cost)S[matKeys[j]]-=f.cost[j]
 if(f.i===-1)S.potions+=f.qty
 else S[matKeys[f.i]]+=f.qty
 save();chime('metal');renderSmith();toast('Crafted '+f.name)
}
function recipeArt(id,n){
 if(id<COMP_OFFSET||id>=10000)return relic(item(id),n)
 let i=formula(id).i
 return i<0?art(23,n):material(i,n)
}

// ============================================================================
// STEP 3B: FORGE & WORKSHOP - state, lists and rules (the views are in 03b-forge-ui.js)
// Tabs: 0 = Anvil & Awaken | 1 = Craft & Arrows | 2 = Refine & Brew | 3 = Stockroom
// ============================================================================
let shop5=0,rec5=-1,filter5=0,op5=0,query5='',only5=false,ownedBp5=false,focus5=0,back5=null
let craftMode5=0,arrowSel5=0,refineTab5=0,stockCat5='all'

function _fIco(id,sz=24,fb='◆'){
 return (typeof hasAtlasIcon==='function'&&hasAtlasIcon(id))?atlasIcon(id,sz):`<span class="f3-fb" style="font-size:${Math.round(sz*0.72)}px">${fb}</span>`
}

function workshop(id=-1){
 back5=null;shop5=1;craftMode5=0;focus5=0;query5='';only5=false;filter5=0
 if(typeof id==='string'&&id.startsWith('arrow_')){
  craftMode5=1;const ai=ARROW_RECIPES.findIndex(r=>r.outId===id);arrowSel5=ai>=0?ai:0
 }else if(id>=0&&id<COMP_OFFSET){
  rec5=id
 }else{
  const list=craftRecipes3b();rec5=list[0]??-1
 }
 renderSmith()
}

function upgradeBench(id=-1){
 back5=null;shop5=0
 rec5=S.bag.includes(id)?id:S.bag.includes(S.eq[0])?S.eq[0]:(S.bag[0]??-1)
 selection=rec5;focus5=0;guard=false;query5='';filter5=0;op5=0;renderSmith()
}

function refineRoom(tab=0){
 back5=null;shop5=2;refineTab5=tab;renderSmith()
}

function stockroom(i=0){
 back5=null;shop5=3;stockCat5='all';query5='';focus5=Math.max(0,i||0);renderSmith()
}

function _wornCount3b(){
 if(!Array.isArray(S.inv))return 0
 let n=0
 for(const inst of S.inv){const x=item(inst.uid);if(x&&x.dur<x.maxDur)n++}
 return n
}

function anvilList3b(){
 const arr=S.bag.slice().sort((a,b)=>{
  const xa=item(a),xb=item(b)
  return Number(xb.isBroken)-Number(xa.isBroken)||Number(inUse(b))-Number(inUse(a))||xb.tier-xa.tier||xb.u-xa.u||a-b
 })
 return arr.filter(uid=>{
  const x=item(uid);if(!x)return false
  if(filter5===1&&!inUse(uid))return false
  if(filter5===2&&x.slot!==0)return false
  if(filter5===3&&!(x.slot>=2&&x.slot<=6))return false
  if(filter5===4&&!(x.dur<x.maxDur))return false
  return !query5||x.name.toLowerCase().includes(query5.toLowerCase())
 })
}

function craftRecipes3b(){
 const arr=ITEM_CATALOG.filter(c=>c.source==='craft'||c.source==='market'||c.source==='boss'||c.source==='arena')
  .map(c=>c.cid)
  .sort((a,b)=>{
   const xa=item(a),xb=item(b)
   const ha=hasBlueprint(xa.id)?1:0,hb=hasBlueprint(xb.id)?1:0
   const ca=canCraftGear(a).ok?1:0,cb=canCraftGear(b).ok?1:0
   return cb-ca||hb-ha||xa.tier-xb.tier||a-b
  })
 return arr.filter(cid=>{
  const x=item(cid);if(!x)return false
  if(filter5===1&&x.slot!==0)return false
  if(filter5===2&&!(x.slot>=2&&x.slot<=6))return false
  if(filter5===3&&!(x.slot===3||x.slot===7))return false
  if(filter5===4&&!(x.slot===1||x.slot>=8))return false
  if(ownedBp5&&!hasBlueprint(x.id))return false
  if(only5&&!canCraftGear(cid).ok)return false
  return !query5||x.name.toLowerCase().includes(query5.toLowerCase())
 })
}

function filterSmith(c,q,ready){
 filter5=c;query5=q;only5=!!ready;guard=false
 if(shop5===0)rec5=anvilList3b()[0]??-1
 else if(shop5===1&&craftMode5===0)rec5=craftRecipes3b()[0]??-1
 renderSmith()
}

function setRec5(i){rec5=i;guard=false;renderSmith()}

const operations=['Enhance','Awaken','Socket','Refine','Enchant','Evolve']

function applyUpgrade3b(){
 if(shop5!==0||!S.bag.includes(rec5))return
 const x=item(rec5);if(!x)return
 const mapOp=[0,-1,1,2,3,4][op5]
 if(mapOp<0)return
 const cap=maxEnhanceRankForMastery(S.forgeMastery||0)
 if(mapOp===0&&x.u>=cap){toast(`Forging Mastery Lv.${Math.min(5,(S.forgeMastery||0)+1)} required to exceed +${cap}`);return}
 const risk=mapOp===0&&x.u>=5&&x.u!==8&&x.u<12
 const work=()=>{
  selection=rec5;const old=item(rec5).u;guard=guard&&risk
  act(2,mapOp)
  if(mapOp!==0){toast((op5===3&&refineKind(x)==='reinforce'?'Reinforce':operations[op5])+' done: '+item(selection).name);chime('metal')}
  else if(item(rec5).u!==old)chime('metal')
  if(mapOp===4){rec5=selection;op5=0;query5='';filter5=0}
  guard=false;renderSmith()
 }
 const run=()=>fgWork(work)
 if(mapOp===2&&(x.ref||0)||risk&&!guard){
  gameConfirm(mapOp===2?'Replace the bonus?':'Enhance without protection?',mapOp===2?'The new roll replaces the old bonus, even if it is lower.':'If it fails, this piece drops one rank.',run,mapOp===2?'Roll again':'Enhance',true)
  return
 }
 run()
}

function craftRefined(idx){
 const r=REFINED_RECIPES[idx];if(!r)return
 const curRank=(S.craftSkills&&S.craftSkills[r.skill])||0
 if(curRank<r.reqRank)return toast('Requires '+r.skill+' Lv.'+r.reqRank)
 const costMap={...r.inputs,gold:r.gold}
 if(!spendMats(costMap))return toast('Missing ingredients or gold')
 addMat(r.outId,r.qty)
 addCraftXp(r.skill,22+r.reqRank*12)
 save();chime('metal');renderSmith();toast('Refined '+(MAT_BY_ID[r.outId]?.name||r.outId)+' ×'+r.qty)
}
