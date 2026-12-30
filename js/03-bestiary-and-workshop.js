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
 ['Burr Mite',18,62,468,391,'Burr burst',6,4],
 ['Sporewick Sovereign',510,493,491,457,'Sporequake',10,6],
 ['Mireback Snail',18,62,468,391,'Shell guard',6,4],
 ['Puffcap Lobber',18,62,468,391,'Spore lob',6,6],
 ['Glimmerdarter',0,1,310,286,'Dart strafe',7,7],
 ['Bogsnapper',18,62,468,391,'Mire snap',6,4],
 ['Lanternfly Mystic',18,62,468,391,'Biolume hex',6,9],
 ['Fenleech Siphon',18,62,468,391,'Life drain',6,6],
 ['Cauldron Toadbug',18,62,468,391,'Acid mire',6,6],
 ['Will-o-Midge',0,1,310,286,'Marsh wisp',7,9],
 ['Mycelium Mantis',18,62,468,391,'Spore slash',6,6],
 ['Broodshroom Matron',18,62,468,391,'Spore brood',6,6],
 ['Sporeling Puff',18,62,468,391,'Puff pop',6,6],
 ['Honeybolt Matriarch',510,493,491,457,'Amber Tempest',11,2],
 ['Amberback Scarab',18,62,468,391,'Amber shell',6,4],
 ['Honeycomb Mortar',18,62,468,391,'Comb barrage',6,2],
 ['Sunlance Hornet',0,1,310,286,'Sunlance dive',7,2],
 ['Canyon Antlion',18,62,468,391,'Sandpit snare',6,4],
 ['Pollen Weaver',18,62,468,391,'Sun hex',6,9],
 ['Nectar Apothecary',18,62,468,391,'Nectar brew',6,7],
 ['Resin Crusher',18,62,468,391,'Molten resin',6,3],
 ['Gilded Cicada',0,1,310,286,'Sonic chime',7,9],
 ['Sunblade Mantis',18,62,468,391,'Solar rend',6,4],
 ['Waxguard Sentinel',18,62,468,391,'Wax phalanx',6,4],
 ['Honey Mite',18,62,468,391,'Honey pop',6,2],
 ['Hexcoil Warden',510,493,491,457,'Centipede Whip',11,9],
 ['Runestone Golem',18,62,468,391,'Rune guard',6,4],
 ['Obelisk Mortar',18,62,468,391,'Rune barrage',6,9],
 ['Bonewing Striker',0,1,310,286,'Bone dive',7,7],
 ['Tombguard Beetle',18,62,468,391,'Tomb gore',6,4],
 ['Cursed Mint-Totem',18,62,468,391,'Gravity hex',6,9],
 ['Reliquary Wisp-Monk',18,62,468,391,'Spirit mend',6,7],
 ['Monolith Crusher',18,62,468,391,'Monolith slam',6,3],
 ['Lantern Phantom',0,1,310,286,'Spirit wisp',7,9],
 ['Cryptweaver Spider',18,62,468,391,'Brood egg',6,6],
 ['Ossuary Caller',18,62,468,391,'Raise skulls',6,9],
 ['Skullmite',18,62,468,391,'Skull snap',6,4],
 ['Spider Egg Sac',18,62,468,391,'Hatching',6,6],
 ['Crypt Spiderling',18,62,468,391,'Fang rush',6,6],
 ['Rimebore',510,493,491,457,'Burrow hunt',11,7],
 ['Pinecone Hedgehog',18,62,468,391,'Quill storm',6,4],
 ['Sled Weevil',18,62,468,391,'Frozen barrel',6,3],
 ['Hoarfrost Owl-Moth',0,1,310,286,'Silent swoop',7,7],
 ['Snowball Beetle',18,62,468,391,'Great snowball',6,4],
 ['Glass Mantis',18,62,468,391,'Glass leap',6,7],
 ['Glacier Tardigrade',18,62,468,391,'Ice ball roll',6,7],
 ['Frostbell Ringer',18,62,468,391,'Cold toll',6,9],
 ['Vent Snail',18,62,468,391,'Scalding vent',6,3],
 ['Aurora Prism-Wisp',0,1,310,286,'Prism split',7,9],
 ['Lantern Mole-Cricket',18,62,468,391,'Ambush',6,4],
 ['Ice-Antler Stag',18,62,468,391,'Antler charge',6,7],
 ['Grim Snowman',18,62,468,391,'Snowball',6,7]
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
const BIOME2_STAGES=[
 [23],      // Stage 14: Mireback Snail
 [24],      // Stage 15: Puffcap Lobber
 [25],      // Stage 16: Glimmerdarter
 [26],      // Stage 17: Bogsnapper
 [27],      // Stage 18: Lanternfly Mystic
 [23,28],   // Stage 19 (Elite): Mireback Snail + Fenleech Siphon
 [29],      // Stage 20: Cauldron Toadbug
 [30,30],   // Stage 21: Twin Will-o-Midges
 [31],      // Stage 22: Mycelium Mantis
 [26,24],   // Stage 23 (Elite): Bogsnapper + Puffcap Lobber
 [32,33],   // Stage 24: Broodshroom Matron + Sporeling Puff
 [31,27],   // Stage 25: Mycelium Mantis + Lanternfly Mystic
 [22]       // Stage 26 (Boss): Sporewick Sovereign
]
const BIOME3_STAGES=[
 [35],      // Stage 27: Amberback Scarab
 [36],      // Stage 28: Honeycomb Mortar
 [37],      // Stage 29: Sunlance Hornet
 [38,38],   // Stage 30: two Canyon Antlions, one on each side of the hero
 [39],      // Stage 31: Pollen Weaver
 [35,40],   // Stage 32 (Elite): Amberback Scarab + Nectar Apothecary
 [41],      // Stage 33: Resin Crusher
 [42,42],   // Stage 34: Twin Gilded Cicadas
 [43],      // Stage 35: Sunblade Mantis
 [38,36],   // Stage 36 (Elite): Canyon Antlion + Honeycomb Mortar
 [44,45],   // Stage 37: Waxguard Sentinel + Honey Mite
 [43,39],   // Stage 38: Sunblade Mantis + Pollen Weaver
 [34]       // Stage 39 (Boss): Honeybolt Matriarch
]
const BIOME4_STAGES=[
 [47],      // Stage 40: Runestone Golem
 [48],      // Stage 41: Obelisk Mortar
 [49,49],   // Stage 42: Bonewing Striker
 [50],      // Stage 43: Tombguard Beetle
 [51],      // Stage 44: Cursed Mint-Totem
 [47,52],   // Stage 45 (Elite): Runestone Golem + Reliquary Wisp-Monk
 [53],      // Stage 46: Monolith Crusher
 [54,54],   // Stage 47: Twin Lantern Phantoms
 [55],      // Stage 48: Cryptweaver Spider
 [50,48],   // Stage 49 (Elite): Tombguard Beetle + Obelisk Mortar
 [56,57],   // Stage 50: Ossuary Caller + Skullmite
 [55,51],   // Stage 51: Cryptweaver Spider + Cursed Mint-Totem
 [46]       // Stage 52 (Boss): Hexcoil Warden
]
const BIOME5_STAGES=[
 [61],      // Stage 53: Pinecone Hedgehog
 [62],      // Stage 54: Sled Weevil
 [63,63],   // Stage 55: two Hoarfrost Owl-Moths
 [64],      // Stage 56: Snowball Beetle
 [65],      // Stage 57: Glass Mantis, the first night
 [66,67],   // Stage 58 (Elite): Glacier Tardigrade + Frostbell Ringer
 [68],      // Stage 59: Vent Snail
 [69,69],   // Stage 60: Twin Aurora Prism-Wisps
 [70],      // Stage 61: Lantern Mole-Cricket
 [71,62],   // Stage 62 (Elite): Ice-Antler Stag + Sled Weevil
 [67,63],   // Stage 63: Frostbell Ringer + Hoarfrost Owl-Moth
 [65,70],   // Stage 64: Glass Mantis + Lantern Mole-Cricket, an ambush from two sides
 [60]       // Stage 65 (Boss): Rimebore
]
// Does this stage of the map bring two foes?
function stagePair(s){const t=BOOK_BIOMES()[Math.floor(s/13)];return t?t[s%13].length>1:s%13===5||s%13===9}
function creatureAt(s,idx,wave,boss){
 if(runOn())return 21 // arena runs name their foes themselves (B.nextType); this is the stand-in a summoner's helper starts from
 // A biome with a stage table only ever shows its own creatures, in every mode. The Storm Trial used to skip this and bring the old ones.
 const b=Math.floor(s/13),table=BOOK_BIOMES()[b]
 if(table){
  if(boss)return table[12][0]
  const row=table[Math.min(s%13,mode?11:12)]
  return row[Math.max(0,idx-1)%row.length]
 }
 // no table yet (biomes 6 to 8): the old creatures stand in
 if(boss)return [4,5,12,13][(Math.floor(s/5)+(mode===5?2:mode===6?3:0))%4]
 if(mode&&mode!==7||s>=5)return [6,7,8,9,10,11,0,1,2,3][(s+idx-1+wave-1+(mode?mode:5))%10]
 return (s+(mode===3?wave-1:idx-1)+Math.floor(s/5))%4
}
// how strong each creature is; the Monster Book reads it too
const MONSTER_STATS={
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
  4: {hp:2.95,atk:2.05,def:12,agi:-1}, // Mossback (Boss - stacks on boss 1.32x ATK)
  // Biome 2: Sporefen Marshes
  22:{hp:3.15,atk:2.15,def:13,agi:0},  // Sporewick Sovereign (Biome 2 Boss)
  23:{hp:2.65,atk:1.72,def:13,agi:-1}, // Mireback Snail (Heavy Vanguard)
  24:{hp:2.15,atk:1.88,def:6,agi:0},   // Puffcap Lobber (Poison Artillery)
  25:{hp:1.68,atk:1.62,def:4,agi:5},   // Glimmerdarter (Flying Skirmisher)
  26:{hp:2.75,atk:1.86,def:12,agi:-1}, // Bogsnapper (Armored Bruiser)
  27:{hp:2.10,atk:1.80,def:6,agi:2},   // Lanternfly Mystic (Biolume Hexer)
  28:{hp:2.05,atk:1.64,def:6,agi:3},   // Fenleech Siphon (Drain Support)
  29:{hp:2.40,atk:1.84,def:8,agi:-1},  // Cauldron Toadbug (Siege Area Denial)
  30:{hp:1.75,atk:1.70,def:5,agi:4},   // Will-o-Midge (Flying Disruptor)
  31:{hp:2.18,atk:1.96,def:7,agi:4},   // Mycelium Mantis (Elite Assassin)
  32:{hp:2.95,atk:1.66,def:10,agi:-2}, // Broodshroom Matron (Summoner)
  33:{hp:1.00,atk:1.48,def:3,agi:6},   // Sporeling Puff (Swarmer)
  // Biome 3: Ambersteppe Cliffs
  34:{hp:3.38,atk:2.30,def:14,agi:1},  // Honeybolt Matriarch (Biome 3 Boss)
  35:{hp:2.82,atk:1.86,def:14,agi:-1}, // Amberback Scarab (Heavy Vanguard)
  36:{hp:2.30,atk:2.02,def:7,agi:0},   // Honeycomb Mortar (Artillery)
  37:{hp:1.80,atk:1.76,def:5,agi:6},   // Sunlance Hornet (Flying Skirmisher)
  38:{hp:2.92,atk:1.98,def:13,agi:0},  // Canyon Antlion (Armored Bruiser)
  39:{hp:2.24,atk:1.94,def:7,agi:2},   // Pollen Weaver (Sun Hexer)
  40:{hp:2.20,atk:1.74,def:7,agi:3},   // Nectar Apothecary (Healer Support)
  41:{hp:2.60,atk:1.98,def:9,agi:-1},  // Resin Crusher (Siege Area Denial)
  42:{hp:1.86,atk:1.82,def:6,agi:5},   // Gilded Cicada (Flying Disruptor)
  43:{hp:2.34,atk:2.12,def:8,agi:5},   // Sunblade Mantis (Elite Assassin)
  44:{hp:3.12,atk:1.78,def:12,agi:-1}, // Waxguard Sentinel (Summoner)
  45:{hp:1.08,atk:1.58,def:4,agi:6},   // Honey Mite (Swarmer)
  // Biome 4: Wildmint Ruins
  46:{hp:3.62,atk:2.45,def:16,agi:1},  // Hexcoil Warden (Biome 4 Boss)
  47:{hp:3.05,atk:1.98,def:16,agi:-1}, // Runestone Golem (Heavy Vanguard)
  48:{hp:2.46,atk:2.16,def:8,agi:0},   // Obelisk Mortar (Artillery Totem)
  49:{hp:1.94,atk:1.90,def:6,agi:6},   // Bonewing Striker (Flying Skeleton)
  50:{hp:3.12,atk:2.12,def:14,agi:0},  // Tombguard Beetle (Armored Skeleton)
  51:{hp:2.40,atk:2.08,def:8,agi:2},   // Cursed Mint-Totem (Hexer Totem)
  52:{hp:2.36,atk:1.86,def:8,agi:3},   // Reliquary Wisp-Monk (Healer Spirit)
  53:{hp:2.88,atk:2.16,def:11,agi:-1}, // Monolith Crusher (Siege Golem)
  54:{hp:2.00,atk:1.96,def:6,agi:5},   // Lantern Phantom (Flying Disruptor)
  55:{hp:2.55,atk:2.04,def:9,agi:3},   // Cryptweaver Spider (Egg-Layer)
  56:{hp:3.28,atk:1.92,def:12,agi:-1}, // Ossuary Caller (Summoner Lich)
  57:{hp:1.16,atk:1.68,def:4,agi:6},   // Skullmite (Swarmer Skeleton)
  58:{hp:0.65,atk:1.00,def:2,agi:8},   // Spider Egg Sac (Destroyable Hatching Egg)
  59:{hp:0.95,atk:1.78,def:3,agi:8},   // Crypt Spiderling (Fast Hatched Runner)
  // Biome 5: Frostbell Highlands
  60:{hp:3.90,atk:2.82,def:17,agi:1},  // Rimebore (Biome 5 Boss)
  61:{hp:3.00,atk:2.08,def:15,agi:0},  // Pinecone Hedgehog (Heavy Vanguard)
  62:{hp:2.65,atk:2.24,def:9,agi:1},   // Sled Weevil (Artillery on runners)
  63:{hp:2.06,atk:2.02,def:6,agi:6},   // Hoarfrost Owl-Moth (Flying Hunter)
  64:{hp:3.22,atk:2.18,def:14,agi:-1}, // Snowball Beetle (Armored Bruiser)
  65:{hp:2.75,atk:2.42,def:7,agi:6},   // Glass Mantis (Elite Assassin, breaks easily)
  66:{hp:3.50,atk:1.96,def:17,agi:-2}, // Glacier Tardigrade (Wall of Ice)
  67:{hp:2.48,atk:2.02,def:8,agi:2},   // Frostbell Ringer (Support)
  68:{hp:2.95,atk:2.20,def:12,agi:-1}, // Vent Snail (Siege Area Denial)
  69:{hp:2.10,atk:2.10,def:6,agi:5},   // Aurora Prism-Wisp (Flying Disruptor)
  70:{hp:2.85,atk:2.14,def:12,agi:2},  // Lantern Mole-Cricket (Ambusher)
  71:{hp:2.95,atk:2.10,def:13,agi:1},  // Ice-Antler Stag (Charger)
  72:{hp:1.30,atk:1.80,def:4,agi:4}    // Grim Snowman (Woken Scenery)
}
// How much harder the road gets, on top of the table above: [health, attack] of ordinary foes, then of the boss, for every biome of the map.
// Each step is meant to be a wall until your gear has grown: the second and third biome ask for a full set of Rare gear, the fourth for four Epic pieces,
// the sixth for a full Epic set (ROAD_GEAR). Every piece that is missing makes the foes stronger, all of them missing: ROAD_LACK. The map says so.
// Two foes at once strike twice as often, so each of them strikes a little weaker (ROAD_PAIR).
const ROAD_MIGHT=[[1,1,1.38,1.35],[1.18,1.14,1.75,2.00],[1.24,1.16,1.75,1.70],[1.40,1.20,1.75,1.58],[1.55,1.28,2.05,1.85],[1.75,1.40,2.25,2.00],[1.95,1.50,2.45,2.10],[2.15,1.60,2.65,2.20]]
const ROAD_LACK=[.45,.75],ROAD_PAIR=[1,1,.80,.68]
const ROAD_GEAR=[null,[1,8,'a full set of Rare gear'],[1,10,'a full set of Rare gear, well forged'],[2,4,'four Epic pieces'],[2,6,'six Epic pieces'],[2,10,'a full set of Epic gear'],[3,4,'four Legendary pieces'],[3,8,'eight Legendary pieces']]
// How many pieces you wear that count for this biome, and how many it asks for
function roadGear(w){const g=ROAD_GEAR[w];if(!g)return null;return {tier:g[0],need:g[1],say:g[2],have:S.eq.filter(i=>i>=0&&(item(i)?.t??0)>=g[0]).length}}
// 0: you wear all it asks for, 1: nothing of it
function roadLack(w){const g=roadGear(w);return g?clamp(1-g.have/g.need,0,1):0}
function applyBiome1ArchetypeStats(a,type){
 // Realistic role-based HP/DEF/AGI + monster-type & node-scaled ATK curve
 const cfg=MONSTER_STATS[type]
 if(!cfg)return
 const isB1 = type < 22
 const b1StatNerf = isB1 ? 0.85 : 1.0 // -15% Biome 1 monster stat nerf
 const subNode=!mode?Math.min(12,stage%13):0
 const nodeAtkMult=!mode?(1.0+subNode*0.045):1.08
 const earlyGrace=(!mode&&stage===0)?0.92:1.0
 a.hp=a.max=Math.max(24,Math.round(a.max*cfg.hp*b1StatNerf*(a.isSummon?0.58:1)))
 a.atk=Math.max(12,Math.round(a.atk*cfg.atk*b1StatNerf*nodeAtkMult*earlyGrace*(a.isSummon?0.84:1)))
 a.def=Math.max(0,a.def+Math.round(cfg.def*b1StatNerf))
 a.agi=Math.max(6,a.agi+cfg.agi)
 if(!mode||mode===7){
  const m=ROAD_MIGHT[world]||ROAD_MIGHT[7],b=a.boss?2:0,lack=roadLack(world),two=!a.boss&&!a.isSummon&&B?.pair?ROAD_PAIR[Math.min(3,world)]:1
  a.hp=a.max=Math.round(a.max*m[b]*(1+lack*ROAD_LACK[0]));a.atk=Math.round(a.atk*m[b+1]*two*(1+lack*ROAD_LACK[1]))
 }
 a._b1Cd={}
}
function wildUnit(a,forcedType){
 if(!a.npc)return a
 if(!(runOn()&&forcedType==null&&B.nextType==null))setTimeout(()=>bookSee(a.type)) // (a stand-in is not a creature you met)
 let type=(forcedType!=null)?forcedType:B.nextType!=null?B.nextType:creatureAt(stage,a.i,B.wave,a.boss),[name,,,,,trait,drop,kind]=species[type]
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
 },
 22:{
  idle:imageOf('images/enemies/sporewick-sovereign-idle-strip.webp?v=atlas167'),
  idleFrames:24,idleCols:6,idleRows:4,idleFps:16.0,softBlend:true,pingPong:true,
  attack:imageOf('images/enemies/sporewick-sovereign-cast-grid.webp?v=atlas169'),
  atkFrames:40,atkCols:8,atkRows:5,atkFps:22.22,
  attack2:imageOf('images/enemies/sporewick-sovereign-attack2-grid.webp?v=atlas169'),
  atk2Frames:48,atk2Cols:8,atk2Rows:6,atk2Fps:25.26,blendAttack:true,
  hit:imageOf('images/enemies/sporewick-sovereign-hit.webp?v=atlas167'),
  // frames cut from the source videos: one 384x448 cell for every sheet, feet on the same line (432/448)
  scale:747,glowCol:'#4ef2d8',footY:0.964,
  // built in, because a page opened straight from disk may not read pixels back to work it out
  maskSize:48,maskCx:0.4741,maskCy:0.5761,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAADBAAAAAAPgkAAAAA/hkAAAAAf5mAAAAA/5mAAAAD/92AAAAD//sAAAAD/+8gAAAN//7wAAAd///wAAAf/+HwAAAP/+HwAAAf//HwAAAf//DgAAA///DAAAAf/+DAAAAf/+DAAAA//+CAAAB////AAAA////AAAB///+AAAD//4EAAAD//4EAAAH//4EAAAD//8EAAAD//8EAAAD//+MAAAD//+IAAAD//+IAAADv+8IAAABv04IAAAAjgYIAAAAjgcYAAAADgeYAAAADgfQAAAAHgAAAAAAAAAAAAAAAAAAAA'
 },
 23:{
  idle:imageOf('images/enemies/mireback-snail-idle.webp?v=atlas159'),
  attack:imageOf('images/enemies/mireback-snail-attack.webp?v=atlas159'),
  hit:imageOf('images/enemies/mireback-snail-hit.webp?v=atlas159'),
  curl:imageOf('images/enemies/mireback-snail-shell.webp?v=atlas159'),
  scale:415,glowCol:'#4ef2d8',footY:0.958,maskSize:48,maskCx:0.4328,maskCy:0.6139,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABv4AAAAAD//gAAAAH//wAAAAP//+AAAAf//+AAAA////AAAB////gAAB////4AAD////4EAH////4EAH////8ECH////4MEP////8IIH////8IYP////+IQP/////dwP//////gf//////gP//////wP//////wH//////wH//////4H//////0H//////wD/////+AD/////8AA/////8AAf////4AAP////4AA/////4AB/////wAH/////wAP/////4AP/////4AAD///wAAAAAAAAAAAAAAAAAA'
 },
 24:{
  idle:imageOf('images/enemies/puffcap-lobber-idle.webp?v=atlas159'),
  attack:imageOf('images/enemies/puffcap-lobber-attack.webp?v=atlas159'),
  hit:imageOf('images/enemies/puffcap-lobber-hit.webp?v=atlas159'),
  scale:375,glowCol:'#7c8cff',footY:0.958,maskSize:48,maskCx:0.4455,maskCy:0.4914,maskB64:'AAAAAAAAAAf4AAAAAB//gAAAAD//wAAAAH//8AAAAf///AAAB////wAAD////wAAD////wAAH////4AAH////8AAH////+AAH////+AAP/////AAf/////AAf/////AAf/////AAf/////AAf/////AAf////+AAf////8AAf////8AAP////+AAP/////4AH/////4AD/////8AB/////+AAP/////AA//////AAf/////kAf/////sAf/////8A//////8A//////8A//////8A//////8A//////8Af/////8AP/////+AH/////yAD////xwAD///4YAAHHfM4YAAeCcG4OAAYA4AcAAAABwAGAAAAAAAAAAAAAAAAAA'
 },
 25:{
  idle:imageOf('images/enemies/glimmerdarter-idle-strip.webp?v=atlas159'),
  idleFrames:8,idleFps:18.0,softBlend:true,flying:true,hoverY:122,
  attack:imageOf('images/enemies/glimmerdarter-attack.webp?v=atlas162'),
  hit:imageOf('images/enemies/glimmerdarter-hit.webp?v=atlas162'),
  scale:330,glowCol:'#54ffe8',footY:0.688,maskSize:48,maskCx:0.5053,maskCy:0.468,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAHwAAAAAAD4AAAAAAD8AAAAAAB+AAAAAAB/AAAAAAA/gAAAAD4fwAAAAD+f8AAAAD/P+AAAAB/3/AAAAAf//gAAAAP//wAAAAH//wAAAAB//+AAAAA///gAAAAH//3AAAAB///gB//////wD/+////wAAAAOf/gAAAAAHpAAAAAAxIAAAAAADIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'
 },
 26:{
  idle:imageOf('images/enemies/bogsnapper-idle.webp?v=atlas159'),
  attack:imageOf('images/enemies/bogsnapper-attack.webp?v=atlas159'),
  hit:imageOf('images/enemies/bogsnapper-hit.webp?v=atlas159'),
  scale:425,glowCol:'#66d99a',footY:0.958,maskSize:48,maskCx:0.5008,maskCy:0.5922,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPgAAAAAD/8AAAAAH/+AAAAAP//wAAAPv//4AAA////8AAB//P8+AAP//j8OAAf///+CAA///+PgAA///+HwAB///+AwAH///+AAAf////AAA/////AAB////8AAD////EAAH////wfgH//////wP//////4P/////8AP//9//wAfP////wAfcfu///8fYZnP//4cYZDP//wcwbDE//AAwYBgMAABw4BgHAAHA4BwAAAAAwAwAAAABgAYAAAABAAcAAAAAAAAAAAAAAAAAAA'
 },
 27:{
  idle:imageOf('images/enemies/lanternfly-mystic-idle.webp?v=atlas159'),
  attack:imageOf('images/enemies/lanternfly-mystic-attack.webp?v=atlas159'),
  hit:imageOf('images/enemies/lanternfly-mystic-hit.webp?v=atlas159'),
  scale:395,glowCol:'#7cf5ff',footY:0.958,maskSize:48,maskCx:0.4619,maskCy:0.5188,maskB64:'AAAAAAAAAAAAAACAAAAAAADAAAAAAADAAAAAAADAAAAAAAHAAAAAAAHAAAAPEAOAAAADyAeAAAAA5A8AAAAAED8AAAAAH/4AAAAD//wAAAAP//gAAAAP//AAAAA//+AAAAA//8AAAAB//8AAAAB//8AAAAD//YAAAAH//YAAAAH/+IAAAAP/+AAAAAf//AAAAA///AAAAB///4AAAB///4AAAD//8cAAAH///cAAAP//78AAAP//50AAAf//5QAAAf//4QAAAf//sYAAAf//McAAA///MYAAA//+YQAAA//+QwAAAf/8wQAAAfjIgQAAAOAYgQAAAAAIQQAAAAAIQQAAAAAIOAAAAAAIAAAAAAAGAAAAAAAAAAAAAAAAAAAA'
 },
 28:{
  idle:imageOf('images/enemies/fenleech-siphon-idle.webp?v=atlas159'),
  attack:imageOf('images/enemies/fenleech-siphon-attack.webp?v=atlas159'),
  hit:imageOf('images/enemies/fenleech-siphon-hit.webp?v=atlas159'),
  scale:365,glowCol:'#5effa8',footY:0.958,maskSize:48,maskCx:0.5073,maskCy:0.4847,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHwAAAAAA/+AAAAAB//AAAAAH//wAA/o///4AH/////4Af/////4A/////D8B////8AcD////8AEH////8AEH////oA0Pgf/9IAsOAD97YAYMB75zPAAAB/Pzh4AABD/h4MAADCeAOEAACCAADEAACEAADEAAGEAABCAAEEAABCAAEEAABDAAMIAABBAAIQAABgAAQQAAAggAQgAAAgQAgAAAAAQBAAAAAQECAAAAAQAAAAAAAIAAAAAAAMAAAAAAAGAAAAAAAAAAAAAAAAA'
 },
 29:{
  idle:imageOf('images/enemies/cauldron-toadbug-idle.webp?v=atlas159'),
  attack:imageOf('images/enemies/cauldron-toadbug-attack.webp?v=atlas159'),
  hit:imageOf('images/enemies/cauldron-toadbug-hit.webp?v=atlas159'),
  scale:425,glowCol:'#8cff4a',footY:0.958,maskSize:48,maskCx:0.4772,maskCy:0.577,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf3AAAAAP//4AAAAf//+AAAA////AAAD////gAAH////6AAf/////AAf/////4A//////4B//////8B//////8D//////8H//////+H//////+H//////+H//////+P//////8P//////4P//////wf//////gf/////+AH/////8AH/////8AD/////+AP//////Af////9/Af////w/Af///+A/gf/H/+Afgf+D//Af4PwD//g/8P+AA/8x8H/AA/+AADOAAP/AAAAAAAwAAAAAAAAAAAAAAAAAA'
 },
 30:{
  idle:imageOf('images/enemies/will-o-midge-idle-strip.webp?v=atlas159'),
  idleFrames:8,idleFps:14.0,softBlend:true,flying:true,hoverY:132,
  attack:imageOf('images/enemies/will-o-midge-attack.webp?v=atlas162'),
  hit:imageOf('images/enemies/will-o-midge-hit.webp?v=atlas162'),
  scale:325,glowCol:'#7ae8ff',footY:0.812,maskSize:48,maskCx:0.5048,maskCy:0.58,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAACAAAAAAADAgAAAAADhgAAAAABxgAAAAABzgAAAAD8zAAAAAP/3AAAAP//8AAAH///4AAA////8AAD////8AAH////8AAf////4AAf////QAAH///+AAAH////AAAP///5AAAf//+9AAAf////AAA///t/gAA/3/I/AAAAABI/AAAAACAeAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'
 },
 31:{
  idle:imageOf('images/enemies/mycelium-mantis-idle.webp?v=atlas159'),
  attack:imageOf('images/enemies/mycelium-mantis-attack.webp?v=atlas159'),
  hit:imageOf('images/enemies/mycelium-mantis-hit.webp?v=atlas159'),
  scale:420,glowCol:'#5cf5e8',footY:0.958,maskSize:48,maskCx:0.4915,maskCy:0.4979,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAPgAAAAAA/gAAAAAG/gAAAAAH9jgAAAAD8D4AAAAP8GOAAAAH+GHAAAAD+GDgAAAP+OBgAAAH/OAwAAAD/OwQAAAH//4IAAAD8/YIAAAD8+YAAAAD3+YAAAAP38YAAAA/zgYAAAD/wAYAAAH/gAwAAAf/gAwAAB//AAgAAD//gBgAAP//gBAAA//6/AAAAf/7PgAAA//xwQAAB//w4QAAA/8AcQAAAHEAEAAAAEAAEIAAAEIAEIAAAIAAEIAAAIAAEAAAAIAAEAAAAQAAAAAAAgAAAAAABAAABAAAAAAAAgAAAAAAAAAAAAAAAAAA'
 },
 32:{
  idle:imageOf('images/enemies/broodshroom-matron-idle.webp?v=atlas159'),
  attack:imageOf('images/enemies/broodshroom-matron-attack.webp?v=atlas159'),
  hit:imageOf('images/enemies/broodshroom-matron-hit.webp?v=atlas159'),
  scale:465,glowCol:'#4ef2d8',footY:0.958,maskSize:48,maskCx:0.4603,maskCy:0.5031,maskB64:'AAAAAAAAAAHwAAAAAAP4AAAAAA/+AAAAAB//AAAAAB//AAAAAA/8eAAAAHjh/AAAAP7r/gAAAf7//wAAA//+fwAAA/v9cAAAADv/5gAAAd///wAAA////jAAA7///nAAAP///7gAAH///+AAA3////AAA/////AAAf////gAB/////gAA/////wAA/////8AA/////4AB/////4AB/////wAD/////+AB//////gA//////wAP/////wA/////P4B/////j4D/////18Dn///cx8Hj///8x8PHl+/8Z8OPR4/8Z8MOBcf+J8MOBcf/LcIMAcP/JYIMAMPxAYIMAMB4AwAEAMA8AgAEAEAeAAAAACAAAAAAAAAAAAAAAAAAAA'
 },
 33:{
  idle:imageOf('images/enemies/sporeling-puff-idle.webp?v=atlas159'),
  attack:imageOf('images/enemies/sporeling-puff-attack.webp?v=atlas159'),
  hit:imageOf('images/enemies/sporeling-puff-hit.webp?v=atlas159'),
  scale:260,glowCol:'#54ffe8',footY:0.958,maskSize:48,maskCx:0.4868,maskCy:0.4657,maskB64:'AAAAAAAAAAAfgAAAAAD/+AAAAAP//gAAAAf//4AAAA///8AAAB///+AAAD////gAAH////wAAH////8AAP/////AAP/////wAf/////4A//////8A//////8B//////+D//////+H//////+P//////+P//////+P//////8f//////8f//////4f//////gf/////+Af/////4Af//////4P/////8AH/////8AD/////8AAD////8AAB////8AAD////+AAD////+AAD////4AAB////wAAB////gAAB////gAAB////wAAD////wAAD///+4AAHH//uwAAHD//mQAAHHMdmAAAOHAMwAAAAGAOAAAAAAAAAAAAAAAAAAA'
 },
 34:{
  idle:imageOf('images/enemies/honeybolt-matriarch-idle-strip.webp?v=atlas169'),
  idleCols:8,idleRows:6,idleFrames:48,idleFps:15.0,
  attack:imageOf('images/enemies/honeybolt-matriarch-cast-grid.webp?v=atlas169'),
  atkCols:6,atkRows:7,atkFrames:42,atkFps:15,
  attack2:imageOf('images/enemies/honeybolt-matriarch-attack2-grid.webp?v=atlas169'),
  atk2Cols:6,atk2Rows:8,atk2Frames:48,atk2Fps:15,
  hit:imageOf('images/enemies/honeybolt-matriarch-hit.webp?v=atlas166'),
  scale:830,glowCol:'#ffd24c',footY:0.8905,maskSize:48,maskCx:0.4984,maskCy:0.5529,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAADAAAAAAAXiAQAAAC/gwQAAAD/oDIAAAA/wH8AAAA/wH+AAABfwD8AAAD/gBwAAAP/4DwAAAf/4BgAAA//4BAAAD//8BAAAP//+DAAAf////gAB/////AAH///wCAAP///4CAAf///4GAA////8EAA+f//8EAAw///8EAAB///4EAAH///4MAAf//94IAA///7wIAB///7wIAA///7gIAA5//zgQAAIOGDgQAAEAODwQAAAAOD8QAAAAOACAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'
 },
 35:{
  idle:imageOf('images/enemies/amberback-scarab-idle.webp?v=atlas163'),
  attack:imageOf('images/enemies/amberback-scarab-attack.webp?v=atlas163'),
  hit:imageOf('images/enemies/amberback-scarab-hit.webp?v=atlas163'),
  scale:445,glowCol:'#ffb838',footY:0.959,maskSize:48,maskCx:0.497,maskCy:0.6038,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAAAAAA/5AAAAAH//wAAAAP//wAAAB///wAAAH///8AAAH///+eAAH////+AAf////8IAf////4MA/////8MA/////8cB/////+eB/////+8D//////8D//////8D//////4H//////4H//////wH//////wH//////4H//////8D//////oA/////7gAP///48AAPH+P8eAAfHeO+eAAe+cH+OAA/88H/H4P8A8APD4PwD4AH4AAAHwAD8AAAHAAAYAAAAAAAAAAAAAAAAA'
 },
 36:{
  idle:imageOf('images/enemies/honeycomb-mortar-idle.webp?v=atlas163'),
  attack:imageOf('images/enemies/honeycomb-mortar-attack.webp?v=atlas163'),
  hit:imageOf('images/enemies/honeycomb-mortar-hit.webp?v=atlas163'),
  scale:435,glowCol:'#ffc846',footY:0.959,maskSize:48,maskCx:0.4951,maskCy:0.5382,maskB64:'AAAAAAAAAAAEAAAAAAA/+AAAAAD//gAAAAH//4AAAAH//4AAAAH//8AAAAH//4AAAAH//4AAAAP//4AAAAH//4AAAAH//4AAAAH//4AAAAH//4AAAAH//wAAAAH//wAAAAP//wAAAAP//wAAAAP//wAAAAf//4AAAA///8AAAB///+AAAH////gAAH////wAAP////4AAf////4AA/////8AA/////+AB//////AB//////gB//////wD//////wD//////wD//////4B//////4B//////8A//////8AP/////8AP////3wAPf//54AAfe+/94AA/+8f8/AH+Y8P+fgP4D8AfhAEAHwAPwAAAHAADwAAAAAAAAAAAAAAAAA'
 },
 37:{
  idle:imageOf('images/enemies/sunlance-hornet-idle-strip.webp?v=atlas163'),
  idleFrames:8,idleFps:16.0,softBlend:true,flying:true,hoverY:126,
  attack:imageOf('images/enemies/sunlance-hornet-attack.webp?v=atlas163'),
  hit:imageOf('images/enemies/sunlance-hornet-hit.webp?v=atlas163'),
  scale:350,glowCol:'#ffda4a',footY:0.807,maskSize:48,maskCx:0.4476,maskCy:0.4645,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPAAAAAA+PwAAAAB//4AAAAB//8AAAAA//+AAAAA///AAAAAf//gAAAAP//4AAAAD///gfwAB////+4AA/////AAAf///xgAAf///wwAA////wQAB////wAAD////wAAD///3wAAH////wAAH///+wAAH//32AAAH/vm/AAAH/tm7AAAP3pkbAAAeHZsZgAA4GZkNgAAwOxkMAABgMhgEAADAcDAAAAGA4DAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'
 },
 38:{
  idle:imageOf('images/enemies/canyon-antlion-idle.webp?v=atlas163'),
  attack:imageOf('images/enemies/canyon-antlion-attack.webp?v=atlas163'),
  hit:imageOf('images/enemies/canyon-antlion-hit.webp?v=atlas163'),
  scale:490,glowCol:'#e8a048',footY:0.959,maskSize:48,maskCx:0.4707,maskCy:0.689,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAxgAAAAAA6wAAAAAEf8AAAAAH//AAAAAP//wAAAB///wAAAB///4AAAH///8AAAH///+AAAf////fgAf/////4B//////4P/////y8P/////wMH/////4ED/////8AAf////MAAf////kAA/7/9/8AA9/z+//AA4H5/f+AB4H9/n4AHwHAfD4APwfAP4AAAA+AH4AAAAcABwAAAAAAAAAAAAAAAAAA'
 },
 39:{
  idle:imageOf('images/enemies/pollen-weaver-idle.webp?v=atlas163'),
  attack:imageOf('images/enemies/pollen-weaver-attack.webp?v=atlas163'),
  hit:imageOf('images/enemies/pollen-weaver-hit.webp?v=atlas163'),
  scale:474,glowCol:'#ffe066',footY:0.959,maskSize:48,maskCx:0.4672,maskCy:0.4842,maskB64:'AAAAAAAAAAAAAAAAAAAAAA4AAAAAAB+AAAAAAHmAAAAAAnWAAAAADHeAAAAAGDeAAAAH97MAAAAP+DsAAAB/+DsAAAD//DsAAAH//DMAAAP//HcAAAP//O+AAAf//O/AAAf//P/AAAf/8P/gAAf/+P/AAA//+e/AAB///c+AAD///8MAAD///8AAAH///4AAAH///8AAAP///4AAAf//+YAAA///+4AAA///+wAAB///+wAAB///+wAAB///+wAAB///+wAAAn//2wAAAB//0wAAAB//wwAAAA/xwwAAAAfjhgAAAADjBgAAAADBhgAAAADBhgAAAADBhgAAAADg9gAAAABgdgAAAABwBAAAAAAwAAAAAAAAAAAAAAAAAAAA'
 },
 40:{
  idle:imageOf('images/enemies/nectar-apothecary-idle.webp?v=atlas163'),
  attack:imageOf('images/enemies/nectar-apothecary-attack.webp?v=atlas163'),
  hit:imageOf('images/enemies/nectar-apothecary-hit.webp?v=atlas163'),
  scale:390,glowCol:'#ffcf54',footY:0.959,maskSize:48,maskCx:0.4436,maskCy:0.4604,maskB64:'AAAAAAAAAAAAAAAAAAAAADAAAAAcAGAAAAA+AM4AAAe+AbwAAA++B2AAAA/8H8AAAA///8BgAB///+HwAH///+H4AP///+P4Af////P4Af////f4Af////P4Af////PwAf////PwAf///8fwA////wYwB////x4wD////z4AD/////4AB/////wAD/////gAH/////AAH////+AAH////+AAH////eAAAf//+cAAAf//+4AAAf///4AAAf///wAAAf//8AAAAf//8AAAAf//+AAAAf//+AAAAP//8AAAAP/58AAAAH/54AAAAAHx4AAAAAHx4AAAAADg8AAAAADg/gAAAADwPgAAAAD8AAAAAAA8AAAAAAAAAAAAAAAAAAAA'
 },
 41:{
  idle:imageOf('images/enemies/resin-crusher-idle.webp?v=atlas163'),
  attack:imageOf('images/enemies/resin-crusher-attack.webp?v=atlas163'),
  hit:imageOf('images/enemies/resin-crusher-hit.webp?v=atlas163'),
  walk:imageOf('images/enemies/resin-crusher-march.webp?v=atlas166'),walkCols:5,walkRows:4,walkFrames:18,walkFps:15,
  scale:552,glowCol:'#ff9c34',footY:0.959,maskSize:48,maskCx:0.5276,maskCy:0.6382,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAADgAAAAAABwAAAAAAA4AAAAAfg4AAAAD/w8AAAAP/A8AAAAf+A8AAD//+A8AAH//+A8AAf///B8AB////x8AD////z8AH/////4AP/////4Af/////4A//////4A//////gA//////AA//////AB//////gB//////gA//////AA/////8AAf///HgAAP///hwAAOO43x4AA+d4344AA99w94/AP8xwZ8fgPwHgA/AAAAPAAPgAAAMAADgAAAAAAAAAAAAAAAAA'
 },
 42:{
  idle:imageOf('images/enemies/gilded-cicada-idle-strip.webp?v=atlas163'),
  idleFrames:8,idleFps:15.0,softBlend:true,flying:true,hoverY:132,
  attack:imageOf('images/enemies/gilded-cicada-attack.webp?v=atlas163'),
  hit:imageOf('images/enemies/gilded-cicada-hit.webp?v=atlas163'),
  scale:335,glowCol:'#ffdf6e',footY:0.693,maskSize:48,maskCx:0.4716,maskCy:0.4462,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/4H8AAAH////A4Af////5gA/////+AA//////4D/////8AH/////8AP/////8AH/////4AH/////wAB/////4AAP////8AAH///vsAAAf//HsAAAA/dg8AAABwYg3gAAPgYAwAAAOAwA4AAAABgAMAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'
 },
 43:{
  idle:imageOf('images/enemies/sunblade-mantis-idle.webp?v=atlas163'),
  attack:imageOf('images/enemies/sunblade-mantis-attack.webp?v=atlas163'),
  hit:imageOf('images/enemies/sunblade-mantis-hit.webp?v=atlas163'),
  walk:imageOf('images/enemies/sunblade-mantis-march.webp?v=atlas166'),walkCols:5,walkRows:2,walkFrames:10,walkFps:15,
  scale:425,glowCol:'#ffaa42',footY:0.959,maskSize:48,maskCx:0.4544,maskCy:0.4665,maskB64:'AAAAAAAAAAAAAAAAAAAgIAAAAAAsSAAAAAA/8AAAAAAf4AAAAAAPwAAAAAAHwAAAAAAPx4AAAAAfz+AAAAAfz/gAAAA+DnwAAAB/HhwAAAA/nAYAAAA//4YAAAA//4IAAAAf/8AAAAAf/8AAAAAf/cAAAAAf+cAAAAA/YcAAAAB+AcAAAAB+AcAAAAD+AYAAAAH+AYAAAAP+AwAAAAP/AgAAAAf/AAAAAA//gAAAAA//gAAAAB/5gAAAAD/5wAAAAD/7wAAAAH/7gAAAAH/3AAAAAHzuAAAAADPMAAAAAAOMAAAAAAMMAAAAAAMGAAAAAAMGAAAAAAMHAAAAAAMDwAAAAAOB4AAAAAHAAAAAAAHgAAAAAAAAAAAAAAAAAAAA'
 },
 44:{
  idle:imageOf('images/enemies/waxguard-sentinel-idle.webp?v=atlas163'),
  attack:imageOf('images/enemies/waxguard-sentinel-attack.webp?v=atlas163'),
  hit:imageOf('images/enemies/waxguard-sentinel-hit.webp?v=atlas163'),
  walk:imageOf('images/enemies/waxguard-sentinel-march.webp?v=atlas165'),walkCols:5,walkRows:4,walkFrames:20,walkFps:15,
  scale:455,glowCol:'#ffd24c',footY:0.959,maskSize:48,maskCx:0.5174,maskCy:0.4785,maskB64:'AAAAAAAAAAAAAAAAAAADsAAAAAAD8AAAAB4H8wAAHx8H78AAH9+f/4AAH//f/AAAH///+DAAD///+P4AD//3+f4YB///+f94A//////wAf/////gAf/////AAf////+AAH////+AAA3///+AAAf////AAAf////AAA////+AAA////+AAAf///+AAA/////AAB//9//AAB/////AAH//+//AAH//+/+AAP////+AAP/////AAf/////AAf/////AAf/////AAf97///AAf74v//AAfj4v//AAeHwP//AAcHgPf/AAYHgP/+AAYHAHf+AAIHAHP+AAAOAPH8AAAOAPz4AAAOAP44AAAeAB4QAAAeAAAAAAAAAAAAAAAAAAAAA'
 },
 45:{
  idle:imageOf('images/enemies/honey-mite-idle.webp?v=atlas163'),
  attack:imageOf('images/enemies/honey-mite-attack.webp?v=atlas163'),
  hit:imageOf('images/enemies/honey-mite-hit.webp?v=atlas163'),
  scale:260,atkZoom:1.2,hitZoom:1.03,glowCol:'#ffca42',footY:0.959,maskSize:48,maskCx:0.479,maskCy:0.5476,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHwAAAAAAf4AAAAAA/8AAAAAB/+AAAAAB/+AAAAAH//AAAAA///wAAAB///8AAAH///+AAAP////gAAf////gAA/////wAB/////4AD/////8AD/////+AH/////+AH//////gP//////gP//////wP//////4P//////4P//////4P//////4f//////4P//////8P//////8H//////+D//////8D//////0A/////8gAf////+AAf////OAAf///vOAAef/uPOAA888HPHAA544HHngD4A4AHjwHwA4ADwAGABwAB4AAADgAAwAAAAAAAAAAAAAAAAA'
 },
 46:{
  idle:imageOf('images/enemies/hexcoil-warden-idle-strip.webp?v=atlas168'),
  idleCols:8,idleRows:5,idleFrames:40,idleFps:11,softBlend:true,
  attack:imageOf('images/enemies/hexcoil-warden-cast-grid.webp?v=atlas169'),
  atkCols:4,atkRows:5,atkFrames:20,atkFps:14,
  attack2:imageOf('images/enemies/hexcoil-warden-attack2-grid.webp?v=atlas168'),
  atk2Cols:4,atk2Rows:6,atk2Frames:24,atk2Fps:16,
  hit:imageOf('images/enemies/hexcoil-warden-hit.webp?v=atlas168'),
  scale:636,glowCol:'#68f2ff',footY:0.971,muzzle:[1.0,0.42],maskSize:48,maskCx:0.4833,maskCy:0.5522,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAOAAA+OAAeAAB//AAeAABj+AA+AABH+AA/AAB//gA+AAAD/AA+AABv8AA8AAT//AA8AAf//gA8AAf//wA4AA///4B4AA///4A4AA///4AwAAf//4BwAA///4DwAB////vwAD/////wAH///3/wAf///nzgD////wDgH////ADgI////ADAA////ADAB////gHAH////gHAP////sGAf////yGAMf///kGAsX8n/6OAYcwH/xOAIgAF/xMAIP/9/+MQIf////tQC//////QB//////gP/////fwD//////0X//////wE/////+IIv//9I4AAD//wIwAACCEAAAAAACAAAAAAAAAAAAA'
 },
 47:{
  idle:imageOf('images/enemies/runestone-golem-idle.webp?v=atlas168'),
  attack:imageOf('images/enemies/runestone-golem-attack.webp?v=atlas168'),
  hit:imageOf('images/enemies/runestone-golem-hit.webp?v=atlas168'),
  scale:465,glowCol:'#6ef5ff',footY:0.959,maskSize:48,maskCx:0.5068,maskCy:0.5087,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA5+AAAAAA//xAAAAA///AAAAB///gDAAD///gPgAf///wPgA////6fwAf///7f4A/////f8A/////f8A////+/8B//////8B//////8D//////8B//////8B//////8J//////8P//////8P//////+P//////8H//////8H//////8H///+//8D///+f/8D///4P/8D///8H/8B///+A/8B////B/8B////h/8A////w/4Af///4/4AD/7/4/4AH/A/4/wAP+AfwfwAP8AfwfgAP8AfwPgAP8AfwPAAf4AfwHAAfwA/4AAAfwA/8AAAfwADwAAACAAAAAAAAAAAAAA'
 },
 48:{
  idle:imageOf('images/enemies/obelisk-mortar-idle.webp?v=atlas168'),
  attack:imageOf('images/enemies/obelisk-mortar-attack.webp?v=atlas168'),
  hit:imageOf('images/enemies/obelisk-mortar-hit.webp?v=atlas168'),
  muzzle:[0.45,0.05],scale:440,glowCol:'#74f4ff',footY:0.959,maskSize:48,maskCx:0.4958,maskCy:0.5222,maskB64:'AAAAAAAAAAABwAAAAAB//gAAAAD//4AAAAH//4AAAAH//8AAAAH//4AAAAH//8AAAAP//+AAAAf//+AAAAf///AAAA////AAAA////gAAA////gAAA////gAAB////gAAF/////AAH/////AAH////+AAP////+AAP////8AAP////+AAP////+AAP/////AA//////gA//////gA//////gA//////gB//////gB//////gB//////gD//////wD//////wD//////wD/////9wB/////8AA/////gAAf////wAA/////wAA////v4AA/n/+P4AB/H//H8AB/H//H+AB/gB/j+AA/gB/wAAAAAA/wAAAAAACAAAAAAAAAAA'
 },
 49:{
  idle:imageOf('images/enemies/bonewing-striker-idle-strip.webp?v=atlas168'),
  idleFrames:8,idleFps:16.0,softBlend:true,flying:true,hoverY:126,
  attack:imageOf('images/enemies/bonewing-striker-attack.webp?v=atlas168'),
  hit:imageOf('images/enemies/bonewing-striker-hit.webp?v=atlas168'),
  scale:355,glowCol:'#7cf6ff',footY:0.924,maskSize:48,maskCx:0.3848,maskCy:0.4812,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAHADgAAAAHwDgAAAAH8DwAAAAH+D4AAAAD/j4AAAAD/z8AAAAD/78AAAAB/78AAAAA//8MAAAA//+OIAAA//+DsAAAf/+B2AAAH/+D2AAB///P+AAA///v+AAAf///+AAAP///+AAAH///+AAAAI//+AAAAB//+AAAAB//+AAAA///8AAAD//48AAAH//4QAAAP//8AAAAf///4AAAf/////wAf/////4A///v/AAA/97gAAAA/5/gAAAA/5+AAAAA/z8AAAAA/n4AAAAAfO4AAAAAfOYAAAAAeGYAAAAAOHcAAAAAGHIAAAAAGHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'
 },
 50:{
  idle:imageOf('images/enemies/tombguard-beetle-idle.webp?v=atlas168'),
  attack:imageOf('images/enemies/tombguard-beetle-attack.webp?v=atlas168'),
  hit:imageOf('images/enemies/tombguard-beetle-hit.webp?v=atlas168'),
  scale:450,glowCol:'#68e8f5',footY:0.959,maskSize:48,maskCx:0.4687,maskCy:0.5775,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf4AAAAAD//AAAAAD//gAAAAP//4AAAAP//8AAAA///+AAAA////AAAD////gAAD/////wAH/////4AP/////8Af////58Af////8EA/////+AA////7/wB////w/wB////+fAB///9/AAB///9/gAD/////wAD/////wAB////f4AB////H8AAP///z+AA/v//5+AB/n+/5+AB/H8f9+AB+H4P8+AD8HwH8+AH4HwH8MAHwH4H4AAHwH/B+AAP4P/A/AAP4fgAOAALIfgAAAAAAAAAAAAAAAAAAAA'
 },
 51:{
  idle:imageOf('images/enemies/cursed-mint-totem-idle.webp?v=atlas168'),
  attack:imageOf('images/enemies/cursed-mint-totem-attack.webp?v=atlas168'),
  hit:imageOf('images/enemies/cursed-mint-totem-hit.webp?v=atlas168'),
  muzzle:[0.68,0.42],scale:425,glowCol:'#7effe0',footY:0.959,maskSize:48,maskCx:0.4895,maskCy:0.4995,maskB64:'AAAAAAAAAAAAAAAAAAAMMAAAAAAH3AAAAAEh/gAAAAP8+wAAAAP//wAAAAf//4AAAAP//8AAAAP//8AAAAf//8AAAAf//8AAAA///+AAAA///+AAAA////AAAB////AAAAf///AAAAX/+AAAAAP//wAAAAP//4AAAB///8AAAB///8AAAA///8AAAB///8AAAB///8AAAA///4AAAB///4AAAA///8AAAA///8AAAA5//4gAAA3//BgAAAf//xgAAAP//3gAAAP///gAAAf///AAAAf///AAAAf//8AAAAf//8AAAA///8AAAAf//+AAAAf//+AAAAP//2AAAAP7/8AAAACdsgAAAAAfgAAAAAAYAAAAAAAAAAAAAAAAAAAA'
 },
 52:{
  idle:imageOf('images/enemies/reliquary-wisp-monk-idle.webp?v=atlas168'),
  attack:imageOf('images/enemies/reliquary-wisp-monk-attack.webp?v=atlas168'),
  hit:imageOf('images/enemies/reliquary-wisp-monk-hit.webp?v=atlas168'),
  muzzle:[0.84,0.34],scale:405,glowCol:'#78ffe8',footY:0.959,maskSize:48,maskCx:0.3864,maskCy:0.4823,maskB64:'AAAAAAAAAAAAAAAAAAAD+AAAAAAH/AAAAAAf/wAAAAAf/wAAAA8D/wAAAH8H/wAADv8f/wAAH/8//wAAH/9//gAAD////gAAB////gAAB///+ADwB///+AP4B///+Af4B////A/4B////A/4A////g/4A//////wA//////gAf////gAAf/3//gAAf///+AAA////8AAB////8AAD//+/8AAH//8/4AAH//+eYAAH//+ecAAH//+MIAAH///AAAAH///AAAAH///AAAAH///AAAAH//+AAAAH//+AAAAD//8AAAAD//8AAAAD//4AAAAD//wAAAAD//gAAAAD//AAAAAB/+AAAAAA/+AAAAAAP+AAAAAAA4AAAAAAAAAAAAA'
 },
 53:{
  idle:imageOf('images/enemies/monolith-crusher-idle.webp?v=atlas168'),
  attack:imageOf('images/enemies/monolith-crusher-attack-grid.webp?v=atlas168'),
  atkCols:4,atkRows:5,atkFrames:20,atkFps:16,atkZoom:1.283,atkFootY:0.9104,muzzle:[0.95,0.62],
  hit:imageOf('images/enemies/monolith-crusher-hit.webp?v=atlas168'),
  scale:475,glowCol:'#6ef2ff',footY:0.959,maskSize:48,maskCx:0.4776,maskCy:0.6076,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAHwAAAAAAH4AAAAAAP4AAAAAD/8AAAAAP/8AAAAA//8AAAFn//+AAAH////AAB/////AAD/////AAD/////wAD/////4AH/////8AD/////8AD/////8AD/////8AD/////4AD/////4AD/////4AB/////4AB////5wAB////4AAB//f/8DwB///z+P4B///z//8B/f/7//+D+f/5//8D+f/7//8D+fP///8H8fP///8H4fH///4P4/P///AP4/P//8AP4////4Af8////gAP8AP/gAAD4AH/AAAAAADsAAAAAAAAAAA'
 },
 54:{
  idle:imageOf('images/enemies/lantern-phantom-idle-strip.webp?v=atlas169'),
  idleFrames:8,idleFps:15.0,softBlend:true,flying:true,hoverY:132,
  attack:imageOf('images/enemies/lantern-phantom-attack.webp?v=atlas168'),
  hit:imageOf('images/enemies/lantern-phantom-hit.webp?v=atlas168'),
  scale:345,glowCol:'#84f5ff',footY:0.893,maskSize:48,maskCx:0.5424,maskCy:0.5041,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAYAAAAADgcAAAAADweAAAAAB/v4AAAAB//8AAAAA//+AAAAAf//AAAAAP//AAAAAB//AAAAAB//hwAAAD//xwAAYD//x4AAcH//74AAMH//54AAc///54Aef///54A/P///4wB/j///4AD/x///4ADn////4ABj////4AHj///34ACB///9wAAAH7/8AAADjz/+AAAH/n/+AAAAfP/+AAAAAP/+AAAAAP/+AAAAEP//AAAAOP//AAAAPH/+AAAAfn/8AAAAfn/8AAAAPn/4AAAAPj/4AAAAHg/wAAAABgeAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'
 },
 55:{
  idle:imageOf('images/enemies/cryptweaver-spider-idle.webp?v=atlas168'),
  attack:imageOf('images/enemies/cryptweaver-spider-attack.webp?v=atlas168'),
  hit:imageOf('images/enemies/cryptweaver-spider-hit.webp?v=atlas168'),
  scale:435,muzzle:[0.84,0.6],glowCol:'#74ffe4',footY:0.959,maskSize:48,maskCx:0.461,maskCy:0.6499,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/wAAAAAH/8AAAAAf/+AAAAA///AgAAA///v8AAB////+AAD/////AAD/////wAH/////8AH/////+AH/////+AH/////+AH//////AP//////gP//////wH//////wA//////wAf/////wAc9zH+fwA453A+e4A5x2A/+4AxhmA7GYBxhmA7GYB3juA7nYHnDsAZncPAHAAcDgAAHAAcAgAAAAAAAAAAAAAAAA'
 },
 56:{
  idle:imageOf('images/enemies/ossuary-caller-idle.webp?v=atlas168'),
  attack:imageOf('images/enemies/ossuary-caller-attack.webp?v=atlas168'),
  hit:imageOf('images/enemies/ossuary-caller-hit.webp?v=atlas168'),
  scale:455,muzzle:[0.86,0.24],glowCol:'#68f0ff',footY:0.959,maskSize:48,maskCx:0.5069,maskCy:0.4975,maskB64:'AAAAAAAAAAAAAAAAAADAEAAAAAHjGAEAD/HzjAfgB/j5/w/gB/78/x/wBv/+fx/wA//+f5/wAf/+/8/wAf/7f8/wAPb/f8/gAP///8/gAPf//8fgAP///8/AAHv//88AAD///+8AAB///3+AAB////eAAD///2eAAD///w+AAH////4AAH////4AAH////4AAD////wAAD//4/wAAB//9/wAAD//9/wAADJ//1gAAGL//xwAAGD//BgAAAD//hgAAAD//hgAAAH//jgAAAP//jAAAAf//jAAAAf//nAAAAP//mAAAAf//2AAAA///2AAAB///2AAAP///uAAB////OAAD////+AAAP/9H8AAAB18AAAAAAAAAAAAAAAAAAAA'
 },
 57:{
  idle:imageOf('images/enemies/skullmite-idle.webp?v=atlas168'),
  attack:imageOf('images/enemies/skullmite-attack.webp?v=atlas168'),
  hit:imageOf('images/enemies/skullmite-hit.webp?v=atlas168'),
  scale:265,glowCol:'#7cf2ff',footY:0.959,maskSize:48,maskCx:0.5036,maskCy:0.6207,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/+AAAAAH//gAAAAf//8AAAA////AAAB////gAAD////wAAH////4AAP////4AAP////8AAf////8AAf////+AAf////8AAf////8AAf////+AAf////+AAP////+AAH/////AAH/////AAOf////AAMB/fb3gAcB8Pd9gA8D4DvBwHwDgBwA8PgDgBwAMIAHAA4AAAAeAA4AAAAcAAeAAAAAAAGAAAAAAAAAAAAAAAAAA'
 },
 58:{
  idle:imageOf('images/enemies/spider-egg-sac-idle.webp?v=atlas168'),
  attack:imageOf('images/enemies/spider-egg-sac-attack.webp?v=atlas168'),
  hit:imageOf('images/enemies/spider-egg-sac-hit.webp?v=atlas168'),
  scale:250,keepShapeOnHit:true,glowCol:'#88fff0',footY:0.959,maskSize:48,maskCx:0.5223,maskCy:0.5362,maskB64:'AAAAAAAAAAAAAAAAAAAMH8AAAAAN/+AAAAA///AAAAAf//wAAAB///wAAAB///4AAAM///7AAAP////AADP////AADP////gAC/////gAD////+AAP////+AAH/////AAH/////AAP/////gAP/////gAP/////gAP/////gAf/////gAf/////gAP/////YAf/////4Af/////wD//////gD//////wB//////wD//////4D//////gA//////gA//////gA/////9gAf////8AAf////8AAP////4AAP////4AAP////8AAf////8AA/////+AB//////AD//////gD//////wAH////4AAH////wAAAAIAAAAAAAAAAAA'
 },
 59:{
  idle:imageOf('images/enemies/crypt-spiderling-idle.webp?v=atlas168'),
  attack:imageOf('images/enemies/crypt-spiderling-attack.webp?v=atlas168'),
  hit:imageOf('images/enemies/crypt-spiderling-hit.webp?v=atlas168'),
  scale:255,glowCol:'#78ffe8',footY:0.959,maskSize:48,maskCx:0.4992,maskCy:0.6971,maskB64:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAH8AD/gAAf/Af/gAA//g+AAAA//27AAAB////gAAB////4AAD////8AAD/////gAD/////gAB///+8wAD////YYAP////scAef///sEAc7//8mAA4xh9+EABwDgA+AADgDAAcAAPADAAAAAOAHAAAAAAAGAAAAAAAMAAAAAAAAAAAAAAAAAAAAA'
 }
}
const B3_MUZZLE={34:[1.29,.34],35:[.88,.55],36:[.52,.08],37:[.89,.65],38:[.9,.74],39:[.82,.54],40:[.87,.17],41:[.78,.2],42:[.83,.42],43:[.86,.45],44:[.93,.33],45:[.92,.74]}
for(const k in B3_MUZZLE)ENEMY_3STATE[k].muzzle=B3_MUZZLE[k]
// Biome 5: [file, size, light, where a shot leaves the picture]. Idle, attack and struck pose of a creature share one frame, so they need no zoom.
{
 const art=n=>imageOf('images/enemies/'+n+'.webp?v=atlas193')
 const B5=[[61,'pinecone-hedgehog',470,'#c9e8b4',[.72,.33]],[62,'sled-weevil',480,'#ffc98a',[.88,.27]],[64,'snowball-beetle',560,'#6fdcff',[.86,.72]],[65,'glass-mantis',610,'#8fe9ff',[.9,.62]],[66,'glacier-tardigrade',540,'#a8ecff',[.76,.36]],
  [67,'frostbell-ringer',470,'#7feaf2',[.86,.4]],[68,'vent-snail',540,'#ffab6a',[.52,.36]],[70,'lantern-mole-cricket',500,'#ffc56a',[.88,.24]],[71,'ice-antler-stag',580,'#7fe6f2',[.86,.28]],[72,'grim-snowman',400,'#cfeaff',[.86,.72]]]
 for(const [k,n,scale,glowCol,muzzle] of B5)ENEMY_3STATE[k]={idle:art(n+'-idle'),attack:art(n+'-attack'),hit:art(n+'-hit'),scale,glowCol,muzzle,footY:.959}
 Object.assign(ENEMY_3STATE[66],{curl:art('glacier-tardigrade-curl'),idle:imageOf('images/enemies/glacier-tardigrade-calm.webp?v=atlas195'),hit:imageOf('images/enemies/glacier-tardigrade-hurt.webp?v=atlas195')}) // no painted breath: the living one is drawn in 06j
 Object.assign(ENEMY_3STATE[68],{idle:imageOf('images/enemies/vent-snail-calm.webp?v=atlas196'),hit:imageOf('images/enemies/vent-snail-hurt.webp?v=atlas196')}) // no painted steam: the living one is drawn in 06k
 ENEMY_3STATE[63]={idle:art('hoarfrost-owl-moth-idle-strip'),idleCols:6,idleRows:4,idleFrames:24,idleFps:15,softBlend:true,flying:true,hoverY:126,attack:art('hoarfrost-owl-moth-attack'),hit:art('hoarfrost-owl-moth-hit'),atkShift:.028,scale:400,glowCol:'#cfe9ff',footY:.924,muzzle:[.9,.7]}
 ENEMY_3STATE[69]={idle:art('aurora-prism-wisp-idle-strip'),idleCols:5,idleRows:4,idleFrames:20,idleFps:11,softBlend:true,flying:true,hoverY:132,attack:art('aurora-prism-wisp-attack'),hit:art('aurora-prism-wisp-hit'),scale:390,glowCol:'#9df5d8',footY:.9,muzzle:[.85,.52]}
 ENEMY_3STATE[60]={idle:art('rimebore-idle-strip'),idleCols:5,idleRows:6,idleFrames:30,idleFps:13,softBlend:true,attack:art('rimebore-cast-grid'),atkCols:5,atkRows:5,atkFrames:25,atkFps:15,
  attack2:art('rimebore-burrow-grid'),atk2Cols:5,atk2Rows:6,atk2Frames:30,atk2Fps:15,hit:imageOf('images/enemies/rimebore-hit.webp?v=atlas194'),rise:imageOf('images/enemies/rimebore-erupt-grid.webp?v=atlas194'),rage:imageOf('images/enemies/rimebore-rage.webp?v=atlas195'),scale:620,glowCol:'#8feaff',footY:.885,muzzle:[.94,.47]} // footY: it sits in the snow, not on it; see rbSeat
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
// The figure exactly as it stands on the screen right now: pose, hover and all. paint() leaves its drawing order in a._draw, and a shot
// that comes near is tested against that picture, so nothing bursts in the empty air beside a wing.
const _hitCv=document.createElement('canvas'),_hitCx=_hitCv.getContext('2d',{willReadFrequently:true})
function hitDrawn(a,px,py,box){
 const d=a._draw;if(!d||time-d.at>.12)return null
 const K=.5,R=Math.ceil(Math.max(box.w,box.h)*.75+30),oy=-box.hoverY-(a._jumpY||0)-box.h*.45
 const lx=px-a.x,ly=py-a.y-oy
 if(Math.abs(lx)>R||Math.abs(ly)>R)return false
 const N=Math.ceil(R*2*K)
 if(a._pic?.at!==d.at){
  if(_hitCv.width<N)_hitCv.width=_hitCv.height=N
  _hitCx.setTransform(1,0,0,1,0,0);_hitCx.globalAlpha=1;_hitCx.clearRect(0,0,_hitCv.width,_hitCv.height);_hitCx.save()
  _hitCx.setTransform(K,0,0,K,R*K,(R-oy)*K);if(d.rot)_hitCx.rotate(d.rot)
  try{ant(_hitCx,0,0,d.size,d.t,d.opt);_hitCx.restore();a._pic={at:d.at,N,px:_hitCx.getImageData(0,0,N,N).data}}catch{_hitCx.restore();a._draw=null;return null}
 }
 const P=a._pic,x=Math.floor((lx+R)*K),y=Math.floor((ly+R)*K)
 return x>=0&&y>=0&&x<P.N&&y<P.N&&P.px[(y*P.N+x)*4+3]>150
}
function hitEnemyAlpha(a,px,py){
 const box=enemy3StateDrawBox(a)
 if(!box)return null
 const seen=hitDrawn(a,px,py,box);if(seen!==null)return seen
 const {e3,w,h,footY,hoverY}=box
 const m=ensureEnemyMask(e3)
 // no shape to go by: a body-sized oval over the drawn figure
 if(!m){const ex=(px-a.x)/(w*0.27),ey=(py-(a.y-hoverY-h*(footY-0.56)))/(h*0.4);return ex*ex+ey*ey<=1}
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
// Cross-fades two sheet cells on a scratch canvas. Adding them at (1-k) and k keeps solid parts solid;
// drawing one over the other doubled the glow and rim, then dropped them at every frame step (flicker).
const _blendCv=document.createElement('canvas'),_blendCx=_blendCv.getContext('2d')
function blendCells(img,ax,ay,bx,by,fw,fh,k){
 if(_blendCv.width<fw)_blendCv.width=Math.ceil(fw)
 if(_blendCv.height<fh)_blendCv.height=Math.ceil(fh)
 _blendCx.globalCompositeOperation='copy';_blendCx.globalAlpha=1-k;_blendCx.drawImage(img,ax,ay,fw,fh,0,0,fw,fh)
 _blendCx.globalCompositeOperation='lighter';_blendCx.globalAlpha=k;_blendCx.drawImage(img,bx,by,fw,fh,0,0,fw,fh)
 return _blendCv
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
  if(!profile&&(k===34||k===46||k===60)&&o.bossAnimT>0&&!o.dbgPose&&state!=='hit')state='attack'
  // the egg sac's struck pose is its hatched shell, so a hit must not show it early
  if(state==='hit'&&e3.keepShapeOnHit&&!o.dbgPose)state='idle'
  // these play their cast sheet once, timed by bossAnimT: without it (while aiming) they stay in idle
  if(!profile&&state==='attack'&&(k===34||k===46||k===53||k===60)&&!(o.bossAnimT>0)&&!o.dbgPose)state='idle'
  const isP2=!profile&&(o.phase===2)&&!!e3.p2
  const srcSet=isP2?e3.p2:e3
  const glowCol=srcSet.glowCol||e3.glowCol||'#ffaa38'
  const wantAtk2=!isP2&&state==='attack'&&(o.altAttack||o.dbgPose==='attack2')&&e3.attack2?.complete&&e3.attack2.naturalWidth
  let img=e3.idle,useStrip=false,gridCols=1,gridRows=1,frames=1,animFps=e3.idleFps||8
  if(state==='hit'&&srcSet.hit?.complete&&srcSet.hit.naturalWidth){
   img=srcSet.hit
   if(!isP2&&(e3.hitFrames||1)>1){useStrip=true;frames=e3.hitFrames;gridCols=e3.hitCols||frames;gridRows=e3.hitRows||1;animFps=e3.hitFps||13}
  }else if(state==='attack'&&o.rage5&&e3.rage?.complete&&e3.rage.naturalWidth){
   img=profile?e3.rage:rbRageArt(e3.rage)
  }else if(state==='attack'&&o.rise&&e3.rise?.complete&&e3.rise.naturalWidth){
   img=e3.rise;useStrip=true;frames=30;gridCols=5;gridRows=6;animFps=15
  }else if(wantAtk2){
   img=e3.attack2
   if((e3.atk2Frames||1)>1){useStrip=true;frames=e3.atk2Frames;gridCols=e3.atk2Cols||frames;gridRows=e3.atk2Rows||1;animFps=e3.atk2Fps||16}
  }else if(state==='attack'&&srcSet.attack?.complete&&srcSet.attack.naturalWidth){
   img=srcSet.attack
   if(!isP2&&(e3.atkFrames||1)>1){useStrip=true;frames=e3.atkFrames;gridCols=e3.atkCols||frames;gridRows=e3.atkRows||1;animFps=e3.atkFps||13}
  }else if(state==='idle'&&o.walking&&e3.walk?.complete&&e3.walk.naturalWidth){
   img=e3.walk;useStrip=true;frames=e3.walkFrames;gridCols=e3.walkCols;gridRows=e3.walkRows;animFps=e3.walkFps
  }else if(isP2&&e3.p2.idle?.complete&&e3.p2.idle.naturalWidth){
   img=e3.p2.idle
  }else{
   img=e3.idle
   if((e3.idleFrames||1)>1){useStrip=true;frames=e3.idleFrames;gridCols=e3.idleCols||frames;gridRows=e3.idleRows||1;animFps=e3.idleFps||8}
  }
  const fw=img.naturalWidth/gridCols,fh=img.naturalHeight/gridRows,owl=!profile&&k===63&&o.animKey,wt=owl?owlBeat(o.animKey,t):t // the Owl-Moth beats its wings by its own clock
  let dir=o.dir??1
  // an attack or struck sheet starts on its first frame, not wherever the clock happens to be
  let stripT=t
  if(!profile&&o.animKey){const a=o.animKey,cur=useStrip&&state!=='idle'?img:null;if(a._stripImg!==cur){a._stripImg=cur;a._stripT0=t}if(cur)stripT=t-a._stripT0}
  // Biome 2: blend between poses, and hold still while aiming so each shot leaves from the drawn spot
  const b2a=!profile&&o.animKey&&k>=23&&k<=72&&k!==34&&k!==46&&k!==53&&k!==60?o.animKey:null
  let swap=1,fromPose=null,calm=1
  if(b2a){
   if(b2a._petState!==state){b2a._petFrom=b2a._petState||state;b2a._petState=state;b2a._petSwapT=t}
   swap=clamp((t-(b2a._petSwapT??-9))/.18,0,1)
   if(swap<1&&b2a._petFrom!==state)fromPose=b2a._petFrom
   const dtA=clamp(t-(b2a._petT??t),0,.1);b2a._petT=t
   b2a._driftK=(b2a._driftK??1)+((state==='attack'?0:1)-(b2a._driftK??1))*Math.min(1,dtA*9)
   calm=b2a._driftK
  }
  let h=profile?126:size*(e3.scale||420),w=h*(fw/fh)
  const flyAlt=e3.flying?(o.flyAlt||0):0
  const baseHover=!profile&&e3.flying?((e3.hoverY||118)+flyAlt):0
  // Smooth Lissajous figure-8 hover (suppressed during active swoop/flight attacks so curves stay pure)
  const inAct=!profile&&!!o.inFlightAct
  const wingPulse=!profile&&e3.flying&&useStrip&&!inAct?sin(t*(e3.idleFps||10)/frames*Math.PI*2)*2.2*calm:0
  const driftX=!profile&&e3.flying&&!inAct?sin(t*1.15+k*1.9)*14*calm:0
  const driftY=!profile&&e3.flying&&!inAct?(sin(t*2.30+k*1.9)*7.5*calm+wingPulse):0
  const jumpLift=!profile?(o.jumpY||0):0
  const hover=-baseHover+driftY-jumpLift
  // the Mantis swings round through a narrow pose instead of snapping to face the other way
  let turn=1
  if(!profile&&k===43&&o.animKey){
   const a=o.animKey
   if(a._faceDir!==dir){if(a._faceDir!=null)a._turnT=t;a._faceDir=dir}
   const f=clamp((t-(a._turnT??-9))/.34,0,1)
   if(f<1){const q=-Math.cos(f*Math.PI);turn=(q<0?-1:1)*Math.max(.12,Math.abs(q))}
  }
  c.save();c.translate(x,profile?131:y);c.scale(dir*turn,1+(1-Math.abs(turn))*.07)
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
   if(!e3.flying&&k!==60&&!(o.dig>0)){ // Rimebore brings its own ground along
    c.fillStyle='#140d1e77';c.beginPath();c.ellipse(0,-2,(k===34||k===46||k===53?h:w)*0.36,9,0,0,Math.PI*2);c.fill()
   }
   if(!(e3.flying&&inAct)&&!(o.dig>0)&&!(k===60&&o.bossAnimT>0)){
    let gR=(k===34||k===46||k===53||k===60?h:w)*(state==='attack'?0.40:0.30)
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
     ox=driftX;oy=hover-cAmt*3;rot=b2a?0:(e3.flying?(o.flyRot!=null?o.flyRot:0.14):0)+cAmt*0.04;sx3=1+cAmt*0.03;sy3=1-cAmt*0.025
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
  if(owl&&state==='idle')oy+=owlLift(o.animKey,h)
  // a creature with a skeleton breathes, ducks and sways through its own bones
  const boned=!profile&&!useStrip&&!(o.curled)&&(k===51||state==='idle')&&typeof RIGS!=='undefined'&&!!RIGS[k]&&!!o.animKey
  if(boned&&state==='idle'){sx3=1;sy3=1;rot=0}
  if(b2a){
   const bounce=boned&&k!==51?0:swap<1?Math.sin(Math.PI*swap):0,duck=boned?0:o.crouch||0
   sx3*=1+bounce*.035+duck*.07;sy3*=1-bounce*.035-duck*.1
  }
  // a pose drawn smaller in its sheet is scaled back up, so the body keeps one size
  const poseZoom=p=>p==='attack'?e3.atkZoom||1:p==='hit'?e3.hitZoom||1:1
  const zoom=profile?1:poseZoom(state)
  if(!profile&&o.animKey)o.animKey._pose={at:time,t:wt,state,ox,oy,rot,sx:sx3*zoom,sy:sy3*zoom*(1+(1-Math.abs(turn))*.07),w,h,footY:e3.footY||.96,dir:dir*turn}
  c.translate(ox,oy);if(rot)c.rotate(rot);c.scale(sx3*zoom,sy3*zoom)
  // a turn in the air is about the middle of the body; a phasing body thins into a column of light
  if(o.spin){c.translate(0,-h*.45);c.rotate(o.spin);c.translate(0,h*.45)}
  if(o.shrink!=null){c.scale(o.shrink,1+(1-o.shrink)*.45);c.globalAlpha=Math.min(1,o.shrink*1.3)}
  c.imageSmoothingEnabled=true
  if(fromPose){
   const old=fromPose==='attack'?e3.attack:fromPose==='hit'?e3.hit:e3.idle
   if(old?.complete&&old.naturalWidth){
    const n=fromPose==='idle'?e3.idleFrames||1:1,nc=n>1?e3.idleCols||n:1,ow=old.naturalWidth/nc,oh=old.naturalHeight/(n>1?e3.idleRows||1:1),f=n>1?Math.floor(Math.abs(wt*(e3.idleFps||8))%n):0,dh=h*poseZoom(fromPose)/zoom,dw=dh*ow/oh
    c.globalAlpha=Math.min(1,(1-swap)*2)
    c.drawImage(old,f%nc*ow,Math.floor(f/nc)*oh,ow,oh,-dw*.5+(fromPose==='attack'&&e3.atkShift||0)*dw,-dh*(e3.footY||.96),dw,dh)
    c.globalAlpha=Math.min(1,swap*2)
   }
  }
  // the Matriarch carries a golden rim that follows her outline
  const rim=!profile&&!PHONE // a live blur round a body this big is the dearest thing a phone can be asked for; the glow behind it stays
   if(k===34&&rim){c.shadowColor='rgba(255,188,40,'+(0.55+0.15*sin(t*2.6))+')';c.shadowBlur=16}
  if(k===22&&rim){c.shadowColor='rgba(70,240,220,'+(0.36+0.12*sin(t*2.2))+')';c.shadowBlur=11}
  if(k===46&&rim){c.shadowColor='rgba(110,240,255,'+(0.42+0.13*sin(t*2.3))+')';c.shadowBlur=13}
  const drawBody=()=>{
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
   }else if(state==='attack'&&!o.dbgPose&&o.bossAnimT>0){
    const phase=Math.min(frames-1,Math.max(0,o.bossAnimT*fps))
    fA=Math.floor(phase)
    fB=Math.min(frames-1,fA+1)
    frac=phase-fA
   }else{
    const phase=state==='hit'?Math.min(frames-1,Math.max(0,stripT*fps)):Math.abs((state==='idle'?wt:stripT)*fps)%frames
    fA=Math.floor(phase)
    fB=(fA+1)%frames
    frac=phase-fA
   }
   if(k===60&&!profile&&o.animKey?._pose)o.animKey._pose.f=fA+frac
   const axA=(fA%gridCols)*fw,ayA=Math.floor(fA/gridCols)*fh
   const axB=(fB%gridCols)*fw,ayB=Math.floor(fB/gridCols)*fh
   const drawY=-h*(state==='attack'&&e3.atkFootY||e3.footY||0.96)
   if((state==='idle'||e3.blendAttack&&state==='attack'&&o.bossAnimT>0)&&e3.softBlend&&fA!==fB){
    const cell=blendCells(img,axA,ayA,axB,ayB,fw,fh,frac*frac*(3-2*frac));if(k===60&&!profile)rbBody(c,cell,0,0,fw,fh,w,h,drawY,o.animKey,t);else if(owl)owlBody(c,cell,0,0,fw,fh,w,h,drawY,o.animKey);else c.drawImage(cell,0,0,fw,fh,-w*0.5,drawY,w,h)
   }else if(k===60&&!profile)rbBody(c,img,axA,ayA,fw,fh,w,h,drawY,o.animKey,t)
   else if(owl&&state==='idle')owlBody(c,img,axA,ayA,fw,fh,w,h,drawY,o.animKey)
   else{
    c.drawImage(img,axA,ayA,fw,fh,-w*0.5,drawY,w,h)
   }
  }else if(k===60&&!profile)rbBody(c,img,0,0,fw,fh,w,h,-h*e3.footY,o.animKey,t)
  else if(!boned||!rigDraw(c,k,img,w,h,e3.footY||.96,t,o)){
   c.drawImage(img,-w*0.5+(state==='attack'&&e3.atkShift||0)*w,-h*(e3.footY||0.96),w,h)
  }
  }
  // the Wisp-Monk pours down into its urn: everything above the rim slides in and out of sight
  if(o.sink>0){
   // the urn is its lower half plus the raised lid; the rest is the spirit
   const rim=-h*(e3.footY-.5),lx=-w*.44,ly=-h*(e3.footY-.12),lw=w*.21,lh=h*.38
   c.save();c.beginPath();c.rect(-w,rim,w*.99,h);c.rect(lx,ly,lw,lh);c.clip();drawBody();c.restore()
   if(o.sink<.999){c.save();c.beginPath();c.rect(-w,-h*1.6,w*2,h*1.6+rim);c.rect(lx,ly,lw,lh);c.clip('evenodd');c.translate(0,o.sink*h*.55);c.scale(1-o.sink*.5,1);drawBody();c.restore()}
  }else if(o.dig>0){ // on its way into the ground or out of it: only what is above the snow shows
   if(o.dig<.999){c.save();c.beginPath();c.rect(-w,-h*1.6,w*2,h*1.6+4);c.clip();c.translate(0,o.dig*h*.96);drawBody();c.restore()}
  }else drawBody()
  // the Sovereign eases out of her idle into a cast and back, so neither end jumps
  if(k===22&&!profile&&state==='attack'&&o.bossAnimT>0&&!o.dbgPose&&e3.idle.naturalWidth){
   const edge=Math.min(o.bossAnimT,(o.bossAnimDur||1.8)-o.bossAnimT)/.18
   if(edge<1){
    const iw=e3.idle.naturalWidth/e3.idleCols,ih=e3.idle.naturalHeight/e3.idleRows,seq=(e3.idleFrames-1)*2
    let f=Math.floor(Math.abs(t*e3.idleFps)%seq);if(f>=e3.idleFrames)f=seq-f
    c.globalAlpha=1-Math.max(0,edge)
    c.drawImage(e3.idle,(f%e3.idleCols)*iw,Math.floor(f/e3.idleCols)*ih,iw,ih,-w*0.5,-h*(e3.footY||0.96),w,h)
   }
  }
  c.globalAlpha=1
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
 if(e3&&!artDone(e3.idle))return // its own picture is on its way; the old sheet is only for creatures without one
 if(!(k>=6?atlas6:fauna)?.naturalWidth)return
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
 if(mode===12)return seq(5).map(i=>i%2?B.units.find(a=>a!==u):u) // the replica: strictly turn by turn
 let first=nodes.find(n=>n.a===u)
 if(first)first.at+=turnDelay(u,u._stuck?0:(u.spSpentTurn||0)+(B.state==='ready'?costSkill(B.chosen):0),B.chosen)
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
 return {name:x.name,cost,lv:t+1,info:(x.slot?slots()[x.slot]:x.subType)+' · '+titleOf(x)+' · Lv.'+x.reqLv+' · '+gearText(x)+(!chk.ok?' · '+chk.reason:'')}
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
 const arr=ITEM_CATALOG.filter(c=>c.source==='craft'||c.source==='market'||c.source==='boss')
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

function setRec5(i){rec5=i;guard=sureUp=false;renderSmith()}

const operations=['Enhance','Awaken','Socket','Refine','Enchant','Evolve']

function applyUpgrade3b(){
 if(shop5!==0||!S.bag.includes(rec5))return
 const x=item(rec5);if(!x)return
 const mapOp=[0,-1,1,2,3,4][op5]
 if(mapOp<0)return
 const cap=maxEnhanceRankForMastery(S.forgeMastery||0)
 if(mapOp===0&&x.u>=cap){toast(`Forging Mastery Lv.${Math.min(5,(S.forgeMastery||0)+1)} required to exceed +${cap}`);return}
 const sure=mapOp===0&&sureUp&&(S.shards||0)>=10
 const risk=mapOp===0&&!sure&&x.u>=5&&x.u!==8&&x.u<12
 const work=()=>{
  selection=rec5;const old=item(rec5).u;guard=guard&&risk
  act(2,mapOp)
  if(mapOp!==0){toast((op5===3&&refineKind(x)==='reinforce'?'Reinforce':operations[op5])+' done: '+item(selection).name);chime('metal')}
  else if(item(rec5).u!==old)chime('metal')
  if(mapOp===4){rec5=selection;op5=0;query5='';filter5=0}
  guard=sureUp=false;renderSmith()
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
