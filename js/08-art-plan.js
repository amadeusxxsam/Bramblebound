// Bramblebound 0.9 - Which pictures are needed when, v183. Has to be the last of the game's scripts; the pictures themselves come from 00-art-loader.js.
// A fight waits, behind the travel picture or a small sign, until the ground, the sky and every creature on the field are there.
// Skill effects, helpers and the next foes follow in the background. In the village the next stage of the map is fetched ahead.

/* ---------- What belongs to what ---------- */
// The flipbooks of each class's skills (Ranger, Mage, Guardian, Healer, Bombardier, Necromancer). One that is missing here still loads when it is first drawn.
const CLASS_REELS=[['gale_phantom'],['abszero','meteor'],['seismic_fist','seismic_shatter','monolith','bastion'],['worldtree','sprite','plague_thorns'],['cluster','rocket','napalm','turret','kamikaze','bomber'],['scythe','hollow','plague_thorns','mc_strings','mc_vortex']]
// Creatures that call or turn into others
const ART_HELPERS={20:[21],22:[33],32:[33],34:[45,37],44:[45],46:[58,57,59],55:[58,59],56:[57],58:[59],60:[72]}
const ART_POSES=['idle','attack','attack2','hit','walk','curl','rise']
const artOf=t=>{const e=ENEMY_3STATE[t];return e?[...ART_POSES.map(k=>e[k]),...ART_POSES.map(k=>e.p2?.[k])].filter(Boolean):[fauna,atlas6]}
const artHero=job=>Object.values(HERO_RIGS[job??0]?.parts||{}).concat(HERO_RIGS[job??0]?.headCap||[])
const artUnder=dir=>[...ART.all].filter(([url])=>url.startsWith(dir)).map(([,im])=>im)
const artReels=classes=>classes.flatMap(c=>[...(CLASS_REELS[c]||[]).map(k=>animSheets[k]),...(c===5?HUSK_ART:[])])

/* ---------- A fight ---------- */
// Everything the first look at the field shows
function artField(){
 const b=clamp(B.biomeIdx??0,0,7),l=[B.arenaBg?arenaBg():(B.isNight?BIOME_NIGHT_BG_ARTS:BIOME_BG_ARTS)[b],BIOME_LAND_ARTS[B.landIdx??b],BIOME_PROP_ARTS[b],...Object.values(vfxSheets)]
 for(const o of B.propLayout||[])l.push(BIOME_PROP_ARTS[o.b??b])
 for(const p of B.props||[])l.push(BIOME_PROP_ARTS[(HARVEST_ART[p.type]||HARVEST_ART.log)[b][0]])
 for(const u of B.units)l.push(...(u.gear?.monster!==undefined?artOf(u.gear.monster):artHero(u.gear?.job)))
 return [...new Set(l.filter(Boolean))]
}
// What it will show later: the heroes' skills, helpers, effects, and in the arena the other creatures of the biome
function artLater(){
 const l=[],kits=B.units.filter(u=>!u.npc||u.kit).flatMap(u=>kitOf(u).classes||[])
 l.push(...artReels([...new Set(kits)]),...artUnder('images/projectiles/'))
 for(const u of B.units)for(const t of ART_HELPERS[u.type]||[])l.push(...artOf(t))
 l.push(...reels8.filter(Boolean))
 if(B.run&&B.arenaBg)for(const b of new Set([B.run.biome,mode===13?clamp(B.run.biome+1,0,arTop()):runBiome(B.run.from,B.wave+1)]))if(ARENA_BIOMES()[b]){const {boss,all}=arFoes(b);for(const t of [...all,boss])l.push(...artOf(t));l.push(BIOME_PROP_ARTS[b])}
 if(B.run&&!B.isNight)l.push(ARENA_BG_NIGHT,BIOME_LAND_ARTS[9])
 return l
}
const ART_PATIENCE=20000 // after so long the fight begins anyway, on a very bad line
let artFight=null
// Asked by frame() before every step: true while the fight has to wait
function artHold(){
 if(!B){if(artFight){artFight=null;artSign(false)}return false}
 const key=[B.biomeIdx,B.landIdx,B.isNight,B.training,...B.units.map(u=>u.type??'h'+(u.gear?.job??0))].join()
 if(artFight?.b!==B||artFight.key!==key){
  const list=artField();for(const im of list)if(im.art==='asleep')im.wake()
  artFight={b:B,key,list,from:performance.now(),open:false}
 }
 const f=artFight;if(f.open)return false
 const left=f.list.filter(im=>!artDone(im)).length,t=performance.now()-f.from
 if(left&&t<ART_PATIENCE){f.waited=true;artSign(t>140&&!M.firstChild&&!document.getElementById('battleVeil'),1-left/f.list.length);return true}
 f.open=true;artSign(false)
 if(f.waited){B.dirty=true;B.lo=B.hi=null;B.orderCache=null;faces();orderBar()} // the ground and the portraits were drawn without their pictures
 artWarm(artLater(),true)
 return false
}
// Runs f as soon as the field is ready
function artReady(f){if(artHold())setTimeout(()=>artReady(f),60);else f()}
function artSign(on,k=0){
 let e=document.getElementById('artSign')
 if(!on)return e?.remove()
 if(!e){e=document.createElement('div');e.id='artSign';e.setAttribute('role','status');e.innerHTML='<b>Getting the field ready</b><s><i></i></s>';G.append(e)}
 e.querySelector('i').style.width=Math.round(k*100)+'%'
}
// Nothing can be fired or walked behind the sign
addEventListener('keydown',e=>{if(document.getElementById('artSign')){e.stopImmediatePropagation();e.preventDefault()}},true)

/* ---------- The village ---------- */
// The stage of the map that comes next, and the map itself
function artStage(){
 const s=clamp(S.clears||0,0,103),b=Math.floor(s/13),sub=s%13,row=BOOK_BIOMES()[b]?.[sub]
 const types=[...new Set((row||[0]).flatMap(t=>[t,...(ART_HELPERS[t]||[])]))]
 return [...artHero(S.job),WORLD_MAP_IMG,(sub>=(b===3||b===4?4:8)?BIOME_NIGHT_BG_ARTS:BIOME_BG_ARTS)[b],BIOME_LAND_ARTS[b],BIOME_PROP_ARTS[b],imageOf(`images/ui/bg_victory_b${b}.jpg`),...types.flatMap(artOf),...Object.values(vfxSheets)].filter(Boolean)
}
const artVillage=()=>artWarm([...artStage(),...artReels(S.classes||[0])])
{
 const back=home
 home=function(...a){const out=back.apply(this,a);artHold();artVillage();return out}
}
artVillage()

/* ---------- The start screen ---------- */
// It stays until the village, the map and the next fight are there. Everything else keeps loading while you play. The screen itself is in index.html.
if(document.getElementById('startScreen')){
 const list=[...new Set(artStage())],from=performance.now();let page=document.readyState==='complete',fonts=false
 for(const im of list)if(im.art==='asleep')im.wake()
 addEventListener('load',()=>page=true) // the pictures and letters of the style sheet
 document.fonts?.ready.then(()=>fonts=true)
 const look=()=>{
  const done=list.filter(artDone).length
  startBar(.15+.65*done/list.length+(page?.2:0))
  if(done===list.length&&page&&(fonts||!document.fonts)||performance.now()-from>30000)startReady();else setTimeout(look,80)
 }
 look()
}
