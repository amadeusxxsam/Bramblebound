'use strict';

// ============================================================================
// BRAMBLEBOUND — DATA-DRIVEN 5-TIER EQUIPMENT & ITEM CATALOG (Step 2A)
// Extensible registry: add new weapons, armor sets, off-hands, jewelry,
// wings, cloaks, or summoner relics by calling registerItem / registerArmorSet.
// ============================================================================

const ITEM_TIERS = [
  { id: 0, name: 'Common',    color: '#c6c3c1', reqLv: 1,   wpnAtk: 24, armPwr: 4,  priceMult: 1.0 },
  { id: 1, name: 'Rare',      color: '#5fb8ff', reqLv: 8,  wpnAtk: 36, armPwr: 8,  priceMult: 2.2 },
  { id: 2, name: 'Epic',      color: '#d17aff', reqLv: 30,  wpnAtk: 52, armPwr: 13, priceMult: 4.5 },
  { id: 3, name: 'Legendary', color: '#ff9d3b', reqLv: 70,  wpnAtk: 72, armPwr: 19, priceMult: 9.0 },
  { id: 4, name: 'Astral',    color: '#ffd653', reqLv: 115, wpnAtk: 96, armPwr: 26, priceMult: 16.0 }
];

// Global rarity color palette (5 tiers, plus legacy fallback indices)
const TIER_COLORS = ITEM_TIERS.map(t => t.color);

// Class groups
const CLS_MAGES    = [1, 3, 5]; // Mage, Healer, Necromancer
const CLS_WARRIORS = [0, 2, 4]; // Ranger, Guardian, Bombardier
const CLS_LIGHT    = [0];       // Ranger
const CLS_HEAVY    = [2, 4];    // Guardian, Bombardier

// Source labels for UI
const SOURCE_LABELS = {
  market: 'Market',
  craft:  'Forge Craft Only',
  drop:   'Monster Drop',
  boss:   'Boss Loot',
  arena:  'Arena Shop',
  chest:  'Luck Chest'
};

// Weapon sub-type crit profiles: [baseCritDmg%, baseCritChance%, projectileKind(0..11), iconIdx(0..11)]
const WEAPON_SUBTYPES = {
  // Ranger (0)
  shortbow:  { cd: 160, cc: 9, k: 0, ico: 0, label: 'Shortbow' },
  longbow:   { cd: 172, cc: 7, k: 0, ico: 0, label: 'Longbow' },
  crossbow:  { cd: 168, cc: 8, k: 0, ico: 0, label: 'Crossbow' },
  boomerang: { cd: 158, cc: 7, k: 5, ico: 5, label: 'Boomerang' },
  // Mage (1)
  wand:      { cd: 152, cc: 6, k: 7, ico: 7, label: 'Wand' },
  froststaff:{ cd: 150, cc: 5, k: 7, ico: 7, label: 'Frost Staff' },
  novaorb:   { cd: 155, cc: 6, k: 9, ico: 9, label: 'Nova Orb' },
  runicrod:  { cd: 158, cc: 5, k: 9, ico: 9, label: 'Runic Rod' },
  // Guardian (2)
  warhammer: { cd: 138, cc: 3, k: 1, ico: 1, label: 'War Hammer' },
  maul:      { cd: 145, cc: 2, k: 1, ico: 1, label: 'Heavy Maul' },
  sling:     { cd: 140, cc: 4, k: 2, ico: 2, label: 'Berry Sling' },
  battleaxe: { cd: 148, cc: 4, k: 1, ico: 1, label: 'Battle Axe' },
  // Healer (3)
  seedrod:   { cd: 136, cc: 3, k: 10, ico: 10, label: 'Seed Rod' },
  chimebell: { cd: 144, cc: 4, k: 11, ico: 11, label: 'Chime Bell' },
  censer:    { cd: 140, cc: 4, k: 10, ico: 10, label: 'Dew Censer' },
  bloomstaff:{ cd: 146, cc: 5, k: 11, ico: 11, label: 'Bloom Staff' },
  // Bombardier (4)
  cannon:    { cd: 146, cc: 2, k: 4, ico: 4, label: 'Hand Cannon' },
  mortar:    { cd: 150, cc: 2, k: 4, ico: 4, label: 'Siege Mortar' },
  clockwork: { cd: 158, cc: 6, k: 8, ico: 8, label: 'Clockwork Launcher' },
  grenade:   { cd: 148, cc: 4, k: 8, ico: 8, label: 'Grenade Lobber' },
  // Necromancer (5)
  hexstaff:  { cd: 155, cc: 6, k: 3, ico: 3, label: 'Hex Staff' },
  vinescythe:{ cd: 146, cc: 5, k: 6, ico: 6, label: 'Vine Scythe' },
  bonewand:  { cd: 152, cc: 6, k: 3, ico: 3, label: 'Bone Wand' },
  lantern:   { cd: 150, cc: 5, k: 6, ico: 6, label: 'Soul Lantern' }
};

// Registry containers
const ITEM_CATALOG = [];
const ITEM_BY_ID = Object.create(null);
const SET_CATALOG = Object.create(null);
const SUMMONER_RELICS = Object.create(null);

// Arena prices: about 60 tokens are a normal day. A weapon costs 3, 8 or 20 days, jewelry and masks 80% of that, the rest 60%.
const ARENA_PRICE = [30, 60, 180, 480, 1200], ARENA_GEMS = [0, 0, 0, 0, 60];
const arenaShare = slot => !slot ? 1 : [3, 8, 9, 11].includes(slot) ? .8 : .6;
function registerItem(def) {
  const cid = ITEM_CATALOG.length;
  const tier = Math.max(0, Math.min(4, def.tier || 0));
  const tierInfo = ITEM_TIERS[tier];
  const isWep = def.slot === 0;
  const st = isWep ? (WEAPON_SUBTYPES[def.subType] || WEAPON_SUBTYPES.shortbow) : null;
  const rec = {
    cid,
    id: def.id,
    name: def.name,
    slot: def.slot, // 0=Weapon,1=Off-Hand,2=Helmet,3=Mask,4=Outfit,5=Gloves,6=Shoes,7=Back,8=Necklace,9=Ring,11=Bracelet
    subType: def.subType || (isWep ? 'shortbow' : 'gear'),
    tier,
    rar: tier, // 0..4 matches ITEM_TIERS
    reqLv: def.bypassLv ? 1 : (def.reqLv != null ? def.reqLv : tierInfo.reqLv),
    bypassLv: !!def.bypassLv,
    reqReb: def.slot === 7 ? (def.reqReb != null ? def.reqReb : 1) : (def.reqReb || 0),
    classes: def.classes === undefined ? null : def.classes, // null = all classes
    k: isWep ? st.k : 0,
    basePower: def.basePower != null ? def.basePower : (isWep ? tierInfo.wpnAtk : tierInfo.armPwr),
    bonusStats: def.bonusStats || null,   // explicit extra flat/pct stats
    passive: tier >= 1 ? (def.passive || null) : null, // Common (tier 0) NEVER has traits
    active:  tier >= 2 ? (def.active  || null) : null, // Common & Rare NEVER have active traits
    traitText: tier === 0 ? '' : (def.traitText || ''),
    biomePerk: def.biomePerk || null,
    setId: def.setId || null,
    summonId: def.summonId || null,
    source: def.source || 'market', // market | craft | drop | boss | arena | chest
    arenaCost: def.arenaCost || (def.source === 'arena' ? Math.round(ARENA_PRICE[tier] * arenaShare(def.slot) / 5) * 5 : 0),
    arenaGems: def.source === 'arena' ? Math.round(ARENA_GEMS[tier] * arenaShare(def.slot)) : 0,
    price: def.price != null ? def.price : Math.round((isWep ? 160 : 120) * tierInfo.priceMult),
    spriteKey: def.spriteKey || def.id,
    hue: def.hue != null ? def.hue : ([0, 28, 195, -35, 58][tier] || 0),
    iconIdx: def.iconIdx != null ? def.iconIdx : (isWep ? st.ico : (11 + def.slot))
  };
  ITEM_CATALOG.push(rec);
  ITEM_BY_ID[rec.id] = rec;
  return rec;
}

function registerArmorSet(setDef) {
  SET_CATALOG[setDef.id] = {
    id: setDef.id,
    name: setDef.name,
    tier: setDef.tier,
    armorType: setDef.armorType, // 'robe' | 'light' | 'heavy'
    classes: setDef.classes,
    bonus2: setDef.bonus2,
    bonus4: setDef.bonus4,
    desc2: setDef.desc2,
    desc4: setDef.desc4
  };
  const pieces = [
    { slot: 2, suffix: setDef.helmName || 'Helm',    sub: setDef.armorType + '_helm',  cls: setDef.classes },
    { slot: 4, suffix: setDef.bodyName || 'Armor',   sub: setDef.armorType + '_body',  cls: setDef.classes },
    { slot: 5, suffix: setDef.gloveName || 'Gloves', sub: 'gloves',                    cls: setDef.sharedTrim ? null : setDef.classes },
    { slot: 6, suffix: setDef.shoeName || 'Boots',   sub: 'shoes',                     cls: setDef.sharedTrim ? null : setDef.classes }
  ];
  for (const p of pieces) {
    registerItem({
      id: `${setDef.id}_s${p.slot}`,
      name: `${setDef.name} ${p.suffix}`,
      slot: p.slot,
      subType: p.sub,
      tier: setDef.tier,
      reqLv: setDef.reqLv,
      classes: p.cls,
      setId: setDef.id,
      basePower: setDef.basePower,
      bonusStats: p.slot === 4 ? setDef.bodyBonus : null,
      passive: setDef.tier >= 1 ? setDef.piecePassive : null,
      traitText: setDef.tier >= 1 ? (setDef.pieceTrait || '') : '',
      biomePerk: setDef.biomePerk || null,
      source: setDef.source || 'market',
      spriteKey: `${setDef.spriteBase || setDef.id}_s${p.slot}`,
      hue: setDef.hue != null ? setDef.hue : ([0, 42, 210, -28, 55][setDef.tier] || 0)
    });
  }
}

// ============================================================================
// 1. WEAPONS (6 Classes × 5 Tiers · Common=No Trait, Rare=Passive, Epic+=Active)
// ============================================================================
const WEAPON_ROSTER = [
  // --- RANGER (0) ---
  // Common (No traits)
  { id:'wpn_r0_sproutbow',   name:'Sprout Shortbow',    cls:0, sub:'shortbow',  t:0, src:'market', hue:0 },
  { id:'wpn_r0_twiglong',    name:'Briar Longbow',      cls:0, sub:'longbow',   t:0, src:'market', hue:18 },
  { id:'wpn_r0_barkrang',    name:'Barkwood Boomerang', cls:0, sub:'boomerang', t:0, src:'craft',  hue:35 },
  // Rare (Passive only)
  { id:'wpn_r1_thornbow',    name:'Thornback Longbow',  cls:0, sub:'longbow',   t:1, src:'drop',   hue:24,  p:{ cc:4 }, trait:'Passive: +4% Crit Chance' },
  { id:'wpn_r1_swiftxbow',   name:'Pinecone Crossbow',  cls:0, sub:'crossbow',  t:1, src:'market', hue:42,  p:{ pierce:10 }, trait:'Passive: Ignores 10% enemy DEF' },
  { id:'wpn_r1_galerang',    name:'Leafwing Boomerang', cls:0, sub:'boomerang', t:1, src:'craft',  hue:65,  p:{ agi:3, cd:8 }, trait:'Passive: +3 AGI · +8% Crit DMG' },
  { id:'wpn_r1_heirloom',    name:'Wanderer Recurve',   cls:0, sub:'shortbow',  t:1, src:'chest',  hue:90,  bypassLv:true, p:{ cc:3, agi:2 }, trait:'Heirloom (No Lv Req) · +3% Crit, +2 AGI' },
  // Epic (Active/Proc)
  { id:'wpn_r2_venombow',    name:'Waspfang Longbow',   cls:0, sub:'longbow',   t:2, src:'drop',   hue:110, p:{ cc:5 }, act:'poison', trait:'Active: Arrows inflict Briar Poison (2t) · +5% Crit' },
  { id:'wpn_r2_galebow',     name:'Duskwind Crossbow',  cls:0, sub:'crossbow',  t:2, src:'craft',  hue:195, p:{ cd:14 }, act:'pierce_crit', trait:'Active: Crits pierce 30% DEF · +14% Crit DMG' },
  { id:'wpn_r2_twinrang',    name:'Cyclone Boomerang',  cls:0, sub:'boomerang', t:2, src:'arena',  hue:220, p:{ agi:5 }, act:'return_hit', trait:'Active: Returns on miss · +5 AGI' },
  // Legendary (Strong Active)
  { id:'wpn_r3_sunbow',      name:'Sunspire Greatbow',  cls:0, sub:'longbow',   t:3, src:'boss',   hue:-25, p:{ cc:7, cd:22 }, act:'solar_mark', trait:'Active: Direct hits scorch & boost next crit +22%' },
  { id:'wpn_r3_stormxbow',   name:'Tempest Repeater',   cls:0, sub:'crossbow',  t:3, src:'craft',  hue:-40, p:{ agi:7, cc:6 }, act:'sp_on_crit', trait:'Active: Crits restore +14 SP & advance turn' },
  // Astral (Endgame Active)
  { id:'wpn_r4_starbow',     name:'Starfall Longbow',   cls:0, sub:'longbow',   t:4, src:'boss',   hue:54,  p:{ cc:10, cd:32 }, act:'astral_volley', trait:'Active: Crits trigger a piercing star-shard echo' },
  { id:'wpn_r4_comet',       name:'Comet-Tail Crescent',cls:0, sub:'boomerang', t:4, src:'craft',  hue:66,  p:{ agi:10, cc:8 }, act:'return_crit', trait:'Active: Returns on miss with guaranteed +35% Crit' },

  // --- MAGE (1) ---
  { id:'wpn_m0_dew_wand',    name:'Dewdrop Wand',       cls:1, sub:'wand',       t:0, src:'market', hue:0 },
  { id:'wpn_m0_glint_orb',   name:'Pebble Nova Orb',    cls:1, sub:'novaorb',    t:0, src:'market', hue:18 },
  { id:'wpn_m0_oak_rod',     name:'Mossy Runic Rod',    cls:1, sub:'runicrod',   t:0, src:'craft',  hue:34 },
  { id:'wpn_m1_rime_staff',  name:'Frostbell Staff',    cls:1, sub:'froststaff', t:1, src:'market', hue:185, p:{ sta:10 }, trait:'Passive: +10 Max SP' },
  { id:'wpn_m1_moth_wand',   name:'Dusk-Moth Wand',     cls:1, sub:'wand',       t:1, src:'drop',   hue:210, p:{ cc:4, sta:8 }, trait:'Passive: +4% Crit · +8 Max SP' },
  { id:'wpn_m1_star_orb',    name:'Amber Nova Orb',     cls:1, sub:'novaorb',    t:1, src:'craft',  hue:40,  p:{ pctAtk:5 }, trait:'Passive: +5% Total ATK' },
  { id:'wpn_m1_spark_rod',   name:'Firefly Focus Rod',  cls:1, sub:'runicrod',   t:1, src:'chest',  hue:52,  bypassLv:true, p:{ sta:12 }, trait:'Heirloom (No Lv Req) · +12 Max SP' },
  { id:'wpn_m2_glacier',     name:'Glacier Spire Staff',cls:1, sub:'froststaff', t:2, src:'craft',  hue:195, p:{ sta:15 }, act:'chill', trait:'Active: Hits delay enemy turn bar · +15 SP' },
  { id:'wpn_m2_grav_orb',    name:'Singularity Orb',    cls:1, sub:'novaorb',    t:2, src:'boss',   hue:255, p:{ pctAtk:7 }, act:'gravity', trait:'Active: Pulls foes inward on impact · +7% ATK' },
  { id:'wpn_m2_arc_wand',    name:'Aether-Spark Wand',  cls:1, sub:'wand',       t:2, src:'arena',  hue:220, p:{ cc:6, sta:12 }, act:'sp_on_crit', trait:'Active: Crits refund +12 SP' },
  { id:'wpn_m3_aurora',      name:'Aurora Frost-Scepter',cls:1,sub:'froststaff', t:3, src:'boss',   hue:175, p:{ sta:22, cd:18 }, act:'chill_nova', trait:'Active: Heavy Frost slow + splash damage' },
  { id:'wpn_m3_solaris',     name:'Solaris Nova Core',  cls:1, sub:'novaorb',    t:3, src:'craft',  hue:-22, p:{ pctAtk:10, cc:6 }, act:'burn_pull', trait:'Active: Gravity vortex + Scorch burn' },
  { id:'wpn_m4_chronos',     name:'Chrono-Weave Staff', cls:1, sub:'runicrod',   t:4, src:'boss',   hue:58,  p:{ sta:30, pctAtk:12 }, act:'cd_echo', trait:'Active: 25% chance on hit to trim cooldowns by 1t' },
  { id:'wpn_m4_celestia',    name:'Astral Supernova',   cls:1, sub:'novaorb',    t:4, src:'craft',  hue:72,  p:{ cd:28, cc:8 }, act:'astral_nova', trait:'Active: Gravity pull + piercing starlight detonation' },

  // --- GUARDIAN (2) ---
  { id:'wpn_g0_acorn_ham',   name:'Acorn Hammer',       cls:2, sub:'warhammer', t:0, src:'market', hue:0 },
  { id:'wpn_g0_berry_slg',   name:'Sprout Berry Sling', cls:2, sub:'sling',     t:0, src:'market', hue:15 },
  { id:'wpn_g0_bark_axe',    name:'Barksplitter Axe',   cls:2, sub:'battleaxe', t:0, src:'craft',  hue:28 },
  { id:'wpn_g1_shell_maul',  name:'Sowbug Shell Maul',  cls:2, sub:'maul',      t:1, src:'drop',   hue:38,  p:{ def:5, hp:20 }, trait:'Passive: +5 DEF · +20 HP' },
  { id:'wpn_g1_bramble_ham', name:'Bramble War Hammer', cls:2, sub:'warhammer', t:1, src:'market', hue:82,  p:{ hp:28 }, trait:'Passive: +28 Max HP' },
  { id:'wpn_g1_triple_slg',  name:'Tri-Acorn Sling',    cls:2, sub:'sling',     t:1, src:'craft',  hue:55,  p:{ def:4, cc:3 }, trait:'Passive: +4 DEF · +3% Crit' },
  { id:'wpn_g1_oath_axe',    name:'Oathkeeper Cleaver', cls:2, sub:'battleaxe', t:1, src:'chest',  hue:-15, bypassLv:true, p:{ def:5, hp:18 }, trait:'Heirloom (No Lv Req) · +5 DEF, +18 HP' },
  { id:'wpn_g2_quake_maul',  name:'Mossback Quake Maul',cls:2, sub:'maul',      t:2, src:'boss',   hue:105, p:{ def:8, hp:45 }, act:'wide_splash', trait:'Active: Heavy seismic splash + deep crater' },
  { id:'wpn_g2_thorn_slg',   name:'Briar-Volley Sling', cls:2, sub:'sling',     t:2, src:'craft',  hue:130, p:{ hp:36, cc:4 }, act:'triple_seed', trait:'Active: Launches 3 rapid seeds' },
  { id:'wpn_g2_iron_axe',    name:'Vanguard War-Axe',   cls:2, sub:'battleaxe', t:2, src:'arena',  hue:210, p:{ def:10, cd:12 }, act:'shield_hit', trait:'Active: Direct hits grant +14 Shield' },
  { id:'wpn_g3_titan_ham',   name:'Basalt Titan Hammer',cls:2, sub:'warhammer', t:3, src:'boss',   hue:-25, p:{ def:15, hp:80 }, act:'quake_shield', trait:'Active: Wide splash + grants +22 Shield on hit' },
  { id:'wpn_g3_sun_axe',     name:'Sunforged Halberd',  cls:2, sub:'battleaxe', t:3, src:'craft',  hue:-38, p:{ def:12, pctHp:8 }, act:'rage_surge', trait:'Active: Hits grant +10 extra Rage · +8% HP' },
  { id:'wpn_g4_worldbreak',  name:'Worldbreaker Maul',  cls:2, sub:'maul',      t:4, src:'boss',   hue:55,  p:{ def:22, hp:120 }, act:'astral_quake', trait:'Active: Massive shockwave + +30 Shield on hit' },
  { id:'wpn_g4_star_slg',    name:'Constellation Sling',cls:2, sub:'sling',     t:4, src:'craft',  hue:68,  p:{ def:16, cc:7 }, act:'triple_star', trait:'Active: 3 star-seeds that pierce 25% DEF' },

  // --- HEALER (3) --- (NO Arena lock! Equal access across Market, Craft, Drops, Bosses)
  { id:'wpn_h0_seed_rod',    name:'Sprout Seed Rod',    cls:3, sub:'seedrod',    t:0, src:'market', hue:0 },
  { id:'wpn_h0_dew_bell',    name:'Dewdrop Chime Bell', cls:3, sub:'chimebell',  t:0, src:'market', hue:20 },
  { id:'wpn_h0_herb_censer', name:'Clover Dew Censer',  cls:3, sub:'censer',     t:0, src:'craft',  hue:40 },
  { id:'wpn_h1_bloom_rod',   name:'Wildbloom Staff',    cls:3, sub:'bloomstaff', t:1, src:'market', hue:95,  p:{ pctHeal:10, sta:8 }, trait:'Passive: +10% Healing Power · +8 SP' },
  { id:'wpn_h1_amber_bell',  name:'Amber-Heart Bell',   cls:3, sub:'chimebell',  t:1, src:'drop',   hue:35,  p:{ hp:24, sta:10 }, trait:'Passive: +24 HP · +10 SP' },
  { id:'wpn_h1_pollen_cen',  name:'Glowpollen Censer',  cls:3, sub:'censer',     t:1, src:'craft',  hue:62,  p:{ pctHeal:12 }, trait:'Passive: +12% Healing Power' },
  { id:'wpn_h1_seed_heir',   name:'Grovekeeper Cane',   cls:3, sub:'seedrod',    t:1, src:'chest',  hue:120, bypassLv:true, p:{ hp:20, pctHeal:8 }, trait:'Heirloom (No Lv Req) · +8% Healing, +20 HP' },
  { id:'wpn_h2_vital_rod',   name:'Verdant Seed Rod',   cls:3, sub:'seedrod',    t:2, src:'craft',  hue:135, p:{ pctHeal:15, sta:14 }, act:'regen_cast', trait:'Active: Restores +8 HP when firing · +15% Healing' },
  { id:'wpn_h2_heart_bell',  name:'Crimson Heart Bell', cls:3, sub:'chimebell',  t:2, src:'drop',   hue:-35, p:{ hp:38, cc:4 }, act:'life_drain', trait:'Active: Drains 12% of damage dealt as HP' },
  { id:'wpn_h2_sanct_staff', name:'Sanctuary Bloom Staff',cls:3,sub:'bloomstaff', t:2, src:'arena',  hue:175, p:{ pctHeal:18, hp:30 }, act:'shield_cast', trait:'Active: Casting grants +12 Shield' },
  { id:'wpn_h3_worldtree',   name:'Worldtree Scepter',  cls:3, sub:'bloomstaff', t:3, src:'boss',   hue:95,  p:{ pctHeal:24, sta:20 }, act:'regen_cast', trait:'Active: Restores +14 HP on fire · +24% Healing' },
  { id:'wpn_h3_sun_heart',   name:'Sunheart Carillon',  cls:3, sub:'chimebell',  t:3, src:'craft',  hue:-18, p:{ hp:65, pctHeal:18 }, act:'life_drain', trait:'Active: Drains 15% of damage dealt as HP' },
  { id:'wpn_h4_eden_rod',    name:'Astral Eden Staff',  cls:3, sub:'bloomstaff', t:4, src:'boss',   hue:54,  p:{ pctHeal:32, sta:28 }, act:'eden_bloom', trait:'Active: Heals +18 HP & +12 Shield on fire' },
  { id:'wpn_h4_soul_bell',   name:'Celestial Heart Bell',cls:3,sub:'chimebell',  t:4, src:'craft',  hue:70,  p:{ hp:95, cc:7 }, act:'life_drain_plus', trait:'Active: Drains 18% of damage dealt + +8 SP' },

  // --- BOMBARDIER (4) ---
  { id:'wpn_b0_acorn_can',   name:'Acorn Hand Cannon',  cls:4, sub:'cannon',    t:0, src:'market', hue:0 },
  { id:'wpn_b0_sap_mort',    name:'Hollow Sap Mortar',  cls:4, sub:'mortar',    t:0, src:'market', hue:22 },
  { id:'wpn_b0_cog_lob',     name:'Brass Grenade Lobber',cls:4,sub:'grenade',   t:0, src:'craft',  hue:40 },
  { id:'wpn_b1_amber_can',   name:'Amber-Shell Cannon', cls:4, sub:'cannon',    t:1, src:'drop',   hue:34,  p:{ def:4, cd:10 }, trait:'Passive: +4 DEF · +10% Crit DMG' },
  { id:'wpn_b1_gear_lnch',   name:'Clockwork Launcher', cls:4, sub:'clockwork', t:1, src:'market', hue:58,  p:{ cc:5 }, trait:'Passive: +5% Crit Chance' },
  { id:'wpn_b1_iron_mort',   name:'Ironbark Mortar',    cls:4, sub:'mortar',    t:1, src:'craft',  hue:12,  p:{ pctAtk:6 }, trait:'Passive: +6% Total ATK' },
  { id:'wpn_b1_spark_lob',   name:'Tinkerer Bomb-Sling',cls:4, sub:'grenade',   t:1, src:'chest',  hue:-15, bypassLv:true, p:{ cd:12 }, trait:'Heirloom (No Lv Req) · +12% Crit DMG' },
  { id:'wpn_b2_crater_can',  name:'Brimstone Cannon',   cls:4, sub:'cannon',    t:2, src:'craft',  hue:-22, p:{ pctAtk:7 }, act:'deep_crater', trait:'Active: Blasts deep craters & scorches terrain' },
  { id:'wpn_b2_rico_gear',   name:'Ricochet Clockwork', cls:4, sub:'clockwork', t:2, src:'drop',   hue:195, p:{ cc:6, cd:14 }, act:'ricochet', trait:'Active: Shells ricochet on terrain bounce' },
  { id:'wpn_b2_siege_mort',  name:'Thunder-Keg Mortar', cls:4, sub:'mortar',    t:2, src:'arena',  hue:220, p:{ def:8, pctAtk:6 }, act:'wide_splash', trait:'Active: Expanded blast radius + +8 DEF' },
  { id:'wpn_b3_vulcan',      name:'Vulcan Siege Cannon',cls:4, sub:'cannon',    t:3, src:'boss',   hue:-32, p:{ pctAtk:11, cd:20 }, act:'napalm_hit', trait:'Active: Deep crater + applies Scorch Burn (2t)' },
  { id:'wpn_b3_chrono_cog',  name:'Grandmaster Clockwork',cls:4,sub:'clockwork',t:3, src:'craft',  hue:48,  p:{ cc:8, cd:22 }, act:'ricochet', trait:'Active: High-crit ricochet shells + +8% Crit' },
  { id:'wpn_b4_nova_can',    name:'Starburst Howitzer', cls:4, sub:'cannon',    t:4, src:'boss',   hue:56,  p:{ pctAtk:15, cd:28 }, act:'astral_blast', trait:'Active: Massive crater + Scorch + 25% DEF pierce' },
  { id:'wpn_b4_orbit_cog',   name:'Orrery Rail-Launcher',cls:4,sub:'clockwork', t:4, src:'craft',  hue:72,  p:{ cc:11, cd:26 }, act:'ricochet_crit', trait:'Active: Ricochet + crits restore +14 SP' },

  // --- NECROMANCER (5) ---
  { id:'wpn_n0_hex_staff',   name:'Splinter Hex Staff', cls:5, sub:'hexstaff',   t:0, src:'market', hue:0 },
  { id:'wpn_n0_vine_scythe', name:'Bramble Vine Scythe',cls:5, sub:'vinescythe', t:0, src:'market', hue:25 },
  { id:'wpn_n0_bone_wand',   name:'Chitin Bone Wand',   cls:5, sub:'bonewand',   t:0, src:'craft',  hue:45 },
  { id:'wpn_n1_spore_scy',   name:'Sporewick Scythe',   cls:5, sub:'vinescythe', t:1, src:'drop',   hue:110, p:{ pctAtk:5, cc:3 }, trait:'Passive: +5% ATK · +3% Crit' },
  { id:'wpn_n1_weaver_stf',  name:'Weaver Hex Staff',   cls:5, sub:'hexstaff',   t:1, src:'market', hue:265, p:{ pierce:12, sta:8 }, trait:'Passive: Ignores 12% DEF · +8 SP' },
  { id:'wpn_n1_soul_lant',   name:'Hollow Soul Lantern',cls:5, sub:'lantern',    t:1, src:'craft',  hue:285, p:{ pctMinion:12 }, trait:'Passive: +12% Minion HP & ATK' },
  { id:'wpn_n1_crypt_wand',  name:'Whispering Bone Wand',cls:5,sub:'bonewand',   t:1, src:'chest',  hue:245, bypassLv:true, p:{ cc:4, sta:8 }, trait:'Heirloom (No Lv Req) · +4% Crit, +8 SP' },
  { id:'wpn_n2_venom_scy',   name:'Plague-Vine Scythe', cls:5, sub:'vinescythe', t:2, src:'drop',   hue:125, p:{ pctAtk:6 }, act:'poison', trait:'Active: Strikes apply heavy Venom (2t)' },
  { id:'wpn_n2_void_staff',  name:'Voidpierce Staff',   cls:5, sub:'hexstaff',   t:2, src:'craft',  hue:260, p:{ cd:14, sta:12 }, act:'pierce_shield', trait:'Active: Piercing magic ignores Shields & 25% DEF' },
  { id:'wpn_n2_wraith_lan',  name:'Wraithfire Lantern', cls:5, sub:'lantern',    t:2, src:'arena',  hue:295, p:{ pctMinion:18 }, act:'wither_hit', trait:'Active: Applies Wither (−25% enemy DEF/healing)' },
  { id:'wpn_n3_reaper',      name:'Grimhollow Scythe',  cls:5, sub:'vinescythe', t:3, src:'boss',   hue:280, p:{ pctAtk:10, cc:7 }, act:'poison_wither', trait:'Active: Inflicts Venom + Wither on direct hits' },
  { id:'wpn_n3_lich_stf',    name:'Dominion Bone Staff',cls:5, sub:'hexstaff',   t:3, src:'craft',  hue:240, p:{ pctMinion:24, sta:20 }, act:'pierce_shield', trait:'Active: Shield-piercing hex + +24% Minion power' },
  { id:'wpn_n4_eclipse',     name:'Eclipse Soul-Reaper',cls:5, sub:'vinescythe', t:4, src:'boss',   hue:290, p:{ pctAtk:14, cd:26 }, act:'eclipse_drain', trait:'Active: Wither + Venom + drains 14% dmg as HP' },
  { id:'wpn_n4_astral_lan',  name:'Astral Necro-Censer',cls:5, sub:'lantern',    t:4, src:'craft',  hue:62,  p:{ pctMinion:35, sta:26 }, act:'soul_echo', trait:'Active: +35% Minion power · kills grant +18 SP' }
];

for (const w of WEAPON_ROSTER) {
  registerItem({
    id: w.id,
    name: w.name,
    slot: 0,
    subType: w.sub,
    tier: w.t,
    bypassLv: !!w.bypassLv,
    classes: [w.cls],
    passive: w.p || null,
    active: w.act || null,
    traitText: w.trait || '',
    source: w.src || 'market',
    spriteKey: `wpn_${w.sub}`,
    hue: w.hue
  });
}

// ============================================================================
// 2. OFF-HAND SLOT (Slot 1): SHIELDS, QUIVERS, TOTEMS & 9 SUMMONER RELICS
// ============================================================================

// --- SHIELDS (Guardian & Bombardier: [2, 4]) ---
const SHIELD_ROSTER = [
  { id:'shd_t0_bark',    name:'Barkwood Buckler',   t:0, src:'market', hue:0 },
  { id:'shd_t0_acorn',   name:'Acorn-Cap Shield',   t:0, src:'craft',  hue:24 },
  { id:'shd_t1_sowbug',  name:'Sowbug Shell Shield',t:1, src:'drop',   hue:40,  p:{ def:5, hp:20 }, trait:'Passive: +5 DEF · +20 HP' },
  { id:'shd_t1_blast',   name:'Blast-Guard Targe',  t:1, src:'market', hue:18,  p:{ dr:6 }, trait:'Passive: −6% incoming damage' },
  { id:'shd_t2_bramble', name:'Briar-Spike Bulwark',t:2, src:'craft',  hue:115, p:{ def:8, hp:35 }, act:'thorns', trait:'Active: Reflects 15% of melee/hit damage' },
  { id:'shd_t2_moss',    name:'Mossback Greatshield',t:2,src:'boss',   hue:95,  p:{ def:12, dr:8 }, act:'battle_shield', trait:'Active: Start battle with +28 Shield' },
  { id:'shd_t3_titan',   name:'Basalt Aegis',       t:3, src:'boss',   hue:-25, p:{ def:16, dr:10 }, act:'battle_shield_lg', trait:'Active: Start battle with +48 Shield · −10% dmg taken' },
  { id:'shd_t3_forge',   name:'Sunforged Bastion',  t:3, src:'craft',  hue:-38, p:{ def:14, hp:70 }, act:'thorns_rage', trait:'Active: Reflects 20% dmg + +6 Rage when hit' },
  { id:'shd_t4_astral',  name:'Starwall Bulwark',   t:4, src:'boss',   hue:55,  p:{ def:24, dr:14 }, act:'astral_aegis', trait:'Active: Start battle with +75 Shield · −14% dmg taken' },
  { id:'shd_t4_comet',   name:'Celestial Rampart',  t:4, src:'craft',  hue:70,  p:{ def:20, hp:110 }, act:'thorns_lg', trait:'Active: Reflects 25% dmg & +20 Shield on crit' }
];
for (const s of SHIELD_ROSTER) {
  registerItem({ id:s.id, name:s.name, slot:1, subType:'shield', tier:s.t, classes:CLS_HEAVY, passive:s.p, active:s.act, traitText:s.trait||'', source:s.src, spriteKey:'off_shield', hue:s.hue, iconIdx:12 });
}

// --- QUIVERS (Ranger: [0]) ---
const QUIVER_ROSTER = [
  { id:'quv_t0_leaf',    name:'Leaf-Stitched Quiver', t:0, src:'market', hue:0 },
  { id:'quv_t0_reed',    name:'Hollow Reed Quiver',   t:0, src:'craft',  hue:22 },
  { id:'quv_t1_bodkin',  name:'Bodkin Thorn Quiver',  t:1, src:'market', hue:42,  p:{ pierce:10, cc:3 }, trait:'Passive: Ignores 10% DEF · +3% Crit' },
  { id:'quv_t1_wind',    name:'Windfeather Quiver',   t:1, src:'drop',   hue:175, p:{ agi:4, sta:8 }, trait:'Passive: +4 AGI · +8 Max SP' },
  { id:'quv_t2_venom',   name:'Wasp-Venom Quiver',    t:2, src:'drop',   hue:118, p:{ cc:5, cd:12 }, act:'poison_quiver', trait:'Active: Crits apply Briar Poison (2t)' },
  { id:'quv_t2_hawk',    name:'Hawkeye Long-Quiver',  t:2, src:'craft',  hue:195, p:{ agi:5, cd:16 }, act:'long_range', trait:'Active: +12% damage on shots > 450px' },
  { id:'quv_t3_gale',    name:'Tempest Volley Quiver',t:3, src:'boss',   hue:-25, p:{ agi:8, cc:7 }, act:'sp_on_crit', trait:'Active: Crits restore +12 SP · +7% Crit' },
  { id:'quv_t3_solar',   name:'Sunfeather Quiver',    t:3, src:'craft',  hue:-40, p:{ cd:24, pierce:15 }, act:'solar_quiver', trait:'Active: Ignores 15% DEF · +24% Crit DMG' },
  { id:'quv_t4_star',    name:'Starlight Quiver',     t:4, src:'boss',   hue:56,  p:{ agi:12, cc:10, cd:28 }, act:'astral_quiver', trait:'Active: Crits pierce 30% DEF & restore +14 SP' },
  { id:'quv_t4_eclipse', name:'Comet-Fletch Quiver',  t:4, src:'craft',  hue:72,  p:{ agi:10, cd:34 }, act:'long_range_lg', trait:'Active: +20% damage on long-range shots' }
];
for (const q of QUIVER_ROSTER) {
  registerItem({ id:q.id, name:q.name, slot:1, subType:'quiver', tier:q.t, classes:CLS_LIGHT, passive:q.p, active:q.act, traitText:q.trait||'', source:q.src, spriteKey:'off_quiver', hue:q.hue, iconIdx:12 });
}

// --- TOTEMS (Mage / Healer / Necromancer: [1, 3, 5]) ---
const TOTEM_ROSTER = [
  // Common (No traits)
  { id:'tot_t0_pebble',  name:'Carved Pebble Totem',   t:0, src:'market', hue:0 },
  { id:'tot_t0_twig',    name:'Twisted Root Totem',    t:0, src:'craft',  hue:25 },
  // Rare (Passive / % stat buffs)
  { id:'tot_t1_atk',     name:'Ember-Rune Totem',      t:1, src:'market', hue:32,  p:{ pctAtk:7 }, trait:'Passive: +7% Total ATK' },
  { id:'tot_t1_sp',      name:'Dew-Well Totem',        t:1, src:'market', hue:185, p:{ pctSp:12 }, trait:'Passive: +12% Max SP' },
  { id:'tot_t1_heal',    name:'Clover-Bloom Totem',    t:1, src:'craft',  hue:105, p:{ pctHeal:14, hp:18 }, trait:'Passive: +14% Healing Power · +18 HP' },
  { id:'tot_t1_minion',  name:'Hollow-Brood Totem',    t:1, src:'drop',   hue:275, p:{ pctMinion:16 }, trait:'Passive: +16% Minion HP & ATK' },
  // Epic (Active/Proc + % buffs)
  { id:'tot_t2_tempo',   name:'Hourglass Echo Totem',  t:2, src:'craft',  hue:205, p:{ pctSp:15 }, act:'turn_sp', trait:'Active: +5 bonus SP regen each turn · +15% Max SP' },
  { id:'tot_t2_ward',    name:'Moon-Ward Totem',       t:2, src:'drop',   hue:235, p:{ pctHp:8 }, act:'battle_shield', trait:'Active: Start battle with +26 Shield · +8% HP' },
  { id:'tot_t2_venom',   name:'Bramble-Hex Totem',     t:2, src:'boss',   hue:125, p:{ pctAtk:9 }, act:'wither_hit', trait:'Active: Attacks apply Wither (−25% enemy DEF)' },
  // Legendary (High % buffs + strong actives)
  { id:'tot_t3_solar',   name:'Solar Conduit Totem',   t:3, src:'boss',   hue:-25, p:{ pctAtk:13, cd:18 }, act:'rage_cast', trait:'Active: Skills grant +5 extra Rage · +13% ATK' },
  { id:'tot_t3_world',   name:'Worldroot Idol',        t:3, src:'craft',  hue:95,  p:{ pctHeal:22, pctHp:10 }, act:'turn_shield', trait:'Active: Grants +12 Shield at start of each turn' },
  { id:'tot_t3_sovereign',name:'Crypt-Lord Totem',     t:3, src:'arena',  hue:280, p:{ pctMinion:28, pctAtk:8 }, act:'minion_fury', trait:'Active: +28% Minion power & +8% ATK' },
  // Astral (Endgame % buffs + mythic actives)
  { id:'tot_t4_chrono',  name:'Astral Chrono-Totem',   t:4, src:'boss',   hue:56,  p:{ pctSp:22, pctAtk:14 }, act:'cd_echo', trait:'Active: 25% chance each turn to trim cooldowns −1t' },
  { id:'tot_t4_aether',  name:'Celestial Aether Idol', t:4, src:'craft',  hue:72,  p:{ pctAtk:18, cd:26 }, act:'turn_sp_lg', trait:'Active: +10 bonus SP regen/turn · +18% ATK' },
  { id:'tot_t4_nexus',   name:'Star-Brood Nexus',      t:4, src:'chest',  hue:295, p:{ pctMinion:40, pctHp:12 }, act:'astral_nexus', trait:'Active: +40% Minion power + +40 start Shield' }
];
for (const tm of TOTEM_ROSTER) {
  registerItem({ id:tm.id, name:tm.name, slot:1, subType:'totem', tier:tm.t, classes:CLS_MAGES, passive:tm.p, active:tm.act, traitText:tm.trait||'', source:tm.src, spriteKey:'off_totem', hue:tm.hue, iconIdx:12 });
}

// --- UNIVERSAL SUMMONER RELICS (Slot 1 · ANY CLASS! 1 Rare, 4 Epic, 2 Legendary, 2 Astral) ---
const SUMMONER_RELIC_LIST = [
  // 1 Rare
  {
    id:'sum_r1_sproutling', name:'Sproutling Bell', tier:1, src:'drop', hue:100,
    summonId:'relic_sproutling',
    minion:{ name:'Bramble Sproutling', hpMult:0.55, atkMult:0.55, col:'#8cf072', accent:'#d8ff9e', style:'sprout',
      skills:[{ name:'Thorn Seed', type:'shot', mult:0.75 }] },
    trait:'Summons Bramble Sproutling (ranged thorn-seed volley)'
  },
  // 4 Epic
  {
    id:'sum_e2_emberfly', name:'Emberfly Lantern', tier:2, src:'craft', hue:18,
    summonId:'relic_emberfly',
    minion:{ name:'Cinder Firefly', hpMult:0.65, atkMult:0.68, col:'#ff9a3c', accent:'#ffe37d', style:'fly',
      skills:[{ name:'Scorch Bolt', type:'burn_shot', mult:0.85 }] },
    trait:'Summons Cinder Firefly (scorch bolt + burn DoT)'
  },
  {
    id:'sum_e2_dewwisp', name:'Dewdrop Vial', tier:2, src:'market', hue:185,
    summonId:'relic_dewwisp',
    minion:{ name:'Dew Wisp', hpMult:0.65, atkMult:0.62, col:'#6ceeff', accent:'#c8fbff', style:'wisp',
      skills:[{ name:'Dew Mend', type:'heal_shield', healPct:0.08, shield:14 }] },
    trait:'Summons Dew Wisp (restores 8% HP + +14 Shield each turn)'
  },
  {
    id:'sum_e2_pebble', name:'Ironback Whistle', tier:2, src:'boss', hue:42,
    summonId:'relic_pebble',
    minion:{ name:'Pebble Beetle', hpMult:0.85, atkMult:0.65, col:'#d4a86a', accent:'#ffe2a8', style:'beetle',
      skills:[{ name:'Shell Bash', type:'charge_shield', mult:0.82, shield:16 }] },
    trait:'Summons Pebble Beetle (strikes foe & grants +16 Shield)'
  },
  {
    id:'sum_e2_sporemite', name:'Gloomspindle Charm', tier:2, src:'drop', hue:270,
    summonId:'relic_sporemite',
    minion:{ name:'Spore Mite', hpMult:0.68, atkMult:0.70, col:'#b97dff', accent:'#8eff99', style:'mite',
      skills:[{ name:'Venom Glob', type:'poison_shot', mult:0.80 }] },
    trait:'Summons Spore Mite (venom glob + applies Poison)'
  },
  // 2 Legendary (Higher value + 2 distinctive skills!)
  {
    id:'sum_l3_sunstag', name:'Suncrest Horn', tier:3, src:'boss', hue:-22,
    summonId:'relic_sunstag',
    minion:{ name:'Solar Stag-Beetle', hpMult:1.05, atkMult:0.92, col:'#ffb43b', accent:'#fff29c', style:'stag',
      skills:[
        { name:'Sun-Horn Gore', type:'pierce_shot', mult:1.15 },
        { name:'Golden Aegis',  type:'shield_rage', shield:32, rage:14 }
      ] },
    trait:'Summons Solar Stag-Beetle (2 Skills: Sun-Horn Gore · Golden Aegis)'
  },
  {
    id:'sum_l3_frostmoth', name:'Frostwing Sigil', tier:3, src:'craft', hue:195,
    summonId:'relic_frostmoth',
    minion:{ name:'Glacier Moth', hpMult:0.95, atkMult:0.90, col:'#7ce4ff', accent:'#e4faff', style:'moth',
      skills:[
        { name:'Rime Barrage',  type:'frost_shot', mult:1.08 },
        { name:'Chilling Veil', type:'heal_slow', healPct:0.10, delay:35 }
      ] },
    trait:'Summons Glacier Moth (2 Skills: Rime Barrage · Chilling Veil)'
  },
  // 2 Astral (Endgame value + 2 mythic skills!)
  {
    id:'sum_a4_starweaver', name:'Starweaver Astrolabe', tier:4, src:'boss', hue:56,
    summonId:'relic_starweaver',
    minion:{ name:'Astral Weaver', hpMult:1.30, atkMult:1.15, col:'#ffe066', accent:'#9af7ff', style:'astral',
      skills:[
        { name:'Starfall Thread', type:'crit_pierce', mult:1.35 },
        { name:'Cosmic Mend',     type:'heal_sp_cd', healPct:0.12, sp:16 }
      ] },
    trait:'Summons Astral Weaver (2 Skills: Starfall Thread · Cosmic Mend)'
  },
  {
    id:'sum_a4_hollowking', name:'Voidcrown Reliquary', tier:4, src:'chest', hue:290,
    summonId:'relic_hollowking',
    minion:{ name:'Hollow Sovereign', hpMult:1.35, atkMult:1.22, col:'#d17aff', accent:'#ff8ce6', style:'sovereign',
      skills:[
        { name:'Eclipse Cleave', type:'aoe_wither', mult:1.25 },
        { name:'Soul Siphon',    type:'drain_rage', mult:1.05, drainPct:0.45, rage:18 }
      ] },
    trait:'Summons Hollow Sovereign (2 Skills: Eclipse Cleave · Soul Siphon)'
  }
];

for (const sr of SUMMONER_RELIC_LIST) {
  SUMMONER_RELICS[sr.summonId] = sr.minion;
  registerItem({
    id: sr.id,
    name: sr.name,
    slot: 1,
    subType: 'summoner',
    tier: sr.tier,
    classes: null, // ANY CLASS can equip!
    summonId: sr.summonId,
    passive: { hp: 10 + sr.tier * 14, sta: 4 + sr.tier * 4 },
    active: sr.tier >= 2 ? 'summon_companion' : null,
    traitText: sr.trait,
    source: sr.src,
    spriteKey: `off_${sr.summonId}`,
    hue: sr.hue,
    iconIdx: 12
  });
}

// ============================================================================
// 3. FOUR-PIECE ARMOR SETS (Helmet + Outfit + Gloves + Shoes)
// Robes = Mages [1,3,5] · Light = Ranger [0] · Heavy = Guardian/Bombardier [2,4]
// ============================================================================
const ARMOR_SETS = [
  // --- COMMON (2 per armor family) ---
  { id:'set_c_fern_light',  name:'Fernweave',    tier:0, armorType:'light', classes:CLS_LIGHT,    helmName:'Hood',   bodyName:'Tunic',   src:'market', hue:0,   sharedTrim:true,
    bonus2:{ agi:2, cc:2 }, bonus4:{ atk:4, hp:20, cc:3 }, desc2:'+2 AGI · +2% Crit', desc4:'+4 ATK · +20 HP · +3% Crit' },
  { id:'set_c_briar_light', name:'Briarscout',   tier:0, armorType:'light', classes:CLS_LIGHT,    helmName:'Cap',    bodyName:'Jerkin',  src:'craft',  hue:22,  sharedTrim:true,
    bonus2:{ atk:3, agi:1 }, bonus4:{ atk:5, cd:10 }, desc2:'+3 ATK · +1 AGI', desc4:'+5 ATK · +10% Crit DMG' },
  { id:'set_c_bark_heavy',  name:'Barkplate',    tier:0, armorType:'heavy', classes:CLS_HEAVY,    helmName:'Helm',   bodyName:'Cuirass', src:'market', hue:12,  sharedTrim:true,
    bonus2:{ def:3, hp:18 }, bonus4:{ def:6, hp:32 }, desc2:'+3 DEF · +18 HP', desc4:'+6 DEF · +32 HP' },
  { id:'set_c_acorn_heavy', name:'Acornguard',   tier:0, armorType:'heavy', classes:CLS_HEAVY,    helmName:'Greathelm',bodyName:'Plate', src:'craft',  hue:34,  sharedTrim:true,
    bonus2:{ def:4 }, bonus4:{ def:5, atk:4, hp:24 }, desc2:'+4 DEF', desc4:'+5 DEF · +4 ATK · +24 HP' },
  { id:'set_c_moss_robe',   name:'Moss-Thread',  tier:0, armorType:'robe',  classes:CLS_MAGES,    helmName:'Cowl',   bodyName:'Robe',    src:'market', hue:185, sharedTrim:true,
    bonus2:{ sta:8, hp:12 }, bonus4:{ atk:4, sta:14 }, desc2:'+8 SP · +12 HP', desc4:'+4 ATK · +14 SP' },
  { id:'set_c_dew_robe',    name:'Dewsilk',      tier:0, armorType:'robe',  classes:CLS_MAGES,    helmName:'Circlet',bodyName:'Vestment',src:'craft',  hue:210, sharedTrim:true,
    bonus2:{ sta:6, atk:2 }, bonus4:{ atk:5, hp:20, sta:10 }, desc2:'+6 SP · +2 ATK', desc4:'+5 ATK · +20 HP · +10 SP' },

  // --- RARE (2 per armor family) ---
  { id:'set_r_wasp_light',  name:'Thornwing',    tier:1, armorType:'light', classes:CLS_LIGHT,    helmName:'Mask-Hood',bodyName:'Brigandine',src:'drop', hue:72,  sharedTrim:true,
    bonus2:{ agi:3, cc:3 }, bonus4:{ atk:8, cc:5, cd:14 }, desc2:'+3 AGI · +3% Crit', desc4:'+8 ATK · +5% Crit · +14% Crit DMG' },
  { id:'set_r_wind_light',  name:'Gale-Strider', tier:1, armorType:'light', classes:CLS_LIGHT,    helmName:'Cowl',   bodyName:'Coat',    src:'market', hue:165, sharedTrim:true,
    bonus2:{ agi:4, sta:8 }, bonus4:{ agi:5, atk:7, cc:4 }, desc2:'+4 AGI · +8 SP', desc4:'+5 AGI · +7 ATK · +4% Crit' },
  { id:'set_r_sow_heavy',   name:'Ironcurl',     tier:1, armorType:'heavy', classes:CLS_HEAVY,    helmName:'Visor',  bodyName:'Shellplate',src:'drop', hue:38,  sharedTrim:true,
    bonus2:{ def:6, hp:30 }, bonus4:{ def:10, hp:55, dr:5 }, desc2:'+6 DEF · +30 HP', desc4:'+10 DEF · +55 HP · −5% Dmg Taken' },
  { id:'set_r_amber_heavy', name:'Amber-Forge',  tier:1, armorType:'heavy', classes:CLS_HEAVY,    helmName:'Helm',   bodyName:'Hauberk', src:'craft',  hue:20,  sharedTrim:true,
    bonus2:{ def:5, atk:5 }, bonus4:{ def:8, atk:10, hp:40 }, desc2:'+5 DEF · +5 ATK', desc4:'+8 DEF · +10 ATK · +40 HP' },
  { id:'set_r_moth_robe',   name:'Moon-Moth',    tier:1, armorType:'robe',  classes:CLS_MAGES,    helmName:'Diadem', bodyName:'Robe',    src:'drop',   hue:240, sharedTrim:true,
    bonus2:{ sta:12, cc:3 }, bonus4:{ atk:8, sta:18, pctSp:8 }, desc2:'+12 SP · +3% Crit', desc4:'+8 ATK · +18 SP · +8% Max SP' },
  { id:'set_r_spore_robe',  name:'Spore-Weaver', tier:1, armorType:'robe',  classes:CLS_MAGES,    helmName:'Crown',  bodyName:'Shroud',  src:'craft',  hue:285, sharedTrim:true,
    bonus2:{ hp:25, sta:10 }, bonus4:{ atk:9, hp:40, pctHeal:10 }, desc2:'+25 HP · +10 SP', desc4:'+9 ATK · +40 HP · +10% Healing' },

  // --- EPIC (6 Class-Specific Sets!) ---
  { id:'set_e_sharpshot',   name:'Hawk-Eye',     tier:2, armorType:'light', classes:[0],          helmName:'Hood',   bodyName:'Leather', src:'craft',  hue:115,
    bonus2:{ cc:5, cd:12 }, bonus4:{ atk:14, agi:6, cc:7, cd:22 }, desc2:'+5% Crit · +12% Crit DMG', desc4:'+14 ATK · +6 AGI · +7% Crit · +22% Crit DMG' },
  { id:'set_e_frostweave',  name:'Frostweaver',  tier:2, armorType:'robe',  classes:[1],          helmName:'Circlet',bodyName:'Robe',    src:'craft',  hue:195,
    bonus2:{ sta:16, pctAtk:5 }, bonus4:{ atk:15, sta:24, pctAtk:9 }, desc2:'+16 SP · +5% ATK', desc4:'+15 ATK · +24 SP · +9% ATK' },
  { id:'set_e_mossguard',   name:'Mossback',     tier:2, armorType:'heavy', classes:[2],          helmName:'Greathelm',bodyName:'Carapace',src:'boss', hue:95,
    bonus2:{ def:10, hp:55 }, bonus4:{ def:16, hp:95, dr:8 }, desc2:'+10 DEF · +55 HP', desc4:'+16 DEF · +95 HP · −8% Dmg Taken' },
  { id:'set_e_verdant',     name:'Grove-Blessed',tier:2, armorType:'robe',  classes:[3],          helmName:'Crown',  bodyName:'Raiment', src:'craft',  hue:145,
    bonus2:{ pctHeal:14, hp:40 }, bonus4:{ pctHeal:24, sta:22, hp:70 }, desc2:'+14% Healing · +40 HP', desc4:'+24% Healing · +22 SP · +70 HP' },
  { id:'set_e_pyro',        name:'Brimstone',    tier:2, armorType:'heavy', classes:[4],          helmName:'Goggles',bodyName:'Blastplate',src:'drop', hue:-20,
    bonus2:{ atk:10, def:6 }, bonus4:{ atk:18, def:10, cd:20 }, desc2:'+10 ATK · +6 DEF', desc4:'+18 ATK · +10 DEF · +20% Crit DMG' },
  { id:'set_e_hollow',      name:'Hollow-Weaver',tier:2, armorType:'robe',  classes:[5],          helmName:'Cowl',   bodyName:'Shroud',  src:'boss',   hue:275,
    bonus2:{ pctMinion:16, sta:12 }, bonus4:{ pctMinion:28, atk:14, hp:55 }, desc2:'+16% Minion Power · +12 SP', desc4:'+28% Minion Power · +14 ATK · +55 HP' },

  // --- LEGENDARY (3 Iconic Sets) ---
  { id:'set_l_sunstrider',  name:'Sunstrider',   tier:3, armorType:'light', classes:CLS_LIGHT,    helmName:'Crest-Hood',bodyName:'Mantle', src:'boss',  hue:-28,
    bonus2:{ agi:7, cc:6 }, bonus4:{ atk:24, agi:10, cc:9, cd:32 }, desc2:'+7 AGI · +6% Crit', desc4:'+24 ATK · +10 AGI · +9% Crit · +32% Crit DMG' },
  { id:'set_l_basalt',      name:'Basalt King',  tier:3, armorType:'heavy', classes:CLS_HEAVY,    helmName:'Crown-Helm',bodyName:'Plate',  src:'boss',  hue:-38,
    bonus2:{ def:15, hp:90 }, bonus4:{ def:24, hp:150, dr:12 }, desc2:'+15 DEF · +90 HP', desc4:'+24 DEF · +150 HP · −12% Dmg Taken' },
  { id:'set_l_dawnfire',    name:'Dawnfire',     tier:3, armorType:'robe',  classes:CLS_MAGES,    helmName:'Halo',   bodyName:'Vestment',src:'craft', hue:-15,
    bonus2:{ pctAtk:9, sta:22 }, bonus4:{ pctAtk:15, sta:35, cd:24 }, desc2:'+9% ATK · +22 SP', desc4:'+15% ATK · +35 SP · +24% Crit DMG' },

  // --- ASTRAL (3 Endgame Sets) ---
  { id:'set_a_starwind',    name:'Starwind',     tier:4, armorType:'light', classes:CLS_LIGHT,    helmName:'Visor',  bodyName:'Aegis-Coat',src:'boss',hue:55,
    bonus2:{ agi:10, cc:8 }, bonus4:{ atk:36, agi:14, cc:12, cd:45 }, desc2:'+10 AGI · +8% Crit', desc4:'+36 ATK · +14 AGI · +12% Crit · +45% Crit DMG' },
  { id:'set_a_celestial',   name:'Celestial',    tier:4, armorType:'heavy', classes:CLS_HEAVY,    helmName:'Helm',   bodyName:'Juggernaut',src:'boss',hue:68,
    bonus2:{ def:22, hp:130 }, bonus4:{ def:35, hp:220, dr:16 }, desc2:'+22 DEF · +130 HP', desc4:'+35 DEF · +220 HP · −16% Dmg Taken' },
  { id:'set_a_astralweave', name:'Astral-Weave', tier:4, armorType:'robe',  classes:CLS_MAGES,    helmName:'Diadem', bodyName:'Robe',    src:'craft', hue:60,
    bonus2:{ pctAtk:12, pctSp:15 }, bonus4:{ pctAtk:22, pctSp:25, cd:35 }, desc2:'+12% ATK · +15% SP', desc4:'+22% ATK · +25% SP · +35% Crit DMG' }
];

for (const as of ARMOR_SETS) registerArmorSet(as);

// ============================================================================
// 4. SHARED MASKS (Slot 3)
// ============================================================================
const MASK_ROSTER = [
  { id:'msk_t0_leaf',   name:'Fern-Leaf Mask',    t:0, src:'market', hue:0 },
  { id:'msk_t0_bark',   name:'Carved Bark Mask',  t:0, src:'craft',  hue:22 },
  { id:'msk_t1_wasp',   name:'Wasp-Eye Visor',    t:1, src:'drop',   hue:55,  p:{ cc:4 }, trait:'Passive: +4% Crit Chance' },
  { id:'msk_t1_moth',   name:'Dusk-Moth Mask',    t:1, src:'market', hue:230, p:{ sta:10, cc:2 }, trait:'Passive: +10 SP · +2% Crit' },
  { id:'msk_t2_hawk',   name:'Hawkeye Goggles',   t:2, src:'craft',  hue:185, p:{ cc:6, cd:14 }, trait:'Active: +6% Crit · +14% Crit DMG' },
  { id:'msk_t2_weaver', name:'Weaver-Silk Veil',  t:2, src:'boss',   hue:275, p:{ pctAtk:6, sta:12 }, trait:'Active: +6% ATK · +12 SP' },
  { id:'msk_t3_solar',  name:'Sun-Gaze Visor',    t:3, src:'boss',   hue:-24, p:{ cc:8, cd:22 }, trait:'Active: +8% Crit · +22% Crit DMG' },
  { id:'msk_t3_void',   name:'Hollow-Mask',       t:3, src:'arena',  hue:290, p:{ pctAtk:9, cc:6 }, trait:'Active: +9% ATK · +6% Crit' },
  { id:'msk_t4_astral', name:'Star-Seer Mask',    t:4, src:'boss',   hue:56,  p:{ cc:11, cd:32 }, trait:'Active: +11% Crit · +32% Crit DMG' },
  { id:'msk_t4_eclipse',name:'Eclipse Visage',    t:4, src:'chest',  hue:72,  p:{ pctAtk:12, cd:28 }, trait:'Active: +12% ATK · +28% Crit DMG' }
];
for (const m of MASK_ROSTER) {
  registerItem({ id:m.id, name:m.name, slot:3, subType:'mask', tier:m.t, classes:null, passive:m.p, traitText:m.trait||'', source:m.src, spriteKey:'mask_base', hue:m.hue, iconIdx:14 });
}

// ============================================================================
// 5. REBIRTH BACK SLOT (Slot 7): WINGS (Mages) & CLOAKS (Warriors) · Requires S.reb >= 1
// ============================================================================
const BACK_ROSTER = [
  // Wings — Mage / Healer / Necromancer (Rebirth)
  { id:'wng_t1_dew',    name:'Dewdrop Wings',     sub:'wings', cls:CLS_MAGES,    t:1, src:'craft', hue:180, p:{ sta:14, agi:3 }, trait:'Rebirth (Mages) · +14 SP, +3 AGI' },
  { id:'wng_t2_moth',   name:'Luna-Moth Wings',   sub:'wings', cls:CLS_MAGES,    t:2, src:'drop',  hue:245, p:{ sta:22, pctSp:10 }, trait:'Rebirth (Mages) · +22 SP, +10% Max SP' },
  { id:'wng_t3_aurora', name:'Aurora Seraph Wings',sub:'wings',cls:CLS_MAGES,    t:3, src:'boss',  hue:195, p:{ pctAtk:10, sta:30 }, trait:'Rebirth (Mages) · +10% ATK, +30 SP' },
  { id:'wng_t4_astral', name:'Astral Prism Wings',sub:'wings', cls:CLS_MAGES,    t:4, src:'boss',  hue:56,  p:{ pctAtk:15, pctSp:18, agi:8 }, trait:'Rebirth (Mages) · +15% ATK, +18% SP, +8 AGI' },
  // Cloaks — Ranger / Guardian / Bombardier (Rebirth)
  { id:'clk_t1_fern',   name:'Briar-Stalker Cloak',sub:'cloak',cls:CLS_WARRIORS, t:1, src:'craft', hue:95,  p:{ agi:4, def:5 }, trait:'Rebirth (Warriors) · +4 AGI, +5 DEF' },
  { id:'clk_t2_gale',   name:'Duskwind Cape',     sub:'cloak', cls:CLS_WARRIORS, t:2, src:'drop',  hue:195, p:{ agi:6, cc:5, def:7 }, trait:'Rebirth (Warriors) · +6 AGI, +5% Crit, +7 DEF' },
  { id:'clk_t3_solar',  name:'Sunforged War-Cloak',sub:'cloak',cls:CLS_WARRIORS, t:3, src:'boss',  hue:-25, p:{ def:14, hp:75, cd:18 }, trait:'Rebirth (Warriors) · +14 DEF, +75 HP, +18% Crit DMG' },
  { id:'clk_t4_star',   name:'Starfall Mantle',   sub:'cloak', cls:CLS_WARRIORS, t:4, src:'boss',  hue:58,  p:{ agi:10, def:20, cc:8, cd:25 }, trait:'Rebirth (Warriors) · +10 AGI, +20 DEF, +8% Crit' }
];
for (const b of BACK_ROSTER) {
  registerItem({ id:b.id, name:b.name, slot:7, subType:b.sub, tier:b.t, reqReb:1, classes:b.cls, passive:b.p, traitText:b.trait, source:b.src, spriteKey:`back_${b.sub}`, hue:b.hue, iconIdx:18 });
}

// ============================================================================
// 6. SHARED JEWELRY (Slot 8=Necklace, Slot 9=Ring [fits Ring I & II], Slot 11=Bracelet)
// ============================================================================
const JEWELRY_ROSTER = [
  // Necklaces (slot 8)
  { id:'nck_t0_amber',  name:'Amber Bead Pendant',  slot:8,  t:0, src:'market', hue:0 },
  { id:'nck_t1_dew',    name:'Dew-Drop Amulet',     slot:8,  t:1, src:'market', hue:180, p:{ hp:24, sta:8 }, trait:'Passive: +24 HP · +8 SP' },
  { id:'nck_t2_thorn',  name:'Briar-Heart Collar',  slot:8,  t:2, src:'drop',   hue:110, p:{ hp:45, atk:8 }, trait:'Active: +45 HP · +8 ATK' },
  { id:'nck_t3_sun',    name:'Solstice Medallion',  slot:8,  t:3, src:'boss',   hue:-25, p:{ pctHp:10, sta:18 }, trait:'Active: +10% Max HP · +18 SP' },
  { id:'nck_t4_astral', name:'Star-Core Pendant',   slot:8,  t:4, src:'boss',   hue:56,  p:{ pctHp:14, pctAtk:10 }, trait:'Active: +14% HP · +10% ATK' },
  // Rings (slot 9 — equippable in BOTH Ring I [9] and Ring II [10]!)
  { id:'rng_t0_twig',   name:'Twisted Twig Ring',   slot:9,  t:0, src:'market', hue:0 },
  { id:'rng_t0_quartz', name:'Pebble Quartz Band',  slot:9,  t:0, src:'craft',  hue:28 },
  { id:'rng_t1_fang',   name:'Thornfang Ring',      slot:9,  t:1, src:'drop',   hue:42,  p:{ cc:4, atk:4 }, trait:'Passive: +4% Crit · +4 ATK' },
  { id:'rng_t1_pollen', name:'Glowpollen Signet',   slot:9,  t:1, src:'market', hue:75,  p:{ sta:10, cd:10 }, trait:'Passive: +10 SP · +10% Crit DMG' },
  { id:'rng_t2_venom',  name:'Wasp-Sting Band',     slot:9,  t:2, src:'drop',   hue:120, p:{ cc:5, cd:15 }, trait:'Active: +5% Crit · +15% Crit DMG' },
  { id:'rng_t2_iron',   name:'Ironbark Signet',     slot:9,  t:2, src:'craft',  hue:35,  p:{ def:7, hp:35 }, trait:'Active: +7 DEF · +35 HP' },
  { id:'rng_t3_solar',  name:'Sunfire Signet',      slot:9,  t:3, src:'boss',   hue:-22, p:{ atk:14, cc:6, cd:20 }, trait:'Active: +14 ATK · +6% Crit · +20% Crit DMG' },
  { id:'rng_t4_astral', name:'Astral Loop',         slot:9,  t:4, src:'boss',   hue:56,  p:{ pctAtk:8, cc:8, cd:26 }, trait:'Active: +8% ATK · +8% Crit · +26% Crit DMG' },
  // Bracelets (slot 11)
  { id:'brc_t0_vine',   name:'Woven Vine Bangle',   slot:11, t:0, src:'market', hue:0 },
  { id:'brc_t1_shell',  name:'Shell-Carved Cuff',   slot:11, t:1, src:'market', hue:38,  p:{ def:4, agi:2 }, trait:'Passive: +4 DEF · +2 AGI' },
  { id:'brc_t2_gale',   name:'Wind-Spiral Bracer',  slot:11, t:2, src:'craft',  hue:190, p:{ agi:5, atk:8 }, trait:'Active: +5 AGI · +8 ATK' },
  { id:'brc_t3_titan',  name:'Basalt War-Cuff',     slot:11, t:3, src:'boss',   hue:-30, p:{ def:12, atk:14 }, trait:'Active: +12 DEF · +14 ATK' },
  { id:'brc_t4_star',   name:'Constellation Cuff',  slot:11, t:4, src:'chest',  hue:62,  p:{ agi:8, def:16, pctAtk:8 }, trait:'Active: +8 AGI · +16 DEF · +8% ATK' }
];
for (const j of JEWELRY_ROSTER) {
  registerItem({ id:j.id, name:j.name, slot:j.slot, subType:j.slot===8?'necklace':j.slot===9?'ring':'bracelet', tier:j.t, classes:null, passive:j.p, traitText:j.trait||'', source:j.src, spriteKey:'acc_jewel', hue:j.hue, iconIdx:11+j.slot });
}


// --- HARVESTER / FORAGER GEAR (Boosts Battlefield Prop Yield & Rare Monster Drops) ---
registerItem({ id:'glv_r1_forager',  name:'Forager Gloves',    slot:5, subType:'gloves', tier:1, classes:null, passive:{ harvest:1, agi:2 }, traitText:'Passive: +1 Harvest Yield & +15% Rare Drop Luck · +2 AGI', source:'market', spriteKey:'glv_forager', hue:95, iconIdx:16 });
registerItem({ id:'rng_e2_scavenger',name:'Scavenger Signet',  slot:9, subType:'ring',   tier:2, classes:null, passive:{ harvest:2, cc:3 },  traitText:'Active: +2 Harvest Yield & +30% Rare Drop Luck · +3% Crit', source:'craft',  spriteKey:'acc_jewel',   hue:112, iconIdx:20 });

// ============================================================================
// INSTANCE-BASED INVENTORY & EQUIP HELPERS
// ============================================================================

function starterGearForClass(job) {
  const weps = ['wpn_r0_sproutbow','wpn_m0_dew_wand','wpn_g0_acorn_ham','wpn_h0_seed_rod','wpn_b0_acorn_can','wpn_n0_hex_staff'];
  const setId = job === 0 ? 'set_c_fern_light' : (CLS_HEAVY.includes(job) ? 'set_c_bark_heavy' : 'set_c_moss_robe');
  return [weps[job] || weps[0], `${setId}_s2`, `${setId}_s4`];
}

// What the arena rival wears. Its pieces have numbers of their own and never enter your save.
const RIVAL_UID = 9e8;
let rivalInv = [];

function getInstance(uid) {
  if (uid >= RIVAL_UID) return rivalInv.find(inst => inst.uid === uid) || null;
  if (!Array.isArray(S.inv)) return null;
  return S.inv.find(inst => inst.uid === uid) || null;
}

function syncBagIds() {
  if (!Array.isArray(S.inv)) S.inv = [];
  S.bag = S.inv.map(inst => inst.uid);
}

const BASE_DURABILITY_BY_TIER = [60, 80, 105, 135, 170];

function calcMaxDurability(tier = 0, u = 0) {
  const t = Math.max(0, Math.min(4, tier || 0));
  const base = BASE_DURABILITY_BY_TIER[t];
  // +10 max durability per enhancement rank ONLY starting at Epic (tier >= 2)
  const rankBonus = t >= 2 ? Math.max(0, u || 0) * 10 : 0;
  return base + rankBonus;
}

function grantItem(idOrCid, opts = {}) {
  const def = typeof idOrCid === 'string' ? ITEM_BY_ID[idOrCid] : ITEM_CATALOG[idOrCid];
  if (!def) return -1;
  if (!Array.isArray(S.inv)) S.inv = [];
  if (!S.nextUid || S.nextUid < 10000) S.nextUid = 10000;
  while (getInstance(S.nextUid)) S.nextUid++;
  const uid = S.nextUid++;
  const u = opts.u || 0;
  const maxDur = calcMaxDurability(def.tier, u);
  S.inv.push({
    uid,
    itemId: def.id,
    u,
    gem: opts.gem || 0,
    ref: opts.ref || 0,
    ench: opts.ench ? 1 : 0,
    dur: opts.dur !== undefined ? Math.max(0, Math.min(maxDur, opts.dur)) : maxDur,
    awaken: opts.awaken || null
  });
  syncBagIds();
  return uid;
}

function removeInstance(uid) {
  if (!Array.isArray(S.inv)) return;
  S.inv = S.inv.filter(inst => inst.uid !== uid);
  syncBagIds();
}

function ownsCatalogItem(cidOrId) {
  const def = typeof cidOrId === 'string' ? ITEM_BY_ID[cidOrId] : ITEM_CATALOG[cidOrId];
  if (!def || !Array.isArray(S.inv)) return false;
  return S.inv.some(inst => inst.itemId === def.id);
}

function slotMatchesItem(x, targetSlot) {
  if (!x) return false;
  if (x.slot === 9) return targetSlot === 9 || targetSlot === 10; // Rings fit Ring I & Ring II!
  return x.slot === targetSlot;
}

// Refining sharpens weapons, reinforcing strengthens armor. Jewelry, masks, wings, totems and quivers take neither.
const REFINE_MAX = 6;           // a roll gives +1 to +6
const REINFORCE_HP = 4;         // each reinforce point: 1 defense and 4 health
const EDGED_WEAPONS = ['boomerang', 'battleaxe', 'vinescythe'];
function refineKind(x) {
  if (!x) return null;
  if (x.slot === 0) return 'refine';
  return [2, 4, 5, 6].includes(x.slot) || (x.slot === 1 && x.subType === 'shield') || (x.slot === 7 && x.subType === 'cloak') ? 'reinforce' : null;
}
// Metal for weapons and plate, cord or silk for cloth. Gems rise with rarity and rank.
function refineCost(x) {
  const strong = x.rar >= 2, metal = x.slot === 0 || gearProfession(x) === 'metallurgy';
  const mat = metal ? (strong ? 'sun_forged_bar' : 'tempered_alloy') : (strong ? 'glow_silk_bolt' : 'resin_bound_cord');
  return { [mat]: [1, 2, 1, 2, 3][x.rar] || 1, gems: 2 + x.rar * 2 + Math.floor((x.u || 0) / 2) };
}
function canEquipItem(x, state = S) {
  if (!x) return { ok: false, reason: 'Invalid item' };
  if (x.isBroken) return { ok: false, reason: 'Broken — repair at Forge' };
  if (state && state._unlockAllEquip) return { ok: true, reason: '' };
  if (!x.bypassLv && state.lv < x.reqLv) {
    return { ok: false, reason: `Requires Lv ${x.reqLv}` };
  }
  if (x.slot === 7 && (state.reb || 0) < (x.reqReb || 1)) {
    return { ok: false, reason: 'Requires Rebirth' };
  }
  if (Array.isArray(x.classes) && x.classes.length) {
    const allowed = x.classes.some(c => typeof hasClass === 'function' ? hasClass(c) : c === state.job);
    if (!allowed) {
      if (x.slot === 7 && x.subType === 'wings') return { ok: false, reason: 'Mages only (Wings)' };
      if (x.slot === 7 && x.subType === 'cloak') return { ok: false, reason: 'Warriors only (Cloak)' };
      if (x.subType === 'shield') return { ok: false, reason: 'Guardian / Bombardier only' };
      if (x.subType === 'quiver') return { ok: false, reason: 'Ranger only' };
      if (x.subType === 'totem') return { ok: false, reason: 'Mages only (Totem)' };
      const names = x.classes.map(c => (typeof CLASSES !== 'undefined' && CLASSES[c]) ? CLASSES[c].name : `Class ${c}`).join(' / ');
      return { ok: false, reason: `${names} only` };
    }
  }
  return { ok: true, reason: '' };
}

// What each enhancement rank adds. A weapon's power is its attack; every other piece raises its own stats instead.
function enhanceStats(x) {
  if (!x || x.slot === 0) return {};
  if (x.slot === 1) {
    if (x.subType === 'quiver') return { agi: 1, cc: 1 };
    if (x.subType === 'totem') return { atk: 1, sta: 2 };
    if (x.subType === 'summoner') return { hp: 6 };
    return { def: 2, hp: 4 }; // shield
  }
  if (x.slot === 7) return x.subType === 'cloak' ? { def: 1, hp: 3 } : { sta: 3 };
  return {
    2: { def: 1, hp: 3 },   // helmet
    3: { cc: 1, cd: 1 },    // mask
    4: { def: 2, hp: 4 },   // outfit
    5: { atk: 1 },          // gloves
    6: { agi: 1 },          // boots
    8: { hp: 5 },           // necklace
    9: { atk: 1 },          // rings
    10: { atk: 1 },
    11: { def: 1 }          // bracelet
  }[x.slot] || {};
}
// enhancement ranks count one each, a gem counts three and the enchantment four
function gearRanks(x) { return (x.u || 0) + (x.gem || 0) * 3 + (x.ench ? 4 : 0); }
function resolveItemRecord(ref) {
  if (ref == null || ref === -1) return null;
  let inst = null, def = null;
  if (typeof ref === 'number' && ref >= 10000) {
    inst = getInstance(ref);
    if (inst) def = ITEM_BY_ID[inst.itemId] || ITEM_CATALOG[0];
  } else if (typeof ref === 'string') {
    def = ITEM_BY_ID[ref] || null;
  } else if (typeof ref === 'number' && ref >= 0 && ref < ITEM_CATALOG.length) {
    def = ITEM_CATALOG[ref];
  }
  if (!def) def = ITEM_CATALOG[0];
  const u = inst ? (inst.u || 0) : 0;
  const gem = inst ? (inst.gem || 0) : 0;
  const rf = inst ? (inst.ref || 0) : 0;
  const ench = inst ? (inst.ench || 0) : 0;
  const isWep = def.slot === 0;
  const power = def.basePower + (isWep ? u * 3 + gem * 4 + (ench ? 5 : 0) : 0) + (refineKind(def) === 'reinforce' ? 0 : rf);
  const st = isWep ? (WEAPON_SUBTYPES[def.subType] || WEAPON_SUBTYPES.shortbow) : null;
  const maxDur = calcMaxDurability(def.tier, u);
  const dur = inst ? (typeof inst.dur === 'number' ? Math.max(0, Math.min(maxDur, inst.dur)) : maxDur) : maxDur;
  const durPct = maxDur > 0 ? dur / maxDur : 1;
  const isBroken = !!(inst && dur <= 0);
  const isWorn = !!(inst && dur > 0 && durPct <= 0.25);
  const awaken = inst ? (inst.awaken || null) : null;
  const awakenTier = u >= 12 ? 2 : u >= 8 ? 1 : u >= 4 ? 0 : -1;
  const isBow = isWep && ['shortbow', 'longbow', 'crossbow'].includes(def.subType);
  return {
    i: inst ? inst.uid : def.cid,
    uid: inst ? inst.uid : -1,
    cid: def.cid,
    id: def.id,
    name: def.name,
    slot: def.slot,
    subType: def.subType,
    t: def.tier,
    tier: def.tier,
    rar: def.tier,
    reqLv: def.reqLv,
    bypassLv: def.bypassLv,
    reqReb: def.reqReb,
    classes: def.classes,
    k: def.k,
    u, gem, ref: rf, ench,
    dur, maxDur, durPct, isWorn, isBroken, awaken, awakenTier, isBow,
    power,
    basePower: def.basePower,
    passive: def.passive,
    active: def.active,
    traitText: def.traitText,
    biomePerk: def.biomePerk,
    setId: def.setId,
    summonId: def.summonId,
    source: def.source,
    arenaCost: def.arenaCost,
    arenaGems: def.arenaGems,
    price: def.price,
    spriteKey: def.spriteKey,
    hue: def.hue,
    iconIdx: def.iconIdx,
    effect: isWep ? (def.traitText || st.label) : (def.traitText || (SET_CATALOG[def.setId]?.name ? `${SET_CATALOG[def.setId].name} Set` : def.subType))
  };
}

function computeSetBonuses(eq) {
  const counts = Object.create(null);
  for (const sIdx of [2, 4, 5, 6]) {
    const ref = eq[sIdx];
    if (ref == null || ref < 0) continue;
    const x = resolveItemRecord(ref);
    if (x && x.setId && SET_CATALOG[x.setId]) {
      counts[x.setId] = (counts[x.setId] || 0) + 1;
    }
  }
  const total = { atk:0, def:0, hp:0, agi:0, sta:0, cc:0, cd:0, dr:0, pctAtk:0, pctHp:0, pctSp:0, pctHeal:0, pctMinion:0 };
  const activeSets = [];
  for (const sid in counts) {
    const cnt = counts[sid];
    const sd = SET_CATALOG[sid];
    if (cnt >= 2 && sd.bonus2) {
      for (const k in sd.bonus2) total[k] = (total[k] || 0) + sd.bonus2[k];
      activeSets.push({ name: sd.name, pieces: cnt, tier: 2, desc: sd.desc2 });
    }
    if (cnt >= 4 && sd.bonus4) {
      for (const k in sd.bonus4) total[k] = (total[k] || 0) + sd.bonus4[k];
      activeSets.push({ name: sd.name, pieces: cnt, tier: 4, desc: sd.desc4 });
    }
  }
  return { total, activeSets, count: activeSets.length };
}

function migrateInventoryState(st) {
  if (st.invVer === 2 && Array.isArray(st.inv) && st.inv.length > 0) {
    for (const inst of st.inv) {
      const def = ITEM_BY_ID[inst.itemId] || ITEM_CATALOG[0];
      const maxDur = calcMaxDurability(def ? def.tier : 0, inst.u || 0);
      if (typeof inst.dur !== 'number' || Number.isNaN(inst.dur)) inst.dur = maxDur;
      else inst.dur = Math.max(0, Math.min(maxDur, inst.dur));
      if (inst.awaken === undefined) inst.awaken = null;
    }
    // every piece needs a number of its own: copies get a new one and the counter stays ahead
    const seen = new Set();
    let top = st.inv.reduce((m, inst) => Math.max(m, inst.uid || 0), 9999);
    for (const inst of st.inv) {
      if (!Number.isInteger(inst.uid) || seen.has(inst.uid)) inst.uid = ++top;
      seen.add(inst.uid);
    }
    st.nextUid = Math.max(st.nextUid || 0, top + 1);
    st.bag = st.inv.map(inst => inst.uid);
    return st;
  }
  // Fresh migration from legacy 0..103 IDs -> instance-based S.inv
  const job = st.job || 0;
  const [wId, hId, bId] = starterGearForClass(job);
  st.inv = [];
  st.nextUid = 10000;
  st.invVer = 2;
  const addInst = (itemId, legacyId) => {
    const def = ITEM_BY_ID[itemId];
    if (!def) return -1;
    const uid = st.nextUid++;
    st.inv.push({
      uid,
      itemId: def.id,
      u: (legacyId != null && st.up) ? (st.up[legacyId] || 0) : 0,
      gem: (legacyId != null && st.gem) ? (st.gem[legacyId] || 0) : 0,
      ref: (legacyId != null && st.ref) ? (st.ref[legacyId] || 0) : 0,
      ench: (legacyId != null && st.ench) ? (st.ench[legacyId] ? 1 : 0) : 0
    });
    return uid;
  };
  const oldWep = Array.isArray(st.eq) ? st.eq[0] : 0;
  const wUid = addInst(wId, oldWep);
  const hUid = addInst(hId, 61);
  const bUid = addInst(bId, 63);
  st.eq = [wUid, -1, hUid, -1, bUid, -1, -1, -1, -1, -1, -1, -1];
  st.bag = st.inv.map(x => x.uid);
  st.up = {}; st.gem = {}; st.ref = {}; st.ench = {};
  return st;
}


// ============================================================================
// STEP 3A: MULTI-MATERIAL GEAR REPAIR (Gold + 2-3 Thematic Base Materials)
// ============================================================================
function getRepairCost(uid) {
  const inst = getInstance(uid);
  if (!inst) return null;
  const x = resolveItemRecord(uid);
  if (!x || x.dur >= x.maxDur) return { needed: false, gold: 0, inputs: {} };
  const missing = x.maxDur - x.dur;
  const ratio = missing / Math.max(1, x.maxDur);
  const t = x.tier || 0;
  // Better, rarer and higher forged pieces cost far more to mend: every enhancement adds 18%, every refining 10%
  const u = x.u || 0, forged = (1 + u * 0.18) * (1 + (x.ref || 0) * 0.1);
  const gold = Math.max(25, Math.round([50, 150, 400, 950, 2000][t] * forged * (0.15 + ratio) / 5) * 5);
  const prof = typeof gearProfession === 'function' ? gearProfession(x) : 'metallurgy';
  const qty1 = Math.max(1, Math.ceil((1 + t * 0.8) * (0.5 + ratio) * (1 + u / 12)));
  const qty2 = Math.max(1, Math.ceil((1 + t * 0.6) * (0.4 + ratio) * (1 + u / 12)));
  const inputs = {};
  if (prof === 'metallurgy') {
    inputs.ironwood_ore = qty1;
    inputs.copper_shard = qty2;
    if (t >= 2) inputs.cinder_charcoal = Math.max(1, Math.floor(qty2 * 0.8));
  } else if (prof === 'tailoring') {
    inputs.heartwood = qty1;
    inputs.woven_sinew = qty2;
    if (t >= 2) inputs.amber_sap = Math.max(1, Math.floor(qty2 * 0.8));
  } else {
    inputs.gossamer_silk = qty1;
    inputs.amber_sap = qty2;
    if (t >= 2) inputs.spring_dew = Math.max(1, Math.floor(qty2 * 0.8));
  }
  return { needed: true, gold, inputs, prof, missing };
}

function repairItem(uid) {
  const inst = getInstance(uid);
  const rc = getRepairCost(uid);
  if (!inst || !rc || !rc.needed) return false;
  if (typeof spendMats === 'function' && !spendMats({ ...rc.inputs, gold: rc.gold })) {
    if (typeof toast === 'function') toast('Missing gold or repair materials');
    return false;
  }
  const x = resolveItemRecord(uid);
  inst.dur = x.maxDur;
  if (typeof addCraftXp === 'function') addCraftXp(rc.prof, 10 + (x.tier || 0) * 6);
  if (typeof save === 'function') save();
  if (typeof chime === 'function') chime('metal');
  if (typeof toast === 'function') toast(`Repaired ${x.name} to 100%!`);
  if (typeof renderSmith === 'function' && page === 'smith') renderSmith();
  if (typeof drawBag === 'function' && page === 'inventory') drawBag();
  return true;
}

function repairAllGear() {
  if (!Array.isArray(S.inv)) return false;
  const targets = S.inv.filter(inst => {
    const x = resolveItemRecord(inst.uid);
    return x && x.dur < x.maxDur;
  });
  if (!targets.length) return typeof toast === 'function' ? toast('All gear is already at full durability') : false;
  const totalCost = { gold: 0 };
  const xpByProf = {};
  for (const inst of targets) {
    const rc = getRepairCost(inst.uid);
    if (!rc || !rc.needed) continue;
    totalCost.gold += rc.gold;
    for (const k in rc.inputs) totalCost[k] = (totalCost[k] || 0) + rc.inputs[k];
    xpByProf[rc.prof] = (xpByProf[rc.prof] || 0) + 8;
  }
  if (typeof spendMats === 'function' && !spendMats(totalCost)) {
    return typeof toast === 'function' ? toast('Not enough gold or base materials to repair all gear') : false;
  }
  for (const inst of targets) {
    const x = resolveItemRecord(inst.uid);
    if (x) inst.dur = x.maxDur;
  }
  if (typeof addCraftXp === 'function') {
    for (const p in xpByProf) addCraftXp(p, xpByProf[p]);
  }
  if (typeof save === 'function') save();
  if (typeof chime === 'function') chime('metal');
  if (typeof toast === 'function') toast(`Repaired ${targets.length} item${targets.length > 1 ? 's' : ''}!`);
  if (typeof renderSmith === 'function' && page === 'smith') renderSmith();
  if (typeof drawBag === 'function' && page === 'inventory') drawBag();
  return true;
}

function useFieldRepairKit() {
  if (typeof getCons !== 'function' || getCons('cons_repair_kit') < 1) {
    return typeof toast === 'function' ? toast('No Field Repair Kits owned') : false;
  }
  let repaired = 0;
  for (const ref of (S.eq || [])) {
    if (ref == null || ref < 0) continue;
    const inst = getInstance(ref);
    const x = resolveItemRecord(ref);
    if (inst && x && x.dur < x.maxDur) {
      inst.dur = Math.min(x.maxDur, inst.dur + Math.ceil(x.maxDur * 0.35));
      repaired++;
    }
  }
  if (!repaired) return typeof toast === 'function' ? toast('Equipped gear is already at full durability') : false;
  addCons('cons_repair_kit', -1);
  if (typeof save === 'function') save();
  if (typeof chime === 'function') chime('metal');
  if (typeof toast === 'function') toast(`Field Repair Kit restored ${repaired} equipped piece${repaired > 1 ? 's' : ''}!`);
  if (typeof drawBag === 'function' && page === 'inventory') drawBag();
  return true;
}
