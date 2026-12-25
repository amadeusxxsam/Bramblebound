'use strict';
const sprites={},spriteKeys=["visor2", "hand11", "wing10f1", "bracelet1", "ring10", "wing11f6", "locks2", "wing10f3", "wing-10f6", "shut0", "face1", "glove10", "hand10", "wing11f7", "neck1", "wing10", "foot-10", "wing-11f7", "ring-11", "wing-11f2", "wing11f3", "wing-10f7", "wing-11f5", "ring-10", "wing10f7", "foot10", "foot11", "neck0", "wing-11f4", "shield1", "wing11f8", "wing11f4", "shut1", "wing-10f3", "domino1", "shut2", "tunic0", "wing-10f8", "wing10f2", "wing-11f8", "wing-10f1", "hand-10", "wing-10f5", "base1", "wing-11", "wing11f1", "wing-10f2", "visor1", "tunic1", "shield0", "wing10f8", "boot-10", "boot11", "glove-10", "glove-11", "bracelet0", "wing-11f3", "boot10", "wing10f5", "domino2", "ring11", "wing11", "wing-11f1", "wing11f5", "wing10f4", "base0", "boot-11", "wing-10f4", "locks1", "wing10f6", "visor0", "locks0", "face2", "foot-11", "wing11f2", "wing-11f6", "hand-11", "wing-10", "face0", "glove11", "domino0"],tintCache=new Map()
function imageOf(url){if(typeof Image==='undefined')return null;let im=new Image();im.src=url;return im}
const lootArt=imageOf('images/relics.webp'),terrainArt=imageOf('images/terrain.webp')
function getComputedArt(){return typeof getComputedStyle==='undefined'?'':getComputedStyle(document.documentElement).getPropertyValue('--relics').trim().replace(/^url\(["']?|["']?\)$/g,'')}
for(let n of spriteKeys)sprites[n]=imageOf('sprites/'+n+'.webp')
let look=1,holding=true

// === MODULAR CLASS HERO RIGS (Piece-by-Piece Modular Puppet System v113) ===
const _atlasCanvasImgs=[];
function drawAtlasOnCanvas(c,id,w,h){
 if(!id||typeof ICON_ATLAS==='undefined'||typeof ICON_SHEETS==='undefined')return false;
 const e=ICON_ATLAS[id];if(!e)return false;
 const s=ICON_SHEETS[e[0]];if(!s)return false;
 if(!_atlasCanvasImgs[e[0]]){_atlasCanvasImgs[e[0]]=imageOf(s[0]);}
 const im=_atlasCanvasImgs[e[0]];
 if(!im||!im.naturalWidth)return false;
 const cw=im.naturalWidth/s[1],ch=im.naturalHeight/s[2];
 c.drawImage(im,e[1]*cw,e[2]*ch,cw,ch,-w/2,-h/2,w,h);
 return true;
}

// How Pip holds each weapon. at = the point of the icon (0..1) that lies in his fist; s = size; r = turn; arm = extra arm turn.
// how: 'aim'   guns and crossbows: point exactly where he aims (r = the way the icon itself points, in radians above level)
//      'hang'  lanterns, censers: hang from the hand and swing, whatever the aim
//      'hover' orbs: float above the open, raised hand
//      (none)  bows, staves, hammers, axes, slings: gripped by the handle, leaning with the aim
const WEAPON_GRIPS={
 // bows: the wrapped middle of the wood, string towards him
 r0_sproutbow:{at:[.37,.41],r:.80,arm:-.24,flip:1},r0_twiglong:{at:[.38,.42],r:.80,arm:-.24,flip:1},r1_thornbow:{at:[.38,.42],r:.80,arm:-.24,flip:1},r1_heirloom:{at:[.37,.40],r:.80,arm:-.24,flip:1},
 r2_venombow:{at:[.39,.42],r:.80,arm:-.24,flip:1},r3_sunbow:{at:[.41,.43],r:.80,arm:-.24,flip:1},r4_starbow:{at:[.38,.41],r:.80,arm:-.24,flip:1},
 // crossbows and rifles: behind the trigger
 r1_swiftxbow:{at:[.34,.66],s:166,how:'aim',r:.76},r2_galebow:{at:[.33,.66],s:166,how:'aim',r:.78},r3_stormxbow:{at:[.33,.68],s:166,how:'aim',r:.72},
 b0_cog_lob:{at:[.30,.68],s:160,how:'aim',r:.80},b2_rico_gear:{at:[.36,.74],s:164,how:'aim',r:.76},b2_crater_can:{at:[.30,.70],s:156,how:'aim',r:.72},b3_chrono_cog:{at:[.36,.76],s:164,how:'aim',r:.72},b4_orbit_cog:{at:[.34,.76],s:168,how:'aim',r:.76},
 // pistols: the wooden grip
 b0_acorn_can:{at:[.18,.72],s:148,how:'aim',r:.56},b1_amber_can:{at:[.18,.76],s:148,how:'aim',r:.56},b1_gear_lnch:{at:[.17,.76],s:156,how:'aim',r:.68},b1_spark_lob:{at:[.17,.80],s:156,how:'aim',r:.62},b3_vulcan:{at:[.17,.80],s:152,how:'aim',r:.42},
 // throwing blades: by one end; the comet by its wrapped middle
 r0_barkrang:{at:[.17,.80],s:146,r:.12},r1_galerang:{at:[.17,.76],s:152,r:.12},r2_twinrang:{at:[.14,.78],s:152,r:.16},r4_comet:{at:[.66,.60],s:156,r:-.12},
 // slingshots: by the handle, fork up
 g0_berry_slg:{at:[.20,.80],s:158,r:-.28},g1_triple_slg:{at:[.20,.80],s:158,r:-.28},g2_thorn_slg:{at:[.20,.82],s:158,r:-.28},g4_star_slg:{at:[.17,.82],s:164,r:-.20},
 // hammers and axes: low on the handle
 g0_acorn_ham:{at:[.23,.77],s:176},g0_bark_axe:{at:[.24,.75],s:176},g1_shell_maul:{at:[.24,.75],s:182},g1_bramble_ham:{at:[.24,.76],s:182},g1_oath_axe:{at:[.19,.77],s:172},
 g2_quake_maul:{at:[.24,.75],s:182},g2_iron_axe:{at:[.25,.74],s:184},g3_titan_ham:{at:[.23,.76],s:184},g3_sun_axe:{at:[.28,.70],s:190},g4_worldbreak:{at:[.24,.75],s:184},
 // wands and rods
 m0_dew_wand:{at:[.27,.74],s:172},m0_oak_rod:{at:[.29,.72],s:184},m1_moth_wand:{at:[.26,.73],s:172},m1_spark_rod:{at:[.25,.74],s:176},m2_arc_wand:{at:[.28,.72],s:178},
 h0_seed_rod:{at:[.29,.71],s:184},h1_bloom_rod:{at:[.29,.71],s:184},h2_vital_rod:{at:[.29,.71],s:184},h4_eden_rod:{at:[.27,.73],s:184},n0_bone_wand:{at:[.29,.70],s:172},n1_crypt_wand:{at:[.29,.71],s:178},
 // staves and scythes: nearer the middle
 m1_rime_staff:{at:[.30,.70]},m2_glacier:{at:[.27,.73]},m3_aurora:{at:[.30,.70]},m4_chronos:{at:[.29,.71]},h1_seed_heir:{at:[.31,.69]},h2_sanct_staff:{at:[.30,.70]},h3_worldtree:{at:[.31,.70]},h3_sun_heart:{at:[.29,.71],s:176},
 n0_hex_staff:{at:[.33,.69]},n1_weaver_stf:{at:[.33,.68]},n2_void_staff:{at:[.32,.68]},n3_lich_stf:{at:[.32,.68]},
 n0_vine_scythe:{at:[.31,.69]},n1_spore_scy:{at:[.29,.70]},n2_venom_scy:{at:[.31,.69]},n4_eclipse:{at:[.28,.72]},n3_reaper:{at:[.34,.70],s:190,r:1.32,flip:1},
 // bells: by the handle
 h0_dew_bell:{at:[.24,.75],s:150},h1_amber_bell:{at:[.25,.76],s:150},h2_heart_bell:{at:[.29,.71],s:154},h4_soul_bell:{at:[.27,.73],s:154},
 // lanterns and censers: by the ring
 n1_soul_lant:{at:[.5,.09],s:140,how:'hang',arm:-.30},n2_wraith_lan:{at:[.5,.09],s:140,how:'hang',arm:-.30},n4_astral_lan:{at:[.5,.07],s:140,how:'hang',arm:-.30},
 h1_pollen_cen:{at:[.83,.13],s:136,r:-.80,how:'hang',arm:-.30},h0_herb_censer:{at:[.18,.85],s:140,r:1.85,how:'hang',arm:-.42},
 // orbs
 m0_glint_orb:{s:112,how:'hover'},m1_star_orb:{s:118,how:'hover'},m2_grav_orb:{s:124,how:'hover'},m3_solaris:{s:134,how:'hover'},m4_celestia:{s:134,how:'hover'}
};
function _weaponPose(id){
 // Mounted/Wheeled Cannons & Mortars: grounded artillery placed BEHIND the player
 if(id&&/mort|nova_can/i.test(id))return {size:224,rot:0.04,flipX:false,gx:96,gy:54,grounded:true,behind:true};
 const g=id&&WEAPON_GRIPS[id.replace(/^wpn_/,'')]||{at:[.28,.72]},how=g.how||'lean';
 return {size:g.s||(g.flip&&!g.how?180:190),rot:g.r??(how==='aim'?.785:how==='lean'?.02:0),flipX:!!g.flip,at:g.at||[.5,.5],how,arm:g.arm??(how==='hover'?-.42:0),grounded:false,behind:false};
}

// Exact match to ITEM_TIERS (0=Common, 1=Rare Blue, 2=Epic Violet, 3=Legendary Orange, 4=Astral Gold)
// Enhancement rank (+1..+12) amplifies intensity, rays, flares, flashes & particles while preserving true rarity hue!
function _weaponAuraPalette(rank,rar){
 const r=rar||0, u=rank||0;
 if(r<=0&&u<=0)return null;
 // Intensity tier 1..12 driven by both rarity floor and enhancement level
 const baseLvl=r>=4?9 : r===3?7 : r===2?5 : r===1?3 : 1;
 const lvl=Math.min(12, Math.max(baseLvl, baseLvl + Math.floor(u*0.65)));
 if(r>=4)return {core:'#ffffff',mid:'#ffd653',outer:'#f59e0b',spark:'#fff9c4',lvl}; // Astral (Gold)
 if(r===3)return {core:'#fff7ed',mid:'#ff9d3b',outer:'#ea580c',spark:'#fed7aa',lvl}; // Legendary (Amber/Orange)
 if(r===2)return {core:'#faf5ff',mid:'#d17aff',outer:'#9333ea',spark:'#f3d5ff',lvl}; // Epic (Violet/Purple)
 if(r===1)return {core:'#f0f9ff',mid:'#5fb8ff',outer:'#2563eb',spark:'#bae6fd',lvl}; // Rare (Azure Blue)
 return {core:'#ffffff',mid:'#e2e8f0',outer:'#94a3b8',spark:'#f8fafc',lvl};          // Enhanced Common (Silver)
}

// === ONE GLOW RULE FOR EVERYTHING PIP WEARS OR HOLDS ===
// 1. All glow is painted on one small layer that is laid BEHIND the finished hero: it can rim an item, never cover one.
// 2. Every item gets the same rim, measured in hero units, so it keeps its proportion at any drawing size.
// 3. Glows are blended, never added, so neighbours melt into each other instead of burning out to white.
let _aura=null;
function _glow(c,pal,fn,k=1){
 const A=_aura;if(!pal||!A||A.on)return;
 const q=A.q,m=c.getTransform(),z=A.k;
 A.on=A.used=true;q.save();
 q.setTransform(m.a*z,m.b*z,m.c*z,m.d*z,m.e*z,m.f*z);
 q.globalAlpha=1;q.shadowColor=pal.mid;q.shadowBlur=(14+pal.lvl*1.5)*A.u*k;
 try{fn(q)}finally{q.restore();A.on=false}
}

// Halo behind a held item (layer 'back', on the glow layer) and its small sparkles (layer 'front')
function drawWeaponVFX(c,t,size,rank,rar,layer,nightBoost=false){
 const pal=_weaponAuraPalette(rank,rar);
 if(!pal)return;
 const lvl=pal.lvl,night=nightBoost?1.15:1;
 if(layer==='back'){
  _glow(c,pal,q=>{
   q.shadowBlur=0;q.shadowColor='transparent';
   const r=size*(.36+lvl*.011)*(.97+.03*Math.sin(t*2.2))*night,g=q.createRadialGradient(0,0,0,0,0,r);
   g.addColorStop(0,pal.mid+'b0');g.addColorStop(.35,pal.mid+'6a');g.addColorStop(.7,pal.outer+'22');g.addColorStop(1,pal.outer+'00');
   q.fillStyle=g;q.beginPath();q.arc(0,0,r,0,Math.PI*2);q.fill();
  });
  return;
 }
 if(rar===1&&!(rank>0))return;
 c.save();c.filter='none';
 const mote=(x,y,r,a)=>{
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,pal.spark);g.addColorStop(.35,pal.mid+'99');g.addColorStop(1,pal.outer+'00');
  c.globalAlpha=a;c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
 };
 // Slow twinkles along the item
 const stars=lvl>=9?3:lvl>=6?2:1;
 for(let i=0;i<stars;i++){
  const tw=Math.pow(Math.max(0,Math.sin(t*(1.7+i*.3)+i*2.17)),3);if(tw<.08)continue;
  mote(Math.cos(i*2.39+t*.25)*size*.3,Math.sin(i*3.11-t*.2)*size*.3,(7+lvl*.45)*tw*night,.62*tw);
 }
 // Rising embers
 for(let j=0,n=3+Math.floor(lvl/3);j<n;j++){
  const life=(t*(.32+(j%3)*.09)+j*.29)%1,fade=Math.sin(life*Math.PI);
  mote(Math.sin(j*4.7+t*1.1)*size*.32,size*.32-life*size*.8,(3.6+(j%3)*1.1+lvl*.12)*fade*night+.01,.55*fade);
 }
 c.restore();
}

// === MODULAR EQUIPMENT SPRITE LOADER (Wings, Cloaks, Masks & Armor Sets v113) ===
const EQUIP_SPRITES={wings:{},cloaks:{},masks:{},helms:{},body:{},gloves:{},boots:{},sets:{}};
// Equipment art loader: a dropped request is retried, so one network hiccup can't leave a hero half-dressed until reload.
function equipImage(url){
 const im=imageOf(url);if(!im)return im;
 // A sprite counts as there only once it has fully arrived. Browsers report its size earlier, while it still draws as nothing: fitted copies
 // made at that moment would stay empty (an invisible item) until the next reload.
 const size=typeof HTMLImageElement!=='undefined'&&Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'naturalWidth');
 if(size)Object.defineProperty(im,'naturalWidth',{get:()=>im.complete?size.get.call(im):0});
 let tries=0;
 im.addEventListener('error',()=>{if(tries<4)setTimeout(()=>{im.src=url+'&retry='+tries},600*Math.pow(3,tries++));else console.warn('[Bramblebound] missing equipment image:',url)});
 return im;
}
function getWingSprites(id){
 if(!id||!id.startsWith('wng_'))return null;
 if(!EQUIP_SPRITES.wings[id]){
  const near=equipImage('images/equip/wings/'+id+'/near.png?v=atlas142');
  const far=equipImage('images/equip/wings/'+id+'/far.png?v=atlas142');
  EQUIP_SPRITES.wings[id]={near,far};
 }
 return EQUIP_SPRITES.wings[id];
}
function getCloakSprites(id){
 if(!id||!id.startsWith('clk_'))return null;
 if(!EQUIP_SPRITES.cloaks[id]){
  const back=equipImage('images/equip/cloaks/'+id+'/back.png?v=atlas142');
  const collar=equipImage('images/equip/cloaks/'+id+'/collar.png?v=atlas142');
  const spr=EQUIP_SPRITES.cloaks[id]={back,collar};
  // A cloak without its own CLOAK_FIT entry is resized to the Solar template, so its default fit applies at any image size
  if(!CLOAK_FIT[id]){
   back?.addEventListener('load',()=>{spr.back=_toTemplate(back,307,301)});
   collar?.addEventListener('load',()=>{spr.collar=_toTemplate(collar,234,117)});
  }
 }
 return EQUIP_SPRITES.cloaks[id];
}
// Trims empty margins, then redraws the art at the template size (exposes naturalWidth/Height like an <img>)
function _toTemplate(im,w,h){
 const iw=im.naturalWidth,ih=im.naturalHeight,cv=document.createElement('canvas');
 let x0=0,y0=0,x1=iw,y1=ih;
 try{
  cv.width=iw;cv.height=ih;const q=cv.getContext('2d');q.drawImage(im,0,0);const d=q.getImageData(0,0,iw,ih).data;
  let a=iw,b=-1,e=ih,f=-1;
  for(let y=0;y<ih;y++)for(let x=0;x<iw;x++)if(d[(y*iw+x)*4+3]>40){if(x<a)a=x;if(x>b)b=x;if(y<e)e=y;if(y>f)f=y}
  if(b>a&&f>e){x0=a;y0=e;x1=b+1;y1=f+1}
 }catch(err){/* pixels are unreadable when opened from file:// - use the whole image */}
 cv.width=w;cv.height=h;const q=cv.getContext('2d');q.imageSmoothingQuality='high';
 q.drawImage(im,x0,y0,x1-x0,y1-y0,0,0,w,h);
 cv.naturalWidth=w;cv.naturalHeight=h;return cv;
}
function getMaskSprite(id){
 if(!id||!id.startsWith('msk_'))return null;
 if(!EQUIP_SPRITES.masks[id]){
  EQUIP_SPRITES.masks[id]=equipImage('images/equip/masks/'+id+'.png?v=atlas142');
 }
 return EQUIP_SPRITES.masks[id];
}
// Helmet items are "<set id>_s2" (slot 2); their art is images/equip/helms/<set id>_helm.png. Returns null for anything else.
function helmKey(id){
 const k=id?String(id).replace(/_s2$/,'_helm'):'';
 return k.startsWith('set_')&&k.endsWith('_helm')?k:null;
}
function getHelmSprite(id){
 const k=helmKey(id);
 if(!k)return null;
 if(!EQUIP_SPRITES.helms[k]){
  EQUIP_SPRITES.helms[k]=equipImage('images/equip/helms/'+k+'.png?v=atlas142');
 }
 return EQUIP_SPRITES.helms[k];
}
// Body armor items are "<set id>_s4" (slot 4); their art is images/equip/body/<set id>_body.png.
function bodyKey(id){
 const k=id?String(id).replace(/_s4$/,'_body'):'';
 return k.startsWith('set_')&&k.endsWith('_body')?k:null;
}
function getBodySprite(id){
 const k=bodyKey(id);
 if(!k)return null;
 if(!EQUIP_SPRITES.body[k]){
  EQUIP_SPRITES.body[k]=equipImage('images/equip/body/'+k+'.png?v=atlas142');
 }
 return EQUIP_SPRITES.body[k];
}
// Gloves items are "<set id>_s5" (slot 5), or "glv_..." for pairs that belong to no set; their art is images/equip/gloves/<id>_gloves.png.
function glovesKey(id){
 const k=id?String(id).replace(/_s5$/,'_gloves').replace(/^(glv_.+?)(_gloves)?$/,'$1_gloves'):'';
 return /^(set|glv)_.+_gloves$/.test(k)?k:null;
}
function getGlovesSprite(id){
 const k=glovesKey(id);
 if(!k)return null;
 if(!EQUIP_SPRITES.gloves[k]){
  EQUIP_SPRITES.gloves[k]=equipImage('images/equip/gloves/'+k+'.png?v=atlas142');
 }
 return EQUIP_SPRITES.gloves[k];
}
// Boots items are "<set id>_s6" (slot 6); their art is images/equip/boots/<set id>_boots.png.
function bootsKey(id){
 const k=id?String(id).replace(/_s6$/,'_boots'):'';
 return k.startsWith('set_')&&k.endsWith('_boots')?k:null;
}
function getBootsSprite(id){
 const k=bootsKey(id);
 if(!k)return null;
 if(!EQUIP_SPRITES.boots[k]){
  EQUIP_SPRITES.boots[k]=equipImage('images/equip/boots/'+k+'.png?v=atlas142');
 }
 return EQUIP_SPRITES.boots[k];
}
// Where a boot stands on each leg, in knee-local units (origin = knee joint; bends with the knee). x = the middle of the shaft, y = the ground
// under the sole, thigh = [slim, x]: the thigh narrows a little and slides by x, so it goes down inside the boot. The boot replaces shin and foot.
const BOOT_LEGS={near:{x:0,y:52,rot:.05,thigh:[.78,-3]},far:{x:-6,y:54,rot:0,thigh:[.84,0]}};
// Per-pair fit. s is ONE scale for width and height, so nothing is ever stretched. x = the middle of the shaft's opening on the sprite (px).
// rim = front edge of the opening, left to right (px): the leg goes down into it, over the inside and behind this edge (and behind knee plates).
// cut = for tops closed by leaves: the leg goes behind the boot and ends at this height (px).
const BOOTS_FIT={
 set_c_fern_light_boots:   {s:.198,x:106,cut:85},
 set_c_briar_light_boots:  {s:.203,x:100,rim:[42,62,55,66,60,61,105,64,112,74,125,72,140,70,150,64,157,58]},
 set_c_bark_heavy_boots:   {s:.214,x:73,rim:[8,28,25,45,33,50,37,42,60,40,68,55,78,37,105,40,112,50,125,40,135,28]},
 set_c_acorn_heavy_boots:  {s:.214,x:64,rim:[5,48,15,60,29,62,38,42,55,24,90,3,122,28,128,45]},
 set_c_moss_robe_boots:    {s:.198,x:78,rim:[20,25,40,38,60,44,85,46,110,42,130,32,135,22]},
 set_c_dew_robe_boots:     {s:.198,x:78,rim:[20,22,33,33,55,38,80,40,92,38,100,48,112,46,118,40,128,32,133,20]},
 set_r_wasp_light_boots:   {s:.203,x:68,rim:[12,35,28,46,50,52,75,36,90,16,105,3,130,30,136,45]},
 set_r_wind_light_boots:   {s:.209,x:97,rim:[45,60,60,72,88,80,98,82,102,74,125,68,138,65,142,72,148,60]},
 set_r_sow_heavy_boots:    {s:.214,x:77,rim:[20,28,40,40,60,44,70,50,90,36,106,28,122,38,130,24]},
 set_r_amber_heavy_boots:  {s:.214,x:66,rim:[5,25,20,36,45,42,50,34,95,4,125,28,130,45]},
 set_r_moth_robe_boots:    {s:.198,x:82,rim:[20,25,35,37,60,44,88,48,98,52,112,68,118,60,125,45,133,38,140,25]},
 set_r_spore_robe_boots:   {s:.198,x:90,rim:[32,28,50,36,75,35,90,36,97,48,105,38,118,48,128,36,145,30,148,22]},
 set_e_sharpshot_boots:    {s:.198,x:78,rim:[22,20,40,34,65,40,78,38,85,32,122,22,126,40,135,26]},
 set_e_frostweave_boots:   {s:.2,x:78,rim:[28,32,45,42,70,46,95,50,105,40,114,26,125,45,135,32]},
 set_e_mossguard_boots:    {s:.214,x:70,rim:[5,45,30,30,50,38,60,42,75,38,85,25,102,3,130,30,138,45]},
 set_e_verdant_boots:      {s:.2,x:81,rim:[25,25,40,40,60,47,80,48,88,45,95,42,122,37,130,42,138,28]},
 set_e_pyro_boots:         {s:.203,x:102,rim:[45,25,60,33,85,38,110,38,140,34,157,25,160,20]},
 set_e_hollow_boots:       {s:.2,x:86,rim:[22,28,40,38,65,42,95,40,100,50,113,75,125,50,132,42,150,28]},
 set_l_sunstrider_boots:   {s:.203,x:95,rim:[40,40,60,50,85,62,95,52,120,42,145,45,150,42]},
 set_l_basalt_boots:       {s:.214,x:73,rim:[5,38,32,36,40,45,62,46,72,35,90,15,105,2,125,22,145,40]},
 set_l_dawnfire_boots:     {s:.198,x:86,rim:[25,25,40,35,65,40,92,42,102,46,118,48,128,40,140,38,148,25]},
 set_a_starwind_boots:     {s:.2,x:83,rim:[20,25,35,36,60,41,92,41,102,38,112,46,128,42,138,32,146,22]},
 set_a_celestial_boots:    {s:.214,x:100,rim:[45,40,60,50,78,52,85,42,110,22,133,3,160,30]},
 set_a_astralweave_boots:  {s:.2,x:84,rim:[25,25,40,38,65,45,85,45,98,50,118,52,130,42,140,40,144,28]}
};
const _bootFits={};
// Fitted pair: {cv,s,x,w,h,open,line} (line = where the leg ends on the sprite, px)
function getFittedBoots(id,im){
 const key=bootsKey(id);
 if(_bootFits[key])return _bootFits[key];
 const w=im.naturalWidth,h=im.naturalHeight,f=BOOTS_FIT[key]||{s:60/h,x:w*.38,cut:h*.2};
 return _bootFits[key]={cv:_bakeGear(key,im,w*f.s,h*f.s),s:f.s,x:f.x,w,h,open:!!f.rim,line:f.rim||[0,f.cut,w,f.cut]};
}
// Where a glove sits on each arm, in arm-local units (origin = shoulder pivot; turns with the arm). x,y = the elbow end of the upper arm, where
// the cuff starts; rot = lean of the forearm (the far one reaches forward); k = size against the near hand. The glove replaces forearm and hand.
const GLOVE_ARMS={near:{x:-23,y:30,rot:.07,k:1,flip:1},far:{x:11,y:35,rot:-.51,k:.95,flip:-1}};
// Per-pair fit. s is ONE scale for width and height, so nothing is ever stretched. at = the middle of the cuff's mouth on the sprite (px): it sits on the elbow.
// rim = front edge of an open cuff, left to right (px): the arm goes down into it, over the inside and behind this edge.
// skin = outlines of painted bare fingertips: they take the colour of the class (tint in HERO_RIGS).
// cut = for closed cuffs: the arm goes behind the glove and ends at this height (px), hidden by the cuff.
const GLOVES_FIT={
 glv_r1_forager_gloves:    {s:.275,at:[59,24],rim:[6,19,20,26,40,29,59,30,80,29,100,26,113,18]},
 set_c_fern_light_gloves:  {s:.275,at:[66,34],cut:52},
 set_c_briar_light_gloves: {s:.275,at:[69,28],cut:42},
 set_c_bark_heavy_gloves:  {s:.29,at:[62,38],cut:62},
 set_c_acorn_heavy_gloves: {s:.29,at:[62,42],cut:62},
 set_c_moss_robe_gloves:   {s:.275,at:[72,28],cut:44},
 set_c_dew_robe_gloves:    {s:.275,at:[59,36],cut:56},
 set_r_wasp_light_gloves:  {s:.28,at:[61,42],cut:68},
 set_r_wind_light_gloves:  {s:.285,at:[80,52],cut:76,skin:[[124,249,143,243,154,262,152,279,138,277,126,262],[26,275,40,282,56,284,60,290,82,288,86,290,114,285,114,324,26,324]]},
 set_r_sow_heavy_gloves:   {s:.29,at:[64,42],cut:64},
 set_r_amber_heavy_gloves: {s:.29,at:[67,44],cut:72},
 set_r_moth_robe_gloves:   {s:.26,at:[90,28],cut:50},
 set_r_spore_robe_gloves:  {s:.28,at:[78,58],cut:90},
 set_e_sharpshot_gloves:   {s:.265,at:[68,28],cut:52},
 set_e_frostweave_gloves:  {s:.28,at:[64,58],cut:92},
 set_e_mossguard_gloves:   {s:.29,at:[80,30],cut:56},
 set_e_verdant_gloves:     {s:.262,at:[82,30],cut:56},
 set_e_pyro_gloves:        {s:.285,at:[74,24],rim:[28,18,40,24,58,27,75,28,95,27,112,22,120,17]},
 set_e_hollow_gloves:      {s:.28,at:[60,26],rim:[5,20,20,28,32,38,50,33,65,32,78,30,92,38,100,30,112,18]},
 set_l_sunstrider_gloves:  {s:.275,at:[68,26],rim:[20,20,32,28,50,33,68,34,90,33,106,28,117,20]},
 set_l_basalt_gloves:      {s:.29,at:[61,26],rim:[16,22,35,28,38,38,50,34,72,33,82,38,88,28,105,22]},
 set_l_dawnfire_gloves:    {s:.275,at:[59,24],rim:[12,19,25,26,45,30,59,31,75,30,95,26,105,19]},
 set_a_starwind_gloves:    {s:.275,at:[59,24],rim:[12,20,25,27,45,32,60,33,80,31,98,26,108,19]},
 set_a_celestial_gloves:   {s:.285,at:[65,24],rim:[17,19,30,27,45,31,55,25,65,16,75,25,85,31,102,27,114,19]},
 set_a_astralweave_gloves: {s:.275,at:[59,24],rim:[12,20,25,27,45,32,60,33,80,31,98,26,108,19]},
};
const _gloveFits={};
// Fitted pair: {cv,s,at,w,h,open,line} (line = where the arm ends on the sprite, px)
function getFittedGloves(id,im,tint=null){
 const own=glovesKey(id),bare=tint&&GLOVES_FIT[own]?.skin,key=own+(bare?tint.join(''):'');
 if(_gloveFits[key])return _gloveFits[key];
 const w=im.naturalWidth,h=im.naturalHeight,f=GLOVES_FIT[own]||{s:89/h,at:[w/2,h*.11],cut:h*.17},cv=_bakeGear(key,im,w*f.s,h*f.s);
 if(bare){const q=cv.getContext('2d');q.save();q.setTransform(cv.width/w,0,0,cv.height/h,0,0);q.save();q.beginPath();for(const p of bare){for(let i=0;i<p.length;i+=2)q.lineTo(p[i],p[i+1]);q.closePath();}q.clip();
  ['color','multiply'].forEach((op,i)=>{q.globalCompositeOperation=op;q.fillStyle=tint[i];q.fillRect(0,0,w,h);});q.restore();q.globalCompositeOperation='destination-in';q.drawImage(im,0,0,w,h);q.restore();}
 return _gloveFits[key]={cv,s:f.s,at:f.at,w,h,open:!!f.rim,line:f.rim||[0,f.cut,w,f.cut]};
}
// One arm, bare or gloved. side = 'near' | 'far'
// fist: the fingers close round a handle (everything past the knuckles folds up). The fist holds HERO_FIST, measured along the forearm.
// bend: turn of the forearm at the elbow. k: bigger gloves for broader arms. HERO_PALM: under an orb the hand turns over and closes to a cup from the
// wrist on, palm to the orb: thumb and fingers rise around it (at = the middle of the cup, turn = how far the fingers rise).
const HERO_FIST={knuckles:59,fold:.5,at:[2,61]},HERO_PALM={wrist:44,end:88,turn:-1.75,at:[-12,62]},ARM_ELBOW={near:[-21,38],far:[16,42]},HERO_SKIN=['#b9642a','#7d3a17','#57200e'];
const armSpread=(side,k)=>GLOVE_ARMS[side].x*(k-1);
// Where a point of the forearm (x across, y along it from the elbow) lies, seen from the shoulder
function armPoint(side,rot,bend,p,k=1){
 const G=GLOVE_ARMS[side],E=ARM_ELBOW[side],dx=armSpread(side,k),cb=Math.cos(bend+G.rot),sb=Math.sin(bend+G.rot),c0=Math.cos(bend),s0=Math.sin(bend),gx=G.x-E[0],gy=G.y-E[1];
 const x=E[0]+dx+gx*c0-gy*s0+k*(p[0]*cb-p[1]*sb),y=E[1]+gx*s0+gy*c0+k*(p[0]*sb+p[1]*cb),c=Math.cos(rot),s=Math.sin(rot);
 return [x*c-y*s,x*s+y*c];
}
// Turns shoulder and elbow so that the point p of the forearm reaches (tx,ty) from the shoulder: [rot, bend]. The elbow points down and back.
function armReach(side,tx,ty,p,k=1){
 const G=GLOVE_ARMS[side],E=ARM_ELBOW[side],ex=E[0]+armSpread(side,k),ey=E[1],h=armPoint(side,0,0,p,k),fx=h[0]-ex,fy=h[1]-ey,a=Math.hypot(ex,ey),b=Math.hypot(fx,fy);
 const d=Math.min(a+b-.5,Math.max(Math.abs(a-b)+8,Math.hypot(tx,ty))),out=Math.acos(Math.max(-1,Math.min(1,(d*d-a*a-b*b)/(2*a*b)))); // angle between the two parts
 const bend=-out-(Math.atan2(fy,fx)-Math.atan2(ey,ex)),e=armPoint(side,0,bend,p,k);
 return [Math.atan2(ty,tx)-Math.atan2(e[1],e[0]),bend];
}
function drawHeroArm(c,im,a,x,y,rot,gloves,side,glow,o={}){
 const G=GLOVE_ARMS[side],E=ARM_ELBOW[side],bend=o.bend||0,z=gloves?o.k||1:1,ex=armSpread(side,z),atElbow=q=>{q.translate(E[0]+ex,E[1]);q.rotate(bend);q.translate(-E[0]-ex,-E[1]);};
 if(o.fist||o.palm){
  const fore=()=>{c.translate(x,y);if(rot)c.rotate(rot);if(bend)atElbow(c);c.translate(G.x+ex,G.y);c.rotate(G.rot);c.scale(z,z);},back=()=>{c.scale(1/z,1/z);c.rotate(-G.rot);c.translate(-G.x-ex,-G.y);if(bend){c.translate(E[0]+ex,E[1]);c.rotate(-bend);c.translate(-E[0]-ex,-E[1]);}};
  const piece=(clip,move,gl)=>{c.save();fore();if(clip[2])move();c.beginPath();c.rect(-300,clip[0],600,clip[1]-clip[0]);c.clip();back();drawHeroArm(c,im,a,0,0,0,gloves,side,gl,{bend,k:o.k,fore:o.fore,skin:o.skin});c.restore();};
  if(o.palm){
   const {wrist,end,turn}=HERO_PALM,n=11,h=(end-wrist)/n,p=o.palm;
   piece([-400,wrist+1],null,glow);
   for(let i=n-1;i>=0;i--)piece([wrist+i*h-.6,wrist+(i+1)*h+1.6,1],()=>{c.translate(0,wrist);c.scale(1-2*p,1);for(let j=0;j<=i;j++){c.rotate(-turn*p/n*(j<4?.6:1.23));if(j<i)c.translate(0,h);}c.translate(0,-wrist-i*h);},null);
   return;
  }
  const K=HERO_FIST.knuckles;piece([-400,K+.4],null,glow);
  piece([K,K+120,1],()=>{c.translate(0,K);c.scale(1,HERO_FIST.fold);c.translate(0,-K);},null);
  return;
 }
 if(!gloves){
  if(!bend)return drawRigPart(c,im,x,y,a.px,a.py,a.sx,a.sy,rot);
  c.save();c.translate(x,y);if(rot)c.rotate(rot);
  // each half is cut square to its own direction, and the round joint sits between them
  const half=(d,s)=>{c.beginPath();c.save();c.translate(E[0],E[1]);c.rotate(d);c.rect(-300,s>0?-1:-300,600,s>0?300:301);c.restore();c.clip();},[flesh,,ink]=o.skin||HERO_SKIN;
  if(!o.fore){c.save();half(Math.atan2(-E[0],E[1]),-1);drawRigPart(c,im,0,0,a.px,a.py,a.sx,a.sy);c.restore();
   c.beginPath();c.arc(E[0],E[1],7.6,0,Math.PI*2);c.fillStyle=flesh;c.fill();c.strokeStyle=ink;c.lineWidth=2.2;c.stroke();}
  atElbow(c);half(G.rot,1);drawRigPart(c,im,0,0,a.px,a.py,a.sx,a.sy);c.restore();return;
 }
 const g=gloves,k=g.s*G.k*z;
 const inGlove=(fn,q=c)=>{if(bend)atElbow(q);q.translate(G.x+ex,G.y);q.rotate(G.rot);q.scale(k*G.flip,k);q.translate(-g.at[0],-g.at[1]);fn(q);},draw=q=>q.drawImage(g.cv,0,0,g.w,g.h);
 const arm=()=>{
  c.save();
  const m=c.getTransform();inGlove(()=>{const l=g.line,n=l.length;c.beginPath();c.moveTo(-600,-900);c.lineTo(-600,l[1]);for(let i=0;i<n;i+=2)c.lineTo(l[i],l[i+1]);c.lineTo(600,l[n-1]);c.lineTo(600,-900);c.closePath();c.clip();});
  c.setTransform(m);if(bend){c.beginPath();c.arc(E[0],E[1],11,0,Math.PI*2);if(!o.fore){c.save();c.translate(E[0],E[1]);c.rotate(Math.atan2(-E[0],E[1]));c.rect(-300,-300,600,300);c.restore();}c.clip();}drawRigPart(c,im,0,0,a.px,a.py,a.sx,a.sy);
  c.restore();
 };
 c.save();c.translate(x,y);if(rot)c.rotate(rot);
 if(!g.open)arm();
 _glow(c,glow,q=>inGlove(draw,q));c.save();inGlove(draw);c.restore();
 if(g.open)arm();
 c.restore();
}

// Per-outfit fit, in torso units. s is ONE scale for width and height, so nothing is ever stretched. [cx,ry] = the middle of the
// collar and its front rim on the sprite (px): that point sits on Pip's neck (BODY_NECK) unless x / y move it.
// neck = the front rim of the collar opening, left to right (px): Pip's neck is drawn inside it and never over the cloth.
// pad = outline (px) of the near shoulder piece / armhole rim: it is drawn again over the near arm, so the arm comes out from under it.
// near / far = [x,y] move of each arm into this outfit's armhole or under its pauldron (default BODY_ARMS).
// hem = under a cloak, the height below which the far sleeve may show past the cape's edge (default 16, so sleeves stay under the cape).
// skirt = [from,to,add]: lengthens only the skirt cloth between two heights (px) by add px, easing in and out, so belts, chests and hem trims keep their shape.
const HERO_ARMS={near:{x:-38,y:-36},far:{x:22,y:-32}},HERO_WEAR={x:1,y:1,head:1,arm:1,leg:1}; // the shoulders the clothes were fitted to
const BODY_NECK={x:8,y:-47},BODY_ARMS={near:[9,6],far:[9,3]};
const BODY_FIT={
 set_c_fern_light_body:  {s:.445,y:-49,cx:134,ry:40,near:[5.2,8.8],far:[11.9,3.3],neck:[86,12,100,28,135,42,145,75,155,78,160,42,178,25,182,12],pad:[-5,30,40,5,82,-5,120,-5,120,165,62,165,60,145,62,130,60,115,62,105,56,92,60,80,57,75,60,62,45,62,33,64,22,61,8,53,-5,50]},
 set_c_briar_light_body: {s:.458,y:-49,cx:150,ry:40,near:[3.1,8.8],far:[12.9,3.3],neck:[102,12,112,28,145,42,160,75,172,78,178,42,196,25,198,12],pad:[-5,-5,120,-5,120,165,62,165,70,145,73,120,71,102,62,90,46,84,38,76,30,69,22,65,12,64,-5,60]},
 set_c_bark_heavy_body:  {s:.465,y:-54,cx:150,ry:48,near:[2.1,4.9],far:[16.6,-0.8],neck:[100,15,115,35,145,50,170,52,192,35,200,12],pad:[-5,-5,120,-5,120,165,62,160,72,140,76,120,75,98,60,88,50,75,44,50,28,42,30,60,28,82,-5,86]},
 set_c_acorn_heavy_body: {s:.475,y:-54,cx:130,ry:42,near:[0.5,3.4],far:[14,-0.1],neck:[84,12,95,28,120,40,150,42,170,35,178,22],pad:[24,-5,120,-5,120,175,40,175,50,155,58,132,60,108,57,80,47,62,35,53,24,52]},
 set_c_moss_robe_body:   {s:.47,y:-49,skirt:[205,345,28],cx:115,ry:44,near:[4.4,6.9],far:[12.4,3.6],neck:[68,10,85,28,110,50,135,68,150,55,160,30,162,10],pad:[-5,-5,120,-5,120,165,45,165,46,142,52,126,46,114,52,104,47,90,36,88,28,75,20,64,5,62,-5,62]},
 set_c_dew_robe_body:    {s:.508,y:-49,skirt:[205,345,8],cx:114,ry:44,near:[-0.2,4.6],far:[15.4,3.6],neck:[70,10,85,45,112,80,125,85,145,60,155,30,157,12],pad:[20,-5,120,-5,120,175,42,175,43,128,49,110,50,85,46,62,36,48,24,42]},
 set_r_wasp_light_body:  {s:.46,y:-49,cx:113,ry:38,near:[3.2,7],far:[12.4,3.7],neck:[74,12,88,28,112,38,118,60,128,60,138,35,150,22,152,14],pad:[26,-5,120,-5,120,175,32,175,36,138,47,120,52,95,49,70,40,50,28,44]},
 set_r_wind_light_body:  {s:.45,y:-49,skirt:[185,345,24],cx:143,ry:46,near:[6.3,4.9],far:[14.5,2.8],neck:[115,30,125,42,145,50,150,65,160,70,165,50,170,35],pad:[-5,20,60,-5,120,-5,120,165,75,165,62,148,60,132,38,142,12,132,-5,105]},
 set_r_sow_heavy_body:   {s:.485,y:-54,cx:121,ry:42,near:[-0.5,3.9],far:[14.6,0.4],neck:[76,12,90,30,115,42,140,43,160,35,167,22],pad:[26,-5,120,-5,120,175,30,175,38,148,49,125,53,100,50,72,42,52,28,46]},
 set_r_amber_heavy_body: {s:.485,y:-54,cx:121,ry:42,near:[-0.5,3.9],far:[14.6,0.4],neck:[76,12,90,30,115,40,140,42,160,35,167,22],pad:[26,-5,120,-5,120,175,28,175,36,160,47,135,51,105,49,78,40,56,28,50]},
 set_r_moth_robe_body:   {s:.508,y:-49,skirt:[190,345,6],cx:114,ry:40,near:[0.9,9.2],far:[15.4,3.6],neck:[74,10,90,30,112,40,122,62,132,62,140,38,152,25,154,12],pad:[-5,-5,120,-5,120,165,40,165,38,152,46,143,49,125,49,100,44,87,35,78,20,70,8,64,-5,58]},
 set_r_spore_robe_body:  {s:.497,y:-49,skirt:[215,340,12],cx:123,ry:44,near:[0.8,7],far:[15.4,3.7],neck:[72,8,88,35,115,55,125,68,145,68,155,45,170,25,175,8],pad:[-5,-5,120,-5,120,165,50,165,45,137,52,120,50,95,46,82,42,70,35,62,28,54,10,48,-5,42]},
 set_e_sharpshot_body:   {s:.46,y:-49,cx:111,ry:38,near:[3.2,7],far:[12.4,3.7],neck:[72,10,85,28,112,38,122,65,128,45,145,28,150,15],pad:[18,-5,120,-5,120,175,25,175,34,152,43,130,45,100,41,72,32,54,18,48]},
 set_e_frostweave_body:  {s:.513,y:-49,skirt:[205,340,16],cx:113,ry:52,near:[2.7,7.8],far:[15,3.4],neck:[84,30,95,45,118,60,122,72,130,58,140,42,142,30],pad:[-5,-5,120,-5,120,165,50,165,47,145,54,135,57,115,53,100,45,90,34,82,18,72,-2,66]},
 set_e_mossguard_body:   {s:.485,y:-54,cx:124,ry:55,near:[-0.5,1.5],far:[13.2,-0.7],neck:[65,15,72,35,95,50,125,62,155,60,175,40,182,20],pad:[10,-5,120,-5,120,165,25,165,28,145,36,118,42,95,43,75,38,58,30,50,10,40]},
 set_e_verdant_body:     {s:.518,y:-49,skirt:[225,345,4],cx:105,ry:40,near:[-1.2,8.6],far:[15.9,4.1],neck:[68,10,80,28,105,40,115,62,120,62,125,40,140,25,142,14],pad:[-5,-5,120,-5,120,165,25,165,26,142,34,130,39,108,37,88,30,78,26,66,18,58,8,48,-5,45]},
 set_e_pyro_body:        {s:.475,y:-52,cx:162,ry:77,near:[-2.9,-3.2],far:[18.8,0.4],neck:[115,42,125,60,150,75,185,78,205,65,208,48],pad:[-5,-5,120,-5,120,150,100,155,78,175,70,195,-5,190]},
 set_e_hollow_body:      {s:.465,y:-49,skirt:[215,340,56],cx:140,ry:62,near:[7,6.1],far:[17,2.9],neck:[90,35,110,60,155,90,175,70,190,40],pad:[-5,-5,120,-5,120,165,76,172,-5,180]},
 set_l_sunstrider_body:  {s:.435,y:-49,skirt:[215,345,30],cx:178,ry:38,near:[3.4,3.6],far:[14.3,2.6],neck:[142,10,155,28,180,38,192,60,200,40,213,22,215,12],pad:[-5,-5,120,-5,120,165,108,165,104,136,85,140,-5,140]},
 set_l_basalt_body:      {s:.47,y:-51,cx:169,ry:74,near:[-5.7,-2.3],far:[18.5,1.1],neck:[115,30,135,60,165,78,205,70,220,45,222,30],pad:[-5,-5,120,-5,120,120,92,140,80,164,-5,165]},
 set_l_dawnfire_body:    {s:.513,y:-49,skirt:[200,345,4],cx:119,ry:38,near:[1.6,10.6],far:[15.6,3.9],neck:[84,12,95,28,118,38,130,58,140,38,152,25,155,14],pad:[-5,-5,120,-5,120,165,52,165,50,136,58,125,62,105,58,93,45,85,32,73,18,58,8,50,-2,45]},
 set_a_starwind_body:    {s:.517,y:-49,skirt:[205,345,4],cx:107,ry:38,near:[1.6,9.2],far:[15.4,3.6],neck:[66,12,80,28,105,38,120,58,128,40,145,25,148,15],pad:[-5,-5,120,-5,120,165,45,165,40,132,48,120,52,100,50,92,38,80,28,68,18,58,8,46,2,36]},
 set_a_celestial_body:   {s:.47,y:-53,cx:167,ry:44,near:[-5.9,0.6],far:[19.2,-0.4],neck:[122,18,135,30,165,42,180,65,190,45,208,35,212,22],pad:[-5,-5,120,-5,120,165,88,165,80,158,-5,165]},
 set_a_astralweave_body: {s:.513,y:-49,skirt:[205,345,8],cx:112,ry:46,near:[1.6,9.5],far:[15.6,3.9],neck:[65,12,85,35,110,50,130,72,145,50,160,30,158,12],pad:[-5,-5,120,-5,120,165,52,165,55,130,61,115,60,98,56,90,40,80,28,71,12,60,-2,55]},
};
const _bodyFits={};
function _longSkirt(im,[a,b,add]){
 const w=im.naturalWidth,h=im.naturalHeight,cv=document.createElement('canvas'),q=cv.getContext('2d');cv.width=w;cv.height=h+add;
 const ease=y=>y<a||y>b?0:Math.min(1,(y-a)/30,(b-y)/30),step=1/2;let sum=0;for(let y=a;y<b;y+=step)sum+=ease(y)*step;
 const g=add/sum,map=[];let d=0;for(let y=0;y<=h;y+=step){map.push([d,y]);d+=(1+ease(y)*g)*step;} // [height on the long skirt, height on the art]
 for(let y=0,i=0;y<cv.height;y++){while(i<map.length-2&&map[i+1][0]<=y)i++;const [d0,s0]=map[i],[d1,s1]=map[i+1];q.drawImage(im,0,Math.min(h-1,s0+(y-d0)*(s1-s0)/(d1-d0)),w,1,0,y,w,1);}
 return cv;
}
// Fitted outfit in torso units: {cv,x,y,w,h,neck,pad,near,far}
function getFittedBody(id,im){
 const key=bodyKey(id);
 if(_bodyFits[key])return _bodyFits[key];
 const iw=im.naturalWidth,ih=im.naturalHeight,f=BODY_FIT[key]||{s:142/ih,cx:iw/2,ry:ih*.115},w=iw*f.s,h=(ih+(f.skirt?.[2]||0))*f.s;
 const x=(f.x??BODY_NECK.x)-f.cx*f.s,y=(f.y??BODY_NECK.y)-f.ry*f.s,pt=a=>a?a.map((v,i)=>(i%2?y:x)+v*f.s):null;
 return _bodyFits[key]={cv:_bakeGear(key,f.skirt?_longSkirt(im,f.skirt):im,w,h),x,y,w,h,neck:pt(f.neck||[iw*.3,0,iw*.4,ih*.09,iw*.6,ih*.09,iw*.7,0]),pad:pt(f.pad),near:f.near||BODY_ARMS.near,far:f.far||BODY_ARMS.far,hem:f.hem??16};
}
// Antenna crop under helmets, as fractions of the head sprites' height (290x319, same in all 4 expressions).
// The dome's crown is at .34, but the antenna roots are painted over the forehead down to .44. So the head is cut at
// HEAD_CAP_CUT and topped with head_cap.png (the same forehead without antennae). If the cap is missing, the cut is flat at .34.
const HEAD_ANTENNA_CUT=.34,HEAD_CAP_CUT=.464;
// Per-helmet fit, in head-local units (origin = head pivot, rotates with the head; drawn OVER the mask).
// s is ONE scale for width and height, so nothing is ever stretched. [u,v] is a point on the sprite (0..1) that lands on x,y.
// Sizes follow Pip's body: a metal shell is about .85 of the bare head's width (145) with the face inside scaled along, a hood's cape about as wide as the shoulders (105) plus drape.
// face = [scale, x, y] places Pip's face, always the original drawing in one piece, so that both eyes look out of the opening. In hoods it
// sits higher to centre the eyes: the collar hides the neck. inner = the hollow of the helmet as points
// [x,y,...], filled dark behind the face: no background can show between the face and the plates. lining = the same for hoods, as an
// ellipse [u,v,half width,half height]. open:true = crown / circlet: nothing is hidden, the mask shows in full.
// masks = {<mask id>:[scale,x,y]} adjusts one mask under this helmet only.
// size = scale of the whole head (face, mask and helmet together), from the neck: a metal shell ends up about as wide as the shoulders with the arms.
// dx = moves that whole head sideways, so the helmet is centred over the shoulders and does not hang over the far one.
// brim = for caps: masks show in full below this line, between ear = [left,right] (ribbons go under the cheek guards). jaw = masks are hidden below this line (default: under hoods, whose cape covers it). flipX mirrors art drawn facing left. cropAntennae:false keeps the antennae.
// Pip's head spans x=-75..70 and y=-117 (crown)..6 (chin); the eyes span x=-49..-1 and 45..66, y=-74..-29.
const HELM_FIT={
 set_c_fern_light_helm:  {size:.92,s:.63,u:.60,v:.39,x:7,y:-49,cropAntennae:true,face:[.80,-4,-8],lining:[.59,.39,.235,.27],tuck:[-84,67,17]},
 set_c_briar_light_helm: {size:.95,dx:-5,s:.42,u:.48,v:.58,x:-5,y:-64,cropAntennae:true,face:[.82,3,2],brim:-80},
 set_c_bark_heavy_helm:  {size:.96,dx:-8,s:.43,u:.50,v:.555,x:1,y:-61,cropAntennae:true,flipX:true,face:[.78,1,2],brim:-79,ear:[-66,68],inner:[36,-68,59,-66,57,-42,44,-42]},
 set_c_acorn_heavy_helm: {size:.96,dx:-7,s:.47,u:.513,v:.558,x:1,y:-61,cropAntennae:true,flipX:true,face:[.78,1,2],brim:-79,ear:[-66,68],inner:[36,-68,59,-66,57,-42,44,-42]},
 set_c_moss_robe_helm:   {size:.92,s:.62,u:.60,v:.405,x:7,y:-49,cropAntennae:true,face:[.80,-4,-8],lining:[.602,.40,.246,.31],tuck:[-84,72,17]},
 set_c_dew_robe_helm:    {size:.87,dx:-6,s:.385,open:true,u:.50,v:.40,x:-3,y:-88,cropAntennae:true},
 set_r_wasp_light_helm:  {size:.92,s:.62,u:.605,v:.53,x:7,y:-41,cropAntennae:true,face:[.80,-1,-6],inner:[35,-92,53,-86,58,-55,35,-55],lining:[.60,.53,.27,.20],tuck:[-78,71,17]},
 set_r_wind_light_helm:  {size:.92,s:.61,u:.61,v:.44,x:7,y:-48,cropAntennae:true,face:[.80,-3,-7],lining:[.61,.44,.28,.29],tuck:[-84,73,17]},
 set_r_sow_heavy_helm:   {size:.95,dx:-12,s:.437,u:.82,v:.47,x:60,y:-58.4,cropAntennae:true,face:[.736,3.8,2.3],inner:[-50,-54,59,-54,55,-26,32,-8,-44,-8]},
 set_r_amber_heavy_helm: {size:.96,dx:-10,s:.424,u:.88,v:.61,x:54.1,y:-39.6,cropAntennae:true,face:[.638,7,-5.2],inner:[-25,-53,60,-56,60,-26,46,3,34,4,0,1,-23,-9]},
 set_r_moth_robe_helm:   {size:.87,dx:-6,s:.45,open:true,u:.50,v:.60,x:-5,y:-90,cropAntennae:true},
 set_r_spore_robe_helm:  {size:.87,dx:-6,s:.45,open:true,u:.50,v:.50,x:-3,y:-107,cropAntennae:true},
 set_e_sharpshot_helm:   {size:.92,s:.57,u:.61,v:.53,x:7,y:-43,cropAntennae:true,face:[.80,-4,-5],inner:[35,-90,55,-84,59,-55,35,-55],lining:[.61,.53,.25,.20],tuck:[-85,73,17]},
 set_e_frostweave_helm:  {size:.87,dx:-6,s:.43,open:true,u:.50,v:.52,x:-3,y:-100,cropAntennae:true},
 set_e_mossguard_helm:   {size:.96,dx:-9,s:.44,u:.87,v:.615,x:52.6,y:-38.4,cropAntennae:true,face:[.631,5.3,-6],inner:[-23,-49,48,-49,45,-1,34,14,28,12,19,4,4,1,-16,-1]},
 set_e_verdant_helm:     {size:.87,dx:-6,s:.44,open:true,u:.50,v:.50,x:-3,y:-100,cropAntennae:true},
 set_e_pyro_helm:        {size:.96,dx:2,s:.403,u:.51,v:.52,x:-15.6,y:-38.8,cropAntennae:true,face:[.689,-7.2,-1],masks:{msk_t3_void:[1,0,12]}},
 set_e_hollow_helm:      {size:.92,s:.60,u:.565,v:.45,x:7,y:-48,cropAntennae:true,face:[.80,-2,-7],lining:[.575,.44,.25,.27],tuck:[-76,79,17]},
 set_l_sunstrider_helm:  {size:.92,s:.635,u:.565,v:.62,x:6,y:-45,cropAntennae:true,face:[.78,-1,-8],lining:[.575,.61,.25,.26],tuck:[-74,70,17]},
 set_l_basalt_helm:      {size:.98,dx:-8,s:.476,u:.88,v:.60,x:52,y:-38,cropAntennae:true,face:[.656,2.8,-4.4],inner:[-28,-52,51,-52,48,-1,36,15,28,14,18,4,-1,1,-20,-1]},
 set_l_dawnfire_helm:    {size:.87,dx:-6,s:.50,open:true,u:.50,v:.72,x:-5,y:-90,cropAntennae:true},
 set_a_starwind_helm:    {size:.92,dx:-4,s:.461,u:.97,v:.58,x:55.1,y:-38.4,cropAntennae:true,face:[.664,3.7,-3.5],inner:[-23,-52,55,-59,53,-18,42,-1,0,-1],jaw:14},
 set_a_celestial_helm:   {size:.95,dx:-5,s:.492,u:.97,v:.605,x:53.7,y:-38,cropAntennae:true,face:[.607,2,-7.6],inner:[-24,-52,48,-52,45,-1,30,12,26,10,18,4,7,1,-20,-1]},
 set_a_astralweave_helm: {size:.87,dx:-6,s:.45,open:true,u:.50,v:.62,x:-5,y:-92,cropAntennae:true}
};
const _gearBakes={};
// Draws a sprite (mirrored if asked) once at 3 px per unit; every frame then costs a single drawImage
function _bakeGear(key,im,w,h,flip){
 if(_gearBakes[key])return _gearBakes[key];
 const cv=document.createElement('canvas');cv.width=Math.ceil(w*3);cv.height=Math.ceil(h*3);
 const q=cv.getContext('2d');q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high';
 if(flip){q.translate(cv.width,0);q.scale(-1,1)}
 q.drawImage(im,0,0,cv.width,cv.height);
 return _gearBakes[key]=cv;
}
const _helmFits={};
function getFittedHelm(id,im){
 const key=helmKey(id);
 if(_helmFits[key])return _helmFits[key];
 const iw=im.naturalWidth,ih=im.naturalHeight;
 // Helmets without an entry are centred on the head at the average helmet size, in their own proportions
 const g=Math.min(172/iw,190/ih),f=HELM_FIT[key]||{s:g,u:.5,v:.60,x:0,y:-45,face:[.86,0,0]};
 const w=iw*f.s,h=ih*f.s,x=f.x-f.u*w,y=f.y-f.v*h,L=f.lining,[k,fx,fy]=f.face||[1,0,0];
 return _helmFits[key]={cv:_bakeGear(key,im,w,h,f.flipX),x,y,w,h,rot:f.rot||0,size:f.size||1,dx:f.dx||0,crop:f.cropAntennae!==false,open:!!f.open,face:k,fx,fy,brim:f.brim||0,ear:f.ear||[-120,120],jaw:f.jaw||(L?16:70),
  masks:f.masks||null,inner:f.inner||null,lining:L?[x+L[0]*w,y+L[1]*h,L[2]*w,L[3]*h]:null};
}
// A hood worn with a cloak: its own shoulder cape is inside the cloak, so only the hooded head shows. It sits in front of the cloak's collar just as
// the bare head does (the collar's back rim passes BEHIND it) and closes in a round, inked hem under the chin. Head-local units; tuck = [left x, right x, hem y].
const _hoodTucks={};
function hoodHem(q,key){const [l,r,y]=HELM_FIT[key].tuck||[-84,72,17];q.moveTo(l,-34);q.bezierCurveTo(l,-6,-40,y,-2,y);q.bezierCurveTo(34,y,r,-4,r,-34);}
function getTuckedHood(id,h){
 const key=helmKey(id);if(_hoodTucks[key])return _hoodTucks[key];
 const cv=document.createElement('canvas');cv.width=h.cv.width;cv.height=h.cv.height;const q=cv.getContext('2d');
 q.drawImage(h.cv,0,0);q.scale(cv.width/h.w,cv.height/h.h);q.translate(-h.x,-h.y);
 q.globalCompositeOperation='destination-in';q.beginPath();hoodHem(q,key);q.lineTo(300,-34);q.lineTo(300,-400);q.lineTo(-300,-400);q.lineTo(-300,-34);q.closePath();q.fill();
 q.globalCompositeOperation='source-atop';q.lineWidth=3.6;q.strokeStyle='#17110d';q.beginPath();hoodHem(q,key);q.stroke();
 return _hoodTucks[key]=cv;
}
// Per-mask fit, in head-local units (origin = head pivot, rotates with the head).
// The masks are drawn at Pip's 3/4 angle already, so they get ONE scale s for width and height: never stretched. at = [source px, source px] that lands on x,y.
// Pip's eyes sit wider apart than any mask's eye holes. Instead of stretching the mask, the eyes move to the holes:
// eyes = [near hole, far hole], each [centre x, centre y, half width, half height] in source px. Opaque lenses need none.
// face shrinks the head under masks that enclose it;
// helm = [scale,x,y] spreads a winged mask over the whole face under closed helmets: it ends at the outline of the face, tucked under the helmet;
// far = right limit of the mask under closed helmets, for a cheek guard that must not be sliced (default: the edge of the face);
// over = [first px, last px] of a veil's cloth: under a hood it hangs in front of the collar, from cheek to cheek, without its cords;
// rows = [first px, last px, vertical scale] shortens plain cloth between two rows (the veil), leaving its trims untouched.
const MASK_FIT={
 msk_t0_leaf:   {at:[147,180],x:-20,y:-51,s:.51,eyes:[[150,180,46,24],[263,180,32,24]]},
 msk_t0_bark:   {at:[140,189],x:-20,y:-51,s:.49,eyes:[[140,190,44,24],[268,187,31,24]]},
 msk_t1_wasp:   {at:[160,200],x:-2,y:-50,s:.49},
 msk_t1_moth:   {at:[148,190],x:-15,y:-50,s:.50,eyes:[[148,191,40,22],[250,189,30,22]],helm:[1.28,5,0]},
 msk_t2_hawk:   {at:[28,90],x:-76,y:-50,s:.465},
 msk_t2_weaver: {at:[188,20],x:5,y:-31,s:.46,rows:[70,215,.17],over:[45,318]},
 msk_t3_solar:  {at:[297,210],x:69,y:-49,s:.60,face:.92,far:76},
 msk_t3_void:   {at:[152,257],x:-16,y:-54,s:.485,eyes:[[152,258,46,34],[272,255,29,32]]},
 msk_t4_astral: {at:[145,168],x:-18,y:-51,s:.50,eyes:[[143,168,46,28],[263,168,33,28]],helm:[1.15,4,0]},
 msk_t4_eclipse:{at:[187,222],x:-10,y:-54,s:.48,eyes:[[186,222,42,24],[298,221,29,22]]}
};
// Where the eyes are on the head sprites: [centre x, centre y, half width, half height, pupil x]. Same in all 4 expressions.
const HEAD_EYES=[[-25,-51,27,27,-22],[55,-51,13,27,54.5]];
const _maskFits={};
function getFittedMask(id,im){
 if(_maskFits[id])return _maskFits[id];
 const iw=im.naturalWidth,ih=im.naturalHeight,g=180/iw;
 // Masks without an entry keep their proportions and use typical eye-hole positions (about 43% and 77% across, 55% down)
 const f=MASK_FIT[id]||{at:[iw*.43,ih*.55],x:-21,y:-52,s:g,eyes:[[iw*.43,ih*.55,iw*.13,iw*.075],[iw*.77,ih*.55,iw*.09,iw*.075]]};
 let src=im,h=ih*f.s;const w=iw*f.s,x=f.x-f.at[0]*f.s,y=f.y-f.at[1]*f.s;
 if(f.rows){
  const [a,b,k]=f.rows,m=(b-a)*k/f.s,cv=document.createElement('canvas');cv.width=cv.naturalWidth=iw;cv.height=cv.naturalHeight=Math.ceil(ih-(b-a)+m);
  const q=cv.getContext('2d');q.imageSmoothingQuality='high';
  q.drawImage(im,0,0,iw,a,0,0,iw,a);q.drawImage(im,0,a,iw,b-a,0,a,iw,m);q.drawImage(im,0,b,iw,ih-b,0,a+m,iw,ih-b);src=cv;h=cv.height*f.s;
 }
 const eyes=f.eyes?f.eyes.map(([ex,ey,rx,ry])=>[x+ex*f.s,y+ey*f.s,rx*f.s,ry*f.s]):null;
 return _maskFits[id]={cv:_bakeGear(id,src,w,h),x,y,w,h,eyes,face:f.face||1,helm:f.helm||null,far:f.far||0,over:f.over?f.over.map(v=>x+v*f.s):null};
}// Where the back cape hangs on the rig (x and width are per cloak, in CLOAK_FIT).
const CAPE_POSE={y:-54,px:.56,py:.06,sy:.68,rot:.11};
// Per-cloak fit. x / sx place the back cape so it spans both shoulders and hides the tail joint.
// knots shape the shoulder piece so it starts and ends exactly on that cape's own shoulder outline;
// each knot pins one collar.png column: [sourceX 0..1, source row (px), rigX, rigY, vertical scale].
// Order: near-left tip (on the cape edge) -> up the near shoulder -> clasp on the sternum -> over the far shoulder.
// The far shoulder turns away from us, so there the cloth keeps its natural width and is cut by `edge` (the shared cape / shoulder
// outline, neck to hem) and inked with `ink`: it wraps out of sight instead of squeezing its tip into view.
// The knots are measured against the cape pose: if you change x, sx or CAPE_POSE, move the outer knots with it.
const CLOAK_FIT={
 clk_t1_fern:{x:-16,sx:.86,knots:[[0,63,-93.3,-19.7,.9],[.05,52,-85.8,-31.3,.95],[.1,45,-78.4,-42.9,.95],[.15,39,-70.8,-52.6,.9],[.2,34,-59.4,-59.2,.86],[.25,25,-50.9,-65.3,.78],[.31,11,-24,-63,.62],[.38,80,-2,-27,.53],[.5,80,13,-27,.52],[.62,80,25.5,-28,.48],[.7,89,35,-21,.54],[.75,85,41.5,-19,.66],[.8,78,48,-18,.72],[.85,73,54.5,-16,.62],[.9,65,61,-13,.6],[1,63,73,-8,.6]],
  ink:'#1d1a0e',edge:[[28,-65],[36,-60.5],[44.6,-53.3],[50.6,-43.6],[53.8,-32.6],[55.8,-21],[57.7,-11.3],[58.5,0]]},
 clk_t2_gale:{x:-20,sx:.85,knots:[[0,53,-90.8,-33.9,.9],[.05,42,-85.3,-45.2,.95],[.1,40,-75,-52.7,.95],[.15,37,-70,-61,.9],[.2,28,-57.9,-62.4,.86],[.25,22,-47.1,-64.8,.78],[.31,14,-24,-63,.68],[.39,73,-2.5,-27,.57],[.5,73,13,-27,.56],[.62,73,28,-28,.5],[.7,85,36.5,-20.5,.6],[.75,89,43,-16,.64],[.8,85,49.5,-14,.66],[.85,74,56,-15,.66],[.9,74,62.5,-12,.66],[1,54,75,-8,.6]],
  ink:'#0e1c28',edge:[[28,-65],[37,-60.3],[46,-53.7],[52.5,-46],[57,-38],[61,-30],[63.6,-22],[64.5,-10]]},
 clk_t3_solar:{x:-19.5,sx:.86,knots:[[0,57,-85.5,-21.1,.9],[.05,47,-79.7,-32.3,.95],[.1,37,-73.6,-43.4,.95],[.15,33,-66.7,-52.4,.9],[.2,24,-56.4,-58.8,.86],[.25,22,-45.2,-62.7,.78],[.31,10,-24,-63,.63],[.39,78,-.5,-28,.53],[.5,78,13,-28,.52],[.61,78,25.5,-28.5,.5],[.7,80,35,-25.5,.55],[.75,75,41.5,-23,.66],[.8,70,48,-20,.66],[.85,64,54.5,-16.5,.64],[.9,59,61,-13,.62],[1,57,73,-8,.6]],
  ink:'#3a0a0c',edge:[[28,-65],[36,-60.5],[44.8,-53.3],[51,-43.8],[54.9,-33.6],[56.9,-24.2],[57.7,-16.3],[58.4,-5]]},
 clk_t4_star:{x:-18.5,sx:.88,knots:[[0,57,-87.2,-21.4,.9],[.05,47,-81.5,-33.1,.95],[.1,37,-75.6,-44.8,.95],[.15,33,-68.2,-53.8,.9],[.2,24,-56.6,-59,.86],[.25,22,-45.5,-63.3,.78],[.31,65,-1,-27,.62],[.4,65,11.5,-27,.6],[.5,65,24.5,-28,.57],[.62,65,31,-29,.52],[.7,77,36.5,-20,.62],[.75,73,43,-19.5,.72],[.8,67,49,-17.5,.7],[.85,62,55,-14.5,.64],[.9,58,61,-12,.62],[1,57,73,-8,.6]],
  ink:'#130d33',edge:[[28,-65],[36,-60.5],[44.8,-53.3],[51,-43.8],[54.6,-33.6],[56.6,-24.4],[56.9,-16.5],[57.4,-5]]}
};
const _collarBakes={};
// Smooth monotone interpolation of knot column `k` at source position s (never overshoots, so the outline cannot bulge)
function _fitCurve(knots,k,s){
 let i=0;while(i<knots.length-2&&s>knots[i+1][0])i++;
 const slope=j=>(knots[j+1][k]-knots[j][k])/(knots[j+1][0]-knots[j][0]);
 const tan=j=>{if(j<=0)return slope(0);if(j>=knots.length-1)return slope(knots.length-2);const p=slope(j-1),n=slope(j);return p*n>0?2*p*n/(p+n):0};
 const a=knots[i],b=knots[i+1],d=b[0]-a[0],u=(s-a[0])/d,u2=u*u,u3=u2*u;
 return a[k]*(2*u3-3*u2+1)+tan(i)*d*(u3-2*u2+u)+b[k]*(3*u2-2*u3)+tan(i+1)*d*(u3-u2);
}
// Redraws a sprite column-by-column along knots [source x 0..1, X, Y of the image top, vertical scale] at Q px per unit.
// Used once per item (results are cached), so equipping costs a single drawImage per frame.
function _warpColumns(im,kn,Q){
 const iw=im.naturalWidth,ih=im.naturalHeight;
 const col=[];let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
 for(let i=0;i<=iw;i++){
  const s=i/iw,X=_fitCurve(kn,1,s),Y=_fitCurve(kn,2,s),k=_fitCurve(kn,3,s);
  col.push([X,Y,ih*k]);
  x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y+ih*k);
 }
 const cv=document.createElement('canvas');
 cv.width=Math.ceil((x1-x0)*Q);cv.height=Math.ceil((y1-y0)*Q);
 const q=cv.getContext('2d');q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high';
 for(let dx=0,i=0;dx<cv.width;dx++){
  const X=x0+dx/Q,Xn=X+1/Q;
  while(i<iw-1&&col[i+1][0]<=X)i++;
  let j=i;while(j<iw-1&&col[j+1][0]<Xn)j++;
  const at=(n,v)=>Math.min(1,Math.max(0,(v-col[n][0])/Math.max(1e-6,col[n+1][0]-col[n][0])));
  const s0=i+at(i,X),s1=Math.min(iw,Math.max(s0+.05,j+at(j,Xn))),f=at(i,X+.5/Q);
  const top=col[i][1]+(col[i+1][1]-col[i][1])*f,h=col[i][2]+(col[i+1][2]-col[i][2])*f;
  if(s0<iw)q.drawImage(im,s0,0,s1-s0,ih,dx,(top-y0)*Q,1,h*Q);
 }
 return {cv,q,x0,y0};
}
function getFittedCollar(id,im){
 if(_collarBakes[id])return _collarBakes[id];
 const Q=3,fit=CLOAK_FIT[id]||CLOAK_FIT.clk_t3_solar;
 const {cv,q,x0,y0}=_warpColumns(im,fit.knots.map(([s,row,X,Y,k])=>[s,X,Y-row*k,k]),Q);
 // Far shoulder: trim to the shared outline, then ink that edge so it matches the art's own linework
 const edge=fit.edge,ink=CLOAK_FIT[id]?fit.ink:'#17121c',n=edge.length;
 const trace=()=>{q.moveTo(edge[0][0],edge[0][1]);for(let i=1;i<n-1;i++)q.quadraticCurveTo(edge[i][0],edge[i][1],(edge[i][0]+edge[i+1][0])/2,(edge[i][1]+edge[i+1][1])/2);q.lineTo(edge[n-1][0],edge[n-1][1])};
 q.setTransform(Q,0,0,Q,-x0*Q,-y0*Q);
 q.globalCompositeOperation='destination-out';
 q.beginPath();trace();q.lineTo(edge[n-1][0],200);q.lineTo(200,200);q.lineTo(200,-200);q.lineTo(edge[0][0],-200);q.closePath();q.fill();
 q.globalCompositeOperation='source-atop';
 q.strokeStyle=ink;q.lineWidth=3;q.lineJoin='round';q.beginPath();trace();q.stroke();
 return _collarBakes[id]={cv,x:x0,y:y0,w:cv.width/Q,h:cv.height/Q};
}

// Cape cloth: warped on reusable offscreen canvases with NO shadow, then composited once by the caller.
// Q = working resolution: battle uses three quarters, the big Bag preview uses full.
// Everything above CAPE_PIN is rigid: that is the zone the collar sits on, so both pieces keep one shared outline.
const _capeCv=[null,null],CAPE_PAD={l:220,r:170,b:44},CAPE_PIN=.28;
function drawCapeCloth(im,px,t,f,Q){
 const iw=im.naturalWidth,ih=im.naturalHeight;
 const W=Math.ceil((iw+CAPE_PAD.l+CAPE_PAD.r)*Q),H=Math.ceil((ih+CAPE_PAD.b)*Q),ch=ih*Q;
 const pass=_capeCv.map((cv,i)=>{
  if(!cv)cv=_capeCv[i]=document.createElement('canvas');
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const q=cv.getContext('2d');q.shadowBlur=0;q.imageSmoothingEnabled=true;q.clearRect(0,0,W,H);
  return q;
 });
 const gust=Math.min(1.6,f.move*.75+Math.abs(f.wind)*.6+f.windup*.35+f.kick*.8+f.hit*.7);
 const back=Math.min(.42,Math.max(-.30,f.move*.15+f.wind*(f.wind>0?.12:.07)+f.windup*.10+f.kick*.09-f.hit*.22))*ih;
 const pivot=iw*px;
 // Fixed time frequencies (only amplitudes react) so the ripple never jumps phase when a state changes
 // Pass 1: horizontal strips - trailing billow + ripple travelling down from the pinned shoulder zone
 // (each strip is sheared to meet the next one, so cape edges stay smooth instead of stair-stepping)
 const row=y=>{
  const u=y/ih,pin=Math.pow(Math.max(0,(u-CAPE_PIN)/(1-CAPE_PIN)),1.25);
  const wave=Math.sin(t*2.9-u*3.4)*6+Math.sin(t*8.2-u*6.2)*9*gust;
  const sx=1+pin*(.02*Math.sin(t*2.3)+.11*gust+.035*gust*Math.sin(t*6.1-u*2));
  return [CAPE_PAD.l+pivot*(1-sx)+(wave-back)*pin,sx];
 };
 for(let y=0,cur=row(0);y<ih;y+=4){
  const sh=Math.min(4,ih-y),nxt=row(y+sh);
  pass[0].setTransform(cur[1]*Q,0,(nxt[0]-cur[0])/sh*Q,Q,cur[0]*Q,y*Q);
  pass[0].drawImage(im,0,y,iw,sh,0,0,iw,sh);
  cur=nxt;
 }
 pass[0].setTransform(1,0,0,1,0,0);
 // Pass 2: vertical strips stretched from the pinned top - rolling hem folds + slight lift while billowing
 const lift=-Math.abs(back)*.10,pr=Math.round(ih*CAPE_PIN*Q);
 pass[1].drawImage(_capeCv[0],0,0,W,pr,0,0,W,pr);
 for(let x=0;x<W;x+=2){
  const n=x/Q/iw,hem=lift+Math.sin(n*8.5+t*2.6)*4+Math.sin(n*13+t*7.4)*7*gust;
  pass[1].drawImage(_capeCv[0],x,pr,2,ch-pr,x,pr,2,Math.min(H,ch+hem*Q)-pr);
 }
 return _capeCv[1];
}

const HERO_RIGS={};
(function initHeroRigs(){
 // All 10 modular puppet parts including all 4 facial expressions (open, blink, hit, cast)
 const reqParts=['head_open','head_blink','head_hit','head_cast','torso','abdomen','arm_near','arm_far','leg_near','leg_far'];
 const defs={
  0:{
   folder:'images/heroes/ranger',
   // Preserves our tuned Bag overview (+11% larger with full antenna headroom) & battlefield ratios
   scale:0.78,
   battleScaleMult:1.06*1.3775, // 1.3775 = HERO_GROW
   bagOffsetY:10,
   torsoY:-145,
   // New left-facing abdomen (no flip needed!) plugged cleanly into lower back
   abdomen:{x:-22,y:20,px:0.85,py:0.48,sx:0.45,sy:0.45,flipX:false,rot:-0.06},
   // Compact sturdy legs with calibrated knee joint pivots for 2-segment dynamic knee bending
   legFar:{x:18,y:48,px:0.32,py:0.10,sx:0.46,sy:0.34,rot:-0.04,kx:0.60,ky:0.48},
   legNear:{x:-16,y:50,px:0.68,py:0.10,sx:0.50,sy:0.32,rot:0.04,kx:0.48,ky:0.50},
   // Right arm (weapon hand) with exact palm pivot
   armFar:{x:22,y:-32,px:0.22,py:0.12,sx:0.48,sy:0.46,rot:0.14,handDx:42,handDy:82},
   // Smooth closed-shoulder torso matching previous heroic ratio
   torso:{x:0,y:0,px:0.50,py:0.50,sx:0.63,sy:0.59},
   // 4-expression aligned head centered cleanly over the neck collar
   head:{x:12,y:-58,px:0.38,py:0.88,sx:0.70,sy:0.68},
   // Left arm moved slightly left (-38) to seal the shoulder cap cleanly
   armNear:{x:-38,y:-36,px:0.72,py:0.12,sx:0.54,sy:0.44,rot:-0.04},
   wing:{x:-38,y:-40,s:136},
   // Quiver strapped to lower-left torso/hip, rendered beneath the left hand
   quiver:{x:-36,y:32,s:114},
   // Heroic shield carried on the left forearm
   shield:{x:-48,y:38,s:156}
  }
 };
 // The other classes. Their sheets share the Ranger's scale and joints, so every part only needs its own pivot (px, py / kx, ky = the same joint on
 // that drawing). The Guardian and the Bombardier are broader: their shoulders and hips sit further out, and wear makes the clothes follow:
 // x / y = clothes around the collar, head = head with helmet and mask, arm / leg = gloves and boots.
 // skin = shaded skin (eye holes and joints, neck, ink), eyes = as HEAD_EYES, face = how the face moves inside closed helmets, chin = how much lower the chin is,
 // tusks = outlines (px on the head) of mandibles that reach below the chin.
 const _baseRig=defs[0];
 const _classRig=(folder,ovr={})=>{const d={..._baseRig,folder,...ovr};for(const k of ['abdomen','legFar','legNear','armFar','torso','head','armNear','wing','quiver','shield'])d[k]={..._baseRig[k],...(ovr[k]||{})};return d;};
 const _lean={head:{px:.3800},torso:{px:.4915,py:.4964},abdomen:{px:.8465,py:.4775},armNear:{px:.7137,py:.1210},armFar:{px:.2186,py:.1191},legNear:{px:.6704,py:.1010,kx:.4732,ky:.5004},legFar:{px:.3190,py:.0997,kx:.5980,ky:.4784}};
 defs[1]=_classRig('images/heroes/arcanist',{..._lean,head:{px:.3774},skin:['#2f62a0','#1f3f78','#151a3c'],tint:['#4a86c8','#b4c6ea']});
 defs[2]=_classRig('images/heroes/sentinel',{
  head:{px:.3956},torso:{px:.5187,py:.4899},abdomen:{x:-29,px:.8310,py:.4758},
  armNear:{x:-52,y:-34,px:.7063,py:.1328},armFar:{x:31,y:-31,px:.2450,py:.1278},
  legNear:{x:-19,px:.6510,py:.1116,kx:.4749,ky:.5017},legFar:{x:22,px:.3446,py:.1121,kx:.5892,ky:.4807},
  shield:{x:-62,s:166},quiver:{x:-46},wear:{x:1.2,y:1.07,head:1.06,arm:1.13,leg:1.12},
  skin:['#a85a2a','#6f3a1c','#43190f'],tint:['#b86a30','#ecd2b8'],chin:3,face:[0,-3],eyes:[[-21,-48,21,22,-15],[53,-47,14,20,48.5]]});
 defs[3]=_classRig('images/heroes/grovewarden',{..._lean,torso:{px:.4915,py:.4982},skin:['#a3b873','#5b7a3f','#3d4a22'],tint:['#a4c672','#f2f8e6'],eyes:[[-22.5,-49,25,25,-20],[54.5,-51,14.5,24,53]]});
 defs[4]=_classRig('images/heroes/bombardier',{
  head:{px:.3982},torso:{px:.5152,py:.4973},abdomen:{x:-27,px:.8420,py:.4705},
  armNear:{x:-45,y:-35,px:.7370,py:.1210},armFar:{x:28,y:-32,px:.2291,py:.1206},
  legNear:{x:-18,px:.6722,py:.1042,kx:.4791,ky:.5016},legFar:{x:20,px:.3284,py:.1016,kx:.6030,ky:.4777},
  shield:{x:-56,s:162},quiver:{x:-43},wear:{x:1.15,y:1.06,head:1.04,arm:1.09,leg:1.07},
  skin:['#c05f22','#7a2f14','#4a160c'],tint:['#d8602a','#f2d2c4'],chin:4,jaw:9,cheeks:[-72,68],eyes:[[-24,-51.5,25,26,-18.5],[56,-51.5,13,26,53.5]],
  tusks:[[88,262,97,291,117,303,133,305,129,262],[168,262,174,305,187,302,201,285,201,262]]});
 defs[5]=_classRig('images/heroes/necromancer',{..._lean,head:{px:.3686},legNear:{px:.6752,py:.1021,kx:.4766,ky:.5008},skin:['#4a4652','#2b2733','#120f18'],tint:['#5c5664','#7c7688'],
  tusks:[[94,262,102,284,121,296,137,300,134,262],[155,262,158,299,173,292,186,275,186,262]]});
 for(const [jobKey,cfg] of Object.entries(defs)){
  const rig={cfg,parts:{},ready:false};
  const loads=[];
  for(const pn of reqParts){
   const im=imageOf(cfg.folder+'/'+pn+'.png?v=atlas142');
   rig.parts[pn]=im;
   if(im&&typeof im.decode==='function')loads.push(im.decode().catch(()=>{}));
  }
  rig.headCap=equipImage(cfg.folder+'/head_cap.png?v=atlas142'); // antenna-free forehead, used under helmets
  HERO_RIGS[jobKey]=rig;
  if(loads.length)Promise.all(loads).then(()=>{
   rig.ready=!!(rig.parts.torso?.naturalWidth&&rig.parts.head_open?.naturalWidth);
   if(typeof portrait==='function')portrait();
  });
 }
})();

// Fraction of the head sprites' height where the chin ends and only the neck stub remains (same in all 4 expressions)
const HEAD_NECK_CUT=.912;
// v0..v1 optionally draws just that vertical slice of the sprite, in its normal place
function drawRigPart(c,im,x,y,px,py,sx,sy,rot=0,flipX=false,v0=0,v1=1){
 if(!im||!im.naturalWidth)return;
 const w=im.naturalWidth*sx,h=im.naturalHeight*sy;
 c.save();
 c.translate(x,y);
 if(rot)c.rotate(rot);
 if(flipX)c.scale(-1,1);
 if(v0>0||v1<1)c.drawImage(im,0,im.naturalHeight*v0,im.naturalWidth,im.naturalHeight*(v1-v0),-w*px,h*(v0-py),w,h*(v1-v0));
 else c.drawImage(im,-w*px,-h*py,w,h);
 c.restore();
}

// 2-Segment Articulated Leg Renderer: rotates thigh at hip, then bends shin+foot (or the boot that replaces them) at the knee cap. side = 'near' | 'far'
function drawBentLeg(c,im,x,y,px,py,sx,sy,hipRot=0,kneeBend=0,kx=0.50,ky=0.50,boots=null,side='far',glow=null,bk=1){
 if(!im||!im.naturalWidth)return;
 if(!boots&&Math.abs(kneeBend)<0.012)return drawRigPart(c,im,x,y,px,py,sx,sy,hipRot,false);
 const iw=im.naturalWidth, ih=im.naturalHeight;
 const w=iw*sx, h=ih*sy;
 const splitTop=Math.min(1, ky+0.055);
 const splitBot=Math.max(0, ky-0.045);
 const kneeLocalX=w*(kx-px), kneeLocalY=h*(ky-py);
 c.save();
 c.translate(x,y);
 if(hipRot)c.rotate(hipRot);
 if(boots){
  const b=boots,L=BOOT_LEGS[side],[slim,tx]=L.thigh;
  c.translate(kneeLocalX,kneeLocalY);
  const inBoot=(fn,q=c)=>{if(kneeBend)q.rotate(kneeBend);q.translate(L.x,L.y);if(L.rot){q.translate(0,-L.y);q.rotate(L.rot);q.translate(0,L.y);}q.scale(b.s*bk,b.s*bk);q.translate(-b.x,-b.h);fn(q);},draw=q=>q.drawImage(b.cv,0,0,b.w,b.h);
  const thigh=()=>{
   c.save();
   const m=c.getTransform();inBoot(()=>{const l=b.line,n=l.length;c.beginPath();c.moveTo(-900,-900);c.lineTo(-900,l[1]);for(let i=0;i<n;i+=2)c.lineTo(l[i],l[i+1]);c.lineTo(900,l[n-1]);c.lineTo(900,-900);c.closePath();c.clip();});
   c.setTransform(m);c.translate(tx,0);c.scale(slim*(bk>1?.96:1),1);
   c.drawImage(im,0,0,iw,ih*splitTop,-w*kx,-h*ky,w,h*splitTop);
   c.restore();
  };
  if(!b.open)thigh();
  _glow(c,glow,q=>inBoot(draw,q));c.save();inBoot(draw);c.restore();
  if(b.open)thigh();
  c.restore();
  return;
 }
 // Upper thigh (hip down through rounded knee cap)
 c.drawImage(im, 0, 0, iw, ih*splitTop, -w*px, -h*py, w, h*splitTop);
 // Pivot at exact knee joint center and bend lower shin + foot backward
 c.translate(kneeLocalX, kneeLocalY);
 c.rotate(kneeBend);
 const botH=1-splitBot;
 c.drawImage(im, 0, ih*splitBot, iw, ih*botH, -w*kx, -h*(ky-splitBot), w, h*botH);
 c.restore();
}

// How much bigger Pip stands on the battlefield than the original rig, so his outfit can be read. Aim, hit body and labels follow it.
const HERO_GROW=1.3775;
// Everyone in battle has ONE size in the world, whatever the camera does: zooming out makes heroes and enemies smaller together with the scenery.
const UNIT_SCALE=1.128;
const heroGrow=a=>a&&a.type===undefined?HERO_GROW:1;
// Top of a hero's head above the ground, in world units
const heroTop=a=>a.size*UNIT_SCALE*.78*1.06*HERO_GROW*334;

// Walk cycle, in hero units. The planted foot stays on its spot while the body passes over it: s = how far a foot reaches before and behind,
// st = share of the cycle it stands, lift = height of the swinging foot, near / far = where each foot steps (middle).
const HERO_STEP={s:31,st:.52,lift:13,near:-6,far:28};
const heroUnit=a=>a.size*UNIT_SCALE*.78*1.06*HERO_GROW;          // one hero unit in world units
const heroCycle=a=>2*HERO_STEP.s/HERO_STEP.st*heroUnit(a);        // ground covered by one full cycle (two steps)
// Foot path at p (0..1 of the cycle): [forward, up]. Leaves and meets the ground at the ground's own speed, so there is no jerk.
function heroStep(p){
 const {s,st,lift}=HERO_STEP;p-=Math.floor(p);
 if(p<st)return [s*(1-2*p/st),0];
 const q=(p-st)/(1-st),v=-2*s*(1-st)/st,q2=q*q,q3=q2*q,up=Math.sin(Math.PI*q);
 return [(2*q3-3*q2+1)*-s+(q3-2*q2+q)*v+(3*q2-2*q3)*s+(q3-q2)*v,lift*up*up];
}
// Two-part leg (K = hip to knee, F = knee to sole, as drawn at rest) reaching for a sole position (tx,ty from the hip): [hip turn, knee bend] from rest
function legReach(K,F,tx,ty){
 const a=Math.hypot(K[0],K[1]),b=Math.hypot(F[0],F[1]);
 const solve=(x,y)=>{const d=Math.min(a+b-.12,Math.max(Math.abs(a-b)+6,Math.hypot(x,y))),k=Math.acos(Math.max(-1,Math.min(1,(d*d-a*a-b*b)/(2*a*b))));return [Math.atan2(-x,y)-Math.atan2(b*Math.sin(k),a+b*Math.cos(k)),k];};
 const r=solve(K[0]+F[0],K[1]+F[1]),n=solve(tx,ty);return [n[0]-r[0],n[1]-r[1]];
}

const _heroLayers={};
function _heroLayer(name,w,h){
 let L=_heroLayers[name];
 if(!L){const cv=document.createElement('canvas');cv.width=cv.height=64;L=_heroLayers[name]={cv,q:cv.getContext('2d')};}
 if(L.cv.width<w||L.cv.height<h){L.cv.width=Math.max(L.cv.width,w);L.cv.height=Math.max(L.cv.height,h);}
 else if(L.q.reset)L.q.reset();else L.cv.width=L.cv.width;
 return L;
}
// Draws the hero on his own layer at up to twice the final resolution, collects every glow on a second, small layer,
// then lays both down in one go: smooth edges, no glow over the armour, and ghosts fade as one figure.
// Turning round. Every part turns at its own moment: [start, length] in seconds. The eyes lead, the cloth and the weapon follow.
const HERO_TURN={head:[0,.16],upper:[.035,.18],legs:[.05,.19],off:[.05,.19],weapon:[.055,.21],tail:[.065,.2],back:[.075,.23],cape:[.08,.25]};
const turnEase=p=>p*p*(3-2*p);
// The parts from back to front. at = the part's middle, which travels from one side of the body to the other; min = narrowest width on the way.
// from / to = points across the drawing (hero x) and where they are when he looks straight at us: the drawing rolls round instead of getting
// narrow, and both sides match half way (eyes on eyes, shoulders on shoulders). shadow and fx do not turn.
const TURN_PARTS={shadow:null,gun:{of:'weapon',at:0,min:.5},back:{at:-20,min:.6},tail:{at:-57,min:.6},cape:{at:-40,min:.55},legs:{at:0,min:.6},weapon:{at:60,min:.55},upper:{from:[-52,8,42],to:[-47,0,47]},head:{at:0,min:1},off:{at:-48,min:.8},pass:{of:'weapon'},fx:null};
const TURN_BOX={l:330,t:440,w:660,h:520};
function drawTurningHero(c,x,y,size,t,opt,rig,k,u){
 const B0=TURN_BOX,r=Math.min(1.7,Math.max(.35,u*1.25)),gs=Math.min(.5,.6/r),W=Math.ceil(B0.w*r),H=Math.ceil(B0.h*r),GW=Math.ceil(W*gs),GH=Math.ceil(H*gs);
 const used={},A=_aura={q:null,k:gs,u:r*gs,on:false,used:false};
 // The hero is drawn once, facing forwards, each part on its own layer
 const part=(n,from,info)=>{const L=_heroLayer('t_'+n,W,H),G=_heroLayer('tg_'+n,GW,GH);if(from)L.q.setTransform(from.getTransform());else L.q.setTransform(r/k,0,0,r/k,B0.l*r,B0.t*r);
  L.q.imageSmoothingEnabled=true;L.q.imageSmoothingQuality='high';A.q=G.q;used[n]={L,G,info};return L.q;};
 try{_drawHeroRig(part('shadow'),0,0,size,t,{...opt,dir:1,part},rig)}finally{_aura=null}
 const V=_heroLayer('turn',W,H),VG=_heroLayer('turnglow',GW,GH);
 const lay=(q,src,z,h,def,a,F,alpha)=>{ // z = px per hero unit. One drawing, facing F, turned to a (-1 old side .. 1 new side)
  q.globalAlpha=alpha;const px=v=>(v+B0.l)*z,A1=Math.abs(a),{from,to}=def,wide=def.min+(1-def.min)*A1;
  const front=v=>{if(v<=from[0])return v-from[0]+to[0];for(let i=1;i<from.length;i++)if(v<=from[i])return to[i-1]+(v-from[i-1])/(from[i]-from[i-1])*(to[i]-to[i-1]);return v-from[from.length-1]+to[to.length-1];};
  const at=v=>px(from?F*(A1*v+(1-A1)*front(v)):a*def.at+F*(v-def.at)*wide),cuts=[-B0.l,...(from||[]),B0.w-B0.l];
  for(let i=1;i<cuts.length;i++){const s0=Math.round(px(cuts[i-1])),s1=Math.round(px(cuts[i]));if(s1<=s0)continue;let d0=at(cuts[i-1]),d1=at(cuts[i]);if(from){d0=Math.round(d0);d1=Math.round(d1);}if(Math.abs(d1-d0)<.5)continue;
   const g=(d1-d0)/(s1-s0);q.setTransform(g,0,0,1,d0-s0*g,0);q.drawImage(src,s0,0,s1-s0,h,s0,0,s1-s0,h);}
 };
 for(const n in TURN_PARTS){
  const front=n==='pass',U=used[front?'weapon':n];if(!U)continue;const base=front?TURN_PARTS.weapon:TURN_PARTS[n];
  if(!base){V.q.setTransform(1,0,0,1,0,0);V.q.globalAlpha=1;V.q.drawImage(U.L.cv,0,0);VG.q.setTransform(1,0,0,1,0,0);VG.q.globalAlpha=1;VG.q.drawImage(U.G.cv,0,0);continue;}
  const def={...base,...U.info},a=-1+2*turnEase(opt.spin[front?'weapon':base.of||n]??1),F=a<0?-1:1,on=front?Math.min(1,Math.max(0,(.92-Math.abs(a))/.3)):1,mix=.5*Math.max(0,1-Math.abs(a)/.3);
  for(const [q,src,z,h] of [[V.q,U.L.cv,r,H],[VG.q,U.G.cv,r*gs,GH]]){if(on>.01)lay(q,src,z,h,def,a,F,on);if(mix>.01)lay(q,src,z,h,def,a,-F,mix*on);} // half way both sides blend
 }
 const dir=opt.dir??1;c.save();c.translate(x,y);c.scale(dir*k/r,k/r);c.translate(-B0.l*r,-B0.t*r);c.shadowBlur=0;c.shadowColor='transparent';c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 if(A.used){const al=c.globalAlpha;c.globalAlpha=al*(.93+.05*Math.sin(t*2.2));c.drawImage(VG.cv,0,0,GW,GH,0,0,W,H);c.globalAlpha=al;}
 c.drawImage(V.cv,0,0,W,H,0,0,W,H);c.restore();
}
function drawModularHero(c,x,y,size,t,opt,rig){
 const {side=false,portrait=false}=opt,cfg=rig.cfg,m=c.getTransform();
 const k=size*cfg.scale*(portrait?.95:side?cfg.battleScaleMult:1),u=Math.hypot(m.a,m.b)*k;
 if(!(u>0))return;
 if(opt.spin&&side&&!portrait)return drawTurningHero(c,x,y,size,t,opt,rig,k,u);
 // Screen box of the figure (hero units: 370 to each side, 480 up, 90 down), cut to the canvas
 const oy=y+(!side&&!portrait?cfg.bagOffsetY||0:0)+(portrait?104*k:0);
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 for(const px of [x-370*k,x+370*k])for(const py of [oy-480*k,oy+90*k]){const X=m.a*px+m.c*py+m.e,Y=m.b*px+m.d*py+m.f;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y);}
 x0=Math.max(0,Math.floor(x0));y0=Math.max(0,Math.floor(y0));x1=Math.min(c.canvas.width,Math.ceil(x1));y1=Math.min(c.canvas.height,Math.ceil(y1));
 const w=x1-x0,h=y1-y0;if(w<1||h<1)return;
 const ss=Math.min(Math.max(1,Math.min(2,3/u)),Math.max(1,1800/Math.max(w,h))),gs=Math.min(.5,.6/u);
 const H=_heroLayer('body',Math.ceil(w*ss)+2,Math.ceil(h*ss)+2),G=_heroLayer('glow',Math.ceil(w*gs)+2,Math.ceil(h*gs)+2);
 H.q.setTransform(ss,0,0,ss,-x0*ss,-y0*ss);H.q.transform(m.a,m.b,m.c,m.d,m.e,m.f);
 const A=_aura={q:G.q,k:gs/ss,u:u*gs,on:false,used:false};
 try{_drawHeroRig(H.q,x,y,size,t,opt,rig)}finally{_aura=null}
 c.save();c.resetTransform();c.shadowBlur=0;c.shadowColor='transparent';c.filter='none';
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 const a=c.globalAlpha;
 if(A.used){c.globalAlpha=a*(.93+.05*Math.sin(t*2.2));c.drawImage(G.cv,0,0,w*gs,h*gs,x0,y0,w,h);c.globalAlpha=a;}
 c.drawImage(H.cv,0,0,w*ss,h*ss,x0,y0,w,h);
 c.restore();
}
// === HOW EACH WEAPON ATTACKS ===
// Seconds before (-) and after (+) the moment the shot leaves. Each line is one motion of the body as [time, value, time, value, ...], joined smoothly:
// arm / bend   weapon arm: shoulder and elbow (- = up and forward)      near / nbend  the other arm
// low          that point lies lower by so much
// aim, reach   1 = the hand goes to `reach` units from the shoulder, exactly where he aims      point  1 = staff or wand points there
// turn         extra turn of the weapon                                  grab   1 = the other hand holds the weapon (string, stock)
// pull         bow string drawn back (units)                             gone   1 = the weapon has left the hand
// lean, x, down, head   whole body: lean (+ = forward), step, crouch, nod  ox, oy, grow   orb: forward, up, bigger   kick  recoil of a mounted gun
// arc          1 = a blade or hammer leaves a trail of air
const CAST_TIME=.32,MOVE_END=.8,HOLD=.6;
const WEAPON_MOVES={
 bow:{low:[-.3,14,.5,14],aim:[-.32,0,-.18,1,.24,1,.7,0],reach:[-.3,86,-.12,95,.02,97,.09,90,.5,86],grab:[-.3,0,-.2,1,-.005,1,.06,0],pull:[-.24,0,-.05,40,-.005,40,.02,0],near:[-.01,0,.07,.45,.24,.35,.7,0],nbend:[-.01,0,.07,-.85,.24,-.7,.7,0],turn:[-.01,0,.05,.16,.14,-.06,.28,0],lean:[-.32,0,-.06,-.09,.05,.03,.4,0],x:[-.32,0,-.06,-5,.05,3,.4,0],down:[-.32,0,-.06,4,.12,1,.4,0]},
 rifle:{low:[-.3,24,.5,24],aim:[-.32,0,-.14,1,.34,1,.75,0],reach:[-.3,50,-.02,52,.05,34,.2,48,.5,52],grab:[-.3,0,-.16,1,.36,1,.75,0],turn:[-.02,0,.05,-.2,.2,.03,.34,0],lean:[-.32,0,-.04,.05,.06,-.13,.26,.01,.6,0],x:[-.32,0,-.04,4,.06,-13,.3,-2,.6,0],down:[-.32,0,-.04,6,.08,9,.3,3,.6,0],head:[-.02,0,.06,-.08,.3,0]},
 pistol:{low:[-.3,10,.5,10],aim:[-.32,0,-.13,1,.26,1,.65,0],reach:[-.3,70,-.04,92,.05,72,.18,90,.5,80],turn:[-.02,0,.045,-.62,.16,-.12,.32,0],near:[-.32,0,-.08,.35,.08,.42,.6,0],nbend:[-.32,0,-.08,-.8,.2,-.7,.6,0],lean:[-.32,0,-.05,.05,.06,-.09,.35,0],x:[-.32,0,-.05,4,.06,-7,.35,0]},
 throw:{arm:[-.32,0,-.09,-2.5,.05,-.55,.16,.25,.42,-.35,.55,-.2,.75,0],bend:[-.32,0,-.09,-.95,.04,0,.4,-.45,.75,0],turn:[-.32,0,-.09,-1.9,.02,.4,.3,0],gone:[-.005,0,0,1,.44,1,.445,0],near:[-.32,0,-.09,-1.15,.08,.5,.5,0],nbend:[-.32,0,-.09,-.5,.1,-.3,.5,0],lean:[-.32,0,-.09,-.2,.07,.22,.3,.05,.6,0],x:[-.32,0,-.09,-12,.07,15,.6,0],down:[-.32,0,-.09,2,.08,11,.5,0],head:[-.09,0,.07,.08,.5,0],arc:[-.08,0,-.04,1,0,0]},
 sling:{low:[-.3,10,.5,10],aim:[-.32,0,-.16,1,.2,1,.65,0],reach:[-.3,80,-.05,94,.04,84,.2,92,.5,84],turn:[-.32,0,-.07,-1.15,-.05,-1.15,.04,.6,.12,-.24,.2,.1,.32,0],near:[-.32,0,-.07,-.55,.07,.4,.6,0],nbend:[-.32,0,-.07,-1.0,.07,-.4,.6,0],lean:[-.32,0,-.05,-.12,.06,.07,.4,0],x:[-.32,0,-.05,-8,.06,6,.4,0],down:[-.32,0,-.05,5,.3,0]},
 swing:{arm:[-.32,0,-.1,-2.55,-.07,-2.6,.035,-.15,.1,.12,.3,.1,.7,0],bend:[-.32,0,-.1,-.75,.03,0,.7,0],turn:[-.32,0,-.1,-1.75,-.07,-1.8,.035,1.35,.1,1.5,.3,1.4,.7,0],near:[-.32,0,-.1,-.85,.05,.55,.3,.5,.7,0],nbend:[-.32,0,-.1,-.75,.06,-.35,.7,0],lean:[-.32,0,-.09,-.2,.05,.24,.28,.2,.7,0],x:[-.32,0,-.09,-12,.05,18,.28,16,.7,0],down:[-.32,0,-.1,-3,.05,17,.28,14,.7,0],head:[-.32,0,-.09,-.08,.05,.1,.5,0],arc:[-.07,0,-.03,1,.05,.9,.13,0]},
 scythe:{arm:[-.32,0,-.11,.85,-.08,.9,.06,-1.35,.2,-1.55,.75,0],bend:[-.32,0,-.1,-.2,.06,-.35,.75,0],turn:[-.32,0,-.11,2.35,-.08,2.4,.06,-.75,.2,-1.05,.75,0],near:[-.32,0,-.1,-.9,.08,.75,.3,.6,.75,0],nbend:[-.32,0,-.1,-.7,.08,-.4,.75,0],lean:[-.32,0,-.1,.13,.07,-.12,.25,-.08,.7,0],x:[-.32,0,-.1,-14,.06,16,.3,10,.7,0],down:[-.32,0,-.1,16,.07,2,.7,0],arc:[-.08,0,-.03,1,.06,.9,.16,0]},
 wand:{arm:[-.32,0,-.2,-.7,-.1,-1.25,0,-.2,.7,0],bend:[-.32,0,-.2,-.5,-.1,-1.15,0,-.1,.7,0],turn:[-.32,0,-.24,.55,-.12,-1.1,.0,0],aim:[-.12,0,.0,1,.22,1,.65,0],reach:[-.1,60,.015,97,.1,88,.4,84],point:[-.13,0,.0,1,.22,1,.6,0],near:[-.32,0,-.1,.3,.06,.5,.6,0],nbend:[-.32,0,-.1,-.7,.06,-.9,.6,0],lean:[-.32,0,-.1,-.1,.04,.12,.6,0],x:[-.32,0,-.1,-6,.04,12,.6,0],down:[-.32,0,.03,6,.6,0]},
 staff:{arm:[-.32,0,-.1,-1.15,.03,-.75,.3,-.7,.75,0],bend:[-.32,0,-.1,-.75,.03,-.05,.75,0],turn:[-.32,0,-.1,-.75,.03,0],point:[-.1,0,.02,.62,.26,.6,.7,0],near:[-.32,0,-.1,-.35,.04,-1.45,.28,-1.35,.75,0],nbend:[-.32,0,-.1,-1.3,.04,-.12,.28,-.15,.75,0],lean:[-.32,0,-.1,-.15,.04,.15,.3,.1,.7,0],x:[-.32,0,-.1,-9,.04,15,.3,11,.7,0],down:[-.32,0,-.1,-3,.04,9,.3,7,.7,0],head:[-.32,0,-.1,-.08,.04,.03,.5,0]},
 bell:{arm:[-.32,0,-.18,-1.05,.3,-1.0,.75,0],bend:[-.32,0,-.18,-.55,.3,-.5,.75,0],turn:[-.32,0,-.22,-.7,-.12,.65,-.02,-.75,.08,.6,.18,-.42,.29,.25,.42,0],near:[-.32,0,-.06,-1.0,.3,-.85,.75,0],nbend:[-.32,0,-.06,-1.15,.3,-1,.75,0],lean:[-.32,0,-.1,-.06,.04,.06,.6,0],x:[-.02,0,.05,6,.6,0],head:[-.22,0,-.12,.06,-.02,-.06,.08,.05,.3,0]},
 lantern:{arm:[-.32,0,-.13,.55,.04,-1.0,.22,-.75,.75,0],bend:[-.32,0,-.13,-.1,.04,-.15,.75,0],turn:[-.32,0,-.12,.95,.07,-1.35,.25,.5,.42,-.25,.58,.1,.75,0],near:[-.32,0,-.1,-.6,.06,.55,.7,0],nbend:[-.32,0,.05,-.6,.7,0],lean:[-.32,0,-.12,-.09,.05,.14,.6,0],x:[-.32,0,-.12,-8,.05,13,.6,0],down:[-.32,0,-.12,6,.05,3,.6,0]},
 orb:{arm:[-.32,0,-.1,.42,.03,-.12,.25,-.1,.75,0],bend:[-.32,0,-.1,-1.0,.03,.12,.25,.1,.75,0],ox:[-.12,0,.02,20,.1,30,.45,0],oy:[-.32,0,-.1,5,.03,4,.2,9,.7,0],grow:[-.32,0,-.1,-.12,.02,.24,.3,.08,.7,0],near:[-.32,0,-.1,-.85,.04,-1.4,.26,-1.25,.75,0],nbend:[-.32,0,-.1,-1.2,.04,-.1,.26,-.2,.75,0],lean:[-.32,0,-.1,-.13,.04,.14,.3,.08,.7,0],x:[-.32,0,-.1,-10,.04,14,.3,9,.7,0],down:[-.32,0,-.1,7,.04,4,.7,0],head:[-.32,0,-.1,.09,.04,-.03,.5,0]},
 cannon:{arm:[-.32,0,-.12,-2.35,-.06,-2.4,.03,-.95,.25,-.85,.7,0],bend:[-.32,0,-.12,-.3,.03,0,.7,0],near:[-.32,0,-.1,.18,.06,.6,.2,.5,.6,0],nbend:[-.32,0,-.1,-.4,.06,-.75,.2,-.65,.6,0],lean:[-.32,0,-.06,-.05,.07,-.15,.3,-.04,.7,0],x:[-.02,0,.07,-13,.7,0],down:[-.32,0,-.04,7,.08,13,.35,4,.7,0],head:[-.02,0,.07,-.1,.4,0],kick:[-.01,0,.025,1,.12,.45,.3,.06,.5,0]},
 cast:{arm:[-.32,0,-.1,.3,.03,-1.05,.25,-.95,.7,0],bend:[-.32,0,-.1,-1.5,.03,-.2,.7,0],near:[-.32,0,-.1,.3,.03,-1.3,.25,-1.2,.7,0],nbend:[-.32,0,-.1,-1.6,.03,-.1,.7,0],lean:[-.32,0,-.1,-.14,.04,.14,.6,0],x:[-.32,0,-.1,-9,.04,13,.6,0],down:[-.32,0,-.1,6,.6,0]}
};
const _moveOf={};
function weaponMove(id){
 if(!id)return WEAPON_MOVES.cast;
 if(_moveOf[id])return _moveOf[id];
 const w=_weaponPose(id),k=w.grounded?'cannon':w.how==='hover'?'orb':w.how==='hang'?'lantern':w.how==='aim'?(w.at[0]<.25?'pistol':'rifle'):/bow$|twiglong|heirloom/.test(id)?'bow':/rang$|comet/.test(id)?'throw':/_slg/.test(id)?'sling':/_ham|_axe|maul|worldbreak/.test(id)?'swing':/_bell/.test(id)?'bell':/scy|reaper|eclipse/.test(id)?'scythe':/wand|_rod/.test(id)?'wand':'staff';
 return _moveOf[id]=WEAPON_MOVES[k];
}
// Value of one motion at time t: a smooth curve through its points that never overshoots, at rest at both ends
function moveAt(p,t){
 if(!p)return 0;const n=p.length;if(t<=p[0])return p[1];if(t>=p[n-2])return p[n-1];
 let i=0;while(t>p[i+2])i+=2;const h=p[i+2]-p[i],u=(t-p[i])/h,sl=j=>(p[j+3]-p[j+1])/(p[j+2]-p[j]),tan=j=>{if(j<=0||j>=n-2)return 0;const a=sl(j-2),b=sl(j);return a*b>0?2*a*b/(a+b):0;},u2=u*u,u3=u2*u;
 return p[i+1]*(2*u3-3*u2+1)+tan(i)*h*(u3-2*u2+u)+p[i+3]*(3*u2-2*u3)+tan(i+2)*h*(u3-u2);
}
const NO_MOVE={arm:0,bend:0,near:0,nbend:0,aim:0,reach:84,point:0,turn:0,grab:0,pull:0,gone:0,lean:0,x:0,down:0,head:0,ox:0,oy:0,grow:0,kick:0,arc:0,low:0};
function heroMove(id,t){
 if(t==null||t<=-CAST_TIME||t>=MOVE_END)return NO_MOVE;
 const m=weaponMove(id),r={};for(const k in NO_MOVE)r[k]=m[k]?moveAt(m[k],t):NO_MOVE[k];r.def=m;return r;
}
// The ends of a bow's string on its icon (0..1)
const BOW_STRING=[.225,.835,.82,.225];
const turnTo=(a,b,w)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+d*w;};
function _drawHeroRig(c,x,y,size,t,opt,rig){
 // glow: draws fn on the glow layer only (c points at that layer meanwhile). lit: that plus the item itself
 const glow=(pal,fn)=>_glow(c,pal,q=>{const o=c;c=q;try{fn()}finally{c=o}}),lit=(pal,fn)=>{glow(pal,fn);fn()};
 const {dir=1,move=0,walkPhase=null,hit=0,act=null,ang=0,lean=0,spin=null,ground=null,rank=0,rar=0,offRank=0,offRar=0,backRank=0,backRar=0,maskRank=0,maskRar=0,helmRank=0,helmRar=0,bodyRank=0,bodyRar=0,glovesRank=0,glovesRar=0,bootsRank=0,bootsRar=0,side=false,portrait=false,show=true,attacking=false,wepId=null,offId=null,backId=null,maskId=null,helmId=null,bodyId=null,glovesId=null,bootsId=null}=opt;
 const cfg=rig.cfg, P=rig.parts, wear=cfg.wear||HERO_WEAR;
 // Clothes are fitted to the Ranger; on broader classes they grow around the collar, and the arms sit in the wider armholes
 const inWear=fn=>{c.save();if(wear.x!==1||wear.y!==1){c.translate(BODY_NECK.x,BODY_NECK.y);c.scale(wear.x,wear.y);c.translate(-BODY_NECK.x,-BODY_NECK.y);}fn();c.restore();};
 const part=(n,info)=>{if(opt.part)c=opt.part(n,c,info)}; // while he turns round, each part goes to its own layer
 const wp=wepId?_weaponPose(wepId):null;
 // An attack is played by its own clock (act); windup and kick are the plain lean and jolt of everyone who has no clock
 const M=heroMove(wepId,act),timed=act!=null,windup=timed?0:opt.windup||0,kick=timed?0:opt.kick||0,gust=timed?Math.max(0,Math.sin(Math.PI*Math.min(1,Math.max(0,(act+.04)/.5)))):kick;
 const isNight=!!(side&&typeof B!=='undefined'&&B&&B.isNight);

 // New Smooth Squash-and-Stretch Eased Gait (continuous phase, zero snap, soft organic weight shift)
 const bob=Math.sin(t*3.0);
 const mRaw=Math.min(1,Math.max(0,move));
 // Smoothstep easing on movement blend so start/stop glides softly
 const m=mRaw*mRaw*(3-2*mRaw);
 const ph=(walkPhase!=null&&walkPhase>0)?walkPhase:(t*11.4);

 // Walk: each foot follows heroStep, the legs reach for it (see legReach below). The far foot is furthest forward at ph = PI/2
 const sFar=Math.sin(ph)*m;
 // Softened pelvis weight transfer & ultra-gentle squash/stretch (eliminates jittery vibration)
 const stepPulse=Math.cos(ph*2-0.25);
 // The hips sink a little when both feet are apart and rise over the standing foot
 let walkBob=-(3.4-2.6*Math.cos(ph*2))*m;
 // Feet on uneven ground: each one finds its own height (up to 14 units); the hips follow the lower one
 const footY=x=>ground?Math.max(-14,Math.min(14,ground(x)||0)):0;
 const steps=portrait?null:[['far',.75],['near',.25]].map(([side,o])=>{const rest=side==='far'?46:-46,[fx,up]=heroStep(ph/(Math.PI*2)+o),x=rest+(HERO_STEP[side]-rest+fx)*m;return {x,up:up*m,dy:footY(x)};});
 if(steps)walkBob-=Math.max(0,steps[0].dy,steps[1].dy)*.85;
 walkBob-=Math.max(-3,M.down);
 // Turning round: he dips, and steps over with one foot after the other
 if(spin&&steps){const p=spin.legs??1;walkBob-=6.5*Math.sin(Math.PI*(spin.upper??1));steps[1].up+=9*Math.sin(Math.PI*Math.min(1,p*2));steps[0].up+=9*Math.sin(Math.PI*Math.max(0,p*2-1));}
 const walkRot=lean+sFar*.007+M.lean;
 const squashX=1 + stepPulse*0.006*m;
 const squashY=1 - stepPulse*0.006*m;
 // Calm, phase-lagged secondary motion
 const armLag=Math.sin(ph-0.40)*m;
 const headLag=Math.sin(ph-0.68)*m;
 const tailBob=Math.cos(ph*2-0.60)*1.1*m;

 const eyesClosed=(t%4.53<0.115);
 const shakeX=hit>0.05?Math.sin(t*95)*hit*7:0;

 // 4-Expression Head Selector: hit -> cast/rage -> blink -> open
 let headImg=P.head_open;
 if(hit>0.16){
  headImg=(P.head_hit&&P.head_hit.naturalWidth)?P.head_hit:P.head_blink;
 }else if(windup>0.12||kick>0.15||attacking||(timed&&act>-.2&&act<.34)){
  headImg=(P.head_cast&&P.head_cast.naturalWidth)?P.head_cast:P.head_open;
 }else if(eyesClosed||(spin&&spin.head>.3&&spin.head<.72)){ // he blinks as his head swings round
  headImg=P.head_blink;
 }

 c.save();
 c.imageSmoothingEnabled=true;
 if('imageSmoothingQuality' in c)c.imageSmoothingQuality='high';
 c.translate(x,y + (!side&&!portrait?(cfg.bagOffsetY||0):0));

 if(portrait){
  c.scale(dir*size*cfg.scale*0.95,size*cfg.scale*0.95);
  c.translate(0,104);
 }else{
  const effScale=cfg.scale*(side?cfg.battleScaleMult:1.0);
  c.scale(dir*size*effScale,size*effScale);
 }

 // Ground shadow (breathes subtly with walk squash)
 if(!portrait){
  let sh=c.createRadialGradient(0,0,3,0,0,124);
  sh.addColorStop(0,'#210615b0');sh.addColorStop(1,'#21061500');
  c.save();c.scale(squashX,.19);c.fillStyle=sh;c.fillRect(-126,-126,252,252);c.restore();
 }


 // 0. Grounded Artillery (Cannons / Mortars) rendered BEHIND the player
 if(show&&!portrait&&wepId&&wp&&wp.grounded&&wp.behind){
  part('gun',{at:wp.gx});
  c.save();
  const cx=wp.gx - (kick+M.kick*1.3)*18 - windup*6;
  const cy=cfg.torsoY + wp.gy - bob*1.0;
  let csh=c.createRadialGradient(cx,cy+56,4,cx,cy+56,78);
  csh.addColorStop(0,'rgba(16,8,12,0.52)');csh.addColorStop(1,'rgba(16,8,12,0)');
  c.save();c.translate(cx,cy+56);c.scale(1,0.22);c.fillStyle=csh;c.fillRect(-80,-80,160,160);c.restore();
  c.translate(cx,cy);
  c.rotate(wp.rot - (side?ang*0.0055:0) - (kick+M.kick)*0.14 - windup*0.07);
  drawWeaponVFX(c,t,wp.size,rank,rar,'back',isNight);
  const pal=_weaponAuraPalette(rank,rar);
  lit(pal,()=>drawAtlasOnCanvas(c,wepId,wp.size,wp.size));
  drawWeaponVFX(c,t,wp.size,rank,rar,'front',isNight);
  c.restore();
 }

 // Whole-body physics: soft cushioned walk settle, squash-and-stretch + realistic hit stagger
 c.translate(-hit*44 - kick*12 + shakeX + M.x, cfg.torsoY - walkBob + hit*8);
 c.scale(squashX, squashY);
 c.rotate(hit*-0.28 + walkRot - kick*0.06);

 // 1. Equipped Wings (2-part 3D-flapping twin wings) OR Cloak Back Layer (billowing cape)
 const _wSpr=(!portrait&&backId&&backId.startsWith('wng_'))?getWingSprites(backId):null;
 const _cSpr=(!portrait&&backId&&backId.startsWith('clk_'))?getCloakSprites(backId):null;
 part('back');
 if(backId&&!portrait){
  if(_wSpr&&_wSpr.near?.naturalWidth&&_wSpr.far?.naturalWidth){
   const flapFreq=m?10.5:(windup>0.1||attacking?11.5:4.8);
   const flapAmp=m?0.22:(windup>0.1||attacking?0.26:0.13);
   const flap=Math.sin(t*flapFreq)*flapAmp;
   const flapScale=0.88 + 0.12*Math.cos(t*flapFreq);
   const bPal=_weaponAuraPalette(backRank,backRar);
   // Far wing (behind right shoulder, deeper shade & counter-flutter)
   c.save();
   c.translate(12, -32 + bob*2.4);
   c.rotate(-0.06 - flap*0.85 - hit*0.22);
   c.scale(flapScale, 1);
   lit(bPal,()=>drawRigPart(c,_wSpr.far,0,0,0.06,0.50,0.60,0.60,0,false));
   c.restore();
   // Near wing (behind left shoulder, full vivid detail & 3D foreshortening flap)
   c.save();
   c.translate(-24, -32 + bob*2.4);
   c.rotate(0.04 + flap - hit*0.28);
   c.scale(flapScale, 1);
   lit(bPal,()=>drawRigPart(c,_wSpr.near,0,0,0.94,0.50,0.72,0.72,0,false));
   c.restore();
  }else if(_cSpr&&_cSpr.back?.naturalWidth){
   // Rendered after Abdomen (Step 2b) so the cape drapes cleanly OVER the tail and BEHIND the torso!
  }else{
   const flap=Math.sin(t*(m?8.6:4.6))*0.14;
   c.save();
   c.translate(cfg.wing.x, cfg.wing.y + bob*2.8);
   c.rotate(0.14 + flap - hit*0.25);
   drawAtlasOnCanvas(c,backId,cfg.wing.s,cfg.wing.s);
   c.restore();
  }
 }

 // 2. Abdomen behind back (soft cushioned follow-through)
 const ab=cfg.abdomen;part('tail');
 drawRigPart(c,P.abdomen,ab.x-windup*8,ab.y+bob*1.6+tailBob+windup*6,ab.px,ab.py,ab.sx,ab.sy,ab.rot+bob*0.024+headLag*0.025+hit*0.18,ab.flipX);

 // 2b. Cloak Back Cape (single-pass clean draw over abdomen/tail, behind legs & torso)
 if(_cSpr&&_cSpr.back?.naturalWidth&&!portrait){
  part('cape');
  const bWind=(side&&typeof B!=='undefined'&&B&&Number.isFinite(B.wind))?B.wind:0;
  // B.wind spans roughly +/-90; positive relWind = blown backwards behind the hero
  const relWind=Math.max(-1.2,Math.min(1.2,-bWind*dir/60));
  const bPal=_weaponAuraPalette(backRank,backRar);
  const im=_cSpr.back;
  const cp=CAPE_POSE,fit=CLOAK_FIT[backId]||CLOAK_FIT.clk_t3_solar,Q=side?.75:1;
  // Cloth is deformed offscreen (shadow-free), so the glow is applied to ONE finished silhouette
  const cape=drawCapeCloth(im,cp.px,t,{wind:relWind,move:m,windup,kick:gust,hit},Q);
  c.save();
  // Shoulder zone rides with the upper body (same windup lean + breathing as the torso and collar)
  c.translate(-windup*12,bob*3.8+windup*8);
  inWear(()=>{c.translate(fit.x,cp.y);c.rotate(cp.rot);c.scale(fit.sx,cp.sy);
   lit(bPal,()=>c.drawImage(cape,-CAPE_PAD.l-im.naturalWidth*cp.px,-im.naturalHeight*cp.py,cape.width/Q,cape.height/Q));});
  c.restore();
 }

 // 3. Far Leg & Near Leg (2-segment dynamic hip drive + live knee bending + equipped Boots/Greaves!)
 if(!portrait){
  const lf=cfg.legFar, ln=cfg.legNear;part('legs');
  const _btSpr=bootsId?getBootsSprite(bootsId):null;
  const boots=_btSpr&&_btSpr.naturalWidth?getFittedBoots(bootsId,_btSpr):null, _btPal=boots?_weaponAuraPalette(bootsRank,bootsRar):null;
  // l = the leg's drawing and joints, at = where its hip sits, st = the step to follow, foot = sole on the drawing (0..1)
  const cr=Math.cos(walkRot),sr=Math.sin(walkRot);
  const leg=(im,l,at,st,foot,side,hitHip,hitKnee)=>{
   if(!im||!im.naturalWidth)return;
   const w=im.naturalWidth*l.sx,h=im.naturalHeight*l.sy,rc=Math.cos(l.rot),rs=Math.sin(l.rot),turnBy=(x,y)=>[x*rc-y*rs,x*rs+y*rc];
   const K=turnBy(w*(l.kx-l.px),h*(l.ky-l.py)),F=turnBy(w*(foot[0]-l.kx),h*(foot[1]-l.ky)),restY=at.y+K[1]+F[1];
   const gx=st.x-M.x,gy=restY-st.up+st.dy+walkBob,tx=gx*cr+gy*sr-at.x,ty=-gx*sr+gy*cr-at.y; // the sole, seen from the leaning and bobbing body
   const [hip,knee]=legReach(K,F,tx,ty);
   drawBentLeg(c,im,at.x,at.y,l.px,l.py,l.sx,l.sy,l.rot+hip+hit*hitHip,knee+hit*hitKnee,l.kx,l.ky,boots,side,_btPal,wear.leg);
  };
  leg(P.leg_far,lf,lf,steps[0],[.72,.97],'far',.24,.18);
  // The near leg stands turned towards us and walks in profile: the drawings cross over while the foot is on its way
  const prof=Math.min(1,Math.max(0,(m-.12)/.3));
  if(prof<1)leg(P.leg_near,ln,ln,steps[1],[.25,.96],'near',.20,.15);
  if(prof>0){c.save();c.globalAlpha*=prof;leg(P.leg_far,lf,ln,steps[1],[.72,.97],'far',.20,.15);c.restore();}
 }
 // Upper body gentle breathing + windup lean
 c.translate(-windup*12, bob*2.0 + windup*8);

 const _bSpr=bodyId?getBodySprite(bodyId):null, torsoRot=sFar*0.009;
 const outfit=_bSpr&&_bSpr.naturalWidth?getFittedBody(bodyId,_bSpr):null;
 const inHole=(base,own,d)=>[BODY_NECK.x+(base.x+d[0]-BODY_NECK.x)*wear.x-own.x,BODY_NECK.y+(base.y+d[1]-BODY_NECK.y)*wear.y-own.y];
 const [farDx,farDy]=outfit?inHole(HERO_ARMS.far,cfg.armFar,outfit.far):[0,0], [nearDx,nearDy]=outfit?inHole(HERO_ARMS.near,cfg.armNear,outfit.near):[0,0];

 // 4. Far Arm (weapon hand — calm, cushioned sway)
 const af=cfg.armFar;
 const pass=spin?1-Math.abs(1-2*turnEase(spin.weapon??1)):0; // turning round: both hands swing in, the weapon goes from one to the other
 const armWalkSwing=(wepId&&wp&&!wp.grounded)?0.10:0.24; // each arm swings against the leg on its side
 let armRot=af.rot + (wepId&&wp&&!wp.grounded?-0.32:0) + armLag*armWalkSwing - (side&&!wp?.grounded?ang*0.008:0) - windup*0.42 - kick*0.36 - hit*0.55 + pass*0.42 + (wepId&&wp?.arm||0) + M.arm;
 const armX=af.x + farDx - armLag*1.2 - windup*7 - kick*9;
 const armY=af.y + farDy + bob*1.6 - kick*7;
 const _gSpr=glovesId?getGlovesSprite(glovesId):null;
 const gloves=_gSpr&&_gSpr.naturalWidth?getFittedGloves(glovesId,_gSpr,cfg.tint):null, gPal=gloves?_weaponAuraPalette(glovesRank,glovesRar):null;
 let farBend=M.bend;
 // The weapon goes behind the hand that holds it, and behind the body
 const held=show&&!portrait&&wepId&&wp&&!wp.grounded, armK=gloves?wear.arm:1, aimRad=(side?ang:20)*Math.PI/180;
 if(M.aim>0){const [r,b]=armReach('far',Math.cos(aimRad)*M.reach,-Math.sin(aimRad)*M.reach-4+M.low,HERO_FIST.at,armK);armRot=turnTo(armRot,r,M.aim);farBend+=(b-farBend)*M.aim;}
 const free=!offId||offId.startsWith('quv_'); // a shield or relic keeps the other hand busy
 let hold=null; // where the other hand holds the weapon
 if(held){
  const h=armPoint('far',armRot,farBend,wp.how==='hover'?HERO_PALM.at:HERO_FIST.at,armK),handX=armX+h[0],handY=armY+h[1];
  const hover=wp.how==='hover',hang=wp.how==='hang',sway=Math.sin(t*2.4)*.035,act0=kick*0.42+windup*0.48+hit*0.45;
  let turned=hover?sway:hang?wp.rot+Math.sin(t*1.7)*.07-armLag*.16-act0*.5:wp.how==='aim'?wp.rot-aimRad+sway*.3-act0:wp.rot+sway-(side?ang*0.008:0)-act0;
  if(M.aim>0&&wp.how==='lean'&&M.def===WEAPON_MOVES.bow)turned=turnTo(turned,wp.rot-aimRad,M.aim);
  if(M.point>0)turned=turnTo(turned,Math.PI/4-aimRad,M.point);
  turned+=M.turn;
  const size=wp.size*(1+M.grow),wx=handX+(hover?6+Math.cos(aimRad)*M.ox:0),wy=handY-(hover?wp.size*.46+7+bob*2.2+M.oy+Math.sin(aimRad)*M.ox:0);
  // A point of the icon (0..1) on the body
  const on=(u,v)=>{const px=(u-wp.at[0])*size*(wp.flipX?-1:1),py=(v-wp.at[1])*size,ct=Math.cos(turned),st=Math.sin(turned);return [wx+px*ct-py*st,wy+px*st+py*ct];};
  const string=M.def===WEAPON_MOVES.bow&&M.pull>1&&free,sx=(BOW_STRING[0]+BOW_STRING[2])/2,sy=(BOW_STRING[1]+BOW_STRING[3])/2;
  if(M.grab>0&&free)hold=M.def===WEAPON_MOVES.bow?on(sx+M.pull/size*.707,sy+M.pull/size*.707):on(.50,.53);
  part('weapon',{at:wx,min:hover?.92:.55});
  if(M.arc>.03){ // the air behind a fast blade: from where it was a moment ago to where it is
   const R=size*.84,tm=q=>moveAt(M.def.turn,q)-M.turn+.6*(moveAt(M.def.arm,q)-M.arm),a1=turned-Math.PI/4*(wp.flipX?3:1),n=26,span=.075,back=[];c.save();c.translate(wx,wy);c.fillStyle=_weaponAuraPalette(rank,rar)?.spark||'#fff3d8';
   for(let i=0;i<=n;i++)back.push(a1+tm(act-span*i/n));
   for(let j=1;j<=6;j++){const e=Math.round(n*j/6);c.globalAlpha=M.arc*.062;c.beginPath();for(let i=0;i<=e;i++)c.lineTo(Math.cos(back[i])*R,Math.sin(back[i])*R);for(let i=e;i>=0;i--){const q=i/e,w=R*(.97-.5*(1-q)*(1-q));c.lineTo(Math.cos(back[i])*w,Math.sin(back[i])*w);}c.closePath();c.fill();} // six veils, longest first: bright at the blade, fading behind it
   c.restore();
  }
  if(M.gone<.5){
   c.save();c.translate(wx,wy);c.rotate(turned);if(wp.flipX)c.scale(-1,1);if(!hover)c.translate((.5-wp.at[0])*size,(.5-wp.at[1])*size);
   if(string){const [x0,y0,x1,y1]=BOW_STRING,p=(u,v)=>[(u-.5)*size,(v-.5)*size],e=.022,q=[[x0+.035,y0-.035],[x1-.035,y1+.035]];c.beginPath();c.rect(-size,-size,size*2,size*2);c.moveTo(...p(q[0][0]-e,q[0][1]-e));c.lineTo(...p(q[1][0]-e,q[1][1]-e));c.lineTo(...p(q[1][0]+e,q[1][1]+e));c.lineTo(...p(q[0][0]+e,q[0][1]+e));c.closePath();c.clip('evenodd');} // the drawn string takes the place of the straight one
   drawWeaponVFX(c,t,size,rank,rar,'back',isNight);
   const pal=_weaponAuraPalette(rank,rar);
   lit(pal,()=>drawAtlasOnCanvas(c,wepId,size,size));
   drawWeaponVFX(c,t,size,rank,rar,'front',isNight);
   c.restore();
  }
  if(string){
   const a=on(BOW_STRING[0],BOW_STRING[1]),b=on(BOW_STRING[2],BOW_STRING[3]),d=[wx-hold[0],wy-hold[1]],l=Math.hypot(...d)||1,ux=d[0]/l,uy=d[1]/l,tip=l+30,hx=hold[0],hy=hold[1];
   c.save();c.lineCap='round';c.lineJoin='round';c.strokeStyle='#5a3b22';c.lineWidth=2.6;c.beginPath();c.moveTo(...a);c.lineTo(hx,hy);c.lineTo(...b);c.stroke();c.strokeStyle='#e8d3a4';c.lineWidth=1.3;c.stroke();
   const at=(f,s)=>[hx+ux*f-uy*s,hy+uy*f+ux*s],line=(w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(...at(-3,0));c.lineTo(...at(tip-6,0));c.stroke();};
   line(5.4,'#2c190f');line(3,'#b98549');c.fillStyle='#e6edf2';c.strokeStyle='#2c190f';c.lineWidth=1.8;c.beginPath();c.moveTo(...at(tip+7,0));c.lineTo(...at(tip-8,6));c.lineTo(...at(tip-4,0));c.lineTo(...at(tip-8,-6));c.closePath();c.fill();c.stroke();
   c.fillStyle='#d8503a';for(const s of [1,-1]){c.beginPath();c.moveTo(...at(14,0));c.lineTo(...at(8,6*s));c.lineTo(...at(-4,6*s));c.lineTo(...at(1,0));c.closePath();c.fill();c.stroke();}
   c.restore();
  }
 }
 part('upper',wear.x!==1?{from:TURN_PARTS.upper.from.map(v=>v*wear.x),to:TURN_PARTS.upper.to.map(v=>v*wear.x)}:null);
 drawHeroArm(c,P.arm_far,af,armX,armY,armRot,gloves,'far',gPal,{k:wear.arm,skin:cfg.skin,fist:held&&wp.how!=='hover',palm:held&&wp.how==='hover'?1:0,bend:farBend});

 // 5. Torso (subtle weight sway)
 const tr=cfg.torso;
 // An outfit replaces the bare torso, so no skin can show past its edges or under its hem
 if(!outfit)drawRigPart(c,P.torso,tr.x,tr.y,tr.px,tr.py,tr.sx,tr.sy,torsoRot);

 // Head pose (shared by the neck and head layers)
 const hd=cfg.head;
 const headRot=0.020*Math.sin(t*2.0) + kick*0.08 - 0.40*hit - windup*0.12 + headLag*0.014 + M.head - M.lean*.55;
 const headX=hd.x-hit*8, headY=hd.y+bob*1.8+kick*5;

 // 5b. Equipped Body / Chest Armor (over the far arm, behind near arm & quiver)
 const inOutfit=fn=>{c.save();c.translate(tr.x,tr.y);if(torsoRot)c.rotate(torsoRot);fn();c.restore();};
 // Under a cloak the shoulder pieces stay inside the cape's shoulder outline (its collar's outer edge), so no wing, pipe or spike sticks out
 const drawOutfit=()=>inWear(()=>{
  if(_cSpr&&_cSpr.collar?.naturalWidth){
   const f=CLOAK_FIT[backId]||CLOAK_FIT.clk_t3_solar,e=f.edge,y=bob*1.8;
   c.beginPath();c.moveTo(-200,20);for(let i=0;i<7;i++)c.lineTo(f.knots[i][1]+1.5,f.knots[i][2]+y+1.5);
   c.lineTo(-24,-95);c.lineTo(e[0][0],-95);for(const p of e)if(p[1]<-20)c.lineTo(p[0]-1.5,p[1]+y);c.lineTo(e[e.length-1][0]-7,outfit.hem+y);c.lineTo(200,outfit.hem+y);c.lineTo(200,200);c.lineTo(-200,200);c.closePath();c.clip();
  }
  c.drawImage(outfit.cv,outfit.x,outfit.y,outfit.w,outfit.h);
 });
 if(outfit){
  const oPal=_weaponAuraPalette(bodyRank,bodyRar);
  lit(oPal,()=>inOutfit(drawOutfit));
 }
 // 7. Equipped Quiver on lower-left torso/hip, rendered BENEATH the left arm/hand (with rank/rarity glow!)
 if(offId&&offId.startsWith('quv_')&&!portrait){
  c.save();
  c.translate(cfg.quiver.x, cfg.quiver.y + bob*1.8);
  c.rotate(-0.22 + headLag*0.03);
  drawWeaponVFX(c,t,cfg.quiver.s*0.92,offRank,offRar,'back',isNight);
  const qPal=_weaponAuraPalette(offRank,offRar);
  lit(qPal,()=>drawAtlasOnCanvas(c,offId,cfg.quiver.s,cfg.quiver.s));
  drawWeaponVFX(c,t,cfg.quiver.s*0.92,offRank,offRar,'front',isNight);
  c.restore();
 }

 // 8. Near Arm (flush over left shoulder socket, soft natural pendulum sway)
 const an=cfg.armNear;
 let nearRot=an.rot - armLag*(offId&&offId.startsWith('shd_')?0.10:0.26) + windup*0.16 + hit*0.72 - pass*0.14 + M.near*(free?1:.35), nearBend=M.nbend*(free?1:.3);
 const nearX=an.x+nearDx+armLag*1.4+(hold?9*M.grab:0),nearY=an.y+nearDy+bob*1.6;
 if(hold){const [r,b]=armReach('near',hold[0]-nearX,hold[1]-nearY,HERO_FIST.at,armK);nearRot=turnTo(nearRot,r,M.grab);nearBend+=(b-nearBend)*M.grab;}
 const nearArm=o=>drawHeroArm(c,P.arm_near,an,nearX,nearY,nearRot,gloves,'near',o?null:gPal,{k:wear.arm,skin:cfg.skin,bend:nearBend,fist:!!hold&&M.grab>.6,...o});nearArm();

 // Near shoulder piece of the outfit: over the arm it protects, inked where it crosses the shoulder. Then the neck, inside the collar
 if(outfit){
  const wx=v=>BODY_NECK.x+(v-BODY_NECK.x)*wear.x,wy=v=>BODY_NECK.y+(v-BODY_NECK.y)*wear.y,path=p=>{c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(wx(p[i]),wy(p[i+1]));c.closePath();};
  if(outfit.pad){
   inOutfit(()=>{c.beginPath();c.ellipse(an.x+nearDx+armLag*1.4-2,an.y+nearDy+bob*1.6+3,17*wear.x,16*wear.x,0,0,Math.PI*2);c.clip();path(outfit.pad);c.strokeStyle='#3a1509';c.lineWidth=3;c.lineJoin='round';c.stroke();});
   inOutfit(()=>{path(outfit.pad);c.clip();drawOutfit();});
  }  inOutfit(()=>{
   const n=outfit.neck;c.beginPath();c.moveTo(wx(n[0]),-120);for(let i=0;i<n.length;i+=2)c.lineTo(wx(n[i]),wy(n[i+1]));c.lineTo(wx(n[n.length-2]),-120);c.closePath();c.clip();
   drawRigPart(c,P.torso,0,0,tr.px,tr.py,tr.sx,tr.sy,0,false,0,.24);
   drawRigPart(c,headImg,headX-tr.x,headY-tr.y,hd.px,hd.py,hd.sx,hd.sy,headRot,false,HEAD_NECK_CUT-.03,1);
  });
 }

 // A forearm that crosses the chest lies over the shoulder piece
 if(outfit&&nearRot+nearBend<-.75)nearArm({fore:true});
 const collarOn=!!(_cSpr&&_cSpr.collar?.naturalWidth);

 // 8b. Front Cloak Shoulder Collar & Clasp: over the neck stub, under the chin, ends locked to the back cape's edges.
 const hoodTucked=collarOn&&!!HELM_FIT[helmKey(helmId)]?.lining; // a hood's own shoulder cape goes inside the cloak
 if(collarOn){
  const hs=getHelmSprite(helmId),hf=hs?.naturalWidth?getFittedHelm(helmId,hs):null,slim=!!hf&&(!hf.open||hf.size<1);
  if(!outfit){c.save();if(slim){c.beginPath();c.rect(headX-45,headY-60,74,130);c.clip();} // a closed helmet's smaller chin: keep the full-size chin's corners out of sight
  drawRigPart(c,headImg,headX,headY,hd.px,hd.py,hd.sx,hd.sy,headRot,false,HEAD_NECK_CUT-.03,1);c.restore();} // (an outfit has already drawn the neck, inside its collar)
  const fc=getFittedCollar(backId,_cSpr.collar);
  c.save();
  c.translate(0,bob*1.8);
  inWear(()=>c.drawImage(fc.cv,fc.x,fc.y,fc.w,fc.h));
  c.restore();
 }

 // 8c. Head (drawn AFTER cloak collar so the chin sits in front of the neckline; with a cloak its neck is already below the clasp)
 // 8d. Equipped Mask / Visor (locked to head pivot & rotation so it nods and staggers in 1:1 sync). Its rarity glow goes behind
 //     the head, so it rims the mask without tinting the eyes through the eye holes.
 const _mSpr=(maskId&&maskId.startsWith('msk_'))?getMaskSprite(maskId):null;
 const mask=_mSpr&&_mSpr.naturalWidth?getFittedMask(maskId,_mSpr):null;
 const _hSpr=getHelmSprite(helmId);
 const helm=_hSpr&&_hSpr.naturalWidth?getFittedHelm(helmId,_hSpr):null;
 // The face group: head, mask and lining share one transform. Closed helmets shrink it a little so both eyes fit their opening.
 const closed=!!helm&&!helm.open, faceK=closed?helm.face:mask?mask.face:1, faceX=closed?helm.fx+(cfg.face?.[0]||0):0, faceY=closed?helm.fy+(cfg.face?.[1]||0):0, eyesAt=cfg.eyes||HEAD_EYES, skin=cfg.skin||HERO_SKIN;
 const headK=(helm?helm.size:1)*wear.head; // the whole head (face, mask and helmet together), scaled from the neck
 const headDx=helm?helm.dx:0; // closed helmets sit centred over the shoulders
 const inHead=(k,fn,dx=0,dy=0)=>{c.save();c.translate(headX+headDx,headY);if(headRot)c.rotate(headRot);if(headK!==1){c.translate(0,-2);c.scale(headK,headK);c.translate(0,2);}if(dx||dy)c.translate(dx,dy);if(k!==1)c.scale(k,k);fn();c.restore();};
 const headSlice=(im,v0=0,v1=1)=>drawRigPart(c,im,0,0,hd.px,hd.py,hd.sx,hd.sy,0,false,v0,v1);
 const veil=!!(mask?.over&&helm?.lining); // a veil worn with a hood
 // Mask adjustment under closed helmets: [scale,x,y], scaled around the eyes, in face units. The helmet's own (masks) beats the mask's (helm)
 const mAdj=mask&&closed?helm.masks?.[maskId]||mask.helm:null;
 const adjustMask=()=>{if(mAdj){c.translate(8+mAdj[1],-51+mAdj[2]);c.scale(mAdj[0],mAdj[0]);c.translate(-8,51);}};
 const faceOutline=()=>{c.moveTo(-70,-50);c.quadraticCurveTo(-66,-14,-34,0);c.quadraticCurveTo(8,14,46,1);c.quadraticCurveTo(66,-8,71,-27);c.lineTo(68,-50);c.ellipse(0,-56,69,61,0,0,Math.PI,true);c.closePath();};
 const drawMask=()=>inHead(faceK,()=>{
  if(veil){c.translate(12,-31);c.scale(.88,.88);c.translate(-4,31);c.beginPath();c.rect(mask.over[0],-60,mask.over[1]-mask.over[0],160);c.clip();}else
  // Under a closed helmet the mask keeps to the face: wings, rays, ribbons and tassels never poke out behind or below the shell.
  // Under a cap (brim = its lower edge) only what is above the brim is hidden
  if(closed){c.beginPath();if(helm.brim){const [l,r]=helm.ear,g=l>-99?16:0;c.moveTo(l,helm.brim);c.lineTo(r,helm.brim);c.lineTo(r,-14);c.lineTo(r-g/4,120);c.lineTo(l+g,120);c.lineTo(l+g,-14);c.lineTo(l,-14);c.closePath();if(mask.helm){c.clip();c.beginPath();}}
   if(mask.helm){faceOutline();}else if(!helm.brim){const b=helm.jaw;c.moveTo(-42,b);c.lineTo(-52,-2);c.lineTo(-68,-50);c.ellipse(0,-56,68,61,0,Math.PI,Math.PI*2);c.lineTo(68,-50);c.lineTo(mask.far||54,-2);c.lineTo(mask.far||46,b);c.closePath();}c.clip();}
  adjustMask();
  c.drawImage(mask.cv,mask.x,mask.y,mask.w,mask.h);
 },faceX,faceY);
 const drawHelm=()=>inHead(1,()=>{
  if(helm.rot)c.rotate(helm.rot);
  c.drawImage(hoodTucked?getTuckedHood(helmId,helm):helm.cv,helm.x,helm.y,helm.w,helm.h);
 });
 if(opt.part){ // the middle of each eye, so that the eyes of both sides meet half way
  const hx=v=>headX+headDx+headK*(faceX+faceK*v),R=70*headK,e=(mask?.eyes?.length===2?mask.eyes:eyesAt).map(q=>[hx(q[0])]).sort((p,q)=>p[0]-q[0]);
  const mid=headX+headDx,E=(e[1][0]-e[0][0])/2*1.07;
  part('head',{from:[mid-R,e[0][0],e[1][0],mid+R],to:[-R,-E,E,R]});}
 const mPal=mask?_weaponAuraPalette(maskRank,maskRar):null;
 const hPal=helm?_weaponAuraPalette(helmRank,helmRar):null;
 glow(mPal,drawMask);
 glow(hPal,drawHelm);
 if(helm?.inner)inHead(1,()=>{const p=helm.inner,g=c.createLinearGradient(0,-22,0,10);g.addColorStop(0,'#1b120e');g.addColorStop(1,skin[1]);c.fillStyle=g; // hollow above, shaded neck below
  c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill();});
 if(helm?.lining)inHead(1,()=>{const [lx,ly,lw,lh]=helm.lining;if(hoodTucked){c.beginPath();hoodHem(c,helmKey(helmId));c.lineTo(300,-400);c.lineTo(-300,-400);c.closePath();c.clip();}c.fillStyle='#1b120e';c.beginPath();c.ellipse(lx,ly,lw,lh,0,0,Math.PI*2);c.fill();});
 const cropAnt=!!(helm&&helm.crop), capOn=cropAnt&&!!rig.headCap?.naturalWidth;
 inHead(faceK,()=>{
  if(cfg.cheeks&&closed&&!helm.lining){c.beginPath();c.rect(cfg.cheeks[0],-300,cfg.cheeks[1]-cfg.cheeks[0],600);c.clip();} // broad cheeks stay behind the cheek guards
  const hood=!!(helm?.lining||outfit||(collarOn&&cfg.tusks)),low=cfg.chin||0;if(hood){c.save();c.beginPath();
   for(const p of cfg.tusks||[]){for(let i=p.length-2;i>=0;i-=2)c.lineTo((p[i]-hd.px*headImg.naturalWidth)*hd.sx,(p[i+1]-hd.py*headImg.naturalHeight)*hd.sy);c.closePath();}
   c.moveTo(-90,-40);c.lineTo(-300,-40);c.lineTo(-300,-400);c.lineTo(300,-400);c.lineTo(300,-20);c.lineTo(90,-20);c.quadraticCurveTo(66,-3+low,40,2+low);c.quadraticCurveTo(4,9.5+low,-32,1+low);c.quadraticCurveTo(-66,-9+low+(cfg.jaw||0),-90,-40);c.closePath();c.clip();} // hoods and outfits show the round chin, never the neck under it
  headSlice(headImg,cropAnt?(capOn?HEAD_CAP_CUT:HEAD_ANTENNA_CUT):0,hood?1:collarOn?HEAD_NECK_CUT+low/217:1);if(hood)c.restore();
  if(capOn)headSlice(rig.headCap);
  // Eyes look through the mask: shaded skin under each hole, then the live eye (open, blink, hit or cast) moved into it
  adjustMask();
  if(mask?.eyes)mask.eyes.forEach(([ex,ey,rx,ry],i)=>{
   const [sx,sy,hw,hh,px]=eyesAt[i],k=Math.min(.9,Math.max(.62,ry*1.35/hh*1.15));
   c.save();c.beginPath();c.ellipse(ex,ey,rx,ry,0,0,Math.PI*2);c.clip();
   c.fillStyle=skin[0];c.fillRect(ex-rx,ey-ry,rx*2,ry*2);
   c.translate(ex-px*k,ey-sy*k);c.scale(k,k);c.beginPath();c.ellipse(sx,sy,hw,hh,0,0,Math.PI*2);c.clip();headSlice(headImg,HEAD_CAP_CUT);
   c.restore();
  });
 },faceX,faceY);
 if(mask&&!veil)drawMask();
 // 8e. Equipped Helmet / Hood / Circlet (drawn AFTER mask so brow/hood/cheeks sit cleanly OVER any equipped mask!)
 if(helm)drawHelm();
 if(veil)drawMask();
 // A raised near hand passes in front of the chin
 if(!portrait&&(hold||nearBend<-.5)&&nearY+armPoint('near',nearRot,nearBend,[0,70],armK)[1]<-22)nearArm({fore:true});
 // 9. Off-Hand: shields on the forearm, totems and summoner relics carried in the near hand, both in full view.
 //     — larger & with full rank/rarity VFX!
 if(offId&&!offId.startsWith('quv_')&&!portrait){
  part('off',{at:offId.startsWith('shd_')?cfg.shield.x+nearDx:an.x+nearDx-24});
  const shield=offId.startsWith('shd_'),offS=shield?cfg.shield.s:92,ca=Math.cos(nearRot),sa=Math.sin(nearRot);
  c.save();
  if(shield)c.translate(cfg.shield.x+nearDx+armLag*2.2-M.near*8, cfg.shield.y+nearDy+bob*1.8-Math.abs(M.near)*3);
  else if(nearBend){const h=armPoint('near',nearRot,nearBend,[4,72],armK);c.translate(nearX+h[0],nearY+h[1]);}
  else c.translate(an.x+nearDx+armLag*1.4-24*ca-104*sa, an.y+nearDy+bob*1.6-24*sa+104*ca);
  c.rotate(-0.06+armLag*0.08+hit*0.35);
  drawWeaponVFX(c,t,offS,offRank,offRar,'back',isNight);
  const sPal=_weaponAuraPalette(offRank,offRar);
  lit(sPal,()=>drawAtlasOnCanvas(c,offId,offS,offS));
  drawWeaponVFX(c,t,offS,offRank,offRar,'front',isNight);
  c.restore();
 }

 part('fx');
 // 11. Impact hit-flash ring when struck
 if(!portrait&&hit>0.38){
  const fa=Math.min(0.65,(hit-0.38)*1.1);
  c.save();
  c.filter='none';
  c.globalAlpha=fa;
  const fl=c.createRadialGradient(0,-20,6,0,-20,120);
  fl.addColorStop(0,'#fff6d6');fl.addColorStop(0.45,'rgba(255,110,70,0.55)');fl.addColorStop(1,'rgba(255,60,40,0)');
  c.fillStyle=fl;c.beginPath();c.arc(0,-20,120,0,Math.PI*2);c.fill();
  c.restore();
 }

 // 12. Ambient hero sparkles for winged or high-rank hero
 if(!portrait&&(backId||rank>=5)){
  const count=(backId?5:0)+Math.min(7,rank);
  const pal=_weaponAuraPalette(rank,rar);
  const spCol=pal?pal.spark:'#d8f6ff';
  c.save();
  c.filter='none';
  for(let j=0;j<count;j++){
   let sp=Math.sin(t*2.5+j*3.72);if(sp<0.22)continue;
   let sx=Math.cos(j*3.53)*135, sy=-30+Math.sin(j*4.35+t)*85;
   c.save();c.globalAlpha=.65;c.translate(sx,sy);c.scale(sp,sp);c.fillStyle=spCol;
   c.beginPath();c.moveTo(0,-9);c.lineTo(2,-2);c.lineTo(7,0);c.lineTo(2,2);c.lineTo(0,9);c.lineTo(-2,2);c.lineTo(-7,0);c.lineTo(-2,-2);c.fill();
   c.restore();
  }
  c.restore();
 }

 c.restore();
}

function ant(c,x,y,size,t,opt={}){
 if(opt.monster===undefined){const _r=HERO_RIGS[opt.job??(typeof S!=='undefined'?S.job:0)]||HERO_RIGS[0];if(_r&&_r.ready)return drawModularHero(c,x,y,size,t,opt,_r)}
 if(opt.monster!==undefined)return petArt(c,x,y,size,t,opt);if(!sprites.face0?.naturalWidth)return
 let {windup=0,dir=1,gear=[],tone=0,boss=false,move=0,hit=0,kick=0,ang=0,rank=0,kind=0,rar=0,side=false,portrait=false,show=true}=opt
 let bob=Math.sin(t*3.6),march=Math.sin(t*15)*move,step=Math.abs(march),turn=side?1:0,h=turn,flap=Math.round((.5+.5*Math.sin(t*(move?9:4.6)))*8),skin=[0,-55,127,194,295,73,230][tone%7]
 if(!side&&!portrait&&Math.sin(t*.97)>.89)h=2
 function part(key,hue=0,v=turn){
  let name=key+v,p=sprites[name];if(!p?.naturalWidth)return
  let [l,top,w,h]=bounds[name]||[0,0,540,540]
  if(hue){
   let hash=name+'@'+hue,a=tintCache.get(hash)
   if(!a){a=document.createElement('canvas');a.width=w;a.height=h;let ctx=a.getContext('2d');ctx.filter='hue-rotate('+hue+'deg)';ctx.drawImage(p,l,top,w,h,0,0,w,h);if(tintCache.size>95)tintCache.delete(tintCache.keys().next().value);tintCache.set(hash,a)}
   c.drawImage(a,l-270,top-482);return
  }
  c.drawImage(p,l,top,w,h,l-270,top-482,w,h)
 }
 let dye=i=>[0,0,99,235,-69][gear[i]||0]
 c.save();c.translate(x,y);c.scale(dir*size*.665,size*.665)
 if(!portrait){let sh=c.createRadialGradient(0,0,3,0,0,144);sh.addColorStop(0,'#210615b0');sh.addColorStop(1,'#21061500');c.save();c.scale(1,.19);c.fillStyle=sh;c.fillRect(-146,-145,292,290);c.restore()}
 c.translate(-hit*29-kick*12,-step*12);c.rotate(hit*-.16+move*.055-kick*.05)
 if(gear[7]||boss){
  c.save();c.translate(0,bob*5)
  for(let f of [-1,1]){let key='wing'+f+turn;part(key,[0,0,-89,62,133][gear[7]||1],flap&&sprites[key+'f'+flap]?'f'+flap:'')}
  c.restore()
 }
 for(let f of [1,-1]){
  c.save();c.translate(march*f*31,-Math.max(0,march*f)*18+step*8);c.rotate(march*f*.12)
  part((gear[6]?'boot':'foot')+f,dye(6));c.restore()
 }
 c.translate(-windup*22,bob*3+windup*17);part('base',skin)
 if(gear[4])part('tunic',dye(4))
 if(gear[8])part('neck',dye(8))
 c.save();c.translate(0,bob*4+kick*9);c.translate(0,-142);c.rotate(.032*Math.sin(t*2)+kick*.08-.055*hit-windup*.13);c.translate(0,142)
 let eyes=(t%4.53<.113||hit>.7)
 part(eyes?'shut':'face',skin,h);part(gear[2]||boss?'visor':'locks',dye(2),h)
 if(gear[3]||boss)part('domino',dye(3),h)
 c.restore()
 for(let f of [1,-1]){
  c.save()
  c.translate(-windup*f*38,-windup*f*32);c.translate(-f*march*22-(f===1?kick*22:0),f*bob*4-(f===1?kick*25:0))
  part((gear[5]?'glove':'hand')+f,gear[5]?dye(5):skin)
  if(gear[11]&&f<0)part('bracelet',dye(11))
  if(gear[f>0?10:9])part('ring'+f,dye(f>0?10:9))
  if(f<0&&gear[1])part('shield',dye(1))
  c.restore()
 }
 if(show&&!portrait&&lootArt?.naturalWidth){
  let a=lootArt.width/5
  c.save();c.translate(123-march*18-kick*25-windup*38,-96-bob*4-kick*32-windup*32)
  c.rotate(-.09+Math.sin(t*2.5)*.08-(side?ang*.007:0)-kick*.45-windup*.57)
  if(rar>=6&&S.fx){
    c.save();c.rotate(t*.58);c.fillStyle=rar===6?'#b2ffff9c':'#ffc728bc'
    for(let j=0;j<12;j++){c.rotate(Math.PI/6);c.beginPath();c.moveTo(-10,40);c.lineTo(0,83+cos(t*4+j)*15);c.lineTo(10,40);c.fill()}
    c.restore()
  }
  if(rank||rar>=4){c.shadowBlur=9+rank*1.3;c.shadowColor=rar===6?'#23fcff':rar===7?'#ffe935':'#fff789'}
  if(opt.tier)c.filter='hue-rotate('+opt.tier*48+'deg)'
  c.drawImage(lootArt,(kind%5)*a+2,Math.floor(kind/5)*a+2,a-4,a-4,-75,-75,153,153)
  c.restore()
 }
 if(!portrait)for(let j=0;j<(gear[7]?7:0)+rank+rar;j++){
  let i= Math.sin(t*2.4+j*3.72);if(i<.18)continue
  let a=j<7&&gear[7]?Math.cos(j*3.53)*230:120+Math.sin(j*2.4)*64,b=j<7&&gear[7]?-240+Math.sin(j*4.35+t)*67:-84+Math.cos(t+j*4.13)*67
  c.save();c.translate(a,b);c.scale(i,i);c.fillStyle=rar==6?'#f0ffff':'#fff7b8';c.beginPath();c.moveTo(0,-11);c.lineTo(2,-2);c.lineTo(9,0);c.lineTo(2,2);c.lineTo(0,11);c.lineTo(-2,2);c.lineTo(-9,0);c.lineTo(-2,-2);c.fill();c.restore()
 }
 c.restore()
}
function portrait(){
 let f=document.getElementById('face')
 if(f){let q=f.getContext('2d');q.clearRect(0,0,f.width,f.height);ant(q,70,187,.73,1,{...appearance(),portrait:true})}
}
if(typeof Image!=='undefined')Promise.all(Object.values(sprites).map(p=>p.decode().catch(()=>{}))).then(portrait)


let screen=0,bagPage=0,filterSlot=-1,merch='',dress=[],tool='',dragID=-1
const iconID=x=>x.iconIdx!=null?x.iconIdx:(x.slot?11+x.slot:x.k)
function art(n,sz,hue=0){return `<i class=relic style="width:${sz}px;height:${sz}px;background-position:${n%5*25}% ${Math.floor(n/5)*25}%;filter:hue-rotate(${hue}deg) drop-shadow(0 2px 1px #6d320c60)"></i>`}
function relic(x,n){const inner=(x&&x.id&&typeof hasAtlasIcon==='function'&&hasAtlasIcon(x.id))?atlasIcon(x.id,Math.round(n*.94)):art(iconID(x),Math.round(n*.9),x.hue||0);return '<span class="looticon grade'+x.rar+'" style="--grade:'+(colors[x.rar]||'#c6c3c1')+'">'+inner+'</span>'}
const locked=x=>!canEquipItem(x).ok
const inUse=i=>i>=0&&S.eq.includes(i)
const offer=x=>x.source==='arena'
function kit(){
 if(S.claims.m4)return
 S.claims.m4=1
}
function inventory(p=0,c=0,id=-1){
 if(p===2)return upgradeBench(id)
 
 if(p!==screen||id<0||page!=='inventory'){filterSlot=-1;merch='';bagPage=0;look=1;holding=true}
 if(p===1&&id<0){ownedOnly=false;fOrder=0}screen=p;category=c;page='inventory';selection=id;keys={};drawBag()
}
function openSlot(j){
 if(!screen&&selection>=0&&selection!==S.eq[j]&&S.bag.includes(selection)&&slotMatchesItem(item(selection),j))return wearNow(j)
 if(screen===1){filterSlot=j;merch='';category=j?1:0;bagPage=0;selection=-1}
 else if(S.eq[j]>=0){selection=S.eq[j];filterSlot=-1}
 else{screen=0;filterSlot=j;category=j?2:1;selection=-1;bagPage=0}
 drawBag()
}
const _uiIco=(id,sz=18)=>typeof hasAtlasIcon==='function'&&hasAtlasIcon(id)?atlasIcon(id,sz,'tab-ico'):'';
const _btnIco=(id,label,sz=18)=>`<span class="ico-lbl">${_uiIco(id,sz)}<span>${label}</span></span>`;
const _TIER_NAMES=['Common','Rare','Epic','Legendary','Astral'];
const _CLASS_META=[
 {ico:'wpn_r3_sunbow',col:'#5ce08d',glow:'rgba(92,224,141,.28)',sub:'Swift Marksman'},
 {ico:'wpn_m3_aurora',col:'#66c2ff',glow:'rgba(102,194,255,.30)',sub:'Elemental Arcanist'},
 {ico:'shd_t3_titan',col:'#f5b84c',glow:'rgba(245,184,76,.30)',sub:'Armored Juggernaut'},
 {ico:'wpn_h3_worldtree',col:'#7ee8a8',glow:'rgba(126,232,168,.28)',sub:'Grove Botanist'},
 {ico:'wpn_b3_vulcan',col:'#ff8a42',glow:'rgba(255,138,66,.30)',sub:'Ordnance & Laser Tech'},
 {ico:'wpn_n3_reaper',col:'#c278ff',glow:'rgba(194,120,255,.32)',sub:'Dark Mage & Summoner'}
];

function gearSlot(j){
 let id=S.eq[j],x=id>=0?item(id):null,waiting=selection>=0&&slotMatchesItem(item(selection),j)&&selection!==id
 let rebLock=j===7&&(S.reb||0)<1
 let name=slots()[j]+(rebLock?' (Unlocks on Rebirth)':x?' · '+x.name+(x.u?' +'+x.u:'')+' (Double-click to unequip)':'')
 return `<div class="worn-wrap ${x?'filled':'empty-slot'} ${waiting?'dest':''} ${x&&selection===id?'active':''} ${j<2?'wep-slot':''}" data-grade="${x?x.rar:0}"><button title="${name}" aria-label="${name}" onclick="openSlot(${j})" ${x?`ondblclick="event.stopPropagation();selection=${id};wearNow(${j})"`:''} data-slot="${j}" data-grade="${x?x.rar:0}" class="cell worn ${x?'filled':'empty-slot'} ${waiting?'dest':''} ${x&&selection===id?'active':''}" style="--rim:${x?colors[x.rar]:'#8a6b48'}">${x?relic(x,j<2?48:45):`<span class=ghost>${art(j?j+11:0,32)}</span>`}${x?.u?'<em>+'+x.u+'</em>':''}</button></div>`
}
function dropItem(j){
 if(dragID<0||!slotMatchesItem(item(dragID),j)){dragID=-1;toast('Choose the matching slot');return}
 selection=dragID;dragID=-1;wearNow(j)
}
function toggleUnlockAllEquip(){
 S._unlockAllEquip=!S._unlockAllEquip;
 if(typeof save==='function')save();
 drawBag();
}
function switchTestClass(j){
 const nj=Math.max(0,Math.min(5,+j||0));
 S.job=nj;
 if(typeof save==='function')save();
 if(typeof portrait==='function')portrait();
 drawBag();
}
function wearNow(targetSlot=-1){
 let id=selection;if(id<0)return
 let x=item(id)
 if(!S.bag.includes(id))return
 let chk=canEquipItem(x)
 if(!chk.ok)return toast(chk.reason)
 if(!x.slot&&S.trial>=0)return toast('Finish or cancel your weapon trial first')
 let sl=targetSlot>=0&&slotMatchesItem(x,targetSlot)?targetSlot:x.slot
 if(x.slot===9&&targetSlot<0){
  if(S.eq[9]===id)sl=9
  else if(S.eq[10]===id)sl=10
  else sl=S.eq[9]<0?9:S.eq[10]<0?10:9
 }
 let old=S.eq[sl]
 S.eq[sl]=old===id?-1:id
 sound(720,.27,1290);save()
 if(!screen){selection=-1;filterSlot=-1}else selection=id
 drawBag()
}
function heroPanel(){
 let st=stats(),check=stats(dress),trial=dress.some((a,i)=>a!==S.eq[i])
 let bp=st[0]*8+st[1]*5+st[2]+st[3]*2+st[4]+st[5]+st[6],diff=check[0]*8+check[1]*5+check[2]+check[3]*2+check[4]+check[5]+check[6]-bp
 let d=v=>v?` <span class="${v>0?'gain':'loss'}">${v>0?'+':''}${v}</span>`:''
 let leftStats=[['Attack',st[0],check[0]-st[0],''],['Health',st[2],check[2]-st[2],''],['Stamina',st[4],check[4]-st[4],''],['Crit DMG',st[6],check[6]-st[6],'%']]
 let rightStats=[['Defense',st[1],check[1]-st[1],''],['Agility',st[3],check[3]-st[3],''],['Crit Chance',st[5],check[5]-st[5],'%']]
 let sb=computeSetBonuses(dress)
 let xpMax=Math.max(1,need()),xpPct=Math.max(0,Math.min(100,Math.round((S.xp/xpMax)*100)))
 let cm=_CLASS_META[S.job]||_CLASS_META[0]
 return `<section class=paper style="--cls-col:${cm.col};--cls-glow:${cm.glow}">
 <div class=class-hdr-v92>
  <button class=cls-trigger onclick="profile()" title="Open Character Profile">
   <span class=cls-emblem>${_uiIco(cm.ico,26)}</span>
   <span class=cls-title-wrap>
    <b class=cls-name>${jobs()[S.job]}</b>
    <small class=cls-sub>${cm.sub}</small>
   </span>
  </button>
  <div class=lvl-crest-wrap title="Character Level ${S.lv}">
   <div class=lvl-crest><small>LV</small><b>${S.lv}</b></div>
  </div>
 </div>
 <div class=theater dir=ltr>
 <div class=rail>${[2,3,4,5,6].map(gearSlot).join('')}</div>
 <div class=stage><div class=stage-aura></div><div class=stage-altar></div><canvas id=preview width=690 height=544></canvas>
 <div class=weps>${gearSlot(0)}${btn('3D','inspect3D(true)','turner')}${btn('↻','look*=-1','turner')}${btn(holding?'◉':'○','holding=!holding;drawBag()','turner')}${gearSlot(1)}</div></div>
 <div class=rail>${[7,8,9,10,11].map(gearSlot).join('')}</div>
 </div>
 <div class="heroPower ${trial?(diff>0?'pw-up':diff<0?'pw-down':'pw-same'):''}">
  <div class=hp-top>
   <span class=bp-badge>
    <span class=bp-ico-ring>${_uiIco('ui_sp_star',17)}</span>
    <span class=bp-lbl>${trial?'Preview Power':'Battle Power'}</span>
   </span>
   <span class=bp-right>
    <b class=bp-val>${(trial?bp+diff:bp).toLocaleString()}</b>
    ${trial&&diff?`<span class="pw-delta ${diff>0?'up':'down'}">${diff>0?'▲ +':'▼ '}${diff}</span>`:''}
   </span>
  </div>
 </div>
 <div class=xp-strip title="Experience: ${S.xp.toLocaleString()} / ${xpMax.toLocaleString()} (${xpPct}%)">
  <span class=xp-tag>XP</span>
  <div class=xp-track><span class=xp-orb></span><i style="width:${Math.max(2,xpPct)}%"></i></div>
  <span class=xp-nums>${S.xp.toLocaleString()} / ${xpMax.toLocaleString()} <em>${xpPct}%</em></span>
 </div>
 <div class=stats-box-v91>
  <div class=attr-col>${leftStats.map(r=>`<div class=stat-row><span>${r[0]}</span><b>${r[1]}${r[3]}${d(r[2])}</b></div>`).join('')}</div>
  <div class=attr-div></div>
  <div class=attr-col>${rightStats.map(r=>`<div class=stat-row><span>${r[0]}</span><b>${r[1]}${r[3]}${d(r[2])}</b></div>`).join('')}<div class=stat-row><span>Set Bonus</span><b>×${sb.count}</b></div></div>
 </div>
 <div class=setline>${sb.activeSets.length?sb.activeSets.map(s=>`<b>${s.name} (${s.tier}pc)</b>: ${s.desc}`).join(' · '):'Equip 2 or 4 pieces of a matching Armor Set for set bonuses.'}</div></section>`
}
function tab(n){category=n;bagPage=0;filterSlot=-1;selection=-1;merch='';drawBag()}
function itemsHere(){
 let list=screen===1?ITEM_CATALOG.filter(c=>c.source==='market'||c.source==='arena').map(c=>c.cid):S.bag.filter(i=>screen===2||category===4||!inUse(i))
 if(screen===0&&[0,3].includes(category)&&filterSlot===-1){const consIds=CONSUMABLE_CATALOG.map(c=>-1000-c.idx);const ownedMats=MAT_CATALOG.filter(m=>getMat(m.id)>0).map(m=>-3-m.idx);const oreEntry=(S.o||0)>0?[-2]:[];list=[...consIds,...oreEntry,...ownedMats,...list]}
 if(screen===1){
  if(ownedOnly)list=list.filter(i=>!ownsCatalogItem(i))
  if(fOrder===4)list=list.filter(i=>!locked(item(i)))
  else if(fOrder===5)list=list.filter(i=>offer(item(i))?S.a>=item(i).arenaCost:S.g>=cost(item(i)))
  else if(fOrder)list.sort((a,b)=>fOrder===1?item(b).rar-item(a).rar:fOrder===2?cost(item(a))-cost(item(b)):item(b).power-item(a).power)
 }
 const q=(merch||'').toLowerCase()
 return list.filter(i=>{
  if(i<0){
   if(!q)return true
   return supplies(i,32)[0].toLowerCase().includes(q)
  }
  let x=item(i)
  if(q&&!x.name.toLowerCase().includes(q))return false
  if(filterSlot>=0)return slotMatchesItem(x,filterSlot)
  if(screen===1)return [!x.slot,x.slot>0,x.rar>=2,cost(x)<x.price*(1-(S.shop-1)*.04)-1&&!offer(x),offer(x)][category]
  return [true,!x.slot,x.slot>0,false,inUse(i)][category]
 })
}
const supplies=(i,sz=72)=>{
 if(i===-2)return ['Forge Ore',S.o||0,(typeof hasAtlasIcon==='function'&&hasAtlasIcon('ui_ore'))?atlasIcon('ui_ore',sz):ico(6,sz),'Refined crafting ore used in the Forge for gear enhancements, tier evolution, and town upgrades.',0]
 if(i<=-1000){
  const c=CONSUMABLE_CATALOG[-1000-i];if(!c)return ['Tonic',0,'','',0]
  const bSlot=(S.belt||[]).indexOf(c.id)
  return [c.name,getCons(c.id),(typeof hasAtlasIcon==='function'&&hasAtlasIcon(c.id))?atlasIcon(c.id,sz):`<span style="font-size:34px;color:${c.col}">${c.glyph}</span>`,c.desc+(bSlot>=0?` · Equipped in Belt Slot ${bSlot+1}`:''),1]
 }
 const m=MAT_CATALOG[-3-i];if(!m)return ['Material',0,'','',0]
 const mr=m.tier?Math.min(4,m.tier):0
 return [m.name,getMat(m.id),(typeof hasAtlasIcon==='function'&&hasAtlasIcon(m.id))?atlasIcon(m.id,sz):`<span style="font-size:34px;color:${m.col}">${m.glyph}</span>`,m.desc+' · Source: '+m.source,mr]
}
function pick(i){selection=i;drawBag()}
function cell(i){
 if(i===undefined)return '<div class="cell-wrap blank-wrap"><div class="cell blank"></div></div>'
 let x=i>=0?item(i):null,z=x?null:supplies(i,72)
 let hint=x?x.name+' · '+titleOf(x)+' · '+(x.slot?slots()[x.slot]:x.effect)+' · +'+x.power+' (Double-click to '+(inUse(i)?'unequip':'equip')+')':z[0]+' ×'+z[1]
 let selected=selection===i?'active':''
 if(screen===1){
  return `<button data-grade="${x.rar}" style="--rim:${colors[x.rar]}" class="sale ${selected}" onclick="pick(${i})" title="${hint}">
   <div class=sale-ico>${relic(x,70)}</div>
   <span class=sale-name>${x.name}</span>
   <small>${titleOf(x)} · Lv.${x.reqLv}${x.bypassLv?'*':''} · ${x.power} PWR</small>
   <span class=tag>${offer(x)?ico(7,18)+x.arenaCost:ico(4,18)+cost(x)}</span>
  </button>`
 }
 let grade=x?x.rar:(z[4]||0)
 let rim=x?colors[x.rar]:(grade?colors[grade]:'#7d6b56')
 let isLocked=x?!canEquipItem(x).ok:false
 let badge=x?(x.u?'<em>+'+x.u+'</em>':''):'<em>×'+z[1]+'</em>'
 let beltIdx=(!x&&i<=-1000&&CONSUMABLE_CATALOG[-1000-i])?(S.belt||[]).indexOf(CONSUMABLE_CATALOG[-1000-i].id):-1
 let beltMark=beltIdx>=0?`<span class=belt-badge title="Equipped in Tactical Belt Slot ${beltIdx+1}"><i class=bb-pip></i>B${beltIdx+1}</span>`:''
 let wornMark=x&&inUse(i)?'<small class=worn-chk>✓</small>':''
 let lockMark=isLocked?'<span class=lock-badge title="Cannot equip yet">🔒</span>':''
 let label=x?x.name:z[0]
 return `<div class="cell-wrap ${selected} ${isLocked?'locked-item':''} ${beltIdx>=0?'in-belt':''}" data-grade="${grade}" style="--rim:${rim}">
  <button aria-label="${hint}" data-grade="${grade}" class="cell item-card ${x?'gear-card':'sup-card'} ${selected} ${isLocked?'locked-item':''}" style="--rim:${rim}" title="${hint}" onclick="pick(${i})" ${x?`ondblclick="event.stopPropagation();selection=${i};wearNow()" onpointerdown="beginDrag(event,${i})" oncontextmenu="event.preventDefault();selection=${i};wearNow()"`:''}>
   <span class=card-art>${x?relic(x,70):z[2]}</span>
   <span class=card-name>${label}</span>
   ${badge}${wornMark}${lockMark}${beltMark}
  </button>
 </div>`
}
function restock(){
 let k=screen===1?'shop':'forge',v=S[k],label=screen===1?'Discount ':'Forge luck '
 if(S[k+'End'])return buildBtn(k,'mini')
 return btn(label+(v-1)*4+'% · '+(v===5?'MAX':'Lv '+v+' ↑ '+500*v+' ●'),`improve6('${k}')`,'mini',v===5)
}
function details(){
 let i=selection
 if(i===-1){
  return `<div class="baginfo empty-info" data-grade="0">
   <div class=insp-ico-wrap data-grade="0"><div class=insp-ico data-grade="0">${_uiIco(filterSlot!==-1?'ui_market':'ui_bag',48)}</div></div>
   <div class=insp-main>
    <div class=insp-top>
     <div class=insp-title-row><span class=insp-name>${filterSlot!==-1?slots()[filterSlot]:'Inspect Equipment'}</span><span class=tier-pill>Ready</span></div>
    </div>
    <div class=insp-mid><p class=insp-desc>${filterSlot!==-1?'Browse the Market for this slot or pick a stored piece from your bag.':'Click an item to inspect · Double-click or drag gear to equip / unequip.'}</p></div>
    <div class=insp-bot><span></span><div class=ops>${btn(_btnIco('ui_profile','Character',14),'profile()','mini')}${btn(_btnIco('ui_market','Market',14),filterSlot>=0?'screen=1;merch=\'\';drawBag()':'inventory(1)','mini green')}</div></div>
   </div>
  </div>`
 }
 if(i<0){
  let z=supplies(i,60)
  if(i<=-1000){
   const c=CONSUMABLE_CATALOG[-1000-i],slotsN=S.beltSlots||2
   const slotBtns=seq(slotsN).map(bi=>{
    const active=(S.belt||[])[bi]===c.id
    return btn(active?`−B${bi+1}`:`Belt ${bi+1}`,`equipBeltSlot(${bi},'${c.id}')`,active?'mini':'green mini')
   }).join('')
   const expBtn=slotsN<5?btn(`+Slot (${400*slotsN}●)`,'expandBeltSlots()','mini'):''
   return `<div class=baginfo data-grade="1">
    <div class=insp-ico-wrap data-grade="1"><div class=insp-ico data-grade="1" style="--rim:${c.col||'#5fb8ff'}">${z[2]}</div></div>
    <div class=insp-main>
     <div class=insp-top>
      <div class=insp-title-row><span class=insp-name style="color:${c.col||'#ffe4a8'}">${z[0]}</span><span class="tier-pill grade-pill-1">×${z[1]} · Belt ${slotsN}/5</span></div>
      ${btn('×','pick(-1)','mini close-insp')}
     </div>
     <div class=insp-mid><p class=insp-desc>${z[3]}</p></div>
     <div class=insp-bot><span></span><div class=ops>${btn(`Buy ${c.price}●`,`buyConsumable('${c.id}')`,'green mini')}${slotBtns}${expBtn}</div></div>
    </div>
   </div>`
  }
  return `<div class=baginfo data-grade="${z[4]||0}">
   <div class=insp-ico-wrap data-grade="${z[4]||0}"><div class=insp-ico data-grade="${z[4]||0}" style="--rim:${colors[z[4]||0]}">${z[2]}</div></div>
   <div class=insp-main>
    <div class=insp-top>
     <div class=insp-title-row><span class=insp-name>${z[0]}</span><span class="tier-pill grade-pill-${z[4]||0}">×${z[1]} · Material</span></div>
     ${btn('×','pick(-1)','mini close-insp')}
    </div>
    <div class=insp-mid><p class=insp-desc>${z[3]}</p></div>
    <div class=insp-bot><span></span><div class=ops>${btn(_btnIco('ui_forge','Refining',14),'stockroom('+(-i-3)+')','mini green')}</div></div>
   </div>
  </div>`
 }
 let x=item(i),{slot,t,u,price,rar}=x,costs=offer(x)?x.arenaCost+' tokens':cost(x)+' ●',isInst=i>=10000&&S.bag.includes(i)
 const _b=typeof itemBonuses==='function'?itemBonuses(x):null
 const _statChips=_b?[['ATK',_b.atk,''],['DEF',_b.def,''],['HP',_b.hp,''],['AGI',_b.agi,''],['SP',_b.sta,''],['Crit',_b.cc,'%'],['CDMG',_b.cd,'%'],['Harv',x.passive?.harvest||0,'']].filter(s=>s[1]>0).map(s=>`<span class=s-pill>${s[0]} <b>+${s[1]}${s[2]}</b></span>`).join(''):`<span class=s-pill>${slot?'Power':'ATK'} <b>+${x.power}</b></span>`
 const _chk=canEquipItem(x)
 const _traitLine=x.traitText?x.traitText:(x.tier===0&&!slot?'Standard gear · No special trait':'')
 let topLeft=`<div class=insp-title-row><span class=insp-name style="color:${colors[rar]}">${x.name}${u?' +'+u:''}</span><span class="tier-pill grade-pill-${rar}">${_TIER_NAMES[rar]||titleOf(x)} · Lv.${x.reqLv}${x.bypassLv?'*':''}</span></div>`
 let midRow=`<div class=stat-pills>${_statChips}</div>`
 let botLeft=`<p class="insp-trait ${!_chk.ok?'is-locked':''}">${_traitLine}${!_chk.ok?(_traitLine?' · ':'')+'🔒 '+_chk.reason:''}</p>`,ops=''
 if(screen===2){
  midRow=`<p class=insp-desc>${'Root|Bloom|Crown|Ascended'.split('|')[Math.floor(u/4)]} · ${chance(x)}% · ${u>=5&&u!==8?'Risk −1':'Safe'} · PWR ${x.power} <label><input type=checkbox ${guard?'checked':''} onchange="guard=this.checked">Protect (3 gems)</label></p>`
  botLeft='<span></span>'
  const _stR=enhanceStoneForRank(u);ops=btn(`Enhance ${_stR.gold}●`,'act(2,0)','green mini',u===12)+btn(S.socketUnlocked?'Socket '+(x.gem||0)+'/3':'Socket 🔒','confirmForge(1)','mini',!S.socketUnlocked||(x.gem||0)>=3)+btn('Refine +'+(x.ref||0),'confirmForge(2)','mini')+btn('Enchant','confirmForge(3)','mini',!!x.ench)+btn('Evolve','confirmForge(4)','mini',t>=4)
 }else if(!isInst){
  ops=btn(_btnIco(offer(x)?'ui_arena_token':'ui_gold_coin','Buy '+costs,14),'act(1,7)','green mini')+(x.source==='market'||x.source==='craft'?btn(_btnIco('ui_forge','Recipe',14),'workshop('+x.cid+')','mini'):'')+(!slot&&_chk.ok?btn('Trial','act(1,9)','mini',S.tries.includes(x.cid)||S.trial>=0):'')
 }else{
  let worn=inUse(i),block=worn||i===S.old
  ops=btn(_btnIco('ui_gold_coin','Sell '+Math.floor(price*.22),13),'sellGear()','mini',block)+btn(_btnIco('ui_ore','Dismantle',13),'confirmDismantle()','mini',block)+btn(`<span class=ico-lbl><span>${worn?'✕ Unequip':'✓ Equip'}</span></span>`,'wearNow()','green mini equip-cta',!_chk.ok||(!slot&&S.trial>=0))
 }
 return `<div class=baginfo data-grade="${rar}">
  <div class=insp-ico-wrap data-grade="${rar}"><div class=insp-ico data-grade="${rar}" style="--rim:${colors[rar]}">${relic(x,62)}</div></div>
  <div class=insp-main>
   <div class=insp-top>${topLeft}${screen===0?btn('×','pick(-1)','mini close-insp'):''}</div>
   <div class=insp-mid>${midRow}</div>
   <div class=insp-bot>${botLeft}<div class=ops>${ops}</div></div>
  </div>
 </div>`
}
let _igConfirmCb=null
function closeGameConfirm(){document.getElementById('ig-confirm')?.remove();_igConfirmCb=null}
function runGameConfirm(){const cb=_igConfirmCb;closeGameConfirm();if(cb)cb()}
function gameConfirm(title,msg,onOk,okLabel='Confirm',danger=true){
 closeGameConfirm();_igConfirmCb=onOk
 const host=document.body
 const el=document.createElement('div');el.id='ig-confirm';el.className='ig-confirm-veil'
 el.innerHTML=`<div class=ig-confirm-box role=dialog aria-modal=true>
  <div class=ig-confirm-hdr><h3>${title}</h3><button class=ig-x onclick="closeGameConfirm()">×</button></div>
  <p class=ig-confirm-msg>${msg}</p>
  <div class=ig-confirm-ops>
   <button class="ig-btn cancel" onclick="closeGameConfirm()">Cancel</button>
   <button class="ig-btn ${danger?'danger':'ok'}" onclick="runGameConfirm()">${okLabel}</button>
  </div>
 </div>`
 host.appendChild(el)
}
function confirmForge(n){
 const titles=['','Socket Gem','Reroll Refinement','Enchant Gear','Evolve Tier']
 const msgs=['','Set a gem into this piece for 5 gems?','Reroll refinement from +1 to +8 for 6 ore?','Enchant this piece for 10 gems?','Unlock the next tier for 20 ore and 3 boss fragments?']
 gameConfirm(titles[n]||'Confirm Forge',msgs[n],()=>act(2,n),'Proceed',false)
}
function confirmDismantle(){
 let i=selection,x=item(i);if(i<10000||inUse(i)||!S.bag.includes(i)||i===S.old)return
 gameConfirm('Dismantle Equipment',`Dismantle <b>${x.name}</b> into crafting ore and materials? This cannot be undone.`,()=>{act(screen,6)},'Dismantle',true)
}
function sortBag(){S.inv.sort((a,b)=>item(a.uid).slot-item(b.uid).slot||item(b.uid).rar-item(a.uid).rar||a.uid-b.uid);syncBagIds();save();drawBag();toast('Sorted by slot and rarity')}
function sellGear(){
 let i=selection,x=item(i),q=Math.floor(x.price*.22)
 if(i<10000||inUse(i)||!S.bag.includes(i)||i===S.old)return
 gameConfirm('Sell Equipment',`Sell <b>${x.name}</b> permanently for <b>${q} Gold</b>? All enhancements will be lost.`,()=>{
  S.g+=q;removeInstance(i);selection=-1;save();drawBag();toast(`Sold ${x.name} for ${q} Gold`)
 },`Sell · ${q} Gold`,true)
}
function setPage(n){bagPage=n;selection=-1;drawBag()}
function searchItems(v){merch=v.trim().slice(0,25);bagPage=0;selection=-1;drawBag();let e=$('lookup');if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}}
function _renderPaging(cur,count){
 if(count<=1)return `<span class=page-meta>Page 1 / 1</span>`
 let pages=[]
 if(count<=7){for(let k=0;k<count;k++)pages.push(k)}
 else{
  pages.push(0)
  let s=Math.max(1,cur-1),e=Math.min(count-2,cur+1)
  if(s>1)pages.push(-1)
  for(let k=s;k<=e;k++)pages.push(k)
  if(e<count-2)pages.push(-1)
  pages.push(count-1)
 }
 return btn('‹','setPage('+Math.max(0,cur-1)+')','pg-nav',cur===0)+
  pages.map(p=>p<0?'<span class=pg-dots>…</span>':btn(p+1,'setPage('+p+')',p===cur?'pickpage':'')).join('')+
  btn('›','setPage('+Math.min(count-1,cur+1)+')','pg-nav',cur>=count-1)
}
function drawBag(){
 let shop=screen===1,smith=screen===2,items=itemsHere(),per=shop?8:18,count=Math.max(1,Math.ceil(items.length/per))
 if(selection>=0&&screen!==1&&!S.bag.includes(selection)&&!inUse(selection))selection=-1
 if(selection>=0&&items.includes(selection))bagPage=Math.floor(items.indexOf(selection)/per)
 bagPage=Math.min(count-1,bagPage)
 if(selection===-1&&screen!==0)selection=items[bagPage*per]??-1
 dress=S.eq.slice()
 if(selection>=0){const _sx=item(selection);const _psl=_sx.slot===9&&S.eq[9]>=0&&S.eq[10]<0?10:_sx.slot;dress[_psl]=selection}
 let navTabs=[['Bag','ui_bag'],['Market','ui_market'],['Upgrade','whetstone'],['Craft','ui_forge']]
 let catTabs=shop
  ?[['Weapons','wpn_g3_sun_axe'],['Apparel','set_l_sunstrider_s4'],['Rare +','ui_gems'],['Deals','ui_gold_coin'],['Arena','ui_arena_token']]
  :[['All','ui_chest'],['Weapons','wpn_g3_sun_axe'],['Apparel','set_l_sunstrider_s4'],['Supplies','cons_heal_s'],['Equipped','ui_profile']]
 let cells=seq(per).map(i=>cell(items[bagPage*per+i])).join('')
 let hdrTitle=shop?'Market':smith?'Upgrade Bench':'Inventory'
 let hdrIco=shop?'ui_market':smith?'whetstone':'wild_clover'
 show8(`<div id=cabinet class="cab-v89 cab-v90 cab-v92">
 <i class="cab-fil tl" aria-hidden=true></i><i class="cab-fil tr" aria-hidden=true></i><i class="cab-fil bl" aria-hidden=true></i><i class="cab-fil br" aria-hidden=true></i>
 <div class=cab-moss-trim aria-hidden=true></div>
 <header class=woodbar>
  <div class="flex nav-group">${navTabs.map((t,j)=>btn(_btnIco(t[1],t[0],20),j===3?'workshop()':'inventory('+j+')',screen===j?'chosen':'')).join('')}${screen===0?btn(_btnIco('ui_chest','Spawn All',18),'spawnAllTestItems()','spawn-btn'):''}</div>
  <div class="flex util-group">${wallet()}${btn('×','home()','round')}</div>
 </header>
 <div class=cabbody>${heroPanel()}<section class=pack>
  <div id=cabinet6 class=packtop>
   <div class=pack-heading>${_uiIco(hdrIco,20)}<h2>${hdrTitle}</h2><span class=pack-badge>${items.length}</span><i class=hdr-rule></i></div>
   <div class=pack-tools>
    ${btn(S._unlockAllEquip?'🔓 All Unlocked':'🔒 Unlock Equip','toggleUnlockAllEquip()',S._unlockAllEquip?'mini green':'mini')}
    <select class=ordering title="Switch Hero Class (Safe Test)" aria-label="Switch Hero Class" onchange="switchTestClass(this.value)">${jobs().map((jn,ji)=>'<option value="'+ji+'" '+(ji===S.job?'selected':'')+'>'+jn+'</option>').join('')}</select>
    ${filterSlot>=0?btn(slots()[filterSlot]+' ×','tab(0)','mini'):''}
    ${shop?`<select class=ordering onchange="fOrder=+this.value;setPage(0)">${['Sort','Rarity','Price','Power','Usable','Affordable'].map((a,i)=>'<option value="'+i+'" '+(i===fOrder?'selected':'')+'>'+a+'</option>').join('')}</select><label class=omit><input type=checkbox ${ownedOnly?'checked':''} onchange="ownedOnly=this.checked;setPage(0)">New</label>`:''}
    ${!smith?`<div class=search-wrap><span class=search-ico>⌕</span><input id=lookup type=search placeholder="Search..." maxlength=25 oninput="searchItems(this.value)"></div>`:''}
    ${screen?restock():btn(_btnIco('ui_sp_star','Sort Bag',15),'sortBag()','mini sort-btn')}
   </div>
  </div>
  <div class=tabstrip>${catTabs.map((t,j)=>smith&&j===3?'':btn(_btnIco(t[1],t[0],17),'tab('+j+')',filterSlot<0&&category===j?'picktab':'')).join('')}</div>
  <div id=list class="${shop?'stock':'tray'}">${cells}</div>
  <div class=paging>${items.length?_renderPaging(bagPage,count):'<span class=empty-msg>No matching items</span>'}</div>
  ${details()}</section></div></div>`)
 if($('lookup'))$('lookup').value=merch
 document.querySelectorAll?.('.turner').forEach((b,k)=>b.title=k===0?'Inspect in 3D':k===2?'Show or hide weapon':'Turn around')
}

function beginDrag(e,id){
 if(e.button!==0||inUse(id)||!S.bag.includes(id))return
 let source=e.currentTarget,startX=e.clientX,startY=e.clientY,ghost=null
 source.setPointerCapture(e.pointerId)
 source.onpointermove=ev=>{
  if(!ghost&&Math.hypot(ev.clientX-startX,ev.clientY-startY)<6)return
  if(!ghost){
   ghost=document.createElement('div')
   ghost.style.cssText='position:fixed;z-index:500;pointer-events:none;transform:translate(-50%,-50%)'
   ghost.innerHTML=relic(item(id),68)
   document.body.appendChild(ghost)
   document.querySelector('[data-slot="'+item(id).slot+'"]')?.classList.add('dragover')
  }
  ghost.style.left=ev.clientX+'px';ghost.style.top=ev.clientY+'px'
 }
 function clean(){
  ghost?.remove();document.querySelector('.dragover')?.classList.remove('dragover')
  source.onpointermove=source.onpointerup=source.onlostpointercapture=null
 }
 source.onlostpointercapture=clean
 source.onpointerup=ev=>{
  if(!ghost)return
  let target=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-slot]')
  clean()
  if(target){dragID=id;dropItem(+target.dataset.slot)}
 }
}

function spawnAllTestItems(){
 if(!S)return;
 const owned=new Set((S.inv||[]).map(x=>x.itemId||x.id||x.cid));
 let addedGear=0,addedMats=0,addedCons=0;
 if(typeof ITEM_CATALOG!=='undefined'){
  for(const it of Object.values(ITEM_CATALOG)){
   if(!owned.has(it.id)){grantItem(it.id);owned.add(it.id);addedGear++}
  }
 }
 if(typeof MAT_CATALOG!=='undefined'){
  for(const m of MAT_CATALOG){addMat(m.id,99);addedMats++}
 }
 if(typeof CONSUMABLE_CATALOG!=='undefined'){
  for(const c of CONSUMABLE_CATALOG){addCons(c.id,99);addedCons++}
 }
 S.g=Math.max(S.g||0,999999);
 S.d=Math.max(S.d||0,9999);
 S.o=Math.max(S.o||0,9999);
 S.a=Math.max(S.a||0,999);
 S.crests=Math.max(S.crests||0,10);
 if(typeof save==='function')save();
 if(typeof inventory==='function')inventory(screen||0);
 if(typeof toast==='function')toast(`Spawned ${addedGear} gear, ${addedMats} mats (×99), ${addedCons} potions (×99)!`);
}
